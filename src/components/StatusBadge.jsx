import React from 'react';

// Statuts combinés des deux services (livreur et colis)
const CONFIG = {
  // Vos statuts (HEAD)
  ASSIGNEE: { label: 'Assignée', cls: 'bg-blue-100 text-blue-800' },
  ENLEVEE:  { label: 'Enlevée',  cls: 'bg-yellow-100 text-yellow-800' },
  EN_COURS: { label: 'En cours',  cls: 'bg-orange-100 text-orange-700' },
  LIVREE:   { label: 'Livrée',    cls: 'bg-green-100 text-green-800' },
  ECHEC:    { label: 'Échec',     cls: 'bg-red-100 text-red-800' },

  // Statuts de la branche feature/colis-service
  EN_ATTENTE:      { label: 'En attente',       cls: 'bg-blue-100 text-blue-800' },
  ENLEVE:          { label: 'Enlevé',           cls: 'bg-yellow-100 text-yellow-800' },
  EN_TRANSIT:      { label: 'En transit',       cls: 'bg-orange-100 text-orange-700' },
  EN_LIVRAISON:    { label: 'En livraison',     cls: 'bg-indigo-100 text-indigo-800' },
  LIVRE:           { label: 'Livré',            cls: 'bg-green-100 text-green-800' },
  ECHEC_LIVRAISON: { label: 'Échec livraison',  cls: 'bg-red-100 text-red-800' },
}

export default function StatusBadge({ statut, size = 'sm' }) {
  const cfg = CONFIG[statut] ?? { label: statut, cls: 'bg-gray-100 text-gray-700' }
  
  // Conservation de votre gestion de taille
  const sz = size === 'lg'
    ? 'px-4 py-1.5 text-sm font-semibold'
    : 'px-3 py-1 text-xs font-medium'

  return (
    <span className={`inline-flex items-center rounded-full ${sz} ${cfg.cls}`}>
      {cfg.label}
    </span>
  )
}