import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LivreursPage from '../../pages/LivreursPage'
import * as livreurApi from '../../api/livreurApi'

vi.mock('../../api/livreurApi')

const mockLivreurs = [
  { id: 1, nom: 'Dupont', prenom: 'Jean', telephone: '+237600000001', vehicule: 'Moto', actif: true },
  { id: 2, nom: 'Martin', prenom: 'Paul', telephone: '+237600000002', vehicule: 'Camion', actif: false },
]

const renderPage = () => render(<MemoryRouter><LivreursPage /></MemoryRouter>)

describe('LivreursPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('affiche la liste des livreurs après chargement', async () => {
    livreurApi.getTousLivreurs.mockResolvedValue({ data: mockLivreurs })
    renderPage()
    await waitFor(() => {
      expect(screen.getByText(/Jean Dupont/)).toBeInTheDocument()
      expect(screen.getByText(/Paul Martin/)).toBeInTheDocument()
    })
  })

  it('affiche un spinner pendant le chargement', () => {
    livreurApi.getTousLivreurs.mockReturnValue(new Promise(() => {}))
    renderPage()
    expect(screen.getByText(/Chargement/i)).toBeInTheDocument()
  })

  it('affiche une erreur si l\'API échoue', async () => {
    livreurApi.getTousLivreurs.mockRejectedValue(new Error('err'))
    renderPage()
    await waitFor(() => expect(screen.getByText(/Impossible de charger/i)).toBeInTheDocument())
  })

  it('ouvre le modal de création en cliquant "Nouveau livreur"', async () => {
    livreurApi.getTousLivreurs.mockResolvedValue({ data: mockLivreurs })
    renderPage()
    await waitFor(() => screen.getByText(/Nouveau livreur/))
    fireEvent.click(screen.getByText(/Nouveau livreur/))
    expect(screen.getByText(/Nouveau livreur/i, { selector: 'h2' })).toBeInTheDocument()
  })

  it('soumet le formulaire de création avec les bons champs', async () => {
    livreurApi.getTousLivreurs.mockResolvedValue({ data: mockLivreurs })
    livreurApi.creerLivreur.mockResolvedValue({ data: { id: 3, nom: 'Ndi', prenom: 'Alice', actif: true } })
    renderPage()
    await waitFor(() => screen.getByText(/Nouveau livreur/))
    fireEvent.click(screen.getByText(/Nouveau livreur/))
    fireEvent.change(screen.getByPlaceholderText('Jean'), { target: { value: 'Alice' } })
    fireEvent.change(screen.getByPlaceholderText('Dupont'), { target: { value: 'Ndi' } })
    fireEvent.change(screen.getByPlaceholderText(/\+237/), { target: { value: '+237600000099' } })
    fireEvent.change(screen.getByPlaceholderText(/Moto/), { target: { value: 'Vélo' } })
    fireEvent.click(screen.getByRole('button', { name: /Créer/ }))
    await waitFor(() => expect(livreurApi.creerLivreur).toHaveBeenCalledWith({
      prenom: 'Alice', nom: 'Ndi', telephone: '+237600000099', vehicule: 'Vélo'
    }))
  })

  it('affiche une erreur si les champs du formulaire sont vides', async () => {
    livreurApi.getTousLivreurs.mockResolvedValue({ data: mockLivreurs })
    renderPage()
    await waitFor(() => screen.getByText(/Nouveau livreur/))
    fireEvent.click(screen.getByText(/Nouveau livreur/))
    fireEvent.click(screen.getByRole('button', { name: /Créer/ }))
    expect(screen.getByText(/requis/i)).toBeInTheDocument()
  })

  it('ouvre le modal de modification et pré-remplit les champs', async () => {
    livreurApi.getTousLivreurs.mockResolvedValue({ data: mockLivreurs })
    renderPage()
    await waitFor(() => screen.getAllByText(/Modifier/)[0])
    fireEvent.click(screen.getAllByText(/Modifier/)[0])
    expect(screen.getByDisplayValue('Jean')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Dupont')).toBeInTheDocument()
  })

  it('appelle toggleActifLivreur au clic sur Désactiver', async () => {
    livreurApi.getTousLivreurs.mockResolvedValue({ data: mockLivreurs })
    livreurApi.toggleActifLivreur.mockResolvedValue({ data: { ...mockLivreurs[0], actif: false } })
    renderPage()
    await waitFor(() => screen.getByText('Désactiver'))
    fireEvent.click(screen.getByText('Désactiver'))
    await waitFor(() => expect(livreurApi.toggleActifLivreur).toHaveBeenCalledWith(1))
  })
})
