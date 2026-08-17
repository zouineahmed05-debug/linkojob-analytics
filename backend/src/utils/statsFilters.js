const { buildDateFilter } = require('./dateFilter');
const { SECTOR_KEYWORDS, SECTOR_FIELD_MAP } = require('./sectorMapping');
const { CONTRACT_KEYWORDS } = require('./contractMapping');
const { buildMoroccanCityMatch } = require('./cityMapping');
const Job = require('../models/Job.model');

function stripAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Filtres avancés du Dashboard (2e remarque encadrant) : en plus de la
 * période, le visiteur peut restreindre les statistiques à un domaine, un
 * type de contrat, et/ou une ville — combinables entre eux et avec la
 * période. Ce fichier construit le $match Mongo correspondant.
 */

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ALL_SECTOR_KEYWORD_REGEXES = Object.values(SECTOR_KEYWORDS)
  .flat()
  .map((k) => new RegExp(escapeRegex(k), 'i'));
const KNOWN_SECTOR_FIELD_KEYS = Object.keys(SECTOR_FIELD_MAP);

const ALL_CONTRACT_KEYWORD_REGEXES = Object.values(CONTRACT_KEYWORDS)
  .flat()
  .map((k) => new RegExp(escapeRegex(k), 'i'));

// Ordre de priorité EXACT de normalizeSector() dans sectorMapping.js
// (Object.entries conserve l'ordre d'insertion) : la première catégorie
// dont un mot-clé matche "gagne" — les catégories suivantes ne sont même
// pas regardées. Reproduit ici pour que buildDomainFilter compte
// EXACTEMENT les mêmes offres que normalizeSectorFromJob (utilisé pour
// afficher "X offres actives" sur la page Domaines).
const CATEGORY_PRIORITY_ORDER = Object.keys(SECTOR_KEYWORDS);

function toRegexes(keywords) {
  return keywords.map((k) => new RegExp(escapeRegex(k), 'i'));
}

// Mots-clés de toutes les catégories testées AVANT `domain` dans
// normalizeSector() : si l'un d'eux matche aussi, cette catégorie
// antérieure l'emporterait sur `domain` — il faut donc les exclure.
function regexesBefore(domain) {
  const idx = CATEGORY_PRIORITY_ORDER.indexOf(domain);
  const before = idx === -1 ? CATEGORY_PRIORITY_ORDER : CATEGORY_PRIORITY_ORDER.slice(0, idx);
  return toRegexes(before.flatMap((cat) => SECTOR_KEYWORDS[cat]));
}

/**
 * "domain" arrive déjà normalisé (ex: "Informatique & Tech", tel que
 * renvoyé par GET /domains) — on retrouve les valeurs brutes qui s'y
 * regroupent pour construire un $match.
 *
 * IMPORTANT : reproduit EXACTEMENT la priorité de normalizeSectorFromJob
 * (sectorMapping.js) — sectorField connu > premier mot-clé de
 * relevanceCategory qui matche (dans l'ordre de SECTOR_KEYWORDS) > premier
 * mot-clé d'industryKey qui matche. BUG corrigé ici : la version
 * précédente ignorait cette priorité et matchait "domain" dès qu'un de
 * ses mots-clés apparaissait n'importe où, même quand une autre règle
 * plus prioritaire aurait dû l'emporter — ce qui comptait EN PLUS des
 * offres qu'une autre catégorie revendiquait déjà, d'où un total
 * supérieur (et incohérent) à celui affiché sur la page Domaines.
 */
function buildDomainFilter(domain) {
  if (!domain) return {};

  const sectorFieldKeys = Object.entries(SECTOR_FIELD_MAP)
    .filter(([, broad]) => broad === domain)
    .map(([key]) => key);

  // sectorField connu mais qui ne mappe PAS vers `domain` : gagne
  // toujours (priorité 1), donc exclut `domain` peu importe le reste.
  const noOverridingSectorField = { sectorField: { $nin: KNOWN_SECTOR_FIELD_KEYS } };

  const or = [];
  if (sectorFieldKeys.length) or.push({ sectorField: { $in: sectorFieldKeys } });

  if (domain === 'Autre') {
    // "Autre" = ni sectorField connu, ni aucun mot-clé d'aucun domaine.
    or.push({
      $and: [
        noOverridingSectorField,
        { relevanceCategory: { $nin: ALL_SECTOR_KEYWORD_REGEXES } },
        { industryKey: { $nin: ALL_SECTOR_KEYWORD_REGEXES } }
      ]
    });
    return or.length ? { $or: or } : {};
  }

  const domainRegexes = toRegexes(SECTOR_KEYWORDS[domain] || []);
  const earlierRegexes = regexesBefore(domain);

  // Cas A : relevanceCategory matche `domain`, et aucune catégorie
  // testée avant lui (priorité plus forte) ne matche aussi.
  or.push({
    $and: [
      noOverridingSectorField,
      { relevanceCategory: { $in: domainRegexes } },
      { relevanceCategory: { $nin: earlierRegexes } }
    ]
  });

  // Cas B : relevanceCategory ne matche RIEN (repli sur industryKey,
  // même règle de priorité).
  or.push({
    $and: [
      noOverridingSectorField,
      { relevanceCategory: { $nin: ALL_SECTOR_KEYWORD_REGEXES } },
      { industryKey: { $in: domainRegexes } },
      { industryKey: { $nin: earlierRegexes } }
    ]
  });

  return { $or: or };
}

/**
 * "contract" arrive déjà normalisé (ex: "CDI", tel que renvoyé par
 * GET /dashboard/contracts) — on retrouve les valeurs brutes qui s'y
 * regroupent (mêmes règles que contractMapping.js).
 *
 * Cas particulier "Non précisé" (repli de normalizeContract quand aucun
 * mot-clé ne matche) : même bug corrigé que pour "Autre" côté domaine —
 * avant, ce choix ne filtrait rien du tout.
 */
function buildContractFilter(contract) {
  if (!contract) return {};

  const keywords = CONTRACT_KEYWORDS[contract];
  if (keywords?.length) {
    const regexes = keywords.map((k) => new RegExp(escapeRegex(k), 'i'));
    return { contractType: { $in: regexes } };
  }

  // "Non précisé" (ou toute valeur qui ne matche aucune catégorie connue,
  // y compris contractType vide/absent).
  return { contractType: { $nin: ALL_CONTRACT_KEYWORD_REGEXES } };
}

/**
 * "city" arrive déjà normalisé (ex: "Casablanca", tel que renvoyé par
 * GET /cities) — mais en base, la même ville existe sous plusieurs
 * variantes (casse différente, avec/sans accent, ou combinée avec une
 * autre ville sur la même ligne : "Casablanca/Rabat", "casablanca",
 * "Rabat et Casablanca"...). Même logique que cityMapping.js
 * (normalizeCityName), mais exprimée en regex Mongo natif pour éviter une
 * requête distinct() supplémentaire à chaque appel.
 */
function buildCityFilter(city) {
  if (!city) return {};

  const variants = [...new Set([city, stripAccents(city)])].map(escapeRegex);
  const pattern = `(^|[\\s,/;&-])(${variants.join('|')})($|[\\s,/;&-])`;
  return { city: { $regex: new RegExp(pattern, 'i') } };
}

/**
 * Combine domaine + contrat + ville + validité géographique en un seul
 * $match Mongo, SANS la période (contrairement à buildStatsFilter). Utile
 * pour les endpoints où la période est traitée à part avec sa propre
 * logique de repli (ex : getMonthlyEvolution, qui retombe sur "N derniers
 * mois" en l'absence de période explicite — un besoin que buildDateFilter
 * seul ne peut pas exprimer une fois fusionné dans un $and avec les
 * autres filtres).
 */
async function buildExtraFilter(query = {}) {
  const conditions = [
    buildDomainFilter(query.domain),
    buildContractFilter(query.contract),
    buildCityFilter(query.city),
    // Exclut les offres dont la ville n'est pas reconnue comme marocaine —
    // UNIQUEMENT si explicitement demandé via ?knownCitiesOnly=true (case
    // à cocher dans la barre de filtre). Avant, ce filtre était TOUJOURS
    // appliqué silencieusement, sans que le visiteur ne le sache ni ne
    // puisse le désactiver — remplacé par un filtre visible, optionnel,
    // désactivé par défaut (aucune offre n'est cachée sans que ce soit un
    // choix explicite du visiteur).
    query.knownCitiesOnly === 'true' ? await buildMoroccanCityMatch(Job) : {}
  ].filter((c) => c && Object.keys(c).length > 0);

  if (!conditions.length) return {};
  if (conditions.length === 1) return conditions[0];
  return { $and: conditions };
}

/**
 * Combine période + domaine + contrat + ville + validité géographique en
 * un seul $match. Plusieurs conditions utilisant chacune une clé $or/$and
 * ne peuvent pas être fusionnées naïvement (elles s'écraseraient) : on
 * les regroupe sous un $and englobant.
 */
async function buildStatsFilter(query = {}) {
  const conditions = [buildDateFilter(query), await buildExtraFilter(query)].filter(
    (c) => c && Object.keys(c).length > 0
  );

  if (!conditions.length) return {};
  if (conditions.length === 1) return conditions[0];
  return { $and: conditions };
}

module.exports = { buildStatsFilter, buildExtraFilter, buildDomainFilter, buildContractFilter, buildCityFilter };
