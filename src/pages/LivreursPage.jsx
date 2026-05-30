import { useEffect, useState } from 'react'
import { getTousLivreurs, creerLivreur, modifierLivreur, toggleActifLivreur, supprimerLivreur } from '../api/livreurApi'
import { register as inscrireUtilisateur } from '../api/authApi'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const EMPTY_FORM = { nom: '', prenom: '', telephone: '', vehicule: '', email: '', motDePasse: '' }

export default function LivreursPage() {
  const [livreurs, setLivreurs]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [showModal, setShowModal]   = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm]             = useState(EMPTY_FORM)
  const [saving, setSaving]         = useState(false)
  const [formError, setFormError]   = useState('')

  const load = () => {
    setLoading(true)
    getTousLivreurs()
      .then(r => setLivreurs(r.data))
      .catch(() => setError('Impossible de charger les livreurs.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditTarget(null); setForm(EMPTY_FORM); setFormError(''); setShowModal(true) }
  const openEdit   = (l) => { setEditTarget(l); setForm({ nom: l.nom, prenom: l.prenom, telephone: l.telephone, vehicule: l.vehicule, email: '', motDePasse: '' }); setFormError(''); setShowModal(true) }
  const closeModal = () => setShowModal(false)

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.nom || !form.prenom || !form.telephone || !form.vehicule) {
      setFormError('Tous les champs sont requis.'); return
    }
    if (!editTarget && (!form.email || !form.motDePasse)) {
      setFormError('Email et mot de passe sont requis pour créer un livreur.'); return
    }
    setSaving(true); setFormError('')
    try {
      if (editTarget) {
        await modifierLivreur(editTarget.id, { nom: form.nom, prenom: form.prenom, telephone: form.telephone, vehicule: form.vehicule })
      } else {
        // Étape 1 — Créer le compte utilisateur
        const registerResponse = await inscrireUtilisateur({
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
          motDePasse: form.motDePasse,
          role: 'LIVREUR'
        })
        // Étape 2 — Créer le profil livreur avec l'userId récupéré
        const userId = registerResponse.data.userId
        await creerLivreur({
          nom: form.nom,
          prenom: form.prenom,
          telephone: form.telephone,
          vehicule: form.vehicule,
          userId: userId
        })
      }
      closeModal(); load()
    } catch (err) {
      if (err.response?.status === 409) {
        setFormError('Cet email est déjà utilisé.')
      } else {
        setFormError('Erreur lors de la sauvegarde : ' + (err.response?.data?.message || err.message))
      }
    } finally { setSaving(false) }
  }

  const handleToggle = async (id) => {
    try { await toggleActifLivreur(id); load() }
    catch { alert('Erreur lors du changement de statut.') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce livreur ?')) return
    try { await supprimerLivreur(id); load() }
    catch { alert('Erreur lors de la suppression.') }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  if (loading) return <LoadingSpinner message="Chargement des livreurs..." />
  if (error)   return <ErrorMessage message={error} />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Livreurs</h1>
          <p className="text-gray-500 text-sm mt-0.5">{livreurs.length} livreur(s) enregistré(s)</p>
        </div>
        <button onClick={openCreate}
          className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <span>+</span> Nouveau livreur
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Nom', 'Téléphone', 'Véhicule', 'Statut', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {livreurs.map((l) => (
              <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
                      {(l.prenom?.[0] ?? '') + (l.nom?.[0] ?? '')}
                    </span>
                    <div>
                      <p className="font-medium text-gray-800">{l.prenom} {l.nom}</p>
                      <p className="text-xs text-gray-400">ID #{l.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-gray-600">{l.telephone}</td>
                <td className="px-5 py-3 text-gray-600">{l.vehicule}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${l.actif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {l.actif ? '● Actif' : '○ Inactif'}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(l)}
                      className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-medium transition-colors">
                      Modifier
                    </button>
                    <button onClick={() => handleToggle(l.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${l.actif ? 'bg-orange-50 hover:bg-orange-100 text-orange-700' : 'bg-green-50 hover:bg-green-100 text-green-700'}`}>
                      {l.actif ? 'Désactiver' : 'Activer'}
                    </button>
                    <button onClick={() => handleDelete(l.id)}
                      className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-medium transition-colors">
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {livreurs.length === 0 && (
              <tr><td colSpan={5} className="text-center py-12 text-gray-400">Aucun livreur trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-5">
              {editTarget ? 'Modifier le livreur' : 'Nouveau livreur'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              {formError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">{formError}</div>}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                  <input value={form.prenom} onChange={set('prenom')} placeholder="Jean"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input value={form.nom} onChange={set('nom')} placeholder="Dupont"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <input value={form.telephone} onChange={set('telephone')} placeholder="+237 6XX XXX XXX"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Véhicule</label>
                <input value={form.vehicule} onChange={set('vehicule')} placeholder="Moto, Camion..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              {!editTarget && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email de connexion</label>
                    <input type="email" value={form.email} onChange={set('email')} placeholder="livreur@email.com"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe temporaire</label>
                    <input type="password" value={form.motDePasse} onChange={set('motDePasse')} placeholder="Min. 6 caractères"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  Annuler
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-60">
                  {saving ? 'Enregistrement...' : (editTarget ? 'Modifier' : 'Créer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}