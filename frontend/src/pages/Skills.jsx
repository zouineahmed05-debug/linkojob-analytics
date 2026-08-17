import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { api } from '../services/api'
import { useFilters } from '../context/FilterContext'

export default function Skills() {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const { filters } = useFilters()

  useEffect(() => {
    if (!filters) return
    setLoading(true)
    api
      .getTrendSkills(30, filters)
      .then((res) => setSkills(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filters?.startDate, filters?.endDate, filters?.domain, filters?.contract, filters?.city])

  const max = skills[0]?.demand || 1

  return (
    <div>
      <PageHeader
        eyebrow="Compétences"
        title="Compétences les plus recherchées"
        description="Les compétences techniques et transverses les plus demandées dans les offres d'emploi au Maroc."
      />

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">

        <div className="card p-5">
          <h3 className="mb-1 font-display text-base font-bold text-dark">Top compétences recherchées</h3>
          <p className="mb-4 text-xs text-slate-400">Nombre d'offres mentionnant chaque compétence</p>

          {loading ? (
            <div className="space-y-4">
              {[...Array(10)].map((_, i) => <div key={i} className="h-6 animate-pulse rounded-full bg-slate-50" />)}
            </div>
          ) : (
            <ul className="space-y-4">
              {skills.map((s) => {
                const percent = Math.round((s.demand / max) * 100)
                return (
                  <li key={s.name}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700">{s.name}</span>
                      <span className="text-xs font-bold text-primary">{s.demand}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-gradient-to-r from-primary to-dark" style={{ width: `${percent}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
