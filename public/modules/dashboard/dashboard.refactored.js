/**
 * 📊 Dashboard Module - FNE Manager (Refactorisé)
 * Tableau de bord principal avec statistiques et vue d'ensemble
 * Version: 2.0.0 - Architecture modulaire et performante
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

    /**
     * 📏 Métriques système
     */
    renderSystemMetrics() {
        const { metrics } = this.data;
        
        return `
            <div class="metrics-list">
                <div class="metric-item">
                    <span class="metric-label">CPU</span>
                    <div class="metric-bar">
                        <div class="metric-fill" 
                             style="width: ${metrics.cpu || 15}%"
                             data-value="${metrics.cpu || 15}">
                        </div>
                    </div>
                    <span class="metric-value">${metrics.cpu || 15}%</span>
                </div>
                
                <div class="metric-item">
                    <span class="metric-label">RAM</span>
                    <div class="metric-bar">
                        <div class="metric-fill" 
                             style="width: ${metrics.memory || 45}%"
                             data-value="${metrics.memory || 45}">
                        </div>
                    </div>
                    <span class="metric-value">${metrics.memory || 45}%</span>
                </div>
                
                <div class="metric-item">
                    <span class="metric-label">Réseau</span>
                    <div class="metric-bar">
                        <div class="metric-fill" 
                             style="width: ${metrics.network || 30}%"
                             data-value="${metrics.network || 30}">
                        </div>
                    </div>
                    <span class="metric-value">${metrics.network || 30}%</span>
                </div>
                
                <div class="metric-item">
                    <span class="metric-label">Temps de réponse</span>
                    <div class="metric-value-large">
                        ${metrics.responseTime || 125}ms
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 🔄 Statut des services
     */
    renderServicesStatus() {
        const services = [
            { name: 'API Principale', status: 'online', responseTime: '125ms' },
            { name: 'Service FNE', status: 'online', responseTime: '230ms' },
            { name: 'Base de Données', status: 'online', responseTime: '45ms' },
            { name: 'Stockage', status: 'online', responseTime: '15ms' }
        ];

        return services.map(service => `
            <div class="service-item">
                <div class="service-info">
                    <span class="service-name">${service.name}</span>
                    <span class="service-response">${service.responseTime}</span>
                </div>
                <span class="status-dot ${service.status}"></span>
            </div>
        `).join('');
    }

    /**
     * 📋 Liste des activités
     */
    renderActivitiesList() {
        const { activities } = this.data;
        
        if (!activities.length) {
            return `
                <div class="activities-empty">
                    <i class="fas fa-info-circle"></i>
                    <p>Aucune activité récente</p>
                    <small>Les nouvelles activités apparaîtront ici</small>
                </div>
            `;
        }

        return `
            <div class="activities-list">
                ${activities.slice(0, 10).map(activity => `
                    <div class="activity-item">
                        <div class="activity-icon ${activity.type}">
                            <i class="${activity.icon || 'fas fa-circle'}"></i>
                        </div>
                        <div class="activity-content">
                            <span class="activity-message">${activity.message}</span>
                            <small class="activity-time">
                                ${this.formatTimeAgo(activity.timestamp)}
                            </small>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div class="activities-footer">
                <button class="btn-link" onclick="dashboardModule.navigateTo('monitoring', 'logs')">
                    <i class="fas fa-external-link-alt"></i>
                    Voir tous les logs
                </button>
            </div>
        `;
    }

    // ... (Suite dans le prochain fichier pour éviter la limite de taille)
}
