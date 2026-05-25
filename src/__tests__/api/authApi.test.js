import { describe, it, expect, vi, beforeEach } from 'vitest'
import { login, register } from '../../api/authApi'
import api from '../../api/axiosConfig'

vi.mock('../../api/axiosConfig', () => ({
  default: {
    post: vi.fn(),
  },
}))

describe('authApi', () => {

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('login — appelle le bon endpoint avec les bons paramètres', async () => {
    api.post.mockResolvedValue({
      data: { token: 'jwt-token-test', role: 'CLIENT', userId: '1' }
    })

    await login('jean@test.com', 'Password123!')

    expect(api.post).toHaveBeenCalledWith('/api/auth/login', {
      email: 'jean@test.com',
      motDePasse: 'Password123!',
    })
  })

  it('login — retourne le token JWT en cas de succès', async () => {
    api.post.mockResolvedValue({
      data: { token: 'jwt-token-test', role: 'CLIENT', userId: '1' }
    })

    const result = await login('jean@test.com', 'Password123!')

    expect(result.data.token).toBe('jwt-token-test')
    expect(result.data.role).toBe('CLIENT')
  })

  it('login — propage l\'erreur 401 si credentials invalides', async () => {
    api.post.mockRejectedValue({ response: { status: 401 } })

    await expect(login('mauvais@email.com', 'mauvais')).rejects.toMatchObject({
      response: { status: 401 },
    })
  })

  it('register — appelle le bon endpoint avec toutes les données', async () => {
    api.post.mockResolvedValue({ data: { message: 'Compte créé' } })

    const data = {
      nom: 'Dupont', prenom: 'Jean',
      email: 'jean@test.com', motDePasse: 'Password123!', role: 'CLIENT'
    }
    await register(data)

    expect(api.post).toHaveBeenCalledWith('/api/auth/register', data)
  })

  it('register — propage l\'erreur 409 si email déjà utilisé', async () => {
    api.post.mockRejectedValue({ response: { status: 409 } })

    await expect(register({ email: 'existe@test.com' })).rejects.toMatchObject({
      response: { status: 409 },
    })
  })
})