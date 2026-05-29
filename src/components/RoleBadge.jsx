import { ROLE_LABELS, ROLE_STYLES } from '../constants/roles'

export default function RoleBadge({ role }) {
  if (!role) return null

  const style = ROLE_STYLES[role] ?? 'bg-slate-50 text-slate-700 ring-slate-600/20'

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {ROLE_LABELS[role] ?? role}
    </span>
  )
}
