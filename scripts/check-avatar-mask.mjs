/**
 * Prueba de máscara de avatar: el interior de la silueta debe ser opaco (alfa ≥ 250).
 * Ejecutar: node scripts/check-avatar-mask.mjs
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);

function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg);
    process.exit(1);
  }
}

// Decodifica WebP vía sharp si está, si no vía canvas/png intermedio con sharp-less: usamos
 // `pngjs` no está; preferimos invocar Python para muestrear alfa (fuente de verdad del pipeline).
import { spawnSync } from 'node:child_process';

const py = `
from PIL import Image, ImageFilter
from pathlib import Path
import json, sys

poses = ['frente', 'izquierda', 'derecha']
root = Path('public/images/avatar')
out = {'poses': {}, 'ok': True, 'errors': []}

for pose in poses:
    path = root / f'avatar-{pose}-640.webp'
    if not path.exists():
        out['ok'] = False
        out['errors'].append(f'falta {path}')
        continue
    im = Image.open(path).convert('RGBA')
    a = im.split()[-1]
    w, h = im.size
    # Silueta: alfa > 0
    solid = a.point(lambda v: 255 if v > 0 else 0)
    # Interior: erosionar 3 px para excluir el perímetro suave
    interior = solid.filter(ImageFilter.MinFilter(7))
    ip = interior.load()
    ap = a.load()
    bad = []
    interior_count = 0
    for y in range(h):
        for x in range(w):
            if ip[x, y] < 200:
                continue
            interior_count += 1
            alpha = ap[x, y]
            if alpha < 250:
                if len(bad) < 8:
                    bad.append({'x': x, 'y': y, 'a': int(alpha), 'rgb': im.getpixel((x, y))[:3]})
    # Comprobar opacidad media sobre fondo claro (no debe "blanquearse")
    light = Image.new('RGBA', (w, h), (243, 246, 251, 255))
    light.alpha_composite(im)
    # Muestra un píxel interior: debe ser oscuro (pelo/sudadera), no el hielo del fondo
    sample_dark = 0
    sample_n = 0
    lp = light.load()
    for y in range(h // 5, 2 * h // 5, 4):
        for x in range(w // 3, 2 * w // 3, 4):
            if ip[x, y] < 200:
                continue
            r, g, b, _ = lp[x, y]
            sample_n += 1
            if r + g + b < 360:  # no es el fondo claro
                sample_dark += 1
    out['poses'][pose] = {
        'interior': interior_count,
        'bad': bad,
        'bad_count': len(bad) if bad else 0,
        # contamos todos
        'leaky': sum(1 for y in range(h) for x in range(w) if ip[x, y] >= 200 and ap[x, y] < 250),
        'dark_on_light_ratio': (sample_dark / sample_n) if sample_n else 0,
        'samples': sample_n,
    }
    leaky = out['poses'][pose]['leaky']
    if leaky > 0:
        out['ok'] = False
        out['errors'].append(f'{pose}: {leaky} píxeles interiores con alfa < 250')
    if sample_n and out['poses'][pose]['dark_on_light_ratio'] < 0.15:
        out['ok'] = False
        out['errors'].append(f'{pose}: silueta demasiado clara sobre fondo hielo (¿huecos?)')

# Exportar preview sobre fondo claro de la pose frontal
prev = Path('public/images/avatar') / 'avatar-frente-640.webp'
if prev.exists():
    im = Image.open(prev).convert('RGBA')
    bg = Image.new('RGBA', im.size, (243, 246, 251, 255))
    bg.alpha_composite(im)
    out_dir = Path('/opt/cursor/artifacts')
    out_dir.mkdir(parents=True, exist_ok=True)
    bg.convert('RGB').save(out_dir / 'avatar-frente-sobre-claro.png', 'PNG')
    out['preview'] = str(out_dir / 'avatar-frente-sobre-claro.png')

print(json.dumps(out))
sys.exit(0 if out['ok'] else 1)
`;

const result = spawnSync('python3', ['-c', py], {
  encoding: 'utf8',
  cwd: new URL('..', import.meta.url).pathname,
  maxBuffer: 10 * 1024 * 1024,
});

if (result.stdout) {
  try {
    const data = JSON.parse(result.stdout.trim().split('\n').pop());
    console.log(JSON.stringify(data, null, 2));
  } catch {
    console.log(result.stdout);
  }
}
if (result.stderr) console.error(result.stderr);
if (result.status !== 0) {
  console.error('FAIL: check-avatar-mask');
  process.exit(result.status ?? 1);
}
console.log('OK · check-avatar-mask');
