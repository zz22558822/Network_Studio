/* 匯出 / 匯入 / 分享連結 */
function download(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
/* 預設檔名：network-diagram-年月日-時分秒 */
function expStamp() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return 'network-diagram-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}
function docPayload() {
  return { app: 'network-studio', version: 1, theme: document.documentElement.dataset.theme, exportedAt: new Date().toISOString(), diagram: S.doc };
}
function exportJSON() {
  download(expStamp() + '.json', new Blob([JSON.stringify(docPayload(), null, 2)], { type: 'application/json' }));
}
function importText(text) {
  try { replaceDoc(normalizeDoc(JSON.parse(text))); toast(t('imported')); }
  catch (e) { toast(t('importFail')); }
}
function importFile(file) {
  const r = new FileReader();
  r.onload = () => importText(String(r.result));
  r.readAsText(file);
}

/* ---- SVG / PNG（含匯出選項對話框）---- */
const EXP_DEF = { grid: true, bg: 'solid', expand: false, pad: 120, theme: 'cur', scale: 2, name: 'network-diagram' };
function expOpts() {
  let o; try { o = Object.assign({}, EXP_DEF, JSON.parse(localStorage.getItem('nas.exp') || '{}')); } catch (e) { o = Object.assign({}, EXP_DEF); }
  o.name = expStamp(); return o;
}
function buildSvg(o) {
  o = Object.assign({}, EXP_DEF, o || {});
  const ns = S.doc.nodes, gs = S.doc.groups || [];
  const X0 = [-200], X1 = [200], Y0 = [-150], Y1 = [150];
  if (ns.length || gs.length) { X0.length = X1.length = Y0.length = Y1.length = 0; }
  ns.forEach(n => { X0.push(n.x - 110); X1.push(n.x + 110); Y0.push(n.y - 90); Y1.push(n.y + 130 + (n.extra ? n.extra.split('\n').length * 14 : 0)); });
  gs.forEach(g => { X0.push(g.x - 20); X1.push(g.x + g.w + 20); Y0.push(g.y - 20); Y1.push(g.y + g.h + 20); });
  const ex = o.expand ? Math.max(0, +o.pad || 0) : 0;
  const x0 = Math.min(...X0) - ex, x1 = Math.max(...X1) + ex, y0 = Math.min(...Y0) - ex, y1 = Math.max(...Y1) + ex;
  const W = x1 - x0, H = y1 - y0;
  /* 配色：可指定淺色 / 深色（暫時切換主題讀取變數後還原） */
  const root = document.documentElement, curTheme = root.dataset.theme;
  if (o.theme === 'light' || o.theme === 'dark') root.dataset.theme = o.theme;
  const cs = getComputedStyle(root);
  const vars = STAGE_VARS.map(v => `${v}:${cs.getPropertyValue(v).trim()}`).join(';');
  const canvasBg = cs.getPropertyValue('--canvas').trim();
  root.dataset.theme = curTheme;
  /* 匯出時暫時取消選取，讓所有群組／連線都以一般樣式畫在原本的圖層 */
  const keep = { n: S.selNodes, l: S.selLink, g: S.selGroup };
  S.selNodes = new Set(); S.selLink = null; S.selGroup = null; renderCanvas();
  const c = stage.cloneNode(true);
  S.selNodes = keep.n; S.selLink = keep.l; S.selGroup = keep.g; renderCanvas();
  c.querySelectorAll('.sel-box,.port,.hit,.link-hit,.g-hit,.gh,.link-x').forEach(e => e.remove());
  c.querySelectorAll('.node').forEach(e => e.classList.remove('sel', 'pick', 'on'));
  c.querySelectorAll('.group').forEach(e => e.classList.remove('sel'));
  c.querySelectorAll('.link').forEach(e => e.classList.remove('sel'));
  ['gLanes', 'gPulse', 'gPack', 'gTop', 'gUi'].forEach(id => { const e = c.querySelector('#' + id); if (e) e.innerHTML = ''; });
  const vp = c.querySelector('#vp'); vp.removeAttribute('transform');
  const gr = c.querySelector('#gridRect');
  if (o.grid) { gr.setAttribute('x', x0); gr.setAttribute('y', y0); gr.setAttribute('width', W); gr.setAttribute('height', H); } else gr.remove();
  const st = c.querySelector('style');
  st.textContent = `svg.stage{${vars};background:${o.bg === 'transparent' ? 'none' : canvasBg}}` + STAGE_CSS;
  c.removeAttribute('id'); c.removeAttribute('style');
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  c.setAttribute('lang', LANG === 'zh' ? 'zh-Hant' : 'en');
  c.setAttribute('viewBox', `${x0} ${y0} ${W} ${H}`);
  c.setAttribute('width', W); c.setAttribute('height', H);
  return { svg: new XMLSerializer().serializeToString(c), W, H, canvasBg };
}
const MAX_PX = 16000;
function exportSVG(o) {
  o = o || expOpts();
  download((o.name || expStamp()) + '.svg', new Blob([buildSvg(o).svg], { type: 'image/svg+xml' }));
}
function exportPNG(o) {
  o = o || expOpts();
  const { svg, W, H, canvasBg } = buildSvg(o), sc = Math.min(+o.scale || 2, MAX_PX / Math.max(W, H));
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas'); cv.width = Math.round(W * sc); cv.height = Math.round(H * sc);
    const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0, cv.width, cv.height);
    cv.toBlob(b => download((o.name || expStamp()) + '.png', b), 'image/png');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function openExportDialog(kind) {
  const o = expOpts(), m = document.getElementById('modal'), png = kind === 'png';
  const x = '<svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  m.innerHTML = `<div class="box exp-box" role="dialog" aria-modal="true">
    <div class="exp-head"><h3>${esc(t(png ? 'exp_png' : 'exp_svg'))}</h3><button type="button" class="btn icon" id="e-x" aria-label="${esc(t('close'))}" data-tip="${esc(t('close'))}">${x}</button></div>
    <div class="exp-body">
      <div class="exp-prev-wrap"><div class="exp-prev" id="e-prev"><img alt="" id="e-img"></div><div class="exp-prev-f"><span>${t('expPreview')}</span><span id="e-size"></span></div></div>
      <div class="exp-form">
        <div class="exp-sec">${t('expSecLook')}</div>
        <div class="row-line"><span>${t('expTheme')}</span>${segCtl('e-theme', [['cur', t('th_cur')], ['light', t('th_light')], ['dark', t('th_dark')]], o.theme)}</div>
        <div class="row-line"><span>${t('expBg')}</span>${segCtl('e-bg', [['solid', t('bg_solid')], ['transparent', t('bg_transparent')]], o.bg)}</div>
        ${tgl('e-grid', t('expGrid'), o.grid)}
        <div class="exp-sec">${t('expSecRange')}</div>
        ${tgl('e-expand', t('expExpand'), o.expand)}
        <div class="row-line" id="e-padrow"><span>${t('expPad')}</span><span class="nstep"><button type="button" data-ns="-20" aria-label="-">−</button><input id="e-pad" type="number" min="0" max="2000" step="20" value="${o.pad}"><button type="button" data-ns="20" aria-label="+">+</button></span></div>
        <div class="exp-sec">${t('expSecOut')}</div>
        ${png ? `<div class="row-line"><span>${t('expRes')}</span>${segCtl('e-scale', [['1', '1×'], ['2', '2×'], ['3', '3×'], ['4', '4×']], String(o.scale))}</div>` : ''}
        <div class="row-line"><span>${t('expName')}</span><input class="input name-in" id="e-name" value="${esc(o.name)}" maxlength="60"></div>
      </div>
    </div>
    <div class="exp-foot"><button class="btn" id="e-cancel">${t('expCancel')}</button><button class="btn primary" id="e-go">${t('doExport')}</button></div></div>`;
  m.hidden = false;
  const $e = id => document.getElementById(id);
  const read = () => {
    const g = id => { const b = $e(id); const on = b && b.querySelector('.on'); return on ? on.dataset.v : undefined; };
    return { theme: g('e-theme') || o.theme, bg: g('e-bg') || o.bg, grid: $e('e-grid').checked, expand: $e('e-expand').checked,
      pad: Math.max(0, Math.min(2000, parseInt($e('e-pad').value, 10) || 0)), scale: +(g('e-scale') || o.scale), name: ($e('e-name').value || '').trim().replace(/[\\/:*?"<>|]/g, '_') || expStamp() };
  };
  /* 預覽：先在背景解碼新圖，完成後才換上，避免空白閃爍；連續調整以計時器合併 */
  let seq = 0, tm = 0;
  const draw = () => {
    tm = 0;
    const v = read(), pad = $e('e-padrow'), b = buildSvg(v), my = ++seq;
    pad.classList.toggle('off', !v.expand);
    $e('e-pad').disabled = !v.expand; pad.querySelectorAll('button').forEach(bt => bt.disabled = !v.expand);
    $e('e-prev').classList.toggle('checker', v.bg === 'transparent');
    const sc = png ? Math.min(v.scale, MAX_PX / Math.max(b.W, b.H)) : 1;
    $e('e-size').textContent = png ? t('expSize', { w: Math.round(b.W * sc), h: Math.round(b.H * sc) }) + (sc < v.scale ? ' · ' + t('expCapped') : '') : t('expSize', { w: Math.round(b.W), h: Math.round(b.H) });
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(b.svg), im = new Image();
    const put = () => { if (my === seq && $e('e-img')) $e('e-img').src = url; };
    im.onload = put; im.onerror = put; im.src = url;
  };
  const refresh = (now) => { if (now) { clearTimeout(tm); draw(); } else { clearTimeout(tm); tm = setTimeout(draw, 40); } };
  m.querySelectorAll('.seg2').forEach(sg => sg.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; sg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); refresh(true); }));
  m.querySelectorAll('[data-ns]').forEach(b => b.onclick = () => { const i = $e('e-pad'); i.value = Math.max(0, Math.min(2000, (parseInt(i.value, 10) || 0) + (+b.dataset.ns))); refresh(); });
  $e('e-pad').addEventListener('input', () => refresh());
  m.querySelectorAll('input[type=checkbox]').forEach(i => i.addEventListener('change', () => refresh(true)));
  refresh(true);
  const close = () => { clearTimeout(tm); seq++; m.hidden = true; m.onclick = null; };
  $e('e-cancel').onclick = close; $e('e-x').onclick = close; m.onclick = e => { if (e.target === m) close(); };
  $e('e-go').onclick = () => { const v = read(); try { localStorage.setItem('nas.exp', JSON.stringify(Object.assign({}, v, { name: undefined }))); } catch (e) { } close(); (png ? exportPNG : exportSVG)(v); };
}/* ---- 分享連結（deflate + base64url，放在 #d= 之後）---- */
function b64u(buf) { let s = ''; new Uint8Array(buf).forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function pipeStr(bytes, stream) {
  const r = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(r).arrayBuffer());
}
async function encodeShare() {
  const raw = new TextEncoder().encode(JSON.stringify(S.doc));
  if (window.CompressionStream) return 'z' + b64u(await pipeStr(raw, new CompressionStream('deflate-raw')));
  return 'r' + b64u(raw);
}
async function decodeShare(s) {
  const bytes = unb64u(s.slice(1));
  const raw = s[0] === 'z' ? await pipeStr(bytes, new DecompressionStream('deflate-raw')) : bytes;
  return JSON.parse(new TextDecoder().decode(raw));
}
async function copyShareLink() {
  const url = location.href.split('#')[0] + '#d=' + await encodeShare();
  try { await navigator.clipboard.writeText(url); toast(t('linkCopied')); }
  catch (e) { window.prompt(t('linkPrompt'), url); }
}
async function loadFromHash() {
  const m = location.hash.match(/^#d=(.+)$/);
  if (!m) return false;
  try { replaceDoc(normalizeDoc(await decodeShare(m[1]))); history.replaceState(null, '', location.pathname + location.search); return true; }
  catch (e) { toast(t('importFail')); return false; }
}

