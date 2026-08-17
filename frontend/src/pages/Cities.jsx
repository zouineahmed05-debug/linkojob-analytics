import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import PageHeader from '../components/PageHeader'
import Table from '../components/Table'
import { api } from '../services/api'
import { useFilters } from '../context/FilterContext'
import { FiMapPin } from 'react-icons/fi'

const PALETTE = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1E3A8A', '#0EA5E9', '#0891B2', '#38BDF8', '#7DD3FC', '#1D4ED8']

export default function Cities() {
  const [ranked, setRanked] = useState([])
  const [loading, setLoading] = useState(true)
  const { filters } = useFilters()

  useEffect(() => {
    if (!filters) return
    setLoading(true)
    api
      .getCities(filters)
      .then((res) => setRanked(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filters?.startDate, filters?.endDate, filters?.domain, filters?.contract, filters?.city])

  const max = ranked[0]?.offers || 1
  const top15 = ranked.slice(0, 15)

  const columns = [
    {
      key: 'rank',
      label: '#',
      render: (r) => <span className="font-bold text-slate-400">{ranked.indexOf(r) + 1}</span>
    },
    {
      key: 'name',
      label: 'Ville',
      render: (r) => (
        <span className="flex items-center gap-1.5 font-semibold text-dark">
          <FiMapPin className="h-3.5 w-3.5 text-primary" /> {r.name}
        </span>
      )
    },
    { key: 'offers', label: "Offres d'emploi", render: (r) => r.offers.toLocaleString('fr-FR') },
    { key: 'companiesCount', label: 'Entreprises' },
    {
      key: 'share',
      label: 'Part du marché',
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-24 rounded-full bg-slate-100">
            <div className="h-1.5 rounded-full bg-gradient-to-r from-primary to-dark" style={{ width: `${(r.offers / max) * 100}%` }} />
          </div>
          <span className="text-xs text-slate-400">{((r.offers / max) * 100).toFixed(0)}%</span>
        </div>
      )
    }
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Répartition géographique"
        title="Villes qui recrutent le plus"
        description="Classement des villes marocaines par volume d'offres d'emploi et nombre d'entreprises actives."
      />

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">
        <div className="card p-5">
          <h3 className="mb-1 font-display text-base font-bold text-dark">Top 15 des villes</h3>
          <p className="mb-4 text-xs text-slate-400">Nombre d'offres d'emploi publiées, du plus au moins actif</p>
          {loading ? (
            <div className="h-96 animate-pulse rounded-2xl bg-slate-50" />
          ) : top15.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-sm text-slate-400">
              Aucune ville ne correspond à ce filtre.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(320, top15.length * 34)}>
              <BarChart data={top15} layout="vertical" margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} width={100} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }}
                  cursor={{ fill: '#F8FAFC' }}
                  formatter={(value) => [`${value.toLocaleString('fr-FR')} offres`, '']}
                />
                <Bar dataKey="offers" radius={[0, 8, 8, 0]} barSize={18}>
                  {top15.map((_, i) => (
                    <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-5">
          <h3 className="mb-1 font-display text-base font-bold text-dark">Classement détaillé</h3>
          <p className="mb-4 text-xs text-slate-400">Toutes les villes, avec nombre d'entreprises et part du marché</p>
          {loading ? (
            <div className="h-96 animate-pulse rounded-2xl bg-slate-50" />
          ) : (
            <Table columns={columns} rows={ranked} keyField="name" />
          )}
        </div>
      </div>
    </div>
  )
}
