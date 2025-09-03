/**
 * FNE Manager - Core Application
 * Architecture modulaire v2.0
 */

class FNEManagerCore {
    constructor() {
        this.modules = new Map();
        this.currentModule = null;
        this.currentPage = 'dashboard';
        this.config = {
            apiBaseUrl: '',
            environment: 'test',
            version: '2.0.0'
        };
        this.notifications = [];
        this.eventListeners = new Map();
        
        this.init();
    }

    /**
     * Initialisation de l'application
     */
    async init() {
        console.log('🚀 FNE Manager Core - Initialisation...');
        
        try {
            // Charger la configuration
            await this.loadConfig();
            
            // Initialiser les événements globaux
            this.setupGlobalEvents();
            
            // Charger le module par défaut
            await this.loadModule('dashboard');
            
            console.log('✅ FNE Manager Core - Initialisé avec succès');
            this.hideLoading();
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation:', error);
            this.showError('Erreur de chargement de l\'application');
        }
    }

    /**
     * Gestionnaire de modules
     */
    async loadModule(moduleName, page = null) {
        try {
            console.log(`📦 Chargement du module: ${moduleName}`);
            
            // Décharger le module actuel si nécessaire
            if (this.currentModule && this.currentModule !== moduleName) {
                await this.unloadModule(this.currentModule);
            }

            // Vérifier si le module est déjà chargé
            if (!this.modules.has(moduleName)) {
                await this.loadModuleFiles(moduleName);
            }

            // Initialiser le module
            const module = this.modules.get(moduleName);
            if (module && typeof module.init === 'function') {
                await module.init();
            }

            // Mettre à jour l'état
            this.currentModule = moduleName;
            this.currentPage = page || moduleName;
            
            // Mettre à jour la navigation
            this.updateNavigation(moduleName);
            
            // Rendre la page
            await this.renderPage(moduleName, page);
            
            console.log(`✅ Module ${moduleName} chargé`);
            
        } catch (error) {
            console.error(`❌ Erreur lors du chargement du module ${moduleName}:`, error);
            this.showError(`Impossible de charger le module ${moduleName}`);
        }
    }

    /**
     * Chargement des fichiers d'un module
     */
    async loadModuleFiles(moduleName) {
        const files = [
            `modules/${moduleName}/${moduleName}.js`,
            `modules/${moduleName}/${moduleName}.css`
        ];

        const promises = files.map(file => this.loadFile(file));
        await Promise.allSettled(promises);
    }

    /**
     * Chargement dynamique d'un fichier
     */
    loadFile(src) {
        return new Promise((resolve, reject) => {
            const isCSS = src.endsWith('.css');
            let element;

            if (isCSS) {
                element = document.createElement('link');
                element.rel = 'stylesheet';
                element.href = src;
            } else {
                element = document.createElement('script');
                element.src = src;
                element.async = true;
            }

            element.onload = () => {
                console.log(`✅ Fichier chargé: ${src}`);
                resolve();
            };
            
            element.onerror = () => {
                console.warn(`⚠️ Fichier non trouvé: ${src}`);
                resolve(); // Continue même si le fichier n'existe pas
            };

            document.head.appendChild(element);
        });
    }

    /**
     * Déchargement d'un module
     */
    async unloadModule(moduleName) {
        const module = this.modules.get(moduleName);
        if (module && typeof module.destroy === 'function') {
            await module.destroy();
        }
        console.log(`🗑️ Module ${moduleName} déchargé`);
    }

    /**
     * Enregistrement d'un module
     */
    registerModule(name, moduleInstance) {
        this.modules.set(name, moduleInstance);
        console.log(`📋 Module enregistré: ${name}`);
    }

    /**
     * Rendu de page
     */
    async renderPage(moduleName, page = null) {
        const contentDiv = document.getElementById('page-content');
        if (!contentDiv) return;

        const module = this.modules.get(moduleName);
        
        try {
            if (module && typeof module.render === 'function') {
                const content = await module.render(page);
                contentDiv.innerHTML = content;
                
                // Exécuter les scripts de post-rendu si disponibles
                if (typeof module.afterRender === 'function') {
                    await module.afterRender(page);
                }
            } else {
                // Page par défaut
                contentDiv.innerHTML = this.getDefaultPageContent(moduleName, page);
            }
        } catch (error) {
            console.error(`Erreur lors du rendu de ${moduleName}:`, error);
            contentDiv.innerHTML = this.getErrorPageContent(error.message);
        }
    }

    /**
     * Contenu de page par défaut
     */
    getDefaultPageContent(moduleName, page) {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-cog"></i>
                    ${moduleName.charAt(0).toUpperCase() + moduleName.slice(1)}
                </h1>
                <p class="page-subtitle">Module en cours de développement</p>
            </div>
            <div class="development-notice">
                <i class="fas fa-code"></i>
                <h3>Module ${moduleName} en développement</h3>
                <p>Ce module sera bientôt disponible dans une prochaine version.</p>
                ${page ? `<p><strong>Page demandée:</strong> ${page}</p>` : ''}
            </div>
        `;
    }

    /**
     * Page d'erreur
     */
    getErrorPageContent(error) {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-exclamation-triangle"></i>
                    Erreur
                </h1>
            </div>
            <div class="error-notice">
                <i class="fas fa-bug"></i>
                <h3>Une erreur est survenue</h3>
                <p>${error}</p>
                <button class="btn btn-primary" onclick="app.loadModule('dashboard')">
                    Retour au Dashboard
                </button>
            </div>
        `;
    }

    /**
     * Mise à jour de la navigation
     */
    updateNavigation(moduleName) {
        // Retirer la classe active de tous les éléments
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Ajouter la classe active à l'élément correspondant
        const activeItem = document.querySelector(`[data-module="${moduleName}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    /**
     * Configuration et utilitaires
     */
    async loadConfig() {
        try {
            const response = await fetch('/api/config');
            if (response.ok) {
                const config = await response.json();
                this.config = { ...this.config, ...config };
            }
        } catch (error) {
            console.warn('Configuration par défaut utilisée');
        }
    }

    setupGlobalEvents() {
        // Navigation globale
        document.addEventListener('click', (e) => {
            const moduleLink = e.target.closest('[data-module]');
            if (moduleLink) {
                e.preventDefault();
                const module = moduleLink.getAttribute('data-module');
                const page = moduleLink.getAttribute('data-page');
                this.loadModule(module, page);
            }
        });

        // Raccourcis clavier
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey) {
                switch(e.key) {
                    case '1': this.loadModule('dashboard'); break;
                    case '2': this.loadModule('facturation'); break;
                    case '3': this.loadModule('gestion'); break;
                    case '4': this.loadModule('configuration'); break;
                    case 'r': this.refreshCurrentModule(); break;
                }
            }
        });
    }

    /**
     * Actualisation du module actuel
     */
    async refreshCurrentModule() {
        if (this.currentModule) {
            await this.loadModule(this.currentModule, this.currentPage);
            this.showNotification('Module actualisé', 'success');
        }
    }

    /**
     * Système de notifications
     */
    showNotification(message, type = 'info', duration = 3000) {
        const notification = {
            id: Date.now(),
            message,
            type,
            timestamp: new Date()
        };

        this.notifications.push(notification);
        this.renderNotification(notification);

        // Auto-suppression
        setTimeout(() => {
            this.removeNotification(notification.id);
        }, duration);
    }

    renderNotification(notification) {
        const container = document.getElementById('toast-container') || this.createToastContainer();
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${notification.type}`;
        toast.setAttribute('data-id', notification.id);
        
        const colors = {
            success: '#28a745',
            error: '#dc3545', 
            warning: '#ffc107',
            info: '#17a2b8'
        };

        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas ${icons[notification.type]}" style="color: ${colors[notification.type]}"></i>
                <span>${notification.message}</span>
            </div>
            <button class="toast-close" onclick="app.removeNotification(${notification.id})">
                <i class="fas fa-times"></i>
            </button>
        `;

        container.appendChild(toast);
        
        // Animation d'entrée
        setTimeout(() => toast.classList.add('show'), 100);
    }

    removeNotification(id) {
        const toast = document.querySelector(`[data-id="${id}"]`);
        if (toast) {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }
        
        this.notifications = this.notifications.filter(n => n.id !== id);
    }

    createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }

    /**
     * États de chargement
     */
    showLoading(message = 'Chargement...') {
        let overlay = document.getElementById('loading-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'loading-overlay';
            overlay.className = 'loading-overlay';
            overlay.innerHTML = `
                <div class="loading-spinner">
                    <i class="fas fa-spinner fa-spin"></i>
                    <span id="loading-message">${message}</span>
                </div>
            `;
            document.body.appendChild(overlay);
        }
        
        const messageEl = document.getElementById('loading-message');
        if (messageEl) messageEl.textContent = message;
        
        overlay.style.display = 'flex';
    }

    hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.display = 'none';
                overlay.style.opacity = '1';
            }, 300);
        }
    }

    showError(message) {
        this.showNotification(message, 'error', 5000);
    }

    /**
     * Utilitaires publics
     */
    getConfig(key) {
        return key ? this.config[key] : this.config;
    }

    getCurrentModule() {
        return this.currentModule;
    }

    getCurrentPage() {
        return this.currentPage;
    }

    // API simplifiée pour les modules
    api = {
        get: async (endpoint) => {
            const response = await fetch(`/api${endpoint}`);
            if (!response.ok) throw new Error(`API Error: ${response.status}`);
            return await response.json();
        },
        
        post: async (endpoint, data) => {
            const response = await fetch(`/api${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error(`API Error: ${response.status}`);
            return await response.json();
        }
    };
}

// Initialisation globale
window.app = null;

document.addEventListener('DOMContentLoaded', function() {
    window.app = new FNEManagerCore();
});

// Fonctions globales pour compatibilité
function showPage(module, page = null) {
    if (window.app) {
        window.app.loadModule(module, page);
    }
}

function toggleSidebar() {
    document.querySelector('.sidebar')?.classList.toggle('open');
}

console.log('📦 FNE Manager Core - Module chargé');
