/**
 * ================================================
 * SERVICE - FNE (LOGIQUE MÉTIER)
 * ================================================
 */

const axios = require('axios');
const { logger } = require('../utils/logger');
const { models } = require('../database/database');
const { FNEInvoice, FNEInvoiceItem, Environment, ActivityLog } = models;

// Configuration axios avec retry
let axiosRetry;
try {
  axiosRetry = require('axios-retry').default || require('axios-retry');
} catch (err) {
  logger.warn('axios-retry not available, continuing without retry logic');
}

class FNEService {
    constructor() {
        this.setupAxiosRetry();
    }

    setupAxiosRetry() {
        if (axiosRetry) {
            axiosRetry(axios, {
                retries: 3,
                retryDelay: axiosRetry.exponentialDelay,
                retryCondition: (error) => {
                    return axiosRetry.isNetworkOrIdempotentRequestError(error) || 
                           (error.response && error.response.status >= 500);
                }
            });
        }
    }

    async getCurrentFneEnvironment() {
        try {
            const environment = await Environment.findOne({
                where: { isActive: true }
            });
            
            if (!environment) {
                // Fallback vers l'ancien système
                const NODE_ENV = process.env.NODE_ENV || 'development';
                const FNE_TEST_URL = process.env.FNE_TEST_URL || 'http://54.247.95.108/ws';
                const FNE_PROD_URL = process.env.FNE_PROD_URL || 'https://prod.fne.ci/ws';
                
                return {
                    url: NODE_ENV === 'production' ? FNE_PROD_URL : FNE_TEST_URL,
                    timeoutMs: 15000,
                    retryAttempts: 3
                };
            }
            
            return environment;
        } catch (error) {
            logger.error('Erreur récupération environnement FNE:', error);
            // Fallback
            return {
                url: 'http://54.247.95.108/ws',
                timeoutMs: 15000,
                retryAttempts: 3
            };
        }
    }

    async signInvoice(invoiceData, apiKey) {
        try {
            const environment = await this.getCurrentFneEnvironment();
            
            logger.info('Envoi vers FNE:', { 
                url: environment.url,
                template: invoiceData.template,
                itemsCount: invoiceData.items?.length 
            });

            // Appel à l'API FNE
            const response = await axios.post(`${environment.url}/sign`, invoiceData, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: environment.timeoutMs || 15000
            });

            // Enregistrement en base de données
            await this.saveInvoiceToDatabase(invoiceData, response.data);

            // Log d'activité
            await ActivityLog.create({
                level: 'info',
                action: 'invoice_signed',
                entityType: 'fne_invoice',
                entityId: response.data.reference,
                message: 'Facture signée avec succès',
                metadata: {
                    template: invoiceData.template,
                    amount: this.calculateTotalAmount(invoiceData.items),
                    clientName: invoiceData.clientCompanyName
                }
            });

            return response.data;
        } catch (error) {
            // Log d'erreur
            await ActivityLog.create({
                level: 'error',
                action: 'invoice_sign_failed',
                message: 'Échec de la signature de facture',
                metadata: {
                    error: error.message,
                    template: invoiceData.template,
                    clientName: invoiceData.clientCompanyName
                }
            });

            throw error;
        }
    }

    async createRefund(invoiceId, refundData, apiKey) {
        try {
            const fneUrl = this.getCurrentFneUrl();
            
            logger.info('Création remboursement vers FNE:', { 
                url: fneUrl,
                invoiceId,
                itemsCount: refundData.items?.length 
            });

            // Appel à l'API FNE
            const response = await axios.post(`${fneUrl}/refund/${invoiceId}`, refundData, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: parseInt(process.env.FNE_TIMEOUT) || 15000
            });

            // Log d'activité
            await ActivityLog.create({
                level: 'info',
                action: 'refund_created',
                entityType: 'fne_invoice',
                entityId: response.data.reference,
                message: 'Remboursement créé avec succès',
                metadata: {
                    originalInvoice: invoiceId,
                    refundReference: response.data.reference,
                    itemsCount: refundData.items?.length
                }
            });

            return response.data;
        } catch (error) {
            // Log d'erreur
            await ActivityLog.create({
                level: 'error',
                action: 'refund_failed',
                message: 'Échec de la création de remboursement',
                metadata: {
                    error: error.message,
                    originalInvoice: invoiceId
                }
            });

            throw error;
        }
    }

    async saveInvoiceToDatabase(invoiceData, fneResponse) {
        try {
            // Créer la facture
            const invoice = await FNEInvoice.create({
                id: this.generateUUID(),
                reference: fneResponse.reference || `FNE-${Date.now()}`,
                invoiceType: invoiceData.invoiceType,
                template: invoiceData.template,
                paymentMethod: invoiceData.paymentMethod,
                clientNcc: invoiceData.clientNcc || null,
                clientCompanyName: invoiceData.clientCompanyName,
                clientPhone: invoiceData.clientPhone,
                clientEmail: invoiceData.clientEmail,
                clientSellerName: invoiceData.clientSellerName || null,
                pointOfSaleName: invoiceData.pointOfSale,
                establishment: invoiceData.establishment,
                isRne: invoiceData.isRne || false,
                rneNumber: invoiceData.rne || null,
                amount: this.calculateTotalAmount(invoiceData.items),
                vatAmount: this.calculateVATAmount(invoiceData.items),
                discount: invoiceData.discount || 0,
                foreignCurrency: invoiceData.foreignCurrency || null,
                foreignCurrencyRate: invoiceData.foreignCurrencyRate || 0,
                commercialMessage: invoiceData.commercialMessage || null,
                footer: invoiceData.footer || null,
                fneToken: fneResponse.token || null,
                verificationUrl: fneResponse.verificationUrl || null,
                balanceSticker: fneResponse.balanceSticker || null,
                status: 'signed',
                fneDate: new Date()
            });

            // Créer les articles
            if (invoiceData.items && invoiceData.items.length > 0) {
                const items = invoiceData.items.map(item => ({
                    id: this.generateUUID(),
                    invoiceId: invoice.id,
                    reference: item.reference || null,
                    description: item.description,
                    quantity: item.quantity,
                    unitAmount: item.amount,
                    discount: item.discount || 0,
                    measurementUnit: item.measurementUnit || null,
                    totalHt: item.amount * item.quantity - (item.discount || 0),
                    totalTtc: this.calculateItemTTC(item)
                }));

                await FNEInvoiceItem.bulkCreate(items);
            }

            logger.info('Facture sauvegardée en base:', { 
                id: invoice.id,
                reference: invoice.reference 
            });

            return invoice;
        } catch (error) {
            logger.error('Erreur lors de la sauvegarde en base:', error);
            throw error;
        }
    }

    calculateTotalAmount(items) {
        if (!items || !Array.isArray(items)) return 0;
        
        return items.reduce((total, item) => {
            const itemTotal = (item.amount * item.quantity) - (item.discount || 0);
            return total + itemTotal;
        }, 0);
    }

    calculateVATAmount(items) {
        if (!items || !Array.isArray(items)) return 0;
        
        return items.reduce((total, item) => {
            if (item.taxes && item.taxes.includes('TVA')) {
                const itemTotal = (item.amount * item.quantity) - (item.discount || 0);
                return total + (itemTotal * 0.18); // TVA 18%
            }
            return total;
        }, 0);
    }

    calculateItemTTC(item) {
        const totalHT = (item.amount * item.quantity) - (item.discount || 0);
        if (item.taxes && item.taxes.includes('TVA')) {
            return totalHT * 1.18; // Avec TVA 18%
        }
        return totalHT;
    }

    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
}

module.exports = { FNEService };
