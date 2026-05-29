import { toast } from 'react-toastify'
import { useAuth } from '../../auth/AuthContext'
import PageHeader from '../../components/PageHeader'
import RoleBadge from '../../components/RoleBadge'
import Button from '../../components/ui/Button'

export default function LivreurDashboard() {
  const { user } = useAuth()

  const total = 0
  const livrees = 0
  const enCours = 0
  const echecs = 0
  const progress = total > 0 ? Math.round((livrees / total) * 100) : 0

  return (
    <div className="space-y-8">
      <PageHeader
        title="Ma journée"
        description={`Bonjour ${user?.firstName ?? 'livreur'}. Interface terrain optimisée mobile.`}
        action={<RoleBadge role={user?.role} />}
      />

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-800">{total}</p>
            <p className="text-xs text-gray-500">Total</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{livrees}</p>
            <p className="text-xs text-gray-500">Livrées</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-500">{enCours}</p>
            <p className="text-xs text-gray-500">En cours</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{echecs}</p>
            <p className="text-xs text-gray-500">Échecs</p>
          </div>
        </div>
        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm text-gray-800">
            <span>Progression</span>
            <span>
              {livrees}/{total} livraisons
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-green-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <Button
        variant="primary"
        size="lg"
        className="w-full sm:w-auto"
        onClick={() => toast.info('Module tournée — service livreur à connecter.')}
      >
        Voir ma tournée
      </Button>

      <p className="text-sm text-blue-500">
        Données en direct après connexion au service livreur (port 8083).
      </p>
    </div>
  )
}
