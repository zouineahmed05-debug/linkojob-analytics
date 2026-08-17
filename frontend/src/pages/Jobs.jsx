import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { FiBriefcase, FiAward, FiPieChart, FiLayers } from 'react-icons/fi'
import PageHeader from '../components/PageHeader'
import { api } from '../services/api'
import { useFilters } from '../context/FilterContext'

const PALETTE = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1E3A8A', '#0EA5E9', '#0891B2']

export default function Jobs() {
  const [contracts, setContracts] = useState([])
  const [loading, setLoading] = useState(true)
  const { filters } = useFilters()

  useEffect(() => {
    if (!filters) return
    setLoading(true)
    api
      .getContractDistribution(filters)
      .then((res) => setContracts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filters?.startDate, filters?.endDate, filters?.domain, filters?.contract, filters?.city])

  const total = contracts.reduce((sum, c) => sum + c.value, 0)
  const top = [...contracts].sort((a, b) => b.value - a.value)[0]
  const topPercent = top && total ? Math.round((top.value / total) * 100) : 0

  const kpis = [
    { label: 'Offres avec contrat renseigné', value: total.toLocaleString('fr-FR'), icon: FiBriefcase, color: 'bg-primary-50 text-primary' },
    { label: 'Type le plus demandé', value: top?.name || '—', icon: FiAward, color: 'bg-blue-50 text-blue-600' },
    { label: 'Part de ce type', value: `${topPercent}%`, icon: FiPieChart, color: 'bg-cyan-50 text-cyan-600' },
    { label: 'Catégories de contrat', value: contracts.length, icon: FiLayers, color: 'bg-indigo-50 text-indigo-600' }
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Analyse des contrats"
        title="Statistiques des types de contrat"
        description="Répartition des offres d'emploi marocaines par type de contrat (CDI, CDD, Stage, Freelance, Intérim…)."
      />

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">

        {/* KPIs */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((k, i) => (
            <div key={k.label} className="card animate-fadeUp p-5" style={{ animationDelay: `${i * 70}ms` }}>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${k.color}`}>
                <k.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-2xl font-extrabold text-dark">{loading ? '—' : k.value}</p>
              <p className="text-sm text-slate-500">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Graphiques */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card overflow-hidden p-5">
            <h3 className="mb-1 font-display text-base font-bold text-dark">Répartition par type de contrat</h3>
            <p className="mb-4 text-xs text-slate-400">Part de chaque catégorie sur le total des offres</p>
            {loading ? (
              <div className="h-[320px] animate-pulse rounded-xl bg-slate-50" />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie data={contracts} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={3}>
                    {contracts.map((_, i) => (
                      <Cell key={i} fill={PALETTE[i % PALETTE.length]} stroke="white" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#475569' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="card p-5">
            <h3 className="mb-1 font-display text-base font-bold text-dark">Classement des types de contrat</h3>
            <p className="mb-4 text-xs text-slate-400">Nombre d'offres par catégorie</p>
            {loading ? (
              <div className="h-[320px] animate-pulse rounded-xl bg-slate-50" />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={[...contracts].sort((a, b) => b.value - a.value)} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }} cursor={{ fill: '#F8FAFC' }} />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={20}>
                    {contracts.map((_, i) => (
                      <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Tableau détaillé */}
        <div className="card p-5">
          <h3 className="mb-1 font-display text-base font-bold text-dark">Détail par type de contrat</h3>
          <p className="mb-4 text-xs text-slate-400">Nombre d'offres et part du total, triés du plus au moins fréquent</p>

          {loading ? (
            <div className="h-48 animate-pulse rounded-xl bg-slate-50" />
          ) : (
            <div className="space-y-4">
              {[...contracts]
                .sort((a, b) => b.value - a.value)
                .map((c, i) => {
                  const percent = total ? Math.round((c.value / total) * 100) : 0
                  return (
                    <div key={c.name}>
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
                          {c.name}
                        </span>
                        <span className="text-xs font-bold text-primary">
                          {c.value.toLocaleString('fr-FR')} offres · {percent}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100">
                        <div
                          className="h-2 rounded-full transition-all duration-700"
                          style={{ width: `${percent}%`, backgroundColor: PALETTE[i % PALETTE.length] }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
