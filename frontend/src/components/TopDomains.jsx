import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sectionPath, SECTION_KEYS } from '../utils/sections'
import { FiArrowUpRight, FiGrid } from 'react-icons/fi'
import { api } from '../services/api'

const PALETTE = ['#2563EB', '#0891B2', '#7C3AED', '#DB2777', '#EA580C', '#059669']

export default function TopDomains({ limit = 6, dateParams }) {
  const [top, setTop] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!dateParams) return
    setLoading(true)
    Promise.all([api.getDomains(dateParams), api.getGrowingSectors(20)])
      .then(([domainsRes, growthRes]) => {
        const growthMap = Object.fromEntries(growthRes.data.map((g) => [g.sector, g.growth]))
        const merged = domainsRes.data
          .slice(0, limit)
          .map((d) => ({ ...d, growth: growthMap[d.name] }))
        setTop(merged)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [limit, dateParams?.startDate, dateParams?.endDate, dateParams?.domain, dateParams?.contract, dateParams?.city])

  return (
    <div className="card p-5">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-dark">Top domaines les plus demandés</h3>
        <Link to={sectionPath(SECTION_KEYS.DOMAINS)} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          Voir le détail <FiArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <p className="mb-4 text-xs text-slate-400">Domaines d'activité par volume d'offres</p>

      {loading ? (
        <div className="space-y-3">
          {[...Array(limit)].map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-50" />)}
        </div>
      ) : (
        <ul className="space-y-3">
          {top.map((d, i) => (
            <li key={d.name} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition-colors hover:border-primary/30 hover:bg-primary-50/40">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${PALETTE[i % PALETTE.length]}1A`, color: PALETTE[i % PALETTE.length] }}>
                <FiGrid className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-dark" title={d.name}>{d.name}</p>
                <p className="text-xs text-slate-400">{d.offers.toLocaleString('fr-FR')} offres</p>
              </div>
              {typeof d.growth === 'number' && (
                <span className={`flex shrink-0 items-center gap-0.5 text-xs font-bold ${d.growth >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  <FiArrowUpRight className="h-3.5 w-3.5" /> {d.growth}%
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
