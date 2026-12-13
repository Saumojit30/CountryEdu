const { addLog } = require('../utils/log');

function allowRole(...roles) {
  return async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      await addLog(req, 'ROLE_DENIED', req.originalUrl, 'Role ' + req.user.role + ' blocked', 'DENIED');
      return res.status(403).json({ message: 'You do not have permission for this action' });
    }
    next();
  };
}

module.exports = allowRole;
