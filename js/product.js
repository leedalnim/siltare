// ---------- 화면 안의 무늬 그림 칠하기 ----------
function paintAll(root, g) {
  if (!g) return;
  root.querySelectorAll("canvas[data-sw]").forEach(cv => {
    const p = PATTERNS[state.craft].find(x => x.id === cv.dataset.sw); if (!p) return;
    const r = evalPattern(p, g), C = colorsFor(r.ys || g.yarns, r.mainKey);
    paintSwatch(cv, p.id, r.multi || (g.ph && p.c >= 2) ? C : [C[0]], !!r.fluffy);
  });
}
// 무늬 모음·사진 없는 작품: 따뜻한 울 색을 카드마다 돌려 가며 보여 줘요 (내 실 색은 자세히 화면에서 입혀 봐요)
const WOOL = ["#E8DBC5", "#C6A79C", "#98A184", "#866D59", "#DCCB9F", "#8D9CA5", "#7A5252", "#BBA48C"];
const WOOL_SET = [["#EBDFCB", "#866D59", "#98A184"], ["#C6A79C", "#F0E6D6", "#7A5252"], ["#98A184", "#F0E6D6", "#866D59"], ["#8D9CA5", "#EFE6D8", "#C6A79C"]];
function paintHues(root) {
  root.querySelectorAll("canvas[data-hue]").forEach(cv => {
    const craft = cv.dataset.craft || state.craft, p = PATTERNS[craft].find(x => x.id === cv.dataset.hue); if (!p) return;
    const i = +cv.dataset.n || 0;
    paintSwatch(cv, p.id, /^filet/.test(p.id) ? ["#F1E6D3"] : p.id === "blackcat" ? ["#E3D3BB", "#4A3A34", "#7A5252"] : p.c >= 2 || p.mc ? WOOL_SET[i % 4] : [WOOL[i * 3 % 8]], false, craft);
  });
}
