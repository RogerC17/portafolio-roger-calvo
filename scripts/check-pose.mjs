/** Auto-check de histéresis del selector de poses (sin runner extra). */
import { poseFromX } from '../src/scripts/pose.ts';

const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

assert(poseFromX(0.2, 'front') === 'left', 'izquierda desde frente');
assert(poseFromX(0.5, 'front') === 'front', 'centro');
assert(poseFromX(0.8, 'front') === 'right', 'derecha');
// histéresis: en el borde 0.38 desde left no debe saltar aún
assert(poseFromX(0.39, 'left') === 'left', 'histéresis left→front');
assert(poseFromX(0.42, 'left') === 'front', 'sale de left');
assert(poseFromX(0.61, 'right') === 'right', 'histéresis right→front');
assert(poseFromX(0.58, 'right') === 'front', 'sale de right');

console.log('pose checks ok');
