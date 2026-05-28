import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'

import LoginPage      from './pages/LoginPage'
import RegisterPage   from './pages/RegisterPage'
import DashboardPage  from './pages/DashboardPage'
import TourneePage    from './pages/TourneePage'
import ColisListPage  from './pages/ColisListPage'
import ColisCreatePage from './pages/ColisCreatePage'
import ColisDetailPage from './pages/ColisDetailPage'
import LivreursPage   from './pages/LivreursPage'

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  const { token } = useAuth()

  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login"    element={!token ? <LoginPage />    : <Navigate to="/" replace />} />
      <Route path="/register" element={!token ? <RegisterPage /> : <Navigate to="/" replace />} />

      {/* Routes protégées */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Layout><DashboardPage /></Layout>} />

        {/* ADMIN seulement */}
        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path="/livreurs"          element={<Layout><LivreursPage /></Layout>} />
          <Route path="/livraisons"        element={<Layout><ColisListPage /></Layout>} />
          <Route path="/livraisons/assigner" element={<Layout><ColisCreatePage /></Layout>} />
          <Route path="/livraisons/:id"    element={<Layout><ColisDetailPage /></Layout>} />
        </Route>

        {/* LIVREUR seulement */}
        <Route element={<ProtectedRoute roles={['LIVREUR']} />}>
          <Route path="/tournee"   element={<Layout><TourneePage /></Layout>} />
          <Route path="/historique" element={<Layout><ColisListPage historique /></Layout>} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to={token ? '/' : '/login'} replace />} />
    </Routes>
  )
}
