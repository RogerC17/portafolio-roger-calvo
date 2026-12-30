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
      'Sitio público para la marca de postres ¡Qué Merengón! en Manizales: identidad, carta en pesos colombianos y pedido por WhatsApp.',
    process: [
      'Definí cuatro bloques principales — sabores, capas, carta y combo — con navegación y un carrito lateral.',
      'Programé el carrusel en arco (arrastre, flechas, puntos y autoplay), el revelado de color, el scroll de «Capas de felicidad», el tilt 3D de las tarjetas y el armador de combo.',
      'Separé la carta y los precios de la lógica de interacción, y empaqueté el sitio con Vite para publicarlo en hosting estático.',
    ],
    challenges: [
      {
        challenge: 'Dejar el número de WhatsApp configurable sin editar el marcado a mano.',
        resolution:
          'El número se configura en un solo dato del proyecto (formato internacional sin +). Si queda vacío, WhatsApp abre para elegir el chat.',
      },
    ],
    outcome:
      'Demo publicada en GitHub Pages con HTML, CSS y JavaScript (Vite), sin frameworks de interfaz.',
    learnings: [
      'Separar la carta de las interacciones facilita actualizar precios sin tocar la lógica.',
      'Un empaquetado relativo permite servir el mismo build en Pages u otro host estático.',
    ],
    shots: [
      { src: 'que-merengon-1.webp', alt: 'Hero con carrusel en arco de sabores', caption: 'Hero · carrusel en arco de sabores.' },
      { src: 'que-merengon-2.webp', alt: 'Sección Capas de felicidad ligada al scroll', caption: 'Capas de felicidad · al hacer scroll.' },
      { src: 'que-merengon-3.webp', alt: 'Tarjetas de la carta con efecto 3D', caption: 'La carta · tarjetas con efecto 3D.' },
      { src: 'que-merengon-4.webp', alt: 'Armador de combo de tres sabores', caption: 'Arma tu combo de tres sabores.' },
    ],
  },
  {
    slug: 'eric-montiel',
    title: 'Eric Montiel · portafolio de tatuajes',
    short:
      'Portafolio de Eric Montiel, tatuador en Bogotá (blackwork e ilustrativo), en HTML, CSS y JavaScript.',
    role: 'Diseño e implementación front-end',
    year: '2026',
    stack: ['HTML', 'CSS', 'JavaScript'],
    filters: ['frontend'],
    repo: 'https://github.com/RogerC17/eric-montiel-portafolio',
    demo: 'https://rogerc17.github.io/eric-montiel-portafolio/',
    coverHue: '#1A2436',
    context:
      'Propuesta visual para Eric Montiel, tatuador en Bogotá: recorrido por el estudio y portafolio de obras en blackwork e ilustrativo.',
    process: [
      'Construí un sitio estático con HTML, CSS y JavaScript, sin empaquetador.',
      'Organicé hero, recorrido por el estudio con obras reales, portafolio, Instagram del artista, pasos y contacto.',
      'Optimicé las imágenes en WebP y cargué de forma diferida todo lo que no es el hero.',
    ],
    challenges: [
      {
        challenge: 'Mostrar un recorrido visual con varias obras sin un framework.',
        resolution:
          'El recorrido y el portafolio viven en HTML, CSS y JavaScript del propio sitio, con imágenes WebP y secciones ancladas.',
      },
    ],
    outcome: 'Demo pública en GitHub Pages.',
    learnings: [
      'Un portafolio de artista puede sostenerse en estáticos si la jerarquía de secciones y el peso de las imágenes están claros.',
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
      'Demo web de una guía cultural en realidad aumentada, hecha solo con archivos estáticos: audio, avatares, contenido, marcadores y códigos QR.',
    process: [
      'Monté la entrada de la experiencia y el módulo 3D con Three.js.',
      'Añadí una página con la imagen objetivo de la Parroquia Inmaculada Concepción (Cajicá) para probar el marcador sin abrir la cámara.',
      'Publiqué el conjunto en GitHub Pages como sitio estático.',
    ],
    challenges: [
      {
        challenge: 'La experiencia AR depende de cámara e imagen objetivo en el dispositivo.',
        resolution:
          'Hay una página aparte con el marcador imprimible o visualizable, para probarlo sin pedir permiso de cámara.',
      },
    ],
    outcome:
      'Demo pública con recursos estáticos (audio, avatares, marcadores y QR).',
    learnings: [
      'Separar la imagen objetivo de la app AR facilita probar el marcador sin permisos de cámara.',
    ],
    shots: [
      { src: 'guia-cultural-ar-1.webp', alt: 'Pantalla principal de la demo AR con avatar', caption: 'Entrada de la demo.' },
      { src: 'guia-cultural-ar-2.webp', alt: 'Imagen objetivo AR de la parroquia en Cajicá', caption: 'Imagen objetivo de la parroquia.' },
      {
        src: 'guia-cultural-ar-3.webp',
        alt: 'Demo AR tras pedir cámara: mensaje de permiso denegado',
        caption: 'Estado sin cámara o con permiso denegado.',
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
      'Portafolio digital de Alejandro Linares sobre gobernanza digital, tecnología y liderazgo, planteado como un «archivo vivo digital» con Next.js, React, TypeScript y Tailwind. Aún no hay demo pública confirmada.',
    process: [
      'Monté la app tipada con Next.js (App Router), React y Tailwind, con lint y scripts de desarrollo y build.',
      'Documenté producto y diseño, y dejé preparado el contenido y un panel de administración.',
      'Incluí motion con Framer Motion según el brief del propio proyecto.',
    ],
    challenges: [
      {
        challenge: 'Todavía no hay una URL pública estable del portafolio.',
        resolution:
          'Este caso enlaza solo el repositorio hasta que exista una demo publicada verificable.',
      },
    ],
    outcome:
      'Código abierto del portafolio con stack tipado; sin demo pública al documentarlo.',
    learnings: [
      'El brief del proyecto pide veracidad: no afirmar cargos, cifras ni demos que no estén en el origen.',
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
