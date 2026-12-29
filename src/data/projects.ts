export type ProjectFilter = 'frontend' | 'fullstack' | 'ar';

export type ProjectShot = {
  src: string;
  alt: string;
  caption: string;
};

export type Project = {
  slug: string;
  title: string;
  short: string;
  role: string;
  year: string;
  stack: string[];
  filters: ProjectFilter[];
  repo: string;
  demo: string | null;
  featured?: boolean;
  coverHue: string;
  context: string;
  process: string[];
  challenges: { challenge: string; resolution: string }[];
  outcome: string;
  learnings: string[];
  shots: ProjectShot[];
};

export const projects: Project[] = [
  {
    slug: 'que-merengon',
    title: '¡Qué Merengón!',
    short:
      'Identidad visual y sitio interactivo para ¡Qué Merengón! (Manizales): carrusel en arco, capas al scroll, carta 3D, combo y pedido por WhatsApp.',
    role: 'Diseño e implementación front-end',
    year: '2026',
    stack: ['HTML', 'CSS', 'JavaScript', 'Vite'],
    filters: ['frontend'],
    repo: 'https://github.com/RogerC17/que-merengon-web',
    demo: 'https://rogerc17.github.io/que-merengon-web/',
    featured: true,
    coverHue: '#53283C',
    context:
      'Sitio público documentado en el README del repo: identidad y experiencia web para la marca de postres ¡Qué Merengón! en Manizales, con carta en COP y envío del pedido por WhatsApp.',
    process: [
      'Estructura en cuatro secciones (`#sabores`, `#capas`, `#carta`, `#combo`) más nav y carrito lateral (`index.html`).',
      'Interacciones en `src/main.js`: carrusel en arco con arrastre, flechas, puntos y autoplay; revelado circular de color; scroll de «Capas de felicidad»; tilt 3D en tarjetas; armador de combo y carrito.',
      'Carta y precios en `src/data.js`; tokens de marca en `src/tokens.css`; empaquetado con Vite (`base: "./"`) para hosting estático.',
    ],
    challenges: [
      {
        challenge: 'Configurar el destino de WhatsApp sin hardcodear un número en el HTML.',
        resolution:
          'El README indica cambiar `WHATSAPP_NUMBER` en `src/data.js` (formato internacional sin `+`). Si queda vacío, WhatsApp abre para elegir el chat.',
      },
    ],
    outcome:
      'Demo publicada en GitHub Pages con HTML, CSS y JavaScript (Vite), sin frameworks de UI.',
    learnings: [
      'Separar carta (`data.js`) de interacciones (`main.js`) facilita actualizar precios sin tocar la lógica.',
      '`base: "./"` en Vite permite servir `dist/` en Pages u otro host estático.',
    ],
    shots: [
      { src: 'que-merengon-1.webp', alt: 'Hero con carrusel en arco de sabores', caption: 'Hero · carrusel en arco (`#sabores`).' },
      { src: 'que-merengon-2.webp', alt: 'Sección Capas de felicidad ligada al scroll', caption: 'Capas de felicidad · scroll (`#capas`).' },
      { src: 'que-merengon-3.webp', alt: 'Tarjetas de la carta con efecto 3D', caption: 'La carta · tarjetas 3D (`#carta`).' },
      { src: 'que-merengon-4.webp', alt: 'Armador de combo de tres sabores', caption: 'Arma tu combo (`#combo`).' },
    ],
  },
  {
    slug: 'eric-montiel',
    title: 'Eric Montiel · portafolio de tatuajes',
    short:
      'Propuesta visual 0.17: portafolio de Eric Montiel, tatuador en Bogotá (blackwork e ilustrativo), en HTML, CSS y JavaScript.',
    role: 'Diseño e implementación front-end',
    year: '2026',
    stack: ['HTML', 'CSS', 'JavaScript'],
    filters: ['frontend'],
    repo: 'https://github.com/RogerC17/eric-montiel-portafolio',
    demo: 'https://rogerc17.github.io/eric-montiel-portafolio/',
    coverHue: '#1A2436',
    context:
      'El `index.html` del repo lo presenta como propuesta visual para Eric Montiel, tatuador en Bogotá, con recorrido por el estudio y portafolio de obras en blackwork e ilustrativo.',
    process: [
      'Sitio estático: `index.html`, `css/styles.css` y `js/`, sin bundler.',
      'Secciones en el HTML: hero, recorrido por el estudio (`#recorrido`) con obras reales, portafolio (`#portafolio`) e Instagram `@ericxmontiel`, pasos y contacto.',
      'Assets en WebP (`assets/obras`, `assets/recorrido`) con `loading="lazy"` fuera del hero.',
    ],
    challenges: [
      {
        challenge: 'Mostrar un recorrido visual con varias obras sin un framework.',
        resolution:
          'El recorrido y el portafolio viven en HTML/CSS/JS del propio repo, con imágenes WebP y secciones ancladas.',
      },
    ],
    outcome:
      'Demo pública en GitHub Pages (`has_pages` activo en el repositorio).',
    learnings: [
      'Un portafolio de artista puede sostenerse en estáticos si la jerarquía de secciones y el peso de las imágenes están claros en el markup.',
    ],
    shots: [
      { src: 'eric-montiel-1.webp', alt: 'Hero del portafolio de Eric Montiel', caption: 'Hero · «Del papel a la piel».' },
      { src: 'eric-montiel-2.webp', alt: 'Sección de guía exacta sobre la piel', caption: 'Guía sobre la piel.' },
      { src: 'eric-montiel-3.webp', alt: 'Sección Hola, soy Eric', caption: 'Presentación del artista.' },
      { src: 'eric-montiel-4.webp', alt: 'Formulario de contacto del portafolio', caption: 'Contacto · «¿Tienes una idea?».' },
    ],
  },
  {
    slug: 'guia-cultural-ar',
    title: 'Guía Cultural AR · demo',
    short:
      'Demo web estática de una guía cultural en realidad aumentada: audio, avatares, contenido, objetivos y QR.',
    role: 'Prototipo front-end / experiencia AR en web',
    year: '2026',
    stack: ['HTML', 'CSS', 'JavaScript', 'Three.js'],
    filters: ['frontend', 'ar'],
    repo: 'https://github.com/RogerC17/guia-cultural-ar-demo',
    demo: 'https://rogerc17.github.io/guia-cultural-ar-demo/',
    coverHue: '#726BFF',
    context:
      'Descripción del repo: demo web de guía cultural en realidad aumentada, solo archivos estáticos. Incluye `audio/`, `avatars/`, `content/`, `targets/`, `qr/` y `objetivo.html`.',
    process: [
      'Entrada en `index.html` (app empaquetada en `assets/` con módulo que carga Three.js).',
      '`objetivo.html` muestra la imagen objetivo AR de la Parroquia Inmaculada Concepción (Cajicá) desde `targets/`.',
      'Despliegue estático en GitHub Pages (`.nojekyll`).',
    ],
    challenges: [
      {
        challenge: 'La experiencia AR depende de cámara e imagen objetivo en el dispositivo.',
        resolution:
          'El repo publica también `objetivo.html` con el target imprimible/visualizable sin abrir la cámara.',
      },
    ],
    outcome:
      'Demo pública en Pages con recursos estáticos (audio, avatares, targets, QR).',
    learnings: [
      'Separar la imagen objetivo (`objetivo.html`) de la app AR facilita probar el marcador sin permisos de cámara.',
    ],
    shots: [
      { src: 'guia-cultural-ar-1.webp', alt: 'Pantalla principal de la demo AR con avatar', caption: 'Entrada de la demo (`index.html`).' },
      { src: 'guia-cultural-ar-2.webp', alt: 'Imagen objetivo AR de la parroquia en Cajicá', caption: 'Imagen objetivo (`objetivo.html`).' },
      {
        src: 'guia-cultural-ar-3.webp',
        alt: 'Demo AR tras pedir cámara: mensaje de permiso denegado',
        caption: 'Estado sin cámara / permiso denegado.',
      },
    ],
  },
  {
    slug: 'portafolio-alejandro',
    title: 'Portafolio de Alejandro Linares',
    short:
      'Portafolio digital de Alejandro Linares (gobernanza digital, tecnología y liderazgo) en Next.js, React, TypeScript y Tailwind.',
    role: 'Desarrollo front-end',
    year: '2026',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    filters: ['fullstack', 'frontend'],
    repo: 'https://github.com/RogerC17/portafolio-alejandro',
    demo: null,
    coverHue: '#8E89FF',
    context:
      'Repo público descrito como portafolio digital de Alejandro Linares. `PRODUCT.md` fija stack Next.js (App Router), React, TypeScript y Tailwind, y el concepto «Archivo Vivo Digital». No hay URL de demo pública confirmada (`has_pages: false`).',
    process: [
      'App con `src/`, alias `@/*`, ESLint y scripts `dev` / `build` / `lint` en `package.json`.',
      'Documentación de producto y diseño en `PRODUCT.md` y `DESIGN.md`; contenido previsto en `content/` y panel en `admin/`.',
      'Dependencias declaradas: Next.js, React, Tailwind v4 y Framer Motion (según `package.json`).',
    ],
    challenges: [
      {
        challenge: 'GitHub Pages del proyecto no está habilitado; la URL pública no está confirmada.',
        resolution:
          'Este caso enlaza solo el repositorio hasta que exista una demo publicada verificable.',
      },
    ],
    outcome:
      'Código abierto del portafolio con stack tipado; sin demo pública en Pages al momento de documentarlo.',
    learnings: [
      'El brief del propio repo (`PRODUCT.md`) exige veracidad: no afirmar cargos, cifras ni demos que no estén en el origen.',
    ],
    shots: [
      {
        src: 'portafolio-alejandro-1.webp',
        alt: 'Portada tipográfica del repositorio portafolio-alejandro',
        caption: 'Portada tipográfica (sin demo pública).',
      },
    ],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length]!;
}

export const skillGroups = [
  {
    title: 'Backend',
    items: ['APIs y servicios', 'Lógica de negocio', 'Integraciones', 'Datos y persistencia'],
  },
  {
    title: 'Frontend',
    items: ['HTML / CSS', 'JavaScript / TypeScript', 'React / Next.js', 'Vite', 'Accesibilidad'],
  },
  {
    title: 'Infraestructura y soporte',
    items: ['Git / GitHub', 'Despliegue estático', 'GitHub Pages', 'Entornos Linux', 'Soporte y mantenimiento'],
  },
  {
    title: 'Automatización',
    items: ['Scripts', 'Flujos de pedido (WhatsApp)', 'Pipelines básicos', 'Herramientas internas'],
  },
] as const;
