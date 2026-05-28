import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// Pages publiques
import LoginPage    from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

// Pages protégées
import DashboardPage    from './pages/DashboardPage'
import ColisListPage    from './pages/ColisListPage'
import ColisCreatePage  from './pages/ColisCreatePage'
import ColisDetailPage  from './pages/ColisDetailPage'
import TourneePage      from './pages/TourneePage'

/**
 * App.jsx
 * -------
 * Point d'entrée de l'application React.
 * - Fournit AuthProvider à toute l'arbre de composants
 * - Déclare toutes les routes de l'application
 * - Les routes protégées sont enveloppées par ProtectedRoute
 *   avec le ou les rôles autorisés
 *
 * Carte des routes :
 *   /login          → LoginPage          (public)
 *   /register       → RegisterPage       (public)
 *   /               → DashboardPage      (CLIENT | LIVREUR | ADMIN)
 *   /colis          → ColisListPage      (CLIENT | ADMIN)
 *   /colis/nouveau  → ColisCreatePage    (CLIENT)
 *   /colis/:id      → ColisDetailPage    (CLIENT | ADMIN)
 *   /tournee        → TourneePage        (LIVREUR)
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* ── Routes publiques ───────────────────────────────────── */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* ── Routes protégées — tous connectés ──────────────────── */}
          <Route element={<ProtectedRoute roles={['CLIENT', 'LIVREUR', 'ADMIN']} />}>
            <Route path="/" element={<DashboardPage />} />
          </Route>

          {/* ── Routes CLIENT + ADMIN ──────────────────────────────── */}
          <Route element={<ProtectedRoute roles={['CLIENT', 'ADMIN']} />}>
            <Route path="/colis"     element={<ColisListPage />} />
            <Route path="/colis/:id" element={<ColisDetailPage />} />
          </Route>

          {/* ── Route CLIENT uniquement ────────────────────────────── */}
          <Route element={<ProtectedRoute roles={['CLIENT']} />}>
            <Route path="/colis/nouveau" element={<ColisCreatePage />} />
          </Route>

          {/* ── Route LIVREUR uniquement ───────────────────────────── */}
          <Route element={<ProtectedRoute roles={['LIVREUR']} />}>
            <Route path="/tournee" element={<TourneePage />} />
          </Route>

          {/* ── Fallback — toute URL inconnue vers login ───────────── */}
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}