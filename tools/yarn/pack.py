# patterns.mjs가 만든 음영·투명도·색 자리를 webp로 묶어요. 실행:
#   node tools/yarn/patterns.mjs /tmp/yarn && python3 tools/yarn/pack.py /tmp/yarn
import sys, json, pathlib
from PIL import Image
src = pathlib.Path(sys.argv[1]); root = pathlib.Path(__file__).resolve().parents[2]; out = root / "images/yarn"; out.mkdir(parents=True, exist_ok=True)
M = json.loads((src / "meta.json").read_text()); js = {}
for k, m in M.items():
    b = (src / f"{k}.raw").read_bytes(); n = m["w"] * m["h"]; s = (m["w"], m["h"])
    g, a, i = (Image.frombytes("L", s, b[j * n:(j + 1) * n]) for j in range(3))
    Image.merge("RGBA", (g, g, g, a)).save(out / f"{k}.webp", quality=74, method=6, alpha_quality=80)
    if m["multi"]: i.point(lambda v: v * 20).convert("RGB").save(out / f"{k}-i.webp", lossless=True, method=6)
    js[k] = [m["w"], m["h"], round(m["row"], 3), 1 if m["multi"] else 0, m.get("fit", 0)]
(root / "js/yarn-data.js").write_text("// 무늬 그림 목록 (tools/yarn/pack.py가 만들어요): [너비, 높이, 한 단 높이, 색 자리 그림이 있는지, 한 장짜리면 1 이상]\nconst YARN_TILES = " + json.dumps(js, separators=(",", ":")).replace("],", "],\n  ").replace("{", "{\n  ", 1).replace("}", "\n}") + ";\n")
