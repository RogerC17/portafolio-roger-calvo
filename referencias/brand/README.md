# MattLogic — identidad 2.0

Nombre: MattLogic. Descriptor: Software a medida. Lema: Software que sigue tu lógica.
Logo reconstruido en vector a partir de la dirección visual aprobada, con color plano y geometría normalizada. El archivo vectorial entregado es la referencia maestra; la imagen de concepto no es el arte final de producción.

La versión 2.0 (29 de diciembre de 2026) conserva el logo maestro de la 1.0 y añade mejoras de legibilidad, accesibilidad, modo oscuro, movimiento y piezas para redes. El detalle está en `manual/MattLogic_Manual_de_Marca_v2.pdf`.

## Cambios de la versión 2.0
- Favicon: símbolo menta (#8FF0CE) sobre azul medianoche, ampliado; trazos algo más gruesos solo en 16 px.
- Símbolo inverso real en blanco hielo (`mattlogic-simbolo-inverso`) y nuevo `mattlogic-simbolo-menta`. En la 1.0, simbolo-inverso era idéntico al principal.
- Tokens y CSS con tema claro y oscuro, variables para todos los colores y pares de contraste aprobados.
- Piezas sociales en `social/`: imágenes OG 1200 × 630 (Roger Calvo y MattLogic), avatar 400 × 400, banners de LinkedIn y GitHub, y firma de correo HTML.
- Manual 2.0 con tabla de contraste, modo oscuro, guía de movimiento, voz de empresa y voz personal, usos incorrectos y aplicaciones.
- Plantilla de documentos con Space Grotesk (títulos) e Inter (texto).

## Archivos
- logos/svg: horizontal, con lema, vertical, símbolo y variantes de color (14 archivos).
- logos/png: las mismas variantes en RGBA, sin fondo. Horizontales de 3000 px y símbolos de 2000 px. No poner la versión blanca, hielo o menta sobre fondo blanco.
- favicon: SVG, ICO y PNG de 16 a 512 px. Estos iconos SÍ tienen fondo azul para que sean visibles.
- manual: manual 2.0 en PDF y Word (se conserva la 1.0 como referencia).
- social: imágenes para compartir, avatar, banners y firma de correo.
- web: ejemplo HTML y CSS con tema claro y oscuro, sin dependencias remotas; abrir index.html con las carpetas del paquete intactas.
- sources: tokens de marca, construcción del símbolo, área de seguridad, patrón y preview.
- Formatos: plantilla de documentos.

## Integración
Preferir SVG; conserva nitidez y no necesita instalar una tipografía para el logo, porque todas las letras son trazados. No incluye imágenes raster incrustadas, scripts ni recursos externos.
Copiar el SVG a /assets/brand/ y usar:
```html
<a href="/" aria-label="MattLogic, inicio">
  <img src="/assets/brand/mattlogic-principal.svg" alt="MattLogic" width="1235" height="299" style="width:240px;height:auto">
</a>
```
En un fondo oscuro usar mattlogic-inverso.svg. Para el símbolo sobre fondo oscuro usar mattlogic-simbolo-inverso.svg (blanco hielo) o mattlogic-simbolo-menta.svg (menta). Si se requiere PNG, cambiar src por mattlogic-principal.png; conservar proporción con height:auto.
Los contenidos editados en el panel no deben modificar el logo maestro.

## Tipografías complementarias
La tipografía del LOGO es un dibujo de letras y no una fuente instalable. No escribir el nombre con otra fuente para reconstruirlo.
Para títulos usar Space Grotesk 600/700, para cuerpo Inter 400/500 y para código JetBrains Mono 400. Las fuentes no se incluyen en este paquete: obtenerlas de los autores, conservar su licencia e instalarlas localmente cuando se necesiten. Si no están instaladas, se usan los respaldos Arial y Consolas.
- Space Grotesk: https://github.com/floriankarsten/space-grotesk
- Inter: https://rsms.me/inter/
- JetBrains Mono: https://www.jetbrains.com/lp/mono/
Las tres familias se distribuyen bajo SIL Open Font License 1.1, según los sitios oficiales consultados el 6 de octubre de 2026.

## Uso
Mantener un margen exterior mínimo de 30 unidades por cada 340 unidades de ancho del símbolo. Mínimo horizontal recomendado: 200 px sin lema, 360 px con lema. Símbolo mínimo: 24 px. Para 16 px usar el favicon suministrado y evaluar en el dispositivo de destino.
No deformar, girar, cambiar proporciones entre símbolo y letras, añadir sombras, usar degradados ni mover las piezas del monograma.
Los colores CMYK del manual son aproximaciones de conversión; solicitar prueba de impresión según papel y perfil ICC.

## Color y contraste
- Tema claro: botones con #5146C8 y texto #F3F6FB (6,34:1); enlaces #5146C8.
- Tema oscuro: botones con #8FF0CE y texto #101827 (13,13:1); enlaces #8E89FF (6,07:1 sobre #101827).
- El violeta de marca #726BFF no alcanza 4,5:1 para texto normal sobre blanco hielo (3,68:1) ni sobre azul (4,45:1): usarlo solo en el logo, gráficos y títulos grandes.
- La menta nunca se usa como texto sobre fondos claros (1,25:1 sobre blanco hielo).
