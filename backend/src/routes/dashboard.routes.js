const router = require('express').Router();
const controller = require('../controllers/dashboard.controller');

/**
 * @swagger
 * /dashboard/stats:
 *   get:
 *     summary: Statistiques globales (offres, entreprises, villes, secteurs)
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Statistiques globales }
 */
router.get('/stats', controller.getStats);

/**
 * @swagger
 * /dashboard/sectors:
 *   get:
 *     summary: Répartition des offres par secteur
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Répartition par secteur }
 */
router.get('/sectors', controller.getSectorDistribution);

/**
 * @swagger
 * /dashboard/cities:
 *   get:
 *     summary: Répartition des offres par ville
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Répartition par ville }
 */
router.get('/cities', controller.getCityDistribution);

/**
 * @swagger
 * /dashboard/contracts:
 *   get:
 *     summary: Répartition des offres par type de contrat
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Répartition par contrat }
 */
router.get('/contracts', controller.getContractDistribution);

/**
 * @swagger
 * /dashboard/remote:
 *   get:
 *     summary: Répartition des offres par mode de travail (sur site / hybride / télétravail)
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Répartition par mode de travail }
 */
router.get('/remote', controller.getRemoteDistribution);

/**
 * @swagger
 * /dashboard/experience:
 *   get:
 *     summary: Répartition des offres par niveau d'expérience
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Répartition par expérience }
 */
router.get('/experience', controller.getExperienceDistribution);

/**
 * @swagger
 * /dashboard/education:
 *   get:
 *     summary: Répartition des offres par niveau d'études
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Répartition par niveau d'études }
 */
router.get('/education', controller.getEducationDistribution);

/**
 * @swagger
 * /dashboard/top-companies:
 *   get:
 *     summary: Top entreprises par nombre d'offres
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Top entreprises }
 */
router.get('/top-companies', controller.getTopCompanies);

/**
 * @swagger
 * /dashboard/top-skills:
 *   get:
 *     summary: Top compétences les plus demandées
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Top compétences }
 */
router.get('/top-skills', controller.getTopSkills);

/**
 * @swagger
 * /dashboard/date-range:
 *   get:
 *     summary: Date de l'offre la plus ancienne et la plus récente (pour borner le sélecteur de période)
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Plage de dates disponible }
 */
router.get('/date-range', controller.getDateRange);

/**
 * @swagger
 * /dashboard/salaries:
 *   get:
 *     summary: Statistiques sur les salaires (min, max, moyenne)
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Statistiques des salaires }
 */
router.get('/salaries', controller.getSalaryStats);

module.exports = router;
