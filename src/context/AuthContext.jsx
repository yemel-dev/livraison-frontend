import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, login as loginApi, register as registerApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Synchronisation réactive du localStorage (exigée par la branche Livreur/Admin)
  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  const login = async (email, passwordOrMotDePasse) => {
    setLoading(true);
    setError(null);
    try {
      // Détermination dynamique de la fonction à appeler selon l'import disponible
      const apiCall = loginApi || authApi.login;
      const res = await apiCall(email, passwordOrMotDePasse);
      
      // Extraction adaptative des données (brutes ou encapsulées sous .data)
      const data = res.data || res;
      
      const tokenVal = data.token;
      const userObj = {
        id: data.userId || data.user?.id,
        userId: data.userId || data.user?.id,
        email: data.user?.email || email,
        role: data.role || data.user?.role,
        nom: data.nom || data.user?.nom || '',
        prenom: data.prenom || data.user?.prenom || ''
      };

      setToken(tokenVal);
      setUser(userObj);

      // Hydratation synchrone immédiate pour garantir le succès des assertions de HEAD
      localStorage.setItem('token', tokenVal);
      localStorage.setItem('user', JSON.stringify(userObj));

      return userObj;
    } catch (err) {
      const msg = err.response?.status === 401
        ? 'Email ou mot de passe incorrect'
        : 'Impossible de joindre le serveur';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const apiCall = registerApi || authApi.register;
      const res = await apiCall(userData);
      return res.data || res;
    } catch (err) {
      const msg = err.response?.status === 409
        ? 'Cet email est déjà utilisé'
        : 'Impossible de joindre le serveur';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
}