// Hero visual: a gentle tilt (up to ±7°) toward the pointer while it is over the hero.
// The animation itself runs on the step player. Off under reduced motion and for touch.
const root = document.querySelector<HTMLElement>('[data-hv-root]');

if (root) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = root.closest<HTMLElement>('.hero') ?? root;
  let raf = 0;
  hero.addEventListener('pointermove', (e) => {
    if (reduce.matches || e.pointerType !== 'mouse') return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = root.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2 + 200)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2 + 200)));
      root.style.setProperty('--rx', `${(nx * 7).toFixed(2)}deg`);
      root.style.setProperty('--ry', `${(-ny * 5).toFixed(2)}deg`);
    });
  });
  hero.addEventListener('pointerleave', () => {
    cancelAnimationFrame(raf);
    root.style.setProperty('--rx', '0deg');
    root.style.setProperty('--ry', '0deg');
  });
}

export {};
