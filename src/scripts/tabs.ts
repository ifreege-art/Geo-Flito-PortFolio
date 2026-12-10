// IMAGE / VIDEO switch on the ILLUSTRATION page. Works with #image / #video in the URL.
import { swapPanels } from './fade';

document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((root) => {
  const tabs = [...root.querySelectorAll<HTMLElement>('[role="tab"]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  const holder = root.querySelector<HTMLElement>('.tab-panels') ?? root;
  const select = (name: string, push = true, animate = true) => {
    const from = panels.find((p) => !p.hidden) ?? null;
    const to = panels.find((p) => p.dataset.panel === name)!;
    tabs.forEach((t) => { const on = t.dataset.tab === name; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    if (animate) swapPanels(holder, from, to);
    else panels.forEach((p) => (p.hidden = p !== to));
    if (push) history.replaceState(null, '', `#${name}`);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.dataset.tab!));
    t.addEventListener('keydown', (e) => {
      const k = (e as KeyboardEvent).key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
      const n = tabs[(i + (k === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      n.focus(); select(n.dataset.tab!);
    });
  });
  const h = location.hash.slice(1);
  if (tabs.some((t) => t.dataset.tab === h)) select(h, false, false);
});
