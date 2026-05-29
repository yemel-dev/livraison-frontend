import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/authApi';

// Mock de l'API auth
vi.mock('../../api/authApi', () => ({
  authApi: {
    login: vi.fn()
  }
}));

const TestingComponent = () => {
  const { user, token, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="user">{user ? user.email : 'null'}</span>
      <span data-testid="token">{token ? 'present' : 'null'}</span>
      <button onClick={() => login('admin@test.com', 'secure123')} data-testid="btn-login">Login</button>
      <button onClick={logout} data-testid="btn-logout">Logout</button>
    </div>
  );
};

describe('AuthContext & AuthProvider - Tests d’Intégration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('doit initialiser l’état à blanc si le localStorage est vide', () => {
    render(
      <AuthProvider>
        <TestingComponent />
      </AuthProvider>
    );
    expect(screen.getByTestId('user').textContent).toBe('null');
    expect(screen.getByTestId('token').textContent).toBe('null');
  });

  it('doit connecter l’utilisateur et hydrater le localStorage en cas de succès', async () => {
    const mockUser = { email: 'admin@test.com', role: 'ADMIN' };
    
    // CORRECTION : Remplacement de authApi.login.vi par authApi.login
    authApi.login.mockResolvedValueOnce({ token: 'jwt-123', user: mockUser });

    render(
      <AuthProvider>
        <TestingComponent />
      </AuthProvider>
    );

    const loginBtn = screen.getByTestId('btn-login');
    await act(async () => {
      loginBtn.click();
    });

    expect(screen.getByTestId('user').textContent).toBe('admin@test.com');
    expect(screen.getByTestId('token').textContent).toBe('present');
    expect(localStorage.getItem('token')).toBe('jwt-123');
  });

  it('doit tout nettoyer au moment du logout', () => {
    localStorage.setItem('token', 'active-token');
    localStorage.setItem('user', JSON.stringify({ email: 'client@test.com' }));

    render(
      <AuthProvider>
        <TestingComponent />
      </AuthProvider>
    );

    const logoutBtn = screen.getByTestId('btn-logout');
    act(() => {
      logoutBtn.click();
    });

    expect(screen.getByTestId('user').textContent).toBe('null');
    expect(localStorage.getItem('token')).toBeNull();
  });
});