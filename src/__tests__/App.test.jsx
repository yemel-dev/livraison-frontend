import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import * as AuthContextModule from '../context/AuthContext'

// On mock AuthProvider pour isoler App des appels réseau
vi.mock('../context/AuthContext', async (importOriginal) => {
  const original = await importOriginal()
  return {
    ...original,
    AuthProvider: ({ children }) => <>{children}</>,
    useAuth: vi.fn(),
  }
})

// On mock toutes les pages pour des tests rapides et isolés
vi.mock('../pages/LoginPage',       () => ({ default: () => <div>LoginPage</div> }))
vi.mock('../pages/RegisterPage',    () => ({ default: () => <div>RegisterPage</div> }))
vi.mock('../pages/DashboardPage',   () => ({ default: () => <div>DashboardPage</div> }))
vi.mock('../pages/ColisListPage',   () => ({ default: () => <div>ColisListPage</div> }))
vi.mock('../pages/ColisCreatePage', () => ({ default: () => <div>ColisCreatePage</div> }))
vi.mock('../pages/ColisDetailPage', () => ({ default: () => <div>ColisDetailPage</div> }))
vi.mock('../pages/TourneePage',     () => ({ default: () => <div>TourneePage</div> }))

// Import App APRÈS les mocks
import App from '../App'

/**
 * Helper — monte App avec un MemoryRouter à une URL donnée
 * On surcharge le BrowserRouter interne en enveloppant dans MemoryRouter
 * Note : App utilise BrowserRouter, on le remplace ici pour les tests
 */

// Pour les tests on utilise une version simplifiée qui accepte initialEntries
// On re-mock BrowserRouter pour utiliser MemoryRouter en test
vi.mock('react-router-dom', async (importOriginal) => {
  const original = await importOriginal()
  return {
    ...original,
    BrowserRouter: ({ children }) => <>{children}</>,
  }
})

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>
  )
}

describe('App — routes publiques', () => {

  beforeEach(() => {
    vi.clearAllMocks()
    // Par défaut : non connecté
    AuthContextModule.useAuth.mockReturnValue({ token: null, user: null })
  })

  it('affiche LoginPage sur /login', () => {
    renderApp('/login')
    expect(screen.getByText('LoginPage')).toBeTruthy()
  })

  it('affiche RegisterPage sur /register', () => {
    renderApp('/register')
    expect(screen.getByText('RegisterPage')).toBeTruthy()
  })

  it('redirige vers /login sur une URL inconnue', () => {
    renderApp('/url-inexistante')
    expect(screen.getByText('LoginPage')).toBeTruthy()
  })
})

describe('App — routes protégées (non connecté)', () => {

  beforeEach(() => {
    AuthContextModule.useAuth.mockReturnValue({ token: null, user: null })
  })

  it('redirige vers /login si accès / sans token', () => {
    renderApp('/')
    expect(screen.getByText('LoginPage')).toBeTruthy()
  })

  it('redirige vers /login si accès /colis sans token', () => {
    renderApp('/colis')
    expect(screen.getByText('LoginPage')).toBeTruthy()
  })

  it('redirige vers /login si accès /tournee sans token', () => {
    renderApp('/tournee')
    expect(screen.getByText('LoginPage')).toBeTruthy()
  })
})

describe('App — routes protégées (CLIENT connecté)', () => {

  beforeEach(() => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: { role: 'CLIENT' },
    })
  })

  it('affiche DashboardPage sur / pour CLIENT', () => {
    renderApp('/')
    expect(screen.getByText('DashboardPage')).toBeTruthy()
  })

  it('affiche ColisListPage sur /colis pour CLIENT', () => {
    renderApp('/colis')
    expect(screen.getByText('ColisListPage')).toBeTruthy()
  })

  it('affiche ColisCreatePage sur /colis/nouveau pour CLIENT', () => {
    renderApp('/colis/nouveau')
    expect(screen.getByText('ColisCreatePage')).toBeTruthy()
  })

  it('affiche ColisDetailPage sur /colis/:id pour CLIENT', () => {
    renderApp('/colis/42')
    expect(screen.getByText('ColisDetailPage')).toBeTruthy()
  })

  it('redirige un CLIENT vers / sur /tournee (réservé LIVREUR)', () => {
    renderApp('/tournee')
    expect(screen.getByText('DashboardPage')).toBeTruthy()
    expect(screen.queryByText('TourneePage')).toBeNull()
  })
})

describe('App — routes protégées (LIVREUR connecté)', () => {

  beforeEach(() => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: { role: 'LIVREUR' },
    })
  })

  it('affiche DashboardPage sur / pour LIVREUR', () => {
    renderApp('/')
    expect(screen.getByText('DashboardPage')).toBeTruthy()
  })

  it('affiche TourneePage sur /tournee pour LIVREUR', () => {
    renderApp('/tournee')
    expect(screen.getByText('TourneePage')).toBeTruthy()
  })

  it('redirige un LIVREUR vers / sur /colis (réservé CLIENT/ADMIN)', () => {
    renderApp('/colis')
    expect(screen.getByText('DashboardPage')).toBeTruthy()
    expect(screen.queryByText('ColisListPage')).toBeNull()
  })
})

describe('App — routes protégées (ADMIN connecté)', () => {

  beforeEach(() => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: { role: 'ADMIN' },
    })
  })

  it('affiche DashboardPage sur / pour ADMIN', () => {
    renderApp('/')
    expect(screen.getByText('DashboardPage')).toBeTruthy()
  })

  it('affiche ColisListPage sur /colis pour ADMIN', () => {
    renderApp('/colis')
    expect(screen.getByText('ColisListPage')).toBeTruthy()
  })

  it('redirige un ADMIN vers / sur /colis/nouveau (réservé CLIENT)', () => {
    renderApp('/colis/nouveau')
    expect(screen.getByText('DashboardPage')).toBeTruthy()
    expect(screen.queryByText('ColisCreatePage')).toBeNull()
  })
})