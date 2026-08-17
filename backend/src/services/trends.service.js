const Job = require('../models/Job.model');
const { normalizeSector } = require('../utils/sectorMapping');

const MONTHS_FR = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

async function getMonthlyEvolution(monthsBack = 12, dateFilter = {}, extraFilter = {}) {
  let postedAtMatch;

  if (Object.keys(dateFilter).length) {
    // Une période explicite prime sur "N derniers mois"
    postedAtMatch = dateFilter.postedAt;
  } else {
    const since = new Date();
    since.setMonth(since.getMonth() - monthsBack);
    postedAtMatch = { $gte: since };
  }

  // BUG corrigé : le filtre Domaine/Contrat/Ville (extraFilter) n'était
  // pas transmis jusqu'ici — /trends/monthly (utilisé par TrendChart sur
  // le Dashboard ET sur Tendances) ignorait donc ces filtres.
  const raw = await Job.aggregate([
    { $match: { postedAt: postedAtMatch, ...extraFilter } },
    {
      $group: {
        _id: { year: { $year: '$postedAt' }, month: { $month: '$postedAt' } },
        offres: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  return raw.map((r) => ({
    month: MONTHS_FR[r._id.month - 1],
    year: r._id.year,
    offres: r.offres
  }));
}

async function getGrowingSectors(limit = 8) {
  // Compare les 30 derniers jours vs les 30 jours précédents pour estimer une croissance
  const now = new Date();
  const last30 = new Date(now);
  last30.setDate(now.getDate() - 30);
  const prev30 = new Date(now);
  prev30.setDate(now.getDate() - 60);

  const [recent, previous] = await Promise.all([
    Job.aggregate([
      { $match: { postedAt: { $gte: last30 }, relevanceCategory: { $ne: null } } },
      { $group: { _id: '$relevanceCategory', count: { $sum: 1 } } }
    ]),
    Job.aggregate([
      { $match: { postedAt: { $gte: prev30, $lt: last30 }, relevanceCategory: { $ne: null } } },
      { $group: { _id: '$relevanceCategory', count: { $sum: 1 } } }
    ])
  ]);

  const groupByBroadSector = (rows) => {
    const grouped = {};
    for (const row of rows) {
      const broad = normalizeSector(row._id);
      grouped[broad] = (grouped[broad] || 0) + row.count;
    }
    return grouped;
  };

  const recentGrouped = groupByBroadSector(recent);
  const previousGrouped = groupByBroadSector(previous);

  return Object.entries(recentGrouped)
    .map(([sector, count]) => {
      const before = previousGrouped[sector] || 0;
      const growth = before === 0 ? 100 : Number((((count - before) / before) * 100).toFixed(1));
      return { sector, growth };
    })
    .sort((a, b) => b.growth - a.growth)
    .slice(0, limit);
}

async function getTopSkillsTrend(limit = 12, dateFilter = {}) {
  return Job.aggregate([
    { $match: { ...dateFilter } },
    { $unwind: '$skillKeys' },
    { $group: { _id: '$skillKeys', demand: { $sum: 1 } } },
    { $project: { _id: 0, name: '$_id', demand: 1 } },
    { $sort: { demand: -1 } },
    { $limit: Number(limit) }
  ]);
}

module.exports = { getMonthlyEvolution, getGrowingSectors, getTopSkillsTrend };
