import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const active = (p) =>
    pathname === p
      ? 'text-white font-semibold underline underline-offset-4'
      : 'text-blue-200 hover:text-white transition-colors'

  const links = () => {
    if (!user) return []
    if (user.role === 'ADMIN') return [
      { to: '/',                   label: '🏠 Dashboard' },
      { to: '/livreurs',           label: '🧑‍💼 Livreurs' },
      { to: '/livraisons',         label: '📋 Livraisons' },
      { to: '/livraisons/assigner', label: '➕ Assigner' },
    ]
    if (user.role === 'LIVREUR') return [
      { to: '/',           label: '🏠 Dashboard' },
      { to: '/tournee',    label: '🚚 Ma tournée' },
      { to: '/historique', label: '📜 Historique' },
    ]
    return [{ to: '/', label: '🏠 Dashboard' }]
  }

  const initiales = user
    ? `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase()
    : '?'

  return (
    <nav className="bg-blue-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">📦</span>
            <span className="text-white font-bold text-xl">LiveTrack</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6">
            {links().map((l) => (
              <Link key={l.to} to={l.to} className={`text-sm ${active(l.to)}`}>{l.label}</Link>
            ))}
          </div>

          {/* User info + logout */}
          <div className="hidden md:flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
              {initiales}
            </span>
            <span className="text-blue-100 text-sm">{user?.prenom} {user?.nom}</span>
            <span className="text-xs text-blue-300 bg-blue-700 px-2 py-0.5 rounded-full">{user?.role}</span>
            <button
              onClick={logout}
              className="ml-2 px-3 py-1.5 text-sm text-white border border-blue-500 rounded-lg hover:bg-red-600 hover:border-red-600 transition-colors"
            >
              Déconnexion
            </button>
          </div>

          {/* Mobile burger */}
          <button className="md:hidden text-white p-2" onClick={() => setOpen(!open)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-blue-900 px-4 pb-4 pt-2 space-y-2">
          {links().map((l) => (
            <Link key={l.to} to={l.to} className="block text-blue-100 hover:text-white py-1 text-sm" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <hr className="border-blue-700 my-2"/>
          <div className="flex justify-between items-center">
            <span className="text-blue-200 text-sm">{user?.prenom} ({user?.role})</span>
            <button onClick={logout} className="text-red-300 hover:text-red-100 text-sm">Déconnexion</button>
          </div>
        </div>
      )}
    </nav>
  )
}
