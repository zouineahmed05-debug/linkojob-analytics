import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import SearchBar from '../components/SearchBar'
import CompanyCard from '../components/CompanyCard'
import { api } from '../services/api'
import { useFilters } from '../context/FilterContext'

const PAGE_SIZE = 24

export default function Companies() {
  const [search, setSearch] = useState('')
  const [companies, setCompanies] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const { filters } = useFilters()

  useEffect(() => {
    if (!filters) return
    setLoading(true)
    const timeout = setTimeout(() => {
      api
        .getCompanies({ q: search || undefined, page: 1, limit: PAGE_SIZE, ...filters })
        .then((res) => {
          setCompanies(res.data)
          setTotal(res.meta.totalItems)
        })
        .catch(console.error)
        .finally(() => setLoading(false))
    }, 300) // léger délai pour éviter un appel API à chaque frappe

    return () => clearTimeout(timeout)
  }, [search, filters?.startDate, filters?.endDate, filters?.domain, filters?.contract, filters?.city])

  return (
    <div>
      <PageHeader
        eyebrow={`${total.toLocaleString('fr-FR')} entreprises`}
        title="Entreprises qui recrutent"
        description="Découvrez les entreprises actives sur le marché de l'emploi marocain et leur volume d'offres."
      />

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">

        <SearchBar value={search} onChange={setSearch} placeholder="Rechercher une entreprise, un secteur…" />

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[...Array(6)].map((_, i) => <div key={i} className="card h-24 animate-pulse p-5" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {companies.map((c, i) => (
              <CompanyCard key={c._id || c.name} company={c} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
