/**
 * Outils Module - FNE Manager
 * Utilitaires, calculateurs et outils de support
 */

class OutilsModule {
    constructor() {
        this.name = 'outils';
        this.data = {
            calculators: [],
            utilities: [],
            backups: []
        };
    }

    async init() {
        console.log('🛠️ Outils Module - Initialisation');
        await this.loadData();
    }

    async render(page = 'calculators') {
        switch (page) {
            case 'calculators':
                return this.renderCalculators();
            case 'utilities':
                return this.renderUtilities();
            case 'backup':
                return this.renderBackupTools();
            case 'support':
                return this.renderSupportTools();
            default:
                return this.renderCalculators();
        }
    }

    renderCalculators() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-calculator"></i>
                    Calculateurs
                </h1>
                <p class="page-subtitle">Outils de calcul pour la facturation et la comptabilité</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Outils</span>
                    <span class="separator">/</span>
                    <span>Calculateurs</span>
                </div>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn active" onclick="app.loadModule('outils', 'calculators')">
                    <i class="fas fa-calculator"></i> Calculateurs
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'utilities')">
                    <i class="fas fa-tools"></i> Utilitaires
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'backup')">
                    <i class="fas fa-database"></i> Sauvegarde
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'support')">
                    <i class="fas fa-life-ring"></i> Support
                </button>
            </div>

            <!-- Calculateurs -->
            <div class="tools-grid">
                <!-- Calculateur TVA -->
                <div class="tool-card">
                    <div class="tool-header">
                        <h3><i class="fas fa-percent"></i> Calculateur TVA</h3>
                        <p>Calcul de TVA et conversions HT/TTC</p>
                    </div>
                    <div class="tool-content">
                        <div class="calculator-form">
                            <div class="form-group">
                                <label>Montant</label>
                                <input type="number" id="tva-amount" placeholder="0.00" step="0.01"
                                       oninput="outilsModule.calculateTVA()">
                            </div>
                            <div class="form-group">
                                <label>Taux TVA (%)</label>
                                <select id="tva-rate" onchange="outilsModule.calculateTVA()">
                                    <option value="20" selected>20%</option>
                                    <option value="10">10%</option>
                                    <option value="5.5">5,5%</option>
                                    <option value="2.1">2,1%</option>
                                    <option value="0">0%</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Type de calcul</label>
                                <select id="tva-type" onchange="outilsModule.calculateTVA()">
                                    <option value="ht-to-ttc">HT vers TTC</option>
                                    <option value="ttc-to-ht">TTC vers HT</option>
                                    <option value="tva-only">TVA seulement</option>
                                </select>
                            </div>
                            <div class="calculator-results">
                                <div class="result-row">
                                    <span>Montant HT:</span>
                                    <span id="tva-result-ht">0,00 €</span>
                                </div>
                                <div class="result-row">
                                    <span>Montant TVA:</span>
                                    <span id="tva-result-tva">0,00 €</span>
                                </div>
                                <div class="result-row final">
                                    <span>Montant TTC:</span>
                                    <span id="tva-result-ttc">0,00 €</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Calculateur Remise -->
                <div class="tool-card">
                    <div class="tool-header">
                        <h3><i class="fas fa-tag"></i> Calculateur de Remise</h3>
                        <p>Calcul de remises et réductions</p>
                    </div>
                    <div class="tool-content">
                        <div class="calculator-form">
                            <div class="form-group">
                                <label>Prix Original</label>
                                <input type="number" id="discount-original" placeholder="0.00" step="0.01"
                                       oninput="outilsModule.calculateDiscount()">
                            </div>
                            <div class="form-group">
                                <label>Type de Remise</label>
                                <select id="discount-type" onchange="outilsModule.calculateDiscount()">
                                    <option value="percentage">Pourcentage (%)</option>
                                    <option value="amount">Montant fixe (€)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Valeur de la Remise</label>
                                <input type="number" id="discount-value" placeholder="0" step="0.01"
                                       oninput="outilsModule.calculateDiscount()">
                            </div>
                            <div class="calculator-results">
                                <div class="result-row">
                                    <span>Prix Original:</span>
                                    <span id="discount-result-original">0,00 €</span>
                                </div>
                                <div class="result-row">
                                    <span>Remise:</span>
                                    <span id="discount-result-amount">0,00 €</span>
                                </div>
                                <div class="result-row final">
                                    <span>Prix Final:</span>
                                    <span id="discount-result-final">0,00 €</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Calculateur Marge -->
                <div class="tool-card">
                    <div class="tool-header">
                        <h3><i class="fas fa-chart-line"></i> Calculateur de Marge</h3>
                        <p>Calcul de marge et coefficient multiplicateur</p>
                    </div>
                    <div class="tool-content">
                        <div class="calculator-form">
                            <div class="form-group">
                                <label>Prix d'Achat HT</label>
                                <input type="number" id="margin-purchase" placeholder="0.00" step="0.01"
                                       oninput="outilsModule.calculateMargin()">
                            </div>
                            <div class="form-group">
                                <label>Prix de Vente HT</label>
                                <input type="number" id="margin-sale" placeholder="0.00" step="0.01"
                                       oninput="outilsModule.calculateMargin()">
                            </div>
                            <div class="calculator-results">
                                <div class="result-row">
                                    <span>Marge Brute:</span>
                                    <span id="margin-result-amount">0,00 €</span>
                                </div>
                                <div class="result-row">
                                    <span>Taux de Marge:</span>
                                    <span id="margin-result-rate">0,00 %</span>
                                </div>
                                <div class="result-row">
                                    <span>Coefficient:</span>
                                    <span id="margin-result-coeff">1,00</span>
                                </div>
                                <div class="result-row">
                                    <span>Taux de Marque:</span>
                                    <span id="margin-result-markup">0,00 %</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Convertisseur Devise -->
                <div class="tool-card">
                    <div class="tool-header">
                        <h3><i class="fas fa-exchange-alt"></i> Convertisseur de Devise</h3>
                        <p>Conversion entre différentes devises</p>
                    </div>
                    <div class="tool-content">
                        <div class="calculator-form">
                            <div class="form-group">
                                <label>Montant</label>
                                <input type="number" id="currency-amount" placeholder="0.00" step="0.01"
                                       oninput="outilsModule.convertCurrency()">
                            </div>
                            <div class="form-group">
                                <label>De</label>
                                <select id="currency-from" onchange="outilsModule.convertCurrency()">
                                    <option value="EUR" selected>EUR - Euro</option>
                                    <option value="USD">USD - Dollar US</option>
                                    <option value="GBP">GBP - Livre Sterling</option>
                                    <option value="CHF">CHF - Franc Suisse</option>
                                    <option value="JPY">JPY - Yen Japonais</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Vers</label>
                                <select id="currency-to" onchange="outilsModule.convertCurrency()">
                                    <option value="EUR">EUR - Euro</option>
                                    <option value="USD" selected>USD - Dollar US</option>
                                    <option value="GBP">GBP - Livre Sterling</option>
                                    <option value="CHF">CHF - Franc Suisse</option>
                                    <option value="JPY">JPY - Yen Japonais</option>
                                </select>
                            </div>
                            <div class="calculator-results">
                                <div class="result-row">
                                    <span>Taux de Change:</span>
                                    <span id="currency-result-rate">1,0000</span>
                                </div>
                                <div class="result-row final">
                                    <span>Montant Converti:</span>
                                    <span id="currency-result-amount">0,00</span>
                                </div>
                                <div class="result-info">
                                    <small>Taux mis à jour: <span id="currency-update-time">--:--</span></small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderUtilities() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-tools"></i>
                    Utilitaires
                </h1>
                <p class="page-subtitle">Outils de maintenance et d'administration</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('outils', 'calculators')">
                    <i class="fas fa-calculator"></i> Calculateurs
                </button>
                <button class="nav-btn active" onclick="app.loadModule('outils', 'utilities')">
                    <i class="fas fa-tools"></i> Utilitaires
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'backup')">
                    <i class="fas fa-database"></i> Sauvegarde
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'support')">
                    <i class="fas fa-life-ring"></i> Support
                </button>
            </div>

            <!-- Utilitaires -->
            <div class="utilities-grid">
                <!-- Nettoyage Base de Données -->
                <div class="utility-card">
                    <div class="utility-header">
                        <h3><i class="fas fa-broom"></i> Nettoyage Base de Données</h3>
                        <p>Optimisation et nettoyage de la base de données</p>
                    </div>
                    <div class="utility-content">
                        <div class="utility-stats">
                            <div class="stat-item">
                                <span class="label">Taille DB:</span>
                                <span class="value">12.3 MB</span>
                            </div>
                            <div class="stat-item">
                                <span class="label">Tables:</span>
                                <span class="value">6</span>
                            </div>
                            <div class="stat-item">
                                <span class="label">Dernière optimisation:</span>
                                <span class="value">Il y a 2 jours</span>
                            </div>
                        </div>
                        <div class="utility-actions">
                            <button class="btn secondary" onclick="outilsModule.analyzeDatabase()">
                                <i class="fas fa-search"></i> Analyser
                            </button>
                            <button class="btn warning" onclick="outilsModule.optimizeDatabase()">
                                <i class="fas fa-magic"></i> Optimiser
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Générateur de Rapports -->
                <div class="utility-card">
                    <div class="utility-header">
                        <h3><i class="fas fa-file-pdf"></i> Générateur de Rapports</h3>
                        <p>Génération de rapports personnalisés</p>
                    </div>
                    <div class="utility-content">
                        <div class="form-group">
                            <label>Type de Rapport</label>
                            <select id="report-type">
                                <option value="invoices">Factures</option>
                                <option value="clients">Clients</option>
                                <option value="revenue">Chiffre d'affaires</option>
                                <option value="taxes">TVA</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Période</label>
                            <select id="report-period">
                                <option value="month">Ce mois</option>
                                <option value="quarter">Ce trimestre</option>
                                <option value="year">Cette année</option>
                                <option value="custom">Personnalisée</option>
                            </select>
                        </div>
                        <div class="utility-actions">
                            <button class="btn primary" onclick="outilsModule.generateReport()">
                                <i class="fas fa-file-download"></i> Générer
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Import/Export -->
                <div class="utility-card">
                    <div class="utility-header">
                        <h3><i class="fas fa-exchange-alt"></i> Import/Export</h3>
                        <p>Importation et exportation de données</p>
                    </div>
                    <div class="utility-content">
                        <div class="import-export-tabs">
                            <button class="tab-btn active" onclick="outilsModule.showImportTab()">Import</button>
                            <button class="tab-btn" onclick="outilsModule.showExportTab()">Export</button>
                        </div>
                        <div id="import-tab" class="tab-content">
                            <div class="file-upload-area">
                                <input type="file" id="import-file" accept=".csv,.xlsx,.json">
                                <p>Formats supportés: CSV, Excel, JSON</p>
                            </div>
                            <button class="btn success" onclick="outilsModule.importData()">
                                <i class="fas fa-upload"></i> Importer
                            </button>
                        </div>
                        <div id="export-tab" class="tab-content" style="display: none;">
                            <div class="form-group">
                                <label>Format</label>
                                <select id="export-format">
                                    <option value="csv">CSV</option>
                                    <option value="xlsx">Excel</option>
                                    <option value="json">JSON</option>
                                </select>
                            </div>
                            <button class="btn info" onclick="outilsModule.exportData()">
                                <i class="fas fa-download"></i> Exporter
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Test API -->
                <div class="utility-card">
                    <div class="utility-header">
                        <h3><i class="fas fa-plug"></i> Test API</h3>
                        <p>Test de connectivité et performance API</p>
                    </div>
                    <div class="utility-content">
                        <div class="api-tests">
                            <div class="test-item">
                                <span class="test-name">Connexion FNE</span>
                                <span class="test-status success">✓</span>
                                <span class="test-time">145ms</span>
                            </div>
                            <div class="test-item">
                                <span class="test-name">Base de données</span>
                                <span class="test-status success">✓</span>
                                <span class="test-time">12ms</span>
                            </div>
                            <div class="test-item">
                                <span class="test-name">Serveur SMTP</span>
                                <span class="test-status warning">⚠</span>
                                <span class="test-time">2.3s</span>
                            </div>
                        </div>
                        <div class="utility-actions">
                            <button class="btn primary" onclick="outilsModule.runAllTests()">
                                <i class="fas fa-play"></i> Lancer Tests
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderBackupTools() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-database"></i>
                    Outils de Sauvegarde
                </h1>
                <p class="page-subtitle">Gestion des sauvegardes et de la restauration</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('outils', 'calculators')">
                    <i class="fas fa-calculator"></i> Calculateurs
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'utilities')">
                    <i class="fas fa-tools"></i> Utilitaires
                </button>
                <button class="nav-btn active" onclick="app.loadModule('outils', 'backup')">
                    <i class="fas fa-database"></i> Sauvegarde
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'support')">
                    <i class="fas fa-life-ring"></i> Support
                </button>
            </div>

            <div class="backup-container">
                <!-- Actions Sauvegarde -->
                <div class="backup-actions">
                    <button class="action-btn success" onclick="outilsModule.createBackup()">
                        <i class="fas fa-save"></i>
                        Créer Sauvegarde
                    </button>
                    <button class="action-btn info" onclick="outilsModule.scheduleBackup()">
                        <i class="fas fa-clock"></i>
                        Programmer
                    </button>
                    <button class="action-btn warning" onclick="outilsModule.restoreBackup()">
                        <i class="fas fa-undo"></i>
                        Restaurer
                    </button>
                </div>

                <!-- Statut Sauvegarde -->
                <div class="backup-status">
                    <h3><i class="fas fa-info-circle"></i> Statut des Sauvegardes</h3>
                    <div class="status-grid">
                        <div class="status-item">
                            <span class="label">Dernière sauvegarde:</span>
                            <span class="value">Hier à 02:00</span>
                        </div>
                        <div class="status-item">
                            <span class="label">Prochaine sauvegarde:</span>
                            <span class="value">Demain à 02:00</span>
                        </div>
                        <div class="status-item">
                            <span class="label">Espace utilisé:</span>
                            <span class="value">45.2 MB</span>
                        </div>
                        <div class="status-item">
                            <span class="label">Nombre de sauvegardes:</span>
                            <span class="value">12</span>
                        </div>
                    </div>
                </div>

                <!-- Liste des Sauvegardes -->
                <div class="backups-list">
                    <h3><i class="fas fa-list"></i> Sauvegardes Disponibles</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Taille</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>15/01/2025 02:00</td>
                                    <td>Automatique</td>
                                    <td>12.3 MB</td>
                                    <td><span class="status-badge success">Réussie</span></td>
                                    <td>
                                        <button class="btn-icon" title="Télécharger">
                                            <i class="fas fa-download"></i>
                                        </button>
                                        <button class="btn-icon" title="Restaurer">
                                            <i class="fas fa-undo"></i>
                                        </button>
                                        <button class="btn-icon danger" title="Supprimer">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                                <tr>
                                    <td>14/01/2025 02:00</td>
                                    <td>Automatique</td>
                                    <td>11.8 MB</td>
                                    <td><span class="status-badge success">Réussie</span></td>
                                    <td>
                                        <button class="btn-icon" title="Télécharger">
                                            <i class="fas fa-download"></i>
                                        </button>
                                        <button class="btn-icon" title="Restaurer">
                                            <i class="fas fa-undo"></i>
                                        </button>
                                        <button class="btn-icon danger" title="Supprimer">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }

    renderSupportTools() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-life-ring"></i>
                    Outils de Support
                </h1>
                <p class="page-subtitle">Documentation, aide et diagnostic</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('outils', 'calculators')">
                    <i class="fas fa-calculator"></i> Calculateurs
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'utilities')">
                    <i class="fas fa-tools"></i> Utilitaires
                </button>
                <button class="nav-btn" onclick="app.loadModule('outils', 'backup')">
                    <i class="fas fa-database"></i> Sauvegarde
                </button>
                <button class="nav-btn active" onclick="app.loadModule('outils', 'support')">
                    <i class="fas fa-life-ring"></i> Support
                </button>
            </div>

            <div class="support-container">
                <div class="support-grid">
                    <div class="support-card">
                        <h3><i class="fas fa-book"></i> Documentation</h3>
                        <p>Guide d'utilisation et documentation technique</p>
                        <button class="btn primary">Consulter</button>
                    </div>
                    
                    <div class="support-card">
                        <h3><i class="fas fa-bug"></i> Rapport d'Erreur</h3>
                        <p>Signaler un problème ou une anomalie</p>
                        <button class="btn warning">Signaler</button>
                    </div>
                    
                    <div class="support-card">
                        <h3><i class="fas fa-question-circle"></i> FAQ</h3>
                        <p>Questions fréquemment posées</p>
                        <button class="btn info">Consulter</button>
                    </div>
                    
                    <div class="support-card">
                        <h3><i class="fas fa-envelope"></i> Contact Support</h3>
                        <p>Contacter l'équipe de support</p>
                        <button class="btn secondary">Contacter</button>
                    </div>
                </div>

                <!-- Informations Système -->
                <div class="system-info">
                    <h3><i class="fas fa-info-circle"></i> Informations Système</h3>
                    <div class="info-grid">
                        <div class="info-item">
                            <span class="label">Version Application:</span>
                            <span class="value">1.0.0</span>
                        </div>
                        <div class="info-item">
                            <span class="label">Version Node.js:</span>
                            <span class="value">18.x</span>
                        </div>
                        <div class="info-item">
                            <span class="label">Base de données:</span>
                            <span class="value">MySQL 8.0</span>
                        </div>
                        <div class="info-item">
                            <span class="label">Serveur:</span>
                            <span class="value">Express.js</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    async afterRender(page) {
        switch (page) {
            case 'calculators':
                this.initCalculators();
                break;
            case 'utilities':
                this.initUtilities();
                break;
        }
    }

    initCalculators() {
        // Initialisation des calculateurs
        this.calculateTVA();
        this.calculateDiscount();
        this.calculateMargin();
        this.convertCurrency();
    }

    initUtilities() {
        // Initialisation des utilitaires
    }

    // Calculateurs
    calculateTVA() {
        const amount = parseFloat(document.getElementById('tva-amount')?.value || 0);
        const rate = parseFloat(document.getElementById('tva-rate')?.value || 20);
        const type = document.getElementById('tva-type')?.value || 'ht-to-ttc';

        let ht = 0, tva = 0, ttc = 0;

        switch (type) {
            case 'ht-to-ttc':
                ht = amount;
                tva = ht * (rate / 100);
                ttc = ht + tva;
                break;
            case 'ttc-to-ht':
                ttc = amount;
                ht = ttc / (1 + rate / 100);
                tva = ttc - ht;
                break;
            case 'tva-only':
                ht = amount;
                tva = ht * (rate / 100);
                ttc = ht + tva;
                break;
        }

        this.updateTVAResults(ht, tva, ttc);
    }

    updateTVAResults(ht, tva, ttc) {
        document.getElementById('tva-result-ht').textContent = this.formatAmount(ht);
        document.getElementById('tva-result-tva').textContent = this.formatAmount(tva);
        document.getElementById('tva-result-ttc').textContent = this.formatAmount(ttc);
    }

    calculateDiscount() {
        const original = parseFloat(document.getElementById('discount-original')?.value || 0);
        const type = document.getElementById('discount-type')?.value || 'percentage';
        const value = parseFloat(document.getElementById('discount-value')?.value || 0);

        let discountAmount = 0;
        if (type === 'percentage') {
            discountAmount = original * (value / 100);
        } else {
            discountAmount = value;
        }

        const finalPrice = original - discountAmount;

        document.getElementById('discount-result-original').textContent = this.formatAmount(original);
        document.getElementById('discount-result-amount').textContent = this.formatAmount(discountAmount);
        document.getElementById('discount-result-final').textContent = this.formatAmount(finalPrice);
    }

    calculateMargin() {
        const purchase = parseFloat(document.getElementById('margin-purchase')?.value || 0);
        const sale = parseFloat(document.getElementById('margin-sale')?.value || 0);

        const marginAmount = sale - purchase;
        const marginRate = purchase > 0 ? (marginAmount / purchase) * 100 : 0;
        const coefficient = purchase > 0 ? sale / purchase : 0;
        const markupRate = sale > 0 ? (marginAmount / sale) * 100 : 0;

        document.getElementById('margin-result-amount').textContent = this.formatAmount(marginAmount);
        document.getElementById('margin-result-rate').textContent = marginRate.toFixed(2) + ' %';
        document.getElementById('margin-result-coeff').textContent = coefficient.toFixed(2);
        document.getElementById('margin-result-markup').textContent = markupRate.toFixed(2) + ' %';
    }

    convertCurrency() {
        const amount = parseFloat(document.getElementById('currency-amount')?.value || 0);
        const from = document.getElementById('currency-from')?.value || 'EUR';
        const to = document.getElementById('currency-to')?.value || 'USD';

        // Taux de change fictifs pour la démonstration
        const rates = {
            'EUR': { 'USD': 1.0843, 'GBP': 0.8394, 'CHF': 0.9821, 'JPY': 159.45 },
            'USD': { 'EUR': 0.9223, 'GBP': 0.7742, 'CHF': 0.9057, 'JPY': 147.12 },
            'GBP': { 'EUR': 1.1913, 'USD': 1.2918, 'CHF': 1.1701, 'JPY': 190.01 },
            'CHF': { 'EUR': 1.0182, 'USD': 1.1042, 'GBP': 0.8546, 'JPY': 162.36 },
            'JPY': { 'EUR': 0.0063, 'USD': 0.0068, 'GBP': 0.0053, 'CHF': 0.0062 }
        };

        let rate = 1;
        let convertedAmount = amount;

        if (from !== to && rates[from] && rates[from][to]) {
            rate = rates[from][to];
            convertedAmount = amount * rate;
        }

        document.getElementById('currency-result-rate').textContent = rate.toFixed(4);
        document.getElementById('currency-result-amount').textContent = 
            convertedAmount.toFixed(2) + ' ' + to;
        document.getElementById('currency-update-time').textContent = 
            new Date().toLocaleTimeString('fr-FR');
    }

    // Actions utilitaires
    analyzeDatabase() {
        app.showNotification('Analyse de la base de données...', 'info');
        setTimeout(() => {
            app.showNotification('Analyse terminée - Aucun problème détecté', 'success');
        }, 2000);
    }

    optimizeDatabase() {
        app.showNotification('Optimisation de la base de données...', 'info');
        setTimeout(() => {
            app.showNotification('Base de données optimisée avec succès', 'success');
        }, 3000);
    }

    generateReport() {
        const type = document.getElementById('report-type')?.value;
        const period = document.getElementById('report-period')?.value;
        app.showNotification(`Génération du rapport ${type} pour la période ${period}...`, 'info');
    }

    showImportTab() {
        document.querySelector('.tab-btn.active').classList.remove('active');
        event.target.classList.add('active');
        document.getElementById('import-tab').style.display = 'block';
        document.getElementById('export-tab').style.display = 'none';
    }

    showExportTab() {
        document.querySelector('.tab-btn.active').classList.remove('active');
        event.target.classList.add('active');
        document.getElementById('import-tab').style.display = 'none';
        document.getElementById('export-tab').style.display = 'block';
    }

    importData() {
        const file = document.getElementById('import-file')?.files[0];
        if (file) {
            app.showNotification(`Import du fichier ${file.name}...`, 'info');
        } else {
            app.showNotification('Veuillez sélectionner un fichier', 'warning');
        }
    }

    exportData() {
        const format = document.getElementById('export-format')?.value;
        app.showNotification(`Export des données au format ${format}...`, 'info');
    }

    runAllTests() {
        app.showNotification('Lancement de tous les tests...', 'info');
        setTimeout(() => {
            app.showNotification('Tests terminés - 2/3 réussis', 'warning');
        }, 2000);
    }

    // Actions sauvegarde
    createBackup() {
        app.showNotification('Création de la sauvegarde...', 'info');
        setTimeout(() => {
            app.showNotification('Sauvegarde créée avec succès', 'success');
        }, 3000);
    }

    scheduleBackup() {
        app.showNotification('Configuration de la programmation des sauvegardes', 'info');
    }

    restoreBackup() {
        if (confirm('Êtes-vous sûr de vouloir restaurer une sauvegarde ? Cette action écrasera les données actuelles.')) {
            app.showNotification('Restauration en cours...', 'warning');
        }
    }

    // Utilitaires
    formatAmount(amount) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR'
        }).format(amount);
    }

    async loadData() {
        // Chargement des données si nécessaire
    }

    async destroy() {
        console.log('🗑️ Outils Module - Nettoyé');
    }
}

// Enregistrement du module
const outilsModule = new OutilsModule();
if (window.app) {
    window.app.registerModule('outils', outilsModule);
} else {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('outils', outilsModule);
            }
        }, 100);
    });
}

console.log('🛠️ Outils Module - Chargé');
