/**
 * ================================================
 * UTILITAIRES - LOGGER
 * ================================================
 */

const winston = require('winston');
const path = require('path');

// Configuration du logger
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    defaultMeta: { 
        service: 'fne-manager',
        version: process.env.npm_package_version || '1.0.0'
    },
    transports: [
        // Console pour le développement
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        }),
        
        // Fichier pour toutes les logs
        new winston.transports.File({ 
            filename: path.join(__dirname, '../../logs/combined.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        
        // Fichier spécifique pour les erreurs
        new winston.transports.File({ 
            filename: path.join(__dirname, '../../logs/error.log'),
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5
        })
    ],
    
    // Gestion des exceptions non capturées
    exceptionHandlers: [
        new winston.transports.File({ 
            filename: path.join(__dirname, '../../logs/exceptions.log')
        })
    ],
    
    // Gestion des rejections non capturées
    rejectionHandlers: [
        new winston.transports.File({ 
            filename: path.join(__dirname, '../../logs/rejections.log')
        })
    ]
});

// En production, ne pas logger sur la console
if (process.env.NODE_ENV === 'production') {
    logger.remove(logger.transports[0]);
}

module.exports = { logger };
