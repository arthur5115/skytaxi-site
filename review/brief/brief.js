/* 對象簡報引擎（2026-12-01）
   入口選對象 → 全螢幕 16:9 簡報；講者視窗以 BroadcastChannel 同步；可輸出 PDF。 */
(function () {
  var AUD = window.BRIEF_AUD || {};
  var B = window.BRIEF_BASE || { pm: '../pm/', atlas: '../atlas/' };
  var F = window.BRIEF_FACTS;
  var PM = window.PM || {};
  var IC = window.PMICON || function () { return ''; };
  var app = document.getElementById('app');
  var qs = new URLSearchParams(location.search);
  var LS = { get: function (k, d) { try { var v = localStorage.getItem('brief-' + k); return v == null ? d : v } catch (e) { return d } },
    set: function (k, v) { try { localStorage.setItem('brief-' + k, v) } catch (e) {} } };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function roc(d) { var p = d.split('-'); return '民國 ' + (p[0] - 1911) + ' 年 ' + (+p[1]) + ' 月 ' + (+p[2]) + ' 日'; }

  // ---- 組成簡報 ----
  function deck(a, len) {
    var A = AUD[a]; if (!A) return null;
    var main = A.slides.filter(function (s) { return !s.appx && (len !== 'short' || s.short); });
    var appx = A.slides.filter(function (s) { return s.appx; });
    return { A: A, main: main, appx: appx, all: main.concat(appx) };
  }
  function ctx(o) { return { F: F, PM: PM, B: B, IC: IC, esc: esc, co: o.co, date: o.date, len: o.len }; }

  function renderSlide(D, i, o) {
    var s = D.all[i], isAppx = !!s.appx, n = isAppx ? D.appx.indexOf(s) + 1 : D.main.indexOf(s) + 1;
    var c = ctx(o), body = s.render(c);
    var pg = isAppx ? '附錄 ' + (s.code || n) : n + ' / ' + D.main.length;
    var prog = isAppx ? 0 : Math.round(n / D.main.length * 100);
    var wm = o.co ? '提供 ' + esc(o.co) + ' 洽商使用｜' + o.date : '洽商簡報｜' + o.date;
    var head = s.bare ? '' : '<div class="eb">' + esc(isAppx ? '附錄 ' + (s.code || n) : s.sec) + (s.tag ? '<i>' + esc(s.tag) + '</i>' : '') + '</div><h1>' + s.title + '</h1>' + (s.lede ? '<p class="lede">' + s.lede + '</p>' : '');
    return '<div class="sl' + (s.cls ? ' ' + s.cls : '') + '" data-id="' + s.id + '">' + (s.bare ? '' : '<div class="bar"><i style="width:' + prog + '%"></i></div>') + head + (s.bare ? body : '<div class="bd">' + body + '</div>') +
      (s.nofoot ? '' : '<div class="ft"><b>' + esc(D.A.footer || '虎頭埤纜車 BOT 案') + '</b><span class="wm">' + wm + '</span><span class="pg">' + pg + '</span></div>') + (s.links && !o.print ? '<div class="lk">' + s.links.map(function (k) { return '<button class="xbtn" onclick="window.BRIEF_JUMP&&BRIEF_JUMP(\'' + k + '\')">' + IC('docs') + '附錄 ' + k + '</button>'; }).join('') + '</div>' : '') + '</div>';
  }
  function initSlide(D, i, root, o) { var s = D.all[i]; if (s.init) try { s.init(root, ctx(o)); } catch (e) { console.error(e); } bindZoom(root); }

  // ---- 放大檢視 ----
  function bindZoom(root) {
    root.querySelectorAll('[data-zoom]').forEach(function (im) {
      im.addEventListener('click', function (ev) { ev.stopPropagation(); zoom(im.getAttribute('data-zoom') || im.src, im.getAttribute('data-cap') || im.alt || ''); });
    });
  }
  function zoom(src, cap) {
    var st = document.querySelector('.stage'); if (!st) { window.open(src, '_blank'); return; }
    var lb = document.createElement('div'); lb.className = 'lb';
    lb.innerHTML = '<img src="' + src + '" alt=""><div class="lbc">' + esc(cap) + '　滾輪縮放・拖曳移動・Esc 關閉</div><div class="lbx">關閉</div>';
    st.appendChild(lb);
    var im = lb.querySelector('img'), z = 1, x = 0, y = 0, dr = null;
    function ap() { im.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')'; }
    lb.addEventListener('wheel', function (e) { e.preventDefault(); z = Math.max(1, Math.min(8, z * (e.deltaY < 0 ? 1.15 : 0.87))); if (z === 1) { x = y = 0 } ap(); }, { passive: false });
    lb.addEventListener('mousedown', function (e) { dr = [e.clientX - x, e.clientY - y]; lb.style.cursor = 'grabbing'; });
    window.addEventListener('mousemove', function (e) { if (dr) { x = e.clientX - dr[0]; y = e.clientY - dr[1]; ap(); } });
    window.addEventListener('mouseup', function () { dr = null; lb.style.cursor = ''; });
    lb.querySelector('.lbx').onclick = close; lb.addEventListener('dblclick', function () { z = z > 1 ? 1 : 2.5; x = y = 0; ap(); });
    function close() { lb.remove(); }
    lb._close = close;
  }

  // ---- 入口 ----
  var PICK = [
    { id: 'contractor', ic: 'org', t: '營造商', d: '土建、基礎與站體建築：工程範圍、經費、介面、時程與合作方案' },
    { id: 'steel', ic: 'cabin', t: '鋼構製造與弦線架設', d: '門架、弦線構架、吊裝與張拉的專業分包' },
    { id: 'mep', ic: 'layers', t: '機電、消防與垂直運輸', d: '站體機電、供電品質、消防與昇降設備' },
    { id: 'oem', ic: 'flow', t: '纜車系統原廠', d: '車輛、控制、介面控制文件與交期' },
    { id: 'hotel', ic: 'home', t: '旅館與商業營運', d: 'T2、T3 旅館、商店街與會議宴會' },
    { id: 'finance', ic: 'chart', t: '金融機構與投資人', d: '資金結構、財務指標與擔保' },
    { id: 'gov', ic: 'seal', t: '主辦機關與審查委員', d: '程序、政策公告對應與合規' },
    { id: 'community', ic: 'users', t: '在地社區與承租戶', d: '回遷安置、施工影響與地方合作' },
    { id: 'internal', ic: 'dashboard', t: '內部週會', d: '進度、待辦、風險與決策' }
  ];
  function picker() {
    document.title = '對象簡報｜虎頭埤纜車 BOT 案｜Skytaxi';
    var sel = qs.get('a') || LS.get('aud', 'contractor'); if (!AUD[sel]) sel = 'contractor';
    var len = LS.get('len', 'full'), co = LS.get('co', ''), apx = LS.get('apx', '1') === '1';
    function draw() {
      var D = deck(sel, len);
      var mins = D.main.reduce(function (t, s) { return t + (s.min || 0) }, 0);
      var toc = ''; var lastSec = '';
      D.A.slides.forEach(function (s) {
        if (s.appx) return;
        if (s.sec !== lastSec) { toc += '<li class="sec"><span>' + esc(s.sec) + '</span><small></small></li>'; lastSec = s.sec; }
        var on = len !== 'short' || s.short;
        toc += '<li class="' + (on ? '' : 'off') + '"><i>' + (on ? D.main.indexOf(s) + 1 : '—') + '</i><span>' + s.title.replace(/<[^>]+>/g, '') + '</span><small>' + (s.min ? s.min + ' 分' : '') + '</small></li>';
      });
      toc += '<li class="sec"><span>附錄（Q&amp;A 備查，不在主線播放）</span><small>' + D.appx.length + ' 頁</small></li>';
      D.appx.forEach(function (s, k) { toc += '<li><i>' + (s.code || 'A' + (k + 1)) + '</i><span>' + s.title.replace(/<[^>]+>/g, '') + '</span><small></small></li>'; });
      app.innerHTML = '<div class="pk"><header class="pk-hero"><div class="wrap"><div class="pk-top"><a class="sk-logo" href="https://www.skytaxi.com.tw/" target="_top" title="回公司首頁" style="color:inherit;text-decoration:none"><b>SKYTAXI　雲天新能源科技</b></a><a href="' + (window.BRIEF_PM_URL || B.pm) + '" target="_top">' + IC('dashboard') + '專案管理</a></div>' +
        '<h1>對象簡報</h1><p>依來訪對象，一鍵組出系統性的專業說明。內容與專案管理頁同一份資料，定案值更新後各對象簡報同步更新；投影或大螢幕播放，講者視窗另開於筆電。</p></div></header>' +
        '<main class="pk-main wrap"><div class="pk-grid">' + PICK.map(function (p) {
          var ok = !!AUD[p.id];
          return '<button class="aud" data-a="' + p.id + '" aria-pressed="' + (sel === p.id) + '"' + (ok ? '' : ' disabled') + '><span class="ai">' + IC(p.ic) + '</span><b>' + p.t + '</b><span>' + p.d + '</span><em>' + (ok ? (AUD[p.id].slides.filter(function (s) { return !s.appx }).length + ' 頁＋附錄 ' + AUD[p.id].slides.filter(function (s) { return s.appx }).length + ' 頁') : '下一階段建置') + '</em></button>';
        }).join('') + '</div>' +
        '<div class="pk-set"><div><h2>' + IC('list') + D.A.name + '｜播放設定</h2>' +
        '<label class="fld">對方公司名稱（選填，顯示於封面與頁尾浮水印）<input type="text" id="co" value="' + esc(co) + '" placeholder="例：○○營造股份有限公司"></label>' +
        '<div class="fld">版本<div class="seg" id="len"><button data-v="full" aria-pressed="' + (len === 'full') + '">完整（約 ' + deck(sel, 'full').main.reduce(function (t, s) { return t + (s.min || 0) }, 0) + ' 分）</button><button data-v="short" aria-pressed="' + (len === 'short') + '">精簡（約 ' + deck(sel, 'short').main.reduce(function (t, s) { return t + (s.min || 0) }, 0) + ' 分）</button></div></div>' +
        '<label class="chk"><input type="checkbox" id="apx"' + (apx ? ' checked' : '') + '> PDF 一併輸出附錄</label>' +
        '<div class="acts"><button class="btn pri" id="go">' + IC('focus') + '開始簡報</button><button class="btn" id="pv">' + IC('book') + '開啟講者視窗</button><button class="btn" id="pdf">' + IC('printer') + '輸出 PDF</button></div>' +
        '<p class="keys"><kbd>→</kbd> <kbd>←</kbd> 換頁（簡報筆的上下頁鍵亦可）　<kbd>G</kbd> 目錄與附錄　數字＋<kbd>Enter</kbd> 跳頁　<kbd>B</kbd> 黑幕　<kbd>W</kbd> 白幕　<kbd>F</kbd> 全螢幕　<kbd>P</kbd> 講者視窗　<kbd>Esc</kbd> 關閉覆蓋</p></div>' +
        '<div><h2>' + IC('report') + '頁面清單<small style="font:500 14px var(--sans);color:var(--muted);margin-left:auto">主線 ' + D.main.length + ' 頁・約 ' + mins + ' 分</small></h2><ul class="toc">' + toc + '</ul></div></div></main></div>';
      app.querySelectorAll('.aud').forEach(function (b) { b.onclick = function () { if (b.disabled) return; sel = b.getAttribute('data-a'); LS.set('aud', sel); draw(); }; });
      app.querySelectorAll('#len button').forEach(function (b) { b.onclick = function () { len = b.getAttribute('data-v'); LS.set('len', len); draw(); }; });
      var ci = app.querySelector('#co'); ci.oninput = function () { co = ci.value.trim(); LS.set('co', co); };
      app.querySelector('#apx').onchange = function (e) { apx = e.target.checked; LS.set('apx', apx ? '1' : '0'); };
      function url(extra) { var p = new URLSearchParams({ a: sel, len: len }); if (co) p.set('co', co); for (var k in extra) p.set(k, extra[k]); return location.pathname + '?' + p.toString(); }
      app.querySelector('#go').onclick = function () { location.href = url({ v: 'show' }) + '#1'; try { document.documentElement.requestFullscreen(); } catch (e) {} };
      app.querySelector('#pv').onclick = function () { window.open(url({ v: 'presenter' }), 'brief-presenter', 'width=1400,height=860'); location.href = url({ v: 'show' }) + '#1'; };
      app.querySelector('#pdf').onclick = function () { window.open(url({ v: 'print', apx: apx ? '1' : '0' }), '_blank'); };
    }
    draw();
  }

  // ---- 播放 ----
  var bc = null; try { bc = new BroadcastChannel('skytaxi-brief'); } catch (e) {}
  function opts() { return { a: qs.get('a') || 'contractor', len: qs.get('len') || 'full', co: (qs.get('co') || '').trim(), date: today() }; }

  function show() {
    var o = opts(), D = deck(o.a, o.len); if (!D) { picker(); return; }
    document.title = D.A.name + '｜對象簡報';
    app.innerHTML = '<div class="show" id="show"><div class="stage" id="stage"></div>' +
      '<div class="hud noprint"><button data-h="home" title="回到入口">' + IC('home') + '</button><button data-h="prev" title="上一頁">' + IC('collapse').replace('M6 15l6-6 6 6', 'M15 6l-6 6 6 6') + '</button><span class="pos" id="pos"></span><button data-h="next" title="下一頁">' + IC('collapse').replace('M6 15l6-6 6 6', 'M9 6l6 6-6 6') + '</button><button data-h="grid">' + IC('list') + '目錄</button><button data-h="pv">' + IC('book') + '講者</button><button data-h="fs">' + IC('expand') + '全螢幕</button></div></div>';
    var stage = document.getElementById('stage'), showEl = document.getElementById('show'), pos = document.getElementById('pos');
    var cur = 0, typed = '', blk = null, ov = null, hudT = null;
    function fit() { var s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transformOrigin = 'center'; stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')'; }
    function go(i, silent) {
      i = Math.max(0, Math.min(D.all.length - 1, i)); cur = i;
      stage.innerHTML = renderSlide(D, i, o); initSlide(D, i, stage, o);
      var s = D.all[i];
      pos.textContent = s.appx ? '附錄 ' + (s.code || '') : (D.main.indexOf(s) + 1) + ' / ' + D.main.length;
      history.replaceState(null, '', '#' + (i + 1));
      if (!silent && bc) bc.postMessage({ t: 'go', i: i, a: o.a, len: o.len, co: o.co });
    }
    function next() { if (D.all[cur].appx) { go(backFromAppx); return; } if (cur < D.main.length - 1) go(cur + 1); }
    function prev() { if (D.all[cur].appx) { go(backFromAppx); return; } if (cur > 0) go(cur - 1); }
    var backFromAppx = 0;
    function jumpAppx(code) { var k = D.all.findIndex(function (s) { return s.appx && s.code === code; }); if (k >= 0) { if (!D.all[cur].appx) backFromAppx = cur; go(k); } }
    window.BRIEF_JUMP = jumpAppx;
    function closeOv() { if (ov) { ov.remove(); ov = null; } }
    function grid() {
      if (ov) { closeOv(); return; }
      ov = document.createElement('div'); ov.className = 'ov noprint';
      var h = '<h2>' + esc(D.A.name) + '<small>點選跳頁・G 或 Esc 關閉</small></h2><div class="og">';
      D.main.forEach(function (s, k) { h += '<button class="oc' + (k === cur ? ' cur' : '') + '" data-i="' + k + '"><i>' + (k + 1) + '｜' + esc(s.sec) + '</i><b>' + s.title.replace(/<[^>]+>/g, '') + '</b></button>'; });
      h += '</div><h3>附錄（Q&amp;A 備查）</h3><div class="og">';
      D.appx.forEach(function (s) { var k = D.all.indexOf(s); h += '<button class="oc' + (k === cur ? ' cur' : '') + '" data-i="' + k + '"><i>附錄 ' + (s.code || '') + '</i><b>' + s.title.replace(/<[^>]+>/g, '') + '</b></button>'; });
      ov.innerHTML = h + '</div>'; document.body.appendChild(ov);
      ov.querySelectorAll('.oc').forEach(function (b) { b.onclick = function () { var k = +b.getAttribute('data-i'); if (D.all[k].appx && !D.all[cur].appx) backFromAppx = cur; closeOv(); go(k); }; });
    }
    function black(w) { if (blk) { blk.remove(); blk = null; return; } blk = document.createElement('div'); blk.className = 'blk' + (w ? ' w' : ''); document.body.appendChild(blk); blk.onclick = function () { blk.remove(); blk = null; }; }
    function fs() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {} }
    function pv() { var p = new URLSearchParams(location.search); p.set('v', 'presenter'); window.open(location.pathname + '?' + p.toString(), 'brief-presenter', 'width=1400,height=860'); setTimeout(function () { bc && bc.postMessage({ t: 'go', i: cur }); }, 800); }
    document.addEventListener('keydown', function (e) {
      if (e.target.tagName === 'INPUT') return;
      var lb = stage.querySelector('.lb');
      if (e.key === 'Escape') { if (lb) lb._close(); else if (ov) closeOv(); else if (blk) black(); return; }
      if (lb) return;
      if (/^[0-9]$/.test(e.key)) { typed += e.key; return; }
      if (e.key === 'Enter' && typed) { go(+typed - 1); typed = ''; return; }
      typed = '';
      if (['ArrowRight', 'PageDown', ' ', 'ArrowDown', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); next(); }
      else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); prev(); }
      else if (e.key === 'Home') go(0); else if (e.key === 'End') go(D.main.length - 1);
      else if (/^[gG]$/.test(e.key)) grid(); else if (/^[bB.]$/.test(e.key)) black(); else if (/^[wW,]$/.test(e.key)) black(true);
      else if (/^[fF]$/.test(e.key)) fs(); else if (/^[pP]$/.test(e.key)) pv();
    });
    showEl.addEventListener('mousemove', function () { showEl.classList.add('hudon'); clearTimeout(hudT); hudT = setTimeout(function () { showEl.classList.remove('hudon'); }, 2200); });
    showEl.querySelector('.hud').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var h = b.getAttribute('data-h');
      if (h === 'home') location.href = location.pathname + '?a=' + o.a; else if (h === 'prev') prev(); else if (h === 'next') next(); else if (h === 'grid') grid(); else if (h === 'pv') pv(); else if (h === 'fs') fs();
    });
    // 點畫面換頁：左側三成回上一頁，其餘往下一頁；按鈕、連結、可放大圖片、燈箱不受影響
    // 滑鼠左右拖曳換頁（與觸控滑動相同）
    var sw = null, swDone = false;
    showEl.addEventListener('dragstart', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); });
    showEl.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || e.target.closest('.hud,a,button,input,select,textarea,label,video,iframe,audio,[data-zoom],.lb')) return;
      if (stage.querySelector('.lb') || ov || blk) return; sw = [e.clientX, e.clientY];
    });
    addEventListener('mouseup', function (e) {
      if (!sw) return; var dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { swDone = true; (dx < 0 ? next : prev)(); setTimeout(function () { swDone = false; }, 0); }
    });
    showEl.addEventListener('click', function (e) {
      if (swDone) return;
      if (e.button !== 0 || e.target.closest('.hud,a,button,input,select,textarea,label,video,iframe,audio,summary,[onclick],[data-zoom],.lb,.nolink')) return;
      if (stage.querySelector('.lb') || ov || blk) return;
      if (window.getSelection && String(window.getSelection()).length) return;
      (e.clientX < innerWidth * 0.3 ? prev : next)();
    });
    if (bc) bc.onmessage = function (m) { var d = m.data || {}; if (d.t === 'go' && d.i !== cur) go(d.i, true); if (d.t === 'nav') { d.d > 0 ? next() : prev(); } if (d.t === 'hello') bc.postMessage({ t: 'go', i: cur }); if (d.t === 'appx') jumpAppx(d.code); };
    addEventListener('resize', fit); fit();
    go(Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1), false);
  }

  // ---- 講者視窗 ----
  function presenter() {
    var o = opts(), D = deck(o.a, o.len); if (!D) { picker(); return; }
    document.title = '講者視窗｜' + D.A.name;
    app.innerHTML = '<div class="pv"><div class="pvh"><div><b id="pp"></b>　<span id="ps"></span></div><div class="tm"><span>經過 <b id="el" style="font-size:26px">00:00</b></span><span>現在 <span id="nw"></span></span><span>本頁建議 <span id="mn"></span></span><button id="rs">計時歸零</button></div></div>' +
      '<div class="cur"><span class="lab">目前畫面</span><div class="mini" id="m1"></div></div><div class="side"><div class="nxt"><span class="lab">下一頁</span><div class="mini" id="m2"></div></div><div class="notes" id="nt"></div></div>' +
      '<div class="nav"><button id="bp">← 上一頁</button><button id="bn">下一頁 →</button></div></div>';
    var m1 = document.getElementById('m1'), m2 = document.getElementById('m2'), cur = 0, t0 = Date.now();
    function sc(el) { var p = el.parentNode; var s = Math.min(p.clientWidth / 1920, p.clientHeight / 1080); el.style.transform = 'scale(' + s + ')'; el.style.left = ((p.clientWidth - 1920 * s) / 2) + 'px'; el.style.top = ((p.clientHeight - 1080 * s) / 2) + 'px'; }
    function draw(i) {
      cur = i; var s = D.all[i];
      m1.innerHTML = renderSlide(D, i, o);
      var nx = s.appx ? -1 : (D.main.indexOf(s) + 1 < D.main.length ? i + 1 : -1);
      m2.innerHTML = nx >= 0 ? renderSlide(D, nx, o) : '<div style="display:grid;place-items:center;height:100%;font-size:60px;color:#888">（最後一頁）</div>';
      initSlide(D, i, m1, o); if (nx >= 0) initSlide(D, nx, m2, o);
      sc(m1); sc(m2);
      document.getElementById('pp').textContent = s.appx ? '附錄 ' + (s.code || '') : (D.main.indexOf(s) + 1) + ' / ' + D.main.length;
      document.getElementById('ps').textContent = s.sec + '｜' + s.title.replace(/<[^>]+>/g, '');
      document.getElementById('mn').textContent = s.min ? s.min + ' 分' : '—';
      var n = s.notes || []; if (typeof n === 'string') n = [n];
      document.getElementById('nt').innerHTML = '<h4>講者備忘</h4><ul>' + n.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (s.qa ? '<h4 style="margin-top:16px">可能提問</h4><ul>' + s.qa.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '');
    }
    if (bc) { bc.onmessage = function (m) { var d = m.data || {}; if (d.t === 'go') draw(d.i); }; bc.postMessage({ t: 'hello' }); }
    document.getElementById('bn').onclick = function () { bc && bc.postMessage({ t: 'nav', d: 1 }); };
    document.getElementById('bp').onclick = function () { bc && bc.postMessage({ t: 'nav', d: -1 }); };
    document.getElementById('rs').onclick = function () { t0 = Date.now(); };
    document.addEventListener('keydown', function (e) { if (['ArrowRight', 'PageDown', ' '].indexOf(e.key) >= 0) { e.preventDefault(); bc && bc.postMessage({ t: 'nav', d: 1 }); } if (['ArrowLeft', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); bc && bc.postMessage({ t: 'nav', d: -1 }); } });
    setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000); document.getElementById('el').textContent = ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); var d = new Date(); document.getElementById('nw').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }, 1000);
    addEventListener('resize', function () { sc(m1); sc(m2); });
    draw(0);
  }

  // ---- 列印 ----
  function printAll() {
    var o = opts(); o.print = true; var D = deck(o.a, o.len); if (!D) { picker(); return; }
    var withA = qs.get('apx') !== '0';
    document.title = D.A.name + (o.co ? '｜' + o.co : '') + '｜' + o.date;
    document.body.className = 'prt';
    var list = D.main.map(function (s) { return D.all.indexOf(s); }).concat(withA ? D.appx.map(function (s) { return D.all.indexOf(s); }) : []);
    app.innerHTML = list.map(function (i) { return '<div class="pp" data-i="' + i + '">' + renderSlide(D, i, o) + '</div>'; }).join('');
    app.querySelectorAll('.pp').forEach(function (p) { initSlide(D, +p.getAttribute('data-i'), p, o); });
    var imgs = [].slice.call(document.images);
    Promise.all(imgs.map(function (im) { return im.complete ? 1 : new Promise(function (r) { im.onload = im.onerror = r; }); })).then(function () {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(function () { if (qs.get('auto') !== '0') window.print(); }, 400); });
    });
  }

  var v = qs.get('v');
  if (v === 'show') show(); else if (v === 'presenter') presenter(); else if (v === 'print') printAll(); else picker();
})();
