import api from './api.js';

export const authService = {
    async register(name, email, password) {
        return api.post('/auth/register', { name, email, password });
    },
    
    async login(email, password) {
        const data = await api.post('/auth/login', { email, password });
        if (data.access_token) {
            localStorage.setItem('token', data.access_token);
            
            // Set user profile info
            const basicUser = {
                name: email.split('@')[0].toUpperCase(),
                email: email
            };
            localStorage.setItem('user', JSON.stringify(basicUser));
            return basicUser;
        }
        throw new Error('Authentication failed: Missing response tokens.');
    },
    
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.hash = '#login';
    },
    
    isAuthenticated() {
        return !!localStorage.getItem('token');
    },
    
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (e) {
                return null;
            }
        }
        return null;
    }
};
export default authService;
