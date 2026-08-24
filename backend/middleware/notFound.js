import ApiError from '../utils/ApiError.js';

/**
 * Catches any request that didn't match a route and forwards
 * a 404 ApiError to the global error handler.
 */
const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route not found - ${req.originalUrl}`));
};

export default notFound;
