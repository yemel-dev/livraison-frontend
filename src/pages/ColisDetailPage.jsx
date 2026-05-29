import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getColisDetail, updateStatut } from '../api/colisApi';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../context/AuthContext';

export default function ColisDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [colis, setColis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [nouveauStatut, setNouveauStatut] = useState('');

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const response = await getColisDetail(id);
      setColis(response.data);
      setNouveauStatut(response.data.statut);
    } catch (err) {
      setError("Impossible de charger les détails du colis. Il se peut qu'il n'existe pas ou que vous n'ayez pas les droits nécessaires.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleStatusChange = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError(null);
    try {
      await updateStatut(id, nouveauStatut);
      // Re-charger les données depuis le serveur après mise à jour
      const response = await getColisDetail(id);
      setColis(response.data);
    } catch (err) {
      setError("Erreur lors de la mise à jour du statut.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error && !colis) return <div className="max-w-4xl mx-auto p-4"><ErrorMessage message={error} /><Link to="/colis" className="text-blue-600 hover:underline">&larr; Retour à la liste</Link></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <Link to="/colis" className="text-sm font-medium text-blue-600 hover:underline flex items-center gap-1">
          &larr; Retour à la liste
        </Link>
        <span className="text-xs text-gray-500">ID Interne: {colis.id}</span>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* En-tête de la fiche colis */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Numéro de Suivi</p>
          <h1 className="text-2xl font-mono font-bold text-gray-900">{colis.numeroSuivi}</h1>
          <p className="text-xs text-gray-500 mt-1">
            Créé le : {colis.dateCreation ? new Date(colis.dateCreation).toLocaleString('fr-FR') : 'Inconnue'}
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-2">
          <p className="text-xs text-gray-400 font-medium">Statut Actuel</p>
          <StatusBadge statut={colis.statut} />
        </div>
      </div>

      {/* Grille d'informations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Expéditeur */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-md font-bold text-gray-900 border-b pb-3 mb-4 flex items-center gap-2 text-blue-700">
            <span>📦</span> Expéditeur
          </h3>
          <div className="space-y-3 text-sm text-gray-700">
            <p><span className="font-semibold text-gray-500 block">Nom:</span> {colis.expediteurNom}</p>
            <p><span className="font-semibold text-gray-500 block">Adresse:</span> {colis.expediteurAdresse}</p>
            <p><span className="font-semibold text-gray-500 block">Email:</span> {colis.expediteurEmail}</p>
          </div>
        </div>

        {/* Destinataire */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-md font-bold text-gray-900 border-b pb-3 mb-4 flex items-center gap-2 text-green-700">
            <span>📍</span> Destinataire
          </h3>
          <div className="space-y-3 text-sm text-gray-700">
            <p><span className="font-semibold text-gray-500 block">Nom:</span> {colis.destinataireNom}</p>
            <p><span className="font-semibold text-gray-500 block">Adresse:</span> {colis.destinataireAdresse}</p>
            <p><span className="font-semibold text-gray-500 block">Email:</span> {colis.destinataireEmail}</p>
          </div>
        </div>
      </div>

      {/* Caractéristiques techniques */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-md font-bold text-gray-900 border-b pb-3 mb-4">Détails de la cargaison</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="bg-gray-50 p-3 rounded-lg">
            <span className="text-xs text-gray-500 block">Poids</span>
            <span className="font-semibold text-gray-800">{colis.poids} kg</span>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <span className="text-xs text-gray-500 block">Service optionnel</span>
            <span className="font-semibold text-gray-800">{colis.optionService}</span>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg col-span-2">
            <span className="text-xs text-gray-500 block">Description</span>
            <span className="text-gray-800 italic">{colis.description || 'Aucune description fournie.'}</span>
          </div>
        </div>
      </div>

      {/* Actions Admin : Changement de statut */}
      {user?.role === 'ADMIN' && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
          <h3 className="text-md font-bold text-orange-900 mb-2">Zone de gestion du colis (ADMIN)</h3>
          <p className="text-xs text-orange-700 mb-4">Permet de faire avancer le cycle de vie du colis sur la plateforme.</p>
          
          <form onSubmit={handleStatusChange} className="flex flex-col sm:flex-row items-end gap-4">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Mettre à jour le statut :</label>
              <select
                value={nouveauStatut}
                onChange={(e) => setNouveauStatut(e.target.value)}
                className="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm font-medium outline-none"
              >
                <option value="EN_ATTENTE">En attente</option>
                <option value="ENLEVE">Enlevé</option>
                <option value="EN_TRANSIT">En transit</option>
                <option value="EN_LIVRAISON">En livraison</option>
                <option value="LIVRE">Livré</option>
                <option value="ECHEC_LIVRAISON">Échec livraison</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={updating || nouveauStatut === colis.statut}
              className={`px-5 py-2.5 bg-orange-600 text-white font-medium text-sm rounded-lg transition-colors w-full sm:w-auto text-center ${
                (updating || nouveauStatut === colis.statut) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-orange-700'
              }`}
            >
              {updating ? 'Mise à jour...' : 'Appliquer'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}