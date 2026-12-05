"""在解壓後的工作副本中檢查或重製指定階段。"""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
JOBS = {
    "model": [ROOT / "01_Model/Rebuild/build_site.py"],
    "ifc-views": [
        ROOT / "02_Drawings/tools/build_ifc_views.py",
        "--ifc-dir", ROOT / "01_Model/BIM_IFC/V1.6",
        "--out", ROOT / "02_Drawings/BIM_views",
    ],
    "drawings": [ROOT / "02_Drawings/tools/build_drawings.py"],
    "cuts": [HERE / "model_sections.py"],
    "boards": [ROOT / "03_Boards/Build/export.py"],
    "index": [HERE / "build_index.py"],
    "check": [HERE / "verify_package.py"],
    "release": [HERE / "verify_package.py", "--write-manifest"],
}


def rebuild_layout():
    boards = ROOT / "03_Boards"
    with tempfile.TemporaryDirectory(prefix="hutoupi_layout_") as temp:
        stage = Path(temp)
        subprocess.run([sys.executable, str(boards/"Build/compose.py"), "--out", str(stage)], cwd=ROOT, check=True)
        subprocess.run([sys.executable, str(boards/"Build/export.py"), "--svg", str(stage/"SVG"), "--out", str(stage)], cwd=ROOT, check=True)
        for item in sorted(stage.rglob("*")):
            if item.is_file() and (boards / item.relative_to(stage)).is_file():
                shutil.copyfile(item, boards / item.relative_to(stage))


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("stage", choices=[*JOBS, "layout", "publication"])
    args = cli.parse_args()
    stages = ["drawings", "cuts", "layout", "index"] if args.stage == "publication" else [args.stage]
    for stage in stages:
        if stage == "layout":
            rebuild_layout()
            continue
        command = [sys.executable, *(str(value) for value in JOBS[stage])]
        print(f"[{stage}] {Path(command[1]).name}", flush=True)
        subprocess.run(command, cwd=ROOT, check=True)


if __name__ == "__main__":
    main()
