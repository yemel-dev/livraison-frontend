import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  getLivreursActifs, getTousLivreurs, getLivreurById,
  creerLivreur, modifierLivreur, toggleActifLivreur, supprimerLivreur,
  assignerColis, getMaTournee, getHistoriqueLivraisons,
  scannerPriseEnCharge, mettreEnTransit, confirmerLivraison, enregistrerEchec,
} from '../../api/livreurApi'
import api from '../../api/axiosConfig'

vi.mock('../../api/axiosConfig', () => ({
  default: {
    get:    vi.fn(),
    post:   vi.fn(),
    put:    vi.fn(),
    patch:  vi.fn(),
    delete: vi.fn(),
  },
}))

describe('livreurApi — Livreurs', () => {
  beforeEach(() => vi.clearAllMocks())

  it('getLivreursActifs — GET /api/livreurs', async () => {
    api.get.mockResolvedValue({ data: [] })
    await getLivreursActifs()
    expect(api.get).toHaveBeenCalledWith('/api/livreurs')
  })

  it('getTousLivreurs — GET /api/livreurs/tous', async () => {
    api.get.mockResolvedValue({ data: [] })
    await getTousLivreurs()
    expect(api.get).toHaveBeenCalledWith('/api/livreurs/tous')
  })

  it('getLivreurById — GET /api/livreurs/:id', async () => {
    api.get.mockResolvedValue({ data: { id: 1 } })
    await getLivreurById(1)
    expect(api.get).toHaveBeenCalledWith('/api/livreurs/1')
  })

  it('creerLivreur — POST /api/livreurs avec les bons champs', async () => {
    const payload = { nom: 'Dupont', prenom: 'Jean', telephone: '+237600000000', vehicule: 'Moto' }
    api.post.mockResolvedValue({ data: { id: 1, ...payload, actif: true } })
    const res = await creerLivreur(payload)
    expect(api.post).toHaveBeenCalledWith('/api/livreurs', payload)
    expect(res.data.actif).toBe(true)
  })

  it('modifierLivreur — PUT /api/livreurs/:id', async () => {
    const update = { vehicule: 'Camion' }
    api.put.mockResolvedValue({ data: { id: 2, vehicule: 'Camion' } })
    await modifierLivreur(2, update)
    expect(api.put).toHaveBeenCalledWith('/api/livreurs/2', update)
  })

  it('toggleActifLivreur — PATCH /api/livreurs/:id/toggle', async () => {
    api.patch.mockResolvedValue({ data: { id: 1, actif: false } })
    await toggleActifLivreur(1)
    expect(api.patch).toHaveBeenCalledWith('/api/livreurs/1/toggle')
  })

  it('supprimerLivreur — DELETE /api/livreurs/:id', async () => {
    api.delete.mockResolvedValue({ data: null })
    await supprimerLivreur(3)
    expect(api.delete).toHaveBeenCalledWith('/api/livreurs/3')
  })
})

describe('livreurApi — Livraisons', () => {
  beforeEach(() => vi.clearAllMocks())

  it('assignerColis — POST /api/livraisons avec numeroSuivi et livreurId', async () => {
    const payload = { numeroSuivi: 'TRK-001', livreurId: 1 }
    api.post.mockResolvedValue({ data: { id: 10, statut: 'ASSIGNEE' } })
    const res = await assignerColis(payload)
    expect(api.post).toHaveBeenCalledWith('/api/livraisons', payload)
    expect(res.data.statut).toBe('ASSIGNEE')
  })

  it('getMaTournee — GET /api/livreurs/:id/tournee', async () => {
    api.get.mockResolvedValue({ data: [] })
    await getMaTournee(5)
    expect(api.get).toHaveBeenCalledWith('/api/livreurs/5/tournee')
  })

  it('getHistoriqueLivraisons — GET /api/livreurs/:id/livraisons', async () => {
    api.get.mockResolvedValue({ data: [] })
    await getHistoriqueLivraisons(5)
    expect(api.get).toHaveBeenCalledWith('/api/livreurs/5/livraisons')
  })

  it('scannerPriseEnCharge — PATCH /api/livraisons/:id/scanner/:livreurId', async () => {
    api.patch.mockResolvedValue({ data: { statut: 'ENLEVEE' } })
    const res = await scannerPriseEnCharge(10, 5)
    expect(api.patch).toHaveBeenCalledWith('/api/livraisons/10/scanner/5')
    expect(res.data.statut).toBe('ENLEVEE')
  })

  it('mettreEnTransit — PATCH /api/livraisons/:id/transit/:livreurId', async () => {
    api.patch.mockResolvedValue({ data: { statut: 'EN_COURS' } })
    const res = await mettreEnTransit(10, 5)
    expect(api.patch).toHaveBeenCalledWith('/api/livraisons/10/transit/5')
    expect(res.data.statut).toBe('EN_COURS')
  })

  it('confirmerLivraison — PATCH /api/livraisons/:id/confirmer/:livreurId', async () => {
    api.patch.mockResolvedValue({ data: { statut: 'LIVREE' } })
    const res = await confirmerLivraison(10, 5)
    expect(api.patch).toHaveBeenCalledWith('/api/livraisons/10/confirmer/5')
    expect(res.data.statut).toBe('LIVREE')
  })

  it('enregistrerEchec — PATCH avec motifEchec dans le body', async () => {
    api.patch.mockResolvedValue({ data: { statut: 'ECHEC', motifEchec: 'Absent' } })
    const res = await enregistrerEchec(10, 5, 'Absent')
    expect(api.patch).toHaveBeenCalledWith('/api/livraisons/10/echec/5', { motifEchec: 'Absent' })
    expect(res.data.statut).toBe('ECHEC')
  })

  it('enregistrerEchec — propage les erreurs réseau', async () => {
    api.patch.mockRejectedValue({ response: { status: 500 } })
    await expect(enregistrerEchec(99, 5, 'Motif')).rejects.toMatchObject({
      response: { status: 500 },
    })
  })
})
