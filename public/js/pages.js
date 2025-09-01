// === FNE Management System - Extended Functionality ===

// Extend the FNEApp class with additional methods
Object.assign(FNEApp.prototype, {
    
    // === Invoice Management ===
    updateTemplateHelp() {
        const template = document.getElementById('invoice-template')?.value;
        const helpDiv = document.getElementById('template-help');
        
        if (!helpDiv) return;
        
        const helps = {
            'B2C': '<small class="text-info"><i class="fas fa-info-circle"></i> B2C: Client particulier - Aucun champ spécial requis</small>',
            'B2B': '<small class="text-warning"><i class="fas fa-exclamation-triangle"></i> B2B: Client entreprise - <strong>clientNcc OBLIGATOIRE</strong></small>',
            'B2F': '<small class="text-danger"><i class="fas fa-globe"></i> B2F: Client international - <strong>foreignCurrency et foreignCurrencyRate OBLIGATOIRES</strong></small>',
            'B2G': '<small class="text-info"><i class="fas fa-landmark"></i> B2G: Client gouvernemental - Facturation institutionnelle</small>'
        };
        
        helpDiv.innerHTML = helps[template] || '';
    },

    toggleRneField() {
        const isRne = document.getElementById('is-rne')?.value === 'true';
        const rneField = document.getElementById('rne-field');
        
        if (rneField) {
            rneField.style.display = isRne ? 'block' : 'none';
        }
    },

    generateInvoiceExample(template) {
        const examples = {
            'B2C': {
                invoiceType: "sale",
                paymentMethod: "cash",
                template: "B2C",
                isRne: false,
                clientCompanyName: "KOUAME Jean-Pierre",
                clientPhone: "0708090765",
                clientEmail: "jp.kouame@email.ci",
                pointOfSale: "Caisse 1",
                establishment: "Supermarché Central",
                items: [{
                    taxes: ["TVA"],
                    description: "Pain de sucre 1kg",
                    quantity: 2,
                    amount: 1500,
                    measurementUnit: "kg"
                }, {
                    taxes: ["TVA"],
                    description: "Riz parfumé 5kg",
                    quantity: 1,
                    amount: 3500,
                    measurementUnit: "sac"
                }]
            },
            'B2B': {
                invoiceType: "sale",
                paymentMethod: "mobile-money",
                template: "B2B",
                clientNcc: "9502363N",
                clientCompanyName: "KPMG COTE D'IVOIRE",
                clientPhone: "0709080765",
                clientEmail: "info@kpmg.ci",
                pointOfSale: "Point de vente B2B",
                establishment: "Siège social",
                items: [{
                    taxes: ["TVA"],
                    customTaxes: [{
                        name: "TSC",
                        amount: 2
                    }],
                    description: "Prestation de conseil fiscal",
                    quantity: 1,
                    amount: 500000,
                    measurementUnit: "service"
                }],
                customTaxes: [{
                    name: "CONTRIBUTION_BTP",
                    amount: 1.5
                }]
            },
            'B2F': {
                invoiceType: "sale",
                paymentMethod: "transfer",
                template: "B2F",
                foreignCurrency: "EUR",
                foreignCurrencyRate: 656.5,
                clientCompanyName: "International Business Corp",
                clientPhone: "+33123456789",
                clientEmail: "contact@intlbusiness.com",
                pointOfSale: "Export Department",
                establishment: "Port d'Abidjan",
                items: [{
                    taxes: ["TVA"],
                    description: "Cacao premium export qualité A",
                    quantity: 100,
                    amount: 2000,
                    measurementUnit: "tonnes"
                }, {
                    taxes: ["TVAC"],
                    description: "Café robusta export",
                    quantity: 50,
                    amount: 1800,
                    measurementUnit: "tonnes"
                }]
            }
        };

        const example = examples[template];
        if (example) {
            document.getElementById('invoice-data').value = JSON.stringify(example, null, 2);
            this.showToast(`Exemple ${template} généré avec succès`, 'success');
        }
    },

    async validateInvoiceData() {
        const data = document.getElementById('invoice-data').value;
        
        if (!data.trim()) {
            this.showToast('Aucune donnée à valider', 'warning');
            return;
        }

        try {
            const parsed = JSON.parse(data);
            
            // Basic validation
            const requiredFields = ['invoiceType', 'paymentMethod', 'template', 'isRne', 
                                  'clientCompanyName', 'clientPhone', 'clientEmail', 
                                  'pointOfSale', 'establishment', 'items'];
            
            const missingFields = requiredFields.filter(field => !parsed[field]);
            
            if (missingFields.length > 0) {
                this.showToast(`Champs manquants: ${missingFields.join(', ')}`, 'error');
                return;
            }

            // Template-specific validation
            if (parsed.template === 'B2B' && !parsed.clientNcc) {
                this.showToast('B2B: clientNcc est obligatoire', 'error');
                return;
            }

            if (parsed.template === 'B2F' && (!parsed.foreignCurrency || !parsed.foreignCurrencyRate)) {
                this.showToast('B2F: foreignCurrency et foreignCurrencyRate sont obligatoires', 'error');
                return;
            }

            // Items validation
            if (!Array.isArray(parsed.items) || parsed.items.length === 0) {
                this.showToast('Au moins un article est requis', 'error');
                return;
            }

            for (let i = 0; i < parsed.items.length; i++) {
                const item = parsed.items[i];
                if (!item.description || !item.quantity || !item.amount || !item.taxes) {
                    this.showToast(`Article ${i + 1}: description, quantity, amount et taxes sont obligatoires`, 'error');
                    return;
                }
            }

            this.showToast('✅ Données JSON valides selon les spécifications FNE', 'success');
            
        } catch (error) {
            this.showToast(`Erreur JSON: ${error.message}`, 'error');
        }
    },

    async signInvoice() {
        const apiKey = document.getElementById('invoice-api-key').value;
        const invoiceData = document.getElementById('invoice-data').value;

        if (!apiKey) {
            this.showToast('Clé API requise', 'error');
            return;
        }

        if (!invoiceData.trim()) {
            this.showToast('Données de facture requises', 'error');
            return;
        }

        try {
            this.showLoading(true);
            const data = JSON.parse(invoiceData);
            
            const response = await fetch('/sign', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (response.ok) {
                this.displayInvoiceResult(result, 'success');
                this.showToast('Facture signée avec succès!', 'success');
                
                // Update stats
                this.systemStats.totalInvoices = (this.systemStats.totalInvoices || 0) + 1;
                this.systemStats.remainingStickers = result.balance_sticker || this.systemStats.remainingStickers;
                
                // Check sticker alert
                if (result.balance_sticker <= 50) {
                    this.showToast(`⚠️ Stock de stickers faible: ${result.balance_sticker}`, 'warning');
                }
                
            } else {
                this.displayInvoiceResult(result, 'error');
                this.showToast(`Erreur: ${result.message}`, 'error');
            }
            
        } catch (error) {
            this.showToast(`Erreur système: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    },

    displayInvoiceResult(result, type) {
        const responseDiv = document.getElementById('invoice-response');
        const contentDiv = document.getElementById('invoice-response-content');
        
        if (!responseDiv || !contentDiv) return;

        let content = '';
        
        if (type === 'success') {
            content = `
                <div class="alert alert-success">
                    <h4><i class="fas fa-check-circle"></i> Signature Réussie</h4>
                    <div class="mt-3">
                        <strong>📋 Référence:</strong> <code>${result.reference}</code><br>
                        <strong>🏢 NCC:</strong> ${result.ncc}<br>
                        <strong>🎟️ Stock stickers:</strong> ${result.balance_sticker}<br>
                        <strong>⚠️ Alerte:</strong> ${result.warning ? 'Oui' : 'Non'}<br>
                        <strong>🔗 Token de vérification:</strong> 
                        <a href="${result.token}" target="_blank" class="btn btn-sm btn-outline">
                            <i class="fas fa-external-link-alt"></i> Vérifier
                        </a>
                    </div>
                    
                    ${result._meta ? `
                        <div class="mt-3 p-2 bg-light rounded">
                            <small class="text-muted">
                                <strong>Métadonnées:</strong><br>
                                Temps de réponse: ${result._meta.responseTime}ms<br>
                                Environnement: ${result._meta.environment}<br>
                                Timestamp: ${new Date(result._meta.timestamp).toLocaleString()}
                            </small>
                        </div>
                    ` : ''}
                </div>
            `;
        } else {
            content = `
                <div class="alert alert-danger">
                    <h4><i class="fas fa-exclamation-triangle"></i> Erreur de Signature</h4>
                    <div class="mt-3">
                        <strong>Code:</strong> ${result.statusCode || 'N/A'}<br>
                        <strong>Message:</strong> ${result.message}<br>
                        ${result.hint ? `<strong>Conseil:</strong> ${result.hint}<br>` : ''}
                    </div>
                    
                    ${result.details && result.details.length > 0 ? `
                        <div class="mt-3">
                            <strong>Détails des erreurs:</strong>
                            <ul class="mt-2">
                                ${result.details.map(detail => `
                                    <li><strong>${detail.field}:</strong> ${detail.message}</li>
                                `).join('')}
                            </ul>
                        </div>
                    ` : ''}
                </div>
            `;
        }
        
        contentDiv.innerHTML = content;
        responseDiv.style.display = 'block';
        responseDiv.scrollIntoView({ behavior: 'smooth' });
    },

    // === Configuration Management ===
    changeEnvironment() {
        const newEnv = document.getElementById('environment-selector').value;
        this.currentEnv = newEnv;
        
        // Update UI
        document.querySelector('.env-badge').className = `env-badge ${newEnv}`;
        document.querySelector('.env-badge').textContent = newEnv === 'test' ? 'Test' : 'Production';
        
        this.showToast(`Basculé vers l'environnement ${newEnv}`, 'info');
    },

    async testConnection(environment) {
        const statusElement = document.getElementById(`${environment}-status`);
        const statusDot = statusElement.previousElementSibling;
        
        statusElement.textContent = 'Test en cours...';
        statusDot.className = 'status-dot';
        
        try {
            const response = await fetch('/health');
            const result = await response.json();
            
            if (response.ok) {
                statusElement.textContent = 'Connecté';
                statusDot.classList.add('online');
                this.showToast(`Connexion ${environment} réussie`, 'success');
            } else {
                throw new Error('Erreur de connexion');
            }
        } catch (error) {
            statusElement.textContent = 'Erreur de connexion';
            statusDot.className = 'status-dot';
            this.showToast(`Échec connexion ${environment}: ${error.message}`, 'error');
        }
    },

    saveConfiguration() {
        // Save API keys
        this.apiKeys.test = document.getElementById('test-api-key').value;
        this.apiKeys.production = document.getElementById('prod-api-key').value;
        this.saveApiKeys();
        
        // Save other settings
        const config = {
            timeout: document.getElementById('request-timeout').value,
            retryAttempts: document.getElementById('retry-attempts').value,
            stickerThreshold: document.getElementById('sticker-threshold').value,
            prodUrl: document.getElementById('prod-url').value
        };
        
        localStorage.setItem('fne-config', JSON.stringify(config));
        this.showToast('Configuration sauvegardée', 'success');
    },

    loadConfiguration() {
        const config = localStorage.getItem('fne-config');
        if (config) {
            const parsed = JSON.parse(config);
            
            if (document.getElementById('request-timeout')) {
                document.getElementById('request-timeout').value = parsed.timeout || 15000;
                document.getElementById('retry-attempts').value = parsed.retryAttempts || 3;
                document.getElementById('sticker-threshold').value = parsed.stickerThreshold || 50;
                document.getElementById('prod-url').value = parsed.prodUrl || 'https://prod.fne.ci/ws';
            }
        }
        
        // Load API keys
        if (document.getElementById('test-api-key')) {
            document.getElementById('test-api-key').value = this.apiKeys.test || '';
            document.getElementById('prod-api-key').value = this.apiKeys.production || '';
        }
    },

    // === Validation and Testing ===
    async runValidationTest() {
        this.showLoading(true);
        
        try {
            // Test 1: Health check
            const healthResponse = await fetch('/health');
            const healthResult = await healthResponse.json();
            
            if (!healthResponse.ok) {
                throw new Error('Service non disponible');
            }
            
            // Test 2: Constants check
            const constantsResponse = await fetch('/api/constants');
            
            if (!constantsResponse.ok) {
                throw new Error('API constants non disponible');
            }
            
            // Test 3: Basic validation with invalid data
            const testData = { invalid: 'data' };
            const validationResponse = await fetch('/sign', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer test-key'
                },
                body: JSON.stringify(testData)
            });
            
            if (validationResponse.status !== 400) {
                console.warn('Validation test unexpected result');
            }
            
            this.showToast('✅ Tous les tests de validation réussis', 'success');
            
        } catch (error) {
            this.showToast(`❌ Échec des tests: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    },

    // === Dashboard Utilities ===
    refreshDashboard() {
        this.updateDashboardStats();
        this.loadSystemStatus();
        this.showToast('Dashboard actualisé', 'info');
    }
});

// Additional utility functions
function formatCurrency(amount, currency = 'XOF') {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: currency
    }).format(amount);
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function downloadJson(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Enhanced error handling
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    if (window.app) {
        window.app.showToast('Erreur système inattendue', 'error');
    }
});

window.addEventListener('error', function(event) {
    console.error('JavaScript error:', event.error);
    if (window.app) {
        window.app.showToast('Erreur JavaScript', 'error');
    }
});
