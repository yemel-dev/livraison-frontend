import StatusBadge from './StatusBadge'

export default function ColisCard({ livraison, onAction, loadingId }) {
  const { id, numeroSuivi, livreurNom, statut, dateAssignation, dateLivraison, motifEchec } = livraison
  const busy = loadingId === id

  const fmt = (d) => d
    ? new Date(d).toLocaleString('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' })
    : '—'

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-mono text-blue-800 font-bold">{numeroSuivi}</p>
          <p className="text-gray-400 text-xs mt-0.5">Livraison #{id}</p>
        </div>
        <StatusBadge statut={statut} />
      </div>

      <div className="space-y-1 text-sm text-gray-600 mb-4">
        {livreurNom && <p><span className="font-medium text-gray-700">Livreur :</span> {livreurNom}</p>}
        <p><span className="font-medium text-gray-700">Assignée :</span> {fmt(dateAssignation)}</p>
        {dateLivraison && <p><span className="font-medium text-gray-700">Traitée :</span> {fmt(dateLivraison)}</p>}
        {motifEchec && <p className="text-red-600"><span className="font-medium">Motif échec :</span> {motifEchec}</p>}
      </div>

      {onAction && (
        <div className="flex flex-wrap gap-2">
          {statut === 'ASSIGNEE' && (
            <button disabled={busy} onClick={() => onAction('scanner', id)}
              className="flex-1 py-2 px-3 bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
              {busy ? '...' : '📦 Prendre en charge'}
            </button>
          )}
          {statut === 'ENLEVEE' && (
            <button disabled={busy} onClick={() => onAction('transit', id)}
              className="flex-1 py-2 px-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
              {busy ? '...' : '🚚 Mettre en transit'}
            </button>
          )}
          {statut === 'EN_COURS' && (
            <>
              <button disabled={busy} onClick={() => onAction('confirmer', id)}
                className="flex-1 py-2 px-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                {busy ? '...' : '✅ Confirmer'}
              </button>
              <button disabled={busy} onClick={() => onAction('echec', id)}
                className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                {busy ? '...' : '❌ Échec'}
              </button>
            </>
          )}
          {(statut === 'LIVREE' || statut === 'ECHEC') && (
            <p className="text-xs text-gray-400 italic">Terminée</p>
          )}
        </div>
      )}
    </div>
  )
}
