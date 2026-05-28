import api from './axiosConfig'

// ─── LIVREURS ─────────────────────────────────────────────────────────────────
export const getLivreursActifs  = ()       => api.get('/api/livreurs')
export const getTousLivreurs    = ()       => api.get('/api/livreurs/tous')
export const getLivreurById     = (id)     => api.get(`/api/livreurs/${id}`)
export const creerLivreur       = (data)   => api.post('/api/livreurs', data)
export const modifierLivreur    = (id, d)  => api.put(`/api/livreurs/${id}`, d)
export const toggleActifLivreur = (id)     => api.patch(`/api/livreurs/${id}/toggle`)
export const supprimerLivreur   = (id)     => api.delete(`/api/livreurs/${id}`)

// ─── LIVRAISONS ───────────────────────────────────────────────────────────────
// body: { numeroSuivi, livreurId }
export const assignerColis          = (data)                  => api.post('/api/livraisons', data)
export const getLivraison           = (id)                    => api.get(`/api/livraisons/${id}`)
export const getMaTournee           = (livreurId)             => api.get(`/api/livreurs/${livreurId}/tournee`)
export const getHistoriqueLivraisons = (livreurId)            => api.get(`/api/livreurs/${livreurId}/livraisons`)
export const scannerPriseEnCharge   = (livraisonId, livreurId) => api.patch(`/api/livraisons/${livraisonId}/scanner/${livreurId}`)
export const mettreEnTransit        = (livraisonId, livreurId) => api.patch(`/api/livraisons/${livraisonId}/transit/${livreurId}`)
export const confirmerLivraison     = (livraisonId, livreurId) => api.patch(`/api/livraisons/${livraisonId}/confirmer/${livreurId}`)
export const enregistrerEchec       = (livraisonId, livreurId, motifEchec) =>
  api.patch(`/api/livraisons/${livraisonId}/echec/${livreurId}`, { motifEchec })
