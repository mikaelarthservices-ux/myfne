/* =======================================================
   UTILITAIRES JAVASCRIPT COMMUNS - FNE MANAGER
   ======================================================= */

/**
 * Classe utilitaire pour les notifications toast
 */
class ToastManager {
    constructor() {
        this.toasts = new Map();
        this.counter = 0;
        this.setupStyles();
    }
    
    setupStyles() {
        if (document.getElementById('toast-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes slideInToast {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOutToast {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    show(message, type = 'info', duration = 4000) {
        const id = ++this.counter;
        const colors = {
            success: { bg: '#10b981', icon: '✓' },
            error: { bg: '#ef4444', icon: '✗' },
            info: { bg: '#3b82f6', icon: 'ℹ' },
            warning: { bg: '#f59e0b', icon: '⚠' }
        };
        
        const color = colors[type] || colors.info;
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = `
            position: fixed;
            top: ${80 + (this.toasts.size * 70)}px;
            right: 20px;
            background: ${color.bg};
            color: white;
            padding: 16px 20px;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            z-index: 1001;
            font-weight: 500;
            font-size: 0.95rem;
            max-width: 350px;
            animation: slideInToast 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            display: flex;
            align-items: center;
            gap: 10px;
        `;
        
        toast.innerHTML = `
            <span class="toast-icon" style="font-size: 1.1rem;">${color.icon}</span>
            <span>${message}</span>
        `;
        
        document.body.appendChild(toast);
        this.toasts.set(id, toast);
        
        setTimeout(() => this.hide(id), duration);
        return id;
    }
    
    hide(id) {
        const toast = this.toasts.get(id);
        if (!toast) return;
        
        toast.style.animation = 'slideOutToast 0.3s ease-in-out';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
            this.toasts.delete(id);
            this.repositionToasts();
        }, 300);
    }
    
    repositionToasts() {
        let index = 0;
        this.toasts.forEach(toast => {
            toast.style.top = `${80 + (index * 70)}px`;
            index++;
        });
    }
    
    clear() {
        this.toasts.forEach((toast, id) => this.hide(id));
    }
}

/**
 * Classe pour la gestion du chargement
 */
class LoadingManager {
    constructor() {
        this.isLoading = false;
        this.overlay = null;
        this.createOverlay();
    }
    
    createOverlay() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'loading-overlay';
        this.overlay.innerHTML = `
            <div class="loading-spinner"></div>
        `;
        document.body.appendChild(this.overlay);
    }
    
    show() {
        if (this.isLoading) return;
        this.isLoading = true;
        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    hide() {
        if (!this.isLoading) return;
        this.isLoading = false;
        this.overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    toggle() {
        this.isLoading ? this.hide() : this.show();
    }
}

/**
 * Classe pour la gestion du statut système
 */
class SystemStatusManager {
    constructor(indicatorId = 'statusIndicator') {
        this.indicator = document.getElementById(indicatorId);
        this.checkInterval = null;
        this.setupStyles();
    }
    
    setupStyles() {
        if (document.getElementById('status-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'status-styles';
        style.textContent = `
            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); }
            }
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
        `;
        document.head.appendChild(style);
    }
    
    async check() {
        if (!this.indicator) return;
        
        this.indicator.textContent = '🟡';
        this.indicator.title = 'Vérification du système...';
        
        try {
            const response = await fetch('/health');
            const data = await response.json();
            
            if (data.status === 'ok') {
                this.indicator.textContent = '🟢';
                this.indicator.title = 'Système opérationnel - Tous les services actifs';
                this.indicator.style.animation = 'pulse 2s infinite';
            } else {
                this.indicator.textContent = '🟠';
                this.indicator.title = 'Système partiellement opérationnel';
                this.indicator.style.animation = 'none';
            }
        } catch (error) {
            console.warn('Impossible de vérifier le statut:', error);
            this.indicator.textContent = '🔴';
            this.indicator.title = 'Impossible de joindre le serveur';
            this.indicator.style.animation = 'shake 0.5s ease-in-out 3';
        }
    }
    
    startMonitoring(interval = 30000) {
        this.check();
        if (this.checkInterval) clearInterval(this.checkInterval);
        this.checkInterval = setInterval(() => this.check(), interval);
    }
    
    stopMonitoring() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }
    }
}

/**
 * Utilitaires API
 */
class ApiClient {
    constructor(baseUrl = '/api') {
        this.baseUrl = baseUrl;
        this.token = localStorage.getItem('fne_token');
    }
    
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('fne_token', token);
        } else {
            localStorage.removeItem('fne_token');
        }
    }
    
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...options.headers
        };
        
        if (this.token) {
            headers.Authorization = `Bearer ${this.token}`;
        }
        
        const config = {
            ...options,
            headers
        };
        
        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Erreur API:', error);
            throw error;
        }
    }
    
    async get(endpoint, params = {}) {
        const url = new URL(`${this.baseUrl}${endpoint}`, window.location.origin);
        Object.keys(params).forEach(key => {
            if (params[key] !== undefined && params[key] !== null) {
                url.searchParams.append(key, params[key]);
            }
        });
        
        return this.request(endpoint + url.search, { method: 'GET' });
    }
    
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
}

/**
 * Utilitaires de validation
 */
class Validator {
    static email(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    static required(value) {
        return value !== null && value !== undefined && value.toString().trim() !== '';
    }
    
    static minLength(value, min) {
        return value && value.length >= min;
    }
    
    static maxLength(value, max) {
        return !value || value.length <= max;
    }
    
    static pattern(value, pattern) {
        return !value || pattern.test(value);
    }
}

/**
 * Gestionnaire de stockage local sécurisé
 */
class SecureStorage {
    static set(key, value, expireMinutes = null) {
        const data = {
            value,
            timestamp: Date.now(),
            expires: expireMinutes ? Date.now() + (expireMinutes * 60 * 1000) : null
        };
        
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Erreur de stockage:', error);
            return false;
        }
    }
    
    static get(key) {
        try {
            const stored = localStorage.getItem(key);
            if (!stored) return null;
            
            const data = JSON.parse(stored);
            
            // Vérifier l'expiration
            if (data.expires && Date.now() > data.expires) {
                localStorage.removeItem(key);
                return null;
            }
            
            return data.value;
        } catch (error) {
            console.error('Erreur de lecture:', error);
            return null;
        }
    }
    
    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Erreur de suppression:', error);
            return false;
        }
    }
    
    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Erreur de nettoyage:', error);
            return false;
        }
    }
}

// Instances globales
window.FNE = {
    toast: new ToastManager(),
    loading: new LoadingManager(),
    status: new SystemStatusManager(),
    api: new ApiClient(),
    validator: Validator,
    storage: SecureStorage
};

// Initialisation globale
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 FNE Manager - Utilitaires initialisés');
    
    // Démarrer la surveillance du statut
    window.FNE.status.startMonitoring();
    
    // Gestion de la visibilité de la page
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && window.FNE.loading.isLoading) {
            window.FNE.loading.hide();
        }
    });
});
