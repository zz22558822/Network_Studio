/* 右鍵選單 + 剪貼簿（複製 / 剪下 / 貼上） */
/* ---------- 剪貼簿 ---------- */
let CLIP = null;
function copySelection(quiet) {
  let nodes = [], groups = [];
  if (S.selGroup) {
    const g = S.doc.groups.find(x => x.id === S.selGroup);
    if (g) { groups = [g]; nodes = S.doc.nodes.filter(n => n.x >= g.x && n.x <= g.x + g.w && n.y >= g.y && n.y <= g.y + g.h); }
  } else nodes = S.doc.nodes.filter(n => S.selNodes.has(n.id));
  if (!nodes.length && !groups.length) return false;
  const ids = new Set(nodes.map(n => n.id));
  const xs = nodes.map(n => n.x).concat(groups.map(g => g.x)), ys = nodes.map(n => n.y).concat(groups.map(g => g.y));
  CLIP = {
    ox: Math.min(...xs), oy: Math.min(...ys),
    nodes: JSON.parse(JSON.stringify(nodes)), groups: JSON.parse(JSON.stringify(groups)),
    links: JSON.parse(JSON.stringify(S.doc.links.filter(l => ids.has(l.a) && ids.has(l.b))))
  };
  if (!quiet) toast(t('cx_copied'));
  return true;
}
function pasteClip(at) {
  if (!CLIP) return;
  snapshot();
  const dx = at ? snap10(at.x - CLIP.ox) : 40, dy = at ? snap10(at.y - CLIP.oy) : 40;
  if (!at) { CLIP.ox += 40; CLIP.oy += 40; }
  const map = {}, out = new Set();
  CLIP.nodes.forEach(n => {
    const c = Object.assign({}, n, { id: uid('n'), x: n.x + dx, y: n.y + dy });
    map[n.id] = c.id; out.add(c.id); S.doc.nodes.push(c);
  });
  CLIP.links.forEach(l => S.doc.links.push(Object.assign({}, l, { id: uid('l'), a: map[l.a], b: map[l.b] })));
  let lastG = null;
  CLIP.groups.forEach(g => { lastG = Object.assign({}, g, { id: uid('g'), x: g.x + dx, y: g.y + dy }); S.doc.groups.push(lastG); });
  S.selNodes = lastG ? new Set() : out; S.selGroup = lastG ? lastG.id : null; S.selLink = null;
  bus.emit('doc'); bus.emit('sel');
}
function cutSelection() { if (copySelection(true)) deleteSelection(); }

document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey)) return;
  if (e.target.matches && e.target.matches('input,select,textarea')) return;
  const k = e.key.toLowerCase();
  if (k === 'c') { if (copySelection()) e.preventDefault(); }
  else if (k === 'x') { e.preventDefault(); cutSelection(); }
  else if (k === 'v') { e.preventDefault(); pasteClip(null); }
});

/* ---------- 右鍵選單 ---------- */
const ctxEl = document.createElement('div');
ctxEl.id = 'ctx'; ctxEl.className = 'ctx'; ctxEl.hidden = true;
document.body.appendChild(ctxEl);
let _ctxActs = [];
function ctxClose() { ctxEl.hidden = true; ctxEl.innerHTML = ''; _ctxActs = []; }
function ctxItems(list) {
  return list.map(it => {
    if (it === 'sep') return '<div class="ctx-sep"></div>';
    if (it.h) return `<div class="ctx-h">${esc(it.h)}</div>`;
    const i = _ctxActs.push(it.act || null) - 1;
    const dis = it.dis ? ' disabled' : '';
    const dot = it.dot ? `<i class="ctx-dot" style="background:${it.dot}"></i>` : '';
    const ck = it.on ? '<i class="ctx-ck">✓</i>' : '';
    if (it.sub) return `<div class="ctx-it has-sub${dis}"><span>${dot}${esc(it.label)}</span><i class="ctx-arr">›</i><div class="ctx-sub">${ctxItems(it.sub) || `<div class="ctx-h">${esc(t('cx_none'))}</div>`}</div></div>`;
    return `<button type="button" class="ctx-it${dis}" data-i="${i}"${dis}><span>${dot}${esc(it.label)}</span>${ck}${it.kbd ? `<kbd>${esc(it.kbd)}</kbd>` : ''}</button>`;
  }).join('');
}
function ctxOpen(x, y, list) {
  _ctxActs = [];
  ctxEl.innerHTML = ctxItems(list);
  ctxEl.hidden = false; ctxEl.classList.remove('flip');
  const r = ctxEl.getBoundingClientRect();
  ctxEl.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 6)) + 'px';
  ctxEl.style.top = Math.max(6, Math.min(y, innerHeight - r.height - 6)) + 'px';
  if (ctxEl.getBoundingClientRect().right + 230 > innerWidth) ctxEl.classList.add('flip');
}
ctxEl.addEventListener('click', e => {
  const b = e.target.closest('button.ctx-it'); if (!b || b.disabled) return;
  const a = _ctxActs[+b.dataset.i]; ctxClose(); if (a) a();
});
document.addEventListener('pointerdown', e => { if (!ctxEl.hidden && !ctxEl.contains(e.target)) ctxClose(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') ctxClose(); }, true);
window.addEventListener('blur', ctxClose);
window.addEventListener('resize', ctxClose);

function focusField(id) { setTimeout(() => { const i = $(id); if (i) { i.focus(); i.select && i.select(); } }, 30); }
function nodeSubList(self, fn, filter) {
  return S.doc.nodes.filter(n => n.id !== self && (!filter || filter(n))).map(n => ({ label: n.name || devName(n.type), act: () => fn(n) }));
}
function ctxFor(target, wp) {
  const dev = devicesOf;
  const nodeEl = target.closest('.node'), linkEl = target.closest('[data-lid]'), grpEl = target.closest('.group');
  const paste = { label: t('cx_paste'), kbd: 'Ctrl+V', dis: !CLIP, act: () => pasteClip(wp) };
  if (nodeEl) {
    const id = nodeEl.dataset.id;
    if (!S.selNodes.has(id)) { S.selNodes = new Set([id]); S.selLink = null; S.selGroup = null; bus.emit('sel'); }
    const multi = S.selNodes.size > 1, n = nodeById(id);
    const items = [{ label: t('cx_edit'), act: () => { renderSide(); focusField(multi ? '' : 'p-name'); } }];
    if (!multi) {
      const linked = n2 => S.doc.links.some(l => (l.a === id && l.b === n2.id) || (l.b === id && l.a === n2.id));
      items.push({ label: t('cx_flowTo'), sub: nodeSubList(id, o => addFlow(id, o.id, 'auto')) });
      items.push({ label: t('cx_connectTo'), sub: nodeSubList(id, o => addLink(id, o.id), o => !linked(o)) });
      const nb = nodeSubList(id, o => { const l = S.doc.links.find(l => (l.a === id && l.b === o.id) || (l.b === id && l.a === o.id)); if (l) removeLink(l.id); }, linked);
      if (nb.length) items.push({ label: t('cx_disconnect'), sub: nb });
    } else if (S.selNodes.size === 2) {
      const [a, b] = [...S.selNodes], ex = S.doc.links.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
      items.push({ label: t('cx_conn2'), act: () => { if (ex) removeLink(ex.id); else { addLink(a, b); S.selNodes = new Set([a, b]); S.selLink = null; renderCanvas(); renderSide(); } } });
    }
    items.push('sep', { label: t('cx_copy'), kbd: 'Ctrl+C', act: () => copySelection() }, { label: t('cx_cut'), kbd: 'Ctrl+X', act: cutSelection }, paste,
      { label: t('cx_dup'), kbd: 'Ctrl+D', act: duplicateSelection }, 'sep', { label: t('cx_del'), kbd: 'Del', act: deleteSelection });
    return items;
  }
  if (linkEl) {
    const lid = linkEl.dataset.lid, l = S.doc.links.find(x => x.id === lid); if (!l) return null;
    S.selLink = lid; S.selNodes = new Set(); S.selGroup = null; bus.emit('sel');
    const a = nodeById(l.a), b = nodeById(l.b);
    return [
      { label: t('cx_editLink'), act: () => { renderSide(); focusField('p-label'); } },
      { label: t('cx_linkKind'), sub: LINK_KINDS.map(k => ({ label: t('lk_' + k), on: k === (l.kind || 'eth'), act: () => { snapshot(); l.kind = k; renderCanvas(); renderSide(); bus.emit('save'); } })) },
      { label: t('cx_flowAB', { a: a.name, b: b.name }), act: () => addFlow(l.a, l.b, 'auto') },
      { label: t('cx_flowBA', { a: a.name, b: b.name }), act: () => addFlow(l.b, l.a, 'auto') },
      'sep', { label: t('unlink'), kbd: 'Del', act: () => removeLink(lid) }
    ];
  }
  if (grpEl) {
    const g = S.doc.groups.find(x => x.id === grpEl.dataset.gid); if (!g) return null;
    S.selGroup = g.id; S.selNodes = new Set(); S.selLink = null; bus.emit('sel');
    return [
      { label: t('cx_edit'), act: () => { renderSide(); focusField('p-gname'); } },
      { label: t('cx_title'), on: g.showTitle !== false, act: () => { snapshot(); g.showTitle = g.showTitle === false; renderCanvas(); renderSide(); bus.emit('save'); } },
      { label: t('cx_color'), sub: COLOR_PALETTE.map(c => ({ label: c, dot: c, on: (g.color || '').toLowerCase() === c, act: () => { snapshot(); g.color = c; renderCanvas(); renderSide(); bus.emit('save'); } })) },
      'sep', { label: t('cx_copyGrp'), kbd: 'Ctrl+C', act: () => copySelection() }, { label: t('cx_cut'), kbd: 'Ctrl+X', act: cutSelection }, paste,
      'sep', { label: t('cx_del'), kbd: 'Del', act: deleteSelection }
    ];
  }
  /* 空白處 */
  const addSub = [];
  CATS.forEach(c => { addSub.push({ h: t('cat_' + c) }); dev(c).forEach(k => addSub.push({ label: devName(k), act: () => addNode(k, wp.x, wp.y) })); });
  return [
    { label: t('cx_addDev'), sub: addSub },
    { label: t('cx_addGroup'), act: () => addGroup(wp.x - 150, wp.y - 100, 300, 200) },
    'sep', paste, { label: t('cx_selAll'), kbd: 'Ctrl+A', act: () => { S.selNodes = new Set(S.doc.nodes.map(n => n.id)); S.selLink = null; S.selGroup = null; bus.emit('sel'); } },
    'sep', { label: t('cx_undo'), kbd: 'Ctrl+Z', dis: !hist.length, act: undo }, { label: t('cx_redo'), kbd: 'Ctrl+Y', dis: !fut.length, act: redo },
    { label: t('cx_fit'), act: () => $('zFit').click() }
  ];
}
$('canvasWrap').addEventListener('contextmenu', e => {
  if (e.target.closest('.toolbar,.zoombar,.hint')) return;
  e.preventDefault();
  if (typeof mode !== 'undefined' && mode) return;
  if (S.tool !== 'select') setTool('select');
  const items = ctxFor(e.target, toWorld(e.clientX, e.clientY));
  if (items) ctxOpen(e.clientX, e.clientY, items);
});

/* 縮放比例按鈕：回到 100% */
$('zLabel').addEventListener('click', () => { const r = $('canvasWrap').getBoundingClientRect(); zoomAt(1 / V.k, r.left + r.width / 2, r.top + r.height / 2); });
