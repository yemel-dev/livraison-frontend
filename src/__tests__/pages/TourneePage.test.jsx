import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TourneePage from '../../pages/TourneePage'
import * as livreurApi from '../../api/livreurApi'

vi.mock('../../api/livreurApi')
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 5, role: 'LIVREUR', prenom: 'Jean', nom: 'D' } }),
}))

const mockLivraisons = [
  { id: 1, numeroSuivi: 'TRK-001', statut: 'ASSIGNEE',  dateAssignation: '2024-01-15T10:00:00', livreurNom: 'Jean D' },
  { id: 2, numeroSuivi: 'TRK-002', statut: 'ENLEVEE',   dateAssignation: '2024-01-15T09:00:00', livreurNom: 'Jean D' },
  { id: 3, numeroSuivi: 'TRK-003', statut: 'EN_COURS',  dateAssignation: '2024-01-15T08:00:00', livreurNom: 'Jean D' },
  { id: 4, numeroSuivi: 'TRK-004', statut: 'LIVREE',    dateAssignation: '2024-01-15T07:00:00', livreurNom: 'Jean D', dateLivraison: '2024-01-15T12:00:00' },
]

const renderTournee = () =>
  render(<MemoryRouter><TourneePage /></MemoryRouter>)

describe('TourneePage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('affiche le titre "Ma tournée du jour"', async () => {
    livreurApi.getMaTournee.mockResolvedValue({ data: mockLivraisons })
    renderTournee()
    await waitFor(() => expect(screen.getByText(/Ma tournée du jour/i)).toBeInTheDocument())
  })

  it('affiche les 4 livraisons', async () => {
    livreurApi.getMaTournee.mockResolvedValue({ data: mockLivraisons })
    renderTournee()
    await waitFor(() => {
      expect(screen.getByText('TRK-001')).toBeInTheDocument()
      expect(screen.getByText('TRK-002')).toBeInTheDocument()
      expect(screen.getByText('TRK-003')).toBeInTheDocument()
      expect(screen.getByText('TRK-004')).toBeInTheDocument()
    })
  })

  it('affiche un message si la tournée est vide', async () => {
    livreurApi.getMaTournee.mockResolvedValue({ data: [] })
    renderTournee()
    await waitFor(() => expect(screen.getByText(/Aucune livraison/i)).toBeInTheDocument())
  })

  it('affiche une erreur si l\'API échoue', async () => {
    livreurApi.getMaTournee.mockRejectedValue(new Error('Network Error'))
    renderTournee()
    await waitFor(() => expect(screen.getByText(/Impossible de charger/i)).toBeInTheDocument())
  })

  it('clique "Prendre en charge" appelle scannerPriseEnCharge', async () => {
    livreurApi.getMaTournee.mockResolvedValue({ data: mockLivraisons })
    livreurApi.scannerPriseEnCharge.mockResolvedValue({ data: { ...mockLivraisons[0], statut: 'ENLEVEE' } })
    renderTournee()
    await waitFor(() => screen.getByText(/Prendre en charge/))
    fireEvent.click(screen.getByText(/Prendre en charge/))
    await waitFor(() => expect(livreurApi.scannerPriseEnCharge).toHaveBeenCalledWith(1, 5))
  })

  it('filtre par statut ENLEVEE', async () => {
    livreurApi.getMaTournee.mockResolvedValue({ data: mockLivraisons })
    renderTournee()
    await waitFor(() => screen.getByText('TRK-001'))
    fireEvent.click(screen.getByText(/Enlevées/))
    expect(screen.queryByText('TRK-001')).toBeNull()
    expect(screen.getByText('TRK-002')).toBeInTheDocument()
  })

  it('ouvre le modal Échec et soumet le motif', async () => {
    livreurApi.getMaTournee.mockResolvedValue({ data: mockLivraisons })
    livreurApi.enregistrerEchec.mockResolvedValue({ data: { statut: 'ECHEC' } })
    renderTournee()
    await waitFor(() => screen.getAllByText(/Échec/)[0])
    // Trouver le bouton Échec de la livraison EN_COURS
    const echecBtns = screen.getAllByText(/❌ Échec/)
    fireEvent.click(echecBtns[0])
    await waitFor(() => expect(screen.getByText(/Signaler un échec/)).toBeInTheDocument())
    fireEvent.change(screen.getByPlaceholderText(/Destinataire absent/), { target: { value: 'Absent' } })
    fireEvent.click(screen.getByText(/Confirmer l'échec/))
    await waitFor(() => expect(livreurApi.enregistrerEchec).toHaveBeenCalledWith(3, 5, 'Absent'))
  })

  it('le modal Échec exige un motif non vide', async () => {
    livreurApi.getMaTournee.mockResolvedValue({ data: mockLivraisons })
    renderTournee()
    await waitFor(() => screen.getAllByText(/❌ Échec/)[0])
    fireEvent.click(screen.getAllByText(/❌ Échec/)[0])
    await waitFor(() => screen.getByText(/Confirmer l'échec/))
    fireEvent.click(screen.getByText(/Confirmer l'échec/))
    expect(screen.getByText(/motif est requis/i)).toBeInTheDocument()
  })
})
