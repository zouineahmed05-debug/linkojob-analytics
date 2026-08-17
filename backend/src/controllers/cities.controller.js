const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const citiesService = require('../services/cities.service');
const { buildDateFilter } = require('../utils/dateFilter');
const { buildStatsFilter } = require('../utils/statsFilters');

// Même bug que domains.controller.js : cette route ignorait les filtres
// Domaine, Contrat et Ville, ne gardant que la période — corrigé avec
// buildStatsFilter (les cartes de la page "Villes" respectent maintenant
// les mêmes filtres que le reste du site).
exports.list = asyncHandler(async (req, res) => {
  const cities = await citiesService.listCities(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data: cities, message: 'Liste des villes' });
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await citiesService.getCityStats(req.params.name, buildDateFilter(req.query));
  ApiResponse.send(res, { data: stats, message: 'Statistiques de la ville' });
});

exports.getJobs = asyncHandler(async (req, res) => {
  const { items, meta } = await citiesService.getCityJobs(req.params.name, req.query);
  ApiResponse.send(res, { data: items, meta, message: 'Offres de la ville' });
});
