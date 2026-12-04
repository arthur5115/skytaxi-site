/* Skytaxi 官網共用：全螢幕播放（展示中心）、整頁全螢幕導覽、工具頁統一頁首、語言同步 */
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
    back: { zh: '展示中心', en: 'Showroom', ja: 'ショールーム' },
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
  document.addEventListener('skylang', function () { bar(); var b = document.querySelector('.sk-tourbtn span'); if (b) b.textContent = t('tour'); });
  // 官網頁首的語言鍵也同步 sky-lang 事件
  document.addEventListener('click', function (e) { var b = e.target.closest('.top .lang button[data-l]'); if (b) setTimeout(function () { document.dispatchEvent(new CustomEvent('skylang', { detail: b.dataset.l })); }, 0); });

  function init() { bar(); tourBtn(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
