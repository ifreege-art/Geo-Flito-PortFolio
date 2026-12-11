// WORKS: project dropdown (click / tap / keyboard) + animated gallery switch. No detail pages.
import { swapPanels } from './fade';

const root = document.querySelector<HTMLElement>('[data-projects]');
if (root) {
  const panelsBox = root.querySelector<HTMLElement>('.panels')!;
  const panels = [...root.querySelectorAll<HTMLElement>('.panel')];
  const sel = root.querySelector<HTMLElement>('[data-select]');
  const btn = sel?.querySelector<HTMLButtonElement>('.select-btn');
  const list = sel?.querySelector<HTMLElement>('.select-list');
  const label = sel?.querySelector<HTMLElement>('[data-label]');
  const opts = list ? [...list.querySelectorAll<HTMLElement>('[role="option"]')] : [];
  let current = root.dataset.initial ?? '';
  let active = -1;

  const show = (id: string, animate: boolean) => {
    const to = panels.find((p) => p.dataset.panel === id);
    if (!to) return;
    const from = panels.find((p) => !p.hidden) ?? null;
    current = id;
    opts.forEach((o) => o.setAttribute('aria-selected', String(o.dataset.id === id)));
    const name = opts.find((o) => o.dataset.id === id)?.querySelector('[data-name]');
    if (label && name) label.innerHTML = name.innerHTML;
    // a new gallery starts at its top: bring the page back near the selector if it was scrolled away
    const keepTop = () => { const top = root.getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top, behavior: 'instant' as ScrollBehavior }); };
    if (animate) swapPanels(panelsBox, from, to, keepTop);
    else panels.forEach((p) => (p.hidden = p !== to));
    history.replaceState(null, '', `#${id}`);
  };

  // deep link: /works#project-b
  const fromHash = location.hash.slice(1);
  if (panels.some((p) => p.dataset.panel === fromHash) && fromHash !== current) show(fromHash, false);

  if (sel && btn && list) {
    const setActive = (i: number) => {
      active = (i + opts.length) % opts.length;
      opts.forEach((o, n) => o.classList.toggle('is-active', n === active));
      list.setAttribute('aria-activedescendant', opts[active].id);
      opts[active].scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
      list.hidden = false;
      requestAnimationFrame(() => sel.classList.add('is-open'));
      btn.setAttribute('aria-expanded', 'true');
      setActive(Math.max(0, opts.findIndex((o) => o.dataset.id === current)));
      list.focus({ preventScroll: true });
    };
    const close = (focusBtn = true) => {
      sel.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      setTimeout(() => { if (!sel.classList.contains('is-open')) list.hidden = true; }, 160);
      if (focusBtn) btn.focus({ preventScroll: true });
    };
    const choose = (i: number) => { close(); show(opts[i].dataset.id!, true); };

    btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? close() : open()));
    opts.forEach((o, i) => o.addEventListener('click', () => choose(i)));
    document.addEventListener('click', (e) => { if (btn.getAttribute('aria-expanded') === 'true' && !sel.contains(e.target as Node)) close(false); });
    btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
    list.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(opts.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') close(false);
    });
  }
}
