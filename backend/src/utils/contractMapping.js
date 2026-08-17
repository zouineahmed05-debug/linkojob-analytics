/**
 * `contractType` contient des centaines de valeurs brutes très différentes
 * ("Vacataire", "Speed Hiring", "Full-time, Independent Contractor", des
 * phrases entières en FR/EN/DE/AR...) au lieu de vraies catégories.
 * Résultat sans normalisation : un graphique en camembert avec ~150
 * entrées de légende qui déborde de sa carte.
 *
 * Cette fonction regroupe tout ça en 6 catégories lisibles.
 * Pour ajuster : ajoute/retire des mots-clés dans CONTRACT_KEYWORDS.
 * Une valeur qui ne matche aucun mot-clé tombe dans "Autre".
 */
const CONTRACT_KEYWORDS = {
  CDI: [
    'cdi', 'permanent', 'indetermin', 'indétermin', 'unbefristet',
    'statutaire', 'fonctionnaire', 'tiempo completo', 'open-ended',
    'concours' // un concours public débouche sur un poste de fonctionnaire (CDI)
  ],
  CDD: [
    'cdd', 'fixed-term', 'fixed term', 'determin', 'déterminé',
    'temporary contract', '1 year', 'renewable', 'renouvelable',
    'court terme', 'mandat de', 'anapec', 'vacataire'
    // Anapec = programmes d'insertion à durée déterminée ; vacataire = statut temporaire
  ],
  Stage: [
    'stage', 'intern', 'apprenticeship', 'alternance', 'npsa'
  ],
  Freelance: [
    'freelance', 'auto-entrepreneur', 'auto entrepreneur', 'independent contractor',
    'self-employed', 'self employed', 'project-based', 'project based',
    'contractor', 'prestataire', 'mission de'
  ],
  Intérim: [
    'interim', 'intérim', 'temporaire', 'temp)', 'mission (',
    'mission en travail', 'saisonnier', 'seasonal', 'speed hiring'
  ],
  'Temps partiel': [
    'part-time', 'part time', 'temps partiel', 'part_time'
  ]
};

function normalizeContract(raw) {
  if (!raw || typeof raw !== 'string') return 'Non précisé';
  const text = raw.toLowerCase();

  for (const [category, keywords] of Object.entries(CONTRACT_KEYWORDS)) {
    if (keywords.some((k) => text.includes(k))) return category;
  }
  return 'Non précisé';
}

module.exports = { normalizeContract, CONTRACT_KEYWORDS };
