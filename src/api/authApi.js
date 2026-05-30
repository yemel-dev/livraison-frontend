import axiosInstance from './axiosConfig';

// Alias pour la compatibilité avec l'autre branche
const api = axiosInstance;

export const login = async (email, passwordOrMotDePasse) => {
  const password = passwordOrMotDePasse;
  
  // Utilisation de la route de production passant par l'API Gateway (/api)
  // On envoie à la fois 'password' et 'motDePasse' pour satisfaire toutes les versions du backend
  const response = await axiosInstance.post('/api/auth/login', { 
    email, 
    password,
    motDePasse: password 
  });

  // MAGIE DE COMPATIBILITÉ :
  // L'autre branche utilise response.data.token, votre AuthContext utilise data.token (la réponse directe).
  // On injecte donc les propriétés attendues par votre branche directement à la racine de l'objet response.
  if (response && response.data) {
    response.token = response.data.token;
    response.user = response.data.user || {
      id: response.data.userId,
      email: email,
      role: response.data.role
    };
  }
  return response;
};

export const register = async (data) => {
  // On s'assure que les deux variantes de champs de mot de passe soient présentes
  const payload = {
    ...data,
    motDePasse: data.motDePasse || data.password,
    password: data.password || data.motDePasse
  };
  
  const response = await axiosInstance.post('/api/auth/register', payload);
  
  if (response && response.data) {
    response.success = response.data.success !== undefined ? response.data.success : true;
  }
  return response;
};

// On conserve l'export de l'objet global pour ne pas casser votre AuthContext
export const authApi = {
  login,
  register
};