import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Button from '../components/ui/Button'

export default function NotFound() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <p className="text-8xl font-bold text-blue-800">404</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-800">Page introuvable</h1>
      <p className="mt-2 max-w-sm text-gray-500">
        La page que vous recherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link to={isAuthenticated ? '/' : '/login'} className="mt-8">
        <Button>
          {isAuthenticated ? 'Retour au tableau de bord' : 'Retour à la connexion'}
        </Button>
      </Link>
    </div>
  )
}
