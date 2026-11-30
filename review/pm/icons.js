/* 專案管理頁 圖示系統（2026-12-01）
   線性圖示，24 格、1.75 線寬、currentColor；自動掛到導覽、標題與功能鈕，動態重繪後亦會補上。 */
(function () {
  var P = {
    dashboard: '<rect x="3" y="3" width="7.5" height="9" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="5.5" rx="1.5"/><rect x="13.5" y="11.5" width="7.5" height="9.5" rx="1.5"/><rect x="3" y="15" width="7.5" height="6" rx="1.5"/>',
    flow: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4.5a3 3 0 0 1 3 3V14"/><path d="M15.5 12l2 2 2-2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h5M10.5 17.5h6"/>',
    report: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 17.5v-3M12 17.5v-6M15 17.5v-2"/>',
    docs: '<path d="M9 3h6.5L20 7.5V17a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M15.5 3v4.5H20M4 7.5V19a2 2 0 0 0 2 2h9"/>',
    checklist: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M9 13l2 2 4-4"/>',
    todo: '<path d="M3.5 6.5l1.5 1.5 3-3M3.5 13.5l1.5 1.5 3-3M11 6.5h9.5M11 13.5h9.5M11 19.5h9.5M4.5 19.5h2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    org: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2.5a1.5 1.5 0 0 1 1.5-1.5h9a1.5 1.5 0 0 1 1.5 1.5V16"/>',
    cabin: '<rect x="5" y="4.5" width="14" height="9.5" rx="3"/><path d="M5 9h14M10 14v4.5M14 14v4.5M2.5 18.5h19M8 11.5h.01M16 11.5h.01"/>',
    layers: '<path d="M12 3l9 4.8-9 4.8-9-4.8z"/><path d="M3 12.2l9 4.8 9-4.8"/><path d="M3 16.4l9 4.6 9-4.6"/>',
    seal: '<circle cx="12" cy="9.5" r="6"/><path d="M9.3 9.5l1.9 1.9 3.6-3.6M8.6 14.5L7 21l5-2 5 2-1.6-6.5"/>',
    alert: '<path d="M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    printer: '<path d="M6.5 9V3.5h11V9"/><path d="M6.5 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1.5"/><rect x="6.5" y="13.5" width="11" height="7" rx="1"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15.5l-5-5L5 21"/>',
    home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9v12h13V9M10 21v-6h4v6"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.2h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    clear: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
    collapse: '<path d="M6 15l6-6 6 6"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9.5 10v10"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    reset: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v5h5"/>',
    chart: '<path d="M3 21h18M6 21V11M11 21V5M16 21v-7M20.5 21v-4"/>',
    pkg: '<path d="M21 7.8l-9-4.8-9 4.8 9 4.8z"/><path d="M3 7.8v8.4l9 4.8 9-4.8V7.8M12 12.6V21"/>',
    gantt: '<path d="M3 3v18h18"/><rect x="6.5" y="6" width="7" height="3" rx="1"/><rect x="10" y="11" width="8" height="3" rx="1"/><rect x="13.5" y="16" width="6" height="3" rx="1"/>',
    permit: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 14.5l2 2 4-4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.2a6.5 6.5 0 0 1 4 6.3"/>',
    book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/><path d="M8.5 7.5h7M8.5 11h5"/>',
    tree: '<rect x="9" y="2.5" width="6" height="4.5" rx="1"/><rect x="2.5" y="17" width="5" height="4.5" rx="1"/><rect x="9.5" y="17" width="5" height="4.5" rx="1"/><rect x="16.5" y="17" width="5" height="4.5" rx="1"/><path d="M12 7v10M5 17v-3.5h14V17"/>',
    download: '<path d="M12 3.5v11M7.5 10.5l4.5 4.5 4.5-4.5M4.5 20.5h15"/>',
    flag: '<path d="M5 21V3.5M5 4h12l-2.5 4.5L17 13H5"/>',
    week: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14.5h2M11 14.5h2M15 14.5h2"/>',
    month: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17.5h2M11 17.5h2"/>',
    focus: '<circle cx="12" cy="12" r="3"/><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/>',
    expand: '<path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6M3 12h18"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/>',
    diff: '<path d="M4 20V10M9 20V6M14 20v-8M19 20V4"/><path d="M2.5 13.5l5-4 5 3 8-7"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.3-2.4 3.8M12 17h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    map: '<path d="M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    kpi: '<path d="M4 20a8 8 0 1 1 16 0"/><path d="M12 20l4-6.5M8 13.5h.01M12 11h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
    list: '<path d="M8 6.5h12.5M8 12h12.5M8 17.5h12.5M3.5 6.5h.01M3.5 12h.01M3.5 17.5h.01"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'
  };
  function svg(n, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + P[n] + '</svg>';
  }
  window.PMICON = svg;

  var SEC = { overview: 'dashboard', process: 'flow', schedule: 'calendar', report: 'report', docs: 'docs', check: 'checklist',
    todos: 'todo', meetings: 'mail', raci: 'grid', org: 'org', cw: 'cabin', pmsys: 'layers', decisions: 'seal', risks: 'alert', news: 'globe' };
  var TAB = { viz: 'chart', sh: 'table', sch: 'flag', rk: 'alert', pk: 'pkg', phase: 'gantt', per: 'permit', ind: 'users',
    life: 'gantt', pmbok: 'book', wbs: 'tree', files: 'download' };
  var TXT = [
    [/^列印/, 'printer'], [/匯出/, 'download'], [/收合/, 'collapse'], [/明細表/, 'table'], [/地圖上看/, 'pin'], [/恢復預設/, 'reset'],
    [/^清除/, 'clear'], [/到待辦處理/, 'todo'], [/^看全部/, 'list'], [/週報/, 'week'], [/月報/, 'month'],
    [/^近程/, 'focus'], [/^全期/, 'expand'], [/^資料版/, 'database'], [/^形象版/, 'image'], [/^專案管理/, 'dashboard'],
    [/審查目錄/, 'folder'], [/公司首頁/, 'home']
  ];
  var HEAD = [
    [/本期完成/, 'check'], [/本期決策|^決策$/, 'seal'], [/計畫與實際差異/, 'diff'], [/逾期與阻礙/, 'alert'], [/需決策事項/, 'help'],
    [/下期重點/, 'target'], [/^文件$/, 'docs'], [/會議與來函/, 'mail'], [/^待辦$/, 'todo'], [/^風險$/, 'alert'], [/發包策略/, 'pkg'],
    [/產業/, 'users'], [/^說明$/, 'info'], [/KPI/, 'kpi'], [/流程與本案應用/, 'flow'], [/最低管理產出/, 'list'], [/本節重點/, 'star'],
    [/地圖/, 'map'], [/參與產業數|參與階段/, 'gantt'], [/工程包/, 'pkg'], [/採購包/, 'pkg'], [/關卡|Gate/, 'flag'], [/里程碑|控制階段/, 'flag'],
    [/任務編組/, 'users'], [/發包歸屬/, 'org'], [/參與方/, 'users']
  ];
  var VH = { 'CADENCE': 'calendar', 'CONTROL ACCOUNTS': 'grid', 'CONTROL PACKAGES': 'pkg', 'COVERAGE': 'chart', 'DEADLINES': 'flag',
    'DECISIONS': 'seal', 'DOCUMENTS': 'docs', 'DOWNLOADS': 'download', 'MASTER SCHEDULE': 'gantt', 'OWNERS': 'users',
    'PERFORMANCE DOMAINS': 'target', 'PMBOK 8TH EDITION': 'book', 'PROJECT HEALTH': 'kpi', 'RESPONSIBILITY': 'grid',
    'STAGE GATES': 'flag', 'SUBMISSION CHECK': 'checklist', 'TIMELINE': 'flow', 'WBS × INDUSTRY': 'tree', 'WORK PACKAGES': 'pkg' };
  var VK = { '待辦': 'todo', '政府程序': 'flow', '文件與圖說': 'docs', '送審檢查表': 'checklist', '風險': 'alert' };
  function txt(el) { return (el.textContent || '').trim(); }
  function pre(el, n, cls) {
    if (!n || el.getAttribute('data-ic')) return;
    el.setAttribute('data-ic', n);
    el.insertAdjacentHTML('afterbegin', svg(n, cls));
  }
  function byText(el, rules) {
    var t = txt(el);
    for (var i = 0; i < rules.length; i++) if (rules[i][0].test(t)) return rules[i][1];
    return null;
  }
  function run() {
    var q = function (s) { return document.querySelectorAll(s); };
    q('nav.sec a[href^="#"]').forEach(function (a) { pre(a, SEC[a.getAttribute('href').slice(1)]); });
    q('main section[id] > .wrap > h2, section[id] h2').forEach(function (h) {
      var s = h.closest('section[id]');
      if (s && !h.getAttribute('data-ic') && SEC[s.id]) {
        h.setAttribute('data-ic', SEC[s.id]);
        h.insertAdjacentHTML('afterbegin', '<span class="h2ic">' + svg(SEC[s.id]) + '</span>');
      }
    });
    q('.ver a, .ver span, #sk-home a').forEach(function (a) { pre(a, byText(a, TXT)); });
    q('#a3print').forEach(function (b) { pre(b, 'printer'); }); q('#brieflink').forEach(function (b) { pre(b, 'report'); });
    q('button[data-t]').forEach(function (b) { pre(b, TAB[b.getAttribute('data-t')]); });
    q('button[data-d], button[data-r="near"], button[data-r="all"], .btn, button.vclr, button.fn.more').forEach(function (b) { pre(b, byText(b, TXT)); });
    q('header.vh').forEach(function (hd) {
      var e = hd.querySelector('.veb'), h = hd.querySelector('h3');
      if (e && h) pre(h, VH[txt(e)], 'vhic');
    });
    q('.vk > .veb').forEach(function (e) { pre(e, VK[txt(e)], 'vkic'); });
    q('section h3, section h4').forEach(function (h) {
      if (h.closest('button') || h.closest('.vtip')) return;
      var n = byText(h, HEAD);
      if (n) pre(h, n, 'hic');
    });
  }
  var pend = false;
  function sched() { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; mo.disconnect(); run(); mo.observe(document.body, { childList: true, subtree: true }); }); }
  var mo = new MutationObserver(sched);
  function start() { run(); mo.observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
