import { createContext, useContext, useState, useEffect } from 'react'
import { login as loginApi, register as registerApi } from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user,  setUser]  = useState(JSON.parse(localStorage.getItem('user') || 'null'))
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    if (token) localStorage.setItem('token', token)
    else localStorage.removeItem('token')
  }, [token])

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user))
    else localStorage.removeItem('user')
  }, [user])

  const login = async (email, motDePasse) => {
    setLoading(true); setError(null)
    try {
      const { data } = await loginApi(email, motDePasse)
      setToken(data.token)
      setUser({ userId: data.userId, role: data.role, nom: data.nom, prenom: data.prenom })
      return data
    } catch (err) {
      const msg = err.response?.status === 401
        ? 'Email ou mot de passe incorrect'
        : 'Impossible de joindre le serveur'
      setError(msg); throw err
    } finally { setLoading(false) }
  }

  const register = async (data) => {
    setLoading(true); setError(null)
    try {
      const response = await registerApi(data)
      return response.data
    } catch (err) {
      const msg = err.response?.status === 409
        ? 'Cet email est déjà utilisé'
        : 'Impossible de joindre le serveur'
      setError(msg); throw err
    } finally { setLoading(false) }
  }

  const logout = () => {
    setToken(null); setUser(null)
    window.location.href = '/login'
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
