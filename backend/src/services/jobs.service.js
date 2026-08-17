const Job = require('../models/Job.model');
const ApiError = require('../utils/ApiError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { getRawValuesForDomain, buildDomainFilter } = require('./domains.service');
const { normalizeSector, normalizeSectorFromJob } = require('../utils/sectorMapping');
const { normalizeContract } = require('../utils/contractMapping');
const { buildCityFilter } = require('../utils/statsFilters');
const { buildMoroccanCityMatch } = require('../utils/cityMapping');
const {
  withDerivedLevels, buildExperienceFilter, buildEducationFilter
} = require('../utils/levelExtractor');

/**
 * Retrouve toutes les valeurs brutes de contractType qui appartiennent
 * à une catégorie normalisée donnée (ex: "CDI" -> "Contrat permanent",
 * "Durée Indéterminée", "Unbefristeter Vertrag", ...).
 * Même logique que getRawValuesForDomain dans domains.service.js.
 */
async function getRawValuesForContract(broadName) {
  const allRawValues = await Job.distinct('contractType');
  return allRawValues.filter((raw) => normalizeContract(raw) === broadName);
}

/**
 * Construit le filtre Mongo à partir des query params du Front-End.
 * Toutes les clés sont optionnelles.
 */
async function buildFilter(query) {
  const {
    q, city, sector, company, contract, experience, education,
    remote, salaryMin, salaryMax
  } = query;

  const filter = {};
  const andConditions = [];

  if (q) filter.$text = { $search: q };
  if (city) {
    andConditions.push(buildCityFilter(city));
  } else {
    // Le site couvre exclusivement le marché marocain : même sans filtre
    // ville explicite, on exclut les offres dont la ville n'est pas
    // reconnue comme marocaine (les offres sans ville renseignée restent
    // visibles, voir buildMoroccanCityMatch).
    andConditions.push(await buildMoroccanCityMatch(Job));
  }

  // ?sector= attend une grande catégorie normalisée (ex: "Informatique & Tech").
  // buildDomainFilter priorise sectorField (fiable) et ne retombe sur les
  // mots-clés de relevanceCategory que pour les offres où sectorField est absent.
  if (sector) {
    andConditions.push(await buildDomainFilter(sector));
  }

  if (company) filter.company = company;
  if (contract) {
    const rawValues = await getRawValuesForContract(contract);
    filter.contractType = rawValues.length ? { $in: rawValues } : contract;
  }
  if (remote) filter.remotePolicy = remote;

  // Pas de champs experienceLevel/educationLevel en base : on filtre par
  // mots-clés détectés dans le résumé de l'offre (voir levelExtractor.js).
  if (experience) {
    const cond = buildExperienceFilter(experience);
    if (cond) andConditions.push(cond);
  }
  if (education) {
    const cond = buildEducationFilter(education);
    if (cond) andConditions.push(cond);
  }
  if (andConditions.length) filter.$and = andConditions;

  if (salaryMin || salaryMax) {
    filter.salaryMax = filter.salaryMax || {};
    if (salaryMin) filter.salaryMax.$gte = Number(salaryMin);
    if (salaryMax) filter.salaryMin = { $lte: Number(salaryMax) };
  }

  return filter;
}

function buildSort(sortParam) {
  // ?sort=-postedAt (défaut), ?sort=salaryMin, ?sort=-salaryMax ...
  if (!sortParam) return { postedAt: -1 };
  const direction = sortParam.startsWith('-') ? -1 : 1;
  const field = sortParam.replace(/^-/, '');
  return { [field]: direction };
}

/**
 * Garantit un titre affichable même si le vrai champ "title" est absent :
 * on construit "<Catégorie de poste> chez <Entreprise>" à partir des
 * champs confirmés, pour ressembler à un vrai titre d'offre plutôt qu'à
 * une étiquette brute.
 */
function withDisplayTitle(job) {
  if (!job) return job;

  let displayTitle = job.title || job.jobTitle || job.positionTitle;

  if (!displayTitle) {
    const role = job.relevanceCategory || (job.shortSummary ? job.shortSummary.split('.')[0].slice(0, 70) : null) || 'Offre d\'emploi';
    displayTitle = job.company ? `${role} chez ${job.company}` : role;
  }

  return { ...job, title: displayTitle };
}

function enrichJob(job) {
  const enriched = withDisplayTitle(withDerivedLevels(job));
  // "domain" = version lisible de relevanceCategory (ex: "Public Procurement" -> "Juridique").
  // On garde relevanceCategory tel quel pour référence/debug.
  return { ...enriched, domain: normalizeSectorFromJob(job) };
}

async function listJobs(query) {
  const filter = await buildFilter(query);
  const sort = buildSort(query.sort);
  const { page, limit, skip } = getPagination(query);

  const [items, total] = await Promise.all([
    Job.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Job.countDocuments(filter)
  ]);

  return { items: items.map(enrichJob), meta: buildMeta({ page, limit, total }) };
}

async function getJobById(id) {
  const job = await Job.findById(id).lean();
  if (!job) throw ApiError.notFound('Offre introuvable');
  return enrichJob(job);
}

async function createJob(payload) {
  return Job.create(payload);
}

async function updateJob(id, payload) {
  const job = await Job.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!job) throw ApiError.notFound('Offre introuvable');
  return job;
}

async function deleteJob(id) {
  const job = await Job.findByIdAndDelete(id);
  if (!job) throw ApiError.notFound('Offre introuvable');
  return job;
}

module.exports = { listJobs, getJobById, createJob, updateJob, deleteJob, buildFilter, buildSort };
