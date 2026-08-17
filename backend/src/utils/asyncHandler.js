/**
 * Évite de répéter try/catch dans chaque controller :
 * asyncHandler(async (req, res) => { ... }) transmet automatiquement
 * toute erreur au middleware errorHandler via next(err).
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
