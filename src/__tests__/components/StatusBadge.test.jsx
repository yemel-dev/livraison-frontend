import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBadge from '../../components/StatusBadge'

describe('StatusBadge', () => {
  it('affiche "Assignée" pour ASSIGNEE', () => {
    render(<StatusBadge statut="ASSIGNEE" />)
    expect(screen.getByText('Assignée')).toBeInTheDocument()
  })
  it('affiche "Enlevée" pour ENLEVEE', () => {
    render(<StatusBadge statut="ENLEVEE" />)
    expect(screen.getByText('Enlevée')).toBeInTheDocument()
  })
  it('affiche "En cours" pour EN_COURS', () => {
    render(<StatusBadge statut="EN_COURS" />)
    expect(screen.getByText('En cours')).toBeInTheDocument()
  })
  it('affiche "Livrée" pour LIVREE', () => {
    render(<StatusBadge statut="LIVREE" />)
    expect(screen.getByText('Livrée')).toBeInTheDocument()
  })
  it('affiche "Échec" pour ECHEC', () => {
    render(<StatusBadge statut="ECHEC" />)
    expect(screen.getByText('Échec')).toBeInTheDocument()
  })
  it('affiche le statut brut pour une valeur inconnue', () => {
    render(<StatusBadge statut="INCONNU" />)
    expect(screen.getByText('INCONNU')).toBeInTheDocument()
  })
  it('applique bg-blue-100 pour ASSIGNEE', () => {
    const { container } = render(<StatusBadge statut="ASSIGNEE" />)
    expect(container.firstChild.className).toContain('bg-blue-100')
  })
  it('applique bg-red-100 pour ECHEC', () => {
    const { container } = render(<StatusBadge statut="ECHEC" />)
    expect(container.firstChild.className).toContain('bg-red-100')
  })
  it('applique bg-green-100 pour LIVREE', () => {
    const { container } = render(<StatusBadge statut="LIVREE" />)
    expect(container.firstChild.className).toContain('bg-green-100')
  })
  it('size="lg" applique des classes plus grandes', () => {
    const { container } = render(<StatusBadge statut="LIVREE" size="lg" />)
    expect(container.firstChild.className).toContain('text-sm')
  })
})
