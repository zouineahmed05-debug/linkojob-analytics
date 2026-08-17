const { query, param, body } = require('express-validator');

exports.listCompaniesRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('doit être un entier >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('doit être entre 1 et 100')
];

exports.idParamRule = [
  param('id').isMongoId().withMessage('identifiant MongoDB invalide')
];

exports.createCompanyRules = [
  body('name').notEmpty().withMessage('le nom est requis'),
  body('sector').optional().isString(),
  body('city').optional().isString(),
  body('website').optional().isURL().withMessage('doit être une URL valide')
];

exports.updateCompanyRules = [
  body('name').optional().notEmpty().withMessage('ne peut pas être vide'),
  body('website').optional().isURL().withMessage('doit être une URL valide')
];
