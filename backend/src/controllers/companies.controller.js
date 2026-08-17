const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const companiesService = require('../services/companies.service');
const { buildStatsFilter } = require('../utils/statsFilters');

// Même bug que domains/cities.controller.js : seule la période était
// transmise, Domaine/Contrat/Ville étaient ignorés sur la liste des
// entreprises — corrigé avec buildStatsFilter.
exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await companiesService.listCompanies(req.query, await buildStatsFilter(req.query));
  ApiResponse.send(res, { data: items, meta, message: 'Liste des entreprises' });
});

exports.getById = asyncHandler(async (req, res) => {
  const company = await companiesService.getCompanyById(req.params.id);
  ApiResponse.send(res, { data: company, message: 'Détail de l\'entreprise' });
});

exports.getJobs = asyncHandler(async (req, res) => {
  const { company, items, meta } = await companiesService.getCompanyJobs(req.params.id, req.query);
  ApiResponse.send(res, { data: { company, jobs: items }, meta, message: "Offres de l'entreprise" });
});

exports.create = asyncHandler(async (req, res) => {
  const company = await companiesService.createCompany(req.body);
  ApiResponse.send(res, { statusCode: 201, data: company, message: 'Entreprise créée' });
});

exports.update = asyncHandler(async (req, res) => {
  const company = await companiesService.updateCompany(req.params.id, req.body);
  ApiResponse.send(res, { data: company, message: 'Entreprise mise à jour' });
});

exports.remove = asyncHandler(async (req, res) => {
  await companiesService.deleteCompany(req.params.id);
  ApiResponse.send(res, { data: null, message: 'Entreprise supprimée' });
});
