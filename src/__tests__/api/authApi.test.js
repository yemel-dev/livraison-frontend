import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authApi } from '../../api/authApi';
import axiosInstance from '../../api/axiosConfig';

// Mock de l'instance Axios globale
vi.mock('../../api/axiosConfig', () => ({
  default: {
    post: vi.fn()
  }
}));

describe('authApi - Tests Unitaires', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('login() doit retourner le token et les données utilisateur en cas de succès', async () => {
    const mockResponse = { data: { token: 'fake-jwt-token', user: { email: 'test@example.com', role: 'CLIENT' } } };
    
    // CORRECTION : Appel direct de .mockResolvedValueOnce sur la fonction mockée
    axiosInstance.post.mockResolvedValueOnce(mockResponse);

    const result = await authApi.login('test@example.com', 'password123');

    expect(axiosInstance.post).toHaveBeenCalledWith('/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    expect(result).toEqual(mockResponse.data);
  });

  it('register() doit envoyer correctement les données d’inscription', async () => {
    const mockUserData = { prenom: 'John', nom: 'Doe', email: 'john@example.com', password: 'password123' };
    
    // CORRECTION : Même ajustement ici
    axiosInstance.post.mockResolvedValueOnce({ data: { success: true } });

    const result = await authApi.register(mockUserData);

    expect(axiosInstance.post).toHaveBeenCalledWith('/auth/register', mockUserData);
    expect(result.success).toBe(true);
  });
});