/**
 * `relevanceCategory` (généré automatiquement, probablement par IA à partir
 * de chaque offre) contient des milliers de valeurs très fines
 * ("Sales", "Sales Manager", "Sales - Casablanca"...) au lieu de vrais
 * grands secteurs. Cette fonction regroupe ces valeurs en catégories
 * larges et lisibles pour le dashboard.
 *
 * Pour ajuster : ajoute/retire des mots-clés dans SECTOR_KEYWORDS.
 * Une valeur qui ne matche aucun mot-clé tombe dans "Autre".
 */
const SECTOR_KEYWORDS = {
  'Informatique & Tech': [
    'développeur', 'developpeur', 'developer', 'informatique', 'logiciel',
    'software', 'data', 'cyber', 'cloud', 'devops', 'réseau', 'reseau',
    'network', 'système', 'systeme', 'system administrator', 'full stack',
    'fullstack', 'front end', 'frontend', 'back end', 'backend',
    'programmeur', 'programmer', 'ingénieur logiciel', 'ingenieur logiciel',
    'software engineer', 'web developer', 'it support', 'it technician',
    'administrateur système', 'administrateur systeme', 'database',
    'sql', 'qa engineer', 'quality assurance engineer', 'sysadmin'
  ],
  'Commercial & Vente': [
    'sales', 'commerc', 'vente', 'vendeur', 'business developer',
    'account manager', 'account executive', 'chargé de clientèle',
    'charge de clientele', 'customer service', 'service client',
    'relation client', 'télévente', 'televente', 'retail'
  ],
  'Marketing & Communication': [
    'marketing', 'communication', 'community manager', 'brand',
    'seo', 'growth', 'digital marketing', 'content creator',
    'content writer', 'social media', 'public relations', 'pr manager'
  ],
  'Finance & Comptabilité': [
    'finance', 'comptab', 'accounting', 'accountant', 'financial',
    'audit', 'contrôle de gestion', 'controle de gestion', 'trésor',
    'tresor', 'treasury', 'fiscal', 'tax', 'fiduciary', 'banque',
    'banking', 'guichetier', 'bank teller'
  ],
  'Ressources Humaines': [
    'ressources humaines', 'recrut', 'recruit', 'talent', 'paie',
    'payroll', ' rh ', 'human resources', 'hr manager', 'hr business',
    'administrative assistant', 'admin support', 'office manager',
    'secretar', 'secrétariat', 'secretariat', 'personal assistant',
    'executive assistant'
  ],
  'Ingénierie & Industrie': [
    'ingénieur', 'ingenieur', 'engineer', 'engineering', 'industrie',
    'industrial', 'manufacturing', 'production', 'plant manager',
    'qualité', 'qualite', 'quality control', 'maintenance', 'process',
    'mécanique', 'mecanique', 'mechanical', 'électr', 'electr',
    'electrical'
  ],
  'BTP & Construction': [
    'btp', 'chantier', 'construction', 'architecte', 'architect',
    'génie civil', 'genie civil', 'civil engineer', 'bâtiment',
    'batiment', 'site manager', 'site engineer'
  ],
  'Logistique & Transport': [
    'logistique', 'logistics', 'transport', 'supply chain', 'achat',
    'purchasing', 'procurement', 'approvisionnement', 'douane',
    'customs', 'warehouse', 'entrepôt', 'entrepot', 'shipping',
    'fleet', 'stock'
  ],
  Santé: [
    'santé', 'sante', 'médic', 'medic', 'health', 'healthcare',
    'infirmier', 'nurse', 'nursing', 'doctor', 'physician',
    'clinical', 'pharma', 'dentist', 'dentiste'
  ],
  Juridique: [
    'juridique', 'legal', 'légal', 'avocat', 'lawyer', 'attorney',
    'droit', 'compliance officer', 'paralegal'
  ],
  'Éducation & Formation': [
    'formation', 'education', 'éducation', 'enseignant', 'teacher',
    'professeur', 'professor', 'formateur', 'trainer', 'tutor',
    'instructor', 'school'
  ],
  'Hôtellerie & Tourisme': [
    'hôtel', 'hotel', 'tourisme', 'tourism', 'restaurant', 'cuisine',
    'chef cuisinier', 'executive chef', 'pastry chef', 'sous chef',
    'catering', 'hospitality'
  ]
};

/**
 * Découverte tardive : la base contient aussi un champ `sectorField`
 * (ex: "SALES_MARKETING", "SOFTWARE_IT"...), déjà propre et généré par le
 * pipeline de scraping — mais seulement présent sur ~46% des offres.
 * Quand il existe (et n'est pas "UNSPECIFIED"), on lui fait confiance en
 * priorité : bien plus fiable que deviner via mots-clés sur
 * relevanceCategory/industryKey. Sinon, on retombe sur SECTOR_KEYWORDS.
 */
const SECTOR_FIELD_MAP = {
  SOFTWARE_IT: 'Informatique & Tech',
  SALES_MARKETING: 'Commercial & Vente',
  DESIGN_CREATIVE: 'Marketing & Communication',
  FINANCE_ACCOUNTING: 'Finance & Comptabilité',
  HR_RECRUITING: 'Ressources Humaines',
  ENGINEERING: 'Ingénierie & Industrie',
  CONSTRUCTION: 'BTP & Construction',
  OPERATIONS_LOGISTICS: 'Logistique & Transport',
  HEALTHCARE: 'Santé',
  LEGAL: 'Juridique',
  EDUCATION: 'Éducation & Formation',
  HOSPITALITY_TOURISM: 'Hôtellerie & Tourisme',
  CULINARY: 'Hôtellerie & Tourisme',
  CUSTOMER_SERVICE: 'Commercial & Vente',
  ADMIN_SUPPORT: 'Ressources Humaines',
  AGRICULTURE: 'Ingénierie & Industrie',
  SKILLED_TRADES: 'Ingénierie & Industrie',
  SCIENCE_RESEARCH: 'Ingénierie & Industrie',
  MANAGEMENT_GENERAL: 'Autre'
  // "UNSPECIFIED" volontairement absent : on retombe sur les mots-clés
};

function normalizeSector(rawValue) {
  if (!rawValue) return 'Autre';
  const value = String(rawValue).toLowerCase();

  for (const [broadCategory, keywords] of Object.entries(SECTOR_KEYWORDS)) {
    if (keywords.some((keyword) => value.includes(keyword))) {
      return broadCategory;
    }
  }
  return 'Autre';
}

/**
 * Version complète : priorité à sectorField, repli sur relevanceCategory
 * puis industryKey. À utiliser partout où on a accès au document complet.
 */
function normalizeSectorFromJob({ sectorField, relevanceCategory, industryKey } = {}) {
  if (sectorField && SECTOR_FIELD_MAP[sectorField]) return SECTOR_FIELD_MAP[sectorField];
  const fromRelevance = normalizeSector(relevanceCategory);
  if (fromRelevance !== 'Autre') return fromRelevance;
  return normalizeSector(industryKey);
}

module.exports = {
  normalizeSector,
  normalizeSectorFromJob,
  SECTOR_FIELD_MAP,
  SECTOR_KEYWORDS,
  BROAD_SECTORS: [...Object.keys(SECTOR_KEYWORDS), 'Autre']
};
