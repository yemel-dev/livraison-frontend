import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from '../../api/axiosConfig';
import { getMesColis, getTousColis, creerColis, getColisDetail, updateStatut } from '../../api/colisApi';

vi.mock('../../api/axiosConfig', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('Services API Colis', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getMesColis doit appeler le endpoint GET /api/colis', async () => {
    api.get.mockResolvedValue({ data: [] });
    await getMesColis();
    expect(api.get).toHaveBeenCalledWith('/api/colis');
  });

  it('getTousColis doit appeler le endpoint GET /api/colis', async () => {
    api.get.mockResolvedValue({ data: [] });
    await getTousColis();
    expect(api.get).toHaveBeenCalledWith('/api/colis');
  });

  it('creerColis doit envoyer une requête POST /api/colis avec les données', async () => {
    const payload = { poids: 2.0, destinataireNom: 'Test' };
    api.post.mockResolvedValue({ data: { id: 99 } });
    await creerColis(payload);
    expect(api.post).toHaveBeenCalledWith('/api/colis', payload);
  });

  it('getColisDetail doit appeler le endpoint GET /api/colis/:id', async () => {
    api.get.mockResolvedValue({ data: {} });
    await getColisDetail(12);
    expect(api.get).toHaveBeenCalledWith('/api/colis/12');
  });

  it('updateStatut doit envoyer une requête PATCH /api/colis/:id/statut', async () => {
    api.patch.mockResolvedValue({ data: {} });
    await updateStatut(12, 'LIVRE');
    expect(api.patch).toHaveBeenCalledWith('/api/colis/12/statut', { statut: 'LIVRE' });
  });
});