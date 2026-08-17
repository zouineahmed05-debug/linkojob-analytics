const mongoose = require('mongoose');

/**
 * Pointe sur la collection existante `external_companies`.
 * Champs confirmés via export JSON réel (2037 documents) :
 * name, sector, jobCount, websiteUrl, headquarters, description.
 * Pas de champ "city" propre ni de "logo" — `headquarters` est un texte
 * libre parfois vide, à ne pas traiter comme une vraie ville filtrable.
 */
const CompanySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sector: { type: String, trim: true },           // texte libre en anglais
    headquarters: { type: String, trim: true },      // texte libre, souvent vide
    websiteUrl: { type: String },                    // remplace "website"
    description: { type: String },
    jobCount: { type: Number, default: 0 }            // remplace "offersCount"
  },
  {
    strict: false,
    timestamps: true,
    collection: 'external_companies'
  }
);

CompanySchema.index({ name: 'text' });
CompanySchema.index({ sector: 1 });

module.exports = mongoose.model('Company', CompanySchema);
