import React, { useState, useEffect } from 'react';
import { Button, Card, Input, Modal } from '../components/common';
import categoryService from '../services/categoryService';
import toast from 'react-hot-toast';
import './CategoriesPage.css';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#FF6B35',
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      toast.error('Erreur de chargement');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await categoryService.create(formData);
      toast.success('Catégorie créée !');
      setModalOpen(false);
      setFormData({ name: '', description: '', color: '#FF6B35' });
      loadCategories();
    } catch (error) {
      toast.error('Erreur lors de la création');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette catégorie ?')) return;
    try {
      await categoryService.delete(id);
      toast.success('Catégorie supprimée');
      loadCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="categories">
      <div className="categories__header">
        <h1 className="categories__title">Mes catégories</h1>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          ➕ Nouvelle catégorie
        </Button>
      </div>

      <div className="categories__grid">
        {categories.map((category) => (
          <Card key={category.id} className="category-card" hoverable>
            <div className="category-card__header">
              <div
                className="category-card__color"
                style={{ backgroundColor: category.color }}
              />
              {!category.isDefault && (
                <button
                  className="category-card__delete"
                  onClick={() => handleDelete(category.id)}
                >
                  🗑️
                </button>
              )}
            </div>
            <h3 className="category-card__name">{category.name}</h3>
            {category.description && (
              <p className="category-card__description">{category.description}</p>
            )}
            {category.isDefault && (
              <span className="category-card__badge">Par défaut</span>
            )}
          </Card>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouvelle catégorie"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Annuler</Button>
            <Button variant="primary" onClick={handleSubmit}>Créer</Button>
          </>
        }
      >
        <form className="categories__form" onSubmit={handleSubmit}>
          <Input
            label="Nom"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <Input
            label="Couleur"
            type="color"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
};

export default CategoriesPage;