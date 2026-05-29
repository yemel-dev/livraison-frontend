import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { creerColis } from '../api/colisApi';
import ErrorMessage from '../components/ErrorMessage';

export default function ColisCreatePage() {
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    expediteurNom: '',
    expediteurAdresse: '',
    expediteurEmail: '',
    destinataireNom: '',
    destinataireAdresse: '',
    destinataireEmail: '',
    poids: 0.1,
    description: '',
    optionService: 'STANDARD'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'poids' ? parseFloat(value) : value
    }));
  };

  const handleServiceSelect = (service) => {
    setFormData((prev) => ({ ...prev, optionService: service }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation locale de sécurité
    if (formData.poids < 0.1 || formData.poids > 30) {
      setError("Le poids doit être compris entre 0.1 kg et 30 kg.");
      return;
    }

    try {
      setLoading(true);
      const response = await creerColis(formData);
      // Redirection immédiate vers les détails du colis généré
      navigate(`/colis/${response.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de la création du colis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Créer un nouveau colis</h1>
      
      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section Expéditeur */}
        <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
          <h2 className="text-lg font-semibold text-blue-900 mb-4">Informations Expéditeur</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Nom complet *</label>
              <input type="text" name="expediteurNom" required value={formData.expediteurNom} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-white outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Adresse complète *</label>
              <textarea name="expediteurAdresse" rows="2" required value={formData.expediteurAdresse} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-white outline-none"></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email *</label>
              <input type="email" name="expediteurEmail" required value={formData.expediteurEmail} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-white outline-none" />
            </div>
          </div>
        </div>

        {/* Section Destinataire */}
        <div className="bg-green-50 rounded-xl p-6 border border-green-100">
          <h2 className="text-lg font-semibold text-green-900 mb-4">Informations Destinataire</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Nom complet *</label>
              <input type="text" name="destinataireNom" required value={formData.destinataireNom} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-white outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Adresse complète *</label>
              <textarea name="destinataireAdresse" rows="2" required value={formData.destinataireAdresse} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-white outline-none"></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email *</label>
              <input type="email" name="destinataireEmail" required value={formData.destinataireEmail} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-white outline-none" />
            </div>
          </div>
        </div>

        {/* Section Spécifications Colis */}
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Détails du colis</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Poids (kg) *</label>
              <input type="number" name="poids" step="0.1" min="0.1" max="30" required value={formData.poids} onChange={handleChange} className="mt-1 w-32 p-2 border rounded-lg bg-white outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description (optionnelle)</label>
              <textarea name="description" rows="2" value={formData.description} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-white outline-none"></textarea>
            </div>
            
            {/* Option de service */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Option de service *</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { id: 'STANDARD', label: 'STANDARD', desc: '3-5 jours' },
                  { id: 'EXPRESS', label: 'EXPRESS', desc: '24h' },
                  { id: 'ECONOMIQUE', label: 'ÉCONOMIQUE', desc: '7-10 jours' }
                ].map((srv) => (
                  <div
                    key={srv.id}
                    onClick={() => handleServiceSelect(srv.id)}
                    className={`cursor-pointer p-4 rounded-xl border text-center transition-all ${
                      formData.optionService === srv.id
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <p className="font-bold text-gray-900 text-sm">{srv.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{srv.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Actions boutons */}
        <div className="flex gap-4 items-center">
          <button
            type="button"
            onClick={() => navigate('/colis')}
            className="w-1/2 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors text-center"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`w-1/2 py-3 bg-blue-700 text-white rounded-lg font-medium transition-colors ${
              loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-800'
            }`}
          >
            {loading ? 'Création...' : 'Créer le colis'}
          </button>
        </div>
      </form>
    </div>
  );
}