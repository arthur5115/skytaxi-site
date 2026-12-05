"""Validate the working set and its versioned list of SHA-256 digests.

Run 'python verify_package.py' from any directory after extracting the system
package. The optional original-size PNG supplement is verified separately
from the PNG hashes in the drawing register.
"""
import argparse
import csv
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import struct
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "04_Workflow/交付檔案與雜湊.csv"
ARCHIVE = ROOT / "05_References/Drawing_Archive"


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(2 ** 20), b""):
            h.update(block)
    return h.hexdigest()


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def need(condition, message):
    if not condition:
        raise ValueError(message)


class PortalLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.targets = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if value and name in ("href", "src", "poster"):
                url = urlsplit(value)
                if not (url.scheme or url.netloc) and url.path:
                    self.targets.append(unquote(url.path))


def validate_portal(path):
    parser = PortalLinks()
    parser.feed(path.read_text(encoding="utf-8-sig"))
    for link in parser.targets:
        full = (path.parent / link).resolve()
        need(full.is_relative_to(ROOT), f"非包內連結 {link}")
        need(full.exists(), f"找不到離線連結 {link}，來源 {path.name}")
    return len(parser.targets)


def technical_checks(full_png=False):
    sheets = rows(ARCHIVE / "drawing_index.csv")
    need(len(sheets) == len({r["圖號"] for r in sheets}) == 186, "186 張原始圖說清冊不一致")
    n_dxf = 0
    only_png = 0
    for row in sheets:
        need((ARCHIVE / row["預覽圖"]).is_file(), f"缺少預覽 {row['圖號']}")
        if row["本地DXF"]:
            n_dxf += 1
            target = ARCHIVE / row["本地DXF"]
            need(digest(target) == row["DXF_SHA256"], f"DXF 雜湊不符 {target}")
        else:
            only_png += 1
        if full_png or row["本地母圖"]:
            target = ARCHIVE / row["原尺寸圖相對路徑"]
            need(digest(target) == row["PNG_SHA256"], f"母圖雜湊不符 {target}")
    need((n_dxf, only_png) == (182, 4), "原始 CAD 與僅圖像數量不一致")
    model = ROOT / "01_Model/Hutoupi_Site_T1-T4.glb"
    with model.open("rb") as stream:
        magic, version, size = struct.unpack("<4sII", stream.read(12))
    need(magic == b"glTF" and version == 2 and size == model.stat().st_size, "GLB 檔頭與檔長不一致")
    need((ROOT / "01_Model/Hutoupi_Site_T1-T4.skp").stat().st_size > 0, "缺少 SKP")
    transfer = rows(ROOT / "02_Drawings/drawing_register.csv")
    need(len(transfer) == len({r["圖號"] for r in transfer}) == 37, "37 張比例與構造圖說清冊不一致")
    expected = {"1250":7, "250":20, "20":6, "未定比例":4}
    for scale, count in expected.items():
        need(sum(r["比例分母"] == scale for r in transfer)==count, f"比例 {scale} 之張數有異")
    cuts = rows(ROOT / "02_Drawings/Model_Cuts/model_cut_register.csv")
    need(len({r["圖號"] for r in cuts})==8, "四站水平與垂直模型剖切應有八個視圖")
    board = ROOT / "03_Boards/虎頭埤_四版競圖展板_A1.pdf"
    with board.open("rb") as stream:
        need(stream.read(5) == b"%PDF-", "四版展板 PDF 檔頭有異")
    evidence = rows(ROOT / "05_References/Review_Dec/檢核清冊/8項待確認表.csv")
    need(len(evidence)==8, "十二月原件補件清單有異")
    linked = validate_portal(ROOT / "index.html")
    for row in rows(ROOT/"04_Workflow/交付對照.csv"):
        if row["檔案"]:
            dest = unquote(row["檔案"].split("#",1)[0])
            need((ROOT/dest).is_file(), f"交付對照缺檔 {dest}")
    print(f"核對 186 張圖索引、182 個 DXF、37 張圖說、8 個模型剖切視圖、4 版展板檔與 {linked} 個入口連結。")


def inventory():
    files = []
    portable = set()
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file() or path == MANIFEST:
            continue
        rel = path.relative_to(ROOT)
        if "__pycache__" in rel.parts or path.suffix in (".pyc", ".skp~"):
            continue
        for part in rel.parts:
            need(not any(c in part for c in '<>:"\\|?*'), f"Windows 檔名含保留字元 {rel}")
            need(not part.endswith((" ", ".")), f"Windows 檔名結尾無效 {rel}")
        key = rel.as_posix().casefold()
        need(key not in portable, f"不區分大小寫的路徑重複 {rel}")
        portable.add(key)
        files.append(path)
    return files


def make_manifest():
    data = [[p.relative_to(ROOT).as_posix(), p.stat().st_size, digest(p)] for p in inventory()]
    with MANIFEST.open("w",newline="",encoding="utf-8-sig") as stream:
        writer=csv.writer(stream)
        writer.writerow(["相對路徑","位元組","SHA256"])
        writer.writerows(data)
    print(f"已建立 {len(data)} 筆雜湊。")


def check_manifest():
    data = rows(MANIFEST)
    for row in data:
        path = (ROOT/row["相對路徑"]).resolve()
        need(path.is_relative_to(ROOT), "超出資料夾的清冊路徑")
        need(path.is_file(), f"檔案缺失 {path}")
        need(path.stat().st_size == int(row["位元組"]) and digest(path)==row["SHA256"], f"版本或內容有異 {path}")
    print(f"通過 {len(data)} 個交付檔案內容核對。")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--write-manifest",action="store_true",help="製作新交付版本時，依當前檔案重建清單")
    cli.add_argument("--full-png",action="store_true",help="已將原尺寸 PNG 附包解壓至相同目錄時，逐張比對 186 個原檔 SHA-256")
    args = cli.parse_args()
    technical_checks(args.full_png)
    if args.write_manifest:
        make_manifest()
    check_manifest()
