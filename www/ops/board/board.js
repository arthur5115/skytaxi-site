/* 虎頭埤纜車 營運看板：點陣具象動態版。資料取自 ../engine.js 派車模擬（與分析版儀表板同一引擎、同一亂數種子）。 */
(function () {
"use strict";
const E = window.OpsEngine; if (!E) return;
const PROF = [[-90,-84.1,-32.0,32.5,52.6,0],[-80,-74.8,-28.4,32.5,52.6,0],[-70,-65.4,-24.9,32.5,52.6,0],[-60,-56.1,-21.3,32.5,52.6,0],[-50,-46.7,-17.8,32.5,52.6,0],[-40,-37.4,-14.2,32.5,52.6,0],[-30,-28.0,-10.7,32.5,52.6,0],[-20,-18.7,-7.1,32.5,52.6,0],[-10,-9.3,-3.6,32.5,52.6,0],[0,0.0,0.0,32.5,52.6,0],[10,9.3,3.6,32.7,52.46,0],[20,18.7,7.1,33.1,52.3,0],[30,28.0,10.7,34.4,52.15,0],[40,37.4,14.2,35.4,52.04,0],[50,46.7,17.8,36.0,51.94,0],[60,56.1,21.3,37.1,51.87,0],[70,65.4,24.9,38.7,51.83,0],[80,74.8,28.4,37.4,51.81,1],[90,84.1,32.0,37.4,51.81,1],[100,93.5,35.5,37.4,51.84,1],[110,102.8,39.1,37.4,51.89,1],[120,112.2,42.6,36.8,51.97,1],[130,121.5,46.2,37.4,52.07,1],[140,130.9,49.7,37.4,52.19,1],[150,140.2,53.3,37.4,52.34,1],[160,149.6,56.8,36.2,52.51,1],[170,158.9,60.4,36.1,52.71,1],[180,168.3,63.9,36.1,52.93,1],[190,177.6,67.5,36.2,53.17,1],[200,187.0,71.0,36.3,53.44,1],[210,196.3,74.6,36.5,53.74,1],[220,205.7,78.1,36.7,54.06,1],[230,215.0,81.7,37.0,54.4,1],[240,224.4,85.2,37.3,54.76,1],[250,233.7,88.8,37.4,55.16,1],[260,243.0,92.3,37.4,55.57,1],[270,252.4,95.9,37.4,56.01,1],[280,261.7,99.4,37.4,56.47,1],[290,271.1,103.0,37.4,56.96,1],[300,280.4,106.6,37.4,57.47,1],[310,289.8,110.1,37.4,58.01,1],[320,299.1,113.7,37.4,58.57,1],[330,308.5,117.2,37.4,59.15,1],[340,317.8,120.8,37.4,59.76,1],[350,327.2,124.3,48.3,60.39,0],[360,336.5,127.9,49.2,61.05,0],[370,345.9,131.4,49.1,61.73,0],[380,355.2,135.0,48.8,62.44,0],[390,364.6,138.5,48.2,63.17,0],[400,373.9,142.1,47.4,63.92,0],[410,383.3,145.6,46.7,64.7,0],[420,392.6,149.2,46.1,65.5,0],[430,402.0,152.7,45.4,66.33,0],[440,411.3,156.3,44.3,67.18,0],[450,420.7,159.8,43.0,67.57,0],[460,430.0,163.4,42.4,67.26,0],[470,439.4,166.9,41.5,66.98,0],[480,448.7,170.5,41.1,66.72,0],[490,458.1,174.0,40.4,66.48,0],[500,467.4,177.6,37.3,66.27,1],[510,476.7,181.1,37.3,66.09,1],[520,486.1,184.7,37.2,65.92,1],[530,495.4,188.2,36.8,65.78,1],[540,504.8,191.8,37.1,65.67,1],[550,514.1,195.3,37.4,65.58,1],[560,523.5,198.9,37.4,65.52,1],[570,532.8,202.4,37.4,65.47,1],[580,542.2,206.0,37.4,65.46,1],[590,551.5,209.5,39.8,65.46,0],[600,560.9,213.1,39.7,65.49,0],[610,570.2,216.6,40.0,65.55,0],[620,579.6,220.2,40.6,65.63,0],[630,588.9,223.8,40.6,65.73,0],[640,598.3,227.3,40.6,65.86,0],[650,607.6,230.9,40.8,66.01,0],[660,617.0,234.4,40.9,66.19,0],[670,626.3,238.0,40.5,66.39,0],[680,635.7,241.5,40.1,66.62,0],[690,645.0,245.1,39.8,66.87,0],[700,654.4,248.6,37.2,67.14,1],[710,663.7,252.2,37.2,67.44,1],[720,673.1,255.7,37.1,67.76,1],[730,682.4,259.3,37.5,68.11,0],[740,691.8,262.8,37.3,68.48,0],[750,701.1,266.4,37.4,68.6,0],[760,710.5,269.9,37.4,68.6,0],[770,719.8,273.5,37.2,68.6,0],[780,729.1,277.0,37.8,68.6,0],[790,738.5,280.6,38.6,68.6,0],[800,747.2,285.2,43.6,68.6,0],[810,755.1,291.4,44.8,68.6,0],[820,762.9,297.7,44.9,68.4,0],[830,770.7,303.9,45.3,68.18,0],[840,778.5,310.1,46.7,67.99,0],[850,786.3,316.4,48.5,67.83,0],[860,794.1,322.6,50.3,67.69,0],[870,802.0,328.8,51.7,67.57,0],[880,809.8,335.1,53.3,67.48,0],[890,817.6,341.3,54.5,67.41,0],[900,825.4,347.5,55.1,67.36,0],[910,833.2,353.8,54.7,67.34,0],[920,841.1,360.0,53.2,67.34,0],[930,848.9,366.2,50.7,67.37,0],[940,856.7,372.5,48.0,67.42,0],[950,864.5,378.7,45.6,67.5,0],[960,872.3,385.0,43.2,67.6,0],[970,880.1,391.2,41.2,67.72,0],[980,888.0,397.4,40.0,67.87,0],[990,895.8,403.7,38.8,68.05,0],[1000,903.6,409.9,37.8,68.24,0],[1010,911.4,416.1,37.3,68.46,0],[1020,919.2,422.4,37.5,68.71,0],[1030,927.1,428.6,37.7,68.98,0],[1040,934.9,434.8,38.1,69,0],[1050,942.7,441.1,39.0,69,0],[1060,950.5,447.3,40.1,69,0],[1070,958.3,453.5,41.0,69,0],[1080,966.3,459.5,42.0,69,0],[1090,974.6,462.5,42.7,69,0],[1100,981.8,462.9,43.2,69,0],[1110,990.3,460.9,43.7,69,0],[1120,998.9,455.9,44,69,0],[1130,1007.3,450.5,44.5,69,0],[1140,1015.7,445.1,45.2,69,0],[1150,1024.1,439.7,45.7,69.21,0],[1160,1032.5,434.3,46.0,69.49,0],[1170,1041.0,428.9,45.7,69.79,0],[1180,1049.4,423.5,45.6,70.12,0],[1190,1057.8,418.1,45.6,70.47,0],[1200,1066.2,412.7,45.9,70.85,0],[1210,1074.6,407.3,46.7,71.25,0],[1220,1083.0,401.9,47.3,71.68,0],[1230,1091.4,396.5,48.1,72.13,0],[1240,1099.8,391.1,49.6,72.6,0],[1250,1108.3,385.6,51.3,73.1,0],[1260,1116.7,380.2,52.1,73.62,0],[1270,1125.1,374.8,52.7,74.17,0],[1280,1133.5,369.4,53.4,74.74,0],[1290,1141.9,364.0,54.1,75.33,0],[1300,1150.3,358.6,54.3,75.95,0],[1310,1158.7,353.2,54.7,76.59,0],[1320,1167.1,347.8,55.6,77.26,0],[1330,1175.5,342.4,56.5,77.95,0],[1340,1184.0,337.0,57.4,78.67,0],[1350,1192.4,331.6,58.6,79.41,0],[1360,1200.8,326.2,59.7,80.17,0],[1370,1209.2,320.8,60.5,80.96,0],[1380,1217.6,315.4,61.8,81.77,0],[1390,1226.0,310.0,63.9,82.61,0],[1400,1234.4,304.5,65.9,83.47,0],[1410,1242.8,299.1,67.8,84.36,0],[1420,1251.3,293.7,69.2,85.26,0],[1430,1259.7,288.3,69.9,85.18,0],[1440,1268.1,282.9,69.7,84.23,0],[1450,1276.5,277.5,68.6,83.3,0],[1460,1284.9,272.1,67.1,82.39,0],[1470,1293.3,266.7,65.4,81.51,0],[1480,1301.7,261.3,64.3,80.65,0],[1490,1310.2,255.9,62.8,79.81,0],[1500,1318.6,250.5,60.9,79,0],[1510,1327.0,245.1,59.3,78.22,0],[1520,1335.4,239.7,58.1,77.46,0],[1530,1343.8,234.3,57.1,76.72,0],[1540,1352.2,228.9,56.4,76.01,0],[1550,1360.6,223.5,55.2,75.32,0],[1560,1369.0,218.1,54.3,74.65,0],[1570,1377.5,212.7,53.1,74.01,0],[1580,1385.9,207.3,51.4,73.39,0],[1590,1394.3,201.9,49.1,72.8,0],[1600,1402.7,196.4,46.9,72.23,0],[1610,1411.1,191.0,44.5,71.69,0],[1620,1419.5,185.6,42.5,71.17,0],[1630,1427.9,180.2,41.0,70.68,0],[1640,1436.4,174.8,40.2,70.2,0],[1650,1444.8,169.4,39.5,69.76,0],[1660,1453.2,164.0,39.6,69.34,0],[1670,1461.6,158.6,40.6,68.94,0],[1680,1470.0,153.2,43.2,68.56,0],[1690,1478.4,147.8,45.7,68.21,0],[1700,1486.8,142.4,48.2,67.89,0],[1710,1495.3,137.0,50.4,67.58,0],[1720,1503.7,131.6,51.6,67.31,0],[1730,1512.1,126.2,52.2,67.05,0],[1740,1520.5,120.8,51.6,66.83,0],[1750,1528.9,115.4,50.8,66.62,0],[1760,1537.3,110.0,49.6,66.44,0],[1770,1545.7,104.6,48.7,66.28,0],[1780,1554.2,99.2,48.4,66.15,0],[1790,1562.6,93.8,48.2,66.04,0],[1800,1571.0,88.4,48.3,65.96,0],[1810,1579.4,83.0,48.8,65.9,0],[1820,1587.8,77.5,49.3,65.87,0],[1830,1596.2,72.1,49.1,65.85,0],[1840,1604.6,66.7,48.8,65.87,0],[1850,1613.0,61.3,48.7,65.91,0],[1860,1621.5,55.9,48.4,65.97,0],[1870,1629.9,50.5,47.3,66,0],[1880,1638.3,45.1,46.9,66,0],[1890,1646.7,39.7,46.9,66,0],[1900,1655.1,34.3,46.9,66,0],[1910,1663.5,28.9,46.9,66,0],[1920,1671.9,23.5,46.9,66,0],[1930,1680.4,18.1,46.9,66,0],[1940,1688.8,12.7,46.9,66,0],[1950,1697.2,7.3,46.9,66,0]];   // [CH, dE, dN, ground EL, string-top EL, over water]；TWD97，原點 T1 站中心
const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = { ink: '#f3ede4', sub: '#a39c93', dim: 'rgba(255,236,220,.13)', dim2: 'rgba(255,236,220,.22)', acc: '#ff4b2b', amb: '#ff8a3d', cool: '#7fa3ad', ok: '#6fd08c', A: '#f3ede4', B: '#ff8a3d' };
const STN = [['新化之門', 'Xinhua Gate', '新化之門'], ['湖濱旅館', 'Lakeside Hotel', '湖濱ホテル'], ['湖濱山城', 'Lakeside Hill Town', '湖濱山城'], ['新化林場', 'Xinhua Forest', '新化林場']];
const lang = () => { try { const l = localStorage.getItem('sky-lang'); return l === 'en' || l === 'ja' ? l : 'zh'; } catch (_) { return 'zh'; } };
const L3 = (zh, en, ja) => { const l = lang(); return l === 'en' ? en : l === 'ja' ? (ja || zh) : zh; };
const fmt = n => Math.round(n).toLocaleString('en-US');
const hhmm = t => { t = ((t % 86400) + 86400) % 86400; return String(Math.floor(t / 3600)).padStart(2, '0') + ':' + String(Math.floor(t % 3600 / 60)).padStart(2, '0'); };

/* ---------- 剖面資料 ---------- */
function at(ch) {
  if (ch <= PROF[0][0]) return PROF[0]; if (ch >= PROF[PROF.length - 1][0]) return PROF[PROF.length - 1];
  let i = Math.floor((ch - PROF[0][0]) / 10); i = Math.max(0, Math.min(PROF.length - 2, i));
  while (i > 0 && PROF[i][0] > ch) i--; while (i < PROF.length - 2 && PROF[i + 1][0] < ch) i++;
  const a = PROF[i], b = PROF[i + 1], r = (ch - a[0]) / (b[0] - a[0] || 1);
  return a.map((v, k) => v + (b[k] - v) * r);
}
const NODES = [['T1', 0], ['P1', 446], ['T2', 796], ['T3', 1095.2], ['P2', 1424.7], ['T4', 1874.6]];
const WATER = [[80, 345], [500, 590], [695, 725]];

/* ---------- 畫布 ---------- */
const cvs = {};
function cv(id) {
  if (cvs[id]) return cvs[id];
  const c = $(id), o = { c, x: c.getContext('2d'), w: 0, h: 0, dirty: true, cache: null };
  const fit = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); o.w = r.width; o.h = r.height; c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); o.x.setTransform(d, 0, 0, d, 0, 0); o.dirty = true; o.cache = null; };
  new ResizeObserver(fit).observe(c); fit(); cvs[id] = o; return o;
}
function dot(x, X, Y, r, col, glow) { x.fillStyle = col; if (glow) { x.shadowColor = col; x.shadowBlur = glow; } x.beginPath(); x.arc(X, Y, r, 0, 6.2832); x.fill(); if (glow) x.shadowBlur = 0; }
function dline(x, pts, pitch, r, col, glow) {
  let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); if (!L) continue;
    let s = carry; for (; s <= L; s += pitch) dot(x, x0 + (x1 - x0) * s / L, y0 + (y1 - y0) * s / L, r, col, glow);
    carry = s - L;
  }
}
function txt(x, s, X, Y, col, size, align, font) { x.fillStyle = col; x.font = `${size || 11}px ${font || '"JetBrains Mono", monospace'}`; x.textAlign = align || 'left'; x.textBaseline = 'middle'; x.fillText(s, X, Y); }
const tw = (t, sp, ph) => RM ? 1 : 0.72 + 0.28 * Math.sin(t * sp + ph);

/* ---------- 模擬狀態 ---------- */
const tp0 = E.taipeiNow();
const cfg = { ann: 750000, day: 'm' + tp0.month, ph: 2, out: '' };
let SPD = 1, follow = true, T = tp0.sec, live = null, day = null, lastReal = performance.now(), selId = null, selSince = 0;
const hist = {};
function rebuild(t) {
  day = E.simFor(cfg); day.runTo(86400);
  live = E.simFor(cfg); live.runTo(Math.max(0, t - 600));
  for (const k in hist) delete hist[k];
  while (live.now < t - 1e-6) { live.runTo(Math.min(t, live.now + 2)); sample(); }
  T = t;
}
function sample() { for (const tr of live.trains) { const h = hist[tr.id] || (hist[tr.id] = []); const n = live.now; if (!h.length || n - h[h.length - 1][0] >= 2) { h.push([n, tr.v * 3.6]); while (h.length && h[0][0] < n - 720) h.shift(); } } }
function advance(t) {
  if (t < live.now - 1e-6) { rebuild(t); return; }
  while (live.now < t - 1e-6) { live.runTo(Math.min(t, live.now + 2)); sample(); }
}
function fleet() {
  const total = cfg.ph === 2 ? 22 : 12, spare = 2; let run = 0, stand = 0, maint = 0, formed = 0;
  for (const tr of live.trains) { formed += tr.cars; if (tr.state === 'trip') run += tr.cars; else if (!live.lineAvail(tr.line)) maint += tr.cars; else stand += tr.cars; }
  return { total, spare, run, stand, maint, depot: Math.max(0, total - spare - formed) };
}
function selTrain(now) {
  const run = live.trains.filter(t => t.state === 'trip');
  let cur = live.trains.find(t => t.id === selId);
  if (!cur || (run.length && cur.state !== 'trip') || now - selSince > 9000) {
    const pool = run.length ? run : live.trains; const i = Math.max(0, pool.indexOf(cur));
    cur = pool[(i + (cur && pool.includes(cur) ? 1 : 0)) % pool.length]; selId = cur.id; selSince = now;
  }
  return cur;
}
function stTxt(tr) {
  if (tr.state === 'trip') { const g = tr.trip.segs[tr.seg]; if (g && g.type === 'dwell') return L3(`停靠 T${g.st + 1}`, `At T${g.st + 1}`, `T${g.st + 1} 停車中`); return tr.dir > 0 ? L3('東行運行', 'Eastbound', '東行き運行') : L3('西行運行', 'Westbound', '西行き運行'); }
  return live.lineAvail(tr.line) ? L3(`T${tr.term + 1} 端站待命`, `Standby at T${tr.term + 1}`, `T${tr.term + 1} 待機`) : L3('維修時段存車', 'Parked for maintenance', '保守時間帯 留置');
}

/* ---------- 01 此刻 ---------- */
function drawClock(t) {
  const o = cv('cvClock'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 18, N = 96, cur = Math.floor(T / 900);
  for (let i = 0; i < N; i++) {
    const a = i / N * 6.2832 - 1.5708, hr = i / 4, night = hr >= 22 || hr < 8;
    const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
    if (i === cur) { dot(x, px, py, 4.2, COL.acc, 14); continue; }
    const past = i < cur;
    dot(x, px, py, night ? 1.6 : 2.3, past ? (night ? 'rgba(255,236,220,.45)' : COL.ink) : (night ? 'rgba(255,236,220,.12)' : COL.dim2));
    if (i % 4 === 0) { const r2 = R - 9; dot(x, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, 1, 'rgba(255,236,220,.3)'); }
  }
  for (const [hh, lb] of [[0, '00'], [6, '06'], [12, '12'], [18, '18']]) { const a = hh / 24 * 6.2832 - 1.5708; txt(x, lb, cx + Math.cos(a) * (R + 11), cy + Math.sin(a) * (R + 11), COL.sub, 10, 'center'); }
  // 夜間維修弧標記
  const a0 = 22 / 24 * 6.2832 - 1.5708, a1 = 32 / 24 * 6.2832 - 1.5708;
  for (let a = a0; a <= a1; a += 0.06) dot(x, cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18), 0.9, 'rgba(255,138,61,.35)');
}

/* ---------- 02 逐時載客 ---------- */
function drawEq(t) {
  const o = cv('cvEq'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const D = day.S.hrBoard, Lv = live.S.hrBoard, mx = Math.max(...D, 1), H = Math.floor(T / 3600), pitch = 6;
  const cw = (w - 8) / 24, rows = Math.floor((h - 18) / pitch);
  for (let i = 0; i < 24; i++) {
    const X = 4 + cw * i + cw / 2, full = Math.round(D[i] / mx * rows), got = i < H ? Math.round(Lv[i] / mx * rows) : i === H ? Math.round(Lv[i] / mx * rows) : 0;
    for (let r = 0; r < Math.max(full, 1); r++) {
      const Y = h - 16 - r * pitch; let col = 'rgba(255,236,220,.10)', rad = 1.6;
      if (r < got) { col = i === H ? COL.acc : COL.ink; rad = 2.1; }
      else if (i === H && r === got) { col = `rgba(255,75,43,${0.35 + 0.35 * Math.sin(t * 6)})`; rad = 2.1; }
      dot(x, X, Y, rad, col, i === H && r < got ? 6 : 0);
    }
    if (i % 6 === 0) txt(x, String(i).padStart(2, '0'), X, h - 5, COL.sub, 10, 'center');
  }
}

/* ---------- 03 月台候車 ---------- */
function person(x, X, Y, col, glow) { dot(x, X, Y - 9, 2.6, col, glow); for (const [dx, dy] of [[-3, -3], [0, -3], [3, -3], [-3, 0.6], [0, 0.6], [3, 0.6], [-1.5, 4.2], [1.5, 4.2], [-1.5, 7.6], [1.5, 7.6]]) dot(x, X + dx, Y + dy, 1.2, col); }
function drawWait(t) {
  const o = cv('cvWait'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const n = live.LAST + 1, rh = h / 4, ceil = live.curCeil();
  for (let s = 0; s < 4; s++) {
    const Y = rh * s + rh / 2 + 2, act = s < n;
    txt(x, 'T' + (s + 1), 4, Y - 6, act ? COL.ink : COL.dim2, 13, 'left', '"Doto", monospace');
    txt(x, L3(STN[s][0], STN[s][1], STN[s][2]), 4, Y + 9, act ? COL.sub : COL.dim2, 10, 'left', '"Noto Sans TC", sans-serif');
    // 月台
    for (let X = 92; X < w - 4; X += 5) dot(x, X, Y + 13, 0.9, act ? 'rgba(255,236,220,.25)' : 'rgba(255,236,220,.08)');
    if (!act) { txt(x, L3('第二階段', 'Phase 2', '第2期'), 98, Y, COL.dim2, 10); continue; }
    const q = live.Q[s], ppl = q.e.concat(q.w), cap = Math.floor((w - 120) / 15);
    if (!ppl.length) { txt(x, L3('無人候車', 'No one waiting', '待ちなし'), 98, Y + 1, 'rgba(255,236,220,.3)', 10.5, 'left', '"Noto Sans TC", sans-serif'); continue; }
    ppl.slice(0, cap).forEach((p, i) => { const wt = live.now - p.t0, col = wt > ceil ? COL.acc : wt > ceil * 0.6 ? COL.amb : COL.ink; person(x, 102 + i * 15, Y + 1 + (RM ? 0 : Math.sin(t * 2 + i) * 0.6), col, wt > ceil * 0.6 ? 6 : 0); });
    if (ppl.length > cap) txt(x, '+' + (ppl.length - cap), w - 4, Y, COL.sub, 11, 'right');
  }
}

/* ---------- 04 達成率環 ---------- */
function drawRate(t, r) {
  const o = cv('cvRate'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 12, N = 120, k = Math.round(r * N);
  for (let i = 0; i < N; i++) {
    const a = i / N * 6.2832 - 1.5708;
    for (let j = 0; j < 3; j++) {
      const rr = R - j * 7, px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      const on = i < k, tail = on && i >= k - 3;
      dot(x, px, py, j === 0 ? 1.9 : 1.4, on ? (tail ? COL.acc : (j === 0 ? COL.ink : 'rgba(243,237,228,.55)')) : 'rgba(255,236,220,.10)', tail ? 8 * tw(t, 4, i) : 0);
    }
  }
  const a = 0.98 * 6.2832 - 1.5708; for (let j = -1; j < 5; j++) dot(x, cx + Math.cos(a) * (R + 6 - j * 6), cy + Math.sin(a) * (R + 6 - j * 6), 1.3, COL.amb);
}

/* ---------- 05 平面路線 ---------- */
function mapGeom(o) {
  if (o.cache) return o.cache;
  const w = o.w, h = o.h, es = PROF.map(p => p[1]), ns = PROF.map(p => p[2]);
  const e0 = Math.min(...es) - 60, e1 = Math.max(...es) + 60, n0 = Math.min(...ns) - 110, n1 = Math.max(...ns) + 70;
  const s = Math.min((w - 40) / (e1 - e0), (h - 30) / (n1 - n0)), ox = (w - (e1 - e0) * s) / 2, oy = (h - (n1 - n0) * s) / 2;
  const P = (e, n) => [ox + (e - e0) * s, h - oy - (n - n0) * s];
  const pt = ch => { const a = at(ch); return P(a[1], a[2]); };
  const nrm = ch => { const a = pt(ch - 3), b = pt(ch + 3), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L, (b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  // 水面（依路線跨水段落，以點陣示意）
  const lake = [];
  for (const [a, b] of WATER) {
    const poly = [], back = [], m = 40;
    for (let ch = a - m; ch <= b + m; ch += 5) {
      const u = (ch - a + m) / (b - a + 2 * m), wv = Math.sin(Math.PI * u) ** 0.7, [nx, ny] = nrm(ch), p = pt(ch);
      const wl = (b - a < 60 ? 26 : 70) * wv * s + 3, wr = (b - a < 60 ? 22 : 95) * wv * s * (1 + 0.25 * Math.sin(u * 7)) + 3;
      poly.push([p[0] + nx * wl, p[1] + ny * wl]); back.unshift([p[0] - nx * wr, p[1] - ny * wr]);
    }
    const all = poly.concat(back), path = new Path2D(); all.forEach((q, i) => i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])); path.closePath();
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const q of all) { bx0 = Math.min(bx0, q[0]); by0 = Math.min(by0, q[1]); bx1 = Math.max(bx1, q[0]); by1 = Math.max(by1, q[1]); }
    const ctx = o.x; for (let Y = Math.floor(by0 / 5) * 5; Y <= by1; Y += 5) for (let X = Math.floor(bx0 / 5) * 5 + ((Y / 5) % 2 ? 2.5 : 0); X <= bx1; X += 5) if (ctx.isPointInPath(path, X, Y)) { let e = 1; for (const d of [7, 14]) if (!ctx.isPointInPath(path, X + d, Y) || !ctx.isPointInPath(path, X - d, Y) || !ctx.isPointInPath(path, X, Y + d) || !ctx.isPointInPath(path, X, Y - d)) e -= 0.35; lake.push([X, Y, e]); }
  }
  const route = { A: [], B: [] };
  for (let ch = -40; ch <= 1915; ch += 4) { const p = pt(ch), [nx, ny] = nrm(ch); route.A.push([p[0] + nx * 3.4, p[1] + ny * 3.4]); route.B.push([p[0] - nx * 3.4, p[1] - ny * 3.4]); }
  o.cache = { P, pt, nrm, lake, route, s };
  return o.cache;
}
function capsule(x, X, Y, ang, len, col, glow) {
  x.save(); x.translate(X, Y); x.rotate(ang); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = glow;
  x.beginPath(); x.roundRect(-len / 2, -3.4, len, 6.8, 3.4); x.fill(); x.shadowBlur = 0; x.restore();
}
function drawMap(t) {
  const o = cv('cvMap'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const G = mapGeom(o);
  for (const [X, Y, e] of G.lake) dot(x, X, Y, 1.15, `rgba(127,163,173,${(0.16 + 0.2 * tw(t, 1.3, X * 0.04 + Y * 0.07)) * e})`);
  dline(x, G.route.A, 5, 1.15, 'rgba(243,237,228,.55)');
  dline(x, G.route.B, 5, 1.15, 'rgba(255,138,61,.55)');
  // km 刻度
  for (let km = 0; km <= 1.5; km += 0.5) { const p = G.pt(km * 1000), [nx, ny] = G.nrm(km * 1000); txt(x, km.toFixed(1) + ' km', p[0] - nx * 22, p[1] - ny * 22, 'rgba(255,236,220,.35)', 9.5, 'center'); }
  // 門架與車站
  for (const [id, ch] of NODES) {
    const p = G.pt(ch), [nx, ny] = G.nrm(ch);
    if (id[0] === 'P') {
      for (let k = -2; k <= 2; k++) dot(x, p[0] + nx * k * 4, p[1] + ny * k * 4, 1.5, '#bfb8ae');
      txt(x, id, p[0] + nx * 18, p[1] + ny * 18, COL.sub, 10.5, 'center');
      continue;
    }
    const i = +id[1] - 1, act = i <= live.LAST;
    for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) { const [, , tx, ty] = G.nrm(ch); dot(x, p[0] + tx * a * 3.6 + nx * b * 3.6, p[1] + ty * a * 3.6 + ny * b * 3.6, 1.3, act ? 'rgba(255,236,220,.85)' : COL.dim2); }
    const up = i % 2 === 0 ? 1 : -1, lx = p[0] + nx * 34 * up, ly = p[1] + ny * 34 * up;
    txt(x, id, lx, ly - 8, act ? COL.ink : COL.dim2, 17, 'center', '"Doto", monospace');
    txt(x, L3(STN[i][0], STN[i][1], STN[i][2]), lx, ly + 9, act ? COL.sub : COL.dim2, 11, 'center', '"Noto Sans TC", sans-serif');
    if (act) { const q = live.Q[i], n = q.e.length + q.w.length; if (n) { const bx = lx + 44, by = ly - 8; dot(x, bx - 12, by, 3, COL.acc, 8 * tw(t, 5, i)); txt(x, String(n), bx - 6, by, COL.acc, 12, 'left', '"Doto", monospace'); } }
  }
  // 車廂與軌跡
  for (const tr of live.trains) {
    const side = tr.line === 'A' ? 1 : -1, col = tr.line === 'A' ? COL.A : COL.B, avail = live.lineAvail(tr.line) || tr.state === 'trip';
    const hh = tr.hist.slice(-14);
    hh.forEach(([, ps], k) => { const p = G.pt(ps), [nx, ny] = G.nrm(ps); dot(x, p[0] + nx * 3.4 * side, p[1] + ny * 3.4 * side, 1 + k * 0.09, tr.line === 'A' ? `rgba(243,237,228,${k / 30})` : `rgba(255,138,61,${k / 30})`); });
    const p = G.pt(tr.pos), [nx, ny, tx, ty] = G.nrm(tr.pos), X = p[0] + nx * 3.4 * side, Y = p[1] + ny * 3.4 * side;
    capsule(x, X, Y, Math.atan2(ty, tx), 6 + tr.cars * 4, avail ? col : 'rgba(255,236,220,.25)', tr.state === 'trip' ? 12 : 0);
    if (tr.state === 'trip') txt(x, `${tr.id}${tr.pax.length ? '·' + tr.pax.length : ''}`, X - nx * 16 * side, Y - ny * 16 * side, col, 11, 'center');
  }
}

/* ---------- 06 車廂 ---------- */
let rail = 0;
function drawCab(t, tr, dt) {
  const o = cv('cvCab'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const cars = tr.cars, gap = 8, cw = Math.min(96, (w - 20 - gap * (cars - 1)) / cars), ch = cw * 0.62, x0 = (w - (cw * cars + gap * (cars - 1))) / 2, y0 = (h - 40) / 2 - ch / 2 - 4;
  rail = (rail + (tr.state === 'trip' ? tr.v * 3.6 : 0) * dt * 3) % 8;
  const ry = y0 + ch + 14;
  for (let X = -8 + (8 - rail); X < w + 8; X += 8) dot(x, X, ry, 1.5, 'rgba(255,236,220,.45)');
  for (let X = -8 + (8 - (rail * 0.4) % 8); X < w + 8; X += 8) dot(x, X, ry + 9, 0.9, 'rgba(255,236,220,.15)');
  const occ = tr.pax.length, seats = cars * 6; let k = 0;
  for (let c = 0; c < cars; c++) {
    const X0 = x0 + c * (cw + gap), pts = [];
    const r = ch * 0.38, steps = 26;
    for (let i = 0; i <= steps; i++) { const a = Math.PI + i / steps * Math.PI / 2; pts.push([X0 + r + Math.cos(a) * r, y0 + r + Math.sin(a) * r]); }
    pts.push([X0 + cw - r, y0]); for (let i = 0; i <= steps; i++) { const a = -Math.PI / 2 + i / steps * Math.PI / 2; pts.push([X0 + cw - r + Math.cos(a) * r, y0 + r + Math.sin(a) * r]); }
    pts.push([X0 + cw, y0 + ch]); pts.push([X0, y0 + ch]); pts.push(pts[0]);
    dline(x, pts, 4, 1.25, 'rgba(255,236,220,.85)');
    for (let X = X0 + 10; X < X0 + cw - 8; X += 4) dot(x, X, y0 + ch * 0.32, 0.9, 'rgba(127,163,173,.55)');
    for (let s = 0; s < 6; s++) { const sx = X0 + cw * (0.2 + 0.3 * (s % 3)), sy = y0 + ch * (0.58 + 0.24 * Math.floor(s / 3)); const on = k < occ; k++; dot(x, sx, sy, on ? 3.4 : 2.6, on ? COL.acc : 'rgba(255,236,220,.16)', on ? 7 : 0); }
    for (const bx of [X0 + cw * 0.25, X0 + cw * 0.75]) { dot(x, bx, y0 + ch + 6, 2.2, 'rgba(255,236,220,.6)'); }
  }
  // 全線位置條
  const sy = h - 22, sx0 = 16, sx1 = w - 16, SX = c => sx0 + c / 1874.6 * (sx1 - sx0);
  for (let X = sx0; X <= sx1; X += 5) dot(x, X, sy, 0.9, 'rgba(255,236,220,.25)');
  E.ST.forEach((st, i) => { const X = SX(st.ch), act = i <= live.LAST; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) dot(x, X + a * 2.6, sy + b * 2.6, 0.9, act ? COL.ink : COL.dim2); txt(x, 'T' + (i + 1), X, sy + 13, act ? COL.sub : COL.dim2, 10, 'center', '"Doto", monospace'); });
  dot(x, SX(tr.pos), sy, 3.4, COL.acc, 10 * tw(t, 5, 0));
  if (tr.state === 'trip' && tr.v > 0.5) { const d = tr.dir > 0 ? 1 : -1, ax = d > 0 ? x0 + cw * cars + gap * (cars - 1) + 14 : x0 - 14; for (let i = 0; i < 3; i++) dot(x, ax + d * i * 6, y0 + ch / 2, 1.8, `rgba(255,75,43,${0.3 + 0.7 * ((t * 3 + i * 0.33) % 1)})`); }
}

/* ---------- 07 縱斷面 ---------- */
function profGeom(o) {
  if (o.cache) return o.cache;
  const w = o.w, h = o.h, c0 = -90, c1 = 1955, z0 = 28, z1 = 92, ml = 34, mr = 14, mt = 34, mb = 26;
  const X = ch => ml + (ch - c0) / (c1 - c0) * (w - ml - mr), Y = z => h - mb - (z - z0) / (z1 - z0) * (h - mt - mb);
  const ground = [], water = [];
  for (let px = ml; px <= w - mr; px += 5) {
    const ch = c0 + (px - ml) / (w - ml - mr) * (c1 - c0), a = at(ch), gy = Y(a[3]), wet = a[5] > 0.5;
    for (let py = gy; py <= h - mb; py += 5) (wet && py < gy + 10 ? water : ground).push([px, py, (py - gy) / (h - mb - gy + 1)]);
  }
  o.cache = { X, Y, ground, water, w, h, mb, ml, mr };
  return o.cache;
}
function drawProf(t) {
  const o = cv('cvProf'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const G = profGeom(o);
  for (const [X, Y, d] of G.ground) dot(x, X, Y, 1.15, `rgba(255,236,220,${0.32 - d * 0.24})`);
  for (const [X, Y] of G.water) dot(x, X, Y, 1.3, `rgba(127,163,173,${0.35 + 0.25 * tw(t, 2, X * 0.08)})`);
  // 高程刻度
  for (let z = 40; z <= 90; z += 10) { const Y = G.Y(z); for (let X = G.ml; X < w - G.mr; X += 14) dot(x, X, Y, 0.6, 'rgba(255,236,220,.08)'); txt(x, 'EL' + z, 2, Y, 'rgba(255,236,220,.35)', 9.5); }
  const line = []; for (let ch = -90; ch <= 1955; ch += 5) { const a = at(ch); line.push([G.X(ch), G.Y(a[4])]); }
  dline(x, line, 4, 1.3, 'rgba(243,237,228,.8)');
  for (const [id, ch] of NODES) {
    const a = at(ch), X = G.X(ch), top = G.Y(a[4]), g = G.Y(a[3]);
    if (id[0] === 'P') { for (let Y = top; Y <= g; Y += 4) { dot(x, X - 2, Y, 1.1, '#bfb8ae'); dot(x, X + 2, Y, 1.1, '#bfb8ae'); } txt(x, id, X, top - 12, COL.sub, 10.5, 'center'); continue; }
    const i = +id[1] - 1, act = i <= live.LAST;
    for (let Y = top - 14; Y <= g; Y += 4) for (let dx = -12; dx <= 12; dx += 4) if (Y <= top + 2 || Math.abs(dx) === 12) dot(x, X + dx, Y, 1.05, act ? 'rgba(255,236,220,.5)' : COL.dim);
    txt(x, id, X, top - 32, act ? COL.ink : COL.dim2, 15, 'center', '"Doto", monospace');
  }
  for (const [a, b] of WATER) txt(x, '≈', G.X((a + b) / 2), h - 10, 'rgba(127,163,173,.6)', 12, 'center');
  txt(x, '0', G.X(0), h - 10, COL.sub, 10, 'center'); txt(x, '1,874.6 m', G.X(1874.6), h - 10, COL.sub, 10, 'center');
  for (const tr of live.trains) {
    const a = at(tr.pos), X = G.X(tr.pos), Y = G.Y(a[4]) - 6 + (tr.line === 'A' ? -4 : 4), col = tr.line === 'A' ? COL.A : COL.B;
    capsule(x, X, Y, 0, 8 + tr.cars * 3, (live.lineAvail(tr.line) || tr.state === 'trip') ? col : 'rgba(255,236,220,.25)', tr.state === 'trip' ? 12 : 0);
    if (tr.state === 'trip') txt(x, `${tr.id} EL${a[4].toFixed(0)}`, X, Y - 13, col, 10, 'center');
  }
}

/* ---------- 08 速度軌跡 ---------- */
function drawWave(t, tr) {
  const o = cv('cvWave'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const H = hist[tr.id] || [], win = 480, n = live.now, Y = v => h - 10 - v / 42 * (h - 22), X = tt => (tt - (n - win)) / win * (w - 6) + 3;
  for (let v = 0; v <= 40; v += 20) for (let px = 3; px < w; px += 10) dot(x, px, Y(v), 0.6, 'rgba(255,236,220,.10)');
  const pts = H.filter(p => p[0] >= n - win).map(p => [X(p[0]), Y(p[1])]);
  if (pts.length > 1) dline(x, pts, 3.2, 1.25, 'rgba(243,237,228,.85)');
  const v = tr.v * 3.6, cx = X(n), cy = Y(v);
  dot(x, Math.min(cx, w - 4), cy, 3.2, COL.acc, 12 * tw(t, 6, 0));
  txt(x, '40', 3, Y(40) - 7, 'rgba(255,236,220,.35)', 9.5); txt(x, L3('8 分鐘前', '8 min ago', '8分前'), 3, h - 2, 'rgba(255,236,220,.3)', 9.5, 'left', '"Noto Sans TC", sans-serif');
}

/* ---------- 09 起訖流向 ---------- */
function drawOD(t) {
  const o = cv('cvOD'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const n = live.LAST + 1, od = live.S.od, cy = h / 2, sx = i => 20 + (E.ST[i].ch / 1874.6) * (w - 40);
  let mx = 1; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) mx = Math.max(mx, od[i][j]);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i === j || !od[i][j]) continue;
    const a = sx(i), b = sx(j), up = j > i ? -1 : 1, ry = Math.min(h / 2 - 14, Math.abs(b - a) * 0.42) * up, f = od[i][j] / mx;
    const arc = []; for (let k = 0; k <= 40; k++) { const u = k / 40; arc.push([a + (b - a) * u, cy + ry * Math.sin(Math.PI * u)]); }
    dline(x, arc, 4, 0.8 + f * 1.4, up < 0 ? `rgba(243,237,228,${0.15 + f * 0.6})` : `rgba(255,138,61,${0.15 + f * 0.6})`);
    if (!RM) { const m = 1 + Math.round(f * 4); for (let p = 0; p < m; p++) { const u = ((t * 0.18 + p / m + i * 0.13 + j * 0.07) % 1), px = a + (b - a) * u, py = cy + ry * Math.sin(Math.PI * u); dot(x, px, py, 2.2, up < 0 ? COL.ink : COL.amb, 8); } }
  }
  for (let i = 0; i < 4; i++) { const X = sx(i), act = i < n; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) dot(x, X + a * 3.5, cy + b * 3.5, 1.4, act ? COL.ink : COL.dim2); txt(x, 'T' + (i + 1), X, cy + (i % 2 ? -18 : 18), act ? COL.sub : COL.dim2, 11, 'center', '"Doto", monospace'); }
}

/* ---------- 10 車隊 ---------- */
function drawFleet(t, f) {
  const o = cv('cvFleet'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const list = [].concat(Array(f.run).fill('run'), Array(f.stand).fill('std'), Array(f.maint).fill('mnt'), Array(f.depot + f.spare).fill('spr'));
  const per = 6, rows = Math.ceil(list.length / per), cw = (w - 10) / per, rh = Math.min(42, (h - 6) / rows);
  list.forEach((k, i) => {
    const X = 5 + (i % per) * cw + cw / 2, Y = 6 + Math.floor(i / per) * rh + rh / 2, L = cw * 0.66, H = rh * 0.42;
    const col = k === 'run' ? COL.ink : k === 'std' ? 'rgba(255,236,220,.45)' : k === 'mnt' ? COL.acc : 'rgba(255,236,220,.16)';
    for (let px = -L / 2; px <= L / 2; px += 4) { dot(x, X + px, Y - H / 2, 1.05, col); dot(x, X + px, Y + H / 2, 1.05, col); }
    for (let py = -H / 2 + 4; py < H / 2; py += 4) { dot(x, X - L / 2, Y + py, 1.05, col); dot(x, X + L / 2, Y + py, 1.05, col); }
    if (k === 'run') { const u = ((t * 0.6 + i * 0.17) % 1); dot(x, X - L / 2 + L * u, Y, 2, COL.acc, 8); }
    if (k === 'mnt') for (let px = -L / 2 + 4; px < L / 2; px += 6) dot(x, X + px, Y, 1, COL.acc);
  });
}

/* ---------- 11 座位 ---------- */
let seatShown = 0;
function drawSeat(t, u) {
  const o = cv('cvSeat'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  seatShown += (u * 100 - seatShown) * 0.08;
  const n = 10, p = Math.min((w - 10) / n, (h - 6) / n), ox = (w - p * n) / 2 + p / 2, oy = (h - p * n) / 2 + p / 2, k = Math.round(seatShown);
  for (let i = 0; i < 100; i++) { const r = Math.floor(i / n), c = i % n, on = i < k; dot(x, ox + c * p, oy + (n - 1 - r) * p, on ? p * 0.24 : p * 0.17, on ? (i === k - 1 ? COL.acc : COL.ink) : 'rgba(255,236,220,.10)', i === k - 1 ? 8 * tw(t, 4, 0) : 0); }
}

/* ---------- 12 全年 ---------- */
function drawYear(t) {
  const o = cv('cvYear'), x = o.x, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
  const M = E.MONTHLY, sh = M.share, mx = Math.max(...sh), cm = E.taipeiNow().month - 1, cw = (w - 6) / 12, pitch = 6, rows = Math.floor((h - 18) / pitch);
  for (let m = 0; m < 12; m++) { const X = 3 + cw * m + cw / 2, k = Math.round(sh[m] / mx * rows); for (let r = 0; r < k; r++) dot(x, X, h - 16 - r * pitch, m === cm ? 2.2 : 1.8, m === cm ? COL.acc : 'rgba(243,237,228,.7)', m === cm && r === k - 1 ? 8 * tw(t, 4, 0) : 0); txt(x, String(m + 1), X, h - 5, m === cm ? COL.acc : COL.sub, 10, 'center'); }
}

/* ---------- 文字欄位 ---------- */
let lastTxt = 0;
function texts(tr, f) {
  const S = live.S, w = live.waiting(), ceil = live.curCeil(), D = day.S;
  $('tNow').textContent = hhmm(T);
  const night = live.isNight(), ml = live.maintLine();
  $('tMode').textContent = night ? L3(`夜間｜${ml} 線維修`, `Night | line ${ml} maintenance`, `夜間｜${ml}線保守`) : L3('日間｜兩線待命', 'Day · 2 lines ready', '日中｜2線待機');
  const m = +cfg.day.slice(1); $('tDay').textContent = L3(`${m}月平均日`, `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1]} avg`, `${m}月平均日`);
  $('tAnn').textContent = L3(`${cfg.ann / 10000} 萬`, `${cfg.ann / 1000}k`, `${cfg.ann / 10000}万`);
  $('sysTx').textContent = night ? L3(`夜間營運｜${ml} 線維修時段，另一線一列服務全線`, `Night service | line ${ml} in maintenance, one train serves the line`, `夜間運行｜${ml}線保守中、1編成で全線運行`) : L3('全線正常營運｜兩線待命，隨需發車', 'All lines in service | on-demand dispatch', '全線通常運行｜オンデマンド配車');
  $('sysDot').className = 'pulse' + (night ? '' : ' ok');
  $('pTot').textContent = fmt(S.tot); $('pDay').textContent = fmt(D.tot); $('pPct').textContent = Math.round(S.tot / (D.tot || 1) * 100) + '%';
  const pk = D.hrBoard.indexOf(Math.max(...D.hrBoard)); $('pPk').textContent = String(pk).padStart(2, '0') + ':00';
  $('wN').textContent = w.n; $('wMax').textContent = Math.round(w.maxW); $('wCeil').textContent = Math.round(ceil);
  const r = S.tot ? S.ok / S.tot : D.ok / (D.tot || 1);
  $('rPct').textContent = (r * 100).toFixed(1); $('rAvg').textContent = S.tot ? Math.round(S.waitSum / S.tot) : 0; $('rDep').textContent = fmt(S.deps);
  $('cabId').textContent = tr.id; $('waveId').textContent = tr.id; $('cabSt').textContent = stTxt(tr);
  $('cabPax').textContent = tr.pax.length; $('cabSeat').textContent = '／' + tr.cars * 6; $('cabV').textContent = Math.round(tr.v * 3.6); $('cabPos').textContent = (tr.pos / 1000).toFixed(2);
  $('wvNow').textContent = Math.round(tr.v * 3.6); $('wvRun').textContent = f.run; $('wvTot').textContent = L3(`／${f.total} 輛`, ` / ${f.total} cars`, `／${f.total} 両`);
  let best = [0, 0, 0], e = 0, wv = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = S.od[i][j]; if (j > i) e += v; else if (j < i) wv += v; if (v > best[0]) best = [v, i, j]; }
  $('odTop').textContent = best[0] ? `T${best[1] + 1}→T${best[2] + 1}` : '--'; $('odE').textContent = fmt(e); $('odW').textContent = fmt(wv);
  $('fRun').textContent = f.run; $('fStd').textContent = f.stand; $('fMnt').textContent = f.maint; $('fSpr').textContent = f.depot + f.spare;
  $('sPct').textContent = S.seatKm ? (S.paxKm / S.seatKm * 100).toFixed(1) : '0.0';
  $('yTot').textContent = lang() === 'en' ? cfg.ann / 1000 : cfg.ann / 10000;
  const lt = $('liveTag'); lt.textContent = follow && SPD === 1 ? 'LIVE' : L3(`模擬 ×${SPD}`, `SIM ×${SPD}`, `シミュ ×${SPD}`); lt.className = 'live' + (follow && SPD === 1 ? '' : ' sim');
}

/* ---------- 主迴圈 ---------- */
function frame(now) {
  const dt = Math.min(0.25, (now - lastReal) / 1000); lastReal = now;
  if (follow && SPD === 1) { const s = E.taipeiNow().sec; if (s < T - 60) rebuild(s); else T = s; }
  else { T += dt * SPD; if (T >= 86400) { T = 0; rebuild(0); } }
  advance(T);
  const t = now / 1000, tr = selTrain(now), f = fleet();
  const S = live.S, r = S.tot ? S.ok / S.tot : day.S.ok / (day.S.tot || 1), u = S.seatKm ? S.paxKm / S.seatKm : 0;
  drawClock(t); drawEq(t); drawWait(t); drawRate(t, r); drawMap(t); drawCab(t, tr, dt); drawProf(t); drawWave(t, tr); drawOD(t); drawFleet(t, f); drawSeat(t, u); drawYear(t);
  if (now - lastTxt > 250) { lastTxt = now; texts(tr, f); }
  requestAnimationFrame(frame);
}

/* ---------- 控制 ---------- */
function seg(id, cb) { const g = $(id); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { g.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); cb(+b.dataset.v); })); }
seg('spd', v => { SPD = v; follow = v === 1 ? follow : false; });
seg('ann', v => { cfg.ann = v; rebuild(T); });
$('btnNow').addEventListener('click', () => { SPD = 1; follow = true; $('spd').querySelectorAll('button').forEach(x => { const on = x.dataset.v === '1'; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); const s = E.taipeiNow().sec; if (s < live.now) rebuild(s); T = s; });
document.addEventListener('skylang', () => { for (const k in cvs) cvs[k].cache = null; });

rebuild(T);
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { for (const k in cvs) cvs[k].cache = null; });
requestAnimationFrame(frame);
})();
