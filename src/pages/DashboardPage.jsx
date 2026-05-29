import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMesColis, getTousColis } from '../api/colisApi';
import Navbar from '../components/Navbar';
import ColisCard from '../components/ColisCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [colisList, setColisList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = user?.role === 'ADMIN' ? await getTousColis() : await getMesColis();
        setColisList(response.data || []);
      } catch (err) {
        setError("Impossible de charger les statistiques globales.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  // Calcul des indicateurs de performance clés (KPI)
  const totalColis = colisList.length;
  const enAttente = colisList.filter(c => c.statut === 'EN_ATTENTE').length;
  const enCours = colisList.filter(c => ['ENLEVE', 'EN_TRANSIT', 'EN_LIVRAISON'].includes(c.statut)).length;
  const livres = colisList.filter(c => c.statut === 'LIVRE').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Section salutations */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
            <p className="text-sm text-gray-500 mt-1">
              Bienvenue, <span className="font-semibold text-gray-700">{user?.nom || 'Utilisateur'}</span> — Espace {user?.role}
            </p>
          </div>
          {user?.role === 'CLIENT' && (
            <Link
              to="/colis/nouveau"
              className="mt-4 sm:mt-0 inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Créer un envoi
            </Link>
          )}
        </div>

        {error && <ErrorMessage message={error} />}

        {/* Section Cartes Statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <span className="text-sm font-medium text-gray-400 block">Volume Total</span>
            <span className="text-3xl font-bold text-gray-900 mt-2 block">{totalColis}</span>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <span className="text-sm font-medium text-blue-500 block">En attente</span>
            <span className="text-3xl font-bold text-blue-700 mt-2 block">{enAttente}</span>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <span className="text-sm font-medium text-orange-500 block">En cours de transit</span>
            <span className="text-3xl font-bold text-orange-600 mt-2 block">{enCours}</span>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <span className="text-sm font-medium text-green-500 block">Colis Livrés</span>
            <span className="text-3xl font-bold text-green-700 mt-2 block">{livres}</span>
          </div>
        </div>

        {/* Section Flux de colis */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Aperçu de vos colis récents</h2>
          <Link to="/colis" className="text-sm font-semibold text-blue-600 hover:underline">
            Gérer tous les colis &rarr;
          </Link>
        </div>

        {colisList.length === 0 ? (
          <div className="bg-white border rounded-xl p-12 text-center text-gray-500">
            <p className="text-sm">Aucune activité enregistrée sur votre compte.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {colisList.slice(0, 6).map((colis) => (
              <ColisCard key={colis.id} colis={colis} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}