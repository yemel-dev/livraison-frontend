import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../../auth/AuthContext'
import PageHeader from '../../components/PageHeader'
import RoleBadge from '../../components/RoleBadge'
import Button from '../../components/ui/Button'

const statCards = [
  { label: 'Total colis', value: '—', hint: 'Service colis', bg: 'bg-blue-50', icon: '📦' },
  { label: 'En cours', value: '—', hint: 'Service colis', bg: 'bg-yellow-50', icon: '🚚' },
  { label: 'Livrés', value: '—', hint: 'Service colis', bg: 'bg-green-50', icon: '✓' },
  { label: 'Échecs', value: '—', hint: 'Service colis', bg: 'bg-red-50', icon: '!' },
]

export default function ClientDashboard() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tableau de bord"
        description={`Bienvenue ${user?.firstName ?? ''}. Suivez vos colis en temps réel.`}
        action={<RoleBadge role={user?.role} />}
      />

      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border border-gray-200 p-5 shadow-sm ${card.bg}`}
          >
            <div className="flex items-start justify-between">
              <p className="text-sm font-medium text-gray-800">{card.label}</p>
              <span className="text-lg" aria-hidden>
                {card.icon}
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-gray-800">{card.value}</p>
            <p className="mt-1 text-xs text-blue-500">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50/50 p-6 text-center">
        <p className="text-sm text-gray-800">
          Les statistiques et la liste des colis seront disponibles lors de la connexion au{' '}
          <strong>service colis</strong>.
        </p>
        <Button
          variant="primary"
          className="mt-4"
          type="button"
          onClick={() => toast.info('Module colis — bientôt disponible.')}
        >
          Créer un nouveau colis
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800">Votre compte</h2>
        <p className="mt-1 text-sm text-blue-500">{user?.email}</p>
        <Link
          to="/profil"
          className="mt-4 inline-block text-sm font-medium text-blue-800 hover:underline"
        >
          Voir mon profil →
        </Link>
      </div>
    </div>
  )
}
