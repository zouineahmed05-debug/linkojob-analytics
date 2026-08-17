import { useSearchParams } from 'react-router-dom'
import { SECTION_LIST, SECTION_KEYS } from '../utils/sections'

// Remplace l'ancienne navigation par pages (Navbar avec un lien par route).
// Cliquer sur un onglet ne fait PAS naviguer vers une nouvelle page : ça met
// juste à jour ?tab=xxx dans l'URL de la page unique "/app". Le contenu en
// dessous change instantanément, la barre de filtres au-dessus reste fixe.
export default function SectionTabs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') || SECTION_KEYS.DASHBOARD

  const selectTab = (key) => {
    setSearchParams({ tab: key })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="sticky top-16 z-40 border-b border-slate-100 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 py-2 lg:px-8">
        {SECTION_LIST.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => selectTab(s.key)}
            aria-current={activeTab === s.key ? 'page' : undefined}
            className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
              activeTab === s.key
                ? 'bg-primary-50 text-primary-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}
