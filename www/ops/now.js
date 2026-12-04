/* 主頁「此刻營運」：以本月平均日、主情境 75 萬人次／年，模擬臺灣時間此刻之營運狀態 */
(function () {
  "use strict";
  const E = window.OpsEngine; if (!E) return;
  const els = document.querySelectorAll('[data-ops]'); if (!els.length) return;
  let sim = null, cfg = null, dayKey = '', dayRate = null;
  const lang = () => { try { const l = localStorage.getItem('sky-lang'); return l === 'en' || l === 'ja' ? l : 'zh'; } catch (e) { return 'zh'; } };
  const modeTx = (night, ml) => { const l = lang();
    if (night) return l === 'en' ? `Night | Line ${ml} maintenance` : l === 'ja' ? `夜間｜${ml}線 保守時間帯` : `夜間｜${ml} 線維修時段`;
    return l === 'en' ? 'Day | both lines on standby' : l === 'ja' ? '昼間｜両線待機' : '日間｜兩線待命'; };
  document.addEventListener('skylang', () => { if (sim) tick(); });
  const fmt = n => Math.round(n).toLocaleString('zh-TW');
  const hhmm = t => String(Math.floor(t / 3600)).padStart(2, '0') + ':' + String(Math.floor(t % 3600 / 60)).padStart(2, '0');
  function tick() {
    const tp = E.taipeiNow(), k = tp.month + '-' + tp.day;
    if (k !== dayKey || !sim || sim.now > tp.sec) { dayKey = k; cfg = { ann: 750000, day: 'm' + tp.month, ph: 2, out: '' }; sim = E.simFor(cfg); const d = E.simFor(cfg); d.runTo(86400); dayRate = d.S.ok / d.S.tot; }
    sim.runTo(tp.sec);
    const S = sim.S, w = sim.waiting(), run = sim.trains.filter(t => t.state === 'trip').reduce((a, t) => a + t.cars, 0);
    const v = {
      time: hhmm(tp.sec), tot: fmt(S.tot), wait: fmt(w.n), maxw: Math.round(w.maxW), cars: run, ceil: Math.round(sim.curCeil()),
      rate: (dayRate * 100).toFixed(1), mode: modeTx(sim.isNight(), sim.maintLine()),
      month: tp.month + '月平均日'
    };
    for (const e of els) { const f = e.getAttribute('data-ops'); if (f in v) e.textContent = v[f]; }
  }
  const start = () => { tick(); setInterval(tick, 30000); };
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2500 }); else setTimeout(start, 600);
})();
