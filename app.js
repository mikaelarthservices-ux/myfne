const express = require('express');
const axios = require('axios');
const path = require('path');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const Joi = require('joi');
const winston = require('winston');
require('dotenv').config();

// Import axios-retry et configuration
let axiosRetry;
try {
  axiosRetry = require('axios-retry').default || require('axios-retry');
} catch (err) {
  console.warn('axios-retry not available, continuing without retry logic');
}

const app = express();

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.simple()
    }),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

// Configure axios retry si disponible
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

// Middlewares
app.use(helmet());
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

// Configuration
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const STICKER_ALERT_THRESHOLD = parseInt(process.env.STICKER_ALERT_THRESHOLD) || 50;

// URLs FNE selon l'environnement
const FNE_TEST_URL = process.env.FNE_TEST_URL || 'http://54.247.95.108/ws';
const FNE_PROD_URL = process.env.FNE_PROD_URL || 'https://prod.fne.ci/ws';
const getCurrentFneUrl = () => NODE_ENV === 'production' ? FNE_PROD_URL : FNE_TEST_URL;

// Helpers
const getApiKey = (req) => {
  return req.headers['authorization']?.replace('Bearer ', '') || req.headers['x-api-key'];
};

// Constantes FNE selon la documentation
const PAYMENT_METHODS = ['cash', 'card', 'check', 'mobile-money', 'transfer', 'deferred'];
const TEMPLATES = ['B2B', 'B2C', 'B2F', 'B2G'];
const TAX_TYPES = ['TVA', 'TVAB', 'TVAC', 'TVAD'];
const FOREIGN_CURRENCIES = ['XOF', 'USD', 'EUR', 'JPY', 'CAD', 'GBP', 'AUD', 'CNH', 'CHF', 'HKD', 'NZD'];
const INVOICE_TYPES = ['sale', 'purchase'];

// Validation schemas per FNE specification - Version améliorée
const customTaxSchema = Joi.object({
  name: Joi.string().required(),
  amount: Joi.number().min(0).required()
});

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

const refundSchema = Joi.object({
  items: Joi.array().items(Joi.object({ id: Joi.string().required(), quantity: Joi.number().required() })).min(1).required()
});

// Health endpoint avec monitoring
app.get('/health', (req, res) => {
  const healthStatus = {
    status: 'ok',
    time: new Date().toISOString(),
    environment: NODE_ENV,
    fneUrl: getCurrentFneUrl(),
    version: require('./package.json').version
  };
  logger.info('Health check requested', healthStatus);
  res.json(healthStatus);
});

// Endpoint pour afficher les constantes FNE (aide développeurs)
app.get('/api/constants', (req, res) => {
  res.json({
    paymentMethods: PAYMENT_METHODS,
    templates: TEMPLATES,
    taxTypes: TAX_TYPES,
    foreignCurrencies: FOREIGN_CURRENCIES,
    invoiceTypes: INVOICE_TYPES
  });
});

// Route for signing invoices (sales and purchase)
app.post('/sign', async (req, res) => {
  const { error } = signSchema.validate(req.body, { abortEarly: false });
  if (error) {
    logger.warn('Validation error on /sign', { errors: error.details, body: req.body });
    return res.status(400).json({ 
      message: 'Invalid payload', 
      details: error.details.map(d => ({ field: d.path.join('.'), message: d.message }))
    });
  }

  const apiKey = getApiKey(req);
  if (!apiKey) {
    logger.warn('Missing API key on /sign');
    return res.status(401).json({ message: 'API Key required' });
  }

  try {
    logger.info('Sending sign request to FNE', { invoiceType: req.body.invoiceType, template: req.body.template });
    const response = await axios.post(`${FNE_TEST_URL}/external/invoices/sign`, req.body, {
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      timeout: 15000
    });
    logger.info('FNE sign response received', { status: response.status, reference: response.data?.reference });
    res.status(response.status).json(response.data);
  } catch (err) {
    if (err.response) {
      logger.error('FNE sign error response', { status: err.response.status, data: err.response.data });
      return res.status(err.response.status).json(err.response.data);
    }
    logger.error('Sign request failed', { error: err.message, stack: err.stack });
    res.status(502).json({ message: 'Upstream service error', error: err.message });
  }
});

// Route for refund (credit note)
app.post('/refund/:id', async (req, res) => {
  const { error } = refundSchema.validate(req.body, { abortEarly: false });
  if (error) {
    logger.warn('Validation error on /refund', { errors: error.details, body: req.body, invoiceId: req.params.id });
    return res.status(400).json({ 
      message: 'Invalid payload', 
      details: error.details.map(d => ({ field: d.path.join('.'), message: d.message }))
    });
  }

  const { id } = req.params;
  const apiKey = getApiKey(req);
  if (!apiKey) {
    logger.warn('Missing API key on /refund', { invoiceId: id });
    return res.status(401).json({ message: 'API Key required' });
  }

  try {
    logger.info('Sending refund request to FNE', { invoiceId: id, itemCount: req.body.items?.length });
    const response = await axios.post(`${FNE_TEST_URL}/external/invoices/${id}/refund`, req.body, {
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      timeout: 15000
    });
    logger.info('FNE refund response received', { status: response.status, reference: response.data?.reference });
    res.status(response.status).json(response.data);
  } catch (err) {
    if (err.response) {
      logger.error('FNE refund error response', { status: err.response.status, data: err.response.data, invoiceId: id });
      return res.status(err.response.status).json(err.response.data);
    }
    logger.error('Refund request failed', { error: err.message, stack: err.stack, invoiceId: id });
    res.status(502).json({ message: 'Upstream service error', error: err.message });
  }
});

// Route principale pour l'application avancée
app.get('/app', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'app.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  logger.info(`Server running on http://${HOST}:${PORT}`);
  console.log(`Server running on http://${HOST}:${PORT}`);
});
