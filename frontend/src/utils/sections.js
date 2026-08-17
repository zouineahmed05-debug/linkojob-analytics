// Liste unique des "sections" de l'application (autrefois des pages séparées
// /dashboard, /offres, /entreprises, ...). Tout vit maintenant sur UNE seule
// route ("/app"), et c'est le paramètre d'URL ?tab=xxx qui choisit la
// section affichée sous la barre de filtres — d'où ce fichier central,
// partagé par la navigation (Navbar, SectionTabs) et par tous les liens
// internes ("Voir le détail", "Voir toutes les offres", etc.).

export const SECTION_KEYS = {
  DASHBOARD: 'dashboard',
  JOBS: 'offres',
  COMPANIES: 'entreprises',
  DOMAINS: 'domaines',
  SKILLS: 'competences',
  CITIES: 'villes',
  TRENDS: 'tendances'
}

export const SECTION_LIST = [
  { key: SECTION_KEYS.DASHBOARD, label: 'Dashboard' },
  { key: SECTION_KEYS.JOBS, label: 'Contrats' },
  { key: SECTION_KEYS.COMPANIES, label: 'Entreprises' },
  { key: SECTION_KEYS.DOMAINS, label: 'Domaines' },
  { key: SECTION_KEYS.SKILLS, label: 'Compétences' },
  { key: SECTION_KEYS.CITIES, label: 'Villes' },
  { key: SECTION_KEYS.TRENDS, label: 'Tendances' }
]

// Construit le chemin vers une section de la page unique, ex: sectionPath('offres') -> "/app?tab=offres"
export function sectionPath(key) {
  return `/app?tab=${key}`
}
