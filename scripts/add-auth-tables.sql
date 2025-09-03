-- ==============================================
-- MISE À JOUR BASE DE DONNÉES - SYSTÈME D'AUTHENTIFICATION
-- FNE Manager - Ajout des utilisateurs
-- ==============================================

USE fne_manager;

-- ==============================================
-- TABLE DES UTILISATEURS
-- ==============================================
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager', 'user') DEFAULT 'user',
    company_id INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    failed_login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_active (is_active),
    INDEX idx_company (company_id)
);

-- ==============================================
-- TABLE DES SESSIONS
-- ==============================================
CREATE TABLE IF NOT EXISTS user_sessions (
    id VARCHAR(128) PRIMARY KEY,
    user_id INT NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_expires (expires_at),
    INDEX idx_activity (last_activity)
);

-- ==============================================
-- TABLE DES LOGS D'AUTHENTIFICATION
-- ==============================================
CREATE TABLE IF NOT EXISTS auth_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NULL,
    username VARCHAR(50),
    action ENUM('login_success', 'login_failed', 'logout', 'password_reset', 'account_locked') NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    details JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_created (created_at),
    INDEX idx_ip (ip_address)
);

-- ==============================================
-- DONNÉES INITIALES - UTILISATEUR ADMIN
-- ==============================================

-- Insérer un utilisateur admin par défaut
-- Mot de passe: "admin123" (à changer en production !)
INSERT INTO users (
    username, 
    email, 
    password_hash, 
    full_name, 
    role, 
    is_active
) VALUES (
    'admin',
    'admin@fne-manager.local',
    '$2b$12$LQv3c1yqBw2cUOQSjRwQW.hq8PKY4v8qjUvd8vYj6e.KqZy8HQr6G', -- admin123
    'Administrateur Système',
    'admin',
    TRUE
) ON DUPLICATE KEY UPDATE 
    updated_at = CURRENT_TIMESTAMP;

-- Insérer un utilisateur demo
-- Mot de passe: "demo123"
INSERT INTO users (
    username, 
    email, 
    password_hash, 
    full_name, 
    role, 
    is_active
) VALUES (
    'demo',
    'demo@fne-manager.local',
    '$2b$12$8Rw5hx9QThK5b7gzYo2P9eM3Fv1cN8dVa6wX7yT2sB4pL9kJ0mR3G', -- demo123
    'Utilisateur Démo',
    'user',
    TRUE
) ON DUPLICATE KEY UPDATE 
    updated_at = CURRENT_TIMESTAMP;

-- ==============================================
-- PROCÉDURES STOCKÉES POUR L'AUTHENTIFICATION
-- ==============================================

DELIMITER //

-- Procédure pour nettoyer les sessions expirées
CREATE PROCEDURE IF NOT EXISTS CleanExpiredSessions()
BEGIN
    DELETE FROM user_sessions 
    WHERE expires_at < NOW();
END //

-- Procédure pour vérifier et débloquer les comptes
CREATE PROCEDURE IF NOT EXISTS UnlockUsers()
BEGIN
    UPDATE users 
    SET locked_until = NULL, failed_login_attempts = 0
    WHERE locked_until IS NOT NULL AND locked_until < NOW();
END //

DELIMITER ;

-- ==============================================
-- ÉVÉNEMENTS PLANIFIÉS
-- ==============================================

-- Nettoyer les sessions expirées toutes les heures
SET GLOBAL event_scheduler = ON;

CREATE EVENT IF NOT EXISTS clean_expired_sessions
ON SCHEDULE EVERY 1 HOUR
DO CALL CleanExpiredSessions();

-- Débloquer les utilisateurs toutes les 15 minutes
CREATE EVENT IF NOT EXISTS unlock_users
ON SCHEDULE EVERY 15 MINUTE
DO CALL UnlockUsers();

-- ==============================================
-- AFFICHAGE DES UTILISATEURS CRÉÉS
-- ==============================================
SELECT 
    id,
    username,
    email,
    full_name,
    role,
    is_active,
    created_at
FROM users;

COMMIT;
