import { FiCalendar, FiX, FiAlertCircle } from 'react-icons/fi'

function toISODate(date) {
  return date.toISOString().slice(0, 10)
}

/**
 * Raccourcis de période — calculés côté client à partir d'aujourd'hui,
 * pour éviter un aller-retour serveur juste pour savoir "quelle est la
 * date d'il y a 7 jours". "Aujourd'hui" et "Hier" isolent un seul jour
 * (Du = au = cette date) ; les autres couvrent une plage jusqu'à
 * aujourd'hui.
 */
function buildPresets() {
  const today = new Date()
  const todayISO = toISODate(today)

  const daysAgo = (n) => {
    const d = new Date(today)
    d.setDate(d.getDate() - n)
    return toISODate(d)
  }

  const startOfMonth = () => {
    const d = new Date(today.getFullYear(), today.getMonth(), 1)
    return toISODate(d)
  }

  return [
    { label: "Aujourd'hui", startDate: todayISO, endDate: todayISO },
    { label: 'Hier', startDate: daysAgo(1), endDate: daysAgo(1) },
    { label: '7 derniers jours', startDate: daysAgo(6), endDate: todayISO },
    { label: '30 derniers jours', startDate: daysAgo(29), endDate: todayISO },
    { label: 'Ce mois-ci', startDate: startOfMonth(), endDate: todayISO }
  ]
}

/**
 * Filtre de date réutilisable. Contrôlé par le parent (value + onChange).
 *
 * value: { startDate: 'YYYY-MM-DD' | '', endDate: 'YYYY-MM-DD' | '' }
 * bounds: { minDate: 'YYYY-MM-DD' | null, maxDate: 'YYYY-MM-DD' | null }
 *   -> minDate/maxDate = date de l'offre la plus ancienne/récente en base.
 *      Utilisé uniquement pour pré-remplir "Du" par défaut : l'utilisateur
 *      reste libre de choisir une date "Du" antérieure à minDate (remarque
 *      encadrant : ne pas l'y obliger). S'il n'y a aucune offre avant cette
 *      date, le résultat sera simplement identique à minDate — sans blocage
 *      ni message d'erreur. Seule la date de fin reste bornée par maxDate
 *      (choisir une fin dans le futur n'aurait pas de sens), et "Du" doit
 *      toujours rester antérieur ou égal à "au".
 */
export default function DateRangeFilter({ value, onChange, onReset, bounds = {} }) {
  const hasFilter = value.startDate || value.endDate
  const { maxDate } = bounds
  const presets = buildPresets()

  const endTooLate = maxDate && value.endDate && value.endDate > maxDate
  const rangeInverted = value.startDate && value.endDate && value.startDate > value.endDate

  const isActivePreset = (preset) => value.startDate === preset.startDate && value.endDate === preset.endDate

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
          <FiCalendar className="h-4 w-4" /> Période :
        </span>

        <div className="flex flex-wrap gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => onChange({ startDate: preset.startDate, endDate: preset.endDate })}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActivePreset(preset)
                  ? 'bg-primary text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-primary-50 hover:text-primary-700'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <span className="h-6 w-px bg-slate-200" />

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400" htmlFor="startDate">Du</label>
          <input
            id="startDate"
            type="date"
            value={value.startDate}
            max={value.endDate || maxDate || undefined}
            onChange={(e) => onChange({ ...value, startDate: e.target.value })}
            className={`rounded-xl border bg-white px-3 py-2 text-sm text-slate-600 focus:outline-none focus:ring-2 ${
              rangeInverted
                ? 'border-red-400 focus:ring-red-200'
                : 'border-slate-200 focus:border-primary focus:ring-primary/20'
            }`}
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400" htmlFor="endDate">au</label>
          <input
            id="endDate"
            type="date"
            value={value.endDate}
            min={value.startDate || undefined}
            max={maxDate || undefined}
            onChange={(e) => onChange({ ...value, endDate: e.target.value })}
            className={`rounded-xl border bg-white px-3 py-2 text-sm text-slate-600 focus:outline-none focus:ring-2 ${
              endTooLate || rangeInverted
                ? 'border-red-400 focus:ring-red-200'
                : 'border-slate-200 focus:border-primary focus:ring-primary/20'
            }`}
          />
        </div>

        {hasFilter && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <FiX className="h-3.5 w-3.5" /> Réinitialiser
          </button>
        )}

        {hasFilter && !endTooLate && !rangeInverted && (
          <span className="ml-auto rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
            Période filtrée active
          </span>
        )}
      </div>

      {(endTooLate || rangeInverted) && (
        <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-red-600">
          <FiAlertCircle className="h-4 w-4 shrink-0" />
          {rangeInverted
            ? 'La date de début doit être antérieure à la date de fin.'
            : `Aucune offre n'existe après le ${formatFr(maxDate)} (offre la plus récente de la base).`}
        </p>
      )}
    </div>
  )
}

function formatFr(isoDate) {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-')
  return `${d}/${m}/${y}`
}

/**
 * À utiliser dans les pages avant de lancer un fetch : évite d'envoyer une
 * période invalide au backend. Volontairement permissif sur "Du" (aucune
 * borne minimale imposée à l'utilisateur, cf. commentaire ci-dessus) — ne
 * bloque que la date de fin dans le futur et un intervalle inversé.
 */
export function isValidDateRange(value, bounds = {}) {
  const { maxDate } = bounds
  if (maxDate && value.endDate && value.endDate > maxDate) return false
  if (value.startDate && value.endDate && value.startDate > value.endDate) return false
  return true
}
