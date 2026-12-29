type Contact = { label: string; href: string; external?: boolean };
type ProjectLite = { title: string; slug: string };

function escapeHtml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** Scramble tipo CRT Dive: 0/1 → carácter (0.3 s, revealDelay 0.2). */
async function scrambleText(el: HTMLElement, text: string, stagger = 0.015) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    el.textContent = text;
    return;
  }
  const chars = [...text];
  el.textContent = '';
  const spans = chars.map((ch) => {
    const s = document.createElement('span');
    s.dataset.o = ch;
    s.textContent = ch === ' ' ? ' ' : '0';
    s.style.opacity = '0';
    el.appendChild(s);
    return s;
  });

  try {
    const { default: gsap } = await import('gsap');
    spans.forEach((s, i) => {
      const original = s.dataset.o ?? '';
      gsap.to(s, {
        opacity: 1,
        duration: 0.15,
        delay: i * stagger,
        onStart: () => {
          if (original === ' ' || original === '\n') {
            s.textContent = original;
            return;
          }
          let ticks = 0;
          const id = window.setInterval(() => {
            s.textContent = Math.random() > 0.5 ? '1' : '0';
            ticks += 1;
            if (ticks > 4) {
              window.clearInterval(id);
              s.textContent = original;
            }
          }, 40);
        },
      });
    });
  } catch {
    el.textContent = text;
  }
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

  const print = async (html: string, scramble = false) => {
    const p = document.createElement('p');
    if (scramble && !html.includes('<')) {
      output.appendChild(p);
      await scrambleText(p, html);
    } else {
      p.innerHTML = html;
      p.style.opacity = '0';
      p.style.transform = 'translateY(6px)';
      output.appendChild(p);
      if (reduce) {
        p.style.opacity = '1';
        p.style.transform = 'none';
      } else {
        try {
          const { default: gsap } = await import('gsap');
          gsap.to(p, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out', overwrite: 'auto' });
        } catch {
          p.style.opacity = '1';
          p.style.transform = 'none';
        }
      }
    }
    output.scrollTop = output.scrollHeight;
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
        void print(stack.join(' · '), true);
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

  // CRT: barrido 7 s + flicker (pausados fuera de pantalla)
  const scan = root.querySelector<HTMLElement>('[data-term-scan]');
  const flicker = root.querySelector<HTMLElement>('[data-term-flicker]');
  if (!reduce) {
    void import('gsap').then(({ default: gsap }) => {
      const tweens: gsap.core.Tween[] = [];
      if (scan) {
        tweens.push(
          gsap.to(scan, {
            yPercent: 160,
            duration: 7,
            ease: 'none',
            repeat: -1,
            paused: true,
          }),
        );
      }
      if (flicker) {
        tweens.push(
          gsap.to(flicker, {
            opacity: 0.7,
            duration: 0.08,
            yoyo: true,
            repeat: -1,
            repeatDelay: 2.8,
            paused: true,
            ease: 'none',
          }),
        );
      }
      const scanIo = new IntersectionObserver(
        ([e]) => {
          tweens.forEach((t) => (e?.isIntersecting ? t.play() : t.pause()));
        },
        { threshold: 0.1 },
      );
      scanIo.observe(root);
    });
  }
}
