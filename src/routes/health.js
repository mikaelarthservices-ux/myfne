/**
 * ================================================
 * ROUTES - HEALTH CHECK
 * ================================================
 */

const express = require('express');
const router = express.Router();
const { HealthController } = require('../controllers/healthController');

const healthController = new HealthController();

// GET /health - Vérification de la santé du système
router.get('/', healthController.getHealth.bind(healthController));

module.exports = router;
