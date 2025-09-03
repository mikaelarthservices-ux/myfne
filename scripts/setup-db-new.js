const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config();

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🔄 Connexion à MySQL...');
    
    // Connexion à la base de données fne_manager
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'fne_manager',
      port: process.env.DB_PORT || 3306,
      multipleStatements: true
    });

    console.log('✅ Connexion à MySQL établie');
    console.log('✅ Connexion à la base fne_manager');
    
    console.log('🔄 Exécution du script SQL...');
    
    // Lire le fichier SQL
    const sqlScript = fs.readFileSync('./database/fne_schema_simple.sql', 'utf8');
    
    // Exécuter le script complet
    await connection.execute(sqlScript);
    console.log('✅ Script SQL exécuté avec succès');
    
    // Vérifier les tables créées
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('📊 Tables créées:', tables.length);
    tables.forEach(table => {
      const tableName = Object.values(table)[0];
      console.log(`  ✓ ${tableName}`);
    });
    
    // Vérifier les données d'environnements
    const [environments] = await connection.execute('SELECT name, url, is_active FROM environments');
    console.log('🌍 Environnements:', environments.length);
    environments.forEach(env => {
      console.log(`  ✓ ${env.name}: ${env.url} (${env.is_active ? 'actif' : 'inactif'})`);
    });
    
    // Vérifier les entreprises
    const [companies] = await connection.execute('SELECT ncc, company_name FROM companies');
    console.log('🏢 Entreprises:', companies.length);
    companies.forEach(company => {
      console.log(`  ✓ ${company.company_name} (${company.ncc})`);
    });
    
    // Vérifier les points de vente avec leurs entreprises
    const [pointsOfSale] = await connection.execute(`
      SELECT p.name, c.company_name, p.address 
      FROM points_of_sale p 
      JOIN companies c ON p.company_id = c.id
    `);
    console.log('🏪 Points de vente:', pointsOfSale.length);
    pointsOfSale.forEach(pos => {
      console.log(`  ✓ ${pos.name} (${pos.company_name}) - ${pos.address}`);
    });
    
    await connection.end();
    console.log('🎉 Base de données FNE Manager initialisée avec succès !');
    console.log('📝 Vous pouvez maintenant utiliser l\'application');
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error.message);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

setupDatabase();
