const { verifyAccessToken } = require('../security/jwt');

/**
 * Unlike requireAuth, this does NOT reject the request if there's no
 * token — it just attaches req.user if a valid token is present.
 * Used on public routes (like search) that behave differently for
 * logged-in vs anonymous users (e.g. rate limits, search history).
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme === 'Bearer' && token) {
    try {
      const payload = verifyAccessToken(token);
      req.user = { userId: payload.userId, role: payload.role };
    } catch {
      // Invalid/expired token on an optional-auth route — just proceed
      // as anonymous rather than erroring out.
    }
  }

  next();
}

module.exports = optionalAuth;