import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getLivraison } from '../api/livreurApi'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const STEPS = ['ASSIGNEE', 'ENLEVEE', 'EN_COURS', 'LIVREE']

export default function ColisDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [livraison, setLivraison] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    getLivraison(id)
      .then(r => setLivraison(r.data))
      .catch(() => setError('Livraison introuvable.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingSpinner message="Chargement des détails..." />
  if (error)   return (
    <div className="space-y-4">
      <ErrorMessage message={error} />
      <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline text-sm">← Retour</button>
    </div>
  )

  const fmt = (d) => d ? new Date(d).toLocaleString('fr-FR') : '—'
  const isEchec = livraison.statut === 'ECHEC'
  const currentStep = STEPS.indexOf(livraison.statut)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Détail de la livraison</h1>
          <p className="text-gray-500 text-sm">Livraison #{livraison.id}</p>
        </div>
      </div>

      {/* Carte principale */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
        {/* En-tête */}
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-blue-800 font-bold text-xl">{livraison.numeroSuivi}</p>
            <p className="text-gray-400 text-sm mt-0.5">Numéro de suivi</p>
          </div>
          <StatusBadge statut={livraison.statut} size="lg" />
        </div>

        <hr className="border-gray-100" />

        {/* Infos */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-0.5">Livreur</p>
            <p className="font-medium text-gray-800">{livraison.livreurNom ?? '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-0.5">Date d'assignation</p>
            <p className="font-medium text-gray-800">{fmt(livraison.dateAssignation)}</p>
          </div>
          {livraison.dateLivraison && (
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-wide mb-0.5">Date de traitement</p>
              <p className="font-medium text-gray-800">{fmt(livraison.dateLivraison)}</p>
            </div>
          )}
          {livraison.motifEchec && (
            <div className="col-span-2">
              <p className="text-gray-400 text-xs uppercase tracking-wide mb-0.5">Motif d'échec</p>
              <p className="font-medium text-red-600">{livraison.motifEchec}</p>
            </div>
          )}
        </div>

        {/* Timeline de progression */}
        {!isEchec && (
          <>
            <hr className="border-gray-100" />
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-4">Progression</p>
              <div className="relative flex items-center justify-between">
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-gray-200 z-0">
                  <div
                    className="h-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${currentStep < 0 ? 0 : (currentStep / (STEPS.length - 1)) * 100}%` }}
                  />
                </div>
                {STEPS.map((s, i) => {
                  const done = currentStep >= i
                  const labels = { ASSIGNEE: 'Assignée', ENLEVEE: 'Enlevée', EN_COURS: 'En cours', LIVREE: 'Livrée' }
                  return (
                    <div key={s} className="relative z-10 flex flex-col items-center gap-1">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs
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
          </>
        )}

        {isEchec && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <span className="text-2xl">❌</span>
            <div>
              <p className="font-semibold text-red-700">Livraison en échec</p>
              <p className="text-red-600 text-sm">{livraison.motifEchec ?? 'Motif non renseigné'}</p>
            </div>
          </div>
        )}
      </div>

      <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline text-sm">
        ← Retour à la liste
      </button>
    </div>
  )
}
