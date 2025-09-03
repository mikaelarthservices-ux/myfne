// ==============================================
// SCRIPT D'INITIALISATION ÉTAPE PAR ÉTAPE
// ==============================================

const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDatabase() {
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
    
    // Créer la base de données et se connecter directement
    await connection.execute(`CREATE DATABASE IF NOT EXISTS fne_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log('✅ Base de données fne_manager créée');
    
    // Fermer la connexion et se reconnecter avec la base de données
    await connection.end();
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'fne_manager',
      charset: 'utf8mb4'
    });
    console.log('✅ Connexion à la base fne_manager');
    
    // Créer les tables une par une
    console.log('🔄 Création des tables...');
    
    // 1. Table environments
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS environments (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name ENUM('test', 'production') NOT NULL UNIQUE,
        url VARCHAR(255) NOT NULL,
        api_key TEXT,
        is_active BOOLEAN DEFAULT FALSE,
        timeout_ms INT DEFAULT 15000,
        retry_attempts INT DEFAULT 3,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Table environments créée');
    
    // 2. Table points_of_sale
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS points_of_sale (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL,
        establishment VARCHAR(255) NOT NULL,
        address TEXT,
        phone VARCHAR(20),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Table points_of_sale créée');
    
    // 3. Table companies
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS companies (
        id INT PRIMARY KEY AUTO_INCREMENT,
        ncc VARCHAR(20) UNIQUE NOT NULL,
        company_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(20),
        address TEXT,
        city VARCHAR(100),
        country VARCHAR(100) DEFAULT 'Côte d\\'Ivoire',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Table companies créée');
    
    // 4. Table fne_invoices
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS fne_invoices (
        id VARCHAR(36) PRIMARY KEY,
        reference VARCHAR(50) UNIQUE NOT NULL,
        parent_id VARCHAR(36) NULL,
        parent_reference VARCHAR(50) NULL,
        invoice_type ENUM('sale', 'purchase') NOT NULL,
        template ENUM('B2B', 'B2C', 'B2F', 'B2G') NOT NULL,
        payment_method ENUM('cash', 'card', 'check', 'mobile-money', 'transfer', 'deferred') NOT NULL,
        client_ncc VARCHAR(20) NULL,
        client_company_name VARCHAR(255) NOT NULL,
        client_phone VARCHAR(20) NOT NULL,
        client_email VARCHAR(255) NOT NULL,
        client_seller_name VARCHAR(255) NULL,
        point_of_sale_id INT,
        point_of_sale_name VARCHAR(255) NOT NULL,
        establishment VARCHAR(255) NOT NULL,
        is_rne BOOLEAN DEFAULT FALSE,
        rne_number VARCHAR(50) NULL,
        amount DECIMAL(15,2) NOT NULL,
        vat_amount DECIMAL(15,2) DEFAULT 0,
        fiscal_stamp DECIMAL(15,2) DEFAULT 0,
        discount DECIMAL(15,2) DEFAULT 0,
        foreign_currency VARCHAR(3) NULL,
        foreign_currency_rate DECIMAL(10,6) DEFAULT 0,
        commercial_message TEXT NULL,
        footer TEXT NULL,
        fne_token TEXT,
        verification_url TEXT,
        balance_sticker INT,
        warning BOOLEAN DEFAULT FALSE,
        status ENUM('draft', 'signed', 'cancelled', 'refunded') DEFAULT 'draft',
        fne_date TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Table fne_invoices créée');
    
    // 5. Table fne_invoice_items
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS fne_invoice_items (
        id VARCHAR(36) PRIMARY KEY,
        invoice_id VARCHAR(36) NOT NULL,
        reference VARCHAR(100) NULL,
        description TEXT NOT NULL,
        quantity DECIMAL(10,3) NOT NULL,
        unit_amount DECIMAL(15,2) NOT NULL,
        discount DECIMAL(15,2) DEFAULT 0,
        measurement_unit VARCHAR(50) NULL,
        total_ht DECIMAL(15,2) NOT NULL,
        total_ttc DECIMAL(15,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (invoice_id) REFERENCES fne_invoices(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Table fne_invoice_items créée');
    
    // 6. Table activity_logs
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INT PRIMARY KEY AUTO_INCREMENT,
        level ENUM('info', 'warn', 'error') NOT NULL,
        action VARCHAR(100) NOT NULL,
        entity_type VARCHAR(50) NULL,
        entity_id VARCHAR(36) NULL,
        message TEXT NOT NULL,
        metadata JSON NULL,
        ip_address VARCHAR(45) NULL,
        user_agent TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Table activity_logs créée');
    
    // Insérer les données initiales
    console.log('🔄 Insertion des données initiales...');
    
    // Environnements
    await connection.execute(`
      INSERT IGNORE INTO environments (name, url, is_active, timeout_ms, retry_attempts) VALUES
      ('test', 'http://54.247.95.108/ws', TRUE, 15000, 3),
      ('production', 'https://prod.fne.ci/ws', FALSE, 15000, 3)
    `);
    console.log('✅ Environnements insérés');
    
    // Points de vente
    await connection.execute(`
      INSERT IGNORE INTO points_of_sale (name, establishment, address, phone) VALUES
      ('Point de vente principal', 'Siège social', 'Abidjan, Côte d\\'Ivoire', '+225 01 02 03 04 05'),
      ('Succursale Riviera', 'Orange Riviera Mpouto', 'Riviera, Abidjan', '+225 07 09 08 07 65')
    `);
    console.log('✅ Points de vente insérés');
    
    // Log initial
    await connection.execute(`
      INSERT INTO activity_logs (level, action, message) VALUES
      ('info', 'database_setup', 'Base de données FNE Manager initialisée avec succès')
    `);
    console.log('✅ Log initial créé');
    
    // Vérification finale
    const [tables] = await connection.execute('SHOW TABLES');
    console.log(`📊 Tables créées: ${tables.length}`);
    tables.forEach(table => {
      console.log(`  ✓ ${Object.values(table)[0]}`);
    });
    
    // Vérifier les données
    const [envs] = await connection.execute('SELECT name, url, is_active FROM environments');
    console.log(`🌍 Environnements: ${envs.length}`);
    envs.forEach(env => {
      console.log(`  ✓ ${env.name}: ${env.url} (${env.is_active ? 'actif' : 'inactif'})`);
    });
    
    const [pos] = await connection.execute('SELECT name, establishment FROM points_of_sale');
    console.log(`🏪 Points de vente: ${pos.length}`);
    pos.forEach(p => {
      console.log(`  ✓ ${p.name} (${p.establishment})`);
    });
    
    console.log('🎉 Base de données FNE Manager initialisée avec succès !');
    console.log('📝 Vous pouvez maintenant redémarrer le serveur Node.js');
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error('Détails:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createDatabase();
