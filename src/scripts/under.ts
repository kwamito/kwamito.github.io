// The Underneath switch: opens or folds every engineering note on the page at once,
// and remembers the choice across pages. Content is always in the DOM (native <details>),
// so the switch only changes what is expanded — nothing is hidden from search or screen readers.
const KEY = 'underneath';
const html = document.documentElement;
const read = () => { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } };
const write = (on: boolean) => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage blocked */ } };

let on = read();
function apply() {
  html.dataset.under = on ? 'on' : 'off';
  document.querySelectorAll('[data-under-toggle]').forEach((b) => b.setAttribute('aria-checked', String(on)));
  document.querySelectorAll<HTMLDetailsElement>('details.under').forEach((d) => { d.open = on; });
}
apply();
document.addEventListener('click', (e) => {
  if (!(e.target as HTMLElement).closest('[data-under-toggle]')) return;
  on = !on;
  write(on);
  apply();
});

/* ---------- figure decor: keeps mock screens, results and the race in step with the player ---------- */
interface RaceData { a: string[]; b: string[]; state: string[]; lock: string[] }

function decor(f: HTMLElement) {
  const s = f.dataset.step;
  const n = s === 'all' ? 99 : Number(s) || 0;
  const chip = f.querySelector<HTMLElement>('[data-mk-state]');
  if (chip) {
    const committed = n >= Number(f.dataset.commit);
    chip.textContent = `state ${committed ? f.dataset.final : 'S1'}`;
    chip.classList.toggle('moved', committed && f.dataset.final !== 'S1');
    f.toggleAttribute('data-refused', f.dataset.scenario === 'denied' && n >= 5);
  }
  if (f.dataset.race) {
    const R = JSON.parse(f.dataset.race) as RaceData;
    const k = Math.min(4, Math.max(0, (s === 'all' ? 5 : n) - 1));
    const a = f.querySelector<HTMLElement>('[data-race-status="a"]');
    const b = f.querySelector<HTMLElement>('[data-race-status="b"]');
    if (a) a.innerHTML = n ? R.a[k] : '';
    if (b) b.innerHTML = n ? R.b[k] : '';
    const st = f.querySelector('[data-race-state]');
    if (st) st.textContent = `state ${R.state[k]}`;
    const lk = f.querySelector('[data-race-lock]');
    if (lk) lk.textContent = `lock: ${R.lock[k]}`;
    f.dataset.lock = R.lock[k].replace('held by ', '');
    f.toggleAttribute('data-saved', k >= 2);
  }
}
document.addEventListener('player:step', (e) => decor(e.target as HTMLElement));
document.querySelectorAll<HTMLElement>('.sync[data-player], .race[data-player]').forEach(decor);

/* ---------- scenario switcher in the hero band ---------- */
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-scen]');
  if (!b) return;
  b.parentElement?.querySelectorAll('[data-scen]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  document.querySelectorAll<HTMLElement>('.sync[data-scenario]').forEach((f) => {
    const show = f.dataset.scenario === b.dataset.scen;
    f.hidden = !show;
    if (show) f.querySelector<HTMLElement>('[data-replay]')?.click();
  });
});

export {};
