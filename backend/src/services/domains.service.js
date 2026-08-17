const Job = require('../models/Job.model');
const { getPagination, buildMeta } = require('../utils/pagination');
const { normalizeSector, normalizeSectorFromJob, SECTOR_FIELD_MAP } = require('../utils/sectorMapping');

/**
 * Les "domaines" sont dérivés en priorité de `sectorField` (propre, mais
 * présent sur ~46% des offres seulement), avec repli sur `relevanceCategory`
 * puis `industryKey` regroupés via des mots-clés (voir sectorMapping.js)
 * pour les offres où sectorField est absent ou "UNSPECIFIED".
 */
async function listDomains(dateFilter = {}) {
  const raw = await Job.aggregate([
    { $match: { relevanceCategory: { $ne: null }, ...dateFilter } },
    {
      $group: {
        _id: { sectorField: '$sectorField', relevanceCategory: '$relevanceCategory', industryKey: '$industryKey' },
        offers: { $sum: 1 }
      }
    }
  ]);

  const grouped = {};
  for (const r of raw) {
    const broad = normalizeSectorFromJob(r._id);
    grouped[broad] = (grouped[broad] || 0) + r.offers;
  }

  return Object.entries(grouped)
    .map(([name, offers]) => ({ name, offers }))
    .sort((a, b) => b.offers - a.offers);
}

/**
 * Construit le filtre Mongo pour "toutes les offres appartenant à cette
 * grande catégorie" : priorité à sectorField quand il matche directement,
 * sinon on retombe sur les valeurs brutes de relevanceCategory qui
 * matchent par mots-clés (uniquement pour les offres où sectorField est
 * absent/UNSPECIFIED, pour ne pas contredire une classification sectorField
 * déjà fiable).
 */
async function buildDomainFilter(broadName) {
  const sectorEnums = Object.entries(SECTOR_FIELD_MAP)
    .filter(([, mapped]) => mapped === broadName)
    .map(([enumValue]) => enumValue);

  const allRelevance = await Job.distinct('relevanceCategory');
  const relevanceValues = allRelevance.filter((raw) => normalizeSector(raw) === broadName);

  const orConditions = [];
  if (sectorEnums.length) orConditions.push({ sectorField: { $in: sectorEnums } });
  if (relevanceValues.length) {
    orConditions.push({
      sectorField: { $in: [null, '', 'UNSPECIFIED'] },
      relevanceCategory: { $in: relevanceValues }
    });
  }

  return orConditions.length ? { $or: orConditions } : { _id: null }; // aucun résultat si rien ne matche
}

/**
 * Conservé pour compatibilité : liste juste les valeurs brutes de
 * relevanceCategory (utilisé par certains anciens appels). Préférer
 * buildDomainFilter() pour filtrer des offres par domaine.
 */
async function getRawValuesForDomain(broadName) {
  const allRawValues = await Job.distinct('relevanceCategory');
  return allRawValues.filter((raw) => normalizeSector(raw) === broadName);
}

async function getDomainStats(name, dateFilter = {}) {
  const domainFilter = await buildDomainFilter(name);
  const filter = Object.keys(dateFilter).length ? { $and: [domainFilter, dateFilter] } : domainFilter;

  const [stats] = await Job.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        offers: { $sum: 1 },
        companies: { $addToSet: '$company' }
      }
    },
    { $project: { _id: 0, offers: 1, companiesCount: { $size: '$companies' } } }
  ]);

  return stats ? { name, ...stats } : { name, offers: 0, companiesCount: 0 };
}

async function getDomainJobs(name, query) {
  const filter = await buildDomainFilter(name);
  const { page, limit, skip } = getPagination(query);

  const [items, total] = await Promise.all([
    Job.find(filter).sort({ postedAt: -1 }).skip(skip).limit(limit).lean(),
    Job.countDocuments(filter)
  ]);

  return { items, meta: buildMeta({ page, limit, total }) };
}

module.exports = { listDomains, getDomainStats, getDomainJobs, getRawValuesForDomain, buildDomainFilter };
