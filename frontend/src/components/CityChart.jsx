import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sectionPath, SECTION_KEYS } from '../utils/sections'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { FiArrowUpRight } from 'react-icons/fi'
import { api } from '../services/api'

const colors = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1E3A8A', '#1D4ED8', '#0EA5E9', '#0891B2', '#38BDF8', '#7DD3FC']

export default function CityChart({ title = 'Répartition des offres par ville', dateParams, limit = 10 }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!dateParams) return
    setLoading(true)
    api
      .getCityDistribution(dateParams)
      .then((res) => setData(res.data.slice(0, limit)))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [dateParams?.startDate, dateParams?.endDate, dateParams?.domain, dateParams?.contract, dateParams?.city, limit])

  return (
    <div className="card p-5">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-dark">{title}</h3>
        <Link to={sectionPath(SECTION_KEYS.CITIES)} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          Voir le détail <FiArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <p className="mb-4 text-xs text-slate-400">Nombre d'offres publiées par ville (top {limit})</p>
      {loading ? (
        <div className="h-[300px] animate-pulse rounded-xl bg-slate-50" />
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(120, limit * 32)}>
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} width={80} />
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }} cursor={{ fill: '#F8FAFC' }} />
            <Bar dataKey="offres" radius={[0, 8, 8, 0]} barSize={16}>
              {data.map((_, index) => (
                <Cell key={index} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
