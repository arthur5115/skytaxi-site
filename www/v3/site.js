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
    proj: { zh: '虎頭埤專案', en: 'Hutoupi project', ja: '虎頭埤プロジェクト' },
    show: { zh: '展示中心', en: 'Showroom', ja: 'ショールーム' },
    news: { zh: '新聞', en: 'News', ja: 'ニュース' },
    comp: { zh: '公司', en: 'Company', ja: '会社情報' },
    fs: { zh: '全螢幕', en: 'Full screen', ja: '全画面' },
    green: { zh: '永續', en: 'Sustainability', ja: 'サステナビリティ' },
    cta: { zh: '洽詢合作', en: 'Contact us', ja: 'お問い合わせ' }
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
    'html.sk-tour .top,html.sk-tour #sk-nav,html.sk-tour #sk-bar,html.sk-tour #sk-ft{display:none!important}' +
    'html.sk-tour .sk-slide{scroll-snap-align:start;min-height:100vh;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center}' +
    'html.sk-tour .hero{min-height:100vh}' +
    '.sk-hud{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483641;display:none;align-items:center;gap:6px;padding:6px;border-radius:999px;background:rgba(15,32,27,.88);color:#fff;font:600 14px/1 "Noto Sans TC",sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);opacity:.8;transition:opacity .2s}' +
    '.sk-hud:hover,.sk-hud:focus-within{opacity:1}' +
    'html.sk-tour .sk-hud{display:inline-flex}' +
    '.sk-hud button{display:inline-flex;align-items:center;gap:7px;border:0;background:transparent;color:#fff;font:inherit;padding:10px 14px;border-radius:999px;cursor:pointer}' +
    '.sk-hud button:hover{background:rgba(255,255,255,.14)}' +
    '.sk-hud .n{padding:0 10px;font-family:Inter,sans-serif;letter-spacing:.04em;min-width:64px;text-align:center}' +
    '.sk-hud .on{background:#c8a064;color:#13221d}' +
    '#sk-bar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:26px;padding:0 clamp(32px,3.4vw,56px);height:72px;background:#141c1f;color:#e9eeec;font:400 14.5px/1 Jost,"Noto Sans TC","Noto Sans JP",sans-serif;border-bottom:1px solid rgba(233,238,236,.12)}' +
    '#sk-bar a{color:inherit;text-decoration:none}#sk-bar a,#sk-bar button{white-space:nowrap}' +
    'html[lang=en] #sk-bar .lg small,html[lang=ja] #sk-bar .lg small{display:none}html[lang=ja] #sk-bar nav{gap:20px}' +
    '#sk-bar .lg{display:flex;align-items:baseline;gap:14px;white-space:nowrap}' +
    '#sk-bar .lg b{font:400 20px/1 Jost,sans-serif;letter-spacing:.28em}' +
    '#sk-bar .lg small{font-size:13.5px;color:#aab6b4;letter-spacing:.08em}' +
    '#sk-bar .bk{display:inline-flex;align-items:center;gap:6px;color:#aab6b4;padding:6px 0;transition:color .2s}#sk-bar .bk:hover{color:#e9eeec}' +
    '#sk-bar .rule{flex:1;height:1px;background:rgba(233,238,236,.16);min-width:32px}' +
    '#sk-bar nav{display:flex;gap:24px;letter-spacing:.06em}' +
    '#sk-bar nav a{position:relative;color:#aab6b4;padding:6px 0;transition:color .2s}' +
    '#sk-bar nav a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:#c9a66b;transform:scaleX(0);transform-origin:left;transition:transform .3s}' +
    '#sk-bar nav a:hover,#sk-bar nav a[aria-current]{color:#e9eeec}#sk-bar nav a:hover::after,#sk-bar nav a[aria-current]::after{transform:scaleX(1)}' +
    '#sk-bar .lang{display:flex;gap:2px;align-items:center;border-left:1px solid rgba(233,238,236,.16);padding-left:18px}' +
    '#sk-bar .lang button{border:0;background:none;color:#7f8d8c;font:400 13.5px Jost,"Noto Sans TC","Noto Sans JP",sans-serif;padding:6px 8px;cursor:pointer;letter-spacing:.04em;transition:color .2s}' +
    '#sk-bar .lang button:hover{color:#e9eeec}#sk-bar .lang button[aria-pressed=true]{color:#e9eeec;box-shadow:inset 0 -1px 0 #c9a66b}' +
    '#sk-bar .fsb{display:inline-flex;align-items:center;gap:7px;border:1px solid rgba(233,238,236,.35);background:none;color:#e9eeec;padding:8px 14px;font:400 13.5px Jost,"Noto Sans TC",sans-serif;letter-spacing:.06em;cursor:pointer;transition:border-color .2s,color .2s}' +
    '#sk-bar .fsb:hover{border-color:#c9a66b;color:#c9a66b}' +
    '#sk-bar .cta{border:1px solid rgba(201,166,107,.7);color:#c9a66b;padding:8px 16px;font-size:13.5px;letter-spacing:.08em;white-space:nowrap;transition:background .2s,color .2s}#sk-bar .cta:hover{background:#c9a66b;color:#141c1f}' +
    '#sk-old{position:fixed;inset:0 0 auto 0;z-index:60;height:36px;display:flex;align-items:center;justify-content:center;gap:14px;background:#141c1f;color:#aab6b4;font:400 13.5px/1 Jost,"Noto Sans TC","Noto Sans JP",sans-serif;letter-spacing:.04em;border-bottom:1px solid rgba(201,166,107,.35)}' +
    '#sk-old a{color:#c9a66b;text-decoration:none;border-bottom:1px solid transparent;transition:border-color .2s}#sk-old a:hover{border-bottom-color:#c9a66b}' +
    'html.sk-old .top{top:36px!important}html.sk-old body{scroll-padding-top:36px}html.sk-tour #sk-old{display:none!important}' +
    '#sk-ft{background:#141c1f;color:#aab6b4;font:400 14px/1.6 Jost,"Noto Sans TC","Noto Sans JP",sans-serif;padding:56px clamp(32px,3.4vw,56px) 84px;display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:44px;border-top:1px solid rgba(233,238,236,.12)}' +
    '#sk-ft a{color:inherit;text-decoration:none;transition:color .2s}#sk-ft a:hover{color:#e9eeec}' +
    '#sk-ft h4{font:400 12.5px/1 Jost,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#7f8d8c;margin:0 0 16px}' +
    '#sk-ft ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}' +
    '#sk-ft .co b{display:block;font:400 19px/1 Jost,sans-serif;letter-spacing:.28em;color:#e9eeec;margin-bottom:14px}#sk-ft .co p{margin:0 0 6px}' +
    '#sk-ft .legal{grid-column:1/-1;display:flex;justify-content:space-between;gap:24px;border-top:1px solid rgba(233,238,236,.16);padding-top:20px;font-size:12.5px;color:#7f8d8c}' +
    '@media print{.sk-hud,.sk-tourbtn,#sk-bar,#sk-ft{display:none!important}}';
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
  // 網站根目錄（由本檔位置推得，離線預覽也適用）；新版（v4）前綴：正式切換後改為 ''
  var ROOT = (function () { var c = document.currentScript || document.querySelector('script[src*="v3/site.js"]'); var u = c ? c.src : ''; return u ? u.replace(/v3\/site\.js.*$/, '') : '/'; })();
  var V4P = '';  // 2026-12-05 已切換：新版在主網址，舊版在 /v3/
  // 預覽包未收錄的頁面改連正式網站（由打包程式設定 window.SKY_OFF）
  function href(p) { var off = window.SKY_OFF; if (off && off.indexOf(p) >= 0) return 'https://www.skytaxi.com.tw' + p; var q = p.replace(/^\//, ''); if (window.SKY_IDX) q = q.replace(/(^|\/)(#|$)/, '$1index.html$2'); return ROOT + q; }
  var FT = [
    ['explore', [['/#tech', '技術', 'Technology', '技術'], ['/projects/hutoupi/', '虎頭埤纜車', 'Hutoupi Cable Car', '虎頭埤ロープウェイ'], ['/#green', '永續', 'Sustainability', 'サステナビリティ'], ['/#news', '新聞', 'News', 'ニュース'], ['=/hutoupi/', '遊客版纜車網站', 'Visitor site', '観光客向けサイト']]],
    ['show', [['/media/', '展示中心總覽', 'Showroom overview', 'ショールーム一覧'], ['=/films/', '宣傳影片', 'Films', 'プロモーション映像'], ['=/build/', '四站組裝動畫', 'Station assembly films', '4駅の組立アニメーション'], ['=/sim/3d/', '三維營運模擬', '3D operations', '3D運行シミュレーション'], ['=/ops/board/', '營運動態看板', 'Live operations board', '運行ダッシュボード'], ['=/design-system/', '設計整合系統', 'Design integration system', '設計統合システム']]],
    ['comp', [['/about/', '公司介紹', 'About us', '会社紹介'], ['/about/#history', '發展沿革', 'History', '沿革'], ['/about/#partners', '合作夥伴與意願書', 'Partners and letter of intent', 'パートナーと意向書']]]
  ];
  function L3(a, l) { return l === 'en' ? a[1] : l === 'ja' ? a[2] : a[0]; }
  function u4(h) { return h.charAt(0) === '=' ? href(h.slice(1)) : href((V4P ? '/' + V4P : '') + h); }
  function bar() {
    if (inFrame || !document.body.hasAttribute('data-skbar')) return;
    if (!document.getElementById('sk-font')) { var fl = document.createElement('link'); fl.id = 'sk-font'; fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Jost:wght@300;400&display=swap'; document.head.appendChild(fl); }
    var here = location.pathname, l = lang();
    var items = [['/#tech', 'tech'], ['/projects/hutoupi/', 'proj'], ['/media/', 'show'], ['/#green', 'green'], ['/about/', 'comp']];
    var b = document.getElementById('sk-bar') || document.createElement('header'); b.id = 'sk-bar'; b.setAttribute('data-sk-skip', '');
    b.innerHTML = '<a class="lg" href="' + u4('/') + '"><b>SKYTAXI</b><small></small></a><a class="bk" href="' + u4('/media/') + '">' + IC.l + '<span></span></a><span class="rule" aria-hidden="true"></span><nav aria-label="主選單"></nav>' +
      '<div class="lang" role="group" aria-label="Language"><button type="button" data-l="zh" lang="zh-Hant">中文</button><button type="button" data-l="en" lang="en">EN</button><button type="button" data-l="ja" lang="ja">日本語</button></div>' +
      '<button class="fsb" type="button">' + IC.fs + '<span></span></button><a class="cta" href="' + u4('/#contact') + '"></a>';
    b.querySelector('.lg small').textContent = { zh: '雲天新能源科技', en: 'Skytaxi New Energy', ja: '雲天新能源科技' }[l];
    b.querySelector('.bk span').textContent = t('back');
    b.querySelector('.cta').textContent = t('cta');
    var bk = b.querySelector('.bk'); bk.title = t('backTo');
    bk.onclick = function (e) { var pv = null; try { pv = sessionStorage.getItem('sk-prev'); } catch (_) {} if (pv && pv !== location.href && history.length > 1) { e.preventDefault(); history.back(); } };
    var nav = b.querySelector('nav');
    items.forEach(function (it) { var a = document.createElement('a'); a.href = u4(it[0]); a.textContent = t(it[1]); if (it[1] === 'show') a.setAttribute('aria-current', 'page'); nav.appendChild(a); });
    b.querySelectorAll('.lang button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.l === l); x.onclick = function () { window.SKY.setLang(x.dataset.l); }; });
    b.querySelector('.fsb span').textContent = t('fs');
    b.querySelector('.fsb').onclick = function () { fsEl() ? fsExit() : fsReq(document.documentElement); };
    if (!b.parentNode) document.body.insertBefore(b, document.body.firstChild);
    if (document.body.hasAttribute('data-noft')) return;
    var f = document.getElementById('sk-ft') || document.createElement('footer'); f.id = 'sk-ft'; f.setAttribute('data-sk-skip', '');
    var H = { explore: ['探索', 'Explore', '探索'], show: ['展示中心', 'Showroom', 'ショールーム'], comp: ['公司', 'Company', '会社情報'] };
    var h = '<div class="co"><b>SKYTAXI</b><p>' + L3(['雲天新能源科技股份有限公司', 'SKYTAXI Limited Liability Company', '雲天新能源科技股份有限公司'], l) + '</p><p>' +
      L3(['814 高雄市仁武區仁勇東巷 80 號<br>統一編號 24983781', 'No. 80, Renyong E. Ln., Renwu Dist., Kaohsiung City 814<br>Tax ID 24983781', '〒814 高雄市仁武区仁勇東巷80号<br>統一編號 24983781'], l) + '</p></div>';
    FT.forEach(function (g) { h += '<div><h4>' + L3(H[g[0]], l) + '</h4><ul>' + g[1].map(function (x) { return '<li><a href="' + u4(x[0]) + '">' + L3(x.slice(1), l) + '</a></li>'; }).join('') + '</ul></div>'; });
    h += '<div class="legal"><span>' + L3(['車輛與測試中心實拍照片：uSky Transport（UST Inc.），經授權使用。', 'Vehicle and test-centre photographs: uSky Transport (UST Inc.), used with permission.', '車両と試験センターの写真：uSky Transport（UST Inc.）、許諾を得て使用。'], l) +
      '</span><span>' + L3(['© 2026 Skytaxi. 效果圖為規劃示意，以核定設計為準。', '© 2026 Skytaxi. Renderings are for planning illustration; the approved design governs.', '© 2026 Skytaxi. 完成予想図は計画段階のイメージであり、承認された設計が優先します。'], l) + '</span></div>';
    f.innerHTML = h; f.setAttribute('translate', 'no');
    if (!f.parentNode) document.body.appendChild(f);
  }

  // 舊版頁面：頂端提示「前往新版」（新舊版共存期間）
  function oldBar() {
    if (inFrame || !/\/v3\/(?:[a-z]+\/)?(?:index\.html)?$/.test(location.pathname) || document.querySelector('header.hd')) return;
    var l = lang(), b = document.getElementById('sk-old') || document.createElement('div'); b.id = 'sk-old'; b.setAttribute('data-sk-skip', '');
    var m = location.pathname.match(/\/v3\/([a-z]+)\//), sec = m && m[1] ? m[1] : '';
    var nu = window.SKY_NEW || href(sec === 'hutoupi' ? '/projects/hutoupi/' : sec ? '/' + sec + '/' : '/');
    b.innerHTML = '<span></span><a></a>';
    b.querySelector('span').textContent = L3(['這是舊版網站', 'You are viewing the previous site', '旧サイトを表示しています'], l);
    var a = b.querySelector('a'); a.href = nu; a.textContent = L3(['前往新版網站 →', 'Go to the new site →', '新しいサイトへ →'], l); if (window.SKY_NEW) a.target = '_top';
    if (!b.parentNode) document.body.insertBefore(b, document.body.firstChild);
    document.documentElement.classList.add('sk-old');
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
  document.addEventListener('skylang', function () { applyI18n(); swapImg(); runDict(); bar(); oldBar(); var b = document.querySelector('.sk-tourbtn span'); if (b) b.textContent = t('tour'); });
  // 官網頁首的語言鍵也同步 sky-lang 事件
  document.addEventListener('click', function (e) { var b = e.target.closest('.top .lang button[data-l]'); if (b) setTimeout(function () { document.dispatchEvent(new CustomEvent('skylang', { detail: b.dataset.l })); }, 0); });


  // ── 5. 看圖：點圖放大、再點縮小（2026-12-06）
  // 一般頁：點圖開全螢幕檢視；照片再點即關閉；圖說類（body[data-zoom=detail] 或 img[data-zoom=detail]）再點放大到原尺寸、可拖曳，再點縮回。
  // 既有檢視器（效果圖庫 #lb、設計整合系統 dialog）內的圖：直接點圖放大到點擊位置、再點縮回。
  var ZT = {
    photo: { zh: '點圖或按 Esc 關閉', en: 'Click the image or press Esc to close', ja: '画像をクリック、または Esc で閉じる' },
    inplace: { zh: '點圖放大細部，可拖曳；再點縮回', en: 'Click to zoom in and drag; click again to fit', ja: 'クリックで拡大・ドラッグで移動、再クリックで全体表示' },
    detail: { zh: '點圖放大、可拖曳，再點縮回；Esc 關閉', en: 'Click to zoom in and drag; click again to fit · Esc to close', ja: 'クリックで拡大・ドラッグで移動、再クリックで全体表示　Esc で閉じる' },
    close: { zh: '關閉', en: 'Close', ja: '閉じる' }, prev: { zh: '上一張', en: 'Previous', ja: '前へ' }, next: { zh: '下一張', en: 'Next', ja: '次へ' }
  };
  var zcss = document.createElement('style'); zcss.textContent = (
    '.sk-zi{cursor:zoom-in}' +
    '#sk-zv{position:fixed;inset:0;z-index:2147483645;background:#0c1113;display:none;align-items:center;justify-content:center;overflow:hidden}' +
    '#sk-zv.on{display:flex}#sk-zv .st{position:absolute;inset:56px 72px 52px;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '#sk-zv img{width:auto;height:auto;max-width:100%;max-height:100%;margin:0;border-radius:0;box-shadow:0 12px 40px rgba(0,0,0,.45);object-fit:contain;user-select:none;-webkit-user-drag:none;cursor:zoom-out}' +
    '#sk-zv.dt img{cursor:zoom-in}#sk-zv.dt img.zm{cursor:grab}#sk-zv.dt img.zm.dg{cursor:grabbing}' +
    '#sk-zv .x{position:absolute;top:14px;right:18px;border:1px solid rgba(233,238,236,.35);background:none;color:#e9eeec;font:400 13.5px Jost,"Noto Sans TC","Noto Sans JP",sans-serif;padding:7px 14px;cursor:pointer;letter-spacing:.06em}' +
    '#sk-zv .x:hover{border-color:#c9a66b;color:#c9a66b}' +
    '#sk-zv .nv{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:64px;border:0;background:none;color:#aab6b4;font-size:30px;cursor:pointer}#sk-zv .nv:hover{color:#e9eeec}#sk-zv .pv{left:14px}#sk-zv .nx{right:14px}' +
    '#sk-zv .ht{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#7f8d8c;font:400 13px Jost,"Noto Sans TC","Noto Sans JP",sans-serif;letter-spacing:.06em}' +
    '#sk-zv .ct{position:absolute;top:20px;left:24px;color:#7f8d8c;font:400 13px Jost,sans-serif;letter-spacing:.1em}' +
    '.sk-zp{overflow:hidden!important}img.sk-zin{cursor:zoom-in}img.sk-zin.zm{cursor:grab}img.sk-zin.zm.dg{cursor:grabbing}' +
    'html.sk-zopen{overflow:hidden}html.sk-zopen #sk-nav,html.sk-zopen #sk-home{display:none!important}'
  ); document.head.appendChild(zcss);
  // 圖內放大：以點擊位置為中心放大到原尺寸（至少兩倍），拖曳平移，再點縮回
  function zoomable(img) {
    if (img._skz) return; img._skz = 1;
    var z = 0, s = 1, tx = 0, ty = 0, down = null, moved = false;
    function apply() { img.style.transformOrigin = '0 0'; img.style.transform = z ? 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')' : ''; img.classList.toggle('zm', !!z); if (img.parentNode) img.parentNode.classList.toggle('sk-zp', !!z); }
    img._skzReset = function () { z = 0; tx = ty = 0; apply(); };
    img.addEventListener('load', function () { img._skzReset(); });
    img.addEventListener('dragstart', function (e) { e.preventDefault(); });
    img.addEventListener('mousedown', function (e) { if (e.button || (img._skzGate && !img._skzGate())) return; down = { x: e.clientX, y: e.clientY, tx: tx, ty: ty }; moved = false; if (z) { e.stopPropagation(); e.preventDefault(); img.classList.add('dg'); } }, true);
    addEventListener('mousemove', function (e) { if (!down || !z) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; tx = down.tx + dx; ty = down.ty + dy; apply(); });
    addEventListener('mouseup', function () { if (down) { img.classList.remove('dg'); setTimeout(function () { down = null; }, 0); } });
    function zoomAt(cx, cy) {
      var r = img.getBoundingClientRect(), nw = img.naturalWidth || r.width;
      // object-fit:contain 時以實際顯示的圖面計算倍率
      var ar = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : r.width / r.height;
      var vw = Math.min(r.width, r.height * ar);
      s = Math.max(2, nw / vw); if (s > 6) s = 6;
      var px = cx - r.left, py = cy - r.top;
      tx = px - px * s; ty = py - py * s; z = 1; apply();
    }
    img._skzToggle = function () { if (z) { img._skzReset(); return false; } var r = img.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2); return true; };
    img._skzOn = function () { return !!z; };
    img.addEventListener('click', function (e) {
      if (img._skzGate && !img._skzGate()) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (moved) { moved = false; return; }
      if (z) { img._skzReset(); } else zoomAt(e.clientX, e.clientY);
      if (img._skzAfter) img._skzAfter(!!z);
    }, true);
  }
  var zv = null, zlist = [], zi = 0, zdetail = false;
  function zviewer() {
    if (zv) return zv;
    zv = document.createElement('div'); zv.id = 'sk-zv'; zv.setAttribute('role', 'dialog'); zv.setAttribute('aria-modal', 'true'); zv.setAttribute('data-sk-skip', '');
    zv.innerHTML = '<div class="st"><img alt=""></div><span class="ct"></span><button type="button" class="x"></button><button type="button" class="nv pv">‹</button><button type="button" class="nv nx">›</button><div class="ht"></div>';
    document.body.appendChild(zv);
    var im = zv.querySelector('img');
    im.addEventListener('click', function (e) { if (!zdetail) { e.stopPropagation(); zclose(); } });
    im._skzGate = function () { return zdetail; }; zoomable(im);
    zv.addEventListener('click', function (e) { if (e.target === zv || e.target.classList.contains('st')) zclose(); });
    zv.querySelector('.x').onclick = zclose;
    zv.querySelector('.pv').onclick = function (e) { e.stopPropagation(); zstep(-1); };
    zv.querySelector('.nx').onclick = function (e) { e.stopPropagation(); zstep(1); };
    return zv;
  }
  function zlabels() {
    if (!zv) return; var l = lang();
    zv.querySelector('.x').textContent = ZT.close[l] + ' ×'; zv.querySelector('.pv').setAttribute('aria-label', ZT.prev[l]); zv.querySelector('.nx').setAttribute('aria-label', ZT.next[l]);
    zv.querySelector('.ht').textContent = (zdetail ? ZT.detail : ZT.photo)[l];
  }
  function zshow() {
    var src = zlist[zi], im = zv.querySelector('img');
    im.src = src.currentSrc || src.src; im.alt = src.alt || '';
    zdetail = document.body.getAttribute('data-zoom') === 'detail' || src.getAttribute('data-zoom') === 'detail';
    zv.classList.toggle('dt', zdetail); im.classList.toggle('sk-zin', zdetail); if (im._skzReset) im._skzReset();
    var many = zlist.length > 1; zv.querySelector('.pv').style.display = zv.querySelector('.nx').style.display = many ? '' : 'none';
    zv.querySelector('.ct').textContent = many ? (zi + 1) + ' / ' + zlist.length : '';
    zlabels();
  }
  function zopen(list, i) { zviewer(); zlist = list; zi = i; zshow(); zv.classList.add('on'); document.documentElement.classList.add('sk-zopen'); zv.querySelector('.x').focus(); }
  function zclose() { if (!zv) return; zv.classList.remove('on'); document.documentElement.classList.remove('sk-zopen'); var im = zv.querySelector('img'); if (im._skzReset) im._skzReset(); im.removeAttribute('src'); if (zlist[zi] && zlist[zi].focus) try { zlist[zi].focus({ preventScroll: true }); } catch (_) {} }
  function zstep(k) { zi = (zi + k + zlist.length) % zlist.length; zshow(); }
  addEventListener('keydown', function (e) {
    if (!zv || !zv.classList.contains('on')) return;
    if (e.key === 'Escape') { e.preventDefault(); zclose(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); zstep(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); zstep(1); }
  }, true);
  function zok(img) {
    if (!img.closest('main,section,article,figure,.wrap')) return false;
    if (img.closest('a,button,label,header,footer,nav,dialog,#sk-bar,#sk-ft,#sk-nav,#sk-zv,#lb,.hero,.hd,.ft,.top,[data-nozoom]')) return false;
    var r = img.getBoundingClientRect(); if (r.width < 200 || r.height < 120) return false;
    var nw = img.naturalWidth || 0; return !nw || nw >= 400 || /\.svg(\?|$)/i.test(img.currentSrc || img.src);
  }
  function zcands() { return [].slice.call(document.querySelectorAll('main img, section img, article img, figure img, .wrap img')).filter(function (x, i, a) { return a.indexOf(x) === i && zok(x); }); }
  function zinit() {
    if (inFrame || document.body.hasAttribute('data-nozoom')) return;
    var page = !document.body.hasAttribute('data-skbar') || document.body.hasAttribute('data-zoom');
    if (page) {
      var mark = function () { zcands().forEach(function (im) { im.classList.add('sk-zi'); }); };
      mark(); addEventListener('load', mark);
      // 圖上若疊有漸層或文字層，點擊會落在上層：以點擊位置找出下方的圖
      var under = function (e) {
        var t = e.target; if (!t || !t.closest || t.closest('#sk-zv,a,button,input,select,textarea,label,summary,video,iframe,[data-nozoom]')) return null;
        if (t.tagName === 'IMG') return zok(t) ? t : null;
        var hits = document.elementsFromPoint(e.clientX, e.clientY);
        for (var i = 0; i < hits.length && i < 6; i++) { var h = hits[i]; if (h.tagName === 'IMG') return zok(h) ? h : null; if (h === document.body || /^(MAIN|SECTION|ARTICLE)$/.test(h.tagName)) return null; }
        return null;
      };
      document.addEventListener('mouseover', function (e) { var t = e.target; if (t.classList && !t.classList.contains('sk-zi') && under(e)) t.classList.add('sk-zi'); });
      document.addEventListener('click', function (e) {
        if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
        var im = under(e); if (!im) return;
        if (document.documentElement.classList.contains('sk-tour') || !zok(im)) return;
        e.preventDefault(); e.stopPropagation();
        var list = zcands(); var i = list.indexOf(im); if (i < 0) { list = [im]; i = 0; }
        zopen(list, i);
      }, true);
    }
    // 既有檢視器內的圖（設計整合系統 dialog、效果圖庫 #lb）：圖內放大
    var hook = function () { [].slice.call(document.querySelectorAll('dialog img, #lb img')).forEach(function (im) { if (im.closest('#sk-zv')) return; im.classList.add('sk-zin'); im.title = ZT.inplace[lang()]; zoomable(im); }); };
    hook(); new MutationObserver(hook).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('skylang', function () { zlabels(); [].slice.call(document.querySelectorAll('img.sk-zin')).forEach(function (im) { if (!im.closest('#sk-zv')) im.title = ZT.inplace[lang()]; }); });
  }

  function init() { applyI18n(); swapImg(); runDict(); bar(); oldBar(); tourBtn(); zinit(); if (lang() !== 'zh') document.dispatchEvent(new CustomEvent('skylang', { detail: lang() })); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
