const { ValidationError } = require('../utils/AppError');

/**
 * Same idea as validate.js but for req.query instead of req.body —
 * search is a GET request, so its inputs come from the query string.
 */
function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => issue.message);
      return next(new ValidationError('Validation failed', errors));
    }
    req.query = result.data;
    next();
  };
}

module.exports = validateQuery;