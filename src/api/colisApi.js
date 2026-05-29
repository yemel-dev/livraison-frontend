import api from './axiosConfig';

/**
 * Récupérer les colis du client connecté (CLIENT)
 * @returns {Promise}
 */
export const getMesColis = () => {
  return api.get('/api/colis');
};

/**
 * Récupérer tous les colis de la plateforme (ADMIN)
 * @returns {Promise}
 */
export const getTousColis = () => {
  return api.get('/api/colis');
};

/**
 * Créer un nouveau colis (CLIENT)
 * @param {Object} colisData - Informations sur l'expéditeur, destinataire et colis
 * @returns {Promise}
 */
export const creerColis = (colisData) => {
  return api.post('/api/colis', colisData);
};

/**
 * Obtenir les détails d'un colis spécifique (CLIENT / ADMIN)
 * @param {string|number} id - Identifiant du colis
 * @returns {Promise}
 */
export const getColisDetail = (id) => {
  return api.get(`/api/colis/${id}`);
};

/**
 * Mettre à jour le statut d'un colis (ADMIN)
 * @param {string|number} id - Identifiant du colis
 * @param {string} nouveauStatut - Le nouveau statut du colis
 * @returns {Promise}
 */
export const updateStatut = (id, nouveauStatut) => {
  return api.patch(`/api/colis/${id}/statut`, { statut: nouveauStatut });
};