/* 等角（isometric）線框設備圖庫 —— 每種設備有獨特外型 / 圖案，便於一眼區分 */
const IK = 0.8660254;
const P = (x, y, z) => [(x - y) * IK, (x + y) * 0.5 - z];
const pt = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const poly = (c, a) => `<polygon class="${c}" points="${pt(a)}"/>`;
function box(x, y, z, w, d, h) {
  return poly('d-l', [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)]) +
    poly('d-r', [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)]) +
    poly('d-top', [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)]);
}
const L3 = (...a) => `<polyline class="d-line" points="${pt(a.map(p => P(p[0], p[1], p[2])))}"/>`;
const facePoly = (c, a) => poly(c, a.map(p => P(p[0], p[1], p[2])));
const dot = (x, y, z, r) => { const p = P(x, y, z); return `<circle class="d-dot" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r || 1.8}"/>`; };
const grp = (dy, s) => `<g transform="translate(0,${dy})">${s}</g>`;

function cyl(z0, h, r) {
  const rx = r * IK * Math.SQRT2, ry = r / Math.SQRT2, yt = -(z0 + h), yb = -z0;
  return `<path class="d-l" d="M${-rx.toFixed(1)},${yt} L${-rx.toFixed(1)},${yb} A${rx.toFixed(1)},${ry.toFixed(1)} 0 0 0 ${rx.toFixed(1)},${yb} L${rx.toFixed(1)},${yt} Z"/>` +
    `<ellipse class="d-top" cx="0" cy="${yt}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>`;
}
function arrow3(x1, x2, y, z) {
  const d = x2 > x1 ? 1 : -1;
  return L3([x1, y, z], [x2, y, z]) + L3([x2 - d * 5, y, z + 3], [x2, y, z], [x2 - d * 5, y, z - 3]);
}
/* 頂面（水平面）上的箭頭 */
function arrT(x1, y1, x2, y2, z) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px = -uy, py = ux;
  return L3([x1, y1, z], [x2, y2, z]) +
    L3([x2 - ux * 6 + px * 3.5, y2 - uy * 6 + py * 3.5, z], [x2, y2, z], [x2 - ux * 6 - px * 3.5, y2 - uy * 6 - py * 3.5, z]);
}

/* 磚牆（防火牆 / WAF / IDS 共用）與正面（y=18 平面）上的疊加圖案 */
const FW = 18;
const wf = (c, a) => poly(c, a.map(p => P(p[0], FW, p[1])));
const wl = a => `<polyline class="d-line" points="${pt(a.map(p => P(p[0], FW, p[1])))}"/>`;
function wallBricks() {
  let s = box(-34, -18, 0, 68, 36, 40);
  [10, 20, 30].forEach(z => { s += L3([-34, 18, z], [34, 18, z]); });
  [[0, 10], [20, 30]].forEach(r => { [-17, 0, 17].forEach(x => { s += L3([x, 18, r[0]], [x, 18, r[1]]); }); });
  [[10, 20], [30, 40]].forEach(r => { [-25, -8, 9, 26].forEach(x => { s += L3([x, 18, r[0]], [x, 18, r[1]]); }); });
  return s;
}
/* 塔式伺服器正面（y=22 平面）上的圖案：x∈[-22,22], z∈[0,44] */
const FY = 22;
const F2 = a => a.map(p => P(p[0], FY, p[1]));
const fl = a => `<polyline class="d-line" points="${pt(F2(a))}"/>`;
const fg = a => `<polygon class="d-line" points="${pt(F2(a))}"/>`;
const ring = (cx, cz, r, n) => { n = n || 28; return Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos(i / n * 2 * Math.PI), cz + r * Math.sin(i / n * 2 * Math.PI)]); };
const arcPts = (cx, cz, r, a0, a1, n) => { n = n || 14; return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; }); };
const GLYPH = {
  dns: () => fl(ring(0, 24, 12)) + fl(ring(0, 0, 1).map(p => [5.5 * p[0], 24 + 12 * p[1]])) + fl([[-12, 24], [12, 24]]) + fl([[-10, 30], [10, 30]]) + fl([[-10, 18], [10, 18]]),
  dhcp: () => arrow3(-12, 12, FY, 29) + arrow3(12, -12, FY, 19) + dot(0, FY, 24, 1.6),
  ad: () => fl(ring(0, 32, 4.5)) + fl(arcPts(0, 14, 10, Math.PI, 0)) + fl([[-10, 14], [10, 14]]),
  radius: () => fg([[-8, 15.5], [8, 15.5], [8, 27.5], [-8, 27.5]]) + fl(arcPts(0, 27.5, 5, 0, Math.PI)) + dot(0, FY, 21.5, 1.8),
  mail: () => fg([[-12, 14], [12, 14], [12, 32], [-12, 32]]) + fl([[-12, 32], [0, 22], [12, 32]]),
  ntp: () => fl(ring(0, 24, 11)) + fl([[0, 24], [0, 31]]) + fl([[0, 24], [6, 21]]) + dot(0, FY, 24, 1.6),
  syslog: () => fg([[-9, 9], [9, 9], [9, 39], [-9, 39]]) + fl([[-5, 32], [5, 32]]) + fl([[-5, 25], [5, 25]]) + fl([[-5, 18], [3, 18]]),
  file: () => fg([[-13, 11], [13, 11], [13, 30], [1, 30], [-2, 35], [-13, 35]]),
  app: () => fl([[-4, 31], [-12, 24], [-4, 17]]) + fl([[4, 31], [12, 24], [4, 17]]) + fl([[1.5, 33], [-1.5, 15]]),
  vm: () => fg([[-13, 10], [3, 10], [3, 26], [-13, 26]]) + fg([[-3, 20], [13, 20], [13, 36], [-3, 36]])
};
/* 各圖案在最上層面板（高 28）內的縮放與垂直置中修正 [縮放, 上移量]：留約 3 單位邊距 */
const GLYFIT = { dhcp: [1.15, 0], radius: [1.15, 0], app: [1.1, 0], dns: [.92, 0], ad: [.96, -1.2], mail: [.96, 1], syslog: [.73, 0], vm: [.84, 1] };
/* 專用伺服器：與「Web 伺服器」同款的多層機箱（下方兩層抽取式機櫃），最上層放大並印上該服務的圖案 */
function tower(kind) {
  let s = '';
  [0, 13].forEach(z => { s += box(-22, -22, z, 44, 44, 12) + L3([-14, 22, z + 6], [6, 22, z + 6]) + dot(14, 22, z + 6, 1.8); });
  s += box(-22, -22, 26, 44, 44, 28);
  /* 圖案縮放到最上層正面中央：正面中心 (0,FY,24) → 最上層中心 z=38 */
  const gf = GLYFIT[kind] || [.96, 0];
  s += `<g class="gl" transform="translate(-19.05,-29) scale(${gf[0]}) translate(19.05,${13 - gf[1]})">${GLYPH[kind]()}</g>`;
  s += dot(16, FY, 30, 1.5);
  return grp(21, s);
}/* NAS：桌上型多槽位 NAS（類似群暉）— 直式硬碟槽 + 狀態燈 */
function nas() {
  let s = box(-25, -20, 0, 50, 40, 46);
  for (let i = 0; i < 4; i++) {
    const x = -20 + i * 10;
    s += facePoly('d-line', [[x, 20, 8], [x + 8, 20, 8], [x + 8, 20, 38], [x, 20, 38]]) + L3([x + 2, 20, 12], [x + 6, 20, 12]) + dot(x + 4, 20, 34, 1.5);
  }
  s += dot(-20, 20, 3.5, 1.6) + dot(-14, 20, 3.5, 1.6);
  return grp(20, s);
}

/* 雲朵外框（網際網路 / CDN / 雲端服務共用），中間只換圖示 */
function cloudShell() {
  const C = [[-46, 12, 18], [-24, -10, 22], [2, -24, 26], [30, -12, 22], [48, 10, 18], [26, 20, 20], [-20, 22, 20], [2, 4, 28]];
  return C.map(c => `<circle class="cl-stroke" cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('') +
    C.map(c => `<circle class="cl-fill" cx="${c[0]}" cy="${c[1]}" r="${c[2] - 0.5}"/>`).join('');
}
const cloudGlobe = () => `<circle class="d-line" cx="2" cy="4" r="15"/><ellipse class="d-line" cx="2" cy="4" rx="6" ry="15"/><path class="d-line" d="M-13,4 H17 M-10,-4 H14 M-10,12 H14"/>`;
/* CDN：地球 + 四個邊緣節點（內容分送到各地）；雲端服務：地球 + 應用程式視窗（SaaS）*/
const cloudCdn = () => {
  const P = [[-24, -9], [28, -9], [-24, 17], [28, 17]];
  return P.map(p => `<path class="d-line" d="M2,4 L${p[0]},${p[1]}"/>`).join('') +
    `<circle class="cl-fill" cx="2" cy="4" r="12.5"/><circle class="d-line" cx="2" cy="4" r="12"/><ellipse class="d-line" cx="2" cy="4" rx="5" ry="12"/><path class="d-line" d="M-10,4 H14"/>` +
    P.map(p => `<circle class="cl-fill" cx="${p[0]}" cy="${p[1]}" r="4.6"/><circle class="d-line" cx="${p[0]}" cy="${p[1]}" r="4.2"/><circle class="d-dot" cx="${p[0]}" cy="${p[1]}" r="1.7"/>`).join('');
};
const cloudAws = () =>
  `<circle class="d-line" cx="-9" cy="2" r="13"/><ellipse class="d-line" cx="-9" cy="2" rx="5" ry="13"/><path class="d-line" d="M-22,2 H4"/>` +
  `<rect class="cl-fill" x="2" y="2" width="30" height="21" rx="3.5"/><rect class="d-line" x="2" y="2" width="30" height="21" rx="3.5"/><path class="d-line" d="M2,8.5 H32"/>` +
  `<circle class="d-dot" cx="6.4" cy="5.3" r="1"/><circle class="d-dot" cx="10" cy="5.3" r="1"/><path class="d-line" d="M7,13 H16 M7,18 H26"/>`;
const ART = {
  switch() {
    let s = box(-40, -26, 0, 80, 52, 14);
    for (let i = 0; i < 6; i++) s += facePoly('d-line', [[-34 + i * 12, 26, 4], [-26 + i * 12, 26, 4], [-26 + i * 12, 26, 10], [-34 + i * 12, 26, 10]]);
    s += arrT(-24, -6, 24, -6, 14) + arrT(24, 8, -24, 8, 14);
    return grp(7, s);
  },
  router() {
    /* 路由器：扁平機身 + 四向轉送箭頭 + 前面板指示燈 + 右側面 LAN/WAN 網路孔 */
    let s = box(-36, -24, 0, 72, 48, 12);
    s += arrT(0, 0, 22, 0, 12) + arrT(0, 0, -22, 0, 12) + arrT(0, 0, 0, 14, 12) + arrT(0, 0, 0, -14, 12);
    for (let i = 0; i < 4; i++) s += dot(-26 + i * 8, 24, 6, 1.8);
    for (let i = 0; i < 4; i++) { const y = -17 + i * 9; s += facePoly('d-line', [[36, y, 3], [36, y + 6, 3], [36, y + 6, 9], [36, y, 9]]); }
    return grp(8, s);
  },
  firewall() { return grp(20, wallBricks()); },
  server(n) {
    n = n || 3;
    let s = '';
    for (let i = 0; i < n; i++) {
      const z = i * 13;
      s += box(-22, -22, z, 44, 44, 12) + L3([-14, 22, z + 6], [6, 22, z + 6]) + dot(14, 22, z + 6, 1.8);
    }
    return grp(n === 3 ? 19 : 13, s);
  },
  database() { return grp(20, cyl(0, 12, 26) + cyl(14, 12, 26) + cyl(28, 12, 26)); },
  lb() {
    /* 負載平衡器：一個入口分流到三個出口 */
    let s = box(-36, -24, 0, 72, 48, 16);
    s += arrT(-30, 0, -8, 0, 16) + arrT(-8, 0, 28, -14, 16) + arrT(-8, 0, 28, 0, 16) + arrT(-8, 0, 28, 14, 16);
    for (let i = 0; i < 3; i++) s += dot(-26 + i * 8, 24, 8, 1.8);
    return grp(12, s);
  },
  laptop() {
    let s = box(-35, -23, 0, 70, 46, 4) + box(-35, -23, 4, 70, 3, 40);
    s += facePoly('d-line', [[-30, -20, 9], [30, -20, 9], [30, -20, 39], [-30, -20, 39]]);
    s += L3([-24, -20, 31], [8, -20, 31]) + L3([-24, -20, 24], [16, -20, 24]) + L3([-24, -20, 17], [0, -20, 17]);
    [-14, -7, 0, 7].forEach(y => { s += L3([-28, y, 4], [28, y, 4]); });
    s += facePoly('d-line', [[-8, 12, 4], [8, 12, 4], [8, 19, 4], [-8, 19, 4]]);
    return grp(22, s);
  },
  desktop() {
    let s = box(-16, -12, 0, 32, 24, 3) + box(-5, -5, 3, 10, 6, 10) + box(-34, -4, 13, 68, 5, 40);
    s += facePoly('d-line', [[-30, 1, 17], [30, 1, 17], [30, 1, 49], [-30, 1, 49]]);
    s += L3([-22, 1, 40], [10, 1, 40]) + L3([-22, 1, 32], [18, 1, 32]);
    return grp(29, s);
  },
  phone() {
    /* 智慧型手機：窄邊框、螢幕上的 App 圖示、聽筒/鏡頭、底部指示條、側邊按鍵 */
    let s = box(-14, -3, 0, 28, 6, 56);
    s += facePoly('d-line', [[-11, 3, 7], [11, 3, 7], [11, 3, 50], [-11, 3, 50]]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = -9 + c * 6.4, z = 38 - r * 8; s += facePoly('d-line', [[x, 3, z], [x + 4.6, 3, z], [x + 4.6, 3, z + 4.6], [x, 3, z + 4.6]]); }
    s += L3([-8, 3, 13], [8, 3, 13]) + L3([-4, 3, 3.5], [4, 3, 3.5]) + L3([-4, 3, 53], [2, 3, 53]) + dot(6, 3, 53, 1.1);
    s += L3([14, 0, 34], [14, 0, 42]);
    return grp(28, s);
  },
  cloud() { return cloudShell() + cloudGlobe(); },  printer() {
    /* 印表機：灰色上蓋 + 機身、後方進紙匣與直立紙張、前方出紙槽與吐出的列印紙、狀態按鈕 */
    let s = box(-30, -20, 0, 60, 40, 14) + box(-30, -20, 14, 60, 40, 5);
    s += box(-22, -13, 19, 3, 6, 11) + box(19, -13, 19, 3, 6, 11);
    s += facePoly('d-top', [[-17, -10, 19], [17, -10, 19], [17, -10, 44], [-17, -10, 44]]);
    s += L3([-11, -10, 38], [-1, -10, 38]) + L3([-11, -10, 32], [11, -10, 32]) + L3([-11, -10, 26], [11, -10, 26]);
    s += facePoly('d-line', [[-17, 20, 3], [17, 20, 3], [17, 20, 9], [-17, 20, 9]]);
    s += facePoly('d-top', [[-14, 20, 3], [14, 20, 3], [16, 33, 3], [-16, 33, 3]]);
    s += L3([-9, 24, 3], [9, 24, 3]) + L3([-10, 28, 3], [6, 28, 3]);
    s += dot(21, 20, 11, 2) + dot(27, 20, 11, 2);
    return grp(14, s);
  },
  /* 監視器：壁掛式槍型攝影機（底座 + 立柱 + 轉接頭 + 機身 + 遮陽罩 + 鏡頭） */
  camera() {
    let s = `<ellipse class="d-top" cx="0" cy="22" rx="17" ry="8"/><path class="d-l" d="M-17,22 V26 A17,8 0 0 0 17,26 V22"/>` +
      `<rect class="d-l" x="-3" y="-4" width="6" height="26"/><circle class="d-top" cx="0" cy="-5" r="5"/>`;
    s += `<g transform="translate(2,-17) rotate(-14)"><rect class="d-l" x="-24" y="-10" width="50" height="20" rx="3"/>` +
      `<path class="d-top" d="M-24,-10 L-31,-15 H8 L15,-10 Z"/>` +
      `<rect class="d-top" x="-33" y="-8" width="9" height="16" rx="2"/><ellipse class="d-line" cx="-33" cy="0" rx="2.6" ry="6.5"/><circle class="d-dot" cx="-33" cy="0" r="1.6"/>` +
      `<path class="d-line" d="M14,-4 H22 M14,2 H22"/><circle class="d-dot" cx="20" cy="-6.5" r="1.2"/></g>`;
    return s;
  },  /* 儲存陣列：多顆硬碟抽取槽 */
  storage() {
    /* SAN 磁碟陣列：兩層機架式磁碟櫃，直立硬碟槽 + 光纖埠（LC） */
    let s = '';
    [0, 16].forEach(z => {
      s += box(-34, -24, z, 68, 48, 14);
      for (let c = 0; c < 6; c++) {
        const x = -30 + c * 8;
        s += facePoly('d-line', [[x, 24, z + 3], [x + 6, 24, z + 3], [x + 6, 24, z + 11], [x, 24, z + 11]]) + dot(x + 3, 24, z + 5, 0.9);
      }
      s += dot(24, 24, z + 5, 1.5) + dot(29, 24, z + 5, 1.5) + dot(26.5, 24, z + 10, 1.5);
    });
    return grp(14, s);
  }
};
['dns', 'dhcp', 'ad', 'radius', 'mail', 'ntp', 'syslog', 'app', 'vm'].forEach(k => { ART[k] = () => tower(k); });
ART.file = nas;
/* ---- 追加元件 ---- */
/* ---- 無線 / 數據機 / 電話（重繪）---- */
ART.ap = () => {
  let s = box(-30, -16, 0, 60, 32, 8) + box(-27, -13, 8, 4, 4, 26) + box(23, -13, 8, 4, 4, 26);
  s += dot(-25, -11, 34, 2.4) + dot(25, -11, 34, 2.4);
  for (let i = 0; i < 4; i++) s += dot(-18 + i * 7, 16, 4, 1.6);
  s += `<g transform="translate(9.5,0)">`;
  [7, 13].forEach(r => { s += `<path class="d-line" d="M${-r * .8},${-40 - r * .6} A${r},${r} 0 0 1 ${r * .8},${-40 - r * .6}"/>`; });
  s += `<circle class="d-dot" cx="0" cy="-35" r="2"/></g>`;
  return grp(12, s);
};
ART.wlc = () => {
  let s = box(-38, -22, 0, 76, 44, 22);
  [4, 8, 12].forEach(r => { s += fl(arcPts(-22, 5, r, 0.85, Math.PI - 0.85)); });
  s += dot(-22, FY, 5, 1.6);
  for (let i = 0; i < 4; i++) s += facePoly('d-line', [[-4 + i * 10, 22, 12], [4 + i * 10, 22, 12], [4 + i * 10, 22, 18], [-4 + i * 10, 22, 18]]) + dot(i * 10, 22, 7, 1.2);
  s += arrT(-20, -4, 20, -4, 22) + arrT(20, 8, -20, 8, 22);
  return grp(11, s);
};
ART.modem = () => {
  /* 纜線／DSL 數據機：扁平機身 + 前面板指示燈 + 頂面上下行箭頭 + 後方同軸電纜接頭 */
  let s = box(-34, -18, 0, 68, 36, 16);
  s += arrT(-22, -8, 22, -8, 16) + arrT(22, 8, -22, 8, 16);
  s += L3([34, -8, 8], [48, -8, 8]) + dot(48, -8, 8, 2.4) + L3([34, 8, 8], [44, 8, 8]) + dot(44, 8, 8, 1.8);
  for (let i = 0; i < 5; i++) s += dot(-26 + i * 8, 18, 7, 1.7);
  s += facePoly('d-line', [[18, 18, 3], [30, 18, 3], [30, 18, 11], [18, 18, 11]]);
  return grp(12, s);
};
ART.ipphone = () => {
  /* 桌上型 IP 電話（正視圖）：斜面底座 + 按鍵 + 顯示器 + 話筒 */
  let s = `<path class="d-l" d="M-34,20 L-28,-4 H28 L34,20 Z"/><path class="d-top" d="M-28,-4 L-22,-14 H22 L28,-4 Z"/>`;
  s += `<rect class="d-line" x="-16" y="-11" width="32" height="5" rx="1"/>`;
  [-14, -7, 0, 7, 14].forEach(x => [3, 9, 15].forEach(y => { s += `<circle class="d-dot" cx="${x}" cy="${y}" r="1.7"/>`; }));
  s += `<path class="d-top" d="M-38,-18 Q-38,-27 -28,-27 H28 Q38,-27 38,-18 V-9 H26 V-17 H-26 V-9 H-38 Z"/>`;
  s += `<path class="d-line" d="M-38,-12 H-26 M26,-12 H38"/>`;
  return grp(-4, s);
};
ART.tablet = () => grp(20, box(-25, -4, 0, 50, 8, 40) + facePoly('d-line', [[-21, 4, 4], [21, 4, 4], [21, 4, 36], [-21, 4, 36]]) + dot(0, 4, 2, 1.2) + dot(0, 4, 38.2, 1) + [0, 1].map(r => [0, 1, 2, 3].map(c => { const x = -16 + c * 9, z = 25 - r * 10; return facePoly('d-line', [[x, 4, z], [x + 6, 4, z], [x + 6, 4, z + 6], [x, 4, z + 6]]); }).join('')).join('') + L3([-18, 4, 9], [18, 4, 9]));
ART.iot = () => {
  let s = cyl(0, 10, 16) + `<circle class="d-dot" cx="0" cy="-10" r="2.4"/>`;
  [9, 16, 23].forEach(r => { s += `<path class="d-line" d="M${-r * .7},${-22 - r * .7} A${r},${r} 0 0 1 ${r * .7},${-22 - r * .7}"/>`; });
  return grp(10, s);
};
ART.l3switch = () => {
  let s = '';
  [0, 14].forEach(z => {
    s += box(-40, -26, z, 80, 52, 12);
    for (let i = 0; i < 6; i++) s += facePoly('d-line', [[-34 + i * 12, 26, z + 3], [-26 + i * 12, 26, z + 3], [-26 + i * 12, 26, z + 9], [-34 + i * 12, 26, z + 9]]);
  });
  s += arrT(-24, -6, 24, -6, 26) + arrT(24, 8, -24, 8, 26);
  return grp(12, s);
};
ART.container = () => {
  const c = (x, z) => box(x, -13, z, 26, 26, 22) + L3([x + 13, 13, z + 3], [x + 13, 13, z + 19]);
  return grp(18, c(-30, 0) + c(4, 0) + c(-13, 24));
};
ART.cache = () => grp(14, cyl(0, 28, 22) + `<path class="d-line" d="M4,-27 L-8,-12 H0 L-4,-2 L9,-17 H1 Z"/>`);
ART.mq = () => {
  let s = box(-42, -14, 0, 84, 28, 18);
  for (let i = 0; i < 5; i++) s += facePoly('d-line', [[-36 + i * 15, 14, 4], [-26 + i * 15, 14, 4], [-26 + i * 15, 14, 14], [-36 + i * 15, 14, 14]]);
  s += arrT(-28, 0, 28, 0, 18);
  return grp(10, s);
};
ART.vpn = ART.firewall;
/* WAF：磚牆 + 盾牌與勾勾 */
ART.waf = () => grp(20, wallBricks() +
  wf('d-top', [[-18, 6], [18, 6], [18, 34], [-18, 34]]) +
  wl([[-9, 30], [9, 30], [9, 21], [0, 10], [-9, 21], [-9, 30]]) + wl([[-4, 20], [-1, 16], [5, 24]]));
/* IDS/IPS：磚牆 + 偵測之眼 */
ART.ids = () => {
  const xs = Array.from({ length: 13 }, (_, i) => -14 + i * 28 / 12);
  const up = xs.map(x => [x, 20 + 9 * (1 - (x / 14) ** 2)]), lo = xs.map(x => [x, 20 - 9 * (1 - (x / 14) ** 2)]);
  return grp(20, wallBricks() + wf('d-top', [[-18, 6], [18, 6], [18, 34], [-18, 34]]) + wl(up) + wl(lo) + dot(0, FW, 20, 3.6));
};
ART.proxy = () => {
  const s = box(-36, -24, 0, 72, 48, 20) + arrT(-26, -7, 26, -7, 20) + arrT(26, 8, -26, 8, 20) + dot(-26, 24, 10, 1.8) + dot(-18, 24, 10, 1.8) + dot(-10, 24, 10, 1.8);
  return grp(10, s);
};
ART.cdn = () => cloudShell() + cloudCdn();
ART.saas = () => cloudShell() + cloudAws();

/* 電視 / 電視盒子 / 音樂串流機 */
ART.tv = () => {
  let s = box(-18, -10, 0, 36, 20, 3) + box(-4, -3, 3, 8, 6, 9) + box(-42, -4, 12, 84, 7, 46);
  s += facePoly('d-line', [[-38, 3, 16], [38, 3, 16], [38, 3, 54], [-38, 3, 54]]);
  s += L3([-28, 3, 45], [6, 3, 45]) + L3([-28, 3, 37], [18, 3, 37]) + dot(0, 3, 13.5, 1.2);
  return grp(30, s);
};
ART.tvbox = () => {
  let s = box(-28, -22, 0, 56, 44, 10);
  s += L3([-16, 22, 5], [4, 22, 5]) + dot(18, 22, 5, 1.8);
  s += L3([-8, -8, 10], [10, 0, 10], [-8, 8, 10], [-8, -8, 10]);
  s += `<path class="d-line" d="M-12,-14 H-4 M-12,-18 H4" opacity="0"/>`;
  return grp(5, s);
};
ART.streamer = () => {
  let s = box(-36, -18, 0, 72, 36, 14);
  s += facePoly('d-line', [[-28, 18, 4], [-6, 18, 4], [-6, 18, 10], [-28, 18, 10]]) + dot(8, 18, 7, 2.6) + dot(20, 18, 7, 1.6) + dot(28, 18, 7, 1.6);
  s += `<ellipse class="d-top" cx="6" cy="-44" rx="6" ry="4.2"/><path class="d-line" d="M12,-44 V-66 Q23,-64 23,-55"/>`;
  [9, 15].forEach(r => { s += `<path class="d-line" d="M${22},${-52 - r * .6} A${r},${r} 0 0 1 ${22},${-52 + r * .6}" opacity=".0"/>`; });
  return grp(9, s);
};ART.amp = () => {
  let s = box(-40, -20, 0, 80, 40, 16);
  s += facePoly('d-line', [[-2, 20, 5], [22, 20, 5], [22, 20, 11], [-2, 20, 11]]) + L3([1, 20, 8], [14, 20, 8]);
  s += dot(-28, 20, 8, 4.6) + dot(-28, 20, 8, 1.4) + dot(-12, 20, 8, 2.6) + dot(30, 20, 11, 1.6) + dot(30, 20, 5, 1.6);
  for (let x = -26; x <= 26; x += 9) s += L3([x, -13, 16], [x, 13, 16]);
  return grp(8, s);
};
/* 監視器主機（NVR/DVR）：機架式錄影主機，前面板硬碟槽 + 指示燈 + 電源鍵，頂面散熱線 */
ART.nvr = () => {
  let s = box(-38, -20, 0, 76, 40, 18);
  s += facePoly('d-line', [[-32, 20, 4], [4, 20, 4], [4, 20, 14], [-32, 20, 14]]) + L3([-28, 20, 9], [-12, 20, 9]) + dot(-4, 20, 9, 1.4);
  s += facePoly('d-line', [[10, 20, 4], [22, 20, 4], [22, 20, 14], [10, 20, 14]]) + L3([13, 20, 9], [19, 20, 9]);
  s += dot(28, 20, 12, 1.6) + dot(28, 20, 6, 2.4);
  s += L3([-30, -10, 18], [-6, -10, 18]) + L3([-30, -4, 18], [-6, -4, 18]);
  return grp(9, s);
};
/* 迷你電腦（NUC 類）：小型方形機身，頂面內縮面板，正面 USB 孔與電源鍵 */
ART.minipc = () => {
  let s = box(-26, -26, 0, 52, 52, 16);
  s += facePoly('d-line', [[-20, -20, 16], [20, -20, 16], [20, 20, 16], [-20, 20, 16]]);
  s += facePoly('d-line', [[-18, 26, 5], [-8, 26, 5], [-8, 26, 9], [-18, 26, 9]]) + facePoly('d-line', [[-4, 26, 5], [6, 26, 5], [6, 26, 9], [-4, 26, 9]]) + dot(16, 26, 8, 2.2);
  return grp(11, s);
};
const DEVICES = {
  laptop: { cat: 'end', ip: '192.168.1.10' },
  desktop: { cat: 'end', ip: '192.168.1.11' },
  minipc: { cat: 'end', ip: '192.168.1.12' },
  phone: { cat: 'end', ip: '192.168.1.20' },
  printer: { cat: 'end', ip: '192.168.1.30' },
  camera: { cat: 'end', ip: '192.168.1.40' },
  nvr: { cat: 'end', ip: '192.168.1.41' },
  tablet: { cat: 'end', ip: '192.168.1.21' },
  ipphone: { cat: 'end', ip: '192.168.10.50' },
  iot: { cat: 'end', ip: '192.168.30.5' },
  tv: { cat: 'end', ip: '192.168.40.10' },
  tvbox: { cat: 'end', ip: '192.168.40.11' },
  streamer: { cat: 'end', ip: '192.168.40.12' },
  amp: { cat: 'end', ip: '192.168.40.13' },
  router: { cat: 'net', ip: '192.168.1.1' },
  switch: { cat: 'net', ip: '' },
  l3switch: { cat: 'net', ip: '' },
  ap: { cat: 'net', ip: '' },
  wlc: { cat: 'net', ip: '' },
  modem: { cat: 'net', ip: '' },
  firewall: { cat: 'net', ip: '' },
  waf: { cat: 'net', ip: '' },
  ids: { cat: 'net', ip: '' },
  vpn: { cat: 'net', ip: '' },
  proxy: { cat: 'net', ip: '' },
  lb: { cat: 'net', ip: '' },
  server: { cat: 'srv', ip: '203.0.113.10' },
  app: { cat: 'srv', ip: '10.0.1.20' },
  database: { cat: 'srv', ip: '10.0.0.5' },
  cache: { cat: 'srv', ip: '10.0.0.6' },
  mq: { cat: 'srv', ip: '10.0.0.7' },
  container: { cat: 'srv', ip: '10.0.5.10' },
  dns: { cat: 'srv', ip: '8.8.8.8' },
  dhcp: { cat: 'srv', ip: '192.168.1.2' },
  ad: { cat: 'srv', ip: '10.0.0.10' },
  radius: { cat: 'srv', ip: '10.0.0.11' },
  mail: { cat: 'srv', ip: '10.0.0.25' },
  file: { cat: 'srv', ip: '10.0.0.30' },
  storage: { cat: 'srv', ip: '10.0.4.10' },
  vm: { cat: 'srv', ip: '10.0.3.10' },
  ntp: { cat: 'srv', ip: '10.0.0.123' },
  syslog: { cat: 'srv', ip: '10.0.0.50' },
  cloud: { cat: 'cloud', ip: '' },
  cdn: { cat: 'cloud', ip: '' },
  saas: { cat: 'cloud', ip: '' }
};
const CATS = ['end', 'net', 'srv', 'cloud'];
/* 元件庫排列：依「使用情境」由常用到進階 */
const DEVICE_ORDER = {
  end: ['laptop', 'desktop', 'minipc', 'tablet', 'phone', 'ipphone', 'printer', 'camera', 'nvr', 'iot', 'tv', 'tvbox', 'streamer', 'amp'],
  net: ['router', 'switch', 'l3switch', 'ap', 'wlc', 'modem', 'firewall', 'waf', 'ids', 'vpn', 'proxy', 'lb'],
  srv: ['server', 'app', 'database', 'cache', 'mq', 'container', 'dns', 'dhcp', 'ad', 'radius', 'mail', 'file', 'storage', 'vm', 'ntp', 'syslog'],
  cloud: ['cloud', 'cdn', 'saas']
};
const devicesOf = cat => (DEVICE_ORDER[cat] || []).filter(k => DEVICES[k]);

/* 圖示頂端 y（用來擺放上方標籤）與預設標籤 */
const TAG_TOP = { laptop: -51, desktop: -43, minipc: -31, phone: -38, printer: -42, camera: -24, nvr: -38, router: -34, switch: -40, ap: -26, wlc: -26, modem: -30, firewall: -46,
  waf: -46, ids: -46, vpn: -46, proxy: -40, lb: -34, server: -41, app: -44, database: -38, dns: -44, dhcp: -44, ad: -44, radius: -44, mail: -44, file: -44,
  storage: -43, vm: -44, ntp: -44, syslog: -44, cloud: -52, cdn: -52, saas: -52 };
/* 預設標籤：依「功能群組」配色 —— 交換/路由 L2 綠、L3 藍；無線 青；安全 紅/橘/紫；服務 藍系；資料 橘/洋紅；雲端 綠/紫 */
const DEFAULT_TAG = {
  switch: { t: 'L2', c: '#12a56b' }, l3switch: { t: 'L3', c: '#1f6fe8' }, router: { t: 'L3', c: '#1f6fe8' },
  ap: { t: 'Wi-Fi', c: '#0e95a3' }, wlc: { t: 'WLC', c: '#0b7285' }, lb: { t: 'LB', c: '#2f9e8f' },
  vpn: { t: 'VPN', c: '#7656e0' }, waf: { t: 'WAF', c: '#e5484d' }, ids: { t: 'IDS/IPS', c: '#d9622b' }, proxy: { t: 'PROXY', c: '#d99a00' },
  dns: { t: 'DNS', c: '#1f6fe8' }, dhcp: { t: 'DHCP', c: '#2aa7d6' }, ntp: { t: 'NTP', c: '#8c6d46' }, ad: { t: 'AD', c: '#c0399f' }, radius: { t: 'RADIUS', c: '#3a7d9c' },
  mail: { t: 'MAIL', c: '#6b8e23' }, syslog: { t: 'LOG', c: '#7a869a' }, file: { t: 'NAS', c: '#5d6f95' }, storage: { t: 'SAN', c: '#5d6f95' },
  app: { t: 'APP', c: '#0a78f5' }, cache: { t: 'CACHE', c: '#d9622b' }, mq: { t: 'MQ', c: '#c0399f' }, container: { t: 'K8S', c: '#2aa7d6' }, vm: { t: 'VM', c: '#7656e0' },
  nvr: { t: 'NVR', c: '#e5484d' }, iot: { t: 'IoT', c: '#12a56b' }, ipphone: { t: 'VoIP', c: '#7656e0' },
  cdn: { t: 'CDN', c: '#12a56b' }, saas: { t: 'SaaS', c: '#7656e0' }
};
/* 使用者可挑選的標籤預設：依用途分組（分層 / 範圍 / 角色），文字與顏色皆可自訂 */
const TAG_PRESETS = [
  { t: 'L1', c: '#8c6d46', zh: 'Layer 1 實體層', en: 'Layer 1 Physical' },
  { t: 'L2', c: '#12a56b', zh: 'Layer 2 資料連結層', en: 'Layer 2 Data link' },
  { t: 'L3', c: '#1f6fe8', zh: 'Layer 3 網路層', en: 'Layer 3 Network' },
  { t: 'L4', c: '#d9822b', zh: 'Layer 4 傳輸層', en: 'Layer 4 Transport' },
  { t: 'L7', c: '#7656e0', zh: 'Layer 7 應用層', en: 'Layer 7 Application' },
  { t: 'WAN', c: '#e5484d', zh: '廣域網路', en: 'WAN' },
  { t: 'LAN', c: '#0e95a3', zh: '區域網路', en: 'LAN' },
  { t: 'DMZ', c: '#d99a00', zh: '非軍事區', en: 'DMZ' },
  { t: 'VLAN', c: '#c0399f', zh: '虛擬區網', en: 'VLAN' },
  { t: 'VPN', c: '#7656e0', zh: '虛擬私有網路', en: 'VPN' },
  { t: 'Wi-Fi', c: '#2aa7d6', zh: '無線網路', en: 'Wireless' },
  { t: 'Core', c: '#1f6fe8', zh: '核心層', en: 'Core layer' },
  { t: 'Edge', c: '#d99a00', zh: '邊界／邊緣', en: 'Edge' },
  { t: 'HA', c: '#5d6f95', zh: '高可用', en: 'High availability' },
  { t: 'Active', c: '#12a56b', zh: '主要（運作中）', en: 'Active' },
  { t: 'Standby', c: '#7a869a', zh: '備援（待命）', en: 'Standby' },
  { t: 'Primary', c: '#1f6fe8', zh: '主節點', en: 'Primary' },
  { t: 'Backup', c: '#d9822b', zh: '備份', en: 'Backup' }
];function contrastOn(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#fff';
  const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 170 ? '#10204a' : '#fff';
}
const _tw = s => { let w = 0; for (const c of s) w += c.charCodeAt(0) > 255 ? 10.5 : 6.6; return w; };
/* 圖示上方標籤：tag===null → 用該設備預設；'' → 隱藏；其他 → 自訂文字 */
function tagInfo(n) {
  const d = DEFAULT_TAG[n.type];
  const text = n.tag == null ? (d ? d.t : '') : n.tag;
  if (!text) return null;
  return { text, color: n.tagColor || (d ? d.c : '#3b7bff') };
}
/* 實際量測圖示邊界（上緣放標籤、下緣決定文字起點，避免文字被圖示遮住） */
const _bb = {};
function artBox(type) {
  if (_bb[type]) return _bb[type];
  let r = { top: TAG_TOP[type] != null ? TAG_TOP[type] : -45, bot: 44 };
  try {
    const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('class', 'stage'); sv.style.cssText = 'position:absolute;left:-999px;top:0;width:300px;height:300px;visibility:hidden';
    const g = document.createElementNS(NS, 'g'); g.innerHTML = deviceArt(type); sv.appendChild(g); document.body.appendChild(sv);
    const b = g.getBBox(); sv.remove();
    if (b.height > 0) r = { top: b.y - (type === 'cloud' || type === 'cdn' || type === 'saas' ? 3 : 1), bot: b.y + b.height + (type === 'cloud' || type === 'cdn' || type === 'saas' ? 3 : 1) };
  } catch (e) { }
  return (_bb[type] = r);
}
function tagSvg(n) {
  const ti = tagInfo(n); if (!ti) return '';
  const w = _tw(ti.text) + 14, top = artBox(n.type).top;
  return `<g class="d-tag" transform="translate(0,${top - 17})"><rect x="${(-w / 2).toFixed(1)}" y="-8.5" width="${w.toFixed(1)}" height="17" rx="3.5" fill="${ti.color}"/>` +
    `<text y="4" fill="${contrastOn(ti.color)}">${esc(ti.text)}</text></g>`;
}
const _artCache = {};
function deviceArt(type) {
  if (!_artCache[type]) _artCache[type] = (ART[type] || ART.server)();
  return _artCache[type];
}
const devName = type => t('dev_' + type);
