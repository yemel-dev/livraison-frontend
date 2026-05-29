import { useAuth } from '../../auth/AuthContext'
import PageHeader from '../../components/PageHeader'
import RoleBadge from '../../components/RoleBadge'

const statCards = [
  { label: 'Total colis', value: '—', bg: 'bg-blue-50' },
  { label: 'Livrés aujourd\'hui', value: '—', bg: 'bg-green-50' },
  { label: 'Livreurs actifs', value: '—', bg: 'bg-yellow-50' },
  { label: 'Taux de succès', value: '—', bg: 'bg-gray-50' },
]

export default function AdminDashboard() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <PageHeader
        title="Administration"
        description={`Bonjour ${user?.firstName ?? ''}. Vue globale de la plateforme LiveTrack.`}
        action={<RoleBadge role={user?.role} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border border-gray-200 p-5 shadow-sm ${card.bg}`}
          >
            <p className="text-sm font-medium text-gray-800">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-gray-800">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800">Derniers colis</h2>
          <p className="mt-4 text-sm text-gray-500">
            Tableau disponible après connexion aux services colis et livreur.
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800">Livreurs actifs</h2>
          <p className="mt-4 text-sm text-gray-500">
            Monitoring livreurs — module à venir.
          </p>
        </div>
      </div>
    </div>
  )
}
