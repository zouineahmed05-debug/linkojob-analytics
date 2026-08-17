const router = require('express').Router();
const controller = require('../controllers/jobs.controller');
const validate = require('../middleware/validate');
const {
  listJobsRules, idParamRule, createJobRules, updateJobRules
} = require('../validators/job.validator');
const { EXPERIENCE_LEVELS, EDUCATION_LEVELS } = require('../utils/levelExtractor');

/**
 * @swagger
 * /jobs/meta/levels:
 *   get:
 *     summary: Niveaux d'expérience et d'études disponibles pour les filtres
 *     tags: [Jobs]
 *     responses:
 *       200: { description: Listes des niveaux disponibles }
 */
router.get('/meta/levels', (req, res) => {
  res.json({
    success: true,
    message: "Niveaux d'expérience et d'études",
    data: { experienceLevels: EXPERIENCE_LEVELS, educationLevels: EDUCATION_LEVELS }
  });
});

/**
 * @swagger
 * /jobs:
 *   get:
 *     summary: Liste des offres d'emploi (recherche, filtres, tri, pagination)
 *     tags: [Jobs]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Recherche plein texte (titre, description, compétences)
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: sector
 *         schema: { type: string }
 *       - in: query
 *         name: company
 *         schema: { type: string }
 *       - in: query
 *         name: contract
 *         schema: { type: string }
 *         description: CDI, CDD, Stage, Freelance, Intérim...
 *       - in: query
 *         name: experience
 *         schema: { type: string }
 *       - in: query
 *         name: education
 *         schema: { type: string }
 *       - in: query
 *         name: remote
 *         schema: { type: string }
 *         description: Sur site, Hybride, Télétravail
 *       - in: query
 *         name: salaryMin
 *         schema: { type: number }
 *       - in: query
 *         name: salaryMax
 *         schema: { type: number }
 *       - in: query
 *         name: sort
 *         schema: { type: string }
 *         description: "Champ de tri, ex: -postedAt, salaryMin"
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Liste paginée des offres
 *   post:
 *     summary: Créer une offre d'emploi
 *     tags: [Jobs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       201:
 *         description: Offre créée
 */
router.get('/', listJobsRules, validate, controller.list);
router.post('/', createJobRules, validate, controller.create);

/**
 * @swagger
 * /jobs/{id}:
 *   get:
 *     summary: Détail d'une offre
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Détail de l'offre }
 *       404: { description: Offre introuvable }
 *   put:
 *     summary: Mettre à jour une offre
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Offre mise à jour }
 *   delete:
 *     summary: Supprimer une offre
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Offre supprimée }
 */
router.get('/:id', idParamRule, validate, controller.getById);
router.put('/:id', idParamRule, updateJobRules, validate, controller.update);
router.delete('/:id', idParamRule, validate, controller.remove);

module.exports = router;
