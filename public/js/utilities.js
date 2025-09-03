// === FNE Management System - Utility Functions ===

// Add global utility functions to the app
Object.assign(FNEApp.prototype, {

    // === User Interface Functions ===
    showUserMenu() {
        const dropdown = document.getElementById('user-dropdown');
        const userMenu = document.querySelector('.user-menu');
        
        if (dropdown) {
            dropdown.classList.toggle('show');
            userMenu.classList.toggle('active');
        }
    },

    showNotifications() {
        const panel = document.getElementById('notifications-panel');
        if (panel) {
            panel.classList.toggle('show');
            this.loadNotifications();
        }
    },

    hideNotifications() {
        const panel = document.getElementById('notifications-panel');
        if (panel) {
            panel.classList.remove('show');
        }
    },

    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('open');
    },

    toggleTheme() {
        const body = document.body;
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Update theme icon
        const themeBtn = document.querySelector('[onclick="toggleTheme()"] i');
        if (themeBtn) {
            themeBtn.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
        
        this.showNotification(`Thème ${newTheme === 'dark' ? 'sombre' : 'clair'} activé`, 'info');
    },

    logout() {
        if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
            localStorage.clear();
            window.location.href = '/';
        }
    },

    // === Data Loading Functions ===
    async loadCompaniesData() {
        try {
            const response = await fetch('/api/companies');
            if (response.ok) {
                const companies = await response.json();
                this.renderCompaniesTable(companies);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des entreprises:', error);
            this.showNotification('Erreur lors du chargement des entreprises', 'error');
        }
    },

    async loadPointsOfSaleData() {
        try {
            const [posResponse, companiesResponse] = await Promise.all([
                fetch('/api/points-of-sale'),
                fetch('/api/companies')
            ]);

            if (posResponse.ok && companiesResponse.ok) {
                const [pointsOfSale, companies] = await Promise.all([
                    posResponse.json(),
                    companiesResponse.json()
                ]);
                
                this.renderPointsOfSaleTable(pointsOfSale);
                this.populateCompanyFilter(companies);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des points de vente:', error);
            this.showNotification('Erreur lors du chargement des points de vente', 'error');
        }
    },

    async loadNotifications() {
        try {
            const response = await fetch('/api/notifications');
            if (response.ok) {
                const notifications = await response.json();
                this.renderNotifications(notifications);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des notifications:', error);
        }
    },

    // === Rendering Functions ===
    renderCompaniesTable(companies) {
        const tbody = document.getElementById('companies-tbody');
        if (!tbody) return;

        tbody.innerHTML = companies.map(company => `
            <tr>
                <td><strong>${company.ncc}</strong></td>
                <td>${company.companyName}</td>
                <td>${company.email || '-'}</td>
                <td>${company.phone || '-'}</td>
                <td>${company.city || '-'}</td>
                <td>
                    <span class="badge ${company.isActive ? 'success' : 'secondary'}">
                        ${company.isActive ? 'Actif' : 'Inactif'}
                    </span>
                </td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-sm btn-outline-primary" onclick="app.editCompany(${company.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="app.deleteCompany(${company.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },

    renderPointsOfSaleTable(pointsOfSale) {
        const tbody = document.getElementById('pos-tbody');
        if (!tbody) return;

        tbody.innerHTML = pointsOfSale.map(pos => `
            <tr>
                <td><strong>${pos.name}</strong></td>
                <td>${pos.company ? pos.company.companyName : '-'}</td>
                <td>${pos.address || '-'}</td>
                <td>${pos.phone || '-'}</td>
                <td>
                    <span class="badge ${pos.isActive ? 'success' : 'secondary'}">
                        ${pos.isActive ? 'Actif' : 'Inactif'}
                    </span>
                </td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-sm btn-outline-primary" onclick="app.editPOS(${pos.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="app.deletePOS(${pos.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },

    populateCompanyFilter(companies) {
        const filter = document.getElementById('company-filter-pos');
        if (!filter) return;

        filter.innerHTML = '<option value="">Toutes les entreprises</option>' +
            companies.map(company => 
                `<option value="${company.id}">${company.companyName}</option>`
            ).join('');
    },

    renderNotifications(notifications) {
        const container = document.getElementById('notifications-content');
        if (!container) return;

        if (!notifications.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell-slash"></i>
                    <p>Aucune notification</p>
                </div>
            `;
            return;
        }

        container.innerHTML = notifications.map(notification => `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}">
                <div class="notification-icon ${notification.type}">
                    <i class="fas ${this.getNotificationIcon(notification.type)}"></i>
                </div>
                <div class="notification-content">
                    <h4>${notification.title}</h4>
                    <p>${notification.message}</p>
                    <small>${this.formatTimeAgo(notification.createdAt)}</small>
                </div>
                <button class="notification-close" onclick="app.dismissNotification(${notification.id})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    },

    getNotificationIcon(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        return icons[type] || 'fa-bell';
    },

    // === Monitoring Functions ===
    initializeMonitoring() {
        this.loadSystemMetrics();
        this.loadErrorLogs();
        this.startRealTimeUpdates();
    },

    async loadSystemMetrics() {
        try {
            const response = await fetch('/api/system/metrics');
            if (response.ok) {
                const metrics = await response.json();
                this.updateSystemMetrics(metrics);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des métriques:', error);
        }
    },

    async loadErrorLogs() {
        try {
            const response = await fetch('/api/logs?level=error&limit=50');
            if (response.ok) {
                const logs = await response.json();
                this.renderErrorLogs(logs);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des logs:', error);
        }
    },

    renderErrorLogs(logs) {
        const container = document.getElementById('error-logs');
        if (!container) return;

        container.innerHTML = logs.map(log => `
            <div class="log-entry ${log.level}">
                [${new Date(log.createdAt).toLocaleString('fr-FR')}] 
                ${log.level.toUpperCase()}: ${log.message}
            </div>
        `).join('');
    },

    startRealTimeUpdates() {
        // Update every 30 seconds
        this.realTimeInterval = setInterval(() => {
            if (this.currentPage === 'monitoring') {
                this.loadSystemMetrics();
            }
            if (this.currentPage === 'dashboard') {
                this.checkFNEApiStatus();
            }
        }, 30000);
    },

    // === Search and Filter Functions ===
    setupSearchAndFilters() {
        // Global search
        const globalSearch = document.getElementById('global-search');
        if (globalSearch) {
            globalSearch.addEventListener('input', (e) => {
                this.performGlobalSearch(e.target.value);
            });
        }

        // Company search
        const companySearch = document.getElementById('company-search');
        if (companySearch) {
            companySearch.addEventListener('input', (e) => {
                this.filterCompanies(e.target.value);
            });
        }

        // POS search
        const posSearch = document.getElementById('pos-search');
        if (posSearch) {
            posSearch.addEventListener('input', (e) => {
                this.filterPointsOfSale(e.target.value);
            });
        }
    },

    performGlobalSearch(query) {
        if (!query.trim()) return;
        
        // Implement global search logic
        this.showNotification(`Recherche: "${query}"`, 'info');
    },

    filterCompanies(query) {
        const rows = document.querySelectorAll('#companies-tbody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(query.toLowerCase()) ? '' : 'none';
        });
    },

    filterPointsOfSale(query) {
        const rows = document.querySelectorAll('#pos-tbody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(query.toLowerCase()) ? '' : 'none';
        });
    },

    // === CRUD Operations ===
    editCompany(id) {
        this.showNotification('Édition d\'entreprise en développement', 'info');
    },

    deleteCompany(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette entreprise ?')) {
            this.showNotification('Suppression en développement', 'info');
        }
    },

    editPOS(id) {
        this.showNotification('Édition de point de vente en développement', 'info');
    },

    deletePOS(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce point de vente ?')) {
            this.showNotification('Suppression en développement', 'info');
        }
    },

    dismissNotification(id) {
        // Implementation for dismissing notifications
        this.showNotification('Notification supprimée', 'success');
    },

    // === Utility Functions ===
    showLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
    },

    hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    },

    showNotification(message, type = 'info', duration = 5000) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas ${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        container.appendChild(toast);

        // Animate in
        setTimeout(() => toast.classList.add('show'), 100);

        // Auto remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    // === Theme and Preferences ===
    loadUserPreferences() {
        const theme = localStorage.getItem('theme') || 'light';
        document.body.setAttribute('data-theme', theme);
        
        const themeBtn = document.querySelector('[onclick="toggleTheme()"] i');
        if (themeBtn) {
            themeBtn.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    },

    // === Status Updates ===
    updateConnectionStatus(isOnline) {
        const statusDot = document.getElementById('status-dot');
        const statusText = document.getElementById('connection-status');
        
        if (statusDot && statusText) {
            statusDot.className = `status-dot ${isOnline ? 'online' : 'offline'}`;
            statusText.textContent = isOnline ? 'Connecté' : 'Déconnecté';
        }
    },

    updateEnvironmentBadge(env) {
        const badge = document.getElementById('env-badge');
        const url = document.getElementById('fne-url');
        
        if (badge) {
            badge.textContent = env.name.toUpperCase();
            badge.className = `env-badge ${env.name}`;
        }
        
        if (url) {
            url.textContent = env.url;
        }
    },

    // === Cleanup ===
    cleanup() {
        if (this.realTimeInterval) {
            clearInterval(this.realTimeInterval);
        }
    }
});

// Initialize event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.user-menu')) {
            const dropdown = document.getElementById('user-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        }
        
        if (!e.target.closest('.notifications')) {
            const panel = document.getElementById('notifications-panel');
            if (panel) {
                panel.classList.remove('show');
            }
        }
    });

    // Setup search and filters if available
    if (window.app && window.app.setupSearchAndFilters) {
        window.app.setupSearchAndFilters();
    }
});

// Global functions for HTML onclick handlers
function showUserMenu() {
    if (window.app) window.app.showUserMenu();
}

function showNotifications() {
    if (window.app) window.app.showNotifications();
}

function hideNotifications() {
    if (window.app) window.app.hideNotifications();
}

function toggleSidebar() {
    if (window.app) window.app.toggleSidebar();
}

function toggleTheme() {
    if (window.app) window.app.toggleTheme();
}

function logout() {
    if (window.app) window.app.logout();
}

function refreshDashboard() {
    if (window.app && window.app.refreshDashboard) {
        window.app.refreshDashboard();
    } else {
        console.log('Dashboard refresh requested');
    }
}

function loadCompanies() {
    if (window.app && window.app.loadCompaniesData) {
        window.app.loadCompaniesData();
    } else {
        console.log('Load companies requested');
    }
}

function loadPointsOfSale() {
    if (window.app && window.app.loadPointsOfSaleData) {
        window.app.loadPointsOfSaleData();
    } else {
        console.log('Load points of sale requested');
    }
}
