/**
 * 📊 Dashboard Module - Méthodes utilitaires finales
 */

// Continuation des méthodes de la classe DashboardModule

    /**
     * 📊 Actualisation des données
     */
    async refreshData() {
        try {
            this.setState({ isLoading: true });
            
            console.log('🔄 Actualisation des données...');
            
            // Affichage d'un indicateur de chargement
            this.showLoadingIndicator();
            
            // Rechargement des données
            await this.loadInitialData();
            
            // Mise à jour de l'affichage
            this.updateDisplay();
            
            // Masquage de l'indicateur
            this.hideLoadingIndicator();
            
            this.setState({ 
                isLoading: false, 
                lastUpdate: new Date() 
            });
            
            console.log('✅ Données actualisées');
            
            // Notification de succès
            if (window.app && window.app.showToast) {
                window.app.showToast('Données actualisées avec succès', 'success');
            }
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'actualisation:', error);
            this.handleError(error);
        }
    }

    /**
     * 🎚️ Gestion de l'état
     */
    setState(newState) {
        this.state = { ...this.state, ...newState };
        console.log('📊 État mis à jour:', newState);
    }

    /**
     * 🚦 Classe CSS pour le statut
     */
    getStatusClass(status) {
        const statusMap = {
            'online': 'online',
            'offline': 'offline',
            'warning': 'warning',
            'error': 'error'
        };
        return statusMap[status] || 'unknown';
    }

    /**
     * 📝 Texte du statut
     */
    getStatusText(status) {
        const statusTexts = {
            'online': 'En ligne',
            'offline': 'Hors ligne',
            'warning': 'Attention',
            'error': 'Erreur'
        };
        return statusTexts[status] || 'Inconnu';
    }

    /**
     * 🎨 Couleur de tendance
     */
    getTrendColor(type) {
        const colorMap = {
            'invoices-signed': this.config.chartColors.success,
            'success-rate': this.config.chartColors.primary,
            'remaining-tickets': this.config.chartColors.warning,
            'errors-24h': this.config.chartColors.danger
        };
        return colorMap[type] || this.config.chartColors.info;
    }

    /**
     * 📅 Génération de labels de temps
     */
    generateTimeLabels(hours) {
        const labels = [];
        const now = new Date();
        
        for (let i = hours - 1; i >= 0; i--) {
            const time = new Date(now.getTime() - (i * 60 * 60 * 1000));
            labels.push(time.getHours() + 'h');
        }
        
        return labels;
    }

    /**
     * 📈 Génération de données d'activité
     */
    generateActivityData(points) {
        return Array.from({ length: points }, () => 
            Math.floor(Math.random() * 20) + 5
        );
    }

    /**
     * 📊 Génération de données de tendance
     */
    generateTrendData(points, type) {
        const baseValue = type === 'errors-24h' ? 5 : 50;
        const variation = type === 'errors-24h' ? 3 : 20;
        
        return Array.from({ length: points }, () => 
            baseValue + (Math.random() - 0.5) * variation
        );
    }

    /**
     * ⏰ Formatage du temps relatif
     */
    formatTimeAgo(timestamp) {
        const now = new Date();
        const diff = now - new Date(timestamp);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (days > 0) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
        if (hours > 0) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
        if (minutes > 0) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
        return 'À l\'instant';
    }

    /**
     * 🧭 Navigation
     */
    navigateTo(module, page = null, options = {}) {
        if (window.app && window.app.loadModule) {
            console.log(`🧭 Navigation vers: ${module}${page ? '/' + page : ''}`);
            window.app.loadModule(module, page, options);
        } else {
            console.error('❌ Impossible de naviguer: app.loadModule non disponible');
        }
    }

    /**
     * 📊 Mise à jour de l'affichage
     */
    updateDisplay() {
        // Mise à jour des statistiques
        this.updateStatsDisplay();
        
        // Mise à jour des métriques
        this.updateMetricsDisplay();
        
        // Mise à jour des graphiques
        this.updateChartsDisplay();
        
        // Mise à jour du statut
        this.updateStatusDisplay();
    }

    /**
     * 📈 Mise à jour des statistiques
     */
    updateStatsDisplay() {
        const { stats } = this.data;
        
        const updates = {
            'stats-signed': stats.invoicesSigned || 0,
            'stats-success-rate': `${stats.successRate || 0}%`,
            'stats-tickets': stats.remainingTickets || 0,
            'stats-errors': stats.errors24h || 0
        };
        
        Object.entries(updates).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }

    /**
     * 📏 Mise à jour des métriques
     */
    updateMetricsDisplay() {
        const { metrics } = this.data;
        
        // Mise à jour des barres de progression
        const metricBars = document.querySelectorAll('.metric-fill[data-value]');
        metricBars.forEach(bar => {
            const metricType = bar.closest('.metric-item').querySelector('.metric-label').textContent.toLowerCase();
            let value = 0;
            
            switch (metricType) {
                case 'cpu': value = metrics.cpu || 15; break;
                case 'ram': value = metrics.memory || 45; break;
                case 'réseau': value = metrics.network || 30; break;
            }
            
            bar.style.width = `${value}%`;
            bar.dataset.value = value;
        });
    }

    /**
     * 📊 Mise à jour des graphiques
     */
    updateChartsDisplay() {
        // Mise à jour du graphique d'activité principal
        const activityChart = this.state.charts.get('activity');
        if (activityChart) {
            activityChart.data.datasets[0].data = this.generateActivityData(24);
            activityChart.update('none'); // Animation rapide
        }
        
        // Mise à jour des mini graphiques de tendance
        ['invoices-signed', 'success-rate', 'remaining-tickets', 'errors-24h'].forEach(type => {
            const chart = this.state.charts.get(`trend-${type}`);
            if (chart) {
                chart.data.datasets[0].data = this.generateTrendData(7, type);
                chart.update('none');
            }
        });
    }

    /**
     * 🚦 Mise à jour du statut
     */
    updateStatusDisplay() {
        const { systemStatus } = this.data;
        
        Object.entries(systemStatus).forEach(([service, status]) => {
            const indicators = document.querySelectorAll(`.status-indicator.${service} .status-dot`);
            indicators.forEach(indicator => {
                indicator.className = `status-dot ${this.getStatusClass(status)}`;
            });
        });
    }

    /**
     * ⏲️ Démarrage de l'actualisation automatique
     */
    startAutoRefresh() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
        }
        
        this.refreshTimer = setInterval(() => {
            console.log('🔄 Actualisation automatique...');
            this.refreshData();
        }, this.config.refreshInterval);
        
        console.log(`⏲️ Actualisation automatique démarrée (${this.config.refreshInterval / 1000}s)`);
    }

    /**
     * ⏹️ Arrêt de l'actualisation automatique
     */
    stopAutoRefresh() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
            this.refreshTimer = null;
            console.log('⏹️ Actualisation automatique arrêtée');
        }
    }

    /**
     * 🔄 Indicateur de chargement
     */
    showLoadingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'dashboard-loading';
        indicator.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <span>Actualisation en cours...</span>
            </div>
        `;
        indicator.id = 'dashboard-loading';
        
        const content = document.querySelector('.dashboard-content');
        if (content) {
            content.appendChild(indicator);
        }
    }

    /**
     * ❌ Masquage de l'indicateur
     */
    hideLoadingIndicator() {
        const indicator = document.getElementById('dashboard-loading');
        if (indicator) {
            indicator.remove();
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
        
        // Utiliser des données par défaut
        this.loadDefaultData();
    }

    /**
     * 📊 Chargement des données par défaut
     */
    loadDefaultData() {
        this.data = {
            stats: {
                invoicesSigned: 0,
                successRate: 0,
                remainingTickets: 0,
                errors24h: 0,
                totalRevenue: 0,
                monthlyGrowth: 0
            },
            activities: [
                {
                    id: 1,
                    type: 'info',
                    icon: 'fas fa-info-circle',
                    message: 'Système en mode déconnecté',
                    timestamp: new Date()
                }
            ],
            systemStatus: {
                api: 'warning',
                database: 'warning',
                fne: 'warning',
                storage: 'warning'
            },
            metrics: {
                cpu: 0,
                memory: 0,
                network: 0,
                responseTime: 0
            }
        };
        
        console.log('📊 Données par défaut chargées');
    }

    /**
     * 🔄 Nouvelle tentative
     */
    async retry() {
        console.log('🔄 Nouvelle tentative de chargement...');
        await this.init();
        
        // Rechargement de la vue actuelle
        if (window.app && window.app.loadModule) {
            window.app.loadModule('dashboard', this.state.activeView);
        }
    }

    /**
     * 📤 Export de graphique
     */
    exportChart(chartType) {
        const chart = this.state.charts.get(chartType);
        if (chart) {
            const url = chart.toBase64Image();
            const link = document.createElement('a');
            link.download = `dashboard-${chartType}-${new Date().toISOString().split('T')[0]}.png`;
            link.href = url;
            link.click();
            
            console.log(`📤 Graphique ${chartType} exporté`);
        }
    }

    /**
     * 🧹 Nettoyage du module
     */
    async destroy() {
        console.log('🧹 Nettoyage du Dashboard Module...');
        
        // Arrêt de l'actualisation automatique
        this.stopAutoRefresh();
        
        // Destruction des graphiques
        this.state.charts.forEach((chart, key) => {
            chart.destroy();
            console.log(`🗑️ Graphique ${key} détruit`);
        });
        this.state.charts.clear();
        
        // Nettoyage des gestionnaires d'événements
        this.handlers.clear();
        
        // Nettoyage de l'état
        this.state = {
            isLoading: false,
            lastUpdate: null,
            activeView: 'main',
            charts: new Map(),
            widgets: new Map()
        };
        
        console.log('✅ Dashboard Module nettoyé');
    }

// Fin de la classe DashboardModule

// Enregistrement et initialisation du module
const dashboardModule = new DashboardModule();

// Enregistrement auprès de l'application principale
if (window.app) {
    window.app.registerModule('dashboard', dashboardModule);
    console.log('📊 Dashboard Module enregistré');
} else {
    // Attente que l'application soit prête
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('dashboard', dashboardModule);
                console.log('📊 Dashboard Module enregistré (différé)');
            } else {
                console.warn('⚠️ Application principale non trouvée');
            }
        }, 100);
    });
}

// Export pour utilisation externe si nécessaire
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DashboardModule;
}

console.log('📊 Dashboard Module v2.0.0 - Chargé et prêt');
