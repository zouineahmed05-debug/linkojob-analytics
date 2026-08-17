import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sectionPath, SECTION_KEYS } from '../utils/sections'
import { FiArrowUpRight } from 'react-icons/fi'
import { api } from '../services/api'

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
}

export default function TopCompanies({ limit = 6, dateParams }) {
  const [top, setTop] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!dateParams) return
    setLoading(true)
    api
      .getTopCompanies(limit, dateParams)
      .then((res) => setTop(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [limit, dateParams?.startDate, dateParams?.endDate, dateParams?.domain, dateParams?.contract, dateParams?.city])

  const max = top[0]?.offers || 1

  return (
    <div className="card p-5">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-dark">Top entreprises qui recrutent</h3>
        <Link to={sectionPath(SECTION_KEYS.COMPANIES)} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          Voir le détail <FiArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <p className="mb-4 text-xs text-slate-400">Classées par nombre d'offres actives</p>

      {loading ? (
        <div className="space-y-3.5">
          {[...Array(limit)].map((_, i) => <div key={i} className="h-10 animate-pulse rounded-xl bg-slate-50" />)}
        </div>
      ) : (
        <ul className="space-y-3.5">
          {top.map((c) => (
            <li key={c.name} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-xs font-bold text-primary-700">
                {initials(c.name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-dark">{c.name}</p>
                  <span className="text-xs font-bold text-primary">{c.offers}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-slate-100">
                    <div
                      className="h-1.5 rounded-full bg-gradient-to-r from-primary to-dark"
                      style={{ width: `${(c.offers / max) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
