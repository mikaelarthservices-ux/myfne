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
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ Connexion à MySQL établie');
    console.log('✅ Connexion à la base fne_manager');
    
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
    
    // 2. Table companies
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS companies (
        id INT PRIMARY KEY AUTO_INCREMENT,
        ncc VARCHAR(20) UNIQUE NOT NULL COMMENT 'Numéro Compte Contribuable',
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
    
    // 3. Table points_of_sale
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS points_of_sale (
        id INT PRIMARY KEY AUTO_INCREMENT,
        company_id INT NOT NULL COMMENT 'Référence vers l\\'entreprise propriétaire',
        name VARCHAR(255) NOT NULL COMMENT 'Nom du point de vente',
        address TEXT,
        phone VARCHAR(20),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Table points_of_sale créée');
    
    // 4. Table fne_invoices
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS fne_invoices (
        id VARCHAR(36) PRIMARY KEY COMMENT 'UUID de la facture',
        reference VARCHAR(50) UNIQUE NOT NULL COMMENT 'Référence FNE',
        parent_id VARCHAR(36) NULL COMMENT 'ID facture parent pour les avoirs',
        parent_reference VARCHAR(50) NULL COMMENT 'Référence facture parent',
        
        invoice_type ENUM('sale', 'purchase') NOT NULL,
        template ENUM('B2B', 'B2C', 'B2F', 'B2G') NOT NULL,
        payment_method ENUM('cash', 'card', 'check', 'mobile-money', 'transfer', 'deferred') NOT NULL,
        
        client_ncc VARCHAR(20),
        client_company_name VARCHAR(255) NOT NULL,
        client_phone VARCHAR(20) NOT NULL,
        client_email VARCHAR(255) NOT NULL,
        client_seller_name VARCHAR(255),
        
        point_of_sale_id INT,
        point_of_sale_name VARCHAR(255) NOT NULL,
        establishment VARCHAR(255) NOT NULL,
        
        is_rne BOOLEAN DEFAULT FALSE,
        rne_number VARCHAR(50),
        
        amount DECIMAL(15,2) NOT NULL,
        vat_amount DECIMAL(15,2) DEFAULT 0,
        fiscal_stamp DECIMAL(15,2) DEFAULT 0,
        discount DECIMAL(15,2) DEFAULT 0,
        foreign_currency VARCHAR(3),
        foreign_currency_rate DECIMAL(10,6) DEFAULT 0,
        
        commercial_message TEXT,
        footer TEXT,
        
        fne_token TEXT,
        verification_url TEXT,
        balance_sticker INT,
        warning BOOLEAN DEFAULT FALSE,
        
        status ENUM('draft', 'signed', 'cancelled', 'refunded') DEFAULT 'draft',
        fne_date TIMESTAMP NULL,
        
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (parent_id) REFERENCES fne_invoices(id) ON DELETE NO ACTION ON UPDATE CASCADE,
        FOREIGN KEY (point_of_sale_id) REFERENCES points_of_sale(id) ON DELETE NO ACTION ON UPDATE CASCADE
      )
    `);
    console.log('✅ Table fne_invoices créée');
    
    // 5. Table fne_invoice_items
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS fne_invoice_items (
        id INT PRIMARY KEY AUTO_INCREMENT,
        invoice_id VARCHAR(36) NOT NULL,
        reference VARCHAR(100),
        description TEXT NOT NULL,
        quantity DECIMAL(10,3) NOT NULL,
        unit_amount DECIMAL(15,2) NOT NULL,
        discount DECIMAL(15,2) DEFAULT 0,
        measurement_unit VARCHAR(50),
        total_ht DECIMAL(15,2) NOT NULL,
        total_ttc DECIMAL(15,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (invoice_id) REFERENCES fne_invoices(id) ON DELETE CASCADE ON UPDATE CASCADE
      )
    `);
    console.log('✅ Table fne_invoice_items créée');
    
    // 6. Table activity_logs
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INT PRIMARY KEY AUTO_INCREMENT,
        level ENUM('info', 'warn', 'error') NOT NULL,
        action VARCHAR(100) NOT NULL,
        entity_type VARCHAR(50),
        entity_id VARCHAR(36),
        message TEXT NOT NULL,
        metadata JSON,
        ip_address VARCHAR(45),
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Table activity_logs créée');
    
    console.log('🔄 Insertion des données initiales...');
    
    // Insertion des environnements
    await connection.execute(`
      INSERT IGNORE INTO environments (name, url, is_active, timeout_ms, retry_attempts) VALUES
      ('test', 'http://54.247.95.108/ws', TRUE, 15000, 3),
      ('production', 'https://prod.fne.ci/ws', FALSE, 15000, 3)
    `);
    console.log('✅ Environnements insérés');
    
    // Insertion des entreprises
    await connection.execute(`
      INSERT IGNORE INTO companies (ncc, company_name, email, phone, address, city) VALUES
      ('CI-ABJ-12-B-12345', 'MIKAEL ARTH SERVICES', 'contact@mikaelarthservices.com', '+225 01 02 03 04 05', 'Abidjan, Plateau', 'Abidjan'),
      ('CI-ABJ-12-C-67890', 'Orange Côte d\\'Ivoire', 'info@orange.ci', '+225 07 09 08 07 65', 'Riviera, Abidjan', 'Abidjan')
    `);
    console.log('✅ Entreprises insérées');
    
    // Insertion des points de vente
    await connection.execute(`
      INSERT IGNORE INTO points_of_sale (company_id, name, address, phone) VALUES
      (1, 'Point de vente principal', 'Abidjan, Plateau', '+225 01 02 03 04 05'),
      (1, 'Succursale Cocody', 'Cocody, Abidjan', '+225 01 02 03 04 06'),
      (2, 'Succursale Riviera', 'Riviera, Abidjan', '+225 07 09 08 07 65'),
      (2, 'Point Orange Treichville', 'Treichville, Abidjan', '+225 07 09 08 07 66')
    `);
    console.log('✅ Points de vente insérés');
    
    // Log initial
    await connection.execute(`
      INSERT IGNORE INTO activity_logs (level, action, message) VALUES
      ('info', 'database_setup', 'Base de données FNE Manager initialisée avec succès')
    `);
    console.log('✅ Log initial créé');
    
    // Vérifications finales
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
    console.log('📝 Le serveur Node.js peut maintenant utiliser la nouvelle structure');
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error.message);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

setupDatabase();
