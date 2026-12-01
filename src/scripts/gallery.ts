// Screen gallery: scroll-snap track with ← → buttons, position, keyboard arrows, caption,
// and an Inspect dialog with its own ← →. Works without swipe.
function initGallery(g: HTMLElement) {
  const track = g.querySelector<HTMLElement>('[data-track]');
  if (!track) return;
  const slides = [...g.querySelectorAll<HTMLElement>('[data-slide]')];
  const pos = g.querySelector<HTMLElement>('[data-pos]');
  const prev = g.querySelector<HTMLButtonElement>('[data-prev]');
  const next = g.querySelector<HTMLButtonElement>('[data-next]');
  const caption = g.querySelector<HTMLElement>('[data-caption]');
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0;
  let quietUntil = 0;

  const setI = (k: number) => {
    i = k;
    if (pos) pos.textContent = `${k + 1} / ${slides.length}`;
    if (prev) prev.disabled = k === 0;
    if (next) next.disabled = k === slides.length - 1;
    slides.forEach((s, j) => s.toggleAttribute('data-active', j === k));
    if (caption) caption.textContent = slides[k].querySelector('img')?.alt ?? '';
  };
  const to = (k: number) => {
    k = Math.max(0, Math.min(slides.length - 1, k));
    quietUntil = performance.now() + 700;
    track.scrollTo({ left: slides[k].offsetLeft - track.offsetLeft, behavior: reduce() ? 'auto' : 'smooth' });
    setI(k);
  };
  prev?.addEventListener('click', () => to(i - 1));
  next?.addEventListener('click', () => to(i + 1));
  g.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); to(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); to(i - 1); }
  });
  let raf = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (performance.now() < quietUntil) return;
      const left = track.scrollLeft;
      let best = 0;
      let d = Infinity;
      slides.forEach((s, j) => { const dd = Math.abs(s.offsetLeft - track.offsetLeft - left); if (dd < d) { d = dd; best = j; } });
      if (left + track.clientWidth >= track.scrollWidth - 4 && i > best) return;
      if (best !== i) setI(best);
    });
  }, { passive: true });
  slides.forEach((s, j) => s.querySelector('[data-inspect]')?.addEventListener('click', () => openLightbox(slides, j)));
  setI(0);
}

function openLightbox(slides: HTMLElement[], start: number) {
  let k = start;
  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Screenshot viewer');
  const draw = () => {
    const img = slides[k].querySelector('img')!;
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    dlg.innerHTML = `
      <div class="lb-bar">
        <p>${k + 1} / ${slides.length} · ${esc(slides[k].dataset.title ?? '')}</p>
        <p class="lb-meta">Source ${img.naturalWidth || ''} × ${img.naturalHeight || ''} px</p>
        <button type="button" class="ctl" data-lb-close aria-label="Close viewer">Close</button>
      </div>
      <div class="lb-stage">
        <button type="button" class="lb-nav" data-lb-prev aria-label="Previous screenshot" ${k === 0 ? 'disabled' : ''}>←</button>
        <img src="${esc(img.currentSrc || img.src)}" alt="${esc(img.alt)}">
        <button type="button" class="lb-nav" data-lb-next aria-label="Next screenshot" ${k === slides.length - 1 ? 'disabled' : ''}>→</button>
      </div>
      <p class="lb-cap">${esc(img.alt)}</p>`;
  };
  draw();
  document.body.append(dlg);
  dlg.showModal();
  dlg.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t === dlg || t.closest('[data-lb-close]')) dlg.close();
    else if (t.closest('[data-lb-prev]') && k > 0) { k--; draw(); dlg.querySelector<HTMLElement>('[data-lb-prev]')?.focus(); }
    else if (t.closest('[data-lb-next]') && k < slides.length - 1) { k++; draw(); dlg.querySelector<HTMLElement>('[data-lb-next]')?.focus(); }
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' && k < slides.length - 1) { k++; draw(); }
    if (e.key === 'ArrowLeft' && k > 0) { k--; draw(); }
  });
  dlg.addEventListener('close', () => { dlg.remove(); slides[k].querySelector<HTMLElement>('[data-inspect]')?.focus(); });
}

document.querySelectorAll<HTMLElement>('[data-gallery]').forEach(initGallery);

export {};
