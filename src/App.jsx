import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages publiques
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Pages protégées communes et spécifiques
import DashboardPage from './pages/DashboardPage';
import TourneePage from './pages/TourneePage';
import ColisListPage from './pages/ColisListPage';
import ColisCreatePage from './pages/ColisCreatePage';
import ColisDetailPage from './pages/ColisDetailPage';
import LivreursPage from './pages/LivreursPage';
import ColisAssignPage from './pages/ColisAssignPage';
// Composant de mise en page unifié pour l'espace connecté
function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}

export default function App() {
  const { token } = useAuth();

  return (
    <Routes>
      {/* ── Routes publiques (Redirection automatique vers l'accueil si déjà connecté) ── */}
      <Route path="/login" element={!token ? <LoginPage /> : <Navigate to="/" replace />} />
      <Route path="/register" element={!token ? <RegisterPage /> : <Navigate to="/" replace />} />

      {/* ── Routes protégées globales (Tous rôles authentifiés) ── */}
      <Route element={<ProtectedRoute roles={['CLIENT', 'LIVREUR', 'ADMIN']} />}>
        <Route path="/" element={<Layout><DashboardPage /></Layout>} />
      </Route>

      {/* ── Routes spécifiques CLIENT + ADMIN (Spécifications HEAD) ── */}
      <Route element={<ProtectedRoute roles={['CLIENT', 'ADMIN']} />}>
        <Route path="/colis" element={<Layout><ColisListPage /></Layout>} />
        <Route path="/colis/:id" element={<Layout><ColisDetailPage /></Layout>} />
      </Route>

      {/* ── Routes spécifiques CLIENT uniquement (Spécifications HEAD) ── */}
      <Route element={<ProtectedRoute roles={['CLIENT']} />}>
        <Route path="/colis/nouveau" element={<Layout><ColisCreatePage /></Layout>} />
      </Route>

      {/* ── Routes spécifiques ADMIN uniquement (Spécifications Branche Distante) ── */}
      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="/livreurs" element={<Layout><LivreursPage /></Layout>} />
        <Route path="/livraisons" element={<Layout><ColisListPage /></Layout>} />
        <Route path="/livraisons/assigner" element={<Layout><ColisAssignPage /></Layout>} />
        <Route path="/livraisons/:id" element={<Layout><ColisDetailPage /></Layout>} />
      </Route>

      {/* ── Routes spécifiques LIVREUR uniquement (Spécifications Branche Distante) ── */}
      <Route element={<ProtectedRoute roles={['LIVREUR']} />}>
        <Route path="/tournee" element={<Layout><TourneePage /></Layout>} />
        <Route path="/historique" element={<Layout><ColisListPage historique /></Layout>} />
      </Route>

      {/* ── Fallback automatique vers l'environnement approprié ── */}
      <Route path="*" element={<Navigate to={token ? '/' : '/login'} replace />} />
    </Routes>
  );
}