import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { parseApiError } from '../api/parseApiError'
import { useAuth } from '../auth/AuthContext'
import PasswordField from '../components/PasswordField'
import AuthCard from '../components/ui/AuthCard'
import Button from '../components/ui/Button'
import FormField from '../components/ui/FormField'
import * as authService from '../services/authService'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setSession } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const from = location.state?.from?.pathname || '/'

  useEffect(() => {
    if (location.state?.registered) {
      toast.success('Compte créé ! Vous pouvez vous connecter.')
    }
  }, [location.state?.registered])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFieldErrors({})
    setAuthError('')

    const errors = {}
    if (!email.trim()) errors.email = 'Email requis.'
    else if (!EMAIL_REGEX.test(email)) errors.email = 'Format email invalide.'
    if (!password) errors.password = 'Mot de passe requis.'
    else if (password.length < 6) errors.password = 'Minimum 6 caractères.'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      toast.error('Veuillez corriger les champs.')
      return
    }

    setIsSubmitting(true)

    try {
      const jwt = await authService.login({ email, password })
      localStorage.setItem('token', jwt)

      const user = await authService.getCurrentUser()
      setSession(jwt, user)

      toast.success('Connexion réussie !')
      navigate(from, { replace: true })
    } catch (error) {
      const { message, fieldErrors: apiFieldErrors } = parseApiError(error)
      setFieldErrors(apiFieldErrors)

      if (error.response?.status === 401) {
        setAuthError('Email ou mot de passe incorrect.')
        setFieldErrors({ email: 'invalid', password: 'invalid' })
        toast.error('Email ou mot de passe incorrect.')
      } else if (!error.response) {
        toast.error('Impossible de joindre le serveur.')
      } else {
        toast.error(message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const invalidCreds = fieldErrors.email === 'invalid'

  return (
    <AuthCard
      footer={
        <>
          Pas encore inscrit ?{' '}
          <Link to="/register" className="font-medium text-blue-500 hover:text-blue-800">
            Créer un compte
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="votre@email.com"
          error={invalidCreds ? true : fieldErrors.email}
          disabled={isSubmitting}
        />
        <PasswordField
          id="password"
          label="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={invalidCreds ? true : fieldErrors.password}
          disabled={isSubmitting}
        />
        {authError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{authError}</p>
        )}
        <Button type="submit" className="w-full" loading={isSubmitting} disabled={isSubmitting}>
          {isSubmitting ? 'Connexion...' : 'Se connecter'}
        </Button>
      </form>
    </AuthCard>
  )
}
