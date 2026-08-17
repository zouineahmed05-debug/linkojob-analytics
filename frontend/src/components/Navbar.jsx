import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { FiMenu, FiX } from 'react-icons/fi'
import Logo from './Logo'
import FilterMenu from './FilterMenu'
import FilterInfo from './FilterInfo'
import { sectionPath, SECTION_KEYS } from '../utils/sections'

// La Navbar ne route plus vers une page par section (Dashboard, Contrats,
// Entreprises...) : ces sections vivent maintenant toutes sur la même route
// "/app" et sont choisies via les onglets (voir SectionTabs.jsx), affichés
// juste en dessous quand on est sur "/app". La Navbar garde seulement les
// deux vraies "pages" du site : l'Accueil, et l'entrée dans l'espace de
// données (qui ouvre par défaut sur le Dashboard).
const links = [
  { to: '/', label: 'Accueil', end: true },
  { to: sectionPath(SECTION_KEYS.DASHBOARD), label: 'Voir tous les détails', end: false }
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const isWorkspace = location.pathname.startsWith('/app')

  return (
    <header className="sticky top-0 z-50 relative h-16 border-b border-slate-100 bg-white/90 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center gap-3 px-5 lg:px-8">
        <Logo />

        {/* Bouton de filtres compact, juste à côté du logo (remarque
            encadrant) — uniquement sur la page de données "/app", avant
            "Accueil" et "Voir tous les détails". L'icône d'info juste à
            côté explique ce que fait chaque filtre. */}
        {isWorkspace && (
          <div className="flex items-center gap-1">
            <FilterMenu />
            <FilterInfo />
          </div>
        )}

        <nav className="ml-auto hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => setOpen((v) => !v)}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg text-dark md:hidden"
          aria-label="Ouvrir le menu"
        >
          {open ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="absolute inset-x-0 top-full border-t border-slate-100 bg-white px-5 py-3 shadow-sm md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
