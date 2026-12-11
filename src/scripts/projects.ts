// WORKS: project switching is driven by the header WORKS menu (links to /works#<id>) via the URL hash.
import { swapPanels } from './fade';

const root = document.querySelector<HTMLElement>('[data-projects]');
if (root) {
  const panelsBox = root.querySelector<HTMLElement>('.panels')!;
  const panels = [...root.querySelectorAll<HTMLElement>('.panel')];
  const label = root.querySelector<HTMLElement>('[data-label]');
  let current = root.dataset.initial ?? '';

  const setLabel = (p: HTMLElement) => {
    if (!label) return;
    label.replaceChildren();
    for (const [lang, key] of [['ja', 'nameJa'], ['en', 'nameEn']] as const) {
      const s = document.createElement('span');
      s.className = lang; s.lang = lang; s.textContent = p.dataset[key] ?? '';
      label.append(s);
    }
  };

  const show = (id: string, animate: boolean) => {
    const to = panels.find((p) => p.dataset.panel === id);
    if (!to || id === current) return;
    const from = panels.find((p) => !p.hidden) ?? null;
    current = id;
    setLabel(to);
    // a new gallery starts at its top
    const keepTop = () => { const top = root.getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top, behavior: 'instant' as ScrollBehavior }); };
    if (animate) swapPanels(panelsBox, from, to, keepTop);
    else panels.forEach((p) => (p.hidden = p !== to));
  };

  const fromHash = () => location.hash.slice(1);
  if (panels.some((p) => p.dataset.panel === fromHash())) show(fromHash(), false);
  window.addEventListener('hashchange', () => show(fromHash(), true));
}
