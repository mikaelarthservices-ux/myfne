/**
 * ================================================
 * CONFIGURATION DES ROUTES PRINCIPALES
 * ================================================
 */

const healthRoutes = require('./health');
const fneRoutes = require('./fne');
const apiRoutes = require('./api');
const authRoutes = require('./auth');

// Import du middleware d'authentification JWT
const jwt = require('jsonwebtoken');
const { logger } = require('../utils/logger');

// Middleware d'authentification pour les pages web
const authenticateWebToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    let token = authHeader && authHeader.split(' ')[1];

    // Si pas de token dans le header, chercher dans les cookies
    if (!token && req.cookies && req.cookies.fne_token) {
        token = req.cookies.fne_token;
    }

    if (!token) {
        // Pour les requêtes AJAX, renvoyer une erreur JSON
        if (req.headers['content-type'] === 'application/json' || 
            req.headers['accept'] && req.headers['accept'].includes('application/json')) {
            return res.status(401).json({
                error: 'Token d\'authentification requis',
                redirect: '/login.html'
            });
        }
        
        // Pour les requêtes de navigation normale, rediriger vers login
        logger.warn('Tentative d\'accès à /app sans token:', { 
            ip: req.ip,
            userAgent: req.get('User-Agent')
        });
        return res.redirect('/login.html');
    }

    const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            logger.warn('Token invalide pour accès /app:', { 
                error: err.message,
                ip: req.ip 
            });
            return res.redirect('/login.html');
        }
        req.user = user;
        next();
    });
};

module.exports = function setupRoutes(app) {
    // Route de santé
    app.use('/health', healthRoutes);
    
    // Routes d'authentification
    app.use('/api/auth', authRoutes);
    
    // Route pour l'interface d'administration (pages servies sans auth, JS gère l'auth)
    app.get('/app', (req, res) => {
        res.sendFile('app.html', { root: 'public' });
    });
    
    // Routes FNE principales
    app.use('/', fneRoutes);
    
    // API de gestion
    app.use('/api', apiRoutes);
};
