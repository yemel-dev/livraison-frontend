import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import ColisCard from '../../components/ColisCard'

const baseLivraison = {
  id: 1,
  numeroSuivi: 'TRK-2024-001',
  livreurNom: 'Jean Dupont',
  statut: 'ASSIGNEE',
  dateAssignation: '2024-01-15T10:00:00',
  dateLivraison: null,
  motifEchec: null,
}

const mockColis = {
  id: 1,
  numeroSuivi: 'TRK-123456',
  destinataireNom: 'Jean Dupont',
  destinataireAdresse: '123 Rue de Paris',
  poids: 4.5,
  statut: 'EN_ATTENTE',
  dateCreation: '2026-05-29T10:00:00.000Z',
  optionService: 'STANDARD'
}

describe('ColisCard - Fonctionnalités Livraison (HEAD)', () => {
  it('affiche le numéro de suivi', () => {
    render(<ColisCard livraison={baseLivraison} />)
    expect(screen.getByText('TRK-2024-001')).toBeInTheDocument()
  })

  it('affiche le nom du livreur', () => {
    render(<ColisCard livraison={baseLivraison} />)
    expect(screen.getByText(/Jean Dupont/)).toBeInTheDocument()
  })

  it('affiche le badge de statut', () => {
    render(<ColisCard livraison={baseLivraison} />)
    expect(screen.getByText('Assignée')).toBeInTheDocument()
  })

  it('affiche le bouton "Prendre en charge" pour statut ASSIGNEE', () => {
    const onAction = vi.fn()
    render(<ColisCard livraison={baseLivraison} onAction={onAction} />)
    expect(screen.getByText(/Prendre en charge/)).toBeInTheDocument()
  })

  it('clique "Prendre en charge" appelle onAction(scanner, id)', () => {
    const onAction = vi.fn()
    render(<ColisCard livraison={baseLivraison} onAction={onAction} />)
    fireEvent.click(screen.getByText(/Prendre en charge/))
    expect(onAction).toHaveBeenCalledWith('scanner', 1)
  })

  it('affiche "Mettre en transit" pour statut ENLEVEE', () => {
    const onAction = vi.fn()
    render(<ColisCard livraison={{ ...baseLivraison, statut: 'ENLEVEE' }} onAction={onAction} />)
    expect(screen.getByText(/Mettre en transit/)).toBeInTheDocument()
  })

  it('affiche "Confirmer" et "Échec" pour statut EN_COURS', () => {
    const onAction = vi.fn()
    render(<ColisCard livraison={{ ...baseLivraison, statut: 'EN_COURS' }} onAction={onAction} />)
    expect(screen.getByText(/Confirmer/)).toBeInTheDocument()
    expect(screen.getByText(/Échec/)).toBeInTheDocument()
  })

  it('clique "Échec" appelle onAction(echec, id)', () => {
    const onAction = vi.fn()
    render(<ColisCard livraison={{ ...baseLivraison, statut: 'EN_COURS' }} onAction={onAction} />)
    fireEvent.click(screen.getByText(/Échec/))
    expect(onAction).toHaveBeenCalledWith('echec', 1)
  })

  it('affiche "Terminée" pour statut LIVREE sans actions', () => {
    const onAction = vi.fn()
    render(<ColisCard livraison={{ ...baseLivraison, statut: 'LIVREE' }} onAction={onAction} />)
    expect(screen.getByText(/Terminée/)).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it("affiche le motif d'échec si présent", () => {
    render(<ColisCard livraison={{ ...baseLivraison, statut: 'ECHEC', motifEchec: 'Absent' }} />)
    expect(screen.getByText(/Absent/)).toBeInTheDocument()
  })

  it("désactive les boutons si loadingId correspond à l'id", () => {
    const onAction = vi.fn()
    render(<ColisCard livraison={baseLivraison} onAction={onAction} loadingId={1} />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it("n'affiche pas de boutons si onAction est absent", () => {
    render(<ColisCard livraison={baseLivraison} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('ColisCard - Fonctionnalités Catalogue Colis (colis-service)', () => {
  it('affiche correctement les informations principales du colis', () => {
    render(
      <BrowserRouter>
        <ColisCard colis={mockColis} />
      </BrowserRouter>
    )

    expect(screen.getByText('TRK-123456')).toBeInTheDocument()
    expect(screen.getByText(/Jean Dupont/)).toBeInTheDocument()
    expect(screen.getByText(/123 Rue de Paris/)).toBeInTheDocument()
    expect(screen.getByText(/4.5 kg/)).toBeInTheDocument()
    expect(screen.getByText('En attente')).toBeInTheDocument()
  })

  it('génère un lien de redirection correct vers les détails du colis', () => {
    render(
      <BrowserRouter>
        <ColisCard colis={mockColis} />
      </BrowserRouter>
    )

    const linkElement = screen.getByRole('link', { name: /Voir détails/i })
    expect(linkElement).toBeInTheDocument()
    expect(linkElement.getAttribute('href')).toBe('/colis/1')
  })
})