import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FiChevronDown, FiX } from 'react-icons/fi'

/**
 * Menu déroulant "tape pour chercher", utile pour les longues listes
 * (villes, domaines).
 *
 * Volontairement PAS basé sur <input list> + <datalist> (essayé
 * initialement) : ce mécanisme natif laisse taper n'importe quel texte
 * libre, sans jamais garantir qu'il corresponde à une vraie option — un
 * utilisateur qui tape une valeur approximative ou ignore la suggestion
 * envoie une valeur qui ne correspond à rien en base, et le filtre
 * n'a alors aucun effet visible (silencieusement). Le support de
 * <datalist> est aussi inégal selon les navigateurs (faible sur
 * Safari/mobile). Ici, la valeur ne change JAMAIS autrement que par un
 * clic explicite sur une option de la liste (ou son effacement) : elle
 * correspond donc toujours exactement à une valeur réelle envoyée par
 * l'API, ou est vide.
 *
 * Le panneau d'options est rendu via un portail (createPortal) directement
 * dans <body>, positionné en `fixed` en calculant les coordonnées du
 * bouton déclencheur. Avant, le panneau restait un enfant DOM de la carte
 * de filtres et pouvait se retrouver visuellement recouvert par d'autres
 * cartes de la page (StatsCards, etc.) selon leur propre empilement CSS
 * (animations, transitions) — un simple z-index ne suffisait pas à le
 * garantir dans tous les cas. En sortant du flux normal du document via
 * un portail, le panneau n'est plus jamais un descendant de ces cartes et
 * s'affiche donc toujours par-dessus, sans exception.
 */
export default function SearchableSelect({ value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 })
  const containerRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      const inTrigger = containerRef.current && containerRef.current.contains(e.target)
      const inPanel = panelRef.current && panelRef.current.contains(e.target)
      if (!inTrigger && !inPanel) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Recalcule la position du panneau à l'ouverture, et la garde à jour si
  // la page défile ou si la fenêtre est redimensionnée pendant que le
  // menu est ouvert (sinon le panneau resterait figé à l'ancien endroit).
  useLayoutEffect(() => {
    if (!open) return

    function updatePosition() {
      const rect = containerRef.current?.getBoundingClientRect()
      if (rect) {
        setCoords({ top: rect.bottom + 4, left: rect.left, width: rect.width })
      }
    }

    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [open])

  const filtered = query
    ? options.filter((o) => o.toLowerCase().includes(query.toLowerCase()))
    : options

  function select(option) {
    onChange(option)
    setQuery('')
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative w-44 text-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-slate-600 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        <span className={`truncate ${value ? 'text-slate-700' : 'text-slate-600'}`}>{value || placeholder}</span>
        <span className="ml-1 flex shrink-0 items-center gap-1">
          {value && (
            <FiX
              className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600"
              onClick={(e) => {
                e.stopPropagation()
                select('')
              }}
            />
          )}
          <FiChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            data-select-portal="true"
            style={{ position: 'fixed', top: coords.top, left: coords.left, width: coords.width, zIndex: 9999 }}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full border-b border-slate-100 px-3 py-2 text-sm text-slate-600 focus:outline-none"
            />
            <ul className="max-h-56 overflow-y-auto py-1">
              <li
                onClick={() => select('')}
                className="cursor-pointer px-3 py-1.5 text-slate-400 hover:bg-primary-50"
              >
                {placeholder}
              </li>
              {filtered.map((o) => (
                <li
                  key={o}
                  onClick={() => select(o)}
                  className={`cursor-pointer px-3 py-1.5 hover:bg-primary-50 ${
                    o === value ? 'font-semibold text-primary' : 'text-slate-600'
                  }`}
                >
                  {o}
                </li>
              ))}
              {filtered.length === 0 && <li className="px-3 py-1.5 text-slate-400">Aucun résultat</li>}
            </ul>
          </div>,
          document.body
        )}
    </div>
  )
}
