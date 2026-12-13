const express = require('express');
const Employee = require('../models/Employee');
const auth = require('../middleware/auth');
const allowRole = require('../middleware/role');
const { addLog, sendAlert } = require('../utils/log');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const { search = '', department = '', status = '', sortBy = 'createdAt', order = 'desc' } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const filter = { organizationId: req.orgId };
    if (search) {
      const text = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: text, $options: 'i' } },
        { email: { $regex: text, $options: 'i' } },
        { position: { $regex: text, $options: 'i' } }
      ];
    }
    if (department) filter.department = department;
    if (status) filter.status = status;

    const total = await Employee.countDocuments(filter);
    const data = await Employee.find(filter)
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ data, total, page, totalPages: Math.ceil(total / limit) || 1 });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load employees' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });

    if (emp.organizationId.toString() !== req.orgId.toString()) {
      await addLog(req, 'CROSS_TENANT_ATTEMPT', 'Employee:' + req.params.id, 'Blocked cross-org read', 'DENIED');
      sendAlert(req, 'Security Alert', req.user.email + ' tried reading another org employee', 'danger');
      return res.status(403).json({ message: 'Access denied! Employee belongs to another org.' });
    }

    res.json(emp);
  } catch (err) {
    res.status(400).json({ message: 'Invalid ID' });
  }
});

router.post('/', auth, allowRole('admin', 'manager'), async (req, res) => {
  try {
    const { name, email, department, position, salary, status } = req.body;
    if (!name || !email || !department || !position) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    const emp = await Employee.create({
      organizationId: req.orgId,
      name,
      email,
      department,
      position,
      salary: Number(salary) || 0,
      status: status || 'active',
      createdBy: req.user._id
    });

    await addLog(req, 'CREATE_EMPLOYEE', 'Employees', 'Added ' + emp.name);
    sendAlert(req, 'Employee Added', emp.name + ' joined ' + emp.department, 'success');
    res.status(201).json(emp);
  } catch (err) {
    res.status(500).json({ message: 'Could not add employee' });
  }
});

router.put('/:id', auth, allowRole('admin', 'manager'), async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });

    if (emp.organizationId.toString() !== req.orgId.toString()) {
      await addLog(req, 'CROSS_TENANT_ATTEMPT', 'Employee:' + req.params.id, 'Cross-org edit', 'DENIED');
      return res.status(403).json({ message: 'Access denied' });
    }

    Object.assign(emp, {
      name: req.body.name || emp.name,
      email: req.body.email || emp.email,
      department: req.body.department || emp.department,
      position: req.body.position || emp.position,
      salary: req.body.salary !== undefined ? Number(req.body.salary) : emp.salary,
      status: req.body.status || emp.status
    });

    await emp.save();
    await addLog(req, 'UPDATE_EMPLOYEE', 'Employees', 'Updated ' + emp.name);
    sendAlert(req, 'Employee Updated', emp.name + ' updated', 'info');
    res.json(emp);
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
});

router.delete('/:id', auth, allowRole('admin'), async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });

    if (emp.organizationId.toString() !== req.orgId.toString()) {
      await addLog(req, 'CROSS_TENANT_ATTEMPT', 'Employee:' + req.params.id, 'Cross-org delete', 'DENIED');
      return res.status(403).json({ message: 'Access denied' });
    }

    await emp.deleteOne();
    await addLog(req, 'DELETE_EMPLOYEE', 'Employees', 'Deleted ' + emp.name);
    sendAlert(req, 'Employee Removed', emp.name + ' removed', 'warning');
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
});

module.exports = router;
