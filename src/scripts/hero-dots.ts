type Dot = { x: number; y: number; r: number; vx: number; vy: number; mint: boolean };

export function initHeroDots() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-dots]');
  if (!canvas) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  let dots: Dot[] = [];
  let raf = 0;
  let running = true;
  let w = 0;
  let h = 0;

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect();
    w = Math.max(1, Math.floor(rect?.width ?? window.innerWidth));
    h = Math.max(1, Math.floor(rect?.height ?? window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(90, Math.floor((w * h) / 14000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      mint: Math.random() > 0.82,
    }));
    draw(true);
  };

  const draw = (staticPass = false) => {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      if (!staticPass && !reduce) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
      }
      ctx.beginPath();
      ctx.fillStyle = d.mint ? 'rgba(143, 240, 206, 0.55)' : 'rgba(114, 107, 255, 0.45)';
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const loop = () => {
    if (!running) return;
    draw();
    raf = requestAnimationFrame(loop);
  };

  const onVisibility = () => {
    running = document.visibilityState === 'visible' && !reduce;
    if (running) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(raf);
    }
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  if (!reduce) {
    running = document.visibilityState === 'visible';
    if (running) raf = requestAnimationFrame(loop);
  }
}
