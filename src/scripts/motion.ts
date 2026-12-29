export async function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll<HTMLElement>('[data-reveal], .reveal');

  if (reduce) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);

  gsap.registerPlugin(ScrollTrigger);

  const title = document.querySelector('[data-hero-title]');
  const avatar = document.querySelector('[data-hero-avatar]');

  if (title) {
    gsap.from(title.children, {
      y: 28,
      opacity: 0,
      duration: 0.65,
      ease: 'power3.out',
      stagger: 0.08,
    });
  }

  if (avatar) {
    gsap.from(avatar, {
      y: 20,
      opacity: 0,
      duration: 0.7,
      delay: 0.18,
      ease: 'power3.out',
    });
  }

  reveals.forEach((el, i) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.55,
      ease: 'power2.out',
      delay: (i % 4) * 0.07,
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        once: true,
      },
      onStart: () => el.classList.add('is-visible'),
    });
  });

  const bento = document.querySelector<HTMLElement>('[data-bento]');
  if (bento && window.matchMedia('(min-width: 801px)').matches) {
    const featured = bento.querySelector<HTMLElement>('.project-card--featured');
    const others = bento.querySelectorAll<HTMLElement>(
      '[data-project-card]:not(.project-card--featured)',
    );

    if (featured && others.length) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: bento,
          start: 'top 70%',
          end: 'bottom 55%',
          scrub: 0.6,
        },
      });

      tl.fromTo(
        featured,
        { scale: 1, y: 0 },
        { scale: 0.98, y: -8, duration: 1, ease: 'power2.inOut' },
        0,
      );

      others.forEach((card, i) => {
        tl.fromTo(
          card,
          { y: 28 + i * 8, scale: 0.96 },
          { y: 0, scale: 1, duration: 1, ease: 'power2.out' },
          0.05 * i,
        );
      });
    }
  }
}
