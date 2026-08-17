/**
 * Le champ `city` en base contient des variantes multiples pour la même
 * ville réelle : casse différente ("Casablanca" / "casablanca"), espaces
 * en trop, et parfois DEUX villes sur la même ligne ("Casablanca/Rabat",
 * "Casablanca, Mohammedia"...) — probablement une offre avec plusieurs
 * lieux, mal découpée par le scraper. Sans normalisation, chaque variante
 * devient une ligne séparée dans les statistiques.
 *
 * Cette fonction :
 *  1. Nettoie les espaces et la casse
 *  2. Si la valeur correspond directement à une ville marocaine connue,
 *     renvoie son nom canonique (bonne orthographe/accents)
 *  3. Sinon, découpe sur les séparateurs courants (/, ,, ;, "et", "ou")
 *     et garde la PREMIÈRE ville reconnue — une offre à plusieurs lieux
 *     n'est comptée qu'une fois, pour ne pas fausser le total des offres
 *  4. Si rien n'est reconnu, renvoie la valeur nettoyée en Title Case
 *     plutôt que de la rejeter (peut être une vraie ville absente de la
 *     liste ci-dessous — à compléter si besoin).
 */

const CANONICAL_CITIES = [
  'Casablanca', 'Rabat', 'Marrakech', 'Tanger', 'Fès', 'Agadir', 'Meknès',
  'Oujda', 'Kénitra', 'Tétouan', 'Mohammedia', 'Béni Mellal', 'El Jadida',
  'Nador', 'Settat', 'Berrechid', 'Khouribga', 'Safi', 'Larache',
  'Ksar El Kébir', 'Taza', 'Khemisset', 'Guelmim', 'Errachidia',
  'Ouarzazate', 'Essaouira', 'Al Hoceima', 'Taourirt', 'Berkane',
  'Sidi Slimane', 'Sidi Kacem', 'Tiznit', 'Taroudant', 'Chefchaouen',
  'Ifrane', 'Azrou', 'Salé', 'Bouskoura', 'Dar Bouazza', 'Aïn Sebaâ',
  'Skhirat', 'Témara', 'Fkih Ben Salah', 'Youssoufia', 'Sefrou', 'Midelt',
  'Tan-Tan', 'Laâyoune', 'Dakhla', 'Boujdour',
  // Complément (villes/communes marocaines additionnelles, pour réduire le
  // risque de rejeter à tort une vraie ville marocaine simplement absente
  // de la première liste).
  'Guercif', 'Oued Zem', 'Souk El Arbaa', 'Tifelt', 'Sidi Bennour',
  'Zagora', 'Tinghir', 'Boulemane', 'Chichaoua', 'El Kelaa des Sraghna',
  'Bejaad', 'Azemmour', 'Martil', 'Fnideq', "M'Diq", 'Assilah', 'Ouezzane',
  'Taounate', 'Jerada', 'Figuig', 'Driouch', 'Imzouren', 'Bouarfa',
  'Sidi Ifni', 'Tarfaya', 'Smara', "Aousserd", 'El Hajeb', 'Moulay Yacoub',
  'Ain Harrouda', 'Deroua', 'Had Soualem', 'Bir Jdid', 'Nouaceur',
  'Mediouna', 'Ain Chock', 'Bernoussi'
];

function stripAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function canonicalKey(str) {
  return stripAccents(str).toLowerCase().trim().replace(/\s+/g, ' ');
}

const CANONICAL_BY_KEY = Object.fromEntries(CANONICAL_CITIES.map((c) => [canonicalKey(c), c]));

// Sépare sur / , ; & "et" "ou" — mais pas sur "-" seul (certains noms de
// villes en contiennent, ex. Ksar El Kébir n'en a pas mais Tan-Tan oui).
const SEPARATORS = /\s*(?:\/|,|;|&|\bet\b|\bou\b)\s*/i;

function normalizeCityName(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) return null;

  const directKey = canonicalKey(trimmed);
  if (CANONICAL_BY_KEY[directKey]) return CANONICAL_BY_KEY[directKey];

  const parts = trimmed.split(SEPARATORS).map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    const key = canonicalKey(part);
    if (CANONICAL_BY_KEY[key]) return CANONICAL_BY_KEY[key];
  }

  // Le site couvre exclusivement le marché marocain : une valeur qui ne
  // correspond à aucune ville marocaine connue (ex. ville étrangère,
  // donnée mal extraite par le scraper) est rejetée plutôt que gardée
  // sous un nom deviné — ces offres ne doivent pas apparaître sur le site.
  return null;
}

/**
 * Renvoie le $match Mongo à combiner avec les autres filtres pour exclure
 * les offres dont la ville n'est pas reconnue comme marocaine. Les offres
 * SANS ville renseignée (city vide/absent — souvent des offres 100%
 * télétravail) sont volontairement conservées : ce n'est pas la même
 * chose qu'une ville étrangère.
 *
 * Nécessite un accès direct au modèle Job (passé en paramètre pour éviter
 * une dépendance circulaire avec les services qui l'utilisent déjà).
 */
async function buildMoroccanCityMatch(JobModel) {
  const allRaw = await JobModel.distinct('city');
  const validRaw = allRaw.filter((raw) => raw && normalizeCityName(raw) !== null);
  return { $or: [{ city: { $in: [null, ''] } }, { city: { $in: validRaw } }] };
}

module.exports = { normalizeCityName, buildMoroccanCityMatch, CANONICAL_CITIES };
