import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authApi, login, register } from '../../api/authApi';
import axiosInstance from '../../api/axiosConfig';

const api = axiosInstance;

vi.mock('../../api/axiosConfig', () => ({
  default: {
    post: vi.fn()
  }
}));

describe('authApi - Tests Unitaires Fusionnés', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ================= VOS TESTS (user-service) =================
  it('login() doit retourner le token et les données utilisateur en cas de succès', async () => {
    const mockResponse = { 
      data: { 
        token: 'fake-jwt-token', 
        user: { email: 'test@example.com', role: 'CLIENT' } 
      } 
    };
    axiosInstance.post.mockResolvedValueOnce(mockResponse);

    const result = await authApi.login('test@example.com', 'password123');

    expect(axiosInstance.post).toHaveBeenCalledWith('/api/auth/login', {
      email: 'test@example.com',
      password: 'password123',
      motDePasse: 'password123'
    });
    expect(result.token).toBe('fake-jwt-token');
    expect(result.user.email).toBe('test@example.com');
  });

  it('register() doit envoyer correctement les données d’inscription', async () => {
    const mockUserData = { prenom: 'John', nom: 'Doe', email: 'john@example.com', password: 'password123' };
    axiosInstance.post.mockResolvedValueOnce({ data: { success: true } });

    const result = await authApi.register(mockUserData);

    expect(axiosInstance.post).toHaveBeenCalledWith('/api/auth/register', {
      ...mockUserData,
      motDePasse: 'password123'
    });
    expect(result.success).toBe(true);
  });

  // ================= TESTS DE L'AUTRE BRANCHE (Livreur/Admin) =================
  it('login — appelle le bon endpoint avec les bons paramètres', async () => {
    api.post.mockResolvedValueOnce({
      data: { token: 'jwt-token-test', role: 'CLIENT', userId: '1' }
    });

    await login('jean@test.com', 'Password123!');

    expect(api.post).toHaveBeenCalledWith('/api/auth/login', {
      email: 'jean@test.com',
      password: 'Password123!',
      motDePasse: 'Password123!',
    });
  });

  it('login — retourne le token JWT en cas de succès', async () => {
    api.post.mockResolvedValueOnce({
      data: { token: 'jwt-token-test', role: 'CLIENT', userId: '1' }
    });

    const result = await login('jean@test.com', 'Password123!');

    expect(result.data.token).toBe('jwt-token-test');
    expect(result.data.role).toBe('CLIENT');
  });

  it('login — propage l\'erreur 401 si credentials invalides', async () => {
    api.post.mockRejectedValueOnce({ response: { status: 401 } });

    await expect(login('mauvais@email.com', 'mauvais')).rejects.toMatchObject({
      response: { status: 401 },
    });
  });

  it('register — appelle le bon endpoint avec toutes les données', async () => {
    api.post.mockResolvedValueOnce({ data: { message: 'Compte créé' } });

    const data = {
      nom: 'Dupont', prenom: 'Jean',
      email: 'jean@test.com', motDePasse: 'Password123!', role: 'CLIENT'
    };
    await register(data);

    expect(api.post).toHaveBeenCalledWith('/api/auth/register', {
      ...data,
      password: 'Password123!'
    });
  });

  it('register — propage l\'erreur 409 si email déjà utilisé', async () => {
    api.post.mockRejectedValueOnce({ response: { status: 409 } });

    await expect(register({ email: 'existe@test.com' })).rejects.toMatchObject({
      response: { status: 409 },
    });
  });
});