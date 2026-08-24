/**
 * Wraps an async Express route handler and forwards any rejected
 * promise to next(), so we never need try/catch in controllers.
 * @param {Function} requestHandler
 */
const asyncHandler = (requestHandler) => (req, res, next) => {
  Promise.resolve(requestHandler(req, res, next)).catch(next);
};

export default asyncHandler;
