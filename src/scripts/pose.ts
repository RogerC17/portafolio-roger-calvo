export type Pose = 'left' | 'front' | 'right';

const HYSTERESIS = 0.03;

/** Zona de pose según X normalizada [0,1], con histéresis para evitar parpadeo. */
export function poseFromX(xNorm: number, current: Pose): Pose {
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
}
