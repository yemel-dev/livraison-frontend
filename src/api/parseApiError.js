/**
 * Normalizes Spring Boot error responses:
 * - Validation: { fieldName: "message", ... }
 * - Runtime: plain string body
 * - Gateway ErrorResponse: { message: "..." }
 */
export function parseApiError(error) {
  const fieldErrors = {}
  let message = 'Une erreur inattendue est survenue.'

  if (!error?.response) {
    message = error?.message || 'Impossible de joindre le serveur. Vérifiez que l\'API est démarrée.'
    return { message, fieldErrors }
  }

  const { data, status } = error.response

  if (typeof data === 'string' && data.trim()) {
    message = data
    return { message, fieldErrors }
  }

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string') {
      message = data.message
    }

    const validationMap = data.errors ?? data.fieldErrors ?? data

    if (validationMap && typeof validationMap === 'object' && !Array.isArray(validationMap)) {
      const skipKeys = new Set(['message', 'timestamp', 'status', 'error', 'path'])

      for (const [key, value] of Object.entries(validationMap)) {
        if (skipKeys.has(key)) continue
        if (typeof value === 'string') {
          fieldErrors[key] = value
        }
      }
    }

    if (Object.keys(fieldErrors).length > 0 && message === 'Une erreur inattendue est survenue.') {
      message = 'Veuillez corriger les erreurs ci-dessous.'
    }
  }

  if (status === 401) {
    message = message || 'Email ou mot de passe incorrect.'
  }

  if (status === 409) {
    message = 'Cet email est déjà utilisé.'
    fieldErrors.email = fieldErrors.email || message
  }

  return { message, fieldErrors }
}
