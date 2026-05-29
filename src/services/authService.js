import apiClient from '../api/client'
import { endpoints } from '../api/endpoints'

function extractToken(data) {
  if (typeof data === 'string') {
    return data.replace(/^"|"$/g, '').trim()
  }
  if (data?.token) return data.token
  if (data?.accessToken) return data.accessToken
  return null
}

export async function login(credentials) {
  const { data } = await apiClient.post(endpoints.auth.login, credentials)
  const token = extractToken(data)

  if (!token) {
    throw new Error('Invalid login response from server.')
  }

  return token
}

export async function register(userData) {
  const { data } = await apiClient.post(endpoints.auth.register, userData)
  return data
}

export async function getCurrentUser() {
  const { data } = await apiClient.get(endpoints.auth.me)
  return data
}
