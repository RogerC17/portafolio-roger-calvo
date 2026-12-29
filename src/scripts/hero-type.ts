export function initHeroType() {
  const terminal = document.querySelector<HTMLElement>('[data-hero-type]');
  const cmdEl = document.querySelector<HTMLElement>('[data-type-cmd]');
  const outEl = document.querySelector<HTMLElement>('[data-type-out]');
  if (!cmdEl || !outEl || !terminal) return;

  const cmd = 'whoami';
  const out = 'roger-calvo · desarrollador de software';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce) {
    cmdEl.textContent = cmd;
    outEl.textContent = out;
    return;
  }

  let started = false;

  const start = () => {
    if (started) return;
    started = true;

    const totalBudget = 1400;
    const cmdBudget = 450;
    const gap = 120;
    const outBudget = totalBudget - cmdBudget - gap;

    let i = 0;
    const typeCmd = () => {
      if (i <= cmd.length) {
        cmdEl.textContent = cmd.slice(0, i);
        i += 1;
        window.setTimeout(typeCmd, cmdBudget / (cmd.length + 1));
        return;
      }
      window.setTimeout(typeOut, gap);
    };

    let j = 0;
    const typeOut = () => {
      if (j <= out.length) {
        outEl.textContent = out.slice(0, j);
        j += 1;
        window.setTimeout(typeOut, outBudget / (out.length + 1));
        return;
      }
      window.dispatchEvent(new CustomEvent('hero:typed'));
    };

    typeCmd();
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        start();
        io.disconnect();
      }
    },
    { threshold: 0.6 },
  );
  io.observe(terminal);
}
