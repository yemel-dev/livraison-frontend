export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: 'bg-gray-200' }

  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 2) {
    return { score: 1, label: 'Faible', color: 'bg-red-600', width: '33%' }
  }
  if (score <= 3) {
    return { score: 2, label: 'Moyen', color: 'bg-yellow-500', width: '66%' }
  }
  return { score: 3, label: 'Fort', color: 'bg-green-600', width: '100%' }
}

export default function PasswordStrength({ password }) {
  const strength = getPasswordStrength(password)

  if (!password) return null

  return (
    <div className="mt-2">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full rounded-full transition-all ${strength.color}`}
          style={{ width: strength.width }}
        />
      </div>
      <p className="mt-1 text-xs text-gray-500">
        Force du mot de passe : <span className="font-medium text-gray-800">{strength.label}</span>
      </p>
    </div>
  )
}
