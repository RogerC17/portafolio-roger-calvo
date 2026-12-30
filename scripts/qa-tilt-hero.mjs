/**
 * QA parallax 3D + inclinación: Android Chromium, iPhone, escritorio 1440.
 * Graba videos cortos de sensor (Android) y cursor (desktop).
 */
import { chromium, devices } from 'playwright';
import { mkdirSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4321/portafolio-roger-calvo/';
const OUT = process.env.OUT_DIR || '/opt/cursor/artifacts/qa-tilt';
const RAW = join(OUT, 'pw-raw');
mkdirSync(OUT, { recursive: true });
rmSync(RAW, { recursive: true, force: true });

const report = { ok: true, checks: [] };

function check(name, pass, detail = '') {
  report.checks.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} · ${name}${detail ? ` — ${detail}` : ''}`);
  if (!pass) report.ok = false;
}

async function shot(page, name) {
  const path = join(OUT, `${name}.png`);
  await page.screenshot({ path, fullPage: false });
  console.log('shot:', path);
}

async function saveVideo(page, name) {
  const video = page.video();
  const dest = join(OUT, `${name}.webm`);
  if (video) await video.saveAs(dest);
  const size = video ? statSync(dest).size : 0;
  check(`video · ${name}`, size > 0, dest);
}

async function open(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await page.waitForTimeout(1600);
}

async function emitOrientation(page, gamma, beta = 45) {
  await page.evaluate(
    ({ gamma, beta }) => {
      window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta, gamma }));
    },
    { gamma, beta },
  );
}

async function sweep(page, from, to, ms = 900) {
  const steps = Math.round(ms / 30);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const e = t * t * (3 - 2 * t);
    await emitOrientation(page, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e);
    await page.waitForTimeout(30);
  }
}

const activePose = (page) =>
  page.evaluate(() => document.querySelector('[data-pose].is-active')?.getAttribute('data-pose') ?? null);

const tiltState = (page) =>
  page.evaluate(() => {
    const btn = document.querySelector('[data-tilt-toggle]');
    if (!btn) return null;
    const s = getComputedStyle(btn);
    return {
      visible: s.display !== 'none' && s.visibility !== 'hidden',
      disabled: btn.disabled,
      text: btn.textContent?.trim() ?? '',
      pressed: btn.getAttribute('aria-pressed'),
      state: btn.getAttribute('data-tilt-state'),
    };
  });

const layers = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-depth]')].map((el) => {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      return { depth: Number(el.dataset.depth), x: Math.round(m.m41 * 10) / 10, y: Math.round(m.m42 * 10) / 10 };
    }),
  );

const spread = (ls) => {
  const xs = ls.map((l) => l.x);
  return Math.max(...xs) - Math.min(...xs);
};

async function clickTilt(page) {
  const btn = page.locator('[data-tilt-toggle]');
  await btn.waitFor({ state: 'visible', timeout: 5000 });
  await btn.click({ timeout: 5000 });
}

const busy = (page) => page.evaluate(() => document.documentElement.dataset.avatarBusy ?? null);

async function touchDrag(page, dx, { release = true } = {}) {
  const box = await page.locator('[data-avatar]').boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height * 0.4;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 8, y }] });
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(400);
  const during = await layers(page);
  if (release) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
  return during;
}

async function layoutChecks(page, label) {
  const info = await page.evaluate(() => {
    const giant = document.querySelector('.hero__title--giant');
    const span = giant?.querySelector('span');
    const avatar = document.querySelector('[data-avatar]');
    const stage = document.querySelector('.avatar__stage');
    const glyphs = [...document.querySelectorAll('.hero__glyph')].map((g) => Math.round(g.offsetTop));
    const a = avatar?.getBoundingClientRect();
    const g = giant?.getBoundingClientRect();
    const face = a && { l: a.left + a.width * 0.3, r: a.left + a.width * 0.7, t: a.top + a.height * 0.3, b: a.top + a.height * 0.7 };
    const onFace = face
      ? [...document.querySelectorAll('.hero__chip')].filter((c) => {
          const r = c.getBoundingClientRect();
          return r.left < face.r && r.right > face.l && r.top < face.b && r.bottom > face.t;
        }).length
      : -1;
    const code = document.querySelector('[data-hero-code]');
    return {
      giant: g && { w: g.width, h: g.height, top: g.top, bottom: g.bottom, stacked: !!span && getComputedStyle(span).display === 'block' },
      avatar: a && { top: a.top, bottom: a.bottom, cx: a.left + a.width / 2 },
      giantCx: g && g.left + g.width / 2,
      mask: stage ? getComputedStyle(stage).maskImage : '',
      glyphRows: new Set(glyphs).size,
      onFace,
      codeOpacity: code ? Number(getComputedStyle(code).opacity) : 1,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  const { giant, avatar } = info;
  check(`${label} · nombre detrás del avatar`, !!giant && !!avatar && giant.stacked && giant.bottom > avatar.top && Math.abs(info.giantCx - avatar.cx) < 40, JSON.stringify(giant));
  check(`${label} · fade avatar`, /linear-gradient/i.test(info.mask), info.mask);
  check(`${label} · glifos repartidos`, info.glyphRows > 6, String(info.glyphRows));
  check(`${label} · chips fuera de la cara`, info.onFace === 0, String(info.onFace));
  check(`${label} · sin desborde horizontal`, info.overflow <= 0, String(info.overflow));
  return info;
}

async function runAndroid(browser) {
  const pixel = devices['Pixel 7'];
  const context = await browser.newContext({ ...pixel, colorScheme: 'light', recordVideo: { dir: RAW, size: pixel.viewport } });
  const page = await context.newPage();
  await open(page);
  await shot(page, 'android-hero');
  const info = await layoutChecks(page, 'android');
  check('android · nombre legible sobre la cabeza', !!info.giant && info.avatar.top - info.giant.top > info.giant.h * 0.5, JSON.stringify({ g: info.giant?.top, a: info.avatar?.top }));
  check('android · código tenue', info.codeOpacity < 0.08, String(info.codeOpacity));

  await clickTilt(page);
  await emitOrientation(page, 0, 45);
  let st = await tiltState(page);
  check('android · tilt activo', st?.state === 'active', JSON.stringify(st));

  await sweep(page, [0, 45], [-26, 38]);
  await page.waitForTimeout(400);
  const left = await layers(page);
  check('android · pose left', (await activePose(page)) === 'left');
  check('android · parallax visible', spread(left) > 50, JSON.stringify(left));
  await shot(page, 'android-parallax');
  await sweep(page, [-26, 38], [26, 55], 1200);
  await page.waitForTimeout(400);
  check('android · pose right', (await activePose(page)) === 'right');
  await sweep(page, [26, 55], [0, 25], 800);
  await sweep(page, [0, 25], [0, 45], 800);
  await page.waitForTimeout(400);
  await context.close();
  await saveVideo(page, 'android-parallax-tilt');

  const ctx2 = await browser.newContext({ ...pixel, colorScheme: 'light' });
  const p2 = await ctx2.newPage();
  await open(p2);
  await clickTilt(p2);
  await emitOrientation(p2, -20, 45);
  await touchDrag(p2, 80);
  await p2.waitForTimeout(800);
  check('android · tilt sigue bloqueando scroll tras arrastrar', (await busy(p2)) === '1' && (await activePose(p2)) === 'left', String(await busy(p2)));
  await clickTilt(p2);
  st = await tiltState(p2);
  check('android · tilt se apaga', st?.state === 'off' && (await busy(p2)) === null, JSON.stringify(st));

  await clickTilt(p2);
  await p2.waitForTimeout(1300);
  st = await tiltState(p2);
  check('android · sin sensor → unavailable', st?.state === 'unavailable' && st.disabled, JSON.stringify(st));

  const during = await touchDrag(p2, 110);
  check('android · fallback arrastre', spread(during) > 30, JSON.stringify(during));
  await p2.waitForTimeout(900);
  check('android · avatar liberado tras arrastre', (await busy(p2)) === null, String(await busy(p2)));

  await p2.evaluate(() => window.scrollTo(0, 300));
  await p2.waitForTimeout(900);
  const scrolled = await layers(p2);
  check('android · fallback scroll', scrolled.some((l) => Math.abs(l.y) > 8), JSON.stringify(scrolled));
  await ctx2.close();
}

async function runDesktop(browser) {
  const size = { width: 1440, height: 900 };
  const context = await browser.newContext({ viewport: size, colorScheme: 'light', recordVideo: { dir: RAW, size: { width: 1280, height: 800 } } });
  const page = await context.newPage();
  await open(page);
  await shot(page, 'desktop-hero');
  await layoutChecks(page, 'desktop');
  check('desktop · botón de inclinación oculto', (await tiltState(page))?.visible === false);

  let cur = [720, 450];
  await page.mouse.move(...cur);
  const glide = async (to, ms = 800) => {
    const from = cur;
    const t0 = Date.now();
    for (;;) {
      const t = Math.min(1, (Date.now() - t0) / ms);
      const e = t * t * (3 - 2 * t);
      cur = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
      await page.mouse.move(...cur);
      if (t === 1) break;
    }
  };
  await glide([120, 250]);
  await page.waitForTimeout(600);
  const l = await layers(page);
  check('desktop · cursor mueve capas', spread(l) > 80, JSON.stringify(l));
  check('desktop · cursor left pose', (await activePose(page)) === 'left');
  await shot(page, 'desktop-parallax');
  await glide([1340, 300], 1100);
  await page.waitForTimeout(600);
  check('desktop · cursor right pose', (await activePose(page)) === 'right');
  await glide([900, 750]);
  await glide([720, 450]);
  await page.waitForTimeout(500);
  await context.close();
  await saveVideo(page, 'desktop-parallax-cursor');
}

async function runIphone(browser) {
  for (const answer of ['granted', 'denied']) {
    const context = await browser.newContext({ ...devices['iPhone 13'], colorScheme: 'light' });
    await context.addInitScript((answer) => {
      window.__permCalls = 0;
      DeviceOrientationEvent.requestPermission = async () => {
        window.__permCalls++;
        return answer;
      };
    }, answer);
    const page = await context.newPage();
    await open(page);
    if (answer === 'granted') {
      await shot(page, 'iphone-hero');
      await layoutChecks(page, 'iphone');
    }
    await clickTilt(page);
    await emitOrientation(page, 0, 45);
    await emitOrientation(page, -22, 45);
    await page.waitForTimeout(500);
    const st = await tiltState(page);
    const calls = await page.evaluate(() => window.__permCalls);
    check(`iphone ${answer} · pide permiso`, calls === 1, String(calls));
    if (answer === 'granted') {
      check('iphone · tilt activo', st?.state === 'active', JSON.stringify(st));
      check('iphone · pose por gamma', (await activePose(page)) === 'left');
      check('iphone · parallax', spread(await layers(page)) > 40);
    } else {
      check('iphone · permiso denegado → unavailable', st?.state === 'unavailable', JSON.stringify(st));
    }
    await context.close();
  }

  const reduced = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
  const page = await reduced.newPage();
  await open(page);
  await emitOrientation(page, 25, 60);
  await page.evaluate(() => window.scrollTo(0, 200));
  await page.waitForTimeout(300);
  const still = await page.evaluate(() => [...document.querySelectorAll('[data-depth]')].every((el) => getComputedStyle(el).transform === 'none'));
  check('reduced · capas quietas', still);
  check('reduced · sin botón de inclinación', (await tiltState(page))?.visible === false);
  await reduced.close();
}

for (const [name, run] of [['android', runAndroid], ['desktop', runDesktop], ['iphone', runIphone]]) {
  const browser = await chromium.launch();
  try {
    await run(browser);
  } catch (err) {
    check(`${name} · ejecución`, false, String(err?.message ?? err));
  } finally {
    await browser.close().catch(() => undefined);
  }
}

rmSync(RAW, { recursive: true, force: true });
writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log('\nResumen:', report.ok ? 'OK' : 'FALLÓ', `(${report.checks.filter((c) => c.pass).length}/${report.checks.length})`);
process.exit(report.ok ? 0 : 1);
