// Valeurs de remplissage détectées dans le champ "company" des offres
// (scraping imparfait de la source) : à exclure de tout classement,
// car ce ne sont pas de vrais noms d'entreprises.
const JUNK_COMPANY_VALUES = [
  'non spécifié', 'non specifie', 'non précisé', 'non precise',
  'confidentiel', 'confidential',
  'n/a', 'na', 'n.c.', 'nc', '-', '—',
  'auto', 'particulier', 'anonyme', 'inconnu',
  'entreprise', 'entreprise partenaire', 'société', 'societe'
];

/**
 * Condition Mongo à réutiliser dans tout $match qui agrège par entreprise :
 * exclut null, chaîne vide, et les valeurs de remplissage ci-dessus
 * (comparaison insensible à la casse via regex).
 */
function companyMatchFilter(field = 'company') {
  const junkPattern = JUNK_COMPANY_VALUES.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return {
    [field]: {
      $nin: [null, ''],
      $not: new RegExp(`^(${junkPattern})$`, 'i')
    }
  };
}

module.exports = { JUNK_COMPANY_VALUES, companyMatchFilter };
