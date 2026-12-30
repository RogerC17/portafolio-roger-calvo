import { initTheme } from './theme';
import { initHeader } from './header';
import { initHeroParallax } from './hero-parallax';
import { initAvatar } from './avatar';
import { initHeroType } from './hero-type';
import { initHeroDots } from './hero-dots';
import { initHeroCode } from './hero-code';
import { initProjectsFilter } from './projects-filter';
import { initTerminal } from './terminal';
import { initMotion } from './motion';

function boot() {
  document.documentElement.classList.add('js');
  initTheme();
  initHeader();
  initHeroParallax();
  initAvatar();
  initHeroType();
  initProjectsFilter();
  initTerminal();

  const defer = (fn: () => void) => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => fn(), { timeout: 1200 });
    } else {
      window.setTimeout(fn, 200);
    }
  };

  // Motion tras el primer frame: el hero ya pintó con CSS (LCP); reveals usan .js-motion.
  requestAnimationFrame(() => {
    void initMotion();
  });
  defer(() => {
    initHeroDots();
    initHeroCode();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
