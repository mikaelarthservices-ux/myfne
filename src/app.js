/**
 * ================================================
 * FNE MANAGER - APPLICATION PRINCIPALE
 * ================================================
 * Système de gestion des Factures Normalisées Électroniques
 * Direction Générale des Impôts - Côte d'Ivoire
 */

const express = require('express');
const path = require('path');
require('dotenv').config();

// Import des configurations
const { logger } = require('./utils/logger');
const { DatabaseManager } = require('./database/database');
const setupMiddleware = require('./middleware');
const setupRoutes = require('./routes');

class FNEApplication {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 3001;
        this.host = process.env.HOST || '0.0.0.0';
    }

    async initialize() {
        try {
            logger.info('🔄 Initialisation de l\'application FNE Manager...');
            
            // Configuration des middlewares
            setupMiddleware(this.app);
            
            // Connexion à la base de données
            await this.connectDatabase();
            
            // Configuration des routes
            setupRoutes(this.app);
            
            // Middleware de gestion d'erreurs global
            this.setupErrorHandling();
            
            logger.info('✅ Application initialisée avec succès');
        } catch (error) {
            logger.error('❌ Erreur lors de l\'initialisation:', error);
            throw error;
        }
    }

    async connectDatabase() {
        try {
            const connected = await DatabaseManager.connect();
            if (!connected) {
                throw new Error('Impossible de se connecter à la base de données');
            }
            logger.info('✅ Connexion à la base de données MySQL établie avec succès');
        } catch (error) {
            logger.error('❌ Erreur de connexion à la base de données:', error);
            throw error;
        }
    }

    setupErrorHandling() {
        // Middleware 404
        this.app.use('*', (req, res) => {
            res.status(404).json({
                error: 'Route non trouvée',
                message: `${req.method} ${req.originalUrl} n'existe pas`,
                timestamp: new Date().toISOString()
            });
        });

        // Middleware de gestion d'erreurs global
        this.app.use((error, req, res, next) => {
            logger.error('Erreur non gérée:', error);
            
            res.status(error.status || 500).json({
                error: 'Erreur interne du serveur',
                message: process.env.NODE_ENV === 'development' ? error.message : 'Une erreur est survenue',
                timestamp: new Date().toISOString()
            });
        });
    }

    async start() {
        try {
            await this.initialize();
            
            this.server = this.app.listen(this.port, this.host, () => {
                logger.info(`🚀 Serveur FNE Manager en cours d'exécution sur http://${this.host}:${this.port}`);
                logger.info(`💾 Base de données MySQL connectée et synchronisée`);
                logger.info(`🎯 Interface de gestion disponible sur: http://${this.host}:${this.port}/app`);
            });

            // Gestion gracieuse de l'arrêt
            this.setupGracefulShutdown();
            
        } catch (error) {
            logger.error('❌ Impossible de démarrer le serveur:', error);
            process.exit(1);
        }
    }

    setupGracefulShutdown() {
        process.on('SIGTERM', this.gracefulShutdown.bind(this));
        process.on('SIGINT', this.gracefulShutdown.bind(this));
    }

    async gracefulShutdown(signal) {
        logger.info(`🛑 Signal ${signal} reçu, arrêt gracieux du serveur...`);
        
        if (this.server) {
            this.server.close(async () => {
                logger.info('🔌 Serveur HTTP fermé');
                
                try {
                    await DatabaseManager.disconnect();
                    logger.info('💾 Connexion base de données fermée');
                } catch (error) {
                    logger.error('❌ Erreur lors de la fermeture DB:', error);
                }
                
                process.exit(0);
            });
        }
        
        // Force l'arrêt après 10 secondes
        setTimeout(() => {
            logger.error('⚠️ Arrêt forcé après timeout');
            process.exit(1);
        }, 10000);
    }
}

module.exports = FNEApplication;
