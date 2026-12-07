/* 中英雙語 */
const I18N = {
  zh: {
    appSub: '設計並動態展示網路架構',
    new: '新增', examples: '範例', import: '匯入', export: '匯出', help: '鍵盤快速鍵',
    ex_web: '網頁請求流程（DNS + TCP + HTTP）', ex_dmz: '企業 DMZ 架構', ex_office: '辦公室區域網路',
    exp_json: '架構檔 JSON（可再匯入）', exp_png: '圖片 PNG', exp_svg: '向量圖 SVG', exp_link: '複製分享連結',
    palette: '元件庫', palSearch: '搜尋元件…', palHint: '拖曳元件到畫布，或直接點擊加入。\n從元件右側的圓點拖出即可連線。',
    cat_end: '終端設備', cat_net: '網路設備', cat_srv: '伺服器', cat_cloud: '雲端',
    dev_laptop: '筆記型電腦', dev_desktop: '桌上型電腦', dev_phone: '手機', dev_router: '路由器', dev_switch: '交換器',
    dev_firewall: '防火牆', dev_ap: '無線基地台', dev_lb: '負載平衡器', dev_server: 'Web 伺服器', dev_dns: 'DNS 解析器',
    dev_database: '資料庫', dev_cloud: '網際網路',
    tool_select: '選取 (V)', tool_pan: '平移 (H)', tool_link: '連線 (C)', tool_flow: '建立流量 (F)',
    flowProto: '新流量的協定', undo: '復原 (Ctrl+Z)', redo: '重做 (Ctrl+Y)', fit: '符合畫面',
    emptyHint: '畫布是空的\n從左側元件庫拖曳或點擊元件開始',
    hint_link: '拖曳元件右側圓點，連到另一個元件', hint_flow_src: '點擊流量的「來源」元件', hint_flow_dst: '再點擊「目的」元件',
    properties: '屬性', nothingSel: '尚未選取任何物件', nodesCount: '元件', linksCount: '連線', flowsCount: '流量步驟',
    selTip: '點擊元件或連線以編輯屬性。\n拖曳空白處框選，滾輪縮放，H 鍵或中鍵平移。',
    clearAll: '清空畫布', confirmNew: '要清空目前的畫布嗎？（可用 Ctrl+Z 復原）',
    name: '名稱', ip: 'IP / 備註', type: '類型', delete: '刪除', duplicate: '複製', startFlow: '從此處建立流量',
    multiSel: '已選取 {n} 個元件', link: '連線', linkBetween: '連接', label: '標籤',
    flows: '封包流', addFlow: '＋ 新增流量', play: '播放', pause: '暫停', step: '單步', prev: '上一步', reset: '重設', speed: '播放速度',
    col_no: '編號', col_time: '時間', col_src: '來源', col_dst: '目的地', col_proto: '協定', col_info: '資訊', col_size: '大小',
    noFlows: '還沒有流量。按「新增流量」，或用工具列的 → 工具在畫布上依序點擊來源與目的。',
    reply: '加入回應', moveUp: '上移', moveDown: '下移', remove: '刪除',
    proto_resp: '回應',
    stepDetail: '步驟詳情', stepOf: '步驟 {a} / {b}', backEdit: '‹ 返回編輯', route: '路徑', size: '大小', protocol: '協定',
    notStarted: '尚未開始，按播放。', finished: '全部流量播放完成。', noRoute: '找不到路徑',
    noRouteMsg: '步驟 {n}：{a} → {b} 之間沒有連線可達。', needNodes: '請先在畫布上放置至少兩個元件。',
    linkCopied: '分享連結已複製', linkPrompt: '請複製此連結：', imported: '匯入成功', importFail: '匯入失敗：檔案格式不正確',
    shortcuts: '鍵盤快速鍵',
    sc: [['V / H / C / F', '選取 / 平移 / 連線 / 流量工具'], ['Delete', '刪除選取'], ['Ctrl+Z / Ctrl+Y', '復原 / 重做'],
         ['Ctrl+D', '複製選取'], ['Ctrl+A', '全選'], ['空白鍵', '播放 / 暫停'], ['S', '單步播放'], ['Esc', '取消 / 回到選取'], ['滾輪', '縮放']],
    close: '關閉', defaultInfo: '資料',
    dev_dhcp: 'DHCP 伺服器', dev_ad: 'AD 網域控制站', dev_radius: 'RADIUS 伺服器', dev_mail: '郵件伺服器', dev_file: '檔案伺服器 (NAS)',
    dev_ntp: 'NTP 時間伺服器', dev_syslog: '日誌／監控', dev_app: '應用程式伺服器', dev_vm: '虛擬化主機', dev_storage: '儲存設備 (SAN)',
    dev_modem: '數據機', dev_wlc: '無線控制器', dev_vpn: 'VPN 閘道', dev_proxy: '代理伺服器', dev_waf: 'WAF 應用防火牆', dev_ids: 'IDS / IPS',
    dev_printer: '印表機', dev_camera: '網路攝影機', dev_cdn: 'CDN', dev_saas: '雲端服務',
    ex_blank: '空白畫布', cleared: '已清空畫布（Ctrl+Z 可復原）', newBlank: '新增空白畫布',
    ex_c_basic: '基礎', ex_c_service: '網路服務', ex_c_enterprise: '企業架構', ex_c_cloud: '雲端／內容',
    ex_home: '家用網路', ex_dhcp: 'DHCP 取得 IP（DORA）', ex_mail: '電子郵件收發', ex_radius: 'Wi-Fi 802.1X 認證', ex_ad: 'AD 網域登入',
    ex_campus: '校園三層式架構', ex_vpn: '站對站 VPN', ex_cdn: 'CDN + WAF 內容傳遞',
    tagLabel: '圖示標籤', tagDefault: '預設', tagHide: '隱藏', tagPh: '自訂文字', fontSize: '文字大小', fs_s: '小', fs_m: '中', fs_l: '大',
    frameAll: '整體文字外框', frameX: '其他選項外框', showTitle: '顯示標題', customColor: '自訂顏色', textStyle: '文字樣式', frames: '外框',
    cat_grp: '標註', grpItem: '群組框', defaultGroup: '群組', groupsCount: '群組框',
    lk_eth: '乙太網路', lk_fiber: '光纖', lk_wifi: '無線 Wi-Fi', lk_wan: 'WAN／專線', lk_vpn: 'VPN 隧道', lk_serial: '序列線',
    linkKind: '連線類型', unlink: '取消連接', connect: '連接', connections: '連線', noConn: '尚無連線', connectTwo: '兩個元件',
    brand: '品牌', model: '型號', extra: '其他選項', extraPh: '每行一項，顯示在備註下方\n例：VLAN 10', showFrame: '顯示文字外框',
    flowAuto: '自動（依元件）', tool_group: '群組框 (G)', hint_group: '在畫布上拖曳，畫出群組框範圍', groupName: '群組名稱', color: '顏色',
    grpHelp: '拖曳標題列可連同內部元件一起移動；拖曳四角調整大小。'
  },
  en: {
    appSub: 'Design & animate network architecture',
    new: 'New', examples: 'Examples', import: 'Import', export: 'Export', help: 'Keyboard shortcuts',
    ex_web: 'Web request (DNS + TCP + HTTP)', ex_dmz: 'Enterprise DMZ', ex_office: 'Office LAN',
    exp_json: 'Diagram JSON (re-importable)', exp_png: 'Image PNG', exp_svg: 'Vector SVG', exp_link: 'Copy share link',
    palette: 'Components', palSearch: 'Search components…', palHint: 'Drag a component onto the canvas, or just click it.\nDrag from the dot on a component\'s right side to connect.',
    cat_end: 'Endpoints', cat_net: 'Network', cat_srv: 'Servers', cat_cloud: 'Cloud',
    dev_laptop: 'Laptop', dev_desktop: 'Desktop', dev_phone: 'Phone', dev_router: 'Router', dev_switch: 'Switch',
    dev_firewall: 'Firewall', dev_ap: 'Wi-Fi AP', dev_lb: 'Load Balancer', dev_server: 'Web Server', dev_dns: 'DNS Resolver',
    dev_database: 'Database', dev_cloud: 'Internet',
    tool_select: 'Select (V)', tool_pan: 'Pan (H)', tool_link: 'Connect (C)', tool_flow: 'Add flow (F)',
    flowProto: 'Protocol for new flows', undo: 'Undo (Ctrl+Z)', redo: 'Redo (Ctrl+Y)', fit: 'Fit to screen',
    emptyHint: 'The canvas is empty\nDrag or click a component on the left to begin',
    hint_link: 'Drag the dot on a component to another component', hint_flow_src: 'Click the flow SOURCE component', hint_flow_dst: 'Now click the DESTINATION component',
    properties: 'Properties', nothingSel: 'Nothing selected', nodesCount: 'Devices', linksCount: 'Links', flowsCount: 'Flow steps',
    selTip: 'Click a device or link to edit it.\nDrag empty space to box-select, wheel to zoom, H key or middle mouse to pan.',
    clearAll: 'Clear canvas', confirmNew: 'Clear the current canvas? (Ctrl+Z can undo)',
    name: 'Name', ip: 'IP / Note', type: 'Type', delete: 'Delete', duplicate: 'Duplicate', startFlow: 'Start a flow from here',
    multiSel: '{n} devices selected', link: 'Link', linkBetween: 'Connects', label: 'Label',
    flows: 'Packet flow', addFlow: '+ Add flow', play: 'Play', pause: 'Pause', step: 'Step', prev: 'Previous', reset: 'Reset', speed: 'Speed',
    col_no: 'No.', col_time: 'Time', col_src: 'Source', col_dst: 'Destination', col_proto: 'Protocol', col_info: 'Info', col_size: 'Size',
    noFlows: 'No flows yet. Press "Add flow", or use the → tool and click a source then a destination on the canvas.',
    reply: 'Add reply', moveUp: 'Move up', moveDown: 'Move down', remove: 'Remove',
    proto_resp: 'RESP',
    stepDetail: 'Step details', stepOf: 'Step {a} / {b}', backEdit: '‹ Back to edit', route: 'Route', size: 'Size', protocol: 'Protocol',
    notStarted: 'Not started. Press Play.', finished: 'All flows finished.', noRoute: 'No route',
    noRouteMsg: 'Step {n}: no connected path between {a} and {b}.', needNodes: 'Place at least two devices first.',
    linkCopied: 'Share link copied', linkPrompt: 'Copy this link:', imported: 'Imported', importFail: 'Import failed: invalid file',
    shortcuts: 'Keyboard shortcuts',
    sc: [['V / H / C / F', 'Select / Pan / Connect / Flow tool'], ['Delete', 'Delete selection'], ['Ctrl+Z / Ctrl+Y', 'Undo / Redo'],
         ['Ctrl+D', 'Duplicate'], ['Ctrl+A', 'Select all'], ['Space', 'Play / Pause'], ['S', 'Step'], ['Esc', 'Cancel / back to Select'], ['Wheel', 'Zoom']],
    close: 'Close', defaultInfo: 'Data',
    dev_dhcp: 'DHCP Server', dev_ad: 'AD Domain Controller', dev_radius: 'RADIUS Server', dev_mail: 'Mail Server', dev_file: 'File Server (NAS)',
    dev_ntp: 'NTP Server', dev_syslog: 'Log / Monitor', dev_app: 'App Server', dev_vm: 'Hypervisor', dev_storage: 'Storage (SAN)',
    dev_modem: 'Modem', dev_wlc: 'Wireless Controller', dev_vpn: 'VPN Gateway', dev_proxy: 'Proxy', dev_waf: 'WAF', dev_ids: 'IDS / IPS',
    dev_printer: 'Printer', dev_camera: 'IP Camera', dev_cdn: 'CDN', dev_saas: 'Cloud Service',
    ex_blank: 'Blank canvas', cleared: 'Canvas cleared (Ctrl+Z to undo)', newBlank: 'New blank canvas',
    ex_c_basic: 'Basics', ex_c_service: 'Network services', ex_c_enterprise: 'Enterprise', ex_c_cloud: 'Cloud / Content',
    ex_home: 'Home network', ex_dhcp: 'DHCP lease (DORA)', ex_mail: 'Email delivery', ex_radius: 'Wi-Fi 802.1X auth', ex_ad: 'AD domain logon',
    ex_campus: 'Campus 3-tier', ex_vpn: 'Site-to-site VPN', ex_cdn: 'CDN + WAF delivery',
    tagLabel: 'Icon badge', tagDefault: 'Default', tagHide: 'Hide', tagPh: 'Custom text', fontSize: 'Text size', fs_s: 'S', fs_m: 'M', fs_l: 'L',
    frameAll: 'Frame whole label', frameX: 'Frame other options', showTitle: 'Show title', customColor: 'Custom color', textStyle: 'Text style', frames: 'Frames',
    cat_grp: 'Annotation', grpItem: 'Group frame', defaultGroup: 'Group', groupsCount: 'Groups',
    lk_eth: 'Ethernet', lk_fiber: 'Fiber', lk_wifi: 'Wi-Fi', lk_wan: 'WAN / Leased line', lk_vpn: 'VPN tunnel', lk_serial: 'Serial',
    linkKind: 'Link type', unlink: 'Disconnect', connect: 'Connect', connections: 'Connections', noConn: 'No connections', connectTwo: 'two devices',
    brand: 'Brand', model: 'Model', extra: 'Other options', extraPh: 'One item per line, shown below the note\ne.g. VLAN 10', showFrame: 'Show text frame',
    flowAuto: 'Auto (by device)', tool_group: 'Group frame (G)', hint_group: 'Drag on the canvas to draw a group frame', groupName: 'Group name', color: 'Color',
    grpHelp: 'Drag the title bar to move it with the devices inside; drag corners to resize.'
  }
};
let LANG = (function () {
  try { const s = localStorage.getItem('nas.lang'); if (s) return s; } catch (e) {}
  return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
})();
function t(k, v) {
  let s = (I18N[LANG] && I18N[LANG][k] != null) ? I18N[LANG][k] : (I18N.en[k] != null ? I18N.en[k] : k);
  if (v && typeof s === 'string') for (const x in v) s = s.replace('{' + x + '}', v[x]);
  return s;
}
function applyI18n() {
  document.documentElement.lang = LANG === 'zh' ? 'zh-Hant' : 'en';
  document.title = LANG === 'zh' ? 'Network Studio · 網路架構圖編輯器｜拖曳繪製、動態呈現封包流程' : 'Network Studio · Design network topologies, watch every packet flow';
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(e => { e.title = t(e.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
