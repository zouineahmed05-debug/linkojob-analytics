import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiBarChart2, FiTrendingUp, FiMapPin } from 'react-icons/fi'
import { api } from '../services/api'
import { sectionPath, SECTION_KEYS } from '../utils/sections'

export default function Hero() {
  const [stats, setStats] = useState({ totalOffers: 0, totalCompanies: 0, totalCities: 0 })

  useEffect(() => {
    api.getDashboardStats().then((res) => setStats(res.data)).catch(console.error)
  }, [])

  return (
    <section className="relative overflow-hidden bg-gradient-hero">
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 animate-float rounded-full bg-primary/10 blur-3xl" />
      <div
        className="pointer-events-none absolute -left-32 top-52 h-72 w-72 animate-float rounded-full bg-dark/5 blur-3xl"
        style={{ animationDelay: '1.2s' }}
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div className="animate-fadeUp">
          <span className="badge mb-6">
            <FiTrendingUp className="h-3.5 w-3.5" /> Data Analytics — Marché de l'emploi
          </span>
          <h1 className="text-4xl font-extrabold leading-tight text-dark lg:text-5xl">
            Découvrez les tendances du marché de l'emploi au{' '}
            <span className="bg-gradient-to-r from-primary to-dark bg-clip-text text-transparent">Maroc</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-500 lg:text-lg">
            Une plateforme d'analyse inspirée des meilleurs outils de Business Intelligence pour explorer les offres
            d'emploi, les entreprises qui recrutent, les compétences demandées et l'évolution du marché, région par région.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link to={sectionPath(SECTION_KEYS.JOBS)} className="btn-primary">
              Voir les contrats <FiArrowRight />
            </Link>
            <Link to={sectionPath(SECTION_KEYS.DASHBOARD)} className="btn-secondary">
              <FiBarChart2 /> Voir les statistiques
            </Link>
          </div>

          <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-slate-200 pt-6">
            <div>
              <p className="font-display text-2xl font-extrabold text-dark">{stats.totalOffers.toLocaleString('fr-FR')}+</p>
              <p className="text-xs text-slate-500">Offres analysées</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-dark">{stats.totalCompanies.toLocaleString('fr-FR')}+</p>
              <p className="text-xs text-slate-500">Entreprises</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-dark">{stats.totalCities}</p>
              <p className="text-xs text-slate-500">Villes couvertes</p>
            </div>
          </div>
        </div>

        <div className="relative animate-scale-in" style={{ animationDelay: '200ms' }}>
          <div className="card card-gradient animate-glow-pulse relative mx-auto max-w-md p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-400">Évolution des offres</p>
                <p className="font-display text-xl font-bold text-dark">+18.4% ce trimestre</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary">
                <FiTrendingUp />
              </span>
            </div>

            <svg viewBox="0 0 300 110" className="w-full">
              <defs>
                <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polyline
                fill="none"
                stroke="#2563EB"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="0,80 40,70 80,75 120,55 160,60 200,35 240,40 300,15"
              />
              <polygon fill="url(#heroGrad)" points="0,80 40,70 80,75 120,55 160,60 200,35 240,40 300,15 300,110 0,110" />
            </svg>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="flex items-center gap-1.5 text-xs text-slate-400"><FiMapPin className="h-3.5 w-3.5" /> Top ville</p>
                <p className="mt-1 text-sm font-bold text-dark">Casablanca</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-400">Top domaine</p>
                <p className="mt-1 text-sm font-bold text-dark">Informatique</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-6 -left-6 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:block">
            <p className="text-xs text-slate-400">Postes les plus demandés</p>
            <p className="text-sm font-bold text-primary">Développeur Full Stack</p>
          </div>
        </div>
      </div>
    </section>
  )
}
