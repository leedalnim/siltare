// ---------- 그린 도안 보면서 뜨기: '뜨는 중' 안에서 내 칸 도안을 보며 단수를 세요 ----------
// 단수는 도안(myPats)의 row 하나에만 저장해요. state.sess가 "my:도안id"면 이 화면이에요.
const onNow = p => p.on === false ? false : !!(p.on || p.row > 0);   // on: 뜨는 중 목록에 있는지 (없으면 예전처럼 1단이라도 떴는지로 봐요)
const isDot = p => p.type === "dot";
// 작품 사진에 연결해 그린 도안 (최근에 만진 것 먼저)
const chartsOf = prId => prId ? myPats.filter(p => isDot(p) && p.fromPr === prId).sort((a, b) => (b.at || b.created || 0) - (a.at || a.created || 0)) : [];
const chartCraft = p => isDot(p) ? dotKindOf(p) === "knit" ? "knit" : "crochet" : MY_CRAFT[p.craft] && p.craft !== "any" ? p.craft : null;
function dotStart(id) {
  const p = myPats.find(x => x.id === id); if (!p) return;
  p.on = true; p.at = Date.now(); if (!mySave()) return;
  confirmState = null; closeSheets(); state.sess = "my:" + id; state.tab = "counter"; saveLocal(); render(); scroller().scrollTo(0, 0);
}
const dotCur = () => String(state.sess || "").startsWith("my:") ? myPats.find(p => isDot(p) && p.id === state.sess.slice(3)) || null : null;
// 좌우 반전: 고양이 커튼 도안과 똑같이 짝수 단 → 홀수 단 → 끔. 도안마다 따로 기억해요(p.flip)
const dkFlip = p => FLIP_NEXT[p.flip] ? p.flip : filetFlipDefault();
const dkBack = p => { const f = dkFlip(p); return k => f === "odd" ? k % 2 === 1 : k % 2 === 0; };
let dkZoom = false;
function dotCounter(p) {
  const row = Math.min(p.row || 0, p.h), done = row >= p.h, flip = dkFlip(p), back = dkBack(p), mir = !done && flip !== "off" && back(row + 1), r = done ? null : dotRuns(p, row, back), nx = row + 1 < p.h, resetC = isConfirming("reset", p.id);
  const pr = p.fromPr && Object.values(PROJECTS).flat().find(x => x.id === p.fromPr);
  $("v-counter").innerHTML = `<div class="ctr-head"><div><h2 id="h-counter">${esc(p.name)}</h2><span>직접 그린 ${dotChartName(p.kind)}, ${p.w}칸 × ${p.h}단</span></div></div>
    ${done ? "" : `<div class="ctr-now"><b>${row + 1}<small>단 뜰 차례</small></b><p><strong>${row} / ${p.h}단</strong>${Math.round(row / p.h * 100)}% 떴어요</p>${rowBar(row, p.h)}</div>`}
    <div class="ctr-card dk-card${done ? " done" : ""}" aria-live="polite">${done ? `<span class="label">${p.h}단 완료</span><div class="big">완성!</div><p class="inst">도안의 마지막 단까지 다 떴어요.</p>`
      : `<div class="dn-hd"><span class="label">${row + 1}단은 이렇게 떠요</span><span>${mir ? "← 오른쪽부터 (뒤집은 면)" : r.rtl ? "← 오른쪽부터" : "왼쪽부터 →"}</span></div><div class="runs">${r.html}</div>${dotKindOf(p) === "filet" ? `<p class="next">✕는 채운 칸, 흰 칸은 빈 칸이에요</p>` : ""}${nx ? "" : `<p class="next">이 단이 마지막이에요</p>`}`}</div>
    <div class="filet-tools"><button type="button" class="ghost-btn" data-dk-zoom aria-pressed="${dkZoom}">${dkZoom ? "− 화면에 맞추기" : "＋ 크게 보기"}</button>${done ? "" : `<button type="button" class="ghost-btn" data-dk-flip aria-pressed="${flip !== "off"}" title="누를 때마다 짝수 단 → 홀수 단 → 끔">${FLIP_LABEL[flip]}</button>`}</div>
    <div class="dot-wrap view"><canvas id="dk-cv" role="img" aria-label="${dotChartName(p.kind)}, 지금 ${row + 1}단${mir ? " (좌우로 뒤집어 보기)" : ""}"></canvas></div>
    ${mir ? `<p class="cc-cap flip-note">↔ ${row + 1}단은 편물을 뒤집어 뜨는 단이라, 내 쪽에서 보이는 대로 도안을 좌우로 뒤집어 보여 줘요.</p>` : ""}
    ${dotRefRow(p.fromPr)}
    <div class="folds">${fold("dk:" + p.id, "이 도안 설정", "", `<button type="button" class="ghost-btn" data-dot-edit="${p.id}">도안 고치기</button><button type="button" class="ghost-btn${resetC ? " danger" : ""}" data-dk-reset${row ? "" : " disabled"}>${resetC ? "한 번 더 누르면 0단으로" : "처음부터 다시 세기"}</button><button type="button" class="ghost-btn" data-dk-off>뜨는 중에서 빼기</button>`, resetC)}</div>
    <div class="ctr-dock"><button type="button" class="dock-undo" data-dk-row="-1" aria-label="1단 되돌리기"${row ? "" : " disabled"}>−1</button>${done ? `<button type="button" class="done-btn" data-sess-back>뜨는 중 목록으로</button>` : `<button type="button" class="done-btn" data-dk-row="1">${row + 1}단 다 떴어요 <span aria-hidden="true">+1</span></button>`}</div>`;
  barDetail();
  requestAnimationFrame(() => { const cv = $("dk-cv"); if (!cv) return; const g = dotDraw(cv, { kind: dotKindOf(p), w: p.w, h: p.h, cells: dec(p.cells), pal: p.pal }, { row, sym: true, mir, back, zoom: dkZoom ? 2.2 : 1 });
    if (dkZoom) { const w = cv.parentElement; w.scrollLeft = mir || !r || r.rtl ? w.scrollWidth : 0; w.scrollTop = g.T + (p.h - row - .5) * g.cs - w.clientHeight / 2; } });   // 크게 볼 땐 지금 단이 시작하는 쪽으로
}
// 그림이 있는 작품을 기본 뜨기로 세고 있으면: 그린 도안으로 바꾸게 알려 줘요
function chartHint(s) {
  const cs = chartsOf(s.proj); if (!cs.length) return "";
  return `<div class="own-chart"><p><b>직접 그린 도안이 있어요</b>지금 화면은 기본 뜨기 설명이에요.</p>${cs.map(p => `<button type="button" class="primary" data-dk-swap="${p.id}">${p.thumb ? `<img src="${p.thumb}" alt="">` : ""}<span>${cs.length > 1 ? esc(p.name) + " 도안으로 뜨기" : "내 도안 보면서 뜨기"}</span></button>`).join("")}</div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.dotStart) { dotStart(d.dotStart); return; }
  if (d.dkSwap) {   // 아직 한 단도 안 센 카운터만 치워요. 센 게 있으면 그대로 둬요
    const s = curSess(); if (s && !s.row && !s.st) { state.sessions = state.sessions.filter(x => x.id !== s.id); save(); } dotStart(d.dkSwap); return; }
  if ("dkZoom" in d || "dkFlip" in d) {
    const c = dotCur(), y = scroller().scrollTop; if (!c) return;
    if ("dkZoom" in d) dkZoom = !dkZoom;
    else { c.flip = FLIP_NEXT[dkFlip(c)]; mySave(); flipToast(c.flip); }
    renderCounter(); scroller().scrollTop = y; if ("dkZoom" in d) requestAnimationFrame(() => { const w = document.querySelector("#v-counter .dot-wrap"); if (w) w.scrollIntoView({ block: "center" }); }); return;
  }
  if (!("dkRow" in d || "dkReset" in d || "dkOff" in d)) return;
  const p = dotCur(); if (!p) return;
  if (d.dkRow) { p.row = Math.max(0, Math.min(p.h, (p.row || 0) + (+d.dkRow))); p.on = true; if (+d.dkRow > 0 && p.row === p.h) toast("마지막 단까지 다 떴어요!"); }
  else if ("dkReset" in d) { if (!confirmed("reset", p.id)) return; p.row = 0; p.on = true; toast("0단으로 돌렸어요"); }
  else { p.on = false; state.sess = null; saveLocal(); toast("뜨는 중에서 뺐어요. 도안과 센 단수는 그대로 있어요"); }
  p.at = Date.now(); mySave(); render();
});

// ----- 직접 그려 보내 준 도안을 어느 기기에서나 보이게 한 번만 넣어요 -----
// 같은 이름이나 같은 그림이 이미 있으면 넣지 않고, 지우면 다시 생기지 않아요.
const MY_CHARTS = [
  { id: "g-catcover1", name: "고양이 필레 책커버", fromPr: "catfiletcover", w: 27, h: 22, cells: "000000000000010000000000000000001100000010000001100000000011000000010000000110000000011001000010000100110000000011111000010000111110000001001110000010000011100100010100000100010001000001010001000001010010010100000100000000000100010001000000000001000100000010000001000100001111100010010010001111100001111110100010001011111100001010110100010001011111100001111110010010010011111100000111100010010010001111000000111110001010100011111000000111111101010101111111000000111111110010011111111000000111111110010011111111000000110011110010011110011000001110111110010011111011100000000000000010000000000000",
    up: "moon22", prev: "000000000000010000000000000001000000000010000000000100010100000100010001000001010001000001010010010100000100000000000100010001000000000001000100000010000001000100001111100010010010001111100001111110100010001011111100001010110100010001011111100001111110010010010011111100000111100010010010001111000000111110001010100011111000000111111101010101111111000000111111110010011111111000000111111110010011111111000000110011110010011110011000001110111110010011111011100000000000000010000000000000" },
  { id: "g-catcover2", name: "고양이필레 책커버2", w: 27, h: 18, cells: "000000000000010000000000000000000000000010000000000000000100010000010000010001000000110110010010010011011000001111110101010101011111100001111111010010010111111100001011011000010000111111100001111111010010010111111100000111110101010101011111000000011100101010101001110000000111110010010010011111000000111111001010100111111000000111111101010101111111000000111111111010111111111000000111111111010111111111000000110110111010111011011000000110111111010111111011000000000000000010000000000000" }
];
(function () {
  const KEY = "siltare-charts-given"; let had = []; try { had = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
  if (!Array.isArray(had)) had = [];
  const nm = s => String(s || "").replace(/\s/g, ""), pal = () => ["#FFFFFF", "#1D1A24"], pic = c => dotThumb({ w: c.w, h: c.h, cells: dec(c.cells), pal: pal() });
  // 도안이 바뀌면(up): 받은 그대로인 도안만 새 그림으로 바꿔요. 위로만 늘려서 센 단수는 그대로예요. 직접 고친 도안은 건드리지 않고 새 도안을 따로 넣어요
  const ups = MY_CHARTS.filter(c => c.up && !had.includes(c.up)), todo = MY_CHARTS.filter(c => !had.includes(c.id)), extra = [], keep = JSON.stringify(myPats);
  ups.forEach(c => {
    if (myPats.some(p => p.cells === c.cells)) return;
    const same = myPats.filter(p => isDot(p) && p.w === c.w && p.cells === c.prev);
    same.forEach(p => Object.assign(p, { h: c.h, target: c.h, cells: c.cells, thumb: dotThumb({ w: c.w, h: c.h, cells: dec(c.cells), pal: p.pal }) }));
    if (!same.length && myPats.some(p => isDot(p) && nm(p.name) === nm(c.name))) extra.push({ ...c, id: c.id + "-" + c.up, name: c.name + " (달)" });
  });
  if (!todo.length && !ups.length) return;
  const add = todo.filter(c => !myPats.some(p => p.id === c.id || isDot(p) && (nm(p.name) === nm(c.name) || p.w === c.w && p.cells === c.cells))).concat(extra);
  myPats = myPats.concat(add.map(({ up, prev, ...c }, i) => ({ type: "dot", kind: "filet", row: 0, target: c.h, craft: "any", pages: [], created: Date.now() + i, ...c, pal: pal(), thumb: pic(c) })));
  if (JSON.stringify(myPats) !== keep && !mySave()) { myPats = JSON.parse(keep); return; }
  try { localStorage.setItem(KEY, JSON.stringify(had.concat(todo.map(c => c.id), ups.map(c => c.up)))); } catch (e) {}
})();
