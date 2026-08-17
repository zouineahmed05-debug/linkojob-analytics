# LinkoJob Analytics

Site web Front-End — **Analyse du marché de l'emploi au Maroc**, à partir de données réelles d'offres et d'entreprises servies par l'API [linkojob-backend](../backend).

## Stack technique
- React 18
- Vite 5
- Tailwind CSS 3
- React Router 6
- Recharts (graphiques)
- React Icons

## Installation

```bash
npm install
cp .env.example .env
# édite .env : VITE_API_URL doit pointer vers l'API Back-End (http://localhost:5000/api en local)
npm run dev
```

Le site sera accessible sur `http://localhost:5173`.

Pour construire la version de production :

```bash
npm run build
npm run preview
```

## Architecture

```
src/
  components/   Composants réutilisables (Navbar, GlobalFilterBar, Hero,
                StatsCards, MarketBreakdown, TrendChart, SectorChart,
                CityChart, TopCompanies, TopDomains, TopSkills, LatestJobs,
                DateRangeFilter, DashboardFilters, SearchableSelect,
                SearchBar, Table, Pagination, DomainCard, CompanyCard,
                PageHeader, Footer, Logo)
  context/      FilterContext — filtre global (période + domaine + contrat
                + ville), partagé par toutes les pages
  layouts/      MainLayout (Navbar + filtres + Footer, communs à toutes les
                pages)
  pages/        Home, Dashboard, Jobs, Companies, Domains, Skills, Cities,
                Trends
  services/     api.js — client HTTP centralisé vers le Back-End
```

## Pages

| Route          | Page                                              |
|----------------|----------------------------------------------------|
| `/`            | Accueil                                             |
| `/dashboard`   | Dashboard (KPIs + aperçus, avec liens vers le détail) |
| `/offres`      | Statistiques des types de contrat                   |
| `/entreprises` | Entreprises qui recrutent (recherche)                |
| `/domaines`    | Domaines d'activité                                 |
| `/competences` | Compétences recherchées                             |
| `/villes`      | Villes qui recrutent le plus                        |
| `/tendances`   | Tendances du marché dans le temps                   |

## Filtre global

`GlobalFilterBar` (période + domaine + contrat + ville) est affiché une seule fois dans `MainLayout`, au-dessus de toutes les pages sauf l'accueil, et alimenté par `FilterContext`. Chaque page lit `useFilters()` pour récupérer le filtre combiné actif — modifier le filtre reste appliqué en changeant de page.

## Identité visuelle

- Bleu principal : `#2563EB`
- Bleu foncé : `#1E3A8A`
- Blanc / Gris clair : `#F8FAFC`
- Polices : Inter (texte courant) + Plus Jakarta Sans (titres)
