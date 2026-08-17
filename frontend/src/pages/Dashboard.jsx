import PageHeader from '../components/PageHeader'
import StatsCards from '../components/StatsCards'
import MarketBreakdown from '../components/MarketBreakdown'
import TrendChart from '../components/TrendChart'
import SectorChart from '../components/SectorChart'
import CityChart from '../components/CityChart'
import TopCompanies from '../components/TopCompanies'
import TopDomains from '../components/TopDomains'
import TopSkills from '../components/TopSkills'
import { useFilters } from '../context/FilterContext'

export default function Dashboard() {
  const { filters } = useFilters()

  return (
    <div>
      <PageHeader
        eyebrow="Vue d'ensemble"
        title="Dashboard du marché de l'emploi"
        description="Indicateurs clés du marché de l'emploi au Maroc — chaque section renvoie vers l'onglet correspondant pour l'analyse détaillée."
      />

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">
        <StatsCards dateParams={filters} />

        <MarketBreakdown dateParams={filters} />

        {/* Aperçus essentiels uniquement : version compacte de chaque
            indicateur, avec un bouton "Voir le détail" vers la page
            complète (Tendances, Domaines, Villes, Entreprises,
            Compétences) plutôt que de dupliquer l'intégralité des
            graphiques ici. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TrendChart dateParams={filters} />
          <SectorChart dateParams={filters} compact />
        </div>

        <CityChart dateParams={filters} limit={5} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <TopCompanies dateParams={filters} limit={4} />
          <TopDomains dateParams={filters} limit={4} />
          <TopSkills dateParams={filters} limit={6} />
        </div>
      </div>
    </div>
  )
}
