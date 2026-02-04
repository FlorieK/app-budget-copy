import api from './api';

/**
 * Service du tableau de bord
 */
const dashboardService = {
  /**
   * Récupérer le dashboard du mois actuel
   * @returns {Promise<Object>}
   */
  async getCurrent() {
    const response = await api.get('/dashboard/current');
    return response.data;
  },

  /**
   * Récupérer le dashboard d'un mois spécifique
   * @param {number} month 
   * @param {number} year 
   * @returns {Promise<Object>}
   */
  async getMonth(month, year) {
    const response = await api.get('/dashboard/month', {
      params: { month, year },
    });
    return response.data;
  },

  /**
   * Récupérer la comparaison sur plusieurs mois
   * @param {number} months - Nombre de mois
   * @returns {Promise<Array>}
   */
  async getComparison(months = 6) {
    const response = await api.get('/dashboard/comparison', {
      params: { months },
    });
    return response.data;
  },

  /**
   * Récupérer les statistiques annuelles
   * @param {number} year 
   * @returns {Promise<Object>}
   */
  async getYearly(year) {
    const response = await api.get('/dashboard/yearly', {
      params: { year },
    });
    return response.data;
  },

  /**
   * Calculer le solde disponible
   * @param {number} month 
   * @param {number} year 
   * @param {number} savingsGoal 
   * @returns {Promise<Object>}
   */
  async getAvailableBalance(month, year, savingsGoal = 0) {
    const response = await api.get('/dashboard/available-balance', {
      params: { month, year, savingsGoal },
    });
    return response.data;
  },
};

export default dashboardService;