/**
 * Configuración central del sitio.
 * Correo y LinkedIn: dejar vacíos hasta confirmarlos; solo se muestran si tienen valor.
 */
export const siteConfig = {
  name: 'Roger Calvo',
  role: 'Desarrollador de software',
  location: 'Bogotá, Colombia',
  description:
    'Desarrollador de software en Bogotá: backend, frontend, infraestructura y automatización. Portafolio personal con proyectos públicos.',
  locale: 'es-CO',
  /** URL canónica del sitio en GitHub Pages */
  url: 'https://rogerc17.github.io',
  /** Base path del repositorio en Pages */
  base: '/portafolio-roger-calvo',
  github: {
    label: 'GitHub',
    href: 'https://github.com/RogerC17',
  },
  /** Vacío = oculto en la UI */
  email: 'rcalvoa10@gmail.com',
  /** Vacío = oculto en la UI */
  linkedin: 'https://www.linkedin.com/in/roger-calvo/',
  specialties: ['Backend', 'Frontend', 'Infraestructura', 'Automatización'],
  nav: [
    { id: 'proyectos', label: 'Proyectos', number: '01' },
    { id: 'sobre-mi', label: 'Sobre mí', number: '02' },
    { id: 'habilidades', label: 'Habilidades', number: '03' },
    { id: 'contacto', label: 'Contacto', number: '04' },
  ] as const,
  footerCredit: 'Diseñado y desarrollado por Roger Calvo · MattLogic',
} as const;

export type SiteConfig = typeof siteConfig;

/** Enlaces de contacto visibles (omite vacíos). */
export function getVisibleContactLinks() {
  const links: { label: string; href: string; external?: boolean }[] = [
    { label: siteConfig.github.label, href: siteConfig.github.href, external: true },
  ];
  if (siteConfig.email.trim()) {
    links.unshift({
      label: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
    });
  }
  if (siteConfig.linkedin.trim()) {
    links.push({
      label: 'LinkedIn',
      href: siteConfig.linkedin,
      external: true,
    });
  }
  return links;
}
