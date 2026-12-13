const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');
const User = require('../models/User');
const Session = require('../models/Session');
const Employee = require('../models/Employee');
const auth = require('../middleware/auth');
const allowRole = require('../middleware/role');
const { loginLimit } = require('../middleware/limit');
const { createAccessToken, createRefreshToken, hashText } = require('../utils/jwt');
const { addLog, sendAlert } = require('../utils/log');

const router = express.Router();

router.post('/register', loginLimit, async (req, res) => {
  try {
    const { orgName, industry, name, email, password } = req.body;
    if (!orgName || !name || !email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password should be 6+ characters' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'Email already used' });
    }

    const org = await Organization.create({ name: orgName, industry: industry || 'Technology' });
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
      organizationId: org._id
    });

    const session = await Session.create({
      userId: user._id,
      organizationId: org._id,
      refreshTokenHash: 'temp',
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    const accessToken = createAccessToken(user, session._id);
    const refreshToken = createRefreshToken(user, session._id);
    session.refreshTokenHash = hashText(refreshToken);
    await session.save();

    req.user = user;
    await addLog(req, 'REGISTER_ORG', 'Auth', 'New org: ' + org.name);

    res.status(201).json({
      accessToken,
      refreshToken,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, organizationId: user.organizationId },
      organization: org
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed' });
  }
});

router.post('/login', loginLimit, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Wrong email or password' });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      req.user = user;
      await addLog(req, 'FAILED_LOGIN', 'Auth', 'Wrong password', 'DENIED');
      return res.status(401).json({ message: 'Wrong email or password' });
    }

    const org = await Organization.findById(user.organizationId);
    const session = await Session.create({
      userId: user._id,
      organizationId: user.organizationId,
      refreshTokenHash: 'temp',
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    const accessToken = createAccessToken(user, session._id);
    const refreshToken = createRefreshToken(user, session._id);
    session.refreshTokenHash = hashText(refreshToken);
    await session.save();

    req.user = user;
    await addLog(req, 'LOGIN', 'Auth', 'User logged in');

    res.json({
      accessToken,
      refreshToken,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, organizationId: user.organizationId },
      organization: org
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token missing' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const session = await Session.findOne({
      _id: decoded.sessionId,
      userId: decoded.userId,
      refreshTokenHash: hashText(refreshToken),
      isRevoked: false
    });

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ message: 'Session expired' });
    }

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    const newAccessToken = createAccessToken(user, session._id);
    const newRefreshToken = createRefreshToken(user, session._id);
    session.refreshTokenHash = hashText(newRefreshToken);
    session.lastActiveAt = new Date();
    await session.save();

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});

router.post('/logout', auth, async (req, res) => {
  await Session.findByIdAndUpdate(req.sessionId, { isRevoked: true });
  await addLog(req, 'LOGOUT', 'Auth', 'User logged out');
  res.json({ message: 'Logged out' });
});

router.get('/me', auth, async (req, res) => {
  const org = await Organization.findById(req.orgId);
  res.json({ user: req.user, organization: org });
});

router.get('/users', auth, allowRole('admin', 'manager'), async (req, res) => {
  const users = await User.find({ organizationId: req.orgId }).select('-password').sort({ createdAt: -1 });
  res.json(users);
});

router.post('/users', auth, allowRole('admin'), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields required' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'employee',
      organizationId: req.orgId
    });

    await addLog(req, 'CREATE_USER', 'Users', 'Added ' + newUser.email);
    sendAlert(req, 'New User', newUser.name + ' joined as ' + newUser.role, 'success');

    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      organizationId: newUser.organizationId
    });
  } catch (err) {
    res.status(500).json({ message: 'Error creating user' });
  }
});

router.put('/users/:id/role', auth, allowRole('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.organizationId.toString() !== req.orgId.toString()) {
      await addLog(req, 'CROSS_TENANT_ATTEMPT', 'Users', 'Cross-org role update', 'DENIED');
      return res.status(403).json({ message: 'Access denied' });
    }

    user.role = req.body.role;
    await user.save();
    await addLog(req, 'UPDATE_ROLE', 'Users', user.email + ' -> ' + user.role);
    sendAlert(req, 'Role Updated', user.name + ' is now ' + user.role, 'info');

    res.json({ message: 'Role updated' });
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
});

// list org accounts for quick demo box (without passwords)
router.get('/quick-accounts', async (req, res) => {
  const users = await User.find()
    .populate('organizationId', 'name')
    .select('name email role organizationId')
    .sort({ createdAt: 1 });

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
});

// returns another org id only for testing cross-org block in UI
router.get('/demo-targets', auth, async (req, res) => {
  const otherOrg = await Organization.findOne({ _id: { $ne: req.orgId } }).select('_id name');
  if (!otherOrg) return res.json({});

  const otherEmp = await Employee.findOne({ organizationId: otherOrg._id }).select('_id');
  res.json({
    otherOrgId: otherOrg._id,
    otherOrgName: otherOrg.name,
    otherEmployeeId: otherEmp ? otherEmp._id : null
  });
});

module.exports = router;
