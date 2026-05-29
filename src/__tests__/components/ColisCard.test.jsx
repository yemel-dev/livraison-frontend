import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import ColisCard from '../../components/ColisCard';

const mockColis = {
  id: 1,
  numeroSuivi: 'TRK-123456',
  destinataireNom: 'Jean Dupont',
  destinataireAdresse: '123 Rue de Paris',
  poids: 4.5,
  statut: 'EN_ATTENTE',
  dateCreation: '2026-05-29T10:00:00.000Z',
  optionService: 'STANDARD'
};

describe('Composant ColisCard', () => {
  it('affiche correctement les informations principales du colis', () => {
    render(
      <BrowserRouter>
        <ColisCard colis={mockColis} />
      </BrowserRouter>
    );

    expect(screen.getByText('TRK-123456')).toBeInTheDocument();
    expect(screen.getByText(/Jean Dupont/)).toBeInTheDocument();
    expect(screen.getByText(/123 Rue de Paris/)).toBeInTheDocument();
    expect(screen.getByText(/4.5 kg/)).toBeInTheDocument();
    expect(screen.getByText('En attente')).toBeInTheDocument();
  });

  it('génère un lien de redirection correct vers les détails du colis', () => {
    render(
      <BrowserRouter>
        <ColisCard colis={mockColis} />
      </BrowserRouter>
    );

    const linkElement = screen.getByRole('link', { name: /Voir détails/i });
    expect(linkElement).toBeInTheDocument();
    expect(linkElement.getAttribute('href')).toBe('/colis/1');
  });
});