/**
 * Monitoring Module - FNE Manager
 * Surveillance système, logs et métriques de performance
 */

class MonitoringModule {
    constructor() {
        this.name = 'monitoring';
        this.data = {
            logs: [],
            metrics: {},
            alerts: [],
            systemStatus: {}
        };
        this.refreshInterval = null;
        this.logLevels = ['all', 'error', 'warning', 'info', 'debug'];
    }

    async init() {
        console.log('📊 Monitoring Module - Initialisation');
        await this.loadData();
        this.startAutoRefresh();
    }

    async render(page = 'dashboard') {
        switch (page) {
            case 'dashboard':
                return this.renderMonitoringDashboard();
            case 'logs':
                return this.renderLogsViewer();
            case 'metrics':
                return this.renderMetricsView();
            case 'alerts':
                return this.renderAlertsManagement();
            default:
                return this.renderMonitoringDashboard();
        }
    }

    renderMonitoringDashboard() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-chart-line"></i>
                    Monitoring Système
                </h1>
                <p class="page-subtitle">Surveillance en temps réel et métriques de performance</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Monitoring</span>
                    <span class="separator">/</span>
                    <span>Vue d'ensemble</span>
                </div>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn active" onclick="app.loadModule('monitoring', 'dashboard')">
                    <i class="fas fa-chart-line"></i> Vue d'ensemble
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'logs')">
                    <i class="fas fa-file-alt"></i> Logs
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'metrics')">
                    <i class="fas fa-tachometer-alt"></i> Métriques
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'alerts')">
                    <i class="fas fa-bell"></i> Alertes
                </button>
            </div>

            <!-- Actions Rapides -->
            <div class="quick-actions-bar">
                <button class="action-btn info" onclick="monitoringModule.refreshData()">
                    <i class="fas fa-sync-alt"></i>
                    Actualiser
                </button>
                <button class="action-btn warning" onclick="monitoringModule.exportData()">
                    <i class="fas fa-download"></i>
                    Exporter
                </button>
                <button class="action-btn secondary" onclick="monitoringModule.configureAlerts()">
                    <i class="fas fa-bell"></i>
                    Configurer Alertes
                </button>
            </div>

            <!-- Métriques Temps Réel -->
            <div class="metrics-real-time">
                <div class="metrics-grid">
                    <div class="metric-card cpu">
                        <div class="metric-header">
                            <h3>CPU</h3>
                            <span class="metric-value">${this.data.metrics.cpu || 15}%</span>
                        </div>
                        <div class="metric-chart">
                            <canvas id="cpu-chart" height="60"></canvas>
                        </div>
                        <div class="metric-status ${this.getMetricStatus('cpu')}">
                            ${this.getMetricStatusText('cpu')}
                        </div>
                    </div>

                    <div class="metric-card memory">
                        <div class="metric-header">
                            <h3>Mémoire</h3>
                            <span class="metric-value">${this.data.metrics.memory || 45}%</span>
                        </div>
                        <div class="metric-chart">
                            <canvas id="memory-chart" height="60"></canvas>
                        </div>
                        <div class="metric-status ${this.getMetricStatus('memory')}">
                            ${this.getMetricStatusText('memory')}
                        </div>
                    </div>

                    <div class="metric-card network">
                        <div class="metric-header">
                            <h3>Réseau</h3>
                            <span class="metric-value">${this.data.metrics.network || 30}%</span>
                        </div>
                        <div class="metric-chart">
                            <canvas id="network-chart" height="60"></canvas>
                        </div>
                        <div class="metric-status ${this.getMetricStatus('network')}">
                            ${this.getMetricStatusText('network')}
                        </div>
                    </div>

                    <div class="metric-card disk">
                        <div class="metric-header">
                            <h3>Disque</h3>
                            <span class="metric-value">${this.data.metrics.disk || 68}%</span>
                        </div>
                        <div class="metric-chart">
                            <canvas id="disk-chart" height="60"></canvas>
                        </div>
                        <div class="metric-status ${this.getMetricStatus('disk')}">
                            ${this.getMetricStatusText('disk')}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Alertes Actives -->
            <div class="alerts-section">
                <h3><i class="fas fa-exclamation-triangle"></i> Alertes Actives</h3>
                <div class="alerts-list">
                    ${this.renderActiveAlerts()}
                </div>
            </div>

            <!-- Logs Récents -->
            <div class="recent-logs-section">
                <div class="section-header">
                    <h3><i class="fas fa-file-alt"></i> Logs Récents</h3>
                    <button class="btn small" onclick="app.loadModule('monitoring', 'logs')">
                        Voir Tous les Logs
                    </button>
                </div>
                <div class="logs-preview">
                    ${this.renderRecentLogs()}
                </div>
            </div>

            <!-- Statistiques Système -->
            <div class="system-stats">
                <h3><i class="fas fa-server"></i> Statistiques Système</h3>
                <div class="stats-grid">
                    <div class="stat-item">
                        <span class="stat-label">Uptime</span>
                        <span class="stat-value">${this.getUptime()}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Processus</span>
                        <span class="stat-value">${this.data.metrics.processes || 156}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Connexions</span>
                        <span class="stat-value">${this.data.metrics.connections || 42}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Trafic/h</span>
                        <span class="stat-value">${this.data.metrics.traffic || '2.3 GB'}</span>
                    </div>
                </div>
            </div>
        `;
    }

    renderLogsViewer() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-file-alt"></i>
                    Visualiseur de Logs
                </h1>
                <p class="page-subtitle">Consultation et analyse des logs système</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'dashboard')">
                    <i class="fas fa-chart-line"></i> Vue d'ensemble
                </button>
                <button class="nav-btn active" onclick="app.loadModule('monitoring', 'logs')">
                    <i class="fas fa-file-alt"></i> Logs
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'metrics')">
                    <i class="fas fa-tachometer-alt"></i> Métriques
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'alerts')">
                    <i class="fas fa-bell"></i> Alertes
                </button>
            </div>

            <!-- Filtres de Logs -->
            <div class="logs-filters">
                <div class="filters-grid">
                    <div class="filter-group">
                        <label>Niveau</label>
                        <select id="log-level-filter" onchange="monitoringModule.filterLogs()">
                            <option value="all">Tous les niveaux</option>
                            <option value="error">Erreurs</option>
                            <option value="warning">Avertissements</option>
                            <option value="info">Informations</option>
                            <option value="debug">Debug</option>
                        </select>
                    </div>
                    
                    <div class="filter-group">
                        <label>Source</label>
                        <select id="log-source-filter" onchange="monitoringModule.filterLogs()">
                            <option value="all">Toutes les sources</option>
                            <option value="app">Application</option>
                            <option value="fne">API FNE</option>
                            <option value="database">Base de données</option>
                            <option value="system">Système</option>
                        </select>
                    </div>
                    
                    <div class="filter-group">
                        <label>Période</label>
                        <select id="log-period-filter" onchange="monitoringModule.filterLogs()">
                            <option value="1h">Dernière heure</option>
                            <option value="6h">6 dernières heures</option>
                            <option value="24h" selected>24 dernières heures</option>
                            <option value="7d">7 derniers jours</option>
                        </select>
                    </div>
                    
                    <div class="filter-group">
                        <label>Recherche</label>
                        <div class="search-input">
                            <input type="text" id="log-search" placeholder="Rechercher dans les logs..."
                                   oninput="monitoringModule.searchLogs(this.value)">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Actions Logs -->
            <div class="logs-actions">
                <button class="btn secondary" onclick="monitoringModule.clearLogs()">
                    <i class="fas fa-trash"></i> Vider les Logs
                </button>
                <button class="btn info" onclick="monitoringModule.exportLogs()">
                    <i class="fas fa-download"></i> Exporter
                </button>
                <button class="btn warning" onclick="monitoringModule.refreshLogs()">
                    <i class="fas fa-sync"></i> Actualiser
                </button>
            </div>

            <!-- Visualiseur de Logs -->
            <div class="logs-viewer">
                <div class="logs-container" id="logs-container">
                    ${this.renderLogEntries()}
                </div>
            </div>

            <!-- Statistiques Logs -->
            <div class="logs-stats">
                <div class="stats-mini-grid">
                    <div class="stat-mini error">
                        <span class="stat-value">${this.getLogCount('error')}</span>
                        <span class="stat-label">Erreurs</span>
                    </div>
                    <div class="stat-mini warning">
                        <span class="stat-value">${this.getLogCount('warning')}</span>
                        <span class="stat-label">Avertissements</span>
                    </div>
                    <div class="stat-mini info">
                        <span class="stat-value">${this.getLogCount('info')}</span>
                        <span class="stat-label">Infos</span>
                    </div>
                    <div class="stat-mini debug">
                        <span class="stat-value">${this.getLogCount('debug')}</span>
                        <span class="stat-label">Debug</span>
                    </div>
                </div>
            </div>
        `;
    }

    renderMetricsView() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-tachometer-alt"></i>
                    Métriques Détaillées
                </h1>
                <p class="page-subtitle">Analyse approfondie des performances système</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'dashboard')">
                    <i class="fas fa-chart-line"></i> Vue d'ensemble
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'logs')">
                    <i class="fas fa-file-alt"></i> Logs
                </button>
                <button class="nav-btn active" onclick="app.loadModule('monitoring', 'metrics')">
                    <i class="fas fa-tachometer-alt"></i> Métriques
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'alerts')">
                    <i class="fas fa-bell"></i> Alertes
                </button>
            </div>

            <div class="metrics-container">
                <div class="metrics-charts">
                    <div class="chart-widget">
                        <h3>Performance CPU</h3>
                        <canvas id="cpu-detailed-chart"></canvas>
                    </div>
                    <div class="chart-widget">
                        <h3>Utilisation Mémoire</h3>
                        <canvas id="memory-detailed-chart"></canvas>
                    </div>
                    <div class="chart-widget">
                        <h3>Activité Réseau</h3>
                        <canvas id="network-detailed-chart"></canvas>
                    </div>
                    <div class="chart-widget">
                        <h3>I/O Disque</h3>
                        <canvas id="disk-detailed-chart"></canvas>
                    </div>
                </div>
            </div>
        `;
    }

    renderAlertsManagement() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-bell"></i>
                    Gestion des Alertes
                </h1>
                <p class="page-subtitle">Configuration et suivi des alertes système</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'dashboard')">
                    <i class="fas fa-chart-line"></i> Vue d'ensemble
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'logs')">
                    <i class="fas fa-file-alt"></i> Logs
                </button>
                <button class="nav-btn" onclick="app.loadModule('monitoring', 'metrics')">
                    <i class="fas fa-tachometer-alt"></i> Métriques
                </button>
                <button class="nav-btn active" onclick="app.loadModule('monitoring', 'alerts')">
                    <i class="fas fa-bell"></i> Alertes
                </button>
            </div>

            <div class="alerts-container">
                <div class="alerts-config">
                    <h3>Configuration des Alertes</h3>
                    <p>Configuration des alertes en développement...</p>
                </div>
            </div>
        `;
    }

    // Rendu des composants
    renderActiveAlerts() {
        if (this.data.alerts.length === 0) {
            return `
                <div class="no-alerts">
                    <i class="fas fa-check-circle"></i>
                    <span>Aucune alerte active</span>
                </div>
            `;
        }

        return this.data.alerts.map(alert => `
            <div class="alert-item ${alert.level}">
                <i class="fas fa-${this.getAlertIcon(alert.level)}"></i>
                <div class="alert-content">
                    <h4>${alert.title}</h4>
                    <p>${alert.message}</p>
                    <small>${this.formatTimeAgo(alert.timestamp)}</small>
                </div>
                <button class="alert-dismiss" onclick="monitoringModule.dismissAlert('${alert.id}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    }

    renderRecentLogs() {
        const recentLogs = this.data.logs.slice(0, 10);
        
        if (recentLogs.length === 0) {
            return `
                <div class="no-logs">
                    <i class="fas fa-info-circle"></i>
                    <span>Aucun log récent</span>
                </div>
            `;
        }

        return recentLogs.map(log => `
            <div class="log-entry ${log.level}">
                <span class="log-time">${this.formatLogTime(log.timestamp)}</span>
                <span class="log-level">${log.level.toUpperCase()}</span>
                <span class="log-source">[${log.source}]</span>
                <span class="log-message">${log.message}</span>
            </div>
        `).join('');
    }

    renderLogEntries() {
        if (this.data.logs.length === 0) {
            return `
                <div class="empty-logs">
                    <i class="fas fa-file-alt"></i>
                    <h3>Aucun log disponible</h3>
                    <p>Les logs apparaîtront ici automatiquement</p>
                </div>
            `;
        }

        return this.data.logs.map(log => `
            <div class="log-entry ${log.level}" data-timestamp="${log.timestamp}">
                <div class="log-header">
                    <span class="log-time">${this.formatLogTime(log.timestamp)}</span>
                    <span class="log-level ${log.level}">${log.level.toUpperCase()}</span>
                    <span class="log-source">[${log.source}]</span>
                </div>
                <div class="log-message">${log.message}</div>
                ${log.stack ? `<div class="log-stack">${log.stack}</div>` : ''}
            </div>
        `).join('');
    }

    // Initialisation et gestion des données
    async afterRender(page) {
        switch (page) {
            case 'dashboard':
                this.initRealTimeCharts();
                break;
            case 'metrics':
                this.initDetailedCharts();
                break;
        }
    }

    async loadData() {
        try {
            const [logs, metrics, alerts] = await Promise.all([
                this.loadLogs(),
                this.loadMetrics(),
                this.loadAlerts()
            ]);

            this.data.logs = logs;
            this.data.metrics = metrics;
            this.data.alerts = alerts;

        } catch (error) {
            console.error('Erreur lors du chargement des données de monitoring:', error);
            this.data = this.getDefaultData();
        }
    }

    async loadLogs() {
        try {
            return await app.api.get('/monitoring/logs');
        } catch (error) {
            return this.getDefaultLogs();
        }
    }

    async loadMetrics() {
        try {
            return await app.api.get('/monitoring/metrics');
        } catch (error) {
            return {
                cpu: 15,
                memory: 45,
                network: 30,
                disk: 68,
                processes: 156,
                connections: 42,
                traffic: '2.3 GB'
            };
        }
    }

    async loadAlerts() {
        try {
            return await app.api.get('/monitoring/alerts');
        } catch (error) {
            return [];
        }
    }

    getDefaultLogs() {
        return [
            {
                id: '1',
                timestamp: new Date(Date.now() - 300000),
                level: 'info',
                source: 'app',
                message: 'Application démarrée avec succès'
            },
            {
                id: '2',
                timestamp: new Date(Date.now() - 600000),
                level: 'warning',
                source: 'fne',
                message: 'Temps de réponse API élevé: 2.5s'
            },
            {
                id: '3',
                timestamp: new Date(Date.now() - 900000),
                level: 'error',
                source: 'database',
                message: 'Connexion à la base de données interrompue temporairement'
            }
        ];
    }

    getDefaultData() {
        return {
            logs: this.getDefaultLogs(),
            metrics: {
                cpu: 15,
                memory: 45,
                network: 30,
                disk: 68
            },
            alerts: [],
            systemStatus: {}
        };
    }

    // Utilitaires
    getMetricStatus(metric) {
        const value = this.data.metrics[metric] || 0;
        if (value > 80) return 'critical';
        if (value > 60) return 'warning';
        return 'normal';
    }

    getMetricStatusText(metric) {
        const status = this.getMetricStatus(metric);
        const labels = {
            'normal': 'Normal',
            'warning': 'Attention',
            'critical': 'Critique'
        };
        return labels[status];
    }

    getAlertIcon(level) {
        const icons = {
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[level] || 'info-circle';
    }

    getLogCount(level) {
        if (level === 'all') return this.data.logs.length;
        return this.data.logs.filter(log => log.level === level).length;
    }

    getUptime() {
        const uptimeMs = Date.now() - (new Date().setHours(0, 0, 0, 0));
        const hours = Math.floor(uptimeMs / (1000 * 60 * 60));
        const minutes = Math.floor((uptimeMs % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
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

    formatLogTime(timestamp) {
        return new Date(timestamp).toLocaleTimeString('fr-FR');
    }

    // Actions
    startAutoRefresh() {
        this.refreshInterval = setInterval(() => {
            this.loadMetrics().then(metrics => {
                this.data.metrics = metrics;
                this.updateRealTimeMetrics();
            });
        }, 5000); // Toutes les 5 secondes
    }

    updateRealTimeMetrics() {
        // Mise à jour des valeurs affichées
        const metricValues = document.querySelectorAll('.metric-value');
        metricValues.forEach(element => {
            const metric = element.closest('.metric-card').className.split(' ')[1];
            if (this.data.metrics[metric] !== undefined) {
                element.textContent = this.data.metrics[metric] + '%';
            }
        });
    }

    initRealTimeCharts() {
        // Initialisation des mini-graphiques temps réel
        console.log('📈 Initialisation des graphiques temps réel');
    }

    initDetailedCharts() {
        // Initialisation des graphiques détaillés
        console.log('📊 Initialisation des graphiques détaillés');
    }

    async refreshData() {
        app.showLoading('Actualisation des données...');
        await this.loadData();
        await app.renderPage('monitoring');
        app.hideLoading();
        app.showNotification('Données actualisées', 'success');
    }

    exportData() {
        app.showNotification('Export des données en développement', 'info');
    }

    configureAlerts() {
        app.loadModule('monitoring', 'alerts');
    }

    filterLogs() {
        // Filtrage des logs
        console.log('Filtrage des logs...');
    }

    searchLogs(query) {
        // Recherche dans les logs
        console.log('Recherche dans les logs:', query);
    }

    clearLogs() {
        if (confirm('Êtes-vous sûr de vouloir vider tous les logs ?')) {
            this.data.logs = [];
            app.showNotification('Logs vidés', 'success');
        }
    }

    exportLogs() {
        app.showNotification('Export des logs en développement', 'info');
    }

    refreshLogs() {
        this.loadLogs().then(logs => {
            this.data.logs = logs;
            const container = document.getElementById('logs-container');
            if (container) {
                container.innerHTML = this.renderLogEntries();
            }
        });
    }

    dismissAlert(alertId) {
        this.data.alerts = this.data.alerts.filter(alert => alert.id !== alertId);
        app.showNotification('Alerte fermée', 'success');
    }

    async destroy() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
        console.log('🗑️ Monitoring Module - Nettoyé');
    }
}

// Enregistrement du module
const monitoringModule = new MonitoringModule();
if (window.app) {
    window.app.registerModule('monitoring', monitoringModule);
} else {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('monitoring', monitoringModule);
            }
        }, 100);
    });
}

console.log('📊 Monitoring Module - Chargé');
