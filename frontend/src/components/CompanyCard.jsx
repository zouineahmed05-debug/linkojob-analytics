import { FiBriefcase, FiGlobe } from 'react-icons/fi'

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
}

export default function CompanyCard({ company, index = 0 }) {
  return (
    <div className="card animate-fadeUp flex items-center gap-4 p-5" style={{ animationDelay: `${index * 50}ms` }}>
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-primary-100 text-sm font-extrabold text-primary-700">
        {initials(company.name)}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-display text-sm font-bold text-dark">{company.name}</h3>
        <p className="truncate text-xs text-slate-400">{company.sector || 'Secteur non précisé'}</p>
        <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1 font-semibold text-primary"><FiBriefcase className="h-3.5 w-3.5" />{company.jobCount ?? 0} offres</span>
          {company.websiteUrl && (
            <a href={company.websiteUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-primary">
              <FiGlobe className="h-3.5 w-3.5" />Site
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
