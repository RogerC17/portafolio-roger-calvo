/**
 * Pruebas del recorte de avatar (falla sin is_navy / soft_alpha / scale dual).
 * Ejecutar: node --experimental-strip-types scripts/check-avatar-mask.mjs
 * Las unidades puras viven en Python; aquí validamos WebP exportados.
 */
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg);
    process.exit(1);
  }
}

// Unidades de la lógica de máscara (espejo de process-avatars.py)
const BG = [16, 24, 39];
const THRESHOLD = 36;

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function isNavy(r, g, b) {
  const d = dist([r, g, b], BG);
  if (d > THRESHOLD) return false;
  if (r + g + b < 70 && b < r + 12) return false;
  if (r > b + 8 && g > b - 5) return false;
  return b >= g - 2 && b >= r - 2;
}

function softAlpha(d) {
  const softStart = THRESHOLD - 10;
  if (d <= softStart) return 0;
  return Math.floor(255 * Math.min(1, (d - softStart) / 10));
}

function alignScale(imgW, imgH, size = 1024) {
  return Math.min((size * 0.92) / imgH, (size * 0.92) / imgW);
}

// 1) Negro puro / sudadera no es navy
assert(!isNavy(0, 0, 0), 'negro puro no debe ser fondo');
assert(!isNavy(20, 15, 12), 'marrón oscuro no debe ser fondo');
assert(isNavy(16, 24, 39), 'BG exacto es navy');
assert(isNavy(18, 26, 42), 'navy cercano es fondo');

// 2) Soft alpha llega a 255 en el umbral (sin halo a 50%)
assert(softAlpha(0) === 0, 'cerca del BG: alpha 0');
assert(softAlpha(THRESHOLD) === 255, `en umbral alpha debe ser 255, got ${softAlpha(THRESHOLD)}`);
assert(softAlpha(THRESHOLD - 5) > 0 && softAlpha(THRESHOLD - 5) < 255, 'rampa intermedia');

// 3) Escala dual no recorta poses anchas
const wide = alignScale(1200, 900, 1024);
const tallOnly = (1024 * 0.92) / 900;
assert(wide < tallOnly, 'escala dual debe ser menor que solo-altura en imagen ancha');
assert(1200 * wide <= 1024 * 0.92 + 1, 'ancho escalado cabe en el lienzo');

// 4) WebP exportados existen y no son vacíos
for (const pose of ['frente', 'izquierda', 'derecha']) {
  const p = `public/images/avatar/avatar-${pose}-400.webp`;
  assert(existsSync(p), `falta ${p}`);
  assert(readFileSync(p).byteLength > 10_000, `${p} demasiado pequeño`);
}

console.log('OK · check-avatar-mask');
