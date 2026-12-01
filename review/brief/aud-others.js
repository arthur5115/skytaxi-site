/* 對象簡報：其他八類對象（2026-12-01）
   共用營造商版的頁面（re），其餘以下方工廠函式組成。數值依投資計畫書與專案管理頁現行定案。 */
(function () {
  var AUD = window.BRIEF_AUD; if (!AUD || !AUD.contractor) return;
  var C0 = AUD.contractor.slides;
  function re(id, o) { var s = C0.filter(function (x) { return x.id === id; })[0], n = {}, k; for (k in s) n[k] = s[k]; for (k in (o || {})) n[k] = o[k]; return n; }
  function A(c, p) { return c.B.atlas + p; }
  function T(p) { return p.replace(/\.webp$/, '_t.webp'); }
  function img(c, p, cap, cls) { return '<img class="img' + (cls ? ' ' + cls : '') + '" src="' + A(c, p) + '" data-zoom="' + A(c, p) + '" data-cap="' + c.esc(cap || '') + '" alt="' + c.esc(cap || '') + '">'; }
  function yi(v) { return (v / 10000).toFixed(2); }
  function nf(v) { return Number(v).toLocaleString('en-US'); }
  function rocm(m) { var y = 117 + Math.floor(m / 12), mo = ((m % 12) + 12) % 12 + 1; return y + ' 年 ' + mo + ' 月'; }
  function ym(d) { var p = String(d).split('-'); return (p[0] - 1911) + (p[1] ? '.' + (+p[1]) : '') + (p[2] ? '.' + (+p[2]) : ''); }
  function card(c, ic, t, body, cls, sty) { return '<div class="k' + (cls ? ' ' + cls : '') + '"' + (sty ? ' style="' + sty + '"' : '') + '><h3>' + c.IC(ic) + t + '</h3>' + body + '</div>'; }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }

  /* ---------- 工廠 ---------- */
  function cover(sub, en, p, cap, notes, pos) {
    return { id: 'cover', sec: '開場', title: sub, short: true, min: 1, bare: true, nofoot: true,
      render: function (c) {
        return '<div style="position:absolute;inset:0;display:grid;grid-template-columns:900px 1fr"><div style="background:var(--forest);color:#e8f0ec;padding:110px 90px 90px;display:flex;flex-direction:column">' +
          '<div style="font:600 25px var(--num);letter-spacing:.28em;color:#d9b45f">SKYTAXI ｜ ' + en + '</div>' +
          '<div style="font-family:var(--serif);font-weight:900;font-size:84px;line-height:1.18;color:#fff;margin-top:70px">虎頭埤纜車<br>BOT 案</div>' +
          '<div style="font-family:var(--serif);font-weight:700;font-size:54px;color:#e9d3a1;margin-top:26px">' + sub + '</div>' +
          '<div style="font-size:26px;color:#b9cbc3;margin-top:34px;line-height:1.6">' + c.F.caseName + '</div>' +
          '<div style="margin-top:auto;font-size:26px;line-height:1.8">' + (c.co ? '<div style="color:#fff;font-weight:700;font-size:32px">敬呈　' + c.esc(c.co) + '</div>' : '') +
          '<div style="color:#b9cbc3">' + c.F.company + '｜' + c.date.replace(/-/g, '.') + '</div></div></div>' +
          '<div style="position:relative"><img src="' + A(c, p) + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:' + (pos || 'center') + '" alt="">' +
          '<div style="position:absolute;left:0;right:0;bottom:0;padding:40px 50px;background:linear-gradient(transparent,rgba(10,20,16,.75));color:#fff;font-size:24px">' + cap + '</div></div></div>';
      }, notes: notes || ['說明今天的時間分配與希望達成的事。'] };
  }
  function agenda(S, goals, notes) {
    return { id: 'agenda', sec: '開場', title: '今天的進行方式與希望達成的事', short: true, min: 2,
      render: function (c) {
        var secs = [], m = {};
        S.forEach(function (s) { if (s.appx || s.sec === '開場' || s.bare) return; if (!m[s.sec]) { m[s.sec] = { n: s.sec, t: [], min: 0 }; secs.push(m[s.sec]); } m[s.sec].t.push(s.title.replace(/<[^>]+>/g, '').replace(/：.*$/, '')); m[s.sec].min += s.min || 0; });
        return '<div class="cols c64"><table class="t" style="font-size:31px;align-self:start"><thead><tr><th style="width:80px">#</th><th style="width:300px">主題</th><th>內容</th><th class="n">時間</th></tr></thead><tbody>' +
          secs.map(function (a, i) { return '<tr><td style="font:700 34px var(--num);color:var(--cabin);padding:20px 14px">' + (i + 1) + '</td><td style="font-weight:700;color:var(--forest);padding:20px 14px">' + a.n + '</td><td class="muted" style="font-size:24px;padding:20px 14px">' + a.t.slice(0, 3).join('、') + '</td><td class="n" style="padding:20px 14px">' + a.min + ' 分</td></tr>'; }).join('') +
          '</tbody></table>' + card(c, 'target', '希望今天達成', ul(goals), 'dk', 'align-self:start;padding:40px 40px 46px') + '</div>';
      }, notes: notes || ['先讓對方知道今天的節奏，討論時間保留在後段。'] };
  }
  function tbl(id, sec, title, head, rows, o) {
    o = o || {};
    return { id: id, sec: sec, title: title, short: !!o.short, min: o.min || 3, lede: o.lede, links: o.links, appx: o.appx, code: o.code,
      render: function (c) {
        var R = typeof rows === 'function' ? rows(c) : rows;
        return '<table class="t" style="font-size:' + (o.fs || 27) + 'px"><thead><tr>' + head.map(function (h, i) { return '<th' + (o.w && o.w[i] ? ' style="width:' + o.w[i] + 'px"' : '') + (o.num && o.num[i] ? ' class="n"' : '') + '>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
          R.map(function (r, k) { return '<tr' + (o.hl && o.hl.indexOf(k) >= 0 ? ' class="on"' : '') + (r.tot ? ' class="tot"' : '') + '>' + r.map(function (x, i) { return '<td' + (i === 0 && !o.plain ? ' style="font-weight:700;color:var(--forest)"' : '') + (o.num && o.num[i] ? ' class="n"' : '') + (o.pad ? ' style="padding:' + o.pad + 'px 14px' + (i === 0 && !o.plain ? ';font-weight:700;color:var(--forest)' : '') + '"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
          (o.note ? '<p class="note">' + (typeof o.note === 'function' ? o.note(c) : o.note) + '</p>' : '');
      }, notes: o.notes || [], qa: o.qa };
  }
  function cards(id, sec, title, list, o) {
    o = o || {};
    return { id: id, sec: sec, title: title, short: !!o.short, min: o.min || 3, lede: o.lede, links: o.links, appx: o.appx, code: o.code,
      render: function (c) {
        var L = typeof list === 'function' ? list(c) : list;
        return '<div class="cols ' + (o.cols || 'c3') + (o.big ? ' big-li' : '') + '" style="height:' + (o.h || 'auto') + ';align-items:start">' + L.map(function (x) { return card(c, x[0], x[1], Array.isArray(x[2]) ? ul(x[2]) : x[2], x[3], x[4]); }).join('') + '</div>' + (o.note ? '<p class="note" style="margin-top:22px">' + (typeof o.note === 'function' ? o.note(c) : o.note) + '</p>' : '');
      }, notes: o.notes || [], qa: o.qa };
  }
  function kpis(id, sec, title, items, o) {
    o = o || {};
    return { id: id, sec: sec, title: title, short: !!o.short, min: o.min || 2, lede: o.lede, links: o.links, appx: o.appx, code: o.code,
      render: function (c) {
        var K = typeof items === 'function' ? items(c) : items;
        return '<div style="display:flex;flex-direction:column;height:100%"><div class="kp" style="flex:1;grid-auto-rows:1fr' + (K.length <= 6 ? ';grid-template-columns:repeat(3,1fr)' : '') + '">' + K.map(function (x) { return '<div class="k' + (x[3] ? ' hl' : '') + '" style="display:flex;flex-direction:column;justify-content:center"><div class="big">' + x[0] + '<small>' + x[1] + '</small></div><div class="l">' + x[2] + '</div></div>'; }).join('') + '</div>' +
          (o.note ? '<p class="note" style="margin-top:24px">' + (typeof o.note === 'function' ? o.note(c) : o.note) + '</p>' : '') + '</div>';
      }, notes: o.notes || [], qa: o.qa };
  }
  function opts(id, sec, title, lede, OPT, o) {
    o = o || {};
    return { id: id, sec: sec, title: title, short: true, min: o.min || 6, lede: lede,
      render: function () {
        var n = OPT.length, cols = n <= 4 ? 2 : 3;
        return '<div style="display:grid;grid-template-columns:1.55fr 1fr;gap:30px;height:100%"><div style="display:grid;grid-template-columns:repeat(' + cols + ',1fr);grid-auto-rows:1fr;gap:18px">' + OPT.map(function (x) { return '<button class="opt" data-o="' + x[0] + '"><span class="ol">' + x[0] + '</span><b>' + x[1] + '</b><span>' + x[2] + '</span></button>'; }).join('') + '</div><div class="optd" id="od"></div></div>';
      },
      init: function (root) {
        var od = root.querySelector('#od');
        function show(k) { var x = OPT.filter(function (y) { return y[0] === k; })[0]; root.querySelectorAll('.opt').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-o') === k); });
          od.innerHTML = '<h4>' + x[0] + '｜' + x[1] + '</h4><dl>' + Object.keys(x[3]).map(function (key) { return '<dt>' + key + '</dt><dd>' + x[3][key] + '</dd>'; }).join('') + '</dl>'; }
        root.querySelectorAll('.opt').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-o')); }); });
        show(OPT[0][0]);
      }, notes: o.notes || ['各方案均可行，也可以組合；先聽對方偏好。'], qa: o.qa };
  }
  function gantt(id, sec, title, pick, hl, legend, o) {
    o = o || {};
    return { id: id, sec: sec, title: title, short: !!o.short, min: o.min || 4,
      render: function (c) {
        var L = c.PM.sys.L1, m0 = -6, m1 = 60, X = function (m) { return ((m - m0) / (m1 - m0) * 100).toFixed(2) + '%'; };
        var ms = [[0, 'D 日'], [20, '開工'], [42, '門架完成'], [56, '整合完成'], [60, '開業']];
        var ax = '<div class="ax"><div></div><div class="gc">' + [117, 118, 119, 120, 121, 122].map(function (y) { return '<span style="left:' + X((y - 117) * 12) + '">' + y + '</span>'; }).join('') + '</div></div>';
        var rows = pick.map(function (id2) { var r = L.filter(function (x) { return x.id === id2; })[0]; if (!r) return ''; var me = hl.indexOf(id2) >= 0, cls = me ? 'cv' : (r.c === '是' ? 'cr' : '');
          var nm = id2 === 'B3' ? '四站站體工程（T1～T4）' : r.n.replace('營運準備與 COD', '營運準備與全線開業').replace('交通影響評估', '交評');
          return '<div class="gr' + (me ? ' me' : '') + '"><div class="gl">' + nm + '</div><div class="gc"><span class="gb ' + cls + '" style="left:' + X(r.s) + ';width:calc(' + X(r.e) + ' - ' + X(r.s) + ')"></span></div></div>'; }).join('');
        var vl = '<div style="position:absolute;left:470px;right:0;top:50px;bottom:0;pointer-events:none">' + ms.map(function (m) { return '<span class="vl" style="left:' + X(m[0]) + '"></span>'; }).join('') + '</div>';
        var top = '<div style="display:grid;grid-template-columns:470px 1fr;height:76px"><div></div><div style="position:relative">' + ms.map(function (m, j) { var r = rocm(m[0]).replace(/ 年 /, '.').replace(/ 月/, ''); return '<span style="position:absolute;top:' + (j % 2 ? 38 : 0) + 'px;left:' + X(m[0]) + ';transform:translateX(' + (j >= 3 ? '-100%' : '-50%') + ');white-space:nowrap;font:700 23px var(--sans);color:var(--bad)">' + m[1] + ' <span style="font:600 20px var(--num);color:var(--muted)">' + r + '</span></span>'; }).join('') + '</div></div>';
        return top + '<div class="gt" style="margin-top:20px">' + ax + rows + vl + '</div><p class="note" style="margin-top:12px"><span class="tag c">' + legend + '</span>　<span class="tag d">要徑</span>許可、設計、弦線主體與驗收</p>';
      }, init: function (root) { var b = root.querySelector('.bd'); if (b) b.style.marginTop = '24px'; }, notes: o.notes || ['以 D 日（民國 117 年 1 月 1 日）起算；D+20 月開工，D+60 月全線同步開業。'], qa: o.qa };
  }
  function msline(id, sec, title, items, o) {
    o = o || {};
    return { id: id, sec: sec, title: title, short: !!o.short, min: o.min || 4, lede: o.lede,
      render: function (c) {
        var I = typeof items === 'function' ? items(c) : items, n = I.length, m0 = o.m0 == null ? 0 : o.m0, m1 = o.m1 || 60, X = function (m) { return (m - m0) / (m1 - m0) * 100; };
        var up = Math.ceil(n / 2), dn = n - up, wU = 100 / up, wD = 100 / Math.max(dn, 1), Y = 330;
        var h = '<div style="position:relative;height:100%"><svg viewBox="0 0 100 700" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:700px;overflow:visible">';
        I.forEach(function (x, k) { var u = k % 2 === 0, j = Math.floor(k / 2), sx = u ? (j + 0.5) * wU : (j + 0.5) * wD;
          h += '<polyline points="' + sx.toFixed(2) + ',' + (u ? Y - 62 : Y + 62) + ' ' + X(x[0]).toFixed(2) + ',' + (u ? Y - 14 : Y + 14) + '" fill="none" stroke="#9fb3aa" stroke-width="2" vector-effect="non-scaling-stroke"/>'; });
        h += '</svg><div style="position:absolute;left:0;right:0;top:' + (Y - 6) + 'px;height:12px;border-radius:6px;background:#dbe4e0"></div>' +
          [117, 118, 119, 120, 121, 122].map(function (y) { var m = (y - 117) * 12; if (m < m0 || m > m1) return ''; return '<span style="position:absolute;top:' + (Y + 14) + 'px;left:' + X(m).toFixed(2) + '%;transform:translateX(-50%);font:600 21px var(--num);color:var(--muted)">' + y + '</span>'; }).join('');
        I.forEach(function (x, k) { var u = k % 2 === 0, j = Math.floor(k / 2), w = u ? wU : wD, sx = (j + 0.5) * w;
          h += '<div style="position:absolute;left:' + sx.toFixed(2) + '%;width:calc(' + w.toFixed(2) + '% - 24px);transform:translateX(-50%);' + (u ? 'bottom:calc(100% - ' + (Y - 68) + 'px);' : 'top:' + (Y + 68) + 'px;') + 'text-align:center"><div style="font:700 23px var(--num);color:' + (x[3] ? 'var(--bad)' : 'var(--cabin)') + '">D+' + x[0] + '｜' + rocm(x[0]) + '</div><b style="display:block;font-size:26px;color:var(--forest);line-height:1.3">' + x[1] + '</b>' + (x[2] ? '<p style="font-size:20px;color:var(--muted);line-height:1.4;margin-top:4px">' + x[2] + '</p>' : '') + '</div>' +
            '<span style="position:absolute;left:' + X(x[0]).toFixed(2) + '%;top:' + (Y - 12) + 'px;width:24px;height:24px;transform:translateX(-50%);border-radius:50%;background:' + (x[3] ? 'var(--bad)' : 'var(--forest)') + ';border:4px solid #fff;box-shadow:0 0 0 2px var(--forest)"></span>'; });
        return h + (o.note ? '<p class="note" style="position:absolute;left:0;bottom:0">' + o.note + '</p>' : '') + '</div>';
      }, notes: o.notes || [], qa: o.qa };
  }
  function gal(id, code, title, items, cols) {
    return { id: id, appx: true, code: code, sec: '附錄', title: title,
      render: function (c) { return '<div class="gal" style="grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + Math.ceil(items.length / cols) + ',1fr)">' + items.map(function (x) { return '<figure><img src="' + A(c, T(x[0])) + '" data-zoom="' + A(c, x[0]) + '" data-cap="' + x[1] + '" alt=""><figcaption>' + x[1] + '</figcaption></figure>'; }).join('') + '</div>'; },
      notes: ['點圖放大，滾輪縮放、拖曳移動。'] };
  }
  function imgs(id, sec, title, items, o) {
    o = o || {};
    return { id: id, sec: sec, title: title, short: !!o.short, min: o.min || 2, lede: o.lede,
      render: function (c) { return '<div class="cols c' + items.length + '" style="gap:24px">' + items.map(function (x) { return '<div class="fig" style="gap:12px"><div style="flex:1;min-height:0">' + img(c, x[0], x[1]) + '</div><b style="font-size:26px;color:var(--forest)">' + x[1] + '</b>' + (x[2] ? '<p style="font-size:23px;color:var(--muted);line-height:1.45">' + x[2] + '</p>' : '') + '</div>'; }).join('') + '</div>'; },
      notes: o.notes || ['點圖可放大。'] };
  }
  function nextS(we, you, both, youT, notes) {
    return cards('next', '下一步', '下一步', [['download', '我方提供', we], ['mail', youT || '請貴方提供', you], ['users', '雙方共同', both, 'dk']], { short: true, min: 3, big: true, h: '100%', notes: notes || ['以具體行動收尾，會後一週內寄出資料與本簡報 PDF。'] });
  }
  function endS(msg) {
    return { id: 'end', sec: '下一步', title: '謝謝', short: true, min: 1, bare: true, nofoot: true,
      render: function (c) {
        return '<div style="position:absolute;inset:0;background:var(--forest);color:#e8f0ec;display:flex;flex-direction:column;justify-content:center;padding:0 160px"><div style="font:600 25px var(--num);letter-spacing:.28em;color:#d9b45f">SKYTAXI</div><div style="font-family:var(--serif);font-weight:900;font-size:96px;color:#fff;margin-top:24px">謝謝</div>' +
          '<div style="font-size:34px;margin-top:30px;color:#cfe0d8">' + msg(c) + '</div><div style="margin-top:80px;font-size:26px;line-height:1.8;color:#b9cbc3">' + c.F.company + '<br>' + c.F.address + '</div></div>';
      }, notes: ['開放討論。'] };
  }
  function who(c, d) { return c.co ? c.esc(c.co) : d; }
  function reg(id, name, footer, S) { AUD[id] = { id: id, name: name, footer: footer, slides: S }; }

  /* ---------- 共用頁 ---------- */
  var POWER = function (sec) {
    return tbl('power', sec, '供電與充電：四站受電、站端儲能、自動對接充電',
      ['站', '受電', '站端儲能', '充電單元', '備援'],
      [['T1', '契約 0.9 MW，雙路受電', '200 kWh／0.30 MW', '自動對接 20 組＋人工插槍 6 組', '機電房：受變電、充電與低壓、儲能、消防泵'],
        ['T2', '由 T1 以兩回路 22.8 kV 饋電', '—', '自動對接 10 組', '不斷電 90 分鐘'],
        ['T3', '契約 0.5 MW', '200 kWh／0.30 MW', '自動對接 10 組', '備援控制室'],
        ['T4', '契約 0.6 MW', '150 kWh／0.20 MW', '自動對接 20 組', '—']],
      { w: [90, 380, 290, 420], fs: 27, pad: 20, short: true, min: 4,
        note: '契約容量合計 2.0 MW；站端儲能合計 550 kWh；充電單元每組 60 kW，自動對接不大於 8 秒；全線同時充電尖峰約 20 車、1.20 MW。全線不設導電條；不斷電及緊急電源供月台門、號誌、避難照明與排煙 90 分鐘。',
        notes: ['供電架構：T1、T3、T4 三處受電，T2 由 T1 饋電；站端儲能削峰並作備援。', '車輛於月台停靠時自動對接充電，開門不等待對接。'] });
  };
  var RISKS = function (id, sec, title, ids, o) {
    return tbl(id, sec, title, ['類別', '風險', '機率×衝擊', '對策'],
      function (c) { return (c.PM.cw.risks || []).filter(function (r) { return ids.indexOf(r.id) >= 0; }).map(function (r) { return [r.cat, r.t, r.p + '×' + r.i, r.m]; }); },
      Object.assign({ w: [110, 560, 160, null], fs: 24, min: 4 }, o || {}));
  };
  var STATUS = re('status', { notes: ['本案為促參法第 46 條民間自行規劃申請，我司是原始申請人。', '目前在可行性評估報告核定審查階段，核定後公告徵求，進入甄審與議約；民國 116 年簽約，117 年 1 月 1 日為 D 日。'] });

  /* ======================= 1. 鋼構製造與弦線架設 ======================= */
  (function () {
    var S = [];
    S.push(cover('鋼構與弦線架設說明', 'STEEL & STRING ERECTION', 'stations/p/T4X02.webp', 'T4 新化林場站｜跨南 173 線懸臂鋼桁架', null, 'right center'));
    S.push(agenda(S, ['掌握弦線、門架與站體鋼構的規模', '了解製造、架設與張拉的時程與關卡', '確認貴公司可承作的範圍', '約定技術資料交換與下次會議']));
    S.push(re('scale', { short: true }));
    S.push(re('route', { short: true, notes: ['五跨中跨 1 446.0 m、跨 5 450.0 m 為最長跨，是架設與風工程重點。'] }));
    S.push(tbl('scope', '工作範圍', '鋼構與弦線的工作範圍', ['項目', '內容', '採購包'],
      [['弦線本體', '兩線四條，主線約 7,498.4 條公尺；空心弦線本體、走行面、接頭與橫構件，加工與防蝕', 'PKG-06'],
        ['預力與錨具', '預力鋼絞線、錨具、端帽、材證、疲勞試驗與 FAT', 'PKG-05'],
        ['錨碇與門架支承', '錨具座、張拉反力座、支承、滑動鞍座、調整與阻尼；門架承托座', 'PKG-07'],
        ['門架 P1／P2', '工廠預製、現地吊裝；擴展基礎與岩錨由土建施作', '—'],
        ['張拉與空中作業', '千斤頂、泵站、絞盤、空中平台、索具與校驗；分級張拉', 'PKG-08'],
        ['灌注、焊接與研磨', '灌注配方與設備；WPS／PQR、焊接、研磨與修補', 'PKG-09、10'],
        ['站體鋼構', 'T4 跨南 173 線懸臂鋼桁架與門形剛架；T3 宴會廳長跨鋼桁架；T2、T3 摺板屋面', '站體工程包']],
      { w: [260, null, 200], fs: 25, short: true, min: 5, hl: [0, 4], notes: ['WP2 鋼構與弦線為全案最高技術風險；架設品質由承攬方承擔，驗收準則與簽認權在系統原廠。', '鋼構製造、吊裝、預力與弦線架設建議由業主指定專業廠商並要求原廠背書。'] }));
    S.push(tbl('pkgs', '工作範圍', '相關採購包與下單時點', ['採購包', '名稱', '供應來源', '範圍', '時點'],
      function (c) { return (c.PM.cw.pkg || []).filter(function (p) { return ['PKG-03', 'PKG-05', 'PKG-06', 'PKG-07', 'PKG-08', 'PKG-09', 'PKG-10'].indexOf(p.id) >= 0; }).map(function (p) { return [p.id, p.n, p.src, p.sc, 'D+' + p.t.replace('M+', '') + ' 月']; }); },
      { w: [150, 380, 240, null, 160], fs: 24, min: 4, notes: ['時點以 D 日起算；預力鋼材與弦線本體為長交期，D+6～D+7 月下單。'] }));
    S.push(msline('seq', '時程與關卡', '製造、架設與張拉里程碑', function (c) {
      var M = c.PM.cw.ms, g = function (id) { return M.filter(function (x) { return x.id === id; })[0]; };
      return [[18, '首批長交期製造放行', '供應商資格、ITP、材料規格、FAT 程序核定'], [29, '錨碇與門架就緒', '強度、載重試驗、預埋件、張拉反力座與變位基準合格', 1], [33, '長跨空中架設開始', '臨時工程、風速限制、救援與張拉程序核定'], [41, '跨 1～3 預力弦線穿線完成', ''], [43, '多級張拉與錨定完成', ''], [45, '核心基質灌注完成', ''], [51, '全線弦線幾何驗收', '張拉、NDT、灌注、研磨與幾何驗收合格', 1], [54, '系統測試就緒', '']];
    }, { m0: 14, m1: 60, short: true, min: 4, notes: ['架設集中在 D+33～D+51 月（民國 119 年 10 月至 121 年 4 月），需避開颱風季的關鍵空中作業。', 'D+29 與 D+51 為兩個關鍵簽認關卡（紅點）。'] }));
    S.push({ id: 't4', sec: '時程與關卡', title: 'T4 跨南 173 線懸臂鋼桁架', min: 3,
      render: function (c) {
        var R = [['跨越方式', '月台箱體兩側外牆為全高鋼桁架，自支點懸臂 24 m（4 格 @6.0 m），道路兩側不落柱'], ['弦桿中心距', '5.35 m；上、下弦延伸至 CH1,922.6 與箱體連續'], ['構材', '弦材 H600×300×12×20；腹材 H300×300×10×15'], ['支點榀', '鋼箱柱 1.00×1.00 m；柱基每柱 Ø1.2 m 基樁 2 支，入岩 6 m 以上'], ['標準榀', '門形剛架 11 榀，BOX 700×700×25（SN490B）'], ['懸臂端', '預拱 40 mm；構材計入垂直地震力'], ['淨高', '約 15 m'], ['施工', '跨路段夜間封閉道路、臨時支撐吊裝']];
        return '<div class="cols c46"><table class="t" style="font-size:24px"><tbody>' + R.map(function (r) { return '<tr><td style="font-weight:700;color:var(--forest);width:180px">' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table><div class="fig">' + img(c, 't4-rev/p/RV02.webp', '懸臂鋼桁架立面及支點榀詳圖', 'ct') + '<p class="cap">T4-RV-02 懸臂鋼桁架立面及支點榀詳圖（點圖放大）</p></div></div>';
      }, notes: ['T4 跨路採懸臂而非簡支，道路兩側都不落柱，跨路吊裝在夜間封路時段完成。'] });
    S.push(cards('qa', '時程與關卡', '品質關卡與驗收', [
      ['checklist', 'Hold Point', ['基礎與錨碇就緒：HP-01～HP-07', '弦線整體化：HP-08～HP-18（張拉、NDT、灌注、研磨、幾何）', '幾何以單一控制網、逐跨掃描與誤差預算控管']],
      ['seal', '簽認與見證', ['驗收準則與簽認權在系統原廠', '材料試驗與 NDT 由業主直接委任第三方，不得由承商指定', '預力鋼材批號與安裝位置全程追溯']],
      ['book', '文件與程序', ['WPS／PQR 焊接程序', '檢驗與試驗計畫（ITP）', '臨時工程第三方複核；索具 1+1 冗餘', '張拉作業軸線禁入、液壓鎖與機械防退']]], { min: 4, big: false, notes: ['灌注後焊接缺陷不可修復，HP-15 必須在灌注前完整關閉。'] }));
    S.push(RISKS('risk', '時程與關卡', '主要施工風險與對策', ['R-001', 'R-004', 'R-005', 'R-006', 'R-007', 'R-009', 'R-010', 'R-024'], { notes: ['風與颱風季是最大變數；季節化排程與前置預製是主要對策。'] }));
    S.push(opts('opts', '合作方案', '可行的合作方式', '各方式均可行，也可組合', [
      ['A', '業主指定專業分包', '由業主指定、原廠背書，於 EPC 之下承作鋼構與弦線架設', { 範圍: '弦線架設、張拉、灌注與研磨', 計價: '總價＋單價混合', 介入: '設計基準核定後', 重點: '原廠背書；架設品質由承攬方負責，簽認權在原廠' }],
      ['B', '製造供應', '弦線本體、橫構件、門架與支承的工廠製造', { 範圍: 'PKG-06、PKG-07 工廠製造與防蝕', 計價: '單價或總價；材料指數調整', 介入: 'D+7～D+8 月下單', 重點: '可與原廠合作成為在地製造夥伴' }],
      ['C', '現場架設與吊裝', '門架吊裝、空中平台、牽引與張拉施工', { 範圍: 'PKG-08 設備與現場作業', 計價: '總價；設備租賃另計', 介入: 'D+29 月前進場準備', 重點: '颱風季窗口與即時風速管理' }],
      ['D', '站體鋼構', 'T4 懸臂鋼桁架、T3 長跨桁架與摺板屋面', { 範圍: '站體工程包內鋼構', 計價: '依站體工程包', 介入: '基本設計後', 重點: 'T4 跨路夜間吊裝' }],
      ['E', '聯合承攬', '與營造或原廠組成聯合承攬團隊', { 範圍: '鋼構＋土建或鋼構＋系統', 計價: '聯合總價', 介入: 'Gate 2～3', 重點: '成員分工與連帶責任先約定' }]
    ], { notes: ['鋼構與弦線建議以「業主指定＋原廠背書」方式，確保技術責任清楚。'] }));
    S.push(nextS(['弦線與門架設計基準、構材規格', '採購包範圍與時點', '保密協議與資料室帳號'], ['大跨鋼構與預力工程實績', '工廠產能、品質認證與焊接程序', '架設工法與設備清單', '偏好的合作方式與窗口'], ['架設工法工作坊（原廠參與）', '合作意向書', '約定下次會議時間']));
    S.push(endS(function (c) { return '期待與' + who(c, '貴公司') + '共同完成全線弦線架設'; }));
    S.push(gal('a1', 'A1', 'T4 懸臂鋼桁架圖組', [['t4-rev/p/RV02.webp', '懸臂鋼桁架立面及支點榀詳圖'], ['t4-rev/p/RV03.webp', '東北立面及東南端立面'], ['t4-rev/p/SX04.webp', 'T4 剖透視'], ['t4-rev/p/R2.webp', '模型渲染　東北鳥瞰'], ['t4-rev/p/R3.webp', '模型渲染　南 173 線路面人視'], ['t4-rev/p/SD01.webp', '縱剖面 V1.1']], 3));
    S.push({ id: 'a2', appx: true, code: 'A2', sec: '附錄', title: '纜車興建採購包 PKG-01～17',
      render: function (c) { var P = c.PM.cw.pkg || [], h = Math.ceil(P.length / 2);
        function tb(L) { return '<table class="t" style="font-size:21px;align-self:start"><thead><tr><th style="width:120px">採購包</th><th>名稱</th><th style="width:150px">時點</th></tr></thead><tbody>' + L.map(function (p) { return '<tr><td style="font-weight:700;color:var(--forest);padding:9px 12px">' + p.id + '</td><td style="padding:9px 12px">' + p.n + '</td><td style="padding:9px 12px">D+' + p.t.replace('M+', '') + ' 月</td></tr>'; }).join('') + '</tbody></table>'; }
        return '<div class="cols c2" style="gap:40px">' + tb(P.slice(0, h)) + tb(P.slice(h)) + '</div>'; } });
    reg('steel', '鋼構製造與弦線架設｜鋼構與弦線架設說明', '虎頭埤纜車 BOT 案｜鋼構與弦線架設說明', S);
  })();

  /* ======================= 2. 機電、消防與垂直運輸 ======================= */
  (function () {
    var S = [];
    S.push(cover('機電與消防合作說明', 'M&E AND FIRE SAFETY', 'stations/p/T3X02.webp', 'T3 湖濱山城站｜旅館 300 房與站廳館'));
    S.push(agenda(S, ['掌握四站機電規模與供電架構', '了解消防避難與綠建築要求', '確認與纜車系統的機電介面', '約定資料交換與下次會議']));
    S.push(re('scale', { short: true }));
    S.push(re('stations', { short: true }));
    S.push(cards('scope', '工作範圍', '機電工作範圍與發包方式', [
      ['layers', 'WP5 機電、消防與垂直運輸', ['設計獨立發包', '施工以專業分包納入 EPC', '供電品質須符合原廠要求']],
      ['home', '站體機電', ['高低壓供電、備援、接地防雷', '消防、空調、給排水', '電梯、手扶梯與站體設備', 'T2 機電、消防與給排水 23,000 萬元']],
      ['pkg', '相關包件', ['BLD-01：T1／T4 站體及共用建築機電消防', 'DEV-01／02：T2、T3 旅館站體（GMP 建造）', 'PKG-11：供電、接地與防雷（纜車系統）']]], { short: true, min: 4, notes: ['站體機電由 EPC 專業分包；纜車系統的供電、充電與控制屬原廠系統，以介面文件切分。'] }));
    S.push(POWER('供電與消防'));
    S.push(cards('fire', '供電與消防', '消防與避難', [
      ['alert', '月台避難', ['每側月台兩端各設出口', 'T1 最大步行距離約 17／25 m', 'T2 約 18 m；T3 約 20／17 m；T4 約 28 m 以內', '均不超過建築技術規則第 93 條 30 m']],
      ['grid', '防火區劃', ['機電、充電與儲能空間另設區劃', 'T2 1F 公共站廳、T3 前庭停車層以防火捲門分區', 'T2 6F 與 R5 分屬不同區劃']],
      ['checklist', '設備與審查', ['不斷電及緊急電源 90 分鐘：月台門、號誌、避難照明、排煙', '增設直通樓梯 5 座（T3 4 座、T4 1 座）', '消防安全審查與設備查驗 D+51 月']]], { min: 4, notes: ['四站法規檢核已完成，步行距離超出的樓層已增設直通樓梯。'] }));
    S.push(cards('vt', '供電與消防', '垂直運輸、給排水與綠建築', [
      ['users', '垂直運輸', ['T1 每條商店街電梯 4 部，每段台階設手扶梯', 'T2、T3 核心直達月台層', 'T4 升降機 2 部，四層停靠', '無障礙通路至月台']],
      ['map', '給排水', ['T2 滯洪回收槽約 340 m³、污水約 80 m³／日', 'T2 透水面積 6,760 m²', '污水接管或自設處理設施']],
      ['star', '綠建築', ['公共建設及附屬事業均達綠建築銀級以上', 'T2 摺板屋面預留光電區', '站端儲能削峰']]], { min: 3 }));
    S.push(cards('iface', '介面', '與纜車系統的機電介面', [
      ['flow', '供電品質', ['站體受變電與配電須符合原廠電力品質要求', '充電配電、接地與防雷（PKG-11，D+14 月）', '電力併接與用電核准 D+48 月']],
      ['layers', '控制與通訊', ['通訊、控制、票務與資安為獨立系統標', '與纜車控制核心的介面為整合重點', '電磁相容（EMC）與雷擊風險評估']],
      ['checklist', '介面管理', ['介面控制文件（ICD）與交接檢查表', '機電空間、預留管道與電源點於設計凍結前確認', '系統整合測試（SIT）共同參與']]], { short: true, min: 3 }));
    S.push(gantt('ims', '時程', '機電時程：與站體並行、D+56 系統整合', ['A5', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2'], ['B3', 'B4'], '機電主體'));
    S.push(opts('opts', '合作方案', '可行的合作方式', '各方式均可行，也可組合', [
      ['A', 'EPC 下專業分包', '四站機電、消防、給排水施工', { 範圍: '站體機電施工', 計價: '總價＋單價', 介入: '細部設計後', 重點: '由 EPC 管理，介面由 ICD 控管' }],
      ['B', '機電設計施工統包', 'BLD-01 內 T1／T4 機電消防設計施工', { 範圍: '設計＋施工', 計價: 'GMP／總價＋暫列項', 介入: '基本設計後', 重點: '設計責任與簽證' }],
      ['C', '供電系統', '受變電、儲能、接地防雷與充電配電', { 範圍: 'PKG-11 與站體受變電', 計價: '總價', 介入: 'D+14 月', 重點: '電力品質符合原廠要求' }],
      ['D', '垂直運輸', '電梯、手扶梯供應安裝與保養', { 範圍: '四站昇降設備', 計價: '供應安裝總價＋保養合約', 介入: '細部設計', 重點: '長交期設備' }],
      ['E', '營運期維護', '機電與消防設備長期維護', { 範圍: '營運 45 年設備維護', 計價: '年度維護費＋KPI', 介入: '開業前', 重點: '可與 O&M 合約整合' }]
    ]));
    S.push(nextS(['機電設計基準與四站機電空間', '供電單線圖與充電配置', '保密協議與資料室帳號'], ['大型站體或旅館機電實績', '供電與儲能系統經驗', '單價或概算回饋', '偏好的合作方式與窗口'], ['機電介面工作坊（原廠參與）', '合作意向書', '約定下次會議時間']));
    S.push(endS(function (c) { return '期待與' + who(c, '貴公司') + '共同完成四站機電'; }));
    S.push(tbl('a1', '附錄', '四站法規檢核摘要', ['項目', '結果'], [['建蔽率、容積率、停車、無障礙、直通樓梯數', '四站全部符合'], ['建築高度', 'T3 客房翼 ≤20 m 符合；其餘依都市設計審議核定'], ['步行距離', '24 個樓層中 15 層符合、5 層為避難層；4 層增設直通樓梯 5 座後全部符合'], ['防火區劃', 'T2 1F 公共站廳、T3 前庭停車層以防火捲門分區後符合'], ['增設樓梯經費', 'T3 約 1,800 萬元、T4 約 300 萬元，由各站工程包不可預見費支應']], { appx: true, code: 'A1', w: [420, null], pad: 22 }));
    S.push(re('a3', { code: 'A2', title: '四站平面尺寸圖（選錄）' }));
    reg('mep', '機電、消防與垂直運輸｜機電與消防合作說明', '虎頭埤纜車 BOT 案｜機電與消防合作說明', S);
  })();

  /* ======================= 3. 纜車系統原廠 ======================= */
  (function () {
    var S = [];
    S.push(cover('纜車系統合作說明', 'CABLE CAR SYSTEM PARTNERSHIP', 'stations/p/T2V14.webp', 'T2 湖濱旅館站｜雙線月台與上方弦線'));
    S.push(agenda(S, ['確認系統規格與數量', '對齊介面、時程與驗證', '討論採購與在地化方式', '約定介面工作坊']));
    S.push(STATUS);
    S.push(re('route', { short: true }));
    S.push(kpis('sys', '系統', '系統規格與數量', function (c) {
      var v = c.F.vehicle; return [['22', '輛', v.model + '（營運 20、備用 2）', 1], ['40', 'km/h', '主線速度'], ['7,498', '條公尺', '弦線兩線四條'], ['2', '座', '門架 P1／P2'], ['6', '處', '錨碇單元（T1、T4 各 1；T2、T3 各 2）'], ['60', '樘', '月台門'], ['60＋6', '組', '自動對接充電＋人工插槍'], ['536', '人／小時', '每線尖峰運能（兩列）']];
    }, { short: true, min: 3, note: '整備車重上限 4,200 kg、滿載 4,650 kg；24 小時全天候隨需發車。', notes: ['規格依投資計畫書附冊 3-2；車型以 U4-431-01 為採購目標。'] }));
    S.push({ id: 'cost', sec: '系統', title: '纜車系統工程經費 17.51 億元', short: true, min: 3,
      render: function (c) {
        var F = c.F, P = (c.PM.org.pk || []).filter(function (p) { return p.id === 'SYS-01'; })[0] || {};
        return '<div class="cols c2"><div><table class="t"><tbody>' + F.cost.sys.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + nf(r[1]) + ' 萬元</td></tr>'; }).join('') + '<tr class="tot"><td>合計</td><td class="n">175,057 萬元</td></tr></tbody></table><p class="note">其中車輛 22 輛 × 0.1755 億元＝3.861 億元；另含月台門、充電單元、供電與控制。</p></div>' +
          card(c, 'pkg', 'SYS-01 採購方式', '<table class="t" style="font-size:24px"><tbody><tr><td style="width:120px;font-weight:700">範圍</td><td>' + P.scope + '</td></tr><tr><td style="font-weight:700">方式</td><td>' + P.how + '</td></tr><tr><td style="font-weight:700">計價</td><td>' + P.price + '</td></tr><tr><td style="font-weight:700">時點</td><td>' + P.when + '</td></tr><tr><td style="font-weight:700">下一步</td><td>' + P.nextstep + '</td></tr></tbody></table>') + '</div>';
      }, notes: ['系統經費 17.51 億元，占興建工程經費 25.1%。', '採性能總價＋BOM 開卷＋有限指數調整。'] });
    S.push(re('iface', { title: '土建介面：錨碇力進入建築本體', short: true, notes: ['錨碇、承托座與預埋件由原廠提供設計與驗收準則，土建施作，原廠見證簽認。'] }));
    S.push(POWER('系統'));
    S.push(tbl('pkgs', '時程與驗證', '原廠相關採購包與時點', ['採購包', '名稱', '範圍', '時點'],
      function (c) { return (c.PM.cw.pkg || []).filter(function (p) { return ['PKG-01', 'PKG-04', 'PKG-06', 'PKG-12', 'PKG-13', 'PKG-14', 'PKG-17'].indexOf(p.id) >= 0; }).map(function (p) { return [p.id, p.n, p.sc, 'D+' + p.t.replace('M+', '') + ' 月']; }); },
      { w: [150, 380, null, 160], fs: 24, min: 3, notes: ['原廠系統設計與技術授權在 D+1 月啟動；車輛 D+8 月、控制 D+10 月下單。'] }));
    S.push(msline('seq', '時程與驗證', '系統里程碑', [[1, '原廠設計與技術授權啟動', '設計基準、MDR 交付日曆'], [3, '設計基準核定', '路線、跨距、錨碇／門架、載重組合與驗證策略'], [14, '細部設計與安全計畫核定', 'IFC 圖說、ICD、Safety Plan、RAM Plan', 1], [18, '製造放行', 'QAP／ITP、FAT 程序'], [33, '長跨空中架設開始', ''], [46, '首車上線', ''], [51, '全線弦線幾何驗收', '', 1], [54, '系統測試就緒（TRR）', ''], [58, 'SIT、救援演練、ISA 最終建議', '', 1]], { m0: 0, m1: 60, short: true, min: 4, notes: ['以 D 日（民國 117 年 1 月 1 日）起算；122 年 1 月全線開業。'] }));
    S.push(cards('rams', '時程與驗證', '安全驗證與營運許可', [
      ['seal', '獨立安全評估', ['ISA／IV&V 於 D+1 月委任', 'RAMS 計畫與 Safety Case', '審查、見證與最終建議']],
      ['layers', '控制與軟體', ['GoA4 全自動運轉', 'SRS／RTM 與軟體 V&V', '故障注入與資安驗證']],
      ['checklist', '測試與救援', ['FAT、SAT、SIT 分層測試', '救援演練：車載接駁橋與救生艇', '受困 90 分鐘電池保留', '履勘與營運許可 D+58～59 月']]], { min: 4 }));
    S.push(cards('om', '營運維護', '營運維護與在地化', [
      ['users', 'O&M 合約（OPS-01）', ['維修、備品、訓練、救援與 CMMS', '績效型 O&M：基本費＋KPI 變動費＋受控實支', '設計期技術服務先行']],
      ['flow', '營運方式', ['24 小時全天候隨需發車', 'T1 維修移載設施 2 套', '營運 45 年（民國 122～166 年）']],
      ['map', '在地化', ['弦線本體與橫構件可在地製造（PKG-06）', '在地鋼構、營造與機電夥伴', '原廠資料轉換為本地法規，由本地技師審查']]], { min: 4 }));
    S.push(nextS(['設計基準與四站圖說、BIM', '介面控制文件草案', '保密協議與資料室帳號'], ['系統規格確認與交期', 'MDR 交付日曆', 'BOM 與報價基礎', '在地製造與支援方式'], ['介面工作坊（土建、機電、控制）', '技術授權與供應條款', '約定下次會議時間'], '請原廠提供'));
    S.push(endS(function (c) { return '期待與' + who(c, '貴公司') + '共同完成虎頭埤纜車'; }));
    S.push(RISKS('a1', '附錄', '系統相關風險與對策', ['R-011', 'R-013', 'R-014', 'R-016', 'R-018', 'R-019', 'R-020', 'R-021'], { appx: true, code: 'A1' }));
    S.push(gal('a2', 'A2', '四站月台與弦線', [['stations/p/T1V07.webp', 'T1 光舟月台'], ['stations/p/T2V14.webp', 'T2 雙線月台與上方弦線'], ['stations/p/T3V23.webp', 'T3 雙線月台與上方弦線'], ['stations/p/T4X02.webp', 'T4 西南側林道人視（懸臂修正）']], 2));
    reg('oem', '纜車系統原廠｜纜車系統合作說明', '虎頭埤纜車 BOT 案｜纜車系統合作說明', S);
  })();

  /* ======================= 4. 旅館與商業營運 ======================= */
  (function () {
    var S = [];
    S.push(cover('旅館與商業營運合作說明', 'HOSPITALITY & RETAIL', 'stations/p/T2X02.webp', 'T2 湖濱旅館站｜100 房全數面湖'));
    S.push(agenda(S, ['了解客源與營運模式', '掌握 T2、T3 旅館與 T1 商店街規模', '討論經營合作方式', '約定資料交換與下次會議']));
    S.push(re('scale', { short: true }));
    S.push(cards('demand', '客源', '客源與營運方式', [
      ['users', '纜車客源', ['首年 75 萬人次，年增 1%，上限 95.2 萬人次', '全線來回 480 元', '停車 1,000 席，T1 轉乘']],
      ['flow', '營運方式', ['24 小時全天候隨需發車', '旅館住客可直接從月台進入旅館', '夜間持續營運，延長停留']],
      ['seal', '開業規定', ['旅館、商場與餐飲不早於纜車營運開始營運', '民國 122 年 1 月全線同步開業', '許可期間 50 年']]], { short: true, min: 3 }));
    S.push({ id: 't2', sec: '設施', title: 'T2 湖濱旅館站：100 房全數面湖', short: true, min: 4,
      render: function (c) {
        var R = [['客房', '100 間：標準房 94 間（47 m²）、套房 6 間（70.5 m²）'], ['樓地板', '全棟 19,480.80 m²（站務 1,274.54、公共 6,588.27、旅館 7,588.14＋B1）'], ['設施', '2F 湖側餐廳、住客池庭 1,518.6 m²（泳池 20×6 m）、湖廊藝術茶庭'], ['到達', '到達庭保留百年猢猻樹；停車 91 席'], ['營運目標', '住房率 71.5%、房價 6,133 元、RevPAR 4,382 元'], ['客房收入', '約 1.60 億元／年']];
        return '<div class="cols c46" style="height:100%"><table class="t" style="font-size:25px;align-self:start"><tbody>' + R.map(function (r, i) { return '<tr' + (i >= 4 ? ' class="on"' : '') + '><td style="font-weight:700;color:var(--forest);width:150px">' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table><div style="display:grid;grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:16px;height:100%;min-height:0">' + img(c, 'stations/p/T2V08.webp', '湖景標準客房') + img(c, 'stations/p/T2V05.webp', '湖側餐廳') + '</div></div>';
      }, notes: ['T2 是站旅共構：住客下車即入住，公共湖岸步道全時開放。'] });
    S.push({ id: 't3', sec: '設施', title: 'T3 湖濱山城站：300 房與會議宴會', short: true, min: 4,
      render: function (c) {
        var R = [['客房', '300 間，客房四翼'], ['宴會', '宴會廳 1,001 m²，長跨鋼桁架無柱；玻璃婚禮堂 350 m²'], ['會議', 'B1 會議室 8 間，可分隔'], ['餐飲', '全日餐廳、中餐廳、林丘餐酒館、6F 雲端餐廳 360 m²'], ['休閒', '湖側泳池 26×7 m、SPA、健身中心、室內 XR 樂園'], ['停車', '前庭平台下兩層約 236 輛']];
        return '<div class="cols c46" style="height:100%"><table class="t" style="font-size:25px;align-self:start"><tbody>' + R.map(function (r) { return '<tr><td style="font-weight:700;color:var(--forest);width:130px">' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table><div style="display:grid;grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:16px;height:100%;min-height:0">' + img(c, 'stations/p/T3V03.webp', '湖景宴會廳') + img(c, 'stations/p/T3V11.webp', '玻璃婚禮堂') + '</div></div>';
      }, notes: ['T3 是全線最大的站旅共構站，轉乘大廳與月台同層，下車走幾步就到大廳。'] });
    S.push({ id: 't1', sec: '設施', title: 'T1 南北階梯商店街：72 間店面', short: true, min: 3,
      render: function (c) {
        return '<div class="cols c2" style="height:100%"><div style="align-self:start"><div class="kp" style="grid-template-columns:repeat(3,1fr);gap:14px"><div class="k"><div class="big" style="font-size:72px">72<small>間</small></div><div class="l">租戶（84 格）</div></div><div class="k"><div class="big" style="font-size:64px">5,235<small>m²</small></div><div class="l">總樓地板</div></div><div class="k hl"><div class="big" style="font-size:64px">1,539<small>萬元</small></div><div class="l">首年租金</div></div></div>' +
          '<table class="t" style="font-size:24px;margin-top:20px"><tbody><tr><td>穩定期年租金</td><td class="n">1,720 萬元（優惠期內）／1,915 萬元（優惠期後）</td></tr><tr><td>加權計租單價</td><td class="n">1,137 元／坪／月</td></tr><tr><td>需求檢核</td><td class="n">坪效營業額為遊客消費需求的 99.8%</td></tr><tr><td>其他</td><td class="n">旅遊服務中心約 531 m²；台階攤車 20 攤；T4 林場驛站餐飲</td></tr></tbody></table></div>' +
          img(c, 'stations/p/T1V04.webp', '商店街中段與挑空') + '</div>';
      }, notes: ['租金採保底加營業額抽成，首年出租率 85%，含 36 戶回遷優惠（7 折、10 年）。'] });
    S.push(tbl('cat', '設施', '設施分類與分帳', ['類別', '項目', '說明'],
      [['交通設施', '纜車系統、四站車站必要空間、T1 檢修區、行控中心', '公共建設'], ['觀光遊憩設施', 'T1 旅遊服務中心；T2、T3 旅館、會議、宴會、SPA、XR 樂園', '公共建設'], ['商業設施', 'T1 南北階梯商店街；T4 林場驛站', '公共建設；不早於纜車營運'], ['附屬事業', '路線與四站冠名贊助、站內與車廂數位內容及廣告', '分別列帳']],
      { w: [220, null, 380], pad: 22, min: 3, notes: ['依政策公告：交通、觀光遊憩、商業三類公共建設；站務、公共、旅館三帳分明。'] }));
    S.push(opts('opts', '合作方案', '可行的經營合作方式', '各方式均可行，也可組合；依品牌與營運能力議定', [
      ['A', '委託經營', '由營運商以管理合約經營 T2 或 T3 旅館', { 範圍: '旅館營運、品牌與訂房系統', 計價: '基本管理費＋獎勵管理費', 介入: '設計階段技術服務先行', 重點: '營運商參與設計，確保動線與後場' }],
      ['B', '品牌授權', '以品牌授權或加盟方式經營', { 範圍: '品牌、標準與通路', 計價: '品牌費＋行銷與訂房費', 介入: '基本設計前', 重點: '品牌標準納入設計條件' }],
      ['C', '租賃經營', '承租旅館或商業空間自營', { 範圍: '整棟或分區承租', 計價: '最低保證租金＋營收抽成', 介入: '基本設計至開業', 重點: '租期與營運期相符' }],
      ['D', '合資經營', '與我司合資成立營運公司', { 範圍: '旅館或會議宴會營運', 計價: '股本投入與盈餘分配', 介入: 'Gate 0～2', 重點: '股東協議與營運權責' }],
      ['E', '商場招商與經營', 'T1 商店街與 T4 驛站的招商與營運', { 範圍: '招商、租賃管理、行銷', 計價: '管理費＋招商佣金上限', 介入: '基本設計至開業', 重點: '36 戶回遷優先承租' }],
      ['F', '會議宴會專業經營', 'T3 宴會、婚禮與會議專業營運', { 範圍: '宴會、婚禮、MICE', 計價: '營收分成或管理費', 介入: '設計階段', 重點: '宴會廚房與後場動線' }]
    ], { notes: ['T2、T3 以營運商技術服務先行，再以 GMP 建造分契約興建。'] }));
    S.push(gantt('ims', '時程', '時程：設計參與到同步開業', ['A5', 'B3', 'B4', 'C1', 'C2'], ['B3', 'C2'], '站體與開業準備', { notes: ['營運商最好在基本設計前加入；121 年下半年進行開業準備，122 年 1 月與纜車同步開業。'] }));
    S.push(nextS(['T2、T3 平面與房型、面積分帳', '營運量體與客源假設', '保密協議與資料室帳號'], ['類似度假旅館或站旅共構經營實績', '品牌與營運模式提案', '營運預估與合作條件', '窗口與時程'], ['營運需求工作坊（設計參與）', '合作意向書', '約定下次會議時間']));
    S.push(endS(function (c) { return '期待與' + who(c, '貴公司') + '共同經營虎頭埤'; }));
    S.push(gal('a1', 'A1', 'T2、T3 空間擬真', [['stations/p/T2V03.webp', 'T2 旅館接待大廳'], ['stations/p/T2V10.webp', 'T2 湖景套房'], ['stations/p/T3V10.webp', 'T3 旅館接待大廳'], ['stations/p/T3V22.webp', 'T3 湖景客房'], ['stations/p/T3V25.webp', 'T3 雲端餐廳'], ['stations/p/T3V17.webp', 'T3 室內 XR 樂園']], 3));
    S.push(re('a10', { code: 'A2' }));
    reg('hotel', '旅館與商業營運｜旅館與商業營運合作說明', '虎頭埤纜車 BOT 案｜旅館與商業營運合作說明', S);
  })();

  /* ======================= 5. 金融機構與投資人 ======================= */
  (function () {
    var S = [];
    S.push(cover('融資與投資說明', 'PROJECT FINANCE & INVESTMENT', 'stations/p/T3X02.webp', 'T3 湖濱山城站｜全線最大站旅共構站'));
    S.push(agenda(S, ['掌握案件確定性與規模', '了解資金結構與財務指標', '討論融資與投資參與方式', '約定盡職調查資料']));
    S.push(STATUS);
    S.push(re('scale', { short: true }));
    S.push({ id: 'cap', sec: '財務', title: '資金結構：總資金需求 91.58 億元', short: true, min: 4,
      render: function (c) {
        var f = c.F.fin, w1 = f.debt / f.need * 100;
        return '<div style="display:flex;height:150px;border-radius:18px;overflow:hidden;gap:4px"><div style="flex:' + f.debt + ';background:var(--lake);color:#fff;padding:24px 30px"><b style="font:700 54px var(--num)">' + f.debt.toFixed(2) + '</b> 億元<br><span style="font-size:24px">優先債務（約 70%）</span></div><div style="flex:' + f.equity + ';background:var(--cabin);color:#fff;padding:24px 30px"><b style="font:700 54px var(--num)">' + f.equity.toFixed(2) + '</b> 億元<br><span style="font-size:24px">股東資金</span></div></div>' +
          '<div class="cols c3" style="height:auto;margin-top:36px">' + card(c, 'pkg', '用途', ul(['興建工程經費 69.75 億元', '建設及資本化成本 ' + f.capex.toFixed(2) + ' 億元', '含融資安排、償債準備金與初始營運資金'])) + card(c, 'chart', '期間', ul(['興建 60 個月（民國 117～121 年）', '營運 45 年（民國 122～166 年）', '許可期間 50 年'])) + card(c, 'seal', '融資閉合', ul(['D+19 月 Financial Close', '提款條件與償債準備帳戶（DSRA）', '開工條件之一'])) + '</div>';
      }, notes: ['優先債務 62.67 億元約 70%，股東資金 28.90 億元。'] });
    S.push(kpis('kpi', '財務', '財務指標', function (c) { var f = c.F.fin; return [[f.npv.toFixed(2), '億元', '淨現值（折現率 ' + f.rate + '）'], [f.pirr, '', 'Project IRR'], [f.eirr, '', 'Equity IRR', 1], [f.dscr.toFixed(2), '', '最低 DSCR'], [f.sr.toFixed(2), '', '模型自償率'], [f.srLegal.toFixed(2), '', '法定自償能力']]; }, { short: true, min: 4, notes: ['法定自償能力大於 1，依促參法施行細則計算。'] }));
    S.push(re('cost', { short: false }));
    S.push(cards('rev', '財務', '收入來源與營運基礎', [
      ['users', '票務', ['首年 75 萬人次，年增 1%，上限 95.2 萬人次', '全線來回 480 元', '24 小時全天候隨需發車']],
      ['home', '旅館與會議宴會', ['T2 100 房：客房收入約 1.60 億元／年', 'T3 300 房：宴會廳 1,001 m²、會議室 8 間、婚禮堂', 'SPA、XR 樂園與餐飲']],
      ['pkg', '商業與附屬事業', ['T1 商店街首年租金 1,539 萬元', 'T4 林場驛站餐飲', '冠名贊助、數位內容與廣告']]], { short: true, min: 4, note: '營運編制 472 人；停車 1,000 席。各類收入分別列帳。' }));
    S.push(gantt('ims', '時程', '資金時程：D+19 融資閉合、D+20 開工', ['P0', 'A1', 'A3', 'A5', 'A7', 'B2', 'B3', 'C2'], ['A7'], '融資'));
    S.push(tbl('risk', '風險', '主要風險與緩解', ['類別', '風險', '機率×衝擊', '緩解'],
      function (c) { return (c.PM.risks || []).slice().sort(function (a, b) { return b.p * b.i - a.p * a.i; }).slice(0, 7).map(function (r) { return [r.cat, r.t, r.p + '×' + r.i, r.m]; }); },
      { w: [110, 520, 150, null], fs: 23, min: 4, notes: ['風險登錄與專案管理頁同步，依機率×衝擊排序。'] }));
    S.push(opts('opts', '合作方案', '可行的參與方式', '各方式均可行，也可組合', [
      ['A', '聯合授信主辦', '主辦優先債務聯合授信', { 範圍: '約 62.67 億元優先債務', 計價: '利率、主辦費與承諾費', 介入: 'Gate 2 Term Sheet；D+19 月閉合', 重點: '完工保證與介面責任集中' }],
      ['B', '聯合授信參貸', '參與聯合授信', { 範圍: '參貸額度', 計價: '利率與參貸費', 介入: '主辦行組團', 重點: '共同盡職調查' }],
      ['C', '股權投資', '成為特許公司（SPV）股東', { 範圍: '股東資金 28.90 億元之部分', 計價: '股本；Equity IRR 7.00%', 介入: 'Gate 0～2 股東協議', 重點: '董事席次與治理' }],
      ['D', '設備與出口信用融資', '原廠車輛與系統設備融資', { 範圍: '纜車系統設備', 計價: '設備融資或出口信用條件', 介入: '原廠定約前', 重點: '匯率風險管理' }]
    ], { notes: ['融資方重視完工保證、介面責任集中與償債準備帳戶。'] }));
    S.push(nextS(['財務模型與第五章財務計畫', '投資計畫書主冊與附冊', '保密協議與資料室帳號'], ['授信或投資初步條件', '盡職調查清單', '窗口與審查時程'], ['盡職調查啟動會議', '意向書或 Term Sheet', '約定下次會議時間']));
    S.push(endS(function (c) { return '期待與' + who(c, '貴機構') + '共同推動虎頭埤纜車'; }));
    S.push(re('a1', { code: 'A1' }));
    S.push(re('a2', { code: 'A2' }));
    reg('finance', '金融機構與投資人｜融資與投資說明', '虎頭埤纜車 BOT 案｜融資與投資說明', S);
  })();

  /* ======================= 6. 主辦機關與審查委員 ======================= */
  (function () {
    var S = [];
    S.push(cover('投資計畫說明', 'INVESTMENT PLAN BRIEFING', 'stations/p/T1X02.webp', 'T1 新化之門站｜光舟站體與南北階梯商店街'));
    S.push(agenda(S, ['說明投資計畫全貌', '逐項對應政策公告要求', '說明許可程序與時程', '請主辦機關協助事項']));
    S.push(STATUS);
    S.push(re('scale', { short: true }));
    S.push(re('route', { short: true }));
    S.push(re('stations', { short: true }));
    S.push({ id: 'policy', sec: '政策公告對應', title: '政策公告要求逐項對應', short: true, min: 5, lede: '投資計畫書已逐條對應；綠色為已對應，金色為 T4 連動中',
      render: function (c) {
        var L = (c.PM.checklist || []).filter(function (x) { return x.g === 'A'; });
        return '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px 22px">' + L.map(function (x) { var ok = x.st === 'pass'; return '<div style="display:flex;gap:12px;align-items:flex-start;font-size:21px;line-height:1.35;padding:5px 0;border-bottom:1px solid #e6ebe8"><span style="flex:none;width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font:700 17px var(--num);color:#fff;background:' + (ok ? 'var(--done)' : 'var(--cabin)') + '">' + x.n + '</span><span>' + x.req + '<span style="color:var(--muted);font-size:17px">　' + x.sec + '</span></span></div>'; }).join('') + '</div>';
      }, notes: ['政策公告硬性要求 30 項，投資計畫書均有對應章節。'] });
    S.push(cards('public', '政策公告對應', '公共效益', [
      ['users', '在地與承租戶', ['36 戶原承租戶優先承租，租金 7 折，優惠期 10 年', '施工期間設臨時營業區，不中斷營業', '營運編制 472 人']],
      ['map', '公共空間', ['T1 光舟下方廣場與虎埤水鏡開放', 'T2 公共湖岸步道全時開放', '天空步道與林冠觀景平台', '停車 1,000 席轉乘']],
      ['star', '環境與文化', ['綠建築銀級以上', '猢猻樹原地保留、樹木保育計畫', '保留迎賓廣場與虎型雕像', '依現行分區，不辦理都市計畫變更']]], { short: true, min: 4 }));
    S.push(tbl('permit', '程序與時程', '許可程序', ['程序', '主管機關', '時點'],
      function (c) { var P = c.PM.cw.per || [], pick = ['PER-001', 'PER-005', 'PER-007', 'PER-008', 'PER-009', 'PER-010', 'PER-003', 'PER-011', 'PER-014', 'PER-018']; return pick.map(function (id) { var p = P.filter(function (x) { return x.id === id; })[0]; return p ? [p.n.replace('／交維', ''), p.org.replace('交通、', '').replace('交通主管機關', '目的事業主管機關'), /^M\+/.test(p.t) ? 'D+' + p.t.replace('M+', '') + ' 月' : p.t] : null; }).filter(Boolean); },
      { w: [640, null, 230], fs: 24, min: 4, notes: ['系統法規分類於 D+1 月正式函詢主管機關；環評、使用許可、建照於 D+19 月前完成。'] }));
    S.push(gantt('ims', '程序與時程', '總期程：民國 117～121 年興建、122 年 1 月全線開業', ['P0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'B2', 'B3', 'C1', 'C2'], ['A1', 'A2', 'A3', 'A4', 'A6'], '政府程序', { short: true }));
    S.push(re('cost', { short: true }));
    S.push(kpis('fin', '財務', '財務可行性', function (c) { var f = c.F.fin; return [[f.need.toFixed(2), '億元', '總資金需求'], [f.npv.toFixed(2), '億元', '淨現值'], [f.pirr, '', 'Project IRR'], [f.dscr.toFixed(2), '', '最低 DSCR'], [f.srLegal.toFixed(2), '', '法定自償能力', 1], ['50', '年', '許可期間']]; }, { min: 3 }));
    S.push(cards('ask', '協助事項', '請主辦機關協助', [
      ['seal', '程序', ['可行性評估核定與公告徵求', '指定單一窗口（契約生效後 10 日內）', '府內協調節點']],
      ['map', '用地與權利', ['36 棟建物點交', '上空權協議與保安林使用許可', '道路跨越與占用核准']],
      ['flow', '法規', ['系統法規分類與主管機關權責確認', '空中纜車興建營運法規適用清單', '都市設計審議排程']]], { short: true, min: 3, big: true }));
    S.push(endS(function () { return '敬請指教'; }));
    S.push(re('a1', { code: 'A1' }));
    S.push(re('a2', { code: 'A2' }));
    S.push(re('a6', { code: 'A3' }));
    reg('gov', '主辦機關與審查委員｜投資計畫說明', '虎頭埤纜車 BOT 案｜投資計畫說明', S);
  })();

  /* ======================= 7. 在地社區與承租戶 ======================= */
  (function () {
    var S = [];
    S.push(cover('地方說明', 'COMMUNITY BRIEFING', 'stations/p/T1X02.webp', 'T1 新化之門站｜光舟與階梯商店街'));
    S.push(agenda(S, ['了解纜車會帶來什麼', '說明 36 戶承租戶的安置', '說明施工期間的影響與對策', '建立聯絡窗口']));
    S.push(re('route', { short: true, lede: '點選站點查看各站內容', notes: ['全線四站兩門架，從虎頭埤入口到新化林場。'] }));
    S.push(cards('bring', '會帶來什麼', '纜車會帶來什麼', [
      ['home', 'T1 入口', ['旅遊服務中心', '南北階梯商店街 72 間店面', '光舟下方廣場與虎埤水鏡開放', '天空步道']],
      ['map', '湖岸與森林', ['T2 公共湖岸步道全時開放', 'T4 林場驛站與林冠觀景平台', '猢猻樹原地保留']],
      ['users', '工作與遊客', ['營運編制 472 人', '首年 75 萬人次遊客', '停車 1,000 席', '24 小時全天候搭乘']]], { short: true, min: 4, big: true }));
    S.push(msline('tenant', '承租戶安置', '36 戶承租戶：不中斷營業、回遷優先承租', [[0, '逐戶建檔', '契約生效後逐戶訪談、建立需求'], [19, '臨時營業區啟用', '約 1,000 m²、36 攤位，可容納全數'], [26, '南街先建', '南條原承租戶於臨時營業區過渡'], [35, '北街遷入南街', '北條商家遷入新建南街店面'], [42, '北街拆建', ''], [52, '回遷定位', '地面層優先承租', 1]], { m0: 0, m1: 60, short: true, min: 4, note: '租金 7 折，優惠期 10 年；施工期間按原租約續行。', notes: ['時點為示意，以契約生效日起算，實際依施工計畫逐戶通知。', '原則：不中斷營業、全數安置、地面層優先承租。'] }));
    S.push(cards('build', '施工期間', '施工期間的影響與對策', [
      ['alert', '噪音、振動與空氣', ['施工監測結果於施工月報公開', '超過管制值立即檢討施工方式', '旺季避讓']],
      ['flow', '道路與停車', ['T4 跨南 173 線於夜間封路吊裝，事前公告', '施工車輛路線與時段管制', '施工期間停車替代方案']],
      ['star', '樹木與文化資產', ['猢猻樹保護區半徑 16 m，區內不開挖', '新化 B 遺址施工前考古先行', '文資監看']]], { short: true, min: 4, big: true }));
    S.push(tbl('faq', '常見問題', '常見問題', ['問題', '回答'],
      [['現在的店面會不會停業？', '不會。施工期間設臨時營業區，按原租約續行。'], ['回遷後的租金？', '原承租戶優先承租地面層，租金 7 折，優惠期 10 年。'], ['施工會吵多久？', '主要施工期為民國 118 年下半年至 121 年；監測結果每月公開。'], ['停車夠嗎？', '全案停車 1,000 席；T1 設轉乘。'], ['什麼時候可以搭？', '民國 122 年 1 月全線開業，24 小時全天候搭乘。'], ['有問題找誰？', '我司設地方聯絡窗口，陳情與事件即時回應。']],
      { w: [440, null], pad: 18, fs: 27, short: true, min: 4 }));
    S.push(nextS(['地方聯絡窗口', '逐戶訪談與建檔', '施工前說明會'], ['店面現況與營業需求', '對臨時營業區的意見', '聯絡方式'], ['定期地方說明會', '施工月報公開', '約定下次說明時間'], '請鄉親提供'));
    S.push(endS(function () { return '一起把虎頭埤變得更好'; }));
    reg('community', '在地社區與承租戶｜地方說明', '虎頭埤纜車 BOT 案｜地方說明', S);
  })();

  /* ======================= 8. 內部週會 ======================= */
  (function () {
    var S = [], TS = { todo: '待辦', doing: '進行中', wait: '等待回覆', block: '等待資料', done: '完成' };
    function open(c) { return (c.PM.todos || []).filter(function (t) { return t.st !== 'done'; }).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; }); }
    function dn(d) { var a = String(d).split('-'), t = new Date(); return Math.round((new Date(+a[0], a[1] - 1, +a[2]) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); }
    function days(d) { if (!d) return ''; var x = dn(d); return x < 0 ? '逾期 ' + (-x) + ' 天' : x === 0 ? '今日到期' : '剩 ' + x + ' 天'; }
    S.push({ id: 'cover', sec: '開場', title: '內部週會', short: true, min: 1, bare: true, nofoot: true,
      render: function (c) {
        var o = open(c), d = new Date(), dd = function (x) { return (x.getMonth() + 1) + '/' + x.getDate(); }, mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7)); var sun = new Date(mon); sun.setDate(mon.getDate() + 6);
        return '<div style="position:absolute;inset:0;background:var(--forest);color:#e8f0ec;padding:110px 120px;display:flex;flex-direction:column"><div style="font:600 25px var(--num);letter-spacing:.28em;color:#d9b45f">SKYTAXI ｜ WEEKLY</div><div style="font-family:var(--serif);font-weight:900;font-size:88px;color:#fff;margin-top:60px">虎頭埤纜車 BOT 案<br>內部週會</div><div style="font-size:34px;margin-top:30px;color:#cfe0d8">' + dd(mon) + '（一）～' + dd(sun) + '（日）｜資料日期 ' + c.PM.updated + '</div>' +
          '<div style="margin-top:auto;display:flex;gap:60px;font-size:28px;color:#b9cbc3"><span>未結待辦 <b style="font:700 54px var(--num);color:#fff">' + o.length + '</b></span><span>逾期 <b style="font:700 54px var(--num);color:#f0b9a6">' + o.filter(function (t) { return t.due && dn(t.due) < 0; }).length + '</b></span><span>風險 <b style="font:700 54px var(--num);color:#fff">' + (c.PM.risks || []).length + '</b></span></div></div>';
      }, notes: ['依專案管理頁資料自動產生；資料更新後重開即同步。'] });
    S.push(cards('main', '本週', '本週主行動', function (c) { var t = open(c)[0]; return t ? [['target', t.t, '<p class="muted" style="font-size:26px">' + TS[t.st] + '｜負責 ' + t.own + '｜期限 ' + t.due + '（' + days(t.due) + '）</p><p style="margin-top:14px">完成條件：' + (t.acc || '—') + '</p>' + (t.note ? '<p class="muted" style="margin-top:10px;font-size:26px">' + t.note + '</p>' : ''), 'hl', 'grid-column:1/-1']] : []; }, { cols: 'c2', short: true, min: 3 }));
    S.push(STATUS);
    S.push(tbl('todos', '待辦', '未結待辦（依期限）', ['編號', '事項', '狀態', '負責', '期限'], function (c) { return open(c).slice(0, 9).map(function (t) { return [t.id, t.t, TS[t.st], t.own, (t.due || '—') + '　<span style="font-size:19px;color:' + (/逾期|今日/.test(days(t.due)) ? 'var(--bad)' : 'var(--muted)') + '">' + days(t.due) + '</span>']; }); }, { w: [90, null, 170, 160, 320], fs: 22, pad: 11, short: true, min: 6, note: function (c) { var n = open(c).length; return n > 9 ? '另有 ' + (n - 9) + ' 項，見專案管理頁「待辦與追蹤」。' : ''; }, notes: ['只列前 9 項；其餘見專案管理頁「待辦與追蹤」。'] }));
    S.push(tbl('pending', '待決', '待決事項', ['編號', '事項', '期限', '選項', '狀態'], function (c) { return (c.PM.pending || []).map(function (p) { return [p.id, p.t + '<br><span style="font-size:19px;color:var(--muted)">' + (p.memo || '') + '</span>', p.due, (p.opts || []).join('<br>'), p.st]; }); }, { w: [80, null, 160, 420, 200], fs: 23, min: 4 }));
    S.push(tbl('risks', '風險', '風險前 7 名（機率×衝擊）', ['編號', '類別', '風險', '分數', '負責'], function (c) { return (c.PM.risks || []).slice().sort(function (a, b) { return b.p * b.i - a.p * a.i; }).slice(0, 7).map(function (r) { return [r.id, r.cat, r.t, r.p * r.i, r.own]; }); }, { w: [90, 120, null, 110, 160], fs: 25, short: true, min: 4 }));
    S.push(tbl('dec', '決策與會議', '近期決策', ['日期', '編號', '決策', '內容'], function (c) { return (c.PM.decisions || []).slice(0, 6).map(function (d) { return [d.d, d.id, d.t, '<span style="font-size:20px">' + d.s + '</span>']; }); }, { w: [170, 260, 420, null], fs: 23, min: 3 }));
    S.push(tbl('meet', '決策與會議', '會議與來函（預定）', ['日期', '類別', '事項', '單位'], function (c) { return (c.PM.meetings || []).filter(function (m) { return m.st === 'plan'; }).map(function (m) { return [m.d || m.dt, m.kind, m.t, m.org]; }); }, { w: [260, 140, null, 200], fs: 26, pad: 20, min: 2 }));
    S.push(tbl('news', '外部動態', '外部動態（最新 6 則）', ['日期', '類別', '內容'], function (c) { return (c.PM.news || []).slice(0, 6).map(function (n) { return [n.d, n.kind, n.t]; }); }, { w: [180, 120, null], fs: 23, min: 2 }));
    S.push(cards('docs', '文件', '文件與圖說狀態', function (c) {
      var D = c.PM.docs || [], g = {}; D.forEach(function (d) { g[d.st] = (g[d.st] || 0) + 1; });
      var lab = { final: '定稿', sync: 'T4 連動中', input: '待補資料', update: '待更新' };
      return [['docs', '狀態統計', '<div style="display:flex;gap:40px;margin-top:10px">' + Object.keys(g).map(function (k) { return '<div><div class="big" style="font-size:76px">' + g[k] + '</div><div class="muted" style="font-size:26px">' + (lab[k] || k) + '</div></div>'; }).join('') + '</div>', '', 'grid-column:1/-1'],
        ['flag', '連動中與待補', ul(D.filter(function (d) { return d.st !== 'final'; }).slice(0, 6).map(function (d) { return d.name + '　<span class="muted" style="font-size:24px">' + (d.ver || '') + '</span>'; }))]];
    }, { cols: 'c2', min: 2 }));
    S.push(cards('week', '下週', '下週重點（14 天內到期）', function (c) { var L = open(c).filter(function (t) { return t.due && dn(t.due) <= 14; }); return [['calendar', '到期事項', ul(L.length ? L.map(function (t) { return t.id + '　' + t.t + '　<span class="muted" style="font-size:24px">' + t.due + '｜' + t.own + '</span>'; }) : ['14 天內無到期事項']), '', 'grid-column:1/-1']]; }, { cols: 'c2', short: true, min: 2 }));
    reg('internal', '內部週會｜進度、待辦、風險與決策', '虎頭埤纜車 BOT 案｜內部週會', S);
  })();
})();
