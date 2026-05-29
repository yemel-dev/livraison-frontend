import React from 'react';

export default function StatusBadge({ statut }) {
  const config = {
    EN_ATTENTE: { text: 'En attente', classes: 'bg-blue-100 text-blue-800' },
    ENLEVE: { text: 'Enlevé', classes: 'bg-yellow-100 text-yellow-800' },
    EN_TRANSIT: { text: 'En transit', classes: 'bg-orange-100 text-orange-700' },
    EN_LIVRAISON: { text: 'En livraison', classes: 'bg-indigo-100 text-indigo-800' },
    LIVRE: { text: 'Livré', classes: 'bg-green-100 text-green-800' },
    ECHEC_LIVRAISON: { text: 'Échec livraison', classes: 'bg-red-100 text-red-800' },
  };

  const current = config[statut] || { text: statut, classes: 'bg-gray-100 text-gray-800' };

  return (
    <span className={`rounded-full px-3 py-1 text-sm font-medium ${current.classes}`}>
      {current.text}
    </span>
  );
}