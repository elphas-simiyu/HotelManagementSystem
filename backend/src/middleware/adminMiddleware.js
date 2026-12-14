const ApiError = require('../utils/ApiError');

module.exports = (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.role !== 'ADMIN') return next(ApiError.forbidden('Administrator access required'));
  next();
};
