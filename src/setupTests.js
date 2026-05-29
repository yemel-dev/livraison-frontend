import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock global de localStorage pour isoler les tests
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock de window.location pour intercepter les redirections d'Axios (401)
Object.defineProperty(window, 'location', {
  value: { href: '' },
  writable: true
});