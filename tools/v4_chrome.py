# 新版（v4）共用頁首與頁尾：寫入 www/v4/**/index.html 的 <!--v4hd-->…<!--/v4hd--> 與 <!--v4ft-->…<!--/v4ft-->
# 用法：python3 tools/v4_chrome.py
# 2026-12-05 已切換：新版在主網址，舊版在 /v3/
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'www'
BASE = ''
OLD = '/v3'  # 舊版網址前綴

NAV = [('tech', BASE + '/#tech', 'Technology', '技術'),
       ('hutoupi', '/projects/hutoupi/', 'Hutoupi project', '虎頭埤專案'),
       ('media', BASE + '/media/', 'Showroom', '展示中心'),
       ('green', BASE + '/#green', 'Sustainability', '永續'),
       ('about', BASE + '/about/', 'Company', '公司')]


def header(cur):
    nav = ''.join(f'<a href="{u}" data-en="{en}"{" aria-current=\"page\"" if k == cur else ""}>{zh}</a>' for k, u, en, zh in NAV)
    return (f'<!--v4hd--><header class="hd">'
            f'<a class="brand" href="{BASE}/" aria-label="Skytaxi 首頁"><b>SKYTAXI</b><span data-en="Skytaxi New Energy">雲天新能源科技</span></a>'
            f'<span class="rule" aria-hidden="true"></span><nav aria-label="主選單">{nav}</nav>'
            '<div class="lsw" role="group" aria-label="語言 Language"><button type="button" data-l="zh" lang="zh-Hant">中文</button>'
            '<button type="button" data-l="en" lang="en">EN</button><button type="button" data-l="ja" lang="ja">日本語</button></div>'
            f'<a class="cta" href="{BASE}/#contact" data-en="Contact us">洽詢合作</a></header><!--/v4hd-->')


def footer():
    li = lambda u, en, zh: f'<li><a href="{u}" data-en="{en}">{zh}</a></li>'
    return ('<!--v4ft--><footer class="ft" id="company">'
            '<div class="co"><b>SKYTAXI</b><p data-en="SKYTAXI Limited Liability Company">雲天新能源科技股份有限公司</p>'
            '<p data-en="No. 80, Renyong E. Ln., Renwu Dist., Kaohsiung City 814<br>Tax ID 24983781">814 高雄市仁武區仁勇東巷 80 號<br>統一編號 24983781</p></div>'
            '<div><h4 data-en="Explore">探索</h4><ul>'
            + li(BASE + '/#tech', 'Technology', '技術') + li('/projects/hutoupi/', 'Hutoupi Cable Car', '虎頭埤纜車')
            + li(BASE + '/#green', 'Sustainability', '永續') + li(BASE + '/#news', 'News', '新聞') + li('/hutoupi/', 'Visitor site', '遊客版纜車網站')
            + '</ul></div><div><h4 data-en="Showroom">展示中心</h4><ul>'
            + li(BASE + '/media/', 'Showroom overview', '展示中心總覽') + li('/films/', 'Films', '宣傳影片') + li('/build/', 'Station assembly films', '四站組裝動畫')
            + li('/sim/3d/', '3D operations', '三維營運模擬') + li('/ops/board/', 'Live operations board', '營運動態看板') + li('/design-system/', 'Design integration system', '設計整合系統')
            + '</ul></div><div><h4 data-en="Company">公司</h4><ul>'
            + li(BASE + '/about/', 'About us', '公司介紹') + li(BASE + '/about/#history', 'History', '發展沿革')
            + li(BASE + '/about/#partners', 'Partners and letter of intent', '合作夥伴與意願書') + li(OLD + '/', 'Previous site', '舊版網站')
            + '</ul></div><div class="legal"><span data-en="Vehicle and test-centre photographs: uSky Transport (UST Inc.), used with permission.">車輛與測試中心實拍照片：uSky Transport（UST Inc.），經授權使用。</span>'
            '<span data-en="© 2026 Skytaxi. Renderings are for planning illustration; the approved design governs.">© 2026 Skytaxi. 效果圖為規劃示意，以核定設計為準。</span></div></footer><!--/v4ft-->')


PAGES = {'index.html': '', 'about/index.html': 'about', 'media/index.html': 'media', 'projects/hutoupi/index.html': 'hutoupi'}
n = 0
for rel, cur in PAGES.items():
    f = ROOT / rel
    s = f.read_text(encoding='utf-8')
    t = re.sub(r'<!--v4hd-->.*?<!--/v4hd-->', lambda m: header(cur), s, flags=re.S)
    t = re.sub(r'<!--v4ft-->.*?<!--/v4ft-->', lambda m: footer(), t, flags=re.S)
    if t != s:
        f.write_text(t, encoding='utf-8'); n += 1
print('v4 chrome', n)
