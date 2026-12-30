const SNIPPETS = [
  'const stack = ["backend","frontend","infra"];',
  'function build(intent) { return ship(intent); }',
  'export async function deploy(site) { await pages(site); }',
  'type Pose = "left" | "front" | "right";',
  'if (prefersReducedMotion) return staticView();',
  'scroll.trigger({ once: true, start: "top 80%" });',
  'const theme = matchMedia("(prefers-color-scheme: dark)");',
  'git commit -m "feat: portafolio roger calvo"',
];

/** Columnas de código en bucle exacto −50 % (fondo del hero). */
export function initHeroCode() {
  const el = document.querySelector<HTMLElement>('[data-hero-code]');
  if (!el) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cols = 4;
  const lines = Array.from({ length: cols }, (_, col) => {
    const chunk = [...SNIPPETS, ...SNIPPETS].slice(col, col + 10).join('\n');
    return `<div class="code-col" style="--delay:${col * 2.5}s"><div class="code-col__track">${chunk}\n${chunk}</div></div>`;
  }).join('');

  el.innerHTML = lines;

  if (!document.getElementById('hero-code-style')) {
    const style = document.createElement('style');
    style.id = 'hero-code-style';
    style.textContent = `
      [data-hero-code] {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1.25rem;
        padding: 2rem 1.25rem;
        opacity: 0.12;
        mask-image: linear-gradient(90deg, transparent, #000 12%, #000 78%, transparent),
          linear-gradient(180deg, #000 55%, transparent);
        mask-composite: intersect;
        -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 78%, transparent),
          linear-gradient(180deg, #000 55%, transparent);
        -webkit-mask-composite: source-in;
      }
      [data-hero-code] .code-col { overflow: hidden; min-width: 0; }
      [data-hero-code] .code-col__track {
        animation: code-drift 26s linear infinite;
        animation-delay: var(--delay);
        will-change: transform;
      }
      @keyframes code-drift {
        from { transform: translateY(0); }
        to { transform: translateY(-50%); }
      }
      @media (prefers-reduced-motion: reduce) {
        [data-hero-code] .code-col__track { animation: none; }
      }
      @media (max-width: 800px) {
        [data-hero-code] {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          opacity: 0.055;
          /* Se apaga antes del bloque de texto */
          mask-image: linear-gradient(180deg, #000 30%, transparent 55%);
          mask-composite: add;
          -webkit-mask-image: linear-gradient(180deg, #000 30%, transparent 55%);
          -webkit-mask-composite: source-over;
        }
        [data-hero-code] .code-col:nth-child(n + 3) { display: none; }
      }
      /* En táctil el movimiento lo da el parallax de la capa */
      @media (pointer: coarse) {
        [data-hero-code] .code-col__track { animation: none; will-change: auto; }
      }
    `;
    document.head.appendChild(style);
  }

  if (reduce) return;

  const tracks = el.querySelectorAll<HTMLElement>('.code-col__track');
  const io = new IntersectionObserver(
    ([entry]) => {
      tracks.forEach((t) => {
        t.style.animationPlayState = entry?.isIntersecting ? 'running' : 'paused';
      });
    },
    { threshold: 0.05 },
  );
  io.observe(el);
}
