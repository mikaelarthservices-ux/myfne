/**
 * 📊 Dashboard Module v2.0 - FNE Manager (Refactorisé)
 * Tableau de bord principal avec statistiques et vue d'            <!-- Actions Rapides -->
            <div class="quick-actions-bar">
                <button class="action-btn primary" onclick="navigateToModule('facturation', 'invoice')">
                    <i class="fas fa-plus-circle"></i>
                    Nouvelle Facture
                </button>
                <button class="action-btn success" onclick="navigateToModule('facturation', 'refund')">
                    <i class="fas fa-undo"></i>
                    Créer Avoir
                </button>
                <button class="action-btn info" onclick="navigateToModule('facturation', 'history')">
                    <i class="fas fa-history"></i>
                    Voir l'Historique
                </button>
                <button class="action-btn warning" onclick="navigateToModule('gestion', 'clients')">
                    <i class="fas fa-users"></i>
                    Gestion Clients
                </button>
            </div>ecture modulaire et performante
 */

class DashboardModule {
    constructor() {
        this.name = 'dashboard';
        this.version = '2.0.0';
        
        // Configuration
        this.config = {
            refreshInterval: 30000,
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
                invoicesSigned: 1247,
                successRate: 98.5,
                remainingTickets: 8543,
                errors24h: 3
            },
            activities: [],
            systemStatus: {
                api: 'online',
                database: 'online',
                fne: 'online',
                storage: 'online'
            },
            metrics: {
                cpu: 15,
                memory: 45,
                network: 30,
                responseTime: 125
            }
        };

        this.refreshTimer = null;
        console.log(`📊 Dashboard Module v${this.version} - Initialisé`);
    }

    /**
     * 🚀 Initialisation du module
     */
    async init() {
        try {
            console.log('📊 Dashboard - Démarrage de l\'initialisation...');
            
            await this.loadInitialData();
            this.startAutoRefresh();
            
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
            this.state.activeView = page;
            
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
        return `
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
                        <h3 id="stats-signed">${this.data.stats.invoicesSigned || 0}</h3>
                        <p>Factures Signées</p>
                        <span class="stat-change positive">+12%</span>
                    </div>
                </div>

                <div class="stat-card primary">
                    <div class="stat-icon">
                        <i class="fas fa-percentage"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-success-rate">${this.data.stats.successRate || 0}%</h3>
                        <p>Taux de Réussite</p>
                        <span class="stat-change positive">+2.1%</span>
                    </div>
                </div>

                <div class="stat-card warning">
                    <div class="stat-icon">
                        <i class="fas fa-ticket-alt"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-tickets">${this.data.stats.remainingTickets || 0}</h3>
                        <p>Tickets Restants</p>
                        <span class="stat-change neutral">Stock OK</span>
                    </div>
                </div>

                <div class="stat-card danger">
                    <div class="stat-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-errors">${this.data.stats.errors24h || 0}</h3>
                        <p>Erreurs (24h)</p>
                        <span class="stat-change positive">-5%</span>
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
                    </div>
                    <div class="widget-content">
                        <div class="status-list">
                            <div class="status-item">
                                <span class="status-dot online"></span>
                                <span>API Serveur: En ligne</span>
                                <span class="status-time">125ms</span>
                            </div>
                            <div class="status-item">
                                <span class="status-dot online"></span>
                                <span>Base de données: Accessible</span>
                                <span class="status-time">45ms</span>
                            </div>
                            <div class="status-item">
                                <span class="status-dot online"></span>
                                <span>API FNE: Accessible</span>
                                <span class="status-time">230ms</span>
                            </div>
                            <div class="status-item">
                                <span class="status-dot online"></span>
                                <span>Stockage: 85% libre</span>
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
                                    <div class="metric-fill" style="width: ${this.data.metrics.cpu || 15}%"></div>
                                </div>
                                <span class="metric-value">${this.data.metrics.cpu || 15}%</span>
                            </div>
                            <div class="metric-item">
                                <span class="metric-label">RAM</span>
                                <div class="metric-bar">
                                    <div class="metric-fill" style="width: ${this.data.metrics.memory || 45}%"></div>
                                </div>
                                <span class="metric-value">${this.data.metrics.memory || 45}%</span>
                            </div>
                            <div class="metric-item">
                                <span class="metric-label">Réseau</span>
                                <div class="metric-bar">
                                    <div class="metric-fill" style="width: ${this.data.metrics.network || 30}%"></div>
                                </div>
                                <span class="metric-value">${this.data.metrics.network || 30}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 📊 Rendu de la vue analytiques
     */
    async renderAnalytics(options = {}) {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-chart-line"></i>
                    Analytiques Avancées
                </h1>
                <p class="page-subtitle">Analyse détaillée des performances et tendances</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Analytiques</span>
                </div>
            </div>

            <div class="analytics-content">
                <div class="charts-grid">
                    <div class="chart-widget large">
                        <h3>Évolution des Factures (12 mois)</h3>
                        <canvas id="evolution-chart" height="300"></canvas>
                    </div>
                    
                    <div class="chart-widget medium">
                        <h3>Répartition par Type</h3>
                        <canvas id="types-chart" height="250"></canvas>
                    </div>
                    
                    <div class="chart-widget medium">
                        <h3>Performance Mensuelle</h3>
                        <canvas id="performance-chart" height="250"></canvas>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 📑 Rendu de la vue rapports
     */
    async renderReports(options = {}) {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-chart-bar"></i>
                    Rapports
                </h1>
                <p class="page-subtitle">Génération et consultation des rapports</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Rapports</span>
                </div>
            </div>

            <div class="reports-content">
                <div class="reports-grid">
                    <div class="report-card">
                        <h3>Rapport Mensuel</h3>
                        <p>Synthèse des activités du mois</p>
                        <button class="btn primary">Générer</button>
                    </div>
                    
                    <div class="report-card">
                        <h3>Rapport Trimestriel</h3>
                        <p>Analyse des tendances</p>
                        <button class="btn primary">Générer</button>
                    </div>
                    
                    <div class="report-card">
                        <h3>Rapport Annuel</h3>
                        <p>Bilan complet de l'année</p>
                        <button class="btn primary">Générer</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * ❌ Rendu d'erreur
     */
    renderError(error) {
        return `
            <div class="error-view">
                <div class="error-content">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Erreur de chargement</h3>
                    <p>Une erreur est survenue lors du chargement du dashboard.</p>
                    <p class="error-details">${error.message}</p>
                    <button class="btn primary" onclick="dashboardModule.retry()">
                        <i class="fas fa-redo"></i>
                        Réessayer
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * 📋 Rendu de la liste d'activités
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
     * 🎬 Post-rendu : initialisation des composants interactifs
     */
    async afterRender(page = 'main') {
        try {
            console.log(`📊 Dashboard - Post-rendu pour la vue: ${page}`);
            
            switch (page) {
                case 'analytics':
                    this.initAdvancedCharts();
                    break;
                case 'main':
                default:
                    this.initDashboardCharts();
                    break;
            }
            
            this.initMetricsAnimations();
            
        } catch (error) {
            console.error('❌ Erreur lors du post-rendu:', error);
        }
    }

    /**
     * 📈 Initialisation des graphiques du dashboard
     */
    initDashboardCharts() {
        const canvas = document.getElementById('activity-chart');
        if (canvas && typeof Chart !== 'undefined') {
            const ctx = canvas.getContext('2d');
            
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['6h', '12h', '18h', '24h', '6h', '12h', '18h'],
                    datasets: [{
                        label: 'Factures créées',
                        data: [12, 19, 3, 5, 2, 3, 7],
                        borderColor: this.config.chartColors.primary,
                        backgroundColor: this.config.chartColors.primary + '20',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: { beginAtZero: true }
                    }
                }
            });
            
            console.log('📊 Graphique d\'activité initialisé');
        }
    }

    /**
     * 📊 Initialisation des graphiques avancés
     */
    initAdvancedCharts() {
        console.log('📊 Initialisation des graphiques avancés...');
        // TODO: Implémenter les graphiques avancés
    }

    /**
     * 🎭 Animation des métriques
     */
    initMetricsAnimations() {
        const metricFills = document.querySelectorAll('.metric-fill');
        metricFills.forEach(fill => {
            const width = fill.style.width;
            fill.style.width = '0%';
            
            setTimeout(() => {
                fill.style.transition = 'width 1s ease-in-out';
                fill.style.width = width;
            }, 100);
        });
    }

    /**
     * 📊 Chargement des données initiales
     */
    async loadInitialData() {
        try {
            console.log('📥 Chargement des données initiales...');
            
            // Simulation de chargement de données
            const response = await fetch('/api/dashboard/stats').catch(() => null);
            
            if (response && response.ok) {
                const data = await response.json();
                this.data = { ...this.data, ...data };
            }
            
            // Ajout d'activités de démonstration
            this.data.activities = [
                {
                    id: 1,
                    type: 'success',
                    icon: 'fa-check-circle',
                    message: 'Facture FN001234 signée avec succès',
                    timestamp: new Date(Date.now() - 300000) // 5 minutes ago
                },
                {
                    id: 2,
                    type: 'info',
                    icon: 'fa-file-invoice',
                    message: 'Nouvelle facture créée - FN001235',
                    timestamp: new Date(Date.now() - 900000) // 15 minutes ago
                }
            ];
            
            console.log('✅ Données initiales chargées');
            
        } catch (error) {
            console.error('❌ Erreur lors du chargement des données:', error);
        }
    }

    /**
     * 🔄 Actualisation des données
     */
    async refresh() {
        try {
            console.log('🔄 Actualisation des données...');
            
            await this.loadInitialData();
            
            // Mise à jour de l'affichage si on est sur le dashboard
            if (this.state.activeView === 'main') {
                this.updateStatsDisplay();
            }
            
            if (window.app && window.app.showToast) {
                window.app.showToast('Données actualisées', 'success');
            }
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'actualisation:', error);
            if (window.app && window.app.showToast) {
                window.app.showToast('Erreur lors de l\'actualisation', 'error');
            }
        }
    }

    /**
     * 📊 Mise à jour de l'affichage des statistiques
     */
    updateStatsDisplay() {
        const elements = {
            'stats-signed': this.data.stats.invoicesSigned || 0,
            'stats-success-rate': `${this.data.stats.successRate || 0}%`,
            'stats-tickets': this.data.stats.remainingTickets || 0,
            'stats-errors': this.data.stats.errors24h || 0
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
    }

    /**
     * ⏰ Formatage du temps relatif
     */
    formatTimeAgo(timestamp) {
        const now = new Date();
        const diff = now - new Date(timestamp);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        
        if (hours > 0) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
        if (minutes > 0) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
        return 'À l\'instant';
    }

    /**
     * ⏲️ Démarrage de l'actualisation automatique
     */
    startAutoRefresh() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
        }
        
        this.refreshTimer = setInterval(() => {
            this.refresh();
        }, this.config.refreshInterval);
        
        console.log(`⏲️ Actualisation automatique démarrée (${this.config.refreshInterval / 1000}s)`);
    }

    /**
     * 📤 Export de graphique
     */
    exportChart() {
        console.log('📤 Export du graphique demandé');
        if (window.app && window.app.showToast) {
            window.app.showToast('Fonctionnalité d\'export en développement', 'info');
        }
    }

    /**
     * 🔄 Nouvelle tentative
     */
    async retry() {
        console.log('🔄 Nouvelle tentative...');
        await this.init();
        
        if (window.app && window.app.loadModule) {
            window.app.loadModule('dashboard', this.state.activeView);
        }
    }

    /**
     * ⚠️ Gestion des erreurs
     */
    handleError(error) {
        console.error('❌ Erreur dans le dashboard:', error);
        
        if (window.app && window.app.showToast) {
            window.app.showToast('Erreur lors du chargement des données', 'error');
        }
    }

    /**
     * 🧹 Nettoyage du module
     */
    async destroy() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
        }
        console.log('🗑️ Dashboard Module - Nettoyé');
    }
}

// Enregistrement du module
const dashboardModule = new DashboardModule();
if (window.app) {
    window.app.registerModule('dashboard', dashboardModule);
} else {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('dashboard', dashboardModule);
            }
        }, 100);
    });
}

/**
 * � Dashboard Module v2.0.0 - Module de navigation disponible globalement
 */

console.log('📊 Dashboard Module v2.0.0 - Chargé et prêt');
