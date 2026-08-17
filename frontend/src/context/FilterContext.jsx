import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'
import { isValidDateRange } from '../components/DateRangeFilter'

const EMPTY_DATE_RANGE = { startDate: '', endDate: '' }
const EMPTY_EXTRA_FILTERS = { domain: '', contract: '', city: '', knownCitiesOnly: false }

const FilterContext = createContext(null)

/**
 * Filtre GLOBAL (période + domaine + contrat + ville), partagé par toutes
 * les pages via React Context. Avant ce fichier, chaque page appelait sa
 * propre état local (avant même l'existence de ce Context) : changer la période sur le
 * Dashboard n'affectait pas Villes/Domaines/etc. quand on naviguait dessus
 * ensuite, puisque chaque page avait son propre état local isolé.
 *
 * Avec le Context, un seul état existe pour toute l'application : le
 * modifier sur n'importe quelle page se répercute partout, y compris après
 * navigation (le Provider est monté une seule fois, au-dessus des routes,
 * donc son état survit à un changement de page).
 */
export function FilterProvider({ children }) {
  const [bounds, setBounds] = useState({ minDate: null, maxDate: null })
  const [boundsLoaded, setBoundsLoaded] = useState(false)
  const [dateParams, setDateParams] = useState(EMPTY_DATE_RANGE)
  const [appliedDateParams, setAppliedDateParams] = useState(null)
  const [extraFilters, setExtraFilters] = useState(EMPTY_EXTRA_FILTERS)

  useEffect(() => {
    api
      .getDateRange()
      .then((res) => {
        const minDate = res.data.minDate ? res.data.minDate.slice(0, 10) : null
        const maxDate = res.data.maxDate ? res.data.maxDate.slice(0, 10) : null
        setBounds({ minDate, maxDate })
      })
      .catch(console.error)
      .finally(() => setBoundsLoaded(true))
  }, [])

  useEffect(() => {
    if (!boundsLoaded) return
    if (isValidDateRange(dateParams, bounds)) setAppliedDateParams(dateParams)
  }, [boundsLoaded, dateParams.startDate, dateParams.endDate, bounds.minDate, bounds.maxDate])

  const resetDate = () => setDateParams(EMPTY_DATE_RANGE)
  const resetExtra = () => setExtraFilters(EMPTY_EXTRA_FILTERS)
  const resetAll = () => {
    resetDate()
    resetExtra()
  }

  // Filtre combiné final, prêt à être passé aux appels API. Reste `null`
  // tant que la plage de dates disponible n'est pas connue, pour éviter un
  // premier fetch non filtré suivi d'un second une fois la plage connue.
  const filters = appliedDateParams ? { ...appliedDateParams, ...extraFilters } : null

  const value = {
    bounds,
    dateParams,
    setDateParams,
    resetDate,
    extraFilters,
    setExtraFilters,
    resetExtra,
    resetAll,
    filters
  }

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
}

export function useFilters() {
  const ctx = useContext(FilterContext)
  if (!ctx) throw new Error('useFilters() doit être utilisé à l\'intérieur de <FilterProvider>')
  return ctx
}
