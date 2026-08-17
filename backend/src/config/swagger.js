const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LinkoJob Analytics API',
      version: '1.0.0',
      description:
        "API du Back-End LinkoJob Analytics — plateforme d'analyse du marché de l'emploi au Maroc. " +
        'Toutes les routes sont préfixées par /api.'
    },
    servers: [
      { url: 'http://localhost:5000/api', description: 'Serveur local' }
    ],
    tags: [
      { name: 'Dashboard', description: "Statistiques globales et indicateurs de la page d'accueil du dashboard" },
      { name: 'Jobs', description: "Offres d'emploi" },
      { name: 'Companies', description: 'Entreprises' },
      { name: 'Domains', description: "Secteurs / domaines d'activité" },
      { name: 'Cities', description: 'Villes' },
      { name: 'Trends', description: 'Tendances du marché' }
    ]
  },
  // On scanne les commentaires JSDoc dans les fichiers de routes
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);
