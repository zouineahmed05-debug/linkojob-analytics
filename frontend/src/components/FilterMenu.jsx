import { useEffect, useRef, useState } from 'react'
import { FiSliders, FiChevronDown } from 'react-icons/fi'
import { useFilters } from '../context/FilterContext'
import GlobalFilterBar from './GlobalFilterBar'

/**
 * Bouton compact "Filtres" placé dans la navbar, juste à côté du logo
 * (remarque encadrant). Remplace l'ancienne barre pleine largeur toujours
 * visible sous la navbar : les filtres (période, domaine, contrat, ville)
 * sont maintenant repliés par défaut dans ce petit bouton, et s'ouvrent en
 * panneau déroulant seulement au clic — ça libère toute la place au-dessus
 * de chaque section.
 */
export default function FilterMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { dateParams, extraFilters } = useFilters()

  const activeCount =
    (dateParams.startDate || dateParams.endDate ? 1 : 0) +
    (extraFilters.domain ? 1 : 0) +
    (extraFilters.contract ? 1 : 0) +
    (extraFilters.city ? 1 : 0)

  useEffect(() => {
    function onClickOutside(e) {
      // Les options de "Domaine" et "Ville" (SearchableSelect) s'ouvrent
      // dans un panneau à part, rendu hors de cet arbre DOM (portail vers
      // <body>) — sans cette exception, un clic sur une option y est vu
      // comme un clic "à l'extérieur" du menu Filtres, qui se referme donc
      // AVANT que la sélection ne soit prise en compte (le clic sur
      // l'option ne fait alors plus rien, en apparence "ne marche pas").
      if (e.target.closest('[data-select-portal]')) return
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition-colors ${
          open || activeCount > 0
            ? 'border-primary-200 bg-primary-50 text-primary-700'
            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
        }`}
      >
        <FiSliders className="h-4 w-4" />
        <span className="hidden sm:inline">Filtres</span>
        {activeCount > 0 && (
          <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
            {activeCount}
          </span>
        )}
        <FiChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-[min(92vw,640px)] rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
          <GlobalFilterBar />
        </div>
      )}
    </div>
  )
}
