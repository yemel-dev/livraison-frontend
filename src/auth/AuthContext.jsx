import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

function mapUser(dto) {
  if (!dto) return null
  return {
    id: dto.id,
    firstName: dto.firstName,
    lastName: dto.lastName,
    email: dto.email,
    role: dto.role,
    name: [dto.firstName, dto.lastName].filter(Boolean).join(' '),
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? mapUser(JSON.parse(stored)) : null
  })

  const [token, setToken] = useState(() => localStorage.getItem('token'))

  const setSession = useCallback((jwt, userDto) => {
    const mapped = mapUser(userDto)
    localStorage.setItem('token', jwt)
    localStorage.setItem('user', JSON.stringify(userDto))
    setToken(jwt)
    setUser(mapped)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      setSession,
      logout,
    }),
    [user, token, setSession, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
