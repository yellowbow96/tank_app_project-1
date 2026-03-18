const API_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') ? 'http://localhost:5000/api' : '/api';

class ApiService {
    static getToken() {
        return localStorage.getItem('token');
    }

    static getHeaders() {
        const headers = { 'Content-Type': 'application/json' };
        const token = this.getToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;
        return headers;
    }

    static async request(endpoint, method = 'GET', body = null) {
        try {
            const config = { method, headers: this.getHeaders() };
            if (body) config.body = JSON.stringify(body);
            
            const response = await fetch(`${API_URL}${endpoint}`, config);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, error: 'Network error' };
        }
    }

    // Auth
    static async login(email, password) {
        return this.request('/auth/login', 'POST', { email, password });
    }

    static async register(username, email, password) {
        return this.request('/auth/register', 'POST', { username, email, password });
    }

    // Scores
    static async submitScore(score, mode) {
        return this.request('/scores/submit', 'POST', { score, mode });
    }

    static async getLeaderboard() {
        return this.request('/scores/leaderboard');
    }

    // Admin
    static async getStats() {
        return this.request('/admin/stats');
    }

    static async resetLeaderboard() {
        return this.request('/admin/reset-leaderboard', 'DELETE');
    }
}
