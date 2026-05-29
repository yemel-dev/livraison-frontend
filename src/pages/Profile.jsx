import { useAuth } from '../auth/AuthContext'
import PageHeader from '../components/PageHeader'
import RoleBadge from '../components/RoleBadge'
import { ROLE_LABELS } from '../constants/roles'

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-800">{value || '—'}</span>
    </div>
  )
}

export default function Profile() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <PageHeader
        title="Mon profil"
        description="Informations de votre compte (user-service)."
      />

      <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-3 border-b border-gray-100 pb-6 sm:flex-row sm:items-start">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-800 text-2xl font-bold text-white">
            {user?.firstName?.[0]?.toUpperCase() ?? 'U'}
          </span>
          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
            <p className="text-blue-500">{user?.email}</p>
            <div className="mt-2 flex justify-center sm:justify-start">
              <RoleBadge role={user?.role} />
            </div>
          </div>
        </div>

        <InfoRow label="Identifiant" value={user?.id} />
        <InfoRow label="Prénom" value={user?.firstName} />
        <InfoRow label="Nom" value={user?.lastName} />
        <InfoRow label="Email" value={user?.email} />
        <InfoRow label="Rôle" value={ROLE_LABELS[user?.role] ?? user?.role} />
      </div>
    </div>
  )
}
