/**
 * ================================================
 * ROUTES D'AUTHENTIFICATION FNE MANAGER
 * ================================================
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Sequelize } = require('sequelize');
const { User } = require('../database/database');
const { logger } = require('../utils/logger');
require('dotenv').config();

const router = express.Router();

// Configuration JWT
const JWT_SECRET = process.env.JWT_SECRET || 'fne-manager-secret-key-2025';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// =================================================================
// MIDDLEWARE D'AUTHENTIFICATION
// =================================================================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token d\'accès requis' 
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        success: false, 
        message: 'Token invalide ou expiré' 
      });
    }
    req.user = user;
    next();
  });
};

// =================================================================
// ROUTES D'AUTHENTIFICATION
// =================================================================

// POST /api/auth/login - Connexion utilisateur
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Validation des données
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nom d\'utilisateur et mot de passe requis'
      });
    }

    // Recherche de l'utilisateur
    const user = await User.findOne({
      where: {
        [Sequelize.Op.or]: [
          { username: username },
          { email: username }
        ],
        isActive: true
      }
    });

    if (!user) {
      logger.warn(`Tentative de connexion échouée pour: ${username}`);
      return res.status(401).json({
        success: false,
        message: 'Identifiants incorrects'
      });
    }

    // Vérification du mot de passe
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      logger.warn(`Mot de passe incorrect pour: ${username}`);
      return res.status(401).json({
        success: false,
        message: 'Identifiants incorrects'
      });
    }

    // Génération du token JWT
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        full_name: user.full_name
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Mise à jour de la dernière connexion
    await user.update({
      last_login: new Date()
    });

    logger.info(`Connexion réussie pour: ${user.username} (${user.role})`);

    res.json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        last_login: user.last_login
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la connexion:', error);
    console.error('Full error details:', error); // Debug logging
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error.message // Include error message for debugging
    });
  }
});

// POST /api/auth/logout - Déconnexion
router.post('/logout', authenticateToken, (req, res) => {
  logger.info(`Déconnexion de: ${req.user.username}`);
  
  res.json({
    success: true,
    message: 'Déconnexion réussie'
  });
});

// GET /api/auth/profile - Profil utilisateur
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.json({
      success: true,
      user
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// GET /api/auth/verify - Vérification du token
router.get('/verify', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'Token valide',
    user: req.user
  });
});

// =================================================================
// UTILITAIRES D'AUTHENTIFICATION
// =================================================================

// Fonction pour hasher un mot de passe
router.post('/hash-password', async (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe requis'
      });
    }

    const hash = await bcrypt.hash(password, 10);
    
    res.json({
      success: true,
      hash
    });

  } catch (error) {
    logger.error('Erreur lors du hashage:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Export du middleware pour utilisation dans d'autres routes
module.exports = router;
module.exports.authenticateToken = authenticateToken;
