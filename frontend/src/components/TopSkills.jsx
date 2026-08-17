import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sectionPath, SECTION_KEYS } from '../utils/sections'
import { FiArrowUpRight } from 'react-icons/fi'
import { api } from '../services/api'

export default function TopSkills({ limit = 8, showTitle = true, dateParams }) {
  const [top, setTop] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!dateParams) return
    setLoading(true)
    api
      .getTopSkills(limit, dateParams)
      .then((res) => setTop(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [limit, dateParams?.startDate, dateParams?.endDate, dateParams?.domain, dateParams?.contract, dateParams?.city])

  const max = top[0]?.demand || 1

  return (
    <div className={showTitle ? 'card p-5' : ''}>
      {showTitle && (
        <>
          <div className="mb-1 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-dark">Top compétences recherchées</h3>
            <Link to={sectionPath(SECTION_KEYS.SKILLS)} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Voir le détail <FiArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <p className="mb-4 text-xs text-slate-400">Fréquence de demande dans les offres publiées</p>
        </>
      )}
      {loading ? (
        <div className="space-y-4">
          {[...Array(limit)].map((_, i) => <div key={i} className="h-6 animate-pulse rounded-full bg-slate-50" />)}
        </div>
      ) : (
        <ul className="space-y-4">
          {top.map((s) => {
            const percent = Math.round((s.demand / max) * 100)
            return (
              <li key={s.name}>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{s.name}</span>
                  <span className="text-xs font-bold text-primary">{s.demand}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-primary to-dark transition-all duration-700"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
