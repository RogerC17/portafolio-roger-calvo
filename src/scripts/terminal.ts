type Contact = { label: string; href: string; external?: boolean };
type ProjectLite = { title: string; slug: string };

function escapeHtml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function initTerminal() {
  const root = document.querySelector<HTMLElement>('[data-terminal]');
  if (!root) return;

  const form = root.querySelector<HTMLFormElement>('[data-term-form]');
  const input = root.querySelector<HTMLInputElement>('[data-term-input]');
  const output = root.querySelector<HTMLElement>('[data-term-output]');
  if (!form || !input || !output) return;

  const projects: ProjectLite[] = JSON.parse(root.dataset.projects || '[]');
  const stack: string[] = JSON.parse(root.dataset.stack || '[]');
  const contacts: Contact[] = JSON.parse(root.dataset.contacts || '[]');
  const base = import.meta.env.BASE_URL;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let demoPlayed = false;

  const print = async (html: string) => {
    const p = document.createElement('p');
    p.innerHTML = html;
    p.style.opacity = '0';
    p.style.transform = 'translateY(6px)';
    output.appendChild(p);
    output.scrollTop = output.scrollHeight;

    if (reduce) {
      p.style.opacity = '1';
      p.style.transform = 'none';
      return;
    }

    try {
      const { default: gsap } = await import('gsap');
      gsap.to(p, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out', overwrite: 'auto' });
    } catch {
      p.style.opacity = '1';
      p.style.transform = 'none';
    }
  };

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    void print(`<span style="color:#8ff0ce">$</span> ${escapeHtml(raw)}`);

    switch (cmd) {
      case '':
        return;
      case 'help':
        void print(
          'Comandos: <strong>help</strong>, <strong>proyectos</strong>, <strong>stack</strong>, <strong>contacto</strong>, <strong>clear</strong>',
        );
        return;
      case 'proyectos':
        void print(
          projects
            .map(
              (p) =>
                `· <a href="${base}proyectos/${escapeHtml(p.slug)}/">${escapeHtml(p.title)}</a>`,
            )
            .join('<br>'),
        );
        return;
      case 'stack':
        void print(escapeHtml(stack.join(' · ')));
        return;
      case 'contacto': {
        if (!contacts.length) {
          void print('Sin datos de contacto configurados.');
          return;
        }
        void print(
          contacts
            .map((c) => {
              const label = escapeHtml(c.label);
              const href = escapeHtml(c.href);
              const ext = c.external ? ' target="_blank" rel="noopener noreferrer"' : '';
              return `· <a href="${href}"${ext}>${label}</a>`;
            })
            .join('<br>'),
        );
        return;
      }
      case 'clear':
        output.innerHTML = '';
        return;
      default:
        void print(`Comando no reconocido: ${escapeHtml(cmd)}. Prueba <strong>help</strong>.`);
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = '';
    run(value);
  });

  root.querySelectorAll<HTMLButtonElement>('[data-term-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!reduce) navigator.vibrate?.(8);
      const cmd = chip.dataset.termChip ?? '';
      run(cmd);
    });
  });

  // Auto-demo: escribir help al entrar en vista
  const typeAndRun = (cmd: string, msPerChar = 40) =>
    new Promise<void>((resolve) => {
      if (reduce) {
        run(cmd);
        resolve();
        return;
      }
      let i = 0;
      input.value = '';
      const tick = () => {
        if (i <= cmd.length) {
          input.value = cmd.slice(0, i);
          i += 1;
          window.setTimeout(tick, msPerChar);
          return;
        }
        input.value = '';
        run(cmd);
        resolve();
      };
      tick();
    });

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting || demoPlayed) return;
      demoPlayed = true;
      void typeAndRun('help');
      root.classList.add('is-inview');
    },
    { threshold: 0.45 },
  );
  io.observe(root);

  // CRT scan strip pause fuera de pantalla
  const scan = root.querySelector<HTMLElement>('[data-term-scan]');
  if (scan && !reduce) {
    void import('gsap').then(({ default: gsap }) => {
      const tween = gsap.to(scan, {
        yPercent: 120,
        duration: 6,
        ease: 'none',
        repeat: -1,
        paused: true,
      });
      const scanIo = new IntersectionObserver(
        ([e]) => {
          if (e?.isIntersecting) tween.play();
          else tween.pause();
        },
        { threshold: 0.1 },
      );
      scanIo.observe(root);
    });
  }
}
