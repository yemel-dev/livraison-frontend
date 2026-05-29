import { Outlet } from 'react-router-dom'

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-blue-900 to-blue-600">
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <Outlet />
      </div>
      <footer className="py-4 text-center text-xs text-blue-100">
        © {new Date().getFullYear()} LiveTrack — Plateforme de suivi
      </footer>
    </div>
  )
}
