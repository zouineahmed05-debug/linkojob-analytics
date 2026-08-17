import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import DomainCard from '../components/DomainCard'
import { api } from '../services/api'
import { useFilters } from '../context/FilterContext'

export default function Domains() {
  const [domains, setDomains] = useState([])
  const [loading, setLoading] = useState(true)
  const { filters } = useFilters()

  useEffect(() => {
    if (!filters) return
    setLoading(true)
    // "Secteurs en croissance" (getGrowingSectors) compare intrinsèquement
    // les 30 derniers jours vs les 30 précédents : ça reste affiché tel
    // quel même avec un filtre de date actif, car appliquer une période
    // arbitraire à cette métrique n'aurait pas de sens (voir Trends.jsx).
    Promise.all([api.getDomains(filters), api.getGrowingSectors(20)])
      .then(([domainsRes, growthRes]) => {
        const growthMap = Object.fromEntries(growthRes.data.map((g) => [g.sector, g.growth]))
        setDomains(domainsRes.data.map((d) => ({ ...d, growth: growthMap[d.name] })))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filters?.startDate, filters?.endDate, filters?.domain, filters?.contract, filters?.city])

  return (
    <div>
      <PageHeader
        eyebrow="Secteurs d'activité"
        title="Domaines d'emploi"
        description="Explorez les grands domaines du marché de l'emploi marocain et leur évolution récente."
      />

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => <div key={i} className="card h-40 animate-pulse p-5" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {domains.map((d, i) => (
              <DomainCard key={d.name} domain={d} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
