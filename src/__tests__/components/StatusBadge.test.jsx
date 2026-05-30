import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBadge from '../../components/StatusBadge'

describe('Composant StatusBadge', () => {
  // Tests des statuts initiaux (HEAD)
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

  // Tests des statuts ajoutés par la feature colis-service
  it('affiche "En attente" pour EN_ATTENTE', () => {
    render(<StatusBadge statut="EN_ATTENTE" />)
    expect(screen.getByText('En attente')).toBeInTheDocument()
  })

  it('affiche "Livré" pour LIVRE', () => {
    render(<StatusBadge statut="LIVRE" />)
    expect(screen.getByText('Livré')).toBeInTheDocument()
  })

  it('applique les classes CSS correspondantes pour ECHEC_LIVRAISON', () => {
    const { container } = render(<StatusBadge statut="ECHEC_LIVRAISON" />)
    expect(screen.getByText('Échec livraison')).toBeInTheDocument()
    expect(container.firstChild).toHaveClass('bg-red-100')
    expect(container.firstChild).toHaveClass('text-red-800')
  })

  // Tests de fallback et de styles globaux
  it('affiche la valeur brute pour une valeur inconnue', () => {
    render(<StatusBadge statut="INCONNU" />)
    expect(screen.getByText('INCONNU')).toBeInTheDocument()
  })

  it('applique bg-blue-100 pour ASSIGNEE', () => {
    const { container } = render(<StatusBadge statut="ASSIGNEE" />)
    expect(container.firstChild.className).toContain('bg-blue-100')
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