# Livraison — Frontend React

Application frontend professionnelle pour la plateforme de livraison, connectée au backend Spring Boot via l'API Gateway.

## Stack

- **React 19** + **Vite 8**
- **Tailwind CSS 4**
- **React Router 7**
- **Axios** — client HTTP
- **react-toastify** — notifications

## Structure

```
src/
├── api/           # Client Axios, endpoints, gestion des erreurs
├── auth/          # Contexte auth, routes protégées, session
├── components/    # UI réutilisable (Navbar, Sidebar, Loader…)
├── constants/     # Labels rôles, etc.
├── layouts/       # MainLayout (auth), DashboardLayout (app)
├── pages/         # Login, Register, Dashboard, Profile, 404
├── routes/        # AppRoutes, redirection accueil
└── services/      # Appels API (authService)
```

## Démarrage

### Prérequis

- Node.js 18+
- API Gateway sur `http://localhost:8080`
- User-service sur `http://localhost:8081`

### Installation

```bash
npm install
```

### Configuration

Copier `.env.example` vers `.env` :

```env
VITE_API_URL=http://localhost:8080
VITE_AUTH_PATH=/api/auth
```

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | URL de l'API Gateway |
| `VITE_AUTH_PATH` | Préfixe des routes auth (`/api/auth` via gateway, `/auth` en direct) |

### Lancer en développement

```bash
npm run dev
```

### Build production

```bash
npm run build
npm run preview
```

## Parcours utilisateur

1. **/** → redirige vers `/login` ou `/dashboard` selon la session
2. **Inscription** (`/register`) → API register → login auto → dashboard
3. **Connexion** (`/login`) → JWT stocké → profil chargé via `/me`
4. **Dashboard** (`/dashboard`) — zone protégée
5. **Profil** (`/profil`) — infos utilisateur depuis le backend
6. **Déconnexion** — suppression du token + redirection login

## API utilisée

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `{VITE_AUTH_PATH}/login` | Connexion → JWT |
| POST | `{VITE_AUTH_PATH}/register` | Inscription |
| GET | `{VITE_AUTH_PATH}/me` | Profil utilisateur (Bearer token) |

## Scripts

| Commande | Action |
|----------|--------|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build production |
| `npm run preview` | Prévisualiser le build |
| `npm run lint` | ESLint |
