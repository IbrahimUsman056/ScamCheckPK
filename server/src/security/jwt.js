const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../config/env');

/**
 * Access token: short-lived, carries only {userId, role} — no PII.
 * Refresh token: long-lived opaque JWT, stored client-side in an httpOnly
 * cookie, and its hash is stored on the User doc so it can be invalidated
 * (rotation/logout) without needing a separate token blacklist store.
 */
function signAccessToken(user) {
  return jwt.sign({ userId: user._id.toString(), role: user.role }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
}

function signRefreshToken(user) {
  return jwt.sign({ userId: user._id.toString() }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.accessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwt.refreshSecret);
}

// We never store the raw refresh token in the DB — only its hash —
// so a DB read/leak alone can't be replayed as a valid refresh token.
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
};