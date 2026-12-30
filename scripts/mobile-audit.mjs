/**
 * Auditoría móvil Playwright (iPhone 13) — videos + asserts P0/P1.
 */
import { chromium, devices } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4321/portafolio-roger-calvo/';
const OUT = process.env.OUT_DIR || '/opt/cursor/artifacts';
mkdirSync(OUT, { recursive: true });

const iphone = devices['iPhone 13'];

async function record(name, fn) {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    ...iphone,
    reducedMotion: 'no-preference',
    recordVideo: { dir: join(OUT, 'pw-raw'), size: { width: 390, height: 664 } },
  });
  const page = await context.newPage();
  const result = await fn(page);
  await context.close();
  await browser.close();

  // Playwright names videos with uuid; rename via last file
  const { readdirSync, renameSync, statSync } = await import('node:fs');
  const rawDir = join(OUT, 'pw-raw');
  const files = readdirSync(rawDir)
    .filter((f) => f.endsWith('.webm'))
    .map((f) => ({ f, m: statSync(join(rawDir, f)).mtimeMs }))
    .sort((a, b) => b.m - a.m);
  if (files[0]) {
    const dest = join(OUT, `${name}.webm`);
    renameSync(join(rawDir, files[0].f), dest);
    console.log('video:', dest);
  }
  return result;
}

const report = { ok: true, checks: [] };

function check(name, pass, detail = '') {
  report.checks.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} · ${name}${detail ? ` — ${detail}` : ''}`);
  if (!pass) report.ok = false;
}

await record('movil-recorrido', async (page) => {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);

  // Hero visible sin parpadeo prolongado
  const titleOpacity = await page.locator('[data-hero-title]').evaluate((el) => getComputedStyle(el).opacity);
  check('hero título visible', Number(titleOpacity) > 0.9, `opacity=${titleOpacity}`);

  // Avatar drag → pose change (PointerEvent táctil; espera rAF del flush)
  const dragged = await page.evaluate(async () => {
    const root = document.querySelector('[data-avatar]');
    if (!root) return false;
    const rect = root.getBoundingClientRect();
    const fire = (type, x, y) => {
      root.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: 'touch',
          clientX: x,
          clientY: y,
          buttons: type === 'pointerup' ? 0 : 1,
        }),
      );
    };
    const y = rect.top + rect.height * 0.4;
    fire('pointerdown', rect.left + rect.width * 0.5, y);
    fire('pointermove', rect.left + rect.width * 0.12, y);
    fire('pointermove', rect.left + rect.width * 0.05, y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return document.querySelector('[data-pose="left"]')?.classList.contains('is-active') ?? false;
  });
  check('avatar cambia pose al arrastrar', dragged);

  // Scroll a proyectos — cada tarjeta entra en vista
  await page.locator('#proyectos').scrollIntoViewIfNeeded();
  for (const card of await page.locator('[data-project-card]').all()) {
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
  }

  const opacities = await page.$$eval('[data-project-card]', (els) =>
    els.map((el) => Number(getComputedStyle(el).opacity)),
  );
  check(
    'tarjetas proyectos visibles',
    opacities.length === 4 && opacities.every((o) => o > 0.4),
    JSON.stringify(opacities),
  );

  // Filtro AR (solo 1 proyecto) — Flip + inert/hidden
  await page.locator('[data-filter="ar"]').click();
  await page.waitForTimeout(900);
  const visibleAfter = await page.$$eval('[data-project-card]', (els) =>
    els.filter((el) => !el.hasAttribute('hidden') && !el.classList.contains('is-hidden')).length,
  );
  check('filtro AR deja 1 tarjeta', visibleAfter === 1, `visibles=${visibleAfter}`);
  await page.locator('[data-filter="all"]').click();
  await page.waitForTimeout(600);

  // Menú fullscreen + reloj
  await page.locator('[data-nav-toggle]').click();
  await page.waitForTimeout(600);
  const drawerOpen = await page.locator('[data-nav-drawer]').evaluate((el) => el.classList.contains('is-open'));
  const clockText = await page.locator('[data-bogota-clock-drawer]').textContent();
  check('menú fullscreen abierto', drawerOpen);
  check('reloj Bogotá en menú', Boolean(clockText && clockText.includes('Bogotá') && !clockText.includes('--')));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // Terminal chips
  await page.locator('#terminal').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
  await page.locator('[data-term-chip="stack"]').click();
  await page.waitForTimeout(400);
  const out = await page.locator('[data-term-output]').innerText();
  check('chip terminal produce salida', out.toLowerCase().includes('backend') || out.includes('stack') || out.length > 40);

  // Sin overflow horizontal
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  check('sin overflow horizontal', overflow);

  // Scroll resto
  await page.locator('#contacto').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
});

await record('movil-avatar-menu-terminal', async (page) => {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const avatar = page.locator('[data-avatar]');
  const box = await avatar.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.45);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.45, { steps: 16 });
    await page.waitForTimeout(300);
    await page.mouse.up();
  }
  await page.waitForTimeout(700);
  await page.locator('[data-nav-toggle]').click();
  await page.waitForTimeout(900);
  await page.keyboard.press('Escape');
  await page.locator('#terminal').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  for (const cmd of ['help', 'proyectos', 'contacto']) {
    await page.locator(`[data-term-chip="${cmd}"]`).click();
    await page.waitForTimeout(350);
  }
});

// reduced motion: todo visible
{
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...iphone, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.locator('#proyectos').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const opacities = await page.$$eval('[data-project-card]', (els) =>
    els.map((el) => Number(getComputedStyle(el).opacity)),
  );
  check(
    'reduced-motion tarjetas visibles',
    opacities.every((o) => o > 0.9),
    JSON.stringify(opacities),
  );
  await context.close();
  await browser.close();
}

writeFileSync(join(OUT, 'mobile-audit-report.json'), JSON.stringify(report, null, 2));
console.log('\nResumen:', report.ok ? 'OK' : 'CON FALLOS');
process.exit(report.ok ? 0 : 1);
