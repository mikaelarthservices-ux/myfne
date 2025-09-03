/**
 * ================================================
 * VÉRIFICATION DE L'ÉTAT DE LA BASE DE DONNÉES
 * ================================================
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkDatabaseStatus() {
  let connection;
  
  try {
    console.log('🔄 Connexion à MySQL pour vérification...');
    
    // Connexion à la base de données
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'fne_manager',
      charset: 'utf8mb4'
    });
    
    console.log('✅ Connexion à la base de données fne_manager établie');
    
    // 1. Vérifier les tables existantes
    console.log('\n📋 TABLES EXISTANTES:');
    console.log('='.repeat(50));
    
    const [tables] = await connection.execute(`
      SELECT TABLE_NAME, TABLE_ROWS, 
             ROUND(((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024), 2) AS 'SIZE_MB'
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = 'fne_manager'
      ORDER BY TABLE_NAME
    `);
    
    if (tables.length === 0) {
      console.log('❌ Aucune table trouvée dans la base de données');
      return;
    }
    
    tables.forEach(table => {
      console.log(`📊 ${table.TABLE_NAME.padEnd(20)} | Lignes: ${String(table.TABLE_ROWS || 0).padStart(6)} | Taille: ${table.SIZE_MB || 0} MB`);
    });
    
    // 2. Vérifier le contenu de chaque table principale
    console.log('\n📊 CONTENU DES TABLES:');
    console.log('='.repeat(50));
    
    const mainTables = [
      'environments',
      'companies', 
      'points_of_sale',
      'fne_invoices',
      'fne_invoice_items',
      'activity_logs'
    ];
    
    for (const tableName of mainTables) {
      try {
        const [count] = await connection.execute(`SELECT COUNT(*) as count FROM ${tableName}`);
        const rowCount = count[0].count;
        
        console.log(`📋 ${tableName.padEnd(20)} | ${rowCount} enregistrement(s)`);
        
        // Afficher quelques exemples pour les tables importantes
        if (rowCount > 0 && ['environments', 'companies', 'points_of_sale'].includes(tableName)) {
          const [samples] = await connection.execute(`SELECT * FROM ${tableName} LIMIT 3`);
          
          if (tableName === 'environments') {
            samples.forEach(env => {
              console.log(`   └─ ${env.name}: ${env.url} (actif: ${env.is_active ? '✅' : '❌'})`);
            });
          } else if (tableName === 'companies') {
            samples.forEach(company => {
              console.log(`   └─ ${company.company_name} (NCC: ${company.ncc})`);
            });
          } else if (tableName === 'points_of_sale') {
            samples.forEach(pos => {
              console.log(`   └─ ${pos.name} (${pos.address || 'Pas d\'adresse'})`);
            });
          }
        }
        
      } catch (error) {
        console.log(`❌ ${tableName.padEnd(20)} | Erreur: ${error.message}`);
      }
    }
    
    // 3. Vérifier les contraintes et relations
    console.log('\n🔗 CONTRAINTES ET RELATIONS:');
    console.log('='.repeat(50));
    
    const [constraints] = await connection.execute(`
      SELECT 
        TABLE_NAME,
        COLUMN_NAME,
        CONSTRAINT_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
      FROM information_schema.KEY_COLUMN_USAGE 
      WHERE TABLE_SCHEMA = 'fne_manager' 
        AND REFERENCED_TABLE_NAME IS NOT NULL
      ORDER BY TABLE_NAME, CONSTRAINT_NAME
    `);
    
    if (constraints.length > 0) {
      constraints.forEach(constraint => {
        console.log(`🔗 ${constraint.TABLE_NAME}.${constraint.COLUMN_NAME} → ${constraint.REFERENCED_TABLE_NAME}.${constraint.REFERENCED_COLUMN_NAME}`);
      });
    } else {
      console.log('❌ Aucune contrainte de clé étrangère trouvée');
    }
    
    // 4. Vérifier les index
    console.log('\n📇 INDEX PRINCIPAUX:');
    console.log('='.repeat(50));
    
    const [indexes] = await connection.execute(`
      SELECT 
        TABLE_NAME,
        INDEX_NAME,
        COLUMN_NAME,
        NON_UNIQUE
      FROM information_schema.STATISTICS 
      WHERE TABLE_SCHEMA = 'fne_manager' 
        AND INDEX_NAME != 'PRIMARY'
      ORDER BY TABLE_NAME, INDEX_NAME
    `);
    
    if (indexes.length > 0) {
      let currentTable = '';
      indexes.forEach(index => {
        if (index.TABLE_NAME !== currentTable) {
          currentTable = index.TABLE_NAME;
          console.log(`📋 ${currentTable}:`);
        }
        const uniqueStr = index.NON_UNIQUE === 0 ? '🔒 UNIQUE' : '📇 INDEX';
        console.log(`   └─ ${uniqueStr} ${index.INDEX_NAME} (${index.COLUMN_NAME})`);
      });
    } else {
      console.log('❌ Aucun index personnalisé trouvé');
    }
    
    // 5. Vérifier les données récentes
    console.log('\n⏰ ACTIVITÉ RÉCENTE:');
    console.log('='.repeat(50));
    
    try {
      const [recentActivity] = await connection.execute(`
        SELECT action, message, createdAt 
        FROM activity_logs 
        ORDER BY createdAt DESC 
        LIMIT 5
      `);
      
      if (recentActivity.length > 0) {
        recentActivity.forEach(log => {
          const date = new Date(log.createdAt).toLocaleString('fr-FR');
          console.log(`📝 ${date} | ${log.action}: ${log.message}`);
        });
      } else {
        console.log('📝 Aucune activité récente enregistrée');
      }
    } catch (error) {
      console.log('❌ Impossible de récupérer l\'activité récente');
    }
    
    // 6. Résumé de l'état
    console.log('\n🎯 RÉSUMÉ DE L\'ÉTAT:');
    console.log('='.repeat(50));
    
    const totalTables = tables.length;
    const tablesWithData = tables.filter(t => t.TABLE_ROWS > 0).length;
    const totalSize = tables.reduce((sum, t) => sum + (parseFloat(t.SIZE_MB) || 0), 0);
    
    console.log(`📊 Tables créées: ${totalTables}`);
    console.log(`📋 Tables avec données: ${tablesWithData}`);
    console.log(`💾 Taille totale: ${totalSize.toFixed(2)} MB`);
    console.log(`🔗 Relations: ${constraints.length} contraintes`);
    console.log(`📇 Index: ${indexes.length} index personnalisés`);
    
    if (totalTables >= 6 && tablesWithData >= 1) {
      console.log('\n✅ ÉTAT: Base de données opérationnelle');
    } else {
      console.log('\n⚠️  ÉTAT: Base de données incomplète');
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error.message);
    
    if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('💡 Suggestion: Exécutez "node scripts/setup-db.js" pour créer la base de données');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('💡 Suggestion: Vérifiez que MySQL est démarré');
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Exécution du script
if (require.main === module) {
  checkDatabaseStatus().then(() => {
    console.log('\n✅ Vérification terminée');
  }).catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  });
}

module.exports = { checkDatabaseStatus };
