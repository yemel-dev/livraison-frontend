import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMesColis, getTousColis } from '../api/colisApi'
import { getHistoriqueLivraisons, scannerPriseEnCharge, mettreEnTransit, confirmerLivraison, enregistrerEchec } from '../api/livreurApi'
import ColisCard from '../components/ColisCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import StatusBadge from '../components/StatusBadge'

export default function ColisListPage({ historique = false }) {
  const { user } = useAuth()
  const [colisList, setColisList] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingId, setLoadingId] = useState(null)
  const [error, setError] = useState(null)
  
  // Filtres
  const [statutFilter, setStatutFilter] = useState('Tous')
  const [searchQuery, setSearchQuery] = useState('')

  // Gestion de l'échec (Livreur)
  const [echecModal, setEchecModal] = useState(null)
  const [motifEchec, setMotifEchec] = useState('')
  const [echecError, setEchecError] = useState('')

  const fetchColis = async () => {
    try {
      setLoading(true)
      setError(null)
      let response

      // Dispatching des requêtes selon le rôle de l'utilisateur
      if (user?.role === 'ADMIN') {
        response = await getTousColis()
      } else if (user?.role === 'LIVREUR') {
        response = await getHistoriqueLivraisons(user.userId)
      } else {
        response = await getMesColis() // CLIENT
      }

      setColisList(response.data || [])
    } catch (err) {
      setError("Impossible de récupérer la liste des colis ou des livraisons.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchColis()
  }, [user])

  // Actions rapides pour le Livreur
  const handleAction = async (type, livraisonId) => {
    if (type === 'echec') { 
      setEchecModal(livraisonId)
      setMotifEchec('')
      setEchecError('')
      return 
    }
    setLoadingId(livraisonId)
    try {
      if (type === 'scanner')   await scannerPriseEnCharge(livraisonId, user.userId)
      if (type === 'transit')   await mettreEnTransit(livraisonId, user.userId)
      if (type === 'confirmer') await confirmerLivraison(livraisonId, user.userId)
      fetchColis()
    } catch (err) {
      alert(err.response?.data?.message ?? "Une erreur est survenue lors de l'action.")
    } finally { 
      setLoadingId(null) 
    }
  }

  // Soumission du motif d'échec de livraison
  const handleEchecSubmit = async () => {
    if (!motifEchec.trim()) { 
      setEchecError('Le motif est requis.')
      return 
    }
    setLoadingId(echecModal)
    try {
      await enregistrerEchec(echecModal, user.userId, motifEchec.trim())
      setEchecModal(null)
      fetchColis()
    } catch (err) {
      setEchecError(err.response?.data?.message ?? "Erreur lors de l'enregistrement.")
    } finally { 
      setLoadingId(null) 
    }
  }

  // Filtrage combiné côté client (recherche par numéro de suivi OU nom du destinataire)
  const filteredColis = colisList.filter((colis) => {
    const matchesStatut = statutFilter === 'Tous' || colis.statut === statutFilter
    const matchesSearch = colis.numeroSuivi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          colis.destinataireNom?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatut && matchesSearch
  })

  if (loading) return <LoadingSpinner message="Chargement de vos colis..." />

  const isAdmin = user?.role === 'ADMIN'
  const isLivreur = user?.role === 'LIVREUR'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-50 min-h-screen space-y-6">
      
      {/* En-tête dynamique selon le rôle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAdmin && 'Tous les colis de la plateforme'}
            {isLivreur && (historique ? 'Historique de mes livraisons' : 'Mes livraisons en cours')}
            {user?.role === 'CLIENT' && 'Mes colis'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{filteredColis.length} colis trouvé(s)</p>
        </div>
        {user?.role === 'CLIENT' && (
          <Link
            to="/colis/nouveau"
            className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            Nouveau colis
          </Link>
        )}
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Barre de filtres globale */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="🔍 Rechercher par numéro de suivi ou destinataire..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm outline-none"
          />
        </div>
        <div className="w-full md:w-64">
          <select
            value={statutFilter}
            onChange={(e) => setStatutFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm outline-none bg-white"
          >
            <option value="Tous">Tous les statuts</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="ENLEVE">Enlevé</option>
            <option value="EN_TRANSIT">En transit</option>
            <option value="EN_LIVRAISON">En livraison</option>
            <option value="LIVRE">Livré</option>
            <option value="ECHEC_LIVRAISON">Échec livraison</option>
          </select>
        </div>
      </div>

      {/* Affichage des données */}
      {filteredColis.length === 0 ? (
        <div className="bg-white text-center p-16 rounded-xl shadow-sm border border-gray-100">
          <p className="text-4xl mb-3">📦</p>
          <p className="text-gray-600 text-lg font-medium mb-1">Aucun colis trouvé</p>
          <p className="text-gray-400 text-sm">Modifiez vos filtres ou lancez une nouvelle recherche.</p>
        </div>
      ) : isAdmin ? (
        /* Vue Tableau épurée pour l'Administrateur */
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['#', 'N° Suivi', 'Destinataire', 'Livreur', 'Statut', 'Créé le'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredColis.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 text-xs">#{c.id}</td>
                  <td className="px-4 py-3 font-mono text-blue-800 font-semibold">
                    <Link to={`/colis/${c.id}`} className="hover:underline">{c.numeroSuivi}</Link>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{c.destinataireNom}</td>
                  <td className="px-4 py-3 text-gray-600">{c.livreurNom ?? '—'}</td>
                  <td className="px-4 py-3"><StatusBadge statut={c.statut} /></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {c.dateCreation ? new Date(c.dateCreation).toLocaleString('fr-FR') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Vue Cartes Grid pour les Clients et les Livreurs */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredColis.map((c) => (
            <ColisCard 
              key={c.id} 
              colis={c} 
              livraison={c} // Rétrocompatibilité avec les deux formats d'objets
              onAction={isLivreur && !historique ? handleAction : undefined} 
              loadingId={loadingId} 
            />
          ))}
        </div>
      )}

      {/* Modal de signalement d'Échec de livraison */}
      {echecModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-1">Signaler un échec de livraison</h2>
            <p className="text-gray-500 text-sm mb-5">Colis #{echecModal}</p>
            
            {echecError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm mb-4">{echecError}</div>}
            
            <textarea 
              rows={3} 
              value={motifEchec} 
              onChange={(e) => setMotifEchec(e.target.value)}
              placeholder="Ex: Destinataire absent, Code porte manquant..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none" 
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setEchecModal(null)} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Annuler
              </button>
              <button onClick={handleEchecSubmit} disabled={!!loadingId} className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium disabled:opacity-60">
                {loadingId ? 'Traitement...' : '❌ Confirmer l\'échec'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}