const mongoose = require('mongoose');

/**
 * Connexion à la base MongoDB "JobBoard".
 * On ne modifie jamais le schéma des collections existantes
 * (external_jobs, external_companies, ...) : les modèles Mongoose
 * pointent simplement dessus en lecture/écriture.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('❌ MONGO_URI manquant dans le fichier .env');
    process.exit(1);
  }

  try {
    mongoose.set('strictQuery', false);

    await mongoose.connect(uri, {
      // Options modernes de Mongoose 8 : plus besoin de useNewUrlParser / useUnifiedTopology
      serverSelectionTimeoutMS: 10000
    });

    console.log(`✅ MongoDB connecté : ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.error('❌ Échec de connexion à MongoDB :', err.message);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️  MongoDB déconnecté');
  });
}

module.exports = connectDB;
