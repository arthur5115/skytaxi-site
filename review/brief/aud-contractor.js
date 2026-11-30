/* 對象簡報：營造商（2026-12-01）
   全揭露經費與各工程包規模；合作方式列明所有可行方案。 */
(function () {
  var AUD = window.BRIEF_AUD = window.BRIEF_AUD || {};
  function A(c, p) { return c.B.atlas + p; }
  function T(p) { return p.replace(/\.webp$/, '_t.webp'); }
  function img(c, p, cap, cls, thumb) { return '<img class="img' + (cls ? ' ' + cls : '') + '" src="' + A(c, thumb ? T(p) : p) + '" data-zoom="' + A(c, p) + '" data-cap="' + c.esc(cap || '') + '" alt="' + c.esc(cap || '') + '" loading="eager">'; }
  function yi(v) { return (v / 10000).toFixed(2); }
  function nf(v) { return Number(v).toLocaleString('en-US'); }
  function rocm(m) { var y = 117 + Math.floor(m / 12), mo = ((m % 12) + 12) % 12 + 1; return y + ' 年 ' + mo + ' 月'; }
  function ym(d) { var p = String(d).split('-'); return (p[0] - 1911) + (p[1] ? '.' + (+p[1]) : ''); }
  function card(c, ic, t, body, cls) { return '<div class="k' + (cls ? ' ' + cls : '') + '"><h3>' + c.IC(ic) + t + '</h3>' + body + '</div>'; }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function appx(code) { return '<button class="xbtn" onclick="window.BRIEF_JUMP&&BRIEF_JUMP(\'' + code + '\')">' + window.PMICON('docs') + '附錄 ' + code + '</button>'; }

  var S = [];

  /* ---------------- 開場 ---------------- */
  S.push({ id: 'cover', sec: '開場', title: '營造合作說明', short: true, min: 1, bare: true, nofoot: true,
    render: function (c) {
      return '<div style="position:absolute;inset:0;display:grid;grid-template-columns:900px 1fr">' +
        '<div style="background:var(--forest);color:#e8f0ec;padding:110px 90px 90px;display:flex;flex-direction:column">' +
        '<div style="font:600 25px var(--num);letter-spacing:.28em;color:#d9b45f">SKYTAXI ｜ CONSTRUCTION BRIEFING</div>' +
        '<div style="font-family:var(--serif);font-weight:900;font-size:84px;line-height:1.18;color:#fff;margin-top:70px">虎頭埤纜車<br>BOT 案</div>' +
        '<div style="font-family:var(--serif);font-weight:700;font-size:54px;color:#e9d3a1;margin-top:26px">營造合作說明</div>' +
        '<div style="font-size:26px;color:#b9cbc3;margin-top:34px;line-height:1.6">' + c.F.caseName + '</div>' +
        '<div style="margin-top:auto;font-size:26px;line-height:1.8">' + (c.co ? '<div style="color:#fff;font-weight:700;font-size:32px">敬呈　' + c.esc(c.co) + '</div>' : '') +
        '<div style="color:#b9cbc3">' + c.F.company + '｜' + c.date.replace(/-/g, '.') + '</div></div></div>' +
        '<div style="position:relative">' + '<img src="' + A(c, 'stations/p/T1X02.webp') + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" alt="">' +
        '<div style="position:absolute;left:0;right:0;bottom:0;padding:40px 50px;background:linear-gradient(transparent,rgba(10,20,16,.75));color:#fff;font-size:28px">T1 新化之門站｜光舟站體與南北階梯商店街</div></div></div>';
    },
    notes: ['感謝對方撥冗；說明今天約 60 分鐘，前 40 分鐘簡報、後 20 分鐘討論。', '強調今天的資料與投資計畫書同一口徑，數字可直接引用。'] });

  S.push({ id: 'agenda', sec: '開場', title: '今天的進行方式與希望達成的事', short: true, min: 2,
    render: function (c) {
      var ag = [['案件與規模', '程序進度、全線配置、四站', 10], ['工程內容與經費', '69.75 億元分配、各站工程包、基地條件', 15], ['工作範圍與介面', '工作包分工、與纜車系統的介面', 8], ['時程與發包', '60 個月主時程、包件與介入時點', 8], ['合作方案', '六種可行方式與比較', 12], ['下一步', '雙方資料交換與後續會議', 5]];
      return '<div class="cols c64"><table class="t" style="font-size:32px;align-self:start"><thead><tr><th style="width:80px">#</th><th>主題</th><th>內容</th><th class="n">時間</th></tr></thead><tbody>' +
        ag.map(function (a, i) { return '<tr><td style="font:700 34px var(--num);color:var(--cabin);padding:22px 14px">' + (i + 1) + '</td><td style="font-weight:700;color:var(--forest);padding:22px 14px">' + a[0] + '</td><td class="muted" style="font-size:27px;padding:22px 14px">' + a[1] + '</td><td class="n" style="padding:22px 14px">' + a[2] + ' 分</td></tr>'; }).join('') +
        '</tbody></table>' +
        card(c, 'target', '希望今天達成', ul(['掌握工程全貌、規模與經費', '確認貴公司可承攬的範圍與介面', '對合作方式交換初步意見', '約定資料交換與下次會議'])).replace('class="k"', 'class="k dk" style="align-self:start;padding:40px 40px 46px"') + '</div>';
    },
    notes: ['先讓對方知道今天的節奏，討論時間保留在合作方案之後。'] });

  S.push({ id: 'status', sec: '案件與規模', title: '程序進度：可行性評估核定審查中，核定後公告徵求', short: true, min: 3,
    render: function (c) {
      var P = (c.PM.process || []);
      function row(p) { var d = p.date ? ym(p.date) + (p.end ? '～' + ym(p.end) : '') : ''; return '<div class="row ' + p.status + '"><span class="dot"></span><div><b>' + c.esc(p.name) + '</b><small>民國 ' + d + '</small></div></div>'; }
      return '<div class="cols c46"><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 36px;align-content:start"><div class="tl">' + P.slice(0, 5).map(row).join('') + '</div><div class="tl">' + P.slice(5).map(row).join('') + '</div></div><div style="display:grid;gap:22px;align-content:start">' +
        card(c, 'seal', '法源與主辦機關', '<p>' + c.F.basis + '</p><p class="muted" style="margin-top:6px">' + c.F.agency + '</p>') +
        card(c, 'flag', '簽約與開工', ul(['民國 116 年議約簽約', 'D 日＝契約生效日（' + c.F.schedule.d0.replace('民國 ', '') + '）', '興建 60 個月，' + c.F.schedule.open])) +
        card(c, 'check', '我司角色', '<p>原始民間自行規劃申請人；投資計畫書（主冊 1,145 頁）已定稿，公告後即可提送。</p>') + '</div></div>';
    },
    notes: ['本案為促參法第 46 條民間自行規劃申請，我司是原始申請人。', '目前在可行性評估報告核定審查階段，核定後市府公告徵求，進入甄審與議約。', '對營造商的意義：簽約後即進入設計與許可，開工在 D+20 月（民國 118 年 9 月）。'],
    qa: ['何時可確定得標？→ 依公告與甄審程序；原始申請人於甄審享有法定優惠。', '若時程遞延？→ D 日以契約生效日起算，工期隨之順延，不壓縮施工期。'] });

  S.push({ id: 'scale', sec: '案件與規模', title: '案件規模一覽', short: true, min: 2,
    render: function (c) {
      var F = c.F, k = [
        [nf(F.route.len), 'm', '全線長度｜五跨'], ['4', '站＋門架 2 座', 'T1～T4、P1／P2'], [yi(F.cost.total), '億元', '興建工程經費（2026 年價、含稅）'], [F.fin.need.toFixed(2), '億元', '總資金需求'],
        ['60', '個月', '興建期｜民國 117～121 年'], ['122', '年 1 月', '全線同步開業'], ['50', '年', '許可期間（營運至 166 年底）'], ['75', '萬人次', '首年運量']];
      return '<div style="display:flex;flex-direction:column;height:100%"><div class="kp" style="flex:1;grid-auto-rows:1fr">' + k.map(function (x, i) { return '<div class="k' + (i === 2 ? ' hl' : '') + '" style="display:flex;flex-direction:column;justify-content:center"><div class="big">' + x[0] + '<small>' + x[1] + '</small></div><div class="l">' + x[2] + '</div></div>'; }).join('') + '</div>' +
        '<p class="note" style="margin-top:26px">車輛 ' + F.vehicle.model + ' 共 ' + F.vehicle.n + ' 輛（營運 ' + F.vehicle.op + '、備用 ' + F.vehicle.spare + '），主線 ' + F.vehicle.speed + ' km/h；T2 旅館 ' + F.ops.t2 + ' 房、T3 旅館 ' + F.ops.t3 + ' 房；停車 ' + F.ops.park + '；' + F.ops.fare + '。</p></div>';
    },
    notes: ['重點放在 69.75 億元興建工程經費與 60 個月工期，這是營造商最關心的兩個數字。'] });

  S.push({ id: 'route', sec: '案件與規模', title: '全線配置：四站兩門架、五跨 1,874.6 m', short: true, min: 3,
    lede: '點選站點或門架查看該處工程內容',
    render: function (c) {
      var N = c.PM.map.nodes, lo = Math.min.apply(null, N.map(function (n) { return n.lon })), la0 = Math.min.apply(null, N.map(function (n) { return n.lat }));
      var mx = N.map(function (n) { return (n.lon - lo) * Math.cos(23.03 * Math.PI / 180) * 111320 }), my = N.map(function (n) { return (n.lat - la0) * 110574 });
      var W = 1060, H = 470, sx = Math.max.apply(null, mx), sy = Math.max.apply(null, my), k = Math.min((W - 160) / sx, (H - 150) / sy);
      var ox = (W - sx * k) / 2, oy = (H + sy * k) / 2 + 10;
      var pts = N.map(function (n, i) { return [ox + mx[i] * k, oy - my[i] * k]; });
      var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1) }).join(' ');
      var sp = c.F.route.spans, lab = '';
      for (var i = 0; i < pts.length - 1; i++) { var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], d = Math.sqrt(dx * dx + dy * dy), nx = dy / d, ny = -dx / d; if (ny > 0) { nx = -nx; ny = -ny; }
        var lx = (pts[i][0] + pts[i + 1][0]) / 2 + nx * 34, ly = (pts[i][1] + pts[i + 1][1]) / 2 + ny * 34;
        lab += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 8).toFixed(1) + '" text-anchor="middle" style="font:700 26px Inter;fill:#2f6f78">' + sp[i][2].toFixed(1) + ' m</text>'; }
      var nd = N.map(function (n, i) { var p = pts[i], st = n.type === 'st'; return '<g class="nd" data-n="' + n.id + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')">' + (st ? '<circle r="32" fill="#17302a" stroke="#fff" stroke-width="5"/><text y="9" text-anchor="middle" style="font:700 26px Inter;fill:#fff">' + n.id + '</text>' : '<rect x="-26" y="-26" width="52" height="52" rx="9" fill="#fff" stroke="#17302a" stroke-width="5"/><text y="9" text-anchor="middle" style="font:700 22px Inter;fill:#17302a">' + n.id + '</text>') + '<text y="66" text-anchor="middle" style="font:600 19px Inter;fill:#56645f">CH ' + n.ch.toFixed(1) + '</text></g>'; }).join('');
      var chips = sp.map(function (s, i) { return '<div style="flex:' + s[2] + ';background:' + (i < 3 ? '#2f6f78' : '#4f8f97') + ';color:#fff;border-radius:10px;padding:10px 14px;font-size:22px;line-height:1.3"><b style="font:700 26px Inter">跨 ' + (i + 1) + '</b><br>' + s[0] + '–' + s[1] + '　' + s[2].toFixed(1) + ' m</div>'; }).join('');
      return '<div class="cols c64"><div style="display:flex;flex-direction:column;gap:16px"><div class="rt k" style="padding:6px;flex:1"><svg viewBox="0 0 ' + W + ' ' + H + '"><path d="' + path + '" fill="none" stroke="#2f6f78" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' + lab + nd +
        '<text x="' + (W - 34) + '" y="44" text-anchor="end" style="font:600 22px Inter;fill:#56645f">N ↑</text></svg></div><div style="display:flex;gap:6px">' + chips + '</div><p class="note" style="margin-top:0">T1–T3 段 ' + c.F.route.seg1.toFixed(1) + ' m；T3–T4 段 ' + c.F.route.seg2.toFixed(1) + ' m；全線同步興建</p></div><div id="rtx"></div></div>';
    },
    init: function (root, c) {
      var F = c.F, N = c.PM.map.nodes, box = root.querySelector('#rtx');
      var gate = { P1: ['門架 P1（丘 2）', ['擴展基礎與岩錨（P1、P2 合計擴展基礎 4 座、岩錨 32 支）', '門架工廠預製、現地吊裝', '施工便道與吊裝場地須先行整備', '跨 1（446 m）與跨 2（350 m）的支承點']], P2: ['門架 P2（丘 4、保安林）', ['擴展基礎與岩錨', '保安林範圍施工，依保安林使用許可條件辦理', '跨 4（329.4 m）與跨 5（450 m）的支承點', '吊裝與材料運輸路線受山坡地形限制']] };
      function show(id) {
        root.querySelectorAll('.nd').forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-n') === id); });
        var n = N.filter(function (x) { return x.id === id })[0], h;
        if (F.st[id]) { var s = F.st[id], pk = F.cost.pk.filter(function (p) { return p.id === id })[0]; h = '<div class="k" style="height:100%"><h3>' + c.IC('home') + s.n + '</h3><p class="muted" style="margin-bottom:10px;font-size:25px">' + s.role + '｜工程包 ' + yi(pk.v) + ' 億元</p>' + ul(s.pts) + '</div>'; }
        else { var g = gate[id]; h = '<div class="k" style="height:100%"><h3>' + c.IC('flag') + g[0] + '</h3><p class="muted" style="margin-bottom:10px;font-size:25px">列纜車系統工程</p>' + ul(g[1]) + '</div>'; }
        box.innerHTML = h;
      }
      root.querySelectorAll('.nd').forEach(function (g) { g.addEventListener('click', function () { show(g.getAttribute('data-n')); }); });
      show('T1');
    },
    notes: ['T1–T3 段 1,095.2 m、T3–T4 段 779.4 m，全線同步興建。', '點 T1～T4 與 P1、P2 展開各處工程內容；P2 位於保安林，施工動線是重點。'],
    qa: ['門架高度？→ 見附錄剖面圖；門架以工廠預製、現地吊裝。'] });

  S.push({ id: 'stations', sec: '案件與規模', title: '四站：站體與旅館、商業共構', min: 3,
    render: function (c) {
      var F = c.F;
      return '<div class="cols c4" style="gap:26px">' + ['T1', 'T2', 'T3', 'T4'].map(function (id) {
        var s = F.st[id], pk = F.cost.pk.filter(function (p) { return p.id === id })[0];
        return '<div class="fig" style="gap:16px"><div style="height:430px">' + img(c, s.img, s.n) + '</div><div><b style="font-size:34px;color:var(--forest)">' + s.n + '</b><p class="muted" style="font-size:25px;margin:4px 0 12px">' + s.role + '</p><span class="tag c">工程包 ' + yi(pk.v) + ' 億元</span></div><p style="font-size:26px;line-height:1.5;color:#33403b">' + pk.s + '</p></div>';
      }).join('') + '</div>';
    },
    notes: ['四站都是「站體＋建築」共構，對營造商而言是四個中大型建築工程包。', '點圖可放大；T4 為懸臂修正後的模型渲染。'] });

  /* ---------------- 工程內容與經費 ---------------- */
  S.push({ id: 'cost', sec: '工程內容與經費', title: '興建工程經費 69.75 億元的分配', short: true, min: 4, links: ['A1', 'A2'],
    lede: '2026 年價格、含稅；點色塊看該工程包內容',
    render: function (c) {
      var F = c.F, tot = F.cost.total, stv = F.cost.pk.filter(function (p) { return p.id !== 'SYS' }).reduce(function (t, p) { return t + p.v }, 0);
      return '<div class="cb" style="margin-top:6px">' + F.cost.pk.map(function (p) { return '<button data-p="' + p.id + '" style="flex:' + p.v + ';background:' + p.c + '"><b>' + yi(p.v) + '</b><span>' + p.n.replace(/ .*/, '') + '</span></button>'; }).join('') + '</div>' +
        '<div class="cols c64" style="height:auto;margin-top:34px"><table class="t"><thead><tr><th>工程包</th><th class="n">經費（萬元）</th><th class="n">億元</th><th class="n">占比</th></tr></thead><tbody>' +
        F.cost.pk.map(function (p) { return '<tr data-p="' + p.id + '"><td><span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:' + p.c + ';margin-right:12px"></span>' + p.n + '</td><td class="n">' + nf(p.v) + '</td><td class="n">' + yi(p.v) + '</td><td class="n">' + (p.v / tot * 100).toFixed(1) + '%</td></tr>'; }).join('') +
        '<tr class="tot"><td>合計</td><td class="n">' + nf(tot) + '</td><td class="n">' + yi(tot) + '</td><td class="n">100%</td></tr></tbody></table>' +
        '<div style="display:grid;gap:20px;align-content:start"><div class="k dk"><h3>' + c.IC('pkg') + '四站工程包合計</h3><div class="big" style="color:#fff;font-size:84px">' + yi(stv) + '<small style="color:#cfe0d8">億元</small></div><p style="margin-top:8px">占興建工程經費 ' + (stv / tot * 100).toFixed(1) + '%，為建築、土建與機電施工主體</p></div><div id="cbx" class="k" style="min-height:190px"></div></div></div>';
    },
    init: function (root, c) {
      var F = c.F, box = root.querySelector('#cbx');
      function show(id) { var p = F.cost.pk.filter(function (x) { return x.id === id })[0]; root.querySelectorAll('[data-p]').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-p') === id); });
        box.innerHTML = '<h3>' + c.IC('info') + p.n + '｜' + yi(p.v) + ' 億元</h3><p>' + p.s + (id === 'SYS' ? '。其中門架基礎與岩錨、T1 錨碇核心樓與群樁、T4 轉向構架與群樁屬土建工項。' : '') + '</p>'; }
      root.querySelectorAll('[data-p]').forEach(function (e) { e.addEventListener('click', function () { show(e.getAttribute('data-p')); }); });
      show('T3');
    },
    notes: ['全揭露：興建工程經費 697,484 萬元，與投資計畫書表 3.12-14 一致。', '四站工程包 52.24 億元是營造主體；纜車系統 17.51 億元由原廠供應，但其中的基礎、錨碇構造與門架基礎是土建工作。', '各站分項見附錄 A1、纜車系統組成見附錄 A2。'],
    qa: ['價格基準？→ 2026 年價格、含稅；簽約後依契約物價調整機制處理。', '有無不可預見費？→ 各工程包均含 5% 不可預見費。'] });

  S.push({ id: 'pkgs', sec: '工程內容與經費', title: '各站工程包的構造重點', short: true, min: 5, links: ['A1', 'A3', 'A4', 'A5'],
    render: function (c) {
      var F = c.F;
      return '<div class="cols c4" style="gap:22px">' + ['T1', 'T2', 'T3', 'T4'].map(function (id) {
        var s = F.st[id], pk = F.cost.pk.filter(function (p) { return p.id === id })[0];
        return '<div class="k" style="padding:26px 24px;display:flex;flex-direction:column"><div style="font:700 25px var(--num);color:var(--cabin)">' + id + '</div><b style="font-size:30px;color:var(--forest);line-height:1.3">' + s.n.replace(/^T\d /, '') + '</b><div class="big" style="font-size:58px;margin:14px 0 6px">' + yi(pk.v) + '<small style="font-size:28px">億元</small></div><ul style="font-size:26px">' + s.pts.map(function (x) { return '<li style="font-size:25px">' + x + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div>';
    },
    notes: ['T3 是最大工程包（25.85 億元），含 47 m 樓層桁架與端部錨碇核心。', 'T1 與 T4 有大量鋼構：T1 V 形斜柱與木構網殼、T4 跨南 173 線懸臂桁架。', '錨碇力在 T1～T3 進入建築本體，這是結構設計與施工的關鍵介面。'],
    qa: ['T2 每房造價？→ 約 1,300 萬元（含站體與公共層）。'] });

  S.push({ id: 'site', sec: '工程內容與經費', title: '基地與施工條件', min: 4, links: ['A6'],
    render: function (c) {
      var g = [['compare/p/TA01.webp', 'T1 基地平面套疊'], ['compare/p/TA02.webp', 'T2 基地平面套疊'], ['compare/p/TA03.webp', 'T3 基地平面套疊'], ['t4-rev/p/TA04.webp', 'T4 基地平面套疊（懸臂修正）']];
      return '<div class="cols c64"><div class="gal" style="grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr">' + g.map(function (x) { return '<figure><img src="' + A(c, T(x[0])) + '" data-zoom="' + A(c, x[0]) + '" data-cap="' + x[1] + '" alt=""><figcaption>' + x[1] + '</figcaption></figure>'; }).join('') + '</div>' +
        card(c, 'map', '施工條件重點', ul(['地質：砂岩、粉砂岩岩盤，夾頁岩與泥岩；岩盤基礎為成本與技術重點', 'T1：既有 36 棟建物拆除；廣場與商業區施工', 'T2：湖岸退台施工；到達庭猢猻樹保護', 'T3：擋土與地下兩層開挖；前庭平台下停車', 'T4：跨南 173 線夜間吊裝與道路管制；林道改線', 'P1、P2：山坡地施工便道與吊裝場地；P2 位於保安林', '水保、出流管制與文資監看為開工前置'])) + '</div>';
    },
    notes: ['四站與門架各有不同限制，T4 跨路與 P2 保安林是最特殊的兩處。', '地質資料將於資料室提供；鑽探與地工另由調查標辦理。'],
    qa: ['是否已有鑽探？→ 地質與鑽探屬 SUR-01 調查標，簽約後立即辦理；投資計畫書地質資料可先提供。'] });

  /* ---------------- 工作範圍與介面 ---------------- */
  S.push({ id: 'scope', sec: '工作範圍與介面', title: '八大工作包：營造商在哪裡', short: true, min: 4, links: ['A7', 'A8'],
    render: function (c) {
      var role = { WP0: ['不納入', ''], WP1: ['施工主體', 'd'], WP2: ['架設施工', 'c'], WP3: ['施工納入', 'd'], WP4: ['介面配合', ''], WP5: ['專業分包納入', 'c'], WP6: ['介面配合', ''], WP7: ['施工納入', 'd'], WP8: ['不納入', ''] };
      return '<table class="t"><thead><tr><th style="width:110px">工作包</th><th style="width:360px">名稱</th><th style="width:240px">營造商角色</th><th>分工原則</th></tr></thead><tbody>' +
        (c.PM.org.wp || []).map(function (w) { var r = role[w.id] || ['', '']; return '<tr' + (r[1] === 'd' ? ' class="on"' : '') + '><td style="font:700 27px var(--num);color:var(--forest)">' + w.id + '</td><td style="font-weight:700">' + w.n + '</td><td><span class="tag ' + r[1] + '">' + r[0] + '</span></td><td style="font-size:26px">' + w.s + '</td></tr>'; }).join('') +
        '</tbody></table>';
    },
    notes: ['營造商的主戰場是 WP1 土建與基礎、WP3 站體建築與裝修、WP7 景觀水保環境，WP5 機電以專業分包納入。', 'WP2 鋼構與弦線架設由承攬方施工，驗收準則與簽認權留在系統原廠。', 'WP4 車輛與系統由原廠單一來源供應，以介面控制文件切分。'] });

  S.push({ id: 'iface', sec: '工作範圍與介面', title: '與纜車系統的介面：錨碇力進入建築本體', short: true, min: 4,
    render: function (c) {
      var F = c.F;
      return '<div class="cols c64"><div><table class="t"><thead><tr><th style="width:120px">位置</th><th style="width:300px">構造</th><th>設計重點</th></tr></thead><tbody>' +
        F.iface.anchor.map(function (r) { return '<tr><td style="font:700 27px var(--num);color:var(--forest)">' + r[0] + '</td><td style="font-weight:700">' + r[1] + '</td><td style="font-size:26px">' + r[2] + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="note">T1～T3 為共構站：錨碇力經錨碇梁、核心牆與樓板傳入建築基礎；T4 為站外獨立轉向構架。</p></div>' +
        '<div style="display:grid;gap:20px;align-content:start">' +
        card(c, 'grid', '月台共通值（四站一致）', '<table class="t" style="font-size:26px"><tbody>' + F.iface.plat.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n" style="font-weight:700">' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>') +
        card(c, 'checklist', '介面管理方式', ul(['介面控制文件（ICD）與交接檢查表', '基礎與錨碇就緒：強度、載重試驗、預埋件、張拉反力座與變位基準逐項簽認', '施工精度與驗收準則由系統原廠訂定'])) + '</div></div>';
    },
    notes: ['這頁是營造商最需要理解的技術介面：錨碇力很大，直接進入建築結構。', 'T1 樁帽底傾覆彎矩約 10 萬 tf·m、T3 設計合力 4,752 tf，基礎與核心牆的施工品質直接影響纜車系統。', '預埋件與張拉反力座的精度由原廠訂定，現場以 Hold Point 逐項簽認。'],
    qa: ['預埋件由誰供應？→ 原廠提供圖面與規格，承攬方施作，原廠見證簽認。'] });

  /* ---------------- 時程與發包 ---------------- */
  S.push({ id: 'ims', sec: '時程與發包', title: '60 個月主時程：D+20 開工、D+60 全線開業', short: true, min: 4,
    render: function (c) {
      var L = c.PM.sys.L1, pick = ['P0', 'A1', 'A3', 'A5', 'A7', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2'], me = { B1: 1, B3: 1 };
      var m0 = -6, m1 = 60, X = function (m) { return ((m - m0) / (m1 - m0) * 100).toFixed(2) + '%'; };
      var ms = [[0, 'D 日'], [20, '開工'], [42, '門架完成'], [56, '整合完成'], [60, '開業']];
      var ax = '<div class="ax"><div></div><div class="gc">' + [116, 117, 118, 119, 120, 121, 122].map(function (y) { var m = (y - 117) * 12; return m >= m0 ? '<span style="left:' + X(m) + '">' + y + '</span>' : ''; }).join('') + '</div></div>';
      var rows = pick.map(function (id) { var r = L.filter(function (x) { return x.id === id })[0]; if (!r) return '';
        var cls = me[id] ? 'cv' : (r.c === '是' ? 'cr' : '');
        return '<div class="gr' + (me[id] ? ' me' : '') + '"><div class="gl">' + (id === 'B3' ? '四站站體工程（T1～T4）' : r.n.replace('營運準備與 COD', '營運準備與全線開業')) + '</div><div class="gc"><span class="gb ' + cls + '" style="left:' + X(r.s) + ';width:calc(' + X(r.e) + ' - ' + X(r.s) + ')" title="' + c.esc(r.n + '｜' + rocm(r.s) + '～' + rocm(r.e)) + '"></span></div></div>'; }).join('');
      var vl = '<div style="position:absolute;left:470px;right:0;top:50px;bottom:0;pointer-events:none">' + ms.map(function (m) { return '<span class="vl" style="left:' + X(m[0]) + '"></span>'; }).join('') + '</div>';
      var top = '<div style="display:grid;grid-template-columns:470px 1fr;height:76px"><div></div><div style="position:relative">' + ms.map(function (m, j) { var r = rocm(m[0]).replace(/ 年 /, '.').replace(/ 月/, ''); return '<span style="position:absolute;top:' + (j % 2 ? 38 : 0) + 'px;left:' + X(m[0]) + ';transform:translateX(' + (j >= 3 ? '-100%' : '-50%') + ');white-space:nowrap;font:700 23px var(--sans);color:var(--bad)">' + m[1] + ' <span style="font:600 20px var(--num);color:var(--muted)">' + r + '</span></span>'; }).join('') + '</div></div>';
      return top + '<div class="gt" style="margin-top:24px">' + ax + rows + vl + '</div><p class="note" style="margin-top:12px"><span class="tag c">營造主體</span>假設工程與四站站體　<span class="tag d">要徑</span>許可、設計、弦線主體與驗收</p>';
    },
    init: function (root) { root.querySelector('.bd').style.marginTop = '24px'; },
    notes: ['以 D 日（117/1/1）起算：前 19 個月為許可、設計與融資，D+20 月（118 年 9 月）開工。', '站體工程 D+20～D+56（約 36 個月），與弦線主體並行；端部構架須配合弦線張拉時程。', '121 年下半年全線系統整合測試，122 年 1 月全線同步開業。'],
    qa: ['為何開工在 D+20？→ 環評、使用許可、建照與融資閉合須先完成（G3 開工條件）。'] });

  S.push({ id: 'proc', sec: '時程與發包', title: '發包包件與介入時點', min: 4, links: ['A9'],
    render: function (c) {
      var P = (c.PM.org.pk || []).filter(function (p) { return ['CIV-01', 'BLD-01', 'DEV-01', 'DEV-02', 'EXT-01'].indexOf(p.id) >= 0; });
      var G = c.PM.org.gates || [];
      return '<table class="t"><thead><tr><th style="width:150px">包件</th><th>範圍</th><th style="width:420px">發包方式</th><th style="width:330px">計價</th><th style="width:210px">介入時點</th></tr></thead><tbody>' +
        P.map(function (p) { return '<tr><td style="font:700 25px var(--num);color:var(--forest)">' + p.id + '</td><td style="font-weight:700;font-size:27px">' + p.scope + '</td><td style="font-size:25px">' + p.how + '</td><td style="font-size:25px">' + p.price + '</td><td style="font-size:25px">' + p.when + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin-top:26px">' + G.map(function (g, i) { var t = g.g.split('｜'); return '<div style="background:' + (i >= 2 && i <= 4 ? 'var(--forest);color:#fff' : '#fff;color:var(--ink)') + ';border:1.5px solid var(--forest);border-radius:12px;padding:10px 12px;font-size:21px;line-height:1.4"><b style="font:700 21px var(--num)">' + t[0] + '</b><br>' + (t[1] || '') + '</div>'; }).join('') + '</div>' +
        '<p class="note" style="margin-top:10px">Gate 2～4（深色）為營造商參與最密集的階段：合作備忘錄、包件預算、正式定約。' + '　' + '</p>';
    },
    notes: ['土建與基礎（CIV-01）在 30% 設計前就希望有承包商參與，可採設計施工統包或早期參與後再競爭。', 'T2、T3 旅館站體以 GMP 建造分契約方式，營運商技術服務先行。'] });

  /* ---------------- 合作方案 ---------------- */
  var OPT = [
    ['A', '全案 EPC 統包', '土建、四站站體、機電與外構施工一次承攬；纜車系統由原廠另約', { 範圍: '土建、四站站體、機電、外構與介面整合', 計價: '總價或 GMP＋明確暫列項', 介入: 'Gate 2 合作備忘錄；Gate 3 基本設計後定約', 適合: '具大型統包、建築與山坡地工程實績', 重點: '單一完工責任與介面整合；融資方最易接受' }],
    ['B', '包件設計施工統包', 'CIV-01、BLD-01、DEV-01、DEV-02、EXT-01 擇一或多件', { 範圍: '單一或多個包件的設計施工', 計價: '依包件：總價／數量混合、GMP、數量計價', 介入: '依包件，30% 設計前至細部設計後', 適合: '在特定工程類別具專長', 重點: '業主負責跨包件整合；包件間介面以 ICD 管理' }],
    ['C', '早期承包商參與（ECI）', '30% 設計前加入施工性、地質與成本檢討，再轉正式承攬', { 範圍: '施工性檢討、施工法與工期、成本回饋', 計價: '技術服務費；後續議價或競爭承攬', 介入: '立即至 30% 設計', 適合: '希望及早參與並鎖定合作', 重點: '提早降低地質與施工風險，提升融資方信心' }],
    ['D', '聯合承攬', '與鋼構弦線、機電或系統原廠組成聯合承攬團隊', { 範圍: '依成員專長分工的聯合範圍', 計價: '聯合總價；成員分工與責任明訂', 介入: 'Gate 2～3', 適合: '專業互補、可共同承擔整合責任', 重點: '成員連帶責任與內部分工須先約定' }],
    ['E', '專業分包', '基樁與岩錨、結構、裝修、外構等在 EPC 之下承作', { 範圍: '單一專業工項', 計價: '單價或總價', 介入: '開工前至施工期', 適合: '專業工項能量充足', 重點: '基樁分包由業主保留核定權' }],
    ['F', '策略入股', '出資參與特許公司（SPV）成為股東，並承攬工程', { 範圍: '股東出資＋工程承攬', 計價: '股本投入；承攬價格經獨立審查', 介入: 'Gate 0～2（股東協議）', 適合: '有意長期參與營運收益', 重點: '股東協議與承攬契約分立，關係人交易依融資與公司治理規範' }]
  ];
  S.push({ id: 'opts', sec: '合作方案', title: '六種可行的合作方式', short: true, min: 6, lede: '各方案均可行，亦可組合（例如先 ECI 再轉 EPC，或入股並承攬）；點選看細節',
    render: function (c) {
      return '<div style="display:grid;grid-template-columns:1.55fr 1fr;gap:30px;height:100%"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:18px">' + OPT.map(function (o) { return '<button class="opt" data-o="' + o[0] + '"><span class="ol">' + o[0] + '</span><b>' + o[1] + '</b><span>' + o[2] + '</span></button>'; }).join('') + '</div><div class="optd" id="od"></div></div>';
    },
    init: function (root) {
      var od = root.querySelector('#od');
      function show(k) { var o = OPT.filter(function (x) { return x[0] === k })[0]; root.querySelectorAll('.opt').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-o') === k); });
        od.innerHTML = '<h4>' + o[0] + '｜' + o[1] + '</h4><dl>' + Object.keys(o[3]).map(function (key) { return '<dt>' + key + '</dt><dd>' + o[3][key] + '</dd>'; }).join('') + '</dl>'; }
      root.querySelectorAll('.opt').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-o')); }); });
      show('A');
    },
    notes: ['我們對合作方式保持開放，六種都可以談，也可以組合。', '最常見的組合：先以 ECI 參與施工性檢討，Gate 3 再轉為 EPC 或包件統包。', '策略入股時，承攬價格須經獨立審查，以符合融資方對關係人交易的要求。'],
    qa: ['業主傾向哪一種？→ 以對案件最有利、且貴公司最能發揮者為優先，今天希望聽貴公司的偏好。'] });

  S.push({ id: 'cmp', sec: '合作方案', title: '方案比較', min: 4, links: ['A10'],
    render: function (c) {
      var R = [
        ['A', 'EPC 統包', 'Gate 2～3', '全部施工與介面整合', '完工、介面、地質', '總價／GMP', '單一完工責任'],
        ['B', '包件統包', '依包件', '單一或多包件', '包件範圍內', '依包件', '業主整合多包件'],
        ['C', 'ECI', '立即～30% 設計', '施工性與成本建議', '低', '技術服務費', '提早鎖定成本'],
        ['D', '聯合承攬', 'Gate 2～3', '聯合範圍', '成員連帶', '聯合總價', '視成員財務能力'],
        ['E', '專業分包', '開工前～施工期', '專業工項', '工項範圍內', '單價／總價', '由 EPC 管理'],
        ['F', '策略入股', 'Gate 0～2', '出資＋承攬', '股權與承攬', '股本＋承攬價', '增加股東資金來源']];
      return '<table class="t cmp" style="font-size:31px"><thead><tr><th style="width:70px"></th><th>方案</th><th>介入時點</th><th>承擔範圍</th><th>主要風險</th><th>計價</th><th>對融資的意義</th></tr></thead><tbody>' +
        R.map(function (r) { return '<tr><td><span class="ol" style="font:700 23px var(--num);color:#fff;background:var(--forest);width:40px;height:40px;border-radius:10px;display:grid;place-items:center">' + r[0] + '</span></td>' + r.slice(1).map(function (x, i) { return '<td' + (i === 0 ? ' style="font-weight:700;color:var(--forest)"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
        '<p class="note">融資方（優先債務 ' + c.F.fin.debt.toFixed(2) + ' 億元）重視完工保證與介面責任集中；方案 A、C 有助於融資閉合。</p>';
    },
    notes: ['比較表給對方帶回內部討論用，會後 PDF 一併提供。'] });

  S.push({ id: 'terms', sec: '合作方案', title: '契約條件與品質管理原則', min: 3,
    render: function (c) {
      return '<div class="cols c2 big-li">' +
        card(c, 'permit', '契約條件', ul(['里程碑付款，與階段門及 Hold Point 連動', '地質以暫列金處理，依實際地質調整', '有限物價指數調整機制', '履約、預付款與保固保證', '營造綜合保險與第三人責任保險', '設計變更一律經變更控制（CR）程序'])) +
        card(c, 'checklist', '品質、職安與管理', ul(['檢驗與試驗計畫（ITP）與 Hold Point 逐項簽認', '監造、獨立安全評估（ISA）、IV&V 由業主直接委任', '材料試驗與非破壞檢測（NDT）由第三方辦理', 'BIM（IFC）與文件控制；663 項 WBS 與整合管制台帳', '職安衛與施工期環境監測', 'WP1、WP3、WP7 管理手冊（現行定案版）'])) + '</div>';
    },
    notes: ['契約條件是原則，實際條款於合作備忘錄與 RFP 階段議定。', '獨立監造與第三方檢測不納入承攬範圍，以確保獨立性。'] });

  /* ---------------- 下一步 ---------------- */
  S.push({ id: 'room', sec: '下一步', title: '已備妥的資料（資料室）', min: 2,
    render: function (c) {
      var ics = ['grid', 'table', 'docs', 'layers', 'report', 'map', 'flag', 'book', 'gantt'];
      return '<div style="display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:22px;height:86%">' + c.F.dataroom.map(function (d, i) { return '<div class="k" style="padding:30px 32px;display:flex;flex-direction:column;justify-content:center"><h3 style="font-size:34px">' + c.IC(ics[i % ics.length]) + d[0] + '</h3><p class="muted" style="font-size:26px">' + d[1] + '</p></div>'; }).join('') + '</div>' +
        '<p class="note" style="margin-top:24px">簽署保密協議後開放資料室；本簡報 PDF 於會後提供。</p>';
    },
    notes: ['我們的設計資料相當完整，可大幅縮短貴公司的估算與施工規劃時間。'] });

  S.push({ id: 'next', sec: '下一步', title: '下一步', short: true, min: 3,
    render: function (c) {
      return '<div class="cols c3 big-li">' +
        card(c, 'download', '我方提供', ul(['保密協議文本', '資料室帳號', '圖說、預算書與 BIM 模型', '地質資料與介面控制文件'])) +
        card(c, 'mail', '請貴公司提供', ul(['類似工程實績：岩盤基礎、大跨鋼構、旅館或商場共構', '施工法與工期建議', '單價或概算回饋', '偏好的合作方案與聯絡窗口'])) +
        card(c, 'users', '雙方共同', ul(['施工性檢討工作坊（四站與門架）', '合作意向書或合作備忘錄', '約定下次會議時間'])).replace('class="k"', 'class="k dk"') + '</div>';
    },
    notes: ['以具體行動收尾：會後一週內寄出保密協議與本簡報 PDF。', '請對方指定窗口，安排施工性檢討工作坊。'] });

  S.push({ id: 'end', sec: '下一步', title: '謝謝', short: true, min: 1, bare: true, nofoot: true,
    render: function (c) {
      return '<div style="position:absolute;inset:0;background:var(--forest);color:#e8f0ec;display:flex;flex-direction:column;justify-content:center;padding:0 160px">' +
        '<div style="font:600 25px var(--num);letter-spacing:.28em;color:#d9b45f">SKYTAXI</div><div style="font-family:var(--serif);font-weight:900;font-size:96px;color:#fff;margin-top:24px">謝謝</div>' +
        '<div style="font-size:34px;margin-top:30px;color:#cfe0d8">期待與' + (c.co ? c.esc(c.co) : '貴公司') + '共同完成虎頭埤纜車</div>' +
        '<div style="margin-top:80px;font-size:26px;line-height:1.8;color:#b9cbc3">' + c.F.company + '<br>' + c.F.address + '</div></div>';
    },
    notes: ['開放討論。'] });

  /* ---------------- 附錄 ---------------- */
  S.push({ id: 'a1', appx: true, code: 'A1', sec: '附錄', title: '各站工程包分項經費',
    render: function (c) {
      var F = c.F;
      function tb(t, rows, tot) { return '<div><h3 style="font-size:28px;color:var(--forest);margin-bottom:10px">' + t + '</h3><table class="t" style="font-size:26px"><tbody>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + nf(r[1]) + '</td></tr>'; }).join('') + '<tr class="tot"><td>合計</td><td class="n">' + nf(tot) + '</td></tr></tbody></table></div>'; }
      return '<div class="cols c3">' + tb('T2 湖濱旅館站（萬元）', F.cost.t2, 130000) + tb('T4 新化林場站（萬元）', F.cost.t4, 28060) +
        '<div><h3 style="font-size:28px;color:var(--forest);margin-bottom:10px">T1、T3（萬元）</h3><table class="t" style="font-size:26px"><tbody><tr><td>T1 新化之門站</td><td class="n">105,892</td></tr><tr><td>　直接工程費</td><td class="n">78,586</td></tr><tr><td>T3 湖濱山城站</td><td class="n">258,475</td></tr><tr><td>　端部錨碇核心與筏基擴大</td><td class="n">12,100</td></tr></tbody></table><p class="note">各站預算書（含數量計算書與單價分析）於資料室提供。</p></div></div>';
    },
    notes: ['T2 每房工程費約 1,300 萬元（含站體與公共層）。'] });

  S.push({ id: 'a2', appx: true, code: 'A2', sec: '附錄', title: '纜車系統工程經費 17.51 億元組成',
    render: function (c) {
      var F = c.F;
      return '<div class="cols c2"><div><table class="t"><tbody>' + F.cost.sys.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + nf(r[1]) + ' 萬元</td></tr>'; }).join('') + '<tr class="tot"><td>合計</td><td class="n">175,057 萬元</td></tr></tbody></table></div>' +
        card(c, 'pkg', '其中屬土建工項', ul(['門架 P1、P2：擴展基礎 4 座、岩錨 32 支', 'T1 西端錨碇核心樓：樁帽 24×16×3 m＋群樁 24 支', 'T4 站外轉向構架：樁帽＋群樁 24 支', '各站承托座與預埋件'])) + '</div>';
    },
    notes: ['這些土建工項可併入 EPC 或 CIV-01，由原廠提供設計與驗收準則。'] });

  function galSlide(id, code, title, items, cols) {
    return { id: id, appx: true, code: code, sec: '附錄', title: title,
      render: function (c) { return '<div class="gal" style="grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + Math.ceil(items.length / cols) + ',1fr)">' + items.map(function (x) { return '<figure><img src="' + A(c, T(x[0])) + '" data-zoom="' + A(c, x[0]) + '" data-cap="' + x[1] + '" alt=""><figcaption>' + x[1] + '</figcaption></figure>'; }).join('') + '</div>'; },
      notes: ['點圖放大，滾輪縮放、拖曳移動。'] };
  }
  S.push(galSlide('a3', 'A3', '四站平面尺寸圖（選錄）', [['dims/p/T1PD01.webp', 'T1 光舟站層放大平面'], ['dims/p/T1PD02.webp', 'T1 地面層平面'], ['dims/p/T2PD02.webp', 'T2 1F 平面'], ['dims/p/T2PD07.webp', 'T2 R5 月台層'], ['dims/p/T3PD02.webp', 'T3 5F 轉乘大廳與月台層'], ['dims/p/T3PD03.webp', 'T3 2F 大廳與前庭'], ['t4-rev/p/RV01.webp', 'T4 基礎柱位與用地平面'], ['dims/p/T3PD05.webp', 'T3 B2 宴會層']], 4));
  S.push(galSlide('a4', 'A4', '四站剖面尺寸圖', [['dims/p/T1SD01.webp', 'T1 光舟縱剖面'], ['dims/p/T1SD02.webp', 'T1 光舟橫剖面'], ['dims/p/T2SD01.webp', 'T2 縱剖面'], ['dims/p/T2SD02.webp', 'T2 橫剖面'], ['dims/p/T3SD01.webp', 'T3 站廳館縱剖面'], ['dims/p/T3SD02.webp', 'T3 橫剖面'], ['t4-rev/p/SD01.webp', 'T4 縱剖面 V1.1'], ['t4-rev/p/SD02.webp', 'T4 橫剖面 V1.1']], 4));
  S.push(galSlide('a5', 'A5', 'T4 跨南 173 線懸臂鋼桁架', [['t4-rev/p/RV02.webp', '懸臂鋼桁架立面及支點榀詳圖'], ['t4-rev/p/RV03.webp', '東北立面及東南端立面'], ['t4-rev/p/SX04.webp', 'T4 剖透視'], ['t4-rev/p/R2.webp', '模型渲染　東北鳥瞰'], ['t4-rev/p/R3.webp', '模型渲染　南 173 線路面人視'], ['t4-rev/p/TB04.webp', '立面高度對照']], 3));
  S.push(galSlide('a6', 'A6', '四站立面高度對照', [['compare/p/TB01.webp', 'T1 立面高度對照'], ['compare/p/TB02.webp', 'T2 立面高度對照'], ['compare/p/TB03.webp', 'T3 立面高度對照'], ['t4-rev/p/TB04.webp', 'T4 立面高度對照（懸臂修正）']], 2));

  S.push({ id: 'a7', appx: true, code: 'A7', sec: '附錄', title: '八大廠商類別與承攬責任架構',
    render: function (c) { var p = c.B.pm + 'docs/manual/虎頭埤纜車案_八大廠商類別與承攬責任架構_V1.1_20261130.png'; return '<div class="fig" style="height:100%"><img class="img ct" src="' + p + '" data-zoom="' + p + '" data-cap="八大廠商類別與承攬責任架構" alt=""></div>'; },
    notes: ['點圖放大閱讀。'] });

  S.push({ id: 'a8', appx: true, code: 'A8', sec: '附錄', title: '營造相關產業的任務與發包方式',
    render: function (c) {
      var ids = ['I07', 'I15', 'I20', 'I22', 'I24', 'I25', 'I26'];
      var R = (c.PM.org.ind || []).filter(function (i) { return ids.indexOf(i.id) >= 0; });
      return '<table class="t" style="font-size:24px"><thead><tr><th style="width:70px">代碼</th><th style="width:330px">產業</th><th>主要任務</th><th style="width:420px">發包方式</th></tr></thead><tbody>' +
        R.map(function (i) { return '<tr' + (i.id === 'I20' ? ' class="on"' : '') + '><td style="font:700 22px var(--num)">' + i.id + '</td><td style="font-weight:700">' + i.n.replace('交通維持', '道路維持') + '</td><td>' + i.task.replace('交通與環境保護維持', '道路與環境保護維持') + '</td><td>' + i.how + '</td></tr>'; }).join('') + '</tbody></table>';
    },
    notes: ['I20 綜合營造／EPC 總承攬為主體；I25 材料試驗與 I26 監造須獨立發包，不得納入 EPC。'] });

  S.push({ id: 'a9', appx: true, code: 'A9', sec: '附錄', title: '採購關卡 Gate 0～7',
    render: function (c) {
      return '<table class="t" style="font-size:26px"><thead><tr><th style="width:240px">關卡</th><th>工作內容</th><th style="width:560px">參與方與產出</th></tr></thead><tbody>' +
        (c.PM.org.gates || []).map(function (g) { return '<tr><td style="font-weight:700;color:var(--forest)">' + g.g + '</td><td>' + g.w + '</td><td>' + g.p + '</td></tr>'; }).join('') + '</tbody></table>';
    },
    notes: ['Gate 0～2 約 90 日：組隊、RFI、合作備忘錄。'] });

  S.push({ id: 'a10', appx: true, code: 'A10', sec: '附錄', title: '資金結構與財務指標',
    render: function (c) {
      var f = c.F.fin, k = [[f.need.toFixed(2), '億元', '總資金需求'], [f.capex.toFixed(2), '億元', '建設及資本化成本'], [f.debt.toFixed(2), '億元', '優先債務（70%）'], [f.equity.toFixed(2), '億元', '股東資金'], [f.npv.toFixed(2), '億元', '淨現值'], [f.pirr, '', 'Project IRR'], [f.eirr, '', 'Equity IRR'], [f.dscr.toFixed(2), '', '最低 DSCR']];
      return '<div class="kp">' + k.map(function (x) { return '<div class="k"><div class="big" style="font-size:68px">' + x[0] + '<small>' + x[1] + '</small></div><div class="l">' + x[2] + '</div></div>'; }).join('') + '</div><p class="note" style="margin-top:28px">折現率 ' + f.rate + '；模型自償率 ' + f.sr + '、法定自償能力 ' + f.srLegal + '。供策略入股方案（F）參考。</p>';
    },
    notes: ['財務全揭露，供入股方案討論。'] });

  AUD.contractor = { id: 'contractor', name: '營造商｜營造合作說明', footer: '虎頭埤纜車 BOT 案｜營造合作說明', slides: S };
})();
