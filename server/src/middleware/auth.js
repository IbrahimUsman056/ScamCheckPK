const { verifyAccessToken } = require('../security/jwt');
const { AuthenticationError } = require('../utils/AppError');

/**
 * Verifies the Bearer access token and attaches {userId, role} to req.user.
 * Does NOT hit the database — kept fast for use on every protected route.
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AuthenticationError('Missing or invalid authorization header'));
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { userId: payload.userId, role: payload.role };
    next();
  } catch {
    next(new AuthenticationError('Invalid or expired access token'));
  }
}

module.exports = requireAuth;