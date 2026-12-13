const AuditLog = require('../models/AuditLog');

// Save user activity in audit logs
async function saveAudit(req, action, resource, details, status = 'SUCCESS') {
  try {
    if (!req.user || !req.user.organizationId) {
      return;
    }

    await AuditLog.create({
      organizationId: req.user.organizationId,
      userId: req.user._id,
      userEmail: req.user.email,
      action: action,
      resource: resource,
      details: details || '',
      status: status,
      ipAddress: req.ip || ''
    });
  } catch (err) {
    console.log('Audit log error:', err.message);
  }
}

// Send real-time notification only to the user's organization room
function sendOrgNotification(req, title, message, type = 'info') {
  try {
    const io = req.app.get('io');
    if (!io || !req.user || !req.user.organizationId) {
      return;
    }

    const roomName = 'org_' + req.user.organizationId.toString();
    io.to(roomName).emit('notification', {
      id: Date.now(),
      title: title,
      message: message,
      type: type,
      createdAt: new Date()
    });
  } catch (err) {
    console.log('Socket notification error:', err.message);
  }
}

// Escape special characters before using regex search
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  saveAudit,
  sendOrgNotification,
  escapeRegex
};
