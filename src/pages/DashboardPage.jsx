import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getTousLivreurs, getMaTournee } from '../api/livreurApi'
import { getMesColis, getTousColis } from '../api/colisApi'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import StatusBadge from '../components/StatusBadge'
import ColisCard from '../components/ColisCard'

// ─── DASHBOARD ADMIN ──────────────────────────────────────────────────────────
function AdminDashboard() {
  const [data, setData] = useState({ livreurs: [], colis: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getTousLivreurs(), getTousColis()])
      .then(([resLivreurs, resColis]) => {
        setData({
          livreurs: resLivreurs.data || [],
          colis: resColis.data || []
        })
      })
      .catch(() => setError('Impossible de charger les données du tableau de bord.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner message="Chargement du tableau de bord admin..." />
  if (error) return <ErrorMessage message={error} />

  const { livreurs, colis } = data
  const actifs = livreurs.filter(l => l.actif).length
  const enAttente = colis.filter(c => c.statut === 'EN_ATTENTE').length
  const enCours = colis.filter(c => ['ENLEVE', 'EN_TRANSIT', 'EN_LIVRAISON'].includes(c.statut)).length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Tableau de bord — Administration</h1>
        <p className="text-gray-500 text-sm mt-1">Vue d'ensemble en temps réel de la plateforme</p>
      </div>

      {/* Grid Statistiques Globales (Mélange Livreurs & Colis) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 block">Total Livreurs</span>
          <span className="text-3xl font-bold text-gray-900 mt-2 block">{livreurs.length} <span className="text-sm font-normal text-green-600">({actifs} actifs)</span></span>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-500 block">Colis En Attente</span>
          <span className="text-3xl font-bold text-blue-700 mt-2 block">{enAttente}</span>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <span className="text-xs font-semibold uppercase tracking-wider text-orange-500 block">En Cours de Transit</span>
          <span className="text-3xl font-bold text-orange-600 mt-2 block">{enCours}</span>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <span className="text-xs font-semibold uppercase tracking-wider text-green-500 block">Volume Total Colis</span>
          <span className="text-3xl font-bold text-green-700 mt-2 block">{colis.length}</span>
        </div>
      </div>

      {/* Actions rapides */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Actions rapides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link to="/livreurs" className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow transition group">
            <span className="text-2xl">🧑‍💼</span>
            <div>
              <p className="font-medium text-gray-800 group-hover:text-blue-700">Gérer les livreurs</p>
              <p className="text-xs text-gray-400">Créer, modifier, activer</p>
            </div>
          </Link>
          <Link to="/livraisons/assigner" className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow transition group">
            <span className="text-2xl">➕</span>
            <div>
              <p className="font-medium text-gray-800 group-hover:text-blue-700">Assigner un colis</p>
              <p className="text-xs text-gray-400">Affecter à un livreur</p>
            </div>
          </Link>
          <Link to="/colis" className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow transition group">
            <span className="text-2xl">📦</span>
            <div>
              <p className="font-medium text-gray-800 group-hover:text-blue-700">Gérer tous les colis</p>
              <p className="text-xs text-gray-400">Suivi des flux et statuts</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Liste des livreurs récents */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Livreurs récents</h2>
        <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50 overflow-hidden shadow-sm">
          {livreurs.slice(0, 5).map((l) => (
            <div key={l.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors">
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
      </div>
    </div>
  )
}

// ─── DASHBOARD LIVREUR ────────────────────────────────────────────────────────
function LivreurDashboard() {
  const { user } = useAuth()
  const [tournee, setTournee] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMaTournee(user.userId)
      .then(r => setTournee(r.data || []))
      .catch(() => setError('Impossible de charger votre tournée.'))
      .finally(() => setLoading(false))
  }, [user.userId])

  if (loading) return <LoadingSpinner message="Chargement de votre tournée..." />
  if (error) return <ErrorMessage message={error} />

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
        <h1 className="text-2xl font-bold text-gray-800">Bonjour, {user?.prenom || 'Livreur'} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Voici votre récapitulatif de tournée</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { key: 'ASSIGNEE', label: 'Assignées', icon: '📋', cls: 'bg-blue-50 border-blue-200 text-blue-700' },
          { key: 'ENLEVEE',  label: 'Enlevées',  icon: '📦', cls: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
          { key: 'EN_COURS', label: 'En cours',  icon: '🚚', cls: 'bg-orange-50 border-orange-200 text-orange-700' },
          { key: 'LIVREE',   label: 'Livrées',   icon: '✅', cls: 'bg-green-50 border-green-200 text-green-700' },
          { key: 'ECHEC',    label: 'Échecs',    icon: '❌', cls: 'bg-red-50 border-red-200 text-red-700' },
        ].map((s) => (
          <div key={s.key} className={`rounded-xl border p-4 text-center ${s.cls} shadow-sm`}>
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className="text-2xl font-bold">{counts[s.key]}</p>
            <p className="text-xs font-medium opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link to="/tournee" className="flex items-center gap-3 bg-blue-700 hover:bg-blue-800 rounded-xl p-5 text-white transition shadow-sm">
          <span className="text-3xl">🚚</span>
          <div>
            <p className="font-semibold text-lg">Ma tournée du jour</p>
            <p className="text-blue-200 text-sm">{tournee.filter(l => ['ASSIGNEE','ENLEVEE','EN_COURS'].includes(l.statut)).length} en attente</p>
          </div>
        </Link>
        <Link to="/historique" className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-400 hover:shadow transition">
          <span className="text-3xl">📜</span>
          <div>
            <p className="font-semibold text-lg text-gray-800">Historique</p>
            <p className="text-gray-400 text-sm">Toutes mes livraisons passées</p>
          </div>
        </Link>
      </div>
    </div>
  )
}

// ─── DASHBOARD CLIENT ─────────────────────────────────────────────────────────
function ClientDashboard() {
  const [colisList, setColisList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getMesColis()
      .then(res => setColisList(res.data || []))
      .catch(() => setError("Impossible de charger vos colis récents."))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner message="Chargement de votre espace..." />
  if (error) return <ErrorMessage message={error} />

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Suivi de vos colis 👋</h1>
          <p className="text-gray-500 text-sm mt-1">Consultez l'état de vos envois en temps réel</p>
        </div>
        <Link to="/colis/nouveau" className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
          Créer un envoi
        </Link>
      </div>

      {colisList.length === 0 ? (
        <div className="bg-white border rounded-xl p-12 text-center text-gray-500 shadow-sm">
          <p className="text-4xl mb-2">📦</p>
          <p className="font-medium">Aucune activité enregistrée sur votre compte.</p>
          <Link to="/colis/nouveau" className="text-sm text-blue-600 hover:underline mt-2 inline-block">Créer votre premier colis →</Link>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Aperçu de vos colis récents</h2>
            <Link to="/colis" className="text-sm font-semibold text-blue-600 hover:underline">Gérer tous mes colis &rarr;</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {colisList.slice(0, 6).map((colis) => (
              <ColisCard key={colis.id} colis={colis} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── EXPORT PRINCIPAL ─────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {user?.role === 'ADMIN' && <AdminDashboard />}
        {user?.role === 'LIVREUR' && <LivreurDashboard />}
        {user?.role === 'CLIENT' && <ClientDashboard />}
      </main>
    </div>
  )
}