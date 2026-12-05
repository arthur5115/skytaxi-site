#!/usr/bin/env python3
"""官網 SEO 與多語索引：每頁 <head> 寫入 canonical、hreflang（中／英／日，?lang=）、og:url / site_name / locale、
twitter card；並產生 sitemap.xml、robots.txt。可重複執行（以 <!--seo--> 區塊覆寫）。"""
import os, re, datetime
ROOT = os.path.join(os.path.dirname(__file__), '..', 'www')
BASE = 'https://www.skytaxi.com.tw'
PAGES = [  # 路徑, 優先度
    ('/', '1.0'), ('/about/', '0.9'), ('/projects/hutoupi/', '0.9'), ('/media/', '0.8'),
    ('/deck/', '0.7'), ('/films/', '0.7'), ('/gallery/', '0.7'), ('/build/', '0.7'), ('/hutoupi/', '0.7'),
    ('/sim/3d/', '0.6'), ('/sim/how/', '0.6'), ('/sim/classic/', '0.5'), ('/ops/', '0.6'), ('/ops/board/', '0.6'), ('/opt/', '0.5'),
]
def block(path):
    u = BASE + path
    alt = [('zh-Hant', u), ('en', u + '?lang=en'), ('ja', u + '?lang=ja'), ('x-default', u)]
    h = ['<!--seo-->', f'<link rel="canonical" href="{u}">']
    h += [f'<link rel="alternate" hreflang="{l}" href="{x}">' for l, x in alt]
    h += [f'<meta property="og:url" content="{u}">', '<meta property="og:site_name" content="Skytaxi 雲天新能源科技">',
          '<meta property="og:locale" content="zh_TW">', '<meta property="og:locale:alternate" content="en_US">',
          '<meta property="og:locale:alternate" content="ja_JP">', '<meta name="twitter:card" content="summary_large_image">',
          '<meta name="theme-color" content="#141c1f">', '<!--/seo-->']
    return ''.join(h)
for path, _ in PAGES:
    f = os.path.join(ROOT, path.strip('/'), 'index.html') if path != '/' else os.path.join(ROOT, 'index.html')
    s = open(f, encoding='utf-8').read()
    s = re.sub(r'<!--seo-->.*?<!--/seo-->', '', s, flags=re.S)
    if '<meta property="og:type"' not in s:
        s = s.replace('</head>', '<meta property="og:type" content="website">\n</head>', 1)
    s = re.sub(r'<meta name="theme-color"[^>]*>', '', s)
    s = s.replace('</head>', block(path) + '\n</head>', 1)
    open(f, 'w', encoding='utf-8').write(s)
today = datetime.date.today().isoformat()
x = ['<?xml version="1.0" encoding="UTF-8"?>',
     '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for path, pr in PAGES:
    u = BASE + path
    x.append(f'<url><loc>{u}</loc><lastmod>{today}</lastmod><priority>{pr}</priority>'
             f'<xhtml:link rel="alternate" hreflang="zh-Hant" href="{u}"/>'
             f'<xhtml:link rel="alternate" hreflang="en" href="{u}?lang=en"/>'
             f'<xhtml:link rel="alternate" hreflang="ja" href="{u}?lang=ja"/>'
             f'<xhtml:link rel="alternate" hreflang="x-default" href="{u}"/></url>')
x.append('</urlset>')
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('\n'.join(x) + '\n')
open(os.path.join(ROOT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
print('seo ok', len(PAGES))
