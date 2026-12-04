/* Skytaxi 官網共用：全螢幕播放（展示中心）、整頁全螢幕導覽、工具頁統一頁首、語言同步 */
/* 網址 ?lang=en|ja 指定語言（供搜尋引擎多語索引與分享連結） */
try{var _q=new URLSearchParams(location.search).get('lang');if(_q==='zh'||_q==='en'||_q==='ja')localStorage.setItem('sky-lang',_q)}catch(e){}
(function () {
  'use strict';
  var KEY = 'sky-lang';
  var T = {
    tour: { zh: '全螢幕導覽', en: 'Full-screen tour', ja: '全画面ツアー' },
    prev: { zh: '上一節', en: 'Previous', ja: '前へ' },
    next: { zh: '下一節', en: 'Next', ja: '次へ' },
    auto: { zh: '自動播放', en: 'Auto-play', ja: '自動再生' },
    pause: { zh: '暫停', en: 'Pause', ja: '一時停止' },
    exit: { zh: '結束（Esc）', en: 'Exit (Esc)', ja: '終了（Esc）' },
    close: { zh: '關閉全螢幕（Esc）', en: 'Close full screen (Esc)', ja: '全画面を閉じる（Esc）' },
    hint: { zh: '點畫面或按 → 到下一節', en: 'Click or press → for the next section', ja: 'クリックまたは → で次へ' },
    back: { zh: '返回', en: 'Back', ja: '戻る' },
    backTo: { zh: '返回上一頁（無上一頁時回展示中心）', en: 'Back (or to the Showroom)', ja: '前のページへ（なければショールームへ）' },
    home: { zh: '首頁', en: 'Home', ja: 'ホーム' },
    tech: { zh: '技術', en: 'Technology', ja: '技術' },
    proj: { zh: '專案', en: 'Projects', ja: 'プロジェクト' },
    show: { zh: '展示中心', en: 'Showroom', ja: 'ショールーム' },
    news: { zh: '新聞', en: 'News', ja: 'ニュース' },
    comp: { zh: '公司', en: 'Company', ja: '会社情報' },
    fs: { zh: '全螢幕', en: 'Full screen', ja: '全画面' }
  };
  function lang() { try { return localStorage.getItem(KEY) || 'zh'; } catch (e) { return 'zh'; } }
  function t(k) { var l = lang(); return (T[k] && (T[k][l] || T[k].zh)) || k; }
  var inFrame = self !== top;
  window.SKY = window.SKY || {};
  window.SKY.lang = lang;
  window.SKY.setLang = function (l) {
    try { localStorage.setItem(KEY, l); } catch (e) {}
    document.dispatchEvent(new CustomEvent('skylang', { detail: l }));
  };
  // 其他分頁或 iframe 改語言時同步
  addEventListener('storage', function (e) { if (e.key === KEY) document.dispatchEvent(new CustomEvent('skylang', { detail: e.newValue })); });


  // ── 0. 非 v2 頁（工具頁）的三語切換：[data-en] / [data-en-alt] / [data-en-title] / img[data-src-en|ja]，日文取 SKY_JA ──
  var HTML_LANG = { zh: 'zh-Hant-TW', en: 'en', ja: 'ja' };
  function ja(en) { var d = window.SKY_JA || {}; return Object.prototype.hasOwnProperty.call(d, en) ? d[en] : en; }
  window.SKY.tr = function (zh, en, jp) { var l = lang(); return l === 'en' ? en : l === 'ja' ? (jp || ja(en)) : zh; };
  var zhTitle = document.title;
  function applyI18n() {
    if (document.querySelector('.top .lang button[data-l]')) return; // v2.js 頁面由 v2.js 處理文字
    var l = lang(); document.documentElement.lang = HTML_LANG[l] || 'zh-Hant-TW';
    if (l === 'ja' && !document.getElementById('sk-jpf')) { var k = document.createElement('link'); k.id = 'sk-jpf'; k.rel = 'stylesheet'; k.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@600;900&display=swap'; document.head.appendChild(k); }
    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.dataset.zh === undefined) el.dataset.zh = el.innerHTML;
      el.innerHTML = l === 'zh' ? el.dataset.zh : l === 'en' ? el.dataset.en : (el.dataset.ja || ja(el.dataset.en));
    });
    document.querySelectorAll('[data-en-alt]').forEach(function (el) {
      if (el.dataset.zhAlt === undefined) el.dataset.zhAlt = el.alt;
      el.alt = l === 'zh' ? el.dataset.zhAlt : l === 'en' ? el.dataset.enAlt : ja(el.dataset.enAlt);
    });
    document.querySelectorAll('[data-en-title]').forEach(function (el) {
      if (el.dataset.zhTitle === undefined) el.dataset.zhTitle = el.title;
      el.title = l === 'zh' ? el.dataset.zhTitle : l === 'en' ? el.dataset.enTitle : ja(el.dataset.enTitle);
    });
    var te = document.querySelector('meta[name="title-en"]');
    if (te) document.title = l === 'zh' ? zhTitle : l === 'en' ? te.content : ja(te.content);
  }

  // ── 0b. 動態頁面翻譯器：以中文原文為鍵（window.SKY_DICT = {中文:[英文,日文]}；window.SKY_PAT = [[正規式, 英文, 日文]]）
  //     監看 DOM 變動，將文字節點與 title / aria-label / placeholder 依語言替換；切回中文即還原 ──
  // 共用介面標籤（aria-label／title）三語對照；各頁自己的 SKY_DICT 優先
  window.SKY_DICT = Object.assign({
    '主選單': ['Main menu', 'メインメニュー'], '關鍵數字': ['Key figures', '主要な数字'], '開啟纜車營運儀表板': ['Open the operations dashboard', '運行ダッシュボードを開く'],
    '看纜車如何運行': ['See how the cable car runs', 'ロープウェイの運行のしくみを見る'], '專案概要': ['Project summary', '事業概要'], '本頁分組': ['Sections on this page', 'このページの分類'],
    '效果圖庫：T4 新化林場站': ['Renderings: T4 Xinhua Forest Station', '完成予想図：T4 新化林場駅'], '效果圖庫：T1 天空步道': ['Renderings: T1 skywalk', '完成予想図：T1 スカイウォーク'],
    '效果圖庫：T2 湖濱旅館站': ['Renderings: T2 Lakeside Hotel Station', '完成予想図：T2 湖畔ホテル駅'], '效果圖庫：T1 鳥瞰': ['Renderings: T1 aerial view', '完成予想図：T1 鳥瞰'],
    '篩選': ['Filter', '絞り込み'], '效果圖檢視': ['Rendering viewer', '完成予想図ビューア'], '上一張': ['Previous image', '前の画像'], '下一張': ['Next image', '次の画像'],
    '關閉': ['Close', '閉じる'], '時刻': ['Time', '時刻'], '網站導覽': ['Site navigation', 'サイトナビ']
  }, window.SKY_DICT || {});
  var ORIG = new WeakMap(), ATTR = ['title', 'aria-label', 'placeholder', 'alt'], busy = false, mo = null;
  function dictTr(z, l) {
    var D = window.SKY_DICT || {}, k = z.trim(); if (!k) return null;
    var i = l === 'en' ? 0 : 1, lead = z.slice(0, z.indexOf(k)), tail = z.slice(z.indexOf(k) + k.length);
    if (D[k]) return lead + (D[k][i] || D[k][0]) + tail;
    var P = window.SKY_PAT || [];
    for (var j = 0; j < P.length; j++) { var m = k.match(P[j][0]); if (m) { var r = l === 'en' ? P[j][1] : (P[j][2] || P[j][1]); var o2 = typeof r === 'function' ? r(m, l) : k.replace(P[j][0], r); if (o2 != null) return lead + o2 + tail; } }
    var F = window.SKY_FRAG; if (F) { var o = k, hit = false; F.forEach(function (f) { if (o.indexOf(f[0]) >= 0) { o = o.split(f[0]).join(l === 'en' ? f[1] : (f[2] || f[1])); hit = true; } }); if (hit) return lead + o + tail; }
    return null;
  }
  function trText(n, l) {
    if (!ORIG.has(n)) { if (!/[一-鿿]/.test(n.nodeValue)) return; ORIG.set(n, n.nodeValue); }
    var z = ORIG.get(n), v = l === 'zh' ? z : (dictTr(z, l) || z);
    if (n.nodeValue !== v) n.nodeValue = v;
  }
  function trEl(el, l) {
    ATTR.forEach(function (a) {
      var key = 'skz_' + a.replace('-', '');
      if (el.hasAttribute(a)) {
        if (el.dataset[key] === undefined) { var v0 = el.getAttribute(a); if (!/[一-鿿]/.test(v0)) return; el.dataset[key] = v0; }
        var z = el.dataset[key], v = l === 'zh' ? z : (dictTr(z, l) || z); if (el.getAttribute(a) !== v) el.setAttribute(a, v);
      }
    });
  }
  function walk(root, l) {
    if (root.nodeType === 3) { trText(root, l); return; }
    if (root.nodeType !== 1 || root.closest && root.closest('script,style,#sk-nav,[data-en],[data-sk-skip]')) return;
    trEl(root, l);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: function (x) {
      if (x.nodeType === 1) return x.matches('script,style,#sk-nav,[data-en],[data-sk-skip]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      return NodeFilter.FILTER_ACCEPT; } });
    var x; while ((x = w.nextNode())) { if (x.nodeType === 3) trText(x, l); else trEl(x, l); }
  }
  function runDict() {
    if (!window.SKY_DICT) return;
    var l = lang(); busy = true; walk(document.body, l); if (mo) mo.takeRecords(); busy = false;
    var td = window.SKY_DICT[zhTitle]; if (td) document.title = l === 'zh' ? zhTitle : (l === 'en' ? td[0] : td[1] || td[0]);
    if (!mo) {
      mo = new MutationObserver(function (ms) {
        if (busy) return; var l2 = lang(); if (l2 === 'zh') { ms.forEach(function (m) { if (m.type === 'characterData') ORIG.delete(m.target); }); return; }
        busy = true;
        ms.forEach(function (m) {
          if (m.type === 'characterData') { ORIG.delete(m.target); trText(m.target, l2); }
          else if (m.type === 'attributes') { var el = m.target, k = 'skz_' + m.attributeName.replace('-', ''); delete el.dataset[k]; trEl(el, l2); }
          else m.addedNodes.forEach(function (n) { walk(n, l2); });
        });
        mo.takeRecords(); busy = false;
      });
      mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
    }
  }
  // 依語言換圖（所有頁面）：img[data-src-en] / [data-src-ja]
  function swapImg() {
    var l = lang();
    document.querySelectorAll('img[data-src-en],img[data-src-ja]').forEach(function (im) {
      if (im.dataset.srcZh === undefined) { im.dataset.srcZh = im.getAttribute('src'); im.dataset.setZh = im.getAttribute('srcset') || ''; }
      var u = l === 'zh' ? im.dataset.srcZh : (im.dataset['src' + (l === 'en' ? 'En' : 'Ja')] || im.dataset.srcEn || im.dataset.srcZh);
      if (im.getAttribute('src') !== u) {
        if (u === im.dataset.srcZh && im.dataset.setZh) im.setAttribute('srcset', im.dataset.setZh); else im.removeAttribute('srcset');
        im.src = u;
      }
    });
  }
  var css = document.createElement('style');
  css.textContent =
    '.sk-fsov{position:fixed;inset:0;z-index:2147483640;background:#0b1714;display:flex}' +
    '.sk-fsov iframe{border:0;width:100%;height:100%;background:#fff}' +
    '.sk-fsov .x{position:absolute;right:16px;top:16px;z-index:2;display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;border:0;background:rgba(15,32,27,.85);color:#fff;font:700 14px/1 "Noto Sans TC",sans-serif;cursor:pointer;opacity:.35;transition:opacity .2s}' +
    '.sk-fsov .x:hover,.sk-fsov .x:focus-visible{opacity:1}' +
    '.sk-tourbtn{display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border-radius:999px;border:1.5px solid rgba(255,255,255,.55);background:transparent;color:#fff;font:600 14px/1 "Noto Sans TC",sans-serif;cursor:pointer;white-space:nowrap}' +
    '.sk-tourbtn:hover{background:rgba(255,255,255,.12)}' +
    '.sk-tourbtn svg,.sk-hud svg,.sk-fsov svg,#sk-bar svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none}' +
    'html.sk-tour{scroll-snap-type:y proximity}' +
    'html.sk-tour .top,html.sk-tour #sk-nav,html.sk-tour #sk-bar{display:none!important}' +
    'html.sk-tour .sk-slide{scroll-snap-align:start;min-height:100vh;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center}' +
    'html.sk-tour .hero{min-height:100vh}' +
    '.sk-hud{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483641;display:none;align-items:center;gap:6px;padding:6px;border-radius:999px;background:rgba(15,32,27,.88);color:#fff;font:600 14px/1 "Noto Sans TC",sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);opacity:.8;transition:opacity .2s}' +
    '.sk-hud:hover,.sk-hud:focus-within{opacity:1}' +
    'html.sk-tour .sk-hud{display:inline-flex}' +
    '.sk-hud button{display:inline-flex;align-items:center;gap:7px;border:0;background:transparent;color:#fff;font:inherit;padding:10px 14px;border-radius:999px;cursor:pointer}' +
    '.sk-hud button:hover{background:rgba(255,255,255,.14)}' +
    '.sk-hud .n{padding:0 10px;font-family:Inter,sans-serif;letter-spacing:.04em;min-width:64px;text-align:center}' +
    '.sk-hud .on{background:#c8a064;color:#13221d}' +
    '#sk-bar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:22px;padding:0 28px;height:60px;background:#0f201b;color:#fff;font:500 14.5px/1 "Noto Sans TC",sans-serif}' +
    '#sk-bar a{color:#fff;text-decoration:none}#sk-bar a:hover{color:#c8a064}' +
    '#sk-bar .lg{display:flex;align-items:baseline;gap:10px;font-family:Inter,sans-serif;font-weight:700;letter-spacing:.18em;font-size:17px}' +
    '#sk-bar .lg small{font:500 13px "Noto Sans TC",sans-serif;letter-spacing:.02em;opacity:.8}' +
    '#sk-bar .bk{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.1)}' +
    '#sk-bar nav{display:flex;gap:20px;margin-left:auto}' +
    '#sk-bar nav a[aria-current]{color:#c8a064;font-weight:700}' +
    '#sk-bar .lang{display:flex;gap:2px;align-items:center}' +
    '#sk-bar .lang button{border:0;background:none;color:rgba(255,255,255,.65);font:600 13.5px "Noto Sans TC",sans-serif;padding:6px 8px;cursor:pointer;border-radius:6px}' +
    '#sk-bar .lang button[aria-pressed=true]{color:#fff;background:rgba(255,255,255,.14)}' +
    '#sk-bar .fsb{display:inline-flex;align-items:center;gap:6px;border:1.5px solid rgba(255,255,255,.5);background:none;color:#fff;border-radius:999px;padding:7px 12px;font:600 13.5px "Noto Sans TC",sans-serif;cursor:pointer}' +
    '@media print{.sk-hud,.sk-tourbtn,#sk-bar{display:none!important}}';
  document.head.appendChild(css);

  var IC = {
    fs: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'
  };
  function fsReq(el) { var f = el.requestFullscreen || el.webkitRequestFullscreen; return f ? f.call(el) : Promise.reject(); }
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function fsExit() { var f = document.exitFullscreen || document.webkitExitFullscreen; if (fsEl() && f) f.call(document); }

  // ── 1. 展示中心：任何 [data-fs] 鍵以全螢幕開啟該頁 ──
  function openFs(url) {
    var ov = document.createElement('div'); ov.className = 'sk-fsov';
    ov.innerHTML = '<button class="x" type="button">' + IC.x + '<span></span></button><iframe allow="fullscreen; autoplay" allowfullscreen></iframe>';
    ov.querySelector('.x span').textContent = t('close');
    ov.querySelector('iframe').src = url + (url.indexOf('?') < 0 ? '?' : '&') + 'fs=1';
    document.body.appendChild(ov);
    function done() { if (!fsEl()) { ov.remove(); document.removeEventListener('fullscreenchange', done); } }
    ov.querySelector('.x').onclick = function () { fsExit(); ov.remove(); };
    fsReq(ov).then(function () { document.addEventListener('fullscreenchange', done); }, function () {});
    ov.querySelector('iframe').focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fs]'); if (!b) return;
    e.preventDefault(); openFs(b.getAttribute('data-fs'));
  });

  // ── 2. 工具頁統一頁首（body[data-skbar]）──
  function bar() {
    if (inFrame || !document.body.hasAttribute('data-skbar')) return;
    var here = location.pathname, l = lang();
    var items = [['/#tech', 'tech'], ['/v2/hutoupi/', 'proj'], ['/media/', 'show'], ['/#news', 'news'], ['/about/', 'comp']];
    var b = document.getElementById('sk-bar') || document.createElement('div'); b.id = 'sk-bar';
    b.innerHTML = '<a class="lg" href="/">SKYTAXI<small></small></a><a class="bk" href="/media/">' + IC.l + '<span></span></a><nav aria-label="主選單"></nav>' +
      '<div class="lang" role="group" aria-label="Language"><button data-l="zh">中文</button><button data-l="en">EN</button><button data-l="ja">日本語</button></div>' +
      '<button class="fsb" type="button">' + IC.fs + '<span></span></button>';
    b.querySelector('.lg small').textContent = { zh: '雲天新能源科技', en: 'Skytaxi New Energy', ja: '雲天新能源科技' }[l];
    b.querySelector('.bk span').textContent = t('back');
    var bk = b.querySelector('.bk'); bk.title = t('backTo');
    bk.onclick = function (e) { var pv = null; try { pv = sessionStorage.getItem('sk-prev'); } catch (_) {} if (pv && pv !== location.href && history.length > 1) { e.preventDefault(); history.back(); } };
    var nav = b.querySelector('nav');
    items.forEach(function (it) { var a = document.createElement('a'); a.href = it[0]; a.textContent = t(it[1]); if (it[0] === '/media/' && here.indexOf('/media/') === 0) a.setAttribute('aria-current', 'page'); nav.appendChild(a); });
    b.querySelectorAll('.lang button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.l === l); x.onclick = function () { window.SKY.setLang(x.dataset.l); }; });
    b.querySelector('.fsb span').textContent = t('fs');
    b.querySelector('.fsb').onclick = function () { fsEl() ? fsExit() : fsReq(document.documentElement); };
    if (!b.parentNode) document.body.insertBefore(b, document.body.firstChild);
  }

  // ── 3. 整頁全螢幕導覽（有 .top 頁首的內容頁）──
  var slides = [], idx = 0, timer = null, hud;
  function collect() {
    slides = [].slice.call(document.querySelectorAll('main > section, body > section, main > div.sec'))
      .filter(function (s) { return s.offsetHeight > 120 && getComputedStyle(s).display !== 'none'; });
    slides.forEach(function (s) { s.classList.add('sk-slide'); });
  }
  function cur() {
    var y = scrollY + innerHeight * 0.35, k = 0;
    slides.forEach(function (s, i) { if (s.offsetTop <= y) k = i; }); return k;
  }
  function go(i) { idx = Math.max(0, Math.min(slides.length - 1, i)); slides[idx].scrollIntoView({ behavior: 'smooth', block: 'start' }); count(); }
  function step(d) {
    var i = cur(), s = slides[i];
    if (d > 0 && s && s.getBoundingClientRect().bottom > innerHeight + 40) { scrollBy({ top: innerHeight * 0.85, behavior: 'smooth' }); idx = i; count(); return; }
    if (d < 0 && s && s.getBoundingClientRect().top < -40) { scrollBy({ top: -innerHeight * 0.85, behavior: 'smooth' }); idx = i; count(); return; }
    go(i + d);
  }
  function count() { if (hud) hud.querySelector('.n').textContent = (idx + 1) + ' / ' + slides.length; }
  addEventListener('scroll', function () { if (document.documentElement.classList.contains('sk-tour')) { idx = cur(); count(); } }, { passive: true });
  function stopAuto() { clearInterval(timer); timer = null; if (hud) { var a = hud.querySelector('.au'); a.classList.remove('on'); a.innerHTML = IC.play + '<span>' + t('auto') + '</span>'; } }
  function startAuto() {
    timer = setInterval(function () { var i = cur(); if (i >= slides.length - 1 && slides[i].getBoundingClientRect().bottom <= innerHeight + 40) { stopAuto(); return; } step(1); }, 8000);
    var a = hud.querySelector('.au'); a.classList.add('on'); a.innerHTML = IC.pause + '<span>' + t('pause') + '</span>';
  }
  function tourOn() {
    collect(); if (!slides.length) return;
    document.documentElement.classList.add('sk-tour');
    if (!hud) {
      hud = document.createElement('div'); hud.className = 'sk-hud'; hud.setAttribute('role', 'toolbar');
      hud.innerHTML = '<button class="pv" type="button">' + IC.l + '<span></span></button><span class="n"></span><button class="nx" type="button"><span></span>' + IC.r + '</button>' +
        '<button class="au" type="button"></button><button class="ex" type="button">' + IC.x + '<span></span></button>';
      document.body.appendChild(hud);
      hud.querySelector('.pv').onclick = function (e) { e.stopPropagation(); stopAuto(); step(-1); };
      hud.querySelector('.nx').onclick = function (e) { e.stopPropagation(); stopAuto(); step(1); };
      hud.querySelector('.au').onclick = function (e) { e.stopPropagation(); timer ? stopAuto() : startAuto(); };
      hud.querySelector('.ex').onclick = function (e) { e.stopPropagation(); fsExit(); tourOff(); };
    }
    hud.querySelector('.pv span').textContent = t('prev'); hud.querySelector('.nx span').textContent = t('next'); hud.querySelector('.ex span').textContent = t('exit');
    stopAuto(); idx = cur(); go(idx);
  }
  function tourOff() { document.documentElement.classList.remove('sk-tour'); stopAuto(); }
  function tourBtn() {
    var tools = document.querySelector('.top .tools'); if (!tools || inFrame || tools.querySelector('.sk-tourbtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sk-tourbtn';
    b.innerHTML = IC.fs + '<span></span>'; b.querySelector('span').textContent = t('tour'); b.title = t('hint');
    b.onclick = function () { fsReq(document.documentElement).then(tourOn, tourOn); };
    tools.insertBefore(b, tools.firstChild);
  }
  document.addEventListener('fullscreenchange', function () { if (!fsEl() && document.documentElement.classList.contains('sk-tour')) tourOff(); });
  addEventListener('keydown', function (e) {
    if (!document.documentElement.classList.contains('sk-tour') || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].indexOf(k) >= 0) { e.preventDefault(); stopAuto(); step(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].indexOf(k) >= 0) { e.preventDefault(); stopAuto(); step(-1); }
    else if (k === 'Home') { e.preventDefault(); go(0); } else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
  });
  document.addEventListener('click', function (e) {
    if (!document.documentElement.classList.contains('sk-tour')) return;
    if (e.target.closest('a,button,input,select,textarea,video,iframe,summary,label,.sk-hud,[data-zoom]')) return;
    stopAuto(); step(e.clientX < innerWidth * 0.3 ? -1 : 1);
  });

  // 語言改變時更新本元件文字
  document.addEventListener('skylang', function () { applyI18n(); swapImg(); runDict(); bar(); var b = document.querySelector('.sk-tourbtn span'); if (b) b.textContent = t('tour'); });
  // 官網頁首的語言鍵也同步 sky-lang 事件
  document.addEventListener('click', function (e) { var b = e.target.closest('.top .lang button[data-l]'); if (b) setTimeout(function () { document.dispatchEvent(new CustomEvent('skylang', { detail: b.dataset.l })); }, 0); });

  function init() { applyI18n(); swapImg(); runDict(); bar(); tourBtn(); if (lang() !== 'zh') document.dispatchEvent(new CustomEvent('skylang', { detail: lang() })); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
