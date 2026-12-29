# Handoff para Devman · Portafolio web de Roger Calvo

Preparado el 29 de diciembre de 2026. Idioma del sitio: español (con opción futura de inglés).

## 1. Objetivo y concepto

Construir el portafolio personal de **Roger Calvo**, desarrollador de software (backend, frontend, infraestructura y automatización) en Bogotá, Colombia. El sitio debe **demostrar con la propia página** lo que Roger sabe hacer: interacción cuidada, animación con criterio, accesibilidad, rendimiento y código limpio.

- **Marca principal: Roger Calvo.** El nombre es el protagonista del hero, del título de la pestaña, de los metadatos y de la imagen para compartir.
- **Sistema visual: MattLogic 2.0** (paleta, planos modulares, estética de terminal y acentos menta). Los archivos están en `brand/MattLogic/`.
- **MattLogic aparece solo como firma del estudio en el pie de página**, por ejemplo: `Diseñado y desarrollado por Roger Calvo · MattLogic`, con el símbolo pequeño. No usar el logo de MattLogic en el encabezado.
- Tono: técnico, cercano y directo, en primera persona. Sin cifras, clientes ni testimonios inventados.

## 2. Estructura de secciones

| # | Sección | Contenido | Referencia de movimiento |
|---|---|---|---|
| 0 | Encabezado | Nombre "Roger Calvo" en texto, navegación numerada (01 Proyectos, 02 Sobre mí, 03 Habilidades, 04 Contacto), reloj en vivo de Bogotá, selector de tema claro/oscuro | Viktor (creative-portfolio) |
| 1 | Hero | "Roger Calvo", "Desarrollador de software", línea de especialidades, avatar ilustrado interactivo con tres poses, botones "Ver proyectos" y "Contacto", terminal pequeña con efecto de escritura | 3D Jack, CodeNest, Axon |
| 2 | Proyectos | Cuadrícula bento de los 4 proyectos públicos, con filtros por tecnología | Bento Morph Studio, Axon |
| 3 | Caso de estudio | Página o panel por proyecto con el formato de la sección 6 | Casebook |
| 4 | Sobre mí | Texto en primera persona y espacio para la foto profesional (pendiente) | — |
| 5 | Habilidades | Backend, frontend, infraestructura y soporte, automatización; herramientas reales de Roger | Bento (tarjetas) |
| 6 | Terminal | Terminal interactiva opcional con comandos (`help`, `proyectos`, `stack`, `contacto`) | Axon (estética), CRT Dive (solo si encaja) |
| 7 | Contacto y pie | Correo, GitHub, LinkedIn; firma "MattLogic" en el pie | — |

## 3. Marca y tokens

Usar los archivos de `brand/MattLogic/` (copia del kit 2.0):

- `sources/brand-tokens.json`: colores, temas claro y oscuro, reglas de contraste y movimiento.
- `web/mattlogic.css`: variables CSS `--ml-*` listas para usar, con `[data-theme="dark"]` y `prefers-reduced-motion`.
- `web/index.html`: ejemplo de integración con cambio de tema.
- `favicon/`: favicon 2.0 (símbolo menta sobre azul), `.ico`, `.svg` y PNG de 16 a 512 px.
- `social/og-roger-calvo-1200x630.png`: imagen para compartir del portafolio.
- `logos/svg/`: símbolo y logo; en el pie usar `mattlogic-simbolo-inverso.svg` o `mattlogic-simbolo-menta.svg` sobre fondo oscuro.
- `manual/MattLogic_Manual_de_Marca_v2.pdf`: manual completo.

Resumen de tokens:

| Rol | Claro | Oscuro |
|---|---|---|
| Fondo | #F3F6FB | #101827 |
| Superficie | #FFFFFF | #1A2436 |
| Texto | #101827 | #F3F6FB |
| Texto secundario | #4B5568 | #A7B0C0 |
| Borde | #D9DFE9 | #2A3448 |
| Enlace | #5146C8 | #8E89FF |
| Botón | fondo #5146C8, texto #F3F6FB | fondo #8FF0CE, texto #101827 |
| Foco | #5146C8 | #8FF0CE |
| Detalle / acento | #8FF0CE (solo decorativo) | #8FF0CE |

- Tipografías: **Space Grotesk** (títulos), **Inter** (texto), **JetBrains Mono** (código y terminal). Servirlas localmente (SIL OFL 1.1); respaldos Arial y Consolas.
- El violeta de marca #726BFF no llega a 4,5:1 para texto normal: solo títulos grandes, iconos o gráficos. La menta nunca como texto sobre fondo claro.
- Tema por defecto: oscuro en el hero (el avatar está pensado sobre azul medianoche); respetar la preferencia del sistema y guardar la elección del usuario.
- Planos modulares: usar el patrón `sources/patron-modular.svg` como textura sutil de fondo, con opacidad baja.

## 4. Avatar del hero (interactivo)

### Archivos disponibles (`avatar/`)

| Archivo | Uso |
|---|---|
| `avatar-roger-frente-v2.jpg` | Pose frontal. **Pose base**: carga inicial, táctil y movimiento reducido. |
| `avatar-roger-izquierda-v2.jpg` | Pose mirando hacia la izquierda. |
| `avatar-roger-derecha-v2.jpg` | Pose mirando hacia la derecha. |
| `avatar-poses-v2.jpg` | Tira de vista previa con las tres poses (solo referencia, no publicar). |
| `avatar-roger-planos-v1.jpg` | Primera versión del avatar. Queda como respaldo; no usar en el hero. |
| `foto-referencia-linkedin.jpg` | Foto real de referencia con marco #OPENTOWORK. **No publicar.** |
| `IMG20261007185538.jpg`, `IMG20261007185541.jpg`, `IMG20261007185546.jpg`, `IMG20261007185555.jpg` | Fotos reales y casuales de Roger en casa. **Solo referencia, no publicar.** |

Las tres poses v2 son ilustraciones en estilo de planos facetados, con sudadera oscura y luz de contorno violeta y menta, sobre fondo azul medianoche con una cuadrícula tenue. Roger puede enviar más fotos o una versión nueva del avatar, así que el componente debe permitir reemplazar las imágenes sin cambiar la lógica.

### Preparación de las imágenes

1. **Quitar el fondo** de las tres poses y exportarlas a **PNG o WebP con transparencia**, para que el avatar se integre con el fondo del hero, el patrón modular o el tema claro. Conservar la luz de contorno violeta y menta (borde semitransparente, sin halo del fondo azul).
2. Alinear las tres poses: mismo lienzo, mismo tamaño de cabeza y misma línea de hombros, para que el cambio de pose no "salte". Si hace falta, recortar o desplazar cada imagen hasta que coincidan.
3. Exportar en dos tamaños (por ejemplo 640 y 1024 px de ancho) y servir con `srcset`. Objetivo: cada pose por debajo de ~120 KB en WebP.
4. Revisar que los rasgos faciales se mantengan fieles a Roger.

### Interacción

- El avatar **cambia o hace fundido cruzado entre las poses izquierda, frontal y derecha según la posición horizontal del cursor** en la ventana (o dentro del hero).
- Zonas sugeridas según la X del cursor normalizada (0 = borde izquierdo, 1 = borde derecho):
  - 0,00–0,38: pose izquierda.
  - 0,38–0,62: pose frontal (zona central).
  - 0,62–1,00: pose derecha.
  - Añadir una pequeña histéresis (~0,03) en los límites para evitar parpadeos cuando el cursor se queda justo en el borde de una zona.
- **Fundido cruzado suave de 250–350 ms** con `cubic-bezier(0.2, 0, 0, 1)` (`--ml-ease-standard`). **Sin cambios bruscos.** Implementación: tres `<img>` superpuestas en posición absoluta; se anima solo `opacity` (y opcionalmente un desplazamiento horizontal de 4–8 px en la dirección de la mirada).
- Suavizar la entrada del cursor con `requestAnimationFrame` y no recalcular en cada evento sin control.
- Opcional: un leve paralaje de la cabeza (máximo 6 px) siguiendo el cursor, solo si no afecta el rendimiento.
- Opcional: reacción a comandos de la terminal (por ejemplo, un pequeño "asentimiento" o brillo menta en el contorno al ejecutar `proyectos`), con duración micro (120–200 ms).
- **Dispositivos táctiles** (`(hover: none), (pointer: coarse)`): mostrar siempre la **pose frontal**, sin seguimiento.
- **`prefers-reduced-motion: reduce`**: mostrar siempre la **pose frontal**, sin fundidos ni paralaje.
- Cuando el cursor sale de la ventana, volver a la pose frontal con el mismo fundido.
- Accesibilidad: el avatar es decorativo; `alt=""` en las poses laterales y un solo texto alternativo descriptivo en la frontal, por ejemplo `alt="Ilustración de Roger Calvo"`. No debe recibir foco ni bloquear clics.
- Carga: precargar las tres poses después del contenido principal (`<link rel="preload">` solo para la frontal) para que el primer cambio no muestre un hueco.

Ejemplo de lógica (orientativo):

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
const poses = { left: el.querySelector('[data-pose=left]'), front: el.querySelector('[data-pose=front]'), right: el.querySelector('[data-pose=right]') };
let current = 'front';
function setPose(next) {
  if (next === current) return;
  current = next;
  for (const [k, img] of Object.entries(poses)) img.style.opacity = k === next ? '1' : '0';
}
if (!reduce && !touch) {
  addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth;
    setPose(x < 0.38 ? 'left' : x > 0.62 ? 'right' : 'front');
  }, { passive: true });
  document.addEventListener('pointerleave', () => setPose('front'));
}
```

```css
.avatar img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain;
  opacity: 0; transition: opacity 300ms var(--ml-ease-standard); }
.avatar img[data-pose=front] { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .avatar img { transition: none; } }
```

Alternativa futura: si Roger quiere seguimiento continuo de la mirada, se puede separar la pose frontal en capas (pupilas, cabeza, capucha) o vectorizarla a SVG y mover solo las pupilas. No es necesario para la primera versión.

## 5. Sobre mí

- Texto en primera persona: quién es Roger, qué construye (software a medida, plataformas web, automatización, infraestructura) y cómo trabaja.
- **Foto:** está pendiente que Roger envíe una **foto profesional**. Mientras tanto, usar un marcador con el símbolo o dejar el espacio reservado con proporción fija para evitar saltos de diseño. **No usar** la foto de LinkedIn con el marco #OPENTOWORK ni las fotos casuales `IMG2026100718555x.jpg`, que son solo referencia.

## 6. Proyectos y formato de caso de estudio

Mostrar solo estos proyectos públicos:

| Proyecto | Repositorio | Demo | Qué mostrar |
|---|---|---|---|
| ¡Qué Merengón! · sitio web interactivo | https://github.com/RogerC17/que-merengon-web | https://rogerc17.github.io/que-merengon-web/ | Identidad visual y sitio para una marca de postres de Manizales: carrusel en arco, sección ligada al scroll, tarjetas 3D, armador de combos y pedido por WhatsApp. HTML, CSS, JavaScript y Vite. |
| Eric Montiel · portafolio de tatuajes | https://github.com/RogerC17/eric-montiel-portafolio | https://rogerc17.github.io/eric-montiel-portafolio/ | Propuesta visual de portafolio para un tatuador de Bogotá (blackwork e ilustrativo). HTML, CSS y JavaScript. |
| Guía Cultural AR · demo | https://github.com/RogerC17/guia-cultural-ar-demo | https://rogerc17.github.io/guia-cultural-ar-demo/ | Demo web de una guía cultural con realidad aumentada, archivos estáticos, audio y objetivos. |
| Portafolio de Alejandro Linares | https://github.com/RogerC17/portafolio-alejandro | Sin demo pública confirmada (GitHub Pages devuelve 404) | Portafolio digital sobre gobernanza digital, tecnología y liderazgo. Next.js, React, TypeScript y Tailwind. Enlazar solo el repositorio salvo que Roger confirme una URL publicada. |

No incluir repositorios privados ni contenido de clientes internos (por ejemplo, aula-breve o logística de Canal Trece), ni credenciales.

Formato de cada caso de estudio:

1. Portada: nombre, una frase de qué es, rol de Roger, año, stack y enlaces (demo y código).
2. Contexto y objetivo.
3. Proceso: decisiones de diseño y técnicas.
4. Solución: 2–4 capturas o clips cortos con descripción.
5. Retos y cómo se resolvieron.
6. Resultado y aprendizajes (sin métricas inventadas).
7. Navegación al proyecto siguiente.

## 7. Referencias de motionsites.ai

Todas las páginas consultadas el 29 de diciembre de 2026 indican **License: Free** e incluyen prompt o código HTML. Los términos de MotionSites permiten copiar el prompt y el código en proyectos propios y modificarlos, pero **prohíben revender, redistribuir o compartir el texto del prompt o el código fuente**. Por eso este documento no reproduce prompts ni código de MotionSites: describe qué tomar de cada referencia y propone una adaptación propia. El texto de los prompts y el código no aparece en el HTML público de las páginas (se obtiene con los botones "Copy Prompt" / "Copy full code"), así que las adaptaciones se basan en la descripción y la vista previa públicas.

| Referencia | Enlace | Licencia | Sección destino | Qué tomar |
|---|---|---|---|---|
| Axon | https://motionsites.ai/design/axon | Free | Hero (fondo), Proyectos (filtros) | Fondo oscuro técnico con esferas de puntos luminosos, etiquetas de filtro y texto tipo máquina de escribir con toques violeta. |
| Viktor (creative-portfolio) | https://motionsites.ai/design/creative-portfolio | Free | Encabezado y navegación | Menú numerado, reloj en vivo y lista de proyectos visuales en movimiento. |
| Bento Morph Studio (Sonu Studio) | https://motionsites.ai/design/bento-morph-studio | Free | Proyectos | Mosaico bento de tarjetas redondeadas que cambia de composición al hacer scroll. |
| CodeNest | https://motionsites.ai/design/codenest-hero | Free | Hero (fondo) | Líneas de código luminosas de fondo y titular grande. |
| Casebook | https://motionsites.ai/design/casebook | Free | Caso de estudio | Lupa que revela detalles y paso de página entre casos. |
| 3D Jack | https://motionsites.ai/design/3d-jack-portfolio-hero | Free | Hero | Composición con nombre enorme y personaje ilustrado grande en el centro. |
| CRT Dive (Phosphor) | https://motionsites.ai/design/crt-dive | Free | Terminal (opcional) | Ambiente retro de monitor CRT. Usar solo un efecto sutil de líneas de barrido en la terminal; descartar si resta legibilidad. |
| Container Portfolio (Nadia) | https://motionsites.ai/design/container-portfolio | Free | — | **Descartada**: estética coral y contenedores 3D que no encajan con la paleta ni el tono técnico. |

### Adaptaciones propuestas

**Axon → Hero y filtros de proyectos**
- Fondo del hero en #101827 con una nube de puntos en #726BFF y algunos en #8FF0CE, dibujada en `canvas` 2D (sin Three.js si no hace falta). Movimiento lento, pausado cuando la pestaña no está visible.
- Texto de la terminal del hero escrito carácter a carácter: `$ whoami` → `roger-calvo · desarrollador de software`. Duración total ≤ 1,5 s; con movimiento reducido, mostrar el texto completo.
- Filtros de proyectos como etiquetas: `Todos`, `Frontend`, `Full stack`, `AR`. Cambio de filtro con fundido de 160 ms.

**Viktor → Encabezado**
- Navegación con números en JetBrains Mono: `01 Proyectos  02 Sobre mí  03 Habilidades  04 Contacto`.
- Reloj en vivo de Bogotá (`Intl.DateTimeFormat` con `America/Bogota`), actualizado cada segundo, marcado `aria-hidden` si distrae a lectores de pantalla, o con texto alternativo estático.
- En pantallas pequeñas, menú desplegable accesible con botón y `aria-expanded`.

**Bento Morph Studio → Proyectos**
- Cuadrícula bento de 4 proyectos: ¡Qué Merengón! ocupa la celda grande; los demás, celdas medianas.
- Al hacer scroll, las celdas se reacomodan suavemente (600–900 ms, `cubic-bezier(0.65, 0, 0.35, 1)`) usando transformaciones, sin cambiar el orden del DOM.
- En móvil y con movimiento reducido: cuadrícula estática de una columna.

**CodeNest → Fondo del hero**
- Columnas verticales de fragmentos de código en menta a baja opacidad detrás del titular, con desplazamiento vertical lento. Decorativo (`aria-hidden`), sin afectar el contraste del texto.
- Combinar con Axon solo si no se sobrecarga: elegir uno de los dos fondos.

**Casebook → Caso de estudio**
- En las capturas del caso, una "lupa" que sigue el cursor y muestra un detalle ampliado (por ejemplo, un fragmento de código o un detalle de interfaz). Solo con ratón; en táctil, mostrar la imagen completa con un botón "Ver detalle".
- Transición entre casos como paso de página suave (600–900 ms) o, más simple, fundido lateral.

**3D Jack → Hero**
- Nombre "ROGER CALVO" en tipografía grande detrás o junto al avatar, con el avatar de tres poses al frente o a un lado.
- Entrada: el nombre aparece con desplazamiento vertical de 16–32 px y fundido (400–700 ms, `cubic-bezier(0.16, 1, 0.3, 1)`), y luego el avatar.

**CRT Dive → Terminal (opcional)**
- Líneas de barrido muy sutiles sobre la terminal, estáticas, sin parpadeo. Desactivar con movimiento reducido si se animan.

## 8. Movimiento

Tomado de `brand-tokens.json` y `mattlogic.css`:

| Tipo | Duración | Uso |
|---|---|---|
| Micro | 120–200 ms | Hover, foco, botones, cambios de color |
| Entrada | 400–700 ms | Aparición de secciones, tarjetas, titulares |
| Página | 600–900 ms | Transiciones entre páginas o vistas |
| Cambio de pose del avatar | 250–350 ms | Fundido cruzado entre poses |

- Curvas: estándar `cubic-bezier(0.2, 0, 0, 1)`, entrada `cubic-bezier(0.16, 1, 0.3, 1)`, salida `cubic-bezier(0.4, 0, 1, 1)`, enfatizada `cubic-bezier(0.65, 0, 0.35, 1)`.
- Escalonado: 60–90 ms entre elementos.
- Desplazamiento: 2–4 px en microinteracciones; 16–32 px en entradas.
- Animar solo `transform` y `opacity`.
- Animaciones ligadas al scroll: discretas, sin secuestrar el scroll ni bloquear la navegación.
- **`prefers-reduced-motion: reduce`**: quitar desplazamientos, escalonados y animaciones ligadas al scroll; dejar solo cambios de opacidad de hasta 150 ms o ningún movimiento. El contenido debe verse completo sin animación.

## 9. SEO e imagen para compartir

- `<title>`: `Roger Calvo · Desarrollador de software`.
- Meta descripción: una frase sobre backend, frontend, infraestructura y automatización, en Bogotá.
- `og:image` y `twitter:image`: `brand/MattLogic/social/og-roger-calvo-1200x630.png` (1200 × 630), con `twitter:card = summary_large_image`.
- Favicon: `brand/MattLogic/favicon/`.
- Datos estructurados `Person` (nombre, rol, `sameAs` con GitHub https://github.com/RogerC17 y LinkedIn cuando Roger lo confirme).
- `sitemap.xml`, `robots.txt`, URL canónica y etiquetas `hreflang` si se añade inglés.
- Un solo `<h1>` con el nombre.

## 10. Accesibilidad

- Contraste según la tabla del manual: texto normal ≥ 4,5:1; texto grande y gráficos ≥ 3:1.
- Navegación completa con teclado, foco visible (anillo de 2 px con el color de foco del tema) y enlace "Saltar al contenido".
- Textos alternativos en imágenes de proyectos; avatar decorativo según la sección 4.
- Respetar `prefers-reduced-motion` y el tema del sistema.
- Objetivos táctiles de al menos 44 × 44 px.
- Terminal interactiva: también usable con teclado y con alternativa visible (los mismos enlaces fuera de la terminal).

## 11. Rendimiento

- Lighthouse ≥ 95 en rendimiento, accesibilidad, buenas prácticas y SEO, en móvil y escritorio.
- LCP < 2,5 s, CLS < 0,1, INP < 200 ms.
- JavaScript inicial ≤ 150 KB comprimido; cargar efectos pesados (canvas, lupa) de forma diferida.
- Imágenes en WebP/AVIF con tamaños responsivos y `loading="lazy"` fuera del hero.
- Fuentes locales con `font-display: swap` y precarga de la fuente del titular.
- Stack sugerido: Astro (o Next.js si se prefiere React) con CSS propio basado en `mattlogic.css`; despliegue en Cloudflare Pages, Vercel o GitHub Pages.

## 12. Criterios de aceptación

- [ ] La marca visible principal es "Roger Calvo"; MattLogic solo aparece como firma en el pie.
- [ ] Se usan los tokens de `brand/MattLogic/`, con tema claro y oscuro funcionando.
- [ ] El hero usa las tres poses v2 sin fondo (PNG/WebP transparente), cambia entre izquierda, frente y derecha según la X del cursor con fundido de 250–350 ms y sin saltos.
- [ ] En táctil y con movimiento reducido, el hero muestra solo la pose frontal.
- [ ] "Sobre mí" no publica la foto de LinkedIn ni las fotos casuales; usa marcador hasta recibir la foto profesional.
- [ ] Se muestran los 4 proyectos públicos con enlaces correctos y casos de estudio con el formato de la sección 6.
- [ ] No hay repositorios privados, contenido interno ni credenciales.
- [ ] `prefers-reduced-motion` desactiva desplazamientos y animaciones ligadas al scroll.
- [ ] Navegación por teclado completa y foco visible.
- [ ] Metadatos, OG de Roger Calvo y favicon 2.0 configurados.
- [ ] Lighthouse ≥ 95 en las cuatro categorías.
- [ ] Revisado en móvil, tableta y escritorio.

## 13. Pendientes de Roger

- Foto profesional para "Sobre mí".
- Posibles nuevas versiones del avatar o fotos adicionales.
- Confirmar URL pública del portafolio de Alejandro Linares, si existe.
- Confirmar correo de contacto, LinkedIn y dominio del sitio.
