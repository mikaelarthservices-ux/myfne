/**
 * ================================================
 * CONTRÔLEUR - HEALTH CHECK
 * ================================================
 */

const { logger } = require('../utils/logger');

class HealthController {
    async getHealth(req, res) {
        try {
            const healthStatus = {
                status: 'ok',
                timestamp: new Date().toISOString(),
                version: process.env.npm_package_version || '1.0.0',
                environment: process.env.NODE_ENV || 'development',
                uptime: process.uptime(),
                memory: {
                    used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
                    total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100
                },
                fneUrl: this.getCurrentFneUrl()
            };

            logger.info('Health check requested', healthStatus);
            res.json(healthStatus);
        } catch (error) {
            logger.error('Erreur lors du health check:', error);
            res.status(500).json({
                status: 'error',
                message: 'Erreur lors de la vérification de santé',
                timestamp: new Date().toISOString()
            });
        }
    }

    getCurrentFneUrl() {
        const NODE_ENV = process.env.NODE_ENV || 'development';
        const FNE_TEST_URL = process.env.FNE_TEST_URL || 'http://54.247.95.108/ws';
        const FNE_PROD_URL = process.env.FNE_PROD_URL || 'https://prod.fne.ci/ws';
        
        return NODE_ENV === 'production' ? FNE_PROD_URL : FNE_TEST_URL;
    }
}

module.exports = { HealthController };
