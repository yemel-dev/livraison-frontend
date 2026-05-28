import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LoginPage from '../../pages/LoginPage'
import { AuthProvider } from '../../context/AuthContext'
import * as authApi from '../../api/authApi'

vi.mock('../../api/authApi')
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

const renderLoginPage = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    </MemoryRouter>
  )

describe('LoginPage', () => {
  beforeEach(() => { vi.clearAllMocks(); localStorage.clear() })

  it('affiche les champs email et mot de passe', () => {
    renderLoginPage()
    expect(screen.getByPlaceholderText('votre@email.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
  })

  it('affiche le bouton Se connecter', () => {
    renderLoginPage()
    expect(screen.getByRole('button', { name: /Se connecter/i })).toBeInTheDocument()
  })

  it('affiche un lien vers la page inscription', () => {
    renderLoginPage()
    expect(screen.getByText(/Créer un compte/i)).toBeInTheDocument()
  })

  it('login réussi — redirige vers /', async () => {
    authApi.login.mockResolvedValue({
      data: { token: 'jwt-ok', userId: '1', role: 'ADMIN', nom: 'Admin', prenom: 'Super' }
    })
    renderLoginPage()
    fireEvent.change(screen.getByPlaceholderText('votre@email.com'), { target: { value: 'admin@test.com' } })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }))
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/'))
  })

  it('erreur 401 — affiche message identifiants incorrects', async () => {
    authApi.login.mockRejectedValue({ response: { status: 401 } })
    renderLoginPage()
    fireEvent.change(screen.getByPlaceholderText('votre@email.com'), { target: { value: 'bad@test.com' } })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'wrongpass' } })
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }))
    await waitFor(() => expect(screen.getByText(/incorrect/i)).toBeInTheDocument())
  })

  it('erreur réseau — affiche message serveur indisponible', async () => {
    authApi.login.mockRejectedValue(new Error('Network Error'))
    renderLoginPage()
    fireEvent.change(screen.getByPlaceholderText('votre@email.com'), { target: { value: 'test@test.com' } })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }))
    await waitFor(() => expect(screen.getByText(/serveur/i)).toBeInTheDocument())
  })

  it('toggle mot de passe visible/masqué', () => {
    renderLoginPage()
    const pwdInput = screen.getByPlaceholderText('••••••••')
    expect(pwdInput.type).toBe('password')
    fireEvent.click(screen.getByText('👁️'))
    expect(pwdInput.type).toBe('text')
    fireEvent.click(screen.getByText('🙈'))
    expect(pwdInput.type).toBe('password')
  })
})
