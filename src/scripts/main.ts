import { initTheme } from './theme';
import { initHeader } from './header';
import { initAvatar } from './avatar';
import { initHeroType } from './hero-type';
import { initHeroDots } from './hero-dots';
import { initHeroCode } from './hero-code';
import { initProjectsFilter } from './projects-filter';
import { initTerminal } from './terminal';
import { initMotion } from './motion';

function boot() {
  initTheme();
  initHeader();
  initAvatar();
  initHeroType();
  initHeroDots();
  initHeroCode();
  initProjectsFilter();
  initTerminal();
  initMotion();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
