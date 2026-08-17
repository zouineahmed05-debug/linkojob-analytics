const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const dashboardService = require('../services/dashboard.service');
const { buildStatsFilter } = require('../utils/statsFilters');

// Toutes les routes /dashboard/* acceptent ?startDate=YYYY-MM-DD,
// ?endDate=YYYY-MM-DD, ?domain=..., ?contract=... et ?city=... (combinables)
// pour restreindre les statistiques. Voir utils/statsFilters.js.

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getGlobalStats(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data: stats, message: 'Statistiques globales' });
});

exports.getSectorDistribution = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSectorDistribution(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: 'Répartition par secteur' });
});

exports.getCityDistribution = asyncHandler(async (req, res) => {
  const data = await dashboardService.getCityDistribution(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: 'Répartition par ville' });
});

exports.getContractDistribution = asyncHandler(async (req, res) => {
  const data = await dashboardService.getContractDistribution(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: 'Répartition par type de contrat' });
});

exports.getRemoteDistribution = asyncHandler(async (req, res) => {
  const data = await dashboardService.getRemoteDistribution(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: 'Répartition par mode de travail' });
});

exports.getExperienceDistribution = asyncHandler(async (req, res) => {
  const data = await dashboardService.getExperienceDistribution(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: "Répartition par niveau d'expérience" });
});

exports.getEducationDistribution = asyncHandler(async (req, res) => {
  const data = await dashboardService.getEducationDistribution(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: "Répartition par niveau d'études" });
});

exports.getTopCompanies = asyncHandler(async (req, res) => {
  const data = await dashboardService.getTopCompanies(req.query.limit, await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: 'Top entreprises' });
});

exports.getTopSkills = asyncHandler(async (req, res) => {
  const data = await dashboardService.getTopSkills(req.query.limit, await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: 'Top compétences' });
});

exports.getDateRange = asyncHandler(async (req, res) => {
  // Bornes min/max volontairement calculées sur TOUTE la base (jamais
  // filtrées par domaine/contrat/ville) : elles servent à borner le
  // sélecteur de date lui-même, pas à refléter le sous-ensemble filtré.
  const data = await dashboardService.getDateRange();
  ApiResponse.send(res, { data, message: "Plage de dates disponible (offre la plus ancienne / la plus récente)" });
});

exports.getSalaryStats = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSalaryStats(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: 'Statistiques des salaires' });
});
