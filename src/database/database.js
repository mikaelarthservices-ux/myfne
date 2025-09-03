/**
 * ================================================
 * CONFIGURATION DE LA BASE DE DONNÉES FNE
 * ================================================
 */

const { Sequelize, DataTypes } = require('sequelize');
const { logger } = require('../utils/logger');
require('dotenv').config();

// Configuration de la connexion
const sequelize = new Sequelize({
  dialect: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'fne_manager',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: false,
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci'
  }
});

// ==============================================
// MODÈLES DE DONNÉES
// ==============================================

// Modèle des environnements
const Environment = sequelize.define('Environment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.ENUM('test', 'production'),
    allowNull: false,
    unique: true
  },
  url: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  apiKey: {
    type: DataTypes.TEXT,
    field: 'api_key'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_active'
  },
  timeoutMs: {
    type: DataTypes.INTEGER,
    defaultValue: 15000,
    field: 'timeout_ms'
  },
  retryAttempts: {
    type: DataTypes.INTEGER,
    defaultValue: 3,
    field: 'retry_attempts'
  }
}, {
  tableName: 'environments',
  indexes: [
    { fields: ['name'] },
    { fields: ['is_active'] }
  ]
});

// Modèle des entreprises
const Company = sequelize.define('Company', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  ncc: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  companyName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'company_name'
  },
  email: {
    type: DataTypes.STRING(255)
  },
  phone: {
    type: DataTypes.STRING(20)
  },
  address: {
    type: DataTypes.TEXT
  },
  city: {
    type: DataTypes.STRING(100)
  },
  country: {
    type: DataTypes.STRING(100),
    defaultValue: 'Côte d\'Ivoire'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'companies',
  indexes: [
    { fields: ['ncc'] },
    { fields: ['company_name'] },
    { fields: ['is_active'] }
  ]
});

// Modèle des points de vente
const PointOfSale = sequelize.define('PointOfSale', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  companyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'company_id',
    references: {
      model: 'companies',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT
  },
  phone: {
    type: DataTypes.STRING(20)
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'points_of_sale',
  updatedAt: false,
  indexes: [
    { fields: ['company_id'] },
    { fields: ['name'] },
    { fields: ['is_active'] }
  ]
});

// Modèle des utilisateurs
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  fullName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'full_name'
  },
  role: {
    type: DataTypes.ENUM('admin', 'manager', 'user'),
    allowNull: false,
    defaultValue: 'user'
  },
  companyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'company_id',
    references: {
      model: 'companies',
      key: 'id'
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  lastLogin: {
    type: DataTypes.DATE,
    field: 'last_login'
  }
}, {
  tableName: 'users',
  indexes: [
    { fields: ['username'] },
    { fields: ['email'] },
    { fields: ['company_id'] },
    { fields: ['role'] },
    { fields: ['is_active'] }
  ]
});

// Modèle des factures FNE
const FNEInvoice = sequelize.define('FNEInvoice', {
  id: {
    type: DataTypes.STRING(36),
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4
  },
  reference: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  parentId: {
    type: DataTypes.STRING(36),
    field: 'parent_id',
    references: {
      model: 'fne_invoices',
      key: 'id'
    }
  },
  parentReference: {
    type: DataTypes.STRING(50),
    field: 'parent_reference'
  },
  invoiceType: {
    type: DataTypes.ENUM('sale', 'purchase'),
    allowNull: false,
    field: 'invoice_type'
  },
  template: {
    type: DataTypes.ENUM('B2B', 'B2C', 'B2F', 'B2G'),
    allowNull: false
  },
  paymentMethod: {
    type: DataTypes.ENUM('cash', 'card', 'check', 'mobile-money', 'transfer', 'deferred'),
    allowNull: false,
    field: 'payment_method'
  },
  clientNcc: {
    type: DataTypes.STRING(20),
    field: 'client_ncc'
  },
  clientCompanyName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'client_company_name'
  },
  clientPhone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    field: 'client_phone'
  },
  clientEmail: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'client_email'
  },
  clientSellerName: {
    type: DataTypes.STRING(255),
    field: 'client_seller_name'
  },
  pointOfSaleId: {
    type: DataTypes.INTEGER,
    field: 'point_of_sale_id',
    references: {
      model: PointOfSale,
      key: 'id'
    }
  },
  pointOfSaleName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'point_of_sale_name'
  },
  establishment: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  isRne: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_rne'
  },
  rneNumber: {
    type: DataTypes.STRING(50),
    field: 'rne_number'
  },
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  vatAmount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    field: 'vat_amount'
  },
  fiscalStamp: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    field: 'fiscal_stamp'
  },
  discount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  foreignCurrency: {
    type: DataTypes.STRING(3),
    field: 'foreign_currency'
  },
  foreignCurrencyRate: {
    type: DataTypes.DECIMAL(10, 6),
    defaultValue: 0,
    field: 'foreign_currency_rate'
  },
  commercialMessage: {
    type: DataTypes.TEXT,
    field: 'commercial_message'
  },
  footer: {
    type: DataTypes.TEXT
  },
  fneToken: {
    type: DataTypes.TEXT,
    field: 'fne_token'
  },
  verificationUrl: {
    type: DataTypes.TEXT,
    field: 'verification_url'
  },
  balanceSticker: {
    type: DataTypes.INTEGER,
    field: 'balance_sticker'
  },
  warning: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.ENUM('draft', 'signed', 'cancelled', 'refunded'),
    defaultValue: 'draft'
  },
  fneDate: {
    type: DataTypes.DATE,
    field: 'fne_date'
  }
}, {
  tableName: 'fne_invoices',
  indexes: [
    { fields: ['reference'] },
    { fields: ['parent_id'] },
    { fields: ['invoice_type'] },
    { fields: ['template'] },
    { fields: ['client_ncc'] },
    { fields: ['status'] },
    { fields: ['fne_date'] },
    { fields: ['createdAt'] },
    { fields: ['createdAt', 'status'] },
    { fields: ['template', 'createdAt'] },
    { fields: ['client_ncc', 'createdAt'] }
  ]
});

// Modèle des articles de facture
const FNEInvoiceItem = sequelize.define('FNEInvoiceItem', {
  id: {
    type: DataTypes.STRING(36),
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4
  },
  invoiceId: {
    type: DataTypes.STRING(36),
    allowNull: false,
    field: 'invoice_id',
    references: {
      model: FNEInvoice,
      key: 'id'
    }
  },
  reference: {
    type: DataTypes.STRING(100)
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  quantity: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: false
  },
  unitAmount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    field: 'unit_amount'
  },
  discount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  measurementUnit: {
    type: DataTypes.STRING(50),
    field: 'measurement_unit'
  },
  totalHt: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    field: 'total_ht'
  },
  totalTtc: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    field: 'total_ttc'
  }
}, {
  tableName: 'fne_invoice_items',
  updatedAt: false,
  indexes: [
    { fields: ['invoice_id'] },
    { fields: ['reference'] }
  ]
});

// Modèle des logs d'activité
const ActivityLog = sequelize.define('ActivityLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  level: {
    type: DataTypes.ENUM('info', 'warn', 'error'),
    allowNull: false
  },
  action: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  entityType: {
    type: DataTypes.STRING(50),
    field: 'entity_type'
  },
  entityId: {
    type: DataTypes.STRING(36),
    field: 'entity_id'
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  metadata: {
    type: DataTypes.JSON
  },
  ipAddress: {
    type: DataTypes.STRING(45),
    field: 'ip_address'
  },
  userAgent: {
    type: DataTypes.TEXT,
    field: 'user_agent'
  }
}, {
  tableName: 'activity_logs',
  updatedAt: false,
  indexes: [
    { fields: ['level'] },
    { fields: ['action'] },
    { fields: ['entity_type', 'entity_id'] },
    { fields: ['createdAt'] }
  ]
});

// ==============================================
// ASSOCIATIONS
// ==============================================

// Relations Company ↔ PointOfSale
Company.hasMany(PointOfSale, { foreignKey: 'companyId', as: 'pointsOfSale' });
PointOfSale.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

// Relations Company ↔ User
Company.hasMany(User, { foreignKey: 'companyId', as: 'users' });
User.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

// Relations entre les factures et points de vente
FNEInvoice.belongsTo(PointOfSale, { foreignKey: 'pointOfSaleId', as: 'pointOfSale' });
PointOfSale.hasMany(FNEInvoice, { foreignKey: 'pointOfSaleId', as: 'invoices' });

// Relations factures ↔ articles
FNEInvoice.hasMany(FNEInvoiceItem, { foreignKey: 'invoiceId', as: 'items' });
FNEInvoiceItem.belongsTo(FNEInvoice, { foreignKey: 'invoiceId', as: 'invoice' });

// Auto-relation pour les avoirs
FNEInvoice.belongsTo(FNEInvoice, { foreignKey: 'parentId', as: 'parentInvoice' });
FNEInvoice.hasMany(FNEInvoice, { foreignKey: 'parentId', as: 'refunds' });

// ==============================================
// FONCTIONS UTILITAIRES
// ==============================================

class DatabaseManager {
  
  static async connect() {
    try {
      await sequelize.authenticate();
      console.log('✅ Connexion à la base de données MySQL établie avec succès.');
      
      await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
      console.log('✅ Synchronisation de la base de données terminée.');
      
      // Initialiser les données de test en développement
      if (process.env.NODE_ENV === 'development') {
        await this.initializeData();
      }
      
      return true;
    } catch (error) {
      console.error('❌ Impossible de se connecter à la base de données:', error.message);
      return false;
    }
  }

  static async disconnect() {
    try {
      await sequelize.close();
      logger.info('Connexion à la base de données fermée');
    } catch (error) {
      logger.error('Erreur lors de la fermeture de la base de données:', error);
    }
  }

  static async syncDatabase(options = {}) {
    try {
      await sequelize.sync(options);
      console.log('✅ Synchronisation de la base de données terminée.');
      return true;
    } catch (error) {
      console.error('❌ Erreur lors de la synchronisation:', error.message);
      return false;
    }
  }

  static async initializeData() {
    try {
      const bcrypt = require('bcryptjs');
      
      // Vérifier si les environnements existent
      const envCount = await Environment.count();
      if (envCount === 0) {
        await Environment.bulkCreate([
          {
            name: 'test',
            url: 'http://54.247.95.108/ws',
            isActive: true,
            timeoutMs: 15000,
            retryAttempts: 3
          },
          {
            name: 'production',
            url: 'https://prod.fne.ci/ws',
            isActive: false,
            timeoutMs: 15000,
            retryAttempts: 3
          }
        ]);
        console.log('✅ Environnements par défaut créés.');
      }

      // Créer une compagnie par défaut si elle n'existe pas
      let defaultCompany = await Company.findOne();
      if (!defaultCompany) {
        defaultCompany = await Company.create({
          ncc: '000000000000',
          companyName: 'Entreprise Test FNE',
          rccm: 'RCCM123456',
          activity: 'Services informatiques',
          email: 'contact@test-fne.ci',
          phone: '+225 01 02 03 04 05',
          address: 'Abidjan, Côte d\'Ivoire',
          city: 'Abidjan',
          country: 'Côte d\'Ivoire'
        });
        console.log('✅ Compagnie par défaut créée.');
      }

      // Vérifier si les points de vente existent
      const posCount = await PointOfSale.count();
      if (posCount === 0) {
        await PointOfSale.bulkCreate([
          {
            companyId: defaultCompany.id,
            name: 'Point de vente principal',
            establishment: 'Siège social',
            address: 'Abidjan, Côte d\'Ivoire',
            phone: '+225 01 02 03 04 05'
          },
          {
            companyId: defaultCompany.id,
            name: 'Succursale Riviera',
            establishment: 'Orange Riviera Mpouto',
            address: 'Riviera, Abidjan',
            phone: '+225 07 09 08 07 65'
          }
        ]);
        console.log('✅ Points de vente par défaut créés.');
      }

      // Créer les utilisateurs de test
      const userCount = await User.count();
      if (userCount === 0) {
        const hashedAdminPassword = await bcrypt.hash('admin123', 10);
        const hashedDemoPassword = await bcrypt.hash('demo123', 10);
        
        await User.bulkCreate([
          {
            username: 'admin',
            email: 'admin@fne-manager.ci',
            password: hashedAdminPassword,
            fullName: 'Administrateur FNE',
            role: 'admin',
            companyId: defaultCompany.id
          },
          {
            username: 'demo',
            email: 'demo@fne-manager.ci',
            password: hashedDemoPassword,
            fullName: 'Utilisateur Démo',
            role: 'user',
            companyId: defaultCompany.id
          }
        ]);
        console.log('✅ Utilisateurs de test créés (admin/admin123, demo/demo123).');
      }

      // Log d'initialisation
      await ActivityLog.create({
        level: 'info',
        action: 'database_init',
        message: 'Base de données FNE Manager initialisée avec succès',
        metadata: {
          timestamp: new Date().toISOString(),
          version: '1.0.0'
        }
      });

      return true;
    } catch (error) {
      console.error('❌ Erreur lors de l\'initialisation des données:', error.message);
      return false;
    }
  }

  static async getStats() {
    try {
      const stats = {
        environments: await Environment.count(),
        companies: await Company.count(),
        pointsOfSale: await PointOfSale.count(),
        invoices: await FNEInvoice.count(),
        invoiceItems: await FNEInvoiceItem.count(),
        activityLogs: await ActivityLog.count()
      };
      return stats;
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des statistiques:', error.message);
      return null;
    }
  }

  static getSequelize() {
    return sequelize;
  }
}

// ==============================================
// EXPORT DES MODÈLES ET UTILITAIRES
// ==============================================

module.exports = {
  sequelize,
  DatabaseManager,
  models: {
    Environment,
    Company,
    PointOfSale,
    User,
    FNEInvoice,
    FNEInvoiceItem,
    ActivityLog
  },
  User,
  Company,
  PointOfSale,
  FNEInvoice,
  FNEInvoiceItem,
  ActivityLog,
  Environment
};
