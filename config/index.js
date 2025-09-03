/**
 * ================================================
 * CONFIGURATION - ENVIRONNEMENTS
 * ================================================
 */

require('dotenv').config();

const config = {
    // Serveur
    server: {
        port: parseInt(process.env.PORT) || 3000,
        host: process.env.HOST || '0.0.0.0',
        env: process.env.NODE_ENV || 'development'
    },
    
    // Base de données
    database: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 3306,
        name: process.env.DB_NAME || 'fne_manager',
        username: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development'
    },
    
    // FNE API
    fne: {
        testUrl: process.env.FNE_TEST_URL || 'http://54.247.95.108/ws',
        prodUrl: process.env.FNE_PROD_URL || 'https://prod.fne.ci/ws',
        timeout: parseInt(process.env.FNE_TIMEOUT) || 15000,
        retryAttempts: parseInt(process.env.FNE_RETRY_ATTEMPTS) || 3
    },
    
    // Logging
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        maxSize: '5m',
        maxFiles: 5
    },
    
    // Monitoring
    monitoring: {
        stickerAlertThreshold: parseInt(process.env.STICKER_ALERT_THRESHOLD) || 50
    },
    
    // Sécurité
    security: {
        allowedOrigins: process.env.ALLOWED_ORIGINS ? 
            process.env.ALLOWED_ORIGINS.split(',') : 
            ['http://localhost:3000'],
        rateLimitWindow: 15 * 60 * 1000, // 15 minutes
        rateLimitMax: 100 // requests per window
    }
};

module.exports = config;
