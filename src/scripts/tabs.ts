// ILLUSTRATION: IMAGE / VIDEO switching is driven by the header ILLUSTRATION menu (/illustration#image | #video).
import { swapPanels } from './fade';

const root = document.querySelector<HTMLElement>('[data-tabs]');
if (root) {
  const panels = [...root.querySelectorAll<HTMLElement>('[data-panel]')];
  const holder = root.querySelector<HTMLElement>('.tab-panels') ?? root;
  const label = root.querySelector<HTMLElement>('[data-label]');
  let current = 'image';
  const select = (name: string, animate: boolean) => {
    const to = panels.find((p) => p.dataset.panel === name);
    if (!to || name === current) return;
    const from = panels.find((p) => !p.hidden) ?? null;
    current = name;
    if (label) label.textContent = name.toUpperCase();
    if (animate) swapPanels(holder, from, to);
    else panels.forEach((p) => (p.hidden = p !== to));
  };
  const h = () => location.hash.slice(1);
  select(h(), false);
  window.addEventListener('hashchange', () => select(h(), true));
}
