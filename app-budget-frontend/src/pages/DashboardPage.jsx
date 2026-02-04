import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, Button, Badge } from '../components/common';
import dashboardService from '../services/dashboardService';
import budgetService from '../services/budgetService';
import toast from 'react-hot-toast';
import './DashboardPage.css';

const DashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
    loadAlerts();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await dashboardService.getCurrent();
      setDashboard(data);
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
      toast.error('Impossible de charger le tableau de bord');
    } finally {
      setLoading(false);
    }
  };

  const loadAlerts = async () => {
    try {
      const data = await budgetService.getAlerts(true); // onlyUnread
      setAlerts(data);
    } catch (error) {
      console.error('Erreur chargement alertes:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const getStatusBadge = (percentage) => {
    if (percentage < 70) return { variant: 'success', label: 'Excellent' };
    if (percentage < 80) return { variant: 'info', label: 'Bon' };
    if (percentage < 90) return { variant: 'warning', label: 'Attention' };
    if (percentage < 100) return { variant: 'danger', label: 'Critique' };
    return { variant: 'danger', label: 'Dépassé' };
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loading__spinner"></div>
        <p>Chargement du tableau de bord...</p>
      </div>
    );
  }

  const status = dashboard ? getStatusBadge(dashboard.budgetPercentage) : null;

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <h1 className="dashboard__title">Tableau de bord</h1>
          <p className="dashboard__subtitle">
            {dashboard && `${getMonthName(dashboard.month)} ${dashboard.year}`}
          </p>
        </div>
        <Link to="/expenses">
          <Button variant="primary">
            ➕ Nouvelle dépense
          </Button>
        </Link>
      </div>

      {/* Alertes */}
      {alerts.length > 0 && (
        <div className="dashboard__alerts">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`dashboard__alert dashboard__alert--${alert.type.includes('100') ? 'danger' : 'warning'}`}
            >
              <span className="dashboard__alert-icon">
                {alert.type.includes('100') ? '🚨' : '⚠️'}
              </span>
              <p className="dashboard__alert-message">{alert.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Statistiques principales */}
      <div className="dashboard__stats">
        <Card className="dashboard__stat-card">
          <div className="dashboard__stat">
            <div className="dashboard__stat-icon dashboard__stat-icon--primary">
              💰
            </div>
            <div className="dashboard__stat-content">
              <p className="dashboard__stat-label">Salaire mensuel</p>
              <p className="dashboard__stat-value">
                {formatCurrency(dashboard?.salary)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="dashboard__stat-card">
          <div className="dashboard__stat">
            <div className="dashboard__stat-icon dashboard__stat-icon--danger">
              💸
            </div>
            <div className="dashboard__stat-content">
              <p className="dashboard__stat-label">Total dépenses</p>
              <p className="dashboard__stat-value">
                {formatCurrency(dashboard?.totalExpenses)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="dashboard__stat-card">
          <div className="dashboard__stat">
            <div className="dashboard__stat-icon dashboard__stat-icon--success">
              💵
            </div>
            <div className="dashboard__stat-content">
              <p className="dashboard__stat-label">Budget restant</p>
              <p className="dashboard__stat-value">
                {formatCurrency(dashboard?.budgetRemaining)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="dashboard__stat-card">
          <div className="dashboard__stat">
            <div className="dashboard__stat-icon dashboard__stat-icon--info">
              📊
            </div>
            <div className="dashboard__stat-content">
              <p className="dashboard__stat-label">Taux d'utilisation</p>
              <div className="dashboard__stat-row">
                <p className="dashboard__stat-value">
                  {dashboard?.budgetPercentage.toFixed(1)}%
                </p>
                {status && (
                  <Badge variant={status.variant} size="sm">
                    {status.label}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Budget progress bar */}
      {dashboard && (
        <Card title="Progression du budget mensuel">
          <div className="dashboard__progress">
            <div className="dashboard__progress-info">
              <span>{formatCurrency(dashboard.totalExpenses)}</span>
              <span>{formatCurrency(dashboard.salary)}</span>
            </div>
            <div className="dashboard__progress-bar">
              <div
                className={`dashboard__progress-fill dashboard__progress-fill--${
                  dashboard.budgetPercentage >= 100
                    ? 'danger'
                    : dashboard.budgetPercentage >= 80
                    ? 'warning'
                    : 'success'
                }`}
                style={{ width: `${Math.min(dashboard.budgetPercentage, 100)}%` }}
              />
            </div>
          </div>
        </Card>
      )}

      {/* Dépenses par catégorie */}
      {dashboard?.expensesByCategory && dashboard.expensesByCategory.length > 0 && (
        <Card
          title="Dépenses par catégorie"
          actions={
            <Link to="/categories">
              <Button variant="ghost" size="sm">
                Voir tout
              </Button>
            </Link>
          }
        >
          <div className="dashboard__categories">
            {dashboard.expensesByCategory.map((category) => (
              <div key={category.categoryId} className="dashboard__category">
                <div className="dashboard__category-header">
                  <div className="dashboard__category-info">
                    <span
                      className="dashboard__category-color"
                      style={{ backgroundColor: category.categoryColor }}
                    />
                    <span className="dashboard__category-name">
                      {category.categoryName}
                    </span>
                  </div>
                  <span className="dashboard__category-amount">
                    {formatCurrency(category.total)}
                  </span>
                </div>
                <div className="dashboard__category-details">
                  <span className="dashboard__category-count">
                    {category.count} transaction{category.count > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Top 5 dépenses */}
      {dashboard?.topExpenses && dashboard.topExpenses.length > 0 && (
        <Card
          title="Top 5 des dépenses"
          actions={
            <Link to="/expenses">
              <Button variant="ghost" size="sm">
                Voir tout
              </Button>
            </Link>
          }
        >
          <div className="dashboard__top-expenses">
            {dashboard.topExpenses.map((expense, index) => (
              <div key={expense.id} className="dashboard__expense">
                <span className="dashboard__expense-rank">#{index + 1}</span>
                <div className="dashboard__expense-info">
                  <p className="dashboard__expense-description">
                    {expense.description}
                  </p>
                  <p className="dashboard__expense-category">
                    {expense.category.name}
                  </p>
                </div>
                <span className="dashboard__expense-amount">
                  {formatCurrency(expense.amount)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

// Fonction helper pour le nom du mois
function getMonthName(month) {
  const months = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  return months[month - 1];
}

export default DashboardPage;