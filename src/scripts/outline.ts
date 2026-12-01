// Reading position on case studies and articles.
// Sections carry data-section="Title" and data-tier="s|u"; outline links carry data-outline-link="id".
// Writes --read-progress on <html>, fills [data-outline-current], marks the current link,
// sets html[data-depth] while an Underneath section is being read, and opens any folded
// note that a jump or URL hash points into.
const html = document.documentElement;
const root = document.querySelector<HTMLElement>('[data-outline-root]');

const reveal = (el: Element | null) => {
  let d = el?.closest('details:not([open])') as HTMLDetailsElement | null;
  while (d) { d.open = true; d = d.parentElement?.closest('details:not([open])') as HTMLDetailsElement | null; }
  return el;
};

if (root) {
  const OFFSET = Number(root.dataset.offset ?? 150);
  const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-outline-link]')];
  const current = [...document.querySelectorAll<HTMLElement>('[data-outline-current]')];
  const sheet = document.querySelector<HTMLElement>('[data-outline-sheet]');
  const toggles = [...document.querySelectorAll<HTMLButtonElement>('[data-outline-toggle]')];
  const tierChip = document.querySelector<HTMLElement>('[data-tier-chip]');
  const gaugeLabel = document.querySelector<HTMLElement>('[data-gauge-label]');
  const bar = document.querySelector<HTMLElement>('.rbar');
  const sinks = root.dataset.descent === 'true';
  let active = -1;

  const update = () => {
    const box = root.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (OFFSET - box.top) / Math.max(1, box.height - innerHeight + OFFSET)));
    html.style.setProperty('--read-progress', progress.toFixed(4));
    let idx = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top - OFFSET <= 0) idx = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) idx = sections.length - 1;
    if (idx === active) return;
    active = idx;
    const sec = sections[idx];
    const id = sec?.id;
    links.forEach((l) => (l.dataset.outlineLink === id ? l.setAttribute('aria-current', 'location') : l.removeAttribute('aria-current')));
    current.forEach((c) => (c.textContent = sec?.dataset.section ?? ''));
    const tier = sec?.dataset.tier === 'u' ? 'u' : 's';
    if (bar) bar.dataset.tier = tier;
    if (tierChip) tierChip.textContent = tier === 'u' ? 'Underneath' : 'Surface';
    if (gaugeLabel) gaugeLabel.textContent = tier === 'u' ? 'Underneath' : 'Surface';
    if (sinks) { if (tier === 'u') html.dataset.depth = 'u'; else delete html.dataset.depth; }
  };

  const setSheet = (open: boolean) => {
    if (!sheet) return;
    sheet.hidden = !open;
    toggles.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    if (open) (sheet.querySelector<HTMLElement>('[aria-current]') ?? sheet.querySelector<HTMLElement>('a'))?.focus();
  };
  toggles.forEach((b) => b.addEventListener('click', () => setSheet(Boolean(sheet?.hidden))));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet && !sheet.hidden) { setSheet(false); toggles[0]?.focus(); } });
  sheet?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setSheet(false); });

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

// Any in-page link (outline, "jump to", URL hash) that targets content inside a folded note opens it first.
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || a.getAttribute('href') === '#') return;
  const target = document.getElementById(decodeURIComponent(a.getAttribute('href')!.slice(1)));
  if (target?.closest('details:not([open])')) { reveal(target); }
});
if (location.hash) {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target?.closest('details:not([open])')) { reveal(target); requestAnimationFrame(() => target.scrollIntoView()); }
}
addEventListener('hashchange', () => reveal(document.getElementById(decodeURIComponent(location.hash.slice(1)))));

export {};
