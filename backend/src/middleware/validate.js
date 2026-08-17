const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * À placer après un tableau de règles express-validator dans une route :
 * router.get('/', jobsValidator, validate, controller.list)
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => `${e.path} : ${e.msg}`);
    return next(ApiError.badRequest('Paramètres de requête invalides', messages));
  }
  next();
}

module.exports = validate;
