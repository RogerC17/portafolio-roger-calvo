type Dot = {
  x: number;
  y: number;
  ox: number;
  oy: number;
  r: number;
  mint: boolean;
  phase: number;
};

/** Nube de puntos 2D con reacción táctil/cursor (capa ligera del hero). */
export function initHeroDots() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-dots]');
  if (!canvas) return;

  // En táctil los puntos quedan fijos y los mueve el parallax de su capa
  const reduce =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(pointer: coarse)').matches;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  let dots: Dot[] = [];
  let raf = 0;
  let running = true;
  let w = 0;
  let h = 0;
  let t = 0;
  const pointer = { x: -9999, y: -9999, active: false };

  const resize = () => {
    const host = canvas.parentElement;
    w = Math.max(1, host?.clientWidth || window.innerWidth);
    h = Math.max(1, host?.clientHeight || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = w * 0.62;
    const cy = h * 0.42;
    const count = Math.min(140, Math.floor((w * h) / 9000));
    dots = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      const rad = (0.18 + (i % 7) * 0.04) * Math.min(w, h);
      const jx = (Math.random() - 0.5) * rad * 0.35;
      const jy = (Math.random() - 0.5) * rad * 0.35;
      const x = cx + Math.cos(a) * rad + jx;
      const y = cy + Math.sin(a) * rad * 0.85 + jy;
      return {
        x,
        y,
        ox: x,
        oy: y,
        r: 1 + Math.random() * 1.6,
        mint: Math.random() > 0.78,
        phase: Math.random() * Math.PI * 2,
      };
    });
    draw(true);
  };

  const draw = (staticPass = false) => {
    ctx.clearRect(0, 0, w, h);
    t += 0.016;
    for (const d of dots) {
      if (!staticPass && !reduce) {
        // Órbita lenta + atracción/repulsión al puntero
        const driftX = Math.sin(t * 0.35 + d.phase) * 2.2;
        const driftY = Math.cos(t * 0.28 + d.phase) * 2.2;
        let tx = d.ox + driftX;
        let ty = d.oy + driftY;
        if (pointer.active) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          const radius = Math.min(w, h) * 0.22;
          if (dist < radius) {
            const force = (1 - dist / radius) * 28;
            tx += (dx / dist) * force;
            ty += (dy / dist) * force;
          }
        }
        d.x += (tx - d.x) * 0.08;
        d.y += (ty - d.y) * 0.08;
      }
      ctx.beginPath();
      ctx.fillStyle = d.mint ? 'rgba(143, 240, 206, 0.55)' : 'rgba(142, 137, 255, 0.42)';
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const loop = () => {
    if (!running) return;
    draw();
    raf = requestAnimationFrame(loop);
  };

  const setPointer = (clientX: number, clientY: number, active: boolean) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = clientX - rect.left;
    pointer.y = clientY - rect.top;
    pointer.active = active;
  };

  const hero = canvas.closest('[data-hero]') ?? canvas;
  hero.addEventListener(
    'pointermove',
    (e) => {
      const pe = e as PointerEvent;
      setPointer(pe.clientX, pe.clientY, true);
    },
    { passive: true },
  );
  hero.addEventListener('pointerleave', () => {
    pointer.active = false;
  });
  hero.addEventListener(
    'pointerdown',
    (e) => {
      const pe = e as PointerEvent;
      setPointer(pe.clientX, pe.clientY, true);
    },
    { passive: true },
  );

  const io = new IntersectionObserver(
    ([entry]) => {
      running = Boolean(entry?.isIntersecting) && !reduce && document.visibilityState === 'visible';
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(loop);
      else draw(true);
    },
    { threshold: 0.05 },
  );
  io.observe(canvas);

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (!reduce) {
    running = document.visibilityState === 'visible';
    if (running) raf = requestAnimationFrame(loop);
  } else {
    draw(true);
  }
}
