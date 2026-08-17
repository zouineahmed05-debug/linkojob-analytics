import { useEffect, useRef, useState } from 'react'
import { FiInfo } from 'react-icons/fi'

/**
 * Petite icône d'info juste à côté du bouton "Filtres" : au clic (et au
 * survol sur desktop), elle affiche un message qui explique à quoi sert
 * chaque filtre, pour les visiteurs qui ne devinent pas ce que fait le
 * bouton juste en le regardant.
 */
export default function FilterInfo() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div className="group relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Explication des filtres"
        className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-50 hover:text-primary"
      >
        <FiInfo className="h-4 w-4" />
      </button>

      <div
        className={`absolute left-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-100 bg-white p-3.5 text-xs leading-relaxed text-slate-600 shadow-xl transition-opacity ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0 group-hover:opacity-100 group-hover:pointer-events-auto'
        }`}
      >
        <p className="mb-1.5 font-semibold text-dark">À quoi servent les filtres ?</p>
        <ul className="space-y-1">
          <li><span className="font-medium text-dark">Période</span> : n'affiche que les offres publiées sur la plage de dates choisie.</li>
          <li><span className="font-medium text-dark">Domaine</span> : limite les statistiques à un secteur d'activité.</li>
          <li><span className="font-medium text-dark">Contrat</span> : limite à un type de contrat (CDI, CDD, Stage...).</li>
          <li><span className="font-medium text-dark">Ville</span> : limite à une ville précise.</li>
        </ul>
        <p className="mt-1.5 text-slate-400">Combinables entre eux, ils s'appliquent à toute la page (graphiques et listes).</p>
      </div>
    </div>
  )
}
