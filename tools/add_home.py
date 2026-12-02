# 在各子頁（含 *.html 獨立頁）加上固定於左下角的「返回首頁」按鈕（可重複執行；已有者更新）
# 用法：python3 tools/add_home.py
# 公開區（www）子頁：← 首頁（/）；審查區（review）子頁：← 審查目錄（/）＋ 公司首頁
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP = {'www/index.html', 'www/classic/index.html', 'www/brand/index.html', 'review/index.html', 'review/m/index.html', 'www/v2/index.html', 'www/v2/hutoupi/index.html'}
STYLE = ('<style>#sk-home{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483000;'
         'display:inline-flex;border-radius:999px;overflow:hidden;font:500 14px/1 "Noto Sans TC",system-ui,sans-serif;'
         'box-shadow:0 4px 18px rgba(0,0,0,.25);border:1px solid rgba(0,0,0,.12);background:#fff}'
         '#sk-home a{display:inline-flex;align-items:center;min-height:42px;padding:0 15px;color:#17302a;text-decoration:none}'
         '#sk-home a:first-child{background:#17302a;color:#fff}#sk-home a:hover{filter:brightness(1.12)}'
         '#sk-home a:focus-visible{outline:3px solid #ff6f59;outline-offset:-3px}@media print{#sk-home{display:none}}</style>')
WWW = '<nav id="sk-home" aria-label="返回"><a href="/">← 首頁</a></nav>'
BRIEF = ('<style>body.prt #sk-home,body:has(.show,.pv,.ov,.blk) #sk-home{display:none}</style>'
         '<nav id="sk-home" aria-label="返回"><a href="../pm/">← 專案管理</a><a href="/">審查目錄</a><a href="https://www.skytaxi.com.tw/">公司首頁</a></nav>')
REV = '<nav id="sk-home" aria-label="返回"><a href="/">← 審查目錄</a><a href="https://www.skytaxi.com.tw/">公司首頁</a></nav>'
PAT = re.compile(r'<!--sk-home-->.*?<!--/sk-home-->', re.S)
n = 0
for site, block in (('www', WWW), ('review', REV)):
    for f in sorted((ROOT / site).rglob('*.html')):
        rel = f.relative_to(ROOT).as_posix()
        if rel in SKIP: continue
        s = f.read_text(encoding='utf-8')
        blk = BRIEF if rel == 'review/brief/index.html' else (block.replace('← 審查目錄', '審查目錄') if rel == 'review/pm/index.html' else block)
        snip = f'<!--sk-home-->{STYLE}{blk}<script>if(self!==top){{var h=document.getElementById("sk-home");h&&h.remove()}}</script><!--/sk-home-->'
        if PAT.search(s): s2 = PAT.sub(lambda m: snip, s)
        else:
            i = s.lower().rfind('</body>')
            s2 = s[:i] + snip + '\n' + s[i:] if i >= 0 else s + '\n' + snip + '\n'
        if s2 != s: f.write_text(s2, encoding='utf-8'); n += 1; print('updated', rel)
print(n, 'files')
