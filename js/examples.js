/* 範例（依類別分組）。封包流皆沿著已連線的路徑，可直接播放 */
const T = (zh, en) => LANG === 'zh' ? zh : en;
function mkNode(id, type, x, y, name, ip, more) {
  return Object.assign({ id, type, x, y, name: name != null ? name : devName(type), ip: ip != null ? ip : (DEVICES[type].ip || '') }, more || {});
}
const mkLinks = pairs => pairs.map(p => ({ id: uid('l'), a: p[0], b: p[1], label: p[2] || '', kind: p[3] }));
const mkFlow = (from, to, proto, info, size) => ({ id: uid('f'), from, to, proto, info, size });
function build(s) {
  return {
    nodes: s.n.map(a => mkNode(...a)),
    links: mkLinks(s.l),
    flows: s.f.map(f => mkFlow(...f)),
    groups: (s.g || []).map((g, i) => {
      if (g[1] === 'auto') {   /* [名稱, 'auto', [節點 id…], 顏色]：依成員節點自動算出框的範圍 */
        const m = s.n.filter(a => g[2].includes(a[0])), xs = m.map(a => a[2]), ys = m.map(a => a[3]);
        const x0 = Math.min(...xs) - 120, y0 = Math.min(...ys) - 120;
        return { id: 'g' + i, name: g[0], x: x0, y: y0, w: Math.max(...xs) + 120 - x0, h: Math.max(...ys) + 190 - y0, color: g[3], showTitle: true };
      }
      return { id: 'g' + i, name: g[0], x: g[1], y: g[2], w: g[3], h: g[4], color: g[5], showTitle: true };
    })
  };
}
const EXAMPLE_CATS = [
  { id: 'basic', items: ['web', 'home', 'office', 'vlan', 'guest'] },
  { id: 'service', items: ['dhcp', 'dnsres', 'mail', 'radius', 'voip', 'iot', 'monitor', 'proxy'] },
  { id: 'enterprise', items: ['ad', 'dmz', 'campus', 'vpn', 'wan', 'dbrep'] },
  { id: 'security', items: ['bastion', 'ha', 'ids'] },
  { id: 'cloud', items: ['cdn', 'aws', 'microservice', 'k8s', 'backup'] }
];
const TAG_L2 = { tag: 'L2', tagColor: '#12a56b' }, TAG_L3 = { tag: 'L3', tagColor: '#1f6fe8' };

function exampleDoc(key) {
  switch (key) {
    case 'web': return build({
      n: [['c', 'laptop', 190, 430], ['r', 'router', 430, 330, null, '192.168.1.1'], ['i', 'cloud', 690, 440], ['d', 'dns', 640, 200], ['w', 'server', 880, 270]],
      l: [['c', 'r'], ['r', 'i'], ['i', 'd'], ['i', 'w']],
      f: [['c', 'd', 'DNS', 'Standard query A www.example.com', 75], ['d', 'c', 'DNS', 'Standard query response A 203.0.113.10', 91],
        ['c', 'w', 'TCP', '52344 → 80 [SYN] Seq=0', 66], ['w', 'c', 'TCP', '80 → 52344 [SYN, ACK] Seq=0 Ack=1', 66],
        ['c', 'w', 'TCP', '52344 → 80 [ACK] Seq=1 Ack=1', 60], ['c', 'w', 'HTTP', 'GET / HTTP/1.1', 404], ['w', 'c', 'RESP', 'HTTP/1.1 200 OK (text/html)', 1214]]
    });
    case 'home': return build({
      n: [['isp', 'cloud', 110, 300], ['mo', 'modem', 300, 300, null, '', { brand: 'Arris', model: 'SB8200' }],
        ['rt', 'router', 500, 300, T('家用路由器', 'Home router'), '192.168.1.1', { brand: 'ASUS', model: 'RT-AX86U' }],
        ['ap', 'ap', 700, 300, 'Wi-Fi AP', '192.168.1.3'], ['ph', 'phone', 910, 140, null, '192.168.1.20'],
        ['lt', 'laptop', 910, 310, null, '192.168.1.10'], ['pr', 'printer', 910, 480, null, '192.168.1.30'],
        ['cam', 'camera', 500, 480, T('門口攝影機', 'Door camera'), '192.168.1.40']],
      l: [['isp', 'mo'], ['mo', 'rt'], ['rt', 'ap'], ['ap', 'ph'], ['ap', 'lt'], ['ap', 'pr'], ['rt', 'cam']],
      f: [['lt', 'rt', 'DHCP', 'DHCP Discover', 342], ['rt', 'lt', 'DHCP', 'DHCP Offer 192.168.1.10', 342],
        ['lt', 'isp', 'TLS', 'Client Hello (www.example.com)', 517], ['isp', 'lt', 'RESP', 'HTTP/2 200 OK', 1460],
        ['ph', 'pr', 'UDP', 'mDNS: _ipp._tcp (find printer)', 90], ['cam', 'rt', 'UDP', 'RTP video stream', 1400]],
      g: [[T('家庭網路', 'Home LAN'), 410, 40, 600, 560, '#12a56b']]
    });
    case 'office': return build({
      n: [['i', 'cloud', 150, 250], ['r', 'router', 360, 250], ['s', 'switch', 580, 250, null, '', TAG_L2], ['ap', 'ap', 800, 130],
        ['p1', 'desktop', 800, 330, 'PC-01', '192.168.1.11'], ['p2', 'desktop', 800, 500, 'PC-02', '192.168.1.12'], ['ph', 'phone', 1010, 130, null, '192.168.1.20']],
      l: [['i', 'r'], ['r', 's'], ['s', 'ap'], ['s', 'p1'], ['s', 'p2'], ['ap', 'ph']],
      f: [['p1', 'p2', 'ICMP', 'Echo (ping) request', 74], ['p2', 'p1', 'ICMP', 'Echo (ping) reply', 74],
        ['ph', 'i', 'TLS', 'Application Data', 1200], ['i', 'ph', 'TLS', 'Application Data', 1500]],
      g: [['LAN', 490, 20, 640, 590, '#0e95a3']]
    });
    case 'dhcp': return build({
      n: [['c', 'laptop', 150, 330, 'PC', '0.0.0.0'], ['sw', 'switch', 380, 330, null, '', TAG_L2], ['dh', 'dhcp', 650, 150], ['rt', 'router', 650, 330, 'Gateway', '192.168.1.1'],
        ['dn', 'dns', 650, 510, 'DNS', '192.168.1.53']],
      l: [['c', 'sw'], ['sw', 'dh'], ['sw', 'rt'], ['sw', 'dn']],
      f: [['c', 'dh', 'DHCP', 'DHCP Discover (0.0.0.0 → 255.255.255.255)', 342], ['dh', 'c', 'DHCP', 'DHCP Offer 192.168.1.50 / lease 24h', 342],
        ['c', 'dh', 'DHCP', 'DHCP Request 192.168.1.50', 342], ['dh', 'c', 'DHCP', 'DHCP ACK (gw 192.168.1.1, dns 192.168.1.53)', 342],
        ['c', 'dn', 'DNS', 'Standard query A www.example.com', 75], ['dn', 'c', 'DNS', 'Standard query response A 203.0.113.10', 91],
        ['c', 'rt', 'ICMP', 'Echo (ping) request → 203.0.113.10', 74]],
      g: [[T('服務區', 'Services'), 560, 40, 200, 580, '#2aa7d6']]
    });
    case 'mail': return build({
      n: [['a', 'laptop', 130, 330, 'Alice', '192.168.1.10'], ['ma', 'mail', 370, 330, 'mail.a.com', '203.0.113.25'], ['i', 'cloud', 620, 330],
        ['d', 'dns', 620, 130, 'DNS', '8.8.8.8'], ['mb', 'mail', 870, 330, 'mail.b.com', '198.51.100.25'], ['b', 'laptop', 1110, 330, 'Bob', '10.1.1.20']],
      l: [['a', 'ma'], ['ma', 'i'], ['i', 'd'], ['i', 'mb'], ['mb', 'b']],
      f: [['a', 'ma', 'SMTP', 'EHLO / MAIL FROM:<alice@a.com>', 120], ['ma', 'd', 'DNS', 'Standard query MX b.com', 70],
        ['d', 'ma', 'DNS', 'Standard query response MX mail.b.com', 98], ['ma', 'mb', 'SMTP', 'STARTTLS → DATA (Subject: Hello)', 1460],
        ['mb', 'ma', 'SMTP', '250 2.0.0 OK queued', 90], ['b', 'mb', 'TLS', 'IMAPS: LOGIN / FETCH 1', 180], ['mb', 'b', 'TLS', 'IMAPS: * 1 FETCH (BODY[])', 1200]],
      g: [['a.com', 50, 220, 430, 270, '#3b7bff'], ['b.com', 760, 220, 430, 270, '#12a56b']]
    });
    case 'radius': return build({
      n: [['l', 'laptop', 130, 330, null, '192.168.20.10'], ['ap', 'ap', 360, 330], ['wc', 'wlc', 590, 330, null, '10.0.0.2'],
        ['rd', 'radius', 840, 170, null, '10.0.0.11'], ['ad', 'ad', 840, 480, 'AD DC', '10.0.0.10']],
      l: [['l', 'ap'], ['ap', 'wc'], ['wc', 'rd'], ['rd', 'ad']],
      f: [['l', 'ap', 'UDP', 'EAPOL-Start (802.1X)', 64], ['ap', 'l', 'UDP', 'EAP-Request / Identity', 70],
        ['l', 'wc', 'UDP', 'EAP-Response / Identity (alice@corp.local)', 90], ['wc', 'rd', 'RADIUS', 'Access-Request (EAP-Message)', 280],
        ['rd', 'wc', 'RADIUS', 'Access-Challenge (EAP-PEAP start)', 200], ['l', 'rd', 'TLS', 'EAP-PEAP: Client Hello (TLS tunnel)', 220],
        ['rd', 'ad', 'LDAP', 'bindRequest / searchRequest (user=alice)', 190], ['ad', 'rd', 'LDAP', 'searchResEntry (memberOf=WiFiUsers)', 260],
        ['rd', 'wc', 'RADIUS', 'Access-Accept (VLAN 20, MSK)', 180], ['wc', 'l', 'UDP', 'EAP-Success → 4-way handshake', 120]],
      g: [[T('認證後端', 'Auth backend'), 730, 60, 220, 530, '#7656e0']]
    });
    case 'ad': return build({
      n: [['c', 'laptop', 140, 340, 'WIN11-PC', '0.0.0.0'], ['sw', 'switch', 390, 340, null, '', TAG_L2], ['dh', 'dhcp', 680, 140],
        ['ad', 'ad', 680, 330, 'DC01', '10.0.0.10'], ['fs', 'file', 680, 520, 'FS01', '10.0.0.30']],
      l: [['c', 'sw'], ['sw', 'dh'], ['sw', 'ad'], ['sw', 'fs']],
      f: [['c', 'dh', 'DHCP', 'DHCP Discover', 342], ['dh', 'c', 'DHCP', 'DHCP ACK (DNS=10.0.0.10)', 342],
        ['c', 'ad', 'DNS', 'Standard query SRV _ldap._tcp.dc._msdcs.corp.local', 110], ['ad', 'c', 'DNS', 'Standard query response DC01.corp.local', 160],
        ['c', 'ad', 'TCP', 'Kerberos AS-REQ (TGT request)', 260], ['ad', 'c', 'TCP', 'Kerberos AS-REP (TGT issued)', 1100],
        ['c', 'ad', 'LDAP', 'bindRequest (user attributes / GPO)', 190],
        ['c', 'fs', 'TCP', 'SMB2 TREE_CONNECT \\\\FS01\\Share', 180], ['fs', 'c', 'TCP', 'SMB2 TREE_CONNECT Response', 140]],
      g: [['corp.local', 590, 40, 200, 600, '#4c5fd5']]
    });
    case 'dmz': return build({
      n: [['u', 'laptop', 120, 520, T('使用者', 'User'), '192.168.1.10'], ['i', 'cloud', 150, 290],
        ['f', 'firewall', 360, 290, null, '', { brand: 'Fortinet', model: 'FortiGate 100F', extra: 'HA: Active/Passive', frame: true, tag: 'L7', tagColor: '#7656e0' }],
        ['l', 'lb', 570, 290, null, '', { brand: 'F5', model: 'BIG-IP i2600' }],
        ['w1', 'server', 790, 160, 'Web 1', '10.0.1.11', { brand: 'Dell', model: 'R650', extra: 'OS: Ubuntu 24.04\nNginx 1.26', frameX: true }],
        ['w2', 'server', 790, 420, 'Web 2', '10.0.1.12', { brand: 'Dell', model: 'R650', extra: 'OS: Ubuntu 24.04\nNginx 1.26', frameX: true }],
        ['db', 'database', 1010, 290, 'MySQL', '10.0.2.5', { brand: 'Oracle', model: 'MySQL 8.4' }]],
      l: [['u', 'i'], ['i', 'f'], ['f', 'l'], ['l', 'w1'], ['l', 'w2'], ['w1', 'db'], ['w2', 'db']],
      f: [['u', 'w1', 'TLS', 'Client Hello (SNI=shop.example.com)', 517], ['u', 'w1', 'TLS', 'Application Data (HTTP/2 GET /cart)', 380],
        ['w1', 'db', 'SQL', 'SELECT * FROM cart WHERE uid=42', 210], ['db', 'w1', 'SQL', 'Result set (3 rows)', 820], ['w1', 'u', 'RESP', 'HTTP/2 200 OK (application/json)', 1460]],
      g: [['Web Tier', 670, 40, 260, 570, '#3b7bff'], ['DMZ', 240, 170, 420, 290, '#f2ac0a']]
    });
    case 'campus': return build({
      n: [['i', 'cloud', 110, 345], ['fw', 'firewall', 300, 345, 'NGFW', '', { tag: 'L7', tagColor: '#7656e0' }],
        ['co', 'switch', 500, 345, 'Core', '', TAG_L3], ['da', 'switch', 700, 175, 'Dist-A', '', TAG_L3], ['db', 'switch', 700, 515, 'Dist-B', '', TAG_L3],
        ['aa', 'switch', 900, 175, 'Access-A', '', TAG_L2], ['ab', 'switch', 900, 515, 'Access-B', '', TAG_L2],
        ['p1', 'desktop', 1110, 90, 'PC-A1', '10.10.1.11'], ['p2', 'desktop', 1110, 260, 'PC-A2', '10.10.1.12'],
        ['p3', 'desktop', 1110, 430, 'PC-B1', '10.20.1.11'], ['pr', 'printer', 1110, 600, 'Printer-B', '10.20.1.30']],
      l: [['i', 'fw'], ['fw', 'co'], ['co', 'da'], ['co', 'db'], ['da', 'db'], ['da', 'aa'], ['db', 'ab'], ['aa', 'p1'], ['aa', 'p2'], ['ab', 'p3'], ['ab', 'pr']],
      f: [['p1', 'p2', 'ICMP', 'Echo request (same VLAN: L2 switching only)', 74], ['p2', 'p1', 'ICMP', 'Echo reply', 74],
        ['p1', 'p3', 'ICMP', 'Echo request (inter-VLAN: routed at L3)', 74], ['p1', 'i', 'TLS', 'Client Hello (to Internet via core + firewall)', 517],
        ['i', 'p1', 'RESP', 'HTTP/2 200 OK', 1460], ['p3', 'pr', 'TCP', 'RAW 9100 print job', 1400]],
      g: [[T('核心／邊界', 'Core / Edge'), 210, 240, 390, 230, '#e5484d'], [T('匯聚層', 'Distribution'), 610, 70, 180, 560, '#3b7bff'], [T('接取層', 'Access'), 810, 70, 180, 560, '#12a56b']]
    });
    case 'vpn': return build({
      n: [['p1', 'laptop', 110, 310, 'HQ-PC', '10.1.0.10'], ['va', 'vpn', 340, 310, 'HQ-VPN', '203.0.113.1'], ['i', 'cloud', 590, 150],
        ['vb', 'vpn', 840, 310, 'Branch-VPN', '198.51.100.1'], ['p2', 'laptop', 1070, 310, 'Branch-PC', '10.2.0.10'], ['fs', 'file', 1070, 140, 'Branch-FS', '10.2.0.30']],
      l: [['p1', 'va'], ['va', 'i'], ['i', 'vb'], ['vb', 'p2'], ['vb', 'fs'], ['va', 'vb', 'IPsec tunnel', 'vpn']],
      f: [['va', 'i', 'UDP', 'IKE_SA_INIT → 198.51.100.1 (UDP 500, over Internet)', 300], ['i', 'va', 'UDP', 'IKE_SA_INIT response (from 198.51.100.1)', 300], ['va', 'i', 'IPSEC', 'IKE_AUTH → 198.51.100.1 (child SA created)', 420],
        ['p1', 'p2', 'ICMP', 'Echo request (inside tunnel)', 74], ['p2', 'p1', 'ICMP', 'Echo reply (inside tunnel)', 74],
        ['p1', 'fs', 'IPSEC', 'ESP[ TCP 445 SMB2 session setup ]', 1400]],
      g: [['HQ', 30, 200, 420, 250, '#3b7bff'], [T('分公司', 'Branch'), 740, 50, 420, 440, '#12a56b']]
    });
    case 'cdn': return build({
      n: [['u', 'laptop', 110, 330, 'User', '192.168.1.10'], ['cd', 'cdn', 310, 330, 'CDN edge'], ['wf', 'waf', 510, 330, 'WAF'], ['lb', 'lb', 710, 330],
        ['w1', 'server', 910, 200, 'Web 1', '10.0.1.11'], ['w2', 'server', 910, 460, 'Web 2', '10.0.1.12'], ['db', 'database', 1110, 330, 'MySQL', '10.0.2.5']],
      l: [['u', 'cd'], ['cd', 'wf'], ['wf', 'lb'], ['lb', 'w1'], ['lb', 'w2'], ['w1', 'db'], ['w2', 'db']],
      f: [['u', 'cd', 'TLS', 'GET /logo.png (SNI=www.example.com)', 517], ['cd', 'u', 'RESP', '200 OK — Cache HIT (age 3600)', 5200],
        ['u', 'w1', 'HTTP', 'GET /api/cart — Cache MISS → origin', 380], ['w1', 'db', 'SQL', 'SELECT * FROM cart WHERE uid=42', 210],
        ['db', 'w1', 'SQL', 'Result set (3 rows)', 820], ['w1', 'u', 'RESP', 'HTTP/2 200 OK (application/json)', 1460]],
      g: [[T('邊緣', 'Edge'), 215, 200, 390, 260, '#f2ac0a'], [T('來源站', 'Origin'), 620, 90, 580, 500, '#3b7bff']]
    });
    case 'vlan': return build({
      n: [['i', 'cloud', 1080, 30], ['r', 'router', 1080, 210, 'Edge-RT', '10.0.0.1'], ['co', 'l3switch', 1080, 390, 'Core-L3', '', TAG_L3],
        ['s1', 'switch', 600, 590, 'SW-VLAN10', '', TAG_L2], ['s2', 'switch', 1080, 590, 'SW-VLAN20', '', TAG_L2], ['s3', 'switch', 1560, 590, 'SW-VLAN30', '', TAG_L2],
        ['p1', 'desktop', 500, 790, 'PC-01', '10.0.10.11'], ['p2', 'desktop', 700, 790, 'PC-02', '10.0.10.12'],
        ['ph', 'ipphone', 980, 790, 'Phone-01', '10.0.20.21'], ['ap', 'ap', 1180, 790, 'Wi-Fi AP', '10.0.20.5'],
        ['sv', 'server', 1460, 790, 'App', '10.0.30.10'], ['fs', 'file', 1660, 790, 'NAS', '10.0.30.20']],
      l: [['i', 'r'], ['r', 'co'], ['co', 's1'], ['co', 's2'], ['co', 's3'], ['s1', 'p1'], ['s1', 'p2'], ['s2', 'ph'], ['s2', 'ap'], ['s3', 'sv'], ['s3', 'fs']],
      f: [['p1', 'p2', 'ICMP', 'Echo request (same VLAN 10: L2 switching only)', 74], ['p2', 'p1', 'ICMP', 'Echo reply', 74],
        ['p1', 'sv', 'ICMP', 'Echo request (VLAN 10 → 30: routed by Core-L3)', 74], ['sv', 'p1', 'ICMP', 'Echo reply (routed back)', 74],
        ['p1', 'sv', 'TCP', '51234 → 443 [SYN] (inter-VLAN SVI routing)', 66], ['p1', 'i', 'TLS', 'Client Hello (default route via Edge-RT)', 517]],
      g: [['VLAN 10 · Staff', 400, 505, 400, 390, '#3b7bff'], ['VLAN 20 · Voice', 880, 505, 400, 390, '#12a56b'], ['VLAN 30 · Servers', 1360, 505, 400, 390, '#7656e0']]
    });
    case 'microservice': return build({
      n: [['u', 'laptop', 110, 330, 'Client', '192.168.1.10'], ['gw', 'lb', 340, 330, 'API Gateway', '10.0.0.10'],
        ['a', 'app', 600, 130, 'Auth', '10.0.1.11'], ['b', 'app', 600, 330, 'Orders', '10.0.1.12'], ['c', 'app', 600, 530, 'Payments', '10.0.1.13'],
        ['ca', 'cache', 860, 130, 'Redis', '10.0.2.5'], ['mq', 'mq', 860, 330, 'Kafka', '10.0.2.6'], ['db', 'database', 860, 530, 'PostgreSQL', '10.0.2.7']],
      l: [['u', 'gw'], ['gw', 'a'], ['gw', 'b'], ['gw', 'c'], ['a', 'ca'], ['b', 'mq'], ['c', 'mq'], ['c', 'db']],
      f: [['u', 'gw', 'TLS', 'Client Hello (api.example.com)', 517], ['gw', 'a', 'HTTP', 'POST /login', 420], ['a', 'ca', 'TCP', 'SET session:8f2a (TTL 3600)', 120], ['a', 'gw', 'RESP', '200 OK (JWT issued)', 640], ['gw', 'u', 'TLS', 'Application Data (200 OK + JWT)', 700],
        ['gw', 'b', 'HTTP', 'POST /orders', 520], ['b', 'mq', 'TCP', 'PRODUCE topic=order.created', 380], ['mq', 'c', 'TCP', 'CONSUME order.created', 380],
        ['c', 'db', 'SQL', 'INSERT INTO payments (order_id, amount)', 240], ['db', 'c', 'SQL', 'OK (1 row)', 90]],
      g: [[T('微服務', 'Services'), 510, 30, 180, 640, '#3b7bff'], [T('資料層', 'Data tier'), 770, 30, 180, 640, '#7656e0']]
    });
    case 'k8s': return build({
      n: [['u', 'laptop', 110, 300, 'Client', '192.168.1.10'], ['ing', 'lb', 360, 300, 'Ingress', '10.0.0.10'],
        ['w', 'container', 620, 150, 'web-pod', '10.244.1.5'], ['ap', 'container', 620, 450, 'api-pod', '10.244.2.7'],
        ['ca', 'cache', 880, 150, 'Redis', '10.96.0.20'], ['db', 'database', 880, 450, 'PostgreSQL', '10.96.0.30']],
      l: [['u', 'ing'], ['ing', 'w'], ['ing', 'ap'], ['w', 'ap'], ['w', 'ca'], ['ap', 'ca'], ['ap', 'db']],
      f: [['u', 'ing', 'TLS', 'Client Hello (shop.example.com)', 517], ['ing', 'w', 'HTTP', 'GET / (Host: shop.example.com)', 380], ['w', 'ap', 'HTTP', 'GET /api/items', 360],
        ['ap', 'ca', 'TCP', 'GET items:v1 → MISS', 90], ['ap', 'db', 'SQL', 'SELECT * FROM items LIMIT 20', 220], ['db', 'ap', 'SQL', 'Result set (20 rows)', 1400],
        ['ap', 'ca', 'TCP', 'SET items:v1 (TTL 60)', 1400], ['ap', 'w', 'RESP', '200 OK (application/json)', 1460], ['w', 'ing', 'RESP', '200 OK (text/html)', 1460], ['ing', 'u', 'TLS', 'Application Data (200 OK, text/html)', 1460]],
      g: [['Kubernetes cluster', 270, 30, 720, 600, '#3b7bff']]
    });
    case 'voip': return build({
      n: [['a', 'ipphone', 110, 170, 'Alice-Phone', '10.0.20.21'], ['b', 'ipphone', 110, 430, 'Bob-Phone', '10.0.20.22'], ['sw', 'switch', 360, 300, 'PoE Switch', '', TAG_L2],
        ['pbx', 'server', 620, 160, 'PBX / SIP', '10.0.1.5'], ['rt', 'router', 620, 440, 'Gateway', '10.0.1.1'], ['i', 'cloud', 870, 440, 'SIP Trunk']],
      l: [['a', 'sw'], ['b', 'sw'], ['sw', 'pbx'], ['sw', 'rt'], ['rt', 'i']],
      f: [['a', 'pbx', 'UDP', 'SIP REGISTER sip:alice@pbx.local (UDP 5060)', 410], ['pbx', 'a', 'UDP', 'SIP 200 OK (registered)', 340],
        ['a', 'pbx', 'UDP', 'SIP INVITE sip:bob@pbx.local', 780], ['pbx', 'b', 'UDP', 'SIP INVITE (forwarded)', 780], ['b', 'pbx', 'UDP', 'SIP 180 Ringing → 200 OK', 520], ['pbx', 'a', 'UDP', 'SIP 200 OK (call answered) → ACK', 520],
        ['a', 'b', 'UDP', 'RTP audio (G.711, direct media)', 214], ['a', 'i', 'UDP', 'RTP audio via SIP trunk (external call)', 214]],
      g: [['VoIP VLAN 20', 20, 60, 470, 530, '#12a56b']]
    });
    case 'iot': return build({
      n: [['s1', 'iot', 110, 130, T('溫度感測器', 'Temp sensor'), '10.0.50.11'], ['s2', 'iot', 110, 320, T('濕度感測器', 'Humidity sensor'), '10.0.50.12'], ['cam', 'camera', 110, 510, T('監視器', 'Camera'), '10.0.50.13'],
        ['ap', 'ap', 360, 320, 'IoT AP', '10.0.50.2'], ['gw', 'router', 600, 320, 'IoT Gateway', '10.0.50.1'],
        ['mq', 'mq', 860, 160, 'MQTT Broker', '10.0.0.20'], ['db', 'database', 1100, 160, 'TSDB', '10.0.0.21'], ['i', 'cloud', 860, 480]],
      l: [['s1', 'ap'], ['s2', 'ap'], ['cam', 'ap'], ['ap', 'gw'], ['gw', 'mq'], ['mq', 'db'], ['gw', 'i']],
      f: [['s1', 'mq', 'TCP', 'MQTT CONNECT (client=temp-01)', 70], ['mq', 's1', 'TCP', 'MQTT CONNACK (accepted)', 60], ['s1', 'mq', 'TCP', 'MQTT PUBLISH home/temp (22.5)', 80], ['s2', 'mq', 'TCP', 'MQTT PUBLISH home/humidity (48)', 80], ['mq', 'db', 'SQL', 'INSERT INTO telemetry (topic, value)', 160],
        ['mq', 's1', 'TCP', 'MQTT PUBACK', 60], ['cam', 'i', 'UDP', 'RTP video stream (to cloud NVR)', 1400]],
      g: [['IoT VLAN 50', 20, 40, 450, 560, '#d9622b']]
    });
    case 'bastion': return build({
      n: [['u', 'laptop', 110, 300, 'Admin', '203.0.113.50'], ['i', 'cloud', 340, 300], ['fw', 'firewall', 570, 300, 'FW', '', { tag: 'L4', tagColor: '#1f6fe8' }],
        ['bs', 'proxy', 810, 300, 'Bastion Host', '10.0.0.5', { extra: 'SSH key only\nMFA enabled', frameX: true }],
        ['w1', 'server', 1050, 140, 'App-01', '10.0.1.11'], ['db', 'database', 1050, 330, 'DB-01', '10.0.2.5'], ['w2', 'server', 1050, 520, 'App-02', '10.0.1.12']],
      l: [['u', 'i'], ['i', 'fw'], ['fw', 'bs'], ['bs', 'w1'], ['bs', 'db'], ['bs', 'w2']],
      f: [['u', 'bs', 'SSH', 'SSH-2.0 key exchange (admin@bastion)', 180], ['bs', 'u', 'SSH', 'Authentication succeeded (publickey + MFA)', 140],
        ['bs', 'w1', 'SSH', 'ProxyJump → app-01 (shell)', 220], ['w1', 'bs', 'SSH', 'Shell session (tail -f app.log)', 640],
        ['bs', 'db', 'SQL', 'mysql -h db-01: SHOW PROCESSLIST', 200], ['db', 'bs', 'SQL', 'Result set (12 rows)', 900]],
      g: [[T('內部網段 10.0.0.0/16', 'Private subnet 10.0.0.0/16'), 700, 40, 440, 610, '#7656e0'], [T('外部', 'Public'), 20, 190, 440, 270, '#f2ac0a']]
    });
    case 'ha': return build({
      n: [['i1', 'cloud', 110, 150, 'ISP-A'], ['i2', 'cloud', 110, 470, 'ISP-B'], ['f1', 'firewall', 380, 150, 'FW-1 (Active)', '10.0.0.2', TAG_L3],
        ['f2', 'firewall', 380, 470, 'FW-2 (Standby)', '10.0.0.3', TAG_L3], ['co', 'l3switch', 650, 310, 'Core', '', TAG_L3],
        ['s1', 'server', 910, 150, 'App', '10.0.1.10'], ['s2', 'database', 910, 470, 'DB', '10.0.1.20']],
      l: [['i1', 'f1'], ['i2', 'f2'], ['f1', 'co'], ['f2', 'co'], ['f1', 'f2', 'HA heartbeat'], ['co', 's1'], ['co', 's2']],
      f: [['f1', 'f2', 'UDP', 'VRRP advertisement (priority 200)', 74], ['f2', 'f1', 'UDP', 'HA heartbeat reply', 74],
        ['s1', 'i1', 'TLS', 'Application Data (outbound via active FW)', 1200], ['i1', 's1', 'TLS', 'Application Data', 1500],
        ['s2', 'i2', 'TLS', 'Backup sync (via ISP-B path)', 1400], ['co', 'f1', 'ICMP', 'Echo request (gateway reachability)', 74]],
      g: [[T('高可用防火牆', 'HA firewall pair'), 290, 20, 190, 600, '#e5484d']]
    });
    case 'monitor': return build({
      n: [['fw', 'firewall', 150, 140, 'FW', '10.0.0.2'], ['rt', 'router', 150, 480, 'Router', '10.0.0.1'], ['sw', 'l3switch', 430, 310, 'Core-SW', '', TAG_L3],
        ['ntp', 'ntp', 740, 130, 'NTP Server', '10.0.9.123'], ['log', 'syslog', 740, 310, 'Syslog / SIEM', '10.0.9.50'], ['mon', 'server', 740, 490, 'Monitoring', '10.0.9.161']],
      l: [['fw', 'sw'], ['rt', 'sw'], ['sw', 'ntp'], ['sw', 'log'], ['sw', 'mon']],
      f: [['fw', 'ntp', 'NTP', 'NTP client request (v4)', 90], ['ntp', 'fw', 'NTP', 'NTP server response (stratum 2)', 90],
        ['fw', 'log', 'SYSLOG', '<134> deny tcp 198.51.100.7 → 10.0.0.5:22', 180], ['rt', 'log', 'SYSLOG', '%LINK-3-UPDOWN: Gi0/1 changed state to up', 160],
        ['mon', 'rt', 'UDP', 'SNMP GET sysUpTime.0', 80], ['rt', 'mon', 'UDP', 'SNMP Response (sysUpTime = 8d 3h)', 96]],
      g: [[T('管理網段', 'Management network'), 650, 30, 180, 640, '#8c6d46']]
    });
    case 'guest': return build({
      n: [['g', 'laptop', 110, 300, T('訪客', 'Guest'), '0.0.0.0'], ['ap', 'ap', 340, 300, 'Guest AP', '172.16.0.2'],
        ['fw', 'firewall', 590, 300, 'Guest FW', '172.16.0.1'], ['dh', 'dhcp', 850, 130, null, '172.16.0.3'],
        ['pt', 'app', 850, 300, 'Captive Portal', '172.16.0.10'], ['i', 'cloud', 850, 650, 'Internet']],
      l: [['g', 'ap'], ['ap', 'fw'], ['fw', 'dh'], ['fw', 'pt'], ['fw', 'i']],
      f: [['g', 'dh', 'DHCP', 'DHCP Discover', 342], ['dh', 'g', 'DHCP', 'DHCP ACK 172.16.0.50 (gw 172.16.0.1)', 342],
        ['g', 'i', 'DNS', 'Standard query A neverssl.com', 75], ['i', 'g', 'DNS', 'Standard query response A 34.223.124.45', 91],
        ['g', 'pt', 'HTTP', 'GET http://neverssl.com/ (intercepted by firewall)', 380], ['pt', 'g', 'RESP', '302 Found → https://portal.guest/login', 420],
        ['g', 'pt', 'TLS', 'Client Hello (portal.guest) — accept terms', 517], ['pt', 'fw', 'TCP', 'API: authorize 172.16.0.50 for 4 hours', 240],
        ['g', 'i', 'TLS', 'Client Hello (www.example.com) — now allowed', 517], ['i', 'g', 'RESP', 'HTTP/2 200 OK', 1460]],
      g: [[T('訪客 VLAN 99', 'Guest VLAN 99'), 'auto', ['g', 'ap'], '#d99a00'], [T('隔離區', 'Isolated services'), 'auto', ['dh', 'pt'], '#7656e0']]
    });
    case 'dnsres': return build({
      n: [['c', 'laptop', 110, 330, 'Client', '192.168.1.10'], ['rs', 'dns', 380, 330, 'Local resolver', '192.168.1.53'], ['i', 'cloud', 650, 330, 'Internet'],
        ['rt', 'dns', 930, 130, 'Root (.)', '198.41.0.4'], ['tl', 'dns', 930, 330, 'TLD (.com)', '192.5.6.30'], ['au', 'dns', 930, 530, 'ns1.example.com', '203.0.113.53']],
      l: [['c', 'rs'], ['rs', 'i'], ['i', 'rt'], ['i', 'tl'], ['i', 'au']],
      f: [['c', 'rs', 'DNS', 'Standard query A www.example.com (recursion desired)', 75],
        ['rs', 'rt', 'DNS', 'Query A www.example.com (iterative)', 75], ['rt', 'rs', 'DNS', 'Referral: .com NS a.gtld-servers.net', 150],
        ['rs', 'tl', 'DNS', 'Query A www.example.com', 75], ['tl', 'rs', 'DNS', 'Referral: example.com NS ns1.example.com', 150],
        ['rs', 'au', 'DNS', 'Query A www.example.com', 75], ['au', 'rs', 'DNS', 'Answer A 203.0.113.10 (TTL 300, authoritative)', 110],
        ['rs', 'c', 'DNS', 'Standard query response A 203.0.113.10', 91]],
      g: [[T('全球 DNS 階層', 'Global DNS hierarchy'), 'auto', ['rt', 'tl', 'au'], '#2aa7d6']]
    });
    case 'proxy': return build({
      n: [['u1', 'desktop', 110, 170, 'PC-01', '10.0.1.11'], ['u2', 'laptop', 110, 470, 'Laptop-02', '10.0.1.12'], ['sw', 'switch', 360, 320, null, '', TAG_L2],
        ['px', 'proxy', 620, 320, 'Web Proxy', '10.0.0.8', { extra: 'URL filtering\nSSL inspection', frameX: true }],
        ['fw', 'firewall', 880, 320, 'FW'], ['i', 'cloud', 1120, 320, 'Internet']],
      l: [['u1', 'sw'], ['u2', 'sw'], ['sw', 'px'], ['px', 'fw'], ['fw', 'i']],
      f: [['u1', 'px', 'HTTP', 'CONNECT www.example.com:443 HTTP/1.1', 240], ['px', 'i', 'TLS', 'Client Hello (proxy → origin, SNI=www.example.com)', 517],
        ['i', 'px', 'TLS', 'Server Hello, Certificate', 1200], ['px', 'u1', 'RESP', 'HTTP/1.1 200 Connection established', 120],
        ['u2', 'px', 'HTTP', 'GET http://casino.example/ HTTP/1.1', 380], ['px', 'u2', 'RESP', '403 Forbidden (category: Gambling)', 560]],
      g: [[T('辦公網段', 'Office LAN'), 'auto', ['u1', 'u2', 'sw'], '#0e95a3']]
    });
    case 'wan': return build({
      n: [['h1', 'desktop', 110, 300, 'HQ-PC', '10.1.0.10'], ['hr', 'router', 350, 300, 'HQ-Router', '10.1.0.1'], ['w', 'cloud', 620, 300, 'MPLS / WAN'],
        ['b1r', 'router', 880, 130, 'Branch1-RT', '10.2.0.1'], ['b1', 'desktop', 1130, 130, 'Branch1-PC', '10.2.0.10'],
        ['b2r', 'router', 880, 480, 'Branch2-RT', '10.3.0.1'], ['b2', 'laptop', 1130, 480, 'Branch2-PC', '10.3.0.10']],
      l: [['h1', 'hr'], ['hr', 'w'], ['w', 'b1r'], ['w', 'b2r'], ['b1r', 'b1'], ['b2r', 'b2']],
      f: [['hr', 'b1r', 'TCP', 'BGP OPEN (AS 65001 → AS 65002), TCP 179', 120], ['b1r', 'hr', 'TCP', 'BGP OPEN + KEEPALIVE', 100],
        ['hr', 'b1r', 'TCP', 'BGP UPDATE: 10.1.0.0/16', 140], ['b1r', 'hr', 'TCP', 'BGP UPDATE: 10.2.0.0/16', 140],
        ['h1', 'b1', 'ICMP', 'Echo request (HQ → Branch1 via WAN)', 74], ['b1', 'h1', 'ICMP', 'Echo reply', 74],
        ['h1', 'b2', 'TCP', '51822 → 3389 [SYN] (RDP to Branch2)', 66]],
      g: [['HQ', 'auto', ['h1', 'hr'], '#3b7bff'], [T('分公司 1', 'Branch 1'), 'auto', ['b1r', 'b1'], '#12a56b'], [T('分公司 2', 'Branch 2'), 'auto', ['b2r', 'b2'], '#d9622b']]
    });
    case 'dbrep': return build({
      n: [['ap', 'app', 110, 300, 'App', '10.0.1.10'], ['pr', 'database', 420, 130, 'Primary', '10.0.2.5', { brand: 'Oracle', model: 'MySQL 8.4' }],
        ['r1', 'database', 420, 470, 'Replica-1', '10.0.2.6'], ['r2', 'database', 730, 470, 'Replica-2', '10.0.2.7'], ['bk', 'storage', 730, 130, 'Backup SAN', '10.0.3.10']],
      l: [['ap', 'pr'], ['ap', 'r1'], ['pr', 'r1'], ['pr', 'r2'], ['pr', 'bk']],
      f: [['ap', 'pr', 'SQL', 'INSERT INTO orders (user_id, total)', 240], ['pr', 'ap', 'SQL', 'OK (1 row affected)', 90],
        ['pr', 'r1', 'TCP', 'Replication: binlog event stream', 600], ['pr', 'r2', 'TCP', 'Replication: binlog event stream', 600],
        ['ap', 'r1', 'SQL', 'SELECT * FROM orders WHERE user_id=42 (read replica)', 220], ['r1', 'ap', 'SQL', 'Result set (8 rows)', 900],
        ['pr', 'bk', 'TCP', 'Nightly backup (mysqldump → SAN)', 1400]],
      g: [[T('MySQL 叢集', 'MySQL cluster'), 'auto', ['pr', 'r1', 'r2', 'bk'], '#7656e0']]
    });
    case 'ids': return build({
      n: [['at', 'laptop', 110, 300, 'Attacker', '198.51.100.66'], ['i', 'cloud', 340, 300], ['fw', 'firewall', 580, 300, 'FW'],
        ['ips', 'ids', 820, 300, 'IPS (inline)', '10.0.0.4'], ['w', 'server', 1070, 130, 'Web', '10.0.1.10'], ['db', 'database', 1070, 470, 'DB', '10.0.2.5'],
        ['sl', 'syslog', 820, 520, 'SIEM', '10.0.9.50']],
      l: [['at', 'i'], ['i', 'fw'], ['fw', 'ips'], ['ips', 'w'], ['w', 'db'], ['ips', 'sl']],
      f: [['at', 'w', 'TCP', 'SYN scan → 10.0.1.10 ports 1-1024', 60], ['ips', 'sl', 'SYSLOG', '<132> IPS: port scan from 198.51.100.66', 180],
        ['at', 'w', 'HTTP', "GET /item?id=1' OR '1'='1 (SQL injection)", 420], ['ips', 'sl', 'SYSLOG', '<131> IPS: SQLi blocked (sid 2006446, drop)', 200],
        ['ips', 'at', 'TCP', 'TCP RST (connection dropped by IPS)', 60]],
      g: [[T('受保護區', 'Protected zone'), 'auto', ['ips', 'w', 'db', 'sl'], '#e5484d']]
    });
    case 'aws': return build({
      n: [['u', 'laptop', 110, 330, 'User', '192.168.1.10'], ['cf', 'cdn', 350, 330, 'Cloudflare'], ['aw', 'saas', 620, 330, 'AWS ALB'],
        ['e1', 'server', 890, 170, 'EC2 web-1', '10.0.1.10'], ['e2', 'server', 890, 490, 'EC2 web-2', '10.0.1.11'],
        ['rd', 'database', 1140, 170, 'RDS PostgreSQL', '10.0.2.5'], ['s3', 'storage', 1140, 490, 'S3 bucket', '', { tag: 'S3', tagColor: '#ff9900' }]],
      l: [['u', 'cf'], ['cf', 'aw'], ['aw', 'e1'], ['aw', 'e2'], ['e1', 'rd'], ['e2', 's3']],
      f: [['u', 'cf', 'TLS', 'Client Hello (app.example.com) → Cloudflare edge', 517], ['cf', 'u', 'RESP', '200 OK /static/app.js — Cache HIT', 4800],
        ['u', 'e1', 'TLS', 'Application Data (GET /api/orders — cache MISS → origin)', 380], ['e1', 'rd', 'SQL', 'SELECT * FROM orders WHERE user_id=42', 210],
        ['rd', 'e1', 'SQL', 'Result set (5 rows)', 820], ['e1', 'u', 'TLS', 'Application Data (200 OK, application/json)', 1460],
        ['u', 'e2', 'TLS', 'Application Data (POST /upload photo.jpg)', 1400], ['e2', 's3', 'TLS', 'PUT s3://uploads/photo.jpg', 1400],
        ['s3', 'e2', 'RESP', '200 OK (ETag "9b2c…")', 200], ['e2', 'u', 'TLS', 'Application Data (201 Created)', 300]],
      g: [[T('AWS 區域 · VPC 10.0.0.0/16', 'AWS Region · VPC 10.0.0.0/16'), 'auto', ['aw', 'e1', 'e2', 'rd', 's3'], '#ff9900']]
    });
    case 'backup': return build({
      n: [['s1', 'server', 110, 150, 'App-01', '10.0.1.11'], ['s2', 'database', 110, 460, 'DB-01', '10.0.1.12'], ['sw', 'switch', 400, 300, null, '', TAG_L2],
        ['nas', 'file', 680, 300, 'NAS', '10.0.3.10'], ['sl', 'syslog', 400, 540, 'Syslog', '10.0.9.50'], ['aw', 'saas', 980, 300, 'AWS S3']],
      l: [['s1', 'sw'], ['s2', 'sw'], ['sw', 'nas'], ['sw', 'sl'], ['nas', 'aw']],
      f: [['s1', 'nas', 'TCP', 'SMB2 WRITE \\\\NAS\\backup\\app01.tar', 1400], ['s2', 'nas', 'TCP', 'NFS WRITE db-dump.sql.gz', 1400],
        ['nas', 'sl', 'SYSLOG', '<14> backup job #118 completed (1.2 GB)', 160], ['nas', 'aw', 'TLS', 'Cloud Sync: PUT s3://offsite-backup/ (AES-256)', 1400],
        ['aw', 'nas', 'RESP', '200 OK (versioning enabled)', 200]],
      g: [[T('機房', 'Datacenter'), 'auto', ['s1', 's2', 'sw', 'nas', 'sl'], '#3b7bff']]
    });
    default: return { nodes: [], links: [], flows: [], groups: [] };
  }
}



