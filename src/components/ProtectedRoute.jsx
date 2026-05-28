import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * ProtectedRoute.jsx
 * ------------------
 * Enveloppe les routes privées.
 * - Si pas de token → redirige vers /login
 * - Si rôle non autorisé → redirige vers /
 * - Sinon → affiche la page via <Outlet />
 *
 * Usage dans App.jsx :
 *   <Route element={<ProtectedRoute roles={['CLIENT', 'ADMIN']} />}>
 *     <Route path="/colis" element={<ColisListPage />} />
 *   </Route>
 */
export default function ProtectedRoute({ roles }) {
  const { token, user } = useAuth()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}