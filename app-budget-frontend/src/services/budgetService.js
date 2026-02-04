import api from './api';

/**
 * Service de gestion des budgets et alertes
 */
const budgetService = {
  /**
   * Récupérer tous les budgets
   * @returns {Promise<Array>}
   */
  async getAll() {
    const response = await api.get('/budgets');
    return response.data;
  },

  /**
   * Récupérer les budgets d'un mois avec stats
   * @param {number} month 
   * @param {number} year 
   * @returns {Promise<Array>}
   */
  async getByMonth(month, year) {
    const response = await api.get('/budgets/month', {
      params: { month, year },
    });
    return response.data;
  },

  /**
   * Récupérer un budget par ID
   * @param {number} id 
   * @returns {Promise<Object>}
   */
  async getById(id) {
    const response = await api.get(`/budgets/${id}`);
    return response.data;
  },

  /**
   * Créer un nouveau budget
   * @param {Object} budgetData - {amount, month, year, categoryId}
   * @returns {Promise<Object>}
   */
  async create(budgetData) {
    const response = await api.post('/budgets', budgetData);
    return response.data;
  },

  /**
   * Mettre à jour un budget
   * @param {number} id 
   * @param {Object} budgetData 
   * @returns {Promise<Object>}
   */
  async update(id, budgetData) {
    const response = await api.patch(`/budgets/${id}`, budgetData);
    return response.data;
  },

  /**
   * Supprimer un budget
   * @param {number} id 
   * @returns {Promise<void>}
   */
  async delete(id) {
    await api.delete(`/budgets/${id}`);
  },

  /**
   * Récupérer les alertes
   * @param {boolean} onlyUnread - Seulement les non lues
   * @returns {Promise<Array>}
   */
  async getAlerts(onlyUnread = false) {
    const response = await api.get('/alerts', {
      params: { onlyUnread },
    });
    return response.data;
  },

  /**
   * Marquer une alerte comme lue
   * @param {number} id 
   * @returns {Promise<Object>}
   */
  async markAlertAsRead(id) {
    const response = await api.patch(`/alerts/${id}/read`);
    return response.data;
  },

  /**
   * Marquer toutes les alertes comme lues
   * @returns {Promise<void>}
   */
  async markAllAlertsAsRead() {
    await api.patch('/alerts/read-all');
  },
};

export default budgetService;