/* 狀態、歷史、儲存、範例 */
const bus = {
  h: {},
  on(e, f) { (this.h[e] || (this.h[e] = [])).push(f); },
  emit(e, a) { (this.h[e] || []).forEach(f => f(a)); }
};
const uid = p => p + Math.random().toString(36).slice(2, 8);
const snap10 = v => Math.round(v / 10) * 10;

const PROTOS = [
  { id: 'DNS', color: '#1f6fe8' },
  { id: 'TCP', color: '#12a56b' },
  { id: 'UDP', color: '#5d6f95' },
  { id: 'HTTP', color: '#f2ac0a', amber: true },
  { id: 'TLS', color: '#0e95a3' },
  { id: 'RESP', color: '#7656e0' },
  { id: 'ICMP', color: '#e5484d' },
  { id: 'SSH', color: '#d9622b' },
  { id: 'SQL', color: '#b04bd1' },
  { id: 'DHCP', color: '#2aa7d6' },
  { id: 'LDAP', color: '#c0399f' },
  { id: 'SMTP', color: '#6b8e23' },
  { id: 'NTP', color: '#8c6d46' },
  { id: 'RADIUS', color: '#3a7d9c' },
  { id: 'SYSLOG', color: '#7a869a' },
  { id: 'IPSEC', color: '#4c5fd5' }
];
const LINK_KINDS = ['eth', 'fiber', 'wifi', 'wan', 'vpn', 'serial'];
/* 通用色盤（群組框、元件標籤共用），另可自訂顏色 */
const COLOR_PALETTE = ['#3b7bff', '#0e95a3', '#12a56b', '#6b8e23', '#f2ac0a', '#d9622b', '#e5484d', '#c0399f', '#7656e0', '#4c5fd5', '#5d6f95', '#8c6d46'];
const GROUP_COLORS = COLOR_PALETTE;
/* 依元件類型建議預設協定 */
const PROTO_BY_TYPE = { dns: 'DNS', dhcp: 'DHCP', ad: 'LDAP', mail: 'SMTP', ntp: 'NTP', radius: 'RADIUS', syslog: 'SYSLOG', database: 'SQL',
  vpn: 'TLS', server: 'HTTP', app: 'HTTP', proxy: 'HTTP', lb: 'HTTP', waf: 'HTTP', cdn: 'HTTP', saas: 'HTTP', file: 'TCP', camera: 'UDP', wlc: 'UDP', cache: 'TCP', mq: 'TCP', container: 'HTTP', ipphone: 'UDP', iot: 'UDP' };
function suggestProto(fromId, toId) {
  const a = nodeById(fromId), b = nodeById(toId);
  return (b && PROTO_BY_TYPE[b.type]) || (a && PROTO_BY_TYPE[a.type]) || 'TCP';
}
function autoKind(a, b) {
  const cloudy = ['cloud', 'cdn', 'saas'], wl = ['ap', 'wlc'], cli = ['phone', 'laptop', 'printer', 'camera', 'desktop', 'tablet', 'ipphone', 'iot'];
  if (cloudy.includes(a.type) || cloudy.includes(b.type)) return 'wan';
  if ((wl.includes(a.type) && cli.includes(b.type)) || (wl.includes(b.type) && cli.includes(a.type))) return 'wifi';
  return 'eth';
}
const protoOf = id => PROTOS.find(p => p.id === id) || PROTOS[1];
const protoLabel = p => p.id === 'RESP' ? t('proto_resp') : p.id;

const S = {
  doc: { nodes: [], links: [], flows: [], groups: [] },
  selNodes: new Set(),
  selLink: null,
  selGroup: null,
  tool: 'select',
  flowProto: 'auto',
  flowPick: null,
  view: { x: 0, y: 0, k: 1 }
};
const hist = [], fut = [];
const nodeById = id => S.doc.nodes.find(n => n.id === id);

function snapshot() {
  hist.push(JSON.stringify(S.doc));
  if (hist.length > 100) hist.shift();
  fut.length = 0;
  bus.emit('hist');
}
function afterReplace() {
  const ids = new Set(S.doc.nodes.map(n => n.id));
  S.selNodes = new Set([...S.selNodes].filter(i => ids.has(i)));
  if (S.selLink && !S.doc.links.some(l => l.id === S.selLink)) S.selLink = null;
  if (S.selGroup && !(S.doc.groups || []).some(g => g.id === S.selGroup)) S.selGroup = null;
  S.flowPick = null;
  bus.emit('doc'); bus.emit('flows'); bus.emit('sel'); bus.emit('hist');
}
function undo() { if (!hist.length) return; fut.push(JSON.stringify(S.doc)); S.doc = JSON.parse(hist.pop()); afterReplace(); }
function redo() { if (!fut.length) return; hist.push(JSON.stringify(S.doc)); S.doc = JSON.parse(fut.pop()); afterReplace(); }

/* ---- 變更操作 ---- */
function addNode(type, x, y) {
  snapshot();
  const same = S.doc.nodes.filter(n => n.type === type).length;
  const n = { id: uid('n'), type, x: snap10(x), y: snap10(y), name: devName(type) + (same ? ' ' + (same + 1) : ''), ip: (DEVICES[type] || {}).ip || '',
    brand: '', model: '', extra: '', fs: 'm', frame: false, frameX: false, tag: null, tagColor: '' };
  S.doc.nodes.push(n);
  S.selNodes = new Set([n.id]); S.selLink = null; S.selGroup = null;
  bus.emit('doc'); bus.emit('flows'); bus.emit('sel');
  return n;
}
function addLink(a, b) {
  if (a === b) return false;
  if (S.doc.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) return false;
  snapshot();
  const l = { id: uid('l'), a, b, kind: autoKind(nodeById(a), nodeById(b)), label: '' };
  S.doc.links.push(l);
  S.selLink = l.id; S.selNodes = new Set(); S.selGroup = null;
  bus.emit('doc'); bus.emit('sel');
  return true;
}
function removeLink(id) {
  snapshot();
  S.doc.links = S.doc.links.filter(l => l.id !== id);
  if (S.selLink === id) S.selLink = null;
  bus.emit('doc'); bus.emit('flows'); bus.emit('sel');
}
function addGroup(x, y, w, h) {
  snapshot();
  const n = S.doc.groups.length;
  const g = { id: uid('g'), name: t('defaultGroup') + ' ' + (n + 1), x: snap10(x), y: snap10(y), w: Math.max(80, snap10(w)), h: Math.max(60, snap10(h)), color: GROUP_COLORS[n % GROUP_COLORS.length], showTitle: true };
  S.doc.groups.push(g);
  S.selGroup = g.id; S.selNodes = new Set(); S.selLink = null;
  bus.emit('doc'); bus.emit('sel');
  return g;
}
function deleteSelection() {
  if (!S.selNodes.size && !S.selLink && !S.selGroup) return;
  snapshot();
  if (S.selGroup) { S.doc.groups = S.doc.groups.filter(g => g.id !== S.selGroup); S.selGroup = null; }
  if (S.selLink) S.doc.links = S.doc.links.filter(l => l.id !== S.selLink);
  if (S.selNodes.size) {
    const ids = S.selNodes;
    S.doc.nodes = S.doc.nodes.filter(n => !ids.has(n.id));
    S.doc.links = S.doc.links.filter(l => !ids.has(l.a) && !ids.has(l.b));
    S.doc.flows = S.doc.flows.filter(f => !ids.has(f.from) && !ids.has(f.to));
  }
  S.selNodes = new Set(); S.selLink = null;
  bus.emit('doc'); bus.emit('flows'); bus.emit('sel');
}
function duplicateSelection() {
  if (!S.selNodes.size) return;
  snapshot();
  const map = {}, out = new Set();
  S.doc.nodes.filter(n => S.selNodes.has(n.id)).forEach(n => {
    const c = Object.assign({}, n, { id: uid('n'), x: n.x + 40, y: n.y + 40 });
    map[n.id] = c.id; out.add(c.id); S.doc.nodes.push(c);
  });
  S.doc.links.filter(l => map[l.a] && map[l.b]).forEach(l => S.doc.links.push(Object.assign({}, l, { id: uid('l'), a: map[l.a], b: map[l.b] })));
  S.selNodes = out; S.selLink = null; S.selGroup = null;
  bus.emit('doc'); bus.emit('sel');
}
function addFlow(from, to, proto, info, size) {
  snapshot();
  const p = (!proto || proto === 'auto') ? suggestProto(from, to) : proto;
  const f = { id: uid('f'), from, to, proto: p, info: info != null ? info : defaultInfo(p), size: size || 66 };
  S.doc.flows.push(f);
  bus.emit('flows');
  bus.emit('flowAdded', f.id);
  return f;
}
function defaultInfo(p) {
  const m = { DNS: 'Standard query A www.example.com', TCP: '52344 → 80 [SYN] Seq=0', UDP: 'Len=64', HTTP: 'GET / HTTP/1.1',
    TLS: 'Client Hello', RESP: 'HTTP/1.1 200 OK', ICMP: 'Echo (ping) request', SSH: 'SSH-2.0', SQL: 'SELECT * FROM users',
    DHCP: 'DHCP Discover', LDAP: 'bindRequest / searchRequest', SMTP: 'EHLO mail.example.com', NTP: 'NTP Client request', RADIUS: 'Access-Request', SYSLOG: 'Syslog: <134> link up', IPSEC: 'ESP (tunnel mode)' };
  return m[p] || t('defaultInfo');
}
function moveFlow(i, d) {
  const j = i + d;
  if (j < 0 || j >= S.doc.flows.length) return;
  snapshot();
  const a = S.doc.flows;
  [a[i], a[j]] = [a[j], a[i]];
  bus.emit('flows');
}
function removeFlow(i) { snapshot(); S.doc.flows.splice(i, 1); bus.emit('flows'); }

/* ---- 路徑（BFS，無向）---- */
function findPath(a, b) {
  if (a === b) return [a];
  const adj = {};
  S.doc.links.forEach(l => { (adj[l.a] || (adj[l.a] = [])).push(l.b); (adj[l.b] || (adj[l.b] = [])).push(l.a); });
  const prev = { [a]: null }, q = [a];
  while (q.length) {
    const c = q.shift();
    for (const n of (adj[c] || [])) {
      if (n in prev) continue;
      prev[n] = c;
      if (n === b) { const p = [b]; let k = c; while (k != null) { p.unshift(k); k = prev[k]; } return p; }
      q.push(n);
    }
  }
  return null;
}

/* ---- 文件正規化 / 儲存 ---- */
function normalizeDoc(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('bad');
  const d = raw.diagram || raw;
  if (!Array.isArray(d.nodes)) throw new Error('bad');
  const nodes = d.nodes.filter(n => n && n.id).map(n => ({
    id: String(n.id), type: DEVICES[n.type] ? n.type : 'server', x: +n.x || 0, y: +n.y || 0,
    name: String(n.name == null ? '' : n.name), ip: String(n.ip == null ? '' : n.ip),
    brand: String(n.brand || ''), model: String(n.model || ''), extra: String(n.extra || ''), fs: ['s', 'm', 'l'].includes(n.fs) ? n.fs : 'm',
    frame: !!n.frame, frameX: !!n.frameX, tag: n.tag == null ? null : String(n.tag), tagColor: /^#[0-9a-f]{6}$/i.test(n.tagColor || '') ? n.tagColor : ''
  }));
  const ids = new Set(nodes.map(n => n.id));
  const byId = {}; nodes.forEach(n => { byId[n.id] = n; });
  const links = (d.links || []).filter(l => l && ids.has(l.a) && ids.has(l.b) && l.a !== l.b)
    .map(l => ({ id: String(l.id || uid('l')), a: l.a, b: l.b, label: l.label ? String(l.label) : '',
      kind: LINK_KINDS.includes(l.kind) ? l.kind : autoKind(byId[l.a], byId[l.b]),
      color: /^#[0-9a-f]{6}$/i.test(l.color || '') ? l.color : '', w: ['s', 'm', 'l'].includes(l.w) ? l.w : 'm',
      dash: ['solid', 'dashed', 'dotted'].includes(l.dash) ? l.dash : 'auto', arrow: ['ab', 'ba', 'both'].includes(l.arrow) ? l.arrow : 'none',
      lfs: ['s', 'm', 'l'].includes(l.lfs) ? l.lfs : 'm', lpos: Math.max(10, Math.min(90, Math.round(+l.lpos) || 50)), lbg: !!l.lbg, lcol: /^#[0-9a-f]{6}$/i.test(l.lcol || '') ? l.lcol : '', ecol: /^#[0-9a-f]{6}$/i.test(l.ecol || '') ? l.ecol : '', efs: ['s', 'm', 'l'].includes(l.efs) ? l.efs : 'm', ebg: !!l.ebg,
      ea: l.ea ? String(l.ea).slice(0, 40) : '', eb: l.eb ? String(l.eb).slice(0, 40) : '' }));
  const groups = (d.groups || []).filter(g => g && g.w > 0 && g.h > 0).map(g => ({
    id: String(g.id || uid('g')), name: String(g.name || ''), x: +g.x || 0, y: +g.y || 0, w: +g.w, h: +g.h, color: /^#[0-9a-f]{6}$/i.test(g.color || '') ? g.color : GROUP_COLORS[0], showTitle: g.showTitle !== false }));
  const flows = (d.flows || []).filter(f => f && ids.has(f.from) && ids.has(f.to))
    .map(f => ({ id: String(f.id || uid('f')), from: f.from, to: f.to, proto: protoOf(f.proto).id, info: String(f.info == null ? '' : f.info), size: +f.size || 0 }));
  return { nodes, links, flows, groups };
}
function replaceDoc(doc, opt) {
  snapshot();
  S.doc = doc;
  S.selNodes = new Set(); S.selLink = null;
  bus.emit('engineReset');
  afterReplace();
  if (!opt || opt.fit !== false) setTimeout(() => bus.emit('fit'), 0);
}
const LS_KEY = 'nas.doc.v1';
let _saveT = null;
function saveLocal() {
  clearTimeout(_saveT);
  _saveT = setTimeout(() => { try { localStorage.setItem(LS_KEY, JSON.stringify(S.doc)); } catch (e) {} }, 300);
}
function loadLocal() {
  try { const s = localStorage.getItem(LS_KEY); if (s) return normalizeDoc(JSON.parse(s)); } catch (e) {}
  return null;
}


