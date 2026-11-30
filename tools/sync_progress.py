# 從 willychien.com/hutoupi/ 取「虎頭埤纜車 BOT 案進度追蹤儀表板」公開頁，產生靜態版 www/progress/index.html
# 用法：python3 tools/sync_progress.py            （線上抓取）
#       python3 tools/sync_progress.py 本機.html  （以已下載的檔案產生）
# 只保留公開頁內容；管理頁（登入、查核、備份等，需原站後端）全部移除。產生後再執行 tools/add_home.py。
import datetime, pathlib, re, sys, urllib.request

SRC = 'https://willychien.com/hutoupi/'
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'www' / 'progress' / 'index.html'

if len(sys.argv) > 1:
    s = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
else:
    with urllib.request.urlopen(urllib.request.Request(SRC, headers={'User-Agent': 'skytaxi-sync'}), timeout=30) as r:
        s = r.read().decode('utf-8')

def cut(pat, text, flags=re.S):
    m = re.search(pat, text, flags)
    if not m:
        sys.exit('找不到區塊：' + pat)
    return m

title = cut(r'<title>(.*?)</title>', s).group(1)
style = cut(r'<style>(.*?)</style>', s).group(1)
brand = cut(r'<div class="brand">.*?</div>', s).group(0)
pub = cut(r'<div id="view-public">.*?(?=<!-- 管理端骨架|<div id="view-admin")', s).group(0)

# 移除只對原站管理頁有效的按鈕
pub = re.sub(r'<div[^>]*>\s*<button[^>]*data-goto-tab[^>]*>.*?</button>\s*</div>', '', pub, flags=re.S)
pub = re.sub(r'<button[^>]*data-goto-tab[^>]*>.*?</button>', '', pub, flags=re.S)
# 補齊公開區外層 div（擷取時止於管理區之前）
opened = len(re.findall(r'<div\b', pub)); closed = len(re.findall(r'</div>', pub))
pub = pub.rstrip() + '\n' + '</div>' * max(0, opened - closed)

today = datetime.date.today().isoformat()
page = f'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>{title}</title>
<style>{style}
.srcbar{{background:#0b3f61;color:#dbe9f3;font-size:13px;line-height:1.5}}
.srcbar .in{{max-width:1180px;margin:0 auto;padding:8px 20px;display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center}}
.srcbar a{{color:#fff}}
</style>
</head>
<body data-mode="public">
<div class="srcbar"><div class="in"><span>本頁為「虎頭埤纜車 BOT 案進度追蹤儀表板」公開頁於 {today} 的靜態版，收錄於 Skytaxi 網站。</span><a href="{SRC}" target="_blank" rel="noopener">即時版本：willychien.com/hutoupi ↗</a></div></div>
<header class="topbar">
  <div class="topbar-in">
    {brand}
  </div>
</header>
<main class="wrap">
{pub}
</main>
</body>
</html>
'''
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(page, encoding='utf-8')
print('wrote', OUT.relative_to(ROOT), len(page.encode()), 'bytes; snapshot', today)
