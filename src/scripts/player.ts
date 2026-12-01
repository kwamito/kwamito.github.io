// Step player for Underneath figures.
//   <figure data-player data-steps="6" data-ms="1500,1500,…" data-hold="2800" [data-loop="false"] [data-autoplay="false"]>
// Children marked data-i="n" get data-current on step n and data-seen on steps ≤ n.
// Controls inside the figure: [data-play] [data-replay] [data-step-to="n"] [data-step-next] [data-step-prev].
// [data-step-live] shows the text of [data-step-note="n"].
// Autoplays only while ≥25% visible and the tab is visible; never under reduced motion,
// where the figure shows every step ("all") and the controls step through it by hand.

const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reduceQuery.matches;

type StepValue = number | 'all';

class Player {
  private n: number;
  private ms: number[];
  private loop: boolean;
  private hold: number;
  private manual: boolean;
  private step: StepValue;
  private userPaused: boolean;
  private visible = false;
  private timer: number | null = null;
  private done = false;

  constructor(private el: HTMLElement) {
    this.n = Number(el.dataset.steps);
    this.ms = (el.dataset.ms ?? '').split(',').map(Number);
    this.loop = el.dataset.loop !== 'false';
    this.hold = Number(el.dataset.hold ?? 2200);
    this.manual = el.dataset.autoplay === 'false';
    this.userPaused = this.manual;
    this.step = this.manual || reduced() ? 'all' : 0;

    el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-play],[data-replay],[data-step-to],[data-step-next],[data-step-prev]');
      if (!b || !el.contains(b)) return;
      if (b.hasAttribute('data-play')) this.toggle();
      else if (b.hasAttribute('data-replay')) this.replay();
      else if (b.hasAttribute('data-step-to')) this.jump(Number(b.dataset.stepTo));
      else if (b.hasAttribute('data-step-next')) this.jump(typeof this.step === 'number' ? Math.min(this.n, this.step + 1) : 1);
      else this.jump(typeof this.step === 'number' ? Math.max(1, this.step - 1) : this.n);
    });
    new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; this.sync(); }, { threshold: 0.25 }).observe(el);
    document.addEventListener('visibilitychange', () => this.sync());
    reduceQuery.addEventListener('change', () => { if (reduced()) { this.stop(); this.set('all'); } this.sync(); });
    this.render();
  }

  private get canRun() { return !reduced() && !this.userPaused && this.visible && !document.hidden && !this.done; }

  private sync() {
    if (this.canRun) { if (this.timer === null) this.tick(); }
    else { this.stop(); this.render(); }
  }

  private tick() {
    const next = this.step === 'all' || this.step >= this.n ? 1 : this.step + 1;
    this.step = next;
    this.schedule(next);
    this.render();
  }

  private schedule(next: number) {
    if (next >= this.n) {
      this.timer = window.setTimeout(() => {
        this.timer = null;
        if (!this.loop) { this.done = true; if (this.manual) this.set('all'); this.render(); return; }
        if (this.canRun) this.tick(); else this.render();
      }, this.hold);
      return;
    }
    this.timer = window.setTimeout(() => { this.timer = null; if (this.canRun) this.tick(); else this.render(); }, this.ms[next - 1] || 1000);
  }

  private stop() { if (this.timer !== null) { clearTimeout(this.timer); this.timer = null; } }
  private set(step: StepValue) { this.step = step; this.render(); }

  private toggle() {
    const playing = this.timer !== null;
    this.stop();
    if (playing) this.userPaused = true;
    else { this.userPaused = false; if (this.done || this.step === 'all') { this.done = false; this.step = 0; } }
    this.sync();
  }
  private replay() { this.stop(); this.done = false; this.userPaused = false; this.step = 0; if (reduced()) this.set(1); else this.sync(); }
  private jump(n: number) { this.stop(); this.userPaused = true; this.set(n); }

  private render() {
    const el = this.el;
    const s = this.step;
    const n = s === 'all' ? Infinity : s;
    el.dataset.step = String(s);
    const playing = this.timer !== null;
    el.dataset.state = playing ? 'playing' : this.done ? 'done' : 'paused';
    el.querySelectorAll<HTMLElement>('[data-i]').forEach((c) => {
      const i = Number(c.dataset.i);
      c.toggleAttribute('data-current', i === s);
      c.toggleAttribute('data-seen', i <= n);
    });
    el.querySelectorAll<HTMLElement>('[data-step-to]').forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.stepTo) === s)));
    el.querySelectorAll<HTMLButtonElement>('[data-play]').forEach((b) => {
      const label = b.querySelector('[data-label]');
      if (label) label.textContent = playing ? 'Pause' : 'Play';
      b.setAttribute('aria-label', playing ? 'Pause animation' : reduced() ? 'Animation is static (reduced motion)' : 'Play animation');
      b.disabled = reduced();
    });
    const live = el.querySelector<HTMLElement>('[data-step-live]');
    const note = typeof s === 'number' && s > 0 ? el.querySelector<HTMLElement>(`[data-step-note="${s}"]`) : null;
    if (live && note) live.innerHTML = note.innerHTML;
    el.dispatchEvent(new CustomEvent('player:step', { detail: { step: s }, bubbles: true }));
  }
}

document.querySelectorAll<HTMLElement>('[data-player]').forEach((el) => new Player(el));

export {};
