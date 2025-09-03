// === FNE Management System - Enhanced Pages ===

// Ensure app is ready before extending
(function() {
    'use strict';

    // Wait for FNEApp to be available
    function waitForApp(callback) {
        if (window.FNEApp && window.FNEApp.prototype) {
            callback();
        } else {
            setTimeout(() => waitForApp(callback), 50);
        }
    }

    waitForApp(() => {
        // Extend the FNEApp class with new page functionality
        Object.assign(FNEApp.prototype, {

            // === Dashboard Page ===
            renderDashboard() {
                return `
                    <div class="page-header">
                        <h1 class="page-title">
                            <i class="fas fa-chart-pie"></i>
                            Dashboard FNE Manager
                        </h1>
                        <p class="page-subtitle">Vue d'ensemble de votre système de facturation électronique</p>
                        <div class="breadcrumb">
                            <a href="#dashboard">Accueil</a>
                            <span class="separator">/</span>
                            <span>Dashboard</span>
                        </div>
                    </div>

                    <!-- Quick Actions -->
                    <div class="quick-actions-bar">
                        <button class="action-btn primary" onclick="showPage('invoice')">
                            <i class="fas fa-plus-circle"></i>
                            Nouvelle Facture
                        </button>
                        <button class="action-btn success" onclick="showPage('refund')">
                            <i class="fas fa-undo"></i>
                            Créer Avoir
                        </button>
                        <button class="action-btn info" onclick="showPage('history')">
                            <i class="fas fa-history"></i>
                            Historique
                        </button>
                        <button class="action-btn warning" onclick="refreshDashboard()">
                            <i class="fas fa-sync-alt"></i>
                            Actualiser
                        </button>
                    </div>

                    <!-- Stats Grid -->
                    <div class="stats-grid">
                        <div class="stat-card success">
                            <div class="stat-icon">
                                <i class="fas fa-check-circle"></i>
                            </div>
                            <div class="stat-content">
                                <h3 id="stats-signed">0</h3>
                                <p>Factures Signées</p>
                        <div class="stat-trend up">
                            <i class="fas fa-arrow-up"></i> +12% ce mois
                        </div>
                    </div>
                </div>

                <div class="stat-card info">
                    <div class="stat-icon">
                        <i class="fas fa-euro-sign"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-amount">0 FCFA</h3>
                        <p>Chiffre d'Affaires</p>
                        <div class="stat-trend up">
                            <i class="fas fa-arrow-up"></i> +8% ce mois
                        </div>
                    </div>
                </div>

                <div class="stat-card warning">
                    <div class="stat-icon">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-pending">0</h3>
                        <p>En Attente</p>
                        <div class="stat-trend">
                            <i class="fas fa-minus"></i> Stable
                        </div>
                    </div>
                </div>

                <div class="stat-card danger">
                    <div class="stat-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-content">
                        <h3 id="stats-errors">0</h3>
                        <p>Erreurs Système</p>
                        <div class="stat-trend down">
                            <i class="fas fa-arrow-down"></i> -5% ce mois
                        </div>
                    </div>
                </div>
            </div>

            <!-- Dashboard Widgets -->
            <div class="dashboard-grid">
                <!-- Recent Activity -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="fas fa-clock"></i>
                            Activité Récente
                        </h3>
                    </div>
                    <div class="card-body">
                        <div class="activity-list" id="recent-activity">
                            <div class="activity-item">
                                <div class="activity-icon success">
                                    <i class="fas fa-check"></i>
                                </div>
                                <div class="activity-content">
                                    <p><strong>Facture #FNE-2025-001</strong> signée avec succès</p>
                                    <small>Il y a 5 minutes</small>
                                </div>
                            </div>
                            <div class="activity-item">
                                <div class="activity-icon info">
                                    <i class="fas fa-user-plus"></i>
                                </div>
                                <div class="activity-content">
                                    <p><strong>Nouvelle entreprise</strong> ajoutée au système</p>
                                    <small>Il y a 15 minutes</small>
                                </div>
                            </div>
                            <div class="activity-item">
                                <div class="activity-icon warning">
                                    <i class="fas fa-exclamation-triangle"></i>
                                </div>
                                <div class="activity-content">
                                    <p><strong>Tentative de signature</strong> échouée - API Key invalide</p>
                                    <small>Il y a 1 heure</small>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card-footer">
                        <a href="#logs" onclick="app.showPage('logs')" class="btn btn-link">
                            Voir tous les logs <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>

                <!-- System Health -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="fas fa-heartbeat"></i>
                            Santé du Système
                        </h3>
                    </div>
                    <div class="card-body">
                        <div class="health-indicators">
                            <div class="health-item">
                                <div class="health-label">Serveur FNE</div>
                                <div class="health-status online">
                                    <span class="status-dot"></span>
                                    En ligne
                                </div>
                            </div>
                            <div class="health-item">
                                <div class="health-label">Base de Données</div>
                                <div class="health-status online">
                                    <span class="status-dot"></span>
                                    Connectée
                                </div>
                            </div>
                            <div class="health-item">
                                <div class="health-label">API FNE DGI</div>
                                <div class="health-status online" id="fne-api-status">
                                    <span class="status-dot"></span>
                                    Disponible
                                </div>
                            </div>
                            <div class="health-item">
                                <div class="health-label">Espace Disque</div>
                                <div class="health-status warning">
                                    <span class="status-dot"></span>
                                    78% utilisé
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card-footer">
                        <a href="#monitoring" onclick="app.showPage('monitoring')" class="btn btn-link">
                            Monitoring complet <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>

                <!-- Quick Stats Chart -->
                <div class="card full-width">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="fas fa-chart-line"></i>
                            Évolution des Signatures (7 derniers jours)
                        </h3>
                    </div>
                    <div class="card-body">
                        <canvas id="signatures-chart" height="100"></canvas>
                    </div>
                </div>

                <!-- Environment Status -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="fas fa-server"></i>
                            Environnements FNE
                        </h3>
                    </div>
                    <div class="card-body">
                        <div class="env-list" id="environments-list">
                            <!-- Environments will be loaded here -->
                        </div>
                    </div>
                    <div class="card-footer">
                        <a href="#config" onclick="app.showPage('config')" class="btn btn-link">
                            Gérer les environnements <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>

                <!-- Recent Invoices -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="fas fa-file-invoice"></i>
                            Dernières Factures
                        </h3>
                    </div>
                    <div class="card-body">
                        <div class="invoice-list" id="recent-invoices">
                            <!-- Recent invoices will be loaded here -->
                        </div>
                    </div>
                    <div class="card-footer">
                        <a href="#history" onclick="app.showPage('history')" class="btn btn-link">
                            Voir l'historique complet <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
            </div>
        `;
    },

    // === Companies Management Page ===
    renderCompanies() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-building"></i>
                    Gestion des Entreprises
                </h1>
                <p class="page-subtitle">Gérez les entreprises clientes et leurs informations fiscales</p>
            </div>

            <div class="toolbar">
                <div class="toolbar-left">
                    <div class="search-container">
                        <i class="fas fa-search"></i>
                        <input type="text" placeholder="Rechercher une entreprise..." id="company-search">
                    </div>
                    <select id="company-filter" class="form-select">
                        <option value="">Toutes les entreprises</option>
                        <option value="active">Actives</option>
                        <option value="inactive">Inactives</option>
                    </select>
                </div>
                <div class="toolbar-right">
                    <button class="btn btn-primary" onclick="app.showAddCompanyModal()">
                        <i class="fas fa-plus"></i>
                        Nouvelle Entreprise
                    </button>
                    <button class="btn btn-outline-secondary" onclick="app.exportCompanies()">
                        <i class="fas fa-download"></i>
                        Exporter
                    </button>
                </div>
            </div>

            <div class="card">
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table" id="companies-table">
                            <thead>
                                <tr>
                                    <th>NCC</th>
                                    <th>Nom de l'entreprise</th>
                                    <th>Email</th>
                                    <th>Téléphone</th>
                                    <th>Ville</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="companies-tbody">
                                <!-- Companies will be loaded here -->
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    // === Points of Sale Management Page ===
    renderPointsOfSale() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-store"></i>
                    Points de Vente
                </h1>
                <p class="page-subtitle">Gérez les points de vente de vos entreprises</p>
            </div>

            <div class="toolbar">
                <div class="toolbar-left">
                    <div class="search-container">
                        <i class="fas fa-search"></i>
                        <input type="text" placeholder="Rechercher un point de vente..." id="pos-search">
                    </div>
                    <select id="company-filter-pos" class="form-select">
                        <option value="">Toutes les entreprises</option>
                    </select>
                </div>
                <div class="toolbar-right">
                    <button class="btn btn-primary" onclick="app.showAddPOSModal()">
                        <i class="fas fa-plus"></i>
                        Nouveau Point de Vente
                    </button>
                </div>
            </div>

            <div class="card">
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table" id="pos-table">
                            <thead>
                                <tr>
                                    <th>Nom</th>
                                    <th>Entreprise</th>
                                    <th>Adresse</th>
                                    <th>Téléphone</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="pos-tbody">
                                <!-- Points of sale will be loaded here -->
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    // === System Monitoring Page ===
    renderMonitoring() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-heartbeat"></i>
                    Monitoring Système
                </h1>
                <p class="page-subtitle">Surveillance en temps réel de l'infrastructure FNE</p>
            </div>

            <div class="monitoring-grid">
                <!-- System Overview -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="fas fa-server"></i>
                            Vue d'ensemble Système
                        </h3>
                    </div>
                    <div class="card-body">
                        <div class="system-metrics">
                            <div class="metric">
                                <div class="metric-label">CPU</div>
                                <div class="metric-value">
                                    <div class="progress">
                                        <div class="progress-bar" style="width: 35%">35%</div>
                                    </div>
                                </div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">RAM</div>
                                <div class="metric-value">
                                    <div class="progress">
                                        <div class="progress-bar warning" style="width: 68%">68%</div>
                                    </div>
                                </div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Disque</div>
                                <div class="metric-value">
                                    <div class="progress">
                                        <div class="progress-bar danger" style="width: 82%">82%</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- API Response Times -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="fas fa-clock"></i>
                            Temps de Réponse API
                        </h3>
                    </div>
                    <div class="card-body">
                        <canvas id="response-times-chart" height="200"></canvas>
                    </div>
                </div>

                <!-- Error Logs -->
                <div class="card full-width">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="fas fa-exclamation-triangle"></i>
                            Logs d'Erreurs Récents
                        </h3>
                    </div>
                    <div class="card-body">
                        <div class="logs-container" id="error-logs">
                            <!-- Error logs will be loaded here -->
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // === Load Dashboard Data ===
    async loadDashboardData() {
        try {
            // Load system stats
            const statsResponse = await fetch('/api/stats');
            if (statsResponse.ok) {
                const stats = await statsResponse.json();
                this.updateDashboardStats(stats);
            }

            // Load recent activity
            const activityResponse = await fetch('/api/activity?limit=5');
            if (activityResponse.ok) {
                const activity = await activityResponse.json();
                this.updateRecentActivity(activity);
            }

            // Load environments
            const envResponse = await fetch('/api/environments');
            if (envResponse.ok) {
                const environments = await envResponse.json();
                this.updateEnvironmentsList(environments);
            }

            // Check FNE API status
            this.checkFNEApiStatus();

        } catch (error) {
            console.error('Erreur lors du chargement des données dashboard:', error);
            this.showNotification('Erreur lors du chargement des données', 'error');
        }
    },

    updateDashboardStats(stats) {
        const elements = {
            'stats-signed': stats.invoices_signed || 0,
            'stats-amount': (stats.total_amount || 0).toLocaleString('fr-FR') + ' FCFA',
            'stats-pending': stats.invoices_pending || 0,
            'stats-errors': stats.system_errors || 0
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    },

    updateRecentActivity(activities) {
        const container = document.getElementById('recent-activity');
        if (!container || !activities.length) return;

        container.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.level}">
                    <i class="fas ${this.getActivityIcon(activity.action)}"></i>
                </div>
                <div class="activity-content">
                    <p><strong>${activity.action}</strong> ${activity.message}</p>
                    <small>${this.formatTimeAgo(activity.createdAt)}</small>
                </div>
            </div>
        `).join('');
    },

    getActivityIcon(action) {
        const icons = {
            'invoice_signed': 'fa-check',
            'company_created': 'fa-user-plus',
            'error': 'fa-exclamation-triangle',
            'login': 'fa-sign-in-alt',
            'logout': 'fa-sign-out-alt'
        };
        return icons[action] || 'fa-info';
    },

    formatTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffDays > 0) return `Il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
        if (diffHours > 0) return `Il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
        if (diffMins > 0) return `Il y a ${diffMins} minute${diffMins > 1 ? 's' : ''}`;
        return 'À l\'instant';
    },

    async checkFNEApiStatus() {
        try {
            const response = await fetch('/health');
            const statusElement = document.getElementById('fne-api-status');
            
            if (response.ok) {
                statusElement.className = 'health-status online';
                statusElement.innerHTML = '<span class="status-dot"></span> Disponible';
            } else {
                statusElement.className = 'health-status offline';
                statusElement.innerHTML = '<span class="status-dot"></span> Indisponible';
            }
        } catch (error) {
            const statusElement = document.getElementById('fne-api-status');
            statusElement.className = 'health-status offline';
            statusElement.innerHTML = '<span class="status-dot"></span> Erreur de connexion';
        }
    },

    // === Utility Functions ===
    showAddCompanyModal() {
        // Implementation for add company modal
        this.showNotification('Fonctionnalité en développement', 'info');
    },

    showAddPOSModal() {
        // Implementation for add POS modal
        this.showNotification('Fonctionnalité en développement', 'info');
    },

    exportCompanies() {
        // Implementation for export functionality
        this.showNotification('Export en cours...', 'info');
    },

    refreshDashboard() {
        this.showLoading();
        this.loadDashboardData().finally(() => {
            this.hideLoading();
            this.showNotification('Dashboard actualisé', 'success');
        });
    }

        }); // End of Object.assign

    }); // End of waitForApp

})(); // End of IIFE
