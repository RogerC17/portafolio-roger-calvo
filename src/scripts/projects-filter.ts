export function initProjectsFilter() {
  const root = document.querySelector<HTMLElement>('[data-projects]');
  if (!root) return;

  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-filter]');
  const cards = root.querySelectorAll<HTMLElement>('[data-project-card]');

  const apply = (filter: string) => {
    buttons.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    cards.forEach((card) => {
      const tags = (card.dataset.filters ?? '').split(/\s+/);
      const show = filter === 'all' || tags.includes(filter);
      card.classList.toggle('is-hidden', !show);
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => apply(btn.dataset.filter ?? 'all'));
  });
}
