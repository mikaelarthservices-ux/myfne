/**
 * ================================================
 * MIDDLEWARE - AUTHENTIFICATION
 * ================================================
 */

const { logger } = require('../utils/logger');

const authMiddleware = (req, res, next) => {
    try {
        const apiKey = req.headers['authorization']?.replace('Bearer ', '') || req.headers['x-api-key'];
        
        if (!apiKey) {
            logger.warn('Tentative d\'accès sans API key:', {
                ip: req.ip,
                userAgent: req.get('User-Agent'),
                endpoint: req.originalUrl
            });
            
            return res.status(401).json({
                error: 'API key manquante',
                message: 'Veuillez fournir une clé API via le header Authorization (Bearer token) ou x-api-key'
            });
        }
        
        // Validation basique de la clé API
        if (apiKey.length < 10) {
            logger.warn('API key invalide fournie:', {
                ip: req.ip,
                keyLength: apiKey.length,
                endpoint: req.originalUrl
            });
            
            return res.status(401).json({
                error: 'API key invalide',
                message: 'La clé API fournie ne semble pas valide'
            });
        }
        
        // Attacher la clé à la requête pour usage ultérieur
        req.apiKey = apiKey;
        
        logger.info('API key validée:', {
            keyPrefix: apiKey.substring(0, 8) + '...',
            endpoint: req.originalUrl
        });
        
        next();
    } catch (error) {
        logger.error('Erreur dans le middleware d\'authentification:', error);
        res.status(500).json({
            error: 'Erreur interne',
            message: 'Erreur lors de la validation de l\'authentification'
        });
    }
};

module.exports = { authMiddleware };
