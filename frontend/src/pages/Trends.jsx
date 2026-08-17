import { useEffect, useState } from 'react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import PageHeader from '../components/PageHeader'
import TrendChart from '../components/TrendChart'
import { api } from '../services/api'
import { useFilters } from '../context/FilterContext'

const contractColors = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1E3A8A']

export default function Trends() {
  const [contracts, setContracts] = useState([])
  const [growingSectors, setGrowingSectors] = useState([])
  const [loading, setLoading] = useState(true)
  const { filters } = useFilters()

  useEffect(() => {
    if (!filters) return
    setLoading(true)
    Promise.all([
      api.getContractDistribution(filters),
      // "Secteurs en croissance" compare volontairement les 30 derniers
      // jours vs les 30 précédents en continu : cette métrique ne prend
      // pas de filtre de date arbitraire (voir explication sous le graphique).
      api.getGrowingSectors(6)
    ])
      .then(([contractsRes, growingRes]) => {
        setContracts(contractsRes.data)
        setGrowingSectors(growingRes.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filters?.startDate, filters?.endDate, filters?.domain, filters?.contract, filters?.city])

  return (
    <div>
      <PageHeader
        eyebrow="Analyse temporelle"
        title="Tendances du marché de l'emploi"
        description="Explorez l'évolution des offres, des contrats et des secteurs au fil du temps."
      />

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">

        <TrendChart
          title="Évolution mensuelle"
          subtitle="Nombre d'offres publiées par mois (12 derniers mois, ou sur la période choisie)"
          dateParams={filters}
          showDetailLink={false}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card overflow-hidden p-5">
            <h3 className="mb-1 font-display text-base font-bold text-dark">Contrats les plus demandés</h3>
            <p className="mb-4 text-xs text-slate-400">Répartition des offres par type de contrat</p>
            {loading ? (
              <div className="h-[280px] animate-pulse rounded-xl bg-slate-50" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={contracts} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={3}>
                    {contracts.map((entry, index) => (
                      <Cell key={index} fill={contractColors[index % contractColors.length]} stroke="white" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#475569' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="card p-5">
            <h3 className="mb-1 font-display text-base font-bold text-dark">Secteurs en croissance</h3>
            <p className="mb-4 text-xs text-slate-400">Croissance des offres sur 30 jours vs 30 jours précédents (%) — mesure glissante, non affectée par le filtre de date ci-dessus</p>
            {loading ? (
              <div className="h-[280px] animate-pulse rounded-xl bg-slate-50" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={growingSectors} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} unit="%" />
                  <YAxis dataKey="sector" type="category" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} width={110} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }} formatter={(v) => `${v}%`} cursor={{ fill: '#F8FAFC' }} />
                  <Bar dataKey="growth" fill="#2563EB" radius={[0, 8, 8, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
