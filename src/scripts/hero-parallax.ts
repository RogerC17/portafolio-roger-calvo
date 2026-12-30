/**
 * Parallax 3D del hero: capas con profundidad según inclinación / cursor / arrastre / scroll.
 * Solo escribe transform. Suavizado por lerp en rAF.
 */

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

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
  api = null;
  const root = document.querySelector<HTMLElement>('[data-hero]');
  const stage = document.querySelector<HTMLElement>('[data-parallax-stage]');
  if (!root || !stage) return null;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    api = { setOrientation: () => undefined, setEnabled: () => undefined, isEnabled: () => false };
    return api;
  }

  const layers = [...stage.querySelectorAll<HTMLElement>('[data-depth]')].map((el) => {
    // Una capa anidada solo suma la diferencia con su capa contenedora
    const parent = el.parentElement?.closest<HTMLElement>('[data-depth]');
    const depth = (Number(el.dataset.depth) || 0) - (Number(parent?.dataset.depth) || 0);
    return {
      el,
      depth,
      key: el.hasAttribute('data-parallax-key'),
      max: Number(el.dataset.maxShift) || Infinity,
    };
  });
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let range = 0;
  const measure = () => {
    range = clamp(window.innerWidth * 0.06, 34, 80);
  };
  measure();
  window.addEventListener('resize', measure, { passive: true });

  // Entradas independientes que se combinan en cada frame
  const input = { x: 0, y: 0 };
  let scrollY = 0;
  const current = { x: 0, y: 0 };
  let tiltEnabled = false;
  let betaBase: number | null = null;
  let raf = 0;
  let last = 0;
  let visible = true;

  const apply = () => {
    for (const { el, depth, key, max } of layers) {
      const reach = Math.min(range * Math.abs(depth), max) * Math.sign(depth);
      const tx = current.x * reach;
      const ty = current.y * reach * 0.7;
      const tz = key ? depth * 30 : 0;
      const rot = key ? 0.8 : 0.3;
      const rx = -current.y * 10 * depth * rot;
      const ry = current.x * 12 * depth * rot;
      el.style.transform = `perspective(900px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
  };

  const setWillChange = (on: boolean) => {
    for (const l of layers) if (l.key) l.el.style.willChange = on ? 'transform' : '';
  };

  const tick = (now: number) => {
    const dt = last ? Math.min(64, now - last) : 16.7;
    last = now;
    const k = 1 - Math.pow(1 - 0.12, dt / 16.7);
    const gx = clamp(input.x, -1, 1);
    const gy = clamp(input.y + scrollY, -1, 1);
    current.x += (gx - current.x) * k;
    current.y += (gy - current.y) * k;
    const settled = Math.abs(gx - current.x) < 0.002 && Math.abs(gy - current.y) < 0.002;
    if (settled) {
      current.x = gx;
      current.y = gy;
    }
    apply();
    if (settled || !visible) {
      raf = 0;
      last = 0;
      setWillChange(false);
      return;
    }
    raf = requestAnimationFrame(tick);
  };

  const requestTick = () => {
    if (raf || !visible) return;
    setWillChange(true);
    raf = requestAnimationFrame(tick);
  };

  const setInput = (x: number, y: number) => {
    input.x = clamp(x, -1, 1);
    input.y = clamp(y, -1, 1);
    requestTick();
  };

  new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible) {
      onScroll();
      requestTick();
    }
  }).observe(root);

  api = {
    setOrientation(gamma: number, beta: number) {
      if (!tiltEnabled) return;
      // La postura inicial del teléfono es el centro vertical
      if (betaBase === null) betaBase = beta;
      setInput(gamma / 22, (beta - betaBase) / 22);
    },
    setEnabled(on: boolean) {
      tiltEnabled = on;
      betaBase = null;
      setInput(0, 0);
    },
    isEnabled: () => tiltEnabled,
  };

  // Escritorio: cursor
  let dragging = false;
  if (fine) {
    root.addEventListener(
      'pointermove',
      (e) => {
        if (tiltEnabled || dragging) return;
        const rect = root.getBoundingClientRect();
        const h = Math.min(rect.height, window.innerHeight);
        setInput(
          ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          ((e.clientY - rect.top) / h - 0.5) * 2,
        );
      },
      { passive: true },
    );
    root.addEventListener(
      'pointerleave',
      () => {
        if (!tiltEnabled && !dragging) setInput(0, 0);
      },
      { passive: true },
    );
  }

  // Fallback: arrastre. Sin capturar el puntero, para no quitárselo al avatar.
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  root.addEventListener(
    'pointerdown',
    (e) => {
      if (tiltEnabled || pointerId !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if ((e.target as Element | null)?.closest?.('a, button')) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dragging = true;
    },
    { passive: true },
  );
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!dragging || e.pointerId !== pointerId || tiltEnabled) return;
      const span = Math.min(window.innerWidth, 600) * 0.35;
      setInput((e.clientX - startX) / span, (e.clientY - startY) / span);
    },
    { passive: true },
  );
  const endDrag = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    dragging = false;
    if (!tiltEnabled) setInput(0, 0);
  };
  window.addEventListener('pointerup', endDrag, { passive: true });
  window.addEventListener('pointercancel', endDrag, { passive: true });

  // Fallback: scroll
  const onScroll = () => {
    if (!visible) return;
    const rect = root.getBoundingClientRect();
    const progress = clamp(-rect.top / Math.max(1, rect.height * 0.6), 0, 1);
    scrollY = progress * (fine ? 0.4 : 0.8);
    requestTick();
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  apply();
  onScroll();
  return api;
}
