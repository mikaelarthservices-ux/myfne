/**
 * ================================================
 * CONTRÔLEUR - GESTION (ENTREPRISES, POS, ETC.)
 * ================================================
 */

const { models } = require('../database/database');
const { logger } = require('../utils/logger');
const { Company, PointOfSale, FNEInvoice, FNEInvoiceItem, Environment, ActivityLog } = models;

class ManagementController {
    
    // === ENTREPRISES ===
    
    async getCompanies(req, res) {
        try {
            const companies = await Company.findAll({
                include: [{
                    model: PointOfSale,
                    as: 'pointsOfSale'
                }],
                order: [['companyName', 'ASC']]
            });
            
            res.json(companies);
        } catch (error) {
            logger.error('Erreur lors de la récupération des entreprises:', error);
            res.status(500).json({ 
                error: 'Erreur lors de la récupération des entreprises',
                message: error.message 
            });
        }
    }

    async createCompany(req, res) {
        try {
            const company = await Company.create(req.body);
            logger.info('Entreprise créée:', { id: company.id, ncc: company.ncc });
            res.status(201).json(company);
        } catch (error) {
            logger.error('Erreur lors de la création de l\'entreprise:', error);
            res.status(400).json({ 
                error: 'Erreur lors de la création de l\'entreprise',
                message: error.message 
            });
        }
    }

    async updateCompany(req, res) {
        try {
            const { id } = req.params;
            const [updated] = await Company.update(req.body, {
                where: { id },
                returning: true
            });
            
            if (!updated) {
                return res.status(404).json({ error: 'Entreprise non trouvée' });
            }
            
            const company = await Company.findByPk(id, {
                include: [{ model: PointOfSale, as: 'pointsOfSale' }]
            });
            
            logger.info('Entreprise mise à jour:', { id: company.id, ncc: company.ncc });
            res.json(company);
        } catch (error) {
            logger.error('Erreur lors de la mise à jour de l\'entreprise:', error);
            res.status(400).json({ 
                error: 'Erreur lors de la mise à jour de l\'entreprise',
                message: error.message 
            });
        }
    }

    async deleteCompany(req, res) {
        try {
            const { id } = req.params;
            const deleted = await Company.destroy({ where: { id } });
            
            if (!deleted) {
                return res.status(404).json({ error: 'Entreprise non trouvée' });
            }
            
            logger.info('Entreprise supprimée:', { id });
            res.status(204).send();
        } catch (error) {
            logger.error('Erreur lors de la suppression de l\'entreprise:', error);
            res.status(400).json({ 
                error: 'Erreur lors de la suppression de l\'entreprise',
                message: error.message 
            });
        }
    }

    // === POINTS DE VENTE ===
    
    async getPointsOfSale(req, res) {
        try {
            const pointsOfSale = await PointOfSale.findAll({
                include: [{
                    model: Company,
                    as: 'company'
                }],
                order: [['name', 'ASC']]
            });
            
            res.json(pointsOfSale);
        } catch (error) {
            logger.error('Erreur lors de la récupération des points de vente:', error);
            res.status(500).json({ 
                error: 'Erreur lors de la récupération des points de vente',
                message: error.message 
            });
        }
    }

    async createPointOfSale(req, res) {
        try {
            const pointOfSale = await PointOfSale.create(req.body);
            const result = await PointOfSale.findByPk(pointOfSale.id, {
                include: [{ model: Company, as: 'company' }]
            });
            
            logger.info('Point de vente créé:', { id: pointOfSale.id, name: pointOfSale.name });
            res.status(201).json(result);
        } catch (error) {
            logger.error('Erreur lors de la création du point de vente:', error);
            res.status(400).json({ 
                error: 'Erreur lors de la création du point de vente',
                message: error.message 
            });
        }
    }

    async updatePointOfSale(req, res) {
        try {
            const { id } = req.params;
            const [updated] = await PointOfSale.update(req.body, {
                where: { id },
                returning: true
            });
            
            if (!updated) {
                return res.status(404).json({ error: 'Point de vente non trouvé' });
            }
            
            const pointOfSale = await PointOfSale.findByPk(id, {
                include: [{ model: Company, as: 'company' }]
            });
            
            logger.info('Point de vente mis à jour:', { id: pointOfSale.id, name: pointOfSale.name });
            res.json(pointOfSale);
        } catch (error) {
            logger.error('Erreur lors de la mise à jour du point de vente:', error);
            res.status(400).json({ 
                error: 'Erreur lors de la mise à jour du point de vente',
                message: error.message 
            });
        }
    }

    async deletePointOfSale(req, res) {
        try {
            const { id } = req.params;
            const deleted = await PointOfSale.destroy({ where: { id } });
            
            if (!deleted) {
                return res.status(404).json({ error: 'Point de vente non trouvé' });
            }
            
            logger.info('Point de vente supprimé:', { id });
            res.status(204).send();
        } catch (error) {
            logger.error('Erreur lors de la suppression du point de vente:', error);
            res.status(400).json({ 
                error: 'Erreur lors de la suppression du point de vente',
                message: error.message 
            });
        }
    }

    // === FACTURES ===
    
    async getInvoices(req, res) {
        try {
            const { page = 1, limit = 20, status, template } = req.query;
            
            const where = {};
            if (status) where.status = status;
            if (template) where.template = template;
            
            const invoices = await FNEInvoice.findAndCountAll({
                where,
                include: [{
                    model: FNEInvoiceItem,
                    as: 'items'
                }],
                order: [['createdAt', 'DESC']],
                limit: parseInt(limit),
                offset: (parseInt(page) - 1) * parseInt(limit)
            });
            
            res.json({
                invoices: invoices.rows,
                total: invoices.count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(invoices.count / parseInt(limit))
            });
        } catch (error) {
            logger.error('Erreur lors de la récupération des factures:', error);
            res.status(500).json({ 
                error: 'Erreur lors de la récupération des factures',
                message: error.message 
            });
        }
    }

    async getInvoice(req, res) {
        try {
            const { id } = req.params;
            const invoice = await FNEInvoice.findByPk(id, {
                include: [{
                    model: FNEInvoiceItem,
                    as: 'items'
                }]
            });
            
            if (!invoice) {
                return res.status(404).json({ error: 'Facture non trouvée' });
            }
            
            res.json(invoice);
        } catch (error) {
            logger.error('Erreur lors de la récupération de la facture:', error);
            res.status(500).json({ 
                error: 'Erreur lors de la récupération de la facture',
                message: error.message 
            });
        }
    }

    // === CONSTANTES ===
    
    async getConstants(req, res) {
        try {
            const constants = {
                paymentMethods: ['cash', 'card', 'check', 'mobile-money', 'transfer', 'deferred'],
                templates: ['B2B', 'B2C', 'B2F', 'B2G'],
                taxTypes: ['TVA', 'TVAB', 'TVAC', 'TVAD'],
                foreignCurrencies: ['XOF', 'USD', 'EUR', 'JPY', 'CAD', 'GBP', 'AUD', 'CNH', 'CHF', 'HKD', 'NZD'],
                invoiceTypes: ['sale', 'purchase'],
                invoiceStatuses: ['draft', 'signed', 'cancelled', 'refunded']
            };
            
            res.json(constants);
        } catch (error) {
            logger.error('Erreur lors de la récupération des constantes:', error);
            res.status(500).json({ 
                error: 'Erreur lors de la récupération des constantes',
                message: error.message 
            });
        }
    }

    // === CONFIGURATION ===
    
    async getConfig(req, res) {
        try {
            const config = {
                environment: process.env.NODE_ENV || 'development',
                version: process.env.npm_package_version || '1.0.0',
                fneUrls: {
                    test: process.env.FNE_TEST_URL || 'http://54.247.95.108/ws',
                    production: process.env.FNE_PROD_URL || 'https://prod.fne.ci/ws'
                },
                features: {
                    companyManagement: true,
                    pointOfSaleManagement: true,
                    invoiceTracking: true,
                    refundProcessing: true
                }
            };
            
            res.json(config);
        } catch (error) {
            logger.error('Erreur lors de la récupération de la configuration:', error);
            res.status(500).json({ 
                error: 'Erreur lors de la récupération de la configuration',
                message: error.message 
            });
        }
    }
}

module.exports = { ManagementController };
