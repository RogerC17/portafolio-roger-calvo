/**
 * QA Playwright: iPhone 13 + escritorio 1440 (claro/oscuro/reduced-motion/sin JS).
 */
import { chromium, devices } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4321/portafolio-roger-calvo/';
const OUT = process.env.OUT_DIR || '/opt/cursor/artifacts/qa-pr2';
mkdirSync(OUT, { recursive: true });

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
  return path;
}

async function heroGeometry(page) {
  return page.evaluate(() => {
    const giant = document.querySelector('.hero__title--giant');
    const brand = document.querySelector('.hero__title--brand');
    const avatar = document.querySelector('[data-hero-avatar]');
    const eyebrow = document.querySelector('.hero__eyebrow');
    const role = document.querySelector('.hero__role');
    if (!giant || !avatar || !eyebrow || !role) return null;
    const g = giant.getBoundingClientRect();
    const a = avatar.getBoundingClientRect();
    const e = eyebrow.getBoundingClientRect();
    const r = role.getBoundingClientRect();
    const giantStyle = getComputedStyle(giant);
    const giantVisible = giantStyle.display !== 'none' && g.width > 2 && g.height > 2;
    // ¿El gigante solapa verticalmente el avatar y queda detrás?
    const behind = giantVisible && g.top < a.bottom && g.bottom > a.top;
    // ¿El texto de copy queda por debajo del avatar (móvil) o en otra columna (desktop)?
    const copyClearOfAvatar = e.top >= a.bottom - 48 || Math.abs(e.left - a.left) > 120;
    return {
      giant: { top: g.top, bottom: g.bottom, z: giantStyle.zIndex, visible: giantVisible },
      brand: brand ? { display: getComputedStyle(brand).display, clip: getComputedStyle(brand).clip } : null,
      avatar: { top: a.top, bottom: a.bottom, z: getComputedStyle(avatar).zIndex },
      eyebrow: { top: e.top, bottom: e.bottom },
      role: { top: r.top, bottom: r.bottom },
      titleBehindAvatar: behind,
      copyClearOfAvatar,
      avatarZ: Number(getComputedStyle(avatar).zIndex) || 0,
      titleZ: Number(giantStyle.zIndex) || 0,
    };
  });
}

async function avatarOpaqueSample(page) {
  return page.evaluate(async () => {
    const img = document.querySelector('[data-pose="front"]');
    if (!(img instanceof HTMLImageElement) || !img.complete) return { ok: false, reason: 'no img' };
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return { ok: false, reason: 'no ctx' };
    ctx.drawImage(img, 0, 0);
    // Muestras en zona de pelo / sudadera
    const pts = [
      [0.5, 0.22],
      [0.45, 0.28],
      [0.55, 0.3],
      [0.5, 0.72],
      [0.4, 0.7],
      [0.6, 0.7],
    ];
    const samples = pts.map(([px, py]) => {
      const x = Math.floor(px * c.width);
      const y = Math.floor(py * c.height);
      const [r, g, b, a] = ctx.getImageData(x, y, 1, 1).data;
      return { x, y, r, g, b, a };
    });
    const subject = samples.filter((s) => s.a > 0);
    const leaky = subject.filter((s) => s.a < 250);
    return { ok: leaky.length === 0 && subject.length >= 3, subject: subject.length, leaky, samples };
  });
}

async function runMobileSuite() {
  const browser = await chromium.launch();
  const iphone = devices['iPhone 13'];

  // Claro
  {
    const context = await browser.newContext({ ...iphone, colorScheme: 'light', reducedMotion: 'no-preference' });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1100);
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await page.waitForTimeout(200);
    await shot(page, 'movil-claro-hero');
    const geo = await heroGeometry(page);
    check('móvil claro · nombre solapa avatar', !!geo?.titleBehindAvatar, JSON.stringify(geo));
    check(
      'móvil claro · nombre no tapa copy',
      !!geo && geo.avatarZ > geo.titleZ && geo.copyClearOfAvatar,
      JSON.stringify(geo),
    );
    const opaque = await avatarOpaqueSample(page);
    check('móvil claro · avatar opaco (muestra)', !!opaque?.ok, JSON.stringify(opaque));

    // Pose por drag
    const dragged = await page.evaluate(async () => {
      const root = document.querySelector('[data-avatar]');
      if (!root) return false;
      const rect = root.getBoundingClientRect();
      const fire = (type, x, y) =>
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
      const y = rect.top + rect.height * 0.4;
      fire('pointerdown', rect.left + rect.width * 0.5, y);
      fire('pointermove', rect.left + rect.width * 0.1, y);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return document.querySelector('[data-pose="left"]')?.classList.contains('is-active') ?? false;
    });
    check('móvil · pose al arrastrar', dragged);

    // Menú opaco
    await page.click('[data-nav-toggle]');
    await page.waitForTimeout(500);
    const menuBg = await page.locator('[data-nav-drawer] .site-header__panel').evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundColor, opacity: s.opacity };
    });
    check(
      'móvil · menú panel opaco',
      /rgba?\(\s*\d+,\s*\d+,\s*\d+(?:,\s*1(?:\.0+)?)?\s*\)/.test(menuBg.bg) || menuBg.bg.startsWith('rgb('),
      JSON.stringify(menuBg),
    );
    await shot(page, 'movil-claro-menu');
    await context.close();
  }

  // Oscuro
  {
    const context = await browser.newContext({ ...iphone, colorScheme: 'dark', reducedMotion: 'no-preference' });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await page.waitForTimeout(1100);
    await shot(page, 'movil-oscuro-hero');
    const geo = await heroGeometry(page);
    check('móvil oscuro · nombre detrás avatar', !!geo?.titleBehindAvatar && geo.avatarZ > geo.titleZ, JSON.stringify(geo));
    await context.close();
  }

  // Reduced motion
  {
    const context = await browser.newContext({ ...iphone, colorScheme: 'light', reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await page.waitForTimeout(400);
    await shot(page, 'movil-reduced-hero');
    const geo = await heroGeometry(page);
    check('móvil reduced · capas nombre/avatar', !!geo?.titleBehindAvatar && geo.avatarZ > geo.titleZ, JSON.stringify(geo));
    await context.close();
  }

  // Sin JS
  {
    const context = await browser.newContext({ ...iphone, colorScheme: 'light', javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(200);
    await shot(page, 'movil-nojs-hero');
    const geo = await heroGeometry(page);
    check('móvil sin JS · capas nombre/avatar', !!geo?.titleBehindAvatar && geo.avatarZ > geo.titleZ, JSON.stringify(geo));
    await context.close();
  }

  await browser.close();
}

async function runDesktopSuite() {
  const browser = await chromium.launch();
  const size = { width: 1440, height: 900 };

  async function desktopContext(opts = {}) {
    return browser.newContext({
      viewport: size,
      colorScheme: opts.colorScheme || 'light',
      reducedMotion: opts.reducedMotion || 'no-preference',
      javaScriptEnabled: opts.javaScriptEnabled !== false,
      recordVideo: opts.video ? { dir: join(OUT, 'pw-raw'), size } : undefined,
    });
  }

  // Claro + video de avatar cursor / respiración / terminal
  {
    const context = await desktopContext({ colorScheme: 'light', video: true });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await page.waitForTimeout(1500);
    await shot(page, 'desktop-claro-hero');

    const geo = await heroGeometry(page);
    check('desktop claro · nombre detrás avatar', !!geo?.titleBehindAvatar && geo.avatarZ > geo.titleZ, JSON.stringify(geo));

    const opaque = await avatarOpaqueSample(page);
    check('desktop · avatar opaco', !!opaque?.ok, JSON.stringify(opaque));

    // Pose por mouse X (fine pointer)
    const poseMouse = await page.evaluate(async () => {
      const states = [];
      const move = async (x) => {
        window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: x, clientY: 300 }));
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const active = [...document.querySelectorAll('[data-pose].is-active')].map((el) => el.getAttribute('data-pose'));
        states.push({ x, active });
      };
      await move(80);
      await move(window.innerWidth * 0.5);
      await move(window.innerWidth - 80);
      return states;
    });
    const hasLeft = poseMouse.some((s) => s.active.includes('left'));
    const hasRight = poseMouse.some((s) => s.active.includes('right'));
    check('desktop · pose por cursor X', hasLeft && hasRight, JSON.stringify(poseMouse));

    // Respiración: tras entrada, GSAP debe poder escribir transform (no bloqueado por fill both)
    await page.waitForTimeout(1200);
    const breath = await page.evaluate(async () => {
      const el = document.querySelector('[data-hero-avatar]');
      if (!el) return null;
      const reads = [];
      for (let i = 0; i < 8; i++) {
        await new Promise((r) => setTimeout(r, 220));
        reads.push(getComputedStyle(el).transform);
      }
      return { reads, varies: new Set(reads).size > 1 };
    });
    check('desktop · respiración anima transform', !!breath?.varies, JSON.stringify(breath));

    // Magnet
    const magnet = await page.evaluate(async () => {
      const avatar = document.querySelector('[data-avatar]');
      if (!avatar) return null;
      // Reset lejos
      window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 10, clientY: 10 }));
      await new Promise((r) => setTimeout(r, 650));
      avatar.style.transition = 'none';
      avatar.style.transform = 'translate3d(0,0,0)';
      const wrap = document.querySelector('[data-hero-avatar]');
      const rect = (wrap ?? avatar).getBoundingClientRect();
      window.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: rect.right + 60,
          clientY: rect.top + rect.height / 2,
        }),
      );
      await new Promise((r) => setTimeout(r, 400));
      const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(avatar.style.transform || '');
      return {
        transform: avatar.style.transform,
        dx: m ? Number(m[1]) : 0,
        dy: m ? Number(m[2]) : 0,
      };
    });
    check('desktop · magnet responde', Math.abs(magnet?.dx ?? 0) > 8 || Math.abs(magnet?.dy ?? 0) > 8, JSON.stringify(magnet));

    // Terminal scramble
    await page.locator('#terminal').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await page.click('[data-term-chip="stack"]');
    await page.waitForTimeout(900);
    await shot(page, 'desktop-claro-terminal');
    const termText = await page.locator('[data-term-output]').innerText();
    check('desktop · terminal stack', /Backend/.test(termText), termText.slice(0, 200));

    // Flip filtros
    await page.locator('#proyectos').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    if (await page.locator('[data-filter="frontend"]').count()) {
      await page.click('[data-filter="frontend"]');
      await page.waitForTimeout(500);
    }
    await shot(page, 'desktop-claro-proyectos');

    await context.close();
  }

  // Oscuro
  {
    const context = await desktopContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await page.waitForTimeout(1100);
    await shot(page, 'desktop-oscuro-hero');
    const geo = await heroGeometry(page);
    check('desktop oscuro · capas', !!geo?.titleBehindAvatar && geo.avatarZ > geo.titleZ, JSON.stringify(geo));
    await context.close();
  }

  // Reduced motion
  {
    const context = await desktopContext({ colorScheme: 'light', reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await page.waitForTimeout(400);
    await shot(page, 'desktop-reduced-hero');
    const geo = await heroGeometry(page);
    check('desktop reduced · capas', !!geo?.titleBehindAvatar && geo.avatarZ > geo.titleZ, JSON.stringify(geo));
    await context.close();
  }

  await browser.close();
}

await runMobileSuite();
await runDesktopSuite();

writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log('\nResumen:', report.ok ? 'OK' : 'FALLÓ', `(${report.checks.filter((c) => c.pass).length}/${report.checks.length})`);
process.exit(report.ok ? 0 : 1);
