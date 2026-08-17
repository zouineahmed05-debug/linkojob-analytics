const router = require('express').Router();
const controller = require('../controllers/domains.controller');

/**
 * @swagger
 * /domains:
 *   get:
 *     summary: Liste des secteurs avec le nombre d'offres par secteur
 *     tags: [Domains]
 *     responses:
 *       200: { description: Liste des secteurs }
 */
router.get('/', controller.list);

/**
 * @swagger
 * /domains/{name}:
 *   get:
 *     summary: Statistiques d'un secteur
 *     tags: [Domains]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Statistiques du secteur }
 */
router.get('/:name', controller.getStats);

/**
 * @swagger
 * /domains/{name}/jobs:
 *   get:
 *     summary: Offres d'un secteur
 *     tags: [Domains]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Offres du secteur }
 */
router.get('/:name/jobs', controller.getJobs);

module.exports = router;
