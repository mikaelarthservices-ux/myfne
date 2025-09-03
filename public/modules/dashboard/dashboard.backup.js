/**
 * 📊 Dashboard Module v2.0 - FNE Manager (Refactorisé)
 * Tableau de bord principal avec statistiques et vue d'ensemble
 * Architecture modulaire et performante
 */

class DashboardModule {
    constructor() {
        this.name = 'dashboard';
        this.version = '2.0.0';
        
        // Configuration
        this.config = {
            refreshInterval: 30000, // 30 secondes
            animationDuration: 300,
            chartColors: {
                primary: '#007bff',
                success: '#28a745',
                warning: '#ffc107',
                danger: '#dc3545',
                info: '#17a2b8'
            }
        };

        // État du module
        this.state = {
            isLoading: false,
            lastUpdate: null,
            activeView: 'main',
            charts: new Map(),
            widgets: new Map()
        };

        // Données du dashboard
        this.data = {
            stats: {
                invoicesSigned: 0,
                successRate: 0,
                remainingTickets: 0,
                errors24h: 0,
                totalRevenue: 0,
                monthlyGrowth: 0
            },
            activities: [],
            systemStatus: {
                api: 'online',
                database: 'online',
                fne: 'online',
                storage: 'online'
            },
            metrics: {
                cpu: 0,
                memory: 0,
                network: 0,
                responseTime: 0
            }
        };

        // Gestionnaires d'événements
        this.handlers = new Map();
        this.refreshTimer = null;
        
        console.log(`📊 Dashboard Module v${this.version} - Initialisé`);
    }

    /**
     * 🚀 Initialisation du module
     */
    async init() {
        try {
            this.setState({ isLoading: true });
            
            console.log('📊 Dashboard - Démarrage de l\'initialisation...');
            
            // Chargement des données initiales
            await this.loadInitialData();
            
            // Configuration des gestionnaires d'événements
            this.setupEventHandlers();
            
            // Démarrage de l'actualisation automatique
            this.startAutoRefresh();
            
            this.setState({ 
                isLoading: false, 
                lastUpdate: new Date() 
            });
            
            console.log('✅ Dashboard - Initialisation terminée');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation du dashboard:', error);
            this.handleError(error);
        }
    }

    /**
     * 🎨 Rendu principal du module
     */
    async render(page = 'main', options = {}) {
        try {
            this.setState({ activeView: page });
            
            switch (page) {
                case 'analytics':
                    return await this.renderAnalytics(options);
                case 'reports':
                    return await this.renderReports(options);
                case 'main':
                default:
                    return await this.renderMainDashboard(options);
            }
        } catch (error) {
            console.error('❌ Erreur lors du rendu du dashboard:', error);
            return this.renderError(error);
        }
    }

    /**
     * 📈 Rendu du dashboard principal
     */
    async renderMainDashboard(options = {}) {
        const { stats, activities, systemStatus } = this.data;
        
        return `
            <!-- En-tête du Dashboard -->
            <div class="dashboard-header">
                <div class="page-header">
                    <h1 class="page-title">
                        <i class="fas fa-chart-pie"></i>
                        Dashboard FNE Manager
                    </h1>
                    <p class="page-subtitle">
                        Vue d'ensemble de votre système de facturation électronique
                    </p>
                    <div class="breadcrumb">
                        <span>Accueil</span>
                        <span class="separator">/</span>
                        <span>Dashboard</span>
                    </div>
                </div>

                <!-- Actions rapides -->
                <div class="quick-actions-bar">
                    ${this.renderQuickActions()}
                </div>

                <!-- Indicateurs de statut -->
                <div class="status-indicators">
                    ${this.renderStatusIndicators()}
                </div>
            </div>

            <!-- Contenu principal -->
            <div class="dashboard-content">
                <!-- Statistiques principales -->
                <section class="stats-section">
                    <h2 class="section-title">
                        <i class="fas fa-chart-bar"></i>
                        Statistiques Principales
                    </h2>
                    <div class="stats-grid">
                        ${this.renderStatsCards()}
                    </div>
                </section>

                <!-- Graphiques et widgets -->
                <section class="widgets-section">
                    <div class="widgets-grid">
                        ${this.renderWidgets()}
                    </div>
                </section>

                <!-- Activités récentes -->
                <section class="activities-section">
                    <h2 class="section-title">
                        <i class="fas fa-clock"></i>
                        Activités Récentes
                    </h2>
                    <div class="activities-container">
                        ${this.renderActivitiesList()}
                    </div>
                </section>
            </div>
        `;
    }

    /**
     * ⚡ Actions rapides
     */
    renderQuickActions() {
        const actions = [
            {
                id: 'new-invoice',
                label: 'Nouvelle Facture',
                icon: 'fas fa-plus-circle',
                color: 'primary',
                action: () => this.navigateTo('facturation', 'invoice')
            },
            {
                id: 'create-refund',
                label: 'Créer Avoir',
                icon: 'fas fa-undo',
                color: 'success',
                action: () => this.navigateTo('facturation', 'refund')
            },
            {
                id: 'view-history',
                label: 'Historique',
                icon: 'fas fa-history',
                color: 'info',
                action: () => this.navigateTo('facturation', 'history')
            },
            {
                id: 'refresh-data',
                label: 'Actualiser',
                icon: 'fas fa-sync-alt',
                color: 'warning',
                action: () => this.refreshData()
            }
        ];

        return actions.map(action => `
            <button class="action-btn ${action.color}" 
                    id="${action.id}"
                    data-action="${action.id}"
                    title="${action.label}">
                <i class="${action.icon}"></i>
                <span>${action.label}</span>
            </button>
        `).join('');
    }

    /**
     * 🚦 Indicateurs de statut système
     */
    renderStatusIndicators() {
        const { systemStatus } = this.data;
        
        const indicators = [
            { key: 'api', label: 'API Serveur', icon: 'fas fa-server' },
            { key: 'database', label: 'Base de Données', icon: 'fas fa-database' },
            { key: 'fne', label: 'Service FNE', icon: 'fas fa-cloud' },
            { key: 'storage', label: 'Stockage', icon: 'fas fa-hdd' }
        ];

        return indicators.map(indicator => {
            const status = systemStatus[indicator.key] || 'unknown';
            const statusClass = this.getStatusClass(status);
            
            return `
                <div class="status-indicator ${statusClass}">
                    <i class="${indicator.icon}"></i>
                    <span class="status-label">${indicator.label}</span>
                    <span class="status-dot ${statusClass}"></span>
                    <span class="status-text">${this.getStatusText(status)}</span>
                </div>
            `;
        }).join('');
    }

    /**
     * 📊 Cartes de statistiques
     */
    renderStatsCards() {
        const { stats } = this.data;
        
        const cards = [
            {
                id: 'invoices-signed',
                title: 'Factures Signées',
                value: stats.invoicesSigned || 0,
                change: '+12%',
                changeType: 'positive',
                icon: 'fas fa-file-signature',
                color: 'success'
            },
            {
                id: 'success-rate',
                title: 'Taux de Réussite',
                value: `${stats.successRate || 0}%`,
                change: '+2.1%',
                changeType: 'positive',
                icon: 'fas fa-check-circle',
                color: 'primary'
            },
            {
                id: 'remaining-tickets',
                title: 'Tickets Restants',
                value: stats.remainingTickets || 0,
                change: 'Stock OK',
                changeType: 'neutral',
                icon: 'fas fa-ticket-alt',
                color: 'warning'
            },
            {
                id: 'errors-24h',
                title: 'Erreurs (24h)',
                value: stats.errors24h || 0,
                change: '-5%',
                changeType: 'positive',
                icon: 'fas fa-exclamation-triangle',
                color: 'danger'
            }
        ];

        return cards.map(card => `
            <div class="stat-card ${card.color}" id="stat-${card.id}">
                <div class="stat-icon">
                    <i class="${card.icon}"></i>
                </div>
                <div class="stat-content">
                    <h3 class="stat-value" data-value="${card.value}">
                        ${card.value}
                    </h3>
                    <p class="stat-title">${card.title}</p>
                    <span class="stat-change ${card.changeType}">
                        ${card.change}
                    </span>
                </div>
                <div class="stat-trend">
                    <canvas id="trend-${card.id}" width="60" height="30"></canvas>
                </div>
            </div>
        `).join('');
    }

    /**
     * 🎛️ Widgets du dashboard
     */
    renderWidgets() {
        return `
            <!-- Graphique d'activité -->
            <div class="widget large" id="activity-widget">
                <div class="widget-header">
                    <h3>
                        <i class="fas fa-chart-line"></i>
                        Activité des Factures
                    </h3>
                    <div class="widget-actions">
                        <button class="btn-icon" onclick="dashboardModule.exportChart('activity')" 
                                title="Exporter">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="btn-icon" onclick="dashboardModule.navigateTo('dashboard', 'analytics')" 
                                title="Voir détails">
                            <i class="fas fa-expand"></i>
                        </button>
                    </div>
                </div>
                <div class="widget-content">
                    <canvas id="activity-chart" height="200"></canvas>
                </div>
            </div>

            <!-- Métriques système -->
            <div class="widget medium" id="metrics-widget">
                <div class="widget-header">
                    <h3>
                        <i class="fas fa-tachometer-alt"></i>
                        Métriques Système
                    </h3>
                </div>
                <div class="widget-content">
                    ${this.renderSystemMetrics()}
                </div>
            </div>

            <!-- Statut des services -->
            <div class="widget medium" id="services-widget">
                <div class="widget-header">
                    <h3>
                        <i class="fas fa-heartbeat"></i>
                        Statut des Services
                    </h3>
                    <div class="widget-actions">
                        <button class="btn-icon" onclick="dashboardModule.refreshServiceStatus()" 
                                title="Actualiser">
                            <i class="fas fa-sync"></i>
                        </button>
                    </div>
                </div>
                <div class="widget-content">
                    ${this.renderServicesStatus()}
                </div>
            </div>
        `;
    }
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-chart-pie"></i>
                    Dashboard FNE Manager
                </h1>
                <p class="page-subtitle">Vue d'ensemble de votre système de facturation électronique</p>
                <div class="breadcrumb">
                    <span>Accueil</span>
                    <span class="separator">/</span>
                    <span>Dashboard</span>
                </div>
            </div>

            <!-- Actions Rapides -->
            <div class="quick-actions-bar">
                <button class="action-btn primary" onclick="app.loadModule('facturation', 'invoice')">
                    <i class="fas fa-plus-circle"></i>
                    Nouvelle Facture
                </button>
                <button class="action-btn success" onclick="app.loadModule('facturation', 'refund')">
                    <i class="fas fa-undo"></i>
                    Créer Avoir
                </button>
                <button class="action-btn info" onclick="app.loadModule('facturation', 'history')">
                    <i class="fas fa-history"></i>
                    Historique
                </button>
                <button class="action-btn warning" onclick="dashboardModule.refresh()">
                    <i class="fas fa-sync-alt"></i>
                    Actualiser
                </button>
            </div>

            <!-- Statistiques -->
            <div class="stats-grid">
                <div class="stat-card success">
                    <div class="stat-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-signed">${this.data.stats.signed || 0}</h3>
                        <p>Factures Signées</p>
                        <span class="stat-change positive">+${this.data.stats.signedChange || 0}%</span>
                    </div>
                </div>

                <div class="stat-card info">
                    <div class="stat-icon">
                        <i class="fas fa-undo"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-refunds">${this.data.stats.refundRate || 0}%</h3>
                        <p>Taux de Remboursement</p>
                        <span class="stat-change ${(this.data.stats.refundChange || 0) > 0 ? 'negative' : 'positive'}">
                            ${this.data.stats.refundChange || 0}%
                        </span>
                    </div>
                </div>

                <div class="stat-card warning">
                    <div class="stat-icon">
                        <i class="fas fa-ticket-alt"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-tickets">${this.data.stats.remainingTickets || 0}</h3>
                        <p>Tickets Restants</p>
                        <span class="stat-change neutral">Mensuel</span>
                    </div>
                </div>

                <div class="stat-card danger">
                    <div class="stat-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-errors">${this.data.stats.errors24h || 0}</h3>
                        <p>Erreurs (24h)</p>
                        <span class="stat-change ${(this.data.stats.errorsChange || 0) > 0 ? 'negative' : 'positive'}">
                            ${this.data.stats.errorsChange || 0}%
                        </span>
                    </div>
                </div>
            </div>

            <!-- Contenu Principal -->
            <div class="dashboard-grid">
                <!-- Graphique d'Activité -->
                <div class="widget large">
                    <div class="widget-header">
                        <h3><i class="fas fa-chart-line"></i> Activité Récente</h3>
                        <div class="widget-actions">
                            <button class="btn-icon" onclick="dashboardModule.exportChart()" title="Exporter">
                                <i class="fas fa-download"></i>
                            </button>
                            <button class="btn-icon" onclick="app.loadModule('dashboard', 'analytics')" title="Voir détails">
                                <i class="fas fa-expand"></i>
                            </button>
                        </div>
                    </div>
                    <div class="widget-content">
                        <canvas id="activity-chart" style="height: 200px;"></canvas>
                    </div>
                </div>

                <!-- Statut Système -->
                <div class="widget">
                    <div class="widget-header">
                        <h3><i class="fas fa-heartbeat"></i> Statut Système</h3>
                        <div class="widget-actions">
                            <button class="btn-icon" onclick="dashboardModule.checkSystemStatus()" title="Vérifier">
                                <i class="fas fa-sync"></i>
                            </button>
                        </div>
                    </div>
                    <div class="widget-content">
                        <div class="system-status">
                            <div class="status-item">
                                <span class="status-dot ${this.getStatusClass('server')}"></span>
                                <span>Serveur: ${this.data.systemStatus.server || 'En ligne'}</span>
                                <span class="status-time">${this.getUptime()}</span>
                            </div>
                            <div class="status-item">
                                <span class="status-dot ${this.getStatusClass('database')}"></span>
                                <span>Base de données: ${this.data.systemStatus.database || 'Connectée'}</span>
                                <span class="status-time">${this.getResponseTime('db')}ms</span>
                            </div>
                            <div class="status-item">
                                <span class="status-dot ${this.getStatusClass('fne')}"></span>
                                <span>API FNE: ${this.data.systemStatus.fne || 'Accessible'}</span>
                                <span class="status-time">${this.getResponseTime('fne')}ms</span>
                            </div>
                            <div class="status-item">
                                <span class="status-dot ${this.getStatusClass('storage')}"></span>
                                <span>Stockage: ${this.data.systemStatus.storage || '85% libre'}</span>
                                <span class="status-time">2.1 GB</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Activités Récentes -->
                <div class="widget">
                    <div class="widget-header">
                        <h3><i class="fas fa-list"></i> Dernières Activités</h3>
                        <div class="widget-actions">
                            <button class="btn-icon" onclick="app.loadModule('monitoring', 'logs')" title="Voir tous les logs">
                                <i class="fas fa-external-link-alt"></i>
                            </button>
                        </div>
                    </div>
                    <div class="widget-content">
                        <div class="activity-list" id="activity-list">
                            ${this.renderActivityList()}
                        </div>
                    </div>
                </div>

                <!-- Métriques Rapides -->
                <div class="widget">
                    <div class="widget-header">
                        <h3><i class="fas fa-tachometer-alt"></i> Métriques</h3>
                    </div>
                    <div class="widget-content">
                        <div class="metrics-list">
                            <div class="metric-item">
                                <span class="metric-label">CPU</span>
                                <div class="metric-bar">
                                    <div class="metric-fill" style="width: ${this.data.stats.cpu || 15}%"></div>
                                </div>
                                <span class="metric-value">${this.data.stats.cpu || 15}%</span>
                            </div>
                            <div class="metric-item">
                                <span class="metric-label">RAM</span>
                                <div class="metric-bar">
                                    <div class="metric-fill" style="width: ${this.data.stats.memory || 45}%"></div>
                                </div>
                                <span class="metric-value">${this.data.stats.memory || 45}%</span>
                            </div>
                            <div class="metric-item">
                                <span class="metric-label">Réseau</span>
                                <div class="metric-bar">
                                    <div class="metric-fill" style="width: ${this.data.stats.network || 30}%"></div>
                                </div>
                                <span class="metric-value">${this.data.stats.network || 30}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Rendu de la page d'analytics
     */
    renderAnalytics() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-chart-bar"></i>
                    Analytics Avancées
                </h1>
                <p class="page-subtitle">Analyse détaillée des performances</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Analytics</span>
                </div>
            </div>

            <div class="analytics-container">
                <div class="charts-grid">
                    <div class="chart-widget">
                        <h3>Évolution des Factures</h3>
                        <canvas id="invoices-chart"></canvas>
                    </div>
                    <div class="chart-widget">
                        <h3>Répartition par Type</h3>
                        <canvas id="types-chart"></canvas>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Rendu de la page de rapports
     */
    renderReports() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-file-chart-line"></i>
                    Rapports
                </h1>
                <p class="page-subtitle">Génération et consultation des rapports</p>
            </div>

            <div class="reports-container">
                <p>Module de rapports en développement...</p>
            </div>
        `;
    }

    /**
     * Rendu de la liste d'activités
     */
    renderActivityList() {
        if (!this.data.activities.length) {
            return `
                <div class="activity-item">
                    <i class="fas fa-info-circle text-info"></i>
                    <span>Application initialisée</span>
                    <small>Il y a quelques instants</small>
                </div>
            `;
        }

        return this.data.activities.map(activity => `
            <div class="activity-item">
                <i class="fas ${activity.icon} text-${activity.type}"></i>
                <span>${activity.message}</span>
                <small>${this.formatTimeAgo(activity.timestamp)}</small>
            </div>
        `).join('');
    }

    /**
     * Post-rendu : initialiser les graphiques et interactions
     */
    async afterRender(page = null) {
        if (page === 'analytics') {
            this.initAdvancedCharts();
        } else {
            this.initDashboardCharts();
        }
        
        this.initMetricsAnimations();
    }

    /**
     * Chargement des données
     */
    async loadData() {
        try {
            // Charger les statistiques
            const stats = await this.loadStats();
            const activities = await this.loadActivities();
            const systemStatus = await this.loadSystemStatus();

            this.data = {
                stats,
                activities,
                systemStatus
            };

        } catch (error) {
            console.error('Erreur lors du chargement des données dashboard:', error);
            // Utiliser des données par défaut
            this.data = this.getDefaultData();
        }
    }

    /**
     * Chargement des statistiques
     */
    async loadStats() {
        try {
            const response = await app.api.get('/dashboard/stats');
            return response;
        } catch (error) {
            return {
                signed: 127,
                signedChange: 12,
                refundRate: 2.1,
                refundChange: -0.5,
                remainingTickets: 873,
                errors24h: 0,
                errorsChange: -100,
                cpu: 15,
                memory: 45,
                network: 30
            };
        }
    }

    /**
     * Chargement des activités
     */
    async loadActivities() {
        try {
            const response = await app.api.get('/dashboard/activities');
            return response;
        } catch (error) {
            return [
                {
                    icon: 'fa-check-circle',
                    type: 'success',
                    message: 'Facture #2025-001 signée avec succès',
                    timestamp: new Date(Date.now() - 300000)
                },
                {
                    icon: 'fa-upload',
                    type: 'info',
                    message: 'Synchronisation avec l\'API FNE terminée',
                    timestamp: new Date(Date.now() - 600000)
                }
            ];
        }
    }

    /**
     * Chargement du statut système
     */
    async loadSystemStatus() {
        try {
            const response = await app.api.get('/system/status');
            return response;
        } catch (error) {
            return {
                server: 'En ligne',
                database: 'Connectée',
                fne: 'Accessible',
                storage: '85% libre'
            };
        }
    }

    /**
     * Initialisation des graphiques du dashboard
     */
    initDashboardCharts() {
        // Ici on intégrerait Chart.js ou une autre librairie
        console.log('📈 Initialisation des graphiques dashboard');
    }

    /**
     * Initialisation des graphiques avancés
     */
    initAdvancedCharts() {
        console.log('📊 Initialisation des graphiques analytics');
    }

    /**
     * Animation des métriques
     */
    initMetricsAnimations() {
        const metricBars = document.querySelectorAll('.metric-fill');
        metricBars.forEach((bar, index) => {
            setTimeout(() => {
                bar.style.transition = 'width 1s ease-out';
                bar.style.width = bar.style.width; // Trigger animation
            }, index * 200);
        });
    }

    /**
     * Utilitaires
     */
    getStatusClass(service) {
        const status = this.data.systemStatus[service];
        if (status === 'En ligne' || status === 'Connectée' || status === 'Accessible') {
            return 'online';
        }
        return 'offline';
    }

    getUptime() {
        const uptimeMs = Date.now() - (new Date().setHours(0, 0, 0, 0));
        const hours = Math.floor(uptimeMs / (1000 * 60 * 60));
        const minutes = Math.floor((uptimeMs % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    }

    getResponseTime(service) {
        const times = { db: 12, fne: 45, api: 23 };
        return times[service] || 0;
    }

    formatTimeAgo(timestamp) {
        const now = new Date();
        const diff = now - new Date(timestamp);
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 1) return 'À l\'instant';
        if (minutes < 60) return `Il y a ${minutes} min`;
        
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `Il y a ${hours}h`;
        
        const days = Math.floor(hours / 24);
        return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    }

    getDefaultData() {
        return {
            stats: {
                signed: 0,
                signedChange: 0,
                refundRate: 0,
                refundChange: 0,
                remainingTickets: 500,
                errors24h: 0,
                errorsChange: 0,
                cpu: 15,
                memory: 45,
                network: 30
            },
            activities: [],
            systemStatus: {
                server: 'En ligne',
                database: 'Connectée',
                fne: 'Accessible',
                storage: '85% libre'
            }
        };
    }

    /**
     * Actions publiques
     */
    async refresh() {
        app.showLoading('Actualisation du dashboard...');
        await this.loadData();
        await app.renderPage('dashboard');
        app.hideLoading();
        app.showNotification('Dashboard actualisé', 'success');
    }

    async checkSystemStatus() {
        app.showLoading('Vérification du système...');
        this.data.systemStatus = await this.loadSystemStatus();
        await app.renderPage('dashboard');
        app.hideLoading();
        app.showNotification('Statut système vérifié', 'success');
    }

    exportChart() {
        app.showNotification('Export en cours de développement', 'info');
    }

    /**
     * Actualisation automatique
     */
    startAutoRefresh() {
        this.refreshInterval = setInterval(() => {
            this.loadData().then(() => {
                // Mise à jour silencieuse des données affichées
                this.updateDisplayedStats();
            });
        }, 30000); // Toutes les 30 secondes
    }

    updateDisplayedStats() {
        const elements = {
            'stats-signed': this.data.stats.signed,
            'stats-refunds': this.data.stats.refundRate + '%',
            'stats-tickets': this.data.stats.remainingTickets,
            'stats-errors': this.data.stats.errors24h
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
    }

    /**
     * Nettoyage du module
     */
    async destroy() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
        console.log('🗑️ Dashboard Module - Nettoyé');
    }
}

// Enregistrement du module
const dashboardModule = new DashboardModule();
if (window.app) {
    window.app.registerModule('dashboard', dashboardModule);
} else {
    // Si l'app n'est pas encore prête, attendre
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('dashboard', dashboardModule);
            }
        }, 100);
    });
}

console.log('📊 Dashboard Module - Chargé');
