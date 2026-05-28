import api from './axiosConfig'

// POST /api/auth/login  → { token, userId, role }
export const login = (email, motDePasse) =>
  api.post('/api/auth/login', { email, motDePasse })

// POST /api/auth/register
export const register = (data) =>
  api.post('/api/auth/register', data)
