import axios from 'axios';

// Use environment variable for API URL in production, fallback to relative path (Vite proxy) in development
const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('phishblock_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth
export const register = (username, email, password) =>
    api.post('/api/auth/register', { username, email, password });

export const login = (username, password) =>
    api.post('/api/auth/login', { username, password });

export const getProfile = () => api.get('/api/auth/profile');

// Analysis
export const analyzeEmail = (content) =>
    api.post('/api/analyze/email', { content });

export const scanUrl = (url) =>
    api.post('/api/analyze/url', { url });

// Dashboard
export const getHistory = () => api.get('/api/history');
export const getDashboardStats = () => api.get('/api/dashboard/stats');

export default api;
