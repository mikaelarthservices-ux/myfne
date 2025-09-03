/**
 * ================================================
 * VALIDATEURS - FNE
 * ================================================
 */

const Joi = require('joi');
const { logger } = require('../utils/logger');

// Constantes FNE
const PAYMENT_METHODS = ['cash', 'card', 'check', 'mobile-money', 'transfer', 'deferred'];
const TEMPLATES = ['B2B', 'B2C', 'B2F', 'B2G'];
const TAX_TYPES = ['TVA', 'TVAB', 'TVAC', 'TVAD'];
const FOREIGN_CURRENCIES = ['XOF', 'USD', 'EUR', 'JPY', 'CAD', 'GBP', 'AUD', 'CNH', 'CHF', 'HKD', 'NZD'];
const INVOICE_TYPES = ['sale', 'purchase'];

// Schéma pour les taxes personnalisées
const customTaxSchema = Joi.object({
    name: Joi.string().required(),
    amount: Joi.number().min(0).required()
});

// Schéma pour les articles
const itemSchema = Joi.object({
    taxes: Joi.array().items(Joi.string().valid(...TAX_TYPES)).required(),
    customTaxes: Joi.array().items(customTaxSchema).optional(),
    reference: Joi.string().allow('', null).optional(),
    description: Joi.string().required(),
    quantity: Joi.number().positive().required(),
    amount: Joi.number().positive().required(),
    discount: Joi.number().min(0).optional(),
    measurementUnit: Joi.string().optional()
});

// Schéma principal pour la signature
const signSchema = Joi.object({
    invoiceType: Joi.string().valid(...INVOICE_TYPES).required(),
    paymentMethod: Joi.string().valid(...PAYMENT_METHODS).required(),
    template: Joi.string().valid(...TEMPLATES).required(),
    isRne: Joi.boolean().required(),
    rne: Joi.when('isRne', { 
        is: true, 
        then: Joi.string().required(), 
        otherwise: Joi.string().allow('', null).optional() 
    }),
    // NCC obligatoire pour B2B selon la doc FNE
    clientNcc: Joi.when('template', {
        is: 'B2B',
        then: Joi.string().required(),
        otherwise: Joi.string().allow('', null).optional()
    }),
    clientCompanyName: Joi.string().required(),
    clientPhone: Joi.string().required(),
    clientEmail: Joi.string().email().required(),
    clientSellerName: Joi.string().allow('', null).optional(),
    pointOfSale: Joi.string().required(),
    establishment: Joi.string().required(),
    commercialMessage: Joi.string().allow('', null).optional(),
    footer: Joi.string().allow('', null).optional(),
    // Foreign currency validation selon la doc FNE
    foreignCurrency: Joi.string().valid(...FOREIGN_CURRENCIES).allow('', null).optional(),
    foreignCurrencyRate: Joi.when('foreignCurrency', { 
        is: Joi.exist().not('', null), 
        then: Joi.number().positive().required(), 
        otherwise: Joi.number().valid(0).optional() 
    }),
    items: Joi.array().items(itemSchema).min(1).required(),
    customTaxes: Joi.array().items(customTaxSchema).optional(),
    discount: Joi.number().min(0).optional()
}).when('.template', {
    // B2F necessite foreign currency selon la doc
    is: 'B2F',
    then: Joi.object({
        foreignCurrency: Joi.string().valid(...FOREIGN_CURRENCIES).required(),
        foreignCurrencyRate: Joi.number().positive().required()
    }).unknown(true)
});

// Schéma pour les remboursements
const refundSchema = Joi.object({
    items: Joi.array().items(
        Joi.object({ 
            id: Joi.string().required(), 
            quantity: Joi.number().positive().required() 
        })
    ).min(1).required()
});

// Middleware de validation pour les factures
const validateInvoice = (req, res, next) => {
    const { error, value } = signSchema.validate(req.body, { 
        abortEarly: false,
        allowUnknown: false
    });
    
    if (error) {
        logger.warn('Validation échouée pour la facture:', {
            errors: error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                value: detail.context?.value
            }))
        });
        
        return res.status(400).json({
            error: 'Données de facture invalides',
            details: error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                value: detail.context?.value
            }))
        });
    }
    
    req.body = value;
    next();
};

// Middleware de validation pour les remboursements
const validateRefund = (req, res, next) => {
    const { error, value } = refundSchema.validate(req.body, { 
        abortEarly: false,
        allowUnknown: false
    });
    
    if (error) {
        logger.warn('Validation échouée pour le remboursement:', {
            errors: error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                value: detail.context?.value
            }))
        });
        
        return res.status(400).json({
            error: 'Données de remboursement invalides',
            details: error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                value: detail.context?.value
            }))
        });
    }
    
    req.body = value;
    next();
};

module.exports = {
    validateInvoice,
    validateRefund,
    signSchema,
    refundSchema
};
