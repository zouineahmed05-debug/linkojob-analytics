/**
 * Construit un filtre Mongo sur `postedAt` à partir de query params.
 * Utilisé par toutes les routes de stats pour permettre à l'utilisateur
 * de restreindre les statistiques à une période donnée.
 *
 * Query params attendus (les deux optionnels, utilisables seuls ou ensemble) :
 *   ?startDate=2026-01-01
 *   ?endDate=2026-03-31
 *
 * Retourne un objet à fusionner dans un $match, ex: { postedAt: { $gte, $lte } }
 * ou {} si aucune date n'est fournie (= toutes les offres, comportement inchangé).
 */
function buildDateFilter(query = {}) {
  const { startDate, endDate } = query;
  if (!startDate && !endDate) return {};

  const postedAt = {};

  if (startDate) {
    const start = new Date(startDate);
    if (!isNaN(start)) postedAt.$gte = start;
  }

  if (endDate) {
    const end = new Date(endDate);
    if (!isNaN(end)) {
      end.setHours(23, 59, 59, 999); // inclut toute la journée de fin
      postedAt.$lte = end;
    }
  }

  return Object.keys(postedAt).length ? { postedAt } : {};
}

module.exports = { buildDateFilter };
