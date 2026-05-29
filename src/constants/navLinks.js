/** Liens navbar par rôle (modules colis/livreur = à venir, hors user-service) */
export const NAV_LINKS_BY_ROLE = {
  CLIENT: [
    { to: '/', label: 'Tableau de bord', end: true },
    { to: '/colis', label: 'Mes colis', comingSoon: true },
    { to: '/colis/nouveau', label: 'Nouveau colis', comingSoon: true },
  ],
  LIVREUR: [
    { to: '/', label: 'Tableau de bord', end: true },
    { to: '/tournee', label: 'Ma tournée', comingSoon: true },
  ],
  ADMIN: [
    { to: '/', label: 'Tableau de bord', end: true },
    { to: '/colis', label: 'Tous les colis', comingSoon: true },
    { to: '/livreurs', label: 'Livreurs', comingSoon: true },
  ],
}
