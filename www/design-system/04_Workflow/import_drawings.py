"""把六冊第三章原生圖檔匯入離線索引。只接受清冊中列名的檔案。"""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import shutil
from zipfile import ZipFile

from PIL import Image


def csv_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def write_csv(path, rows):
    with path.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)


def read_volume(archive, rows, output, full_png, source):
    info = []
    with ZipFile(archive) as volume:
        paths = {Path(name).name: name for name in volume.namelist() if not name.endswith("/")}
        for row in rows:
            number = row["圖號"]
            group = number.split("-")[0]
            if not re.fullmatch(r"[A-Z0-9-]+", number):
                raise ValueError(f"Unexpected sheet number {number}")
            data = volume.read(paths[row["原PNG檔名"]])
            png_hash = hashlib.sha256(data).hexdigest()
            if png_hash.lower() != row["原PNG_SHA256"].strip().lower():
                raise ValueError(f"{number} PNG hash mismatch")
            preview = Path("Preview", group, number + ".webp")
            (output / preview.parent).mkdir(parents=True, exist_ok=True)
            with Image.open(io.BytesIO(data)) as img:
                original_size = img.size
                if original_size != (int(row["原PNG寬px"]), int(row["原PNG高px"])):
                    raise ValueError(f"{number} image dimensions mismatch")
                img.thumbnail((2048, 2048), Image.Resampling.LANCZOS)
                if img.mode in ("RGBA", "LA") or "transparency" in img.info:
                    base = Image.new("RGBA", img.size, "white")
                    base.alpha_composite(img.convert("RGBA"))
                    img = base.convert("RGB")
                img.convert("RGB").save(output / preview, format="WEBP", quality=84, method=2)
            dxf = ""
            dxf_hash = ""
            if row["DXF提供狀態"] == "有":
                geometry = volume.read(paths[row["DXF檔名"]])
                dxf = f"DXF/{group}/{number}.dxf"
                dxf_hash = hashlib.sha256(geometry).hexdigest()
                (output / dxf).parent.mkdir(parents=True, exist_ok=True)
                (output / dxf).write_bytes(geometry)
            original = f"PNG/{group}/{number}.png"
            if not dxf or full_png:
                dest = output / original if not full_png else full_png / original
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
                if not dxf and full_png:
                    (output / original).parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(dest, output / original)
            info.append({
                "圖號": number, "圖名": row["圖名"], "組別": group,
                "主節次": row["主節次"], "正文圖號": row["正文圖號"],
                "原圖冊頁": row["原圖冊頁碼"], "審閱狀態": row["審閱狀態"],
                "預覽圖": preview.as_posix(), "本地DXF": dxf,
                "本地母圖": original if not dxf else "",
                "原尺寸圖相對路徑": original,
                "原圖寬": original_size[0], "原圖高": original_size[1],
                "PNG_SHA256": png_hash, "DXF_SHA256": dxf_hash,
                "原始檔名": row["原PNG檔名"], "原生卷連結": source["url"],
            })
    return info


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_directory", type=Path, help="放有六冊原生 ZIP 及配套索引 CSV 的目錄")
    parser.add_argument("output", type=Path, help="Drawing_Archive 目錄")
    parser.add_argument("--full-png", type=Path, help="另存全套母圖的目錄")
    args = parser.parse_args()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    source_list = json.loads((output / "source_volumes.json").read_text(encoding="utf-8"))
    register = next(args.source_directory.rglob("*配套圖說索引*.csv"))
    rows = csv_rows(register)
    info = []
    for group, source in source_list.items():
        archive = next(args.source_directory.rglob(source["name"]))
        if archive.stat().st_size != source["size"]:
            raise ValueError(f"{group} archive size mismatch")
        group_rows = [row for row in rows if row["圖號"].split("-")[0] == group]
        info.extend(read_volume(archive, group_rows, output, args.full_png, source))
    if len(info) != len(rows) or len({row["圖號"] for row in info}) != len(rows):
        raise ValueError("清冊圖號與原生分卷有差異")
    by_number = {row["圖號"]: row for row in info}
    info = [by_number[row["圖號"]] for row in rows]
    write_csv(output / "drawing_index.csv", info)
    shutil.copyfile(register, output / "source_register.csv")
    print(f"核對 {len(info)} 張原圖、{sum(bool(r['本地DXF']) for r in info)} 個 DXF。")


if __name__ == "__main__":
    main()
