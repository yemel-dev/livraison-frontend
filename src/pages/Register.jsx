import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { parseApiError } from '../api/parseApiError'
import PasswordField from '../components/PasswordField'
import PasswordStrength from '../components/PasswordStrength'
import AuthCard from '../components/ui/AuthCard'
import Button from '../components/ui/Button'
import FormField from '../components/ui/FormField'
import * as authService from '../services/authService'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFieldErrors({})

    const errors = {}
    if (!firstName.trim()) errors.firstName = 'Prénom requis.'
    if (!lastName.trim()) errors.lastName = 'Nom requis.'
    if (!email.trim()) errors.email = 'Email requis.'
    else if (!EMAIL_REGEX.test(email)) errors.email = 'Format email invalide.'
    if (!password) errors.password = 'Mot de passe requis.'
    else if (password.length < 8) errors.password = 'Minimum 8 caractères.'
    if (!confirmPassword) errors.confirmPassword = 'Confirmation requise.'
    else if (password !== confirmPassword) {
      errors.confirmPassword = 'Les mots de passe ne correspondent pas.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      toast.error('Veuillez corriger les champs.')
      return
    }

    setIsSubmitting(true)

    try {
      await authService.register({
        firstName,
        lastName,
        email,
        password,
        role: 'CLIENT',
      })

      toast.success('Compte créé avec succès !')
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (error) {
      const { message, fieldErrors: apiFieldErrors } = parseApiError(error)
      setFieldErrors(apiFieldErrors)

      if (error.response?.status === 409) {
        setFieldErrors((prev) => ({ ...prev, email: 'Cet email est déjà utilisé.' }))
        toast.error('Cet email est déjà utilisé.')
      } else {
        toast.error(message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      footer={
        <>
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-medium text-blue-500 hover:text-blue-800">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            id="firstName"
            label="Prénom"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Marie"
            error={fieldErrors.firstName}
            disabled={isSubmitting}
          />
          <FormField
            id="lastName"
            label="Nom"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Dupont"
            error={fieldErrors.lastName}
            disabled={isSubmitting}
          />
        </div>
        <FormField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="votre@email.com"
          error={fieldErrors.email}
          disabled={isSubmitting}
        />
        <div>
          <PasswordField
            id="password"
            label="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            disabled={isSubmitting}
          />
          <PasswordStrength password={password} />
        </div>
        <PasswordField
          id="confirmPassword"
          label="Confirmer le mot de passe"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={fieldErrors.confirmPassword}
          disabled={isSubmitting}
        />
        <Button
          type="submit"
          variant="success"
          className="w-full"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Création...' : 'Créer mon compte'}
        </Button>
      </form>
    </AuthCard>
  )
}
