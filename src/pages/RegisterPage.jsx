import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  // Combinaison des états de formulaires (Modèle distant + Confirmation HEAD)
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    motDePasse: '',
    role: 'CLIENT',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Indicateur de force du mot de passe (HEAD) adapté au modèle distant
  const getPasswordStrength = () => {
    if (!form.motDePasse) return { text: '', color: '' };
    if (form.motDePasse.length < 6) return { text: 'Trop court (min 6 chars)', color: 'text-red-500' };
    const hasLetters = /[a-zA-Z]/.test(form.motDePasse);
    const hasNumbers = /[0-9]/.test(form.motDePasse);
    if (hasLetters && hasNumbers) return { text: 'Fort', color: 'text-green-600' };
    return { text: 'Moyen', color: 'text-yellow-500' };
  };

  const handleChange = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations de sécurité cumulées (HEAD + Distante)
    if (form.motDePasse.length < 6) {
      setError('Le mot de passe doit faire au moins 6 caractères.');
      return;
    }
    if (form.motDePasse !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    try {
      await register(form);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      if (err.response?.status === 409) {
        setError('Cet email est déjà utilisé.');
      } else {
        setError("Une erreur est survenue lors de l'inscription.");
      }
    }
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-auto">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">📦</div>
          <h1 className="text-3xl font-bold text-blue-800 tracking-tight">LiveTrack</h1>
          <p className="text-gray-500 mt-1">Créer un nouveau compte</p>
          <hr className="mt-4 border-gray-200" />
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center my-4">
            <p className="text-green-700 font-medium">✅ Compte créé avec succès !</p>
            <p className="text-green-600 text-sm mt-1">Redirection vers la page de connexion...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Prénom & Nom sur la même ligne */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                <input
                  type="text"
                  placeholder="Jean"
                  required
                  value={form.prenom}
                  onChange={handleChange('prenom')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                <input
                  type="text"
                  placeholder="Dupont"
                  required
                  value={form.nom}
                  onChange={handleChange('nom')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresse email</label>
              <input
                type="email"
                placeholder="votre@email.com"
                required
                value={form.email}
                onChange={handleChange('email')}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              />
            </div>

            {/* Sélecteur de rôle (Conservé de la branche Livreur/Admin) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rôle / Espace</label>
              <select
                value={form.role}
                onChange={handleChange('role')}
                className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
              >
                <option value="CLIENT">Client</option>
                <option value="LIVREUR">Livreur</option>
                <option value="ADMIN">Administrateur</option>
              </select>
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
              <input
                type="password"
                placeholder="Min. 6 caractères"
                required
                value={form.motDePasse}
                onChange={handleChange('motDePasse')}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              />
              {strength.text && (
                <p className={`text-xs mt-1 font-medium ${strength.color}`}>
                  Force : {strength.text}
                </p>
              )}
            </div>

            {/* Confirmation de mot de passe (HEAD) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              />
            </div>

            {/* Bouton de soumission avec indicateur de chargement synchrone */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 px-4 rounded-xl transition duration-200 disabled:opacity-50 flex justify-center items-center gap-2 mt-2"
            >
              {loading && (
                <span className="animate-spin border-2 border-white border-t-transparent rounded-full h-4 w-4"></span>
              )}
              {loading ? 'Inscription...' : "S'inscrire"}
            </button>
          </form>
        )}

        <hr className="my-6 border-gray-200" />
        <div className="text-center text-sm text-gray-500">
          Déjà un compte ?{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-medium">
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}