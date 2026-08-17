import { useSearchParams } from 'react-router-dom'
import Dashboard from './Dashboard'
import Jobs from './Jobs'
import Companies from './Companies'
import Domains from './Domains'
import Skills from './Skills'
import Cities from './Cities'
import Trends from './Trends'
import { SECTION_KEYS } from '../utils/sections'

// Toutes les anciennes "pages" (Dashboard, Jobs, Companies, ...) deviennent de
// simples sections affichées sur UNE seule route ("/app"). La section active
// est choisie via le paramètre d'URL ?tab=xxx (mis à jour par SectionTabs),
// donc rien n'est jamais "rechargé" : Navbar + onglets restent
// montés en permanence, seul le contenu en dessous change.
const SECTION_COMPONENTS = {
  [SECTION_KEYS.DASHBOARD]: Dashboard,
  [SECTION_KEYS.JOBS]: Jobs,
  [SECTION_KEYS.COMPANIES]: Companies,
  [SECTION_KEYS.DOMAINS]: Domains,
  [SECTION_KEYS.SKILLS]: Skills,
  [SECTION_KEYS.CITIES]: Cities,
  [SECTION_KEYS.TRENDS]: Trends
}

export default function Workspace() {
  const [searchParams] = useSearchParams()
  const tab = searchParams.get('tab') || SECTION_KEYS.DASHBOARD
  const Section = SECTION_COMPONENTS[tab] || Dashboard

  return <Section />
}
