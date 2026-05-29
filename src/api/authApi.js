import axiosInstance from './axiosConfig';

export const authApi = {
  login: async (email, password) => {
    const response = await axiosInstance.post('/auth/login', { email, password });
    return response.data; // Attend un objet contenant { token, user: { id, nom, prenom, email, role } }
  },

  register: async (userData) => {
    // userData: { prenom, nom, email, password }
    const response = await axiosInstance.post('/auth/register', userData);
    return response.data;
  }
};