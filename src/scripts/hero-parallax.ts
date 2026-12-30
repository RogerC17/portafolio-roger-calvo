/**
 * Parallax 3D del hero: capas con profundidad según inclinación / cursor / scroll.
 * Solo transform (+ opacity estática). Suavizado por lerp en rAF.
 */

type Vec = { x: number; y: number };

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type ParallaxApi = {
  setOrientation: (gamma: number, beta: number) => void;
  setEnabled: (on: boolean) => void;
  isEnabled: () => boolean;
};

let api: ParallaxApi | null = null;

export function getParallaxApi() {
  return api;
}

export function initHeroParallax(): ParallaxApi | null {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  const stage = document.querySelector<HTMLElement>('[data-parallax-stage]');
  if (!root || !stage) return null;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    api = {
      setOrientation: () => undefined,
      setEnabled: () => undefined,
      isEnabled: () => false,
    };
    return api;
  }

  const layers = [...stage.querySelectorAll<HTMLElement>('[data-depth]')];
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let target: Vec = { x: 0, y: 0 };
  let current: Vec = { x: 0, y: 0 };
  let tiltEnabled = false;
  let raf = 0;
  let scrollDrive = 0;

  const applyLayer = (el: HTMLElement, nx: number, ny: number) => {
    const depth = Number(el.dataset.depth || 1);
    // Recorrido amplio: el efecto debe leerse a simple vista (gama media / 60 fps)
    const max = 78 * depth;
    const tx = clamp(nx * max, -max, max);
    const ty = clamp(ny * max * 0.78, -max * 0.78, max * 0.78);
    const rx = clamp(-ny * 7.5 * depth, -14, 14);
    const ry = clamp(nx * 9 * depth, -16, 16);
    const z = (depth - 1) * 48;
    el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const tick = () => {
    current.x = lerp(current.x, target.x, 0.14);
    current.y = lerp(current.y, target.y, 0.14);
    for (const el of layers) applyLayer(el, current.x, current.y);
    if (Math.abs(current.x - target.x) > 0.001 || Math.abs(current.y - target.y) > 0.001) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = 0;
    }
  };

  const requestTick = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const setTarget = (x: number, y: number) => {
    target.x = clamp(x, -1, 1);
    target.y = clamp(y, -1, 1);
    requestTick();
  };

  api = {
    setOrientation(gamma: number, beta: number) {
      if (!tiltEnabled) return;
      // Portrait: gamma = izq/der, beta ≈ 45 en reposo — ganancia alta para lectura clara
      const nx = clamp(gamma / 22, -1, 1);
      const ny = clamp((beta - 45) / 28, -1, 1);
      setTarget(nx, ny);
    },
    setEnabled(on: boolean) {
      tiltEnabled = on;
      if (!on && !fine) {
        setTarget(0, scrollDrive);
      }
    },
    isEnabled: () => tiltEnabled,
  };

  // Escritorio: cursor
  if (fine) {
    root.addEventListener(
      'pointermove',
      (e) => {
        if (tiltEnabled) return;
        const rect = root.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        setTarget(nx, ny);
      },
      { passive: true },
    );
    root.addEventListener(
      'pointerleave',
      () => {
        if (!tiltEnabled) setTarget(0, 0);
      },
      { passive: true },
    );
  }

  // Fallback scroll (móvil sin tilt / siempre refuerzo leve)
  const onScroll = () => {
    if (tiltEnabled) return;
    const rect = root.getBoundingClientRect();
    const progress = clamp(-rect.top / Math.max(1, rect.height * 0.55), 0, 1);
    scrollDrive = progress * 0.55;
    if (!fine) setTarget(scrollDrive * 0.35, scrollDrive);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Fallback arrastre sobre el stage (móvil)
  let dragX = 0;
  let dragY = 0;
  let dragging = false;
  stage.addEventListener(
    'pointerdown',
    (e) => {
      if (fine || tiltEnabled) return;
      if (e.pointerType === 'mouse') return;
      dragging = true;
      dragX = e.clientX;
      dragY = e.clientY;
      stage.setPointerCapture?.(e.pointerId);
    },
    { passive: true },
  );
  stage.addEventListener(
    'pointermove',
    (e) => {
      if (!dragging || tiltEnabled) return;
      const dx = (e.clientX - dragX) / window.innerWidth;
      const dy = (e.clientY - dragY) / window.innerHeight;
      setTarget(clamp(dx * 2.4, -1, 1), clamp(dy * 2.4, -1, 1));
    },
    { passive: true },
  );
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (!tiltEnabled) setTarget(0, scrollDrive);
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  // Estado inicial
  for (const el of layers) applyLayer(el, 0, 0);

  return api;
}
