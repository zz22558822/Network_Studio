/* 介面強化：提示氣泡、可調整／可隱藏面板、淺深色切換動畫、快速指令、快速鍵說明 */

/* ---------- 提示氣泡（取代瀏覽器原生 title）---------- */
const tipEl = document.createElement('div');
tipEl.id = 'tip'; tipEl.hidden = true; tipEl.setAttribute('role', 'tooltip');
document.body.appendChild(tipEl);
let _tipT = 0, _tipFor = null, _px = 0, _py = 0;
function tipHide() { clearTimeout(_tipT); tipEl.hidden = true; _tipFor = null; }
function tipShow(el) {
  const text = el.dataset.tip; if (!text) return;
  tipEl.textContent = text; tipEl.hidden = false;
  const r = tipEl.getBoundingClientRect(), svg = el instanceof SVGElement;
  let x, y;
  if (svg) { x = _px - r.width / 2; y = _py + 20; }
  else { const b = el.getBoundingClientRect(); x = b.left + b.width / 2 - r.width / 2; y = b.bottom + 8; if (y + r.height > innerHeight - 6) y = b.top - r.height - 8; }
  if (svg && y + r.height > innerHeight - 6) y = _py - r.height - 14;
  tipEl.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 6)) + 'px';
  tipEl.style.top = Math.max(6, y) + 'px';
}
document.addEventListener('pointermove', e => { _px = e.clientX; _py = e.clientY; }, true);
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch' || e.buttons) return;
  _px = e.clientX; _py = e.clientY;
  const el = e.target.closest && e.target.closest('[data-tip],[title]');
  if (!el) { if (_tipFor) tipHide(); return; }
  if (el.hasAttribute('title')) {
    const ti = el.getAttribute('title');
    if (ti) el.dataset.tip = ti;
    if (ti && !el.getAttribute('aria-label') && !(el.textContent || '').trim()) el.setAttribute('aria-label', ti);
    el.removeAttribute('title');
  }
  if (el === _tipFor) return;
  tipHide(); _tipFor = el;
  _tipT = setTimeout(() => { if (_tipFor === el && document.contains(el)) tipShow(el); }, 420);
});
document.addEventListener('pointerout', e => { if (_tipFor && !(e.relatedTarget && _tipFor.contains(e.relatedTarget))) tipHide(); });
['pointerdown', 'wheel', 'keydown', 'dragstart', 'scroll'].forEach(ev => document.addEventListener(ev, tipHide, true));

/* 為沒有說明的控制項補上提示（語言切換後會重新套用） */
const TIP_MAP = [
  ['#palSearch', 'tip_palSearch'], ['#btnImport', 'tip_importBtn'], ['[data-menu=menuEx]', 'tip_examples'], ['[data-menu=menuExp]', 'tip_export'], ['#selLang', 'tip_lang'],
  ['#btnPlay', 'tip_play'], ['#btnStep', 'tip_step'], ['#btnAddFlow', 'tip_addFlow'], ['#btnBlank', 'tip_blank'],
  ['[data-theme-set=light]', 'th_light'], ['[data-theme-set=dark]', 'th_dark'], ['#legend', 'tip_legend'],
  ['#p-name', 'tip_name'], ['#p-ip', 'tip_ip'], ['#p-brand', 'tip_brand'], ['#p-model', 'tip_model'], ['#p-extra', 'tip_extra'], ['#p-tag', 'tip_tag'], ['#m-tag', 'tip_tag'],
  ['#p-type', 'tip_type'], ['#p-kind', 'tip_kind'], ['#p-label', 'tip_label'], ['#p-gname', 'tip_gname'],
  ['#flowTable select[data-f=from]', 'tip_from'], ['#flowTable select[data-f=to]', 'tip_to'], ['#flowTable select[data-f=proto]', 'tip_proto'],
  ['#flowTable input[data-f=info]', 'tip_info'], ['#flowTable .stepper', 'tip_size'], ['#flowTable [data-seek]', 'tip_seek'], ['#side .conn [data-unlink]', 'tip_unlink']
];
let _tipQ = 0;
function tipFill() {
  _tipQ = 0;
  TIP_MAP.forEach(([sel, key]) => document.querySelectorAll(sel).forEach(el => { el.dataset.tip = t(key); el.removeAttribute('title'); }));
  document.querySelectorAll('#legend span').forEach((sp, i) => { if (PROTOS[i]) { sp.dataset.tip = PROTOS[i].id + ' — ' + t('pd_' + PROTOS[i].id); } });
  document.querySelectorAll('#flowTable select[data-f=proto]').forEach(s => { s.dataset.tip = t('tip_proto') + '：' + t('pd_' + s.value); });
}
function tipSoon() { if (!_tipQ) _tipQ = requestAnimationFrame(tipFill); }
['side', 'flows', 'palList', 'legend'].forEach(id => { const el = document.getElementById(id); if (el) new MutationObserver(tipSoon).observe(el, { childList: true, subtree: true }); });
(function () {
  const _sl = setLang; setLang = function (l) { _sl(l); tipFill(); applyPanelUi(); };
  tipFill();
})();

/* ---------- 面板：可調整寬度、可隱藏 ---------- */
const PANEL = { pw: 0, sw: 0, pc: false, sc: false };
try { Object.assign(PANEL, JSON.parse(localStorage.getItem('nas.panels') || '{}')); } catch (e) { }
const appEl = document.getElementById('app');
function savePanels() { try { localStorage.setItem('nas.panels', JSON.stringify(PANEL)); } catch (e) { } }
function applyPanelUi() {
  const pv = PANEL.pc ? '0px' : (PANEL.pw ? PANEL.pw + 'px' : palDefault()), sv = PANEL.sc ? '0px' : (PANEL.sw ? PANEL.sw + 'px' : '');
  pv ? appEl.style.setProperty('--pal-w', pv) : appEl.style.removeProperty('--pal-w');
  sv ? appEl.style.setProperty('--side-w', sv) : appEl.style.removeProperty('--side-w');
  appEl.classList.toggle('pal-collapsed', PANEL.pc); appEl.classList.toggle('side-collapsed', PANEL.sc);
  const pr = document.getElementById('palette'), sr = document.getElementById('side');
  pr.inert = PANEL.pc;
  peekUpdate();
  setTimeout(() => { try { window.dispatchEvent(new Event('resize')); } catch (e) { } }, 260);
}
function togglePal(v) { PANEL.pc = v === undefined ? !PANEL.pc : v; savePanels(); applyPanelUi(); }
function toggleSide(v) { PANEL.sc = v === undefined ? !PANEL.sc : v; savePanels(); applyPanelUi(); }
document.getElementById('btnTogPal').onclick = () => togglePal();
document.getElementById('btnTogSide').onclick = () => toggleSide();

/* 屬性面板隱藏時：選到東西就從右側浮出，取消選取就縮回去 */
const sideEl = document.getElementById('side'), cvEl = document.getElementById('canvasWrap');
let _peekOn = false;
function hasSel() { return !!(S.selNodes.size || S.selLink || S.selGroup); }
const peekH = document.createElement('div');
peekH.className = 'peek-resize'; peekH.hidden = true; peekH.dataset.tip = t('resizeTip');
appEl.appendChild(peekH);
function peekPlace() {
  /* 位置以頂列右緣與畫布上下緣為準（不受欄寬動畫影響），避免面板先跑到中間再回右側 */
  const tb = document.querySelector('.topbar').getBoundingClientRect(), r = cvEl.getBoundingClientRect();
  const w = Math.min(PANEL.sw || 320, innerWidth - 24), rr = Math.max(6, Math.round(innerWidth - tb.right));
  sideEl.style.setProperty('--peek-t', Math.round(r.top) + 'px');
  sideEl.style.setProperty('--peek-h', Math.round(r.height) + 'px');
  sideEl.style.setProperty('--peek-r', rr + 'px');
  sideEl.style.setProperty('--peek-w', w + 'px');
  peekH.style.top = Math.round(r.top) + 'px'; peekH.style.height = Math.round(r.height) + 'px';
  peekH.style.left = (innerWidth - rr - w - 5) + 'px';
}
(function () {
  let on = false, sx = 0, sw = 0;
  peekH.addEventListener('pointerdown', e => { on = true; sx = e.clientX; sw = Math.min(PANEL.sw || 320, innerWidth - 24); sideEl.classList.add('resizing'); peekH.classList.add('drag'); try { peekH.setPointerCapture(e.pointerId); } catch (err) { } e.preventDefault(); });
  peekH.addEventListener('pointermove', e => { if (!on) return; PANEL.sw = Math.round(Math.max(220, Math.min(640, innerWidth - 80, sw + sx - e.clientX))); peekPlace(); });
  const end = () => { if (!on) return; on = false; sideEl.classList.remove('resizing'); peekH.classList.remove('drag'); savePanels(); };
  peekH.addEventListener('pointerup', end); peekH.addEventListener('pointercancel', end);
  peekH.addEventListener('dblclick', () => { PANEL.sw = 0; savePanels(); peekPlace(); });
})();function peekUpdate() {
  const on = PANEL.sc && hasSel();
  if (PANEL.sc) peekPlace();
  _peekOn = on;
  appEl.classList.toggle('side-peek', on);
  peekH.hidden = !on;
  viewUi();
  sideEl.inert = PANEL.sc && !on;
}
bus.on('sel', peekUpdate);
bus.on('doc', () => { if (_peekOn && !hasSel()) peekUpdate(); });
addEventListener('resize', () => { if (PANEL.sc) peekPlace(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && _peekOn && !(e.target.matches && e.target.matches('input,textarea,select')) && $('modal').hidden) { S.selNodes = new Set(); S.selLink = null; S.selGroup = null; bus.emit('sel'); } });

/* 頂部「檢視」按鈕組：元件庫／屬性／封包流 */
function viewUi() {
  const fl = appEl.classList.contains('flows-collapsed');
  const set = (id, on, tip, peek) => { const b = document.getElementById(id); b.classList.toggle('on', on); b.classList.toggle('peek', !!peek); b.setAttribute('aria-pressed', String(on)); b.dataset.tip = tip; b.setAttribute('aria-label', tip); };
  set('btnTogPal', !PANEL.pc, t(PANEL.pc ? 'tog_pal_off' : 'tog_pal_on'));
  set('btnTogSide', !PANEL.sc, t(PANEL.sc ? 'tog_side_off' : 'tog_side_on'), PANEL.sc && _peekOn);
  set('btnTogFlow', !fl, t(fl ? 'tog_flow_off' : 'tog_flow_on'));
  document.querySelectorAll('.panel-resize,.peek-resize').forEach(h => { h.dataset.tip = t('resizeTip'); });
  document.getElementById('flowResize').dataset.tip = t('flowResizeTip');
  const cb = document.getElementById('btnCollapse'); cb.dataset.tip = t('collapse'); cb.removeAttribute('title'); cb.setAttribute('aria-label', t('collapse'));
}
document.getElementById('btnTogFlow').onclick = () => document.getElementById('btnCollapse').click();
new MutationObserver(() => viewUi()).observe(appEl, { attributes: true, attributeFilter: ['class'] });
(function () { const _sl = setLang; setLang = function (l) { _sl(l); viewUi(); }; })();
/* 元件庫：卡片固定大小，寬度只會停在「1～4 欄」這幾個臨界點，到了才換行 */
const PAL_TILE = 84, PAL_GAP = 8, PAL_COLS = [1, 2, 3, 4];
let _palExtra = 0;
function palExtra() {
  /* 面板寬度 - 卡片區可用寬度（內距、邊框、捲軸預留）。只在面板展開時量測並快取 */
  const pl = document.getElementById('palList'), pa = document.getElementById('palette');
  if (!PANEL.pc && pa.getBoundingClientRect().width > 80) {
    const cs = getComputedStyle(pl), inner = pl.clientWidth - parseFloat(cs.paddingRight) - parseFloat(cs.paddingLeft);
    if (inner > 20) _palExtra = pa.getBoundingClientRect().width - inner;
  }
  return _palExtra;
}
function palWidthFor(n) { const ex = palExtra(); return ex ? Math.round(ex + n * PAL_TILE + (n - 1) * PAL_GAP) : 0; }
/* 預設寬度 = 與拖曳吸附完全相同的算法（依視窗寬度取 3／2／1 欄），不再用固定像素，避免與拖曳後的寬度落差 */
function palDefault() {
  const n = innerWidth > 1280 ? 3 : (innerWidth > 1000 ? 2 : 1), w = palWidthFor(n);
  return w ? w + 'px' : '';
}function palSnap(w) {
  let best = PAL_COLS[0], bd = 1e9;
  PAL_COLS.forEach(n => { const d = Math.abs(palWidthFor(n) - w); if (d < bd) { bd = d; best = n; } });
  if (!palWidthFor(best)) return w;
  return palWidthFor(best);
}
function makeResizer(panel, side, key, min, max, snap) {
  const h = document.createElement('div');
  h.className = 'panel-resize ' + side; h.setAttribute('data-tip', t('resizeTip'));
  h.style.gridArea = panel.id === 'palette' ? 'pal' : 'side';
  appEl.appendChild(h);
  let sx = 0, sw = 0, on = false;
  h.addEventListener('pointerdown', e => {
    on = true; sx = e.clientX; sw = panel.getBoundingClientRect().width; appEl.classList.add('dragging'); h.classList.add('drag');
    try { h.setPointerCapture(e.pointerId); } catch (err) { } e.preventDefault();
  });
  h.addEventListener('pointermove', e => {
    if (!on) return;
    const d = (e.clientX - sx) * (side === 'right' ? 1 : -1);
    let w = Math.round(Math.max(min, Math.min(max, sw + d)));
    if (snap) w = snap(w);
    if (PANEL[key] !== w) { PANEL[key] = w; applyPanelUi(); }
  });
  const end = () => { if (!on) return; on = false; appEl.classList.remove('dragging'); h.classList.remove('drag'); savePanels(); };
  h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  h.addEventListener('dblclick', () => { PANEL[key] = 0; savePanels(); applyPanelUi(); });
}
makeResizer(document.getElementById('palette'), 'right', 'pw', 100, 600, palSnap);
makeResizer(document.getElementById('side'), 'left', 'sw', 220, 560);
applyPanelUi();
/* 版面完成後再以實測值重算預設寬度；跨過欄數斷點時也重算 */
requestAnimationFrame(() => applyPanelUi()); addEventListener('load', () => applyPanelUi());
(function () {
  const band = w => (w > 1280 ? 3 : w > 1000 ? 2 : 1); let last = band(innerWidth);
  addEventListener('resize', () => { const b = band(innerWidth); if (b !== last) { last = b; if (!PANEL.pw) applyPanelUi(); } });
})();

/* ---------- 淺色／深色切換動畫（圓形展開）---------- */
/* 只記錄「最後一次想要的主題」：快速連點時不再開新的轉場，也不會被舊的計時器改回去 */
let _thWant = null, _thVT = null, _thTimer = 0, _thFade = 0;
function themeApply() {
  if (document.documentElement.dataset.theme !== _thWant) setTheme(_thWant);
}
function themeSwitch(th, ev) {
  const cur = document.documentElement.dataset.theme;
  if (!_thVT && cur === th) return;
  _thWant = th;
  if (_thVT) { themeApply(); return; }               // 轉場進行中：直接切到最新目標，不排隊
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) {
    const root = document.documentElement;
    root.classList.add('theme-fade'); themeApply();
    clearTimeout(_thFade); _thFade = setTimeout(() => root.classList.remove('theme-fade'), 400); return;
  }
  const x = ev && ev.clientX ? ev.clientX : innerWidth - 40, y = ev && ev.clientY ? ev.clientY : 30;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = _thVT = document.startViewTransition(() => { themeApply(); });
  const done = () => { clearTimeout(_thTimer); if (_thVT === vt) _thVT = null; themeApply(); };
  _thTimer = setTimeout(() => { try { vt.skipTransition(); } catch (e) { } done(); }, 1500);   // 保險：轉場沒回應也會完成
  vt.finished.then(done, done);
  vt.ready.then(() => { if (_thVT === vt) document.documentElement.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }); }).catch(() => { });
}
const toggleTheme = ev => themeSwitch((_thVT && _thWant ? _thWant : document.documentElement.dataset.theme) === 'dark' ? 'light' : 'dark', ev);

/* ---------- 快速鍵說明（分組、鍵帽樣式）---------- */
function keycaps(s) {
  return s.split(/\s+\/\s+/).map(part => part.split('+').map(k => `<kbd class="kbd">${esc(k.trim())}</kbd>`).join('<i class="kplus">+</i>')).join('<i class="ksep">/</i>');
}
function openHelp() {
  const m = $('modal');
  m.innerHTML = `<div class="box help-box"><div class="help-head"><h3>${t('shortcuts')}</h3><button class="btn icon" id="mClose" data-tip="${esc(t('close'))}" aria-label="${esc(t('close'))}"><svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="help-grid">${t('scg').map(g => `<section><h4>${esc(g[0])}</h4>${g[1].map(r => `<div class="help-row"><span class="keys">${keycaps(r[0])}</span><span>${esc(r[1])}</span></div>`).join('')}</section>`).join('')}</div>
    <p class="muted help-foot">${esc(t('helpFoot'))}</p></div>`;
  m.hidden = false;
  $('mClose').onclick = () => { m.hidden = true; };
  m.onclick = e => { if (e.target === m) m.hidden = true; };
}
$('btnHelp').onclick = openHelp;

/* ---------- 快速指令（Ctrl K）---------- */
let _cmdSel = 0, _cmdList = [];
const GCOL = { dev: '#3b82f6', ex: '#22a06b', act: '#d99a1e' };
const ACT_KEYS = { undo: ['Ctrl', 'Z'], redo: ['Ctrl', 'Y'], selall: ['Ctrl', 'A'], play: ['Space'], theme: ['T'], togpal: ['Q'], togside: ['E'], togflow: ['W'], help: ['?'], fit: [] };
function cmdItems() {
  const L = [];
  CATS.forEach(c => devicesOf(c).forEach(k => L.push({ gk: 'dev', g: t('cmd_dev'), label: devName(k), desc: t('cat_' + c), key: k + ' ' + I18N.zh['dev_' + k] + ' ' + I18N.en['dev_' + k], run: () => addNodeAtCenter(k) })));
  EXAMPLE_CATS.forEach(c => c.items.forEach(k => L.push({ gk: 'ex', g: t('cmd_ex'), label: t('ex_' + k), desc: t('ex_c_' + c.id), key: k, run: () => replaceDoc(normalizeDoc(exampleDoc(k))) })));
  const A = (id, run) => L.push({ gk: 'act', g: t('cmd_act'), label: t('act_' + id), keys: ACT_KEYS[id], key: id, run });
  A('fit', () => $('zFit').click()); A('undo', undo); A('redo', redo); A('selall', () => { S.selNodes = new Set(S.doc.nodes.map(n => n.id)); S.selLink = null; S.selGroup = null; bus.emit('sel'); });
  A('play', () => ENG.toggle()); A('png', () => openExportDialog('png')); A('svg', () => openExportDialog('svg')); A('json', exportJSON); A('link', copyShareLink);
  A('theme', () => toggleTheme()); A('lang', () => setLang(LANG === 'zh' ? 'en' : 'zh')); A('blank', newDoc);
  A('togpal', () => togglePal()); A('togside', () => toggleSide()); A('togflow', () => btnCollapse.click()); A('help', openHelp);
  return L;
}
function cmdRender() {
  const q = $('cmdIn').value.trim().toLowerCase();
  _cmdList = cmdItems().filter(it => !q || (it.label + ' ' + it.desc + ' ' + it.key).toLowerCase().includes(q));
  _cmdSel = Math.min(_cmdSel, Math.max(0, _cmdList.length - 1));
  const cnt = {}; _cmdList.forEach(it => { cnt[it.gk] = (cnt[it.gk] || 0) + 1; });
  let last = '';
  $('cmdList').innerHTML = _cmdList.length ? _cmdList.map((it, i) => {
    const gh = it.gk !== last ? `<div class="cmd-g" style="--gc:${GCOL[it.gk]}">${esc(it.g)}<em>${cnt[it.gk]}</em></div>` : ''; last = it.gk;
    const mid = it.keys && it.keys.length ? `<span class="c-k">${it.keys.map(k => `<kbd class="kbd">${esc(k)}</kbd>`).join('')}</span>` : esc(it.desc || '');
    return gh + `<button type="button" class="cmd-it${i === _cmdSel ? ' on' : ''}" data-i="${i}" style="--gc:${GCOL[it.gk]}"><span class="c-n">${esc(it.label)}</span><span class="c-d">${mid}</span><span class="c-t">${esc(it.g)}</span></button>`;
  }).join('') : `<p class="muted" style="text-align:center;padding:18px 0">${t('cmd_none')}</p>`;
  const on = $('cmdList').querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
function cmdRun(i) { const it = _cmdList[i]; if (!it) return; closeCmd(); setTimeout(() => it.run(), 30); }
function closeCmd() { const m = $('modal'); m.hidden = true; m.onclick = null; }
function openCmd() {
  const m = $('modal');
  m.innerHTML = `<div class="box cmd-box"><div class="cmd-top"><svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="cmdIn" class="cmd-in" autocomplete="off" spellcheck="false" placeholder="${esc(t('cmd_ph'))}"><kbd class="kbd">Esc</kbd></div>
    <div id="cmdList" class="cmd-list"></div><div class="cmd-foot"><span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd>${esc(t('cmd_mv'))}</span><span><kbd class="kbd">Enter</kbd>${esc(t('cmd_open'))}</span><span class="sp"><kbd class="kbd">Esc</kbd>${esc(t('cmd_cl'))}</span></div></div>`;
  m.hidden = false; _cmdSel = 0; cmdRender();
  m.onclick = e => { if (e.target === m) closeCmd(); };
  const inp = $('cmdIn'); inp.focus();
  inp.addEventListener('input', () => { _cmdSel = 0; cmdRender(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); _cmdSel = Math.min(_cmdList.length - 1, _cmdSel + 1); cmdRender(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); _cmdSel = Math.max(0, _cmdSel - 1); cmdRender(); }
    else if (e.key === 'Enter') { e.preventDefault(); cmdRun(_cmdSel); }
    else if (e.key === 'Escape') { e.preventDefault(); closeCmd(); }
  });
  $('cmdList').addEventListener('click', e => { const b = e.target.closest('.cmd-it'); if (b) cmdRun(+b.dataset.i); });
  $('cmdList').addEventListener('pointermove', e => { const b = e.target.closest('.cmd-it'); if (b && +b.dataset.i !== _cmdSel) { $('cmdList').querySelector('.on')?.classList.remove('on'); _cmdSel = +b.dataset.i; b.classList.add('on'); } });
}
$('btnCmd').onclick = openCmd;

/* ---------- 語言選單 ---------- */
const LANGS = [['zh', 'TW', '繁體中文', 'lang_zh'], ['en', 'EN', 'English', 'lang_en']];
function langRender() {
  $('langCode').textContent = (LANGS.find(l => l[0] === LANG) || LANGS[0])[1];
  $('langMenu').innerHTML = `<h5>${esc(t('lang_title'))}</h5>` + LANGS.map(l => `<button type="button" role="menuitemradio" class="lang-opt${l[0] === LANG ? ' on' : ''}" aria-checked="${l[0] === LANG}" data-l="${l[0]}"><span class="lc">${l[0] === LANG ? '✓' : l[1]}</span><span class="ln"><b>${l[2]}</b><small>${esc(t(l[3]))}</small></span></button>`).join('');
  $('btnLang').dataset.tip = t('tip_lang');
}
function langMenu(open) {
  const m = $('langMenu'); m.hidden = !open; $('btnLang').setAttribute('aria-expanded', String(open));
  if (open) { tipHide(); const on = m.querySelector('.on'); on && on.focus(); }
}
$('btnLang').onclick = e => { e.stopPropagation(); langMenu($('langMenu').hidden); };
$('langMenu').onclick = e => { const b = e.target.closest('.lang-opt'); if (!b) return; langMenu(false); if (b.dataset.l !== LANG) setLang(b.dataset.l); $('btnLang').focus(); };
document.addEventListener('pointerdown', e => { if (!$('langMenu').hidden && !e.target.closest('.lang-wrap')) langMenu(false); });
document.addEventListener('keydown', e => {
  if ($('langMenu').hidden) return;
  if (e.key === 'Escape') { e.stopPropagation(); langMenu(false); $('btnLang').focus(); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const o = [...$('langMenu').querySelectorAll('.lang-opt')], i = o.indexOf(document.activeElement); o[(i + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length].focus(); }
}, true);
(function () { const _sl = setLang; setLang = function (l) { _sl(l); langRender(); }; langRender(); })();
/* ---------- 其他快速鍵 ---------- */
document.addEventListener('keydown', e => {
  const tg = e.target;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('modal').hidden || !$('cmdIn') ? openCmd() : closeCmd(); return; }
  if (tg.matches && tg.matches('input,select,textarea')) return;
  if (e.ctrlKey || e.metaKey || e.altKey || !$('modal').hidden) return;
  const k = e.key;
  if (k === '?') { e.preventDefault(); openHelp(); }
  else if (k === 't' || k === 'T') toggleTheme();
  else if (k === 'q' || k === 'Q') togglePal();
  else if (k === 'e' || k === 'E') toggleSide();
  else if (k === 'w' || k === 'W') document.getElementById('btnCollapse').click();
  else if (k === '[' || k === ']') { const i = SPEEDS.indexOf(ENG.speed) + (k === ']' ? 1 : -1); ENG.speed = SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, i))]; bus.emit('engine'); }
  else if (/^[1-9]$/.test(k) && S.doc.flows.length) { const i = +k - 1; if (i < S.doc.flows.length) ENG.seek(i); }
  else if ((k === 'ArrowRight' || k === 'ArrowLeft') && !S.selNodes.size && !S.selGroup && !S.selLink) { e.preventDefault(); k === 'ArrowRight' ? ENG.step() : ENG.prev(); }
});




/* ---------- 自訂下拉選單（取代原生選單，配合整體風格）---------- */
const CS_SEL = '#flowTable select, #side select, #selProto';
let _cs = null;   // { sel, btn, pop, idx }
const _chev = '<svg class="ico chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
function csDot(sel, v) {
  if (sel.dataset.f !== 'proto' && sel.id !== 'selProto') return '';
  const p = PROTOS.find(x => x.id === v); return p ? `<i class="cs-dot" style="background:${p.color}"></i>` : '<i class="cs-dot none"></i>';
}
function csSync(sel) {
  const b = sel._cs; if (!b) return;
  const o = sel.options[sel.selectedIndex];
  const html = csDot(sel, sel.value) + `<span>${esc(o ? o.textContent : '')}</span>`;
  if (b._h !== html) { b._h = html; b.querySelector('.cs-v').innerHTML = html; }
  b.disabled = sel.disabled;
  const tip = sel.dataset.tip || ''; if (tip) b.dataset.tip = tip; else delete b.dataset.tip;
  b.setAttribute('aria-label', tip || (o ? o.textContent : ''));
}
function csEnhance(sel) {
  if (sel._cs) { csSync(sel); return; }
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'cs' + (sel.id === 'selProto' ? ' cs-tool' : '');
  b.innerHTML = `<span class="cs-v"></span>${_chev}`;
  b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false');
  sel._cs = b; sel.classList.add('cs-native'); sel.tabIndex = -1; sel.after(b);
  b.addEventListener('click', () => csToggle(sel));
  b.addEventListener('keydown', e => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); csOpen(sel); }
  });
  csSync(sel);
}
function csScan() { if (_cs && !document.contains(_cs.btn)) csClose(); document.querySelectorAll(CS_SEL).forEach(csEnhance); }
function csClose(focus) {
  if (!_cs) return; const { btn, pop } = _cs; pop.remove(); btn.setAttribute('aria-expanded', 'false'); btn.classList.remove('open');
  if (focus && document.contains(btn)) btn.focus(); _cs = null;
}
function csToggle(sel) { _cs && _cs.sel === sel ? csClose() : csOpen(sel); }
function csOpen(sel) {
  csClose(); tipHide();
  const btn = sel._cs, pop = document.createElement('div');
  pop.className = 'cs-pop'; pop.setAttribute('role', 'listbox');
  let h = '', n = 0;
  const item = o => { const i = n++; return `<button type="button" role="option" class="cs-it${i === sel.selectedIndex ? ' on' : ''}" data-i="${i}" aria-selected="${i === sel.selectedIndex}">${csDot(sel, o.value)}<span>${esc(o.textContent)}</span>${i === sel.selectedIndex ? '<em class="ck">✓</em>' : ''}</button>`; };
  [...sel.children].forEach(c => { if (c.tagName === 'OPTGROUP') { h += `<div class="cs-g">${esc(c.label)}</div>` + [...c.children].map(item).join(''); } else h += item(c); });
  pop.innerHTML = h; document.body.appendChild(pop);
  const r = btn.getBoundingClientRect(), pw = Math.max(r.width, 150);
  pop.style.minWidth = pw + 'px'; pop.style.maxWidth = Math.min(380, innerWidth - 16) + 'px';
  const ph = Math.min(pop.scrollHeight, 300); pop.style.maxHeight = '300px';
  let top = r.bottom + 4; if (top + ph > innerHeight - 8) top = Math.max(8, r.top - ph - 4);
  pop.style.top = top + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px';
  btn.setAttribute('aria-expanded', 'true'); btn.classList.add('open');
  _cs = { sel, btn, pop, idx: Math.max(0, sel.selectedIndex) };
  csHi(true);
  pop.addEventListener('pointermove', e => { const it = e.target.closest('.cs-it'); if (it && +it.dataset.i !== _cs.idx) { _cs.idx = +it.dataset.i; csHi(false); } });
  pop.addEventListener('click', e => { const it = e.target.closest('.cs-it'); if (it) csPick(+it.dataset.i); });
}
function csHi(scroll) {
  if (!_cs) return; _cs.pop.querySelectorAll('.cs-it').forEach(el => el.classList.toggle('hi', +el.dataset.i === _cs.idx));
  if (scroll) { const el = _cs.pop.querySelector('.cs-it.hi'); el && el.scrollIntoView({ block: 'nearest' }); }
}
function csPick(i) {
  if (!_cs) return; const { sel } = _cs; csClose(true);
  if (i !== sel.selectedIndex) { sel.selectedIndex = i; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
  csSync(sel);
}
document.addEventListener('keydown', e => {
  if (!_cs) return;
  const N = _cs.sel.options.length;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); csClose(true); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); _cs.idx = Math.min(N - 1, _cs.idx + 1); csHi(true); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); _cs.idx = Math.max(0, _cs.idx - 1); csHi(true); }
  else if (e.key === 'Home') { e.preventDefault(); _cs.idx = 0; csHi(true); }
  else if (e.key === 'End') { e.preventDefault(); _cs.idx = N - 1; csHi(true); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); csPick(_cs.idx); }
  else if (e.key === 'Tab') csClose();
  else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
    const q = e.key.toLowerCase(), o = [..._cs.sel.options], from = (_cs.idx + 1) % N;
    const j = [...o.slice(from), ...o.slice(0, from)].findIndex(x => x.textContent.trim().toLowerCase().startsWith(q));
    if (j >= 0) { _cs.idx = (from + j) % N; csHi(true); }
  }
}, true);
document.addEventListener('pointerdown', e => { if (_cs && !e.target.closest('.cs-pop') && !e.target.closest('.cs.open')) csClose(); }, true);
addEventListener('resize', () => csClose()); document.addEventListener('scroll', e => { if (_cs && !(e.target.closest && e.target.closest('.cs-pop'))) csClose(); }, true);
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('select') && e.target._cs) csSync(e.target); });
(function () {
  const _tf = tipFill; tipFill = function () { _tf(); csScan(); };
  const sp = document.getElementById('selProto'); if (sp) new MutationObserver(() => csScan()).observe(sp, { childList: true });
  ['side', 'flows'].forEach(id => new MutationObserver(() => csScan()).observe(document.getElementById(id), { childList: true, subtree: true }));
  csScan();
})();

/* ---------- 元件庫說明（? 按鈕）：只在滑過／鍵盤聚焦時顯示，不會被點選固定 ---------- */
(function () {
  const q = document.getElementById('palQ'), pop = document.getElementById('palPop');
  const fill = () => { pop.textContent = t('palHint'); q.dataset.tip = t('pal_help'); q.setAttribute('aria-label', t('pal_help')); };
  const set = on => { pop.hidden = !on; q.setAttribute('aria-expanded', String(on)); q.classList.toggle('on', on); if (on) tipHide(); };
  q.removeAttribute('data-tip');
  q.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') set(true); });
  q.addEventListener('pointerleave', () => set(false));
  q.addEventListener('focus', () => { if (q.matches(':focus-visible')) set(true); });
  q.addEventListener('blur', () => set(false));
  q.addEventListener('click', e => { e.preventDefault(); if (e.pointerType === 'touch' || e.detail === 0) return; q.blur(); });
  q.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { e.preventDefault(); set(pop.hidden); } else e.preventDefault(); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.pal-head')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) set(false); });
  const _sl = setLang; setLang = function (l) { _sl(l); fill(); }; fill(); q.removeAttribute('data-tip');
})();
