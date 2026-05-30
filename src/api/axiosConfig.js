import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // Conservé de la branche Livreur/Admin (évite les requêtes infinies)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur de requête : injection automatique du token JWT (Principe Zero Trust)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse : redirection en cas d'expiration de session (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Sécurité renforcée avec ?. pour éviter les plantages si le serveur est complètement inaccessible
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// COMPATIBILITÉ BIDIRECTIONNELLE
// Permet de supporter à la fois : 
//   import api from './axiosConfig'
//   import axiosInstance from './axiosConfig'
//   import { axiosInstance } from './axiosConfig'
export { api, api as axiosInstance };
export default api;