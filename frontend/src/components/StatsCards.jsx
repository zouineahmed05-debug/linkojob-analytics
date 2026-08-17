import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiBriefcase, FiHome, FiMapPin, FiGrid, FiArrowUpRight } from 'react-icons/fi'
import { api } from '../services/api'
import { sectionPath, SECTION_KEYS } from '../utils/sections'

export default function StatsCards({ dateParams }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // dateParams === null tant que la période disponible n'est pas connue :
    // on attend pour ne faire qu'un seul fetch, déjà filtré (voir FilterContext).
    if (!dateParams) return
    setLoading(true)
    api
      .getDashboardStats(dateParams)
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [dateParams?.startDate, dateParams?.endDate, dateParams?.domain, dateParams?.contract, dateParams?.city])

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card h-32 animate-pulse p-5" />
        ))}
      </div>
    )
  }

  // Chaque stat renvoie vers la page dédiée qui détaille ce chiffre
  // (1ère remarque encadrant : cliquer sur une stat doit ouvrir sa page).
  const cards = [
    { label: "Total d'offres", value: stats?.totalOffers ?? 0, icon: FiBriefcase, color: 'bg-primary-50 text-primary', to: sectionPath(SECTION_KEYS.JOBS) },
    { label: 'Entreprises', value: stats?.totalCompanies ?? 0, icon: FiHome, color: 'bg-blue-50 text-blue-600', to: sectionPath(SECTION_KEYS.COMPANIES) },
    { label: 'Villes', value: stats?.totalCities ?? 0, icon: FiMapPin, color: 'bg-cyan-50 text-cyan-600', to: sectionPath(SECTION_KEYS.CITIES) },
    { label: 'Domaines', value: stats?.totalDomains ?? 0, icon: FiGrid, color: 'bg-indigo-50 text-indigo-600', to: sectionPath(SECTION_KEYS.DOMAINS) }
  ]

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c, i) => (
        <Link
          key={c.label}
          to={c.to}
          className="card group animate-fadeUp p-5 transition-transform hover:-translate-y-1"
          style={{ animationDelay: `${i * 70}ms` }}
        >
          <div className="flex items-start justify-between">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.color}`}>
              <c.icon className="h-5 w-5" />
            </span>
            <FiArrowUpRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-primary" />
          </div>
          <p className="mt-4 font-display text-2xl font-extrabold text-dark">{c.value.toLocaleString('fr-FR')}</p>
          <p className="text-sm text-slate-500">{c.label}</p>
        </Link>
      ))}
    </div>
  )
}
