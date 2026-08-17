const ApiError = require('../utils/ApiError');

/**
 * Middleware final : toute erreur (throw dans un controller/service,
 * ou next(err)) atterrit ici et repart sous un format JSON homogène.
 */
function errorHandler(err, req, res, next) {
  let error = err;

  // Erreurs Mongoose classiques converties en ApiError lisibles
  if (err.name === 'CastError') {
    error = ApiError.badRequest(`Identifiant invalide : ${err.value}`);
  } else if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = ApiError.badRequest('Erreur de validation', messages);
  } else if (err.code === 11000) {
    error = ApiError.badRequest('Cette ressource existe déjà (doublon)', err.keyValue);
  } else if (!(err instanceof ApiError)) {
    error = ApiError.internal(err.message || 'Erreur interne du serveur');
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message,
    details: error.details || undefined
  });
}

module.exports = errorHandler;
