/**
 * Ta base ne contient pas de champs `experienceLevel`/`educationLevel`
 * dédiés, mais les textes `shortSummary` et `aiReasoning` mentionnent
 * souvent l'expérience et le diplôme requis en langage naturel.
 * On les détecte ici par mots-clés/regex — imparfait mais utile plutôt
 * que de ne rien avoir du tout.
 */

const EXPERIENCE_PATTERNS = [
  { label: 'Débutant / Junior', regex: /\b(débutant|junior|sans expérience|first job|entry level)\b/i },
  { label: '1-3 ans', regex: /\b(1\s*(?:à|-)\s*3\s*ans?|1-3\s*years?)\b/i },
  { label: '3-5 ans', regex: /\b(3\s*(?:à|-)\s*5\s*ans?|3-5\s*years?)\b/i },
  { label: '5+ ans / Senior', regex: /\b(senior|5\s*\+?\s*ans?|plus de 5 ans|expériment)\b/i }
];

const EDUCATION_PATTERNS = [
  { label: 'Bac', regex: /\bbac\b(?!\s*\+)/i },
  { label: 'Bac+2', regex: /\bbac\s*\+\s*2\b/i },
  { label: 'Bac+3 / Licence', regex: /\bbac\s*\+\s*3\b|\blicence\b/i },
  { label: 'Bac+5 / Master / Ingénieur', regex: /\bbac\s*\+\s*5\b|\bmaster\b|\bingénieur\b|\bingenieur\b/i }
];

function extractFromText(text, patterns) {
  if (!text) return null;
  for (const { label, regex } of patterns) {
    if (regex.test(text)) return label;
  }
  return null;
}

/**
 * Ajoute experienceLevel/educationLevel calculés à un job (ou un tableau
 * de jobs) s'ils ne sont pas déjà présents dans le document.
 */
function withDerivedLevels(job) {
  if (!job) return job;
  const text = `${job.shortSummary || ''} ${job.aiReasoning || ''}`;

  return {
    ...job,
    experienceLevel: job.experienceLevel || extractFromText(text, EXPERIENCE_PATTERNS) || 'Non précisé',
    educationLevel: job.educationLevel || extractFromText(text, EDUCATION_PATTERNS) || 'Non précisé'
  };
}

/**
 * Construit une condition Mongo ($or de regex) pour filtrer par niveau
 * d'expérience/études déduit, puisque ce n'est pas un champ indexé.
 */
function buildLevelRegexFilter(label, patterns) {
  const match = patterns.find((p) => p.label === label);
  if (!match) return null;
  return {
    $or: [
      { shortSummary: match.regex },
      { aiReasoning: match.regex }
    ]
  };
}

module.exports = {
  withDerivedLevels,
  buildExperienceFilter: (label) => buildLevelRegexFilter(label, EXPERIENCE_PATTERNS),
  buildEducationFilter: (label) => buildLevelRegexFilter(label, EDUCATION_PATTERNS),
  EXPERIENCE_LEVELS: EXPERIENCE_PATTERNS.map((p) => p.label),
  EDUCATION_LEVELS: EDUCATION_PATTERNS.map((p) => p.label)
};
