// [data-copy="text"] buttons copy to the clipboard and confirm in place.
document.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
  if (!b) return;
  const original = b.dataset.label ?? b.textContent ?? 'Copy';
  b.dataset.label = original;
  try {
    await navigator.clipboard.writeText(b.dataset.copy ?? '');
    b.textContent = 'Copied';
  } catch {
    b.textContent = 'Select to copy';
  }
  b.setAttribute('aria-live', 'polite');
  window.setTimeout(() => { b.textContent = original; }, 1800);
});

export {};
