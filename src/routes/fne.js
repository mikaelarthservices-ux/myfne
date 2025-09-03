/**
 * ================================================
 * ROUTES - FNE (SIGNATURE & REMBOURSEMENT)
 * ================================================
 */

const express = require('express');
const router = express.Router();
const { FNEController } = require('../controllers/fneController');
const { validateInvoice, validateRefund } = require('../validators/fneValidator');
const { authMiddleware } = require('../middleware/auth');

const fneController = new FNEController();

// POST /sign - Signature d'une facture
router.post('/sign', 
    authMiddleware,
    validateInvoice,
    fneController.signInvoice.bind(fneController)
);

// POST /refund/:id - Création d'un avoir
router.post('/refund/:id', 
    authMiddleware,
    validateRefund,
    fneController.createRefund.bind(fneController)
);

module.exports = router;
