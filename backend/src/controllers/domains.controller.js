const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const domainsService = require('../services/domains.service');
const { buildDateFilter } = require('../utils/dateFilter');
const { buildStatsFilter } = require('../utils/statsFilters');

// BUG corrigé : cette route ne construisait qu'un filtre de date
// (buildDateFilter), en ignorant complètement les filtres Domaine, Contrat
// et Ville de la barre globale — les cartes de la page "Domaines"
// n'étaient donc JAMAIS affectées par ces filtres, contrairement à toutes
// les autres statistiques du Dashboard (qui, elles, utilisent déjà
// buildStatsFilter). buildStatsFilter combine les quatre (période +
// domaine + contrat + ville) en un seul $match Mongo cohérent.
exports.list = asyncHandler(async (req, res) => {
  const domains = await domainsService.listDomains(await buildStatsFilter(req.query));
  ApiResponse.send(res, { data: domains, message: 'Liste des secteurs' });
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await domainsService.getDomainStats(req.params.name, buildDateFilter(req.query));
  ApiResponse.send(res, { data: stats, message: 'Statistiques du secteur' });
});

exports.getJobs = asyncHandler(async (req, res) => {
  const { items, meta } = await domainsService.getDomainJobs(req.params.name, req.query);
  ApiResponse.send(res, { data: items, meta, message: 'Offres du secteur' });
});
