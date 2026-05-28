import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getTousLivreurs, getLivreursActifs, getMaTournee, getHistoriqueLivraisons } from '../api/livreurApi'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import StatusBadge from '../components/StatusBadge'
import { Link } from 'react-router-dom'

// ─── Dashboard ADMIN ──────────────────────────────────────────────────────────
function AdminDashboard() {
  const [livreurs, setLivreurs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getTousLivreurs()
      .then(r => setLivreurs(r.data))
      .catch(() => setError('Impossible de charger les données.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner message="Chargement du tableau de bord..." />
  if (error)   return <ErrorMessage message={error} />

  const actifs   = livreurs.filter(l => l.actif).length
  const inactifs = livreurs.filter(l => !l.actif).length

  const stats = [
    { label: 'Total livreurs',    value: livreurs.length, icon: '👥', color: 'bg-blue-50 text-blue-700',   border: 'border-blue-200' },
    { label: 'Livreurs actifs',   value: actifs,          icon: '✅', color: 'bg-green-50 text-green-700', border: 'border-green-200' },
    { label: 'Livreurs inactifs', value: inactifs,        icon: '🔴', color: 'bg-red-50 text-red-700',     border: 'border-red-200' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Tableau de bord — Administration</h1>
        <p className="text-gray-500 text-sm mt-1">Vue d'ensemble du service de livraison</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-xl border p-5 ${s.border} ${s.color} flex items-center gap-4`}>
            <span className="text-3xl">{s.icon}</span>
            <div>
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="text-sm font-medium opacity-80">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Actions rapides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link to="/livreurs"
            className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow transition group">
            <span className="text-2xl">🧑‍💼</span>
            <div>
              <p className="font-medium text-gray-800 group-hover:text-blue-700">Gérer les livreurs</p>
              <p className="text-xs text-gray-400">Créer, modifier, activer</p>
            </div>
          </Link>
          <Link to="/livraisons/assigner"
            className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow transition group">
            <span className="text-2xl">➕</span>
            <div>
              <p className="font-medium text-gray-800 group-hover:text-blue-700">Assigner un colis</p>
              <p className="text-xs text-gray-400">Affecter à un livreur</p>
            </div>
          </Link>
          <Link to="/livraisons"
            className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow transition group">
            <span className="text-2xl">📋</span>
            <div>
              <p className="font-medium text-gray-800 group-hover:text-blue-700">Toutes les livraisons</p>
              <p className="text-xs text-gray-400">Suivi en temps réel</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Liste des livreurs récents */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Livreurs récents</h2>
        <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
          {livreurs.slice(0, 5).map((l) => (
            <div key={l.id} className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                  {(l.prenom?.[0] ?? '') + (l.nom?.[0] ?? '')}
                </span>
                <div>
                  <p className="font-medium text-gray-800 text-sm">{l.prenom} {l.nom}</p>
                  <p className="text-xs text-gray-400">{l.telephone} — {l.vehicule}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${l.actif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {l.actif ? 'Actif' : 'Inactif'}
              </span>
            </div>
          ))}
          {livreurs.length === 0 && (
            <p className="text-center text-gray-400 py-8 text-sm">Aucun livreur enregistré.</p>
          )}
        </div>
        {livreurs.length > 5 && (
          <div className="text-center mt-2">
            <Link to="/livreurs" className="text-blue-600 hover:underline text-sm">Voir tous les livreurs →</Link>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Dashboard LIVREUR ────────────────────────────────────────────────────────
function LivreurDashboard() {
  const { user } = useAuth()
  const [tournee, setTournee] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMaTournee(user.userId)
      .then(r => setTournee(r.data))
      .catch(() => setError('Impossible de charger votre tournée.'))
      .finally(() => setLoading(false))
  }, [user.userId])

  if (loading) return <LoadingSpinner message="Chargement de votre tournée..." />
  if (error)   return <ErrorMessage message={error} />

  const counts = {
    ASSIGNEE: tournee.filter(l => l.statut === 'ASSIGNEE').length,
    ENLEVEE:  tournee.filter(l => l.statut === 'ENLEVEE').length,
    EN_COURS: tournee.filter(l => l.statut === 'EN_COURS').length,
    LIVREE:   tournee.filter(l => l.statut === 'LIVREE').length,
    ECHEC:    tournee.filter(l => l.statut === 'ECHEC').length,
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Bonjour, {user?.prenom} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Voici votre tableau de bord du jour</p>
      </div>

      {/* Statuts du jour */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { key: 'ASSIGNEE', label: 'Assignées',  icon: '📋', cls: 'bg-blue-50 border-blue-200 text-blue-700' },
          { key: 'ENLEVEE',  label: 'Enlevées',   icon: '📦', cls: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
          { key: 'EN_COURS', label: 'En cours',   icon: '🚚', cls: 'bg-orange-50 border-orange-200 text-orange-700' },
          { key: 'LIVREE',   label: 'Livrées',    icon: '✅', cls: 'bg-green-50 border-green-200 text-green-700' },
          { key: 'ECHEC',    label: 'Échecs',     icon: '❌', cls: 'bg-red-50 border-red-200 text-red-700' },
        ].map((s) => (
          <div key={s.key} className={`rounded-xl border p-4 text-center ${s.cls}`}>
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className="text-2xl font-bold">{counts[s.key]}</p>
            <p className="text-xs font-medium opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link to="/tournee"
          className="flex items-center gap-3 bg-blue-700 hover:bg-blue-800 rounded-xl p-5 text-white transition group">
          <span className="text-3xl">🚚</span>
          <div>
            <p className="font-semibold text-lg">Ma tournée du jour</p>
            <p className="text-blue-200 text-sm">{tournee.filter(l => ['ASSIGNEE','ENLEVEE','EN_COURS'].includes(l.statut)).length} livraison(s) en attente</p>
          </div>
        </Link>
        <Link to="/historique"
          className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-400 hover:shadow transition group">
          <span className="text-3xl">📜</span>
          <div>
            <p className="font-semibold text-lg text-gray-800">Historique</p>
            <p className="text-gray-400 text-sm">Toutes mes livraisons</p>
          </div>
        </Link>
      </div>

      {/* Prochaines livraisons */}
      {tournee.filter(l => l.statut !== 'LIVREE' && l.statut !== 'ECHEC').length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-3">À traiter aujourd'hui</h2>
          <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
            {tournee.filter(l => l.statut !== 'LIVREE' && l.statut !== 'ECHEC').slice(0, 5).map((l) => (
              <div key={l.id} className="flex items-center justify-between px-5 py-3">
                <p className="font-mono text-blue-800 text-sm font-semibold">{l.numeroSuivi}</p>
                <StatusBadge statut={l.statut} />
              </div>
            ))}
          </div>
          <div className="text-center mt-2">
            <Link to="/tournee" className="text-blue-600 hover:underline text-sm">Voir ma tournée complète →</Link>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Dashboard CLIENT ─────────────────────────────────────────────────────────
function ClientDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Bienvenue 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Suivez vos livraisons en temps réel</p>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
        <p className="text-4xl mb-3">📦</p>
        <p className="text-blue-800 font-semibold">Votre espace client</p>
        <p className="text-blue-600 text-sm mt-1">Consultez le statut de vos colis ici</p>
      </div>
    </div>
  )
}

// ─── Export principal ─────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth()
  if (user?.role === 'ADMIN')    return <AdminDashboard />
  if (user?.role === 'LIVREUR')  return <LivreurDashboard />
  return <ClientDashboard />
}
