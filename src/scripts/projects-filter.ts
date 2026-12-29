export function initProjectsFilter() {
  const root = document.querySelector<HTMLElement>('[data-projects]');
  if (!root) return;

  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-filter]');
  const bento = root.querySelector<HTMLElement>('[data-bento]');
  const cards = () => [...root.querySelectorAll<HTMLElement>('[data-project-card]')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vibrate = () => {
    if (reduce) return;
    navigator.vibrate?.(8);
  };

  const applyInstant = (filter: string) => {
    buttons.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    cards().forEach((card) => {
      const tags = (card.dataset.filters ?? '').split(/\s+/);
      const show = filter === 'all' || tags.includes(filter);
      card.classList.toggle('is-hidden', !show);
      if (show) {
        card.removeAttribute('inert');
        card.removeAttribute('hidden');
        card.style.opacity = '1';
        card.style.transform = '';
      } else {
        card.setAttribute('inert', '');
        card.setAttribute('hidden', '');
      }
    });
  };

  const applyFlip = async (filter: string) => {
    buttons.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (!bento) {
      applyInstant(filter);
      return;
    }

    const [{ default: gsap }, { Flip }] = await Promise.all([
      import('gsap'),
      import('gsap/Flip'),
    ]);
    gsap.registerPlugin(Flip);

    // Restaurar layout para capturar estado (hidden las saca del flujo)
    cards().forEach((card) => {
      card.removeAttribute('hidden');
      card.removeAttribute('inert');
      card.classList.remove('is-hidden');
    });

    const state = Flip.getState(cards());

    cards().forEach((card) => {
      const tags = (card.dataset.filters ?? '').split(/\s+/);
      const show = filter === 'all' || tags.includes(filter);
      card.classList.toggle('is-hidden', !show);
      if (show) {
        card.style.opacity = '1';
        card.classList.add('is-visible');
      }
    });

    Flip.from(state, {
      duration: 0.5,
      ease: 'power3.inOut',
      stagger: 0.06,
      absolute: true,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.35, stagger: 0.04 },
        ),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.25 }),
      onComplete: () => {
        cards().forEach((card) => {
          if (card.classList.contains('is-hidden')) {
            card.setAttribute('inert', '');
            card.setAttribute('hidden', '');
          } else {
            card.style.opacity = '1';
            card.style.transform = '';
            card.classList.add('is-visible');
          }
        });
      },
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      vibrate();
      const filter = btn.dataset.filter ?? 'all';
      if (reduce) applyInstant(filter);
      else void applyFlip(filter);
    });
  });
}
