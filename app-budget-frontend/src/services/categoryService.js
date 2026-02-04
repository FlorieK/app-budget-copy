import api from './api';

/**
 * Service de gestion des catégories
 */
const categoryService = {
  /**
   * Récupérer toutes les catégories
   * @returns {Promise<Array>}
   */
  async getAll() {
    const response = await api.get('/categories');
    return response.data;
  },

  /**
   * Récupérer une catégorie par ID
   * @param {number} id 
   * @returns {Promise<Object>}
   */
  async getById(id) {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },

  /**
   * Créer une nouvelle catégorie
   * @param {Object} categoryData - {name, description, color}
   * @returns {Promise<Object>}
   */
  async create(categoryData) {
    const response = await api.post('/categories', categoryData);
    return response.data;
  },

  /**
   * Mettre à jour une catégorie
   * @param {number} id 
   * @param {Object} categoryData 
   * @returns {Promise<Object>}
   */
  async update(id, categoryData) {
    const response = await api.patch(`/categories/${id}`, categoryData);
    return response.data;
  },

  /**
   * Supprimer une catégorie
   * @param {number} id 
   * @returns {Promise<void>}
   */
  async delete(id) {
    await api.delete(`/categories/${id}`);
  },
};

export default categoryService;