import ApiError from '../utils/ApiError.js';

/**
 * Returns an Express middleware that validates req.body against
 * the given Joi schema. Collects all validation errors at once.
 * @param {import('joi').Schema} schema
 */
const validateRequest = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return next(ApiError.badRequest('Validation failed', errors));
  }

  req.body = value;
  return next();
};

/**
 * Same as validateRequest but validates req.query instead of req.body.
 * Used for list/search endpoints with pagination & filter params.
 * @param {import('joi').Schema} schema
 */
export const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return next(ApiError.badRequest('Invalid query parameters', errors));
  }

  req.query = value;
  return next();
};

export default validateRequest;
