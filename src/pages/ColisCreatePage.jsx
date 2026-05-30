import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLivreursActifs, assignerColis } from '../api/livreurApi'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

export default function ColisCreatePage() {
  const navigate = useNavigate()
  const [livreurs, setLivreurs] = useState([])
  const [loading, setLoading]   = useState(true)
  const [saving,  setSaving]    = useState(false)
  const [error,   setError]     = useState('')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({ numeroSuivi: '', livreurId: '' })
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    getLivreursActifs()
      .then(r => setLivreurs(r.data))
      .catch(() => setError('Impossible de charger les livreurs actifs.'))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.numeroSuivi.trim() || !form.livreurId) {
      setFormError('Numéro de suivi et livreur sont requis.'); return
    }
    setSaving(true)
    try {
      await assignerColis({ numeroSuivi: form.numeroSuivi.trim(), livreurId: Number(form.livreurId) })
      setSuccess(true)
      setTimeout(() => navigate('/livraisons'), 1500)
    } catch (err) {
      setFormError(err.response?.data?.message ?? 'Erreur lors de l\'assignation.')
    } finally { setSaving(false) }
  }

  if (loading) return <LoadingSpinner message="Chargement des livreurs..." />
  if (error)   return <ErrorMessage message={error} />

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Assigner un colis</h1>
        <p className="text-gray-500 text-sm mt-1">Associer un numéro de suivi à un livreur actif</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        {success ? (
          <div className="text-center py-8">
            <p className="text-5xl mb-3">✅</p>
            <p className="text-green-700 font-semibold text-lg">Colis assigné avec succès !</p>
            <p className="text-gray-400 text-sm mt-1">Redirection en cours...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {formError && <ErrorMessage message={formError} />}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de suivi</label>
              <input
                type="text"
                placeholder="ex: TRK-20240101-XXXXX"
                value={form.numeroSuivi}
                onChange={(e) => setForm({ ...form, numeroSuivi: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-400 mt-1">Le numéro doit correspondre à un colis existant dans le colis-service.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Livreur</label>
              <select
                value={form.livreurId}
                onChange={(e) => setForm({ ...form, livreurId: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">-- Sélectionner un livreur --</option>
                {livreurs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.prenom} {l.nom} — {l.vehicule}
                  </option>
                ))}
              </select>
              {livreurs.length === 0 && (
                <p className="text-xs text-orange-500 mt-1">Aucun livreur actif disponible.</p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => navigate('/livraisons')}
                className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                Annuler
              </button>
              <button type="submit" disabled={saving || livreurs.length === 0}
                className="flex-1 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                {saving ? 'Assignation...' : '📦 Assigner le colis'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
