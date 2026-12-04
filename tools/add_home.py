# 全站共用導覽（固定左下角，任何頁面、任何時候都出現；可重複執行，已有者更新）
# 用法：python3 tools/add_home.py
# 隱藏式：平時只留左下角半透明小圓鈕（≡），滑鼠移上或點按才展開「← 返回」＋目前所在區＋官網／展示中心／審查資料區／專案管理
# 同時移除舊的「版本切換」(.sk-ver) 選單，避免兩顆選單疊在一起
import pathlib, re, json

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, R = 'https://www.skytaxi.com.tw', 'https://review.skytaxi.com.tw'
LINKS = [('www', '官網', W + '/'), ('media', '展示中心', W + '/media/'),
         ('review', '審查資料區', R + '/'), ('pm', '專案管理', R + '/pm/')]
ICON = {  # 24 格線性圖示，與審查站圖示系統一致
    'www': '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
    'media': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    'review': '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    'pm': '<rect x="3" y="3" width="7.5" height="9" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="5.5" rx="1.5"/><rect x="13.5" y="11.5" width="7.5" height="9.5" rx="1.5"/><rect x="3" y="15" width="7.5" height="6" rx="1.5"/>',
    'back': '<path d="M15 5l-7 7 7 7"/>',
    'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'fs': '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
}
CSS = ('#sk-nav{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483646;'
       'display:inline-flex;align-items:stretch;border-radius:999px;overflow:hidden;font:500 14px/1 "Noto Sans TC",system-ui,sans-serif;letter-spacing:.04em;'
       'background:#fff;border:1px solid rgba(0,0,0,.12);box-shadow:0 3px 12px rgba(0,0,0,.18);opacity:.55;transition:opacity .2s,box-shadow .2s}'
       '#sk-nav:hover,#sk-nav:focus-within,#sk-nav.open{opacity:1;box-shadow:0 4px 18px rgba(0,0,0,.25)}'
       '#sk-nav a,#sk-nav button,#sk-nav span{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;color:#17302a;text-decoration:none;'
       'border:0;background:none;font:inherit;letter-spacing:inherit;white-space:nowrap}'
       '#sk-nav .tg{width:40px;padding:0;justify-content:center;cursor:pointer}'
       '#sk-nav svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'
       '#sk-nav .cur{background:#17302a;color:#fff}'
       '#sk-nav .ot{max-width:0;padding-left:0;padding-right:0;overflow:hidden;transition:max-width .25s,padding .25s}'
       '#sk-nav:hover .ot,#sk-nav:focus-within .ot,#sk-nav.open .ot{max-width:12em;padding-left:14px;padding-right:14px}'
       '#sk-nav a:hover,#sk-nav .tg:hover,#sk-nav .fs:hover{background-color:#eef2ef}#sk-nav .fs{cursor:pointer;border-left:1px solid rgba(0,0,0,.1)}#sk-nav .fs i{font-style:normal}'
       '#sk-nav a:focus-visible,#sk-nav button:focus-visible{outline:3px solid #ff6f59;outline-offset:-3px}'
       '@media (prefers-reduced-motion:reduce){#sk-nav,#sk-nav .ot{transition:none}}@media print{#sk-nav{display:none}}')


def page(rel):
    """回傳 (目前區代號, 返回連結或 None)"""
    if rel.startswith('www/'):
        p = rel[4:]
        if p == 'index.html': return 'www', None
        if p.startswith('media/'): return 'media', (W + '/', '官網首頁')
        if p.split('/')[0] in ('deck', 'films', 'gallery', 'sim', 'ops', 'opt'): return 'media', (W + '/media/', '展示中心')
        return 'www', (W + '/', '官網首頁')
    p = rel[7:]
    if p in ('index.html', 'm/index.html'): return 'review', None
    if p.startswith('pm/'): return 'pm', (R + '/', '審查目錄')
    if p.startswith('brief/'): return 'pm', (R + '/pm/', '專案管理')
    return 'review', (R + '/', '審查目錄')


def block(rel):
    cur, back = page(rel)
    svg = lambda k: f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg>'
    h = f'<button type="button" class="tg" aria-expanded="false" aria-label="開啟網站導覽" title="網站導覽">{svg("menu")}</button>'
    if back: h += f'<a class="ot" href="{back[0]}">{svg("back")}{back[1]}</a>'
    name = next(n for k, n, _ in LINKS if k == cur)
    h += f'<span class="ot cur" aria-current="page">{svg(cur)}{name}</span>'
    h += ''.join(f'<a class="ot" href="{u}">{svg(k)}{n}</a>' for k, n, u in LINKS if k != cur)
    h += f'<button type="button" class="ot fs" title="全螢幕觀看本頁（Esc 離開）">{svg("fs")}<i>全螢幕</i></button>'
    extra = '<style>body.prt #sk-nav,body:has(.show,.pv,.ov,.blk) #sk-nav{display:none}</style>' if rel == 'review/brief/index.html' else ''
    js = ('(function(){var n=document.getElementById("sk-nav");if(!n)return;if(self!==top){n.remove();return}'
          'document.body.appendChild(n);var b=n.querySelector(".tg");b.addEventListener("click",function(){var o=n.classList.toggle("open");b.setAttribute("aria-expanded",o)});'
          'document.addEventListener("click",function(e){if(!n.contains(e.target)){n.classList.remove("open");b.setAttribute("aria-expanded","false")}});'
          'var f=n.querySelector(".fs"),d=document,de=d.documentElement;function fe(){return d.fullscreenElement||d.webkitFullscreenElement}'
          'if(!(de.requestFullscreen||de.webkitRequestFullscreen)){f.remove()}else{'
          'f.addEventListener("click",function(){if(fe()){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{var r=(de.requestFullscreen||de.webkitRequestFullscreen).call(de);r&&r.catch&&r.catch(function(){})}});'
          'function lb(){f.querySelector("i").textContent=fe()?"離開全螢幕":"全螢幕"}d.addEventListener("fullscreenchange",lb);d.addEventListener("webkitfullscreenchange",lb)}})();')
    return f'<!--sk-home--><style>{CSS}</style>{extra}<nav id="sk-nav" aria-label="網站導覽">{h}</nav><script>{js}</script><!--/sk-home-->'


PAT = re.compile(r'<!--sk-home-->.*?<!--/sk-home-->', re.S)
OLD = [re.compile(r'<!--\s*skytaxi version switch\s*-->', re.S),
       re.compile(r'<style>\s*\.sk-ver\{.*?</style>', re.S),
       re.compile(r'<nav class="sk-ver"[^>]*>.*?</nav>', re.S)]
n = 0
for site in ('www', 'review'):
    for f in sorted((ROOT / site).rglob('*.html')):
        rel = f.relative_to(ROOT).as_posix()
        s = f.read_text(encoding='utf-8', errors='ignore')
        if '<html' not in s.lower()[:4000] and '<!doctype' not in s.lower()[:200]: continue
        t = s
        for o in OLD: t = o.sub('', t)
        snip = block(rel)
        if PAT.search(t): t = PAT.sub(lambda m: snip, t)
        else:
            i = t.lower().rfind('</body>')
            t = t[:i] + snip + '\n' + t[i:] if i >= 0 else t + '\n' + snip + '\n'
        if t != s: f.write_text(t, encoding='utf-8'); n += 1
print(n, 'files updated')
