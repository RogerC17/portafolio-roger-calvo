import { poseFromX, type Pose } from './pose';
import { getParallaxApi } from './hero-parallax';

export function initAvatar() {
  const root = document.querySelector<HTMLElement>('[data-avatar]');
  if (!root) return;

  const poses = {
    left: root.querySelector<HTMLImageElement>('[data-pose="left"]'),
    front: root.querySelector<HTMLImageElement>('[data-pose="front"]'),
    right: root.querySelector<HTMLImageElement>('[data-pose="right"]'),
  };

  if (!poses.left || !poses.front || !poses.right) return;

  // Precarga poses laterales antes de activarlas
  [poses.left, poses.right].forEach((img) => {
    if (!img.complete) {
      const pre = new Image();
      pre.src = img.currentSrc || img.src;
    }
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current: Pose = 'front';
  let pendingX: number | null = null;
  let raf = 0;
  let releaseTimer = 0;
  let dragging = false;
  let scrollPoseLock = false;
  let lastPointer = -Infinity;

  const setPose = (next: Pose) => {
    if (next === current) return;
    const img = poses[next];
    if (img && !img.complete) {
      img.addEventListener('load', () => setPose(next), { once: true });
      // Forzar decode si el navegador lo permite
      void img.decode?.().then(() => setPose(next)).catch(() => setPose(next));
      return;
    }
    current = next;
    (Object.keys(poses) as Pose[]).forEach((key) => {
      poses[key]?.classList.toggle('is-active', key === next);
    });
  };

  setPose('front');
  if (reduce) return;

  const flush = () => {
    raf = 0;
    if (pendingX === null) return;
    setPose(poseFromX(pendingX, current));
    pendingX = null;
  };

  // Arrastre e inclinación bloquean por separado la pose por scroll y la mirada
  let dragBusy = false;
  let tiltOn = false;
  let tiltPose: Pose = 'front';
  const syncBusy = () => {
    if (dragBusy || tiltOn) document.documentElement.dataset.avatarBusy = '1';
    else delete document.documentElement.dataset.avatarBusy;
  };
  const markBusy = (busy: boolean) => {
    dragBusy = busy;
    syncBusy();
  };

  // Magnet (3D Jack) en el nodo interno: GSAP anima [data-hero-avatar] (respiración/paralaje)
  const magnetHost = root;
  let magnetOn = false;
  const baseRect = () => {
    // Rect en reposo: quitar transform temporalmente no; usamos el wrap externo estable
    const wrap = document.querySelector<HTMLElement>('[data-hero-avatar]');
    return (wrap ?? magnetHost).getBoundingClientRect();
  };
  const applyMagnet = (clientX: number, clientY: number) => {
    const rect = baseRect();
    const pad = 150;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const near =
      clientX > rect.left - pad &&
      clientX < rect.right + pad &&
      clientY > rect.top - pad &&
      clientY < rect.bottom + pad;
    if (near) {
      magnetOn = true;
      magnetHost.style.transition = 'transform 0.3s ease-out';
      const lim = (v: number) => Math.max(-20, Math.min(20, v / 3));
      magnetHost.style.transform = `translate3d(${lim(dx)}px, ${lim(dy)}px, 0)`;
    } else if (magnetOn) {
      magnetOn = false;
      magnetHost.style.transition = 'transform 0.6s ease-in-out';
      magnetHost.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (finePointer.matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (dragging || scrollPoseLock) return;
        lastPointer = performance.now();
        pendingX = e.clientX / window.innerWidth;
        if (!raf) raf = requestAnimationFrame(flush);
        applyMagnet(e.clientX, e.clientY);
      },
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => {
      if (!dragging) setPose('front');
      magnetHost.style.transition = 'transform 0.6s ease-in-out';
      magnetHost.style.transform = 'translate3d(0, 0, 0)';
      magnetOn = false;
    });
  }

  let startX = 0;
  let startY = 0;
  let activePointer: number | null = null;

  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePointer = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    dragging = false;
    window.clearTimeout(releaseTimer);
    markBusy(true);
    try {
      root.setPointerCapture?.(e.pointerId);
    } catch {
      /* puntero sintético o ya liberado */
    }
  });

  root.addEventListener(
    'pointermove',
    (e) => {
      if (activePointer !== e.pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
        dragging = true;
      }
      const rect = root.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      pendingX = Math.min(1, Math.max(0, x));
      if (!raf) raf = requestAnimationFrame(flush);
    },
    { passive: true },
  );

  const endDrag = (e: PointerEvent) => {
    if (activePointer !== e.pointerId) return;
    activePointer = null;
    if (dragging) {
      releaseTimer = window.setTimeout(() => {
        setPose(tiltOn ? tiltPose : 'front');
        markBusy(false);
        dragging = false;
      }, 600);
    } else {
      markBusy(false);
    }
  };

  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);
  root.addEventListener('lostpointercapture', (e) => {
    if (e.target === root) endDrag(e);
  });
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', () => {
    if (activePointer === null) return;
    activePointer = null;
    dragging = false;
    markBusy(false);
    setPose(tiltOn ? tiltPose : 'front');
  });

  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (hero) {
    const onScroll = () => {
      if (dragging || document.documentElement.dataset.avatarBusy) return;
      const rect = hero.getBoundingClientRect();
      const total = Math.max(1, rect.height * 0.6);
      const progress = Math.min(1, Math.max(0, -rect.top / total));
      scrollPoseLock = progress > 0.08;
      if (progress < 0.2) setPose('front');
      else if (progress < 0.55) setPose('left');
      else setPose('right');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  window.addEventListener('avatar:glance', () => {
    if (dragging || document.documentElement.dataset.avatarBusy) return;
    if (performance.now() - lastPointer < 4000) return;
    const side: Pose = Math.random() > 0.5 ? 'left' : 'right';
    setPose(side);
    window.setTimeout(() => {
      if (!dragging && !document.documentElement.dataset.avatarBusy && performance.now() - lastPointer > 700) setPose('front');
    }, 700);
  });

  window.addEventListener('hero:typed', async () => {
    try {
      const { default: gsap } = await import('gsap');
      const wrap = document.querySelector<HTMLElement>('[data-hero-avatar]');
      if (!wrap) return;
      gsap.fromTo(
        wrap,
        { y: 0 },
        { y: 6, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.inOut', overwrite: 'auto' },
      );
    } catch {
      /* noop */
    }
  });

  const tiltBtn = document.querySelector<HTMLButtonElement>('[data-tilt-toggle]');
  if (tiltBtn && typeof DeviceOrientationEvent !== 'undefined') {
    type TiltUi = 'off' | 'active' | 'unavailable';
    let gotOrientation = false;
    let tiltWatchdog = 0;
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const setTiltUi = (state: TiltUi) => {
      tiltBtn.dataset.ready = '1'; // CSS solo lo muestra en táctil
      tiltBtn.disabled = state === 'unavailable';
      tiltBtn.dataset.tiltState = state;
      tiltBtn.setAttribute('aria-pressed', state === 'active' ? 'true' : 'false');
      if (state === 'active') tiltBtn.textContent = 'Dejar de seguir inclinación';
      else if (state === 'unavailable') tiltBtn.textContent = 'Inclinación no disponible';
      else tiltBtn.textContent = 'Seguir inclinación';
    };

    const stopTilt = () => {
      tiltOn = false;
      tiltPose = 'front';
      window.clearTimeout(tiltWatchdog);
      syncBusy();
      getParallaxApi()?.setEnabled(false);
      setPose('front');
    };

    // Listener siempre en window (Android no usa requestPermission).
    window.addEventListener(
      'deviceorientation',
      (e) => {
        // Algunos navegadores disparan el evento sin datos útiles
        if (e.gamma == null && e.beta == null && e.alpha == null) return;
        gotOrientation = true;
        if (!tiltOn) return;
        const gamma = e.gamma ?? 0;
        const beta = e.beta ?? 45;
        tiltPose = gamma < -10 ? 'left' : gamma > 10 ? 'right' : 'front';
        if (!dragging) setPose(tiltPose);
        getParallaxApi()?.setOrientation(gamma, beta);
      },
      { passive: true },
    );

    setTiltUi('off');

    tiltBtn.addEventListener('click', async () => {
      if (tiltBtn.disabled) return;

      if (tiltOn) {
        stopTilt();
        setTiltUi('off');
        return;
      }

      // requestPermission solo en iOS; Android/Chrome no lo necesitan.
      const DOE = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<PermissionState>;
      };
      if (isIOS && typeof DOE.requestPermission === 'function') {
        try {
          const state = await DOE.requestPermission();
          if (state !== 'granted') {
            setTiltUi('unavailable');
            return;
          }
        } catch {
          setTiltUi('unavailable');
          return;
        }
      }

      tiltOn = true;
      gotOrientation = false;
      syncBusy();
      getParallaxApi()?.setEnabled(true);
      setTiltUi('active');

      // Brave u otros pueden bloquear sensores: si no llega nada ~1 s → fallback
      window.clearTimeout(tiltWatchdog);
      tiltWatchdog = window.setTimeout(() => {
        if (tiltOn && !gotOrientation) {
          stopTilt();
          setTiltUi('unavailable');
        }
      }, 1000);
    });
  }
}
