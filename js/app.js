/* 介面接線：元件庫、屬性面板、步驟詳情、選單、快捷鍵、初始化 */
const $ = id => document.getElementById(id);
const side = $('side');

function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- 元件庫 ---------- */
function renderPalette() {
  const q = ($('palSearch').value || '').trim().toLowerCase();
  let h = '';
  CATS.forEach(c => {
    const items = devicesOf(c).filter(k => !q || (devName(k) + ' ' + k + ' ' + I18N.zh['dev_' + k] + ' ' + I18N.en['dev_' + k]).toLowerCase().includes(q));
    if (!items.length) return;
    h += `<div class="pal-cat">${t('cat_' + c)}</div><div class="pal-grid">` + items.map(k => {
      const b = artBox(k), top = b.top - (tagInfo({ type: k, tag: null }) ? 26 : 4), sc = Math.min(.92, 100 / (b.bot - top));
      return `<div class="pal-item" draggable="true" data-dev="${k}" title="${esc(devName(k))}">
        <svg viewBox="-70 -56 140 112" class="stage"><g class="art" transform="translate(0,${(-(top + b.bot) / 2 * sc).toFixed(1)}) scale(${sc.toFixed(3)})">${deviceArt(k)}${tagSvg({ type: k, tag: null, tagColor: '' })}</g></svg><span>${esc(devName(k))}</span></div>`;
    }).join('') + '</div>';
  });
  if (!h && q && !'group'.includes(q) && !t('grpItem').toLowerCase().includes(q)) h = `<p class="muted" style="text-align:center;padding:16px 0">${t('noResult')}</p>`;
  if (!q || t('grpItem').toLowerCase().includes(q) || 'group'.includes(q)) {
    h += `<div class="pal-cat">${t('cat_grp')}</div><div class="pal-grid"><div class="pal-item" draggable="true" data-grp="1" title="${esc(t('grpItem'))}">
      <svg viewBox="-70 -62 140 112"><rect x="-56" y="-44" width="112" height="78" rx="8" fill="#3b7bff" fill-opacity=".1" stroke="#3b7bff" stroke-width="2" stroke-dasharray="8 5"/>
      <rect x="-56" y="-44" width="112" height="20" rx="8" fill="#3b7bff" fill-opacity=".3"/></svg>${esc(t('grpItem'))}</div></div>`;
  }
  $('palList').innerHTML = h;
}
$('palList').addEventListener('dragstart', e => {
  const it = e.target.closest('.pal-item'); if (!it) return;
  e.dataTransfer.setData('text/plain', it.dataset.grp ? 'group:new' : 'device:' + it.dataset.dev); e.dataTransfer.effectAllowed = 'copy';
});
$('palList').addEventListener('click', e => {
  const it = e.target.closest('.pal-item'); if (!it) return;
  if (it.dataset.grp) addGroupAtCenter(); else addNodeAtCenter(it.dataset.dev);
});
$('palSearch').addEventListener('input', renderPalette);

/* ---------- 共用 UI 元件：色盤、開關、分段按鈕 ---------- */
function colorPicker(id, cur) {
  cur = (cur || '').toLowerCase();
  const preset = COLOR_PALETTE.includes(cur), valid = /^#[0-9a-f]{6}$/.test(cur);
  return `<div class="swatches" id="${id}">` +
    COLOR_PALETTE.map(c => `<button type="button" class="sw${c === cur ? ' on' : ''}" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('') +
    `<label class="sw custom${valid && !preset ? ' on' : ''}" title="${esc(t('customColor'))}"${valid && !preset ? ` style="background:${cur}"` : ''}>` +
    `<input type="color" value="${valid ? cur : '#3b7bff'}"><span>＋</span></label></div>`;
}
/* cb(color, live)：拖曳自訂色時 live=true（不重繪面板，避免色盤被關閉） */
function bindColor(id, cb) {
  const root = $(id);
  root.querySelectorAll('button.sw').forEach(b => { b.onclick = () => { _txt = false; cb(b.dataset.c, false); }; });
  const inp = root.querySelector('input[type=color]');
  inp.addEventListener('input', () => cb(inp.value, true));
  inp.addEventListener('change', () => { _txt = false; cb(inp.value, false); });
}
const tgl = (id, label, on) => `<label class="tgl"><span>${label}</span><input type="checkbox" id="${id}"${on ? ' checked' : ''}><i></i></label>`;
const segCtl = (id, opts, cur) => `<div class="seg2" id="${id}">${opts.map(o => `<button type="button" data-v="${o[0]}" class="${o[0] === cur ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
/* 套用一次修改（連續輸入只記一筆復原） */
function touch(live) { if (!live || !_txt) { snapshot(); if (live) _txt = true; } }

/* ---------- 對齊 / 等距分佈 ---------- */
const ALIGN_TOOLS = [
  ['l', 'al_left', '<path d="M4 3v18"/><rect x="7" y="6" width="12" height="4"/><rect x="7" y="14" width="7" height="4"/>'],
  ['c', 'al_hcenter', '<path d="M12 3v18"/><rect x="5" y="6" width="14" height="4"/><rect x="8" y="14" width="8" height="4"/>'],
  ['r', 'al_right', '<path d="M20 3v18"/><rect x="5" y="6" width="12" height="4"/><rect x="10" y="14" width="7" height="4"/>'],
  ['t', 'al_top', '<path d="M3 4h18"/><rect x="6" y="7" width="4" height="12"/><rect x="14" y="7" width="4" height="7"/>'],
  ['m', 'al_vmid', '<path d="M3 12h18"/><rect x="6" y="5" width="4" height="14"/><rect x="14" y="8" width="4" height="8"/>'],
  ['b', 'al_bottom', '<path d="M3 20h18"/><rect x="6" y="5" width="4" height="12"/><rect x="14" y="10" width="4" height="7"/>'],
  ['dh', 'dist_h', '<path d="M4 3v18M20 3v18"/><rect x="9" y="7" width="6" height="10"/>'],
  ['dv', 'dist_v', '<path d="M3 4h18M3 20h18"/><rect x="7" y="9" width="10" height="6"/>']
];
function alignNodes(ns, k) {
  if (ns.length < 2) return;
  snapshot();
  const xs = ns.map(n => n.x), ys = ns.map(n => n.y), minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  if (k === 'l') ns.forEach(n => { n.x = minX; });
  else if (k === 'r') ns.forEach(n => { n.x = maxX; });
  else if (k === 'c') ns.forEach(n => { n.x = snap10((minX + maxX) / 2); });
  else if (k === 't') ns.forEach(n => { n.y = minY; });
  else if (k === 'b') ns.forEach(n => { n.y = maxY; });
  else if (k === 'm') ns.forEach(n => { n.y = snap10((minY + maxY) / 2); });
  else if (k === 'dh' && ns.length > 2) { const s = ns.slice().sort((a, b) => a.x - b.x); s.forEach((n, i) => { n.x = snap10(minX + (maxX - minX) * i / (s.length - 1)); }); }
  else if (k === 'dv' && ns.length > 2) { const s = ns.slice().sort((a, b) => a.y - b.y); s.forEach((n, i) => { n.y = snap10(minY + (maxY - minY) * i / (s.length - 1)); }); }
  bus.emit('doc');
}

/* ---------- 右側面板 ---------- */
let _txt = false;
function renderSide() {
  const hasSel = S.selNodes.size || S.selLink || S.selGroup;
  if (ENG.active && (ENG.playing || ENG.cur || !hasSel)) return renderStep();
  const sn = [...S.selNodes].map(nodeById).filter(Boolean);
  if (sn.length === 1) {
    const n = sn[0], dt = DEFAULT_TAG[n.type];
    const tagActive = n.tag == null ? 'def' : (n.tag === '' ? 'hide' : n.tag);
    const chip = (v, label, cls, style, title) => `<button type="button" class="chipb${tagActive === v ? ' on' : ''}${cls || ''}" data-tag="${esc(v)}"${style ? ` style="${style}"` : ''} title="${esc(title || label)}">${esc(label)}</button>`;
    side.innerHTML = `<h2>${t('properties')}</h2>
      <div class="row-btns act"><button class="btn" id="p-flow" title="${esc(t('startFlow'))}">${t('flowShort')}</button><button class="btn" id="p-dup" title="Ctrl+D">${t('duplicate')}</button><button class="btn danger" id="p-del" title="Del">${t('delete')}</button></div>
      <div class="field"><label>${t('type')}</label><select class="input" id="p-type">${CATS.map(c => `<optgroup label="${esc(t('cat_' + c))}">${devicesOf(c).map(k => `<option value="${k}"${k === n.type ? ' selected' : ''}>${esc(devName(k))}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <div class="field"><label>${t('name')}</label><input class="input" id="p-name" value="${esc(n.name)}"></div>
      <div class="field"><label>${t('ip')}</label><input class="input" id="p-ip" value="${esc(n.ip)}"></div>
      <div class="field two"><div><label>${t('brand')}</label><input class="input" id="p-brand" value="${esc(n.brand)}"></div>
        <div><label>${t('model')}</label><input class="input" id="p-model" value="${esc(n.model)}"></div></div>
      <div class="field"><label>${t('extra')}</label><textarea class="input" id="p-extra" placeholder="${esc(t('extraPh'))}">${esc(n.extra)}</textarea></div>
      <div class="sub-h">${t('textStyle')}</div>
      <div class="row-line"><span>${t('fontSize')}</span>${segCtl('p-fs', [['s', t('fs_s')], ['m', t('fs_m')], ['l', t('fs_l')]], n.fs || 'm')}</div>
      ${tgl('p-frame', t('frameAll'), n.frame)}${tgl('p-framex', t('frameX'), n.frameX)}
      <div class="sub-h">${t('tagLabel')}</div>
      <div class="field"><input class="input" id="p-tag" value="${esc(n.tag == null ? '' : n.tag)}" placeholder="${esc(dt ? dt.t : t('tagPh'))}" maxlength="14"></div>
      <div class="chips">${chip('def', t('tagDefault'))}${chip('hide', t('tagHide'))}${TAG_PRESETS.map(p => chip(p.t, p.t, ' tagc', `--c:${p.c}`, p[LANG])).join('')}</div>
      <div class="field" style="margin-top:10px${n.tag === '' ? ';opacity:.4;pointer-events:none' : ''}">${colorPicker('p-tagc', n.tagColor || (dt ? dt.c : ''))}</div>
      <div class="sub-h">${t('connections')}</div>${connList(n)}`;
    const bind = (id, key) => {
      const el = $(id);
      el.addEventListener('focus', () => { _txt = false; });
      el.addEventListener('input', () => { touch(true); n[key] = el.value; renderCanvas(); bus.emit('save'); if (key === 'name' || key === 'ip') bus.emit('names'); });
      el.addEventListener('blur', () => { _txt = false; });
    };
    const ta = $('p-extra'), fitTa = () => { ta.style.height = 'auto'; ta.style.height = Math.min(200, Math.max(68, ta.scrollHeight + 2)) + 'px'; };
    ta.addEventListener('input', fitTa); fitTa();
    bind('p-name', 'name'); bind('p-ip', 'ip'); bind('p-brand', 'brand'); bind('p-model', 'model'); bind('p-extra', 'extra');
    const apply = () => { renderCanvas(); bus.emit('save'); };
    $('p-frame').onchange = e => { snapshot(); n.frame = e.target.checked; apply(); };
    $('p-framex').onchange = e => { snapshot(); n.frameX = e.target.checked; apply(); };
    $('p-fs').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; snapshot(); n.fs = b.dataset.v; apply(); renderSide(); };
    const tg = $('p-tag');
    tg.addEventListener('focus', () => { _txt = false; });
    tg.addEventListener('input', () => { touch(true); n.tag = tg.value === '' ? null : tg.value; apply(); });
    tg.addEventListener('change', () => { _txt = false; renderSide(); });
    side.querySelectorAll('[data-tag]').forEach(b => b.onclick = () => {
      snapshot(); const v = b.dataset.tag, p = TAG_PRESETS.find(x => x.t === v);
      if (v === 'def') { n.tag = null; n.tagColor = ''; } else if (v === 'hide') n.tag = ''; else if (n.tag === v) { n.tag = null; n.tagColor = ''; } else { n.tag = v; if (p) n.tagColor = p.c; }
      apply(); renderSide();
    });
    bindColor('p-tagc', (c, live) => { touch(live); n.tagColor = c; apply(); if (!live) renderSide(); });
    $('p-type').onchange = e => { snapshot(); n.type = e.target.value; bus.emit('doc'); renderSide(); };
    bindUnlinks();
    $('p-dup').onclick = duplicateSelection; $('p-del').onclick = deleteSelection;
    $('p-flow').onclick = () => { setTool('flow'); S.flowPick = n.id; renderCanvas(); updateHint(); };
  } else if (sn.length > 1) {
    let two = '';
    if (sn.length === 2) {
      const ex = S.doc.links.find(l => (l.a === sn[0].id && l.b === sn[1].id) || (l.a === sn[1].id && l.b === sn[0].id));
      two = ex ? `<button class="btn danger" id="p-unlink" data-unlink="${ex.id}">${t('unlink')}</button>` : `<button class="btn" id="p-connect">${t('connect')}</button>`;
    }
    /* 共同值：全部相同才回傳該值，否則 undefined（顯示「混合」） */
    const same = f => sn.every(n => f(n) === f(sn[0])) ? f(sn[0]) : undefined;
    const cFs = same(n => n.fs || 'm'), cFrame = same(n => !!n.frame), cFrameX = same(n => !!n.frameX);
    const cTag = same(n => n.tag == null ? 'def' : (n.tag === '' ? 'hide' : n.tag)), cTagC = same(n => n.tagColor || '');
    const mixed = `<span class="mixed">${t('mixed')}</span>`;
    const chip = (v, label, cls, style, title) => `<button type="button" class="chipb${cTag === v ? ' on' : ''}${cls || ''}" data-tag="${esc(v)}"${style ? ` style="${style}"` : ''} title="${esc(title || label)}">${esc(label)}</button>`;
    side.innerHTML = `<h2>${t('properties')}</h2><p class="muted">${t('multiSel', { n: sn.length })}</p>
      <div class="row-btns">${two}<button class="btn" id="p-dup">${t('duplicate')}</button><button class="btn danger" id="p-del">${t('delete')}</button></div>
      <div class="sub-h">${t('alignTitle')}</div>
      <div class="aligns">${ALIGN_TOOLS.map(a => `<button type="button" class="btn icon" data-al="${a[0]}" title="${esc(t(a[1]))}"${a[0].startsWith('d') && sn.length < 3 ? ' disabled' : ''}><svg class="ico" viewBox="0 0 24 24">${a[2]}</svg></button>`).join('')}</div>
      <p class="muted" style="margin-top:14px">${t('multiTip')}</p>
      <div class="sub-h">${t('textStyle')}</div>
      <div class="row-line"><span>${t('fontSize')}${cFs === undefined ? mixed : ''}</span>${segCtl('m-fs', [['s', t('fs_s')], ['m', t('fs_m')], ['l', t('fs_l')]], cFs)}</div>
      ${tgl('m-frame', t('frameAll') + (cFrame === undefined ? ' ' + t('mixed') : ''), cFrame)}${tgl('m-framex', t('frameX') + (cFrameX === undefined ? ' ' + t('mixed') : ''), cFrameX)}
      <div class="sub-h">${t('tagLabel')}${cTag === undefined ? mixed : ''}</div>
      <div class="field"><input class="input" id="m-tag" value="${esc(cTag && cTag !== 'def' && cTag !== 'hide' ? cTag : '')}" placeholder="${esc(t('tagPh'))}" maxlength="14"></div>
      <div class="chips">${chip('def', t('tagDefault'))}${chip('hide', t('tagHide'))}${TAG_PRESETS.map(p => chip(p.t, p.t, ' tagc', `--c:${p.c}`, p[LANG])).join('')}</div>
      <div class="field" style="margin-top:10px">${colorPicker('m-tagc', cTagC || '')}</div>`;
    const mapply = () => { renderCanvas(); bus.emit('save'); };
    side.querySelectorAll('[data-al]').forEach(b => b.onclick = () => alignNodes(sn, b.dataset.al));
    $('m-fs').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; snapshot(); sn.forEach(n => { n.fs = b.dataset.v; }); mapply(); renderSide(); };
    $('m-frame').onchange = e => { snapshot(); sn.forEach(n => { n.frame = e.target.checked; }); mapply(); };
    $('m-framex').onchange = e => { snapshot(); sn.forEach(n => { n.frameX = e.target.checked; }); mapply(); };
    const mt = $('m-tag');
    mt.addEventListener('focus', () => { _txt = false; });
    mt.addEventListener('input', () => { touch(true); sn.forEach(n => { n.tag = mt.value === '' ? null : mt.value; }); mapply(); });
    mt.addEventListener('change', () => { _txt = false; renderSide(); });
    side.querySelectorAll('[data-tag]').forEach(b => b.onclick = () => {
      snapshot(); const v = b.dataset.tag, p = TAG_PRESETS.find(x => x.t === v);
      sn.forEach(n => { if (v === 'def') { n.tag = null; n.tagColor = ''; } else if (v === 'hide') n.tag = ''; else if (n.tag === v) { n.tag = null; n.tagColor = ''; } else if (cTag === v) { n.tag = null; n.tagColor = ''; } else { n.tag = v; if (p) n.tagColor = p.c; } });
      mapply(); renderSide();
    });
    bindColor('m-tagc', (c, live) => { touch(live); sn.forEach(n => { n.tagColor = c; }); mapply(); if (!live) renderSide(); });
    $('p-dup').onclick = duplicateSelection; $('p-del').onclick = deleteSelection;
    if ($('p-connect')) $('p-connect').onclick = () => { const s = [...S.selNodes]; addLink(s[0], s[1]); S.selNodes = new Set(s); S.selLink = null; renderCanvas(); renderSide(); };
    bindUnlinks();
  } else if (S.selGroup) {
    const g = S.doc.groups.find(x => x.id === S.selGroup);
    if (!g) { S.selGroup = null; return renderSide(); }
    side.innerHTML = `<h2>${t('grpItem')}</h2>
      <div class="row-btns act"><button class="btn" id="p-gdup" title="Ctrl+C / V">${t('duplicate')}</button><button class="btn danger" id="p-del" title="Del">${t('delete')}</button></div>
      <div class="field"><label>${t('groupName')}</label><input class="input" id="p-gname" value="${esc(g.name)}"></div>
      ${tgl('p-gtitle', t('showTitle'), g.showTitle !== false)}
      <div class="sub-h">${t('color')}</div>
      <div class="field">${colorPicker('p-gcolor', g.color)}</div>
      <p class="muted">${t('grpHelp')}</p>
      `;
    const el = $('p-gname');
    el.addEventListener('focus', () => { _txt = false; });
    el.addEventListener('input', () => { touch(true); g.name = el.value; renderCanvas(); bus.emit('save'); });
    el.addEventListener('blur', () => { _txt = false; });
    $('p-gtitle').onchange = e => { snapshot(); g.showTitle = e.target.checked; renderCanvas(); bus.emit('save'); };
    bindColor('p-gcolor', (c, live) => { touch(live); g.color = c; renderCanvas(); bus.emit('save'); if (!live) renderSide(); });
    $('p-del').onclick = deleteSelection;
    $('p-gdup').onclick = () => { if (copySelection(true)) pasteClip(null); };
  } else if (S.selLink) {
    const l = S.doc.links.find(x => x.id === S.selLink), a = l && nodeById(l.a), b = l && nodeById(l.b);
    if (!l || !a || !b) { S.selLink = null; return renderSide(); }
        const full = h => h.replace('class="seg2"', 'class="seg2 full"');
    const pos = l.lpos || 50, posV = pos < 35 ? '20' : (pos > 65 ? '80' : '50');
    side.innerHTML = `<h2>${t('link')}</h2>
      <div class="row-btns act"><button class="btn danger" id="p-del" title="Del">${t('unlink')}</button></div>
      <p class="muted">${t('linkBetween')}${LANG === 'zh' ? '：' : ': '}<button type="button" class="nav-link" data-goto-node="${a.id}" data-tip="${esc(t('goto_node'))}">${esc(a.name || devName(a.type))}</button> ⇄ <button type="button" class="nav-link" data-goto-node="${b.id}" data-tip="${esc(t('goto_node'))}">${esc(b.name || devName(b.type))}</button></p>
      <div class="field"><label>${t('linkKind')}</label><select class="input" id="p-kind">${LINK_KINDS.map(k => `<option value="${k}"${k === (l.kind || 'eth') ? ' selected' : ''}>${t('lk_' + k)}</option>`).join('')}</select></div>
      <div class="seg2 full lk-tabs" role="tablist">${[['label', t('lk_tab_label')], ['ends', t('lk_tab_ends')], ['line', t('lk_tab_line')]].map(x => `<button type="button" role="tab" data-tab="${x[0]}" class="${_lkTab === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
      <div class="lk-pane" data-pane="label"${_lkTab === 'label' ? '' : ' hidden'}>
        <div class="field"><label>${t('label')}</label><input class="input" id="p-label" value="${esc(l.label || '')}"></div>
        <div class="field"><label>${t('lk_pos')}</label>${full(segCtl('p-lpos', [['20', t('lk_pos_a')], ['50', t('lk_pos_m')], ['80', t('lk_pos_b')]], posV))}</div>
        <div class="field"><label>${t('lk_size')}</label>${full(segCtl('p-lfs', [['s', t('fs_s')], ['m', t('fs_m')], ['l', t('fs_l')]], l.lfs || 'm'))}</div>
        ${tgl('p-lbg', t('lk_bg'), l.lbg)}
        <div class="field"><label>${t('lk_lcol')}</label>${colorPicker('p-lcol', l.lcol)}<div class="chips"><button type="button" class="chipb${l.lcol ? '' : ' on'}" id="p-lcolauto">${t('lk_auto')}</button></div></div>
      </div>
      <div class="lk-pane" data-pane="ends"${_lkTab === 'ends' ? '' : ' hidden'}>
        <div class="field two"><div><label>${t('lk_end_a')}</label><input class="input" id="p-ea" value="${esc(l.ea || '')}" placeholder="${esc(t('lk_end_ph'))}"><small class="muted end-n">${esc(a.name)}</small></div>
          <div><label>${t('lk_end_b')}</label><input class="input" id="p-eb" value="${esc(l.eb || '')}" placeholder="${esc(t('lk_end_ph'))}"><small class="muted end-n">${esc(b.name)}</small></div></div>
        <div class="field"><label>${t('lk_esize')}</label>${full(segCtl('p-efs', [['s', t('fs_s')], ['m', t('fs_m')], ['l', t('fs_l')]], l.efs || 'm'))}</div>
        ${tgl('p-ebg', t('lk_ebg'), l.ebg)}
        <div class="field"><label>${t('lk_ecol')}</label>${colorPicker('p-ecol', l.ecol)}<div class="chips"><button type="button" class="chipb${l.ecol ? '' : ' on'}" id="p-ecolauto">${t('lk_auto')}</button></div></div>
      </div>
      <div class="lk-pane" data-pane="line"${_lkTab === 'line' ? '' : ' hidden'}>
        <div class="field"><label>${t('lk_color')}</label>${colorPicker('p-lcolor', l.color)}<div class="chips"><button type="button" class="chipb${l.color ? '' : ' on'}" id="p-lauto">${t('lk_auto')}</button></div></div>
        <div class="field"><label>${t('lk_width')}</label>${full(segCtl('p-lw', [['s', t('lk_w_s')], ['m', t('lk_w_m')], ['l', t('lk_w_l')]], l.w || 'm'))}</div>
        <div class="field"><label>${t('lk_dash')}</label>${full(segCtl('p-ldash', [['auto', t('lk_d_auto')], ['solid', t('lk_d_solid')], ['dashed', t('lk_d_dashed')], ['dotted', t('lk_d_dotted')]], l.dash || 'auto'))}</div>
        <div class="field"><label>${t('lk_arrow')}</label>${full(segCtl('p-larrow', [['none', t('lk_a_none')], ['ab', '→'], ['ba', '←'], ['both', '⇄']], l.arrow || 'none'))}<small class="muted end-n">${esc(a.name)} → ${esc(b.name)}</small></div>
      </div>
      <div class="row-btns"><button class="btn" id="p-lreset">${t('lk_reset')}</button></div>
      `;
    side.querySelector('.lk-tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; _lkTab = b.dataset.tab; side.querySelectorAll('.lk-tabs button').forEach(x => x.classList.toggle('on', x === b)); side.querySelectorAll('.lk-pane').forEach(p => { p.hidden = p.dataset.pane !== _lkTab; }); };
    const chg = (fn, again) => { snapshot(); fn(); renderCanvas(); bus.emit('save'); if (again) renderSide(); };
    $('p-kind').onchange = e => chg(() => { l.kind = e.target.value; });
    const txt = (id, key) => { const el = $(id); el.addEventListener('focus', () => { _txt = false; }); el.addEventListener('input', () => { touch(true); l[key] = el.value; renderCanvas(); bus.emit('save'); }); el.addEventListener('blur', () => { _txt = false; }); };
    txt('p-label', 'label'); txt('p-ea', 'ea'); txt('p-eb', 'eb');
    const seg = (id, key, conv) => { $(id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; chg(() => { l[key] = conv ? conv(b.dataset.v) : b.dataset.v; }, true); }; };
    seg('p-efs', 'efs');
    $('p-ebg').onchange = e => chg(() => { l.ebg = e.target.checked; });
    bindColor('p-lcol', (c, live) => { touch(live); l.lcol = c; renderCanvas(); bus.emit('save'); if (!live) renderSide(); });
    bindColor('p-ecol', (c, live) => { touch(live); l.ecol = c; renderCanvas(); bus.emit('save'); if (!live) renderSide(); });
    $('p-lcolauto').onclick = () => chg(() => { l.lcol = ''; }, true);
    $('p-ecolauto').onclick = () => chg(() => { l.ecol = ''; }, true);
    seg('p-lfs', 'lfs'); seg('p-lpos', 'lpos', v => +v); seg('p-lw', 'w'); seg('p-ldash', 'dash'); seg('p-larrow', 'arrow');
    $('p-lbg').onchange = e => chg(() => { l.lbg = e.target.checked; });
    bindColor('p-lcolor', (c, live) => { touch(live); l.color = c; renderCanvas(); bus.emit('save'); if (!live) renderSide(); });
    $('p-lauto').onclick = () => chg(() => { l.color = ''; }, true);
    $('p-lreset').onclick = () => chg(() => { Object.assign(l, { color: '', w: 'm', dash: 'auto', arrow: 'none', lfs: 'm', lpos: 50, lbg: false, lcol: '', ecol: '', efs: 'm', ebg: false }); }, true);
    $('p-del').onclick = deleteSelection;  } else {
    side.innerHTML = `<h2>${t('properties')}</h2><p class="muted" style="white-space:pre-line">${t('selTip')}</p>
      <div class="kv"><div>${t('nodesCount')}</div><div>${S.doc.nodes.length}</div><div>${t('linksCount')}</div><div>${S.doc.links.length}</div><div>${t('flowsCount')}</div><div>${S.doc.flows.length}</div><div>${t('groupsCount')}</div><div>${(S.doc.groups || []).length}</div></div>
      <div class="sub-h">${t('quickTitle')}</div>
      <ol class="quick">${[1, 2, 3, 4, 5].map(i => `<li>${esc(t('q' + i))}</li>`).join('')}</ol>
      <div class="row-btns"><button class="btn danger" id="p-clear">${t('clearAll')}</button></div>`;
    $('p-clear').onclick = newDoc;
  }
}
let _lkTab = 'label';
function connList(n) {
  const ls = S.doc.links.filter(l => l.a === n.id || l.b === n.id);
  if (!ls.length) return `<p class="muted">${t('noConn')}</p>`;
  return ls.map(l => {
    const o = nodeById(l.a === n.id ? l.b : l.a);
    return `<div class="conn"><span class="conn-main"><button type="button" class="chip chip-go" data-goto-link="${l.id}" data-tip="${esc(t('goto_link'))}">${t('lk_' + (l.kind || 'eth'))}</button>${o ? `<button type="button" class="nav-link" data-goto-node="${o.id}" data-tip="${esc(t('goto_node'))}">${esc(o.name || devName(o.type))}</button>` : '?'}</span><button class="btn danger mini-d" data-unlink="${l.id}">${t('unlink')}</button></div>`;
  }).join('');
}
/* 屬性面板內的名稱／連線類型：點擊即導覽到該元件／連線並強調 */
side.addEventListener('click', e => {
  const g = e.target.closest && e.target.closest('[data-goto-node],[data-goto-link]'); if (!g) return;
  if (g.dataset.gotoNode) focusNode(g.dataset.gotoNode); else focusLink(g.dataset.gotoLink);
});
function bindUnlinks() {
  side.querySelectorAll('[data-unlink]').forEach(b => b.onclick = () => { removeLink(b.dataset.unlink); });
}
function renderStep() {
  const fl = S.doc.flows, total = fl.length;
  const i = ENG.cur ? ENG.cur.i : Math.max(0, Math.min(ENG.idx - 1, total - 1));
  const f = fl[i];
  const started = ENG.cur || ENG.idx > 0;
  let body = '';
  if (f && started) {
    const p = protoOf(f.proto), a = nodeById(f.from), b = nodeById(f.to), path = (ENG.cur && ENG.cur.path) || findPath(f.from, f.to);
    body = `<div class="step-no">${t('stepOf', { a: i + 1, b: total })}</div>
      <div class="step-title">${esc(f.info || protoLabel(p))}</div>
      <div><span class="badge" style="background:${p.color};${p.amber ? 'color:#0b2b86' : ''}">${esc(protoLabel(p))}</span></div>
      <div class="step-desc">${esc(a ? a.name : '?')} → ${esc(b ? b.name : '?')}</div>
      <div class="kv"><div>${t('protocol')}</div><div>${esc(protoLabel(p))}</div><div>${t('size')}</div><div>${f.size || 0} B</div>
      <div>${t('route')}</div><div class="route">${path ? path.map(id => `<b>${esc((nodeById(id) || {}).name)}</b>`).join('→') : t('noRoute')}</div></div>`;
    if (ENG.idx >= total && !ENG.cur) body += `<p class="muted">${t('finished')}</p>`;
  } else body = `<p class="muted">${t('notStarted')}</p>`;
  side.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><h2>${t('stepDetail')}</h2><button class="btn" id="p-back">${t('backEdit')}</button></div>${body}`;
  $('p-back').onclick = () => ENG.reset();
}
bus.on('sel', () => { renderCanvas(); renderSide(); });
bus.on('flows', () => { if (!ENG.active) renderSide(); });
/* 元件改名 / IP：即時同步封包流下拉選單（不影響正在輸入的欄位） */
bus.on('names', () => { if (!flowTable.contains(document.activeElement)) renderFlows(); });
/* 新增流量：展開面板、捲到新列並閃爍提示 */
bus.on('flowAdded', id => {
  $('app').classList.remove('flows-collapsed');
  requestAnimationFrame(() => {
    const tr = flowTable.querySelector(`tr[data-fid="${id}"]`); if (!tr) return;
    tr.scrollIntoView({ block: 'nearest' }); tr.classList.add('flash');
    setTimeout(() => tr.classList.remove('flash'), 1500);
  });
});

/* ---------- 引擎 UI ---------- */
function renderEngineUi() {
  $('btnPlay').innerHTML = (ENG.playing
    ? '<svg class="ico" viewBox="0 0 24 24" style="fill:currentColor;stroke:none;width:14px;height:14px"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
    : '<svg class="ico" viewBox="0 0 24 24" style="fill:currentColor;stroke:none;width:14px;height:14px"><path d="M7 4.5v15l12-7.5z"/></svg>') + `<span>${esc(ENG.playing ? t('pause') : t('play'))}</span>`;
  $('btnSpeed').textContent = ENG.speed + '×';
  updateRows();
  renderSide();
}
bus.on('engine', renderEngineUi);
$('btnPlay').onclick = () => ENG.toggle();
$('btnStep').onclick = () => ENG.step();
$('btnPrev').onclick = () => ENG.prev();
$('btnReset').onclick = () => ENG.reset();
$('btnSpeed').onclick = () => ENG.cycleSpeed();
$('btnAddFlow').onclick = () => {
  const ns = S.doc.nodes;
  if (ns.length < 2) { toast(t('needNodes')); return; }
  const sel = [...S.selNodes];
  addFlow(sel[0] || ns[0].id, sel[1] || ns[ns.length - 1].id, S.flowProto);
};
$('selProto').onchange = e => { S.flowProto = e.target.value; };
$('btnCollapse').onclick = () => $('app').classList.toggle('flows-collapsed');

/* ---------- 工具列 ---------- */
$('toolbar').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); });
$('btnUndo').onclick = undo; $('btnRedo').onclick = redo;
$('zIn').onclick = () => zoomAt(1.2); $('zOut').onclick = () => zoomAt(1 / 1.2); $('zFit').onclick = fitView;
function updateHistBtns() { $('btnUndo').disabled = !hist.length; $('btnRedo').disabled = !fut.length; }
bus.on('hist', updateHistBtns);
bus.on('fit', fitView);

/* ---------- 資料變更 → 重繪 ---------- */
bus.on('doc', a => { renderCanvas(); if (!(a && a.move)) { saveLocal(); } });
bus.on('save', saveLocal);
bus.on('flows', () => { saveLocal(); renderFlows(); renderCanvas(); });

/* ---------- 範例選單（分類） ---------- */
function renderExamplesMenu() {
  $('menuEx').innerHTML = EXAMPLE_CATS.map(c => `<div class="m-cat">${t('ex_c_' + c.id)}</div>` +
    c.items.map(k => `<button type="button" data-ex="${k}">${esc(t('ex_' + k))}</button>`).join('')).join('');
}
$('btnBlank').onclick = () => newDoc();

/* ---------- 選單 / 檔案 ---------- */
function closeMenus() { document.querySelectorAll('.menu.open').forEach(m => m.classList.remove('open')); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-menu]');
  const was = b && $(b.dataset.menu).classList.contains('open');
  closeMenus();
  if (b && !was) $(b.dataset.menu).classList.add('open');
});
$('menuEx').addEventListener('click', e => {
  const b = e.target.closest('[data-ex]'); if (!b) return;
  if (b.dataset.ex === 'blank') return newDoc();
  replaceDoc(normalizeDoc(exampleDoc(b.dataset.ex)));
});
$('menuExp').addEventListener('click', e => {
  const b = e.target.closest('[data-exp]'); if (!b) return;
  ({ json: exportJSON, png: () => openExportDialog('png'), svg: () => openExportDialog('svg'), link: copyShareLink })[b.dataset.exp]();
});
function newDoc() {
  if (!S.doc.nodes.length && !(S.doc.groups || []).length) return;
  replaceDoc(normalizeDoc({ nodes: [], links: [], flows: [], groups: [] }));
  toast(t('cleared'));
}
$('btnImport').onclick = () => $('fileIn').click();
$('fileIn').onchange = e => { if (e.target.files[0]) importFile(e.target.files[0]); e.target.value = ''; };
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => { if (e.target.closest && e.target.closest('#canvasWrap')) return; e.preventDefault(); if (e.dataTransfer.files[0]) importFile(e.dataTransfer.files[0]); });

/* ---------- 主題 / 語言 / 說明 ---------- */
function setTheme(th) {
  document.documentElement.dataset.theme = th;
  try { localStorage.setItem('nas.theme', th); } catch (e) {}
}
$('themeSeg').addEventListener('click', e => { const b = e.target.closest('[data-theme-set]'); if (b) themeSwitch(b.dataset.themeSet, e); });
function setLang(l) {
  LANG = l; try { localStorage.setItem('nas.lang', l); } catch (e) {}
  $('selLang').value = l;
  applyI18n(); renderPalette(); renderLegend(); renderExamplesMenu(); renderFlows(); renderSide(); renderEngineUi(); updateHint();
}
$('selLang').onchange = e => setLang(e.target.value);
function showHelp() {
  const m = $('modal');
  m.innerHTML = `<div class="box"><h3>${t('shortcuts')}</h3><table>${t('sc').map(r => `<tr><td><kbd>${esc(r[0])}</kbd></td><td>${esc(r[1])}</td></tr>`).join('')}</table>
    <div class="row-btns"><button class="btn primary" id="mClose">${t('close')}</button></div></div>`;
  m.hidden = false;
  $('mClose').onclick = () => { m.hidden = true; };
  m.onclick = e => { if (e.target === m) m.hidden = true; };
}
$('btnHelp').onclick = showHelp;

/* ---------- 快捷鍵 ---------- */
document.addEventListener('keydown', e => {
  const tg = e.target;
  if (tg.matches && tg.matches('input,select,textarea')) { if (e.key === 'Escape') tg.blur(); return; }
  const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if (ctrl && k === 'y') { e.preventDefault(); redo(); }
  else if (ctrl && k === 'd') { e.preventDefault(); duplicateSelection(); }
  else if (ctrl && k === 'a') { e.preventDefault(); S.selNodes = new Set(S.doc.nodes.map(n => n.id)); S.selLink = null; S.selGroup = null; bus.emit('sel'); }
  else if (k.startsWith('arrow') && (S.selNodes.size || S.selGroup)) {
    e.preventDefault();
    const st = e.shiftKey ? 50 : 10, dx = k === 'arrowleft' ? -st : k === 'arrowright' ? st : 0, dy = k === 'arrowup' ? -st : k === 'arrowdown' ? st : 0;
    snapshot();
    if (S.selGroup) {
      const g = S.doc.groups.find(x => x.id === S.selGroup);
      if (g) { S.doc.nodes.forEach(n => { if (n.x >= g.x && n.x <= g.x + g.w && n.y >= g.y && n.y <= g.y + g.h) { n.x += dx; n.y += dy; } }); g.x += dx; g.y += dy; }
    } else S.doc.nodes.forEach(n => { if (S.selNodes.has(n.id)) { n.x += dx; n.y += dy; } });
    bus.emit('doc');
  }
  else if (k === 'delete' || k === 'backspace') { e.preventDefault(); deleteSelection(); }
  else if (k === 'escape') { if (!$('modal').hidden) $('modal').hidden = true; else setTool('select'); }
  else if (ctrl) return;
  else if (k === 'v') setTool('select');
  else if (k === 'h') setTool('pan');
  else if (k === 'c') setTool('link');
  else if (k === 'f') setTool('flow');
  else if (k === 'g') setTool('group');
  else if (k === ' ') { e.preventDefault(); ENG.toggle(); }
  else if (k === 's') ENG.step();
});

/* ---------- 封包流面板：拖曳調整高度（記住設定） ---------- */
(function () {
  const h = $('flowResize'), app = $('app');
  try { const v = localStorage.getItem('nas.flowH'); if (v) app.style.setProperty('--flow-h', v + 'px'); if (localStorage.getItem('nas.flowCollapsed') === '1') app.classList.add('flows-collapsed'); } catch (e) {}
  let sy = 0, sh = 0, on = false;
  h.addEventListener('pointerdown', e => { on = true; sy = e.clientY; sh = $('flows').offsetHeight; try { h.setPointerCapture(e.pointerId); } catch (err) {} h.classList.add('drag'); e.preventDefault(); });
  h.addEventListener('pointermove', e => {
    if (!on) return;
    const v = Math.round(Math.max(130, Math.min(window.innerHeight * 0.7, sh + (sy - e.clientY))));
    app.style.setProperty('--flow-h', v + 'px');
  });
  const end = () => { if (!on) return; on = false; h.classList.remove('drag'); try { localStorage.setItem('nas.flowH', parseInt(app.style.getPropertyValue('--flow-h'))); } catch (e) {} };
  h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  h.addEventListener('dblclick', () => { app.style.removeProperty('--flow-h'); try { localStorage.removeItem('nas.flowH'); } catch (e) {} });
})();
$('btnCollapse').addEventListener('click', () => { try { localStorage.setItem('nas.flowCollapsed', $('app').classList.contains('flows-collapsed') ? '1' : '0'); } catch (e) {} });

/* ---------- 初始化 ---------- */
async function init() {
  try { const th = localStorage.getItem('nas.theme'); if (th) document.documentElement.dataset.theme = th; } catch (e) {}
  initStage();
  $('selLang').value = LANG;
  applyI18n(); renderPalette(); renderLegend(); renderExamplesMenu();
  S.doc = loadLocal() || normalizeDoc(exampleDoc('web'));
  renderCanvas(); renderFlows(); renderSide(); renderEngineUi(); updateHistBtns(); setTool('select');
  fitView();
  requestAnimationFrame(fitView);
  /* 版面尺寸變動（含拖曳面板高度）時，若使用者尚未調整過視圖，就維持符合畫面 */
  let userMoved = false;
  stage.addEventListener('wheel', () => { userMoved = true; }, { passive: true });
  stage.addEventListener('pointerdown', e => { if (S.tool === 'pan' || e.button === 1) userMoved = true; });
  ['zIn', 'zOut'].forEach(id => $(id).addEventListener('click', () => { userMoved = true; }));
  $('zFit').addEventListener('click', () => { userMoved = false; });
  bus.on('fit', () => { userMoved = false; });
  if (window.ResizeObserver) new ResizeObserver(() => { if (!userMoved) fitView(); }).observe(stage);
  await loadFromHash();
}
init();

