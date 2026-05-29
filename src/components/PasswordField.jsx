import { useState } from 'react'

export default function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder = '••••••••',
  error,
  disabled = false,
}) {
  const [visible, setVisible] = useState(false)
  const hasError = Boolean(error)
  const errorMessage = typeof error === 'string' && error.trim() ? error : null

  const inputClass = `w-full rounded-lg border px-3 py-2.5 pr-20 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/20'
  }`

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-800">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-blue-500 hover:text-blue-800"
          tabIndex={-1}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {visible ? 'Masquer' : 'Afficher'}
        </button>
      </div>
      {errorMessage && <p className="mt-1.5 text-sm text-red-600">{errorMessage}</p>}
    </div>
  )
}
