/**
 * Facturation Module - FNE Manager
 * Gestion des factures, avoirs et signatures électroniques
 */

class FacturationModule {
    constructor() {
        this.name = 'facturation';
        this.data = {
            invoices: [],
            refunds: [],
            templates: [],
            currentInvoice: null
        };
        this.formValidation = new FacturationValidator();
    }

    /**
     * Initialisation du module
     */
    async init() {
        console.log('🧾 Facturation Module - Initialisation');
        
        try {
            await this.loadTemplates();
            this.initFormHandlers();
            
        } catch (error) {
            console.error('Erreur lors de l\'initialisation de la facturation:', error);
        }
    }

    /**
     * Rendu du module selon la page
     */
    async render(page = 'invoice') {
        switch (page) {
            case 'invoice':
                return this.renderInvoiceForm();
            case 'refund':
                return this.renderRefundForm();
            case 'history':
                return this.renderHistory();
            case 'templates':
                return this.renderTemplates();
            case 'validation':
                return this.renderValidation();
            default:
                return this.renderInvoiceForm();
        }
    }

    /**
     * Formulaire de création de facture
     */
    renderInvoiceForm() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-file-invoice"></i>
                    Création de Facture
                </h1>
                <p class="page-subtitle">Générer et signer une nouvelle facture électronique</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Facturation</span>
                    <span class="separator">/</span>
                    <span>Nouvelle Facture</span>
                </div>
            </div>

            <!-- Actions Rapides -->
            <div class="quick-actions-bar">
                <button class="action-btn success" onclick="facturationModule.loadTemplate()" title="Charger un modèle">
                    <i class="fas fa-clipboard-list"></i>
                    Modèle
                </button>
                <button class="action-btn info" onclick="facturationModule.previewInvoice()" title="Prévisualiser">
                    <i class="fas fa-eye"></i>
                    Aperçu
                </button>
                <button class="action-btn warning" onclick="facturationModule.saveDraft()" title="Sauvegarder brouillon">
                    <i class="fas fa-save"></i>
                    Brouillon
                </button>
                <button class="action-btn secondary" onclick="facturationModule.clearForm()" title="Vider le formulaire">
                    <i class="fas fa-trash-alt"></i>
                    Effacer
                </button>
            </div>

            <!-- Formulaire Principal -->
            <div class="form-container">
                <form id="invoice-form" class="invoice-form">
                    
                    <!-- Informations Générales -->
                    <div class="form-section">
                        <h3><i class="fas fa-info-circle"></i> Informations Générales</h3>
                        <div class="form-grid">
                            <div class="form-group">
                                <label for="invoice-number">Numéro de Facture *</label>
                                <input type="text" id="invoice-number" name="invoiceNumber" 
                                       value="${this.generateInvoiceNumber()}" required>
                                <button type="button" class="btn-icon" onclick="facturationModule.generateNewNumber()" 
                                        title="Générer nouveau numéro">
                                    <i class="fas fa-sync"></i>
                                </button>
                            </div>
                            
                            <div class="form-group">
                                <label for="invoice-date">Date de Facture *</label>
                                <input type="date" id="invoice-date" name="invoiceDate" 
                                       value="${new Date().toISOString().split('T')[0]}" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="due-date">Date d'Échéance</label>
                                <input type="date" id="due-date" name="dueDate" 
                                       value="${this.getDefaultDueDate()}">
                            </div>
                            
                            <div class="form-group">
                                <label for="currency">Devise</label>
                                <select id="currency" name="currency">
                                    <option value="EUR" selected>EUR - Euro</option>
                                    <option value="USD">USD - Dollar US</option>
                                    <option value="GBP">GBP - Livre Sterling</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- Informations Client -->
                    <div class="form-section">
                        <h3><i class="fas fa-user-tie"></i> Informations Client</h3>
                        <div class="form-grid">
                            <div class="form-group full-width">
                                <label for="client-search">Rechercher Client</label>
                                <div class="search-input">
                                    <input type="text" id="client-search" placeholder="Nom, email, ou numéro client..."
                                           oninput="facturationModule.searchClients(this.value)">
                                    <i class="fas fa-search"></i>
                                </div>
                                <div id="client-suggestions" class="suggestions-dropdown"></div>
                            </div>
                            
                            <div class="form-group">
                                <label for="client-name">Nom/Raison Sociale *</label>
                                <input type="text" id="client-name" name="clientName" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="client-email">Email *</label>
                                <input type="email" id="client-email" name="clientEmail" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="client-address">Adresse</label>
                                <textarea id="client-address" name="clientAddress" rows="3"></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label for="client-vat">Numéro TVA</label>
                                <input type="text" id="client-vat" name="clientVat" 
                                       placeholder="FR12345678901">
                            </div>
                        </div>
                    </div>

                    <!-- Articles/Services -->
                    <div class="form-section">
                        <h3>
                            <i class="fas fa-shopping-cart"></i> Articles et Services
                            <button type="button" class="btn-add" onclick="facturationModule.addItem()">
                                <i class="fas fa-plus"></i> Ajouter Article
                            </button>
                        </h3>
                        
                        <div id="items-container" class="items-container">
                            ${this.renderItemRow(0)}
                        </div>
                        
                        <!-- Totaux -->
                        <div class="totals-section">
                            <div class="totals-grid">
                                <div class="total-row">
                                    <span>Sous-total HT:</span>
                                    <span id="subtotal">0,00 €</span>
                                </div>
                                <div class="total-row">
                                    <span>TVA (20%):</span>
                                    <span id="tax-amount">0,00 €</span>
                                </div>
                                <div class="total-row final">
                                    <span>Total TTC:</span>
                                    <span id="total-amount">0,00 €</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Options Avancées -->
                    <div class="form-section collapsible">
                        <h3 onclick="facturationModule.toggleSection(this)">
                            <i class="fas fa-cogs"></i> Options Avancées
                            <i class="fas fa-chevron-down toggle-icon"></i>
                        </h3>
                        <div class="collapsible-content">
                            <div class="form-grid">
                                <div class="form-group">
                                    <label for="payment-terms">Conditions de Paiement</label>
                                    <select id="payment-terms" name="paymentTerms">
                                        <option value="30">30 jours</option>
                                        <option value="15">15 jours</option>
                                        <option value="0">À réception</option>
                                        <option value="60">60 jours</option>
                                    </select>
                                </div>
                                
                                <div class="form-group">
                                    <label for="payment-method">Mode de Paiement</label>
                                    <select id="payment-method" name="paymentMethod">
                                        <option value="virement">Virement</option>
                                        <option value="cheque">Chèque</option>
                                        <option value="especes">Espèces</option>
                                        <option value="carte">Carte Bancaire</option>
                                    </select>
                                </div>
                                
                                <div class="form-group full-width">
                                    <label for="notes">Notes et Commentaires</label>
                                    <textarea id="notes" name="notes" rows="3" 
                                              placeholder="Informations complémentaires..."></textarea>
                                </div>
                                
                                <div class="form-group">
                                    <label class="checkbox-label">
                                        <input type="checkbox" id="auto-signature" name="autoSignature" checked>
                                        <span class="checkmark"></span>
                                        Signature automatique
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Actions du Formulaire -->
                    <div class="form-actions">
                        <button type="button" class="btn secondary" onclick="app.loadModule('dashboard')">
                            <i class="fas fa-times"></i>
                            Annuler
                        </button>
                        <button type="button" class="btn info" onclick="facturationModule.validateForm()">
                            <i class="fas fa-check-circle"></i>
                            Valider
                        </button>
                        <button type="submit" class="btn success" id="submit-invoice">
                            <i class="fas fa-signature"></i>
                            Créer et Signer
                        </button>
                    </div>
                </form>
            </div>

            <!-- Modales -->
            <div id="invoice-preview-modal" class="modal">
                <div class="modal-content large">
                    <div class="modal-header">
                        <h3>Aperçu de la Facture</h3>
                        <button class="modal-close" onclick="facturationModule.closePreview()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body" id="preview-content">
                        <!-- Contenu de prévisualisation -->
                    </div>
                    <div class="modal-footer">
                        <button class="btn secondary" onclick="facturationModule.closePreview()">Fermer</button>
                        <button class="btn success" onclick="facturationModule.submitFromPreview()">
                            Confirmer et Signer
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Rendu d'un article/ligne de facture
     */
    renderItemRow(index) {
        return `
            <div class="item-row" data-index="${index}">
                <div class="item-grid">
                    <div class="form-group">
                        <label>Description *</label>
                        <input type="text" name="items[${index}][description]" 
                               placeholder="Description du produit/service" required>
                    </div>
                    
                    <div class="form-group">
                        <label>Quantité *</label>
                        <input type="number" name="items[${index}][quantity]" 
                               min="1" value="1" step="0.01" required
                               onchange="facturationModule.calculateTotals()">
                    </div>
                    
                    <div class="form-group">
                        <label>Prix Unitaire HT *</label>
                        <input type="number" name="items[${index}][unitPrice]" 
                               min="0" step="0.01" required
                               onchange="facturationModule.calculateTotals()">
                    </div>
                    
                    <div class="form-group">
                        <label>TVA (%)</label>
                        <select name="items[${index}][taxRate]" onchange="facturationModule.calculateTotals()">
                            <option value="20" selected>20%</option>
                            <option value="10">10%</option>
                            <option value="5.5">5,5%</option>
                            <option value="0">0%</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Total HT</label>
                        <input type="text" class="total-field" readonly 
                               data-total-for="${index}">
                    </div>
                    
                    <div class="form-group">
                        <button type="button" class="btn-icon danger" 
                                onclick="facturationModule.removeItem(${index})"
                                title="Supprimer cette ligne">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Formulaire de création d'avoir
     */
    renderRefundForm() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-undo"></i>
                    Création d'Avoir
                </h1>
                <p class="page-subtitle">Générer un avoir pour remboursement ou correction</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Facturation</span>
                    <span class="separator">/</span>
                    <span>Avoir</span>
                </div>
            </div>

            <!-- Actions Rapides -->
            <div class="quick-actions-bar">
                <button class="action-btn info" onclick="facturationModule.searchInvoiceForRefund()" title="Rechercher facture">
                    <i class="fas fa-search"></i>
                    Chercher Facture
                </button>
                <button class="action-btn warning" onclick="facturationModule.loadRefundTemplate()" title="Modèle d'avoir">
                    <i class="fas fa-clipboard-list"></i>
                    Modèle
                </button>
            </div>

            <!-- Formulaire d'Avoir -->
            <div class="form-container">
                <form id="refund-form" class="refund-form">
                    
                    <!-- Sélection Facture Origine -->
                    <div class="form-section">
                        <h3><i class="fas fa-file-invoice"></i> Facture d'Origine</h3>
                        <div class="form-grid">
                            <div class="form-group">
                                <label for="original-invoice">Numéro de Facture *</label>
                                <div class="search-input">
                                    <input type="text" id="original-invoice" name="originalInvoice" 
                                           placeholder="Rechercher par numéro..." required
                                           oninput="facturationModule.searchInvoices(this.value)">
                                    <i class="fas fa-search"></i>
                                </div>
                                <div id="invoice-suggestions" class="suggestions-dropdown"></div>
                            </div>
                            
                            <div class="form-group">
                                <label for="refund-reason">Motif de l'Avoir *</label>
                                <select id="refund-reason" name="refundReason" required>
                                    <option value="">Sélectionner un motif</option>
                                    <option value="error">Erreur de facturation</option>
                                    <option value="return">Retour de marchandise</option>
                                    <option value="discount">Remise commerciale</option>
                                    <option value="cancellation">Annulation de commande</option>
                                    <option value="defect">Défaut qualité</option>
                                    <option value="other">Autre motif</option>
                                </select>
                            </div>
                        </div>
                        
                        <!-- Détails facture originale (chargés dynamiquement) -->
                        <div id="original-invoice-details" class="invoice-details" style="display: none;">
                            <!-- Contenu chargé via JavaScript -->
                        </div>
                    </div>

                    <!-- Articles à Rembourser -->
                    <div class="form-section" id="refund-items-section" style="display: none;">
                        <h3><i class="fas fa-list"></i> Articles à Rembourser</h3>
                        <div id="refund-items-container">
                            <!-- Articles chargés depuis la facture originale -->
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="form-actions">
                        <button type="button" class="btn secondary" onclick="app.loadModule('facturation')">
                            Retour
                        </button>
                        <button type="submit" class="btn success" id="submit-refund">
                            <i class="fas fa-check"></i>
                            Créer l'Avoir
                        </button>
                    </div>
                </form>
            </div>
        `;
    }

    /**
     * Page d'historique des factures
     */
    renderHistory() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-history"></i>
                    Historique des Factures
                </h1>
                <p class="page-subtitle">Consultation et gestion des factures existantes</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Facturation</span>
                    <span class="separator">/</span>
                    <span>Historique</span>
                </div>
            </div>

            <!-- Filtres et Recherche -->
            <div class="filters-bar">
                <div class="filters-grid">
                    <div class="filter-group">
                        <label>Recherche</label>
                        <div class="search-input">
                            <input type="text" id="history-search" placeholder="Numéro, client, montant..."
                                   oninput="facturationModule.filterHistory()">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    
                    <div class="filter-group">
                        <label>Période</label>
                        <select id="period-filter" onchange="facturationModule.filterHistory()">
                            <option value="all">Toutes les périodes</option>
                            <option value="today">Aujourd'hui</option>
                            <option value="week">Cette semaine</option>
                            <option value="month" selected>Ce mois</option>
                            <option value="quarter">Ce trimestre</option>
                            <option value="year">Cette année</option>
                            <option value="custom">Période personnalisée</option>
                        </select>
                    </div>
                    
                    <div class="filter-group">
                        <label>Statut</label>
                        <select id="status-filter" onchange="facturationModule.filterHistory()">
                            <option value="all">Tous les statuts</option>
                            <option value="signed">Signées</option>
                            <option value="draft">Brouillons</option>
                            <option value="error">Erreurs</option>
                            <option value="cancelled">Annulées</option>
                        </select>
                    </div>
                    
                    <div class="filter-group">
                        <button class="btn primary" onclick="facturationModule.exportHistory()">
                            <i class="fas fa-download"></i>
                            Exporter
                        </button>
                    </div>
                </div>
            </div>

            <!-- Tableau des Factures -->
            <div class="table-container">
                <table class="data-table" id="invoices-table">
                    <thead>
                        <tr>
                            <th>
                                <input type="checkbox" id="select-all" 
                                       onchange="facturationModule.toggleSelectAll()">
                            </th>
                            <th onclick="facturationModule.sortTable('number')">
                                Numéro <i class="fas fa-sort"></i>
                            </th>
                            <th onclick="facturationModule.sortTable('date')">
                                Date <i class="fas fa-sort"></i>
                            </th>
                            <th onclick="facturationModule.sortTable('client')">
                                Client <i class="fas fa-sort"></i>
                            </th>
                            <th onclick="facturationModule.sortTable('amount')">
                                Montant <i class="fas fa-sort"></i>
                            </th>
                            <th onclick="facturationModule.sortTable('status')">
                                Statut <i class="fas fa-sort"></i>
                            </th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="invoices-tbody">
                        ${this.renderHistoryRows()}
                    </tbody>
                </table>
            </div>

            <!-- Pagination -->
            <div class="pagination-container">
                <div class="pagination-info">
                    Affichage de <span id="pagination-start">1</span> à <span id="pagination-end">20</span> 
                    sur <span id="pagination-total">127</span> factures
                </div>
                <div class="pagination-controls">
                    <button class="btn-pagination" onclick="facturationModule.previousPage()">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <span class="pagination-pages">
                        <button class="page-btn active">1</button>
                        <button class="page-btn">2</button>
                        <button class="page-btn">3</button>
                        <span>...</span>
                        <button class="page-btn">12</button>
                    </span>
                    <button class="btn-pagination" onclick="facturationModule.nextPage()">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>

            <!-- Actions groupées -->
            <div class="bulk-actions" id="bulk-actions" style="display: none;">
                <span id="selected-count">0 facture(s) sélectionnée(s)</span>
                <button class="btn warning" onclick="facturationModule.bulkExport()">
                    <i class="fas fa-download"></i> Exporter sélection
                </button>
                <button class="btn danger" onclick="facturationModule.bulkDelete()">
                    <i class="fas fa-trash"></i> Supprimer sélection
                </button>
            </div>
        `;
    }

    /**
     * Rendu des lignes d'historique
     */
    renderHistoryRows() {
        // Données d'exemple - normalement chargées depuis l'API
        const invoices = [
            {
                id: '2025-001',
                date: '2025-01-15',
                client: 'ACME Corporation',
                amount: 1250.00,
                status: 'signed'
            },
            {
                id: '2025-002',
                date: '2025-01-14',
                client: 'Tech Solutions Ltd',
                amount: 750.50,
                status: 'signed'
            },
            {
                id: '2025-003',
                date: '2025-01-13',
                client: 'Service Express',
                amount: 420.00,
                status: 'draft'
            }
        ];

        return invoices.map(invoice => `
            <tr>
                <td>
                    <input type="checkbox" class="row-checkbox" value="${invoice.id}">
                </td>
                <td>
                    <a href="#" onclick="facturationModule.viewInvoice('${invoice.id}')" 
                       class="invoice-link">${invoice.id}</a>
                </td>
                <td>${this.formatDate(invoice.date)}</td>
                <td>${invoice.client}</td>
                <td class="amount">${this.formatAmount(invoice.amount)}</td>
                <td>
                    <span class="status-badge ${invoice.status}">
                        ${this.getStatusLabel(invoice.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon" onclick="facturationModule.viewInvoice('${invoice.id}')" 
                                title="Voir détails">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon" onclick="facturationModule.downloadPDF('${invoice.id}')" 
                                title="Télécharger PDF">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="btn-icon" onclick="facturationModule.duplicateInvoice('${invoice.id}')" 
                                title="Dupliquer">
                            <i class="fas fa-copy"></i>
                        </button>
                        <button class="btn-icon danger" onclick="facturationModule.deleteInvoice('${invoice.id}')" 
                                title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Post-rendu : initialiser les interactions spécifiques à chaque page
     */
    async afterRender(page = 'invoice') {
        switch (page) {
            case 'invoice':
                this.initInvoiceForm();
                break;
            case 'refund':
                this.initRefundForm();
                break;
            case 'history':
                this.initHistoryTable();
                break;
        }
    }

    /**
     * Initialisation du formulaire de facture
     */
    initInvoiceForm() {
        // Gestionnaires d'événements
        const form = document.getElementById('invoice-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitInvoice();
            });
        }

        // Auto-calcul des totaux
        this.calculateTotals();
        
        // Validation temps réel
        this.initRealTimeValidation();
    }

    /**
     * Initialisation du formulaire d'avoir
     */
    initRefundForm() {
        const form = document.getElementById('refund-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitRefund();
            });
        }
    }

    /**
     * Initialisation du tableau d'historique
     */
    initHistoryTable() {
        // Tri des colonnes
        this.currentSort = { column: 'date', direction: 'desc' };
        
        // Sélection multiple
        this.selectedInvoices = new Set();
        
        // Charger les données
        this.loadInvoicesHistory();
    }

    /**
     * Validation temps réel du formulaire
     */
    initRealTimeValidation() {
        const requiredFields = document.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            field.addEventListener('blur', () => {
                this.validateField(field);
            });
        });
    }

    /**
     * Actions du module
     */
    generateInvoiceNumber() {
        const year = new Date().getFullYear();
        const month = String(new Date().getMonth() + 1).padStart(2, '0');
        const day = String(new Date().getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${year}-${month}${day}-${random}`;
    }

    generateNewNumber() {
        document.getElementById('invoice-number').value = this.generateInvoiceNumber();
    }

    getDefaultDueDate() {
        const date = new Date();
        date.setDate(date.getDate() + 30);
        return date.toISOString().split('T')[0];
    }

    addItem() {
        const container = document.getElementById('items-container');
        const index = container.children.length;
        container.insertAdjacentHTML('beforeend', this.renderItemRow(index));
        this.calculateTotals();
    }

    removeItem(index) {
        const item = document.querySelector(`.item-row[data-index="${index}"]`);
        if (item && document.querySelectorAll('.item-row').length > 1) {
            item.remove();
            this.calculateTotals();
        }
    }

    calculateTotals() {
        const items = document.querySelectorAll('.item-row');
        let subtotal = 0;
        let totalTax = 0;

        items.forEach((item, index) => {
            const quantity = parseFloat(item.querySelector(`[name="items[${index}][quantity]"]`)?.value || 0);
            const unitPrice = parseFloat(item.querySelector(`[name="items[${index}][unitPrice]"]`)?.value || 0);
            const taxRate = parseFloat(item.querySelector(`[name="items[${index}][taxRate]"]`)?.value || 0);
            
            const lineTotal = quantity * unitPrice;
            const lineTax = lineTotal * (taxRate / 100);
            
            subtotal += lineTotal;
            totalTax += lineTax;
            
            // Mise à jour du total de ligne
            const totalField = item.querySelector('.total-field');
            if (totalField) {
                totalField.value = this.formatAmount(lineTotal);
            }
        });

        const total = subtotal + totalTax;

        // Mise à jour des totaux
        document.getElementById('subtotal').textContent = this.formatAmount(subtotal);
        document.getElementById('tax-amount').textContent = this.formatAmount(totalTax);
        document.getElementById('total-amount').textContent = this.formatAmount(total);
    }

    async submitInvoice() {
        try {
            app.showLoading('Création de la facture...');
            
            const formData = this.collectFormData();
            const isValid = await this.validateInvoice(formData);
            
            if (!isValid) {
                app.hideLoading();
                return;
            }

            // Signature de la facture
            const response = await app.api.post('/fne/sign-invoice', formData);
            
            app.hideLoading();
            app.showNotification('Facture créée et signée avec succès!', 'success');
            
            // Redirection vers la page de détails ou historique
            app.loadModule('facturation', 'history');
            
        } catch (error) {
            app.hideLoading();
            app.showNotification('Erreur lors de la création: ' + error.message, 'error');
        }
    }

    collectFormData() {
        const form = document.getElementById('invoice-form');
        const formData = new FormData(form);
        
        // Conversion en objet structuré
        const data = {
            invoiceNumber: formData.get('invoiceNumber'),
            invoiceDate: formData.get('invoiceDate'),
            dueDate: formData.get('dueDate'),
            currency: formData.get('currency'),
            client: {
                name: formData.get('clientName'),
                email: formData.get('clientEmail'),
                address: formData.get('clientAddress'),
                vat: formData.get('clientVat')
            },
            items: [],
            paymentTerms: formData.get('paymentTerms'),
            paymentMethod: formData.get('paymentMethod'),
            notes: formData.get('notes'),
            autoSignature: formData.get('autoSignature') === 'on'
        };

        // Collecte des articles
        const items = document.querySelectorAll('.item-row');
        items.forEach((item, index) => {
            const description = item.querySelector(`[name="items[${index}][description]"]`)?.value;
            if (description) {
                data.items.push({
                    description,
                    quantity: parseFloat(item.querySelector(`[name="items[${index}][quantity]"]`)?.value || 0),
                    unitPrice: parseFloat(item.querySelector(`[name="items[${index}][unitPrice]"]`)?.value || 0),
                    taxRate: parseFloat(item.querySelector(`[name="items[${index}][taxRate]"]`)?.value || 0)
                });
            }
        });

        return data;
    }

    /**
     * Utilitaires de formatage
     */
    formatAmount(amount) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR'
        }).format(amount);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('fr-FR');
    }

    getStatusLabel(status) {
        const labels = {
            'signed': 'Signée',
            'draft': 'Brouillon',
            'error': 'Erreur',
            'cancelled': 'Annulée'
        };
        return labels[status] || status;
    }

    toggleSection(header) {
        const content = header.nextElementSibling;
        const icon = header.querySelector('.toggle-icon');
        
        if (content.style.display === 'none') {
            content.style.display = 'block';
            icon.style.transform = 'rotate(180deg)';
        } else {
            content.style.display = 'none';
            icon.style.transform = 'rotate(0deg)';
        }
    }

    /**
     * Gestion des modèles
     */
    async loadTemplates() {
        try {
            this.data.templates = await app.api.get('/facturation/templates');
        } catch (error) {
            console.warn('Impossible de charger les modèles:', error);
            this.data.templates = [];
        }
    }

    /**
     * Nettoyage du module
     */
    async destroy() {
        console.log('🗑️ Facturation Module - Nettoyé');
    }
}

// Classe de validation pour les factures
class FacturationValidator {
    validateInvoice(data) {
        const errors = [];

        // Validation numéro de facture
        if (!data.invoiceNumber || data.invoiceNumber.trim() === '') {
            errors.push('Le numéro de facture est obligatoire');
        }

        // Validation client
        if (!data.client.name || data.client.name.trim() === '') {
            errors.push('Le nom du client est obligatoire');
        }
        
        if (!data.client.email || !this.isValidEmail(data.client.email)) {
            errors.push('Une adresse email valide est obligatoire');
        }

        // Validation articles
        if (!data.items || data.items.length === 0) {
            errors.push('Au moins un article est requis');
        }

        data.items.forEach((item, index) => {
            if (!item.description || item.description.trim() === '') {
                errors.push(`Description manquante pour l'article ${index + 1}`);
            }
            if (item.quantity <= 0) {
                errors.push(`Quantité invalide pour l'article ${index + 1}`);
            }
            if (item.unitPrice < 0) {
                errors.push(`Prix unitaire invalide pour l'article ${index + 1}`);
            }
        });

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
}

// Enregistrement du module
const facturationModule = new FacturationModule();
if (window.app) {
    window.app.registerModule('facturation', facturationModule);
} else {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('facturation', facturationModule);
            }
        }, 100);
    });
}

console.log('🧾 Facturation Module - Chargé');
