const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');
const User = require('../models/User');
const Session = require('../models/Session');
const Employee = require('../models/Employee');
const checkAuth = require('../middleware/auth');
const checkRole = require('../middleware/role');
const { authLimiter } = require('../middleware/security');
const { makeAccessToken, makeRefreshToken, hashToken } = require('../utils/token');
const { saveAudit, sendOrgNotification } = require('../utils/audit');

const router = express.Router();

// Register a new organization and its first admin user
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { orgName, industry, name, email, password } = req.body;

    if (!orgName || !name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    // Create organization first
    const org = await Organization.create({
      name: orgName,
      industry: industry || 'Technology'
    });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user for this organization
    const user = await User.create({
      name: name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
      organizationId: org._id
    });

    // Create session and tokens
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const session = await Session.create({
      userId: user._id,
      organizationId: org._id,
      refreshTokenHash: 'temp',
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip || '',
      expiresAt: expiresAt
    });

    const accessToken = makeAccessToken(user, session._id);
    const refreshToken = makeRefreshToken(user, session._id);

    session.refreshTokenHash = hashToken(refreshToken);
    await session.save();

    req.user = user;
    await saveAudit(req, 'REGISTER_ORG', 'Auth', 'Registered organization: ' + org.name);

    res.status(201).json({
      message: 'Organization registered successfully',
      accessToken: accessToken,
      refreshToken: refreshToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId
      },
      organization: org
    });
  } catch (err) {
    console.log('Register error:', err.message);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// Login user
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.user = user;
      await saveAudit(req, 'FAILED_LOGIN', 'Auth', 'Wrong password entered', 'DENIED');
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const org = await Organization.findById(user.organizationId);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const session = await Session.create({
      userId: user._id,
      organizationId: user.organizationId,
      refreshTokenHash: 'temp',
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip || '',
      expiresAt: expiresAt
    });

    const accessToken = makeAccessToken(user, session._id);
    const refreshToken = makeRefreshToken(user, session._id);

    session.refreshTokenHash = hashToken(refreshToken);
    await session.save();

    req.user = user;
    await saveAudit(req, 'LOGIN', 'Auth', 'User logged in');

    res.json({
      message: 'Login successful',
      accessToken: accessToken,
      refreshToken: refreshToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId
      },
      organization: org
    });
  } catch (err) {
    console.log('Login error:', err.message);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// Refresh access token using refresh token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token is required.' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const tokenHash = hashToken(refreshToken);

    const session = await Session.findOne({
      _id: decoded.sessionId,
      userId: decoded.userId,
      refreshTokenHash: tokenHash,
      isRevoked: false
    });

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ message: 'Refresh token expired or revoked.' });
    }

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }

    // Rotate refresh token for better security
    const newAccessToken = makeAccessToken(user, session._id);
    const newRefreshToken = makeRefreshToken(user, session._id);

    session.refreshTokenHash = hashToken(newRefreshToken);
    session.lastActiveAt = new Date();
    await session.save();

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid refresh token.' });
  }
});

// Logout current session
router.post('/logout', checkAuth, async (req, res) => {
  try {
    await Session.findByIdAndUpdate(req.sessionId, { isRevoked: true });
    await saveAudit(req, 'LOGOUT', 'Auth', 'User logged out');
    res.json({ message: 'Logged out successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Logout failed.' });
  }
});

// Get logged in user profile and organization info
router.get('/me', checkAuth, async (req, res) => {
  try {
    const org = await Organization.findById(req.orgId);
    res.json({
      user: req.user,
      organization: org
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not load profile.' });
  }
});

// Get all users inside my organization
router.get('/users', checkAuth, checkRole('admin', 'manager'), async (req, res) => {
  try {
    const users = await User.find({ organizationId: req.orgId })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch users.' });
  }
});

// Admin adds a new team member to their own organization
router.post('/users', checkAuth, checkRole('admin'), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const validRoles = ['admin', 'manager', 'employee'];
    const userRole = validRoles.includes(role) ? role : 'employee';

    const newUser = await User.create({
      name: name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: userRole,
      organizationId: req.orgId // Always forced from authenticated user
    });

    await saveAudit(req, 'CREATE_USER', 'Users', 'Added user ' + newUser.email + ' as ' + userRole);
    sendOrgNotification(req, 'New Team Member', newUser.name + ' joined as ' + userRole, 'success');

    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      organizationId: newUser.organizationId
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not create user.' });
  }
});

// Admin updates a user's role within the same organization
router.put('/users/:id/role', checkAuth, checkRole('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    const validRoles = ['admin', 'manager', 'employee'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role selected.' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Prevent changing role of a user from another organization
    if (String(targetUser.organizationId) !== String(req.orgId)) {
      await saveAudit(
        req,
        'CROSS_TENANT_ATTEMPT',
        'Users',
        'Tried to change role of user from another organization',
        'DENIED'
      );
      return res.status(403).json({ message: 'Access denied! User belongs to another organization.' });
    }

    targetUser.role = role;
    await targetUser.save();

    await saveAudit(req, 'UPDATE_ROLE', 'Users', 'Changed role of ' + targetUser.email + ' to ' + role);
    sendOrgNotification(req, 'Role Updated', targetUser.name + ' role changed to ' + role, 'info');

    res.json({ message: 'Role updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Could not update role.' });
  }
});

// Public helper to show available organizations & accounts in Quick Demo box (no passwords returned)
router.get('/quick-accounts', async (req, res) => {
  try {
    const users = await User.find()
      .populate('organizationId', 'name industry')
      .select('name email role organizationId')
      .sort({ createdAt: 1 })
      .limit(30);

    const list = users
      .filter((u) => u.organizationId)
      .map((u) => ({
        _id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        orgName: u.organizationId.name
      }));

    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Could not load quick accounts.' });
  }
});

// Helper endpoint only for testing the cross-tenant attack demo in UI
// Returns only IDs of another organization (zero sensitive records)
router.get('/demo-targets', checkAuth, async (req, res) => {
  try {
    const otherOrg = await Organization.findOne({ _id: { $ne: req.orgId } }).select('_id name');
    if (!otherOrg) {
      return res.json({ otherOrg: null, otherEmployeeId: null });
    }

    const otherEmp = await Employee.findOne({ organizationId: otherOrg._id }).select('_id');
    res.json({
      otherOrgId: otherOrg._id,
      otherOrgName: otherOrg.name,
      otherEmployeeId: otherEmp ? otherEmp._id : null
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not load demo targets.' });
  }
});

module.exports = router;
