import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import SectionTabs from '../components/SectionTabs'

export default function MainLayout() {
  const location = useLocation()
  // Les onglets de section ne concernent que la page unique "/app" — sur
  // l'Accueil ("/"), qui est une page de présentation, ils n'ont pas de
  // sens et restent masqués.
  const isWorkspace = location.pathname.startsWith('/app')

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      {/* Ordre : Navbar (avec le bouton "Filtres" compact à côté du logo,
          voir Navbar.jsx/FilterMenu.jsx) → Onglets de section (Dashboard,
          Contrats, ...) → contenu.
          Navbar (h-16) et SectionTabs sont chacun "sticky" indépendamment
          (top-0 et top-16 respectivement, voir leurs composants) : ils
          restent fixes en haut au défilement sans jamais recouvrir le
          contenu, puisque la barre de filtres pleine largeur n'existe
          plus — elle est repliée dans le bouton de la navbar. */}
      <Navbar />
      {isWorkspace && <SectionTabs />}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
