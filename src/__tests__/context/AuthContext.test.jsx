import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import { AuthProvider, useAuth } from '../../context/AuthContext'
import * as authApi from '../../api/authApi'

vi.mock('../../api/authApi')

function TestComponent() {
  const { user, token, error, loading, login, logout } = useAuth()
  return (
    <div>
      <span data-testid="token">{token || 'null'}</span>
      <span data-testid="role">{user?.role || 'null'}</span>
      <span data-testid="error">{error || 'null'}</span>
      <span data-testid="loading">{String(loading)}</span>
      <button onClick={() => login('jean@test.com', 'Pass123!').catch(() => {})}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  )
}

describe('AuthContext', () => {

  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('fournit les valeurs par défaut null au démarrage', () => {
    render(<AuthProvider><TestComponent /></AuthProvider>)
    expect(screen.getByTestId('token').textContent).toBe('null')
    expect(screen.getByTestId('role').textContent).toBe('null')
  })

  it('login réussi — stocke token et user', async () => {
    authApi.login.mockResolvedValue({
      data: { token: 'jwt-test', role: 'CLIENT', userId: '1' }
    })

    render(<AuthProvider><TestComponent /></AuthProvider>)

    await act(async () => {
      screen.getByText('Login').click()
    })

    await waitFor(() => {
      expect(screen.getByTestId('token').textContent).toBe('jwt-test')
      expect(screen.getByTestId('role').textContent).toBe('CLIENT')
    })

    expect(localStorage.getItem('token')).toBe('jwt-test')
  })

  it('login échoué 401 — affiche le bon message d\'erreur', async () => {
    authApi.login.mockRejectedValue({ response: { status: 401 } })

    render(<AuthProvider><TestComponent /></AuthProvider>)

    await act(async () => {
      screen.getByText('Login').click()
    })

    await waitFor(() => {
      expect(screen.getByTestId('error').textContent)
        .toBe('Email ou mot de passe incorrect')
    })
  })

  it('logout — vide token et user du state et localStorage', async () => {
    localStorage.setItem('token', 'jwt-test')
    localStorage.setItem('user', JSON.stringify({ role: 'CLIENT' }))

    delete window.location
    window.location = { href: '' }

    render(<AuthProvider><TestComponent /></AuthProvider>)

    await act(async () => {
      screen.getByText('Logout').click()
    })

    expect(localStorage.getItem('token')).toBeNull()
    expect(window.location.href).toBe('/login')
  })
})