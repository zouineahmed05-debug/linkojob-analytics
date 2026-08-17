const ApiError = require('../utils/ApiError');

function notFound(req, res, next) {
  next(ApiError.notFound(`Route non trouvée : ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;
