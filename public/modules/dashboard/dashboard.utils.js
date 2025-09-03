/**
 * 📊 Dashboard Module - Partie 2: Méthodes utilitaires et gestion des données
 */

// Suite de la classe DashboardModule...

    /**
     * 📊 Rendu de la vue analytiques
     */
    async renderAnalytics(options = {}) {
        return `
            <div class="analytics-view">
                <div class="page-header">
                    <h1 class="page-title">
                        <i class="fas fa-chart-line"></i>
                        Analytiques Avancées
                    </h1>
                    <p class="page-subtitle">
                        Analyse détaillée des performances et tendances
                    </p>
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
            </div>
        `;
    }

    /**
     * 📑 Rendu de la vue rapports
     */
    async renderReports(options = {}) {
        return `
            <div class="reports-view">
                <div class="page-header">
                    <h1 class="page-title">
                        <i class="fas fa-chart-bar"></i>
                        Rapports
                    </h1>
                    <p class="page-subtitle">
                        Génération et consultation des rapports
                    </p>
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
     * 🎬 Post-rendu : initialisation des composants interactifs
     */
    async afterRender(page = 'main') {
        try {
            console.log(`📊 Dashboard - Post-rendu pour la vue: ${page}`);
            
            // Initialisation selon la vue
            switch (page) {
                case 'analytics':
                    await this.initAnalyticsCharts();
                    break;
                case 'reports':
                    await this.initReportsHandlers();
                    break;
                case 'main':
                default:
                    await this.initMainDashboard();
                    break;
            }
            
        } catch (error) {
            console.error('❌ Erreur lors du post-rendu:', error);
        }
    }

    /**
     * 🚀 Initialisation du dashboard principal
     */
    async initMainDashboard() {
        // Initialisation des graphiques
        await this.initCharts();
        
        // Initialisation des gestionnaires d'événements
        this.initEventHandlers();
        
        // Animation des statistiques
        this.animateStats();
        
        // Actualisation des métriques
        this.updateMetrics();
        
        console.log('✅ Dashboard principal initialisé');
    }

    /**
     * 📈 Initialisation des graphiques
     */
    async initCharts() {
        // Graphique d'activité principal
        const activityCtx = document.getElementById('activity-chart');
        if (activityCtx) {
            this.state.charts.set('activity', await this.createActivityChart(activityCtx));
        }

        // Mini graphiques de tendance pour chaque statistique
        const trendCharts = ['invoices-signed', 'success-rate', 'remaining-tickets', 'errors-24h'];
        for (const chartId of trendCharts) {
            const ctx = document.getElementById(`trend-${chartId}`);
            if (ctx) {
                this.state.charts.set(`trend-${chartId}`, await this.createTrendChart(ctx, chartId));
            }
        }
    }

    /**
     * 📊 Création du graphique d'activité
     */
    async createActivityChart(canvas) {
        // Simulation de données d'activité
        const data = {
            labels: this.generateTimeLabels(24), // 24 heures
            datasets: [{
                label: 'Factures créées',
                data: this.generateActivityData(24),
                borderColor: this.config.chartColors.primary,
                backgroundColor: this.config.chartColors.primary + '20',
                tension: 0.4,
                fill: true
            }]
        };

        return new Chart(canvas, {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#f1f3f4'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    /**
     * 📈 Création des mini graphiques de tendance
     */
    async createTrendChart(canvas, type) {
        const data = {
            labels: ['', '', '', '', '', '', ''],
            datasets: [{
                data: this.generateTrendData(7, type),
                borderColor: this.getTrendColor(type),
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.4
            }]
        };

        return new Chart(canvas, {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { display: false },
                    x: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                }
            }
        });
    }

    /**
     * 🎮 Initialisation des gestionnaires d'événements
     */
    initEventHandlers() {
        // Actions rapides
        const quickActions = document.querySelectorAll('[data-action]');
        quickActions.forEach(button => {
            const action = button.dataset.action;
            button.addEventListener('click', () => this.handleQuickAction(action));
        });

        // Actualisation automatique des métriques
        this.startMetricsUpdate();
        
        console.log('🎮 Gestionnaires d\'événements initialisés');
    }

    /**
     * ⚡ Gestion des actions rapides
     */
    handleQuickAction(action) {
        switch (action) {
            case 'new-invoice':
                this.navigateTo('facturation', 'invoice');
                break;
            case 'create-refund':
                this.navigateTo('facturation', 'refund');
                break;
            case 'view-history':
                this.navigateTo('facturation', 'history');
                break;
            case 'refresh-data':
                this.refreshData();
                break;
            default:
                console.warn(`Action non reconnue: ${action}`);
        }
    }

    /**
     * 🎭 Animation des statistiques
     */
    animateStats() {
        const statValues = document.querySelectorAll('.stat-value[data-value]');
        
        statValues.forEach(element => {
            const finalValue = element.dataset.value;
            const isPercentage = finalValue.includes('%');
            const numericValue = parseFloat(finalValue);
            
            if (isNaN(numericValue)) return;
            
            let currentValue = 0;
            const increment = numericValue / 50; // 50 étapes d'animation
            
            const animation = setInterval(() => {
                currentValue += increment;
                
                if (currentValue >= numericValue) {
                    currentValue = numericValue;
                    clearInterval(animation);
                }
                
                element.textContent = isPercentage 
                    ? `${Math.round(currentValue)}%`
                    : Math.round(currentValue).toLocaleString();
                    
            }, this.config.animationDuration / 50);
        });
    }

    /**
     * 📊 Chargement des données initiales
     */
    async loadInitialData() {
        try {
            console.log('📥 Chargement des données initiales...');
            
            // Chargement parallèle des données
            const [stats, activities, systemStatus, metrics] = await Promise.all([
                this.fetchStats(),
                this.fetchActivities(),
                this.fetchSystemStatus(),
                this.fetchMetrics()
            ]);
            
            this.data = {
                stats,
                activities,
                systemStatus,
                metrics
            };
            
            console.log('✅ Données initiales chargées');
            
        } catch (error) {
            console.error('❌ Erreur lors du chargement des données:', error);
            // Utiliser des données par défaut en cas d'erreur
            this.loadDefaultData();
        }
    }

    /**
     * 📈 Récupération des statistiques
     */
    async fetchStats() {
        try {
            const response = await fetch('/api/dashboard/stats');
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.warn('Utilisation des données de démonstration pour les stats');
        }
        
        // Données de démonstration
        return {
            invoicesSigned: 1247,
            successRate: 98.5,
            remainingTickets: 8543,
            errors24h: 3,
            totalRevenue: 284750,
            monthlyGrowth: 12.3
        };
    }

    /**
     * 📋 Récupération des activités
     */
    async fetchActivities() {
        try {
            const response = await fetch('/api/dashboard/activities');
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.warn('Utilisation des données de démonstration pour les activités');
        }
        
        // Données de démonstration
        return [
            {
                id: 1,
                type: 'success',
                icon: 'fas fa-check-circle',
                message: 'Facture FN001234 signée avec succès',
                timestamp: new Date(Date.now() - 300000) // 5 minutes ago
            },
            {
                id: 2,
                type: 'info',
                icon: 'fas fa-file-invoice',
                message: 'Nouvelle facture créée - FN001235',
                timestamp: new Date(Date.now() - 900000) // 15 minutes ago
            },
            {
                id: 3,
                type: 'warning',
                icon: 'fas fa-exclamation-triangle',
                message: 'Attention: Stock de tickets faible',
                timestamp: new Date(Date.now() - 1800000) // 30 minutes ago
            }
        ];
    }

    /**
     * 🔧 Récupération du statut système
     */
    async fetchSystemStatus() {
        try {
            const response = await fetch('/api/dashboard/system-status');
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.warn('Utilisation des données de démonstration pour le statut système');
        }
        
        return {
            api: 'online',
            database: 'online',
            fne: 'online',
            storage: 'online'
        };
    }

    /**
     * 📏 Récupération des métriques
     */
    async fetchMetrics() {
        try {
            const response = await fetch('/api/dashboard/metrics');
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.warn('Utilisation des données de démonstration pour les métriques');
        }
        
        return {
            cpu: 15 + Math.random() * 10,
            memory: 45 + Math.random() * 15,
            network: 30 + Math.random() * 20,
            responseTime: 100 + Math.random() * 50
        };
    }

    // ... (Suite dans le prochain fichier)
}
