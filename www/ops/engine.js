/* 虎頭埤纜車 隨需發車派車引擎（無畫面版）
   派車邏輯與定案參數取自 sim/classic（全天候隨需發車 營運動態模擬），
   改為可指定日需求、亂數種子，並累計整日運量與服務水準統計。 */
(function (root) {
"use strict";
const A_ACC = 1.0, DWELL = 30, TURN = 60, TURN_PAIR = 62.9, FOLLOW = 58, SEATS = 6, CONT_RATE = 100;
const ST = [{ id: 'T1', ch: 0, el: 52.60 }, { id: 'T2', ch: 796.0, el: 68.60 }, { id: 'T3', ch: 1095.2, el: 69.00 }, { id: 'T4', ch: 1874.6, el: 66.00 }];
const LEG_OFF = { '0-1': 89.4, '1-2': 41.1, '2-3': 91.6 };
const CEIL = { 1: { two: 220.5, one: 381 }, 2: { two: 342.1, one: 624.2 } };
const HSHARE = [0.3, 0.2, 0.2, 0.2, 0.2, 0.3, 0.8, 1.8, 4.0, 6.5, 8.5, 9.0, 8.6, 8.6, 9.0, 8.8, 8.0, 6.6, 5.0, 3.8, 3.0, 2.2, 1.2, 0.6];
const HSUM = HSHARE.reduce((a, b) => a + b, 0);

function vlim(s) {
  let v = 40;
  if (s < 10) v = Math.min(v, 30);
  if (Math.abs(s - 446) < 35 || Math.abs(s - 1424.7) < 35) v = Math.min(v, 30);
  if (s > 796 && s < 808) v = Math.min(v, 18);
  if (s > 1095.2 && s < 1126.3) v = Math.min(v, 18); else if (s >= 1126.3 && s < 1145) v = Math.min(v, 34);
  if (s > 1864) v = Math.min(v, 30);
  return v / 3.6;
}
function buildLeg(a, b) {
  const sA = ST[a].ch, sB = ST[b].ch, L = Math.abs(sB - sA), n = Math.ceil(L / 0.5), d = L / n, sg = Math.sign(sB - sA);
  const v = new Float64Array(n + 1), t = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) v[i] = Math.min(vlim(sA + sg * i * d), Math.sqrt(v[i - 1] * v[i - 1] + 2 * A_ACC * d));
  v[n] = 0; for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * A_ACC * d));
  v[0] = 0;
  for (let i = 1; i <= n; i++) t[i] = t[i - 1] + 2 * d / Math.max(v[i - 1] + v[i], 1e-6);
  const key = a < b ? `${a}-${b}` : `${b}-${a}`, To = LEG_OFF[key], Tk = t[n];
  let f = 1, hold = 0; if (Tk > To) f = To / Tk; else hold = To - Tk;
  for (let i = 0; i <= n; i++) t[i] *= f;
  return { a, b, sA, sB, sg, n, d, v, t, f, move: t[n], hold };
}
function legPos(L, tau) {
  if (tau <= 0) return { s: L.sA, v: 0 }; if (tau >= L.move) return { s: L.sB, v: 0 };
  let lo = 0, hi = L.n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L.t[m] <= tau) lo = m; else hi = m; }
  const r = (tau - L.t[lo]) / (L.t[hi] - L.t[lo] || 1);
  return { s: L.sA + L.sg * (lo + r) * L.d, v: (L.v[lo] + (L.v[hi] - L.v[lo]) * r) / L.f };
}
const LEGS = {}; for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) { LEGS[`${a}>${b}`] = buildLeg(a, b); LEGS[`${b}>${a}`] = buildLeg(b, a); }

function buildTrips(PH) {
  const LAST = PH === 2 ? 3 : 2, TRIP = {};
  for (const d of [1, -1]) {
    const seq = []; if (d > 0) for (let i = 0; i <= LAST; i++) seq.push(i); else for (let i = LAST; i >= 0; i--) seq.push(i);
    const segs = [], arr = [], dep = []; let t = 0; arr[seq[0]] = 0; dep[seq[0]] = 0;
    for (let i = 0; i < seq.length - 1; i++) {
      const L = LEGS[`${seq[i]}>${seq[i + 1]}`];
      segs.push({ type: 'move', L, t0: t, dur: L.move }); t += L.move; arr[seq[i + 1]] = t;
      const mid = i < seq.length - 2, dw = L.hold + (mid ? DWELL : 0);
      segs.push({ type: 'dwell', st: seq[i + 1], t0: t, dur: dw, mid }); t += dw; dep[seq[i + 1]] = t;
    }
    TRIP[d] = { segs, total: t, arr, dep, seq };
  }
  return { LAST, TRIP };
}
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* opts: phase 1|2, daily（日叫車人次）, cap（連續派車檢核）, seed */
function createSim(opts) {
  const PH = opts.phase === 1 ? 1 : 2, DAILY = opts.daily, CAPMODE = !!opts.cap, OUT = opts.outage === 'A' || opts.outage === 'B' ? opts.outage : null, FULL = opts.outage === 'AB';
  const rng = mulberry(opts.seed || 20261129);
  const { LAST, TRIP } = buildTrips(PH);
  const timeTo = (d, s) => TRIP[d].arr[s];
  let now = 0, trains = [], lines = {}, Q, events = [], lastMaint, accGen = 0, accDisp = 0, accHist = 0;
  const S = {
    calls: 0, ok: 0, tot: 0, recent: [], board: [], seat: [],
    hrCalls: new Array(24).fill(0), hrBoard: new Array(24).fill(0), hrWaitSum: new Array(24).fill(0), hrOk: new Array(24).fill(0),
    hrSeatE: new Array(24).fill(0), hrSeatW: new Array(24).fill(0), hrPaxE: new Array(24).fill(0), hrPaxW: new Array(24).fill(0),
    hrMaxW: new Array(24).fill(0), hrCarSec: new Array(24).fill(0), hrRunSec: new Array(24).fill(0),
    od: Array.from({ length: 4 }, () => [0, 0, 0, 0]), waitBins: new Array(14).fill(0), waitSum: 0, maxW: 0,
    deps: 0, carKm: 0, seatKm: 0, paxKm: 0, stBoard: [0, 0, 0, 0]
  };
  function mkTrain(line, idx, term, berth) {
    return { id: line + idx, line, idx, state: 'idle', term, berth, dirOut: term === 0 ? 1 : -1, dir: term === 0 ? 1 : -1, arrivedAt: -1e9,
      cars: 3, pax: [], trip: null, tripStart: 0, seg: 0, lastDep: -1e9, hist: [], pos: ST[term].ch, v: 0 };
  }
  for (const [L, term] of [['A', 0], ['B', LAST]]) {
    const arr = [mkTrain(L, 1, term, 'inner')];
    if (PH === 2) arr.push(mkTrain(L, 2, term, 'exit'));
    lines[L] = { trains: arr, active: arr[0], lastDep: -1e9, lastDepTerm: -1 };
    trains.push(...arr);
  }
  Q = ST.map(() => ({ e: [], w: [] }));

  const hourOf = t => ((t % 86400) + 86400) % 86400 / 3600;
  const isNight = (t = now) => { const h = hourOf(t); return h >= 22 || h < 8; };
  const maintLine = (t = now) => { if (OUT) return OUT; if (FULL) return null; const h = hourOf(t); if (h >= 22 || h < 3) return 'A'; if (h < 8) return 'B'; return null; };
  const lineAvail = L => maintLine() !== L;
  const allow2 = L => PH === 2 && !isNight() && lineAvail(L);
  const curCeil = () => FULL ? CEIL[PH].two : (isNight() || OUT) ? CEIL[PH].one : CEIL[PH].two;
  const other = tr => lines[tr.line].trains.find(x => x !== tr);
  lastMaint = maintLine();

  function lambdaNow() { const h = Math.floor(hourOf(now)); return DAILY * (HSHARE[h] / HSUM) / 3600; }
  function gauss() { return Math.sqrt(-2 * Math.log(rng() || 1e-9)) * Math.cos(2 * Math.PI * rng()); }
  function poisson(l) { if (l <= 0) return 0; if (l > 30) return Math.max(0, Math.round(l + Math.sqrt(l) * gauss())); let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= rng(); } while (p > L); return k - 1; }
  function pickW(w) { const s = w.reduce((a, b) => a + b, 0); let r = rng() * s; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; } return w.length - 1; }
  function genPax(dt) {
    const n = poisson(lambdaNow() * dt), h = hourOf(now);
    for (let k = 0; k < n; k++) {
      let wo, wd;
      if (h < 12) { wo = [0.50, 0.15, 0.20, 0.15]; wd = [0.12, 0.22, 0.30, 0.36]; }
      else if (h < 15) { wo = [0.32, 0.20, 0.24, 0.24]; wd = [0.30, 0.20, 0.25, 0.25]; }
      else { wo = [0.18, 0.20, 0.30, 0.32]; wd = [0.50, 0.18, 0.20, 0.12]; }
      wo = wo.slice(0, LAST + 1); wd = wd.slice(0, LAST + 1);
      const o = pickW(wo), de = pickW(wd.map((x, i) => i === o ? 0 : x));
      const p = { t0: now, o, de, ceil: curCeil() };
      (de > o ? Q[o].e : Q[o].w).push(p);
      S.calls++; S.hrCalls[Math.floor(h)]++; S.recent.push(now);
    }
  }
  const cap = tr => tr.cars * SEATS;
  const qOf = (s, d) => d > 0 ? Q[s].e : Q[s].w;
  function board(tr, s) {
    const q = qOf(s, tr.dir); let free = cap(tr) - tr.pax.length;
    while (free > 0 && q.length) {
      const p = q.shift(), w = now - p.t0, ok = w <= p.ceil + 1; tr.pax.push(p); free--;
      S.board.push({ t: now, d: tr.dir, w, ok }); S.tot++; if (ok) S.ok++;
      const h = Math.floor(hourOf(p.t0)); S.hrWaitSum[h] += w; S.hrBoard[h]++; if (ok) S.hrOk[h]++; if (w > S.hrMaxW[h]) S.hrMaxW[h] = w;
      S.od[p.o][p.de]++; S.stBoard[s]++; S.waitSum += w; if (w > S.maxW) S.maxW = w;
      S.waitBins[Math.min(13, Math.floor(w / 60))]++;
      const hb = Math.floor(hourOf(now)); if (tr.dir > 0) S.hrPaxE[hb]++; else S.hrPaxW[hb]++;
      S.paxKm += Math.abs(ST[p.de].ch - ST[p.o].ch) / 1000;
    }
  }
  function alight(tr, s) { tr.pax = tr.pax.filter(p => p.de !== s); }
  function turnOf(tr) {
    const o = other(tr);
    if (o && o.state === 'idle' && o.term === tr.term && Math.abs(o.arrivedAt - tr.arrivedAt) <= 120 && tr.berth === 'exit') return TURN_PAIR;
    return TURN;
  }
  function canDepart(tr) {
    if (tr.state !== 'idle') return false;
    const loaded = tr.pax.length > 0;
    if (!lineAvail(tr.line) && !loaded) return false;
    if (now < tr.arrivedAt + turnOf(tr)) return false;
    if (!allow2(tr.line) && lines[tr.line].active !== tr && !loaded) return false;
    const o = other(tr);
    if (o) {
      if (o.state === 'trip' && o.dir !== tr.dirOut) return false;
      if (o.state === 'trip' && o.dir === tr.dirOut && now - o.lastDep < FOLLOW) return false;
      if (o.state === 'idle' && o.term === tr.term && o.berth === 'exit' && tr.berth === 'inner') return false;
    }
    return true;
  }
  function decideCars(tr) {
    if (CAPMODE) return 5;
    const d = tr.dirOut; let need = 0; for (let s = 0; s <= LAST; s++) need += qOf(s, d).length;
    need += 0.5 * lambdaNow() * TRIP[d].total;
    let c = Math.ceil(need * 1.3 / SEATS); if (need >= 3) c = Math.max(c, 2); if (allow2(tr.line) && need > 30) c = 5;
    return Math.max(1, Math.min(5, c));
  }
  function addEv(k, p) { events.unshift({ t: now, k, p }); if (events.length > 80) events.pop(); }
  function depart(tr, why) {
    const nc = Math.max(decideCars(tr), Math.ceil(tr.pax.length / SEATS));
    if (nc !== tr.cars) addEv('re', { tr: tr.id, st: ST[tr.term].id, a: tr.cars, b: nc });
    if (!/追蹤/.test(why)) { lines[tr.line].lastDep = now; lines[tr.line].lastDepTerm = tr.term; }
    tr.cars = nc; tr.dir = tr.dirOut; tr.state = 'trip'; tr.trip = TRIP[tr.dir]; tr.tripStart = now; tr.seg = 0; tr.lastDep = now; tr.berth = null;
    board(tr, tr.term);
    const h = Math.floor(hourOf(now)); if (tr.dir > 0) S.hrSeatE[h] += cap(tr); else S.hrSeatW[h] += cap(tr);
    S.seat.push({ t: now, d: tr.dir, n: cap(tr) }); S.deps++;
    const km = ST[LAST].ch / 1000; S.carKm += tr.cars * km; S.seatKm += cap(tr) * km;
    addEv('dep', { tr: tr.id, cars: tr.cars, st: ST[tr.term].id, dir: tr.dir > 0 ? '東行' : '西行', why });
  }
  function finishTrip(tr) {
    const end = tr.dir > 0 ? LAST : 0; alight(tr, end);
    const o = other(tr);
    tr.state = 'idle'; tr.term = end; tr.dirOut = -tr.dir; tr.arrivedAt = now; tr.pos = ST[end].ch; tr.v = 0;
    const innerTaken = o && o.state === 'idle' && o.term === end && o.berth === 'inner';
    tr.berth = innerTaken ? 'exit' : 'inner';
  }
  function stepTrain(tr) {
    if (tr.state !== 'trip') return;
    const tau = now - tr.tripStart, SG = tr.trip.segs;
    while (tr.seg < SG.length && tau >= SG[tr.seg].t0 + SG[tr.seg].dur) {
      const g = SG[tr.seg];
      if (g.type === 'move') { const nx = SG[tr.seg + 1]; alight(tr, nx.st); if (nx.mid) board(tr, nx.st); }
      else if (g.mid) board(tr, g.st);
      tr.seg++;
    }
    if (tr.seg >= SG.length) { finishTrip(tr); return; }
    const g = SG[tr.seg];
    if (g.type === 'move') { const r = legPos(g.L, tau - g.t0); tr.pos = r.s; tr.v = r.v; }
    else { tr.pos = ST[g.st].ch; tr.v = 0; }
  }
  function eta(tr, s, d) {
    if (tr.state === 'trip') {
      const rem = tr.tripStart + tr.trip.total - now;
      if (tr.dir === d) {
        const dp = tr.trip.dep[s]; if (dp !== undefined && now <= tr.tripStart + dp) return Math.max(0, tr.tripStart + tr.trip.arr[s] - now);
        return rem + TURN + TRIP[-d].total + TURN + timeTo(d, s);
      }
      return rem + TURN + timeTo(d, s);
    }
    const ready = Math.max(0, tr.arrivedAt + TURN - now);
    let e = tr.dirOut === d ? ready + timeTo(d, s) : ready + TRIP[tr.dirOut].total + TURN + timeTo(d, s);
    const o = other(tr);
    if (o && o.state === 'trip' && o.dir !== tr.dirOut) e += o.tripStart + o.trip.total - now;
    return e;
  }
  function freeAhead(d) {
    const order = []; for (let s = 0; s <= LAST; s++) order.push(s); if (d < 0) order.reverse();
    const trs = trains.filter(t => t.state === 'trip' && t.dir === d).map(t => ({ t, f: cap(t) - t.pax.length, ts: t.tripStart, tp: t.trip }))
      .concat(trains.filter(t => t.state === 'idle' && t.pax.length && t.dirOut === d).map(t => ({ t, f: cap(t) - t.pax.length, ts: Math.max(now, t.arrivedAt + TURN), tp: TRIP[d] })));
    const un = [];
    for (const s of order) {
      if ((d > 0 && s === LAST) || (d < 0 && s === 0)) continue;
      let w = qOf(s, d).length; if (!w) continue;
      for (const x of trs) {
        const dp = x.tp.dep[s]; if (dp === undefined || now > x.ts + dp) continue;
        x.f += x.t.pax.filter(p => p.de === s).length;
        const k = Math.min(w, Math.max(0, x.f)); w -= k; x.f -= k;
      }
      if (w > 0) un.push({ s, d, w, old: qOf(s, d)[0].t0 });
    }
    return un;
  }
  function eligible(tr) { return tr.state === 'idle' && lineAvail(tr.line) && (allow2(tr.line) || lines[tr.line].active === tr); }
  function boardingTrain(s) {
    const ok = trains.filter(t => eligible(t) && t.term === s).filter(t => { const o = other(t); return !(o && o.state === 'idle' && o.term === s && o.berth === 'exit' && t.berth === 'inner'); });
    ok.sort((a, b) => (b.pax.length - a.pax.length) || ((lines[b.line].active === b) - (lines[a.line].active === a)) || (a.arrivedAt - b.arrivedAt));
    return ok[0] || null;
  }
  function board2(tr, s, d) { tr.dir = d; const save = tr.cars; tr.cars = 5; board(tr, s); tr.cars = save; if (tr.pax.length > cap(tr)) tr.cars = Math.min(5, Math.ceil(tr.pax.length / SEATS)); }
  function rebalance() {
    if ((isNight() && !FULL) || CAPMODE) return;
    const a = lines.A.active, b = lines.B.active; if (!lineAvail('A') || !lineAvail('B')) return;
    const endOf = t => t.state === 'idle' ? t.term : (t.dir > 0 ? LAST : 0);
    if (endOf(a) !== endOf(b)) return;
    const idle = [a, b].filter(t => t.state === 'idle' && canDepart(t)).sort((x, y) => x.arrivedAt - y.arrivedAt);
    if (idle.length) depart(idle[0], '回送待命');
  }
  function dispatch() {
    for (const L of ['A', 'B']) {
      const ln = lines[L], o = ln.trains.find(x => x !== ln.active);
      if (o && ln.active.state === 'idle' && o.state === 'idle' && o.term === ln.active.term && o.berth === 'exit') ln.active = o;
      if (o && ln.active.state === 'idle' && o.state === 'trip' && !allow2(L)) ln.active = o;
    }
    for (let s = 0; s <= LAST; s++) {
      if (s !== 0 && s !== LAST) continue; const d = s === 0 ? 1 : -1; if (!qOf(s, d).length) continue;
      const tr = boardingTrain(s); if (tr) board2(tr, s, d);
    }
    for (const tr of trains) {
      if (tr.state !== 'idle' || !tr.pax.length) continue; const o = other(tr);
      if (o && o.state === 'idle' && o.term === tr.term && o.berth === 'exit' && tr.berth === 'inner' && now >= o.arrivedAt + TURN) { o.pax.length || depart(o, '讓出前車位'); }
    }
    for (const tr of trains) if (tr.state === 'idle' && tr.pax.length && canDepart(tr)) depart(tr, `叫車：${ST[tr.term].id} ${tr.dirOut > 0 ? '東行' : '西行'} ${tr.pax.length} 人`);
    if (CAPMODE) { for (const tr of trains) if (canDepart(tr)) depart(tr, '連續派車'); return; }
    const cont = !isNight() && S.recent.length * 4 >= CONT_RATE;
    if (cont) {
      const half = TRIP[1].total + TURN;
      for (const L of ['A', 'B']) {
        const tr = lines[L].active; if (!lineAvail(L) || !canDepart(tr)) continue;
        const ol = lines[L === 'A' ? 'B' : 'A']; let hold = 0;
        if (lineAvail(ol.active.line) && ol.lastDepTerm === tr.term && now - ol.lastDep < half) hold = ol.lastDep + half - 8;
        if (now >= hold) depart(tr, '連續派車');
      }
    }
    const un = freeAhead(1).concat(freeAhead(-1)).sort((a, b) => a.old - b.old);
    if (!un.length) { rebalance(); return; }
    const chosen = new Map(), capRem = new Map();
    const rem = (tr, d) => { const k = tr.id + d; if (!capRem.has(k)) capRem.set(k, 5 * SEATS - ((tr.state === 'trip' && tr.dir === d) ? tr.pax.length : 0)); return capRem.get(k); };
    for (const pass of [1, 2]) {
      for (const g of un) {
        while (g.w > 0) {
          let best = null, be = Infinity;
          for (const tr of trains) {
            if (!lineAvail(tr.line)) continue;
            const isAct = lines[tr.line].active === tr;
            if (pass === 1 && (!isAct || cont)) continue;
            if (pass === 2 && (isAct || !allow2(tr.line))) continue;
            if (rem(tr, g.d) <= 0) continue;
            if (tr.state === 'idle') { const o = other(tr); if (o && o.state === 'idle' && o.term === tr.term && o.berth === 'exit' && tr.berth === 'inner') continue; }
            let e = eta(tr, g.s, g.d); if (tr.state === 'idle' && !chosen.has(tr)) e += 10;
            if (e < be) { be = e; best = tr; }
          }
          // 候車上限保全：指派列預計到站將逾上限時，OCC 加派該時段可用之第二列
          if (pass === 1 && !cont) {
            const slack = curCeil() - (now - g.old);
            if (!best || be > slack * 0.85) {
              for (const tr of trains) {
                if (lines[tr.line].active === tr || !lineAvail(tr.line) || !allow2(tr.line) || rem(tr, g.d) <= 0) continue;
                if (tr.state === 'idle') { const o = other(tr); if (o && o.state === 'idle' && o.term === tr.term && o.berth === 'exit' && tr.berth === 'inner') continue; }
                const e = eta(tr, g.s, g.d) + (tr.state === 'idle' && !chosen.has(tr) ? 10 : 0);
                if (e < be) { be = e; best = tr; }
              }
            }
          }
          if (!best) break;
          const take = Math.min(g.w, rem(best, g.d)); g.w -= take; capRem.set(best.id + g.d, rem(best, g.d) - take);
          if (best.state === 'idle' && !chosen.has(best)) chosen.set(best, { s: g.s, d: g.d, n: qOf(g.s, g.d).length });
        }
      }
    }
    for (const [tr, g] of chosen) {
      if (!canDepart(tr)) continue;
      const why = tr.dirOut === g.d ? `叫車：${ST[g.s].id} ${g.d > 0 ? '東行' : '西行'} ${g.n} 人` : `前往 ${ST[g.s].id} 接載 ${g.n} 人`;
      depart(tr, why);
    }
  }
  function step(dt) {
    now += dt;
    const m = maintLine(); if (m !== lastMaint) { if (lastMaint) addEv('me', { line: lastMaint }); if (m) addEv('ms', { line: m }); lastMaint = m; }
    for (const tr of trains) stepTrain(tr);
    accGen += dt; if (accGen >= 1) { genPax(accGen); accGen = 0; }
    accDisp += dt; if (accDisp >= 1) { dispatch(); accDisp = 0; }
    const h = Math.min(23, Math.floor(hourOf(now - 1e-6)));
    for (const tr of trains) if (tr.state === 'trip') { S.hrCarSec[h] += tr.cars * dt; S.hrRunSec[h] += dt; }
    accHist += dt; if (accHist >= 4) { accHist = 0; for (const tr of trains) { tr.hist.push([now, tr.pos]); while (tr.hist.length && tr.hist[0][0] < now - 2800) tr.hist.shift(); } }
    while (S.recent.length && S.recent[0] < now - 900) S.recent.shift();
    if (S.board.length && S.board[0].t < now - 3600) S.board = S.board.filter(x => x.t >= now - 3600);
    if (S.seat.length && S.seat[0].t < now - 3600) S.seat = S.seat.filter(x => x.t >= now - 3600);
  }
  function runTo(t) { while (now < t - 1e-9) step(Math.min(0.5, t - now)); }
  function waiting() { let n = 0, maxW = 0; for (const q of Q) for (const a of [q.e, q.w]) { n += a.length; if (a.length) maxW = Math.max(maxW, now - a[0].t0); } return { n, maxW }; }
  return {
    PH, LAST, ST, TRIP, CEIL: CEIL[PH], SEATS, step, runTo, waiting,
    get now() { return now; }, trains, lines, Q, S, events,
    isNight: () => isNight(), maintLine: () => maintLine(), curCeil: () => curCeil(), lineAvail: L => lineAvail(L)
  };
}
/* 虎頭埤風景區月別遊客（臺南市政府觀光旅遊局統計年報表 2-2；民國 108、109、111、112、113 年，110 年防疫休園不計） */
const MONTHLY = {
  years: { 108: [25732,36529,25791,26608,27766,28186,20435,16813,26108,35328,29483,24422],
           109: [31398,31341,35336,29758,31214,34586,27314,25006,28618,38299,32757,31495],
           111: [25861,43699,29544,31688,26779,28912,28001,23220,25933,35302,32575,34528],
           112: [54482,44700,36120,45958,37617,27602,22336,23026,21528,36205,29859,34355],
           113: [30071,36460,26985,25700,27800,22213,18263,19439,25965,26043,29764,28244] },
  base: 356491, days: [31,28,31,30,31,30,31,31,30,31,30,31]
};
MONTHLY.pool = MONTHLY.days.map((_, m) => Object.values(MONTHLY.years).reduce((a, y) => a + y[m], 0));
MONTHLY.total = MONTHLY.pool.reduce((a, b) => a + b, 0);
MONTHLY.share = MONTHLY.pool.map(v => v / MONTHLY.total);
/* cfg: { ann, day: 'avg'|'m1'..'m12'|'peak'|'cap', ph, out } */
function dailyFor(cfg) {
  const a = cfg.ann; let d;
  if (cfg.day === 'peak') d = a / 365 * 2.5;
  else if (cfg.day === 'cap') d = a / 365 * 6;
  else if (/^m\d+$/.test(cfg.day)) { const m = +cfg.day.slice(1) - 1; d = a * MONTHLY.share[m] / MONTHLY.days[m]; }
  else d = a / 365;
  return d * (cfg.ph === 1 ? 0.82 : 1);
}
function seedFor(cfg) { const k = `${cfg.ann}|${cfg.day}|${cfg.ph}|${cfg.out || ''}`; let h = 2166136261; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function simFor(cfg) { return createSim({ phase: cfg.ph, daily: dailyFor(cfg), cap: cfg.day === 'cap', outage: cfg.out || null, seed: seedFor(cfg) }); }
function taipeiNow() {
  const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date())) p[x.type] = +x.value || x.value;
  return { month: +p.month, day: +p.day, sec: (+p.hour) * 3600 + (+p.minute) * 60 + (+p.second) };
}
const api = { createSim, ST, HSHARE, HSUM, CEIL, SEATS, MONTHLY, dailyFor, seedFor, simFor, taipeiNow };
if (typeof module !== 'undefined') module.exports = api; else root.OpsEngine = api;
})(this);
