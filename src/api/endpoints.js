const authPath = import.meta.env.VITE_AUTH_PATH || '/api/auth'

export const endpoints = {
  auth: {
    login: `${authPath}/login`,
    register: `${authPath}/register`,
    me: `${authPath}/me`,
  },
}
