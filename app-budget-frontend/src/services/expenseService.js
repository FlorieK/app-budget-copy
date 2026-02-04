import api from './api';

/**
 * Service de gestion des dépenses
 */
const expenseService = {
  /**
   * Récupérer toutes les dépenses avec filtres
   * @param {Object} filters - {categoryId, month, year, search, page, limit}
   * @returns {Promise<{data, meta}>}
   */
  async getAll(filters = {}) {
    const response = await api.get('/expenses', { params: filters });
    return response.data;
  },

  /**
   * Récupérer une dépense par ID
   * @param {number} id 
   * @returns {Promise<Object>}
   */
  async getById(id) {
    const response = await api.get(`/expenses/${id}`);
    return response.data;
  },

  /**
   * Créer une nouvelle dépense
   * @param {Object} expenseData - {amount, description, date, categoryId}
   * @returns {Promise<Object>}
   */
  async create(expenseData) {
    const response = await api.post('/expenses', expenseData);
    return response.data;
  },

  /**
   * Mettre à jour une dépense
   * @param {number} id 
   * @param {Object} expenseData 
   * @returns {Promise<Object>}
   */
  async update(id, expenseData) {
    const response = await api.patch(`/expenses/${id}`, expenseData);
    return response.data;
  },

  /**
   * Supprimer une dépense
   * @param {number} id 
   * @returns {Promise<void>}
   */
  async delete(id) {
    await api.delete(`/expenses/${id}`);
  },

  /**
   * Récupérer le total par catégorie
   * @param {number} month 
   * @param {number} year 
   * @returns {Promise<Array>}
   */
  async getTotalByCategory(month, year) {
    const response = await api.get('/expenses/by-category', {
      params: { month, year },
    });
    return response.data;
  },

  /**
   * Récupérer les top dépenses du mois
   * @param {number} month 
   * @param {number} year 
   * @param {number} limit 
   * @returns {Promise<Array>}
   */
  async getTopExpenses(month, year, limit = 5) {
    const response = await api.get('/expenses/top', {
      params: { month, year, limit },
    });
    return response.data;
  },
};

export default expenseService;