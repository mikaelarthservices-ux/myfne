/**
 * Configuration Module - FNE Manager
 * Gestion des paramètres système et de l'entreprise
 */

class ConfigurationModule {
    constructor() {
        this.name = 'configuration';
        this.data = {
            company: {},
            system: {},
            api: {},
            display: {}
        };
    }

    async init() {
        console.log('🔧 Configuration Module - Initialisation');
        await this.loadSettings();
    }

    async render(page = 'company') {
        switch (page) {
            case 'company':
                return this.renderCompanySettings();
            case 'system':
                return this.renderSystemSettings();
            case 'api':
                return this.renderApiSettings();
            case 'display':
                return this.renderDisplaySettings();
            default:
                return this.renderCompanySettings();
        }
    }

    renderCompanySettings() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-building"></i>
                    Configuration Entreprise
                </h1>
                <p class="page-subtitle">Paramètres de votre entreprise et informations légales</p>
            </div>

            <div class="settings-container">
                <div class="settings-tabs">
                    <button class="tab-btn active" onclick="app.loadModule('configuration', 'company')">
                        <i class="fas fa-building"></i> Entreprise
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'system')">
                        <i class="fas fa-cogs"></i> Système
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'api')">
                        <i class="fas fa-plug"></i> API
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'display')">
                        <i class="fas fa-palette"></i> Affichage
                    </button>
                </div>

                <form class="settings-form">
                    <div class="form-section">
                        <h3>Informations Générales</h3>
                        <div class="form-grid">
                            <div class="form-group">
                                <label>Raison Sociale *</label>
                                <input type="text" name="companyName" value="Mon Entreprise SARL" required>
                            </div>
                            <div class="form-group">
                                <label>SIRET</label>
                                <input type="text" name="siret" value="12345678901234">
                            </div>
                            <div class="form-group">
                                <label>Numéro TVA</label>
                                <input type="text" name="vat" value="FR12345678901">
                            </div>
                            <div class="form-group">
                                <label>Code APE</label>
                                <input type="text" name="apeCode" value="6201Z">
                            </div>
                        </div>
                    </div>

                    <div class="form-section">
                        <h3>Adresse</h3>
                        <div class="form-grid">
                            <div class="form-group full-width">
                                <label>Adresse</label>
                                <textarea name="address" rows="3">123 Rue de la République
75001 Paris, France</textarea>
                            </div>
                            <div class="form-group">
                                <label>Téléphone</label>
                                <input type="tel" name="phone" value="+33 1 23 45 67 89">
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" name="email" value="contact@monentreprise.fr">
                            </div>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="submit" class="btn success">
                            <i class="fas fa-save"></i> Enregistrer
                        </button>
                    </div>
                </form>
            </div>
        `;
    }

    renderSystemSettings() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-cogs"></i>
                    Paramètres Système
                </h1>
            </div>

            <div class="settings-container">
                <div class="settings-tabs">
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'company')">
                        <i class="fas fa-building"></i> Entreprise
                    </button>
                    <button class="tab-btn active" onclick="app.loadModule('configuration', 'system')">
                        <i class="fas fa-cogs"></i> Système
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'api')">
                        <i class="fas fa-plug"></i> API
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'display')">
                        <i class="fas fa-palette"></i> Affichage
                    </button>
                </div>

                <div class="settings-content">
                    <p>Paramètres système en développement...</p>
                </div>
            </div>
        `;
    }

    renderApiSettings() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-plug"></i>
                    Configuration API
                </h1>
            </div>

            <div class="settings-container">
                <div class="settings-tabs">
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'company')">
                        <i class="fas fa-building"></i> Entreprise
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'system')">
                        <i class="fas fa-cogs"></i> Système
                    </button>
                    <button class="tab-btn active" onclick="app.loadModule('configuration', 'api')">
                        <i class="fas fa-plug"></i> API
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'display')">
                        <i class="fas fa-palette"></i> Affichage
                    </button>
                </div>

                <div class="settings-content">
                    <p>Configuration API en développement...</p>
                </div>
            </div>
        `;
    }

    renderDisplaySettings() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-palette"></i>
                    Paramètres d'Affichage
                </h1>
            </div>

            <div class="settings-container">
                <div class="settings-tabs">
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'company')">
                        <i class="fas fa-building"></i> Entreprise
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'system')">
                        <i class="fas fa-cogs"></i> Système
                    </button>
                    <button class="tab-btn" onclick="app.loadModule('configuration', 'api')">
                        <i class="fas fa-plug"></i> API
                    </button>
                    <button class="tab-btn active" onclick="app.loadModule('configuration', 'display')">
                        <i class="fas fa-palette"></i> Affichage
                    </button>
                </div>

                <div class="settings-content">
                    <p>Paramètres d'affichage en développement...</p>
                </div>
            </div>
        `;
    }

    async afterRender(page) {
        // Initialisation des formulaires
    }

    async loadSettings() {
        try {
            this.data = await app.api.get('/configuration/settings');
        } catch (error) {
            console.warn('Impossible de charger les paramètres:', error);
        }
    }

    async destroy() {
        console.log('🗑️ Configuration Module - Nettoyé');
    }
}

// Enregistrement du module
const configurationModule = new ConfigurationModule();
if (window.app) {
    window.app.registerModule('configuration', configurationModule);
} else {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('configuration', configurationModule);
            }
        }, 100);
    });
}

console.log('🔧 Configuration Module - Chargé');
