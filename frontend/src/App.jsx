import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import { FilterProvider } from './context/FilterContext'
import Home from './pages/Home'
import Workspace from './pages/Workspace'

// Deux routes seulement : "/" est la page de présentation (landing), et
// "/app" est la page unique qui héberge toutes les sections de données
// (Dashboard, Contrats, Entreprises, Domaines, Compétences, Villes,
// Tendances), affichées via les onglets + le paramètre ?tab=xxx (voir
// pages/Workspace.jsx et components/SectionTabs.jsx) — plus aucune de ces
// sections n'a sa propre route.
export default function App() {
  return (
    <FilterProvider>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/app" element={<Workspace />} />
        </Route>
      </Routes>
    </FilterProvider>
  )
}
