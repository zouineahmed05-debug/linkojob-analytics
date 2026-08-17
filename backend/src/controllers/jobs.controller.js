const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const jobsService = require('../services/jobs.service');

exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await jobsService.listJobs(req.query);
  ApiResponse.send(res, { data: items, meta, message: 'Liste des offres' });
});

exports.getById = asyncHandler(async (req, res) => {
  const job = await jobsService.getJobById(req.params.id);
  ApiResponse.send(res, { data: job, message: 'Détail de l\'offre' });
});

exports.create = asyncHandler(async (req, res) => {
  const job = await jobsService.createJob(req.body);
  ApiResponse.send(res, { statusCode: 201, data: job, message: 'Offre créée' });
});

exports.update = asyncHandler(async (req, res) => {
  const job = await jobsService.updateJob(req.params.id, req.body);
  ApiResponse.send(res, { data: job, message: 'Offre mise à jour' });
});

exports.remove = asyncHandler(async (req, res) => {
  await jobsService.deleteJob(req.params.id);
  ApiResponse.send(res, { data: null, message: 'Offre supprimée' });
});
