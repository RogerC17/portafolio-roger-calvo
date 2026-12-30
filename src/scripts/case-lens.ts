/** Lupa tipo Casebook: ×1.65, capa de nota técnica, tilt suave, táctil. */
export function initCaseLens() {
  const media = document.querySelector<HTMLElement>('[data-case-media]');
  const lens = document.querySelector<HTMLElement>('[data-case-lens]');
  const ink = document.querySelector<HTMLElement>('[data-case-ink]');
  const detailBtn = document.querySelector<HTMLButtonElement>('[data-case-detail]');
  if (!media || !lens || !detailBtn) return;

  const img = media.querySelector<HTMLImageElement>('[data-case-img]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const MAG = 1.65;

  let lensOn = !coarse && !reduce;
  let pressTimer = 0;
  let leaveTimer = 0;

  // Tilt del cover (Casebook: ±9° / ±11°, spring)
  let tiltX = 0;
  let tiltY = 0;
  let vX = 0;
  let vY = 0;
  let tX = 0;
  let tY = 0;
  let tiltRaf = 0;

  // Seguimiento de lupa en % (sin unit inválida de GSAP)
  let lensX = 50;
  let lensY = 50;
  let targetLX = 50;
  let targetLY = 50;
  let lensRaf = 0;

  const tickTilt = () => {
    const dt = Math.min(0.05, 1 / 60);
    const fX = (tX - tiltX) * 40 - vX * 11;
    const fY = (tY - tiltY) * 40 - vY * 11;
    vX += fX * dt;
    vY += fY * dt;
    tiltX += vX * dt;
    tiltY += vY * dt;
    media.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    if (Math.abs(tX - tiltX) > 0.05 || Math.abs(tY - tiltY) > 0.05 || Math.abs(vX) > 0.05) {
      tiltRaf = requestAnimationFrame(tickTilt);
    } else {
      tiltRaf = 0;
    }
  };

  const requestTilt = () => {
    if (reduce || coarse) return;
    if (!tiltRaf) tiltRaf = requestAnimationFrame(tickTilt);
  };

  const paintLens = (xPct: number, yPct: number) => {
    lens.style.left = `${xPct}%`;
    lens.style.top = `${yPct}%`;
    lens.style.backgroundSize = `${MAG * 100}%`;
    lens.style.backgroundPosition = `${xPct}% ${yPct}%`;
    if (ink) {
      ink.style.left = `${xPct}%`;
      ink.style.top = `${yPct}%`;
    }
  };

  const tickLens = () => {
    lensX += (targetLX - lensX) * 0.28;
    lensY += (targetLY - lensY) * 0.28;
    paintLens(lensX, lensY);
    if (Math.abs(targetLX - lensX) > 0.05 || Math.abs(targetLY - lensY) > 0.05) {
      lensRaf = requestAnimationFrame(tickLens);
    } else {
      lensRaf = 0;
      paintLens(targetLX, targetLY);
    }
  };

  const placeLens = (clientX: number, clientY: number) => {
    const rect = media.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / rect.width) * 100;
    const yPct = ((clientY - rect.top) / rect.height) * 100;
    lens.style.opacity = '1';
    if (ink) ink.style.opacity = '1';
    targetLX = Math.min(100, Math.max(0, xPct));
    targetLY = Math.min(100, Math.max(0, yPct));
    if (reduce) {
      paintLens(targetLX, targetLY);
    } else if (!lensRaf) {
      lensRaf = requestAnimationFrame(tickLens);
    }
    if (img) img.style.filter = 'brightness(0.9)';
  };

  const hideLens = () => {
    lens.style.opacity = '0';
    if (ink) ink.style.opacity = '0';
    if (img) img.style.filter = '';
  };

  const setLensMode = (on: boolean) => {
    lensOn = on;
    detailBtn.setAttribute('aria-pressed', String(on));
    detailBtn.textContent = on ? 'Cerrar lupa' : 'Lupa';
    media.classList.toggle('is-lens', on);
    media.style.touchAction = on ? 'none' : '';
    if (!on) hideLens();
  };

  // Entrada de bloques (700 ms, stagger 70 ms)
  if (!reduce) {
    document.querySelectorAll<HTMLElement>('.case__enter').forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(24px)';
      window.setTimeout(() => {
        el.style.transition =
          'opacity 700ms cubic-bezier(0.16, 1, 0.3, 1), transform 700ms cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.opacity = '1';
        el.style.transform = 'none';
      }, 60 + i * 70);
    });
  }

  if (reduce) {
    lens.style.display = 'none';
    if (ink) ink.style.display = 'none';
    detailBtn.addEventListener('click', () => media.classList.toggle('is-zoomed'));
    return;
  }

  detailBtn.setAttribute('aria-pressed', String(lensOn));
  if (!coarse) {
    detailBtn.hidden = true;
    setLensMode(true);
  }

  detailBtn.addEventListener('click', () => setLensMode(!lensOn));

  media.addEventListener(
    'pointermove',
    (e) => {
      window.clearTimeout(leaveTimer);
      if (!coarse) {
        tX = -((e.clientY / window.innerHeight - 0.5) * 9);
        tY = (e.clientX / window.innerWidth - 0.5) * 11;
        requestTilt();
      }
      if (!lensOn) return;
      placeLens(e.clientX, e.clientY);
    },
    { passive: true },
  );

  media.addEventListener('pointerleave', () => {
    tX = 0;
    tY = 0;
    requestTilt();
    leaveTimer = window.setTimeout(() => {
      if (!coarse) hideLens();
    }, 700);
  });

  media.addEventListener('pointerdown', (e) => {
    if (!coarse) return;
    // Evita que el navegador cancele el gesto antes del long-press
    media.style.touchAction = 'none';
    pressTimer = window.setTimeout(() => {
      setLensMode(true);
      placeLens(e.clientX, e.clientY);
    }, 300);
  });
  media.addEventListener('pointerup', () => {
    window.clearTimeout(pressTimer);
    if (!lensOn) media.style.touchAction = '';
  });
  media.addEventListener('pointercancel', () => {
    window.clearTimeout(pressTimer);
    if (!lensOn) media.style.touchAction = '';
  });
}
