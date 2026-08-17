import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sectionPath, SECTION_KEYS } from '../utils/sections'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { FiArrowUpRight } from 'react-icons/fi'
import { api } from '../services/api'

const PALETTE = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1E3A8A', '#0EA5E9', '#0891B2']

function MiniPie({ title, subtitle, data, loading, to }) {
  return (
    <div className="card p-5">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="font-display text-sm font-bold text-dark">{title}</h3>
        {to && (
          <Link to={to} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            Voir le détail <FiArrowUpRight className="h-3 w-3" />
          </Link>
        )}
      </div>
      <p className="mb-4 text-xs text-slate-400">{subtitle}</p>
      {loading ? (
        <div className="h-[220px] animate-pulse rounded-xl bg-slate-50" />
      ) : data.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center text-xs text-slate-400">
          Pas assez de données pour cet indicateur.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={3}>
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} stroke="white" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
            <Legend
              layout="vertical"
              verticalAlign="middle"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: 11, color: '#475569', maxWidth: 130, overflow: 'hidden' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export default function MarketBreakdown({ dateParams }) {
  const [contracts, setContracts] = useState([])
  const [education, setEducation] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!dateParams) return
    setLoading(true)
    Promise.all([
      api.getContractDistribution(dateParams),
      api.getEducationDistribution(dateParams)
    ])
      .then(([c, ed]) => {
        setContracts(c.data)
        setEducation(ed.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [dateParams?.startDate, dateParams?.endDate, dateParams?.domain, dateParams?.contract, dateParams?.city])

  return (
    <div>
      <h2 className="mb-4 font-display text-lg font-bold text-dark">Profil des offres d'emploi</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <MiniPie title="Type de contrat" subtitle="CDI, CDD, Stage, Freelance…" data={contracts} loading={loading} to={sectionPath(SECTION_KEYS.JOBS)} />
        <MiniPie title="Niveau d'études" subtitle="Bac, Bac+3, Bac+5…" data={education} loading={loading} />
      </div>
    </div>
  )
}
