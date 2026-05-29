import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../../components/ProtectedRoute';
import { useAuth } from '../../context/AuthContext';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn()
}));

describe('ProtectedRoute - Tests de Sécurité RBAC', () => {
  it('doit rediriger vers /login si le token est absent', () => {
    useAuth.mockReturnValue({ token: null, user: null });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/login" element={<div>Page Connexion</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<div>Contenu Sécurisé</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Page Connexion')).toBeInTheDocument();
    expect(screen.queryByText('Contenu Sécurisé')).not.toBeInTheDocument();
  });

  it('doit bloquer l’accès si le rôle de l’utilisateur n’est pas autorisé', () => {
    useAuth.mockReturnValue({ token: 'valid-token', user: { role: 'CLIENT' } });

    render(
      <MemoryRouter initialEntries={['/admin-zone']}>
        <Routes>
          <Route path="/" element={<div>Accueil</div>} />
          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin-zone" element={<div>Zone Admin</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Accueil')).toBeInTheDocument();
    expect(screen.queryByText('Zone Admin')).not.toBeInTheDocument();
  });

  it('doit autoriser l’accès si le rôle correspond aux exigences', () => {
    useAuth.mockReturnValue({ token: 'valid-token', user: { role: 'ADMIN' } });

    render(
      <MemoryRouter initialEntries={['/admin-zone']}>
        <Routes>
          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin-zone" element={<div>Zone Admin Active</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Zone Admin Active')).toBeInTheDocument();
  });
});