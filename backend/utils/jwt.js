const jwt = require('jsonwebtoken');
const crypto = require('crypto');

function createAccessToken(user, sessionId) {
  return jwt.sign(
    {
      userId: user._id,
      orgId: user.organizationId,
      role: user.role,
      sessionId: sessionId
    },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
}

function createRefreshToken(user, sessionId) {
  return jwt.sign(
    {
      userId: user._id,
      orgId: user.organizationId,
      sessionId: sessionId
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
}

function hashText(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

module.exports = {
  createAccessToken,
  createRefreshToken,
  hashText
};
