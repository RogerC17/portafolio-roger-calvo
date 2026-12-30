/**
 * Bloqueantes del hero: nombre legible en móvil, chips fuera de la cara,
 * arrastre táctil con liberación del estado ocupado y cabeza sin recorte en escritorio.
 */
import { chromium, devices } from 'playwright';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4321/portafolio-roger-calvo/';
let failed = 0;
let total = 0;

function check(name, pass, detail = '') {
  total++;
  if (!pass) failed++;
  console.log(`${pass ? 'PASS' : 'FAIL'} · ${name}${detail ? ` — ${detail}` : ''}`);
}

async function open(browser, opts, theme = 'light') {
  const context = await browser.newContext({ colorScheme: theme, ...opts });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: opts.javaScriptEnabled === false ? 'load' : 'networkidle' });
  if (opts.javaScriptEnabled !== false) {
    await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
  }
  await page.waitForTimeout(1700);
  return { context, page };
}

const orient = (page, gamma, beta) =>
  page.evaluate(
    ({ gamma, beta }) => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta, gamma })),
    { gamma, beta },
  );

const pose = (page) => page.evaluate(() => document.querySelector('[data-pose].is-active')?.dataset.pose ?? null);
const busy = (page) => page.evaluate(() => document.documentElement.dataset.avatarBusy ?? null);

/** Fracción de cada palabra del nombre gigante que no tapa la silueta del avatar. */
const nameVisibility = (page) =>
  page.evaluate(async () => {
    const img = document.querySelector('[data-pose].is-active');
    const words = [...document.querySelectorAll('.hero__title--giant > span')];
    if (!(img instanceof HTMLImageElement) || words.length !== 2) return null;
    await img.decode().catch(() => undefined);
    const c = document.createElement('canvas');
    c.width = c.height = 200;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 200, 200);
    const data = ctx.getImageData(0, 0, 200, 200).data;
    const r = img.getBoundingClientRect();
    return words.map((w) => {
      const range = document.createRange();
      range.selectNodeContents(w);
      const b = range.getBoundingClientRect();
      let seen = 0;
      let n = 0;
      for (let i = 0; i < 40; i++) {
        for (let j = 0; j < 10; j++) {
          const x = b.left + ((i + 0.5) / 40) * b.width;
          const y = b.top + b.height * (0.2 + (0.6 * (j + 0.5)) / 10);
          const u = Math.floor(((x - r.left) / r.width) * 200);
          const v = Math.floor(((y - r.top) / r.height) * 200);
          const covered = u >= 0 && v >= 0 && u < 200 && v < 200 && data[(v * 200 + u) * 4 + 3] > 60;
          const onScreen = x >= 0 && x <= window.innerWidth;
          n++;
          if (!covered && onScreen) seen++;
        }
      }
      return { word: w.textContent, visible: Math.round((seen / n) * 100) / 100, bottom: b.bottom, avatarTop: r.top };
    });
  });

/** Chips que invaden la zona de la cabeza del avatar. */
const chipsOnFace = (page) =>
  page.evaluate(() => {
    const img = document.querySelector('[data-pose].is-active');
    const chips = [...document.querySelectorAll('.hero__chip')];
    if (!img || chips.length === 0) return { count: chips.length, hits: ['faltan elementos'] };
    const a = img.getBoundingClientRect();
    const face = { l: a.left + a.width * 0.25, r: a.left + a.width * 0.75, t: a.top + a.height * 0.08, b: a.top + a.height * 0.72 };
    const hits = chips
      .filter((c) => {
        const r = c.getBoundingClientRect();
        return r.left < face.r && r.right > face.l && r.top < face.b && r.bottom > face.t;
      })
      .map((c) => c.textContent.trim() || c.className);
    return { count: chips.length, hits };
  });

async function touch(page, dx) {
  const box = await page.locator('[data-avatar]').boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height * 0.4;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 8, y }] });
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(150);
  const during = await pose(page);
  return {
    during,
    end: async (type = 'touchEnd') => {
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [] });
      await cdp.detach();
      await page.waitForTimeout(900);
    },
  };
}

async function mobile(browser, name) {
  const device = devices[name];
  const variants = [
    ['claro', device, 'light'],
    ['oscuro', device, 'dark'],
    ['sin JS', { ...device, javaScriptEnabled: false }, 'light'],
    ['movimiento reducido', { ...device, reducedMotion: 'reduce' }, 'light'],
  ];
  for (const [label, opts, theme] of variants) {
    const { context, page } = await open(browser, opts, theme);
    const v = await nameVisibility(page);
    check(
      `${name} ${label} · nombre completo legible`,
      !!v && v[0].visible >= 0.95 && v[1].visible >= 0.75,
      JSON.stringify(v?.map((w) => w.visible)),
    );
    check(`${name} ${label} · nombre sigue detrás del avatar`, !!v && v[1].bottom > v[1].avatarTop);
    const c = await chipsOnFace(page);
    check(`${name} ${label} · chips fuera de la cara`, c.hits.length === 0, c.hits.join(','));
    await context.close();
  }

  const { context, page } = await open(browser, device);
  await page.evaluate(() => {
    DeviceOrientationEvent.requestPermission = async () => 'granted';
  });

  // 3. Arrastre táctil
  const left = await touch(page, -120);
  check(`${name} · arrastre cambia a left`, left.during === 'left', String(left.during));
  await left.end();
  check(`${name} · pointerup libera avatarBusy`, (await busy(page)) === null, String(await busy(page)));

  const right = await touch(page, 120);
  check(`${name} · arrastre cambia a right`, right.during === 'right', String(right.during));
  await right.end('touchCancel');
  check(`${name} · pointercancel libera avatarBusy`, (await busy(page)) === null, String(await busy(page)));

  const lost = await page.evaluate(async () => {
    const root = document.querySelector('[data-avatar]');
    const r = root.getBoundingClientRect();
    const init = { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: r.left + 50, clientY: r.top + 50 };
    root.dispatchEvent(new PointerEvent('pointerdown', init));
    const during = document.documentElement.dataset.avatarBusy ?? null;
    root.dispatchEvent(new PointerEvent('lostpointercapture', init));
    await new Promise((res) => setTimeout(res, 700));
    return { during, after: document.documentElement.dataset.avatarBusy ?? null };
  });
  check(`${name} · lostpointercapture libera avatarBusy`, lost.during === '1' && lost.after === null, JSON.stringify(lost));

  await page.evaluate(() => {
    const hero = document.querySelector('[data-hero]');
    window.scrollTo(0, hero.offsetTop + hero.offsetHeight * 0.25);
  });
  await page.waitForTimeout(300);
  check(`${name} · el scroll cambia la pose tras arrastrar`, (await pose(page)) === 'left', String(await pose(page)));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);

  // 2. Chips en los extremos de la inclinación
  await page.locator('[data-tilt-toggle]').click();
  await orient(page, 0, 45);
  const hits = [];
  for (const [g, b] of [[-30, 15], [30, 15], [-30, 75], [30, 75]]) {
    await orient(page, g, b);
    await page.waitForTimeout(900);
    hits.push(...(await chipsOnFace(page)).hits);
  }
  check(`${name} · chips fuera de la cara al inclinar`, hits.length === 0, hits.join(','));
  await context.close();
}

async function desktop(browser) {
  const { context, page } = await open(browser, { viewport: { width: 1440, height: 900 } });
  const rest = await chipsOnFace(page);
  check('desktop · chips fuera de la cara', rest.hits.length === 0, rest.hits.join(','));

  const hero = await page.locator('[data-hero]').boundingBox();
  const avatar = await page.locator('[data-avatar]').boundingBox();
  const points = [
    [1430, hero.y + 10],
    [10, hero.y + 10],
    [1430, 890],
    [10, 890],
    [avatar.x + avatar.width + 100, avatar.y - 100],
    [avatar.x - 100, avatar.y - 100],
    [avatar.x + avatar.width + 100, avatar.y + avatar.height + 100],
    [avatar.x - 100, avatar.y + avatar.height + 100],
  ];
  const hits = [];
  let worst = Infinity;
  let clippedBy = '';
  for (const [x, y] of points) {
    await page.mouse.move(x, Math.min(895, y));
    await page.waitForTimeout(1000);
    hits.push(...(await chipsOnFace(page)).hits);
    const m = await page.evaluate(() => {
      const img = document.querySelector('[data-pose].is-active');
      const r = img.getBoundingClientRect();
      const headTop = r.top + r.height * 0.075;
      const heroTop = document.querySelector('[data-hero]').getBoundingClientRect().top;
      let clip = '';
      for (let el = img.parentElement; el && !el.matches('[data-hero]'); el = el.parentElement) {
        const s = getComputedStyle(el);
        if (s.overflow !== 'visible' || s.clipPath !== 'none' || s.transformStyle === 'preserve-3d') clip = el.className;
      }
      return { margin: headTop - heroTop, clip };
    });
    worst = Math.min(worst, m.margin);
    clippedBy ||= m.clip;
  }
  check('desktop · chips fuera de la cara con el cursor', hits.length === 0, hits.join(','));
  check('desktop · la cabeza no se recorta arriba', worst > 20 && !clippedBy, `margen mínimo ${Math.round(worst)}px ${clippedBy}`);
  await context.close();
}

const browser = await chromium.launch();
try {
  await mobile(browser, 'Pixel 7');
  await mobile(browser, 'iPhone 13');
  await desktop(browser);
} catch (err) {
  check('ejecución', false, String(err?.message ?? err));
} finally {
  await browser.close();
}
console.log(`\nResumen: ${failed ? 'FALLÓ' : 'OK'} (${total - failed}/${total})`);
process.exit(failed ? 1 : 0);
