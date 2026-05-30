import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ColisCreatePage from '../../pages/ColisCreatePage'
import * as livreurApi from '../../api/livreurApi'

vi.mock('../../api/livreurApi')
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

const mockLivreurs = [
  { id: 1, nom: 'Dupont', prenom: 'Jean', vehicule: 'Moto', actif: true },
  { id: 2, nom: 'Martin', prenom: 'Paul', vehicule: 'Camion', actif: true },
]

const renderPage = () => render(<MemoryRouter><ColisCreatePage /></MemoryRouter>)

describe('ColisCreatePage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('affiche le formulaire d\'assignation après chargement', async () => {
    livreurApi.getLivreursActifs.mockResolvedValue({ data: mockLivreurs })
    renderPage()
    await waitFor(() => expect(screen.getByText(/Assigner un colis/i)).toBeInTheDocument())
    expect(screen.getByPlaceholderText(/TRK-/i)).toBeInTheDocument()
  })

  it('affiche les livreurs actifs dans le select', async () => {
    livreurApi.getLivreursActifs.mockResolvedValue({ data: mockLivreurs })
    renderPage()
    await waitFor(() => {
      expect(screen.getByText(/Jean Dupont/)).toBeInTheDocument()
      expect(screen.getByText(/Paul Martin/)).toBeInTheDocument()
    })
  })

  it('affiche une erreur si les champs sont vides à la soumission', async () => {
    livreurApi.getLivreursActifs.mockResolvedValue({ data: mockLivreurs })
    renderPage()
    await waitFor(() => screen.getByText(/Assigner le colis/i))
    fireEvent.click(screen.getByText(/Assigner le colis/i))
    expect(screen.getByText(/requis/i)).toBeInTheDocument()
  })

  it('soumet le formulaire et appelle assignerColis avec les bons paramètres', async () => {
    livreurApi.getLivreursActifs.mockResolvedValue({ data: mockLivreurs })
    livreurApi.assignerColis.mockResolvedValue({ data: { id: 10, statut: 'ASSIGNEE' } })
    renderPage()
    await waitFor(() => screen.getByPlaceholderText(/TRK-/i))
    fireEvent.change(screen.getByPlaceholderText(/TRK-/i), { target: { value: 'TRK-2024-001' } })
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } })
    fireEvent.click(screen.getByText(/Assigner le colis/i))
    await waitFor(() =>
      expect(livreurApi.assignerColis).toHaveBeenCalledWith({ numeroSuivi: 'TRK-2024-001', livreurId: 1 })
    )
  })

  it('affiche le message de succès après assignation', async () => {
    livreurApi.getLivreursActifs.mockResolvedValue({ data: mockLivreurs })
    livreurApi.assignerColis.mockResolvedValue({ data: { id: 10, statut: 'ASSIGNEE' } })
    renderPage()
    await waitFor(() => screen.getByPlaceholderText(/TRK-/i))
    fireEvent.change(screen.getByPlaceholderText(/TRK-/i), { target: { value: 'TRK-001' } })
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } })
    fireEvent.click(screen.getByText(/Assigner le colis/i))
    await waitFor(() => expect(screen.getByText(/succès/i)).toBeInTheDocument())
  })

  it('affiche une erreur si l\'API assignerColis échoue', async () => {
    livreurApi.getLivreursActifs.mockResolvedValue({ data: mockLivreurs })
    livreurApi.assignerColis.mockRejectedValue({ response: { data: { message: 'Numéro de suivi introuvable' } } })
    renderPage()
    await waitFor(() => screen.getByPlaceholderText(/TRK-/i))
    fireEvent.change(screen.getByPlaceholderText(/TRK-/i), { target: { value: 'TRK-INVALID' } })
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } })
    fireEvent.click(screen.getByText(/Assigner le colis/i))
    await waitFor(() => expect(screen.getByText(/introuvable/i)).toBeInTheDocument())
  })

  it('désactive le bouton si aucun livreur actif disponible', async () => {
    livreurApi.getLivreursActifs.mockResolvedValue({ data: [] })
    renderPage()
    await waitFor(() => screen.getByText(/Assigner le colis/i))
    expect(screen.getByText(/Assigner le colis/i).closest('button')).toBeDisabled()
    expect(screen.getByText(/Aucun livreur actif/i)).toBeInTheDocument()
  })

  it('le bouton Annuler navigue vers /livraisons', async () => {
    livreurApi.getLivreursActifs.mockResolvedValue({ data: mockLivreurs })
    renderPage()
    await waitFor(() => screen.getByText(/Annuler/))
    fireEvent.click(screen.getByText(/Annuler/))
    expect(mockNavigate).toHaveBeenCalledWith('/livraisons')
  })
})
