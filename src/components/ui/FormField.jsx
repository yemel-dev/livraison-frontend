export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  as = 'input',
  children,
}) {
  const hasError = Boolean(error)
  const errorMessage = typeof error === 'string' && error.trim() ? error : null

  const inputClass = `w-full rounded-lg border px-3 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/20'
  }`

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-800">
        {label}
      </label>
      {as === 'select' ? (
        <select
          id={id}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={inputClass}
        >
          {children}
        </select>
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={inputClass}
        />
      )}
      {errorMessage && <p className="mt-1.5 text-sm text-red-600">{errorMessage}</p>}
    </div>
  )
}
