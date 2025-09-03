/**
 * Gestion Module - FNE Manager
 * Gestion des clients, produits, utilisateurs et paramètres
 */

class GestionModule {
    constructor() {
        this.name = 'gestion';
        this.data = {
            clients: [],
            products: [],
            users: [],
            currentView: 'clients'
        };
        this.currentPage = 1;
        this.itemsPerPage = 20;
        this.searchQuery = '';
        this.sortBy = { field: 'name', direction: 'asc' };
    }

    /**
     * Initialisation du module
     */
    async init() {
        console.log('⚙️ Gestion Module - Initialisation');
        
        try {
            await this.loadData();
            this.initEventHandlers();
            
        } catch (error) {
            console.error('Erreur lors de l\'initialisation de la gestion:', error);
        }
    }

    /**
     * Rendu du module selon la page
     */
    async render(page = 'clients') {
        this.data.currentView = page;
        
        switch (page) {
            case 'clients':
                return this.renderClientsManagement();
            case 'products':
                return this.renderProductsManagement();
            case 'users':
                return this.renderUsersManagement();
            case 'settings':
                return this.renderSettings();
            default:
                return this.renderClientsManagement();
        }
    }

    /**
     * Gestion des Clients
     */
    renderClientsManagement() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-users"></i>
                    Gestion des Clients
                </h1>
                <p class="page-subtitle">Administration et suivi de votre portefeuille client</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Gestion</span>
                    <span class="separator">/</span>
                    <span>Clients</span>
                </div>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn active" onclick="app.loadModule('gestion', 'clients')">
                    <i class="fas fa-users"></i> Clients
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'products')">
                    <i class="fas fa-box"></i> Produits
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'users')">
                    <i class="fas fa-user-cog"></i> Utilisateurs
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'settings')">
                    <i class="fas fa-cogs"></i> Paramètres
                </button>
            </div>

            <!-- Actions Rapides -->
            <div class="quick-actions-bar">
                <button class="action-btn success" onclick="gestionModule.showClientForm()">
                    <i class="fas fa-plus-circle"></i>
                    Nouveau Client
                </button>
                <button class="action-btn info" onclick="gestionModule.importClients()">
                    <i class="fas fa-upload"></i>
                    Importer
                </button>
                <button class="action-btn warning" onclick="gestionModule.exportClients()">
                    <i class="fas fa-download"></i>
                    Exporter
                </button>
                <button class="action-btn secondary" onclick="gestionModule.refreshClients()">
                    <i class="fas fa-sync-alt"></i>
                    Actualiser
                </button>
            </div>

            <!-- Filtres et Recherche -->
            <div class="filters-bar">
                <div class="filters-grid">
                    <div class="filter-group">
                        <label>Recherche</label>
                        <div class="search-input">
                            <input type="text" id="clients-search" placeholder="Nom, email, téléphone..."
                                   value="${this.searchQuery}"
                                   oninput="gestionModule.handleSearch(this.value)">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    
                    <div class="filter-group">
                        <label>Statut</label>
                        <select id="status-filter" onchange="gestionModule.filterClients()">
                            <option value="all">Tous les statuts</option>
                            <option value="active">Actifs</option>
                            <option value="inactive">Inactifs</option>
                            <option value="pending">En attente</option>
                        </select>
                    </div>
                    
                    <div class="filter-group">
                        <label>Type</label>
                        <select id="type-filter" onchange="gestionModule.filterClients()">
                            <option value="all">Tous les types</option>
                            <option value="individual">Particulier</option>
                            <option value="company">Entreprise</option>
                            <option value="organization">Organisation</option>
                        </select>
                    </div>
                    
                    <div class="filter-group">
                        <label>Tri</label>
                        <select id="sort-filter" onchange="gestionModule.sortClients(this.value)">
                            <option value="name-asc">Nom A-Z</option>
                            <option value="name-desc">Nom Z-A</option>
                            <option value="date-desc">Plus récents</option>
                            <option value="date-asc">Plus anciens</option>
                            <option value="amount-desc">CA Décroissant</option>
                        </select>
                    </div>
                </div>
            </div>

            <!-- Statistiques Rapides -->
            <div class="stats-mini-grid">
                <div class="stat-mini">
                    <span class="stat-value">${this.data.clients.length}</span>
                    <span class="stat-label">Total Clients</span>
                </div>
                <div class="stat-mini">
                    <span class="stat-value">${this.getActiveClientsCount()}</span>
                    <span class="stat-label">Actifs</span>
                </div>
                <div class="stat-mini">
                    <span class="stat-value">${this.getNewClientsThisMonth()}</span>
                    <span class="stat-label">Nouveaux ce mois</span>
                </div>
                <div class="stat-mini">
                    <span class="stat-value">${this.formatAmount(this.getTotalRevenue())}</span>
                    <span class="stat-label">CA Total</span>
                </div>
            </div>

            <!-- Liste des Clients -->
            <div class="management-container">
                <div class="clients-grid" id="clients-grid">
                    ${this.renderClientsGrid()}
                </div>
            </div>

            <!-- Pagination -->
            <div class="pagination-container">
                <div class="pagination-info">
                    Affichage de ${this.getPaginationStart()} à ${this.getPaginationEnd()} 
                    sur ${this.getFilteredClientsCount()} clients
                </div>
                <div class="pagination-controls">
                    <button class="btn-pagination" onclick="gestionModule.previousPage()" 
                            ${this.currentPage === 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    ${this.renderPaginationPages()}
                    <button class="btn-pagination" onclick="gestionModule.nextPage()" 
                            ${this.currentPage >= this.getTotalPages() ? 'disabled' : ''}>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>

            <!-- Modal Formulaire Client -->
            <div id="client-form-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="client-form-title">Nouveau Client</h3>
                        <button class="modal-close" onclick="gestionModule.closeClientForm()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        ${this.renderClientForm()}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Grille des clients
     */
    renderClientsGrid() {
        const clients = this.getFilteredClients();
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageClients = clients.slice(startIndex, endIndex);

        if (pageClients.length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>Aucun client trouvé</h3>
                    <p>Commencez par ajouter votre premier client</p>
                    <button class="btn primary" onclick="gestionModule.showClientForm()">
                        <i class="fas fa-plus"></i> Ajouter un Client
                    </button>
                </div>
            `;
        }

        return pageClients.map(client => `
            <div class="client-card" data-client-id="${client.id}">
                <div class="client-header">
                    <div class="client-avatar">
                        ${client.company ? 
                            `<i class="fas fa-building"></i>` : 
                            `<i class="fas fa-user"></i>`
                        }
                    </div>
                    <div class="client-info">
                        <h4>${client.name}</h4>
                        <p class="client-email">${client.email}</p>
                        <span class="client-status ${client.status}">
                            ${this.getStatusLabel(client.status)}
                        </span>
                    </div>
                    <div class="client-actions">
                        <button class="btn-icon" onclick="gestionModule.viewClient('${client.id}')" 
                                title="Voir détails">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon" onclick="gestionModule.editClient('${client.id}')" 
                                title="Modifier">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon danger" onclick="gestionModule.deleteClient('${client.id}')" 
                                title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                
                <div class="client-details">
                    <div class="detail-row">
                        <span class="label">Téléphone:</span>
                        <span class="value">${client.phone || 'Non renseigné'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Adresse:</span>
                        <span class="value">${client.address || 'Non renseignée'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Dernière facture:</span>
                        <span class="value">${this.formatDate(client.lastInvoice) || 'Aucune'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">CA Total:</span>
                        <span class="value amount">${this.formatAmount(client.totalRevenue || 0)}</span>
                    </div>
                </div>
                
                <div class="client-footer">
                    <button class="btn small primary" onclick="app.loadModule('facturation', 'invoice', {clientId: '${client.id}'})">
                        <i class="fas fa-file-invoice"></i> Nouvelle Facture
                    </button>
                    <button class="btn small secondary" onclick="gestionModule.viewClientHistory('${client.id}')">
                        <i class="fas fa-history"></i> Historique
                    </button>
                </div>
            </div>
        `).join('');
    }

    /**
     * Formulaire de client
     */
    renderClientForm() {
        return `
            <form id="client-form" class="client-form">
                <input type="hidden" id="client-id" name="clientId">
                
                <div class="form-grid">
                    <div class="form-group">
                        <label for="client-name">Nom/Raison Sociale *</label>
                        <input type="text" id="client-name" name="name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="client-email">Email *</label>
                        <input type="email" id="client-email" name="email" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="client-phone">Téléphone</label>
                        <input type="tel" id="client-phone" name="phone">
                    </div>
                    
                    <div class="form-group">
                        <label for="client-type">Type de Client</label>
                        <select id="client-type" name="type">
                            <option value="individual">Particulier</option>
                            <option value="company">Entreprise</option>
                            <option value="organization">Organisation</option>
                        </select>
                    </div>
                    
                    <div class="form-group full-width">
                        <label for="client-address">Adresse</label>
                        <textarea id="client-address" name="address" rows="3"></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label for="client-vat">Numéro TVA</label>
                        <input type="text" id="client-vat" name="vat" placeholder="FR12345678901">
                    </div>
                    
                    <div class="form-group">
                        <label for="client-siret">SIRET</label>
                        <input type="text" id="client-siret" name="siret">
                    </div>
                    
                    <div class="form-group">
                        <label for="client-status">Statut</label>
                        <select id="client-status" name="status">
                            <option value="active">Actif</option>
                            <option value="inactive">Inactif</option>
                            <option value="pending">En attente</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="payment-terms">Conditions de Paiement</label>
                        <select id="payment-terms" name="paymentTerms">
                            <option value="30">30 jours</option>
                            <option value="15">15 jours</option>
                            <option value="0">À réception</option>
                            <option value="60">60 jours</option>
                        </select>
                    </div>
                    
                    <div class="form-group full-width">
                        <label for="client-notes">Notes</label>
                        <textarea id="client-notes" name="notes" rows="3" 
                                  placeholder="Informations complémentaires..."></textarea>
                    </div>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn secondary" onclick="gestionModule.closeClientForm()">
                        Annuler
                    </button>
                    <button type="submit" class="btn success">
                        <i class="fas fa-save"></i>
                        Enregistrer
                    </button>
                </div>
            </form>
        `;
    }

    /**
     * Gestion des Produits
     */
    renderProductsManagement() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-box"></i>
                    Gestion des Produits
                </h1>
                <p class="page-subtitle">Catalogue et tarification de vos produits et services</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Gestion</span>
                    <span class="separator">/</span>
                    <span>Produits</span>
                </div>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('gestion', 'clients')">
                    <i class="fas fa-users"></i> Clients
                </button>
                <button class="nav-btn active" onclick="app.loadModule('gestion', 'products')">
                    <i class="fas fa-box"></i> Produits
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'users')">
                    <i class="fas fa-user-cog"></i> Utilisateurs
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'settings')">
                    <i class="fas fa-cogs"></i> Paramètres
                </button>
            </div>

            <!-- Actions Rapides -->
            <div class="quick-actions-bar">
                <button class="action-btn success" onclick="gestionModule.showProductForm()">
                    <i class="fas fa-plus-circle"></i>
                    Nouveau Produit
                </button>
                <button class="action-btn info" onclick="gestionModule.importProducts()">
                    <i class="fas fa-upload"></i>
                    Importer
                </button>
                <button class="action-btn warning" onclick="gestionModule.exportProducts()">
                    <i class="fas fa-download"></i>
                    Exporter
                </button>
            </div>

            <div class="management-container">
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Nom</th>
                                <th>Catégorie</th>
                                <th>Prix HT</th>
                                <th>TVA</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.renderProductsRows()}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    /**
     * Gestion des Utilisateurs
     */
    renderUsersManagement() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-user-cog"></i>
                    Gestion des Utilisateurs
                </h1>
                <p class="page-subtitle">Administration des comptes et permissions</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('gestion', 'clients')">
                    <i class="fas fa-users"></i> Clients
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'products')">
                    <i class="fas fa-box"></i> Produits
                </button>
                <button class="nav-btn active" onclick="app.loadModule('gestion', 'users')">
                    <i class="fas fa-user-cog"></i> Utilisateurs
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'settings')">
                    <i class="fas fa-cogs"></i> Paramètres
                </button>
            </div>

            <div class="management-container">
                <p>Module de gestion des utilisateurs en développement...</p>
            </div>
        `;
    }

    /**
     * Paramètres
     */
    renderSettings() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-cogs"></i>
                    Paramètres
                </h1>
                <p class="page-subtitle">Configuration générale du système</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('gestion', 'clients')">
                    <i class="fas fa-users"></i> Clients
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'products')">
                    <i class="fas fa-box"></i> Produits
                </button>
                <button class="nav-btn" onclick="app.loadModule('gestion', 'users')">
                    <i class="fas fa-user-cog"></i> Utilisateurs
                </button>
                <button class="nav-btn active" onclick="app.loadModule('gestion', 'settings')">
                    <i class="fas fa-cogs"></i> Paramètres
                </button>
            </div>

            <div class="management-container">
                <div class="settings-grid">
                    <div class="settings-section">
                        <h3><i class="fas fa-building"></i> Informations Entreprise</h3>
                        <p>Configuration des données de votre entreprise</p>
                        <button class="btn primary">Configurer</button>
                    </div>
                    
                    <div class="settings-section">
                        <h3><i class="fas fa-palette"></i> Apparence</h3>
                        <p>Personnalisation de l'interface</p>
                        <button class="btn primary">Personnaliser</button>
                    </div>
                    
                    <div class="settings-section">
                        <h3><i class="fas fa-shield-alt"></i> Sécurité</h3>
                        <p>Paramètres de sécurité et authentification</p>
                        <button class="btn primary">Sécuriser</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Post-rendu : initialiser les interactions
     */
    async afterRender(page = 'clients') {
        switch (page) {
            case 'clients':
                this.initClientsManagement();
                break;
            case 'products':
                this.initProductsManagement();
                break;
            case 'users':
                this.initUsersManagement();
                break;
        }
    }

    /**
     * Initialisation de la gestion clients
     */
    initClientsManagement() {
        // Gestionnaire de recherche avec debounce
        let searchTimeout;
        const searchInput = document.getElementById('clients-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.handleSearch(e.target.value);
                }, 300);
            });
        }

        // Initialisation du formulaire
        this.initClientForm();
    }

    /**
     * Initialisation du formulaire client
     */
    initClientForm() {
        const form = document.getElementById('client-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveClient();
            });
        }
    }

    /**
     * Chargement des données
     */
    async loadData() {
        try {
            // Charger les clients
            this.data.clients = await this.loadClients();
            
            // Charger les produits si nécessaire
            if (this.data.currentView === 'products') {
                this.data.products = await this.loadProducts();
            }
            
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            // Utiliser des données par défaut
            this.data.clients = this.getDefaultClients();
            this.data.products = [];
        }
    }

    /**
     * Chargement des clients
     */
    async loadClients() {
        try {
            const response = await app.api.get('/gestion/clients');
            return response;
        } catch (error) {
            return this.getDefaultClients();
        }
    }

    /**
     * Données par défaut pour les clients
     */
    getDefaultClients() {
        return [
            {
                id: '1',
                name: 'ACME Corporation',
                email: 'contact@acme-corp.com',
                phone: '+33 1 23 45 67 89',
                address: '123 Rue de la Paix, 75001 Paris',
                type: 'company',
                status: 'active',
                vat: 'FR12345678901',
                lastInvoice: '2025-01-10',
                totalRevenue: 15420.50
            },
            {
                id: '2',
                name: 'Tech Solutions Ltd',
                email: 'info@techsolutions.com',
                phone: '+33 1 98 76 54 32',
                address: '456 Avenue des Champs, 75008 Paris',
                type: 'company',
                status: 'active',
                vat: 'FR98765432109',
                lastInvoice: '2025-01-08',
                totalRevenue: 8750.00
            },
            {
                id: '3',
                name: 'Jean Dupont',
                email: 'jean.dupont@email.com',
                phone: '+33 6 12 34 56 78',
                address: '789 Rue du Commerce, 69001 Lyon',
                type: 'individual',
                status: 'active',
                lastInvoice: '2024-12-15',
                totalRevenue: 2340.00
            }
        ];
    }

    /**
     * Filtrage et recherche
     */
    getFilteredClients() {
        let filtered = [...this.data.clients];

        // Recherche textuelle
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(client => 
                client.name.toLowerCase().includes(query) ||
                client.email.toLowerCase().includes(query) ||
                (client.phone && client.phone.includes(query))
            );
        }

        // Tri
        filtered.sort((a, b) => {
            const { field, direction } = this.sortBy;
            let aVal = a[field];
            let bVal = b[field];

            if (typeof aVal === 'string') {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            }

            if (direction === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        return filtered;
    }

    /**
     * Actions de gestion
     */
    handleSearch(query) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.refreshClientsGrid();
    }

    filterClients() {
        // Appliquer les filtres de statut et type
        this.currentPage = 1;
        this.refreshClientsGrid();
    }

    sortClients(sortValue) {
        const [field, direction] = sortValue.split('-');
        this.sortBy = { field, direction };
        this.refreshClientsGrid();
    }

    refreshClientsGrid() {
        const grid = document.getElementById('clients-grid');
        if (grid) {
            grid.innerHTML = this.renderClientsGrid();
        }
    }

    async refreshClients() {
        app.showLoading('Actualisation des clients...');
        await this.loadClients();
        this.refreshClientsGrid();
        app.hideLoading();
        app.showNotification('Liste des clients actualisée', 'success');
    }

    /**
     * Gestion du formulaire client
     */
    showClientForm(clientId = null) {
        const modal = document.getElementById('client-form-modal');
        const title = document.getElementById('client-form-title');
        
        if (clientId) {
            title.textContent = 'Modifier Client';
            this.loadClientInForm(clientId);
        } else {
            title.textContent = 'Nouveau Client';
            this.clearClientForm();
        }
        
        modal.style.display = 'flex';
    }

    closeClientForm() {
        const modal = document.getElementById('client-form-modal');
        modal.style.display = 'none';
        this.clearClientForm();
    }

    clearClientForm() {
        const form = document.getElementById('client-form');
        if (form) {
            form.reset();
            document.getElementById('client-id').value = '';
        }
    }

    loadClientInForm(clientId) {
        const client = this.data.clients.find(c => c.id === clientId);
        if (client) {
            document.getElementById('client-id').value = client.id;
            document.getElementById('client-name').value = client.name;
            document.getElementById('client-email').value = client.email;
            document.getElementById('client-phone').value = client.phone || '';
            document.getElementById('client-type').value = client.type;
            document.getElementById('client-address').value = client.address || '';
            document.getElementById('client-vat').value = client.vat || '';
            document.getElementById('client-siret').value = client.siret || '';
            document.getElementById('client-status').value = client.status;
            document.getElementById('payment-terms').value = client.paymentTerms || '30';
            document.getElementById('client-notes').value = client.notes || '';
        }
    }

    async saveClient() {
        try {
            app.showLoading('Enregistrement du client...');
            
            const formData = new FormData(document.getElementById('client-form'));
            const clientData = Object.fromEntries(formData.entries());
            
            const clientId = clientData.clientId;
            const isEdit = clientId && clientId !== '';
            
            let response;
            if (isEdit) {
                response = await app.api.put(`/gestion/clients/${clientId}`, clientData);
            } else {
                response = await app.api.post('/gestion/clients', clientData);
            }
            
            // Mettre à jour les données locales
            if (isEdit) {
                const index = this.data.clients.findIndex(c => c.id === clientId);
                if (index !== -1) {
                    this.data.clients[index] = { ...this.data.clients[index], ...clientData };
                }
            } else {
                this.data.clients.push({ ...clientData, id: response.id || Date.now().toString() });
            }
            
            this.closeClientForm();
            this.refreshClientsGrid();
            
            app.hideLoading();
            app.showNotification(
                isEdit ? 'Client modifié avec succès' : 'Client créé avec succès', 
                'success'
            );
            
        } catch (error) {
            app.hideLoading();
            app.showNotification('Erreur lors de l\'enregistrement: ' + error.message, 'error');
        }
    }

    /**
     * Actions sur les clients
     */
    viewClient(clientId) {
        const client = this.data.clients.find(c => c.id === clientId);
        if (client) {
            app.showNotification(`Consultation du client: ${client.name}`, 'info');
            // Ici on ouvrirait une vue détaillée
        }
    }

    editClient(clientId) {
        this.showClientForm(clientId);
    }

    async deleteClient(clientId) {
        const client = this.data.clients.find(c => c.id === clientId);
        if (client && confirm(`Êtes-vous sûr de vouloir supprimer le client "${client.name}" ?`)) {
            try {
                await app.api.delete(`/gestion/clients/${clientId}`);
                this.data.clients = this.data.clients.filter(c => c.id !== clientId);
                this.refreshClientsGrid();
                app.showNotification('Client supprimé avec succès', 'success');
            } catch (error) {
                app.showNotification('Erreur lors de la suppression: ' + error.message, 'error');
            }
        }
    }

    /**
     * Pagination
     */
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.refreshClientsGrid();
        }
    }

    nextPage() {
        if (this.currentPage < this.getTotalPages()) {
            this.currentPage++;
            this.refreshClientsGrid();
        }
    }

    getTotalPages() {
        return Math.ceil(this.getFilteredClientsCount() / this.itemsPerPage);
    }

    getFilteredClientsCount() {
        return this.getFilteredClients().length;
    }

    getPaginationStart() {
        return (this.currentPage - 1) * this.itemsPerPage + 1;
    }

    getPaginationEnd() {
        const end = this.currentPage * this.itemsPerPage;
        return Math.min(end, this.getFilteredClientsCount());
    }

    renderPaginationPages() {
        const totalPages = this.getTotalPages();
        const current = this.currentPage;
        let pages = '';

        for (let i = Math.max(1, current - 2); i <= Math.min(totalPages, current + 2); i++) {
            pages += `
                <button class="page-btn ${i === current ? 'active' : ''}" 
                        onclick="gestionModule.goToPage(${i})">
                    ${i}
                </button>
            `;
        }

        return pages;
    }

    goToPage(page) {
        this.currentPage = page;
        this.refreshClientsGrid();
    }

    /**
     * Utilitaires
     */
    getActiveClientsCount() {
        return this.data.clients.filter(c => c.status === 'active').length;
    }

    getNewClientsThisMonth() {
        const thisMonth = new Date().getMonth();
        const thisYear = new Date().getFullYear();
        return this.data.clients.filter(c => {
            const clientDate = new Date(c.createdAt || c.lastInvoice);
            return clientDate.getMonth() === thisMonth && clientDate.getFullYear() === thisYear;
        }).length;
    }

    getTotalRevenue() {
        return this.data.clients.reduce((total, client) => total + (client.totalRevenue || 0), 0);
    }

    getStatusLabel(status) {
        const labels = {
            'active': 'Actif',
            'inactive': 'Inactif',
            'pending': 'En attente'
        };
        return labels[status] || status;
    }

    formatAmount(amount) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR'
        }).format(amount);
    }

    formatDate(dateString) {
        if (!dateString) return null;
        return new Date(dateString).toLocaleDateString('fr-FR');
    }

    renderProductsRows() {
        return `
            <tr>
                <td colspan="7" class="text-center">
                    Module produits en développement...
                </td>
            </tr>
        `;
    }

    /**
     * Import/Export
     */
    importClients() {
        app.showNotification('Fonction d\'import en développement', 'info');
    }

    exportClients() {
        app.showNotification('Fonction d\'export en développement', 'info');
    }

    /**
     * Nettoyage du module
     */
    async destroy() {
        console.log('🗑️ Gestion Module - Nettoyé');
    }
}

// Enregistrement du module
const gestionModule = new GestionModule();
if (window.app) {
    window.app.registerModule('gestion', gestionModule);
} else {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('gestion', gestionModule);
            }
        }, 100);
    });
}

console.log('⚙️ Gestion Module - Chargé');
