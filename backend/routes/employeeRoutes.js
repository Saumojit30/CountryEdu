const express = require('express');
const Employee = require('../models/Employee');
const checkAuth = require('../middleware/auth');
const checkRole = require('../middleware/role');
const { saveAudit, sendOrgNotification, escapeRegex } = require('../utils/audit');

const router = express.Router();

// Get employees with search, filter, sort, and pagination (always scoped to req.orgId)
router.get('/', checkAuth, async (req, res) => {
  try {
    const search = req.query.search || '';
    const department = req.query.department || '';
    const status = req.query.status || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 5));

    // Always force organizationId from authenticated token
    const filter = { organizationId: req.orgId };

    if (search) {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
        { position: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    if (department) {
      filter.department = department;
    }

    if (status) {
      filter.status = status;
    }

    const allowedSort = ['name', 'department', 'salary', 'createdAt'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'createdAt';

    const total = await Employee.countDocuments(filter);
    const employees = await Employee.find(filter)
      .sort({ [sortField]: order })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      data: employees,
      total: total,
      page: page,
      totalPages: Math.ceil(total / limit) || 1
    });
  } catch (err) {
    console.log('Get employees error:', err.message);
    res.status(500).json({ message: 'Failed to load employees.' });
  }
});

// Get single employee by ID (blocks cross-tenant access even with direct ID)
router.get('/:id', checkAuth, async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    if (String(emp.organizationId) !== String(req.orgId)) {
      await saveAudit(
        req,
        'CROSS_TENANT_ATTEMPT',
        'Employee:' + req.params.id,
        'User tried to read employee belonging to organization ' + emp.organizationId,
        'DENIED'
      );
      sendOrgNotification(
        req,
        'Security Alert',
        req.user.email + ' tried to read an employee from another organization!',
        'danger'
      );
      return res.status(403).json({
        message: 'Access denied! This employee belongs to a different organization.'
      });
    }

    res.json(emp);
  } catch (err) {
    res.status(400).json({ message: 'Invalid employee ID.' });
  }
});

// Add new employee
router.post('/', checkAuth, checkRole('admin', 'manager'), async (req, res) => {
  try {
    const { name, email, department, position, salary, status } = req.body;
    if (!name || !email || !department || !position) {
      return res.status(400).json({ message: 'Name, email, department, and position are required.' });
    }

    const emp = await Employee.create({
      organizationId: req.orgId, // Never taken from req.body
      name: name,
      email: email,
      department: department,
      position: position,
      salary: Number(salary) || 0,
      status: status || 'active',
      createdBy: req.user._id
    });

    await saveAudit(req, 'CREATE_EMPLOYEE', 'Employees', 'Added employee: ' + emp.name);
    sendOrgNotification(req, 'Employee Added', emp.name + ' (' + emp.department + ') added.', 'success');

    res.status(201).json(emp);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create employee.' });
  }
});

// Update employee
router.put('/:id', checkAuth, checkRole('admin', 'manager'), async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    if (String(emp.organizationId) !== String(req.orgId)) {
      await saveAudit(
        req,
        'CROSS_TENANT_ATTEMPT',
        'Employee:' + req.params.id,
        'Tried to update employee of another organization',
        'DENIED'
      );
      return res.status(403).json({ message: 'Access denied! Cross-organization update blocked.' });
    }

    emp.name = req.body.name || emp.name;
    emp.email = req.body.email || emp.email;
    emp.department = req.body.department || emp.department;
    emp.position = req.body.position || emp.position;
    if (req.body.salary !== undefined) emp.salary = Number(req.body.salary);
    if (req.body.status) emp.status = req.body.status;

    await emp.save();
    await saveAudit(req, 'UPDATE_EMPLOYEE', 'Employees', 'Updated employee: ' + emp.name);
    sendOrgNotification(req, 'Employee Updated', emp.name + ' details were updated.', 'info');

    res.json(emp);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update employee.' });
  }
});

// Delete employee (admin only)
router.delete('/:id', checkAuth, checkRole('admin'), async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    if (String(emp.organizationId) !== String(req.orgId)) {
      await saveAudit(
        req,
        'CROSS_TENANT_ATTEMPT',
        'Employee:' + req.params.id,
        'Tried to delete employee of another organization',
        'DENIED'
      );
      return res.status(403).json({ message: 'Access denied! Cross-organization delete blocked.' });
    }

    await emp.deleteOne();
    await saveAudit(req, 'DELETE_EMPLOYEE', 'Employees', 'Deleted employee: ' + emp.name);
    sendOrgNotification(req, 'Employee Removed', emp.name + ' was removed.', 'warning');

    res.json({ message: 'Employee deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete employee.' });
  }
});

module.exports = router;
