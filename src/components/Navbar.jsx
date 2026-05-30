import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    if (logout) {
      logout()
    } else {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
    navigate('/login')
  }

  const getLinks = () => {
    if (!user) return []
    
    switch (user.role) {
      case 'ADMIN':
        return [
          { to: '/',                    label: '🏠 Dashboard' },
          { to: '/colis',               label: '📦 Tous les colis' },
          { to: '/livreurs',            label: '🧑‍💼 Livreurs' },
          { to: '/livraisons',          label: '📋 Livraisons' },
          { to: '/livraisons/assigner', label: '➕ Assigner' },
        ]
      case 'LIVREUR':
        return [
          { to: '/',           label: '🏠 Dashboard' },
          { to: '/tournee',    label: '🚚 Ma tournée' },
          { to: '/historique', label: '📜 Historique' },
        ]
      case 'CLIENT':
        return [
          { to: '/',              label: '🏠 Dashboard' },
          { to: '/colis',         label: '📦 Mes colis' },
          { to: '/colis/nouveau', label: '➕ Nouveau colis' },
        ]
      default:
        return [{ to: '/', label: '🏠 Dashboard' }]
    }
  }

  const links = getLinks()
  
  // Génération propre des initiales (Prénom + Nom si dispo, sinon les 2 premières lettres du nom)
  const initials = user
    ? `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? user.nom?.substring(0, 2) ?? '?'}`.toUpperCase()
    : '??'

  const activeClass = (path) =>
    pathname === path
      ? 'bg-blue-900 text-white font-semibold'
      : 'text-blue-100 hover:bg-blue-700 hover:text-white transition-colors'

  return (
    <nav className="bg-blue-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span className="font-bold text-xl tracking-tight">LiveTrack</span>
          </Link>

          {/* Liens Desktop */}
          <div className="hidden md:flex items-center gap-2">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className={`text-sm px-3 py-2 rounded-md ${activeClass(l.to)}`}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* Profil Desktop */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold border border-blue-400">
                {initials}
              </div>
              <span className="text-blue-50 text-sm">{user?.prenom} {user?.nom}</span>
              <span className="text-xs text-blue-300 bg-blue-700 px-2 py-0.5 rounded-full">{user?.role}</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium bg-blue-700 rounded-lg hover:bg-red-600 transition-colors"
            >
              Déconnexion
            </button>
          </div>

          {/* Burger Mobile */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-blue-200 hover:text-white hover:bg-blue-700 focus:outline-none"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen 
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Menu Mobile */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-blue-900 pb-4">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  pathname === l.to ? 'bg-blue-800 text-white' : 'text-blue-200 hover:bg-blue-700 hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="pt-4 pb-3 border-t border-blue-800 px-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-bold">
                {initials}
              </div>
              <div>
                <div className="text-base font-medium text-white">{user?.prenom} {user?.nom}</div>
                <div className="text-sm font-medium text-blue-300">{user?.role}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-200 hover:text-white hover:bg-red-600 transition-colors"
            >
              Déconnexion
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}