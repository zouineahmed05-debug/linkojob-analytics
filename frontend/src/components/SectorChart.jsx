import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sectionPath, SECTION_KEYS } from '../utils/sections'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { FiArrowUpRight } from 'react-icons/fi'
import { api } from '../services/api'

const colors = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1E3A8A', '#1D4ED8', '#0EA5E9', '#0891B2', '#38BDF8', '#7DD3FC', '#A5B4FC', '#818CF8', '#94A3B8']

export default function SectorChart({ title = "Répartition des offres par domaine", dateParams = {}, compact = false }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (dateParams === null) return
    setLoading(true)
    api
      .getSectorDistribution(dateParams)
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [dateParams?.startDate, dateParams?.endDate, dateParams?.domain, dateParams?.contract, dateParams?.city])

  const total = data.reduce((sum, d) => sum + d.value, 0)
  const top3 = data.slice(0, 3)

  return (
    <div className="card p-5">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-dark">{title}</h3>
        <Link to={sectionPath(SECTION_KEYS.DOMAINS)} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          Voir le détail <FiArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <p className="mb-4 text-xs text-slate-400">Part de chaque secteur d'activité</p>
      {loading ? (
        <div className="h-[220px] animate-pulse rounded-xl bg-slate-50" />
      ) : compact ? (
        <div className="flex items-center gap-6">
          <ResponsiveContainer width="45%" height={180}>
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3}>
                {data.map((entry, index) => (
                  <Cell key={index} fill={colors[index % colors.length]} stroke="white" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <ul className="flex-1 space-y-2">
            {top3.map((d, i) => (
              <li key={d.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
                  {d.name}
                </span>
                <span className="font-semibold text-dark">{total ? Math.round((d.value / total) * 100) : 0}%</span>
              </li>
            ))}
            {data.length > 3 && (
              <li className="pt-1 text-xs text-slate-400">+ {data.length - 3} autres domaines — voir le détail</li>
            )}
          </ul>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3}>
              {data.map((entry, index) => (
                <Cell key={index} fill={colors[index % colors.length]} stroke="white" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }} />
            <Legend
              layout="vertical"
              verticalAlign="middle"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: 12, color: '#475569', lineHeight: '22px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
