/**
 * ================================================
 * CONFIGURATION DES MIDDLEWARES
 * ================================================
 */

const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const { logger } = require('../utils/logger');

module.exports = function setupMiddleware(app) {
    // Sécurité (CSP adapté pour le développement et VS Code)
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "*"],
                styleSrc: ["'self'", "'unsafe-inline'", "https:", "https://cdnjs.cloudflare.com", "*"],
                scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "*"],
                scriptSrcAttr: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "*"],
                imgSrc: ["'self'", "data:", "https:", "*"],
                connectSrc: ["'self'", "https:", "*"],
                fontSrc: ["'self'", "https:", "https://cdnjs.cloudflare.com", "*"],
                objectSrc: ["'none'"],
                mediaSrc: ["'self'", "*"],
                frameSrc: ["'self'", "vscode-webview:", "*"],
                frameAncestors: ["'self'", "vscode-webview:", "vscode-file:", "*"],
                manifestSrc: ["'self'", "*"],
                workerSrc: ["'self'", "*"],
                childSrc: ["'self'", "*"],
            },
        },
        crossOriginEmbedderPolicy: false,
    }));

    // CORS
    app.use(cors({
        origin: process.env.NODE_ENV === 'production' 
            ? process.env.ALLOWED_ORIGINS?.split(',') || false
            : true,
        credentials: true
    }));

    // Logging
    app.use(morgan('combined', { 
        stream: { 
            write: (message) => logger.info(message.trim()) 
        } 
    }));

    // Parsing
    app.use(express.json({ 
        limit: '1mb',
        strict: true
    }));
    
    app.use(express.urlencoded({ 
        extended: true, 
        limit: '1mb' 
    }));
    
    // Cookie parsing for secure authentication
    app.use(cookieParser());

    // Fichiers statiques
    app.use(express.static(path.join(__dirname, '../../public'), {
        maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
        etag: false,
        setHeaders: (res, path) => {
            if (process.env.NODE_ENV !== 'production') {
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
            }
        }
    }));

    // Middleware de requête
    app.use((req, res, next) => {
        req.startTime = Date.now();
        next();
    });

    // Middleware de réponse
    app.use((req, res, next) => {
        const originalSend = res.send;
        res.send = function(body) {
            const duration = Date.now() - req.startTime;
            logger.info(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
            originalSend.call(this, body);
        };
        next();
    });
};
