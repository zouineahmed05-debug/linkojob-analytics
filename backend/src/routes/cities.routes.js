const router = require('express').Router();
const controller = require('../controllers/cities.controller');

/**
 * @swagger
 * /cities:
 *   get:
 *     summary: Liste des villes avec le nombre d'offres par ville
 *     tags: [Cities]
 *     responses:
 *       200: { description: Liste des villes }
 */
router.get('/', controller.list);

/**
 * @swagger
 * /cities/{name}:
 *   get:
 *     summary: Statistiques d'une ville
 *     tags: [Cities]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Statistiques de la ville }
 */
router.get('/:name', controller.getStats);

/**
 * @swagger
 * /cities/{name}/jobs:
 *   get:
 *     summary: Offres d'une ville
 *     tags: [Cities]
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
 *       200: { description: Offres de la ville }
 */
router.get('/:name/jobs', controller.getJobs);

module.exports = router;
