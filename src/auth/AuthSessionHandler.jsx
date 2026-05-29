import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { setUnauthorizedHandler } from '../api/client'
import { useAuth } from './AuthContext'

export default function AuthSessionHandler() {
  const { logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!localStorage.getItem('token') && !isAuthenticated) return

      logout()
      toast.error('Session expirée. Veuillez vous reconnecter.')
      navigate('/login', { replace: true })
    })

    return () => setUnauthorizedHandler(() => {})
  }, [logout, navigate, isAuthenticated])

  return null
}
