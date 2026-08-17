const Company = require('../models/Company.model');
const Job = require('../models/Job.model');
const ApiError = require('../utils/ApiError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { companyMatchFilter } = require('../utils/companyFilters');

async function listCompanies(query, dateFilter = {}) {
  const { q, sector } = query;
  const { page, limit, skip } = getPagination(query, 12);

  // Si une période est active, on ne peut plus se fier au champ jobCount
  // stocké sur Company (qui compte TOUTES les offres, sans date) : on
  // recalcule le nombre d'offres par entreprise directement depuis Job,
  // filtré sur la période choisie.
  if (Object.keys(dateFilter).length) {
    const match = { ...companyMatchFilter('company'), ...dateFilter };
    if (q) match.company = { ...match.company, $regex: q, $options: 'i' };

    const all = await Job.aggregate([
      { $match: match },
      { $group: { _id: '$company', jobCount: { $sum: 1 } } },
      { $sort: { jobCount: -1 } }
    ]);

    const total = all.length;
    const items = all.slice(skip, skip + limit).map((r) => ({ _id: r._id, name: r._id, jobCount: r.jobCount }));

    return { items, meta: buildMeta({ page, limit, total }) };
  }

  // Comportement original (sans filtre de date), inchangé.
  const filter = { ...companyMatchFilter('name') };
  if (q) filter.$text = { $search: q };
  if (sector) filter.sector = sector;
  // ⚠️ pas de champ "city" fiable côté entreprise (voir Company.model.js) —
  // le filtre ville n'est donc appliqué que côté offres (/jobs?city=)

  const sort = query.sort === 'name' ? { name: 1 } : { jobCount: -1 };

  const [items, total] = await Promise.all([
    Company.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Company.countDocuments(filter)
  ]);

  return { items, meta: buildMeta({ page, limit, total }) };
}

async function getCompanyById(id) {
  const company = await Company.findById(id).lean();
  if (!company) throw ApiError.notFound('Entreprise introuvable');

  // Pas de champ "city" fiable côté entreprise : on déduit sa ville
  // principale de la ville la plus fréquente parmi ses propres offres.
  const [topCity] = await Job.aggregate([
    { $match: { $or: [{ externalCompanyId: company._id }, { company: company.name }], city: { $ne: null } } },
    { $group: { _id: '$city', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 1 }
  ]);

  return { ...company, city: topCity?._id || null };
}

async function getCompanyJobs(id, query) {
  const company = await getCompanyById(id);
  const { page, limit, skip } = getPagination(query);

  const filter = { $or: [{ externalCompanyId: id }, { company: company.name }] };
  const [items, total] = await Promise.all([
    Job.find(filter).sort({ postedAt: -1 }).skip(skip).limit(limit).lean(),
    Job.countDocuments(filter)
  ]);

  return { company, items, meta: buildMeta({ page, limit, total }) };
}

async function createCompany(payload) {
  return Company.create(payload);
}

async function updateCompany(id, payload) {
  const company = await Company.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!company) throw ApiError.notFound('Entreprise introuvable');
  return company;
}

async function deleteCompany(id) {
  const company = await Company.findByIdAndDelete(id);
  if (!company) throw ApiError.notFound('Entreprise introuvable');
  return company;
}

module.exports = {
  listCompanies, getCompanyById, getCompanyJobs, createCompany, updateCompany, deleteCompany
};
