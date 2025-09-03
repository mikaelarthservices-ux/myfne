/**
 * AUTH UTILITIES - Token management and authentication helpers
 */

class AuthManager {
    constructor() {
        this.token = localStorage.getItem('fne_token');
        this.user = this.parseStoredUser();
    }

    parseStoredUser() {
        try {
            const userJson = localStorage.getItem('fne_user');
            return userJson ? JSON.parse(userJson) : null;
        } catch (error) {
            console.error('Error parsing stored user:', error);
            return null;
        }
    }

    isAuthenticated() {
        return !!(this.token && this.user);
    }

    getToken() {
        return this.token;
    }

    getUser() {
        return this.user;
    }

    async verifyToken() {
        if (!this.token) return false;

        try {
            const response = await fetch('/api/auth/verify', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const result = await response.json();
                return result.success;
            }
            
            return false;
        } catch (error) {
            console.error('Token verification failed:', error);
            return false;
        }
    }

    logout() {
        localStorage.removeItem('fne_token');
        localStorage.removeItem('fne_user');
        this.token = null;
        this.user = null;
        window.location.href = '/login.html';
    }

    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/login.html';
            return false;
        }
        return true;
    }

    async makeAuthenticatedRequest(url, options = {}) {
        if (!this.token) {
            throw new Error('No authentication token available');
        }

        const authOptions = {
            ...options,
            headers: {
                'Authorization': `Bearer ${this.token}`,
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        const response = await fetch(url, authOptions);

        if (response.status === 401) {
            this.logout();
            throw new Error('Authentication expired');
        }

        return response;
    }
}

// Global auth manager instance
window.authManager = new AuthManager();

// Auto-redirect if not authenticated (for protected pages)
if (window.location.pathname !== '/login.html' && 
    !window.location.pathname.endsWith('/login.html') &&
    window.location.pathname !== '/' &&
    !window.authManager.isAuthenticated()) {
    window.location.href = '/login.html';
}
