/**
 * ================================================
 * CONTRÔLEUR - FNE (SIGNATURE & REMBOURSEMENT)
 * ================================================
 */

const { FNEService } = require('../services/fneService');
const { logger } = require('../utils/logger');

class FNEController {
    constructor() {
        this.fneService = new FNEService();
    }

    async signInvoice(req, res) {
        try {
            logger.info('Demande de signature de facture:', { 
                template: req.body.template,
                invoiceType: req.body.invoiceType 
            });

            const apiKey = this.getApiKey(req);
            if (!apiKey) {
                return res.status(401).json({
                    error: 'API key manquante',
                    message: 'Veuillez fournir une clé API via le header Authorization ou x-api-key'
                });
            }

            const result = await this.fneService.signInvoice(req.body, apiKey);
            
            logger.info('Facture signée avec succès:', { 
                reference: result.reference,
                token: result.token ? 'present' : 'absent'
            });

            res.json(result);
        } catch (error) {
            logger.error('Erreur lors de la signature:', error);
            
            if (error.response) {
                return res.status(error.response.status || 500).json({
                    error: 'Erreur FNE',
                    message: error.response.data?.message || error.message,
                    details: error.response.data
                });
            }

            res.status(500).json({
                error: 'Erreur interne',
                message: error.message
            });
        }
    }

    async createRefund(req, res) {
        try {
            const invoiceId = req.params.id;
            logger.info('Demande de remboursement:', { invoiceId });

            const apiKey = this.getApiKey(req);
            if (!apiKey) {
                return res.status(401).json({
                    error: 'API key manquante',
                    message: 'Veuillez fournir une clé API via le header Authorization ou x-api-key'
                });
            }

            const result = await this.fneService.createRefund(invoiceId, req.body, apiKey);
            
            logger.info('Remboursement créé avec succès:', { 
                originalId: invoiceId,
                refundReference: result.reference 
            });

            res.json(result);
        } catch (error) {
            logger.error('Erreur lors du remboursement:', error);
            
            if (error.response) {
                return res.status(error.response.status || 500).json({
                    error: 'Erreur FNE',
                    message: error.response.data?.message || error.message,
                    details: error.response.data
                });
            }

            res.status(500).json({
                error: 'Erreur interne',
                message: error.message
            });
        }
    }

    getApiKey(req) {
        return req.headers['authorization']?.replace('Bearer ', '') || req.headers['x-api-key'];
    }
}

module.exports = { FNEController };
