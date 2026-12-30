# Brief para Devman · Animaciones móviles del portafolio de Roger Calvo

29 de diciembre de 2026. Auditoría sobre el commit `4854651` de `RogerC17/portafolio-roger-calvo` y el sitio en vivo https://rogerc17.github.io/portafolio-roger-calvo/.

Comentario de Roger desde su celular: «en celular la interacción es mínima y no tiene animaciones de motion sites como las que me propusiste».

**Este brief reemplaza** las reglas del handoff original (`referencias/HANDOFF_DEVMAN_PORTAFOLIO.md`) que apagaban el movimiento en táctil: avatar solo frontal en táctil (secciones 4 y 12), bento estático en móvil y lupa solo con ratón (sección 7). En celular no se desactiva el movimiento: se adapta al tacto y al scroll. Solo `prefers-reduced-motion: reduce` lo reduce.

Evidencia de la auditoría: `/workspace/mattlogic/portafolio/auditoria-movil/`.

## 1. Diagnóstico

### Errores que hay que corregir primero (P0)

| # | Problema | Dónde | Corrección |
|---|---|---|---|
| 1 | **Las 4 tarjetas de proyectos quedan invisibles** (opacidad 0) en celular y escritorio. La transición CSS de `opacity`/`transform` choca con el `gsap.from` + ScrollTrigger. Al quitar esa transición en la prueba, las tarjetas vuelven a verse. Con movimiento reducido sí se ven. | `src/components/Projects.astro:116-118` y `src/scripts/motion.ts:55-70` | Quitar la transición CSS del elemento que anima GSAP y usar `gsap.fromTo` con estado final explícito. |
| 2 | El hero parpadea: el nombre y el avatar se pintan, desaparecen al cargar GSAP (~0,5 s) y vuelven a entrar. | `src/scripts/motion.ts:10-38` | Hacer la entrada del hero con CSS (`@keyframes`) desde el primer pintado, sin esperar a GSAP. |
| 3 | El recorte del avatar dejó transparentes el pelo y la sudadera, y el fondo de código se ve a través. | `public/images/avatar/*.webp` | Rehacer el recorte desde los JPG v2 conservando pelo y sudadera opacos, sin alterar los rasgos. |
| 4 | Las portadas de los proyectos son marcadores de color (5–9 KB) y la galería repite la misma imagen. | `public/images/projects/`, `src/pages/proyectos/[slug].astro:100-123` | Capturas reales de cada demo (2–4 por caso). Para el portafolio de Alejandro, capturar una ejecución local. |
| 5 | El filtro oculta de golpe y deja las tarjetas ocultas enfocables con teclado. | `src/components/Projects.astro:125-132`, `src/scripts/projects-filter.ts:15-19` | GSAP Flip con `hidden` o `inert` al terminar. |

### Por qué el celular se siente estático

1. `src/scripts/avatar.ts:18,48`: en táctil el avatar se queda fijo en la pose frontal. `src/components/Avatar.astro:51` además desactiva `pointer-events`.
2. `src/scripts/motion.ts:40-53`: toda la coreografía es un fundido de 24 px una sola vez. No hay ningún `scrub` ni paralaje.
3. `src/scripts/motion.ts:55-70`: el bento no se transforma; solo tenía una entrada, que además falla. `src/components/Projects.astro:192-205` lo pasa a una columna plana.
4. Solo 6 elementos tienen `data-reveal` (`About.astro:7,26`, `Skills.astro:16`). Los títulos de Proyectos y Habilidades, la Terminal y Contacto no tienen entrada.
5. `src/scripts/motion.ts:46`: el escalonado `(i % 4) * 0.07` no se percibe en una columna y retrasa elementos sueltos.
6. `src/scripts/hero-type.ts:41`: la escritura arranca al cargar, pero en celular la terminal del hero está fuera de pantalla (y≈847 px en una vista de 664 px).
7. `src/scripts/header.ts:10`: el menú móvil se abre con `hidden`, sin animación. `src/components/Header.astro:213-217` oculta el reloj de Bogotá.
8. `src/pages/proyectos/[slug].astro:170-177`: la lupa se apaga en táctil y «Ver detalle» solo hace un zoom fijo de 1,25. La página del caso no carga `motion.ts` (`:159-164`).
9. `src/scripts/terminal.ts:83-88`: la terminal solo responde al teclado.
10. Microinteracciones solo en `:hover` (`src/styles/global.css:47,130,142`, `src/components/Contact.astro:70`). No hay ningún `:active`.
11. `src/scripts/hero-code.ts:30-38`: columnas de 399 px que se desbordan, un bucle que salta (`-40%`) y la opacidad móvil 0,08 anulada por el CSS con alcance de `Hero.astro:71`.
12. `src/scripts/hero-dots.ts:28-34,56-60`: puntos sueltos muy lentos, sin forma de esfera, que siguen corriendo fuera de pantalla.

`prefers-reduced-motion` no es la causa: con `no-preference` GSAP sí se ejecuta. `global.css:179-186` es amplio, pero solo aplica cuando el usuario lo pide.

## 2. Brechas frente al plan

| Elemento | Escritorio | Celular | Falta |
|---|---|---|---|
| Poses del avatar | Cambian con el cursor | Fijo de frente | Interacción táctil, reposo vivo, recorte correcto |
| Terminal | Escritura en el hero; terminal con teclado | Escritura fuera de vista; sin chips | Escritura al verse, chips, reacción del avatar |
| Mosaico bento | Cuadrícula fija e invisible | Una columna e invisible | Transformación con el scroll, filtro animado |
| Casos y lupa | Aro que escala toda la imagen | Zoom fijo con botón | Lupa real, capturas reales, transición entre casos |
| Fondo CodeNest | Código tenue desbordado | Igual, y se filtra por el avatar | Columnas ajustadas, bucle limpio, un solo fondo |
| Menú numerado y reloj | Sí | Desplegable sin animación, sin reloj | Menú a pantalla completa escalonado con reloj |
| Nombre gigante | 104 px a un lado | 55 px debajo del avatar | Composición superpuesta tipo 3D Jack |
| Coreografía de scroll | Fundidos únicos | Igual | Animación ligada al scroll y transiciones de sección |
| Microinteracciones | Hover básico | Casi nada | Respuesta al presionar |

## 3. Reglas de movimiento

- Solo `transform` y `opacity`. Nada de animar `top`, `left`, `width`, `height` ni `filter`.
- Entradas: 400–700 ms, escalonado 60–90 ms, salida suave (`expo.out` o `power3.out`; en CSS `--ml-ease-entrance`).
- Micro: 120–200 ms. Poses: 250–350 ms. Página: 600–900 ms.
- Usar `gsap.matchMedia()` con ramas para escritorio, móvil y movimiento reducido. Nunca un `return` global por ser táctil.
- `ScrollTrigger.config({ ignoreMobileResize: true })`. No secuestrar el scroll. Evitar `pin` largos en móvil.
- No mezclar `transition` CSS y GSAP sobre la misma propiedad del mismo nodo. Para la presión, usar un nodo interno o la propiedad `scale`.
- Todo gesto debe poder interrumpirse (`overwrite: 'auto'`, `gsap.quickTo`).
- Con `prefers-reduced-motion: reduce`: contenido completo y visible, sin desplazamientos ni `scrub`.
- Rendimiento: Lighthouse móvil ≥ 90 (objetivo ≥ 95). Cargar Flip y Draggable de forma diferida. Pausar bucles fuera de pantalla con IntersectionObserver.
- El contenido debe verse si falla JavaScript: ocultar `[data-reveal]` solo bajo una clase `.js-motion`.

## 4. Plan por prioridad

### P0 · Arreglos
Aplicar la tabla de la sección 1. Suavizar el patrón de fondo (`global.css:19-23`) pasándolo a un `body::before` fijo con opacidad ~0,25 en oscuro y ~0,08 en claro.

### P1 · Avatar táctil (3D Jack)
- **Arrastre horizontal** sobre el avatar: `pointerdown/move/up` con `touch-action: pan-y` para no bloquear el scroll. Reutilizar `poseFromX` y `setPose`. Al soltar, volver al frente tras 600 ms.
- **Scroll:** con `ScrollTrigger` en el hero (`start: 'top top'`, `end: 'bottom 40%'`), la pose pasa de frente a izquierda o derecha según el avance, y el avatar baja con paralaje (`yPercent: 12`, `scrub: 0.6`).
- **Inclinación opcional:** botón discreto «Seguir inclinación» que llama a `DeviceOrientationEvent.requestPermission()` en iOS. Usar `gamma` con umbral de ±12°. Nunca pedir permiso al cargar.
- **Reposo:** respiración en `[data-hero-avatar]` (`scale: 1.015`, `y: -4`, 3,2 s, `sine.inOut`, `yoyo`, `repeat: -1`) y una mirada lateral ocasional cada 5–7 s si nadie interactúa. No simular parpadeo sobre el raster. Pausar fuera de pantalla.
- **Reacción a la terminal:** asentimiento (`y: 6`, 180 ms, `yoyo`) al terminar la escritura del hero.

### P1 · Composición del hero con nombre gigante (3D Jack)
- En móvil, nombre a todo el ancho (`clamp(3.6rem, 21vw, 6rem)`) detrás del avatar, que se superpone por delante.
- Entrada CSS: cada palabra sube 32 px con fundido en 650 ms, escalonadas 80 ms; el avatar entra 150 ms después en 700 ms; rol y botones siguen con 75 ms.
- Al hacer scroll, las dos palabras se separan en X (±12 %, `scrub: 0.5`).

### P1 · Proyectos: pila con morph y filtro (Bento Morph Studio, Axon)
- En móvil, tarjetas apiladas con `position: sticky` (`top: calc(var(--ml-header-h) + 16px + i*12px)`). Cada tarjeta se encoge a `scale: 0.92` y baja a `opacity: 0.6` cuando la siguiente la cubre (`scrub: true`).
- Entrada por tarjeta: `y: 40`, `scale: 0.96`, `opacity: 0` → reposo, 600 ms, `expo.out`, con su propio ScrollTrigger.
- Paralaje interno de la portada: `yPercent: -8 → 8` con `scrub`.
- Filtros con `Flip.getState` y `Flip.from` (500 ms, `power3.inOut`, `stagger: 0.06`).
- En escritorio, implementar la transformación bento pendiente con Flip o una timeline con `scrub`.

### P1 · Menú numerado a pantalla completa (Viktor)
- Panel `position: fixed; inset: 0; height: 100dvh` con ítems grandes (≈2,2rem) y el reloj de Bogotá dentro.
- Timeline: fondo `opacity` 200 ms; ítems `y: 32`, `opacity: 0` → 0/1, 500 ms, `expo.out`, `stagger: 0.075`. Cierre con `timeScale(1.6).reverse()`.
- El ícono de hamburguesa pasa a X con `transform` en 180 ms.
- Accesibilidad: `aria-expanded`, foco atrapado, Escape, devolver el foco y bloquear el scroll del fondo.

### P1 · Terminal táctil (Axon, CRT Dive)
- Hero: iniciar la escritura con IntersectionObserver (`threshold: 0.6`).
- Sección Terminal: al entrar en vista, escribir y ejecutar `help` una vez (≈40 ms por carácter), sin abrir el teclado.
- Chips táctiles `help`, `proyectos`, `stack`, `contacto`, `clear` (mínimo 44 px) que llaman a `run()`.
- Cada línea de salida entra con `opacity` y `y: 6` en 160 ms.
- Input de 16 px para evitar el zoom de iOS, `autocapitalize="off"` y `enterkeyhint="send"`.
- CRT: barrido sutil con una franja que baja (`yPercent`, 6 s, lineal, opacidad ≤ 0,06), pausada fuera de pantalla.

### P1 · Respuesta al presionar (todas)
- `:active { scale: 0.97 }` con `transition: scale 140ms var(--ml-ease-standard)` en botones, chips, filtros, tarjetas, enlaces de contacto y menú.
- Encerrar los `:hover` en `@media (hover: hover)`.
- `navigator.vibrate?.(8)` solo en filtros, chips y apertura del menú, y nunca con movimiento reducido.
- `-webkit-tap-highlight-color: transparent` solo donde exista esta respuesta.

### P1 · Coreografía de scroll y transiciones de sección (Axon, Viktor)
- Cada encabezado de sección (etiqueta, título, texto) entra escalonado: `y: 28`, 600 ms, `expo.out`, `stagger: 0.075`.
- `ScrollTrigger.batch('[data-reveal]')` para agrupar lo que entra junto.
- Una línea de progreso de lectura bajo el encabezado (`scaleX` con `scrub`).
- Transición entre secciones: un número grande de sección (01–04) en el fondo que se desplaza con `scrub` (`yPercent: 30 → -30`, opacidad 0,06).
- Foto de «Sobre mí»: entrada con `scale: 1.08 → 1` dentro del marco y paralaje suave con `scrub`.
- Contacto: enlaces escalonados 75 ms.

### P2 · Lupa táctil y paso entre casos (Casebook)
- Lupa real: un círculo de 140 px con una copia ampliada (×2) de la imagen, recortada con `overflow: hidden` y `border-radius: 50%`. Mover el círculo y su contenido con `gsap.quickTo` sobre `x`/`y`.
- En táctil, el botón «Lupa» (`aria-pressed`) activa el modo; entonces arrastrar mueve la lupa (`touch-action: none` solo en ese modo). Mantener pulsado 300 ms también la activa.
- Alternativa sin gesto: el mismo botón muestra el detalle ampliado.
- Revelar bajo la lupa una capa con un fragmento de código o una nota técnica del proyecto.
- Paso entre casos con View Transitions entre documentos (`@view-transition { navigation: auto; }`): deslizamiento lateral de 600 ms. Respaldo: entrada CSS del contenido.
- Entradas de los bloques del caso con el mismo sistema de `motion.ts`.

### P2 · Fondo del hero (CodeNest o Axon)
- Elegir uno. Recomendado: CodeNest con columnas `minmax(0, 1fr)`, bucle exacto de `-50%` sobre contenido duplicado, 20–30 s lineal, opacidad 0,10–0,14 y una máscara que despeje la zona del texto.
- Si se conserva Axon: una esfera de puntos 2D que gira despacio y reacciona levemente al toque. Pausar con IntersectionObserver.

### P2 · Habilidades deslizables (Bento Morph Studio, Viktor)
- En móvil, carrusel horizontal con `scroll-snap-type: x mandatory` y tarjetas al 85 % del ancho.
- Al cambiar de tarjeta, la activa pasa a `scale: 1` y las demás a 0,94 (resorte con `back.out(1.4)`, 400 ms) mediante IntersectionObserver.
- Indicador de posición y acceso completo por teclado.
- Los ítems de cada tarjeta entran escalonados 60 ms.

### P2 · Ensamble de planos y del símbolo ML (Bento Morph Studio, 3D Jack)
- Para respetar que MattLogic solo aparece en el pie, ensamblar el símbolo ML en el pie: SVG en línea con sus 3 trazos, que llegan desde distintas direcciones (`x`, `y`, `rotate`, `opacity`) con `scrub: 0.6` entre `top 95%` y `bottom bottom`.
- En el hero, 3–4 planos geométricos decorativos detrás del avatar que se juntan al cargar (700 ms, `expo.out`, `stagger: 0.08`) y se separan con el scroll.

### P3 · Extras
- Cambio de tema con View Transition circular desde el botón (solo si se usa `clip-path` como excepción medida; si no, fundido de 200 ms).
- Lista de proyectos en movimiento tipo marquesina (Viktor) con `xPercent`, pausable.

## 5. Criterios de aceptación

En un celular real o emulado (390 × 664, táctil, `prefers-reduced-motion: no-preference`):

- [ ] Las 4 tarjetas de proyectos se ven al llegar a ellas y siguen visibles tras filtrar.
- [ ] El hero entra una sola vez, sin parpadeo.
- [ ] El avatar es opaco en pelo y sudadera.
- [ ] Al arrastrar horizontalmente sobre el avatar cambia de pose, y el scroll vertical sigue funcionando.
- [ ] El avatar respira en reposo y cambia de pose con el scroll.
- [ ] El nombre gigante y el avatar forman una composición superpuesta que se mueve con el scroll.
- [ ] La escritura del hero empieza cuando la terminal entra en pantalla.
- [ ] Las tarjetas de proyectos entran una a una y se apilan con transformación ligada al scroll.
- [ ] Los filtros reacomodan las tarjetas con animación.
- [ ] El menú se abre a pantalla completa con ítems escalonados y muestra el reloj de Bogotá.
- [ ] La terminal escribe sola al verse y los chips ejecutan comandos sin abrir el teclado.
- [ ] Cada sección tiene una entrada visible y escalonada.
- [ ] Todo elemento pulsable responde al presionar.
- [ ] La lupa funciona con el dedo sobre capturas reales y el paso al siguiente caso está animado.
- [ ] El símbolo ML del pie se ensambla con el scroll.
- [ ] No hay desbordamiento horizontal.
- [ ] Con movimiento reducido, todo el contenido es visible y estático.
- [ ] Escritorio conserva o mejora lo que ya tenía.
- [ ] Lighthouse móvil ≥ 90 en rendimiento (objetivo ≥ 95) y ≥ 95 en las demás categorías. CLS < 0,1.

## 6. Cómo verificar

1. `npm run build` sin errores.
2. Prueba de Playwright con `devices['iPhone 13']` y `devices['Pixel 7']`, `reducedMotion: 'no-preference'`:
   - opacidad final de `[data-project-card]` igual a 1;
   - cambio de `[data-pose].is-active` tras un arrastre;
   - `scrollWidth <= innerWidth`;
   - el menú abre, cierra con Escape y muestra el reloj;
   - un chip de la terminal produce salida;
   - con `reducedMotion: 'reduce'` todo es visible.
3. Adjuntar al PR videos de Playwright en móvil: recorrido completo, arrastre del avatar, menú, filtros, terminal y lupa.
4. Adjuntar el resultado de Lighthouse móvil (mediana de 3 ejecuciones) y una captura de escritorio a 1440 px.
5. Publicar la vista previa y pasarle el enlace a Roger.

## 7. Uso de skills

- **Graphify** para consultar el código antes de editar.
- **Ponytail** por defecto: el cambio mínimo que resuelva cada punto, reutilizando `motion.ts`, `avatar.ts` y `terminal.ts`.
- **Superpowers** solo para planear y para verificar antes del PR.
- **Skills de Emil** para el movimiento: `animate`, `choreograph`, `interrupt-ui`, `animation-performance` y `review-animations` (esta última antes de abrir el PR).
- Incluir en el PR el desglose de tokens ahorrados, como en Aula Breve.

## 8. Referencias

Adaptaciones propias; no copiar ni redistribuir prompts o código de MotionSites.

- Axon: https://motionsites.ai/design/axon
- Viktor: https://motionsites.ai/design/creative-portfolio
- Bento Morph Studio: https://motionsites.ai/design/bento-morph-studio
- CodeNest: https://motionsites.ai/design/codenest-hero
- Casebook: https://motionsites.ai/design/casebook
- 3D Jack: https://motionsites.ai/design/3d-jack-portfolio-hero
- CRT Dive: https://motionsites.ai/design/crt-dive
