const { AuthorizationError } = require('../utils/AppError');

/**
 * Restricts a route to specific roles. Must run after requireAuth,
 * since it reads req.user.role set there.
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AuthorizationError('You do not have permission to perform this action'));
    }
    next();
  };
}

module.exports = requireRole;