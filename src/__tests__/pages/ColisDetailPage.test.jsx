import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ColisDetailPage from '../../pages/ColisDetailPage'
import * as colisApi from '../../api/colisApi' 
import { AuthProvider } from '../../context/AuthContext'

vi.mock('../../api/colisApi')

const renderWithId = (id = '10') => {
  localStorage.setItem('token', 'fake-token')
  localStorage.setItem('user', JSON.stringify({ userId: '123', nom: 'Doe', prenom: 'John', role: 'ADMIN' }))

  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[`/colis/${id}`]}>
        <Routes>
          <Route path="/colis/:id" element={<ColisDetailPage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  )
}

describe('ColisDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('affiche le numéro de suivi et le statut', async () => {
    colisApi.getColisDetail.mockResolvedValue({
      data: { id: 10, numeroSuivi: 'TRK-2024-XYZ', livreurNom: 'Jean Dupont', statut: 'EN_TRANSIT', dateCreation: '2024-01-15T08:00:00' }
    })
    
    renderWithId('10')
    
    await waitFor(() => {
      expect(screen.getByText('TRK-2024-XYZ')).toBeInTheDocument()
      expect(screen.getAllByText('En transit').length).toBeGreaterThan(0)
    })
  })

  it('affiche le nom du livreur', async () => {
    colisApi.getColisDetail.mockResolvedValue({
      data: { id: 10, numeroSuivi: 'TRK-001', livreurNom: 'Paul Martin', statut: 'LIVRE', dateCreation: '2024-01-15T08:00:00' }
    })
    
    renderWithId('10')
    
    await waitFor(() => expect(screen.getByText(/Paul Martin/)).toBeInTheDocument())
  })

  it('affiche la timeline de progression pour une livraison', async () => {
    colisApi.getColisDetail.mockResolvedValue({
      data: { id: 10, numeroSuivi: 'TRK-001', livreurNom: 'Jean D', statut: 'ENLEVE', dateCreation: '2024-01-15T08:00:00' }
    })
    
    renderWithId('10')
    
    // CORRECTION : Utilisation de getAllByText pour parer aux doublons (badge, select et timeline)
    await waitFor(() => {
      expect(screen.getAllByText('En attente').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Enlevé').length).toBeGreaterThan(0)
      expect(screen.getAllByText('En transit').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Livré').length).toBeGreaterThan(0)
    })
  })

  it('affiche le bloc ÉCHEC avec le motif si statut ECHEC_LIVRAISON', async () => {
    colisApi.getColisDetail.mockResolvedValue({
      data: { 
        id: 10, 
        numeroSuivi: 'TRK-001', 
        livreurNom: 'Jean D', 
        statut: 'ECHEC_LIVRAISON', 
        dateCreation: '2024-01-15T08:00:00', 
        motifEchec: 'Destinataire absent' 
      }
    })
    
    renderWithId('10')
    
    await waitFor(() => {
      expect(screen.getByText(/Livraison en échec/i)).toBeInTheDocument()
      expect(screen.getByText(/Destinataire absent/i)).toBeInTheDocument()
    })
  })

  it('affiche une erreur si la livraison est introuvable ou en échec API', async () => {
    colisApi.getColisDetail.mockRejectedValue(new Error('404'))
    
    renderWithId('999')
    
    await waitFor(() => {
      expect(screen.getByText(/Impossible de charger les détails du colis/i)).toBeInTheDocument()
    })
  })

  it('appelle getColisDetail avec le bon ID depuis l\'URL', async () => {
    colisApi.getColisDetail.mockResolvedValue({
      data: { id: 42, numeroSuivi: 'TRK-042', livreurNom: 'X', statut: 'EN_ATTENTE', dateCreation: '2024-01-15T08:00:00' }
    })
    
    renderWithId('42')
    
    await waitFor(() => expect(colisApi.getColisDetail).toHaveBeenCalledWith('42'))
  })
})