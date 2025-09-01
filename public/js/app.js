// === FNE Management System - Main JavaScript ===

class FNEApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.currentEnv = 'test';
        this.apiKeys = this.loadApiKeys();
        this.notifications = [];
        this.systemStats = {};
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSystemStatus();
        this.showPage('dashboard');
        this.startPeriodicUpdates();
    }

    setupEventListeners() {
        // Navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('[onclick*="showPage"]')) {
                e.preventDefault();
                const page = e.target.getAttribute('onclick').match(/showPage\('(.+)'\)/)[1];
                this.showPage(page);
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey) {
                switch(e.key) {
                    case '1': this.showPage('dashboard'); break;
                    case '2': this.showPage('invoice'); break;
                    case '3': this.showPage('config'); break;
                    case 'r': this.refreshCurrentPage(); break;
                }
            }
        });
    }

    showPage(pageName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeItem = document.querySelector(`[onclick*="${pageName}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }

        // Update page title
        const titles = {
            dashboard: 'Dashboard FNE',
            analytics: 'Analytiques & Rapports',
            invoice: 'Signature de Factures',
            refund: 'Création d\'Avoirs',
            history: 'Historique des Transactions',
            config: 'Configuration Environnements',
            'api-keys': 'Gestion des Clés API',
            validation: 'Tests de Validation',
            certification: 'Processus de Certification',
            specimens: 'Gestion des Spécimens',
            monitoring: 'Monitoring Système',
            logs: 'Logs & Diagnostics'
        };

        document.getElementById('page-title').textContent = titles[pageName] || 'FNE Manager';
        
        this.currentPage = pageName;
        this.loadPageContent(pageName);
    }

    async loadPageContent(pageName) {
        const content = document.getElementById('page-content');
        this.showLoading(true);

        try {
            const pageContent = await this.getPageContent(pageName);
            content.innerHTML = pageContent;
            
            // Initialize page-specific functionality
            this.initPageScripts(pageName);
        } catch (error) {
            console.error('Error loading page:', error);
            content.innerHTML = this.getErrorContent(error);
        } finally {
            this.showLoading(false);
        }
    }

    async getPageContent(pageName) {
        switch(pageName) {
            case 'dashboard':
                return this.getDashboardContent();
            case 'analytics':
                return this.getAnalyticsContent();
            case 'invoice':
                return this.getInvoiceContent();
            case 'refund':
                return this.getRefundContent();
            case 'history':
                return this.getHistoryContent();
            case 'config':
                return this.getConfigContent();
            case 'api-keys':
                return this.getApiKeysContent();
            case 'validation':
                return this.getValidationContent();
            case 'certification':
                return this.getCertificationContent();
            case 'specimens':
                return this.getSpecimensContent();
            case 'monitoring':
                return this.getMonitoringContent();
            case 'logs':
                return this.getLogsContent();
            default:
                return '<div class="card"><h2>Page non trouvée</h2></div>';
        }
    }

    getDashboardContent() {
        return `
            <div class="stats-grid">
                <div class="stat-card primary">
                    <div class="stat-icon"><i class="fas fa-file-invoice"></i></div>
                    <div class="stat-value" id="stat-invoices">${this.systemStats.totalInvoices || 0}</div>
                    <div class="stat-label">Factures Signées</div>
                    <div class="stat-change positive">+${this.systemStats.invoicesGrowth || 0}% ce mois</div>
                </div>
                
                <div class="stat-card success">
                    <div class="stat-icon"><i class="fas fa-check-circle"></i></div>
                    <div class="stat-value" id="stat-success-rate">${this.systemStats.successRate || 0}%</div>
                    <div class="stat-label">Taux de Réussite</div>
                    <div class="stat-change positive">+${this.systemStats.successGrowth || 0}%</div>
                </div>
                
                <div class="stat-card warning">
                    <div class="stat-icon"><i class="fas fa-ticket-alt"></i></div>
                    <div class="stat-value" id="stat-stickers">${this.systemStats.remainingStickers || 0}</div>
                    <div class="stat-label">Stickers Restants</div>
                    <div class="stat-change ${this.systemStats.remainingStickers < 50 ? 'negative' : 'positive'}">
                        ${this.systemStats.remainingStickers < 50 ? 'Stock Faible' : 'Stock OK'}
                    </div>
                </div>
                
                <div class="stat-card danger">
                    <div class="stat-icon"><i class="fas fa-exclamation-triangle"></i></div>
                    <div class="stat-value" id="stat-errors">${this.systemStats.recentErrors || 0}</div>
                    <div class="stat-label">Erreurs (24h)</div>
                    <div class="stat-change ${this.systemStats.errorTrend > 0 ? 'negative' : 'positive'}">
                        ${this.systemStats.errorTrend > 0 ? '+' : ''}${this.systemStats.errorTrend || 0}%
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <div class="card-title">
                        <i class="fas fa-chart-line"></i>
                        Activité Récente
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-outline btn-sm" onclick="app.refreshDashboard()">
                            <i class="fas fa-sync"></i> Actualiser
                        </button>
                    </div>
                </div>
                
                <div id="activity-chart">
                    <!-- Graphique d'activité sera inséré ici -->
                    <div style="height: 300px; display: flex; align-items: center; justify-content: center; color: #666;">
                        <i class="fas fa-chart-area" style="font-size: 48px; opacity: 0.3;"></i>
                        <span style="margin-left: 15px;">Graphique d'activité en cours de développement</span>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <div class="card-title">
                        <i class="fas fa-history"></i>
                        Dernières Transactions
                    </div>
                    <div class="card-actions">
                        <a href="#" onclick="app.showPage('history')" class="btn btn-primary btn-sm">
                            Voir Toutes
                        </a>
                    </div>
                </div>
                
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Référence</th>
                                <th>Type</th>
                                <th>Template</th>
                                <th>Montant</th>
                                <th>Statut</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody id="recent-transactions">
                            <!-- Les transactions seront chargées dynamiquement -->
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <div class="card-title">
                        <i class="fas fa-tasks"></i>
                        Actions Rapides
                    </div>
                </div>
                
                <div class="form-grid">
                    <div>
                        <h4><i class="fas fa-plus-circle"></i> Nouvelle Facture</h4>
                        <p class="text-muted mb-3">Créer et signer une nouvelle facture FNE</p>
                        <button class="btn btn-primary" onclick="app.showPage('invoice')">
                            <i class="fas fa-plus"></i> Créer Facture
                        </button>
                    </div>
                    
                    <div>
                        <h4><i class="fas fa-undo"></i> Créer un Avoir</h4>
                        <p class="text-muted mb-3">Traiter un remboursement ou retour</p>
                        <button class="btn btn-warning" onclick="app.showPage('refund')">
                            <i class="fas fa-undo"></i> Créer Avoir
                        </button>
                    </div>
                    
                    <div>
                        <h4><i class="fas fa-check-circle"></i> Test Validation</h4>
                        <p class="text-muted mb-3">Tester la connexion et validation FNE</p>
                        <button class="btn btn-success" onclick="app.runValidationTest()">
                            <i class="fas fa-play"></i> Lancer Test
                        </button>
                    </div>
                    
                    <div>
                        <h4><i class="fas fa-cog"></i> Configuration</h4>
                        <p class="text-muted mb-3">Gérer les environnements et clés API</p>
                        <button class="btn btn-outline" onclick="app.showPage('config')">
                            <i class="fas fa-cog"></i> Configurer
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    getInvoiceContent() {
        return `
            <div class="card">
                <div class="card-header">
                    <div class="card-title">
                        <i class="fas fa-file-invoice"></i>
                        Signature de Facture FNE
                    </div>
                    <div class="card-actions">
                        <div class="env-indicator">
                            <span class="env-badge ${this.currentEnv}">${this.currentEnv === 'test' ? 'Test' : 'Production'}</span>
                        </div>
                    </div>
                </div>

                <div class="form-grid">
                    <div>
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-key"></i> Clé API *
                            </label>
                            <input type="password" class="form-control" id="invoice-api-key" 
                                   placeholder="Entrez votre clé API FNE" 
                                   value="${this.apiKeys[this.currentEnv] || ''}">
                            <small class="text-muted">Clé fournie par la DGI après validation</small>
                        </div>

                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-list"></i> Type de Facture *
                            </label>
                            <select class="form-control" id="invoice-type">
                                <option value="sale">Vente (sale)</option>
                                <option value="purchase">Bordereau d'achat (purchase)</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-users"></i> Template *
                            </label>
                            <select class="form-control" id="invoice-template" onchange="app.updateTemplateHelp()">
                                <option value="B2C">B2C - Particulier</option>
                                <option value="B2B">B2B - Entreprise (NCC requis)</option>
                                <option value="B2F">B2F - International (devise requise)</option>
                                <option value="B2G">B2G - Gouvernement</option>
                            </select>
                            <div id="template-help" class="mt-2"></div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-credit-card"></i> Méthode de Paiement *
                            </label>
                            <select class="form-control" id="payment-method">
                                <option value="cash">Espèces</option>
                                <option value="mobile-money">Mobile Money</option>
                                <option value="card">Carte bancaire</option>
                                <option value="transfer">Virement</option>
                                <option value="check">Chèque</option>
                                <option value="deferred">À terme</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <div class="d-flex gap-3">
                                <div class="flex-1">
                                    <label class="form-label">
                                        <i class="fas fa-receipt"></i> Reliée à un RNE
                                    </label>
                                    <select class="form-control" id="is-rne" onchange="app.toggleRneField()">
                                        <option value="false">Non</option>
                                        <option value="true">Oui</option>
                                    </select>
                                </div>
                                <div class="flex-1" id="rne-field" style="display: none;">
                                    <label class="form-label">Numéro RNE *</label>
                                    <input type="text" class="form-control" id="rne-number" placeholder="Numéro du reçu">
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-code"></i> Données de la Facture (JSON) *
                            </label>
                            <textarea class="form-control" id="invoice-data" rows="15" 
                                      placeholder="Collez ici le JSON complet de la facture..."></textarea>
                            <small class="text-muted">Format JSON selon les spécifications FNE</small>
                        </div>

                        <div class="d-flex gap-2 mb-3">
                            <button class="btn btn-outline btn-sm" onclick="app.generateInvoiceExample('B2C')">
                                <i class="fas fa-user"></i> Exemple B2C
                            </button>
                            <button class="btn btn-outline btn-sm" onclick="app.generateInvoiceExample('B2B')">
                                <i class="fas fa-building"></i> Exemple B2B
                            </button>
                            <button class="btn btn-outline btn-sm" onclick="app.generateInvoiceExample('B2F')">
                                <i class="fas fa-globe"></i> Exemple B2F
                            </button>
                            <button class="btn btn-outline btn-sm" onclick="app.validateInvoiceData()">
                                <i class="fas fa-check"></i> Valider JSON
                            </button>
                        </div>

                        <button class="btn btn-primary btn-lg w-100" onclick="app.signInvoice()">
                            <i class="fas fa-signature"></i> Signer la Facture
                        </button>
                    </div>
                </div>
            </div>

            <div class="card" id="invoice-response" style="display: none;">
                <div class="card-header">
                    <div class="card-title">
                        <i class="fas fa-file-check"></i>
                        Résultat de la Signature
                    </div>
                </div>
                <div id="invoice-response-content"></div>
            </div>
        `;
    }

    getConfigContent() {
        return `
            <div class="card">
                <div class="card-header">
                    <div class="card-title">
                        <i class="fas fa-server"></i>
                        Configuration des Environnements
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="fas fa-globe"></i> Environnement Actuel
                    </label>
                    <select class="form-control" id="environment-selector" onchange="app.changeEnvironment()">
                        <option value="test" ${this.currentEnv === 'test' ? 'selected' : ''}>
                            🧪 Test - http://54.247.95.108/ws
                        </option>
                        <option value="production" ${this.currentEnv === 'production' ? 'selected' : ''}>
                            🚀 Production - (URL fournie par DGI)
                        </option>
                    </select>
                </div>

                <div class="form-grid">
                    <div class="card">
                        <h4><i class="fas fa-flask"></i> Environnement Test</h4>
                        <div class="form-group">
                            <label class="form-label">URL de Test</label>
                            <input type="text" class="form-control" id="test-url" 
                                   value="http://54.247.95.108/ws" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Clé API Test</label>
                            <input type="password" class="form-control" id="test-api-key" 
                                   value="${this.apiKeys.test || ''}" 
                                   placeholder="Clé API pour les tests">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Statut</label>
                            <div class="d-flex align-center gap-2">
                                <span class="status-dot online"></span>
                                <span id="test-status">Connecté</span>
                                <button class="btn btn-outline btn-sm" onclick="app.testConnection('test')">
                                    <i class="fas fa-check"></i> Tester
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="card">
                        <h4><i class="fas fa-rocket"></i> Environnement Production</h4>
                        <div class="form-group">
                            <label class="form-label">URL de Production</label>
                            <input type="text" class="form-control" id="prod-url" 
                                   value="https://prod.fne.ci/ws" 
                                   placeholder="URL fournie par la DGI">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Clé API Production</label>
                            <input type="password" class="form-control" id="prod-api-key" 
                                   value="${this.apiKeys.production || ''}" 
                                   placeholder="Clé API de production">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Statut</label>
                            <div class="d-flex align-center gap-2">
                                <span class="status-dot"></span>
                                <span id="prod-status">Non configuré</span>
                                <button class="btn btn-outline btn-sm" onclick="app.testConnection('production')">
                                    <i class="fas fa-check"></i> Tester
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="d-flex gap-2 mt-3">
                    <button class="btn btn-primary" onclick="app.saveConfiguration()">
                        <i class="fas fa-save"></i> Sauvegarder Configuration
                    </button>
                    <button class="btn btn-outline" onclick="app.loadConfiguration()">
                        <i class="fas fa-sync"></i> Recharger
                    </button>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <div class="card-title">
                        <i class="fas fa-shield-alt"></i>
                        Sécurité et Authentification
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="fas fa-clock"></i> Timeout des Requêtes (ms)
                    </label>
                    <input type="number" class="form-control" id="request-timeout" 
                           value="15000" min="5000" max="60000">
                    <small class="text-muted">Délai d'attente pour les requêtes vers l'API FNE</small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="fas fa-redo"></i> Nombre de Tentatives
                    </label>
                    <input type="number" class="form-control" id="retry-attempts" 
                           value="3" min="1" max="5">
                    <small class="text-muted">Nombre de tentatives en cas d'échec</small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="fas fa-exclamation-triangle"></i> Seuil d'Alerte Stickers
                    </label>
                    <input type="number" class="form-control" id="sticker-threshold" 
                           value="50" min="10" max="500">
                    <small class="text-muted">Alerte quand le stock de stickers descend sous ce seuil</small>
                </div>
            </div>
        `;
    }

    // Utility methods
    showLoading(show) {
        const overlay = document.getElementById('loading-overlay');
        if (show) {
            overlay.classList.add('show');
        } else {
            overlay.classList.remove('show');
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                     type === 'error' ? 'exclamation-circle' : 
                     type === 'warning' ? 'exclamation-triangle' : 'info-circle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => toast.remove(), 5000);
    }

    async loadSystemStatus() {
        try {
            const response = await fetch('/health');
            const status = await response.json();
            
            // Update environment indicator
            this.currentEnv = status.environment || 'test';
            document.getElementById('env-indicator').innerHTML = 
                `<span class="env-badge ${this.currentEnv}">${this.currentEnv === 'test' ? 'Test' : 'Production'}</span>`;
            
            // Update connection status
            document.getElementById('connection-status').textContent = 'Connecté';
            document.querySelector('.status-dot').classList.add('online');
            
        } catch (error) {
            document.getElementById('connection-status').textContent = 'Déconnecté';
            document.querySelector('.status-dot').classList.remove('online');
        }
    }

    loadApiKeys() {
        const stored = localStorage.getItem('fne-api-keys');
        return stored ? JSON.parse(stored) : { test: '', production: '' };
    }

    saveApiKeys() {
        localStorage.setItem('fne-api-keys', JSON.stringify(this.apiKeys));
    }

    startPeriodicUpdates() {
        // Update system status every 30 seconds
        setInterval(() => {
            this.loadSystemStatus();
        }, 30000);

        // Update dashboard stats every 2 minutes
        setInterval(() => {
            if (this.currentPage === 'dashboard') {
                this.updateDashboardStats();
            }
        }, 120000);
    }

    async updateDashboardStats() {
        // This would fetch real stats from the backend
        // For now, simulate some data
        this.systemStats = {
            totalInvoices: 1250 + Math.floor(Math.random() * 10),
            successRate: 97 + Math.floor(Math.random() * 3),
            remainingStickers: 150 + Math.floor(Math.random() * 50),
            recentErrors: Math.floor(Math.random() * 5),
            invoicesGrowth: 12,
            successGrowth: 2,
            errorTrend: -15
        };

        // Update the stats if we're on dashboard
        if (this.currentPage === 'dashboard') {
            document.getElementById('stat-invoices').textContent = this.systemStats.totalInvoices;
            document.getElementById('stat-success-rate').textContent = this.systemStats.successRate + '%';
            document.getElementById('stat-stickers').textContent = this.systemStats.remainingStickers;
            document.getElementById('stat-errors').textContent = this.systemStats.recentErrors;
        }
    }

    initPageScripts(pageName) {
        switch(pageName) {
            case 'invoice':
                this.updateTemplateHelp();
                break;
            case 'config':
                this.loadConfiguration();
                break;
        }
    }

    // Placeholder methods for missing content
    getAnalyticsContent() { return '<div class="card"><h2>Analytiques</h2><p>En cours de développement...</p></div>'; }
    getRefundContent() { return '<div class="card"><h2>Avoir</h2><p>En cours de développement...</p></div>'; }
    getHistoryContent() { return '<div class="card"><h2>Historique</h2><p>En cours de développement...</p></div>'; }
    getApiKeysContent() { return '<div class="card"><h2>Clés API</h2><p>En cours de développement...</p></div>'; }
    getValidationContent() { return '<div class="card"><h2>Validation</h2><p>En cours de développement...</p></div>'; }
    getCertificationContent() { return '<div class="card"><h2>Certification</h2><p>En cours de développement...</p></div>'; }
    getSpecimensContent() { return '<div class="card"><h2>Spécimens</h2><p>En cours de développement...</p></div>'; }
    getMonitoringContent() { return '<div class="card"><h2>Monitoring</h2><p>En cours de développement...</p></div>'; }
    getLogsContent() { return '<div class="card"><h2>Logs</h2><p>En cours de développement...</p></div>'; }

    getErrorContent(error) {
        return `
            <div class="card">
                <div style="text-align: center; padding: 40px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: var(--danger-color); margin-bottom: 20px;"></i>
                    <h3>Erreur de Chargement</h3>
                    <p class="text-muted">${error.message}</p>
                    <button class="btn btn-primary" onclick="app.refreshCurrentPage()">
                        <i class="fas fa-sync"></i> Réessayer
                    </button>
                </div>
            </div>
        `;
    }

    refreshCurrentPage() {
        this.showPage(this.currentPage);
    }
}

// Global utility functions
function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('open');
}

function showPage(pageName) {
    if (window.app) {
        window.app.showPage(pageName);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.app = new FNEApp();
});
