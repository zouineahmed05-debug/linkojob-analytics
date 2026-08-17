import DateRangeFilter from './DateRangeFilter'
import DashboardFilters from './DashboardFilters'
import { useFilters } from '../context/FilterContext'

/**
 * Contenu des filtres (période + domaine/contrat/ville). Affiché dans le
 * panneau déroulant de FilterMenu.jsx (bouton "Filtres" à côté du logo),
 * plus comme une barre pleine largeur sous la navbar — remarque
 * encadrant : ça prenait trop de place en permanence au-dessus de chaque
 * section.
 */
export default function GlobalFilterBar() {
  const { bounds, dateParams, setDateParams, resetDate, extraFilters, setExtraFilters, resetExtra } = useFilters()

  return (
    <div className="space-y-3">
      <DateRangeFilter value={dateParams} onChange={setDateParams} onReset={resetDate} bounds={bounds} />
      <DashboardFilters value={extraFilters} onChange={setExtraFilters} onReset={resetExtra} />
    </div>
  )
}
