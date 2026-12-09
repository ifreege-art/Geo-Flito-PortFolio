/* Admin UI prototype – in-memory only (nothing is saved, no auth). Used to review screens and flow. */
const $app = document.getElementById('app')!;
const $toast = document.getElementById('toast')!;
let works: any[] = JSON.parse(document.getElementById('seed')!.textContent!);
let filter: 'ALL' | 'WORKS' | 'IMAGE' | 'VIDEO' = 'ALL';
let editing: any = null;
let editingKey = '';
let pvMode: 'pc' | 'sp' = 'pc';

const esc = (s: any) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const shown = (m: any) => (m.type === 'image' ? m.src : m.poster || '/placeholders/v01.svg');
const kindOf = (w: any) => (w.category === 'WORKS' ? 'WORKS' : `ILLUSTRATION / ${w.sub}`);
const inFilter = (w: any, f = filter) => f === 'ALL' || (f === 'WORKS' ? w.category === 'WORKS' : w.category === 'ILLUSTRATION' && w.sub === f);
const sorted = (arr: any[]) => [...arr].sort((a, b) => a.order - b.order);

function toEmbed(url: string) {
  try {
    const u = new URL(url); const h = u.hostname.replace(/^www\./, '');
    if (h === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?rel=0`;
    if (h.endsWith('youtube.com')) { const v = u.searchParams.get('v'); if (v) return `https://www.youtube-nocookie.com/embed/${v}?rel=0`; if (u.pathname.startsWith('/embed/')) return `https://www.youtube-nocookie.com${u.pathname}?rel=0`; }
    if (h === 'vimeo.com') return `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean)[0]}`;
  } catch {}
  return url;
}
function toast(msg: string, err = false) {
  $toast.textContent = msg; $toast.className = 'show' + (err ? ' err' : '');
  clearTimeout((toast as any).t); (toast as any).t = setTimeout(() => ($toast.className = ''), 2600);
}
const go = (h: string) => { location.hash = h; };

/* ---------------- list ---------------- */
function renderList() {
  const rows = sorted(works.filter((w) => inFilter(w)));
  const canDrag = filter !== 'ALL';
  const tab = (f: typeof filter, label: string) => `<button role="tab" data-f="${f}" aria-selected="${filter === f}">${label}</button>`;
  $app.innerHTML = `
    <div class="row"><h1 class="t">作品一覧</h1><span class="sp"></span><button class="btn primary" data-act="new">＋ 新規作品</button></div>
    <div class="tabs2" role="tablist">${tab('ALL', 'すべて')}${tab('WORKS', 'WORKS')}${tab('IMAGE', 'ILLUSTRATION / IMAGE')}${tab('VIDEO', 'ILLUSTRATION / VIDEO')}</div>
    <p class="hint" style="margin-bottom:1rem">${canDrag ? '左端のつまみをドラッグすると表示順を変更できます（サイトの並びに反映されます）。' : '表示順の並び替えは、カテゴリのタブを選んでから行えます。'}</p>
    <div class="list">
      ${rows.map((w) => `
        <div class="item" data-id="${esc(w.id)}" ${canDrag ? 'draggable="true"' : ''}>
          <span class="handle ${canDrag ? '' : 'off'}" title="ドラッグで並び替え">⋮⋮</span>
          <div class="thumb"><img src="${esc(shown(w.media[w.thumb] ?? w.media[0]))}" alt=""></div>
          <div>
            <div class="meta"><b>${esc(w.id)}</b><span>${kindOf(w)}</span><span>画像・動画 ${w.media.length}</span>${w.group ? `<span>グループ: ${esc(w.group)}</span>` : ''}<span>順 ${w.order}</span></div>
            <div style="margin-top:.35rem"><span class="badge ${w.draft ? 'draft' : 'pub'}">${w.draft ? '下書き' : '公開中'}</span></div>
          </div>
          <div class="acts"><button class="btn sm" data-act="edit">編集</button><button class="btn sm danger" data-act="del">削除</button></div>
        </div>`).join('') || '<p class="hint" style="padding:2rem 0">作品がありません。</p>'}
    </div>`;
}

/* ---------------- editor ---------------- */
function nextId(cat: string, sub: string) {
  const p = cat === 'WORKS' ? 'w' : sub === 'VIDEO' ? 'v' : 'i';
  let n = works.filter((w) => w.id.startsWith(p)).length + 1;
  while (works.some((w) => w.id === p + String(n).padStart(2, '0'))) n++;
  return p + String(n).padStart(2, '0');
}
function newWork() {
  return { id: nextId('WORKS', 'IMAGE'), category: 'WORKS', sub: 'IMAGE', order: Math.max(0, ...works.filter((w) => w.category === 'WORKS').map((w) => w.order)) + 1, group: '', draft: true, title: '', year: '', desc: '', thumb: 0, media: [], _autoId: true };
}
function renderEditor() {
  const w = editing; const isNew = editingKey === 'new';
  const groups = [...new Set(works.map((x) => x.group).filter(Boolean))];
  $app.innerHTML = `
    <div class="ed-head"><a href="#/">← 作品一覧</a><h1 class="t">${isNew ? '新規作品' : `作品を編集　${esc(editingKey)}`}</h1><span class="badge ${w.draft ? 'draft' : 'pub'}">${w.draft ? '下書き' : '公開中'}</span></div>

    <section class="card"><h2>基本設定</h2>
      <div class="fields">
        <div class="field"><span class="lab">カテゴリ</span><div class="seg">
          <button data-cat="WORKS" aria-pressed="${w.category === 'WORKS'}">WORKS</button><button data-cat="ILLUSTRATION" aria-pressed="${w.category === 'ILLUSTRATION'}">ILLUSTRATION</button></div></div>
        ${w.category === 'ILLUSTRATION' ? `<div class="field"><span class="lab">サブカテゴリ</span><div class="seg">
          <button data-sub="IMAGE" aria-pressed="${w.sub === 'IMAGE'}">IMAGE</button><button data-sub="VIDEO" aria-pressed="${w.sub === 'VIDEO'}">VIDEO</button></div></div>` : ''}
        <div class="field"><label for="f-id">内部管理用ID</label><input id="f-id" type="text" data-k="id" value="${esc(w.id)}" ${isNew ? '' : 'readonly'}></div>
        <div class="field"><label for="f-order">表示順（小さいほど先頭）</label><input id="f-order" type="number" min="1" data-k="order" value="${w.order}"></div>
        <div class="field"><label for="f-group">作品グループ（任意）</label><input id="f-group" type="text" list="groups" data-k="group" value="${esc(w.group)}" placeholder="例: character-2026"><datalist id="groups">${groups.map((g) => `<option value="${esc(g)}">`).join('')}</datalist>
          <div class="hint" style="margin-top:.3rem">同じグループ名の作品は、サイト上で1つのカルーセルにまとまります。</div></div>
      </div>
    </section>

    <section class="card"><h2>画像・動画（${w.media.length}）</h2>
      <label class="drop" id="drop"><b>ここに画像・動画をドラッグ、またはクリックして選択</b><span class="hint">複数選択できます（JPG / PNG / WebP / mp4 など）</span>
        <input id="files" type="file" multiple accept="image/*,video/*" hidden></label>
      <div class="urlrow"><input id="vurl" type="text" placeholder="YouTube / Vimeo のURLを貼り付け" aria-label="動画URL"><button class="btn" data-act="addurl">動画URLを追加</button></div>
      <p class="hint" style="margin-top:.9rem">${w.media.length ? 'カードをドラッグ（または ◀ ▶）で並び替え。★で一覧に出るサムネイルを指定します。クリック時はこの並び順のカルーセルになります。' : 'まだ何も追加されていません。'}</p>
      <div class="mgrid" id="mgrid">
        ${w.media.map((m: any, i: number) => `
          <div class="mcard" data-i="${i}">
            <div class="mimg" draggable="true"><img src="${esc(shown(m))}" alt=""><span class="no">${i + 1}</span>${m.type === 'video' ? '<span class="kind">VIDEO</span>' : ''}${w.thumb === i ? '<span class="thumbtag">サムネイル</span>' : ''}</div>
            <div class="mact">
              <button data-m="thumb" class="${w.thumb === i ? 'on' : ''}">★ サムネイル</button>
              <button data-m="left" aria-label="前へ">◀</button><button data-m="right" aria-label="後ろへ">▶</button>
              ${m.type === 'image' ? '<button data-m="replace">差し替え</button><input type="file" accept="image/*" hidden data-replace>' : ''}
              <button data-m="del">削除</button>
            </div>
          </div>`).join('')}
      </div>
    </section>

    <details class="card"><summary>任意項目（タイトル・制作年・説明）</summary>
      <p class="hint" style="margin-bottom:1rem">空欄のままで公開できます。入力してもサイトには自動表示されません。</p>
      <div class="fields">
        <div class="field"><label for="f-ti">タイトル</label><input id="f-ti" type="text" data-k="title" value="${esc(w.title)}"></div>
        <div class="field"><label for="f-yr">制作年</label><input id="f-yr" type="text" data-k="year" value="${esc(w.year)}"></div>
        <div class="field" style="grid-column:1/-1"><label for="f-de">説明</label><textarea id="f-de" rows="3" data-k="desc">${esc(w.desc)}</textarea></div>
      </div></details>

    <div class="bar"><span class="hint">変更はまだ保存されていません</span>
      <button class="btn ghost" data-act="cancel">キャンセル</button>
      <button class="btn" data-act="preview">プレビュー</button>
      <button class="btn" data-act="save-draft">下書き保存</button>
      <button class="btn primary" data-act="publish">公開</button></div>`;
}

function loadImg(url: string): Promise<{ width: number; height: number }> {
  return new Promise((res) => { const i = new Image(); i.onload = () => res({ width: i.naturalWidth || 1200, height: i.naturalHeight || 1200 }); i.onerror = () => res({ width: 1200, height: 1200 }); i.src = url; });
}
function capture(url: string): Promise<{ poster?: string; width: number; height: number }> {
  return new Promise((res) => {
    const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = url;
    const done = () => { try { const c = document.createElement('canvas'); const w = v.videoWidth || 1280, h = v.videoHeight || 720; c.width = 640; c.height = Math.round((640 * h) / w); c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height); res({ poster: c.toDataURL('image/jpeg', .8), width: w, height: h }); } catch { res({ width: 1920, height: 1080 }); } };
    v.addEventListener('loadeddata', () => { v.currentTime = Math.min(.1, v.duration || 0); });
    v.addEventListener('seeked', done, { once: true });
    setTimeout(() => res({ width: 1920, height: 1080 }), 2500);
  });
}
async function addFiles(files: FileList | File[]) {
  for (const f of Array.from(files)) {
    const url = URL.createObjectURL(f);
    if (f.type.startsWith('image/')) editing.media.push({ type: 'image', src: url, ...(await loadImg(url)) });
    else if (f.type.startsWith('video/')) editing.media.push({ type: 'video', src: url, ...(await capture(url)) });
  }
  renderEditor();
  toast('追加しました');
}

/* ---------------- preview ---------------- */
function tileHtml(w: any, cur: boolean) {
  const m = w.media[w.thumb] ?? w.media[0];
  const t = shown(m);
  const data = w.media.map((x: any) => ({ type: x.type, src: x.src, embed: x.embed ? toEmbed(x.embed) : undefined, poster: x.poster, width: x.width, height: x.height }));
  return `<button type="button" class="tile ${cur ? 'is-current' : ''}" data-lb data-media='${esc(JSON.stringify(data))}'><img src="${esc(t)}" width="${m.width}" height="${m.height}" alt="">${m.type === 'video' ? '<span class="play" aria-hidden="true"></span>' : ''}${cur ? '<span class="pvtag">編集中</span>' : ''}</button>`;
}
function renderPreview() {
  const w = editing;
  const others = works.filter((x) => x.id !== editingKey && !x.draft && x.category === w.category && (w.category === 'WORKS' || x.sub === w.sub));
  const list = sorted([...others, ...(w.media.length ? [{ ...w, id: '__cur' }] : [])]);
  const body = w.category === 'WORKS'
    ? `<main class="a-gallery"><div class="c-col">${list.map((x) => tileHtml(x, x.id === '__cur')).join('')}</div></main>`
    : `<main class="a-gallery"><div class="tabsim"><span class="${w.sub === 'IMAGE' ? 'on' : ''}">IMAGE</span><span class="${w.sub === 'VIDEO' ? 'on' : ''}">VIDEO</span></div><div class="a-grid a-grid--illust">${list.map((x) => tileHtml(x, x.id === '__cur')).join('')}</div></main>`;
  $app.innerHTML = `
    <div class="ed-head"><a href="#/edit/${esc(editingKey)}">← 編集に戻る</a><h1 class="t">プレビュー　${kindOf(w)}</h1></div>
    <div class="pvbar">
      <div class="seg"><button data-pv="pc" aria-pressed="${pvMode === 'pc'}">PC</button><button data-pv="sp" aria-pressed="${pvMode === 'sp'}">スマホ</button></div>
      <span class="hint">実際のサイトと同じ表示です。一覧での大きさ・並び順を確認し、作品をクリックするとカルーセルを確認できます。</span></div>
    ${w.media.length ? '' : '<p class="hint" style="margin-bottom:1rem;color:#8c3f3a">画像・動画が未追加のため、この作品は表示されません。</p>'}
    <div class="pvstage"><div class="pvframe design-a design-c ${pvMode === 'sp' ? 'is-sp' : ''}"><div class="pvlab">PREVIEW — ${w.draft ? '下書き' : '公開中'}</div>${body}</div></div>
    <div class="bar"><span class="hint">公開すると、この内容がサイトに反映されます（試作では保存されません）</span>
      <button class="btn" data-act="back">編集に戻る</button><button class="btn" data-act="save-draft">下書き保存</button><button class="btn primary" data-act="publish">公開</button></div>`;
}

/* ---------------- save ---------------- */
function commit(draft: boolean) {
  const w = editing;
  if (!w.id.trim()) return toast('IDを入力してください', true), false;
  if (editingKey === 'new' && works.some((x) => x.id === w.id)) return toast('このIDは既に使われています', true), false;
  if (!draft && !w.media.length) return toast('公開するには画像・動画を1つ以上追加してください', true), false;
  const saved = { ...w, draft, order: Number(w.order) || 1 }; delete saved._autoId;
  if (editingKey === 'new') works.push(saved); else works = works.map((x) => (x.id === editingKey ? saved : x));
  toast(draft ? '下書きとして保存しました（試作）' : '公開しました（試作）');
  editing = null; editingKey = '';
  return true;
}

/* ---------------- events ---------------- */
let dragFrom: { kind: 'row' | 'media'; id: string } | null = null;
$app.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const act = t.closest<HTMLElement>('[data-act]')?.dataset.act;
  const row = t.closest<HTMLElement>('.item');
  const f = t.closest<HTMLElement>('[data-f]')?.dataset.f;
  if (f) { filter = f as any; return renderList(); }
  if (act === 'new') return go('#/edit/new');
  if (act === 'edit' && row) return go(`#/edit/${row.dataset.id}`);
  if (act === 'del' && row) {
    if (confirm(`${row.dataset.id} を削除しますか？（試作のため、再読み込みで元に戻ります）`)) { works = works.filter((w) => w.id !== row.dataset.id); renderList(); toast('削除しました（試作）'); }
    return;
  }
  if (!editing) return;
  const cat = t.closest<HTMLElement>('[data-cat]')?.dataset.cat; const sub = t.closest<HTMLElement>('[data-sub]')?.dataset.sub; const pv = t.closest<HTMLElement>('[data-pv]')?.dataset.pv;
  if (cat) { editing.category = cat; if (editing._autoId) editing.id = nextId(cat, editing.sub); return renderEditor(); }
  if (sub) { editing.sub = sub; if (editing._autoId) editing.id = nextId(editing.category, sub); return renderEditor(); }
  if (pv) { pvMode = pv as any; return renderPreview(); }
  const card = t.closest<HTMLElement>('.mcard'); const mact = t.closest<HTMLElement>('[data-m]')?.dataset.m;
  if (card && mact) {
    const i = Number(card.dataset.i); const m = editing.media;
    if (mact === 'thumb') editing.thumb = i;
    else if (mact === 'del') { m.splice(i, 1); if (editing.thumb === i) editing.thumb = 0; else if (editing.thumb > i) editing.thumb--; }
    else if (mact === 'left' || mact === 'right') {
      const j = mact === 'left' ? i - 1 : i + 1; if (j < 0 || j >= m.length) return;
      [m[i], m[j]] = [m[j], m[i]]; if (editing.thumb === i) editing.thumb = j; else if (editing.thumb === j) editing.thumb = i;
    } else if (mact === 'replace') return void card.querySelector<HTMLInputElement>('[data-replace]')!.click();
    return renderEditor();
  }
  if (act === 'addurl') {
    const el = $app.querySelector<HTMLInputElement>('#vurl')!; const u = el.value.trim();
    if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//.test(u)) return toast('YouTube または Vimeo のURLを入力してください', true);
    editing.media.push({ type: 'video', embed: u, poster: '/placeholders/v01.svg', width: 1920, height: 1080 }); toast('動画URLを追加しました（サムネイルは本実装で自動取得）');
    return renderEditor();
  }
  if (act === 'preview') return go(`#/preview/${editingKey}`);
  if (act === 'back') return go(`#/edit/${editingKey}`);
  if (act === 'cancel') { editing = null; editingKey = ''; return go('#/'); }
  if (act === 'save-draft' || act === 'publish') { if (commit(act === 'save-draft')) go('#/'); }
});
$app.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement; const k = el.dataset.k;
  if (editing && k) { editing[k] = el.value; if (k === 'id') editing._autoId = false; }
});
$app.addEventListener('change', async (e) => {
  const el = e.target as HTMLInputElement;
  if (el.id === 'files' && el.files) return void addFiles(el.files);
  if (el.hasAttribute('data-replace') && el.files?.[0]) {
    const i = Number(el.closest<HTMLElement>('.mcard')!.dataset.i); const url = URL.createObjectURL(el.files[0]);
    editing.media[i] = { type: 'image', src: url, ...(await loadImg(url)) }; renderEditor(); toast('画像を差し替えました');
  }
});
/* drag & drop: list rows, media cards, dropzone */
$app.addEventListener('dragstart', (e) => {
  const t = e.target as HTMLElement; const row = t.closest<HTMLElement>('.item'); const card = t.closest<HTMLElement>('.mcard');
  if (row) { dragFrom = { kind: 'row', id: row.dataset.id! }; row.classList.add('dragging'); e.dataTransfer!.effectAllowed = 'move'; e.dataTransfer!.setData('text/plain', 'row'); }
  else if (card) { dragFrom = { kind: 'media', id: card.dataset.i! }; card.classList.add('dragging'); e.dataTransfer!.effectAllowed = 'move'; e.dataTransfer!.setData('text/plain', 'media'); }
});
$app.addEventListener('dragend', () => { dragFrom = null; $app.querySelectorAll('.dragging,.over').forEach((n) => n.classList.remove('dragging', 'over')); });
$app.addEventListener('dragover', (e) => {
  const t = e.target as HTMLElement;
  if (t.closest('#drop') && !dragFrom) { e.preventDefault(); t.closest('#drop')!.classList.add('over'); return; }
  const tgt = t.closest<HTMLElement>(dragFrom?.kind === 'row' ? '.item' : '.mcard'); if (!tgt || !dragFrom) return;
  e.preventDefault(); $app.querySelectorAll('.over').forEach((n) => n.classList.remove('over')); tgt.classList.add('over');
});
$app.addEventListener('dragleave', (e) => { (e.target as HTMLElement).closest?.('#drop')?.classList.remove('over'); });
$app.addEventListener('drop', (e) => {
  const t = e.target as HTMLElement;
  if (t.closest('#drop') && !dragFrom) { e.preventDefault(); t.closest('#drop')!.classList.remove('over'); return void addFiles(e.dataTransfer!.files); }
  if (!dragFrom) return;
  if (dragFrom.kind === 'row') {
    const tgt = t.closest<HTMLElement>('.item'); if (!tgt) return; e.preventDefault();
    const rows = sorted(works.filter((w) => inFilter(w))); const from = rows.findIndex((w) => w.id === dragFrom!.id); const to = rows.findIndex((w) => w.id === tgt.dataset.id);
    if (from < 0 || to < 0 || from === to) return;
    rows.splice(to, 0, rows.splice(from, 1)[0]); rows.forEach((w, i) => (w.order = i + 1));
    renderList(); toast('表示順を変更しました（試作）');
  } else {
    const tgt = t.closest<HTMLElement>('.mcard'); if (!tgt) return; e.preventDefault();
    const from = Number(dragFrom.id), to = Number(tgt.dataset.i); if (from === to) return;
    const th = editing.media[editing.thumb]; const [m] = editing.media.splice(from, 1); editing.media.splice(to, 0, m); editing.thumb = editing.media.indexOf(th);
    renderEditor();
  }
});

function route() {
  const [v, id] = location.hash.replace(/^#\//, '').split('/');
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  if (v === 'edit' || v === 'preview') {
    if (!editing || editingKey !== id) {
      if (id === 'new') { editing = newWork(); editingKey = 'new'; }
      else { const w = works.find((x) => x.id === id); if (!w) return go('#/'); editing = structuredClone(w); editingKey = id; }
    }
    return v === 'edit' ? renderEditor() : renderPreview();
  }
  editing = null; editingKey = '';
  renderList();
}
window.addEventListener('hashchange', route);
route();
