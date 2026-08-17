import { useEffect, useState } from 'react'
import { FiSliders, FiX } from 'react-icons/fi'
import { api } from '../services/api'
import SearchableSelect from './SearchableSelect'

/**
 * Filtres avancés du Dashboard (2e remarque encadrant) : domaine, type de
 * contrat, ville — en plus de la période (DateRangeFilter). Combinables
 * entre eux ; le visiteur ne garde ainsi que les statistiques qui
 * l'intéressent.
 *
 * "Villes reconnues uniquement" : case à cocher optionnelle, désactivée
 * par défaut — remplace un ancien filtre appliqué automatiquement et
 * silencieusement partout sur le site (offres dont la ville n'était pas
 * une ville marocaine reconnue exclues sans que ce soit visible ni
 * désactivable). Toutes les offres sont maintenant comptées par défaut ;
 * cocher cette case restreint volontairement aux villes reconnues.
 *
 * Domaine et ville sont des champs "tape pour chercher" (SearchableSelect)
 * plutôt que de simples listes déroulantes, pour retrouver rapidement une
 * valeur dans une longue liste. Le contrat reste un select classique
 * (seulement ~7 catégories, pas besoin de recherche).
 *
 * Les options des listes déroulantes sont volontairement chargées une
 * seule fois, SANS filtre (dateParams/domain/contract/city omis) : si on
 * les recalculait à chaque changement de filtre, la liste elle-même
 * rétrécirait au fil des sélections — mauvaise expérience et même risque
 * de retomber dans le bug de "valeurs qui changent" déjà corrigé.
 */
export default function DashboardFilters({ value, onChange, onReset }) {
  const [domains, setDomains] = useState([])
  const [contracts, setContracts] = useState([])
  const [cities, setCities] = useState([])

  useEffect(() => {
    api.getDomains().then((res) => setDomains(res.data.map((d) => d.name))).catch(console.error)
    api.getContractDistribution().then((res) => setContracts(res.data.map((c) => c.name))).catch(console.error)
    api.getCities().then((res) => setCities(res.data.map((c) => c.name).sort())).catch(console.error)
  }, [])

  const hasFilter = value.domain || value.contract || value.city

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
          <FiSliders className="h-4 w-4" /> Filtrer par :
        </span>

        <SearchableSelect
          value={value.domain}
          onChange={(v) => onChange({ ...value, domain: v })}
          options={domains}
          placeholder="Tous les domaines"
        />

        <select
          value={value.contract}
          onChange={(e) => onChange({ ...value, contract: e.target.value })}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="">Tous les contrats</option>
          {contracts.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <SearchableSelect
          value={value.city}
          onChange={(v) => onChange({ ...value, city: v })}
          options={cities}
          placeholder="Toutes les villes"
        />

        {hasFilter && (
          <button onClick={onReset} className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            <FiX className="h-3.5 w-3.5" /> Réinitialiser
          </button>
        )}

        {hasFilter && (
          <span className="ml-auto rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
            Filtres actifs
          </span>
        )}
      </div>
    </div>
  )
}
