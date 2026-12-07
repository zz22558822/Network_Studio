/* 沙盒畫布：渲染、拖曳、連線、框選、縮放平移 */
const stage = document.getElementById('stage');
const wrap = document.getElementById('canvasWrap');
const V = S.view;
let gVp, gGroups, gLinks, gLanes, gNodes, gPulse, gPack, gTop, gUi;
let mode = null, spaceDown = false, lastDown = { id: null, t: 0 };
const NRX = 62, NRY = 40;

function initStage() {
  const markers = PROTOS.map(p => `<marker id="head-${p.id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse"><path d="M0,0.6 L10,5 L0,9.4 Z" fill="${p.color}"/></marker>`).join('');
  stage.innerHTML = `<style>${STAGE_CSS}</style>
  <defs>${markers}
    <pattern id="iso-grid" width="62.354" height="36" patternUnits="userSpaceOnUse" x="9" y="4"><path class="grid-line" d="M0,0 L62.354,36 M62.354,0 L0,36"/></pattern>
  </defs>
  <g id="vp"><rect class="grid-bg" id="gridRect" x="-6000" y="-6000" width="12000" height="12000"/>
    <g id="gGroups"></g><g id="gLinks"></g><g id="gLanes"></g><g id="gNodes"></g><g id="gPulse"></g><g id="gPack"></g><g id="gTop"></g><g id="gUi"></g></g>`;
  gVp = stage.querySelector('#vp'); gGroups = stage.querySelector('#gGroups'); gLinks =stage.querySelector('#gLinks'); gLanes = stage.querySelector('#gLanes');
  gNodes = stage.querySelector('#gNodes'); gPulse = stage.querySelector('#gPulse'); gPack = stage.querySelector('#gPack'); gTop = stage.querySelector('#gTop'); gUi = stage.querySelector('#gUi');
  applyView();
}

function applyView() {
  gVp.setAttribute('transform', `translate(${V.x.toFixed(2)},${V.y.toFixed(2)}) scale(${V.k.toFixed(4)})`);
  const z = document.getElementById('zLabel'); if (z) z.textContent = Math.round(V.k * 100) + '%';
}
function toWorld(cx, cy) {
  const r = stage.getBoundingClientRect();
  return { x: (cx - r.left - V.x) / V.k, y: (cy - r.top - V.y) / V.k };
}
function zoomAt(f, cx, cy) {
  const r = stage.getBoundingClientRect();
  if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
  const nk = Math.min(3, Math.max(0.25, V.k * f)), w = toWorld(cx, cy);
  V.k = nk; V.x = cx - r.left - w.x * nk; V.y = cy - r.top - w.y * nk;
  applyView();
}
function fitView() {
  const r = stage.getBoundingClientRect(), ns = S.doc.nodes, gs = S.doc.groups || [];
  if (!ns.length && !gs.length) { V.k = 1; V.x = r.width / 2; V.y = r.height / 2; applyView(); return; }
  const xs0 = [], xs1 = [], ys0 = [], ys1 = [];
  ns.forEach(n => { xs0.push(n.x - 90); xs1.push(n.x + 90); ys0.push(n.y - 80); ys1.push(n.y + 110); });
  gs.forEach(g => { xs0.push(g.x - 10); xs1.push(g.x + g.w + 10); ys0.push(g.y - 10); ys1.push(g.y + g.h + 10); });
  const x0 = Math.min(...xs0), x1 = Math.max(...xs1), y0 = Math.min(...ys0), y1 = Math.max(...ys1);
  const k = Math.min(1.2, Math.max(0.25, Math.min((r.width - 40) / (x1 - x0), (r.height - 100) / (y1 - y0))));
  V.k = k; V.x = r.width / 2 - ((x0 + x1) / 2) * k; V.y = r.height / 2 - ((y0 + y1) / 2) * k + 20;
  applyView();
}
/* ---- 導覽：選取並置中指定元件／連線，加上動畫強調（屬性面板的「連接」名稱使用）---- */
let _cT = 0, _fxT = 0;
function centerOn(x, y) {
  const r = stage.getBoundingClientRect(), tx = r.width / 2 - x * V.k, ty = r.height / 2 - y * V.k, sx = V.x, sy = V.y, t0 = performance.now(), my = ++_cT;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { V.x = tx; V.y = ty; applyView(); return; }
  const step = now => { if (my !== _cT) return; const p = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - p, 3); V.x = sx + (tx - sx) * e; V.y = sy + (ty - sy) * e; applyView(); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  setTimeout(() => { if (my === _cT) { V.x = tx; V.y = ty; applyView(); } }, 460);
}
function fxShow(html) { gUi.innerHTML = html; clearTimeout(_fxT); _fxT = setTimeout(() => { if (!mode) gUi.innerHTML = ''; }, 2600); }
function focusNode(id) {
  const n = nodeById(id); if (!n) return;
  S.selNodes = new Set([id]); S.selLink = null; S.selGroup = null; bus.emit('sel');
  centerOn(n.x, n.y + 8);
  fxShow(`<g transform="translate(${n.x},${n.y + 6})"><ellipse class="fx-ring" rx="82" ry="64"/><ellipse class="fx-ring r2" rx="82" ry="64"/></g>`);
  const el = gNodes.querySelector('.node[data-id="' + id + '"]');
  if (el) { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2000); }
}
function focusLink(id) {
  const l = S.doc.links.find(x => x.id === id), a = l && nodeById(l.a), b = l && nodeById(l.b); if (!a || !b) return;
  S.selLink = id; S.selNodes = new Set(); S.selGroup = null; bus.emit('sel');
  const p = edgePt(a, b), q = edgePt(b, a);
  centerOn((p.x + q.x) / 2, (p.y + q.y) / 2);
  fxShow(`<path class="fx-link" d="M${p.x.toFixed(1)},${p.y.toFixed(1)} L${q.x.toFixed(1)},${q.y.toFixed(1)}"/>`);
}
function viewCenterWorld() { const r = stage.getBoundingClientRect(); return toWorld(r.left + r.width / 2, r.top + r.height / 2); }

function edgePt(n, m) {
  const dx = m.x - n.x, dy = m.y - n.y, d = Math.hypot(dx / NRX, dy / NRY) || 1;
  return { x: n.x + dx / d, y: n.y + dy / d };
}

/* ---- 渲染 ---- */
const FS = { s: { n: 12.5, l: 10.5 }, m: { n: 14, l: 11.5 }, l: { n: 16, l: 13 } };
const LW = { s: 1.2, m: 2, l: 4.6 }, LFS = { s: 9.5, m: 11, l: 13.5 }, EFS = { s: 8.5, m: 9.5, l: 12 };
function linkMarkup(l) {
  const a = nodeById(l.a), b = nodeById(l.b); if (!a || !b) return '';
  const sel = S.selLink === l.id, kind = l.kind || 'eth';
  const p = edgePt(a, b), q = edgePt(b, a), d = `M${p.x.toFixed(1)},${p.y.toFixed(1)} L${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  const at = f => ({ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f });
  const mid = at(.5), pos = at((l.lpos || 50) / 100), mx = mid.x.toFixed(1), my = mid.y.toFixed(1);
  /* 外觀：自訂顏色／粗細／線型會覆蓋依類型的預設值 */
  const st = [];
  if (l.color && !sel) st.push('stroke:' + l.color);
  if (l.w && l.w !== 'm') st.push('stroke-width:' + (LW[l.w] + (sel ? .8 : 0)));
  else if (sel) st.push('stroke-width:' + (LW.m + 1));
  if (l.dash === 'solid') st.push('stroke-dasharray:none');
  else if (l.dash === 'dashed') st.push('stroke-dasharray:9 6');
  else if (l.dash === 'dotted') st.push('stroke-dasharray:1.5 6;stroke-linecap:round');
  const col = sel ? 'var(--accent2)' : (l.color || (kind === 'vpn' ? '#7656e0' : 'var(--lane)'));
  let svg = `<g data-lid="${l.id}" data-tip="${esc(a.name + ' ⇄ ' + b.name + ' · ' + t('lk_' + kind))}"><path class="link k-${kind}${sel ? ' sel' : ''}" d="${d}"${st.length ? ` style="${st.join(';')}"` : ''}/><path class="link-hit" d="${d}"/>`;
  /* 箭頭（沿連線方向） */
  const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, aw = 4 + (LW[l.w || 'm'] || 2) * 1.6, al = 8 + (LW[l.w || 'm'] || 2) * 2.4;
  const head = (tip, sx, sy) => { const bx = tip.x - sx * al, by = tip.y - sy * al; return `<polygon class="link-arrow" points="${tip.x.toFixed(1)},${tip.y.toFixed(1)} ${(bx - sy * aw).toFixed(1)},${(by + sx * aw).toFixed(1)} ${(bx + sy * aw).toFixed(1)},${(by - sx * aw).toFixed(1)}" style="fill:${col}"/>`; };
  if (l.arrow === 'ab' || l.arrow === 'both') svg += head(q, ux, uy);
  if (l.arrow === 'ba' || l.arrow === 'both') svg += head(p, -ux, -uy);
  /* 主標籤：可調位置、大小，可加底色膠囊 */
  if (l.label) {
    const fs = LFS[l.lfs || 'm'];
    if (l.lbg) {
      const w = lw(l.label, fs) + 14;
      svg += `<g class="link-pill" transform="translate(${pos.x.toFixed(1)},${pos.y.toFixed(1)})"><rect x="${(-w / 2).toFixed(1)}" y="${(-fs / 2 - 4).toFixed(1)}" width="${w.toFixed(1)}" height="${(fs + 8).toFixed(1)}" rx="${((fs + 8) / 2).toFixed(1)}"${l.lcol ? ` style="stroke:${l.lcol}"` : ""}/><text y="${(fs * .36).toFixed(1)}" font-size="${fs}"${l.lcol ? ` style="fill:${l.lcol}"` : ""}>${esc(l.label)}</text></g>`;
    } else svg += `<text class="link-label" x="${pos.x.toFixed(1)}" y="${(pos.y - 8).toFixed(1)}" font-size="${fs}"${l.lcol ? ` style="fill:${l.lcol}"` : ""}>${esc(l.label)}</text>`;
  }
  /* 兩端標籤（如介面名稱 Gi0/1） */
  const efs = EFS[l.efs || 'm'], ecol = l.ecol ? ` style="fill:${l.ecol}"` : '';
  const endLbl = (txt, isA) => {
    if (!txt) return '';
    if (!l.ebg) { const e = at(isA ? Math.min(.5, 34 / len + .04) : Math.max(.5, 1 - 34 / len - .04)); return `<text class="link-end" x="${e.x.toFixed(1)}" y="${(e.y + 16 + (efs - 9.5) * .4).toFixed(1)}" font-size="${efs}"${ecol}>${esc(txt)}</text>`; }
    /* 有底色時：膠囊直接壓在連接線上（離元件邊緣一小段距離），視覺上就是線的一部分 */
    const w = lw(txt, efs) + 12, off = (20 + w / 2) / len, e = at(isA ? Math.min(.46, off) : Math.max(.54, 1 - off));
    return `<g class="link-endpill" transform="translate(${e.x.toFixed(1)},${e.y.toFixed(1)})"><rect x="${(-w / 2).toFixed(1)}" y="${(-efs / 2 - 3).toFixed(1)}" width="${w.toFixed(1)}" height="${(efs + 6).toFixed(1)}" rx="${((efs + 6) / 2).toFixed(1)}"${l.ecol ? ` style="stroke:${l.ecol}"` : ''}/><text y="${(efs * .36).toFixed(1)}" font-size="${efs}"${ecol}>${esc(txt)}</text></g>`;
  };
  svg += endLbl(l.ea, true) + endLbl(l.eb, false);
  if (sel) svg += `<g class="link-x" data-unlink="${l.id}" data-tip="${esc(t('unlink'))}" transform="translate(${mx},${my})"><circle r="10"/><path d="M-3.5,-3.5 L3.5,3.5 M3.5,-3.5 L-3.5,3.5"/></g>`;
  return svg + '</g>';
}
/* 群組：未選取時整組畫在底層；選取時，標題/外框/把手畫在最上層（拖曳不會抓到壓在上面的元件），底色仍留在底層 */
function groupMarkup(g, sel) {
  const title = g.showTitle !== false, hs = 12;
  const fill = `<rect class="g-fill" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="8" fill="${g.color}" fill-opacity="0.07"/>`;
  const parts = (title ? `<rect class="g-head" x="${g.x}" y="${g.y}" width="${g.w}" height="26" rx="8" fill="${g.color}" fill-opacity="0.2"/>` : '') +
    `<rect class="g-hit" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="8"/>` +
    `<rect class="g-border" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="8" stroke="${g.color}"/>` +
    (title ? `<text class="g-label" x="${g.x + 12}" y="${g.y + 18}">${esc(g.name)}</text>` : '');
  const hd = sel ? [['nw', g.x, g.y], ['ne', g.x + g.w, g.y], ['sw', g.x, g.y + g.h], ['se', g.x + g.w, g.y + g.h]]
    .map(h => `<rect class="gh" data-h="${h[0]}" x="${h[1] - hs / 2}" y="${h[2] - hs / 2}" width="${hs}" height="${hs}" rx="2" style="cursor:${h[0] === 'nw' || h[0] === 'se' ? 'nwse-resize' : 'nesw-resize'}"/>`).join('') : '';
  if (!sel) return { bg: `<g class="group" data-gid="${g.id}">${fill}${parts}</g>`, top: '' };
  return { bg: `<g class="g-bgonly">${fill}</g>`, top: `<g class="group sel" data-gid="${g.id}">${parts}${hd}</g>` };
}
function renderCanvas() {
  const ns = S.doc.nodes, gs = S.doc.groups || [];
  gLinks.innerHTML = S.doc.links.filter(l => l.id !== S.selLink).map(linkMarkup).join('');
  const selL = S.doc.links.find(l => l.id === S.selLink);
  let top = selL ? linkMarkup(selL) : '';
  const ordered = gs.filter(g => g.id !== S.selGroup).concat(gs.filter(g => g.id === S.selGroup));
  let gbg = '';
  ordered.forEach(g => { const m = groupMarkup(g, g.id === S.selGroup); gbg += m.bg; top += m.top; });
  gGroups.innerHTML = gbg;
  gTop.innerHTML = top;
  /* 被選取的元件畫在最後（最上層） */
  const order = ns.filter(n => !S.selNodes.has(n.id)).concat(ns.filter(n => S.selNodes.has(n.id)));
  gNodes.innerHTML = order.map(n => {
    const cls = 'node' + (S.selNodes.has(n.id) ? ' sel' : '') + (S.flowPick === n.id ? ' pick' : '') + (ENG_HOT.has(n.id) ? ' on' : '');
    const lb = nodeLabel(n), bw = Math.max(152, lb.w + 28);
    /* 選取框上緣：高圖示（如伺服器塔）加上標籤後會超過 -80，需往上延伸，確保標籤完整落在框內 */
    const st = tagInfo(n) ? Math.min(-80, Math.floor(artBox(n.type).top - 17 - 8.5 - 5)) : -80;
    return `<g class="${cls}" data-id="${n.id}" data-tip="${esc([n.name || devName(n.type), n.name && n.name !== devName(n.type) ? devName(n.type) : '', n.ip].filter(Boolean).join(' · '))}" transform="translate(${n.x},${n.y})">
      <rect class="hit" x="${-bw / 2 + 10}" y="${st + 4}" width="${bw - 20}" height="${lb.bottom - st - 4}"/>
      <ellipse class="d-shadow" cx="0" cy="30" rx="64" ry="11"/>
      <g class="art">${deviceArt(n.type)}</g>${tagSvg(n)}
      ${lb.svg}
      <rect class="sel-box" x="${-bw / 2}" y="${st}" width="${bw}" height="${lb.bottom + 4 - st}" rx="6"/>
      <circle class="port" cx="${bw / 2 + 4}" cy="0" r="7" data-tip="${esc(t('tip_port'))}"/>
    </g>`;
  }).join('');
  const eh = document.getElementById('emptyHint');
  if (eh) eh.classList.toggle('show', !ns.length && !gs.length);
}
/* 標籤區塊：名稱 / 備註 / 品牌型號 / 其他選項。所有文字共用同一組字型樣式；可選「整體外框」與「其他選項外框」 */
function lw(s, size) { let w = 0; for (const c of s) w += c.charCodeAt(0) > 255 ? size : size * 0.62; return w; }
function nodeLabel(n) {
  const f = FS[n.fs] || FS.m, lh = f.l + 4;
  const L = [], y0 = Math.max(52, Math.round(artBox(n.type).bot + 17)); let y = y0;
  L.push({ c: 'n-name', t: n.name || '', y, s: f.n * 1.04 });
  const pre = [];
  if (n.ip) pre.push(n.ip);
  const bm = [n.brand, n.model].filter(Boolean).join(' · '); if (bm) pre.push(bm);
  pre.forEach((s, i) => { y += i === 0 ? f.n + 2 : lh; L.push({ c: 'n-line', t: s, y, s: f.l }); });
  const ex = (n.extra || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 8);
  const exY = [];
  ex.forEach((s, i) => { y += (i === 0 && !pre.length) ? f.n + 2 : lh; if (i === 0 && n.frameX && (pre.length || true)) y += 7; exY.push(y); L.push({ c: 'n-line', t: s, y, s: f.l }); });
  const w = Math.max(60, ...L.map(l => lw(l.t, l.s)));
  let svg = '';
  const both = !!(n.frame && n.frameX && ex.length), ew = ex.length ? Math.max(...ex.map(s => lw(s, f.l))) : 0;
  const GAP = 9;   /* 整體外框與「其他選項外框」之間的距離 */
  let fb = y + 8;
  if (n.frame) {
    const half = both ? Math.max(w / 2 + 10, ew / 2 + 8 + GAP) : w / 2 + 10;
    if (both) fb = exY[exY.length - 1] + 6 + GAP;
    svg += `<rect class="n-frame" x="${(-half).toFixed(1)}" y="${(y0 - f.n - 2).toFixed(1)}" width="${(half * 2).toFixed(1)}" height="${(fb - (y0 - f.n - 2)).toFixed(1)}" rx="5"/>`;
  }
  if (n.frameX && ex.length) {
    const top = exY[0] - f.l - 3;
    svg += `<rect class="n-frame x${n.frame ? ' in' : ''}" x="${(-ew / 2 - 8).toFixed(1)}" y="${top.toFixed(1)}" width="${(ew + 16).toFixed(1)}" height="${(exY[exY.length - 1] + 6 - top).toFixed(1)}" rx="4"/>`;
  }
  svg += L.map(l => `<text class="${l.c}" y="${l.y}" font-size="${l.s.toFixed(1)}">${esc(l.t)}</text>`).join('');
  return { svg, w, bottom: Math.max(84, Math.max(y + 10, fb + 2)) };
}
let ENG_HOT = new Set();
function setHot(ids) {
  ENG_HOT = new Set(ids);
  gNodes.querySelectorAll('.node').forEach(g => g.classList.toggle('on', ENG_HOT.has(g.dataset.id)));
}

/* ---- 工具 / 提示 ---- */
function setTool(tool) {
  S.tool = tool; S.flowPick = null;
  wrap.className = 'canvas-wrap panel tool-' + tool;
  document.querySelectorAll('#toolbar [data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === tool));
  document.getElementById('toolbar').classList.toggle('flow-on', tool === 'flow');
  renderCanvas(); updateHint();
}
function updateHint() {
  const h = document.getElementById('hint'); let m = '';
  if (S.tool === 'link') m = t('hint_link');
  else if (S.tool === 'flow') m = S.flowPick ? t('hint_flow_dst') : t('hint_flow_src');
  else if (S.tool === 'group') m = t('hint_group');
  h.textContent = m; h.classList.toggle('show', !!m);
}

/* ---- 互動 ---- */
function nodeFromPoint(x, y) { const e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('.node') : null; }
function startLink(id, w) {
  mode = { t: 'link', from: id, hover: null };
  const n = nodeById(id);
  gNodes.querySelectorAll('.node.link-src,.node.link-tgt').forEach(x => x.classList.remove('link-src', 'link-tgt'));
  const se = gNodes.querySelector('.node[data-id="' + id + '"]'); if (se) se.classList.add('link-src');
  gUi.innerHTML = `<path class="tmp-link" d="M${n.x},${n.y} L${w.x},${w.y}"/>`;
}
function flowClick(id) {
  if (!S.flowPick) S.flowPick = id;
  else if (S.flowPick !== id) { addFlow(S.flowPick, id, S.flowProto); S.flowPick = null; }
  else S.flowPick = null;
  renderCanvas(); updateHint();
}

stage.addEventListener('pointerdown', e => {
  if (e.button === 2) return;
  try { stage.setPointerCapture(e.pointerId); } catch (err) {}
  const w = toWorld(e.clientX, e.clientY), tg = e.target;
  if (e.button === 1 || S.tool === 'pan') { e.preventDefault(); mode = { t: 'pan', sx: e.clientX, sy: e.clientY, vx: V.x, vy: V.y }; return; }
  const unl = tg.closest && tg.closest('.link-x');
  if (unl) { removeLink(unl.dataset.unlink); return; }
  if (S.tool === 'group' && !(tg.closest && tg.closest('.gh'))) { mode = { t: 'gdraw', sx: w.x, sy: w.y }; return; }
  const portEl = tg.closest && tg.closest('.port'), nodeEl = tg.closest && tg.closest('.node');
  if (portEl && nodeEl) { startLink(nodeEl.dataset.id, w); return; }
  if (nodeEl) {
    const id = nodeEl.dataset.id;
    if (S.tool === 'link') { startLink(id, w); return; }
    if (S.tool === 'flow') { flowClick(id); return; }
    const now = Date.now();
    if (lastDown.id === id && now - lastDown.t < 350) { const i = document.getElementById('p-name'); if (i) { i.focus(); i.select(); } }
    lastDown = { id, t: now };
    if (e.shiftKey) { S.selNodes.has(id) ? S.selNodes.delete(id) : S.selNodes.add(id); }
    else if (!S.selNodes.has(id)) S.selNodes = new Set([id]);
    S.selLink = null; S.selGroup = null;
    bus.emit('sel');
    const orig = {}; S.doc.nodes.forEach(n => { if (S.selNodes.has(n.id)) orig[n.id] = { x: n.x, y: n.y }; });
    mode = { t: 'drag', sx: w.x, sy: w.y, orig, moved: false };
    return;
  }
  const gh = tg.closest && tg.closest('.gh');
  if (gh) {
    const g = S.doc.groups.find(x => x.id === gh.closest('.group').dataset.gid);
    mode = { t: 'gres', h: gh.dataset.h, g, o: { x: g.x, y: g.y, w: g.w, h: g.h }, sx: w.x, sy: w.y, moved: false };
    return;
  }
  const ge = tg.closest && tg.closest('.group');
  if (ge) {
    const g = S.doc.groups.find(x => x.id === ge.dataset.gid);
    S.selGroup = g.id; S.selNodes = new Set(); S.selLink = null; bus.emit('sel');
    const inside = {}; S.doc.nodes.forEach(n => { if (n.x >= g.x && n.x <= g.x + g.w && n.y >= g.y && n.y <= g.y + g.h) inside[n.id] = { x: n.x, y: n.y }; });
    mode = { t: 'gdrag', g, o: { x: g.x, y: g.y }, inside, sx: w.x, sy: w.y, moved: false };
    return;
  }
  const lk = tg.closest && tg.closest('[data-lid]');
  if (lk) { S.selLink = lk.dataset.lid; S.selNodes = new Set(); S.selGroup = null; bus.emit('sel'); return; }
  if (S.tool === 'flow') { S.flowPick = null; renderCanvas(); updateHint(); return; }
  const base = e.shiftKey ? new Set(S.selNodes) : new Set();
  if (!e.shiftKey) { S.selNodes = new Set(); S.selLink = null; S.selGroup = null; }
  bus.emit('sel');
  mode = { t: 'box', sx: w.x, sy: w.y, base };
});

stage.addEventListener('pointermove', e => {
  if (!mode) return;
  const w = toWorld(e.clientX, e.clientY);
  if (mode.t === 'pan') { V.x = mode.vx + e.clientX - mode.sx; V.y = mode.vy + e.clientY - mode.sy; applyView(); }
  else if (mode.t === 'drag') {
    const dx = w.x - mode.sx, dy = w.y - mode.sy;
    if (!mode.moved) { if (Math.hypot(dx, dy) * V.k < 3) return; mode.moved = true; snapshot(); }
    S.doc.nodes.forEach(n => { const o = mode.orig[n.id]; if (o) { n.x = snap10(o.x + dx); n.y = snap10(o.y + dy); } });
    renderCanvas(); bus.emit('doc', { move: true });
  } else if (mode.t === 'gdrag') {
    const dx = w.x - mode.sx, dy = w.y - mode.sy;
    if (!mode.moved) { if (Math.hypot(dx, dy) * V.k < 3) return; mode.moved = true; snapshot(); }
    mode.g.x = snap10(mode.o.x + dx); mode.g.y = snap10(mode.o.y + dy);
    const ox = mode.g.x - mode.o.x, oy = mode.g.y - mode.o.y;
    S.doc.nodes.forEach(n => { const o = mode.inside[n.id]; if (o) { n.x = o.x + ox; n.y = o.y + oy; } });
    renderCanvas(); bus.emit('doc', { move: true });
  } else if (mode.t === 'gres') {
    const dx = w.x - mode.sx, dy = w.y - mode.sy, o = mode.o, g = mode.g;
    if (!mode.moved) { if (Math.hypot(dx, dy) * V.k < 3) return; mode.moved = true; snapshot(); }
    let x0 = o.x, y0 = o.y, x1 = o.x + o.w, y1 = o.y + o.h;
    if (mode.h.includes('w')) x0 = Math.min(snap10(o.x + dx), x1 - 80); else x1 = Math.max(snap10(o.x + o.w + dx), x0 + 80);
    if (mode.h.includes('n')) y0 = Math.min(snap10(o.y + dy), y1 - 60); else y1 = Math.max(snap10(o.y + o.h + dy), y0 + 60);
    g.x = x0; g.y = y0; g.w = x1 - x0; g.h = y1 - y0;
    renderCanvas(); bus.emit('doc', { move: true });
  } else if (mode.t === 'gdraw') {
    const x = Math.min(mode.sx, w.x), y = Math.min(mode.sy, w.y);
    gUi.innerHTML = `<rect class="box-sel" x="${x}" y="${y}" width="${Math.abs(w.x - mode.sx)}" height="${Math.abs(w.y - mode.sy)}"/>`;
  } else if (mode.t === 'link') {
    const n = nodeById(mode.from), el = nodeFromPoint(e.clientX, e.clientY), hid = el && el.dataset.id !== mode.from ? el.dataset.id : null, hn = hid && nodeById(hid);
    if (mode.hover !== hid) { gNodes.querySelectorAll('.node.link-tgt').forEach(x => x.classList.remove('link-tgt')); if (hid) el.classList.add('link-tgt'); mode.hover = hid; }
    const ex = hn ? hn.x : w.x, ey = hn ? hn.y : w.y;
    gUi.innerHTML = `<path class="tmp-link${hn ? ' ok' : ''}" d="M${n.x},${n.y} L${ex.toFixed(1)},${ey.toFixed(1)}"/>`;
  } else if (mode.t === 'box') {
    const x = Math.min(mode.sx, w.x), y = Math.min(mode.sy, w.y), ww = Math.abs(w.x - mode.sx), hh = Math.abs(w.y - mode.sy);
    gUi.innerHTML = `<rect class="box-sel" x="${x}" y="${y}" width="${ww}" height="${hh}"/>`;
    const sel = new Set(mode.base);
    S.doc.nodes.forEach(n => { if (n.x >= x && n.x <= x + ww && n.y >= y && n.y <= y + hh) sel.add(n.id); });
    S.selNodes = sel; renderCanvas();
  }
});
function endMode(e) {
  if (!mode) return;
  if (mode.t === 'link') {
    const el = nodeFromPoint(e.clientX, e.clientY);
    if (el) addLink(mode.from, el.dataset.id);
    gUi.innerHTML = '';
    gNodes.querySelectorAll('.node.link-tgt,.node.link-src').forEach(x => x.classList.remove('link-tgt', 'link-src'));
  } else if (mode.t === 'box') { gUi.innerHTML = ''; bus.emit('sel'); }
  else if (mode.t === 'gdraw') {
    gUi.innerHTML = '';
    const w = toWorld(e.clientX, e.clientY), ww = Math.abs(w.x - mode.sx), hh = Math.abs(w.y - mode.sy);
    if (ww > 30 && hh > 30) addGroup(Math.min(mode.sx, w.x), Math.min(mode.sy, w.y), ww, hh);
    else addGroup(mode.sx - 150, mode.sy - 100, 300, 200);
    setTool('select');
  }
  else if ((mode.t === 'drag' || mode.t === 'gdrag' || mode.t === 'gres') && mode.moved) { bus.emit('doc'); if (mode.t !== 'drag') bus.emit('sel'); }
  mode = null;
}
stage.addEventListener('pointerup', endMode);
stage.addEventListener('pointercancel', endMode);
stage.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
stage.addEventListener('contextmenu', e => e.preventDefault());

/* 從元件庫拖放 */
wrap.addEventListener('dragover', e => { e.preventDefault(); wrap.classList.add('drop-over'); });
wrap.addEventListener('dragleave', () => wrap.classList.remove('drop-over'));
wrap.addEventListener('drop', e => {
  e.preventDefault(); wrap.classList.remove('drop-over');
  const d = e.dataTransfer.getData('text/plain') || '';
  if (d === 'group:new') { const w = toWorld(e.clientX, e.clientY); addGroup(w.x - 180, w.y - 120, 360, 240); return; }
  if (d.startsWith('device:')) { const w = toWorld(e.clientX, e.clientY); addNode(d.slice(7), w.x, w.y); return; }
  if (e.dataTransfer.files && e.dataTransfer.files[0]) importFile(e.dataTransfer.files[0]);
});

function addGroupAtCenter() {
  const c = viewCenterWorld();
  return addGroup(c.x - 180, c.y - 120, 360, 240);
}
let _cascade = 0;
function addNodeAtCenter(type) {
  const c = viewCenterWorld(), o = (_cascade++ % 6) * 30;
  return addNode(type, c.x - 60 + o, c.y - 40 + o);
}



