const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const trendsService = require('../services/trends.service');
const { buildDateFilter } = require('../utils/dateFilter');
const { buildStatsFilter, buildExtraFilter } = require('../utils/statsFilters');

// Même bug que domains/cities/companies.controller.js : /trends/monthly
// est appelé avec les filtres Domaine/Contrat/Ville (via TrendChart,
// utilisé sur Dashboard ET Tendances) mais ne les appliquait pas. Ici,
// contrairement aux autres endpoints, la période et le reste des filtres
// sont transmis SÉPARÉMENT (buildDateFilter + buildExtraFilter) car le
// service a sa propre logique de repli sur "N derniers mois" en l'absence
// de période explicite — un besoin que buildStatsFilter seul ne permet
// pas d'exprimer une fois tout fusionné. /trends/top-skills n'a pas ce
// besoin particulier : buildStatsFilter suffit.
exports.getMonthlyEvolution = asyncHandler(async (req, res) => {
  const data = await trendsService.getMonthlyEvolution(
    req.query.months,
    buildDateFilter(req.query),
    await buildExtraFilter(req.query)
  );
  ApiResponse.send(res, { data, message: 'Évolution mensuelle des offres' });
});

exports.getGrowingSectors = asyncHandler(async (req, res) => {
  const data = await trendsService.getGrowingSectors(req.query.limit);
  ApiResponse.send(res, { data, message: 'Secteurs les plus recruteurs' });
});

exports.getTopSkills = asyncHandler(async (req, res) => {
  const data = await trendsService.getTopSkillsTrend(req.query.limit, await buildStatsFilter(req.query));
  ApiResponse.send(res, { data, message: 'Compétences les plus demandées' });
});
