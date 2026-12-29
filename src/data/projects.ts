export type ProjectFilter = 'frontend' | 'fullstack' | 'ar';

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
};

export const projects: Project[] = [
  {
    slug: 'que-merengon',
    title: '¡Qué Merengón!',
    short:
      'Sitio web interactivo para una marca de postres de Manizales: identidad, armador de combos y pedido por WhatsApp.',
    role: 'Diseño e implementación front-end',
    year: '2025',
    stack: ['HTML', 'CSS', 'JavaScript', 'Vite'],
    filters: ['frontend'],
    repo: 'https://github.com/RogerC17/que-merengon-web',
    demo: 'https://rogerc17.github.io/que-merengon-web/',
    featured: true,
    coverHue: '#5146C8',
    context:
      'La marca necesitaba una presencia web que transmitiera dulzura y movimiento, no solo un menú estático. El objetivo era mostrar productos, combinar sabores y facilitar el pedido sin fricción, desde el navegador hasta WhatsApp.',
    process: [
      'Definí una identidad visual cálida y un layout con secciones ligadas al scroll para guiar el recorrido del visitante.',
      'Construí un carrusel en arco y tarjetas 3D con CSS y JavaScript vanilla, priorizando fluidez en dispositivos móviles.',
      'Implementé un armador de combos que acumula la selección y abre WhatsApp con el mensaje del pedido ya armado.',
      'Empaqueté el proyecto con Vite para desarrollo local y despliegue estático en GitHub Pages.',
    ],
    challenges: [
      {
        challenge: 'Mantener el carrusel en arco legible y usable en pantallas pequeñas.',
        resolution:
          'Ajusté breakpoints, gestos táctiles y tamaños de tarjeta para que el arco se aplane en móvil sin perder la sensación de movimiento.',
      },
      {
        challenge: 'Conectar el armador de combos con WhatsApp sin backend.',
        resolution:
          'Serialicé la selección en un mensaje de texto y usé el esquema de URL de WhatsApp para abrir el chat con el pedido listo.',
      },
    ],
    outcome:
      'Un sitio público, interactivo y autocontenido que presenta la marca y convierte la visita en un pedido conversacional.',
    learnings: [
      'Las interacciones con CSS y JS bien medidas pueden sostener una experiencia “de producto” sin frameworks pesados.',
      'El pedido por WhatsApp funciona bien cuando el mensaje llega completo y sin ambigüedad.',
    ],
  },
  {
    slug: 'eric-montiel',
    title: 'Eric Montiel · portafolio de tatuajes',
    short:
      'Propuesta visual de portafolio para un tatuador de Bogotá, enfocado en blackwork e ilustrativo.',
    role: 'Diseño e implementación front-end',
    year: '2025',
    stack: ['HTML', 'CSS', 'JavaScript'],
    filters: ['frontend'],
    repo: 'https://github.com/RogerC17/eric-montiel-portafolio',
    demo: 'https://rogerc17.github.io/eric-montiel-portafolio/',
    coverHue: '#1A2436',
    context:
      'Hacía falta una vitrina digital que respetara el contraste del blackwork y dejara protagonismo a las piezas, con una navegación clara entre estilos y contacto directo.',
    process: [
      'Propuse una composición oscura, tipografía fuerte y una galería que prioriza la imagen sobre el texto.',
      'Organicé las piezas por enfoque visual (blackwork e ilustrativo) para facilitar el recorrido.',
      'Implementé la interfaz en HTML, CSS y JavaScript sin dependencias de build, lista para Pages.',
    ],
    challenges: [
      {
        challenge: 'Equilibrar impacto visual y carga de imágenes de alta resolución.',
        resolution:
          'Usé tamaños responsivos y carga diferida fuera del primer pantallazo para no penalizar el LCP.',
      },
    ],
    outcome:
      'Una propuesta de portafolio publicada que comunica el estilo del tatuador y deja vía abierta a iterar con más piezas o reserva.',
    learnings: [
      'En portafolios de artistas, la retícula y el contraste pesan más que los efectos.',
      'Menos dependencias facilita el mantenimiento cuando el contenido cambia a menudo.',
    ],
  },
  {
    slug: 'guia-cultural-ar',
    title: 'Guía Cultural AR · demo',
    short:
      'Demo web de una guía cultural con realidad aumentada: archivos estáticos, audio y objetivos.',
    role: 'Prototipo front-end / experiencia AR en web',
    year: '2024',
    stack: ['HTML', 'CSS', 'JavaScript', 'Three.js'],
    filters: ['frontend', 'ar'],
    repo: 'https://github.com/RogerC17/guia-cultural-ar-demo',
    demo: 'https://rogerc17.github.io/guia-cultural-ar-demo/',
    coverHue: '#726BFF',
    context:
      'Quería demostrar cómo una guía cultural puede enriquecerse con capas de realidad aumentada en el navegador, sin app nativa, usando marcadores y contenido estático.',
    process: [
      'Monté una demo con recursos estáticos (modelos, audio y objetivos) servidos desde GitHub Pages.',
      'Conecté la cámara del dispositivo con la detección de marcadores para superponer información cultural.',
      'Documenté el flujo para que cualquiera pueda abrir la demo y probarla en un entorno controlado.',
    ],
    challenges: [
      {
        challenge: 'Compatibilidad de cámara y sensores entre navegadores móviles.',
        resolution:
          'Acoté la demo a flujos HTTPS, permisos explícitos y fallbacks cuando la AR no está disponible.',
      },
      {
        challenge: 'Mantener el peso de assets bajo para una primera carga usable.',
        resolution:
          'Prioricé formatos ligeros y una estructura de carpetas clara para cargar solo lo necesario por escena.',
      },
    ],
    outcome:
      'Una demo pública que ilustra el concepto de guía cultural con AR en web y sirve de base para iteraciones posteriores.',
    learnings: [
      'La AR en web exige mensajes claros de permisos y de qué espera el usuario (marcador, luz, distancia).',
      'Una demo bien acotada comunica mejor la idea que un prototipo incompleto “completo”.',
    ],
  },
  {
    slug: 'portafolio-alejandro',
    title: 'Portafolio de Alejandro Linares',
    short:
      'Portafolio digital sobre gobernanza digital, tecnología y liderazgo, construido con Next.js.',
    role: 'Desarrollo front-end',
    year: '2025',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind'],
    filters: ['fullstack', 'frontend'],
    repo: 'https://github.com/RogerC17/portafolio-alejandro',
    demo: null,
    coverHue: '#8E89FF',
    context:
      'El sitio debía presentar trayectoria y temas de gobernanza digital con una base moderna, tipada y fácil de extender (secciones, contenido y estilos).',
    process: [
      'Elegí Next.js con TypeScript y Tailwind para un layout componenteable y tipado.',
      'Organicé secciones de perfil, ejes temáticos y contacto con un sistema de diseño sobrio.',
      'Dejé el proyecto listo para despliegue estático o en un host de Next cuando se confirme la URL pública.',
    ],
    challenges: [
      {
        challenge: 'La URL pública en GitHub Pages aún no está confirmada (404).',
        resolution:
          'El caso enlaza solo al repositorio hasta que exista una demo publicada verificada.',
      },
    ],
    outcome:
      'Un portafolio en código abierto con stack contemporáneo, listo para publicar cuando se defina el hosting.',
    learnings: [
      'Separar contenido y componentes acelera cambios de copy sin tocar el layout.',
      'No anunciar demos rotas: mejor enlazar solo lo que el visitante puede abrir hoy.',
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

/** Habilidades alineadas a trabajo público y al brief (sin inventar stack no evidenciado). */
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
