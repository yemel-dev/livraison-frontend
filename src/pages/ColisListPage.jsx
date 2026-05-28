import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getHistoriqueLivraisons, getTousLivreurs, scannerPriseEnCharge, mettreEnTransit, confirmerLivraison, enregistrerEchec } from '../api/livreurApi'
import ColisCard from '../components/ColisCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import StatusBadge from '../components/StatusBadge'

export default function ColisListPage({ historique = false }) {
  const { user } = useAuth()
  const [livraisons, setLivraisons] = useState([])
  const [loading, setLoading]       = useState(true)
  const [loadingId, setLoadingId]   = useState(null)
  const [error, setError]           = useState('')
  const [search, setSearch]         = useState('')
  const [filterStatut, setFilterStatut] = useState('all')
  const [echecModal, setEchecModal] = useState(null)
  const [motifEchec, setMotifEchec] = useState('')
  const [echecError, setEchecError] = useState('')

  const load = () => {
    setLoading(true)
    const req = user.role === 'LIVREUR'
      ? getHistoriqueLivraisons(user.userId)
      : getTousLivreurs().then(async (r) => {
          // Agrège toutes les livraisons de tous les livreurs
          const allPromises = r.data.map(l => getHistoriqueLivraisons(l.id).then(res => res.data))
          const all = (await Promise.all(allPromises)).flat()
          return { data: all }
        })
    req
      .then(r => setLivraisons(r.data))
      .catch(() => setError('Impossible de charger les livraisons.'))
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
      alert(err.response?.data?.message ?? 'Erreur.')
    } finally { setLoadingId(null) }
  }

  const handleEchecSubmit = async () => {
    if (!motifEchec.trim()) { setEchecError('Le motif est requis.'); return }
    setLoadingId(echecModal)
    try {
      await enregistrerEchec(echecModal, user.userId, motifEchec.trim())
      setEchecModal(null); load()
    } catch (err) {
      setEchecError(err.response?.data?.message ?? 'Erreur.')
    } finally { setLoadingId(null) }
  }

  const displayed = livraisons
    .filter(l => filterStatut === 'all' || l.statut === filterStatut)
    .filter(l => !search || l.numeroSuivi?.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <LoadingSpinner message="Chargement des livraisons..." />
  if (error)   return <ErrorMessage message={error} />

  const isLivreur = user.role === 'LIVREUR'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          {historique ? 'Historique de mes livraisons' : 'Toutes les livraisons'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">{livraisons.length} livraison(s) au total</p>
      </div>

      {/* Filtres & Recherche */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="🔍 Rechercher par numéro de suivi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterStatut}
          onChange={(e) => setFilterStatut(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="all">Tous les statuts</option>
          <option value="ASSIGNEE">Assignée</option>
          <option value="ENLEVEE">Enlevée</option>
          <option value="EN_COURS">En cours</option>
          <option value="LIVREE">Livrée</option>
          <option value="ECHEC">Échec</option>
        </select>
      </div>

      {/* Résultats */}
      {displayed.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p className="font-medium">Aucune livraison trouvée.</p>
        </div>
      ) : isLivreur ? (
        // Vue carte pour livreur
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayed.map((l) => (
            <ColisCard key={l.id} livraison={l} onAction={historique ? undefined : handleAction} loadingId={loadingId} />
          ))}
        </div>
      ) : (
        // Vue tableau pour admin
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['#', 'N° Suivi', 'Livreur', 'Statut', 'Assignée le', 'Traitée le'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {displayed.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 text-xs">#{l.id}</td>
                  <td className="px-4 py-3 font-mono text-blue-800 font-semibold">{l.numeroSuivi}</td>
                  <td className="px-4 py-3 text-gray-600">{l.livreurNom ?? '—'}</td>
                  <td className="px-4 py-3"><StatusBadge statut={l.statut} /></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {l.dateAssignation ? new Date(l.dateAssignation).toLocaleString('fr-FR') : '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {l.dateLivraison ? new Date(l.dateLivraison).toLocaleString('fr-FR') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Échec */}
      {echecModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-1">Signaler un échec</h2>
            <p className="text-gray-500 text-sm mb-5">Livraison #{echecModal}</p>
            {echecError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm mb-4">{echecError}</div>}
            <textarea rows={3} value={motifEchec} onChange={(e) => setMotifEchec(e.target.value)}
              placeholder="Ex: Destinataire absent..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setEchecModal(null)} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Annuler</button>
              <button onClick={handleEchecSubmit} disabled={!!loadingId} className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium disabled:opacity-60">
                {loadingId ? '...' : '❌ Confirmer l\'échec'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
