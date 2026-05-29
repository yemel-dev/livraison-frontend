import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { NAV_LINKS_BY_ROLE } from '../constants/navLinks'
import { useAuth } from '../auth/AuthContext'
import LiveTrackLogo from './LiveTrackLogo'
import Button from './ui/Button'

function UserAvatar({ user }) {
  const initials = [user?.firstName?.[0], user?.lastName?.[0]]
    .filter(Boolean)
    .join('')
    .toUpperCase() || 'U'

  return (
    <Link
      to="/profil"
      className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-sm font-bold text-white ring-2 ring-white/30"
      title="Mon profil"
    >
      {initials}
    </Link>
  )
}

function NavLinks({ role, onNavigate, className = '' }) {
  const links = NAV_LINKS_BY_ROLE[role] ?? NAV_LINKS_BY_ROLE.CLIENT

  return (
    <nav className={`flex flex-col gap-1 md:flex-row md:items-center md:gap-1 ${className}`}>
      {links.map((item) =>
        item.comingSoon ? (
          <button
            key={item.to + item.label}
            type="button"
            onClick={() => {
              toast.info('Module bientôt disponible (service colis / livreur).')
              onNavigate?.()
            }}
            className="rounded-lg px-3 py-2 text-left text-sm font-medium text-white/80 hover:bg-blue-700 hover:text-white md:text-center"
          >
            {item.label}
          </button>
        ) : (
          <NavLink
            key={item.to + item.label}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium transition md:text-center ${
                isActive
                  ? 'bg-blue-700 text-white'
                  : 'text-white/90 hover:bg-blue-700 hover:text-white'
              }`
            }
          >
            {item.label}
          </NavLink>
        ),
      )}
    </nav>
  )
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    toast.info('Vous êtes déconnecté.')
    navigate('/login', { replace: true })
  }

  const closeMobile = () => setMobileOpen(false)

  return (
    <>
      <header className="sticky top-0 z-30 bg-blue-800 text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 hover:bg-blue-700 md:hidden"
              aria-label="Ouvrir le menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <LiveTrackLogo linkTo="/" light />
          </div>

          <div className="hidden flex-1 justify-center md:flex">
            <NavLinks role={user?.role} />
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 sm:flex">
              <UserAvatar user={user} />
              <span className="max-w-[140px] truncate text-sm font-medium">{user?.name}</span>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={handleLogout}
              className="hover:bg-red-600"
            >
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-gray-900/50"
            aria-label="Fermer"
            onClick={closeMobile}
          />
          <aside className="relative flex h-full w-72 flex-col bg-blue-800 text-white shadow-xl">
            <div className="flex items-center justify-between border-b border-blue-700 p-4">
              <LiveTrackLogo linkTo="/" light />
              <button type="button" onClick={closeMobile} className="rounded p-2 hover:bg-blue-700">
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <NavLinks role={user?.role} onNavigate={closeMobile} />
            </div>
            <div className="border-t border-blue-700 p-4">
              <div className="flex items-center gap-3">
                <UserAvatar user={user} />
                <div>
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-blue-200">{user?.email}</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
