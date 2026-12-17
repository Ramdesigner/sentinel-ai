/**
 * Pointer interaction installed once for the whole app: buttons ripple from where they are pressed.
 */
export function installSpotlight() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener('pointerdown', (e) => {
    const btn = (e.target as Element | null)?.closest?.('.sn-btn, .sn-tab, .tab') as HTMLElement | null;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const dot = document.createElement('span');
    dot.className = 'sn-ripple';
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(dot);
    setTimeout(() => dot.remove(), 550);
  }, { passive: true });
}
