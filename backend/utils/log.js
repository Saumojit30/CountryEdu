const AuditLog = require('../models/AuditLog');

async function addLog(req, action, resource, details, status = 'SUCCESS') {
  if (!req.user) return;
  try {
    await AuditLog.create({
      organizationId: req.user.organizationId,
      userId: req.user._id,
      userEmail: req.user.email,
      action,
      resource,
      details: details || '',
      status,
      ipAddress: req.ip || ''
    });
  } catch (err) {
    console.log('log error:', err.message);
  }
}

function sendAlert(req, title, message, type = 'info') {
  const io = req.app.get('io');
  if (!io || !req.user) return;

  io.to('org_' + req.user.organizationId).emit('notification', {
    id: Date.now(),
    title,
    message,
    type,
    createdAt: new Date()
  });
}

module.exports = {
  addLog,
  sendAlert
};
