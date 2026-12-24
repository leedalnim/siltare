// ---------- 화면 안의 무늬 그림 칠하기 ----------
function paintAll(root, g) {
  if (!g) return;
  root.querySelectorAll("canvas[data-sw]").forEach(cv => {
    const p = PATTERNS[state.craft].find(x => x.id === cv.dataset.sw); if (!p) return;
    const r = evalPattern(p, g), C = colorsFor(r.ys || g.yarns, r.mainKey);
    paintSwatch(cv, p.id, r.multi || (g.ph && p.c >= 2) ? C : [C[0]], !!r.fluffy);
  });
}
// 무늬 모음·사진 없는 작품: 차분한 베이지 울 색을 카드마다 돌려 가며 보여 줘요 (내 실 색은 자세히 화면에서 입혀 봐요)
const WOOL = ["#EDE4D9", "#C9AE93", "#B7AFAC", "#6B5C57", "#E0CBA3", "#D9CFC6", "#A89A90", "#CDB9A8"];
const WOOL_SET = [["#EFE7DC", "#C4AB92", "#6B5C57"], ["#C9AE93", "#F2EBE1", "#6B5C57"], ["#E0CBA3", "#F2EBE1", "#8E7D74"], ["#B7AFAC", "#F2EBE1", "#C4AB92"]];
function paintHues(root) {
  root.querySelectorAll("canvas[data-hue]").forEach(cv => {
    const craft = cv.dataset.craft || state.craft, p = PATTERNS[craft].find(x => x.id === cv.dataset.hue); if (!p) return;
    const i = +cv.dataset.n || 0;
    paintSwatch(cv, p.id, /^filet/.test(p.id) ? ["#F1E6D3"] : p.id === "blackcat" ? ["#E6D9C6", "#473C38", "#C4AB92"] : p.c >= 2 || p.mc ? WOOL_SET[i % 4] : [WOOL[i * 3 % 8]], false, craft);
  });
}
