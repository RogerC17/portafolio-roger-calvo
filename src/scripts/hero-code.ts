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

export function initHeroCode() {
  const el = document.querySelector<HTMLElement>('[data-hero-code]');
  if (!el) return;

  const cols = 4;
  const lines = Array.from({ length: cols }, (_, col) => {
    const chunk = [...SNIPPETS, ...SNIPPETS]
      .slice(col, col + 10)
      .join('\n');
    return `<div class="code-col" style="--delay:${col * 2}s">${chunk}\n${chunk}</div>`;
  }).join('');

  el.innerHTML = lines;

  if (!document.getElementById('hero-code-style')) {
    const style = document.createElement('style');
    style.id = 'hero-code-style';
    style.textContent = `
      [data-hero-code] { display:grid; grid-template-columns:repeat(4,1fr); gap:1.5rem; padding:2rem; }
      [data-hero-code] .code-col { animation: code-drift 28s linear infinite; animation-delay: var(--delay); }
      @keyframes code-drift { from { transform: translateY(0); } to { transform: translateY(-40%); } }
      @media (prefers-reduced-motion: reduce) {
        [data-hero-code] .code-col { animation: none; }
      }
      @media (max-width: 800px) {
        [data-hero-code] { grid-template-columns: repeat(2,1fr); opacity: 0.08; }
      }
    `;
    document.head.appendChild(style);
  }
}
