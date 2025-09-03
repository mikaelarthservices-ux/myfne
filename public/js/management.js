/**
 * Gestionnaire des pages de management (Entreprises, Points de Vente, Clients)
 * Complément du système FNE Manager
 */

class ManagementHandler {
    constructor() {
        this.companies = [];
        this.pointsOfSale = [];
        this.clients = [];
        this.currentFilters = {};
    }

    // === GESTION DES ENTREPRISES ===

    async loadCompanies() {
        try {
            const response = await fetch('/api/companies');
            this.companies = await response.json();
            this.renderCompaniesTable();
        } catch (error) {
            console.error('Erreur lors du chargement des entreprises:', error);
            this.showError('Impossible de charger les entreprises');
        }
    }

    renderCompaniesTable() {
        const tbody = document.getElementById('companies-table');
        if (!tbody) return;

        if (this.companies.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center">
                        <div class="empty-state">
                            <i class="fas fa-building fa-3x text-muted"></i>
                            <p class="mt-2">Aucune entreprise enregistrée</p>
                            <button class="btn btn-primary" onclick="app.showAddCompanyModal()">
                                Ajouter la première entreprise
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.companies.map(company => `
            <tr data-company-id="${company.id}">
                <td><code>${company.ncc || 'N/A'}</code></td>
                <td>
                    <strong>${company.name}</strong>
                    ${company.regime ? `<br><small class="text-muted">Régime: ${company.regime}</small>` : ''}
                </td>
                <td>${company.email || 'N/A'}</td>
                <td>${company.phone || 'N/A'}</td>
                <td>${company.city || 'N/A'}</td>
                <td>
                    <span class="badge badge-info">
                        ${this.getCompanyPosCount(company.id)} point(s)
                    </span>
                </td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-info" onclick="managementHandler.viewCompany(${company.id})" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-warning" onclick="managementHandler.editCompany(${company.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="managementHandler.deleteCompany(${company.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    getCompanyPosCount(companyId) {
        return this.pointsOfSale.filter(pos => pos.company_id === companyId).length;
    }

    showAddCompanyModal() {
        const modal = this.createModal('add-company', 'Nouvelle Entreprise', `
            <form id="company-form">
                <div class="form-group">
                    <label for="company-ncc">NCC (Numéro Compte Contribuable) *</label>
                    <input type="text" id="company-ncc" name="ncc" class="form-control" required 
                           placeholder="Ex: CI-ABCD-2024-B-12345">
                </div>
                
                <div class="form-group">
                    <label for="company-name">Nom de l'entreprise *</label>
                    <input type="text" id="company-name" name="name" class="form-control" required 
                           placeholder="Nom complet de l'entreprise">
                </div>
                
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="company-email">Email</label>
                            <input type="email" id="company-email" name="email" class="form-control" 
                                   placeholder="contact@entreprise.ci">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="company-phone">Téléphone</label>
                            <input type="tel" id="company-phone" name="phone" class="form-control" 
                                   placeholder="+225 XX XX XX XX">
                        </div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="company-address">Adresse</label>
                    <textarea id="company-address" name="address" class="form-control" rows="2" 
                              placeholder="Adresse complète"></textarea>
                </div>
                
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="company-city">Ville</label>
                            <input type="text" id="company-city" name="city" class="form-control" 
                                   placeholder="Abidjan">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="company-regime">Régime fiscal</label>
                            <select id="company-regime" name="regime" class="form-control">
                                <option value="">Sélectionner</option>
                                <option value="RSI">Régime Simplifié d'Imposition</option>
                                <option value="RGI">Régime Général d'Imposition</option>
                                <option value="REEL">Régime du Réel</option>
                            </select>
                        </div>
                    </div>
                </div>
            </form>
        `, `
            <button type="button" class="btn btn-secondary" onclick="managementHandler.closeModal('add-company')">Annuler</button>
            <button type="button" class="btn btn-primary" onclick="managementHandler.saveCompany()">Enregistrer</button>
        `);
        
        modal.show();
    }

    async saveCompany() {
        const form = document.getElementById('company-form');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        try {
            const response = await fetch('/api/companies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.closeModal('add-company');
                this.loadCompanies();
                this.showSuccess('Entreprise créée avec succès');
            } else {
                const error = await response.json();
                this.showError(error.message || 'Erreur lors de la création');
            }
        } catch (error) {
            console.error('Erreur:', error);
            this.showError('Erreur de connexion');
        }
    }

    // === GESTION DES POINTS DE VENTE ===

    async loadPointsOfSale() {
        try {
            const [posResponse, companiesResponse] = await Promise.all([
                fetch('/api/points-of-sale'),
                fetch('/api/companies')
            ]);
            
            this.pointsOfSale = await posResponse.json();
            this.companies = await companiesResponse.json();
            
            this.renderPointsOfSale();
            this.updatePosStats();
        } catch (error) {
            console.error('Erreur lors du chargement des points de vente:', error);
            this.showError('Impossible de charger les points de vente');
        }
    }

    renderPointsOfSale() {
        const grid = document.getElementById('pos-grid');
        if (!grid) return;

        if (this.pointsOfSale.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-store fa-3x text-muted"></i>
                    <p class="mt-2">Aucun point de vente configuré</p>
                    <button class="btn btn-primary" onclick="managementHandler.showAddPosModal()">
                        Créer le premier point de vente
                    </button>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.pointsOfSale.map(pos => {
            const company = this.companies.find(c => c.id === pos.company_id);
            return `
                <div class="pos-card" data-pos-id="${pos.id}">
                    <div class="pos-card-header">
                        <div class="pos-card-title">${pos.name}</div>
                        <span class="pos-status ${pos.is_active ? 'active' : 'inactive'}">
                            ${pos.is_active ? 'Actif' : 'Inactif'}
                        </span>
                    </div>
                    <div class="pos-card-info">
                        <div><strong>Entreprise:</strong> ${company ? company.name : 'N/A'}</div>
                        <div><strong>Localisation:</strong> ${pos.location || 'Non définie'}</div>
                        <div><strong>Type:</strong> ${pos.type || 'Standard'}</div>
                    </div>
                    <div class="pos-card-actions">
                        <button class="btn btn-sm btn-info" onclick="managementHandler.viewPos(${pos.id})" title="Voir détails">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="managementHandler.editPos(${pos.id})" title="Modifier">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="managementHandler.deletePos(${pos.id})" title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    updatePosStats() {
        const totalPos = document.getElementById('total-pos');
        const activePos = document.getElementById('active-pos');
        const posInvoices = document.getElementById('pos-invoices');

        if (totalPos) totalPos.textContent = this.pointsOfSale.length;
        if (activePos) activePos.textContent = this.pointsOfSale.filter(pos => pos.is_active).length;
        if (posInvoices) posInvoices.textContent = '-'; // À implémenter avec les vraies données
    }

    // === GESTION DES CLIENTS ===

    async loadClients() {
        try {
            const response = await fetch('/api/clients');
            this.clients = await response.json();
            this.renderClientsTable();
        } catch (error) {
            console.error('Erreur lors du chargement des clients:', error);
            this.showError('Impossible de charger les clients');
        }
    }

    renderClientsTable() {
        const tbody = document.getElementById('clients-table');
        if (!tbody) return;

        let filteredClients = this.filterClients(this.clients);

        if (filteredClients.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center">
                        <div class="empty-state">
                            <i class="fas fa-users fa-3x text-muted"></i>
                            <p class="mt-2">Aucun client trouvé</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = filteredClients.map(client => `
            <tr data-client-id="${client.id}">
                <td>
                    <span class="client-type-badge ${client.type || 'B2C'}">${client.type || 'B2C'}</span>
                </td>
                <td>
                    <strong>${client.name}</strong>
                    ${client.company ? `<br><small class="text-muted">${client.company}</small>` : ''}
                </td>
                <td><code>${client.ncc || 'N/A'}</code></td>
                <td>
                    ${client.email ? `<div>${client.email}</div>` : ''}
                    ${client.phone ? `<div>${client.phone}</div>` : ''}
                </td>
                <td>${client.last_invoice_date || 'Jamais'}</td>
                <td><span class="badge badge-primary">${client.invoice_count || 0}</span></td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-info" onclick="managementHandler.viewClient(${client.id})" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-warning" onclick="managementHandler.editClient(${client.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="managementHandler.deleteClient(${client.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    searchClients(searchTerm) {
        this.currentFilters.search = searchTerm.toLowerCase();
        this.renderClientsTable();
    }

    filterClients(clients = this.clients) {
        let filtered = [...clients];

        // Filtre par type
        if (this.currentFilters.type) {
            filtered = filtered.filter(client => client.type === this.currentFilters.type);
        }

        // Recherche textuelle
        if (this.currentFilters.search) {
            const search = this.currentFilters.search;
            filtered = filtered.filter(client => 
                client.name.toLowerCase().includes(search) ||
                (client.email && client.email.toLowerCase().includes(search)) ||
                (client.ncc && client.ncc.toLowerCase().includes(search)) ||
                (client.company && client.company.toLowerCase().includes(search))
            );
        }

        return filtered;
    }

    // === UTILITAIRES ===

    createModal(id, title, content, footer) {
        // Créer et afficher une modal Bootstrap
        const modalHtml = `
            <div class="modal fade" id="${id}" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${title}</h5>
                            <button type="button" class="close" onclick="managementHandler.closeModal('${id}')">
                                <span>&times;</span>
                            </button>
                        </div>
                        <div class="modal-body">${content}</div>
                        <div class="modal-footer">${footer}</div>
                    </div>
                </div>
            </div>
        `;

        // Supprimer la modal existante si elle existe
        const existing = document.getElementById(id);
        if (existing) existing.remove();

        // Ajouter la nouvelle modal
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        const modal = document.getElementById(id);
        modal.style.display = 'block';
        modal.classList.add('show');
        document.body.classList.add('modal-open');

        return { show: () => modal.style.display = 'block' };
    }

    closeModal(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.style.display = 'none';
            modal.classList.remove('show');
            document.body.classList.remove('modal-open');
            setTimeout(() => modal.remove(), 300);
        }
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type = 'info') {
        // Notification simple - peut être améliorée avec Toastr ou autre
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info'} notification`;
        notification.style.cssText = `
            position: fixed; top: 20px; right: 20px; z-index: 9999;
            min-width: 300px; animation: slideIn 0.3s ease;
        `;
        notification.innerHTML = `
            <strong>${type === 'error' ? 'Erreur' : type === 'success' ? 'Succès' : 'Info'}:</strong> ${message}
            <button type="button" class="close" onclick="this.parentElement.remove()">
                <span>&times;</span>
            </button>
        `;

        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 5000);
    }

    showAddPosModal() {
        const modal = this.createModal('add-pos', 'Nouveau Point de Vente', `
            <form id="pos-form">
                <div class="form-group">
                    <label for="pos-company">Entreprise *</label>
                    <select id="pos-company" name="company_id" class="form-control" required>
                        <option value="">Sélectionner une entreprise</option>
                        ${this.companies.map(company => `
                            <option value="${company.id}">${company.name} (${company.ncc || 'Sans NCC'})</option>
                        `).join('')}
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="pos-name">Nom du point de vente *</label>
                    <input type="text" id="pos-name" name="name" class="form-control" required 
                           placeholder="Ex: Boutique Principale, Succursale Cocody">
                </div>
                
                <div class="form-group">
                    <label for="pos-location">Localisation</label>
                    <input type="text" id="pos-location" name="location" class="form-control" 
                           placeholder="Ex: Cocody Riviera, Zone 4">
                </div>
                
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="pos-type">Type de point de vente</label>
                            <select id="pos-type" name="type" class="form-control">
                                <option value="standard">Standard</option>
                                <option value="principal">Principal</option>
                                <option value="succursale">Succursale</option>
                                <option value="depot">Dépôt</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="pos-active">Statut</label>
                            <select id="pos-active" name="is_active" class="form-control">
                                <option value="true">Actif</option>
                                <option value="false">Inactif</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="pos-description">Description</label>
                    <textarea id="pos-description" name="description" class="form-control" rows="2" 
                              placeholder="Description optionnelle du point de vente"></textarea>
                </div>
            </form>
        `, `
            <button type="button" class="btn btn-secondary" onclick="managementHandler.closeModal('add-pos')">Annuler</button>
            <button type="button" class="btn btn-primary" onclick="managementHandler.savePos()">Enregistrer</button>
        `);
        
        modal.show();
    }

    async savePos() {
        const form = document.getElementById('pos-form');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Conversion du booléen
        data.is_active = data.is_active === 'true';

        try {
            const response = await fetch('/api/points-of-sale', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.closeModal('add-pos');
                this.loadPointsOfSale();
                this.showSuccess('Point de vente créé avec succès');
            } else {
                const error = await response.json();
                this.showError(error.message || 'Erreur lors de la création');
            }
        } catch (error) {
            console.error('Erreur:', error);
            this.showError('Erreur de connexion');
        }
    }

    showAddClientModal() {
        const modal = this.createModal('add-client', 'Nouveau Client', `
            <form id="client-form">
                <div class="form-group">
                    <label for="client-type">Type de client *</label>
                    <select id="client-type" name="type" class="form-control" required onchange="managementHandler.toggleClientFields()">
                        <option value="">Sélectionner le type</option>
                        <option value="B2C">Particulier (B2C)</option>
                        <option value="B2B">Entreprise (B2B)</option>
                        <option value="B2F">International (B2F)</option>
                        <option value="B2G">Gouvernemental (B2G)</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="client-name">Nom complet / Raison sociale *</label>
                    <input type="text" id="client-name" name="name" class="form-control" required 
                           placeholder="Nom du client ou de l'entreprise">
                </div>
                
                <div class="form-group client-company-field" style="display: none;">
                    <label for="client-company">Nom de l'entreprise</label>
                    <input type="text" id="client-company" name="company" class="form-control" 
                           placeholder="Nom officiel de l'entreprise">
                </div>
                
                <div class="form-group client-ncc-field" style="display: none;">
                    <label for="client-ncc">NCC (Numéro Compte Contribuable)</label>
                    <input type="text" id="client-ncc" name="ncc" class="form-control" 
                           placeholder="CI-XXXX-2024-X-XXXXX">
                </div>
                
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="client-email">Email</label>
                            <input type="email" id="client-email" name="email" class="form-control" 
                                   placeholder="contact@example.ci">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="client-phone">Téléphone</label>
                            <input type="tel" id="client-phone" name="phone" class="form-control" 
                                   placeholder="+225 XX XX XX XX">
                        </div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="client-address">Adresse</label>
                    <textarea id="client-address" name="address" class="form-control" rows="2" 
                              placeholder="Adresse complète du client"></textarea>
                </div>
            </form>
        `, `
            <button type="button" class="btn btn-secondary" onclick="managementHandler.closeModal('add-client')">Annuler</button>
            <button type="button" class="btn btn-primary" onclick="managementHandler.saveClient()">Enregistrer</button>
        `);
        
        modal.show();
    }

    toggleClientFields() {
        const clientType = document.getElementById('client-type').value;
        const companyField = document.querySelector('.client-company-field');
        const nccField = document.querySelector('.client-ncc-field');
        
        if (clientType === 'B2B' || clientType === 'B2F' || clientType === 'B2G') {
            companyField.style.display = 'block';
            nccField.style.display = 'block';
        } else {
            companyField.style.display = 'none';
            nccField.style.display = 'none';
        }
    }

    async saveClient() {
        const form = document.getElementById('client-form');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        try {
            const response = await fetch('/api/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.closeModal('add-client');
                this.loadClients();
                this.showSuccess('Client créé avec succès');
            } else {
                const error = await response.json();
                this.showError(error.message || 'Erreur lors de la création');
            }
        } catch (error) {
            console.error('Erreur:', error);
            this.showError('Erreur de connexion');
        }
    }

    exportClients() {
        // TODO: Implémenter l'export des clients
        this.showSuccess('Export en cours de développement');
    }
}

// Instance globale
const managementHandler = new ManagementHandler();

// Initialisation quand le DOM est prêt
document.addEventListener('DOMContentLoaded', () => {
    console.log('Management handler initialized');
});
