const Job = require('../models/Job.model');
const { getPagination, buildMeta } = require('../utils/pagination');
const { normalizeCityName } = require('../utils/cityMapping');

async function listCities(dateFilter = {}) {
  const raw = await Job.aggregate([
    { $match: { city: { $nin: [null, ''] }, ...dateFilter } },
    { $group: { _id: '$city', offers: { $sum: 1 }, companies: { $addToSet: '$company' } } }
  ]);

  const grouped = {};
  for (const r of raw) {
    const name = normalizeCityName(r._id);
    if (!name) continue;
    if (!grouped[name]) grouped[name] = { offers: 0, companies: new Set() };
    grouped[name].offers += r.offers;
    r.companies.forEach((c) => grouped[name].companies.add(c));
  }

  return Object.entries(grouped)
    .map(([name, v]) => ({ name, offers: v.offers, companiesCount: v.companies.size }))
    .sort((a, b) => b.offers - a.offers);
}

async function getCityStats(name, dateFilter = {}) {
  // Toutes les valeurs brutes qui se normalisent vers cette ville
  const allRaw = await Job.distinct('city');
  const rawValues = allRaw.filter((raw) => normalizeCityName(raw) === name);
  if (!rawValues.length) return { name, offers: 0, companiesCount: 0 };

  const [stats] = await Job.aggregate([
    { $match: { city: { $in: rawValues }, ...dateFilter } },
    { $group: { _id: null, offers: { $sum: 1 }, companies: { $addToSet: '$company' } } },
    { $project: { _id: 0, offers: 1, companiesCount: { $size: '$companies' } } }
  ]);

  return stats ? { name, ...stats } : { name, offers: 0, companiesCount: 0 };
}

async function getCityJobs(name, query) {
  const allRaw = await Job.distinct('city');
  const rawValues = allRaw.filter((raw) => normalizeCityName(raw) === name);
  const { page, limit, skip } = getPagination(query);
  const filter = { city: { $in: rawValues } };

  const [items, total] = await Promise.all([
    Job.find(filter).sort({ postedAt: -1 }).skip(skip).limit(limit).lean(),
    Job.countDocuments(filter)
  ]);

  return { items, meta: buildMeta({ page, limit, total }) };
}

module.exports = { listCities, getCityStats, getCityJobs };
