import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

export default function ColisCard({ livraison, colis, onAction, loadingId }) {
  // On fusionne et normalise les deux sources de données possibles
  const item = livraison || colis || {};
  const {
    id,
    numeroSuivi,
    statut,
    livreurNom,
    dateAssignation,
    dateLivraison,
    motifEchec,
    destinataireNom,
    destinataireAdresse,
    poids,
    dateCreation,
    optionService,
  } = item;

  const busy = loadingId === id;

  const fmt = (d) => d
    ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-all duration-200 flex flex-col justify-between">
      <div>
        {/* En-tête commune */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="font-mono font-bold text-blue-800 text-base">{numeroSuivi}</span>
            {livraison && <p className="text-gray-400 text-xs mt-0.5">Livraison #{id}</p>}
          </div>
          <StatusBadge statut={statut} />
        </div>

        {/* Corps de la carte adaptable */}
        <div className="space-y-2 text-sm text-gray-700 mb-4">
          {destinataireNom && (
            <p>
              <span className="font-semibold text-gray-800">Destinataire :</span> {destinataireNom}
            </p>
          )}
          {destinataireAdresse && (
            <p className="truncate">
              <span className="font-semibold text-gray-800">Adresse :</span> {destinataireAdresse}
            </p>
          )}
          {livreurNom && (
            <p>
              <span className="font-medium text-gray-700">Livreur :</span> {livreurNom}
            </p>
          )}
          {dateAssignation && (
            <p>
              <span className="font-medium text-gray-700">Assignée :</span> {fmt(dateAssignation)}
            </p>
          )}
          {dateLivraison && (
            <p>
              <span className="font-medium text-gray-700">Traitée :</span> {fmt(dateLivraison)}
            </p>
          )}
          {motifEchec && (
            <p className="text-red-600">
              <span className="font-medium">Motif échec :</span> {motifEchec}
            </p>
          )}

          {/* Section caractéristiques techniques (colis-service) */}
          {(poids || optionService) && (
            <div className="flex justify-between text-xs text-gray-500 bg-gray-50 p-2 rounded-lg mt-2">
              {poids !== undefined && (
                <p>
                  <span className="font-semibold text-gray-700">Poids :</span> {poids} kg
                </p>
              )}
              {optionService && (
                <p>
                  <span className="font-semibold text-gray-700">Service :</span> {optionService}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pied de la carte : Actions de livraison OU Lien détails */}
      <div className="flex justify-between items-center pt-3 border-t border-gray-100 mt-auto w-full">
        {dateCreation && (
          <span className="text-xs text-gray-500">
            {new Date(dateCreation).toLocaleDateString('fr-FR')}
          </span>
        )}

        {onAction ? (
          <div className="flex flex-wrap gap-2 w-full">
            {statut === 'ASSIGNEE' && (
              <button
                disabled={busy}
                onClick={() => onAction('scanner', id)}
                className="flex-1 py-2 px-3 bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {busy ? '...' : '📦 Prendre en charge'}
              </button>
            )}
            {statut === 'ENLEVEE' && (
              <button
                disabled={busy}
                onClick={() => onAction('transit', id)}
                className="flex-1 py-2 px-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {busy ? '...' : '🚚 Mettre en transit'}
              </button>
            )}
            {statut === 'EN_COURS' && (
              <>
                <button
                  disabled={busy}
                  onClick={() => onAction('confirmer', id)}
                  className="flex-1 py-2 px-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {busy ? '...' : '✅ Confirmer'}
                </button>
                <button
                  disabled={busy}
                  onClick={() => onAction('echec', id)}
                  className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {busy ? '...' : '❌ Échec'}
                </button>
              </>
            )}
            {(statut === 'LIVREE' || statut === 'ECHEC') && (
              <p className="text-xs text-gray-400 italic">Terminée</p>
            )}
          </div>
        ) : (
          colis && (
            <Link
              to={`/colis/${id}`}
              className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors ml-auto"
            >
              Voir détails
            </Link>
          )
        )}
      </div>
    </div>
  );
}