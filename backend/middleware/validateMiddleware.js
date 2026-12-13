const ApiError = require('../utils/ApiError');

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const formattedErrors = result.error.errors.map((err) => ({
      field: err.path.slice(1).join('.') || err.path.join('.'),
      message: err.message,
    }));
    return next(new ApiError(400, formattedErrors[0]?.message || 'Validation failed', formattedErrors));
  }

  if (result.data.body) {
    req.body = result.data.body;
  }

  return next();
};

module.exports = validate;
