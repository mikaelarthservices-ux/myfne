// ==============================================
// SCRIPT D'INITIALISATION DE LA BASE DE DONNÉES
// ==============================================

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initializeDatabase() {
  let connection;
  
  try {
    console.log('🔄 Connexion à MySQL...');
    
    // Connexion sans spécifier de base de données
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      charset: 'utf8mb4'
    });
    
    console.log('✅ Connexion à MySQL établie');
    
    // Créer la base de données si elle n'existe pas
    await connection.execute(`CREATE DATABASE IF NOT EXISTS fne_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log('✅ Base de données fne_manager créée ou vérifiée');
    
    // Se connecter à la base de données
    await connection.changeUser({ database: 'fne_manager' });
    console.log('✅ Connexion à la base de données fne_manager');
    
    // Lire et exécuter le script SQL simplifié
    const sqlScript = fs.readFileSync(path.join(__dirname, 'database', 'fne_schema_simple.sql'), 'utf8');
    
    // Diviser le script en instructions individuelles
    const statements = sqlScript
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--') && stmt.length > 10);
    
    console.log(`🔄 Exécution de ${statements.length} instructions SQL...`);
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await connection.execute(statement);
        } catch (err) {
          // Ignorer les erreurs de "table déjà existante" ou "constraint déjà existante"
          if (!err.message.includes('already exists') && 
              !err.message.includes('Duplicate key') &&
              !err.message.includes('DELIMITER')) {
            console.warn('⚠️ Avertissement SQL:', err.message.substring(0, 100));
          }
        }
      }
    }
    
    console.log('✅ Script SQL exécuté avec succès');
    
    // Vérifier les tables créées
    const [tables] = await connection.execute('SHOW TABLES');
    console.log(`📊 Tables créées: ${tables.length}`);
    tables.forEach(table => {
      console.log(`  - ${Object.values(table)[0]}`);
    });
    
    // Vérifier les données initiales
    const [envs] = await connection.execute('SELECT name, url, is_active FROM environments');
    console.log(`🌍 Environnements configurés: ${envs.length}`);
    envs.forEach(env => {
      console.log(`  - ${env.name}: ${env.url} (${env.is_active ? 'actif' : 'inactif'})`);
    });
    
    const [pos] = await connection.execute('SELECT name, establishment FROM points_of_sale');
    console.log(`🏪 Points de vente: ${pos.length}`);
    pos.forEach(p => {
      console.log(`  - ${p.name} (${p.establishment})`);
    });
    
    console.log('🎉 Base de données FNE Manager initialisée avec succès !');
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error.message);
    console.error('Détails:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Exécuter l'initialisation
initializeDatabase().catch(console.error);
