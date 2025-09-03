/**
 * ================================================
 * ROUTES D'AUTHENTIFICATION FNE MANAGER
 * Version propre et professionnelle
 * ================================================
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User } = require('../database/database');
const { logger } = require('../utils/logger');
require('dotenv').config();

const router = express.Router();

// Configuration JWT
const JWT_SECRET = process.env.JWT_SECRET || 'fne-manager-secret-key-2025';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Middleware d'authentification JWT
 */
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
      logger.warn('Token invalide utilisé:', { 
        error: err.message,
        ip: req.ip 
      });
      return res.status(403).json({
        success: false,
        message: 'Token invalide ou expiré'
      });
    }
    req.user = user;
    next();
  });
};

/**
 * POST /api/auth/login - Connexion utilisateur
 */
router.post('/login', async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { username, password } = req.body;
    
    // Validation des données d'entrée
    if (!username || !password) {
      logger.warn('Tentative de connexion avec données manquantes', { 
        ip: req.ip,
        username: username || 'undefined'
      });
      return res.status(400).json({
        success: false,
        message: 'Nom d\'utilisateur et mot de passe requis'
      });
    }

    // Recherche de l'utilisateur actif
    const user = await User.findOne({
      where: {
        [Op.or]: [
          { username: username.trim() },
          { email: username.trim() }
        ],
        isActive: true
      },
      attributes: ['id', 'username', 'email', 'password', 'fullName', 'role', 'lastLogin']
    });

    // Vérification de l'existence de l'utilisateur
    if (!user) {
      logger.warn('Tentative de connexion avec identifiants introuvables', {
        username: username,
        ip: req.ip,
        duration: Date.now() - startTime
      });
      return res.status(401).json({
        success: false,
        message: 'Identifiants incorrects'
      });
    }

    // Vérification du mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      logger.warn('Tentative de connexion avec mot de passe incorrect', {
        username: user.username,
        ip: req.ip,
        duration: Date.now() - startTime
      });
      return res.status(401).json({
        success: false,
        message: 'Identifiants incorrects'
      });
    }

    // Génération du token JWT
    const tokenPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      fullName: user.fullName
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { 
      expiresIn: JWT_EXPIRES_IN,
      issuer: 'fne-manager',
      audience: 'fne-manager-users'
    });

    // Mise à jour de la dernière connexion
    await user.update({
      lastLogin: new Date()
    });

    // Réponse de succès avec cookie sécurisé
    const responseData = {
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        lastLogin: user.lastLogin
      }
    };

    // Configuration du cookie sécurisé pour l'authentification des pages
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('fne_token', token, {
      httpOnly: true,      // Inaccessible via JavaScript (protection XSS)
      secure: isProduction, // HTTPS uniquement en production
      sameSite: 'lax',     // Protection CSRF
      maxAge: 24 * 60 * 60 * 1000, // 24 heures
      path: '/'
    });

    logger.info('Connexion utilisateur réussie', {
      userId: user.id,
      username: user.username,
      role: user.role,
      ip: req.ip,
      duration: Date.now() - startTime
    });

    res.json(responseData);

  } catch (error) {
    logger.error('Erreur lors de la connexion', {
      error: error.message,
      stack: error.stack,
      ip: req.ip,
      duration: Date.now() - startTime
    });
    
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

/**
 * POST /api/auth/logout - Déconnexion utilisateur
 */
router.post('/logout', authenticateToken, (req, res) => {
  logger.info('Déconnexion utilisateur', {
    userId: req.user.id,
    username: req.user.username,
    ip: req.ip
  });
  
  // Suppression du cookie sécurisé
  res.clearCookie('fne_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
  });
  
  res.json({
    success: true,
    message: 'Déconnexion réussie'
  });
});

/**
 * GET /api/auth/profile - Profil utilisateur connecté
 */
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'username', 'email', 'fullName', 'role', 'lastLogin', 'createdAt']
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération du profil', {
      error: error.message,
      userId: req.user.id,
      ip: req.ip
    });
    
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

/**
 * POST /api/auth/change-password - Changement de mot de passe
 */
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Validation des données
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe actuel et nouveau mot de passe requis'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Le nouveau mot de passe doit contenir au moins 6 caractères'
      });
    }

    // Récupération de l'utilisateur
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable'
      });
    }

    // Vérification du mot de passe actuel
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      logger.warn('Tentative de changement de mot de passe avec mot de passe actuel incorrect', {
        userId: user.id,
        username: user.username,
        ip: req.ip
      });
      return res.status(401).json({
        success: false,
        message: 'Mot de passe actuel incorrect'
      });
    }

    // Hachage du nouveau mot de passe
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Mise à jour du mot de passe
    await user.update({
      password: hashedNewPassword
    });

    logger.info('Mot de passe changé avec succès', {
      userId: user.id,
      username: user.username,
      ip: req.ip
    });

    res.json({
      success: true,
      message: 'Mot de passe changé avec succès'
    });

  } catch (error) {
    logger.error('Erreur lors du changement de mot de passe', {
      error: error.message,
      userId: req.user.id,
      ip: req.ip
    });
    
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

/**
 * GET /api/auth/verify - Vérification de token
 */
router.get('/verify', authenticateToken, (req, res) => {
  res.json({
    success: true,
    valid: true,
    user: {
      id: req.user.id,
      username: req.user.username,
      role: req.user.role
    }
  });
});

module.exports = router;
