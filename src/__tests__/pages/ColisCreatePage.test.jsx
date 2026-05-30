import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ColisCreatePage from '../../pages/ColisCreatePage'
import * as colisApi from '../../api/colisApi'

// On mocke la bonne API de création de colis
vi.mock('../../api/colisApi')

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

describe('ColisCreatePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('affiche le formulaire de création de colis avec ses sections', () => {
    render(<MemoryRouter><ColisCreatePage /></MemoryRouter>)
    
    expect(screen.getByText('Créer un nouveau colis')).toBeInTheDocument()
    expect(screen.getByText('Informations Expéditeur')).toBeInTheDocument()
    expect(screen.getByText('Informations Destinataire')).toBeInTheDocument()
    expect(screen.getByText('Détails du colis')).toBeInTheDocument()
  })

 it('affiche une erreur si le poids est inférieur à 0.1 kg ou supérieur à 30 kg', async () => {
    // 1. Englober dans MemoryRouter est une bonne pratique car le composant utilise useNavigate
    render(<MemoryRouter><ColisCreatePage /></MemoryRouter>); 

    // 2. Récupérer l'input du poids et changer sa valeur à 35
    const poidsInput = screen.getByLabelText(/Poids \(kg\)/i);
    fireEvent.change(poidsInput, { target: { value: '35' } });

    // 3. ASTUCE : Déclencher directement l'événement 'submit' sur le formulaire
    // Cela permet de contourner le blocage natif de HTML5 (champs required manquants / max="30")
    const form = poidsInput.closest('form');
    fireEvent.submit(form);

    // 4. Attendre que le message d'erreur généré par notre logique React apparaisse
    await waitFor(() => {
      expect(screen.getByText(/Le poids doit être compris entre 0.1 kg et 30 kg/i)).toBeInTheDocument();
    });
  });

  it('soumet le formulaire avec succès et redirige vers la page de détails du colis', async () => {
    colisApi.creerColis.mockResolvedValue({ data: { id: 42 } })
    
    const { container } = render(<MemoryRouter><ColisCreatePage /></MemoryRouter>)
    
    // Remplissage des champs obligatoires
    fireEvent.change(container.querySelector('input[name="expediteurNom"]'), { target: { value: 'Jean Expéditeur' } })
    fireEvent.change(container.querySelector('textarea[name="expediteurAdresse"]'), { target: { value: '10 Rue de Paris' } })
    fireEvent.change(container.querySelector('input[name="expediteurEmail"]'), { target: { value: 'jean@gmail.com' } })
    
    fireEvent.change(container.querySelector('input[name="destinataireNom"]'), { target: { value: 'Paul Destinataire' } })
    fireEvent.change(container.querySelector('textarea[name="destinataireAdresse"]'), { target: { value: '20 Avenue de Lyon' } })
    fireEvent.change(container.querySelector('input[name="destinataireEmail"]'), { target: { value: 'paul@gmail.com' } })
    
    fireEvent.click(screen.getByRole('button', { name: /Créer le colis/i }))
    
    await waitFor(() => {
      expect(colisApi.creerColis).toHaveBeenCalledWith({
        expediteurNom: 'Jean Expéditeur',
        expediteurAdresse: '10 Rue de Paris',
        expediteurEmail: 'jean@gmail.com',
        destinataireNom: 'Paul Destinataire',
        destinataireAdresse: '20 Avenue de Lyon',
        destinataireEmail: 'paul@gmail.com',
        poids: 0.1,
        description: '',
        optionService: 'STANDARD'
      })
      expect(mockNavigate).toHaveBeenCalledWith('/colis/42')
    })
  })

  it('affiche un message d\'erreur si l\'API de création échoue', async () => {
    colisApi.creerColis.mockRejectedValue({
  response: { data: { message: 'Erreur serveur : impossible de créer le colis' } }
})
    
    const { container } = render(<MemoryRouter><ColisCreatePage /></MemoryRouter>)
    
    // On remplit aussi les champs ici pour déclencher l'appel à l'API
    fireEvent.change(container.querySelector('input[name="expediteurNom"]'), { target: { value: 'Jean' } })
    fireEvent.change(container.querySelector('textarea[name="expediteurAdresse"]'), { target: { value: 'Paris' } })
    fireEvent.change(container.querySelector('input[name="expediteurEmail"]'), { target: { value: 'jean@gmail.com' } })
    fireEvent.change(container.querySelector('input[name="destinataireNom"]'), { target: { value: 'Paul' } })
    fireEvent.change(container.querySelector('textarea[name="destinataireAdresse"]'), { target: { value: 'Lyon' } })
    fireEvent.change(container.querySelector('input[name="destinataireEmail"]'), { target: { value: 'paul@gmail.com' } })

    fireEvent.click(screen.getByRole('button', { name: /Créer le colis/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/Erreur serveur : impossible de créer le colis/i)).toBeInTheDocument()
    })
  })

  it('le bouton Annuler navigue vers la liste des colis (/colis)', () => {
    render(<MemoryRouter><ColisCreatePage /></MemoryRouter>)
    
    const boutonAnnuler = screen.getByRole('button', { name: /Annuler/i })
    fireEvent.click(boutonAnnuler)
    
    expect(mockNavigate).toHaveBeenCalledWith('/colis')
  })
})