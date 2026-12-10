/* Live preview inside the CMS: thumbnail size as on the site + the carousel order. */
(function () {
  if (!window.CMS) return;
  CMS.registerPreviewStyle('/admin/preview.css');

  var h = window.h;
  var createClass = window.createClass;

  function list(v) {
    if (!v) return [];
    if (v.toJS) v = v.toJS();
    return Array.isArray(v) ? v : [v];
  }
  function url(getAsset, path) {
    if (!path) return '';
    var a = getAsset(path);
    return a ? String(a) : '';
  }

  var WorksPreview = createClass({
    render: function () {
      var entry = this.props.entry;
      var getAsset = this.props.getAsset;
      var d = entry.get('data');
      var category = d.get('category') || 'WORKS';
      var images = list(d.get('images'));
      var videos = list(d.get('videos'));
      var thumbPath = d.get('thumbnail') || images[0] || (videos.filter(function (v) { return v.poster; })[0] || {}).poster;
      var thumb = url(getAsset, thumbPath);
      var isDraft = d.get('draft');

      var thumbBlock = thumb
        ? (category === 'WORKS'
            ? h('div', { className: 'works-col' }, h('img', { src: thumb, alt: '' }))
            : h('div', { className: 'cell' }, h('img', { src: thumb, alt: '' })))
        : h('div', { className: 'blank' }, '（サムネイル画像なし）');

      var slides = images.map(function (p, i) {
        return h('div', { className: 'slide', key: 'i' + i }, h('img', { src: url(getAsset, p), alt: '' }), h('span', { className: 'n' }, String(i + 1)));
      }).concat(videos.map(function (v, i) {
        var n = String(images.length + i + 1);
        return h('div', { className: 'slide', key: 'v' + i },
          v.poster ? h('img', { src: url(getAsset, v.poster), alt: '' }) : h('div', { className: 'v' }, 'VIDEO ' + (v.embed || v.file || '')),
          h('span', { className: 'n' }, n + ' ▶'));
      }));

      return h('div', { className: 'pv' },
        h('span', { className: 'tag ' + (isDraft ? 'draft' : '') }, category + ' / ' + (d.get('subcategory') || 'IMAGE') + '　' + (isDraft ? '非公開' : '公開対象')),
        h('section', {}, h('h3', {}, category === 'WORKS' ? '一覧での表示（WORKS：縦1列）' : '一覧での表示（ILLUSTRATION：グリッドの1マス）'), thumbBlock,
          h('p', { className: 'note' }, '画像は切り抜かれず、元の縦横比のまま表示されます。')),
        h('section', {}, h('h3', {}, 'クリック後のカルーセル（左から順に表示、' + slides.length + '枚）'),
          slides.length ? h('div', { className: 'strip' }, slides) : h('p', { className: 'note' }, 'まだ画像・動画がありません。')));
    },
  });
  var ProjectsPreview = createClass({
    render: function () {
      var d = this.props.entry.get('data');
      var getAsset = this.props.getAsset;
      var initial = d.get('initial');
      var projects = list(d.get('projects'));
      var shown = projects.filter(function (p) { return !p.draft; });
      var cur = shown.filter(function (p) { return p.id === initial; })[0] || shown[0];
      var menu = h('ul', { className: 'strip', style: { listStyle: 'none', padding: 0 } }, shown.map(function (p, i) {
        return h('li', { key: i, className: 'note' }, (p === cur ? '● ' : '○ ') + (p.name || '（名前未入力）'));
      }));
      var gallery = cur ? (cur.images || []).map(function (im, i) {
        return h('div', { className: 'works-col', key: i }, h('img', { src: url(getAsset, im), alt: '' }));
      }) : [];
      return h('div', { className: 'pv' },
        h('section', {}, h('h3', {}, 'ドロップダウンの並び（● が最初に表示されるプロジェクト）'), menu,
          projects.length !== shown.length ? h('p', { className: 'note' }, (projects.length - shown.length) + ' 件は非公開のため表示されません。') : null),
        h('section', {}, h('h3', {}, '最初に表示されるギャラリー：' + (cur ? cur.name : '（なし）')), gallery));
    },
  });
  CMS.registerPreviewTemplate('works', WorksPreview);
  CMS.registerPreviewTemplate('projects', ProjectsPreview);
})();
