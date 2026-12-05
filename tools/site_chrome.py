# 官網共用頁首、頁尾（可重複執行）
# 用法：python3 tools/site_chrome.py
# 適用於使用 v2.css 的官網內容頁：首頁、公司、專案、展示中心
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'www'
PAGES = {'index.html': '/', 'about/index.html': '/about/', 'v2/hutoupi/index.html': '/v2/hutoupi/',
         'media/index.html': '/media/'}

MENU = [('/#tech', '技術', 'Technology'), ('/v2/hutoupi/', '專案', 'Projects'), ('/media/', '展示中心', 'Showroom'),
        ('/#green', '永續', 'Sustainability'), ('/#news', '新聞', 'News'), ('/about/', '公司', 'Company')]


def href(u, here):
    # 首頁內錨點在首頁本身寫成 #xxx
    return u[1:] if here == '/' and u.startswith('/#') else u


def header(here):
    items = []
    for u, zh, en in MENU:
        cur = ' aria-current="page"' if u == here else ''
        items.append(f'<a href="{href(u, here)}"{cur}><span data-en="{en}">{zh}</span><small class="zh-only">{en}</small></a>')
    return ('<header class="top">\n<div class="wrap">\n'
            '<a class="logo" href="/"><b>SKYTAXI</b><span data-en="Skytaxi New Energy">雲天新能源科技</span></a>\n'
            '<nav class="menu" aria-label="主選單">\n' + '\n'.join(items) + '\n</nav>\n'
            '<div class="tools">\n'
            '<div class="lang" role="group" aria-label="語言 Language 言語"><button type="button" data-l="zh">中文</button>'
            '<span aria-hidden="true">｜</span><button type="button" data-l="en">EN</button>'
            '<span aria-hidden="true">｜</span><button type="button" data-l="ja">日本語</button></div>\n'
            f'<a class="btn gold sm" href="{href("/#contact", here)}" data-en="Contact us">洽詢合作</a>\n'
            '</div>\n</div>\n</header>')


def footer(here):
    a = lambda u, zh, en: f'<a href="{href(u, here)}" data-en="{en}">{zh}</a>'
    explore = [('/#tech', '技術', 'Technology'), ('/v2/hutoupi/', '虎頭埤纜車', 'Hutoupi Cable Car'),
               ('/#green', '永續', 'Sustainability'), ('/#news', '新聞', 'News'),
               ('/hutoupi/', '遊客版纜車網站', 'Visitor site')]
    show = [('/media/', '展示中心總覽', 'Showroom overview'), ('/deck/', '動態簡報', 'Presentation'),
            ('/films/', '宣傳影片', 'Films'), ('/build/', '四站組裝動畫', 'Station assembly films'), ('/gallery/', '效果圖庫', 'Renderings'),
            ('/sim/3d/', '三維營運模擬', '3D operations'), ('/sim/how/', '纜車如何運行', 'How it runs'),
            ('/ops/', '營運儀表板', 'Operations dashboard'), ('/ops/board/', '營運動態看板', 'Live operations board'), ('/opt/', '營運最優解', 'Operations optimiser'),
            ('/media/#design', 'BIM 與規劃圖冊', 'BIM and planning drawings')]
    comp = [('/about/', '公司介紹', 'About us'), ('/about/#history', '發展沿革', 'History'),
            ('/about/#partners', '合作夥伴與意願書', 'Partners and letter of intent'),
            ('/about/#visit', '原廠合作', 'Manufacturer partnership'), ('/#contact', '洽詢合作', 'Contact us')]
    col = lambda h, en, xs: f'<div><h4 data-en="{en}">{h}</h4>' + '<br>'.join(a(*x) for x in xs) + '</div>'
    return ('<footer class="foot" id="company">\n<div class="wrap">\n'
            '<div><b class="l">SKYTAXI</b><p data-en="SKYTAXI Limited Liability Company">雲天新能源科技股份有限公司<br>SKYTAXI Limited Liability Company</p>'
            '<p data-en="No. 80, Renyong E. Ln., Renwu Dist., Kaohsiung City 814<br>Tax ID 24983781">814 高雄市仁武區仁勇東巷 80 號<br>統一編號 24983781</p></div>\n'
            + col('探索', 'Explore', explore) + '\n' + col('展示中心', 'Showroom', show) + '\n' + col('公司', 'Company', comp) + '\n'
            '</div>\n'
            '<div class="wrap credit" data-en="Vehicle and test-centre photographs: uSky Transport (UST Inc.), used with permission.">車輛與測試中心實拍照片：uSky Transport（UST Inc.），經授權使用。</div>\n'
            '<div class="wrap copy" data-en="© 2026 Skytaxi. Renderings are for planning illustration; the approved design governs.">© 2026 Skytaxi. 效果圖為規劃示意，以核定設計為準。</div>\n'
            '</footer>')


for rel, here in PAGES.items():
    f = ROOT / rel
    if not f.exists():
        continue
    s = f.read_text(encoding='utf-8')
    s2, n1 = re.subn(r'<header class="top">.*?</header>', lambda m: header(here), s, count=1, flags=re.S)
    s2, n2 = re.subn(r'<footer class="foot"[^>]*>.*?</footer>', lambda m: footer(here), s2, count=1, flags=re.S)
    f.write_text(s2, encoding='utf-8')
    print(rel, 'header', n1, 'footer', n2)
