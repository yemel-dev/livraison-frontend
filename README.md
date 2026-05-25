# LiveTrack — Frontend

Plateforme de suivi de livraisons — Interface React

## Stack technique

| Outil | Version | Rôle |
|---|---|---|
| React | 18 | Framework UI |
| Vite | 5.x | Bundler + serveur de développement |
| Tailwind CSS | 3.x | Styles utilitaires |
| React Router | v6 | Navigation SPA |
| Axios | 1.x | Appels HTTP vers l'API Gateway |

---

## Architecture

```
Frontend React (localhost:5173)
        │
        │  HTTP/S + JWT Bearer Token
        ▼
API Gateway (localhost:8080)
        │
        ├──► User Service     :8081
        ├──► Colis Service    :8082
        ├──► Livreur Service  :8083
        └──► Notification     :8084
```

---

## Prérequis

- Node.js >= 18.x
- npm >= 9.x
- Git

---

## Installation

```bash
# Cloner le repo
git clone https://github.com/VOTRE_USERNAME/livraison-frontend.git
cd livraison-frontend

# Installer les dépendances
npm install

# Démarrer en développement
npm run dev
```

L'application est accessible sur **http://localhost:5173**

---

## Structure du projet

```
livraison-frontend/
├── public/
├── src/
│   ├── api/                      # Couche HTTP — tous les appels Axios
│   │   ├── axiosConfig.js        # Instance Axios + intercepteurs JWT
│   │   ├── authApi.js            # login, register
│   │   ├── colisApi.js           # CRUD colis
│   │   └── livreurApi.js         # tournée, livraisons
│   ├── components/               # Composants réutilisables
│   │   ├── Navbar.jsx            # Barre de navigation (rôle-aware)
│   │   ├── StatusBadge.jsx       # Badge coloré de statut colis
│   │   ├── ColisCard.jsx         # Carte résumée d'un colis
│   │   ├── ProtectedRoute.jsx    # Protection des routes par rôle
│   │   ├── LoadingSpinner.jsx    # Indicateur de chargement
│   │   └── ErrorMessage.jsx      # Affichage des erreurs
│   ├── context/
│   │   └── AuthContext.jsx       # État global d'authentification
│   ├── pages/
│   │   ├── LoginPage.jsx         # /login — PUBLIC
│   │   ├── RegisterPage.jsx      # /register — PUBLIC
│   │   ├── DashboardPage.jsx     # / — CLIENT, LIVREUR, ADMIN
│   │   ├── ColisListPage.jsx     # /colis — CLIENT, ADMIN
│   │   ├── ColisCreatePage.jsx   # /colis/nouveau — CLIENT
│   │   ├── ColisDetailPage.jsx   # /colis/:id — CLIENT, ADMIN
│   │   └── TourneePage.jsx       # /tournee — LIVREUR
│   ├── App.jsx                   # Routes principales
│   └── main.jsx                  # Point d'entrée React
├── index.html
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## Routes de l'application

| URL | Page | Rôle requis |
|---|---|---|
| `/login` | LoginPage | PUBLIC |
| `/register` | RegisterPage | PUBLIC |
| `/` | DashboardPage | CLIENT, LIVREUR, ADMIN |
| `/colis` | ColisListPage | CLIENT, ADMIN |
| `/colis/nouveau` | ColisCreatePage | CLIENT |
| `/colis/:id` | ColisDetailPage | CLIENT, ADMIN |
| `/tournee` | TourneePage | LIVREUR |

---

## Endpoints API utilisés

Toutes les requêtes passent par l'API Gateway sur `http://localhost:8080`.

| Fonction | Méthode | Endpoint |
|---|---|---|
| authApi.login() | POST | /api/auth/login |
| authApi.register() | POST | /api/auth/register |
| colisApi.getMesColis() | GET | /api/colis |
| colisApi.creerColis() | POST | /api/colis |
| colisApi.getColisDetail() | GET | /api/colis/:id |
| colisApi.updateStatut() | PATCH | /api/colis/:id/statut |
| livreurApi.getMaTournee() | GET | /api/livreurs/:id/tournee |
| livreurApi.confirmerLivraison() | POST | /api/livreurs/livraisons/:id/confirmer |
| livreurApi.enregistrerEchec() | POST | /api/livreurs/livraisons/:id/echec |

---

## Rôles utilisateur

| Rôle | Accès | Description |
|---|---|---|
| `CLIENT` | Dashboard, Mes colis, Créer colis, Détail colis | Crée et suit ses colis |
| `LIVREUR` | Dashboard, Tournée | Gère ses livraisons terrain |
| `ADMIN` | Tout | Accès global, change les statuts |

---

## Workflow Git

Chaque membre travaille sur sa propre branche et crée une Pull Request pour merger dans `main`.

| Branche | Responsable | Contenu |
|---|---|---|
| `feature/api-auth` | Chef de projet | axiosConfig, authApi, AuthContext, App, ProtectedRoute |
| `feature/composants` | Membre 2 | Navbar, StatusBadge, ColisCard, LoadingSpinner |
| `feature/pages-client` | Membre 3 | LoginPage, RegisterPage, DashboardPage, ColisListPage |
| `feature/pages-livreur-admin` | Membre 4 | TourneePage, Dashboard ADMIN, livreurApi |
| `feature/pages-detail` | Membre 5 | ColisCreatePage, ColisDetailPage, colisApi |

```bash
# Travailler sur sa branche
git checkout feature/MA-BRANCHE

# Sauvegarder son travail
git add .
git commit -m "feat(composant): description du changement"
git push origin feature/MA-BRANCHE

# Créer une Pull Request sur GitHub pour merger dans main
```

---

## Variables d'environnement

Créez un fichier `.env` à la racine du projet (ne jamais commiter ce fichier) :

```env
VITE_API_BASE_URL=http://localhost:8080
```

Le fichier `.env` est déjà dans `.gitignore`.

---

## Scripts disponibles

```bash
npm run dev      # Démarrer le serveur de développement
npm run build    # Construire pour la production
npm run preview  # Prévisualiser le build de production
npm run lint     # Vérifier le code
```

---

## Palette de couleurs

| Usage | Classe Tailwind | Hex |
|---|---|---|
| Couleur principale | `bg-blue-800` | #1E40AF |
| Secondaire | `bg-blue-500` | #3B82F6 |
| Succès (LIVRE) | `bg-green-600` | #16A34A |
| Attention (EN_TRANSIT) | `bg-yellow-500` | #EAB308 |
| Danger (ECHEC) | `bg-red-600` | #DC2626 |
| Fond de page | `bg-gray-50` | #F9FAFB |

---

*Projet académique — Master 1 Informatique*