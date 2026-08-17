const mongoose = require('mongoose');

/**
 * IMPORTANT
 * Ce modèle pointe sur la collection MongoDB déjà existante `external_jobs`
 * (option `collection`) : on ne crée pas une nouvelle collection, on ne
 * modifie pas la structure des documents existants.
 *
 * `strict: false` permet à Mongoose de lire/écrire des champs non déclarés
 * ici si les vrais documents en contiennent d'autres — à ajuster une fois
 * que tu m'auras donné (ou que j'aurai inspecté) un exemple de document réel.
 * Adapte simplement les noms de champs ci-dessous à ta collection réelle.
 */
const JobSchema = new mongoose.Schema(
  {
    // ⚠️ "title" n'a pas encore été repéré dans les documents réels —
    // à confirmer. Laissé optionnel pour ne pas bloquer la création/lecture
    // en attendant. Si un autre champ sert de titre (ex: dérivé de
    // relevanceCategory ou externalUrlKey), on ajustera ici.
    title: { type: String, trim: true },

    // Nom de l'entreprise en clair (dénormalisé, pratique pour l'affichage)
    company: { type: String, trim: true },
    // Référence optionnelle vers la collection Company (vrai nom de champ confirmé)
    externalCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },

    // ⚠️ champ réel confirmé : "relevanceCategory" (catégorie fine générée
    // par IA, ex: "Administrative Assistant") — regroupé en grands secteurs
    // via src/utils/sectorMapping.js
    relevanceCategory: { type: String, trim: true },
    city: { type: String, trim: true },        // ex: "Casablanca" — confirmé

    contractType: { type: String, trim: true },     // CDI, CDD, Stage, Freelance, Intérim — confirmé
    experienceLevel: { type: String, trim: true },   // à confirmer
    educationLevel: { type: String, trim: true },    // à confirmer
    // ⚠️ champ réel confirmé : "remotePolicy" (ex: "onsite"), pas "remoteType"
    remotePolicy: { type: String, trim: true },

    salaryMin: { type: Number },
    salaryMax: { type: Number },

    // ⚠️ champ réel confirmé : "skillKeys" (pas "skills")
    skillKeys: { type: [String], default: [] },
    // ⚠️ champ réel confirmé : "shortSummary" (pas "description")
    shortSummary: { type: String },

    url: { type: String },     // lien vers l'offre source
    source: { type: String },  // site d'origine (scraping)

    postedAt: { type: Date, default: Date.now }
  },
  {
    strict: false,
    timestamps: true,
    collection: 'external_jobs'
  }
);

// Index utiles pour la recherche, le tri et les filtres fréquents
JobSchema.index({ title: 'text', shortSummary: 'text', skillKeys: 'text' });
JobSchema.index({ city: 1 });
JobSchema.index({ relevanceCategory: 1 });
JobSchema.index({ company: 1 });
JobSchema.index({ contractType: 1 });
JobSchema.index({ postedAt: -1 });

module.exports = mongoose.model('Job', JobSchema);
