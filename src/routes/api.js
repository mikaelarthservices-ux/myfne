/**
 * ================================================
 * ROUTES - API DE GESTION
 * ================================================
 */

const express = require('express');
const router = express.Router();
const { ManagementController } = require('../controllers/managementController');

const managementController = new ManagementController();

// Routes des entreprises
router.get('/companies', managementController.getCompanies.bind(managementController));
router.post('/companies', managementController.createCompany.bind(managementController));
router.put('/companies/:id', managementController.updateCompany.bind(managementController));
router.delete('/companies/:id', managementController.deleteCompany.bind(managementController));

// Routes des points de vente
router.get('/points-of-sale', managementController.getPointsOfSale.bind(managementController));
router.post('/points-of-sale', managementController.createPointOfSale.bind(managementController));
router.put('/points-of-sale/:id', managementController.updatePointOfSale.bind(managementController));
router.delete('/points-of-sale/:id', managementController.deletePointOfSale.bind(managementController));

// Routes des factures
router.get('/invoices', managementController.getInvoices.bind(managementController));
router.get('/invoices/:id', managementController.getInvoice.bind(managementController));

// Route des constantes
router.get('/constants', managementController.getConstants.bind(managementController));

// Routes des clients (alias pour entreprises)
router.get('/clients', managementController.getCompanies.bind(managementController));
router.post('/clients', managementController.createCompany.bind(managementController));

// Route de configuration
router.get('/config', managementController.getConfig.bind(managementController));

module.exports = router;
