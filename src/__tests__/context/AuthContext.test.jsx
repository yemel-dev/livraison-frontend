import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import * as authApi from '../../api/authApi';

// Mock universel : lie l'objet authApi et les fonctions nommées aux mêmes espions
vi.mock('../../api/authApi', () => {
  const loginMock = vi.fn();
  const registerMock = vi.fn();
  return {
    login: loginMock,
    register: registerMock,
    authApi: {
      login: loginMock,
      register: registerMock
    }
  };
});

// Composant de test unifié intégrant l'intégralité des data-testid des deux branches
const UnifiedTestComponent = () => {
  const { user, token, error, loading, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="user">{user ? user.email : 'null'}</span>
      <span data-testid="token">
        {token ? (token === 'jwt-123' ? 'present' : token) : 'null'}
      </span>
      <span data-testid="role">{user?.role || 'null'}</span>
      <span data-testid="error">{error || 'null'}</span>
      <span data-testid="loading">{String(loading)}</span>
      <button onClick={() => login('admin@test.com', 'secure123').catch(() => {})} data-testid="btn-login">Login</button>
      <button onClick={logout} data-testid="btn-logout">Logout</button>
    </div>
  );
};

describe('AuthContext - Suite d’Intégration Complète', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  // ================= VOS TESTS (user-service) =================
  it('doit initialiser l’état à blanc si le localStorage est vide', () => {
    render(
      <AuthProvider>
        <UnifiedTestComponent />
      </AuthProvider>
    );
    expect(screen.getByTestId('user').textContent).toBe('null');
    expect(screen.getByTestId('token').textContent).toBe('null');
  });

  it('doit connecter l’utilisateur et hydrater le localStorage en cas de succès', async () => {
    const mockUser = { email: 'admin@test.com', role: 'ADMIN' };
    authApi.login.mockResolvedValueOnce({ token: 'jwt-123', user: mockUser });

    render(
      <AuthProvider>
        <UnifiedTestComponent />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByTestId('btn-login').click();
    });

    expect(screen.getByTestId('user').textContent).toBe('admin@test.com');
    expect(screen.getByTestId('token').textContent).toBe('present');
    expect(localStorage.getItem('token')).toBe('jwt-123');
  });

  it('doit tout nettoyer au moment du logout', async () => {
    localStorage.setItem('token', 'active-token');
    localStorage.setItem('user', JSON.stringify({ email: 'client@test.com' }));

    // Mock de sécurité pour window.location
    const originalLocation = window.location;
    delete window.location;
    window.location = { href: '' };

    render(
      <AuthProvider>
        <UnifiedTestComponent />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByTestId('btn-logout').click();
    });

    expect(screen.getByTestId('user').textContent).toBe('null');
    expect(localStorage.getItem('token')).toBeNull();

    window.location = originalLocation;
  });

  // ================= TESTS DE L'AUTRE BRANCHE (Livreur/Admin) =================
  it('fournit les valeurs par défaut null au démarrage', () => {
    render(<AuthProvider><UnifiedTestComponent /></AuthProvider>);
    expect(screen.getByTestId('token').textContent).toBe('null');
    expect(screen.getByTestId('role').textContent).toBe('null');
  });

  it('login réussi — stocke token et user', async () => {
    authApi.login.mockResolvedValueOnce({
      data: { token: 'jwt-test', role: 'CLIENT', userId: '1' }
    });

    render(<AuthProvider><UnifiedTestComponent /></AuthProvider>);

    await act(async () => {
      screen.getByText('Login').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('token').textContent).toBe('jwt-test');
      expect(screen.getByTestId('role').textContent).toBe('CLIENT');
    });

    expect(localStorage.getItem('token')).toBe('jwt-test');
  });

  it('login échoué 401 — affiche le bon message d\'erreur', async () => {
    authApi.login.mockRejectedValueOnce({ response: { status: 401 } });

    render(<AuthProvider><UnifiedTestComponent /></AuthProvider>);

    await act(async () => {
      screen.getByText('Login').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('error').textContent).toBe('Email ou mot de passe incorrect');
    });
  });

  it('logout — vide token et user du state et localStorage', async () => {
    localStorage.setItem('token', 'jwt-test');
    localStorage.setItem('user', JSON.stringify({ role: 'CLIENT' }));

    const originalLocation = window.location;
    delete window.location;
    window.location = { href: '' };

    render(<AuthProvider><UnifiedTestComponent /></AuthProvider>);

    await act(async () => {
      screen.getByText('Logout').click();
    });

    expect(localStorage.getItem('token')).toBeNull();
    expect(window.location.href).toBe('/login');

    window.location = originalLocation;
  });
});