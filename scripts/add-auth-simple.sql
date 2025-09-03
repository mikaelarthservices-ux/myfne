-- ==============================================
-- MISE À JOUR SIMPLE - SYSTÈME D'AUTHENTIFICATION
-- FNE Manager - Ajout des utilisateurs
-- ==============================================

USE fne_manager;

-- ==============================================
-- TABLE DES UTILISATEURS
-- ==============================================
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'manager', 'user') DEFAULT 'user',
    company_id INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ==============================================
-- DONNÉES INITIALES - UTILISATEUR ADMIN
-- ==============================================

-- Mot de passe: "admin123" (hashé avec bcrypt)
INSERT IGNORE INTO users (
    username, 
    email, 
    password_hash, 
    full_name, 
    role, 
    is_active
) VALUES (
    'admin',
    'admin@fne-manager.local',
    '$2b$10$rQJl9dZ2Y7k6YzFd8vF6R.zR8qA6zxYb2k3uF9GhT1mN5wK8oP4aO',
    'Administrateur',
    'admin',
    TRUE
);

-- Mot de passe: "demo123" (hashé avec bcrypt)
INSERT IGNORE INTO users (
    username, 
    email, 
    password_hash, 
    full_name, 
    role, 
    is_active
) VALUES (
    'demo',
    'demo@fne-manager.local',
    '$2b$10$3Hv8kF2wG9jL1mR5qE7bT.xN6yA4vF8kP2sU9JhM3nO7zK1oQ5cL',
    'Utilisateur Demo',
    'user',
    TRUE
);

-- Affichage des utilisateurs créés
SELECT 
    id,
    username,
    email,
    full_name,
    role,
    is_active,
    created_at
FROM users;
