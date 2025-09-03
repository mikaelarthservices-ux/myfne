-- ==============================================
-- BASE DE DONNÉES FNE MANAGEMENT SYSTEM (Version Simple)
-- Direction Générale des Impôts - Côte d'Ivoire
-- ==============================================

-- 1. TABLE DE CONFIGURATION DES ENVIRONNEMENTS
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
);

-- 2. TABLE DES ENTREPRISES/CLIENTS
CREATE TABLE IF NOT EXISTS companies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ncc VARCHAR(20) UNIQUE NOT NULL COMMENT 'Numéro Compte Contribuable',
    company_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Côte d\'Ivoire',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. TABLE DES POINTS DE VENTE
CREATE TABLE IF NOT EXISTS points_of_sale (
    id INT PRIMARY KEY AUTO_INCREMENT,
    company_id INT NOT NULL COMMENT 'Référence vers l\'entreprise propriétaire',
    name VARCHAR(255) NOT NULL COMMENT 'Nom du point de vente',
    address TEXT,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 4. TABLE DES FACTURES FNE
CREATE TABLE IF NOT EXISTS fne_invoices (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID de la facture',
    reference VARCHAR(50) UNIQUE NOT NULL COMMENT 'Référence FNE',
    parent_id VARCHAR(36) NULL COMMENT 'ID facture parent pour les avoirs',
    parent_reference VARCHAR(50) NULL COMMENT 'Référence facture parent',
    
    -- Informations de base
    invoice_type ENUM('sale', 'purchase') NOT NULL,
    template ENUM('B2B', 'B2C', 'B2F', 'B2G') NOT NULL,
    payment_method ENUM('cash', 'card', 'check', 'mobile-money', 'transfer', 'deferred') NOT NULL,
    
    -- Informations client
    client_ncc VARCHAR(20) NULL COMMENT 'NCC obligatoire pour B2B',
    client_company_name VARCHAR(255) NOT NULL,
    client_phone VARCHAR(20) NOT NULL,
    client_email VARCHAR(255) NOT NULL,
    client_seller_name VARCHAR(255) NULL,
    
    -- Point de vente
    point_of_sale_id INT,
    point_of_sale_name VARCHAR(255) NOT NULL,
    establishment VARCHAR(255) NOT NULL,
    
    -- RNE
    is_rne BOOLEAN DEFAULT FALSE,
    rne_number VARCHAR(50) NULL,
    
    -- Montants
    amount DECIMAL(15,2) NOT NULL COMMENT 'Montant total TTC',
    vat_amount DECIMAL(15,2) DEFAULT 0 COMMENT 'Montant TVA',
    fiscal_stamp DECIMAL(15,2) DEFAULT 0,
    discount DECIMAL(15,2) DEFAULT 0 COMMENT 'Remise totale',
    
    -- Devises
    foreign_currency VARCHAR(3) NULL COMMENT 'Code devise',
    foreign_currency_rate DECIMAL(10,6) DEFAULT 0,
    
    -- Messages
    commercial_message TEXT NULL,
    footer TEXT NULL,
    
    -- Réponse FNE
    fne_token TEXT COMMENT 'Token FNE pour QR Code',
    verification_url TEXT COMMENT 'URL de vérification FNE',
    balance_sticker INT COMMENT 'Solde stickers restants',
    warning BOOLEAN DEFAULT FALSE COMMENT 'Alerte stock stickers',
    
    -- Statuts
    status ENUM('draft', 'signed', 'cancelled', 'refunded') DEFAULT 'draft',
    fne_date TIMESTAMP NULL COMMENT 'Date de certification FNE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (point_of_sale_id) REFERENCES points_of_sale(id) ON DELETE SET NULL
);

-- 5. TABLE DES ARTICLES DE FACTURE
CREATE TABLE IF NOT EXISTS fne_invoice_items (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID de l\'article',
    invoice_id VARCHAR(36) NOT NULL,
    
    -- Informations article
    reference VARCHAR(100) NULL COMMENT 'Référence article',
    description TEXT NOT NULL COMMENT 'Désignation article',
    quantity DECIMAL(10,3) NOT NULL,
    unit_amount DECIMAL(15,2) NOT NULL COMMENT 'Prix unitaire HT',
    discount DECIMAL(15,2) DEFAULT 0 COMMENT 'Remise sur article',
    measurement_unit VARCHAR(50) NULL COMMENT 'Unité de mesure',
    
    -- Montants calculés
    total_ht DECIMAL(15,2) NOT NULL COMMENT 'Total HT après remise',
    total_ttc DECIMAL(15,2) NOT NULL COMMENT 'Total TTC',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (invoice_id) REFERENCES fne_invoices(id) ON DELETE CASCADE
);

-- 6. TABLE DES TAXES STANDARD
CREATE TABLE IF NOT EXISTS fne_invoice_taxes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    item_id VARCHAR(36) NOT NULL,
    tax_type ENUM('TVA', 'TVAB', 'TVAC', 'TVAD') NOT NULL,
    rate DECIMAL(5,2) NOT NULL COMMENT 'Taux de taxe',
    amount DECIMAL(15,2) NOT NULL COMMENT 'Montant de la taxe',
    
    FOREIGN KEY (item_id) REFERENCES fne_invoice_items(id) ON DELETE CASCADE
);

-- 7. TABLE DES TAXES PERSONNALISÉES
CREATE TABLE IF NOT EXISTS fne_custom_taxes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    item_id VARCHAR(36) NULL COMMENT 'Si NULL, taxe globale sur facture',
    invoice_id VARCHAR(36) NOT NULL,
    name VARCHAR(100) NOT NULL COMMENT 'Nom de la taxe (GRA, AIRSI, DTD, etc.)',
    rate DECIMAL(5,2) NOT NULL COMMENT 'Taux de la taxe',
    amount DECIMAL(15,2) NOT NULL COMMENT 'Montant de la taxe',
    
    FOREIGN KEY (item_id) REFERENCES fne_invoice_items(id) ON DELETE CASCADE,
    FOREIGN KEY (invoice_id) REFERENCES fne_invoices(id) ON DELETE CASCADE
);

-- 8. TABLE DES LOGS D'ACTIVITÉ
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    level ENUM('info', 'warn', 'error') NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NULL COMMENT 'invoice, refund, config, etc.',
    entity_id VARCHAR(36) NULL,
    message TEXT NOT NULL,
    metadata JSON NULL COMMENT 'Données additionnelles en JSON',
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. TABLE DES STATISTIQUES DE MONITORING
CREATE TABLE IF NOT EXISTS monitoring_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    date DATE NOT NULL,
    environment ENUM('test', 'production') NOT NULL,
    
    -- Statistiques journalières
    total_invoices INT DEFAULT 0,
    successful_invoices INT DEFAULT 0,
    failed_invoices INT DEFAULT 0,
    total_refunds INT DEFAULT 0,
    
    -- Montants
    total_amount DECIMAL(15,2) DEFAULT 0,
    total_vat DECIMAL(15,2) DEFAULT 0,
    
    -- Performance
    avg_response_time_ms INT DEFAULT 0,
    max_response_time_ms INT DEFAULT 0,
    
    -- Alertes
    sticker_alerts INT DEFAULT 0,
    api_errors INT DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_date_env (date, environment)
);

-- INSERTION DES DONNÉES INITIALES

-- Environnements par défaut
INSERT IGNORE INTO environments (name, url, is_active, timeout_ms, retry_attempts) VALUES
('test', 'http://54.247.95.108/ws', TRUE, 15000, 3),
('production', 'https://prod.fne.ci/ws', FALSE, 15000, 3);

-- Entreprises par défaut
INSERT IGNORE INTO companies (ncc, company_name, email, phone, address, city) VALUES
('CI-ABJ-12-B-12345', 'MIKAEL ARTH SERVICES', 'contact@mikaelarthservices.com', '+225 01 02 03 04 05', 'Abidjan, Plateau', 'Abidjan'),
('CI-ABJ-12-C-67890', 'Orange Côte d\'Ivoire', 'info@orange.ci', '+225 07 09 08 07 65', 'Riviera, Abidjan', 'Abidjan');

-- Points de vente par défaut (après insertion des entreprises)
INSERT IGNORE INTO points_of_sale (company_id, name, address, phone) VALUES
(1, 'Point de vente principal', 'Abidjan, Plateau', '+225 01 02 03 04 05'),
(1, 'Succursale Cocody', 'Cocody, Abidjan', '+225 01 02 03 04 06'),
(2, 'Succursale Riviera', 'Riviera, Abidjan', '+225 07 09 08 07 65'),
(2, 'Point Orange Treichville', 'Treichville, Abidjan', '+225 07 09 08 07 66');

-- Log initial
INSERT IGNORE INTO activity_logs (level, action, message) VALUES
('info', 'database_setup', 'Base de données FNE Manager initialisée avec succès');

-- INDEX POUR PERFORMANCE

-- Index sur fne_invoices
CREATE INDEX IF NOT EXISTS idx_invoice_reference ON fne_invoices(reference);
CREATE INDEX IF NOT EXISTS idx_invoice_type ON fne_invoices(invoice_type);
CREATE INDEX IF NOT EXISTS idx_invoice_template ON fne_invoices(template);
CREATE INDEX IF NOT EXISTS idx_invoice_status ON fne_invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoice_date ON fne_invoices(created_at);
CREATE INDEX IF NOT EXISTS idx_client_ncc ON fne_invoices(client_ncc);

-- Index sur fne_invoice_items
CREATE INDEX IF NOT EXISTS idx_item_invoice ON fne_invoice_items(invoice_id);

-- Index sur activity_logs
CREATE INDEX IF NOT EXISTS idx_logs_level ON activity_logs(level);
CREATE INDEX IF NOT EXISTS idx_logs_action ON activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_logs_date ON activity_logs(created_at);

-- Index sur environments
CREATE INDEX IF NOT EXISTS idx_env_name ON environments(name);
CREATE INDEX IF NOT EXISTS idx_env_active ON environments(is_active);
