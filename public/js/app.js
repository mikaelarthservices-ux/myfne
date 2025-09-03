/**
 * FNE MANAGER - INTERFACE D'ADMINISTRATION
 * JavaScript principal pour l'interface d'administration
 */

class FNEAdminApp {
    constructor() {
        this.currentModule = 'dashboard';
        this.currentUser = null;
        this.notifications = [];
        this.apiBaseUrl = '/api';
        
        this.init();
    }

    /**
     * Initialisation de l'application
     */
    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadInitialData();
        this.hideLoadingOverlay();
    }

    /**
     * Vérification de l'authentification
     */
    checkAuthentication() {
        const token = localStorage.getItem('fne_token');
        if (!token) {
            this.redirectToLogin();
            return;
        }

        // Vérifier la validité du token
        this.validateToken(token);
    }

    /**
     * Validation du token d'authentification
     */
    async validateToken(token) {
        try {
            const response = await fetch('/api/auth/verify', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Token invalide');
            }

            const data = await response.json();
            this.currentUser = data.user;
            this.updateUserInfo();
        } catch (error) {
            console.error('Erreur de validation du token:', error);
            this.redirectToLogin();
        }
    }

    /**
     * Redirection vers la page de connexion
     */
    redirectToLogin() {
        localStorage.removeItem('fne_token');
        window.location.href = '/login.html';
    }

    /**
     * Configuration des écouteurs d'événements
     */
    setupEventListeners() {
        // Navigation
        this.setupNavigationEvents();
        
        // Menu utilisateur
        this.setupUserMenuEvents();
        
        // Notifications
        this.setupNotificationEvents();
        
        // Recherche globale
        this.setupSearchEvents();
        
        // Responsive
        this.setupResponsiveEvents();
    }

    /**
     * Configuration de la navigation
     */
    setupNavigationEvents() {
        const navLinks = document.querySelectorAll('.nav-item a[data-page]');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                const module = link.closest('.nav-item').getAttribute('data-module');
                
                this.loadModule(page);
                this.setActiveNavItem(link.closest('.nav-item'));
                this.updateBreadcrumb(module, page);
            });
        });

        // Navigation pour les items sans data-page (comme dashboard)
        const dashboardLink = document.querySelector('.nav-item[data-module="dashboard"] a');
        if (dashboardLink) {
            dashboardLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadModule('dashboard');
                this.setActiveNavItem(dashboardLink.closest('.nav-item'));
                this.updateBreadcrumb('dashboard');
            });
        }
    }

    /**
     * Configuration du menu utilisateur
     */
    setupUserMenuEvents() {
        const userBtn = document.getElementById('user-btn');
        const userDropdown = document.getElementById('user-dropdown');
        const logoutBtn = document.getElementById('logout-btn');

        if (userBtn && userDropdown) {
            userBtn.addEventListener('click', () => {
                userDropdown.classList.toggle('active');
            });

            // Fermer le dropdown en cliquant ailleurs
            document.addEventListener('click', (e) => {
                if (!userBtn.contains(e.target) && !userDropdown.contains(e.target)) {
                    userDropdown.classList.remove('active');
                }
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
    }

    /**
     * Configuration des notifications
     */
    setupNotificationEvents() {
        const notificationBtn = document.getElementById('notification-btn');
        const notificationPanel = document.getElementById('notification-panel');
        const closeNotifications = document.getElementById('close-notifications');

        if (notificationBtn && notificationPanel) {
            notificationBtn.addEventListener('click', () => {
                notificationPanel.classList.toggle('active');
                this.loadNotifications();
            });
        }

        if (closeNotifications) {
            closeNotifications.addEventListener('click', () => {
                notificationPanel.classList.remove('active');
            });
        }
    }

    /**
     * Configuration de la recherche
     */
    setupSearchEvents() {
        const searchInput = document.getElementById('global-search');
        
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.trim();
                if (query.length > 2) {
                    this.performGlobalSearch(query);
                }
            });

            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const query = e.target.value.trim();
                    if (query) {
                        this.performGlobalSearch(query);
                    }
                }
            });
        }
    }

    /**
     * Configuration responsive
     */
    setupResponsiveEvents() {
        // Mobile sidebar toggle
        const mobileToggle = document.getElementById('mobile-toggle');
        const sidebar = document.querySelector('.sidebar');

        if (mobileToggle && sidebar) {
            mobileToggle.addEventListener('click', () => {
                sidebar.classList.toggle('mobile-open');
            });
        }

        // Fermer sidebar mobile en cliquant sur le contenu principal
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && sidebar) {
                if (!sidebar.contains(e.target) && !e.target.closest('#mobile-toggle')) {
                    sidebar.classList.remove('mobile-open');
                }
            }
        });
    }

    /**
     * Chargement d'un module
     */
    async loadModule(moduleName) {
        try {
            this.currentModule = moduleName;
            this.showLoadingState();

            // Charger le contenu du module depuis le dossier pages
            const content = await this.loadPageFromFile(moduleName);
            this.renderModuleContent(content);
            
            this.hideLoadingState();
            this.updatePageInfo(moduleName);
            
        } catch (error) {
            console.error('Erreur lors du chargement du module:', error);
            this.showError('Erreur lors du chargement du module');
        }
    }

    /**
     * Chargement d'une page depuis le dossier pages
     */
    async loadPageFromFile(pageName) {
        try {
            // Déterminer le chemin de la page
            let pagePath;
            
            // Pages principales
            if (pageName === 'dashboard') {
                pagePath = `pages/${pageName}.html`;
            }
            // Pages dans les sous-dossiers
            else if (['factures', 'signature', 'annulation', 'remboursement'].includes(pageName)) {
                pagePath = `pages/facturation/${pageName}.html`;
            }
            else if (['entreprise', 'points-vente', 'utilisateurs', 'parametres'].includes(pageName)) {
                pagePath = `pages/configuration/${pageName}.html`;
            }
            else if (['synchronisation', 'rapports', 'export', 'import'].includes(pageName)) {
                pagePath = `pages/outils/${pageName}.html`;
            }
            else if (['logs', 'performances', 'securite'].includes(pageName)) {
                pagePath = `pages/monitoring/${pageName}.html`;
            }
            else {
                // Page par défaut si non trouvée
                return this.getDefaultModuleContent(pageName);
            }

            const response = await fetch(pagePath);
            if (response.ok) {
                return await response.text();
            } else {
                console.warn(`Page non trouvée: ${pagePath}`);
                return this.getDefaultModuleContent(pageName);
            }
        } catch (error) {
            console.error('Erreur lors du chargement de la page:', error);
            return this.getDefaultModuleContent(pageName);
        }
    }

    /**
     * Récupération du contenu d'un module
     */
    async fetchModuleContent(moduleName) {
        // Mapping des modules vers leurs contenus
        const moduleContent = {
            dashboard: await this.loadDashboardContent(),
            facturation: await this.loadFacturationContent(),
            avoirs: await this.loadAvoirsContent(),
            bordereau: await this.loadBordereauContent(),
            verification: await this.loadVerificationContent(),
            companies: await this.loadCompaniesContent(),
            'points-vente': await this.loadPointsVenteContent(),
            terne: await this.loadTerneContent(),
            environments: await this.loadEnvironmentsContent(),
            'api-keys': await this.loadApiKeysContent(),
            templates: await this.loadTemplatesContent(),
            devises: await this.loadDevisesContent(),
            taxes: await this.loadTaxesContent(),
            validation: await this.loadValidationContent(),
            monitoring: await this.loadMonitoringContent(),
            logs: await this.loadLogsContent(),
            stickers: await this.loadStickersContent(),
            errors: await this.loadErrorsContent(),
            users: await this.loadUsersContent(),
            backup: await this.loadBackupContent(),
            settings: await this.loadSettingsContent(),
            health: await this.loadHealthContent()
        };

        return moduleContent[moduleName] || this.getDefaultModuleContent(moduleName);
    }

    /**
     * Contenu par défaut d'un module
     */
    getDefaultModuleContent(moduleName) {
        const moduleInfo = {
            dashboard: { title: 'Tableau de Bord', subtitle: 'Vue d\'ensemble du système FNE', icon: 'fas fa-tachometer-alt' },
            facturation: { title: 'Facturation & Certification', subtitle: 'Création et certification des factures', icon: 'fas fa-file-invoice' },
            avoirs: { title: 'Factures d\'Avoir', subtitle: 'Gestion des avoirs et remboursements', icon: 'fas fa-receipt' },
            bordereau: { title: 'Bordereau Agricole', subtitle: 'Bordereau d\'achat secteur agricole', icon: 'fas fa-seedling' },
            verification: { title: 'Vérification QR & Token', subtitle: 'Vérification des tokens FNE', icon: 'fas fa-qrcode' },
            companies: { title: 'Entreprises & NCC', subtitle: 'Gestion des entreprises', icon: 'fas fa-building' },
            'points-vente': { title: 'Points de Vente', subtitle: 'Gestion des points de vente', icon: 'fas fa-store' },
            terne: { title: 'Terminaux TERNE', subtitle: 'Gestion des terminaux', icon: 'fas fa-cash-register' },
            environments: { title: 'Environnements', subtitle: 'Configuration Test/Production', icon: 'fas fa-server' },
            'api-keys': { title: 'Clés API', subtitle: 'Gestion des clés d\'authentification', icon: 'fas fa-key' },
            templates: { title: 'Templates FNE', subtitle: 'Configuration B2B/B2C/B2F/B2G', icon: 'fas fa-tags' },
            devises: { title: 'Devises', subtitle: 'Gestion des devises et taux', icon: 'fas fa-coins' },
            taxes: { title: 'Taxes Personnalisées', subtitle: 'Configuration des taxes', icon: 'fas fa-percentage' },
            validation: { title: 'Validation DGI', subtitle: 'Validation avancée FNE', icon: 'fas fa-shield-alt' },
            monitoring: { title: 'Monitoring', subtitle: 'Surveillance et alertes', icon: 'fas fa-chart-line' },
            logs: { title: 'Journaux d\'Audit', subtitle: 'Logs et traçabilité', icon: 'fas fa-file-alt' },
            stickers: { title: 'Stock Stickers', subtitle: 'Gestion balance_sticker', icon: 'fas fa-ticket-alt' },
            errors: { title: 'Codes d\'Erreur', subtitle: 'Mapping erreurs FNE', icon: 'fas fa-exclamation-triangle' },
            users: { title: 'Utilisateurs', subtitle: 'Gestion utilisateurs et rôles', icon: 'fas fa-users-cog' },
            backup: { title: 'Sauvegarde', subtitle: 'Backup et export données', icon: 'fas fa-database' },
            settings: { title: 'Paramètres', subtitle: 'Configuration système', icon: 'fas fa-cog' },
            health: { title: 'Santé Système', subtitle: 'Monitoring performance', icon: 'fas fa-heartbeat' }
        };

        const info = moduleInfo[moduleName] || { title: 'Module', subtitle: 'Module non configuré', icon: 'fas fa-question' };
        
        return `
            <div class="module-placeholder">
                <i class="${info.icon}"></i>
                <h3>${info.title}</h3>
                <p>${info.subtitle}</p>
                <div class="mt-4">
                    <button class="btn btn-primary" onclick="fneApp.showToast('Module en cours de développement', 'info')">
                        <i class="fas fa-code"></i>
                        Développer ce module
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Chargement du contenu du dashboard
     */
    async loadDashboardContent() {
        try {
            const stats = await this.fetchDashboardStats();
            return this.renderDashboard(stats);
        } catch (error) {
            return this.getDefaultModuleContent('dashboard');
        }
    }

    /**
     * Rendu du module dans le contenu principal
     */
    renderModuleContent(content) {
        const contentArea = document.getElementById('content-area');
        if (contentArea) {
            contentArea.innerHTML = content;
        }
    }

    /**
     * Définition de l'élément de navigation actif
     */
    setActiveNavItem(activeItem) {
        // Retirer la classe active de tous les items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Ajouter la classe active à l'item cliqué
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    /**
     * Mise à jour du breadcrumb
     */
    updateBreadcrumb(module, page = null) {
        const breadcrumb = document.getElementById('breadcrumb');
        if (!breadcrumb) return;

        const moduleNames = {
            dashboard: 'Tableau de bord',
            facturation: 'Facturation',
            configuration: 'Configuration',
            outils: 'Outils',
            monitoring: 'Surveillance'
        };

        const pageNames = {
            // Facturation
            factures: 'Factures',
            signature: 'Signature',
            annulation: 'Annulation',
            remboursement: 'Remboursement',
            // Configuration
            entreprise: 'Entreprise',
            'points-vente': 'Points de vente',
            utilisateurs: 'Utilisateurs',
            parametres: 'Paramètres',
            // Outils
            synchronisation: 'Synchronisation',
            rapports: 'Rapports',
            export: 'Export',
            import: 'Import',
            // Monitoring
            logs: 'Journaux',
            performances: 'Performances',
            securite: 'Sécurité'
        };

        let breadcrumbHtml = '';
        
        if (module === 'dashboard') {
            breadcrumbHtml = '<span class="breadcrumb-item active">Tableau de bord</span>';
        } else if (page) {
            const moduleName = moduleNames[module] || module;
            const pageName = pageNames[page] || page;
            breadcrumbHtml = `
                <span class="breadcrumb-item">${moduleName}</span>
                <span class="breadcrumb-separator"><i class="fas fa-chevron-right"></i></span>
                <span class="breadcrumb-item active">${pageName}</span>
            `;
        } else {
            const moduleName = moduleNames[module] || module;
            breadcrumbHtml = `<span class="breadcrumb-item active">${moduleName}</span>`;
        }

        breadcrumb.innerHTML = breadcrumbHtml;
    }

    /**
     * Mise à jour des informations de page
     */
    updatePageInfo(moduleName) {
        const pageTitle = document.getElementById('page-title');
        const pageSubtitle = document.getElementById('page-subtitle');
        
        const moduleInfo = {
            dashboard: { title: 'Tableau de Bord', subtitle: 'Vue d\'ensemble du système FNE Manager' },
            facturation: { title: 'Facturation & Certification', subtitle: 'Création et certification des factures selon les normes DGI' },
            // ... autres modules
        };

        const info = moduleInfo[moduleName] || { title: 'Module', subtitle: 'Description du module' };
        
        if (pageTitle) pageTitle.textContent = info.title;
        if (pageSubtitle) pageSubtitle.textContent = info.subtitle;
    }

    /**
     * Mise à jour des informations utilisateur
     */
    updateUserInfo() {
        const userName = document.getElementById('user-name');
        if (userName && this.currentUser) {
            userName.textContent = this.currentUser.name || 'Administrateur';
        }
    }

    /**
     * Chargement des données initiales
     */
    async loadInitialData() {
        try {
            // Charger les notifications
            await this.loadNotifications();
            
            // Charger le module par défaut
            await this.loadModule('dashboard');
            
        } catch (error) {
            console.error('Erreur lors du chargement des données initiales:', error);
        }
    }

    /**
     * Chargement des notifications
     */
    async loadNotifications() {
        try {
            const response = await this.apiCall('/notifications');
            this.notifications = response.notifications || [];
            this.updateNotificationBadge();
            this.renderNotifications();
        } catch (error) {
            console.error('Erreur lors du chargement des notifications:', error);
        }
    }

    /**
     * Mise à jour du badge de notifications
     */
    updateNotificationBadge() {
        const badge = document.getElementById('notification-count');
        if (badge) {
            const unreadCount = this.notifications.filter(n => !n.read).length;
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'block' : 'none';
        }
    }

    /**
     * Rendu des notifications
     */
    renderNotifications() {
        const notificationList = document.getElementById('notification-list');
        if (!notificationList) return;

        if (this.notifications.length === 0) {
            notificationList.innerHTML = '<p class="text-center p-4">Aucune notification</p>';
            return;
        }

        const html = this.notifications.map(notification => `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}">
                <div class="notification-content">
                    <h4>${notification.title}</h4>
                    <p>${notification.message}</p>
                    <small>${new Date(notification.created_at).toLocaleString()}</small>
                </div>
            </div>
        `).join('');

        notificationList.innerHTML = html;
    }

    /**
     * Recherche globale
     */
    async performGlobalSearch(query) {
        try {
            const results = await this.apiCall(`/search?q=${encodeURIComponent(query)}`);
            this.displaySearchResults(results);
        } catch (error) {
            console.error('Erreur lors de la recherche:', error);
        }
    }

    /**
     * Affichage des résultats de recherche
     */
    displaySearchResults(results) {
        // Implémenter l'affichage des résultats de recherche
        console.log('Résultats de recherche:', results);
    }

    /**
     * Déconnexion
     */
    async logout() {
        try {
            await this.apiCall('/auth/logout', 'POST');
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        } finally {
            localStorage.removeItem('fne_token');
            this.redirectToLogin();
        }
    }

    /**
     * Appel API générique
     */
    async apiCall(endpoint, method = 'GET', data = null) {
        const token = localStorage.getItem('fne_token');
        const headers = {
            'Content-Type': 'application/json'
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers
        };

        if (data && method !== 'GET') {
            config.body = JSON.stringify(data);
        }

        const response = await fetch(`${this.apiBaseUrl}${endpoint}`, config);
        
        if (!response.ok) {
            throw new Error(`Erreur API: ${response.status}`);
        }

        return await response.json();
    }

    /**
     * Affichage d'un toast
     */
    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        }[type] || 'fas fa-info-circle';

        toast.innerHTML = `
            <i class="${icon}"></i>
            <span>${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        toastContainer.appendChild(toast);

        // Auto-remove après 5 secondes
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }

    /**
     * Affichage d'une erreur
     */
    showError(message) {
        this.showToast(message, 'error');
    }

    /**
     * Affichage d'un succès
     */
    showSuccess(message) {
        this.showToast(message, 'success');
    }

    /**
     * Affichage de l'état de chargement
     */
    showLoadingState() {
        const contentArea = document.getElementById('content-area');
        if (contentArea) {
            contentArea.innerHTML = `
                <div class="module-placeholder">
                    <div class="loading-spinner"></div>
                    <h3>Chargement...</h3>
                    <p>Veuillez patienter</p>
                </div>
            `;
        }
    }

    /**
     * Masquage de l'état de chargement
     */
    hideLoadingState() {
        // Le contenu sera remplacé par le module chargé
    }

    /**
     * Masquage de l'overlay de chargement initial
     */
    hideLoadingOverlay() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            setTimeout(() => {
                overlay.classList.add('hidden');
            }, 1000);
        }
    }

    // Méthodes de chargement des modules (à implémenter)
    async loadFacturationContent() { return this.getDefaultModuleContent('facturation'); }
    async loadAvoirsContent() { return this.getDefaultModuleContent('avoirs'); }
    async loadBordereauContent() { return this.getDefaultModuleContent('bordereau'); }
    async loadVerificationContent() { return this.getDefaultModuleContent('verification'); }
    async loadCompaniesContent() { return this.getDefaultModuleContent('companies'); }
    async loadPointsVenteContent() { return this.getDefaultModuleContent('points-vente'); }
    async loadTerneContent() { return this.getDefaultModuleContent('terne'); }
    async loadEnvironmentsContent() { return this.getDefaultModuleContent('environments'); }
    async loadApiKeysContent() { return this.getDefaultModuleContent('api-keys'); }
    async loadTemplatesContent() { return this.getDefaultModuleContent('templates'); }
    async loadDevisesContent() { return this.getDefaultModuleContent('devises'); }
    async loadTaxesContent() { return this.getDefaultModuleContent('taxes'); }
    async loadValidationContent() { return this.getDefaultModuleContent('validation'); }
    async loadMonitoringContent() { return this.getDefaultModuleContent('monitoring'); }
    async loadLogsContent() { return this.getDefaultModuleContent('logs'); }
    async loadStickersContent() { return this.getDefaultModuleContent('stickers'); }
    async loadErrorsContent() { return this.getDefaultModuleContent('errors'); }
    async loadUsersContent() { return this.getDefaultModuleContent('users'); }
    async loadBackupContent() { return this.getDefaultModuleContent('backup'); }
    async loadSettingsContent() { return this.getDefaultModuleContent('settings'); }
    async loadHealthContent() { return this.getDefaultModuleContent('health'); }

    async fetchDashboardStats() {
        return await this.apiCall('/dashboard/stats');
    }

    renderDashboard(stats) {
        return `
            <div class="dashboard-grid">
                <div class="stats-cards">
                    <div class="card">
                        <div class="card-body">
                            <div class="stat-item">
                                <div class="stat-icon">
                                    <i class="fas fa-file-invoice"></i>
                                </div>
                                <div class="stat-content">
                                    <h3>${stats?.totalInvoices || 0}</h3>
                                    <p>Factures Certifiées</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-body">
                            <div class="stat-item">
                                <div class="stat-icon">
                                    <i class="fas fa-building"></i>
                                </div>
                                <div class="stat-content">
                                    <h3>${stats?.totalCompanies || 0}</h3>
                                    <p>Entreprises Actives</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-body">
                            <div class="stat-item">
                                <div class="stat-icon">
                                    <i class="fas fa-ticket-alt"></i>
                                </div>
                                <div class="stat-content">
                                    <h3>${stats?.stickerBalance || 0}</h3>
                                    <p>Stickers Restants</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="recent-activity">
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Activité Récente</h3>
                        </div>
                        <div class="card-body">
                            <p>Chargement de l'activité récente...</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

// Initialisation de l'application
let fneApp;

document.addEventListener('DOMContentLoaded', () => {
    fneApp = new FNEAdminApp();
});

// Export pour utilisation globale
window.fneApp = fneApp;
