import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ColisDetailPage from '../../pages/ColisDetailPage'
import * as livreurApi from '../../api/livreurApi'

vi.mock('../../api/livreurApi')

const renderWithId = (id = '10') =>
  render(
    <MemoryRouter initialEntries={[`/livraisons/${id}`]}>
      <Routes>
        <Route path="/livraisons/:id" element={<ColisDetailPage />} />
      </Routes>
    </MemoryRouter>
  )

describe('ColisDetailPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('affiche le numéro de suivi et le statut', async () => {
  livreurApi.getLivraison.mockResolvedValue({
    data: { id: 10, numeroSuivi: 'TRK-2024-XYZ', livreurNom: 'Jean Dupont', statut: 'EN_COURS', dateAssignation: '2024-01-15T08:00:00' }
  })
  renderWithId('10')
  await waitFor(() => {
    expect(screen.getByText('TRK-2024-XYZ')).toBeInTheDocument()
    expect(screen.getAllByText('En cours').length).toBeGreaterThan(0)  // ← corrigé
  })
})

  it('affiche le nom du livreur', async () => {
    livreurApi.getLivraison.mockResolvedValue({
      data: { id: 10, numeroSuivi: 'TRK-001', livreurNom: 'Paul Martin', statut: 'LIVREE', dateAssignation: '2024-01-15T08:00:00' }
    })
    renderWithId('10')
    await waitFor(() => expect(screen.getByText(/Paul Martin/)).toBeInTheDocument())
  })

  it('affiche la timeline de progression pour une livraison non terminée', async () => {
    livreurApi.getLivraison.mockResolvedValue({
      data: { id: 10, numeroSuivi: 'TRK-001', livreurNom: 'Jean D', statut: 'ENLEVEE', dateAssignation: '2024-01-15T08:00:00' }
    })
    renderWithId('10')
    await waitFor(() => {
      expect(screen.getAllByText('Assignée').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Enlevée').length).toBeGreaterThan(0)
      expect(screen.getAllByText('En cours').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Livrée').length).toBeGreaterThan(0)
    })
  })

  it('affiche le bloc ÉCHEC avec le motif si statut ECHEC', async () => {
    livreurApi.getLivraison.mockResolvedValue({
      data: { id: 10, numeroSuivi: 'TRK-001', livreurNom: 'Jean D', statut: 'ECHEC', dateAssignation: '2024-01-15T08:00:00', motifEchec: 'Destinataire absent' }
    })
    renderWithId('10')
    await waitFor(() => {
      expect(screen.getByText(/Livraison en échec/i)).toBeInTheDocument()
      expect(screen.getAllByText(/Destinataire absent/).length).toBeGreaterThan(0)
    })
  })

  it('affiche une erreur si la livraison est introuvable', async () => {
    livreurApi.getLivraison.mockRejectedValue({ response: { status: 404 } })
    renderWithId('999')
    await waitFor(() => expect(screen.getByText(/introuvable/i)).toBeInTheDocument())
  })

  it('appelle getLivraison avec le bon ID depuis l\'URL', async () => {
    livreurApi.getLivraison.mockResolvedValue({
      data: { id: 42, numeroSuivi: 'TRK-042', livreurNom: 'X', statut: 'ASSIGNEE', dateAssignation: '2024-01-15T08:00:00' }
    })
    renderWithId('42')
    await waitFor(() => expect(livreurApi.getLivraison).toHaveBeenCalledWith('42'))
  })
})
