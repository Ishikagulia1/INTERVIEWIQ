import ApiError from '../utils/ApiError.js';

/**
 * Restricts a route to the given user roles.
 * Must be used after the `protect` middleware (needs req.user).
 * Usage: router.delete('/:id', protect, authorize('admin'), handler)
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required.'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have permission to perform this action.'));
  }

  return next();
};

export default authorize;
