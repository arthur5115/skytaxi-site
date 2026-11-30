# 照片級效果圖庫：由原生 PNG 歸檔（archive/<站別>/<分組>/<圖號>/<版次>/<圖號>_<版次>.png）產生 www/gallery
# 用法：python3 tools/build_gallery.py <archive 資料夾>
# 同一圖號有多個版次時取最新版次；輸出全尺寸 JPEG（原解析度）與縮圖，並重寫 data.js。可重複執行（累積批次直接覆蓋）。
import json, pathlib, re, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'www' / 'gallery'
SRC = pathlib.Path(sys.argv[1])
STN = {'SYS': '纜車系統', 'T1': 'T1 新化之門站', 'T2': 'T2 湖濱旅館站', 'T3': 'T3 湖濱山城站', 'T4': 'T4 新化林場站'}
ORDER = ['T1', 'T2', 'T3', 'T4', 'SYS']
# 不收錄：T4 舊站體外觀（未含跨南 173 線懸臂桁架，與 2026-11-28 懸臂修正定案不符）
EXCLUDE = {'T4-R001', 'T4-R001-V01', 'T4-R008', 'T4-R008-V01'}
# T4 分組無編號前綴，依參觀動線排序
T4G = ['站體外觀與林緣量體', '林場驛站迎賓與等候', '垂直交通與跨層導引', '中間層與林間平台', '林冠展示與觀景',
       '環境教育與親子體驗', '可撤收策展與活動候選', '環境保護與低干擾細節']

def gkey(st, g):
    m = re.match(r'G?(\d+)_', g)
    if m: return int(m.group(1))
    return T4G.index(g) if g in T4G else 99

def gname(g): return re.sub(r'^G?\d+_', '', g)

def ikey(i):
    m = re.match(r'[A-Z0-9]+-R(\d+)(?:-V(\d+))?', i)
    return (int(m.group(1)), int(m.group(2) or 0)) if m else (9999, 0)

best = {}
for p in SRC.rglob('*.png'):
    st, g, iid, ver = p.parts[-5], p.parts[-4], p.parts[-3], p.parts[-2]
    if iid in EXCLUDE: continue
    if iid not in best or ver > best[iid][3]: best[iid] = (p, st, g, ver)

(OUT / 'full').mkdir(parents=True, exist_ok=True); (OUT / 'th').mkdir(parents=True, exist_ok=True)
items = []
for iid in EXCLUDE:
    for d in ('full', 'th'): (OUT / d / f'{iid}.jpg').unlink(missing_ok=True)
for iid, (p, st, g, ver) in best.items():
    f, t = OUT / 'full' / f'{iid}.jpg', OUT / 'th' / f'{iid}.jpg'
    im = Image.open(p).convert('RGB')
    if not f.exists() or f.stat().st_mtime < p.stat().st_mtime:
        im.save(f, 'JPEG', quality=86, optimize=True, progressive=True)
        th = im.copy(); th.thumbnail((640, 640), Image.LANCZOS); th.save(t, 'JPEG', quality=80, optimize=True, progressive=True)
    var = re.search(r'-V(\d+)$', iid)
    items.append(dict(id=iid, st=st, g=gname(g), gk=gkey(st, g), v=ver, var=int(var.group(1)) if var else 0, w=im.width, h=im.height))
items.sort(key=lambda d: (ORDER.index(d['st']) if d['st'] in ORDER else 9, d['gk'], ikey(d['id'])))
for d in items: d.pop('gk')
(OUT / 'data.js').write_text('window.GALLERY=' + json.dumps(dict(stations=STN, order=ORDER, items=items), ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(items), 'images')
