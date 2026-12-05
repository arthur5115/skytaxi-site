#!/usr/bin/env python3
"""一次性：新舊版整併。新版（v4）頁面搬到主網址，舊版頁面整套搬到 /v3/ 保留。
新版：/  /about/  /media/  /projects/hutoupi/（資產仍在 /v4/img、/v4/v4.css）
舊版：/v3/  /v3/about/  /v3/media/  /v3/hutoupi/（noindex、canonical 指向新版對應頁）
"""
import os, re, posixpath, subprocess
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'www')
LIVE = 'https://www.skytaxi.com.tw'

OLD = {'index.html': 'v3/index.html', 'about/index.html': 'v3/about/index.html',
       'media/index.html': 'v3/media/index.html', 'v2/hutoupi/index.html': 'v3/hutoupi/index.html'}
NEW = {'v4/index.html': 'index.html', 'v4/about/index.html': 'about/index.html',
       'v4/media/index.html': 'media/index.html', 'v4/hutoupi/index.html': 'projects/hutoupi/index.html'}
CANON = {'v3/index.html': '/', 'v3/about/index.html': '/about/', 'v3/media/index.html': '/media/', 'v3/hutoupi/index.html': '/projects/hutoupi/'}

ATTR = re.compile(r'''((?:src|href|poster|data-src-en|data-src-ja|data-fs)=")([^"]*)(")''')
SRCSET = re.compile(r'''(srcset=")([^"]*)(")''')
CSSURL = re.compile(r'''(url\((['"]?))([^)'"]+)(\2\))''')

def absify(s, src):
    """把頁內相對路徑改為以網站根目錄為準的絕對路徑（依原始位置）"""
    d = posixpath.dirname('/' + src)
    def one(u):
        if not u or re.match(r'^(https?:|//|/|#|data:|mailto:|tel:|javascript:|\{|\$)', u): return u
        base, rest = re.match(r'([^?#]*)(.*)', u).groups()
        return posixpath.normpath(posixpath.join(d, base)) + ('/' if base.endswith('/') else '') + rest
    s = ATTR.sub(lambda m: m.group(1) + one(m.group(2)) + m.group(3), s)
    s = SRCSET.sub(lambda m: m.group(1) + ', '.join(' '.join([one(x.strip().split()[0])] + x.strip().split()[1:]) for x in m.group(2).split(',') if x.strip()) + m.group(3), s)
    s = CSSURL.sub(lambda m: m.group(1) + one(m.group(3)) + m.group(4), s)
    return s

def relink(s, table):
    """只改「頁面」連結（href、data-fs），資產路徑不動"""
    def f(m):
        u = m.group(2); p = re.split(r'[?#]', u, 1)[0]; tail = u[len(p):]
        if p in table: return m.group(1) + table[p] + tail + m.group(3)
        return m.group(0)
    return re.sub(r'''((?:href|data-fs)=")([^"]*)(")''', f, s)

OLD_LINKS = {'/': '/v3/', '/index.html': '/v3/', '/about/': '/v3/about/', '/media/': '/v3/media/', '/v2/hutoupi/': '/v3/hutoupi/'}
NEW_LINKS = {'/v4/': '/', '/v4/index.html': '/', '/v4/about/': '/about/', '/v4/media/': '/media/', '/v4/hutoupi/': '/projects/hutoupi/', '/v2/hutoupi/': '/projects/hutoupi/'}

def git_mv(a, b):
    os.makedirs(os.path.dirname(os.path.join(ROOT, b)), exist_ok=True)
    subprocess.run(['git', 'mv', os.path.join(ROOT, a), os.path.join(ROOT, b)], check=True)

# 1. 舊版搬到 /v3/
for a, b in OLD.items():
    s = absify(open(os.path.join(ROOT, a), encoding='utf-8').read(), a)
    git_mv(a, b)
    s = relink(s, OLD_LINKS)
    s = re.sub(r'<!--seo-->.*?<!--/seo-->', '', s, flags=re.S)
    s = re.sub(r'<meta name="robots"[^>]*>', '', s)
    s = s.replace('</head>', f'<!--seo--><meta name="robots" content="noindex"><link rel="canonical" href="{LIVE}{CANON[b]}"><!--/seo-->\n</head>', 1)
    open(os.path.join(ROOT, b), 'w', encoding='utf-8').write(s)
# 2. 新版搬到主網址
for a, b in NEW.items():
    s = absify(open(os.path.join(ROOT, a), encoding='utf-8').read(), a)
    git_mv(a, b)
    s = relink(s, NEW_LINKS)
    s = re.sub(r'<meta name="robots" content="noindex">\s*', '', s)
    open(os.path.join(ROOT, b), 'w', encoding='utf-8').write(s)
# 3. 其他頁（工具頁、遊客版、404）指向舊專案頁的連結改到新專案頁
for d, _, fs in os.walk(ROOT):
    for f in fs:
        if not f.endswith('.html'): continue
        p = os.path.join(d, f); rel = os.path.relpath(p, ROOT).replace(os.sep, '/')
        if rel.startswith('v3/'): continue
        s = open(p, encoding='utf-8').read(); t = relink(s, {'/v2/hutoupi/': '/projects/hutoupi/', '/v4/': '/', '/v4/about/': '/about/', '/v4/media/': '/media/', '/v4/hutoupi/': '/projects/hutoupi/'})
        if t != s: open(p, 'w', encoding='utf-8').write(t); print('relink', rel)
print('switch ok')
