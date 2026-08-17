import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sectionPath, SECTION_KEYS } from '../utils/sections'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { FiArrowUpRight } from 'react-icons/fi'
import { api } from '../services/api'

export default function TrendChart({ dataKey = 'offres', xKey = 'month', title = 'Évolution des offres', subtitle = "Nombre d'offres publiées par mois", dateParams = {}, showDetailLink = true }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (dateParams === null) return
    setLoading(true)
    api
      .getMonthlyTrends(12, dateParams)
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [dateParams?.startDate, dateParams?.endDate, dateParams?.domain, dateParams?.contract, dateParams?.city])

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-bold text-dark">{title}</h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
        {showDetailLink && (
          <Link to={sectionPath(SECTION_KEYS.TRENDS)} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            Voir le détail <FiArrowUpRight className="h-3 w-3" />
          </Link>
        )}
      </div>
      {loading ? (
        <div className="h-[260px] animate-pulse rounded-xl bg-slate-50" />
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }}
              labelStyle={{ fontWeight: 600, color: '#1E3A8A' }}
            />
            <Area type="monotone" dataKey={dataKey} stroke="#2563EB" strokeWidth={2.5} fill="url(#trendFill)" />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
