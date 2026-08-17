const Job = require('../models/Job.model');
const Company = require('../models/Company.model');
const { normalizeSector, normalizeSectorFromJob } = require('../utils/sectorMapping');
const { companyMatchFilter } = require('../utils/companyFilters');
const { normalizeContract } = require('../utils/contractMapping');
const { normalizeCityName } = require('../utils/cityMapping');

// filter vient de buildStatsFilter(req.query) — {} si aucun filtre choisi,
// ou la combinaison période + domaine + contrat + ville (+ validité
// géographique, voir buildMoroccanCityMatch dans statsFilters.js) sinon.
// On le fusionne dans chaque $match.

async function getGlobalStats(filter = {}) {
  const baseMatch = filter;

  const [totalOffers, cities, rawSectors, companyNames] = await Promise.all([
    Job.countDocuments(baseMatch),
    Job.distinct('city', baseMatch),
    Job.distinct('relevanceCategory', baseMatch),
    Job.distinct('company', baseMatch)
  ]);

  const broadSectors = new Set(rawSectors.filter(Boolean).map(normalizeSector));
  const normalizedCities = new Set(cities.map(normalizeCityName).filter(Boolean));

  // Sur un filtre actif (période, domaine, contrat ou ville), "totalCompanies"
  // = entreprises ayant publié au moins une offre correspondante (pas le
  // total global de la collection Company).
  const totalCompanies = Object.keys(filter).length
    ? companyNames.filter(Boolean).length
    : await Company.countDocuments();

  return {
    totalOffers,
    totalCompanies,
    totalCities: normalizedCities.size,
    totalDomains: broadSectors.size
  };
}

async function getSectorDistribution(dateFilter = {}) {
  const raw = await Job.aggregate([
    { $match: { relevanceCategory: { $ne: null }, ...dateFilter } },
    {
      $group: {
        _id: { sectorField: '$sectorField', relevanceCategory: '$relevanceCategory', industryKey: '$industryKey' },
        value: { $sum: 1 }
      }
    }
  ]);

  const grouped = {};
  for (const r of raw) {
    const broad = normalizeSectorFromJob(r._id);
    grouped[broad] = (grouped[broad] || 0) + r.value;
  }

  return Object.entries(grouped)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

async function getCityDistribution(dateFilter = {}) {
  const raw = await Job.aggregate([
    { $match: { city: { $nin: [null, ''] }, ...dateFilter } },
    { $group: { _id: '$city', offres: { $sum: 1 } } }
  ]);

  const grouped = {};
  for (const r of raw) {
    const name = normalizeCityName(r._id);
    if (!name) continue;
    grouped[name] = (grouped[name] || 0) + r.offres;
  }

  return Object.entries(grouped)
    .map(([name, offres]) => ({ name, offres }))
    .sort((a, b) => b.offres - a.offres);
}

async function getContractDistribution(dateFilter = {}) {
  const raw = await Job.aggregate([
    { $match: { contractType: { $nin: [null, ''] }, ...dateFilter } },
    { $group: { _id: '$contractType', value: { $sum: 1 } } }
  ]);

  const grouped = {};
  for (const r of raw) {
    const broad = normalizeContract(r._id);
    grouped[broad] = (grouped[broad] || 0) + r.value;
  }

  return Object.entries(grouped)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

async function getRemoteDistribution(dateFilter = {}) {
  return Job.aggregate([
    { $match: { remotePolicy: { $nin: [null, ''] }, ...dateFilter } },
    { $group: { _id: '$remotePolicy', value: { $sum: 1 } } },
    { $project: { _id: 0, name: '$_id', value: 1 } },
    { $sort: { value: -1 } }
  ]);
}

async function getExperienceDistribution(dateFilter = {}) {
  return Job.aggregate([
    { $match: { experienceLevel: { $nin: [null, ''] }, ...dateFilter } },
    { $group: { _id: '$experienceLevel', value: { $sum: 1 } } },
    { $project: { _id: 0, name: '$_id', value: 1 } },
    { $sort: { value: -1 } }
  ]);
}

async function getEducationDistribution(dateFilter = {}) {
  return Job.aggregate([
    { $match: { educationLevel: { $nin: [null, ''] }, ...dateFilter } },
    { $group: { _id: '$educationLevel', value: { $sum: 1 } } },
    { $project: { _id: 0, name: '$_id', value: 1 } },
    { $sort: { value: -1 } }
  ]);
}

async function getTopCompanies(limit = 10, dateFilter = {}) {
  return Job.aggregate([
    { $match: { ...companyMatchFilter('company'), ...dateFilter } },
    { $group: { _id: '$company', offers: { $sum: 1 } } },
    { $project: { _id: 0, name: '$_id', offers: 1 } },
    { $sort: { offers: -1 } },
    { $limit: Number(limit) }
  ]);
}

async function getTopSkills(limit = 12, dateFilter = {}) {
  return Job.aggregate([
    { $match: { ...dateFilter } },
    { $unwind: '$skillKeys' },
    { $group: { _id: '$skillKeys', demand: { $sum: 1 } } },
    { $project: { _id: 0, name: '$_id', demand: 1 } },
    { $sort: { demand: -1 } },
    { $limit: Number(limit) }
  ]);
}

async function getDateRange() {
  // Une même date exacte partagée par un très grand nombre d'offres est
  // presque sûrement une valeur "par défaut" du scraper (ex: 01/01/2022
  // utilisé quand la vraie date de publication n'a pas pu être extraite),
  // pas une vraie date de publication. On l'exclut du calcul de la borne.
  const suspicious = await Job.aggregate([
    { $match: { postedAt: { $ne: null } } },
    { $group: { _id: '$postedAt', count: { $sum: 1 } } },
    { $match: { count: { $gt: 20 } } }
  ]);
  const excludedDates = suspicious.map((s) => s._id);

  const match = { postedAt: { $ne: null } };
  if (excludedDates.length) match.postedAt = { $ne: null, $nin: excludedDates };

  const [range] = await Job.aggregate([
    { $match: match },
    { $group: { _id: null, minDate: { $min: '$postedAt' }, maxDate: { $max: '$postedAt' } } },
    { $project: { _id: 0, minDate: 1, maxDate: 1 } }
  ]);

  // La borne de fin ne doit jamais dépasser aujourd'hui, même si des
  // offres ont une date future erronée en base.
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const maxDate = range?.maxDate && range.maxDate < today ? range.maxDate : today;

  return {
    minDate: range?.minDate || null,
    maxDate,
    excludedSuspiciousDates: excludedDates.length
  };
}

async function getSalaryStats(dateFilter = {}) {
  const [stats] = await Job.aggregate([
    { $match: { salaryMin: { $ne: null }, salaryMax: { $ne: null }, ...dateFilter } },
    {
      $group: {
        _id: null,
        avgMin: { $avg: '$salaryMin' },
        avgMax: { $avg: '$salaryMax' },
        min: { $min: '$salaryMin' },
        max: { $max: '$salaryMax' },
        count: { $sum: 1 }
      }
    },
    { $project: { _id: 0, avgMin: 1, avgMax: 1, min: 1, max: 1, count: 1 } }
  ]);

  // Si aucune offre ne contient de salaire, on renvoie une structure vide
  // plutôt que null pour que le Front-End n'ait pas à gérer un cas spécial.
  return stats || { avgMin: 0, avgMax: 0, min: 0, max: 0, count: 0 };
}

module.exports = {
  getGlobalStats,
  getSectorDistribution,
  getCityDistribution,
  getContractDistribution,
  getRemoteDistribution,
  getExperienceDistribution,
  getEducationDistribution,
  getTopCompanies,
  getTopSkills,
  getDateRange,
  getSalaryStats
};
