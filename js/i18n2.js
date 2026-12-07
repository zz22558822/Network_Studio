/* 追加的介面字串（與 i18n.js 合併） */
Object.assign(I18N.zh, {
  cx_edit: '編輯屬性', cx_editLink: '編輯連線', cx_copy: '複製', cx_cut: '剪下', cx_paste: '貼上', cx_dup: '建立副本', cx_del: '刪除',
  cx_flowTo: '建立流量到…', cx_connectTo: '連線到…', cx_disconnect: '取消連接…', cx_addDev: '新增元件', cx_addGroup: '新增群組框', cx_selAll: '全選',
  cx_undo: '復原', cx_redo: '重做', cx_fit: '符合畫面', cx_linkKind: '連線類型', cx_flowAB: '建立流量 {a} → {b}', cx_flowBA: '建立流量 {b} → {a}',
  cx_title: '顯示標題', cx_color: '群組顏色', cx_none: '（沒有可選的元件）', cx_pasted: '已貼上', cx_copied: '已複製', cx_copyGrp: '複製（含內部元件）', cx_conn2: '連線 / 取消連線'
});
Object.assign(I18N.en, {
  cx_edit: 'Edit properties', cx_editLink: 'Edit link', cx_copy: 'Copy', cx_cut: 'Cut', cx_paste: 'Paste', cx_dup: 'Duplicate', cx_del: 'Delete',
  cx_flowTo: 'Create flow to…', cx_connectTo: 'Connect to…', cx_disconnect: 'Disconnect…', cx_addDev: 'Add component', cx_addGroup: 'Add group frame', cx_selAll: 'Select all',
  cx_undo: 'Undo', cx_redo: 'Redo', cx_fit: 'Fit to view', cx_linkKind: 'Link type', cx_flowAB: 'Create flow {a} → {b}', cx_flowBA: 'Create flow {b} → {a}',
  cx_title: 'Show title', cx_color: 'Group color', cx_none: '(no devices available)', cx_pasted: 'Pasted', cx_copied: 'Copied', cx_copyGrp: 'Copy (with contained devices)', cx_conn2: 'Connect / Disconnect'
});
I18N.zh.mixed = '混合'; I18N.zh.multiTip = '以下設定會一次套用到所有選取的元件。';
I18N.en.mixed = 'Mixed'; I18N.en.multiTip = 'These settings apply to every selected device.';
I18N.zh.sc.push(['Ctrl+C / X / V', '複製 / 剪下 / 貼上'], ['右鍵', '快速選單']);
I18N.en.sc.push(['Ctrl+C / X / V', 'Copy / Cut / Paste'], ['Right-click', 'Context menu']);


Object.assign(I18N.zh, {
  dev_tablet: '平板', dev_ipphone: 'IP 電話', dev_iot: 'IoT 感測器', dev_l3switch: '核心交換器', dev_cache: '快取 (Redis)', dev_mq: '訊息佇列', dev_container: '容器叢集',
  flowShort: '建立流量', collapse: '收合 / 展開封包流（W）', zoomOut: '縮小', zoomIn: '放大', zoomReset: '重設為 100%',
  alignTitle: '對齊與分佈', al_left: '靠左對齊', al_hcenter: '水平置中', al_right: '靠右對齊', al_top: '靠上對齊', al_vmid: '垂直置中', al_bottom: '靠下對齊', dist_h: '水平等距', dist_v: '垂直等距',
  quickTitle: '快速上手', q1: '從左側元件庫拖曳或點擊加入元件', q2: '拖曳元件右側圓點到另一個元件即可連線', q3: '按 F 建立流量，再依序點兩個元件', q4: '右鍵可開啟快速選單', q5: '按空白鍵播放封包動畫',
  panelEmpty: '尚未選取任何項目', flowAdded: '已新增流量', noResult: '找不到符合的元件'
});
Object.assign(I18N.en, {
  dev_tablet: 'Tablet', dev_ipphone: 'IP Phone', dev_iot: 'IoT Sensor', dev_l3switch: 'Core Switch', dev_cache: 'Cache (Redis)', dev_mq: 'Message Queue', dev_container: 'Container Cluster',
  flowShort: 'New flow', collapse: 'Collapse / expand packet flow (W)', zoomOut: 'Zoom out', zoomIn: 'Zoom in', zoomReset: 'Reset to 100%',
  alignTitle: 'Align & distribute', al_left: 'Align left', al_hcenter: 'Center horizontally', al_right: 'Align right', al_top: 'Align top', al_vmid: 'Center vertically', al_bottom: 'Align bottom', dist_h: 'Distribute horizontally', dist_v: 'Distribute vertically',
  quickTitle: 'Quick start', q1: 'Drag or click a device in the library to add it', q2: 'Drag the dot on a device onto another to connect them', q3: 'Press F, then click two devices to create a flow', q4: 'Right-click for the quick menu', q5: 'Press Space to play the packet animation',
  panelEmpty: 'Nothing selected', flowAdded: 'Flow added', noResult: 'No matching devices'
});
Object.assign(I18N.zh, {
  expTheme: '配色', th_cur: '目前', th_light: '淺色', th_dark: '深色', expBg: '背景', bg_solid: '主題底色', bg_transparent: '透明',
  expGrid: '顯示背景網格', expExpand: '整體背景外擴', expPad: '外擴距離 (px)', expRes: '解析度', expName: '檔名',
  expSize: '輸出尺寸：{w} × {h} px', expCapped: '已縮小至上限', expCancel: '取消', doExport: '匯出'
});
Object.assign(I18N.en, {
  expTheme: 'Theme', th_cur: 'Current', th_light: 'Light', th_dark: 'Dark', expBg: 'Background', bg_solid: 'Theme color', bg_transparent: 'Transparent',
  expGrid: 'Show background grid', expExpand: 'Expand background', expPad: 'Expand by (px)', expRes: 'Resolution', expName: 'File name',
  expSize: 'Output size: {w} × {h} px', expCapped: 'capped at max size', expCancel: 'Cancel', doExport: 'Export'
});
Object.assign(I18N.zh, {
  tog_pal: '顯示／隱藏元件庫 (Q)', tog_side: '顯示／隱藏屬性 (E)', resizeTip: '拖曳調整寬度，雙擊還原', cmdBtn: '快速指令', tip_cmd: '搜尋元件、範例與指令 (Ctrl K)',
  cmd_ph: '輸入元件、範例或指令…', cmd_dev: '新增元件', cmd_ex: '載入範例', cmd_act: '指令', cmd_none: '沒有符合的項目', cmd_hint: '↑↓ 選擇　Enter 執行　Esc 關閉',
  act_fit: '符合畫面', act_undo: '復原', act_redo: '重做', act_png: '匯出 PNG…', act_svg: '匯出 SVG…', act_json: '匯出 JSON', act_link: '複製分享連結', act_theme: '切換淺色／深色',
  act_lang: '切換語言', act_blank: '新增空白畫布', act_play: '播放／暫停', act_selall: '全選', act_togpal: '顯示／隱藏元件庫', act_togside: '顯示／隱藏屬性', act_help: '鍵盤快速鍵', act_togflow: '收合／展開封包流',
  tip_port: '拖曳到另一個元件即可連線', tip_palSearch: '依名稱搜尋元件，例如「路由」或 dns', tip_name: '顯示在畫布上的名稱', tip_ip: 'IP 位址或備註，顯示在名稱下方',
  tip_brand: '品牌，顯示在備註下方', tip_model: '型號，顯示在備註下方', tip_extra: '額外資訊，每行一項（畫布最多顯示 8 行）', tip_tag: '圖示上方的小標籤；留空使用預設',
  tip_type: '變更此元件的類型（圖示）', tip_kind: '連線種類，影響線條樣式', tip_label: '顯示在連線中央的文字', tip_gname: '群組框的標題文字',
  tip_from: '流量來源元件', tip_to: '流量目的元件', tip_proto: '協定，決定封包的顏色與標籤', tip_info: '封包上顯示的說明文字', tip_size: '封包大小（Bytes）',
  tip_seek: '點擊編號：從此步驟開始播放', tip_importBtn: '匯入 JSON 架構檔（也可以把檔案拖進頁面）', tip_examples: '載入範例架構', tip_export: '匯出 JSON、PNG、SVG 或複製分享連結',
  tip_lang: '切換介面語言', tip_play: '播放／暫停（空白鍵）', tip_step: '一次播放一個封包（S）', tip_addFlow: '新增一筆封包流', tip_unlink: '移除這條連線', tip_blank: '新增空白畫布（可用 Ctrl+Z 復原）',
  tip_legend: '點擊流量的協定可在下方表格中更改', tip_theme: '切換淺色／深色',
  helpFoot: '隨時按 ? 可以再次開啟。',
  scg: [
    ['工具', [['V', '選取'], ['H', '平移'], ['C', '連線'], ['F', '建立流量'], ['G', '群組框'], ['Esc', '取消／回到選取']]],
    ['編輯', [['Ctrl+Z / Y', '復原 / 重做'], ['Ctrl+C / X / V', '複製 / 剪下 / 貼上'], ['Ctrl+D', '建立副本'], ['Ctrl+A', '全選'], ['Del', '刪除選取'], ['← ↑ ↓ →', '移動選取（Shift 為 5 倍）'], ['右鍵', '快速選單']]],
    ['播放', [['Space', '播放 / 暫停'], ['S', '單步播放'], ['← / →', '上一步 / 下一步（未選取時）'], ['1 – 9', '跳到第 1–9 步'], ['[ / ]', '減速 / 加速']]],
    ['檢視', [['Q', '顯示／隱藏元件庫（左）'], ['W', '收合／展開封包流（下）'], ['E', '顯示／隱藏屬性（右）'], ['T', '切換淺色／深色'], ['Ctrl+K', '快速指令'], ['滾輪', '縮放'], ['?', '這份快速鍵說明']]]
  ],
  pd_DNS: '網域名稱系統：把網域名稱解析成 IP 位址', pd_TCP: '傳輸控制協定：可靠、有順序的連線（三向交握）', pd_UDP: '使用者資料包協定：無連線、低延遲', pd_HTTP: '超文字傳輸協定：網頁請求與回應',
  pd_TLS: '傳輸層安全性：加密通訊（HTTPS 的基礎）', pd_RESP: '回應封包：對前一個請求的回覆', pd_ICMP: '網際網路控制訊息：ping、錯誤回報', pd_SSH: '安全殼層：加密的遠端登入',
  pd_SQL: '資料庫查詢（SQL）', pd_DHCP: '動態主機設定：自動配發 IP 位址', pd_LDAP: '輕量目錄存取：目錄服務與帳號驗證（AD）', pd_SMTP: '簡易郵件傳輸：寄送電子郵件',
  pd_NTP: '網路時間協定：校時', pd_RADIUS: 'RADIUS：集中式驗證、授權與計費（802.1X）', pd_SYSLOG: 'Syslog：集中式日誌收集', pd_IPSEC: 'IPsec：網路層加密隧道（VPN）'
});
Object.assign(I18N.en, {
  tog_pal: 'Show / hide library (Q)', tog_side: 'Show / hide properties (E)', resizeTip: 'Drag to resize, double-click to reset', cmdBtn: 'Quick actions', tip_cmd: 'Search devices, examples and commands (Ctrl K)',
  cmd_ph: 'Type a device, example or command…', cmd_dev: 'Add device', cmd_ex: 'Load example', cmd_act: 'Command', cmd_none: 'No matches', cmd_hint: '↑↓ select   Enter run   Esc close',
  act_fit: 'Fit to view', act_undo: 'Undo', act_redo: 'Redo', act_png: 'Export PNG…', act_svg: 'Export SVG…', act_json: 'Export JSON', act_link: 'Copy share link', act_theme: 'Toggle light / dark',
  act_lang: 'Switch language', act_blank: 'New blank canvas', act_play: 'Play / pause', act_selall: 'Select all', act_togpal: 'Show / hide library', act_togside: 'Show / hide properties', act_help: 'Keyboard shortcuts', act_togflow: 'Collapse / expand packet flow',
  tip_port: 'Drag onto another device to connect', tip_palSearch: 'Search devices by name, e.g. router or dns', tip_name: 'Name shown on the canvas', tip_ip: 'IP address or note, shown under the name',
  tip_brand: 'Brand, shown under the note', tip_model: 'Model, shown under the note', tip_extra: 'Extra info, one item per line (up to 8 lines on the canvas)', tip_tag: 'Small badge above the icon; leave empty for the default',
  tip_type: 'Change the type (icon) of this device', tip_kind: 'Link type, changes the line style', tip_label: 'Text shown at the middle of the link', tip_gname: 'Title text of the group frame',
  tip_from: 'Source device of the flow', tip_to: 'Destination device of the flow', tip_proto: 'Protocol, sets the packet color and label', tip_info: 'Description shown on the packet', tip_size: 'Packet size (bytes)',
  tip_seek: 'Click the number to start playback from this step', tip_importBtn: 'Import a JSON diagram (you can also drop a file onto the page)', tip_examples: 'Load an example diagram', tip_export: 'Export JSON, PNG, SVG or copy a share link',
  tip_lang: 'Change interface language', tip_play: 'Play / pause (Space)', tip_step: 'Play one packet at a time (S)', tip_addFlow: 'Add a packet flow row', tip_unlink: 'Remove this link', tip_blank: 'New blank canvas (Ctrl+Z to undo)',
  tip_legend: 'Change a flow protocol in the table below', tip_theme: 'Toggle light / dark',
  helpFoot: 'Press ? any time to open this again.',
  scg: [
    ['Tools', [['V', 'Select'], ['H', 'Pan'], ['C', 'Connect'], ['F', 'Create flow'], ['G', 'Group frame'], ['Esc', 'Cancel / back to Select']]],
    ['Edit', [['Ctrl+Z / Y', 'Undo / Redo'], ['Ctrl+C / X / V', 'Copy / Cut / Paste'], ['Ctrl+D', 'Duplicate'], ['Ctrl+A', 'Select all'], ['Del', 'Delete selection'], ['← ↑ ↓ →', 'Nudge selection (Shift = 5×)'], ['Right-click', 'Context menu']]],
    ['Playback', [['Space', 'Play / Pause'], ['S', 'Step'], ['← / →', 'Previous / next step (nothing selected)'], ['1 – 9', 'Jump to step 1–9'], ['[ / ]', 'Slower / faster']]],
    ['View', [['Q', 'Show / hide library (left)'], ['W', 'Collapse / expand packet flow (bottom)'], ['E', 'Show / hide properties (right)'], ['T', 'Toggle light / dark'], ['Ctrl+K', 'Quick actions'], ['Wheel', 'Zoom'], ['?', 'This shortcut list']]]
  ],
  pd_DNS: 'Domain Name System: resolves names to IP addresses', pd_TCP: 'Transmission Control Protocol: reliable, ordered connections (3-way handshake)', pd_UDP: 'User Datagram Protocol: connectionless, low latency', pd_HTTP: 'Hypertext Transfer Protocol: web requests and responses',
  pd_TLS: 'Transport Layer Security: encrypted communication (basis of HTTPS)', pd_RESP: 'Response packet: reply to the previous request', pd_ICMP: 'Internet Control Message Protocol: ping and error reports', pd_SSH: 'Secure Shell: encrypted remote login',
  pd_SQL: 'Database query (SQL)', pd_DHCP: 'Dynamic Host Configuration: hands out IP addresses automatically', pd_LDAP: 'Lightweight Directory Access: directory service and authentication (AD)', pd_SMTP: 'Simple Mail Transfer: sending email',
  pd_NTP: 'Network Time Protocol: clock sync', pd_RADIUS: 'RADIUS: centralized authentication, authorization and accounting (802.1X)', pd_SYSLOG: 'Syslog: centralized log collection', pd_IPSEC: 'IPsec: network-layer encrypted tunnel (VPN)'
});
Object.assign(I18N.zh, { expPreview: '預覽', expSecLook: '外觀', expSecRange: '範圍', expSecOut: '輸出' });
Object.assign(I18N.en, { expPreview: 'Preview', expSecLook: 'Appearance', expSecRange: 'Range', expSecOut: 'Output' });
Object.assign(I18N.zh, { cmd_mv: '移動', cmd_open: '執行', cmd_cl: '關閉', cmd_cnt: '項', lang_title: '語言', lang_zh: '中文（繁體）', lang_en: '英文', lang_pin: '固定顯示屬性面板' });
Object.assign(I18N.en, { cmd_mv: 'Move', cmd_open: 'Run', cmd_cl: 'Close', cmd_cnt: '', lang_title: 'LANGUAGE', lang_zh: 'Traditional Chinese', lang_en: 'English', lang_pin: 'Pin the properties panel' });

Object.assign(I18N.zh, { tog_pal_on: '隱藏元件庫（Q）', tog_pal_off: '顯示元件庫（Q）', tog_side_on: '屬性面板：固定顯示（E）\n點擊改為自動隱藏，選取時才浮出', tog_side_off: '屬性面板：自動隱藏（E）\n選取物件時從右側浮出，點擊改為固定顯示', tog_flow_on: '收合封包流（W）', tog_flow_off: '展開封包流（W）', view: '檢視' });
Object.assign(I18N.en, { tog_pal_on: 'Hide library (Q)', tog_pal_off: 'Show library (Q)', tog_side_on: 'Properties: docked (E)\nClick to auto-hide; it slides in on selection', tog_side_off: 'Properties: auto-hide (E)\nSlides in when something is selected; click to dock', tog_flow_on: 'Collapse packet flow (W)', tog_flow_off: 'Expand packet flow (W)', view: 'View' });

Object.assign(I18N.zh, { pal_help: '元件庫說明', flowResizeTip: '拖曳調整封包流高度（雙擊還原）' });
Object.assign(I18N.en, { pal_help: 'About the library', flowResizeTip: 'Drag to resize the packet flow (double-click to reset)' });


Object.assign(I18N.zh, { ex_c_security: '安全／高可用', ex_vlan: 'VLAN 與跨網段路由', ex_voip: 'IP 電話 SIP 通話', ex_iot: 'IoT 感測資料蒐集', ex_monitor: 'NTP / Syslog / SNMP 管理', ex_bastion: '堡壘機 SSH 跳板', ex_ha: '雙 ISP 高可用防火牆', ex_microservice: '微服務 API 架構', ex_k8s: 'Kubernetes 叢集' });
Object.assign(I18N.en, { ex_c_security: 'Security / HA', ex_vlan: 'VLANs & inter-VLAN routing', ex_voip: 'IP phone SIP call', ex_iot: 'IoT telemetry collection', ex_monitor: 'NTP / Syslog / SNMP management', ex_bastion: 'Bastion host SSH jump', ex_ha: 'Dual-ISP HA firewalls', ex_microservice: 'Microservice API architecture', ex_k8s: 'Kubernetes cluster' });

Object.assign(I18N.zh, { lk_sec_label: '連線標籤', lk_size: '標籤大小', lk_pos: '標籤位置', lk_pos_a: '靠近起點', lk_pos_m: '中間', lk_pos_b: '靠近終點', lk_bg: '標籤底色', lk_ends: '兩端標籤（例如介面名稱）', lk_end_ph: '例：Gi0/1', lk_sec_style: '線條外觀', lk_color: '線條顏色', lk_auto: '依類型（預設）', lk_width: '粗細', lk_w_s: '細', lk_w_m: '中', lk_w_l: '粗', lk_dash: '線型', lk_d_auto: '依類型', lk_d_solid: '實線', lk_d_dashed: '虛線', lk_d_dotted: '點線', lk_arrow: '箭頭', lk_a_none: '無', lk_reset: '重設外觀' });
Object.assign(I18N.en, { lk_sec_label: 'Link label', lk_size: 'Label size', lk_pos: 'Label position', lk_pos_a: 'Near start', lk_pos_m: 'Middle', lk_pos_b: 'Near end', lk_bg: 'Label background', lk_ends: 'End labels (e.g. interface names)', lk_end_ph: 'e.g. Gi0/1', lk_sec_style: 'Line style', lk_color: 'Line color', lk_auto: 'By type (default)', lk_width: 'Width', lk_w_s: 'Thin', lk_w_m: 'Normal', lk_w_l: 'Thick', lk_dash: 'Line pattern', lk_d_auto: 'By type', lk_d_solid: 'Solid', lk_d_dashed: 'Dashed', lk_d_dotted: 'Dotted', lk_arrow: 'Arrow', lk_a_none: 'None', lk_reset: 'Reset style' });

Object.assign(I18N.zh, { ex_proxy: '代理伺服器上網管控', ex_dbrep: '資料庫主從複寫', ex_ids: 'IPS 入侵偵測與告警', ex_dnsres: 'DNS 遞迴解析', ex_backup: 'NAS 備份與異地雲端', ex_aws: 'Cloudflare + AWS 雲端網站', ex_guest: 'Wi-Fi 訪客網路（Captive Portal）', ex_wan: '多分公司 WAN（BGP）' });
Object.assign(I18N.en, { ex_proxy: 'Web proxy & filtering', ex_dbrep: 'Database replication', ex_ids: 'IPS detection & alerting', ex_dnsres: 'Recursive DNS resolution', ex_backup: 'NAS backup & offsite cloud', ex_aws: 'Cloudflare + AWS web app', ex_guest: 'Guest Wi-Fi (captive portal)', ex_wan: 'Multi-branch WAN (BGP)' });

Object.assign(I18N.zh, { dev_tv: '電視', dev_tvbox: '電視盒子', dev_streamer: '音樂串流機', lk_lcol: '標籤文字顏色', lk_esize: '端點標籤大小', lk_ebg: '端點標籤底色', lk_ecol: '端點標籤顏色' });
Object.assign(I18N.en, { dev_tv: 'Smart TV', dev_tvbox: 'TV Box', dev_streamer: 'Music Streamer', lk_lcol: 'Label text color', lk_esize: 'End label size', lk_ebg: 'End label background', lk_ecol: 'End label color' });

Object.assign(I18N.zh, { goto_node: '前往元件', goto_link: '前往連線' });
Object.assign(I18N.en, { goto_node: 'Go to device', goto_link: 'Go to link' });

Object.assign(I18N.zh, { lk_tab_label: '標籤', lk_tab_ends: '端點', lk_tab_line: '線條', lk_end_a: '起點端', lk_end_b: '終點端' });
Object.assign(I18N.en, { lk_tab_label: 'Label', lk_tab_ends: 'Ends', lk_tab_line: 'Line', lk_end_a: 'Start end', lk_end_b: 'End end' });

Object.assign(I18N.zh, { dev_amp: '擴大機' });
Object.assign(I18N.en, { dev_amp: 'Amplifier' });

Object.assign(I18N.zh, { ex_media: '家庭影音（電視盒子＋串流機＋擴大機）' });
Object.assign(I18N.en, { ex_media: 'Home theater & music streaming' });

Object.assign(I18N.zh, { dev_nvr: '監視器主機' });
Object.assign(I18N.en, { dev_nvr: 'NVR / DVR' });

Object.assign(I18N.zh, { dev_minipc: '迷你電腦' });
Object.assign(I18N.en, { dev_minipc: 'Mini PC' });
