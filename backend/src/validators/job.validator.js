const { query, param, body } = require('express-validator');

exports.listJobsRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('doit être un entier >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('doit être entre 1 et 100'),
  query('salaryMin').optional().isNumeric().withMessage('doit être numérique'),
  query('salaryMax').optional().isNumeric().withMessage('doit être numérique')
];

exports.idParamRule = [
  param('id').isMongoId().withMessage('identifiant MongoDB invalide')
];

exports.createJobRules = [
  body('title').notEmpty().withMessage('le titre est requis'),
  body('company').optional().isString(),
  body('city').optional().isString(),
  body('sector').optional().isString(),
  body('contractType').optional().isString(),
  body('salaryMin').optional().isNumeric(),
  body('salaryMax').optional().isNumeric()
];

exports.updateJobRules = [
  body('title').optional().notEmpty().withMessage('ne peut pas être vide'),
  body('salaryMin').optional().isNumeric(),
  body('salaryMax').optional().isNumeric()
];
