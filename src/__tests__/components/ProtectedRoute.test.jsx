import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../../components/ProtectedRoute'
import * as AuthContextModule from '../../context/AuthContext'

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

// Composants factices pour les tests
const PageProtegee  = () => <div>Page protégée</div>
const LoginPage     = () => <div>Page login</div>
const Accueil       = () => <div>Accueil</div>

/**
 * Helper — monte ProtectedRoute dans un routeur mémoire
 * initialPath : URL de départ simulée
 * roles       : tableau des rôles autorisés passé à ProtectedRoute
 */
function renderAvecRoute(initialPath = '/', roles = null) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login"  element={<LoginPage />} />
        <Route path="/"       element={<Accueil />} />
        <Route element={<ProtectedRoute roles={roles} />}>
          <Route path="/protege" element={<PageProtegee />} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {

  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ── Cas 1 : pas de token ──────────────────────────────────────────
  it('redirige vers /login si aucun token', () => {
    AuthContextModule.useAuth.mockReturnValue({ token: null, user: null })

    renderAvecRoute('/protege')

    expect(screen.getByText('Page login')).toBeTruthy()
    expect(screen.queryByText('Page protégée')).toBeNull()
  })

  // ── Cas 2 : token présent, pas de restriction de rôle ────────────
  it('affiche la page si token présent et pas de rôle requis', () => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: { role: 'CLIENT' },
    })

    renderAvecRoute('/protege', null)

    expect(screen.getByText('Page protégée')).toBeTruthy()
  })

  // ── Cas 3 : token + bon rôle ──────────────────────────────────────
  it('affiche la page si token présent et rôle autorisé', () => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: { role: 'ADMIN' },
    })

    renderAvecRoute('/protege', ['CLIENT', 'ADMIN'])

    expect(screen.getByText('Page protégée')).toBeTruthy()
  })

  // ── Cas 4 : token présent mais mauvais rôle ───────────────────────
  it('redirige vers / si rôle non autorisé', () => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: { role: 'LIVREUR' },
    })

    renderAvecRoute('/protege', ['CLIENT', 'ADMIN'])

    expect(screen.getByText('Accueil')).toBeTruthy()
    expect(screen.queryByText('Page protégée')).toBeNull()
  })

  // ── Cas 5 : token présent mais user null (edge case) ──────────────
  it('redirige vers / si user est null avec des rôles requis', () => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: null,
    })

    renderAvecRoute('/protege', ['CLIENT'])

    expect(screen.queryByText('Page protégée')).toBeNull()
  })

  // ── Cas 6 : rôle exact CLIENT ─────────────────────────────────────
  it('affiche la page pour un CLIENT sur une route CLIENT uniquement', () => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: { role: 'CLIENT' },
    })

    renderAvecRoute('/protege', ['CLIENT'])

    expect(screen.getByText('Page protégée')).toBeTruthy()
  })

  // ── Cas 7 : rôle exact LIVREUR ────────────────────────────────────
  it('redirige un CLIENT sur une route LIVREUR uniquement', () => {
    AuthContextModule.useAuth.mockReturnValue({
      token: 'jwt-test',
      user: { role: 'CLIENT' },
    })

    renderAvecRoute('/protege', ['LIVREUR'])

    expect(screen.queryByText('Page protégée')).toBeNull()
    expect(screen.getByText('Accueil')).toBeTruthy()
  })
})