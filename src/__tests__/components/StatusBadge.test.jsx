import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StatusBadge from '../../components/StatusBadge';

describe('Composant StatusBadge', () => {
  it('affiche correctement le texte pour le statut EN_ATTENTE', () => {
    render(<StatusBadge statut="EN_ATTENTE" />);
    expect(screen.getByText('En attente')).toBeInTheDocument();
  });

  it('affiche correctement le texte pour le statut LIVRE', () => {
    render(<StatusBadge statut="LIVRE" />);
    expect(screen.getByText('Livré')).toBeInTheDocument();
  });

  it('applique les classes CSS correspondantes au statut de traitement', () => {
    const { container } = render(<StatusBadge statut="ECHEC_LIVRAISON" />);
    expect(container.firstChild).toHaveClass('bg-red-100');
    expect(container.firstChild).toHaveClass('text-red-800');
  });

  it('affiche la valeur brute si le statut est inconnu', () => {
    render(<StatusBadge statut="STATUT_INCONNU" />);
    expect(screen.getByText('STATUT_INCONNU')).toBeInTheDocument();
  });
});