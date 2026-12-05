"""Build the portable project portal or the native drawing PNG companion.

Python 3.9+. Run from any directory. Only existing local files receive links.
"""
import argparse
import csv
import html
import json
import re
from pathlib import Path
from urllib.parse import quote, urlparse


HERE = Path(__file__).resolve().parent
GROUPS = {
    "G":"全線總圖", "CS":"纜車系統", "T1":"新化之門", "T2":"湖濱旅館",
    "T3":"湖濱山城", "T4":"新化林場"
}
ARCHIVE = Path("05_References/Drawing_Archive")
EVIDENCE = Path("05_References/Review_Dec")
BOARD_STEMS = ["01_全線與基地", "02_新化之門與湖濱旅館", "03_湖濱山城與新化林場", "04_摺板站廳與支承"]
BOARD_TITLES = ["全線與基地", "新化之門與湖濱旅館", "湖濱山城與新化林場", "站廳剖面與構造"]
PNG_VOLUME = "https://chatgpt.com/library?file_id=libfile_fde3_f-a732de1c745c81918099e85768b96c95_d91ae3de6f1481919ee26eb349e34159&account_id=personal"

def h(value):
    return html.escape(str(value), quote=True)

def local(path):
    return quote(Path(path).as_posix(),safe="/-_.~")

def exists(root, relative):
    if not relative:
        return False
    candidate = (root / relative).resolve()
    try:
        candidate.relative_to(root.resolve())
    except ValueError:
        return False
    return candidate.is_file()

def first(root, *patterns):
    for pattern in patterns:
        for file in sorted(root.glob(pattern)):
            if file.is_file():
                return file.relative_to(root)
    return None

def anchor(target, label, klass="", extra=""):
    if not target:
        return ""
    return f'<a href="{h(target)}" class="{h(klass)}" {extra}>{h(label)}</a>'

def safe_remote(url):
    parsed=urlparse(url or "")
    return bool(parsed.scheme=="https" and parsed.hostname in {"drive.google.com","chatgpt.com","docs.google.com"})

def read_table(file):
    with file.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))

def cp_href(root, path):
    return local(path) if exists(root,path) else ""

def build_rows(root, rows, bare):
    blocks=[]
    for row in rows:
        code=row["圖號"]
        title=row["圖名"]
        group=row["組別"]
        preview=row["預覽圖"]
        dxf=row["本地DXF"]
        png=row["原尺寸圖相對路徑"]
        if bare:
            native=cp_href(root,png) or cp_href(root,ARCHIVE/png)
            preview_url=cp_href(root, Path("Preview")/group/f"{code}.webp") or cp_href(root, ARCHIVE/preview) or native
            cad_url=""
        else:
            native=cp_href(root, ARCHIVE/png) or cp_href(root,png)
            preview_url=cp_href(root, ARCHIVE/preview) if preview else ""
            cad_url=cp_href(root,ARCHIVE/dxf) if dxf else ""
        source=row.get("原生卷連結","")
        preview_link=anchor(preview_url,"開圖","sheet-preview",f'data-preview="1" aria-label="{h(code)} {h(title)}，開啟預覽"')
        native_link=anchor(native,"PNG 母圖","native-png",f'data-native="{h(code)}" target="_blank" rel="noopener"') if native else f'<a data-native="{h(code)}" class="native-png" target="_blank" rel="noopener" hidden>PNG 母圖</a>'
        cad_link=anchor(cad_url,"DXF","cad-file",'download')
        source_link=anchor(source,group+" 原卷 ↗","online-source",'target="_blank" rel="noopener"') if safe_remote(source) else ""
        keywords=" ".join([code,title,group,GROUPS.get(group,""),row.get("正文圖號",""),row.get("主節次","")])
        blocks.append(f'<tr data-group="{h(group)}" data-q="{h(keywords)}" data-id="{h(code)}" data-title="{h(title)}">'
            f'<th scope="row"><code>{h(code)}</code></th><td class="d-title"><strong>{h(title)}</strong><small>{h(GROUPS.get(group,group))} · {h(row.get("正文圖號",""))}</small></td>'
            f'<td class="d-page">{h(row.get("原圖冊頁",""))}</td><td class="d-links">{preview_link}{cad_link}{native_link}{source_link}</td></tr>')
    return "".join(blocks)

def resource(root, title, links):
    anchors=[]
    for label,pattern in links:
        file=first(root,pattern)
        if file:
            anchors.append(anchor(local(file),label,"reference"))
    return '<section class="resource"><h3>'+h(title)+'</h3>'+''.join(anchors)+'</section>' if anchors else ""

def model_files(root):
    v=[]
    for version,folder in (("V1.6","V1.6"),("V1.7","V1.7")):
        for file in sorted((root/"01_Model/BIM_IFC"/folder).glob("*.ifc")):
            v.append(anchor(local(file.relative_to(root)),f"{file.name[:2]} · {version}","small-link", 'download'))
    return '<details class="ifc"><summary>四站獨立 IFC 模型</summary><div>'+''.join(v)+'</div></details>' if v else ""

def pdf_view(file,page):
    return local(file)+f"#page={page}" if file else ""

def build(root, reference, bare=False):
    root=root.resolve()
    reference=reference.resolve()
    rows=read_table(reference/ARCHIVE/"drawing_index.csv")
    if not rows or len({row["圖號"] for row in rows})!=len(rows):
        raise ValueError("圖索引為空白或圖號重複")
    volumes=json.loads((reference/ARCHIVE/"source_volumes.json").read_text(encoding="utf-8-sig"))
    ctl="00_Control/"
    model=first(root,"01_Model/Hutoupi_Site_T1-T4.skp")
    viewer=first(root,"01_Model/Viewer.html")
    drawings=first(root,"02_Drawings/虎頭埤_定比例建築圖說與爆炸軸測.pdf")
    boards=first(root,"03_Boards/虎頭埤_四版競圖展板_A1.pdf")
    gaps=first(root,"05_References/Review_Dec/檢核清冊/8項待確認表.csv")
    links=[("SketchUp 全線",model,".skp"),("比例工程圖冊",drawings,"PDF"),("四張 A1 展板",boards,"PDF"),("資料缺口",gaps,"CSV")]
    overview=[]
    for label,file,kind in links:
        if file:
            target="#gaps" if file==gaps else local(file)
            extension="查看" if file==gaps else kind.upper().lstrip(".")
            overview.append(f'<a class="primary-link" href="{h(target)}"><span>{h(label)}</span><small>{h(extension)} ↗</small></a>')
    sections=[
        ("模型與場景", [
            ("直接開啟離線 3D 模型","01_Model/Viewer.html"),
            ("SketchUp 全線原生檔","01_Model/Hutoupi_Site_T1-T4.skp"),
            ("全線 GLB","01_Model/Hutoupi_Site_T1-T4.glb"),
            ("模型閱讀說明","01_Model/模型閱讀說明.md"),
            ("標準鏡位與相機座標","01_Model/*相機與座標.csv"),
            ("V0.4 四站定位 GLB","01_Model/Source_geometry/*.glb"),
            ("V0.7 局部場景 Blender","01_Model/Local_review_scenes/*.blend"),
            ("實際地形／正射與 GIS","01_Model/Site_Context/*.html")
        ]),
        ("工程圖與競圖展板",[
            ("定比例建築圖冊","02_Drawings/虎頭埤_定比例建築圖說與爆炸軸測.pdf"),
            ("圖號、紙幅與比例","02_Drawings/drawing_register.csv"),
            ("四站模型直接剖切 · A1／1:250","02_Drawings/Model_Cuts/*.pdf"),
            ("28 個樓層索引與彩色配置","02_Drawings/Floor_28/*.pdf"),
            ("模型剖切量測紀錄","02_Drawings/Model_Cuts/model_cut_register.csv"),
            ("四版 A1 展板","03_Boards/虎頭埤_四版競圖展板_A1.pdf"),
            ("各展板圖源及適用範圍","03_Boards/展板圖源索引.csv"),
            ("總圖源檔索引","05_References/Drawing_Archive/source_register.csv")
        ]),
        ("版本與審查",[
            ("資料基準與適用範圍",ctl+"*baseline*.csv"),("專案來源索引",ctl+"*files*.csv"),
            ("版本差異及使用口徑",ctl+"differences.csv"),("現行主冊與章節對照",ctl+"chapter_index.csv"),("來源與版本說明",ctl+"*.md"),
            ("十二月原件索引","05_References/Review_Dec/十二月原件及適用範圍.csv"),
            ("93 張檢核圖總冊","05_References/Review_Dec/圖冊/*93張*.pdf"),
            ("86 個原定圖位","05_References/Review_Dec/檢核清冊/86*.csv"),
            ("八項待確認資料","05_References/Review_Dec/檢核清冊/8項待確認表.csv"),
            ("T3 的 B–B 剖透視 V04","05_References/Review_Dec/圖冊/*BB*.pdf")
        ]),
        ("更新與重建",[
            ("模型、圖說、展板的更新與驗收","04_Workflow/更新與驗收.md"),
            ("47項交付與資料缺口對照","04_Workflow/交付對照.csv"),
            ("整套系統操作說明","README.md"),
            ("三階段重製指令","04_Workflow/project.py"),
            ("開啟工程圖匯入程式","04_Workflow/import_drawings.py"),
            ("開啟模型剖切程式","04_Workflow/model_sections.py"),
            ("開啟入口重建程式","04_Workflow/build_index.py"),
            ("整包檢查程式","04_Workflow/verify_package.py")
        ]),
    ]
    resources=''.join(resource(root,title,items) for title,items in sections)
    if not bare:
        # Include every actual control file once in a disclosure. Operators can add records without editing this template.
        control_items=''.join(anchor(local(p.relative_to(root)),p.name,"small-link") for p in sorted((root/"00_Control").glob("*")) if p.is_file())
        if control_items:
            resources+='<details class="ifc"><summary>所有專案基準與控制文件</summary><div>'+control_items+'</div></details>'
        resources+=model_files(root)
    board_cards=[]
    for index,stem in enumerate(BOARD_STEMS,1):
        pic=first(root,"03_Boards/Previews/"+stem+".jpg", "03_Boards/Previews/"+stem+".png")
        editable=first(root,"03_Boards/SVG/"+stem+".svg")
        file=first(root,"03_Boards/"+stem+".pdf","03_Boards/PDF/"+stem+".pdf")
        destination=local(file) if file else pdf_view(boards,index)
        if not (pic and destination):
            continue
        card=f'<article class="board"><a href="{h(destination)}"><img loading="lazy" src="{h(local(pic))}" alt="{h(BOARD_TITLES[index-1])}展板"><span><b>0{index}</b> {h(BOARD_TITLES[index-1])}</span></a>'
        if editable:
            card+=anchor(local(editable),"可編輯 SVG","board-source")
        board_cards.append(card+"</article>")
    group_filters='<button type="button" class="filter" data-filter="" aria-pressed="true">全部</button>'+''.join(f'<button type="button" class="filter" data-filter="{h(key)}" aria-pressed="false">{h(key)} <span>{h(label)}</span></button>' for key,label in GROUPS.items())
    vols=''.join(anchor(volume["url"],f'{group} {GROUPS.get(group,"")}',"small-link",'target="_blank" rel="noopener"') for group in GROUPS for volume in [volumes.get(group,{})] if safe_remote(volume.get("url")))
    counts={g:sum(r["組別"]==g for r in rows) for g in GROUPS}
    count=len(rows)
    cover=first(root,"04_Workflow/ui_assets/orthophoto_cover.webp","01_Model/Site_Context/02_GIS/PHOTO2_20261106.jpg")
    title="工程母圖索引" if bare else "全線與四站設計圖集"
    hero_note=(f"依圖號、站別及正文對照查閱 {count} 張原尺寸 PNG。" if bare else "從現地地形、四站模型到比例圖說與競圖展板，沿著同一套工程圖號查閱設計。")
    nav='<a href="#drawings">工程查圖</a>'
    if board_cards:
        nav='<a href="#boards">競圖展板</a>'+nav
    if resources:
        nav+='<a href="#resources">資料與檢核</a>'
    steps="" if bare else """<section class="steps" aria-label="三步驟工作流程">
<div><span>01</span><section><h3>基地與模型</h3><p>核對地形、站位與相機，再讀取四站量體及標準場景。</p></section></div>
<div><span>02</span><section><h3>比例圖說</h3><p>基地 1:1250、建築 1:250、節點 1:20。依圖框紙幅，以 100% 原寸列印。</p></section></div>
<div><span>03</span><section><h3>競圖展板</h3><p>四版 A1 串接基地、站體與構造。各圖以其標註比例與工程狀態判讀。</p></section></div></section>"""
    gap_rows=[]
    atlas=first(root,"05_References/Review_Dec/圖冊/*93張*.pdf")
    if gaps:
        for item in read_table(root/gaps):
            page_label=item["總冊頁碼"]
            page_number=re.search(r"[0-9]+",page_label)
            page_link=anchor(pdf_view(atlas,int(page_number.group())),"檢核總冊 · 第 "+page_label+" 頁 ↗","text-link") if atlas and page_number else ""
            gap_rows.append('<details class="issue"><summary><code>'+h(item["樓層圖位"])+'</code>'+h(item["樓層或部位"])+'</summary><div><p><b>可用依據</b> '+h(item["可核資料"])+'</p><p><b>所需資料</b> '+h(item["所需補件"])+'</p>'+page_link+'</div></details>')
    gap_section=''
    if gap_rows:
        gap_section='<section id="gaps"><div class="section-head"><h2>資料缺口</h2>'+anchor(local(gaps),"下載八項清冊 CSV","text-link","download")+'</div><p class="issues-note">12 月 4 日分層檢核列出八個樓層或部位。部分已有局部圖，完整出圖需要的資料列於各項。</p><div class="issue-grid">'+''.join(gap_rows)+'</div></section>'
    if bare:
        missing=[r["圖號"] for r in rows if not (exists(root,r["原尺寸圖相對路徑"]) or exists(root,ARCHIVE/r["原尺寸圖相對路徑"]))]
        if missing:
            raise FileNotFoundError(f"原尺寸 PNG 缺 {len(missing)} 張，例如 {missing[:4]}")
    mapping={
        "TITLE":h(title),"HERO_NOTE":h(hero_note),"NAV":nav,
        "VIEWER_LINK":anchor(local(viewer),"直接看 3D 模型 →","hero-view") if viewer else "",
        "HERO_IMAGE":f'<img src="{h(local(cover))}" alt="虎頭埤水庫及周邊道路的正射底圖">' if cover else "",
        "COVER_TAG":"虎頭埤水庫 · 正射底圖" if cover else "",
        "PRIMARY":"".join(overview),"STEPS":steps,
        "BOARD_SECTION":'<section id="boards"><div class="section-head"><h2>競圖展板</h2>'+anchor(local(boards), "四版完整 PDF ↗","text-link")+'</div><div class="board-grid">'+''.join(board_cards)+'</div></section>' if board_cards else "",
        "COUNT":str(count),"FILTERS":group_filters,"ROWS":build_rows(root,rows,bare),
        "VOLUMES":vols,"RESOURCES":'<section id="resources"><div class="section-head"><h2>資料與檢核</h2></div><div class="resource-grid">'+resources+'</div></section>' if resources else "",
        "EXTRA":"" if bare else '<div class="attach"><label for="pngDirectory">接入已解壓的 PNG 母圖資料夾</label><input type="file" id="pngDirectory" webkitdirectory multiple><button type="button" class="outline" id="choosePng">選取本機資料夾</button><span id="pngStatus" role="status">檔案只在本機開啟。</span></div>',
        "SUPPLEMENT":anchor(PNG_VOLUME,"186 張原尺寸工程圖 ZIP ↗","text-link",'target="_blank" rel="noopener"') if not bare else "",
        "GAPS":gap_section,"MODE":"png" if bare else "system","COVERCLASS":"has-cover" if cover else "",
        "INDEX_LINK":anchor(cp_href(root,ARCHIVE/"drawing_index.csv"),"下載索引 CSV","text-link", 'download') if not bare else ""
    }
    template=(HERE/"index_template.html").read_text(encoding="utf-8")
    rendered=re.sub(r"@@([A-Z_]+)@@", lambda m:mapping[m.group(1)],template)
    (root/"index.html").write_text(rendered,encoding="utf-8")
    return count,counts

if __name__=="__main__":
    parser=argparse.ArgumentParser(description="產生離線圖集，或為另附的 PNG 母圖包建立獨立入口。")
    parser.add_argument("--root",type=Path,default=HERE.parent,help="含 00_Control 至 05_References 的系統根目錄")
    parser.add_argument("--png-index",type=Path,help="含 PNG/G、PNG/CS、PNG/T1～T4 的母圖包根目錄")
    args=parser.parse_args()
    target=args.png_index or args.root
    count,groups=build(target,args.root,bool(args.png_index))
    print(f"{target / 'index.html'} · {count} drawings · {groups}")
