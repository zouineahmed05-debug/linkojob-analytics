require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`🚀 API LinkoJob disponible sur http://localhost:${PORT}/api`);
    console.log(`📘 Documentation Swagger sur http://localhost:${PORT}/api-docs`);
  });

  // Arrêt propre du serveur (Ctrl+C, déploiement...)
  process.on('SIGINT', () => server.close(() => process.exit(0)));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
})();
