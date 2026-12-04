/* 共用：數值單位換算（中文 → 英文／日文），供各工具頁 SKY_PAT 使用 */
(function () {
  function n(x) { return parseFloat(String(x).replace(/,/g, '')); }
  function f(v, d) { return v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }); }
  function ntd(v) { var a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e9 ? s + 'NT$' + f(a / 1e9, 2) + ' bn' : a >= 1e6 ? s + 'NT$' + f(a / 1e6, 1) + ' m' : s + 'NT$' + f(a, 0); }
  var U = window.SKY_UNITS = {
    yi: function (m, l) { return l === 'en' ? ntd(n(m[1]) * 1e8) : m[1] + '億台湾ドル'; },
    wanYuan: function (m, l) { var sg = m[1] || ''; var v = n(m[2]) * 1e4 * (sg === '-' || sg === '−' ? -1 : 1); return l === 'en' ? (sg === '+' ? '+' : '') + ntd(v) + (m[3] ? ' / yr' : '') : sg + m[2] + '万台湾ドル' + (m[3] ? '／年' : ''); },
    wanDu: function (m, l) { return l === 'en' ? f(n(m[1]) * 10, 0) + ' MWh' : m[1] + '万kWh'; },
    wan: function (m, l) { return l === 'en' ? f(n(m[1]) * 1e4, 0) : m[1] + '万'; }
  };
  window.SKY_PAT = (window.SKY_PAT || []).concat([
    [/^([\d.,]+) 億元$/, U.yi, U.yi],
    [/^([+\-−]?)([\d.,]+) 萬元(／年)?$/, U.wanYuan, U.wanYuan],
    [/^([\d.,]+) 萬度$/, U.wanDu, U.wanDu],
    [/^([\d.,]+) 萬$/, U.wan, U.wan],
    [/^([\d.,]+) 秒$/, '$1 s', '$1秒'],
    [/^([\d.,]+) 分鐘$/, '$1 min', '$1分'],
    [/^([\d.,]+) 人$/, '$1 people', '$1人'],
    [/^([\d.,]+) 人次$/, '$1 trips', '$1人回'],
    [/^([\d.,]+) 車$/, '$1 cars', '$1両'],
    [/^([\d.,]+) 輛$/, '$1 cars', '$1両']
  ]);
})();
