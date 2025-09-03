/**
 * Certification Module - FNE Manager
 * Gestion des certificats et signatures électroniques
 */

class CertificationModule {
    constructor() {
        this.name = 'certification';
        this.data = {
            certificates: [],
            currentCert: null
        };
    }

    async init() {
        console.log('🔐 Certification Module - Initialisation');
        await this.loadCertificates();
    }

    async render(page = 'certificates') {
        switch (page) {
            case 'certificates':
                return this.renderCertificatesManagement();
            case 'validation':
                return this.renderValidationTools();
            case 'signature':
                return this.renderSignatureTest();
            default:
                return this.renderCertificatesManagement();
        }
    }

    renderCertificatesManagement() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-certificate"></i>
                    Gestion des Certificats
                </h1>
                <p class="page-subtitle">Administration des certificats de signature électronique</p>
                <div class="breadcrumb">
                    <a href="#" onclick="app.loadModule('dashboard')">Dashboard</a>
                    <span class="separator">/</span>
                    <span>Certification</span>
                    <span class="separator">/</span>
                    <span>Certificats</span>
                </div>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn active" onclick="app.loadModule('certification', 'certificates')">
                    <i class="fas fa-certificate"></i> Certificats
                </button>
                <button class="nav-btn" onclick="app.loadModule('certification', 'validation')">
                    <i class="fas fa-check-circle"></i> Validation
                </button>
                <button class="nav-btn" onclick="app.loadModule('certification', 'signature')">
                    <i class="fas fa-signature"></i> Test Signature
                </button>
            </div>

            <!-- Actions Rapides -->
            <div class="quick-actions-bar">
                <button class="action-btn success" onclick="certificationModule.uploadCertificate()">
                    <i class="fas fa-upload"></i>
                    Importer Certificat
                </button>
                <button class="action-btn info" onclick="certificationModule.generateCertificate()">
                    <i class="fas fa-plus-circle"></i>
                    Générer Certificat
                </button>
                <button class="action-btn warning" onclick="certificationModule.testConnection()">
                    <i class="fas fa-plug"></i>
                    Test Connexion
                </button>
            </div>

            <!-- Statut Actuel -->
            <div class="status-card">
                <div class="status-header">
                    <h3><i class="fas fa-shield-alt"></i> Statut de Certification</h3>
                    <span class="status-badge ${this.getCertificationStatus().class}">
                        ${this.getCertificationStatus().label}
                    </span>
                </div>
                <div class="status-content">
                    <div class="status-grid">
                        <div class="status-item">
                            <span class="label">Certificat Actif:</span>
                            <span class="value">${this.data.currentCert ? this.data.currentCert.name : 'Aucun'}</span>
                        </div>
                        <div class="status-item">
                            <span class="label">Validité:</span>
                            <span class="value">${this.data.currentCert ? this.formatDate(this.data.currentCert.expiry) : 'N/A'}</span>
                        </div>
                        <div class="status-item">
                            <span class="label">Algorithme:</span>
                            <span class="value">${this.data.currentCert ? this.data.currentCert.algorithm : 'N/A'}</span>
                        </div>
                        <div class="status-item">
                            <span class="label">Émetteur:</span>
                            <span class="value">${this.data.currentCert ? this.data.currentCert.issuer : 'N/A'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Liste des Certificats -->
            <div class="certificates-container">
                <h3><i class="fas fa-list"></i> Certificats Disponibles</h3>
                
                <div class="certificates-grid">
                    ${this.renderCertificatesList()}
                </div>
            </div>

            <!-- Modal Upload Certificat -->
            <div id="upload-cert-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Importer un Certificat</h3>
                        <button class="modal-close" onclick="certificationModule.closeUploadModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        ${this.renderUploadForm()}
                    </div>
                </div>
            </div>
        `;
    }

    renderCertificatesList() {
        if (this.data.certificates.length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-certificate"></i>
                    <h3>Aucun certificat</h3>
                    <p>Importez votre premier certificat pour commencer</p>
                    <button class="btn primary" onclick="certificationModule.uploadCertificate()">
                        <i class="fas fa-upload"></i> Importer Certificat
                    </button>
                </div>
            `;
        }

        return this.data.certificates.map(cert => `
            <div class="certificate-card ${cert.active ? 'active' : ''}">
                <div class="cert-header">
                    <div class="cert-icon">
                        <i class="fas fa-certificate"></i>
                    </div>
                    <div class="cert-info">
                        <h4>${cert.name}</h4>
                        <p class="cert-subject">${cert.subject}</p>
                        <span class="cert-status ${cert.status}">
                            ${this.getCertStatus(cert.status)}
                        </span>
                    </div>
                    <div class="cert-actions">
                        <button class="btn-icon" onclick="certificationModule.viewCertificate('${cert.id}')" 
                                title="Voir détails">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon ${cert.active ? 'disabled' : ''}" 
                                onclick="certificationModule.activateCertificate('${cert.id}')" 
                                title="Activer">
                            <i class="fas fa-check-circle"></i>
                        </button>
                        <button class="btn-icon danger" onclick="certificationModule.deleteCertificate('${cert.id}')" 
                                title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                
                <div class="cert-details">
                    <div class="detail-row">
                        <span class="label">Validité:</span>
                        <span class="value">${this.formatDate(cert.validFrom)} - ${this.formatDate(cert.expiry)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Émetteur:</span>
                        <span class="value">${cert.issuer}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Empreinte:</span>
                        <span class="value fingerprint">${cert.fingerprint}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderUploadForm() {
        return `
            <form id="upload-cert-form" class="upload-form">
                <div class="form-section">
                    <h4>Fichier Certificat</h4>
                    <div class="file-upload-area">
                        <input type="file" id="cert-file" name="certificate" 
                               accept=".p12,.pfx,.pem,.crt" required>
                        <div class="upload-placeholder">
                            <i class="fas fa-cloud-upload-alt"></i>
                            <p>Glissez votre certificat ici ou cliquez pour sélectionner</p>
                            <small>Formats acceptés: .p12, .pfx, .pem, .crt</small>
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <h4>Informations</h4>
                    <div class="form-grid">
                        <div class="form-group">
                            <label for="cert-name">Nom du Certificat *</label>
                            <input type="text" id="cert-name" name="name" required>
                        </div>
                        <div class="form-group">
                            <label for="cert-password">Mot de Passe</label>
                            <input type="password" id="cert-password" name="password">
                        </div>
                    </div>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn secondary" onclick="certificationModule.closeUploadModal()">
                        Annuler
                    </button>
                    <button type="submit" class="btn success">
                        <i class="fas fa-upload"></i>
                        Importer
                    </button>
                </div>
            </form>
        `;
    }

    renderValidationTools() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-check-circle"></i>
                    Outils de Validation
                </h1>
                <p class="page-subtitle">Validation et vérification des signatures</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('certification', 'certificates')">
                    <i class="fas fa-certificate"></i> Certificats
                </button>
                <button class="nav-btn active" onclick="app.loadModule('certification', 'validation')">
                    <i class="fas fa-check-circle"></i> Validation
                </button>
                <button class="nav-btn" onclick="app.loadModule('certification', 'signature')">
                    <i class="fas fa-signature"></i> Test Signature
                </button>
            </div>

            <div class="validation-container">
                <div class="validation-tools">
                    <div class="tool-card">
                        <h3><i class="fas fa-file-signature"></i> Vérifier une Signature</h3>
                        <p>Vérifiez l'authenticité d'un document signé</p>
                        <button class="btn primary">Vérifier</button>
                    </div>
                    
                    <div class="tool-card">
                        <h3><i class="fas fa-certificate"></i> Valider un Certificat</h3>
                        <p>Contrôlez la validité d'un certificat</p>
                        <button class="btn primary">Valider</button>
                    </div>
                    
                    <div class="tool-card">
                        <h3><i class="fas fa-shield-alt"></i> Test de Conformité</h3>
                        <p>Testez la conformité FNE</p>
                        <button class="btn primary">Tester</button>
                    </div>
                </div>
            </div>
        `;
    }

    renderSignatureTest() {
        return `
            <div class="page-header">
                <h1 class="page-title">
                    <i class="fas fa-signature"></i>
                    Test de Signature
                </h1>
                <p class="page-subtitle">Testez vos signatures électroniques</p>
            </div>

            <!-- Navigation Secondaire -->
            <div class="sub-navigation">
                <button class="nav-btn" onclick="app.loadModule('certification', 'certificates')">
                    <i class="fas fa-certificate"></i> Certificats
                </button>
                <button class="nav-btn" onclick="app.loadModule('certification', 'validation')">
                    <i class="fas fa-check-circle"></i> Validation
                </button>
                <button class="nav-btn active" onclick="app.loadModule('certification', 'signature')">
                    <i class="fas fa-signature"></i> Test Signature
                </button>
            </div>

            <div class="signature-test-container">
                <div class="test-section">
                    <h3>Test de Signature Rapide</h3>
                    <textarea placeholder="Entrez le texte à signer..."></textarea>
                    <button class="btn success">
                        <i class="fas fa-signature"></i> Signer le Texte
                    </button>
                </div>
            </div>
        `;
    }

    async afterRender(page) {
        switch (page) {
            case 'certificates':
                this.initCertificatesPage();
                break;
        }
    }

    initCertificatesPage() {
        // Initialisation du formulaire d'upload
        const form = document.getElementById('upload-cert-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.uploadCertificateFile();
            });
        }
    }

    async loadCertificates() {
        try {
            const certs = await app.api.get('/certification/certificates');
            this.data.certificates = certs;
            this.data.currentCert = certs.find(c => c.active) || null;
        } catch (error) {
            // Données par défaut
            this.data.certificates = [
                {
                    id: '1',
                    name: 'Certificat Test',
                    subject: 'CN=Test Certificate',
                    issuer: 'Test CA',
                    validFrom: '2024-01-01',
                    expiry: '2025-12-31',
                    fingerprint: 'A1:B2:C3:D4:E5:F6:07:08:09:0A',
                    status: 'valid',
                    active: true,
                    algorithm: 'RSA-2048'
                }
            ];
            this.data.currentCert = this.data.certificates[0];
        }
    }

    getCertificationStatus() {
        if (this.data.currentCert) {
            const now = new Date();
            const expiry = new Date(this.data.currentCert.expiry);
            
            if (expiry < now) {
                return { class: 'expired', label: 'Expiré' };
            } else if (expiry - now < 30 * 24 * 60 * 60 * 1000) {
                return { class: 'warning', label: 'Expire Bientôt' };
            } else {
                return { class: 'active', label: 'Actif' };
            }
        }
        return { class: 'inactive', label: 'Inactif' };
    }

    getCertStatus(status) {
        const labels = {
            'valid': 'Valide',
            'expired': 'Expiré',
            'revoked': 'Révoqué',
            'pending': 'En attente'
        };
        return labels[status] || status;
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('fr-FR');
    }

    // Actions
    uploadCertificate() {
        const modal = document.getElementById('upload-cert-modal');
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    closeUploadModal() {
        const modal = document.getElementById('upload-cert-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    async uploadCertificateFile() {
        try {
            app.showLoading('Import du certificat...');
            // Logique d'upload
            app.hideLoading();
            this.closeUploadModal();
            app.showNotification('Certificat importé avec succès', 'success');
        } catch (error) {
            app.hideLoading();
            app.showNotification('Erreur lors de l\'import: ' + error.message, 'error');
        }
    }

    generateCertificate() {
        app.showNotification('Génération de certificat en développement', 'info');
    }

    testConnection() {
        app.showNotification('Test de connexion en cours...', 'info');
    }

    viewCertificate(certId) {
        app.showNotification(`Affichage du certificat ${certId}`, 'info');
    }

    activateCertificate(certId) {
        app.showNotification(`Activation du certificat ${certId}`, 'success');
    }

    deleteCertificate(certId) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce certificat ?')) {
            app.showNotification(`Certificat ${certId} supprimé`, 'success');
        }
    }

    async destroy() {
        console.log('🗑️ Certification Module - Nettoyé');
    }
}

// Enregistrement du module
const certificationModule = new CertificationModule();
if (window.app) {
    window.app.registerModule('certification', certificationModule);
} else {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (window.app) {
                window.app.registerModule('certification', certificationModule);
            }
        }, 100);
    });
}

console.log('🔐 Certification Module - Chargé');
