type Pose = 'left' | 'front' | 'right';

const HYSTERESIS = 0.03;

export function initAvatar() {
  const root = document.querySelector<HTMLElement>('[data-avatar]');
  if (!root) return;

  const poses = {
    left: root.querySelector<HTMLElement>('[data-pose="left"]'),
    front: root.querySelector<HTMLElement>('[data-pose="front"]'),
    right: root.querySelector<HTMLElement>('[data-pose="right"]'),
  };

  if (!poses.left || !poses.front || !poses.right) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  let current: Pose = 'front';
  let pendingX: number | null = null;
  let raf = 0;

  const setPose = (next: Pose) => {
    if (next === current) return;
    current = next;
    (Object.keys(poses) as Pose[]).forEach((key) => {
      poses[key]?.classList.toggle('is-active', key === next);
    });
  };

  const poseFromX = (xNorm: number): Pose => {
    if (current === 'left') {
      if (xNorm > 0.38 + HYSTERESIS) return xNorm > 0.62 + HYSTERESIS ? 'right' : 'front';
      return 'left';
    }
    if (current === 'right') {
      if (xNorm < 0.62 - HYSTERESIS) return xNorm < 0.38 - HYSTERESIS ? 'left' : 'front';
      return 'right';
    }
    if (xNorm < 0.38 - HYSTERESIS) return 'left';
    if (xNorm > 0.62 + HYSTERESIS) return 'right';
    return 'front';
  };

  setPose('front');

  if (reduce || touch) return;

  const flush = () => {
    raf = 0;
    if (pendingX === null) return;
    setPose(poseFromX(pendingX));
    pendingX = null;
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      pendingX = e.clientX / window.innerWidth;
      if (!raf) raf = requestAnimationFrame(flush);
    },
    { passive: true },
  );

  document.documentElement.addEventListener('pointerleave', () => setPose('front'));
  window.addEventListener('blur', () => setPose('front'));
}
