import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiBarChart2, FiPieChart, FiMap, FiTrendingUp, FiGrid } from 'react-icons/fi'
import Hero from '../components/Hero'
import TrendChart from '../components/TrendChart'
import SectorChart from '../components/SectorChart'
import { api } from '../services/api'
import { sectionPath, SECTION_KEYS } from '../utils/sections'

const features = [
  { icon: FiBarChart2, title: 'Dashboard interactif', desc: "Visualisez en un coup d'œil les indicateurs clés du marché de l'emploi." },
  { icon: FiPieChart, title: 'Analyse par domaine', desc: "Comparez l'évolution des secteurs d'activité au fil des mois." },
  { icon: FiMap, title: 'Cartographie des villes', desc: 'Identifiez les régions qui recrutent le plus au Maroc.' },
  { icon: FiTrendingUp, title: 'Tendances du marché', desc: "Suivez l'évolution des offres, contrats et compétences." }
]

export default function Home() {
  const [domains, setDomains] = useState([])

  useEffect(() => {
    api.getDomains().then((res) => setDomains(res.data.slice(0, 4))).catch(console.error)
  }, [])

  return (
    <div>
      <Hero />

      {/* Features */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="mb-10 text-center">
          <p className="section-eyebrow">Ce que propose la plateforme</p>
          <h2 className="mt-2 text-2xl font-extrabold text-dark lg:text-3xl">Une vision claire du marché de l'emploi</h2>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <div key={f.title} className="card animate-fade-in-up p-6" style={{ animationDelay: `${i * 80}ms` }}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold text-dark">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Charts preview */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">Aperçu des données</p>
              <h2 className="mt-2 text-2xl font-extrabold text-dark lg:text-3xl">Le marché en quelques graphiques</h2>
            </div>
            <Link to={sectionPath(SECTION_KEYS.DASHBOARD)} className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              Voir le dashboard complet <FiArrowRight />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <TrendChart />
            <SectorChart />
          </div>
        </div>
      </section>

      {/* Domains preview */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-eyebrow">Secteurs d'activité</p>
            <h2 className="mt-2 text-2xl font-extrabold text-dark lg:text-3xl">Domaines les plus actifs</h2>
          </div>
          <Link to={sectionPath(SECTION_KEYS.DOMAINS)} className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            Explorer tous les domaines <FiArrowRight />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {domains.map((d) => (
            <Link
              key={d.name}
              to={sectionPath(SECTION_KEYS.DOMAINS)}
              className="card flex flex-col items-center gap-3 p-6 text-center transition-transform hover:-translate-y-1"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary">
                <FiGrid className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-dark">{d.name}</p>
                <p className="text-xs text-slate-400">{d.offers.toLocaleString('fr-FR')} offres</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
        <div className="card relative overflow-hidden bg-gradient-primary p-10 text-center text-white lg:p-14">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 animate-float rounded-full bg-white/10 blur-3xl" />
          <h2 className="text-2xl font-extrabold lg:text-3xl">Prêt à explorer le marché de l'emploi marocain ?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-blue-100 lg:text-base">
            Accédez aux données détaillées sur les offres, les entreprises et les compétences les plus recherchées.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to={sectionPath(SECTION_KEYS.JOBS)} className="btn-primary !bg-white !text-primary hover:!bg-blue-50">
              Voir les contrats <FiArrowRight />
            </Link>
            <Link to={sectionPath(SECTION_KEYS.DASHBOARD)} className="btn-secondary !border-white/30 !bg-transparent !text-white hover:!bg-white/10">
              Voir les statistiques
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
