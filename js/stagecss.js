/* 畫布（SVG）專用樣式：同時用於網頁與匯出 SVG/PNG */
const STAGE_VARS = ['--bg', '--panel', '--panel2', '--ink', '--ink-soft', '--ink-muted', '--stroke', '--dev-fill', '--dev-top',
  '--line','--line-soft','--line-mid', '--grid', '--accent', '--accent2', '--glow', '--lane', '--shadow', '--canvas'];
const STAGE_CSS = `
.stage{font-family:'Noto Sans Mono',ui-monospace,Consolas,'PingFang TC','Microsoft JhengHei',monospace;user-select:none;-webkit-user-select:none;touch-action:none;display:block}
.stage .grid-bg{fill:url(#iso-grid)}
.stage .grid-line{stroke:var(--grid);stroke-width:1;fill:none}
.stage .d-top{fill:var(--dev-top);stroke:var(--stroke);stroke-width:2;stroke-linejoin:round}
.stage .d-l,.stage .d-r{fill:var(--dev-fill);stroke:var(--stroke);stroke-width:2;stroke-linejoin:round}
.stage .d-line{fill:none;stroke:var(--stroke);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.stage .d-dot{fill:var(--stroke)}
.stage .gl .d-line{stroke-width:2.3}
.stage .d-shadow{fill:var(--shadow)}
.stage .cl-stroke{fill:var(--dev-fill);stroke:var(--stroke);stroke-width:5}
.stage .cl-fill{fill:var(--dev-fill);stroke:none}
.stage .n-name{font-weight:800;fill:var(--ink);text-anchor:middle}
.stage .n-line{font-weight:500;fill:var(--ink-soft);text-anchor:middle}
.stage .node{cursor:grab}
.stage .node .hit{fill:transparent}
.stage .node .sel-box{display:none;fill:none;stroke:var(--accent2);stroke-width:1.5;stroke-dasharray:5 4}
.stage .node.sel .sel-box{display:block}
.stage .node.pick .sel-box{display:block;stroke:#f2ac0a}
.stage .node .port{fill:var(--panel);stroke:var(--accent2);stroke-width:2;opacity:0;cursor:crosshair;transition:opacity .15s}
.stage .node:hover .port,.stage .node.sel .port{opacity:1}
.stage .node.on .art{filter:drop-shadow(0 0 7px var(--accent2))}
.stage .link{fill:none;stroke:var(--lane);stroke-width:2;stroke-dasharray:6 5}
.stage .link.sel{stroke:var(--accent2);stroke-width:3}
.stage .link-hit{fill:none;stroke:transparent;stroke-width:16;cursor:pointer}
.stage .link-label{fill:var(--ink-soft);text-anchor:middle;paint-order:stroke;stroke:var(--canvas);stroke-width:4px}
.stage .tmp-link{fill:none;stroke:var(--accent2);stroke-width:2.4;stroke-dasharray:6 5}
.stage .box-sel{fill:var(--glow);stroke:var(--accent2);stroke-width:1}
.stage .lane-on{fill:none;stroke-width:2.8;stroke-dasharray:6 5;animation:lane-flow .55s linear infinite}
@keyframes lane-flow{to{stroke-dashoffset:-11}}
.stage .pulse{fill:none;stroke-width:2.5;transform-box:fill-box;transform-origin:center;animation:pulse .9s ease-out forwards}
@keyframes pulse{from{transform:scale(.7);opacity:.95}to{transform:scale(1.5);opacity:0}}
.stage .n-frame{fill:var(--panel);fill-opacity:.92;stroke:var(--line);stroke-width:1.2}
.stage .n-frame.x.in{fill:var(--panel2);stroke:var(--line-mid)}
.stage .d-tag text{font-size:10px;font-weight:800;text-anchor:middle;letter-spacing:.04em}
.stage .link.k-fiber{stroke-dasharray:none;stroke-width:2.6}
.stage .link.k-wifi{stroke-dasharray:2 6;stroke-linecap:round;stroke-width:2.6}
.stage .link.k-wan{stroke-dasharray:14 6}
.stage .link.k-vpn{stroke:#7656e0;stroke-dasharray:10 4 2 4}
.stage .link.k-serial{stroke-dasharray:1 4;stroke-width:3}
.stage .link-pill rect{fill:var(--panel);stroke:var(--line-mid);stroke-width:1}
.stage .link-pill text{fill:var(--ink);text-anchor:middle;font-weight:600}
.stage .link-end{fill:var(--ink-muted);text-anchor:middle;paint-order:stroke;stroke:var(--canvas);stroke-width:3.5px}
.stage .link-endpill rect{fill:var(--panel);stroke:var(--line-mid);stroke-width:1}
.stage .link-endpill text{fill:var(--ink-soft);text-anchor:middle;font-weight:600}
.stage .link-arrow{pointer-events:none}
.stage .fx-ring{fill:none;stroke:var(--accent2);stroke-width:3.5;pointer-events:none;transform-box:fill-box;transform-origin:center;animation:fx-ring 1s ease-out 2 both}
.stage .fx-ring.r2{animation-delay:.3s}
@keyframes fx-ring{from{transform:scale(.5);opacity:.95}to{transform:scale(1.5);opacity:0}}
.stage .fx-link{fill:none;stroke:var(--accent2);stroke-width:8;stroke-linecap:round;pointer-events:none;opacity:0;animation:fx-link .6s ease-in-out 3}
@keyframes fx-link{0%,100%{opacity:0}50%{opacity:.8}}
.stage .node.flash .art{animation:node-flash .55s ease-in-out 3}
@keyframes node-flash{0%,100%{filter:none}50%{filter:drop-shadow(0 0 16px var(--accent2))}}
.stage .tmp-link.ok{stroke-width:3.4;stroke-dasharray:none}
.stage .node.link-src .sel-box{display:block;stroke:#f2ac0a;stroke-dasharray:none;stroke-width:2}
.stage .node.link-tgt .sel-box{display:block;stroke:var(--accent2);stroke-dasharray:none;stroke-width:3;fill:var(--accent2);fill-opacity:.14}
.stage .node.link-tgt .art{filter:drop-shadow(0 0 12px var(--accent2))}
.stage .link-x{cursor:pointer}
.stage .link-x circle{fill:#e5484d;stroke:#fff;stroke-width:1.5}
.stage .link-x path{stroke:#fff;stroke-width:2;stroke-linecap:round;fill:none}
.stage .g-fill{pointer-events:none}
.stage .g-border{fill:none;stroke-width:2;stroke-dasharray:8 5;pointer-events:stroke;cursor:move}
.stage .group.sel .g-border{stroke-width:3}
.stage .g-head{cursor:move}
.stage .g-label{font-size:13px;font-weight:800;fill:var(--ink);pointer-events:none}
.stage .g-bgonly{pointer-events:none}
.stage .g-hit{fill:none;stroke:transparent;stroke-width:14;pointer-events:stroke;cursor:move}
.stage .gh{fill:var(--panel);stroke:var(--accent2);stroke-width:2}
.stage .packet-label{font-size:12px;font-weight:800;letter-spacing:.05em;fill:#fff;text-anchor:middle}
.stage .packet-info{font-size:11.5px;font-weight:600;fill:var(--ink);text-anchor:middle}
.stage .packet-body{fill:var(--panel);stroke-width:1.5}
`;

