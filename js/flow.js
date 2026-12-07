/* 流量表編輯 + 封包動畫引擎 */
const flowTable = document.getElementById('flowTable');
const SPEEDS = [0.5, 1, 1.5, 2, 4];
const ENG = { idx: 0, playing: false, stepOnly: false, speed: 1, cur: null, active: false, gap: 0, last: 0, raf: 0, msg: '' };

/* ---------- 表格 ---------- */
function nodeOpts(sel) {
  return S.doc.nodes.map(n => `<option value="${n.id}"${n.id === sel ? ' selected' : ''}>${esc(n.name)}${n.ip ? ' · ' + esc(n.ip) : ''}</option>`).join('');
}
function renderLegend() {
  document.getElementById('legend').innerHTML = PROTOS.map(p => `<span><i style="background:${p.color}"></i>${esc(protoLabel(p))}</span>`).join('');
  const sp = document.getElementById('selProto');
  sp.innerHTML = `<option value="auto"${S.flowProto === 'auto' ? ' selected' : ''}>${t('flowAuto')}</option>` + PROTOS.map(p => `<option value="${p.id}"${p.id === S.flowProto ? ' selected' : ''}>${esc(protoLabel(p))}</option>`).join('');
}
const _ic = d => `<svg class="ico" viewBox="0 0 24 24" style="width:14px;height:14px">${d}</svg>`;
const IC = {
  reply: _ic('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 016 6v3"/>'),
  up: _ic('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  down: _ic('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  del: _ic('<path d="M6 6l12 12M18 6L6 18"/>')
};
function renderFlows() {
  const fl = S.doc.flows, body = document.querySelector('.flows-body'), keep = body ? body.scrollTop : 0;
  let h = `<colgroup><col style="width:52px"><col class="c-time" style="width:76px"><col style="width:17%"><col style="width:17%"><col style="width:108px"><col><col style="width:150px"><col style="width:132px"></colgroup><thead><tr><th class="c-no">${t('col_no')}</th><th class="c-time">${t('col_time')}</th><th>${t('col_src')}</th><th>${t('col_dst')}</th><th>${t('col_proto')}</th><th>${t('col_info')}</th><th>${t('col_size')}</th><th class="c-act"></th></tr></thead><tbody>`;
  if (!fl.length) h += `<tr><td class="empty" colspan="8">${t('noFlows')}</td></tr>`;
  fl.forEach((f, i) => {
    const p = protoOf(f.proto);
    h += `<tr data-i="${i}" data-fid="${f.id}"><td class="c-no"><span class="num" data-seek="${i}" style="background:${p.color}">${i + 1}</span></td>
      <td class="c-time">${(i * 0.012).toFixed(3)}s</td>
      <td><select data-f="from">${nodeOpts(f.from)}</select></td><td><select data-f="to">${nodeOpts(f.to)}</select></td>
      <td><select data-f="proto">${PROTOS.map(x => `<option value="${x.id}"${x.id === f.proto ? ' selected' : ''}>${esc(protoLabel(x))}</option>`).join('')}</select></td>
      <td><input class="info" data-f="info" value="${esc(f.info)}"></td>
      <td><span class="stepper"><button data-step="-10" tabindex="-1">−</button><input class="size" data-f="size" type="text" inputmode="numeric" value="${f.size || 0}"><button data-step="10" tabindex="-1">+</button></span><span class="unit">B</span></td>
      <td class="c-act"><button class="mini" data-act="reply" title="${t('reply')}">${IC.reply}</button><button class="mini" data-act="up" title="${t('moveUp')}">${IC.up}</button><button class="mini" data-act="down" title="${t('moveDown')}">${IC.down}</button><button class="mini" data-act="del" title="${t('remove')}">${IC.del}</button></td></tr>`;
  });
  flowTable.innerHTML = h + '</tbody>';
  if (body) body.scrollTop = keep;
  updateRows();
}
function updateRows() {
  const shown = ENG.cur ? ENG.cur.i : -1;
  flowTable.querySelectorAll('tbody tr[data-i]').forEach(tr => {
    const i = +tr.dataset.i;
    tr.classList.toggle('cur', i === shown);
    tr.classList.toggle('pending', ENG.active && i >= ENG.idx && i !== shown);
  });
}
let _editing = false;
flowTable.addEventListener('focusin', e => { if (e.target.matches('input')) _editing = false; });
flowTable.addEventListener('input', e => {
  const el = e.target, tr = el.closest('tr[data-i]'); if (!tr || !el.dataset.f) return;
  if (!_editing) { snapshot(); _editing = true; }
  const f = S.doc.flows[+tr.dataset.i];
  if (el.dataset.f === 'size') { el.value = el.value.replace(/\D/g, '').slice(0, 7); f.size = +el.value || 0; }
  else f[el.dataset.f] = el.value;
  bus.emit('save');
});
flowTable.addEventListener('focusout', () => { _editing = false; });
flowTable.addEventListener('change', e => {
  const el = e.target, tr = el.closest('tr[data-i]'); if (!tr || !el.dataset.f) return;
  if (el.tagName === 'SELECT') {
    snapshot();
    const f = S.doc.flows[+tr.dataset.i]; f[el.dataset.f] = el.value;
    if (el.dataset.f === 'proto' && !f.info) f.info = defaultInfo(f.proto);
    bus.emit('flows');
  }
});
flowTable.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'), sk = e.target.closest('[data-seek]'), st = e.target.closest('[data-step]');
  if (sk) { ENG.seek(+sk.dataset.seek); return; }
  if (st) {
    const tr = st.closest('tr'), f = S.doc.flows[+tr.dataset.i], inp = tr.querySelector('input.size');
    snapshot(); f.size = Math.max(0, (f.size || 0) + (+st.dataset.step)); inp.value = f.size; bus.emit('save'); return;
  }
  if (!b) return;
  const i = +b.closest('tr').dataset.i, f = S.doc.flows[i];
  if (b.dataset.act === 'del') removeFlow(i);
  else if (b.dataset.act === 'up') moveFlow(i, -1);
  else if (b.dataset.act === 'down') moveFlow(i, 1);
  else if (b.dataset.act === 'reply') {
    snapshot();
    S.doc.flows.splice(i + 1, 0, { id: uid('f'), from: f.to, to: f.from, proto: f.proto === 'HTTP' ? 'RESP' : f.proto, info: f.proto === 'HTTP' ? 'HTTP/1.1 200 OK' : f.info, size: f.size });
    bus.emit('flows');
  }
});

/* ---------- 引擎 ---------- */
const PX_PER_SEC = 300;
function textW(s) { let w = 0; for (const c of s) w += c.charCodeAt(0) > 255 ? 12 : 6.8; return w; }

function buildGeometry(path) {
  const ns = path.map(nodeById), segs = [];
  for (let h = 0; h < ns.length - 1; h++) {
    const a = edgePt(ns[h], ns[h + 1]), b = edgePt(ns[h + 1], ns[h]);
    if (h > 0) { const prevIn = edgePt(ns[h], ns[h - 1]); segs.push({ a: prevIn, b: a, hop: h }); }
    segs.push({ a, b, hop: h });
  }
  let total = 0;
  segs.forEach(s => { s.len = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y); s.start = total; total += s.len; });
  return { segs, total, ns };
}
function startFlow(i) {
  clearVisuals();
  const f = S.doc.flows[i];
  const path = f && nodeById(f.from) && nodeById(f.to) ? findPath(f.from, f.to) : null;
  const p = f ? protoOf(f.proto) : PROTOS[0];
  if (!path || path.length < 2) {
    ENG.cur = { i, fail: true, d: 0, total: 1 };
    ENG.msg = f && nodeById(f.from) ? t('noRouteMsg', { n: i + 1, a: nodeById(f.from).name, b: nodeById(f.to).name }) : '';
    if (f) toast(ENG.msg);
    ENG.cur.wait = 900; setHot([f.from, f.to]); bus.emit('engine'); return;
  }
  ENG.msg = '';
  const g = buildGeometry(path);
  const label = protoLabel(p), info = f.info || '';
  const tw = Math.max(36, textW(label) + 16), bw = Math.max(70, Math.min(260, textW(info) + 18));
  const pk = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  pk.setAttribute('class', 'packet');
  pk.innerHTML = `<circle r="5.5" fill="${p.color}"/><g transform="translate(0,-12)">
    <rect x="${-tw / 2}" y="-20" width="${tw}" height="19" rx="3" fill="${p.color}"/>
    <text class="packet-label" y="-6.5" style="${p.amber ? 'fill:#0b2b86' : ''}">${esc(label)}</text>
    <rect class="packet-body" x="${-bw / 2}" y="-43" width="${bw}" height="21" rx="3" stroke="${p.color}"/>
    <text class="packet-info" y="-28">${esc(info.length > 38 ? info.slice(0, 37) + '…' : info)}</text></g>`;
  gPack.appendChild(pk);
  const lanes = [];
  for (let h = 0; h < path.length - 1; h++) {
    const s = g.segs.find(x => x.hop === h && x === g.segs.filter(y => y.hop === h).pop());
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('class', 'lane-on');
    el.setAttribute('stroke', p.color);
    el.setAttribute('marker-end', `url(#head-${p.id})`);
    el.setAttribute('d', `M${s.a.x.toFixed(1)},${s.a.y.toFixed(1)} L${s.b.x.toFixed(1)},${s.b.y.toFixed(1)}`);
    el.style.display = 'none';
    gLanes.appendChild(el); lanes.push(el);
  }
  ENG.cur = { i, g, pk, lanes, d: 0, total: g.total, path, hop: -1, proto: p };
  setHot([path[0]]);
  bus.emit('engine');
}
function clearVisuals() { gPack.innerHTML = ''; gLanes.innerHTML = ''; setHot([]); }
function pulseAt(id, color) {
  const n = nodeById(id); if (!n) return;
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  e.setAttribute('class', 'pulse'); e.setAttribute('cx', n.x); e.setAttribute('cy', n.y); e.setAttribute('rx', NRX); e.setAttribute('ry', NRY); e.setAttribute('stroke', color);
  gPulse.appendChild(e); setTimeout(() => e.remove(), 950);
}
function placePacket(c) {
  const d = Math.min(c.d, c.total);
  let seg = c.g.segs[c.g.segs.length - 1];
  for (const s of c.g.segs) { if (d <= s.start + s.len) { seg = s; break; } }
  const u = seg.len ? (d - seg.start) / seg.len : 1;
  const x = seg.a.x + (seg.b.x - seg.a.x) * u, y = seg.a.y + (seg.b.y - seg.a.y) * u;
  c.pk.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
  if (seg.hop !== c.hop) {
    c.hop = seg.hop;
    c.lanes.forEach((l, i) => { l.style.display = i === c.hop ? '' : 'none'; });
    setHot([c.path[c.hop], c.path[c.hop + 1]]);
  }
}
function finishCur() {
  const c = ENG.cur;
  if (c && !c.fail) { pulseAt(c.path[c.path.length - 1], c.proto.color); }
  ENG.idx = c.i + 1;
  ENG.gap = 380;
  if (ENG.stepOnly || ENG.idx >= S.doc.flows.length) ENG.playing = false;
  ENG.curDone = c;
  ENG.cur = null;
  if (!ENG.playing) { /* 保留最後畫面 */ }
  bus.emit('engine');
}
function tick(now) {
  ENG.raf = 0;
  const dt = Math.min(60, now - ENG.last); ENG.last = now;
  if (ENG.playing) {
    if (ENG.cur) {
      const c = ENG.cur;
      if (c.fail) { c.wait -= dt; if (c.wait <= 0) finishCur(); }
      else {
        c.d += dt / 1000 * PX_PER_SEC * ENG.speed;
        placePacket(c);
        if (c.d >= c.total) finishCur();
      }
    } else if (ENG.gap > 0) { ENG.gap -= dt * ENG.speed; }
    else if (ENG.idx < S.doc.flows.length) startFlow(ENG.idx);
    else { ENG.playing = false; bus.emit('engine'); }
  }
  if (ENG.playing) ENG.raf = requestAnimationFrame(tick);
}
function kick() {
  if (S.selNodes.size || S.selLink || S.selGroup) { S.selNodes = new Set(); S.selLink = null; S.selGroup = null; renderCanvas(); }
  if (!ENG.raf) { ENG.last = performance.now(); ENG.raf = requestAnimationFrame(tick); } }

ENG.play = function () {
  if (!S.doc.flows.length) return;
  if (ENG.playing) return ENG.pause();
  if (!ENG.cur && ENG.idx >= S.doc.flows.length) ENG.idx = 0;
  if (!ENG.cur && ENG.idx === 0) clearVisuals();
  ENG.active = true; ENG.playing = true; ENG.stepOnly = false; ENG.gap = 0;
  bus.emit('engine'); kick();
};
ENG.pause = function () { ENG.playing = false; bus.emit('engine'); };
ENG.toggle = function () { ENG.playing ? ENG.pause() : ENG.play(); };
ENG.step = function () {
  if (!S.doc.flows.length) return;
  if (!ENG.cur && ENG.idx >= S.doc.flows.length) ENG.idx = 0;
  ENG.active = true; ENG.playing = true; ENG.stepOnly = true; ENG.gap = 0;
  bus.emit('engine'); kick();
};
ENG.prev = function () {
  const shown = ENG.cur ? ENG.cur.i : ENG.idx - 1;
  const target = shown - 1;
  ENG.cancel();
  if (target < 0) { ENG.reset(); return; }
  ENG.idx = target; ENG.active = true; ENG.playing = true; ENG.stepOnly = true; ENG.gap = 0;
  bus.emit('engine'); kick();
};
ENG.seek = function (i) {
  ENG.cancel(); ENG.idx = i; ENG.active = true; ENG.playing = true; ENG.stepOnly = true; ENG.gap = 0;
  bus.emit('engine'); kick();
};
ENG.cancel = function () { ENG.playing = false; ENG.cur = null; clearVisuals(); };
ENG.reset = function () {
  ENG.cancel(); ENG.idx = 0; ENG.active = false; ENG.gap = 0; ENG.msg = ''; ENG.curDone = null;
  bus.emit('engine');
};
ENG.cycleSpeed = function () {
  ENG.speed = SPEEDS[(SPEEDS.indexOf(ENG.speed) + 1) % SPEEDS.length];
  bus.emit('engine');
};
bus.on('engineReset', () => ENG.reset());
/* 拖曳元件時：目前（或剛播完保留在畫面上）的連線高亮與封包跟著重算 */
bus.on('doc', () => {
  const c = ENG.cur && !ENG.cur.fail ? ENG.cur : (ENG.curDone && !ENG.curDone.fail && gLanes.children.length ? ENG.curDone : null);
  if (!c || !c.path.every(id => nodeById(id))) return;
  const ratio = c.total ? c.d / c.total : 1;
  const g = buildGeometry(c.path);
  c.g = g; c.total = g.total; c.d = Math.min(g.total, ratio * g.total);
  c.lanes.forEach((el, h) => {
    const s = g.segs.filter(x => x.hop === h).pop();
    el.setAttribute('d', `M${s.a.x.toFixed(1)},${s.a.y.toFixed(1)} L${s.b.x.toFixed(1)},${s.b.y.toFixed(1)}`);
  });
  c.hop = -2; placePacket(c);
});
/* 流量結構被改動時：取消目前動畫，索引夾在範圍內 */
bus.on('flows', () => {
  if (ENG.cur || ENG.active) {
    const keep = ENG.idx; ENG.cancel(); ENG.idx = Math.min(keep, S.doc.flows.length);
    if (!S.doc.flows.length) ENG.active = false;
    bus.emit('engine');
  }
});
