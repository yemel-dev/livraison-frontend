import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMesColis, getTousColis } from '../api/colisApi';
import ColisCard from '../components/ColisCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../context/AuthContext';

export default function ColisListPage() {
  const { user } = useAuth();
  const [colisList, setColisList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtres
  const [statutFilter, setStatutFilter] = useState('Tous');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchColis = async () => {
      try {
        setLoading(true);
        // ADMIN voit tous les colis, CLIENT voit ses propres colis
        const response = user?.role === 'ADMIN' ? await getTousColis() : await getMesColis();
        setColisList(response.data || []);
      } catch (err) {
        setError("Impossible de récupérer la liste des colis.");
      } finally {
        setLoading(false);
      }
    };

    fetchColis();
  }, [user]);

  // Filtrage côté client
  const filteredColis = colisList.filter((colis) => {
    const matchesStatut = statutFilter === 'Tous' || colis.statut === statutFilter;
    const matchesSearch = colis.numeroSuivi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          colis.destinataireNom?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatut && matchesSearch;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-50 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.role === 'ADMIN' ? 'Tous les colis de la plateforme' : 'Mes colis'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{filteredColis.length} colis trouvé(s)</p>
        </div>
        {user?.role === 'CLIENT' && (
          <Link
            to="/colis/nouveau"
            className="mt-4 sm:mt-0 inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Nouveau colis
          </Link>
        )}
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Barre de filtres */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Rechercher par numéro de suivi ou destinataire..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none"
          />
        </div>
        <div className="w-full md:w-64">
          <select
            value={statutFilter}
            onChange={(e) => setStatutFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none bg-white"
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

      {/* Liste des cartes */}
      {filteredColis.length === 0 ? (
        <div className="bg-white text-center p-12 rounded-xl shadow-sm border border-gray-100">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <p className="text-gray-600 text-lg font-medium mb-2">Aucun colis trouvé</p>
          {user?.role === 'CLIENT' && (
            <Link
              to="/colis/nouveau"
              className="mt-2 inline-flex items-center text-blue-600 font-semibold hover:underline"
            >
              Créer votre premier colis &rarr;
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredColis.map((colis) => (
            <ColisCard key={colis.id} colis={colis} />
          ))}
        </div>
      )}
    </div>
  );
}