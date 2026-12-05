"""由本案 V0.4 定位模型輸出實體比例的水平與垂直切線 PDF。"""
import argparse
import csv
import hashlib
import json
import math
from pathlib import Path
import struct

import numpy as np
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas


ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / "01_Model/Source_geometry/全線_四站定位瀏覽_V0.4.glb"
PAGES = ROOT / "02_Drawings/Model_Cuts"
GLB_HASH = "b5db0a7c1707091bf400126db9e3541be15a2275c26ac7278d921398317e0c7a"
ORIGIN = (181971.5, 2547457.9)
# 本版 GLB 依站分成四段根節點。地坪、站名及主冊頁一併顯式登錄。
STATIONS = [
    ("T1", "新化之門站", range(50, 92), 32.50, 169),
    ("T2", "湖濱旅館站", range(117, 150), 40.00, 265),
    ("T3", "湖濱山城站", range(2, 50), 54.00, 366),
    ("T4", "新化林場站", range(92, 117), 46.85, 463),
]
COLORS = {"主體": "#27453f", "玻璃": "#628d9c", "木構與屋面": "#a96c45", "系統": "#ac5c31"}
CONTEXT = ("水面", "道路鋪面", "草地", "樹冠", "樹幹", "指北針", "基地底板", "石材鋪面")


def get_meshes(path):
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != GLB_HASH:
        raise ValueError("模型版本已改變。請先複核各站節點、座標軸與地坪控制，再更新程式中的版本登錄。")
    length = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20:20 + length])
    binary = memoryview(data)[28 + length:]
    dtype = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}

    def array(index):
        accessor = gltf["accessors"][index]
        view = gltf["bufferViews"][accessor["bufferView"]]
        components = {"VEC3": 3, "SCALAR": 1}[accessor["type"]]
        width = np.dtype(dtype[accessor["componentType"]]).itemsize
        return np.ndarray(
            (accessor["count"], components), dtype=dtype[accessor["componentType"]],
            buffer=binary, offset=view.get("byteOffset", 0) + accessor.get("byteOffset", 0),
            strides=(view.get("byteStride", components * width), width),
        )

    def meshes(indices):
        out = []
        for index in indices:
            node = gltf["nodes"][index]
            name = node["name"]
            if name.startswith(CONTEXT):
                continue
            x, y, z, w = node.get("rotation", [0, 0, 0, 1])
            rotation = np.array([
                [1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)],
            ])
            label = "主體"
            if "玻璃" in name:
                label = "玻璃"
            elif any(word in name for word in ("木構", "屋", "網殼")):
                label = "木構與屋面"
            elif any(word in name for word in ("纜車", "月台門")):
                label = "系統"
            for part in gltf["meshes"][node["mesh"]]["primitives"]:
                if part.get("mode", 4) != 4:
                    continue
                local = array(part["attributes"]["POSITION"]) * node.get("scale", [1, 1, 1])
                xyz = local @ rotation.T + node.get("translation", [0, 0, 0])
                enu = np.stack((xyz[:, 0], -xyz[:, 2], xyz[:, 1]), axis=-1)
                out.append((name, label, enu[array(part["indices"]).ravel()].reshape(-1, 3, 3)))
        return out
    return meshes


def cut_mesh(meshes, axis, level, projection):
    segments = {}
    for _, label, triangles in meshes:
        d = triangles[:, :, axis] - level
        mask = (d.min(axis=1) < 0) & (d.max(axis=1) >= 0)
        selected, d = triangles[mask], d[mask]
        if not len(selected):
            continue
        intersections = [[] for _ in selected]
        for a, b in ((0, 1), (1, 2), (2, 0)):
            hit = np.flatnonzero((d[:, a] < 0) != (d[:, b] < 0))
            t = d[hit, a] / (d[hit, a] - d[hit, b])
            points = selected[hit, a] + (selected[hit, b] - selected[hit, a]) * t[:, None]
            for row, p in zip(hit, points[:, projection]):
                intersections[row].append(tuple(float(v) for v in p))
        for pts in intersections:
            if len(pts) != 2 or math.dist(pts[0], pts[1]) < 0.001:
                continue
            key = tuple(sorted(tuple(round(v, 3) for v in point) for point in pts))
            segments[(label, key)] = pts
    if not segments:
        raise ValueError(f"剖切平面沒有交線：軸 {axis}、座標 {level}")
    return segments


def sheet(canvas, station, label, code, title, source_text, segments, axis, fixed_e, level, page_log):
    cloud = np.array(list(segments.values())).reshape(-1, 2)
    xmin, ymin = cloud.min(axis=0)
    xmax, ymax = cloud.max(axis=0)
    scale = 4.0  # 1 公尺模型長度在 1:250 圖紙上為 4 mm
    def tiles(paper):
        w, h = paper
        return math.ceil((xmax-xmin+4)*scale/(w-56))*math.ceil((ymax-ymin+4)*scale/(h-130))
    W, H = min([(841,594), (594,841)], key=tiles)
    left, bottom, width, height = 28, 59, W-56, H-130
    canvas.setPageSize((W*mm,H*mm))
    nx = max(1, math.ceil((xmax-xmin+4)/(width/scale)))
    ny = max(1, math.ceil((ymax-ymin+4)/(height/scale)))
    xstart = (xmin+xmax-nx*width/scale)/2
    ystart = (ymin+ymax-ny*height/scale)/2
    for col in range(nx):
        for row in range(ny-1, -1, -1):
            x0, y0 = xstart + col*width/scale, ystart + row*height/scale
            tile = f"  |  分幅 {col+1},{ny-row} / {nx},{ny}" if nx*ny > 1 else ""
            bookmark = f"{code}-{col+1}-{ny-row}"
            canvas.bookmarkPage(bookmark)
            canvas.addOutlineEntry(f"{code}  {title}{tile}", bookmark)
            canvas.saveState()
            canvas.scale(mm, mm)
            def text_at(x, y, txt, size, color="#24433b"):
                canvas.setFillColor(color)
                canvas.setFont("TC", size)
                canvas.drawString(x, y, txt)
            text_at(28, H-22, "虎頭埤   /   全線與四站     ·     模型剖切核對", 5)
            text_at(28, H-43, f"{station}  {label}   /   {title}", 10)
            text_at(28, H-55, source_text, 4.5)
            text_at(W-217, H-23, f"{code}{tile}     A1    1:250", 5.2)
            canvas.setStrokeColor("#91a69e")
            canvas.setLineWidth(.2)
            canvas.rect(left, bottom, width, height)
            canvas.saveState()
            clip = canvas.beginPath()
            clip.rect(left, bottom, width, height)
            canvas.clipPath(clip, fill=0, stroke=0)
            def X(v): return left+(v-x0)*scale
            def Y(v): return bottom+(v-y0)*scale
            if axis == 2:
                # x 為相對 E。C-C 真方位線與縱切採用同一平面。
                canvas.setDash(2.2, 1.2)
                canvas.setStrokeColor("#d5a683")
                canvas.setLineWidth(.28)
                canvas.line(X(fixed_e), bottom, X(fixed_e), bottom+height)
                canvas.setDash()
            else:
                canvas.setStrokeColor("#d7ded9")
                canvas.setLineWidth(.18)
                for tick in range(math.ceil(max(y0,ymin-3)/5)*5, math.floor(min(y0+height/scale,ymax+3))+1, 5):
                    canvas.line(left+2, Y(tick), left+width-2, Y(tick))
                    text_at(left+2, Y(tick)+1.0, f"EL {tick:.0f}", 3.2, "#728a81")
            for material, color in COLORS.items():
                pen = canvas.beginPath()
                for (category, _), (a, b) in segments.items():
                    if category == material:
                        pen.moveTo(X(a[0]), Y(a[1]))
                        pen.lineTo(X(b[0]), Y(b[1]))
                canvas.setStrokeColor(color)
                canvas.setLineWidth(.43 if material == "主體" else .34)
                canvas.drawPath(pen)
            canvas.restoreState()
            text_at(29, 47, "模型三角面與剖切平面的交線。圖層依原模型構件名稱歸類，位置與形狀可回查 GLB。", 4)
            text_at(29, 37, "基地底板、植栽、水面、道路及鋪面列於基地模型。此圖用於比對樓層與站體外形，設計尺寸請對照配套 CAD。", 4)
            text_at(29, 25, "水平圖上方為北。垂直圖由東向西看，北在右側。C–C 取站體模型東西包絡中點。", 3.8)
            for n, (mat, color) in enumerate(COLORS.items()):
                x = 28+n*36
                canvas.setStrokeColor(color);canvas.setLineWidth(.7);canvas.line(x,15,x+6,15)
                text_at(x+8, 13.8, mat, 3.6)
            bx, by = W-208, 36
            canvas.setFillColor("#223d35");canvas.rect(bx, by, 40, 2.2, fill=1, stroke=0)
            canvas.setStrokeColor("#223d35");canvas.setLineWidth(.3);canvas.rect(bx+40, by, 40, 2.2)
            for delta, val in [(0,"0"),(40,"10"),(80,"20 m")]:
                text_at(bx+delta-1,by+4,val,3.6)
            text_at(bx, 25, "列印 100%  /  20 m 應量得 80 mm", 4)
            text_at(bx, 15, f"本視圖 {len(segments):,} 條交線", 3.6)
            canvas.restoreState()
            canvas.showPage()
            page_log.append([len(page_log)+1,station,code,title,axis,round(level,4),len(segments),nx,ny,col+1,ny-row])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", type=Path, default=MODEL)
    parser.add_argument("--output", type=Path, default=PAGES)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    font = ROOT / "02_Drawings/fonts/HutoupiDrawingTC-Regular.ttf"
    pdfmetrics.registerFont(TTFont("TC", str(font)))
    all_meshes = get_meshes(args.model)
    out = Canvas(str(args.output / "四站模型直接剖切_A1_1-250.pdf"), pagesize=(841*mm,594*mm), pageCompression=1)
    out.setTitle("虎頭埤全線與四站｜V0.4 模型直接剖切")
    log = []
    for code, name, nodes, floor, source_page in STATIONS:
        meshes = all_meshes(nodes)
        east = [part[:,:,0] for _,_,part in meshes]
        center = (min(v.min() for v in east)+max(v.max() for v in east))/2
        level = floor + 1.2
        horizontal = cut_mesh(meshes, 2, level, [0,1])
        vertical = cut_mesh(meshes, 0, center, [1,2])
        sheet(out,code,name,f"MC-{code}-P","地面層水平切線",
              f"地坪 EL {floor:.2f} m ＋ 檢核切高 1.20 m ＝ EL {level:.2f} m     /     地坪依 12 月 3 日投資計畫書 V2.4，PDF 第 {source_page} 頁。",horizontal,2,center,level,log)
        sheet(out,code,name,f"MC-{code}-S","南北向 C–C 剖切",
              f"剖線平面 E {ORIGIN[0]+center:,.2f} m     /     TWD97 / TM2 121     ·     V0.4 整合模型工作定位。",vertical,0,center,center+ORIGIN[0],log)
    out.save()
    with (args.output / "model_cut_register.csv").open("w",newline="",encoding="utf-8-sig") as stream:
        writer=csv.writer(stream)
        writer.writerow(["頁","站別","圖號","視圖","軸_0東2高","切線E或EL_m","相交線段數","分幅列數","分幅行數","第幾列","由上第幾行"])
        writer.writerows(log)
    print(f"{len(log)} 張 A1；8 個模型切面。")


if __name__ == "__main__":
    main()
