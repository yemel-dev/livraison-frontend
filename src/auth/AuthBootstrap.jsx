import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { getCurrentUser } from '../services/authService'
import { useAuth } from './AuthContext'

export default function AuthBootstrap({ children }) {
  const { isAuthenticated, setSession, logout } = useAuth()
  const [isReady, setIsReady] = useState(!isAuthenticated)

  useEffect(() => {
    let cancelled = false

    async function restoreSession() {
      if (!isAuthenticated) {
        setIsReady(true)
        return
      }

      const token = localStorage.getItem('token')
      if (!token) {
        logout()
        setIsReady(true)
        return
      }

      try {
        const user = await getCurrentUser()
        if (!cancelled) {
          setSession(token, user)
        }
      } catch {
        if (!cancelled) {
          logout()
        }
      } finally {
        if (!cancelled) {
          setIsReady(true)
        }
      }
    }

    restoreSession()

    return () => {
      cancelled = true
    }
  }, [isAuthenticated, setSession, logout])

  if (!isReady) {
    return <Loader fullScreen />
  }

  return children
}
