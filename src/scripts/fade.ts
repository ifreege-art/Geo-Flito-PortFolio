/** Gentle fade between two panels (hidden attribute based). Safe against rapid repeated calls. */
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const OUT = 200; // ms – keep in sync with .swap transitions in site.css
const tokens = new WeakMap<HTMLElement, number>();

export function swapPanels(container: HTMLElement, from: HTMLElement | null, to: HTMLElement, after?: () => void) {
  const token = (tokens.get(container) ?? 0) + 1;
  tokens.set(container, token);
  const live = () => tokens.get(container) === token;

  // finish any swap still in progress
  container.querySelectorAll<HTMLElement>('.swap-in, .swap-out').forEach((n) => n.classList.remove('swap-in', 'swap-out'));
  container.querySelectorAll<HTMLElement>('[role="tabpanel"], .panel').forEach((n) => { if (n !== from && n !== to) n.hidden = true; });
  if (from === to) return;

  const finish = () => {
    if (from) { from.hidden = true; from.classList.remove('swap-out'); }
    to.hidden = false;
    container.style.minHeight = '';
    after?.();
    if (reduce()) return;
    to.classList.add('swap-in');
    requestAnimationFrame(() => requestAnimationFrame(() => live() && to.classList.remove('swap-in')));
  };
  if (reduce() || !from || from.hidden) return finish();

  // keep the height while swapping so the page does not jump
  container.style.minHeight = `${container.offsetHeight}px`;
  from.classList.add('swap-out');
  setTimeout(() => live() && (finish(), setTimeout(() => live() && (container.style.minHeight = ''), 50)), OUT);
}
