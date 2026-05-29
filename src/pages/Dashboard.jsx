import { useAuth } from '../auth/AuthContext'
import AdminDashboard from './dashboard/AdminDashboard'
import ClientDashboard from './dashboard/ClientDashboard'
import LivreurDashboard from './dashboard/LivreurDashboard'

export default function Dashboard() {
  const { user } = useAuth()

  switch (user?.role) {
    case 'LIVREUR':
      return <LivreurDashboard />
    case 'ADMIN':
      return <AdminDashboard />
    case 'CLIENT':
    default:
      return <ClientDashboard />
  }
}
