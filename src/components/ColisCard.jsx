import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

export default function ColisCard({ colis }) {
  const {
    id,
    numeroSuivi,
    destinataireNom,
    destinataireAdresse,
    poids,
    statut,
    dateCreation,
    optionService,
  } = colis;

  return (
    <div className="bg-white shadow-md rounded-xl p-4 hover:shadow-lg transition-shadow duration-200 flex flex-col justify-between border border-gray-100">
      <div>
        <div className="flex justify-between items-center mb-3">
          <span className="font-mono font-bold text-blue-800">{numeroSuivi}</span>
          <StatusBadge statut={statut} />
        </div>

        <div className="space-y-2 text-sm text-gray-700 mb-4">
          <p>
            <span className="font-semibold text-gray-800">Destinataire :</span> {destinataireNom}
          </p>
          <p className="truncate">
            <span className="font-semibold text-gray-800">Adresse :</span> {destinataireAdresse || "Non spécifiée"}
          </p>
          <div className="flex justify-between text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
            <p>
              <span className="font-semibold text-gray-700">Poids :</span> {poids} kg
            </p>
            <p>
              <span className="font-semibold text-gray-700">Service :</span> {optionService}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center pt-3 border-t border-gray-100 mt-auto">
        <span className="text-xs text-gray-500">
          {dateCreation ? new Date(dateCreation).toLocaleDateString('fr-FR') : ''}
        </span>
        <Link
          to={`/colis/${id}`}
          className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Voir détails
        </Link>
      </div>
    </div>
  );
}