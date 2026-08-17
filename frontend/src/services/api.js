const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function request(path) {
  const res = await fetch(`${API_URL}${path}`)
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Erreur API')
  return json // { success, message, data, meta }
}

function toQueryString(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  )
  return new URLSearchParams(clean).toString()
}

export const api = {
  // Dashboard (tous acceptent { startDate, endDate } en option)
  getDashboardStats: (params = {}) => request(`/dashboard/stats?${toQueryString(params)}`),
  getSectorDistribution: (params = {}) => request(`/dashboard/sectors?${toQueryString(params)}`),
  getCityDistribution: (params = {}) => request(`/dashboard/cities?${toQueryString(params)}`),
  getContractDistribution: (params = {}) => request(`/dashboard/contracts?${toQueryString(params)}`),
  getRemoteDistribution: (params = {}) => request(`/dashboard/remote?${toQueryString(params)}`),
  getExperienceDistribution: (params = {}) => request(`/dashboard/experience?${toQueryString(params)}`),
  getEducationDistribution: (params = {}) => request(`/dashboard/education?${toQueryString(params)}`),
  getTopCompanies: (limit = 6, params = {}) => request(`/dashboard/top-companies?${toQueryString({ limit, ...params })}`),
  getTopSkills: (limit = 8, params = {}) => request(`/dashboard/top-skills?${toQueryString({ limit, ...params })}`),
  getDateRange: () => request('/dashboard/date-range'),

  // Jobs
  getJobs: (params = {}) => request(`/jobs?${toQueryString(params)}`),
  getJob: (id) => request(`/jobs/${id}`),
  getJobLevels: () => request('/jobs/meta/levels'),

  // Companies
  getCompanies: (params = {}) => request(`/companies?${toQueryString(params)}`),
  getCompany: (id) => request(`/companies/${id}`),
  getCompanyJobs: (id, params = {}) => request(`/companies/${id}/jobs?${toQueryString(params)}`),

  // Domains (accepte { startDate, endDate } en option)
  getDomains: (params = {}) => request(`/domains?${toQueryString(params)}`),
  getDomainJobs: (name, params = {}) => request(`/domains/${encodeURIComponent(name)}/jobs?${toQueryString(params)}`),

  // Cities (accepte { startDate, endDate } en option)
  getCities: (params = {}) => request(`/cities?${toQueryString(params)}`),

  // Trends
  getMonthlyTrends: (months = 12, params = {}) => request(`/trends/monthly?${toQueryString({ months, ...params })}`),
  getGrowingSectors: (limit = 8) => request(`/trends/growing-sectors?limit=${limit}`),
  getTrendSkills: (limit = 12, params = {}) => request(`/trends/top-skills?${toQueryString({ limit, ...params })}`)
}
