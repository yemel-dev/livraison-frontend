import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles }) {
  const { token, user } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Sécurité renforcée avec l'optional chaining (user?.role) :
  // Si des rôles sont requis, on bloque l'accès à moins que le rôle de l'utilisateur y figure explicitement.
  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}