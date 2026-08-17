const router = require('express').Router();
const controller = require('../controllers/trends.controller');

/**
 * @swagger
 * /trends/monthly:
 *   get:
 *     summary: Évolution mensuelle du nombre d'offres
 *     tags: [Trends]
 *     parameters:
 *       - in: query
 *         name: months
 *         schema: { type: integer }
 *         description: Nombre de mois à remonter (défaut 12)
 *     responses:
 *       200: { description: Évolution mensuelle }
 */
router.get('/monthly', controller.getMonthlyEvolution);

/**
 * @swagger
 * /trends/growing-sectors:
 *   get:
 *     summary: Secteurs les plus recruteurs (croissance sur 30 jours)
 *     tags: [Trends]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Secteurs en croissance }
 */
router.get('/growing-sectors', controller.getGrowingSectors);

/**
 * @swagger
 * /trends/top-skills:
 *   get:
 *     summary: Compétences les plus demandées
 *     tags: [Trends]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Top compétences }
 */
router.get('/top-skills', controller.getTopSkills);

module.exports = router;
