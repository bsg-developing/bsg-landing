/**
 * True when decorative motion may run: the visitor has not asked for reduced motion
 * and the browser supports IntersectionObserver. Browser-only: pass `window`.
 */
export function motionAllowed(win: Window | null | undefined): boolean {
  if (!win) return false;
  const reduce = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return !reduce && 'IntersectionObserver' in win;
}

/** A real mouse or trackpad (desktop pointer effects only). */
export function finePointer(win: Window): boolean {
  return win.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
}

/**
 * Calls `fn` at most once per animation frame on scroll and resize.
 * Returns the function that removes the listeners. Call outside the Angular zone.
 */
export function onScrollFrame(win: Window, fn: () => void): () => void {
  let ticking = false;
  const frame = () => {
    ticking = false;
    fn();
  };
  const schedule = () => {
    if (!ticking) {
      ticking = true;
      win.requestAnimationFrame(frame);
    }
  };
  win.addEventListener('scroll', schedule, {passive: true});
  win.addEventListener('resize', schedule, {passive: true});
  fn();
  return () => {
    win.removeEventListener('scroll', schedule);
    win.removeEventListener('resize', schedule);
  };
}

export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
