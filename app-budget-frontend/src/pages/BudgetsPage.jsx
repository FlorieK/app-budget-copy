import React, { useState, useEffect } from 'react';
import { Button, Card, Input, Select, Modal, Badge } from '../components/common';
import budgetService from '../services/budgetService';
import categoryService from '../services/categoryService';
import toast from 'react-hot-toast';
import './BudgetsPage.css';

const BudgetsPage = () => {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [formData, setFormData] = useState({
    amount: '',
    categoryId: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });

  useEffect(() => {
    loadCategories();
    loadBudgets();
  }, [month, year]);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Erreur chargement catégories');
    }
  };

  const loadBudgets = async () => {
    try {
      const data = await budgetService.getByMonth(month, year);
      setBudgets(data);
    } catch (error) {
      toast.error('Erreur de chargement');
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    // ✅ CONVERTIR en nombres avant d'envoyer
    const budgetData = {
      amount: Number(formData.amount),
      categoryId: Number(formData.categoryId),
      month: Number(formData.month),
      year: Number(formData.year),
    };
    
    await budgetService.create(budgetData);
    toast.success('Budget créé !');
    setModalOpen(false);
    setFormData({ amount: '', categoryId: '', month, year });
    loadBudgets();
  } catch (error) {
    toast.error(error.response?.data?.message || 'Erreur');
  }
};

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce budget ?')) return;
    try {
      await budgetService.delete(id);
      toast.success('Budget supprimé');
      loadBudgets();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusVariant = (status) => {
    const map = {
      safe: 'success',
      warning: 'warning',
      danger: 'danger',
      exceeded: 'danger',
    };
    return map[status] || 'info';
  };

  return (
    <div className="budgets">
      <div className="budgets__header">
        <h1 className="budgets__title">Mes budgets</h1>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          ➕ Nouveau budget
        </Button>
      </div>

      {/* Filtres */}
      <Card>
        <div className="budgets__filters">
          <Input
            label="Mois"
            type="number"
            min="1"
            max="12"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
          <Input
            label="Année"
            type="number"
            min="2000"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
      </Card>

      {/* Liste des budgets */}
      <div className="budgets__list">
        {budgets.length === 0 ? (
          <Card>
            <p className="budgets__empty">Aucun budget défini pour ce mois</p>
          </Card>
        ) : (
          budgets.map((budget) => (
            <Card key={budget.id} className="budget-card">
              <div className="budget-card__header">
                <div className="budget-card__info">
                  <div
                    className="budget-card__color"
                    style={{ backgroundColor: budget.category.color }}
                  />
                  <h3 className="budget-card__name">{budget.category.name}</h3>
                </div>
                <Badge variant={getStatusVariant(budget.status)}>
                  {budget.percentage.toFixed(0)}%
                </Badge>
              </div>

              <div className="budget-card__amounts">
                <div className="budget-card__amount">
                  <span className="budget-card__label">Dépensé</span>
                  <span className="budget-card__value">{formatCurrency(budget.spent)}</span>
                </div>
                <div className="budget-card__amount">
                  <span className="budget-card__label">Budget</span>
                  <span className="budget-card__value">{formatCurrency(budget.amount)}</span>
                </div>
                <div className="budget-card__amount">
                  <span className="budget-card__label">Restant</span>
                  <span className={`budget-card__value ${budget.remaining < 0 ? 'budget-card__value--negative' : ''}`}>
                    {formatCurrency(budget.remaining)}
                  </span>
                </div>
              </div>

              <div className="budget-card__progress">
                <div className="budget-card__progress-bar">
                  <div
                    className={`budget-card__progress-fill budget-card__progress-fill--${budget.status}`}
                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                  />
                </div>
              </div>

              <button
                className="budget-card__delete"
                onClick={() => handleDelete(budget.id)}
              >
                🗑️ Supprimer
              </button>
            </Card>
          ))
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouveau budget"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Annuler</Button>
            <Button variant="primary" onClick={handleSubmit}>Créer</Button>
          </>
        }
      >
        <form className="budgets__form" onSubmit={handleSubmit}>
          <Select
            label="Catégorie"
            required
            value={formData.categoryId}
            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            options={categories.map(cat => ({ value: cat.id, label: cat.name }))}
          />
          <Input
            label="Montant"
            type="number"
            required
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="150000"
          />
          <Input
            label="Mois"
            type="number"
            min="1"
            max="12"
            required
            value={formData.month}
            onChange={(e) => setFormData({ ...formData, month: e.target.value })}
          />
          <Input
            label="Année"
            type="number"
            min="2000"
            required
            value={formData.year}
            onChange={(e) => setFormData({ ...formData, year: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
};

export default BudgetsPage;