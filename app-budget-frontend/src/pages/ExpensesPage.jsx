import React, { useState, useEffect } from 'react';
import { Button, Card, Input, Select, Modal, Badge } from '../components/common';
import expenseService from '../services/expenseService';
import categoryService from '../services/categoryService';
import toast from 'react-hot-toast';
import './ExpensesPage.css';

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [filters, setFilters] = useState({
    categoryId: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    search: '',
  });
  
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    categoryId: '',
  });

  useEffect(() => {
    loadCategories();
    loadExpenses();
  }, [filters]);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Erreur chargement catégories:', error);
    }
  };

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const { data } = await expenseService.getAll(filters);
      setExpenses(data);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (expense = null) => {
    if (expense) {
      setEditingExpense(expense);
      setFormData({
        amount: expense.amount,
        description: expense.description,
        date: expense.date.split('T')[0],
        categoryId: expense.categoryId,
      });
    } else {
      setEditingExpense(null);
      setFormData({
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        categoryId: '',
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingExpense(null);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    // ✅ CONVERTIR la date au format YYYY-MM-DD
    const expenseData = {
      amount: Number(formData.amount),
      description: formData.description,
      date: formData.date, // Devrait déjà être au format YYYY-MM-DD si input type="date"
      categoryId: Number(formData.categoryId),
    };
    
    if (editingExpense) {
      await expenseService.update(editingExpense.id, expenseData);
      toast.success('Dépense modifiée !');
    } else {
      await expenseService.create(expenseData);
      toast.success('Dépense ajoutée !');
    }
    handleCloseModal();
    loadExpenses();
  } catch (error) {
    toast.error('Erreur lors de l\'enregistrement');
  }
};

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette dépense ?')) return;
    try {
      await expenseService.delete(id);
      toast.success('Dépense supprimée');
      loadExpenses();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="expenses">
      <div className="expenses__header">
        <h1 className="expenses__title">Mes dépenses</h1>
        <Button variant="primary" onClick={() => handleOpenModal()}>
          ➕ Nouvelle dépense
        </Button>
      </div>

      {/* Filtres */}
      <Card>
        <div className="expenses__filters">
          <Select
            label="Catégorie"
            value={filters.categoryId}
            onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
            options={[
              { value: '', label: 'Toutes les catégories' },
              ...categories.map(cat => ({ value: cat.id, label: cat.name }))
            ]}
          />
          <Input
            label="Mois"
            type="number"
            min="1"
            max="12"
            value={filters.month}
            onChange={(e) => setFilters({ ...filters, month: e.target.value })}
          />
          <Input
            label="Année"
            type="number"
            min="2000"
            value={filters.year}
            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
          />
          <Input
            label="Recherche"
            type="text"
            placeholder="Description..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
      </Card>

      {/* Liste des dépenses */}
      <Card>
        {loading ? (
          <p className="expenses__loading">Chargement...</p>
        ) : expenses.length === 0 ? (
          <p className="expenses__empty">Aucune dépense trouvée</p>
        ) : (
          <div className="expenses__list">
            {expenses.map((expense) => (
              <div key={expense.id} className="expense-item">
                <div className="expense-item__left">
                  <div
                    className="expense-item__color"
                    style={{ backgroundColor: expense.category.color }}
                  />
                  <div className="expense-item__info">
                    <p className="expense-item__description">{expense.description}</p>
                    <div className="expense-item__meta">
                      <Badge variant="secondary" size="sm">{expense.category.name}</Badge>
                      <span className="expense-item__date">
                        {new Date(expense.date).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="expense-item__right">
                  <span className="expense-item__amount">{formatCurrency(expense.amount)}</span>
                  <div className="expense-item__actions">
                    <button
                      className="expense-item__action expense-item__action--edit"
                      onClick={() => handleOpenModal(expense)}
                    >
                      ✏️
                    </button>
                    <button
                      className="expense-item__action expense-item__action--delete"
                      onClick={() => handleDelete(expense.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal ajout/édition */}
      <Modal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title={editingExpense ? 'Modifier la dépense' : 'Nouvelle dépense'}
        footer={
          <>
            <Button variant="ghost" onClick={handleCloseModal}>Annuler</Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editingExpense ? 'Modifier' : 'Ajouter'}
            </Button>
          </>
        }
      >
        <form className="expenses__form" onSubmit={handleSubmit}>
          <Input
            label="Montant"
            type="number"
            required
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="5000"
          />
          <Input
            label="Description"
            type="text"
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Courses du mois"
          />
          <Input
            label="Date"
            type="date"
            required
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
          <Select
            label="Catégorie"
            required
            value={formData.categoryId}
            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            options={categories.map(cat => ({ value: cat.id, label: cat.name }))}
          />
        </form>
      </Modal>
    </div>
  );
};

export default ExpensesPage;