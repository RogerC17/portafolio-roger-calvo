/**
 * QA parallax 3D + inclinación: Android Chromium, iPhone, escritorio 1440.
 * Graba videos cortos de sensor (Android) y cursor (desktop).
 */
import { chromium, devices } from 'playwright';
import { mkdirSync, writeFileSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4321/portafolio-roger-calvo/';
const OUT = process.env.OUT_DIR || '/opt/cursor/artifacts/qa-tilt';
mkdirSync(OUT, { recursive: true });
mkdirSync(join(OUT, 'pw-raw'), { recursive: true });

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

function claimVideo(name) {
  const rawDir = join(OUT, 'pw-raw');
  const files = readdirSync(rawDir)
    .filter((f) => f.endsWith('.webm'))
    .map((f) => ({ f, m: statSync(join(rawDir, f)).mtimeMs }))
    .sort((a, b) => b.m - a.m);
  if (!files[0]) return null;
  const dest = join(OUT, `${name}.webm`);
  renameSync(join(rawDir, files[0].f), dest);
  console.log('video:', dest);
  return dest;
}

async function emitOrientation(page, gamma, beta = 45) {
  await page.evaluate(
    ({ gamma, beta }) => {
      window.dispatchEvent(
        new DeviceOrientationEvent('deviceorientation', {
          alpha: 0,
          beta,
          gamma,
          absolute: false,
        }),
      );
    },
    { gamma, beta },
  );
  await page.waitForTimeout(100);
}

async function activePose(page) {
  return page.evaluate(
    () => document.querySelector('[data-pose].is-active')?.getAttribute('data-pose') ?? null,
  );
}

async function tiltState(page) {
  return page.evaluate(() => {
    const btn = document.querySelector('[data-tilt-toggle]');
    if (!btn) return null;
    return {
      hidden: btn.hidden,
      disabled: btn.disabled,
      text: btn.textContent?.trim() ?? '',
      pressed: btn.getAttribute('aria-pressed'),
      state: btn.getAttribute('data-tilt-state'),
    };
  });
}

async function layerSample(page) {
  return page.evaluate(() => {
    const layers = [...document.querySelectorAll('[data-depth]')].map((el) => ({
      depth: el.getAttribute('data-depth'),
      transform: getComputedStyle(el).transform,
    }));
    return layers;
  });
}

async function clickTilt(page) {
  await page.locator('[data-tilt-toggle]').click({ force: true });
}

async function runAndroidVideo() {
  const browser = await chromium.launch();
  const pixel = devices['Pixel 7'] || {
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    viewport: { width: 412, height: 915 },
    deviceScaleFactor: 2.625,
    isMobile: true,
    hasTouch: true,
  };
  const context = await browser.newContext({
    ...pixel,
    colorScheme: 'light',
    recordVideo: { dir: join(OUT, 'pw-raw'), size: { width: 412, height: 915 } },
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await page.waitForTimeout(800);
  await shot(page, 'android-hero');

  await clickTilt(page);
  // Mantener vivo el watchdog con un primer evento
  await emitOrientation(page, 0, 45);
  await page.waitForTimeout(80);
  let st = await tiltState(page);
  check('android · tilt activo', st?.state === 'active', JSON.stringify(st));

  const before = await layerSample(page);
  await emitOrientation(page, -28, 40);
  await page.waitForTimeout(220);
  const mid = await layerSample(page);
  let pose = await activePose(page);
  check('android · pose left', pose === 'left', pose ?? '');

  const moved = mid.some((l, i) => l.transform !== before[i]?.transform && l.transform !== 'none');
  check('android · capas se mueven', moved, JSON.stringify({ before: before[0], mid: mid[0] }));

  await emitOrientation(page, 28, 50);
  await page.waitForTimeout(220);
  pose = await activePose(page);
  check('android · pose right', pose === 'right', pose ?? '');
  await emitOrientation(page, -20, 35);
  await page.waitForTimeout(200);
  await emitOrientation(page, 20, 55);
  await page.waitForTimeout(200);
  await emitOrientation(page, 0, 45);
  await page.waitForTimeout(200);
  await shot(page, 'android-parallax');

  // Watchdog sin eventos
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await clickTilt(page);
  await page.waitForTimeout(1400);
  st = await tiltState(page);
  check('android · sin sensor → unavailable', st?.state === 'unavailable', JSON.stringify(st));

  await context.close();
  await browser.close();
  claimVideo('android-parallax-tilt');
}

async function runDesktopVideo() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light',
    recordVideo: { dir: join(OUT, 'pw-raw'), size: { width: 1440, height: 900 } },
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await page.waitForTimeout(900);
  await shot(page, 'desktop-hero');

  const before = await layerSample(page);
  const box = await page.locator('[data-hero]').boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.15, box.y + box.height * 0.35);
    await page.waitForTimeout(250);
    await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.4);
    await page.waitForTimeout(250);
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.55);
    await page.waitForTimeout(250);
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.6);
    await page.waitForTimeout(250);
  }
  const after = await layerSample(page);
  const moved = after.some((l, i) => l.transform !== before[i]?.transform);
  check('desktop · cursor mueve capas', moved, JSON.stringify({ before: before[1], after: after[1] }));

  // Pose por cursor X
  await page.mouse.move(40, 400);
  await page.waitForTimeout(120);
  let pose = await activePose(page);
  check('desktop · cursor left pose', pose === 'left', pose ?? '');
  await page.mouse.move(1400, 400);
  await page.waitForTimeout(120);
  pose = await activePose(page);
  check('desktop · cursor right pose', pose === 'right', pose ?? '');

  await shot(page, 'desktop-parallax');
  await context.close();
  await browser.close();
  claimVideo('desktop-parallax-cursor');
}

async function runIphoneSmoke() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    ...devices['iPhone 13'],
    colorScheme: 'light',
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await shot(page, 'iphone-hero');

  await clickTilt(page);
  await emitOrientation(page, -22, 42);
  await page.waitForTimeout(100);
  const st = await tiltState(page);
  // En emulación iPhone, requestPermission puede no existir → activo
  const ok = st?.state === 'active' || st?.state === 'unavailable';
  check('iphone · tilt responde click', ok, JSON.stringify(st));
  if (st?.state === 'active') {
    const pose = await activePose(page);
    check('iphone · pose por gamma', pose === 'left', pose ?? '');
  }

  const giant = await page.evaluate(() => {
    const g = document.querySelector('.hero__title--giant');
    if (!g) return null;
    const r = g.getBoundingClientRect();
    return { w: r.width, h: r.height, stacked: getComputedStyle(g.querySelector('span')).display === 'block' };
  });
  check('iphone · nombre gigante', !!giant && giant.h > 80 && giant.stacked, JSON.stringify(giant));

  const mask = await page.evaluate(() => getComputedStyle(document.querySelector('.avatar__stage')).maskImage);
  check('iphone · fade avatar', /linear-gradient/i.test(mask || ''), mask || '');

  await context.close();
  await browser.close();
}

await runAndroidVideo();
await runDesktopVideo();
await runIphoneSmoke();

writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log('\nResumen:', report.ok ? 'OK' : 'FALLÓ', `(${report.checks.filter((c) => c.pass).length}/${report.checks.length})`);
process.exit(report.ok ? 0 : 1);
