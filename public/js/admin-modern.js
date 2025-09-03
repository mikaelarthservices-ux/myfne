/* ===== MODERN ADMIN DASHBOARD JAVASCRIPT ===== */

// Variables globales
let currentUser = null;
let dashboardData = {};
let refreshInterval = null;
let notificationCount = 0;

// Initialisation du dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupEventListeners();
    loadDashboardData();
    startDataRefresh();
});

// ===== INITIALIZATION ===== 

function initializeDashboard() {
    console.log('Initializing modern admin dashboard...');
    
    // Vérifier l'authentification
    checkAuthentication();
    
    // Configurer la navigation
    setupNavigation();
    
    // Configurer les notifications
    setupNotifications();
    
    // Initialiser les graphiques
    initializeCharts();
    
    // Configurer la recherche globale
    setupGlobalSearch();
    
    console.log('Dashboard initialized successfully');
}

function checkAuthentication() {
    const token = localStorage.getItem('fne_token');
    if (!token) {
        window.location.href = '/login.html';
        return;
    }
    
    // Décoder le token pour obtenir les infos utilisateur
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        currentUser = {
            id: payload.id,
            username: payload.username,
            role: payload.role,
            email: payload.email
        };
        updateUserDisplay();
    } catch (error) {
        console.error('Token invalide:', error);
        logout();
    }
}

function updateUserDisplay() {
    if (!currentUser) return;
    
    const usernameEl = document.querySelector('.username');
    const userRoleEl = document.querySelector('.user-role');
    
    if (usernameEl) usernameEl.textContent = currentUser.username;
    if (userRoleEl) userRoleEl.textContent = currentUser.role;
}

// ===== EVENT LISTENERS =====

function setupEventListeners() {
    // Navigation
    setupNavigationEvents();
    
    // Boutons d'action
    setupActionButtons();
    
    // Formulaires
    setupFormHandlers();
    
    // Recherche
    setupSearchEvents();
    
    // Menu utilisateur
    setupUserMenu();
    
    // Sidebar
    setupSidebarEvents();
}

function setupNavigationEvents() {
    // Navigation par onglets
    document.addEventListener('click', function(e) {
        if (e.target.matches('[data-tab]')) {
            e.preventDefault();
            switchTab(e.target.dataset.tab);
        }
    });
    
    // Navigation sidebar
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Marquer comme actif
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            this.closest('.nav-item').classList.add('active');
            
            // Charger le contenu
            const page = this.dataset.page;
            if (page) {
                loadPage(page);
            }
        });
    });
}

function setupActionButtons() {
    // Boutons d'action rapide
    document.querySelectorAll('.quick-action-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const action = this.dataset.action;
            handleQuickAction(action);
        });
    });
    
    // Boutons de formulaire
    document.addEventListener('click', function(e) {
        if (e.target.matches('.validate-invoice')) {
            handleInvoiceValidation(e.target.dataset.invoiceId);
        }
        
        if (e.target.matches('.reject-invoice')) {
            handleInvoiceRejection(e.target.dataset.invoiceId);
        }
        
        if (e.target.matches('.view-details')) {
            showInvoiceDetails(e.target.dataset.invoiceId);
        }
    });
}

function setupFormHandlers() {
    // Formulaire de facturation
    const facturationForm = document.getElementById('invoice-form');
    if (facturationForm) {
        facturationForm.addEventListener('submit', handleInvoiceSubmit);
    }
    
    // Auto-calcul des totaux
    document.addEventListener('input', function(e) {
        if (e.target.matches('[data-auto-calculate]')) {
            calculateTotals();
        }
    });
    
    // Validation en temps réel
    document.addEventListener('blur', function(e) {
        if (e.target.matches('.modern-input[required]')) {
            validateField(e.target);
        }
    }, true);
}

function setupSearchEvents() {
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) {
        let searchTimeout;
        
        globalSearch.addEventListener('input', function(e) {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                performGlobalSearch(e.target.value);
            }, 300);
        });
        
        globalSearch.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performGlobalSearch(e.target.value);
            }
        });
    }
}

function setupUserMenu() {
    // Gestion du menu utilisateur
    const userMenu = document.querySelector('.user-menu');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    
    if (userMenu && dropdownMenu) {
        document.addEventListener('click', function(e) {
            if (!userMenu.contains(e.target)) {
                dropdownMenu.style.opacity = '0';
                dropdownMenu.style.visibility = 'hidden';
                dropdownMenu.style.transform = 'translateY(-10px)';
            }
        });
    }
    
    // Actions du menu
    document.addEventListener('click', function(e) {
        if (e.target.matches('.dropdown-item.logout')) {
            e.preventDefault();
            logout();
        }
        
        if (e.target.matches('.dropdown-item[data-action="profile"]')) {
            e.preventDefault();
            showUserProfile();
        }
        
        if (e.target.matches('.dropdown-item[data-action="settings"]')) {
            e.preventDefault();
            showSettings();
        }
    });
}

function setupSidebarEvents() {
    // Toggle sidebar sur mobile
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const sidebar = document.querySelector('.modern-sidebar');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('open');
        });
    }
}

// ===== NAVIGATION ET PAGES =====

function switchTab(tabName) {
    console.log('Switching to tab:', tabName);
    
    // Masquer tous les contenus
    document.querySelectorAll('.tab-content').forEach(content => {
        content.style.display = 'none';
    });
    
    // Désactiver tous les onglets
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Afficher le contenu demandé
    const targetContent = document.getElementById(tabName + '-content');
    const targetTab = document.querySelector(`[data-tab="${tabName}"]`);
    
    if (targetContent) {
        targetContent.style.display = 'block';
        targetContent.classList.add('active');
    }
    
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Charger les données spécifiques à l'onglet
    loadTabData(tabName);
}

function loadPage(pageName) {
    console.log('Loading page:', pageName);
    
    switch (pageName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'facturation':
            loadFacturation();
            break;
        case 'certification':
            loadCertification();
            break;
        case 'configuration':
            loadConfiguration();
            break;
        case 'monitoring':
            loadMonitoring();
            break;
        default:
            console.warn('Page non reconnue:', pageName);
    }
}

function loadTabData(tabName) {
    switch (tabName) {
        case 'facturation':
            refreshInvoicesList();
            break;
        case 'certification':
            refreshCertificationQueue();
            break;
        case 'monitoring':
            refreshMonitoringData();
            break;
    }
}

// ===== DATA LOADING =====

async function loadDashboardData() {
    try {
        showLoading();
        
        // Charger les KPI
        const kpiData = await fetchAPI('/api/dashboard/kpi');
        updateKPI(kpiData);
        
        // Charger l'activité récente
        const activityData = await fetchAPI('/api/dashboard/activity');
        updateActivity(activityData);
        
        // Charger les statistiques
        const statsData = await fetchAPI('/api/dashboard/stats');
        updateStats(statsData);
        
        hideLoading();
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        showNotification('Erreur lors du chargement des données', 'error');
        hideLoading();
    }
}

function updateKPI(data) {
    // Mettre à jour les cartes KPI
    const kpiCards = {
        'total-invoices': data.totalInvoices || 0,
        'validated-invoices': data.validatedInvoices || 0,
        'pending-invoices': data.pendingInvoices || 0,
        'error-invoices': data.errorInvoices || 0
    };
    
    Object.entries(kpiCards).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            const valueElement = element.querySelector('.kpi-value');
            if (valueElement) {
                animateNumber(valueElement, parseInt(valueElement.textContent) || 0, value);
            }
        }
    });
}

function updateActivity(activities) {
    const timeline = document.querySelector('.activity-timeline');
    if (!timeline || !activities) return;
    
    timeline.innerHTML = '';
    
    activities.slice(0, 8).forEach(activity => {
        const item = createActivityItem(activity);
        timeline.appendChild(item);
    });
}

function createActivityItem(activity) {
    const item = document.createElement('div');
    item.className = 'activity-item';
    
    const avatarClass = getActivityAvatarClass(activity.type);
    const icon = getActivityIcon(activity.type);
    
    item.innerHTML = `
        <div class="activity-avatar ${avatarClass}">
            <i class="${icon}"></i>
        </div>
        <div class="activity-content">
            <div class="activity-title">${activity.title}</div>
            <div class="activity-description">${activity.description}</div>
            <div class="activity-time">${formatTimeAgo(activity.timestamp)}</div>
        </div>
    `;
    
    return item;
}

function getActivityAvatarClass(type) {
    switch (type) {
        case 'validation': return 'success';
        case 'error': return 'danger';
        case 'warning': return 'warning';
        default: return 'info';
    }
}

function getActivityIcon(type) {
    switch (type) {
        case 'validation': return 'fas fa-check';
        case 'error': return 'fas fa-exclamation-triangle';
        case 'warning': return 'fas fa-exclamation';
        case 'info': return 'fas fa-info';
        default: return 'fas fa-bell';
    }
}

// ===== API CALLS =====

async function fetchAPI(endpoint, options = {}) {
    const token = localStorage.getItem('fne_token');
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        }
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    try {
        const response = await fetch(endpoint, finalOptions);
        
        if (!response.ok) {
            if (response.status === 401) {
                logout();
                return;
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

// ===== ACTIONS HANDLERS =====

function handleQuickAction(action) {
    console.log('Handling quick action:', action);
    
    switch (action) {
        case 'new-invoice':
            showNewInvoiceForm();
            break;
        case 'validate-pending':
            validatePendingInvoices();
            break;
        case 'export-data':
            exportDashboardData();
            break;
        case 'system-status':
            showSystemStatus();
            break;
        default:
            console.warn('Action non reconnue:', action);
    }
}

async function handleInvoiceValidation(invoiceId) {
    try {
        showLoading();
        
        const result = await fetchAPI(`/api/invoices/${invoiceId}/validate`, {
            method: 'POST'
        });
        
        if (result.success) {
            showNotification('Facture validée avec succès', 'success');
            refreshInvoicesList();
            updateKPI();
        } else {
            showNotification('Erreur lors de la validation', 'error');
        }
        
        hideLoading();
    } catch (error) {
        console.error('Erreur validation:', error);
        showNotification('Erreur lors de la validation', 'error');
        hideLoading();
    }
}

async function handleInvoiceRejection(invoiceId) {
    const reason = prompt('Raison du rejet:');
    if (!reason) return;
    
    try {
        showLoading();
        
        const result = await fetchAPI(`/api/invoices/${invoiceId}/reject`, {
            method: 'POST',
            body: JSON.stringify({ reason })
        });
        
        if (result.success) {
            showNotification('Facture rejetée', 'warning');
            refreshInvoicesList();
            updateKPI();
        } else {
            showNotification('Erreur lors du rejet', 'error');
        }
        
        hideLoading();
    } catch (error) {
        console.error('Erreur rejet:', error);
        showNotification('Erreur lors du rejet', 'error');
        hideLoading();
    }
}

async function handleInvoiceSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Validation
    if (!validateInvoiceData(data)) {
        return;
    }
    
    try {
        showLoading();
        
        const result = await fetchAPI('/api/invoices', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (result.success) {
            showNotification('Facture créée avec succès', 'success');
            form.reset();
            switchTab('facturation');
            refreshInvoicesList();
        } else {
            showNotification('Erreur lors de la création', 'error');
        }
        
        hideLoading();
    } catch (error) {
        console.error('Erreur création:', error);
        showNotification('Erreur lors de la création', 'error');
        hideLoading();
    }
}

// ===== FORM UTILITIES =====

function validateInvoiceData(data) {
    const required = ['clientName', 'clientNIF', 'amount'];
    
    for (const field of required) {
        if (!data[field] || data[field].trim() === '') {
            showNotification(`Le champ ${field} est requis`, 'error');
            return false;
        }
    }
    
    if (isNaN(parseFloat(data.amount)) || parseFloat(data.amount) <= 0) {
        showNotification('Le montant doit être un nombre positif', 'error');
        return false;
    }
    
    return true;
}

function validateField(field) {
    const value = field.value.trim();
    const isRequired = field.hasAttribute('required');
    
    // Supprimer les classes d'erreur précédentes
    field.classList.remove('error', 'success');
    
    if (isRequired && !value) {
        field.classList.add('error');
        return false;
    }
    
    // Validations spécifiques
    if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            field.classList.add('error');
            return false;
        }
    }
    
    if (field.type === 'number' && value) {
        if (isNaN(parseFloat(value))) {
            field.classList.add('error');
            return false;
        }
    }
    
    field.classList.add('success');
    return true;
}

function calculateTotals() {
    const amountField = document.getElementById('amount');
    const taxField = document.getElementById('tax');
    const totalField = document.getElementById('total');
    
    if (!amountField || !taxField || !totalField) return;
    
    const amount = parseFloat(amountField.value) || 0;
    const taxRate = parseFloat(taxField.value) || 0;
    
    const taxAmount = amount * (taxRate / 100);
    const total = amount + taxAmount;
    
    totalField.value = total.toFixed(2);
}

// ===== SEARCH =====

async function performGlobalSearch(query) {
    if (!query || query.trim().length < 2) {
        hideSearchResults();
        return;
    }
    
    try {
        const results = await fetchAPI(`/api/search?q=${encodeURIComponent(query)}`);
        showSearchResults(results);
    } catch (error) {
        console.error('Erreur de recherche:', error);
    }
}

function showSearchResults(results) {
    // Implémentation de l'affichage des résultats de recherche
    console.log('Search results:', results);
}

function hideSearchResults() {
    // Masquer les résultats de recherche
}

// ===== NOTIFICATIONS =====

function setupNotifications() {
    // Créer le conteneur de notifications s'il n'existe pas
    if (!document.getElementById('notifications-container')) {
        const container = document.createElement('div');
        container.id = 'notifications-container';
        container.style.cssText = `
            position: fixed;
            top: 90px;
            right: 20px;
            z-index: 10000;
            max-width: 400px;
        `;
        document.body.appendChild(container);
    }
    
    // Charger les notifications
    loadNotifications();
}

function showNotification(message, type = 'info', duration = 5000) {
    const container = document.getElementById('notifications-container');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 12px;
        padding: 1rem;
        margin-bottom: 0.5rem;
        box-shadow: var(--shadow-hover);
        transform: translateX(100%);
        transition: var(--transition-all);
        display: flex;
        align-items: center;
        gap: 0.75rem;
        backdrop-filter: blur(10px);
    `;
    
    const icon = getNotificationIcon(type);
    const iconColor = getNotificationColor(type);
    
    notification.innerHTML = `
        <div style="color: ${iconColor}; font-size: 18px;">
            <i class="${icon}"></i>
        </div>
        <div style="flex: 1; font-size: 14px; color: var(--text-primary);">
            ${message}
        </div>
        <button onclick="this.parentElement.remove()" style="
            background: none;
            border: none;
            color: var(--text-muted);
            cursor: pointer;
            padding: 0;
            font-size: 16px;
        ">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    container.appendChild(notification);
    
    // Animation d'entrée
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto-suppression
    if (duration > 0) {
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, duration);
    }
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fas fa-check-circle';
        case 'error': return 'fas fa-exclamation-circle';
        case 'warning': return 'fas fa-exclamation-triangle';
        default: return 'fas fa-info-circle';
    }
}

function getNotificationColor(type) {
    switch (type) {
        case 'success': return 'var(--success-color)';
        case 'error': return 'var(--error-color)';
        case 'warning': return 'var(--warning-color)';
        default: return 'var(--primary-blue)';
    }
}

async function loadNotifications() {
    try {
        const notifications = await fetchAPI('/api/notifications');
        notificationCount = notifications?.unread || 0;
        updateNotificationBadge();
    } catch (error) {
        console.error('Erreur chargement notifications:', error);
    }
}

function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    if (badge) {
        badge.textContent = notificationCount;
        badge.style.display = notificationCount > 0 ? 'block' : 'none';
    }
}

// ===== UTILITIES =====

function formatTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    return `Il y a ${days}j`;
}

function animateNumber(element, from, to) {
    const duration = 1000;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(from + (to - from) * progress);
        element.textContent = current.toLocaleString();
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

function showLoading() {
    let loader = document.getElementById('loading-overlay');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'loading-overlay';
        loader.className = 'loading-overlay';
        loader.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <div>Chargement...</div>
            </div>
        `;
        document.body.appendChild(loader);
    }
    loader.style.display = 'flex';
}

function hideLoading() {
    const loader = document.getElementById('loading-overlay');
    if (loader) {
        loader.style.display = 'none';
    }
}

function logout() {
    localStorage.removeItem('fne_token');
    localStorage.removeItem('fne_user');
    sessionStorage.clear();
    window.location.href = '/login.html';
}

// ===== DATA REFRESH =====

function startDataRefresh() {
    // Actualiser les données toutes les 30 secondes
    refreshInterval = setInterval(() => {
        loadDashboardData();
        loadNotifications();
    }, 30000);
}

function stopDataRefresh() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = null;
    }
}

// ===== EXPORT =====

function exportDashboardData() {
    // Exporter les données du dashboard
    console.log('Exporting dashboard data...');
    showNotification('Export en cours...', 'info');
    
    // Simulation d'export
    setTimeout(() => {
        showNotification('Données exportées avec succès', 'success');
    }, 2000);
}

// ===== CLEANUP =====

window.addEventListener('beforeunload', function() {
    stopDataRefresh();
});

// ===== GLOBAL ERROR HANDLER =====

window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
    showNotification('Une erreur inattendue s\'est produite', 'error');
});

window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    showNotification('Erreur de connexion réseau', 'error');
});
