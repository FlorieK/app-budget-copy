import api from './api';

/**
 * Service d'authentification
 */
const authService = {
  /**
   * Connexion utilisateur
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<{user, token}>}
   */
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    const { access_token, ...user } = response.data;
    
    // Stocker le token et les infos utilisateur
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return { user, token: access_token };
  },

  /**
   * Inscription utilisateur
   * @param {Object} userData - {name, email, password}
   * @returns {Promise<{user, token}>}
   */
  async register(userData) {
    const response = await api.post('/auth/register', userData);
    const { access_token, ...user } = response.data;
    
    // Stocker le token et les infos utilisateur
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return { user, token: access_token };
  },

  /**
   * Déconnexion
   */
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  /**
   * Récupérer l'utilisateur stocké
   * @returns {Object|null}
   */
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Vérifier si l'utilisateur est connecté
   * @returns {boolean}
   */
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },
};

export default authService;