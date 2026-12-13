const jwt = require('jsonwebtoken');
const crypto = require('crypto');

function makeAccessToken(user, sessionId) {
  return jwt.sign(
    {
      userId: user._id,
      organizationId: user.organizationId,
      role: user.role,
      sessionId: sessionId
    },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
}

function makeRefreshToken(user, sessionId) {
  return jwt.sign(
    {
      userId: user._id,
      organizationId: user.organizationId,
      sessionId: sessionId
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = {
  makeAccessToken,
  makeRefreshToken,
  hashToken
};
