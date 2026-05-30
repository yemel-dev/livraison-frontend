import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getColisDetail, updateStatut } from '../api/colisApi'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import { useAuth } from '../context/AuthContext'

const STEPS = ['EN_ATTENTE', 'ENLEVE', 'EN_TRANSIT', 'EN_LIVRAISON', 'LIVRE']

export default function ColisDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [colis, setColis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [nouveauStatut, setNouveauStatut] = useState('')

  const fetchDetails = async () => {
    try {
      setLoading(true)
      const response = await getColisDetail(id)
      setColis(response.data)
      setNouveauStatut(response.data.statut)
    } catch (err) {
      setError("Impossible de charger les détails du colis. Il se peut qu'il n'existe pas ou que vous n'ayez pas les droits nécessaires.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDetails()
  }, [id])

  const handleStatusChange = async (e) => {
    e.preventDefault()
    setUpdating(true)
    setError(null)
    try {
      await updateStatut(id, nouveauStatut)
      const response = await getColisDetail(id)
      setColis(response.data)
    } catch (err) {
      setError("Erreur lors de la mise à jour du statut.")
    } finally {
      setUpdating(false)
    }
  }

  if (loading) return <LoadingSpinner message="Chargement des détails..." />
  if (error && !colis) {
    return (
      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <ErrorMessage message={error} />
        <Link to="/colis" className="text-blue-600 hover:underline text-sm">&larr; Retour à la liste</Link>
      </div>
    )
  }

  const fmt = (d) => d ? new Date(d).toLocaleString('fr-FR') : '—'
  const isEchec = colis.statut === 'ECHEC_LIVRAISON'
  const currentStep = STEPS.indexOf(colis.statut)

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 bg-gray-50 min-h-screen space-y-6">
      
      {/* Liens de navigation supérieurs */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-sm font-medium text-blue-600 hover:underline flex items-center gap-1">
          &larr; Retour
        </button>
        <span className="text-xs text-gray-500">ID Interne: {colis.id}</span>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* En-tête de la fiche colis */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Numéro de Suivi</p>
          <h1 className="text-2xl font-mono font-bold text-blue-800">{colis.numeroSuivi}</h1>
          <p className="text-xs text-gray-500 mt-1">
            Créé le : {fmt(colis.dateCreation)}
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-2">
          <p className="text-xs text-gray-400 font-medium">Statut Actuel</p>
          <StatusBadge statut={colis.statut} size="lg" />
        </div>
      </div>

      {/* Timeline de progression visuelle */}
      {!isEchec && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm font-semibold text-gray-700 mb-6">Progression de l'acheminement</p>
          <div className="relative flex items-center justify-between">
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-gray-200 z-0">
              <div
                className="h-full bg-blue-600 transition-all duration-500"
                style={{ width: `${currentStep < 0 ? 0 : (currentStep / (STEPS.length - 1)) * 100}%` }}
              />
            </div>
            {STEPS.map((s, i) => {
              const done = currentStep >= i
              const labels = { 
                EN_ATTENTE: 'En attente', 
                ENLEVE: 'Enlevé', 
                EN_TRANSIT: 'En transit', 
                EN_LIVRAISON: 'En livraison', 
                LIVRE: 'Livré' 
              }
              return (
                <div key={s} className="relative z-10 flex flex-col items-center gap-2">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs transition-colors
                    ${done ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-300 text-gray-400'}`}>
                    {done ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs whitespace-nowrap ${done ? 'text-blue-700 font-medium' : 'text-gray-400'}`}>
                    {labels[s]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Alerte en cas d'échec */}
      {isEchec && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">❌</span>
          <div>
            <p className="font-semibold text-red-700">Livraison en échec</p>
            <p className="text-red-600 text-sm">{colis.motifEchec ?? 'Motif non renseigné par le transporteur.'}</p>
          </div>
        </div>
      )}

      {/* Grille d'informations Expéditeur / Destinataire */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expéditeur */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-md font-bold text-gray-900 border-b pb-3 mb-4 flex items-center gap-2 text-blue-700">
            <span>📦</span> Expéditeur
          </h3>
          <div className="space-y-3 text-sm text-gray-700">
            <p><span className="font-semibold text-gray-500 block">Nom:</span> {colis.expediteurNom}</p>
            <p><span className="font-semibold text-gray-500 block">Adresse:</span> {colis.expediteurAdresse}</p>
            <p><span className="font-semibold text-gray-500 block">Email:</span> {colis.expediteurEmail}</p>
          </div>
        </div>

        {/* Destinataire */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-md font-bold text-gray-900 border-b pb-3 mb-4 flex items-center gap-2 text-green-700">
            <span>📍</span> Destinataire
          </h3>
          <div className="space-y-3 text-sm text-gray-700">
            <p><span className="font-semibold text-gray-500 block">Nom:</span> {colis.destinataireNom}</p>
            <p><span className="font-semibold text-gray-500 block">Adresse:</span> {colis.destinataireAdresse}</p>
            <p><span className="font-semibold text-gray-500 block">Email:</span> {colis.destinataireEmail}</p>
          </div>
        </div>
      </div>

      {/* Caractéristiques de la cargaison et assignation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-md font-bold text-gray-900 border-b pb-3 mb-4">Détails de la cargaison</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="bg-gray-50 p-3 rounded-lg">
            <span className="text-xs text-gray-500 block">Poids</span>
            <span className="font-semibold text-gray-800">{colis.poids} kg</span>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <span className="text-xs text-gray-500 block">Service optionnel</span>
            <span className="font-semibold text-gray-800">{colis.optionService}</span>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg text-sm">
            <span className="text-xs text-gray-500 block">Livreur assigné</span>
            <span className="font-semibold text-gray-800">{colis.livreurNom ?? 'Non assigné'}</span>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg text-sm">
            <span className="text-xs text-gray-500 block">Dernière mise à jour</span>
            <span className="font-semibold text-gray-800">{colis.dateLivraison ? fmt(colis.dateLivraison) : fmt(colis.dateCreation)}</span>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg col-span-2 md:col-span-4">
            <span className="text-xs text-gray-500 block">Description</span>
            <span className="text-gray-800 italic">{colis.description || 'Aucune description fournie.'}</span>
          </div>
        </div>
      </div>

      {/* Actions de l'Administrateur */}
      {user?.role === 'ADMIN' && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
          <h3 className="text-md font-bold text-orange-900 mb-2">Zone de gestion du colis (ADMIN)</h3>
          <p className="text-xs text-orange-700 mb-4">Permet de faire avancer manuellement le cycle de vie du colis sur la plateforme.</p>
          
          <form onSubmit={handleStatusChange} className="flex flex-col sm:flex-row items-end gap-4">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Mettre à jour le statut :</label>
              <select
                value={nouveauStatut}
                onChange={(e) => setNouveauStatut(e.target.value)}
                className="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm font-medium outline-none"
              >
                <option value="EN_ATTENTE">En attente</option>
                <option value="ENLEVE">Enlevé</option>
                <option value="EN_TRANSIT">En transit</option>
                <option value="EN_LIVRAISON">En livraison</option>
                <option value="LIVRE">Livré</option>
                <option value="ECHEC_LIVRAISON">Échec livraison</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={updating || nouveauStatut === colis.statut}
              className={`px-5 py-2.5 bg-orange-600 text-white font-medium text-sm rounded-lg transition-colors w-full sm:w-auto text-center ${
                (updating || nouveauStatut === colis.statut) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-orange-700'
              }`}
            >
              {updating ? 'Mise à jour...' : 'Appliquer'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}