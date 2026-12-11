type M = { type: 'image' | 'video'; src?: string; embed?: string; poster?: string; width: number; height: number; alt?: string };

const root = document.querySelector<HTMLElement>('[data-lightbox]');
if (root) init(root);

const FADE = 280; // ms – keep in sync with .lb transitions in site.css
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function init(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const btnClose = root.querySelector<HTMLButtonElement>('[data-close]')!;
  const btnPrev = root.querySelector<HTMLButtonElement>('[data-prev]')!;
  const btnNext = root.querySelector<HTMLButtonElement>('[data-next]')!;
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  const body = document.body;

  let items: M[] = [];
  let idx = 0;
  let cur: HTMLElement | null = null;
  let opener: HTMLElement | null = null;
  let scrollY = 0;
  let open = false;
  let closing: number | undefined;

  /* ---- sizing: keep the aspect ratio, never crop ---- */
  function fit(el: HTMLElement, m: M) {
    const aw = stage.clientWidth, ah = stage.clientHeight, ar = m.width / m.height;
    let w = aw, h = w / ar;
    if (h > ah) { h = ah; w = h * ar; }
    el.style.width = `${Math.floor(w)}px`;
    el.style.height = `${Math.floor(h)}px`;
  }

  function build(m: M): HTMLElement {
    if (m.type === 'video') {
      if (m.embed) {
        const f = document.createElement('iframe');
        f.src = m.embed; // no autoplay – the viewer presses play
        f.title = 'Video';
        f.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        return f;
      }
      const v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'metadata';
      if (m.poster) v.poster = m.poster;
      v.src = m.src ?? '';
      return v;
    }
    const img = document.createElement('img');
    img.src = m.src ?? ''; img.alt = m.alt ?? ''; img.draggable = false;
    return img;
  }

  /** dir: +1 next, -1 previous, 0 first display */
  function render(dir = 0) {
    stage.querySelectorAll('.is-out').forEach((n) => n.remove());
    const m = items[idx];
    const el = build(m);
    el.classList.add('lb-item');
    fit(el, m);
    const old = cur;
    if (old) {
      // media that can play is removed at once (stops sound); images cross-fade
      if (reduce() || old.tagName !== 'IMG') old.remove();
      else {
        old.classList.remove('is-in');
        old.classList.add('is-out');
        old.style.setProperty('--dx', `${-dir * 24}px`);
        setTimeout(() => old.remove(), FADE);
      }
    }
    if (dir && !reduce()) el.style.setProperty('--dx', `${dir * 24}px`);
    stage.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.removeProperty('--dx'); el.classList.add('is-in'); }));
    cur = el;

    const multi = items.length > 1;
    btnPrev.hidden = btnNext.hidden = !multi;
    count.textContent = multi ? `${idx + 1} / ${items.length}` : '';
    root.setAttribute('aria-label', multi ? `${idx + 1} / ${items.length}` : 'Artwork');
    for (const n of [items[(idx + 1) % items.length], items[(idx - 1 + items.length) % items.length]]) {
      if (n.type === 'image' && n.src) new Image().src = n.src;
    }
  }

  function go(d: number) {
    if (items.length < 2) return;
    idx = (idx + d + items.length) % items.length;
    render(d);
  }

  /* ---- scroll lock: freeze the page, restore the position on close ---- */
  function lock() {
    scrollY = window.scrollY;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    body.style.cssText += `;position:fixed;top:-${scrollY}px;left:0;right:0;${sbw ? `padding-right:${sbw}px;` : ''}`;
    body.classList.add('lb-locked');
  }
  function unlock() {
    body.style.position = body.style.top = body.style.left = body.style.right = body.style.paddingRight = '';
    body.classList.remove('lb-locked');
    window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
  }

  function show(list: M[], start: number, from: HTMLElement) {
    if (closing !== undefined) { // re-opened while fading out: finish the old close first
      clearTimeout(closing); closing = undefined;
      root.hidden = true; cur?.remove(); cur = null; unlock();
    }
    items = list; idx = Math.min(Math.max(start, 0), list.length - 1); opener = from; open = true;
    lock();
    root.hidden = false;
    render();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-open')));
    btnClose.focus({ preventScroll: true });
  }

  function close() {
    if (!open) return;
    open = false;
    root.classList.remove('is-open'); // fade out
    const done = () => {
      closing = undefined;
      root.hidden = true;
      stage.replaceChildren(); cur = null;
      unlock();
      opener?.focus({ preventScroll: true });
    };
    if (reduce()) done();
    else closing = window.setTimeout(done, FADE);
  }

  /* ---- events ---- */
  document.addEventListener('click', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-lb]');
    if (!t) return;
    e.preventDefault();
    // carousel data: on the tile itself (ILLUSTRATION) or on its project panel (WORKS)
    const holder = t.dataset.media ? t : t.closest<HTMLElement>('[data-slides]');
    const json = holder?.dataset.media ?? holder?.dataset.slides ?? '[]';
    try { show(JSON.parse(json), Number(t.dataset.index ?? 0), t); } catch { /* ignore */ }
  });
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', () => go(-1));
  btnNext.addEventListener('click', () => go(1));
  root.addEventListener('click', (e) => { if (e.target === root || e.target === stage) close(); });

  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'Tab') {
      const f = [...root.querySelectorAll<HTMLElement>('button:not([hidden]), video')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  window.addEventListener('resize', () => { if (open && cur) fit(cur, items[idx]); });

  /* ---- swipe (touch) ---- */
  let sx = 0, sy = 0, dx = 0, tracking = false;
  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || (e.target as Element).tagName === 'VIDEO') return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; tracking = items.length > 1;
    cur?.classList.add('is-drag');
  }, { passive: true });
  stage.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    dx = e.touches[0].clientX - sx;
    if (Math.abs(e.touches[0].clientY - sy) > Math.abs(dx)) return;
    cur?.style.setProperty('--dx', `${dx}px`);
  }, { passive: true });
  const end = () => {
    if (!tracking) return;
    tracking = false;
    cur?.classList.remove('is-drag');
    cur?.style.removeProperty('--dx');
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };
  stage.addEventListener('touchend', end);
  stage.addEventListener('touchcancel', end);
}
