/* "multiimage" widget: upload several images at once, drag to reorder, replace, delete.
   Decap's built-in media library accepts one file per upload, so this widget uses the same
   persist action (files are stored in media_folder and committed with the entry). */
(function () {
  if (!window.CMS) return;
  var h = window.h;
  var createClass = window.createClass;

  var box = { border: '1px solid #dfdfe3', borderRadius: '4px', padding: '14px', background: '#fff' };
  var drop = { display: 'block', border: '1px dashed #798291', borderRadius: '4px', padding: '22px 12px', textAlign: 'center', color: '#5a6171', background: '#f6f7fa', cursor: 'pointer', fontSize: '14px' };
  var grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '12px', marginTop: '14px' };
  var card = { border: '1px solid #dfdfe3', borderRadius: '4px', background: '#fff', display: 'flex', flexDirection: 'column' };
  var imgBox = { position: 'relative', aspectRatio: '1', background: '#eef0f4', display: 'grid', placeItems: 'center', overflow: 'hidden', cursor: 'grab' };
  var btnRow = { display: 'flex', flexWrap: 'wrap', gap: '4px', padding: '6px' };
  var btn = { fontSize: '11px', padding: '2px 7px', border: '1px solid #dfdfe3', borderRadius: '3px', background: '#fff', cursor: 'pointer', color: '#3a69c7' };
  var num = { position: 'absolute', left: '4px', top: '3px', fontSize: '11px', background: '#1e2532', color: '#fff', padding: '0 6px', borderRadius: '2px' };

  function toArray(v) {
    if (!v) return [];
    if (v.toJS) v = v.toJS();
    return Array.isArray(v) ? v.slice() : [v];
  }

  var Control = createClass({
    getInitialState: function () { return { busy: false, over: null }; },
    prefix: function () { return this.props.field.get('public_prefix') || '../../assets/images/'; },
    urlOf: function (p) {
      var a = this.props.getAsset(p, this.props.field);
      return a ? String(a) : '';
    },
    persist: function (file) {
      var self = this;
      return Promise.resolve(this.props.onPersistMedia(file, { field: this.props.field })).then(function (action) {
        var mf = action && action.payload;
        var name = mf && (mf.name || (mf.path || '').split('/').pop());
        return name ? self.prefix() + name : null;
      });
    },
    addFiles: function (files) {
      var self = this;
      var list = toArray(this.props.value);
      var arr = Array.prototype.slice.call(files).filter(function (f) { return /^image\//.test(f.type); });
      if (!arr.length) return;
      this.setState({ busy: true });
      arr.reduce(function (p, f) {
        return p.then(function () { return self.persist(f).then(function (path) { if (path) list.push(path); }); });
      }, Promise.resolve()).then(function () {
        self.props.onChange(list);
        self.setState({ busy: false });
      }, function () { self.setState({ busy: false }); });
    },
    replaceAt: function (i, file) {
      var self = this;
      if (!file) return;
      this.persist(file).then(function (path) {
        if (!path) return;
        var list = toArray(self.props.value); list[i] = path; self.props.onChange(list);
      });
    },
    move: function (from, to) {
      var list = toArray(this.props.value);
      if (to < 0 || to >= list.length || from === to) return;
      list.splice(to, 0, list.splice(from, 1)[0]);
      this.props.onChange(list);
    },
    remove: function (i) {
      var list = toArray(this.props.value); list.splice(i, 1);
      this.props.onChange(list.length ? list : null);
    },
    render: function () {
      var self = this;
      var list = toArray(this.props.value);
      return h('div', { style: box, id: this.props.forID },
        h('label', {
          style: Object.assign({}, drop, this.state.over === 'drop' ? { background: '#e3e7ef' } : {}),
          onDragOver: function (e) { e.preventDefault(); self.setState({ over: 'drop' }); },
          onDragLeave: function () { self.setState({ over: null }); },
          onDrop: function (e) { if (e.dataTransfer.files && e.dataTransfer.files.length) { e.preventDefault(); self.setState({ over: null }); self.addFiles(e.dataTransfer.files); } },
        },
          this.state.busy ? 'アップロード中…' : 'ここに画像をドラッグ、またはクリックして複数選択',
          h('input', { type: 'file', multiple: true, accept: 'image/*', style: { display: 'none' }, onChange: function (e) { self.addFiles(e.target.files); e.target.value = ''; } })),
        list.length
          ? h('div', { style: grid }, list.map(function (p, i) {
              return h('div', { key: p + i, style: card },
                h('div', {
                  style: Object.assign({}, imgBox, self.state.over === i ? { outline: '2px solid #3a69c7' } : {}),
                  draggable: true,
                  onDragStart: function (e) { e.dataTransfer.setData('text/plain', String(i)); e.dataTransfer.effectAllowed = 'move'; },
                  onDragOver: function (e) { e.preventDefault(); if (self.state.over !== i) self.setState({ over: i }); },
                  onDrop: function (e) { var from = e.dataTransfer.getData('text/plain'); if (from === '') return; e.preventDefault(); e.stopPropagation(); self.setState({ over: null }); self.move(Number(from), i); },
                },
                  h('img', { src: self.urlOf(p), alt: '', style: { maxWidth: '100%', maxHeight: '100%', pointerEvents: 'none' } }),
                  h('span', { style: num }, String(i + 1))),
                h('div', { style: btnRow },
                  h('button', { type: 'button', style: btn, title: '前へ', onClick: function () { self.move(i, i - 1); } }, '◀'),
                  h('button', { type: 'button', style: btn, title: '後ろへ', onClick: function () { self.move(i, i + 1); } }, '▶'),
                  h('label', { style: btn }, '差し替え', h('input', { type: 'file', accept: 'image/*', style: { display: 'none' }, onChange: function (e) { self.replaceAt(i, e.target.files[0]); e.target.value = ''; } })),
                  h('button', { type: 'button', style: Object.assign({}, btn, { color: '#d02f2f' }), onClick: function () { self.remove(i); } }, '削除')));
            }))
          : h('p', { style: { margin: '12px 0 0', color: '#798291', fontSize: '13px' } }, 'まだ画像がありません'));
    },
  });

  CMS.registerWidget('multiimage', Control);
})();
