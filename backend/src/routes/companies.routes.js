const router = require('express').Router();
const controller = require('../controllers/companies.controller');
const validate = require('../middleware/validate');
const {
  listCompaniesRules, idParamRule, createCompanyRules, updateCompanyRules
} = require('../validators/company.validator');

/**
 * @swagger
 * /companies:
 *   get:
 *     summary: Liste des entreprises
 *     tags: [Companies]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *       - in: query
 *         name: sector
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Liste paginée des entreprises }
 *   post:
 *     summary: Créer une entreprise
 *     tags: [Companies]
 *     responses:
 *       201: { description: Entreprise créée }
 */
router.get('/', listCompaniesRules, validate, controller.list);
router.post('/', createCompanyRules, validate, controller.create);

/**
 * @swagger
 * /companies/{id}:
 *   get:
 *     summary: Détail d'une entreprise
 *     tags: [Companies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Détail de l'entreprise }
 *   put:
 *     summary: Mettre à jour une entreprise
 *     tags: [Companies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Entreprise mise à jour }
 *   delete:
 *     summary: Supprimer une entreprise
 *     tags: [Companies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Entreprise supprimée }
 */
router.get('/:id', idParamRule, validate, controller.getById);
router.put('/:id', idParamRule, updateCompanyRules, validate, controller.update);
router.delete('/:id', idParamRule, validate, controller.remove);

/**
 * @swagger
 * /companies/{id}/jobs:
 *   get:
 *     summary: Offres d'une entreprise
 *     tags: [Companies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Offres de l'entreprise }
 */
router.get('/:id/jobs', idParamRule, validate, controller.getJobs);

module.exports = router;
