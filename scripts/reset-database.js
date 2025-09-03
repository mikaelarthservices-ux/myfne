const mysql = require('mysql2/promise');
require('dotenv').config();

async function resetDatabase() {
  let connection;
  
  try {
    console.log('🗑️  Suppression complète de la base de données...');
    
    // Connexion à MySQL (sans spécifier de base)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ Connexion à MySQL établie');
    
    // Supprimer la base de données si elle existe
    await connection.execute('DROP DATABASE IF EXISTS fne_manager');
    console.log('🗑️  Base de données fne_manager supprimée');
    
    // Recréer la base de données
    await connection.execute('CREATE DATABASE fne_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('✅ Base de données fne_manager créée');
    
    await connection.end();
    console.log('💾 Connexion fermée');
    
    console.log('🎉 Base de données réinitialisée avec succès !');
    console.log('📝 Exécutez maintenant: node setup-db.js');
    
  } catch (error) {
    console.error('❌ Erreur lors de la réinitialisation:', error.message);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

resetDatabase();
