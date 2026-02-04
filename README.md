# 💼 Application de Gestion de Budget Familial

Application full-stack de gestion de budget familial avec alertes automatiques, analytics avancées et export PDF.

## 🎯 Fonctionnalités

### Backend (NestJS + SQLite)
- ✅ **Authentification JWT** - Inscription, connexion sécurisée
- ✅ **Gestion des dépenses** - CRUD + filtres + recherche
- ✅ **Budgets mensuels** - Par catégorie avec suivi en temps réel
- ✅ **Alertes automatiques** - 80%, 100% du budget
- ✅ **8 catégories par défaut** - Auto-créées à l'inscription
- ✅ **Dashboard complet** - Stats et graphiques
- ✅ **Analytics avancées** - Tendances, prédictions, recommandations
- ✅ **Export PDF** - Rapports mensuels et comparatifs

### Frontend (React + CSS)
- ✅ **Design marron & orange** - Palette familiale chaleureuse
- ✅ **6 composants réutilisables** - Architecture propre
- ✅ **100% responsive** - Mobile, tablet, desktop
- ✅ **CSS pur** - Pas de framework CSS
- ✅ **6 pages complètes** - Login, Dashboard, Expenses, etc.

## 📦 Stack Technique

**Backend :**
- NestJS 10
- TypeORM
- SQLite (better-sqlite3)
- JWT Authentication
- PDFKit
- bcrypt

**Frontend :**
- React 18
- React Router v6
- Axios
- Recharts
- CSS pur

## 🚀 Installation

### Backend
```bash
cd app-budget-backend
npm install

# Créer le fichier .env (copier depuis .env.example)
cp .env.example .env

# Éditer .env et changer JWT_SECRET

# Créer le dossier data pour SQLite
mkdir data

# Lancer en développement
npm run start:dev
```

Le backend démarre sur `http://localhost:3001/api`

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Le frontend démarre sur `http://localhost:3000`

## 📊 API Endpoints

**40+ endpoints disponibles** :

### Auth
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion

### Expenses
- `GET /api/expenses` - Liste avec filtres
- `POST /api/expenses` - Créer
- `PATCH /api/expenses/:id` - Modifier
- `DELETE /api/expenses/:id` - Supprimer

### Budgets
- `GET /api/budgets` - Liste
- `POST /api/budgets` - Créer
- `GET /api/budgets/month` - Par mois

### Dashboard
- `GET /api/dashboard/current` - Dashboard actuel
- `GET /api/dashboard/month` - Mois spécifique

### Analytics
- `GET /api/analytics/trends` - Tendances
- `GET /api/analytics/insights` - Insights par catégorie
- `GET /api/analytics/patterns` - Patterns de dépenses

### Reports
- `GET /api/reports/monthly-pdf` - Export PDF mensuel
- `GET /api/reports/comparative-pdf` - Export comparatif

## 📝 Structure du Projet
```
app-budget-backend/
├── src/
│   ├── auth/           # Authentification JWT
│   ├── user/           # Gestion utilisateurs
│   ├── salary/         # Salaires mensuels
│   ├── category/       # Catégories de dépenses
│   ├── expense/        # Dépenses
│   ├── budget/         # Budgets + Alertes
│   ├── dashboard/      # Tableau de bord
│   ├── analytics/      # Analytics avancées
│   └── reports/        # Export PDF
├── data/               # Base SQLite (non versionné)
└── README.md

frontend/
├── src/
│   ├── components/
│   │   ├── common/     # Composants réutilisables
│   │   └── layout/     # Layout (Header, Sidebar)
│   ├── pages/          # 6 pages
│   ├── services/       # API services
│   ├── contexts/       # Auth context
│   └── styles/         # CSS global
└── README.md
```

## 🎨 Design System

**Couleurs :**
- Primaire : Orange `#FF6B35`
- Secondaire : Marron `#6B4423`
- Succès : Vert `#10B981`
- Avertissement : Orange `#F59E0B`
- Danger : Rouge `#EF4444`

## 🔐 Sécurité

- ✅ Mots de passe hashés (bcrypt)
- ✅ Tokens JWT avec expiration
- ✅ CORS configuré
- ✅ Validation des DTOs
- ✅ Guards NestJS
- ✅ Routes protégées

## 📄 Licence

MIT

## 👨‍💻 Auteur

Votre Nom - Budget Familial App