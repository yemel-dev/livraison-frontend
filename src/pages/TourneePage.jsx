import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMaTournee, scannerPriseEnCharge, mettreEnTransit, confirmerLivraison, enregistrerEchec } from '../api/livreurApi'
import ColisCard from '../components/ColisCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

export default function TourneePage() {
  const { user } = useAuth()
  const [livraisons, setLivraisons] = useState([])
  const [loading, setLoading]       = useState(true)
  const [loadingId, setLoadingId]   = useState(null)
  const [error, setError]           = useState('')
  const [filter, setFilter]         = useState('all')
  const [echecModal, setEchecModal] = useState(null) // id de la livraison
  const [motifEchec, setMotifEchec] = useState('')
  const [echecError, setEchecError] = useState('')

  const load = () => {
    getMaTournee(user.userId)
      .then(r => setLivraisons(r.data))
      .catch(() => setError('Impossible de charger votre tournée.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleAction = async (type, livraisonId) => {
    if (type === 'echec') { setEchecModal(livraisonId); setMotifEchec(''); setEchecError(''); return }
    setLoadingId(livraisonId)
    try {
      if (type === 'scanner')   await scannerPriseEnCharge(livraisonId, user.userId)
      if (type === 'transit')   await mettreEnTransit(livraisonId, user.userId)
      if (type === 'confirmer') await confirmerLivraison(livraisonId, user.userId)
      load()
    } catch (err) {
      alert(err.response?.data?.message ?? 'Erreur lors de l\'action.')
    } finally { setLoadingId(null) }
  }

  const handleEchecSubmit = async () => {
    if (!motifEchec.trim()) { setEchecError('Le motif est requis.'); return }
    setLoadingId(echecModal)
    try {
      await enregistrerEchec(echecModal, user.userId, motifEchec.trim())
      setEchecModal(null)
      load()
    } catch (err) {
      setEchecError(err.response?.data?.message ?? 'Erreur lors de l\'enregistrement.')
    } finally { setLoadingId(null) }
  }

  const filtered = filter === 'all'
    ? livraisons
    : livraisons.filter(l => l.statut === filter)

  if (loading) return <LoadingSpinner message="Chargement de votre tournée..." />
  if (error)   return <ErrorMessage message={error} />

  const enAttente = livraisons.filter(l => ['ASSIGNEE', 'ENLEVEE', 'EN_COURS'].includes(l.statut)).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Ma tournée du jour</h1>
          <p className="text-gray-500 text-sm mt-1">{enAttente} livraison(s) en attente sur {livraisons.length} au total</p>
        </div>
        <button onClick={load} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
          🔄 Actualiser
        </button>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all',      label: `Toutes (${livraisons.length})` },
          { key: 'ASSIGNEE', label: `Assignées (${livraisons.filter(l=>l.statut==='ASSIGNEE').length})` },
          { key: 'ENLEVEE',  label: `Enlevées (${livraisons.filter(l=>l.statut==='ENLEVEE').length})` },
          { key: 'EN_COURS', label: `En cours (${livraisons.filter(l=>l.statut==='EN_COURS').length})` },
          { key: 'LIVREE',   label: `Livrées (${livraisons.filter(l=>l.statut==='LIVREE').length})` },
          { key: 'ECHEC',    label: `Échecs (${livraisons.filter(l=>l.statut==='ECHEC').length})` },
        ].map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === f.key ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-400'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Grille de cartes */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p className="font-medium">Aucune livraison dans cette catégorie.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((l) => (
            <ColisCard key={l.id} livraison={l} onAction={handleAction} loadingId={loadingId} />
          ))}
        </div>
      )}

      {/* Modal Échec */}
      {echecModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-1">Signaler un échec</h2>
            <p className="text-gray-500 text-sm mb-5">Livraison #{echecModal}</p>
            {echecError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm mb-4">{echecError}</div>}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Motif de l'échec *</label>
              <textarea
                rows={3}
                value={motifEchec}
                onChange={(e) => setMotifEchec(e.target.value)}
                placeholder="Ex: Destinataire absent, adresse introuvable..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
              />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setEchecModal(null)}
                className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Annuler
              </button>
              <button onClick={handleEchecSubmit} disabled={!!loadingId}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium disabled:opacity-60">
                {loadingId ? 'Enregistrement...' : '❌ Confirmer l\'échec'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
