export function initHeader() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-nav-drawer]');
  const clock = document.querySelector<HTMLElement>('[data-bogota-clock]');
  const drawerClock = document.querySelector<HTMLElement>('[data-bogota-clock-drawer]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const syncClocks = (text: string) => {
    if (clock) clock.textContent = text;
    if (drawerClock) drawerClock.textContent = text;
  };

  if (clock || drawerClock) {
    const fmt = new Intl.DateTimeFormat('es-CO', {
      timeZone: 'America/Bogota',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const tick = () => {
      syncClocks(`Bogotá · ${fmt.format(new Date())}`);
    };
    tick();
    window.setInterval(tick, 1000);
  }

  if (!toggle || !drawer) return;

  let openTl: { reverse: () => void; timeScale: (n: number) => { reverse: () => void }; play: () => void } | null =
    null;
  let lastFocus: HTMLElement | null = null;

  const items = () => [...drawer.querySelectorAll<HTMLElement>('[data-nav-item]')];
  const backdrop = drawer.querySelector<HTMLElement>('[data-nav-backdrop]');

  const trapFocus = (e: KeyboardEvent) => {
    if (!drawer.classList.contains('is-open') || e.key !== 'Tab') return;
    const focusables = items().concat([toggle]);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const setOpen = async (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    toggle.classList.toggle('is-open', open);

    if (open) {
      lastFocus = document.activeElement as HTMLElement;
      drawer.hidden = false;
      drawer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (!reduce) navigator.vibrate?.(8);

      if (reduce) {
        items().forEach((el) => {
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
        items()[0]?.focus();
        return;
      }

      const { default: gsap } = await import('gsap');
      gsap.set(items(), { opacity: 0, y: 32 });
      if (backdrop) gsap.set(backdrop, { opacity: 0 });

      // Panel 420 ms spring; ítems escalonados 60 ms
      openTl = gsap.timeline({ defaults: { overwrite: 'auto' } });
      if (backdrop) {
        openTl.to(backdrop, { opacity: 1, duration: 0.42, ease: 'power3.out' }, 0);
      }
      openTl.to(
        items(),
        { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', stagger: 0.06 },
        0.04,
      );
      items()[0]?.focus();
    } else {
      const finish = () => {
        drawer.classList.remove('is-open');
        drawer.hidden = true;
        document.body.style.overflow = '';
        lastFocus?.focus();
      };

      if (reduce || !openTl) {
        finish();
        return;
      }

      const { default: gsap } = await import('gsap');
      gsap
        .timeline({ onComplete: finish })
        .to(items(), { opacity: 0, y: 16, duration: 0.26, stagger: 0.03, ease: 'power2.in' })
        .to(backdrop, { opacity: 0, duration: 0.26 }, 0);
    }
  };

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    void setOpen(open);
  });

  drawer.querySelectorAll('[data-nav-close]').forEach((link) => {
    link.addEventListener('click', () => void setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') void setOpen(false);
    trapFocus(e);
  });
}
