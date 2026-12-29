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

  const print = (html: string) => {
    const p = document.createElement('p');
    p.innerHTML = html;
    output.appendChild(p);
    output.scrollTop = output.scrollHeight;
  };

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    print(`<span style="color:#8ff0ce">$</span> ${escapeHtml(raw)}`);

    switch (cmd) {
      case '':
        return;
      case 'help':
        print(
          'Comandos: <strong>help</strong>, <strong>proyectos</strong>, <strong>stack</strong>, <strong>contacto</strong>, <strong>clear</strong>',
        );
        return;
      case 'proyectos':
        print(
          projects
            .map(
              (p) =>
                `· <a href="${base}proyectos/${escapeHtml(p.slug)}/">${escapeHtml(p.title)}</a>`,
            )
            .join('<br>'),
        );
        return;
      case 'stack':
        print(escapeHtml(stack.join(' · ')));
        return;
      case 'contacto': {
        if (!contacts.length) {
          print('Sin datos de contacto configurados.');
          return;
        }
        print(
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
        print(`Comando no reconocido: ${escapeHtml(cmd)}. Prueba <strong>help</strong>.`);
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = '';
    run(value);
  });
}
