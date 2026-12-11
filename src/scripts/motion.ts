// Gallery reveal + page leave fallback (browsers without cross-document view transitions).
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* tiles fade in as they come into view */
const tiles = document.querySelectorAll<HTMLElement>('.reveal');
if (reduce || !('IntersectionObserver' in window)) tiles.forEach((t) => t.classList.add('in'));
else {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0.01 });
  tiles.forEach((t) => io.observe(t));
}

/* fade out before leaving the page, only where the browser cannot do it natively */
if (!reduce && !document.documentElement.classList.contains('vt')) {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || a.target) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    e.preventDefault();
    document.documentElement.classList.add('leaving');
    setTimeout(() => (location.href = a.href), 220);
  });
  addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted) document.documentElement.classList.remove('leaving'); });
}
