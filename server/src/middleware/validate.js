const { ValidationError } = require('../utils/AppError');

/**
 * Generic Zod-based validation middleware. Validates req.body against the
 * given schema and replaces req.body with the parsed (and coerced/trimmed)
 * result, so controllers always work with clean data.
 */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => issue.message);
      return next(new ValidationError('Validation failed', errors));
    }
    req.body = result.data;
    next();
  };
}

module.exports = validate;