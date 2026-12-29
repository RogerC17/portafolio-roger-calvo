export async function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll<HTMLElement>('[data-reveal], .reveal');
  const cards = document.querySelectorAll<HTMLElement>('[data-project-card]');

  document.documentElement.classList.add('js-motion');

  if (reduce) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    cards.forEach((el) => {
      el.classList.add('is-visible');
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const mm = gsap.matchMedia();

  // Entradas: 900 ms, stagger 60 ms, ease out (.22,1,.36,1)
  ScrollTrigger.batch('[data-reveal], .reveal', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => {
      gsap.fromTo(
        batch,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.06,
          overwrite: 'auto',
          onStart() {
            batch.forEach((el) => el.classList.add('is-visible'));
          },
        },
      );
    },
  });

  // Contacto: enlaces escalonados
  const contactLinks = document.querySelectorAll<HTMLElement>('[data-contact-link]');
  if (contactLinks.length) {
    gsap.fromTo(
      contactLinks,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: 'expo.out',
        stagger: 0.075,
        scrollTrigger: {
          trigger: '#contacto',
          start: 'top 80%',
          once: true,
        },
      },
    );
  }

  // Barra de progreso de lectura (ligera)
  const progress = document.querySelector<HTMLElement>('[data-read-progress]');
  if (progress) {
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        progress.style.transform = `scaleX(${self.progress})`;
      },
    });
  }

  // Números de sección + foto: solo escritorio (menos trabajo en móvil / Lighthouse)
  mm.add('(min-width: 801px)', () => {
    document.querySelectorAll<HTMLElement>('[data-section-num]').forEach((el) => {
      gsap.fromTo(
        el,
        { yPercent: 30, opacity: 0.06 },
        {
          yPercent: -30,
          opacity: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') ?? el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        },
      );
    });

    const aboutImg = document.querySelector<HTMLElement>('[data-about-img]');
    if (aboutImg) {
      gsap.fromTo(
        aboutImg,
        { scale: 1.08 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutImg,
            start: 'top 90%',
            end: 'bottom 40%',
            scrub: 0.7,
          },
        },
      );
    }
  });

  // Avatar: respiración + paralaje + pose por scroll
  const avatarWrap = document.querySelector<HTMLElement>('[data-hero-avatar]');
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (avatarWrap && hero) {
    const breath = gsap.to(avatarWrap, {
      scale: 1.015,
      y: -4,
      duration: 3.2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      paused: true,
    });

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) breath.play();
        else breath.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(avatarWrap);

    gsap.to(avatarWrap, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom 40%',
        scrub: 0.6,
      },
    });

    // Mirada lateral ocasional vía custom event (avatar.ts escucha)
    let lookTimer = 0;
    const scheduleLook = () => {
      window.clearTimeout(lookTimer);
      lookTimer = window.setTimeout(() => {
        if (!document.documentElement.dataset.avatarBusy) {
          window.dispatchEvent(new CustomEvent('avatar:glance'));
        }
        scheduleLook();
      }, 5000 + Math.random() * 2000);
    };
    scheduleLook();
  }

  // Nombre gigante: separar palabras al scroll (móvil + escritorio)
  const titleWords = document.querySelectorAll<HTMLElement>('[data-hero-title] > span');
  if (titleWords.length >= 2 && hero) {
    gsap.to(titleWords[0], {
      xPercent: -12,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom 40%',
        scrub: 0.5,
      },
    });
    gsap.to(titleWords[1], {
      xPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom 40%',
        scrub: 0.5,
      },
    });
  }

  // Tarjetas de proyectos: fromTo con estado final explícito (P0)
  mm.add('(max-width: 800px)', () => {
    cards.forEach((card, i) => {
      card.style.setProperty('--stack-top', `calc(var(--ml-header-h) + 16px + ${i * 12}px)`);

      gsap.fromTo(
        card,
        { opacity: 0, y: 40, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: 'power3.out',
          delay: i * 0.06,
          overwrite: 'auto',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
          },
          onComplete: () => card.classList.add('is-visible'),
        },
      );

      const next = cards[i + 1];
      if (next) {
        gsap.fromTo(
          card,
          { scale: 1, opacity: 1 },
          {
            scale: 0.92,
            opacity: 0.6,
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: next,
              start: 'top 85%',
              end: 'top 45%',
              scrub: true,
            },
          },
        );
      }
    });
  });

  mm.add('(min-width: 801px)', () => {
    const bento = document.querySelector<HTMLElement>('[data-bento]');
    if (!bento) return;

    cards.forEach((card, i) => {
      gsap.fromTo(
        card,
        { opacity: 0, y: 36, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: 'power3.out',
          delay: i * 0.06,
          overwrite: 'auto',
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            once: true,
          },
          onComplete: () => card.classList.add('is-visible'),
        },
      );
    });

    const featured = bento.querySelector<HTMLElement>('.project-card--featured');
    const others = Array.from(
      bento.querySelectorAll<HTMLElement>('[data-project-card]:not(.project-card--featured)'),
    );

    // Morph de mosaico ligado al scroll (con o sin featured)
    if (featured || others.length) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: bento,
          start: 'top 72%',
          end: 'bottom 45%',
          scrub: 0.65,
        },
      });

      if (featured) {
        tl.fromTo(
          featured,
          { scale: 1, y: 0 },
          { scale: 0.97, y: -12, duration: 1, ease: 'power2.inOut' },
          0,
        );
      }

      others.forEach((card, i) => {
        tl.fromTo(
          card,
          { y: 48 + i * 12, scale: 0.94, opacity: 0.85 },
          { y: 0, scale: 1, opacity: 1, duration: 1, ease: 'power2.inOut' },
          0.04 * i,
        );
      });
    }
  });

  // Pie: ensamble símbolo ML (P2 ligero)
  const mlParts = document.querySelectorAll<HTMLElement>('[data-ml-part]');
  if (mlParts.length) {
    gsap.fromTo(
      mlParts,
      { opacity: 0, y: (i: number) => (i % 2 ? 24 : -24), rotate: (i: number) => (i - 1) * 12 },
      {
        opacity: 1,
        y: 0,
        rotate: 0,
        ease: 'none',
        stagger: 0.05,
        scrollTrigger: {
          trigger: mlParts[0]?.closest('footer') ?? mlParts[0],
          start: 'top 95%',
          end: 'bottom bottom',
          scrub: 0.6,
        },
      },
    );
  }

  // Marquesina de proyectos: pausa fuera de vista / al hover
  const marquee = document.querySelector<HTMLElement>('[data-projects-marquee] .projects__marquee-track');
  if (marquee) {
    const wrap = marquee.parentElement;
    if (wrap) {
      const io = new IntersectionObserver(
        ([e]) => {
          marquee.style.animationPlayState = e?.isIntersecting ? 'running' : 'paused';
        },
        { threshold: 0.1 },
      );
      io.observe(wrap);
      wrap.addEventListener('pointerenter', () => {
        marquee.style.animationPlayState = 'paused';
      });
      wrap.addEventListener('pointerleave', () => {
        marquee.style.animationPlayState = 'running';
      });
    }
  }
}
