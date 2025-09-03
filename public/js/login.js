/**
 * LOGIN MANAGER - MODERN ARCHITECTURE
 * ====================================
 * 
 * Advanced login system with modern ES6+ features:
 * - Real-time validation with debouncing
 * - Advanced animation and micro-interactions
 * - Comprehensive error handling
 * - Theme management
 * - Accessibility features
 * - Performance optimizations
 */

class ModernLoginManager {
    constructor() {
        this.isInitialized = false;
        this.isSubmitting = false;
        this.validationRules = this.getValidationRules();
        this.debounceTimers = new Map();
        
        // DOM elements
        this.elements = {};
        
        // Bind methods to preserve context
        this.handleSubmit = this.handleSubmit.bind(this);
        this.handleInputChange = this.handleInputChange.bind(this);
        this.handleInputFocus = this.handleInputFocus.bind(this);
        this.handleInputBlur = this.handleInputBlur.bind(this);
        this.togglePasswordVisibility = this.togglePasswordVisibility.bind(this);
        this.toggleTheme = this.toggleTheme.bind(this);
        
        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }
    
    /**
     * Initialize the login manager
     */
    async init() {
        try {
            this.cacheElements();
            this.attachEventListeners();
            this.initializeTheme();
            this.preloadFormState();
            this.animateInitialLoad();
            
            this.isInitialized = true;
            
            console.log('🚀 Login Manager initialized successfully');
        } catch (error) {
            console.error('❌ Failed to initialize Login Manager:', error);
            this.handleInitializationError(error);
        }
    }
    
    /**
     * Cache frequently used DOM elements
     */
    cacheElements() {
        const elementSelectors = {
            form: '#loginForm',
            messageArea: '#messageArea',
            usernameInput: '#username',
            passwordInput: '#password',
            usernameFeedback: '#username-feedback',
            passwordFeedback: '#password-feedback',
            passwordToggle: '#passwordToggle',
            submitButton: '#submitButton',
            rememberCheckbox: '#rememberMe',
            themeToggle: '#theme-toggle',
            buttonText: '.button-text',
            buttonLoader: '.button-loader',
            buttonArrow: '.button-arrow',
            eyeOpen: '.eye-open',
            eyeClosed: '.eye-closed'
        };
        
        for (const [key, selector] of Object.entries(elementSelectors)) {
            this.elements[key] = document.querySelector(selector);
            
            if (!this.elements[key] && ['form', 'usernameInput', 'passwordInput'].includes(key)) {
                throw new Error(`Critical element not found: ${selector}`);
            }
        }
    }
    
    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Form submission
        this.elements.form?.addEventListener('submit', this.handleSubmit);
        
        // Input validation
        this.elements.usernameInput?.addEventListener('input', (e) => 
            this.handleInputChange(e, 'username'));
        this.elements.passwordInput?.addEventListener('input', (e) => 
            this.handleInputChange(e, 'password'));
        
        // Input focus/blur for animations
        [this.elements.usernameInput, this.elements.passwordInput].forEach(input => {
            input?.addEventListener('focus', this.handleInputFocus);
            input?.addEventListener('blur', this.handleInputBlur);
        });
        
        // Password visibility toggle
        this.elements.passwordToggle?.addEventListener('click', this.togglePasswordVisibility);
        
        // Theme toggle
        this.elements.themeToggle?.addEventListener('click', this.toggleTheme);
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                this.handleSubmit();
            }
        });
        
        // Page visibility change (pause animations when tab is not visible)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseAnimations();
            } else {
                this.resumeAnimations();
            }
        });
    }
    
    /**
     * Handle form submission
     */
    async handleSubmit(e) {
        if (e) e.preventDefault();
        
        if (this.isSubmitting) {
            console.log('⏳ Form submission already in progress');
            return;
        }
        
        try {
            // Validate all fields before submission
            const isValid = await this.validateAllFields();
            
            if (!isValid) {
                this.showValidationSummary();
                return;
            }
            
            this.setSubmittingState(true);
            
            const formData = this.gatherFormData();
            const result = await this.submitLogin(formData);
            
            if (result.success) {
                await this.handleSuccessfulLogin(result);
            } else {
                this.handleLoginError(result);
            }
            
        } catch (error) {
            console.error('❌ Login submission failed:', error);
            this.handleNetworkError(error);
        } finally {
            this.setSubmittingState(false);
        }
    }
    
    /**
     * Handle input changes with debounced validation
     */
    handleInputChange(event, fieldType) {
        const input = event.target;
        const value = input.value;
        
        // Clear previous timer
        if (this.debounceTimers.has(fieldType)) {
            clearTimeout(this.debounceTimers.get(fieldType));
        }
        
        // Clear previous validation state
        this.clearFieldValidation(fieldType);
        
        // Set new debounced validation
        const timer = setTimeout(() => {
            this.validateField(fieldType, value);
            this.debounceTimers.delete(fieldType);
        }, 300);
        
        this.debounceTimers.set(fieldType, timer);
        
        // Immediate visual feedback
        this.addInputAnimation(input);
    }
    
    /**
     * Handle input focus with animations
     */
    handleInputFocus(event) {
        const input = event.target;
        const wrapper = input.closest('.input-wrapper');
        
        wrapper?.classList.add('focused');
        this.addFocusAnimation(wrapper);
    }
    
    /**
     * Handle input blur
     */
    handleInputBlur(event) {
        const input = event.target;
        const wrapper = input.closest('.input-wrapper');
        
        wrapper?.classList.remove('focused');
    }
    
    /**
     * Validate individual field
     */
    async validateField(fieldType, value) {
        const rules = this.validationRules[fieldType];
        
        if (!rules) {
            console.warn(`No validation rules found for field: ${fieldType}`);
            return true;
        }
        
        const input = this.elements[`${fieldType}Input`];
        const feedback = this.elements[`${fieldType}Feedback`];
        
        if (!input || !feedback) return true;
        
        // Check each validation rule
        for (const rule of rules) {
            if (!rule.test(value)) {
                this.setFieldValidation(fieldType, false, rule.message);
                return false;
            }
        }
        
        // All validations passed
        this.setFieldValidation(fieldType, true, 'Valide ✓');
        return true;
    }
    
    /**
     * Validate all fields
     */
    async validateAllFields() {
        const username = this.elements.usernameInput?.value || '';
        const password = this.elements.passwordInput?.value || '';
        
        const [usernameValid, passwordValid] = await Promise.all([
            this.validateField('username', username),
            this.validateField('password', password)
        ]);
        
        return usernameValid && passwordValid;
    }
    
    /**
     * Set field validation state
     */
    setFieldValidation(fieldType, isValid, message) {
        const inputGroup = this.elements[`${fieldType}Input`]?.closest('.input-group');
        const feedback = this.elements[`${fieldType}Feedback`];
        
        if (!inputGroup || !feedback) return;
        
        // Clear previous states
        inputGroup.classList.remove('error', 'success');
        
        // Set new state
        if (isValid) {
            inputGroup.classList.add('success');
            feedback.className = 'input-feedback success';
        } else {
            inputGroup.classList.add('error');
            feedback.className = 'input-feedback error';
        }
        
        feedback.textContent = message;
        
        // Add shake animation for errors
        if (!isValid) {
            feedback.style.animation = 'shake 0.4s ease-in-out';
            setTimeout(() => {
                feedback.style.animation = '';
            }, 400);
        }
    }
    
    /**
     * Clear field validation
     */
    clearFieldValidation(fieldType) {
        const inputGroup = this.elements[`${fieldType}Input`]?.closest('.input-group');
        const feedback = this.elements[`${fieldType}Feedback`];
        
        if (!inputGroup || !feedback) return;
        
        inputGroup.classList.remove('error', 'success');
        feedback.className = 'input-feedback';
        feedback.textContent = '';
    }
    
    /**
     * Gather form data
     */
    gatherFormData() {
        return {
            username: this.elements.usernameInput?.value?.trim() || '',
            password: this.elements.passwordInput?.value || '',
            remember: this.elements.rememberCheckbox?.checked || false,
            timestamp: Date.now(),
            userAgent: navigator.userAgent,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        };
    }
    
    /**
     * Submit login request
     */
    async submitLogin(formData) {
        console.log('🚀 Envoi de la requête de connexion:', formData);
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
        
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(formData),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            console.log('📡 Réponse HTTP reçue:', {
                status: response.status,
                statusText: response.statusText,
                ok: response.ok
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Erreur HTTP:', errorText);
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            console.log('📦 Données JSON reçues:', result);
            
            return result;
            
        } catch (error) {
            clearTimeout(timeoutId);
            console.error('💥 Erreur dans submitLogin:', error);
            
            if (error.name === 'AbortError') {
                throw new Error('La requête a expiré. Veuillez réessayer.');
            }
            
            throw error;
        }
    }
    
    /**
     * Handle successful login
     */
    async handleSuccessfulLogin(result) {
        console.log('🎯 Réponse de connexion reçue:', result);
        
        // Save token for authenticated requests
        if (result.token) {
            // Store token in localStorage for AJAX requests
            localStorage.setItem('fne_token', result.token);
            localStorage.setItem('fne_user', JSON.stringify(result.user));
            
            // Note: Cookie will be set by server with HttpOnly flag for security
            // Client-side cookies are intentionally avoided to prevent XSS attacks
            
            console.log('✅ Token et utilisateur sauvegardés:', {
                token: result.token.substring(0, 20) + '...',
                user: result.user?.username
            });
        } else {
            console.error('❌ Aucun token reçu dans la réponse!');
        }
        
        // Save credentials if remember is checked
        if (this.elements.rememberCheckbox?.checked) {
            this.saveCredentials(result.user?.username);
        }
        
        // Show success message
        this.showMessage('Connexion réussie ! Redirection en cours...', 'success');
        
        // Add success animation
        this.addSuccessAnimation();
        
        // Redirect after animation - with extra delay to ensure localStorage is updated
        setTimeout(() => {
            // Vérifier que le token est bien sauvegardé avant la redirection
            const savedToken = localStorage.getItem('fne_token');
            console.log('🔄 Redirection vers /app, token sauvegardé:', savedToken ? 'Oui' : 'Non');
            
            const redirectUrl = result.redirectUrl || '/app';
            window.location.href = redirectUrl;
        }, 2000); // Augmenté à 2 secondes
    }
    
    /**
     * Handle login error
     */
    handleLoginError(result) {
        const message = result.message || 'Identifiants incorrects. Veuillez réessayer.';
        
        this.showMessage(message, 'error');
        this.addErrorAnimation();
        
        // Clear password field for security
        if (this.elements.passwordInput) {
            this.elements.passwordInput.value = '';
            this.elements.passwordInput.focus();
        }
        
        // Clear saved credentials if login failed
        this.clearSavedCredentials();
    }
    
    /**
     * Handle network error
     */
    handleNetworkError(error) {
        let message = 'Une erreur inattendue s\'est produite.';
        
        if (!navigator.onLine) {
            message = 'Pas de connexion internet. Vérifiez votre réseau.';
        } else if (error.message.includes('timeout') || error.message.includes('expiré')) {
            message = 'La connexion a expiré. Veuillez réessayer.';
        } else if (error.message.includes('500')) {
            message = 'Erreur du serveur. Veuillez réessayer plus tard.';
        }
        
        this.showMessage(message, 'error');
        this.addErrorAnimation();
    }
    
    /**
     * Set submitting state
     */
    setSubmittingState(isSubmitting) {
        this.isSubmitting = isSubmitting;
        
        const button = this.elements.submitButton;
        const buttonText = this.elements.buttonText;
        const buttonLoader = this.elements.buttonLoader;
        const buttonArrow = this.elements.buttonArrow;
        
        if (!button) return;
        
        if (isSubmitting) {
            button.disabled = true;
            button.classList.add('loading');
            
            if (buttonText) buttonText.style.display = 'none';
            if (buttonLoader) buttonLoader.style.display = 'flex';
            if (buttonArrow) buttonArrow.style.display = 'none';
            
        } else {
            button.disabled = false;
            button.classList.remove('loading');
            
            if (buttonText) buttonText.style.display = 'inline';
            if (buttonLoader) buttonLoader.style.display = 'none';
            if (buttonArrow) buttonArrow.style.display = 'flex';
        }
    }
    
    /**
     * Show global message
     */
    showMessage(text, type = 'info') {
        const messageArea = this.elements.messageArea;
        
        if (!messageArea) {
            // Fallback to console if message area not found
            console.log(`${type.toUpperCase()}: ${text}`);
            return;
        }
        
        // Clear previous classes
        messageArea.className = 'message-area';
        messageArea.textContent = text;
        
        // Add type class
        messageArea.classList.add(type);
        messageArea.style.display = 'flex';
        
        // Auto-hide after delay
        setTimeout(() => {
            this.hideMessage();
        }, type === 'success' ? 3000 : 5000);
    }
    
    /**
     * Hide global message
     */
    hideMessage() {
        const messageArea = this.elements.messageArea;
        
        if (!messageArea) return;
        
        messageArea.style.opacity = '0';
        messageArea.style.transform = 'translateY(-10px)';
        
        setTimeout(() => {
            messageArea.style.display = 'none';
            messageArea.style.opacity = '';
            messageArea.style.transform = '';
        }, 300);
    }
    
    /**
     * Toggle password visibility
     */
    togglePasswordVisibility() {
        const passwordInput = this.elements.passwordInput;
        const eyeOpen = this.elements.eyeOpen;
        const eyeClosed = this.elements.eyeClosed;
        
        if (!passwordInput) return;
        
        const isPassword = passwordInput.type === 'password';
        
        passwordInput.type = isPassword ? 'text' : 'password';
        
        if (eyeOpen && eyeClosed) {
            eyeOpen.style.display = isPassword ? 'none' : 'block';
            eyeClosed.style.display = isPassword ? 'block' : 'none';
        }
        
        // Add toggle animation
        const toggle = this.elements.passwordToggle;
        if (toggle) {
            toggle.style.transform = 'scale(0.9)';
            setTimeout(() => {
                toggle.style.transform = '';
            }, 150);
        }
    }
    
    /**
     * Toggle theme
     */
    toggleTheme() {
        const html = document.documentElement;
        const currentTheme = html.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Update theme toggle icon
        this.updateThemeToggleIcon(newTheme);
        
        // Add transition effect
        this.addThemeTransition();
        
        console.log(`🎨 Theme changed to: ${newTheme}`);
    }
    
    /**
     * Initialize theme from saved preference
     */
    initializeTheme() {
        const savedTheme = localStorage.getItem('theme') || 
                          (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeToggleIcon(savedTheme);
    }
    
    /**
     * Update theme toggle icon
     */
    updateThemeToggleIcon(theme) {
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
        }
    }
    
    /**
     * Save credentials to localStorage
     */
    saveCredentials(username) {
        if (username) {
            localStorage.setItem('rememberedUsername', username);
        }
    }
    
    /**
     * Load saved credentials
     */
    preloadFormState() {
        const savedUsername = localStorage.getItem('rememberedUsername');
        
        if (savedUsername && this.elements.usernameInput) {
            this.elements.usernameInput.value = savedUsername;
            
            if (this.elements.rememberCheckbox) {
                this.elements.rememberCheckbox.checked = true;
            }
        }
    }
    
    /**
     * Clear saved credentials
     */
    clearSavedCredentials() {
        localStorage.removeItem('rememberedUsername');
        
        if (this.elements.rememberCheckbox) {
            this.elements.rememberCheckbox.checked = false;
        }
    }
    
    /**
     * Get validation rules
     */
    getValidationRules() {
        return {
            username: [
                {
                    test: (value) => value.length > 0,
                    message: 'Le nom d\'utilisateur est requis'
                },
                {
                    test: (value) => value.length >= 3,
                    message: 'Le nom d\'utilisateur doit contenir au moins 3 caractères'
                },
                {
                    test: (value) => /^[a-zA-Z0-9._-]+$/.test(value),
                    message: 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres, points, tirets et underscores'
                }
            ],
            password: [
                {
                    test: (value) => value.length > 0,
                    message: 'Le mot de passe est requis'
                },
                {
                    test: (value) => value.length >= 6,
                    message: 'Le mot de passe doit contenir au moins 6 caractères'
                }
            ]
        };
    }
    
    /**
     * Add input animation
     */
    addInputAnimation(input) {
        const wrapper = input.closest('.input-wrapper');
        if (wrapper) {
            wrapper.style.transform = 'scale(1.02)';
            setTimeout(() => {
                wrapper.style.transform = '';
            }, 200);
        }
    }
    
    /**
     * Add focus animation
     */
    addFocusAnimation(wrapper) {
        if (wrapper) {
            wrapper.style.transform = 'translateY(-2px)';
            wrapper.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.15)';
        }
    }
    
    /**
     * Add success animation
     */
    addSuccessAnimation() {
        const form = this.elements.form;
        if (form) {
            form.style.animation = 'pulse 0.6s ease-in-out';
            setTimeout(() => {
                form.style.animation = '';
            }, 600);
        }
    }
    
    /**
     * Add error animation
     */
    addErrorAnimation() {
        const form = this.elements.form;
        if (form) {
            form.style.animation = 'shake 0.6s ease-in-out';
            setTimeout(() => {
                form.style.animation = '';
            }, 600);
        }
    }
    
    /**
     * Add theme transition
     */
    addThemeTransition() {
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }
    
    /**
     * Animate initial load
     */
    animateInitialLoad() {
        const elements = document.querySelectorAll('.input-group, .form-options, .submit-button');
        
        elements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                element.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
                
                setTimeout(() => {
                    element.style.transition = '';
                }, 600);
            }, index * 100 + 200);
        });
    }
    
    /**
     * Show validation summary
     */
    showValidationSummary() {
        this.showMessage('Veuillez corriger les erreurs dans le formulaire.', 'error');
        
        // Focus first invalid field
        const firstInvalidField = document.querySelector('.input-group.error input');
        if (firstInvalidField) {
            firstInvalidField.focus();
        }
    }
    
    /**
     * Handle initialization error
     */
    handleInitializationError(error) {
        console.error('Login Manager initialization failed:', error);
        
        // Show fallback error message
        const fallbackMessage = document.createElement('div');
        fallbackMessage.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #fed7d7;
            color: #e53e3e;
            padding: 16px;
            border-radius: 8px;
            border: 1px solid #fc8181;
            max-width: 400px;
            z-index: 1000;
        `;
        fallbackMessage.textContent = 'Erreur d\'initialisation. Veuillez recharger la page.';
        
        document.body.appendChild(fallbackMessage);
        
        setTimeout(() => {
            fallbackMessage.remove();
        }, 10000);
    }
    
    /**
     * Pause animations when page is not visible
     */
    pauseAnimations() {
        document.body.style.animationPlayState = 'paused';
    }
    
    /**
     * Resume animations when page becomes visible
     */
    resumeAnimations() {
        document.body.style.animationPlayState = 'running';
    }
    
    /**
     * Cleanup method for proper disposal
     */
    destroy() {
        // Clear all timers
        this.debounceTimers.forEach(timer => clearTimeout(timer));
        this.debounceTimers.clear();
        
        // Remove event listeners
        this.elements.form?.removeEventListener('submit', this.handleSubmit);
        
        // Clear references
        this.elements = {};
        this.isInitialized = false;
        
        console.log('🧹 Login Manager cleaned up');
    }
}

// CSS animations defined in JavaScript for dynamic injection
const additionalAnimations = `
    @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
`;

// Inject animations into the page
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalAnimations;
document.head.appendChild(styleSheet);

// Initialize the login manager
const loginManager = new ModernLoginManager();

// Export for testing and external access
window.LoginManager = ModernLoginManager;
window.loginManager = loginManager;

// Handle page unload cleanup
window.addEventListener('beforeunload', () => {
    loginManager.destroy();
});

console.log('✨ Modern Login System loaded successfully');
