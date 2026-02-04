import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './MainLayout.css';

/**
 * Layout principal de l'application
 * Contient le header, la sidebar et le contenu principal
 */
const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // Navigation items
  const navItems = [
    { path: '/dashboard', label: 'Tableau de bord', icon: '📊' },
    { path: '/expenses', label: 'Dépenses', icon: '💰' },
    { path: '/budgets', label: 'Budgets', icon: '📈' },
    { path: '/categories', label: 'Catégories', icon: '🏷️' },
  ];

  const isActivePath = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="layout">
      {/* Header */}
      <header className="layout__header">
        <div className="layout__header-left">
          <button
            className="layout__menu-button"
            onClick={toggleSidebar}
            aria-label="Menu"
          >
            ☰
          </button>
          <h1 className="layout__logo">
            <span className="layout__logo-icon">💼</span>
            <span className="layout__logo-text">Budget Familial</span>
          </h1>
        </div>

        <div className="layout__header-right">
          <div className="layout__user">
            <span className="layout__user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
            <div className="layout__user-info">
              <span className="layout__user-name">{user?.name}</span>
              <button
                className="layout__logout"
                onClick={handleLogout}
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`layout__sidebar ${sidebarOpen ? 'layout__sidebar--open' : ''}`}>
        <nav className="layout__nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`layout__nav-item ${isActivePath(item.path) ? 'layout__nav-item--active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="layout__nav-icon">{item.icon}</span>
              <span className="layout__nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Overlay pour mobile */}
      {sidebarOpen && (
        <div
          className="layout__overlay"
          onClick={closeSidebar}
        />
      )}

      {/* Contenu principal */}
      <main className="layout__main">
        <div className="layout__content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;