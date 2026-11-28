"use strict";
const E = window.OpsEngine, MON = E.MONTHLY;
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const ST_NAME = ['新化之門', '湖濱旅館', '湖濱山城', '新化林場'];
const MN = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
const C = { ink: '#0f1e2b', muted: '#5b6b78', faint: '#8a96a0', line: '#dfe5ea', teal: '#0e6e8c', tealL: '#9fcbd8', A: '#1f6fb2', B: '#d9822b', good: '#2f8f5b', warn: '#b7791f', bad: '#c0392b' };
const fmt = n => Math.round(n).toLocaleString('zh-TW');
const pct = x => (x * 100).toFixed(1) + '%';
const hhmm = t => { t = ((t % 86400) + 86400) % 86400; const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function el(tag, attrs, parent, text) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }
const clear = s => { while (s.firstChild) s.removeChild(s.firstChild); return s; };

/* ---------- 狀態 ---------- */
const tp = E.taipeiNow();
const Q0 = new URLSearchParams(location.search);
const cfg = { ann: +(Q0.get('ann') || 750000), day: Q0.get('day') || ('m' + tp.month), ph: Q0.get('ph') === '1' ? 1 : 2, out: Q0.get('out') || '' };
let T = Q0.has('t') ? +Q0.get('t') * 3600 : Math.min(86399, tp.sec);
let playing = false, SPD = 30, selSt = null;
const dayCache = new Map();
let live = null, day = null;
const OUT1 = () => cfg.out === 'A' || cfg.out === 'B', FULL2 = () => cfg.out === 'AB';
const key = c => `${c.ann}|${c.day}|${c.ph}|${c.out}`;

function getDay(c) {
  const k = key(c); if (dayCache.has(k)) return dayCache.get(k);
  const s = E.simFor(c); s.runTo(86400);
  const r = { S: s.S, tot: s.S.tot, ok: s.S.ok, deps: s.S.deps, LAST: s.LAST, ceil: s.CEIL, daily: E.dailyFor(c) };
  dayCache.set(k, r); return r;
}
function rebuild() {
  day = getDay(cfg);
  live = E.simFor(cfg); live.runTo(T);
  renderAll();
}
function seek(t) {
  t = Math.max(0, Math.min(86399, t));
  if (t < live.now - 1e-6) { live = E.simFor(cfg); }
  live.runTo(t); T = t; renderLive();
}

/* ---------- 控制列 ---------- */
(function initControls() {
  const sd = $('selDay');
  const opts = [['avg', '全年平均日']].concat(MN.map((m, i) => ['m' + (i + 1), m + '平均日'])).concat([['peak', '假日尖峰日'], ['cap', '運能檢核：連續派車']]);
  for (const [v, t] of opts) { const o = document.createElement('option'); o.value = v; o.textContent = t; sd.appendChild(o); }
  sd.value = cfg.day;
  sd.onchange = () => { cfg.day = sd.value; rebuild(); };
  const seg = (id, k, num) => {
    const g = $(id);
    for (const b of g.querySelectorAll('button')) {
      const v = num ? +b.dataset.v : b.dataset.v;
      b.classList.toggle('on', v === cfg[k]); b.setAttribute('aria-checked', v === cfg[k]);
      b.onclick = () => { cfg[k] = v; for (const x of g.querySelectorAll('button')) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); } rebuild(); };
    }
  };
  seg('segAnn', 'ann', true); seg('segPh', 'ph', true); seg('segOut', 'out', false);
  for (const b of $('segSpd').querySelectorAll('button')) b.onclick = () => { SPD = +b.dataset.v; for (const x of $('segSpd').querySelectorAll('button')) x.classList.toggle('on', x === b); };
  $('btnPlay').onclick = () => { playing = !playing; $('btnPlay').textContent = playing ? '暫停' : '播放'; $('btnPlay').setAttribute('aria-pressed', playing); last = performance.now(); };
  for (const b of document.querySelectorAll('.jump button')) b.onclick = () => seek(+b.dataset.j * 3600);
})();

/* ---------- 24 小時錶盤 ---------- */
const DC = 150, R0 = 96, R1 = 128;
const ang = t => t / 86400 * 2 * Math.PI - Math.PI / 2;
const pt = (t, r) => [DC + r * Math.cos(ang(t)), DC + r * Math.sin(ang(t))];
function arcPath(t0, t1, r) { const [x0, y0] = pt(t0, r), [x1, y1] = pt(t1, r); const large = ((t1 - t0 + 86400) % 86400) > 43200 ? 1 : 0; return `M${x0} ${y0}A${r} ${r} 0 ${large} 1 ${x1} ${y1}`; }
let dialHand;
function drawDial() {
  const s = clear($('dial'));
  el('circle', { cx: DC, cy: DC, r: R0 - 4, fill: '#f7f9f8', stroke: C.line }, s);
  const mx = Math.max(...day.S.hrCalls, 1);
  for (let h = 0; h < 24; h++) {
    const v = day.S.hrCalls[h], len = (R1 - R0) * v / mx;
    const a0 = h * 3600 + 260, a1 = (h + 1) * 3600 - 260;
    const [x0, y0] = pt(a0, R0), [x1, y1] = pt(a1, R0), [x2, y2] = pt(a1, R0 + Math.max(1.5, len)), [x3, y3] = pt(a0, R0 + Math.max(1.5, len));
    const past = (h + 1) * 3600 <= T;
    el('path', { d: `M${x0} ${y0}L${x3} ${y3}L${x2} ${y2}L${x1} ${y1}Z`, fill: past ? C.teal : C.tealL, 'data-tip': `<b>${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00</b><br>叫車 ${fmt(v)} 人次` }, s);
  }
  for (let h = 0; h < 24; h += 3) { const [x, y] = pt(h * 3600, 141); el('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'svgt svgn', style: 'font-size:13px;fill:#5b6b78' }, s, String(h).padStart(2, '0')); }
  // 維修時段
  const out = /^[AB]$/.test(cfg.out) ? cfg.out : '', full = cfg.out === 'AB';
  const ring = (L, r, t0, t1) => el('path', { d: arcPath(t0, t1, r), stroke: C[L], 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'butt', 'data-tip': `<b>${L} 線維修時段</b><br>${hhmm(t0)}–${hhmm(t1)}` }, s);
  if (out) { el('circle', { cx: DC, cy: DC, r: 84, stroke: C[out], 'stroke-width': 6, fill: 'none', 'stroke-dasharray': '3 3', 'data-tip': `<b>${out} 線全日停駛演練</b>` }, s); }
  else if (full) { el('circle', { cx: DC, cy: DC, r: 84, stroke: C.jade || '#1f9e78', 'stroke-width': 6, fill: 'none', 'data-tip': '<b>雙線全日運轉演練</b><br>夜間不排維修時段' }, s); }
  else { ring('A', 84, 22 * 3600, 3 * 3600); ring('B', 84, 3 * 3600, 8 * 3600); }
  const [ax, ay] = pt(0.5 * 3600, 72), [bx, by] = pt(5.5 * 3600, 72);
  if (!out && !full) { el('text', { x: ax, y: ay + 4, 'text-anchor': 'middle', class: 'svgt', style: 'font-size:11px' }, s, 'A'); el('text', { x: bx, y: by + 4, 'text-anchor': 'middle', class: 'svgt', style: 'font-size:11px' }, s, 'B'); }
  dialHand = el('g', {}, s);
  el('text', { id: 'dT', x: DC, y: DC + 6, 'text-anchor': 'middle', class: 'svgn', style: 'font-size:46px;fill:#0f1e2b' }, s);
  el('text', { id: 'dS', x: DC, y: DC + 30, 'text-anchor': 'middle', class: 'svgt', style: 'font-size:12px' }, s);
  el('text', { x: DC, y: DC - 34, 'text-anchor': 'middle', class: 'svgt', style: 'font-size:11.5px' }, s, '逐時叫車人次');
  updDial();
}
function updDial() {
  clear(dialHand);
  const [x, y] = pt(T, R1 + 2), [x0, y0] = pt(T, 58);
  el('line', { x1: x0, y1: y0, x2: x, y2: y, stroke: C.ink, 'stroke-width': 2 }, dialHand);
  el('circle', { cx: x, cy: y, r: 7, fill: C.ink, stroke: '#fff', 'stroke-width': 2 }, dialHand);
  $('dT').textContent = hhmm(T);
  $('dS').textContent = OUT1() ? `${cfg.out} 線停駛｜單線服務` : FULL2() ? (live.isNight() ? '夜間｜兩線待命' : '日間｜兩線待命') : live.isNight() ? `夜間｜${live.maintLine()} 線維修` : '日間｜兩線待命';
  const d = $('dial'); d.setAttribute('aria-valuenow', Math.floor(T / 60)); d.setAttribute('aria-valuetext', hhmm(T));
}
(function dialInput() {
  const d = $('dial'); let drag = false;
  const toT = e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300 - DC, y = (e.clientY - r.top) / r.height * 300 - DC; let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += 2 * Math.PI; return a / (2 * Math.PI) * 86400; };
  let pend = null, raf = 0;
  const go = t => { pend = t; if (!raf) raf = requestAnimationFrame(() => { raf = 0; const target = pend; T = target; updDial(); if (!drag) seek(target); else if (target > live.now && target - live.now < 4 * 3600) seek(target); }); };
  d.addEventListener('pointerdown', e => { drag = true; d.classList.add('drag'); d.setPointerCapture(e.pointerId); go(toT(e)); });
  d.addEventListener('pointermove', e => { if (drag) go(toT(e)); });
  const up = e => { if (!drag) return; drag = false; d.classList.remove('drag'); seek(toT(e)); };
  d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
  d.addEventListener('keydown', e => { const k = { ArrowRight: 600, ArrowUp: 600, ArrowLeft: -600, ArrowDown: -600, PageUp: 3600, PageDown: -3600 }[e.key]; if (k) { e.preventDefault(); seek((T + k + 86400) % 86400); } });
})();

/* ---------- 指標 ---------- */
function stCls(v, good, warn, hi) { return hi ? (v >= good ? 'st-good' : v >= warn ? 'st-warn' : 'st-bad') : (v <= good ? 'st-good' : v <= warn ? 'st-warn' : 'st-bad'); }
function fleetCounts() {
  const total = cfg.ph === 2 ? 22 : 12, spare = 2;
  let run = 0, stand = 0, maint = 0, formed = 0;
  for (const tr of live.trains) {
    formed += tr.cars;
    if (tr.state === 'trip') run += tr.cars; else if (!live.lineAvail(tr.line)) maint += tr.cars; else stand += tr.cars;
  }
  return { total, spare, run, stand, maint, depot: Math.max(0, total - spare - formed) };
}
function renderKpis() {
  const S = live.S, w = live.waiting(), ceil = live.curCeil();
  $('kTot').innerHTML = fmt(S.tot) + '<small>人次</small>';
  $('kTotD').textContent = `全日模擬 ${fmt(day.tot)} 人次`;
  $('kWait').innerHTML = fmt(w.n) + '<small>人</small>';
  const nq = live.Q.map(q => q.e.length + q.w.length);
  $('kWaitD').textContent = nq.slice(0, live.LAST + 1).map((n, i) => `T${i + 1} ${n}`).join('　');
  const kb = $('kMaxW'); kb.innerHTML = Math.round(w.maxW) + '<small>秒</small>'; kb.className = stCls(w.maxW, ceil * 0.6, ceil);
  $('kCeil').textContent = `隨需候車上限 ${Math.round(ceil)} 秒（${ceil > live.CEIL.two + 1 ? '單線服務' : '兩線待命'}）`;
  const r = day.ok / (day.tot || 1), rb = $('kRate'); rb.innerHTML = (r * 100).toFixed(1) + '<small>%</small>'; rb.className = stCls(r, 0.98, 0.95, true);
  $('kRateD').textContent = `全日模擬，目標 98.0%｜今日至此刻 ${S.tot ? (S.ok / S.tot * 100).toFixed(1) + '%（' + fmt(S.tot) + ' 人次）' : '尚無搭乘'}`;
  const f = fleetCounts(); $('kCars').innerHTML = f.run + `<small>／${f.total} 輛</small>`;
  $('kFleet').textContent = `營運 ${f.total - f.spare}＋備用 ${f.spare}；運行中 ${live.trains.filter(t => t.state === 'trip').length} 列`;
  $('kUtil').innerHTML = (S.seatKm ? (S.paxKm / S.seatKm * 100).toFixed(1) : '—') + '<small>%</small>';
  $('mode').textContent = FULL2() ? `雙線全日運轉演練：夜間不排維修時段，兩線全天候待命（夜間每線一列），候車上限全日 ${Math.round(live.CEIL.two)} 秒。` : OUT1() ? `${cfg.out} 線全日停駛演練：另一線全日服務，候車上限 ${Math.round(live.CEIL.one)} 秒。`
    : live.isNight() ? `夜間 22:00–08:00：${live.maintLine()} 線維修時段，另一線一列服務全線，候車上限 ${Math.round(live.CEIL.one)} 秒。`
      : `日間 08:00–22:00：兩線待命${cfg.ph === 2 ? '，客量高時每線最多兩列連續派車' : ''}，候車上限 ${Math.round(live.CEIL.two)} 秒。`;
}

/* ---------- 路線圖 ---------- */
const RX = ch => 96 + ch / 1874.6 * 840, YA = 100, YB = 160;
function berthCh(tr) {
  if (tr.state !== 'idle') return tr.pos;
  const base = E.ST[tr.term].ch, out = tr.term === 0 ? -1 : 1;
  if (cfg.ph === 1 && tr.term === 2) return base + (tr.berth === 'inner' ? 40 : 8);
  return tr.berth === 'inner' ? base + out * 40 : base + out * 8;
}
function renderRoute() {
  const s = clear($('route')), last = live.LAST, ceil = live.curCeil();
  const lineY = { A: YA, B: YB };
  // 軌道
  for (const L of ['A', 'B']) {
    const av = live.lineAvail(L), y = lineY[L];
    el('line', { x1: RX(-60), x2: RX(E.ST[last].ch + 60), y1: y, y2: y, stroke: av ? C[L] : C.faint, 'stroke-width': av ? 3 : 2, 'stroke-dasharray': av ? '' : '6 5' }, s);
    if (last === 2) el('line', { x1: RX(1095.2), x2: RX(1874.6), y1: y, y2: y, stroke: '#e3e8eb', 'stroke-width': 2, 'stroke-dasharray': '2 6' }, s);
    el('text', { x: 6, y: y + 4, class: 'svgt', style: `font-weight:700;fill:${av ? C.ink : C.faint}` }, s, L + ' 線');
    if (!av) el('text', { x: RX(E.ST[last].ch / 2), y: y - 8, 'text-anchor': 'middle', class: 'svgt' }, s, cfg.out ? '全日停駛演練' : (L === 'A' ? '維修時段 22:00–03:00' : '維修時段 03:00–08:00'));
  }
  // 車站
  for (let i = 0; i < 4; i++) {
    const st = E.ST[i], x = RX(st.ch), on = i <= last;
    const g = el('g', { class: 'stn' + (selSt === i ? ' sel' : ''), tabindex: on ? 0 : -1, role: 'button', 'aria-label': `T${i + 1} ${ST_NAME[i]}` }, s);
    el('rect', { class: 'box', x: x - 15, y: 66, width: 30, height: 128, rx: 6, fill: on ? '#f2f5f4' : '#fafbfb', stroke: on ? '#c9d2d8' : '#eceff1' }, g);
    el('text', { x, y: 30, 'text-anchor': 'middle', class: 'svgn', style: `font-size:18px;fill:${on ? C.ink : C.faint}` }, g, 'T' + (i + 1));
    el('text', { x, y: 48, 'text-anchor': 'middle', class: 'svgt', style: on ? '' : 'fill:#b3bcc3' }, g, on ? ST_NAME[i] : ST_NAME[i] + '（第二階段）');
    if (on) {
      const q = live.Q[i], e = q.e.length, w = q.w.length;
      const oe = e ? live.now - q.e[0].t0 : 0, ow = w ? live.now - q.w[0].t0 : 0;
      const col = t => t > ceil ? C.bad : t > ceil * 0.6 ? C.warn : C.good;
      const tx = [];
      if (i < last) tx.push(['▶', e, oe]); if (i > 0) tx.push(['◀', w, ow]);
      tx.forEach(([a, n, o], k) => {
        const yy = 216 + k * 18;
        el('circle', { cx: x - 22, cy: yy - 4, r: 4, fill: n ? col(o) : '#d5dde2' }, g);
        el('text', { x: x - 14, y: yy, class: 'svgt', style: 'fill:#0f1e2b' }, g, `${a} ${n} 人`);
      });
      g.setAttribute('data-tip', `<b>T${i + 1} ${ST_NAME[i]}</b><br>東行候車 ${e} 人${e ? `（最久 ${Math.round(oe)} 秒）` : ''}<br>西行候車 ${w} 人${w ? `（最久 ${Math.round(ow)} 秒）` : ''}<br>全日上車 ${fmt(day.S.stBoard[i])} 人次`);
      g.onclick = () => { selSt = selSt === i ? null : i; renderRoute(); renderOD(); };
      g.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); g.onclick(); } };
    }
  }
  // 列車
  for (const tr of live.trains) {
    const ch = berthCh(tr), y = lineY[tr.line], wpx = tr.cars * 9 + 6, x = RX(ch) - wpx / 2;
    const av = live.lineAvail(tr.line), col = av || tr.state === 'trip' ? C[tr.line] : C.faint;
    const g = el('g', { 'data-tip': `<b>${tr.id}</b>｜${stateTxt(tr)}<br>${tr.cars} 車 ${tr.cars * 6} 座｜乘客 ${tr.pax.length} 人<br>${tr.state === 'trip' ? '速度 ' + (tr.v * 3.6).toFixed(0) + ' km/h' : '位於 T' + (tr.term + 1)}` }, s);
    el('rect', { x: x - 3, y: y - 14, width: wpx + 6, height: 28, fill: 'transparent' }, g);
    el('rect', { x, y: y - 8, width: wpx, height: 16, rx: 3, fill: col, stroke: '#fff', 'stroke-width': 2 }, g);
    const fill = tr.pax.length / (tr.cars * 6);
    if (fill > 0) el('rect', { x: x + 3, y: y + 2, width: Math.max(1, (wpx - 6) * fill), height: 3, rx: 1.5, fill: '#fff' }, g);
    for (let c = 1; c < tr.cars; c++) el('line', { x1: x + 3 + c * 9, x2: x + 3 + c * 9, y1: y - 6, y2: y - 1, stroke: 'rgba(255,255,255,.6)' }, g);
    if (tr.state === 'trip') { const ax = tr.dir > 0 ? x + wpx + 4 : x - 4, d = tr.dir > 0 ? 1 : -1; el('path', { d: `M${ax} ${y - 5}L${ax + d * 6} ${y}L${ax} ${y + 5}Z`, fill: col }, g); }
    el('text', { x: x + wpx / 2, y: ((tr.line === 'A') !== (tr.state === 'idle' && tr.berth === 'exit')) ? y - 13 : y + 22, 'text-anchor': 'middle', class: 'svgt', style: 'font-size:11px' }, g, `${tr.id}${tr.pax.length ? '・' + tr.pax.length + '人' : ''}`);
  }
}
function stateTxt(tr) { if (tr.state === 'trip') { const g = tr.trip.segs[tr.seg]; return g && g.type === 'dwell' ? `停靠 T${g.st + 1}` : (tr.dir > 0 ? '東行運行' : '西行運行'); } return live.lineAvail(tr.line) ? '端站待命' : '維修時段存車'; }

/* ---------- 逐時圖 ---------- */
function axes(s, W, H, m, ymax, ticks, fmtY) {
  for (let i = 0; i <= ticks; i++) {
    const v = ymax * i / ticks, y = H - m.b - (H - m.t - m.b) * i / ticks;
    el('line', { x1: m.l, x2: W - m.r, y1: y, y2: y, stroke: i ? '#eef1f3' : '#c9d2d8' }, s);
    el('text', { x: m.l - 6, y: y + 4, 'text-anchor': 'end', class: 'svgt', style: 'font-size:11px' }, s, fmtY(v));
  }
}
const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v || 1))); for (const k of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (k * p >= v) return k * p; return 10 * p; };
function renderHourly() {
  const s = clear($('hr')), W = 720, H = 240, m = { l: 44, r: 54, t: 14, b: 26 }, S = day.S, L = live.S;
  const seats = S.hrSeatE.map((v, i) => v + S.hrSeatW[i]), calls = S.hrCalls;
  const lSeats = L.hrSeatE.map((v, i) => v + L.hrSeatW[i]), lCalls = L.hrCalls;
  const ymax = nice(Math.max(...seats, ...calls) * 1.05);
  axes(s, W, H, m, ymax, 4, v => fmt(v));
  const bw = (W - m.l - m.r) / 24, Y = v => H - m.b - (H - m.t - m.b) * v / ymax, nowH = T / 3600, cur = Math.floor(nowH);
  const hh = h => String(h).padStart(2, '0');
  for (let h = 0; h < 24; h++) {
    const x = m.l + h * bw;
    // 當日模擬預估：淺框
    if (h >= cur && calls[h] > 0) el('path', { d: barPath(x + 2.5, Y(calls[h]), bw - 5, Y(0) - Y(calls[h])), fill: '#f1f7f9', stroke: C.tealL, 'stroke-width': 1, 'stroke-dasharray': h > cur ? '3 2' : '' }, s);
    // 已發生：實心
    const v = h < cur ? lCalls[h] : h === cur ? lCalls[h] : 0, hgt = Y(0) - Y(v);
    if (v > 0) el('path', { d: barPath(x + 2, Y(v), bw - 4, hgt), fill: C.teal }, s);
    let tip = `<b>${hh(h)}:00–${hh(h + 1)}:00</b>`;
    if (h < cur) tip += `<br>叫車 ${fmt(lCalls[h])} 人次<br>提供座位 ${fmt(lSeats[h])} 座（東 ${fmt(L.hrSeatE[h])}／西 ${fmt(L.hrSeatW[h])}）<br>平均候車 ${L.hrBoard[h] ? Math.round(L.hrWaitSum[h] / L.hrBoard[h]) : '—'} 秒`;
    else if (h === cur) tip += `（進行中，至 ${hhmm(T)}）<br>叫車 ${fmt(lCalls[h])} 人次｜本時段預估 ${fmt(calls[h])}<br>已提供座位 ${fmt(lSeats[h])} 座｜本時段預估 ${fmt(seats[h])}`;
    else tip += `（預估）<br>叫車 ${fmt(calls[h])} 人次<br>提供座位 ${fmt(seats[h])} 座`;
    el('rect', { x, y: m.t, width: bw, height: H - m.t - m.b, fill: 'transparent', 'data-tip': tip }, s);
    if (h % 3 === 0) el('text', { x: x + bw / 2, y: H - 8, 'text-anchor': 'middle', class: 'svgt svgn', style: 'font-size:12px' }, s, hh(h));
  }
  const cx = h => m.l + h * bw + bw / 2;
  if (cur > 0) { let d = ''; for (let h = 0; h < cur; h++) d += (h ? 'L' : 'M') + cx(h) + ' ' + Y(lSeats[h]); el('path', { d, fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-linejoin': 'round', 'pointer-events': 'none' }, s); }
  { let d = ''; for (let h = Math.max(0, cur - 1); h < 24; h++) d += (h === Math.max(0, cur - 1) ? 'M' : 'L') + cx(h) + ' ' + Y(h < cur ? lSeats[h] : seats[h]); el('path', { d, fill: 'none', stroke: C.faint, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', 'pointer-events': 'none' }, s); }
  el('text', { x: W - m.r + 6, y: Y(seats[23]) + 4, class: 'svgt', style: 'fill:#0f1e2b;font-size:11.5px' }, s, '提供座位');
  const xn = m.l + nowH * bw;
  el('line', { x1: xn, x2: xn, y1: m.t - 4, y2: H - m.b, stroke: C.ink, 'stroke-dasharray': '3 3', 'pointer-events': 'none' }, s);
  el('text', { x: xn + 4, y: m.t + 2, class: 'svgt', style: 'fill:#0f1e2b;font-size:11px;paint-order:stroke;stroke:#fff;stroke-width:4px' }, s, '此刻 ' + hhmm(T));
  const sumC = lCalls.reduce((p, q) => p + q, 0), sumS = lSeats.reduce((p, q) => p + q, 0);
  $('lgHr').innerHTML = `<span><i style="background:${C.teal}"></i>叫車人次（已發生）</span><span><i style="background:#f1f7f9;box-shadow:inset 0 0 0 1px ${C.tealL}"></i>當日模擬預估</span><span><i class="ln" style="background:${C.ink}"></i>提供座位（兩方向合計）</span><span>今日至此刻：叫車 ${fmt(sumC)} 人次、提供座位 ${fmt(sumS)} 座</span>`;
  $('hrNote').textContent = '播放時逐時累積；淺框為此刻之後的當日模擬預估';
  let tb = '<table><thead><tr><th>時段</th><th>狀態</th><th>叫車</th><th>提供座位</th><th>平均候車(秒)</th><th>上限內比率</th></tr></thead><tbody>';
  for (let h = 0; h < 24; h++) { const X = h <= cur ? L : S, st = h < cur ? '已發生' : h === cur ? '進行中' : '預估';
    tb += `<tr><td>${hh(h)}:00</td><td>${st}</td><td>${fmt(X.hrCalls[h])}</td><td>${fmt(X.hrSeatE[h] + X.hrSeatW[h])}</td><td>${X.hrBoard[h] ? Math.round(X.hrWaitSum[h] / X.hrBoard[h]) : '—'}</td><td>${X.hrBoard[h] ? pct(X.hrOk[h] / X.hrBoard[h]) : '—'}</td></tr>`; }
  $('hrTbl').innerHTML = tb + '</tbody></table>';
}
function barPath(x, y, w, h) { const r = Math.min(4, w / 2, h); return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`; }

/* ---------- 候車分布 ---------- */
function renderWaits() {
  const s = clear($('wd')), W = 420, H = 240, m = { l: 40, r: 10, t: 22, b: 28 }, S = day.S, L = live.S, n = S.waitBins.length;
  const ymax = nice(Math.max(...S.waitBins, ...L.waitBins, 1) * 1.08);
  axes(s, W, H, m, ymax, 4, v => fmt(v));
  const bw = (W - m.l - m.r) / n, Y = v => H - m.b - (H - m.t - m.b) * v / ymax;
  const lt = L.tot || 0, dt = S.tot || 1;
  for (let i = 0; i < n; i++) {
    const x = m.l + i * bw, dv = S.waitBins[i], lv = L.waitBins[i];
    if (dv > 0) el('path', { d: barPath(x + 2.5, Y(dv), bw - 5, Y(0) - Y(dv)), fill: '#f1f7f9', stroke: C.tealL, 'stroke-width': 1, 'stroke-dasharray': '3 2' }, s);
    if (lv > 0) el('path', { d: barPath(x + 2, Y(lv), bw - 4, Y(0) - Y(lv)), fill: C.teal }, s);
    const lab = `候車 ${i}${i === n - 1 ? ' 分鐘以上' : '–' + (i + 1) + ' 分鐘'}`;
    el('rect', { x, y: m.t, width: bw, height: H - m.t - m.b, fill: 'transparent', 'data-tip': `<b>${lab}</b><br>至此刻 ${fmt(lv)} 人次${lt ? '（' + pct(lv / lt) + '）' : ''}<br>全日預估 ${fmt(dv)} 人次（${pct(dv / dt)}）` }, s);
    if (i % 2 === 0) el('text', { x: x + bw / 2, y: H - 10, 'text-anchor': 'middle', class: 'svgt svgn', style: 'font-size:12px' }, s, i + (i === n - 1 ? '+' : ''));
  }
  el('text', { x: W - m.r, y: H - 10, 'text-anchor': 'end', class: 'svgt', style: 'font-size:11px' }, s, '分鐘');
  for (const [v, lab] of [[day.ceil.two, '日間上限'], [day.ceil.one, '夜間上限']]) {
    const x = m.l + v / 60 * bw;
    el('line', { x1: x, x2: x, y1: m.t - 6, y2: H - m.b, stroke: C.ink, 'stroke-dasharray': '3 3' }, s);
    el('text', { x: x + 4, y: m.t - 8, class: 'svgt', style: 'fill:#0f1e2b;font-size:11px' }, s, `${lab} ${Math.round(v)}s`);
  }
  $('wNote').textContent = `今日 00:00 至 ${hhmm(T)}；淺框為全日預估`;
  $('wFoot').textContent = `全日 ${fmt(S.tot)} 人次：平均候車 ${Math.round(S.waitSum / dt)} 秒，候車在上限內 ${pct(S.ok / dt)}。`
    + (lt ? `今日至此刻 ${fmt(lt)} 人次，平均 ${Math.round(L.waitSum / lt)} 秒。` : '今日至此刻尚無搭乘。');
}

/* ---------- 起訖 ---------- */
function renderOD() {
  const g = $('odGrid'), n = live.LAST + 1, od = live.S.od, dod = day.S.od;
  let mx = 1, lt = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { mx = Math.max(mx, dod[i][j]); lt += od[i][j]; }
  g.style.gridTemplateColumns = `3.2em repeat(${n},1fr)`;
  let h = '<div></div>'; for (let j = 0; j < n; j++) h += `<div class="h">往 T${j + 1}</div>`;
  for (let i = 0; i < n; i++) {
    h += `<div class="r">T${i + 1}</div>`;
    for (let j = 0; j < n; j++) {
      if (i === j) { h += '<div class="c na" aria-hidden="true"></div>'; continue; }
      const v = od[i][j], u = Math.min(1, v / mx), bg = v ? mixc('#eaf3f6', '#0b4f66', u) : '#fff', fg = u > 0.5 ? '#fff' : C.ink;
      const sel = selSt !== null && (i === selSt || j === selSt);
      const dim = selSt !== null && !sel ? 'opacity:.35;' : '';
      const bd = v ? '' : 'box-shadow:inset 0 0 0 1px #dfe5ea;';
      h += `<div class="c${sel ? ' sel' : ''}" style="background:${bg};color:${fg};${bd}${dim}" data-tip="<b>T${i + 1} ${ST_NAME[i]} → T${j + 1} ${ST_NAME[j]}</b><br>至此刻 ${fmt(v)} 人次${lt ? '（' + pct(v / lt) + '）' : ''}<br>全日預估 ${fmt(dod[i][j])} 人次">${fmt(v)}</div>`;
    }
  }
  g.innerHTML = h;
  $('odNote').textContent = selSt === null ? `今日 00:00 至 ${hhmm(T)} 累計；列為上車站、欄為下車站；點選路線圖車站可篩選` : `已篩選 T${selSt + 1} ${ST_NAME[selSt]}（再點一次取消）；至 ${hhmm(T)} 累計`;
}
function mixc(a, b, u) { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); const A = p(a), B = p(b); return 'rgb(' + A.map((x, i) => Math.round(x + (B[i] - x) * u)).join(',') + ')'; }

/* ---------- 車隊 ---------- */
function renderFleet() {
  const f = fleetCounts();
  const parts = [['運行中', f.run, C.teal, ''], ['端站待命', f.stand, '#6fb3c6', ''], ['維修時段存車', f.maint, '#9aa6af', 'background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.55) 0 3px,transparent 3px 7px)'], ['車庫未編組', f.depot, '#d5dde2', ''], ['備用', f.spare, '#fff', 'box-shadow:inset 0 0 0 1px #b9c3ca']];
  $('fleetBar').innerHTML = `<div class="bar">${parts.filter(p => p[1] > 0).map(p => `<div style="flex-grow:${p[1]};background-color:${p[2]};${p[3]}" data-tip="<b>${p[0]}</b><br>${p[1]} 輛"></div>`).join('')}</div>
   <div class="lg">${parts.map(p => `<span><i style="background-color:${p[2]};${p[3]}"></i>${p[0]} <b>${p[1]}</b></span>`).join('')}</div>`;
  $('fleetNote').textContent = `車隊 ${f.total} 輛（營運 ${f.total - f.spare}＋備用 ${f.spare}），每列 1～5 車`;
  const tb = live.trains.map(tr => `<tr><td><span class="sw" style="background:${C[tr.line]}"></span>${tr.id}</td><td>${stateTxt(tr)}</td><td>${tr.cars}</td><td>${tr.pax.length}</td><td>${tr.state === 'trip' ? (tr.pos / 1000).toFixed(2) + ' km' : 'T' + (tr.term + 1)}</td></tr>`).join('');
  $('trBody').innerHTML = tb;
}
function drawMaint() {
  const s = clear($('maint')), W = 820, l = 44, r = 8, X = h => l + (W - l - r) * h / 24;
  for (let h = 0; h <= 24; h += 3) { el('line', { x1: X(h), x2: X(h), y1: 8, y2: 66, stroke: '#eef1f3' }, s); el('text', { x: X(h), y: 84, 'text-anchor': 'middle', class: 'svgt svgn', style: 'font-size:12px' }, s, String(h).padStart(2, '0')); }
  const row = (L, y, spans, tip) => {
    el('text', { x: 0, y: y + 13, class: 'svgt', style: 'font-weight:700;fill:#0f1e2b' }, s, L + ' 線');
    el('rect', { x: X(0), y, width: X(24) - X(0), height: 18, rx: 3, fill: '#f2f5f4' }, s);
    for (const [a, b] of spans) el('rect', { x: X(a), y, width: X(b) - X(a), height: 18, rx: 3, fill: C[L], 'data-tip': tip }, s);
  };
  if (FULL2()) { row('A', 12, [], ''); row('B', 40, [], ''); el('text', { x: 444, y: 34, 'text-anchor': 'middle', class: 'svgt' }, s, '雙線全日運轉演練：不排維修時段'); }
  else if (OUT1()) { row('A', 12, cfg.out === 'A' ? [[0, 24]] : [], '<b>A 線全日停駛演練</b>'); row('B', 40, cfg.out === 'B' ? [[0, 24]] : [], '<b>B 線全日停駛演練</b>'); }
  else { row('A', 12, [[0, 3], [22, 24]], '<b>A 線維修時段</b><br>22:00–03:00'); row('B', 40, [[3, 8]], '<b>B 線維修時段</b><br>03:00–08:00'); }
  el('line', { id: 'mNow', x1: X(T / 3600), x2: X(T / 3600), y1: 4, y2: 70, stroke: C.ink, 'stroke-width': 2 }, s);
  window._mX = X;
}

/* ---------- 全年 ---------- */
function renderAnnual() {
  const s = clear($('yr')), W = 720, H = 250, m = { l: 52, r: 16, t: 18, b: 30 };
  const ride = MON.share.map(x => x * cfg.ann), hist = MON.share.map(x => x * MON.base);
  const ymax = nice(Math.max(...ride) * 1.08);
  axes(s, W, H, m, ymax, 4, v => v >= 10000 ? (v / 10000) + ' 萬' : fmt(v));
  const bw = (W - m.l - m.r) / 12, Y = v => H - m.b - (H - m.t - m.b) * v / ymax;
  const selM = /^m\d+$/.test(cfg.day) ? +cfg.day.slice(1) - 1 : -1;
  let cum = 0;
  ride.forEach((v, i) => {
    cum += v; const x = m.l + i * bw, hgt = Y(0) - Y(v);
    el('path', { d: barPath(x + 6, Y(v), bw - 12, hgt), fill: i === selM ? C.teal : C.tealL }, s);
    const g = el('rect', { x, y: m.t, width: bw, height: H - m.t - m.b, fill: 'transparent', style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': MN[i] + '平均日',
      'data-tip': `<b>${MN[i]}</b>　占全年 ${pct(MON.share[i])}<br>纜車運量 ${fmt(v)} 人次｜平均日 ${fmt(v / MON.days[i])} 人次<br>歷史遊客 ${fmt(hist[i])} 人次<br>累計至本月 ${fmt(cum)} 人次（${pct(cum / cfg.ann)}）` }, s);
    const pick = () => { cfg.day = 'm' + (i + 1); $('selDay').value = cfg.day; rebuild(); };
    g.onclick = pick; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
    el('text', { x: x + bw / 2, y: H - 10, 'text-anchor': 'middle', class: 'svgt', style: i === selM ? 'fill:#0f1e2b;font-weight:700' : '' }, s, MN[i]);
  });
  let d = ''; hist.forEach((v, i) => { d += (i ? 'L' : 'M') + (m.l + i * bw + bw / 2) + ' ' + Y(v); });
  el('path', { d, fill: 'none', stroke: C.ink, 'stroke-width': 2, 'pointer-events': 'none' }, s);
  hist.forEach((v, i) => el('circle', { cx: m.l + i * bw + bw / 2, cy: Y(v), r: 4, fill: C.ink, stroke: '#fff', 'stroke-width': 2, 'pointer-events': 'none' }, s));
  el('text', { x: m.l + 11.5 * bw, y: Y(hist[11]) - 10, 'text-anchor': 'middle', class: 'svgt', style: 'fill:#0f1e2b;font-size:11.5px;paint-order:stroke;stroke:#fff;stroke-width:4px' }, s, '歷史遊客');
  $('lgYr').innerHTML = `<span><i style="background:${C.tealL}"></i>纜車運量（年 ${fmt(cfg.ann)} 人次 × 月別比例）</span><span><i class="ln" style="background:${C.ink}"></i>虎頭埤歷史遊客（基礎 ${fmt(MON.base)} 人次 × 月別比例）</span>`;
  const hi = MON.share.indexOf(Math.max(...MON.share)), lo = MON.share.indexOf(Math.min(...MON.share));
  $('yrFoot').textContent = `月別比例最高 ${MN[hi]} ${pct(MON.share[hi])}、最低 ${MN[lo]} ${pct(MON.share[lo])}；${MN[hi]}平均日 ${fmt(ride[hi] / MON.days[hi])} 人次，為全年平均日 ${fmt(cfg.ann / 365)} 人次的 ${(ride[hi] / MON.days[hi] / (cfg.ann / 365)).toFixed(2)} 倍。`;
}

/* ---------- 三情境 ---------- */
let cmpRows = null;
function renderCmp() {
  const anns = [650000, 750000, 850000], labs = ['保守', '主情境', '壓力'];
  if (!cmpRows) {
    $('cmp').innerHTML = '<tbody><tr><td>模擬中…</td></tr></tbody>';
    cmpRows = []; let k = 0;
    const next = () => {
      const a = anns[k], r = getDay({ ann: a, day: 'avg', ph: 2, out: '' }), S = r.S;
      const hi = MON.share.indexOf(Math.max(...MON.share));
      cmpRows.push({ a, daily: a / 365, pk: a * MON.share[hi] / MON.days[hi], tot: S.tot, rate: S.ok / S.tot, avgW: S.waitSum / S.tot, deps: S.deps, util: S.paxKm / S.seatKm });
      if (++k < anns.length) setTimeout(next, 30); else renderCmp();
    };
    setTimeout(next, 60); return;
  }
  if (cmpRows.length < 3) return;
  const on = i => anns[i] === cfg.ann ? ' class="on"' : '';
  const row = (t, f) => `<tr><td>${t}</td>${cmpRows.map((r, i) => `<td${on(i)}>${f(r)}</td>`).join('')}</tr>`;
  $('cmp').innerHTML = `<thead><tr><th></th>${cmpRows.map((r, i) => `<th${on(i)}>${labs[i]}<br>${r.a / 10000} 萬</th>`).join('')}</tr></thead><tbody>
   ${row('平均日運量', r => fmt(r.daily))}${row('尖峰月平均日', r => fmt(r.pk))}${row('模擬日搭乘', r => fmt(r.tot))}
   ${row('隨需達成率', r => pct(r.rate))}${row('平均候車', r => Math.round(r.avgW) + ' 秒')}${row('發車班次', r => fmt(r.deps))}${row('座位利用率', r => pct(r.util))}</tbody>`;
}

/* ---------- 派車紀錄 ---------- */
function renderLog() {
  const ev = live.events;
  $('occN').textContent = `最近 ${ev.length} 筆`;
  if (!$('occ').open) return;
  $('log').innerHTML = ev.slice(0, 60).map(e => {
    const p = e.p; let t;
    if (e.k === 'dep') t = `${p.tr} ${p.cars} 車自 ${p.st} ${p.dir}發車（${esc(p.why)}）`;
    else if (e.k === 're') t = `${p.tr} 於 ${p.st} 編組變更 ${p.a}→${p.b} 車`;
    else if (e.k === 'ms') t = `<span class="mt">${p.line} 線進入維修時段，停止受理派車</span>`;
    else t = `<span class="mt">${p.line} 線維修時段結束，恢復待命</span>`;
    return `<div><span class="tm">${hhmm(e.t)}</span>${t}</div>`;
  }).join('');
}
$('occ').addEventListener('toggle', renderLog);

/* ---------- 提示框 ---------- */
(function tips() {
  const tip = $('tip');
  const show = e => { const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { tip.hidden = true; return; } tip.innerHTML = t.getAttribute('data-tip'); tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 14, y = e.clientY + 14; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14; tip.style.left = x + 'px'; tip.style.top = y + 'px'; };
  document.addEventListener('pointermove', show); document.addEventListener('pointerleave', () => tip.hidden = true);
  document.addEventListener('scroll', () => tip.hidden = true, { passive: true });
})();

/* ---------- 主迴圈 ---------- */
function renderLive() { updDial(); renderKpis(); renderRoute(); renderFleet(); renderWaits(); renderOD(); renderLog(); const mn = $('mNow'); if (mn) { const x = window._mX(T / 3600); mn.setAttribute('x1', x); mn.setAttribute('x2', x); } renderHourly(); if (Math.floor(T / 3600) !== lastHr) { lastHr = Math.floor(T / 3600); drawDial(); } }
let lastHr = -1;
function renderAll() { lastHr = Math.floor(T / 3600); drawDial(); renderKpis(); renderRoute(); renderHourly(); renderWaits(); renderOD(); renderFleet(); drawMaint(); renderAnnual(); renderCmp(); renderLog(); }
let last = performance.now(), acc = 0;
function frame(ts) {
  const real = Math.min(0.1, (ts - last) / 1000); last = ts;
  if (playing) {
    let t = T + real * SPD;
    if (t >= 86400) { t = 0; live = E.simFor(cfg); }
    live.runTo(t); T = t;
    renderRoute(); acc += real;
    if (acc > 0.2) { acc = 0; renderLive(); }
  }
  requestAnimationFrame(frame);
}
rebuild();
requestAnimationFrame(frame);
