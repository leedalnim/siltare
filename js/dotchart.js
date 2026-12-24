// ---------- 도트 도안: 칸에 색을 칠해 직접 그리는 도안 ----------
// 내 도안(myPats)에 type: "dot"으로 저장돼요. cells는 위쪽 줄부터, 칸마다 팔레트 번호 한 글자(0-9a-z).
// 맨 아래 줄이 1단이에요.
const DOT_PAL = ["#FFFFFF", "#1D1A24", "#E07A2F", "#9A9AA2"];
const DOT_SYM = ["", "●", "@", "Σ", "▲", "★", "◆", "✕", "○", "■", "♣", "♠"];   // 색마다 붙는 기호 (출력하거나 비슷한 색일 때 구분용)
// 기호: 바탕(빈 칸)은 기호 없음. 방안뜨기는 채운 칸을 ✕로 (모눈 도안처럼)
const dotSym = (kind, i) => kind === "filet" ? (i ? "✕" : "") : DOT_SYM[i] || "";
const dotView = { sym: true, mode: "chart", rep: [1, 1], st: "knit" };
// 내 바구니 실 색 (떴을 때 모습에서 도안 색을 바꿔 볼 때)
const yarnHex = y => cinfo(y.color).hex || hexFor(colorKey(y));
const yarnSw = y => isMix(y.color) ? swStyle(y.color) : `background:${yarnHex(y)}`;
const yarnLabel = y => `${WEIGHTS[y.weight] ? WEIGHTS[y.weight].name : ""} · ${cinfo(y.color).name} ${y.grams}g`;
const knitLiveOn = () => { try { return localStorage.getItem("siltare-knit-live") !== "off"; } catch (e) { return true; } };
// 기법: 대바늘 배색 / 코바늘 배색 / 방안뜨기 (도안 이름과 떴을 때 모습이 따라 바뀌어요)
const DOT_KIND = { knit: "대바늘 배색", crochet: "코바늘 배색", filet: "방안뜨기" };
const dotKindOf = p => DOT_KIND[p && p.kind] ? p.kind : "knit";
const dotChartName = k => k === "filet" ? "방안 도안" : "배색 도안";
const dotEd = { kind: "knit", id: null, w: 20, h: 16, cells: [], pal: DOT_PAL.slice(), cur: 1, tool: "pen", hist: [], name: "", sym: true };
const DOT_DRAFT = "siltare-dot-draft";   // 저장 전 그림 임시 보관 (앱이 꺼지거나 실수로 닫아도 이어 그리기)
const dotSnap = () => ({ w: dotEd.w, h: dotEd.h, cells: dotEd.cells.slice(), pal: dotEd.pal.slice() });
const dotPush = () => { dotEd.hist.push(dotSnap()); if (dotEd.hist.length > 40) dotEd.hist.shift(); };
const dotKey = () => JSON.stringify([dotEd.kind, dotEd.name.trim(), dotEd.w, dotEd.h, enc(dotEd.cells), dotEd.pal]);
const dotDirty = () => dotEd.base != null && dotKey() !== dotEd.base;
function dotDraft(save) {
  try {
    if (!save) { localStorage.removeItem(DOT_DRAFT); return; }
    if (!dotDirty()) localStorage.removeItem(DOT_DRAFT); else localStorage.setItem(DOT_DRAFT, JSON.stringify({ id: dotEd.id, kind: dotEd.kind, name: dotEd.name, w: dotEd.w, h: dotEd.h, cells: enc(dotEd.cells), pal: dotEd.pal }));
  } catch (e) {}
}
const enc = a => a.map(v => v.toString(36)).join(""), dec = s => s.split("").map(ch => parseInt(ch, 36));

function dotCellSize(w, h, maxW) { return Math.max(8, Math.min(30, Math.floor(maxW / w), Math.floor(560 / h))); }
function dotDraw(cv, d, opt = {}) {
  const wrap = cv.parentElement, maxW = Math.max(200, (wrap ? wrap.clientWidth : 340) - 60);
  const cs = dotCellSize(d.w, d.h, maxW), L = 26, T = 2, RM = 20, BM = 16, W = L + d.w * cs + RM, H = T + d.h * cs + BM;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
  const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const cur = opt.row == null ? -1 : opt.row;   // 지금 뜨는 단(0부터, 아래에서)
  const sym = opt.sym && cs >= 11;
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `600 ${Math.round(cs * .62)}px system-ui, sans-serif`;
  for (let r = 0; r < d.h; r++) for (let c = 0; c < d.w; c++) {
    const v = d.cells[r * d.w + c], hex = d.pal[v] || "#FFFFFF", x = L + c * cs, y = T + r * cs;
    if (d.kind === "filet") {   // 방안뜨기: 흰 모눈에 채운 칸은 ✕
      ctx.fillStyle = d.pal[0] || "#FFFFFF"; ctx.fillRect(x, y, cs, cs);
      if (v) { const m = cs * .2; ctx.strokeStyle = hex; ctx.lineWidth = Math.max(1.4, cs * .13); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + m, y + m); ctx.lineTo(x + cs - m, y + cs - m); ctx.moveTo(x + cs - m, y + m); ctx.lineTo(x + m, y + cs - m); ctx.stroke(); }
      continue;
    }
    ctx.fillStyle = hex; ctx.fillRect(x, y, cs, cs);
    if (sym) { ctx.fillStyle = inkOn(hex); ctx.globalAlpha = .55; ctx.fillText(DOT_SYM[v] || "", x + cs / 2, y + cs / 2 + 1); ctx.globalAlpha = 1; }
  }
  if (cur >= 0) for (let r = 0; r < d.h; r++) {
    const fromBottom = d.h - 1 - r, y = T + r * cs;
    if (fromBottom < cur) { ctx.fillStyle = "rgba(108,203,156,.35)"; ctx.fillRect(L, y, d.w * cs, cs); }
    else if (fromBottom > cur) { ctx.fillStyle = "rgba(23,20,31,.62)"; ctx.fillRect(L, y, d.w * cs, cs); }
  }
  // 칸 선: 5칸마다 굵게
  for (let c = 0; c <= d.w; c++) { const bold = c % 5 === 0 || c === d.w; ctx.strokeStyle = bold ? "rgba(0,0,0,.55)" : "rgba(0,0,0,.18)"; ctx.lineWidth = bold ? 1.4 : 1; ctx.beginPath(); ctx.moveTo(L + c * cs + .5, T); ctx.lineTo(L + c * cs + .5, T + d.h * cs); ctx.stroke(); }
  for (let r = 0; r <= d.h; r++) { const fb = d.h - r, bold = fb % 5 === 0 || r === 0; ctx.strokeStyle = bold ? "rgba(0,0,0,.55)" : "rgba(0,0,0,.18)"; ctx.lineWidth = bold ? 1.4 : 1; ctx.beginPath(); ctx.moveTo(L, T + r * cs + .5); ctx.lineTo(L + d.w * cs, T + r * cs + .5); ctx.stroke(); }
  if (cur >= 0 && cur < d.h) { const y = T + (d.h - 1 - cur) * cs; ctx.strokeStyle = "#8A3348"; ctx.lineWidth = 3; ctx.strokeRect(L - 1, y - 1, d.w * cs + 2, cs + 2); }
  // 왼쪽: 단 번호 · 오른쪽: 뜨는 방향(왕복 기준, 1단은 오른쪽에서 시작) · 아래: 코 번호
  ctx.font = "600 10px 'IBM Plex Mono', monospace"; ctx.textBaseline = "middle";
  for (let fb = 1; fb <= d.h; fb++) {
    const y = T + (d.h - fb) * cs + cs / 2;
    if (fb === 1 || fb % 5 === 0 || fb === cur + 1) { ctx.textAlign = "right"; ctx.fillStyle = fb === cur + 1 ? "#8A3348" : fb <= cur ? "#2F9E6B" : "#6F6A7E"; ctx.fillText(fb <= cur ? "✓" : fb, L - 5, y); }
    if (cs >= 9) { ctx.textAlign = "left"; ctx.fillStyle = fb === cur + 1 ? "#8A3348" : "rgba(111,106,126,.75)"; ctx.fillText(fb % 2 ? "◀" : "▶", L + d.w * cs + 5, y); }
  }
  ctx.textAlign = "center"; ctx.fillStyle = "#6F6A7E";
  for (let c = 1; c <= d.w; c++) if (c === 1 || c % 5 === 0) ctx.fillText(c, L + (c - .5) * cs, T + d.h * cs + 9);
  return { cs, L, T };
}

// ----- 그리기 -----
function dotOpenEditor(p, fromPr) {
  dotEd.kind = p ? dotKindOf(p) : fromPr ? "filet" : "knit"; dotEd.fromPr = p ? p.fromPr || null : fromPr ? fromPr.id : null;
  if (p) Object.assign(dotEd, { id: p.id, w: p.w, h: p.h, cells: dec(p.cells), pal: p.pal.slice(), name: p.name, cur: Math.min(1, p.pal.length - 1) });
  else if (fromPr) Object.assign(dotEd, { id: null, w: fromPr.draw.w, h: fromPr.draw.h, cells: new Array(fromPr.draw.w * fromPr.draw.h).fill(0), pal: DOT_PAL.slice(0, 2), name: fromPr.name, cur: 1 });
  else Object.assign(dotEd, { id: null, w: 20, h: 16, cells: new Array(320).fill(0), pal: DOT_PAL.slice(), name: "", cur: 1 });
  dotEd.tool = "pen"; dotEd.hist = []; dotEd.sym = true; dotEd.base = dotKey();
  let dr = null; try { dr = JSON.parse(localStorage.getItem(DOT_DRAFT) || "null"); } catch (e) {}
  if (dr && dr.id === dotEd.id && dr.cells && dr.cells.length === dr.w * dr.h) {
    if (confirm("저장하지 않은 그림이 남아 있어요. 이어서 그릴까요?")) Object.assign(dotEd, { kind: dotKindOf(dr), name: dr.name || "", w: dr.w, h: dr.h, cells: dec(dr.cells), pal: dr.pal.slice(), cur: Math.min(dotEd.cur, dr.pal.length - 1) });
    else dotDraft(false);
  }
  dotTitle(p);
  dotRenderEditor(); openSheet("sheet-dot");
}
const dotTitle = p => { $("dot-title").textContent = `${dotChartName(dotEd.kind)} ${(p || dotEd.id) ? "고치기" : "그리기"}`; };
// 기법 바꾸기: 방안뜨기는 채움/빈칸 두 가지만 써요
function dotSetKind(k) {
  const d = dotEd; if (!DOT_KIND[k] || d.kind === k) return;
  d.name = $("dot-name") ? $("dot-name").value : d.name;
  if (k === "filet" && (d.pal.length > 2 || d.cells.some(v => v > 1))) {
    if (!confirm("방안뜨기는 채움과 빈칸 두 가지만 써요. 바탕색이 아닌 칸은 모두 '채움'이 돼요. 바꿀까요? (되돌리기로 되살릴 수 있어요)")) return;
    dotPush(); d.cells = d.cells.map(v => v ? 1 : 0); d.pal = [d.pal[0], d.pal[1] || "#1D1A24"];
  }
  d.kind = k; d.cur = Math.min(Math.max(1, d.cur), d.pal.length - 1); if (d.kind === "filet" && d.tool === "fill") d.tool = "pen";
  dotTitle(); dotRenderEditor();
}
// 도트 편집 아이콘 (선 아이콘, 글자색을 따라가요)
const DICON = Object.fromEntries(Object.entries({
  pen: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  fill: '<path d="M4.5 11.5l7-7 7.5 7.5-7 7z"/><path d="M4.5 11.5h14"/><path d="M20 15.5s1.8 2.3 1.8 3.6a1.8 1.8 0 0 1-3.6 0c0-1.3 1.8-3.6 1.8-3.6z"/>',
  erase: '<path d="M8.5 19.5L3.8 14.8a1.5 1.5 0 0 1 0-2.1l8.6-8.6a1.5 1.5 0 0 1 2.1 0l5.6 5.6a1.5 1.5 0 0 1 0 2.1l-7.9 7.7z"/><path d="M8.5 19.5H20"/><path d="M8.8 8.6l6.6 6.6"/>',
  move: '<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  sym: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="M13.5 13.5l4 4M17.5 13.5l-4 4"/>',
  clear: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.9-.8-1.3-.8-2.1 0-.9.8-1.6 1.7-1.6H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  yarn: '<circle cx="12" cy="12" r="8.5"/><path d="M5 8.5c4.5.5 9 4.5 10.5 11.5M4.2 13.5c3.6 0 6.8 2.4 8.2 6.8M9 3.9c4.2 2 7.7 6.6 8.8 12.6"/>'
}).map(([k, v]) => [k, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${v}</svg>`]));
// 내 실 바구니의 실 색을 팔레트로 불러오기 (섞인 색 실은 섞인 색을 모두)
function dotYarnColors(y) { const c = cinfo(y.color); return c.mix ? c.mix : [yarnHex(y)]; }
function dotYarnPick() {
  const d = dotEd, have = new Set(d.pal.map(c => c.toUpperCase())), seen = new Set(), items = [];
  state.yarns.forEach(y => {
    const hs = dotYarnColors(y).map(h => h.toUpperCase()), key = hs.join(","); if (seen.has(key)) return; seen.add(key);
    items.push({ v: y.id, label: yarnLabel(y), sw: yarnSw(y), on: hs.every(h => have.has(h)), sub: hs.every(h => have.has(h)) ? "이미 팔레트에 있어요" : "" });
  });
  if (!items.length) { toast("바구니에 담긴 실이 없어요. '내 실'에서 먼저 담아 주세요"); return; }
  if (items.length > 1) items.push({ v: "__all", label: "바구니 실 색 모두 넣기", cls: "all" });
  pickShow("내 실 색 불러오기", items, v => {
    const ys = v === "__all" ? state.yarns : state.yarns.filter(y => y.id === v);
    const add = [...new Set(ys.flatMap(dotYarnColors).map(h => h.toUpperCase()))];
    d.name = $("dot-name") ? $("dot-name").value : d.name;
    const fresh = add.filter(h => !d.pal.some(c => c.toUpperCase() === h)), room = 12 - d.pal.length;
    if (!fresh.length) { const i = d.pal.findIndex(c => c.toUpperCase() === add[0]); if (i >= 0) { d.cur = i; if (d.tool === "erase" || d.tool === "move") d.tool = "pen"; } dotRenderEditor(); toast("이미 팔레트에 있는 색이라 그 색을 골랐어요"); return; }
    if (room <= 0) { toast("색은 12가지까지 넣을 수 있어요. 안 쓰는 색을 지우고 다시 불러와 주세요"); return; }
    dotPush(); fresh.slice(0, room).forEach(h => d.pal.push(h));
    d.cur = d.pal.length - Math.min(room, fresh.length); if (d.tool === "erase" || d.tool === "move") d.tool = "pen";
    dotRenderEditor();
    toast(fresh.length > room ? `${room}가지만 넣었어요 (색은 12가지까지)` : `내 실 색 ${fresh.length}가지를 넣었어요`);
  });
}
// 작품 카드에서 시작한 도안: 그 작품의 참고 사진을 보면서 그리고 뜨기 (누르면 크게, 다시 누르면 닫혀요)
function dotRefRow(prId) {
  const pr = prId && Object.values(PROJECTS).flat().find(x => x.id === prId); if (!pr) return "";
  const ph = [...(pr.photo ? [[pr.photo, pr.photoKind || "참고 사진"]] : []), ...(pr.refs || [])];
  if (!ph.length) return "";
  return `<div class="dot-refs"><span class="label">참고 사진 보기</span><div class="dot-refs-row">${ph.map(([src, kind]) => `<button type="button" class="dot-ref" data-photo="${src}" data-photo-name="${esc(pr.name)}" data-photo-kind="${kind}" aria-label="${kind} 크게 보기"><img src="${src}" alt="" loading="lazy"><span>${kind}</span></button>`).join("")}</div></div>`;
}
function dotRenderEditor() {
  const d = dotEd;
  $("dot-body").innerHTML = `<div class="dot-ed">${dotRefRow(d.fromPr)}
    ${fold("dot:" + (d.id || "new"), "기법·이름·크기", `${DOT_KIND[d.kind]} · ${d.w}×${d.h}칸`, `<div class="field"><span class="label">기법</span><div class="seg2 dot-kind" role="group" aria-label="기법">${Object.entries(DOT_KIND).map(([k, n]) => `<button type="button" data-dot-kind="${k}" aria-pressed="${d.kind === k}">${n}</button>`).join("")}</div>
      ${d.kind === "filet" ? `<p class="my-hint">방안뜨기: 채운 칸(✕)과 빈칸(바탕) 두 가지로 그려요. 레이스 단 같은 특수 칸은 아직 없어요.</p>` : ""}</div>
    <div class="field"><span class="label">이름</span><input id="dot-name" class="my-in" type="text" maxlength="40" placeholder="예: 고양이 얼굴" value="${esc(d.name)}"></div>
    <div class="dot-size"><label>가로 <input id="dot-w" class="my-in" type="number" inputmode="numeric" min="4" max="80" value="${d.w}"> 코</label><span>×</span><label>세로 <input id="dot-h" class="my-in" type="number" inputmode="numeric" min="4" max="80" value="${d.h}"> 단</label><button type="button" class="ghost-btn" data-dot-resize>적용</button></div>`, !d.id)}
    <div class="dot-pal" role="group" aria-label="색">${d.pal.map((c, i) => `<button type="button" class="dot-sw" data-dot-c="${i}" style="background:${c}" aria-pressed="${d.cur === i && d.tool !== "erase"}" aria-label="${i === 0 ? "바탕색" : `${i + 1}번 색`}"><span style="color:${inkOn(c)}">${dotSym(d.kind, i)}</span>${i === 0 ? "<small>바탕</small>" : ""}</button>`).join("")}
      ${d.pal.length < 12 && d.kind !== "filet" ? `<label class="dot-sw dot-add" aria-label="색 추가">＋<input type="color" id="dot-addc" value="#7DA9D8"></label>` : ""}
</div>
    <div class="dot-pacts">${d.kind === "filet" ? "" : `<button type="button" class="dot-chip" data-dot-yarn aria-haspopup="dialog">${DICON.yarn}내 실 불러오기</button>`}<button type="button" class="dot-chip" data-dot-pop aria-haspopup="dialog">${DICON.palette}색 편집</button></div>
    <div class="dot-tb" role="toolbar" aria-label="그리기 도구">
      <div class="dot-tb-g" role="group" aria-label="도구">${[["pen", "칠하기"], ["fill", "채우기"], ["erase", "지우개"], ["move", "이동"]].map(([k, n]) => `<button type="button" data-dot-tool="${k}" aria-pressed="${d.tool === k}">${DICON[k]}<span>${n}</span></button>`).join("")}</div>
      <div class="dot-tb-g">
        <button type="button" data-dot-undo${d.hist.length ? "" : " disabled"}>${DICON.undo}<span>되돌리기</span></button>
        <button type="button" data-dot-sym aria-pressed="${d.sym}" aria-label="기호 ${d.sym ? "끄기" : "켜기"}">${DICON.sym}<span>기호</span></button>
        <button type="button" data-dot-clear class="warn">${DICON.clear}<span>지우기</span></button></div></div>
    <div class="knit-live${knitLiveOn() ? "" : " off"}"${d.kind === "filet" ? " hidden" : ""}><div class="kl-hd"><span class="label">떴을 때 모습 · 실시간</span><button type="button" class="link" data-knit-toggle>${knitLiveOn() ? "접기" : "펼치기"}</button></div>
      <div class="kl-box"${knitLiveOn() ? "" : " hidden"}><canvas id="dot-knit" aria-label="떴을 때 모습 미리보기"></canvas></div></div>
    <div class="dot-wrap${d.tool === "move" ? " move" : ""}"><canvas id="dot-cv" aria-label="${dotChartName(d.kind)} 그리기 판"></canvas></div>
    <details class="fd tiny" data-fold="dothelp"${folds.dothelp ? " open" : ""}><summary><span>그리는 법</span></summary><p class="my-hint">칸을 누르거나 끌어서 칠해요. 판이 화면보다 크면 ‘이동’을 골라 밀어서 옮겨요. 지우개는 바탕색으로 칠하고, 채우기는 같은 색으로 이어진 칸을 한 번에 칠해요. 맨 아래 줄이 1단이에요.</p></details>
    <button type="button" class="primary wide" data-dot-save>저장</button></div>`;
  requestAnimationFrame(() => { dotDraw.last = dotDraw($("dot-cv"), d, { sym: d.sym }); knitLive(); });
  dotDraft(true);
}
function dotCellAt(e) {
  const cv = $("dot-cv"), r = cv.getBoundingClientRect(), { cs, L, T } = dotDraw.last || { cs: 20, L: 26, T: 2 };
  const c = Math.floor((e.clientX - r.left - L) / cs), row = Math.floor((e.clientY - r.top - T) / cs);
  return c >= 0 && c < dotEd.w && row >= 0 && row < dotEd.h ? row * dotEd.w + c : -1;
}
function dotPaint(i) {
  const d = dotEd, col = d.tool === "erase" ? 0 : d.cur;
  if (i < 0) return;
  if (d.tool === "fill") {
    const from = d.cells[i]; if (from === col) return;
    const st = [i]; while (st.length) { const k = st.pop(); if (d.cells[k] !== from) continue; d.cells[k] = col; const r = Math.floor(k / d.w), c = k % d.w;
      if (c > 0) st.push(k - 1); if (c < d.w - 1) st.push(k + 1); if (r > 0) st.push(k - d.w); if (r < d.h - 1) st.push(k + d.w); }
  } else { if (d.cells[i] === col) return; d.cells[i] = col; }
  dotDraw.last = dotDraw($("dot-cv"), d, { sym: d.sym }); knitLive();
}
function dotResize(w, h) {
  const d = dotEd, n = new Array(w * h).fill(0);
  for (let fb = 0; fb < Math.min(h, d.h); fb++) for (let c = 0; c < Math.min(w, d.w); c++) n[(h - 1 - fb) * w + c] = d.cells[(d.h - 1 - fb) * d.w + c];   // 아래·왼쪽 기준으로 유지
  Object.assign(d, { w, h, cells: n });
}
function dotThumb(d) {
  const k = Math.max(1, Math.floor(160 / Math.max(d.w, d.h))), cv = document.createElement("canvas"); cv.width = d.w * k; cv.height = d.h * k;
  const ctx = cv.getContext("2d"); d.cells.forEach((v, i) => { ctx.fillStyle = d.pal[v] || "#fff"; ctx.fillRect((i % d.w) * k, Math.floor(i / d.w) * k, k, k); });
  return cv.toDataURL("image/png");
}
function dotSave() {
  const d = dotEd; d.name = ($("dot-name").value || "").trim() || `이름 없는 ${dotChartName(d.kind)}`;
  const data = { type: "dot", kind: d.kind, name: d.name, w: d.w, h: d.h, cells: enc(d.cells), pal: d.pal.slice(), thumb: dotThumb(d), target: d.h, craft: "any", pages: [], ...(d.fromPr ? { fromPr: d.fromPr } : {}) };
  const old = d.id && myPats.find(x => x.id === d.id);
  if (old) Object.assign(old, data, { row: Math.min(old.row || 0, d.h) });
  else myPats.push(Object.assign({ id: "d" + Date.now().toString(36), row: 0, created: Date.now() }, data));
  if (!mySave()) return;   // 저장 공간 부족 — 그림은 그대로 두고 알림만
  dotDraft(false); d.base = null; closeSheets(); if (!d.fromPr) { state.tab = "mine"; state.mcat = "all"; } saveLocal(); render(); toast(`${dotChartName(d.kind)}을 ${old ? "고쳤어요" : "저장했어요"}`);
}

// ----- 보면서 뜨기 -----
function dotRuns(p, row) {
  const cells = dec(p.cells), r = p.h - 1 - row, line = cells.slice(r * p.w, r * p.w + p.w), rtl = (row + 1) % 2 === 1;
  const seq = rtl ? line.slice().reverse() : line, out = [];
  let i = 0; while (i < seq.length) { let j = i; while (seq[j] === seq[i]) j++; out.push([seq[i], j - i]); i = j; }
  return { rtl, html: out.map(([c, n]) => (dotKindOf(p) === "filet" ? `<span class="run"><i style="background:${p.pal[0]};color:${p.pal[1] || "#1D1A24"}">${dotSym("filet", c)}</i>${n}</span>` : `<span class="run"><i style="background:${p.pal[c]};color:${inkOn(p.pal[c])}">${dotSym(p.kind, c)}</i>${n}</span>`)).join("") };
}
function dotOpenView(p) {
  myView.id = p.id; $("mypat-h").textContent = p.name;
  if (dotView.pid !== p.id) { dotView.pid = p.id; dotView.st = dotKindOf(p) === "crochet" ? "sc" : "knit"; }   // 처음 열 때 기법에 맞는 코 모양으로
  if (dotKindOf(p) === "filet") dotView.mode = "chart";   // 방안뜨기는 '떴을 때 모습'(겉뜨기·짧은뜨기)이 맞지 않아서 도안만
  const row = Math.min(p.row || 0, p.h), done = row >= p.h, pct = Math.round(row / p.h * 100);
  const now = done ? `<div class="dot-now done"><b>다 떴어요!</b><span>${p.h}단 완성</span></div>`
    : (() => { const r = dotRuns(p, row); return `<div class="dot-now"><div class="dn-hd"><b>지금 ${row + 1}단</b><span>${r.rtl ? "← 오른쪽부터" : "왼쪽부터 →"}</span></div><div class="runs">${r.html}</div></div>`; })();
  const knit = dotView.mode === "knit", [rx, ry] = dotView.rep, ymap = p.ymap || {};
  const vpal = p.pal.map((h, i) => { const y = ymap[i] && state.yarns.find(v => v.id === ymap[i]); return y ? yarnHex(y) : h; });
  const vtabs = `<div class="seg dot-vmode" role="group" aria-label="보기"><button type="button" data-dot-vmode="chart" aria-pressed="${!knit}">칸 도안</button><button type="button" data-dot-vmode="knit" aria-pressed="${knit}">떴을 때 모습</button></div>`;
  const vtabsShown = dotKindOf(p) === "filet" ? "" : vtabs;
  const vbody = knit
    ? `<div class="knit-view"><canvas id="dot-kcv" aria-label="떴을 때 모습"></canvas></div>
      <div class="seg2 knit-rep" role="group" aria-label="반복해서 보기">${[[1, 1], [2, 1], [3, 2], [4, 3]].map(([a, b]) => `<button type="button" data-dot-rep="${a}x${b}" aria-pressed="${rx === a && ry === b}">${a}×${b}</button>`).join("")}</div>
      <div class="seg knit-st" role="group" aria-label="코 모양"><button type="button" data-dot-st="knit" aria-pressed="${dotView.st !== "sc"}">대바늘 · 겉뜨기</button><button type="button" data-dot-st="sc" aria-pressed="${dotView.st === "sc"}">코바늘 · 짧은뜨기</button></div>
      <p class="my-hint">${rx === 1 && ry === 1 ? "아직 안 뜬 단은 흐리게 보여요. " : ""}반복을 고르면 무늬를 이어 붙인 모습을 볼 수 있어요.</p>
      <div class="knit-map"><span class="label">실 색 · 내 바구니 실로 바꿔 보기</span>${p.pal.map((h, i) => `<label class="kmap bsel"><i style="background:${h}"></i><span class="ar">→</span><i style="background:${vpal[i]}"></i>
        <select data-knit-map="${i}" aria-label="${i + 1}번 색을 뜰 실"><option value="" data-sw="background:${h}">원래 색</option>${state.yarns.map(y => `<option value="${y.id}" data-sw="${yarnSw(y)}"${ymap[i] === y.id ? " selected" : ""}>${esc(yarnLabel(y))}</option>`).join("")}</select></label>`).join("")}
        ${Object.values(ymap).some(Boolean) ? `<button type="button" class="ghost-btn" data-knit-reset>원래 색으로</button>` : ""}</div>`
    : `<div class="dot-wrap view"><canvas id="dot-vcv" aria-label="${dotChartName(p.kind)} ${p.w}코 × ${p.h}단"></canvas></div>
    <div class="dot-vtools"><button type="button" data-dot-vsym aria-pressed="${dotView.sym}">기호 ${dotView.sym ? "켜짐" : "꺼짐"}</button><span class="my-hint">초록 ✓ 다 뜬 단 · 자주색 테두리 지금 단 · ◀▶ 뜨는 방향(왕복 기준)</span></div>`;
  $("mypat-body").innerHTML = `${dotRefRow(p.fromPr)}${vtabsShown}${vbody}
    ${now}
    <div class="my-ctr"><span class="label">단수 세기 · ${p.w}코 × ${p.h}단</span><div class="my-ctr-row"><button type="button" data-dot-row="-1" aria-label="한 단 빼기"${row ? "" : " disabled"}>−</button>
      <output aria-live="polite"><b>${row}</b>단 <small>/ ${p.h}단</small></output><button type="button" data-dot-row="1" class="plus" aria-label="한 단 더하기"${done ? " disabled" : ""}>+1</button></div>
      <div class="pbar"><i style="width:${pct}%"></i></div></div>
    <div class="my-acts"><button type="button" class="ghost-btn" data-dot-edit="${p.id}">그림 고치기</button><button type="button" class="ghost-btn danger" data-my-del="${p.id}">삭제</button></div>`;
  if ($("sheet-mypat").hidden) openSheet("sheet-mypat");
  const dd = { kind: dotKindOf(p), w: p.w, h: p.h, cells: dec(p.cells), pal: p.pal };
  requestAnimationFrame(() => knit ? knitDraw($("dot-kcv"), { ...dd, pal: vpal }, { rx, ry, row: rx === 1 && ry === 1 ? row : null, maxH: 420, stitch: dotView.st }) : dotDraw($("dot-vcv"), dd, { row, sym: dotView.sym }));
}

// ----- 색 편집 팝업 -----
function dotPop(open) {
  let el = $("dot-pop");
  if (!open) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "dot-pop"; el.className = "dot-pop-bg"; document.body.appendChild(el); }
  const d = dotEd, c = d.pal[d.cur];
  el.innerHTML = `<div class="dot-pop" role="dialog" aria-modal="true" aria-labelledby="dot-pop-h">
    <div class="dot-pop-hd"><h4 id="dot-pop-h">색 편집</h4><button type="button" class="dot-pop-x" data-dot-popx aria-label="닫기">✕</button></div>
    <p class="dot-pop-sub">바꿀 색을 고르세요</p>
    <div class="dot-pal">${d.pal.map((x, i) => `<button type="button" class="dot-sw" data-dot-pc="${i}" style="background:${x}" aria-pressed="${d.cur === i}" aria-label="${i === 0 ? "바탕색" : `${i + 1}번 색`}"><span style="color:${inkOn(x)}">${dotSym(d.kind, i)}</span>${i === 0 ? "<small>바탕</small>" : ""}</button>`).join("")}</div>
    <label class="dot-cpick" style="background:${c}"><span style="color:${inkOn(c)}">${dotSym(d.kind, d.cur)}</span><b style="color:${inkOn(c)}">눌러서 색 바꾸기</b><input type="color" id="dot-editc" value="${c}"></label>
    <p class="dot-pop-sub">${d.cur === 0 ? "바탕색은 지울 수 없고 색만 바꿀 수 있어요." : `이 색으로 칠한 칸: ${d.cells.filter(v => v === d.cur).length}개`}</p>
    <div class="dot-pop-ft">${d.cur > 0 ? `<button type="button" class="ghost-btn danger" data-dot-cdel>이 색 삭제</button>` : ""}<button type="button" class="primary" data-dot-popx>완료</button></div></div>`;
}

// ----- 이벤트 -----
document.addEventListener("click", e => {
  const t = e.target;
  const dn = t.closest("[data-dot-new]"); if (dn) { const pr = dn.dataset.dotFrom && Object.values(PROJECTS).flat().find(x => x.id === dn.dataset.dotFrom); dotOpenEditor(null, pr); return; }
  if (t.closest("[data-dot-yarn]")) { dotYarnPick(); return; }
  const dk = t.closest("[data-dot-kind]"); if (dk) { dotSetKind(dk.dataset.dotKind); return; }
  if (t.closest("[data-dot-pop]")) { if (dotEd.tool === "erase" || dotEd.tool === "move") dotEd.tool = "pen"; dotPop(true); return; }
  if (t.closest("[data-dot-popx]") || t.id === "dot-pop") { dotPop(false); dotRenderEditor(); return; }
  const pc = t.closest("[data-dot-pc]"); if (pc) { dotEd.cur = +pc.dataset.dotPc; dotPop(true); return; }
  const c = t.closest("[data-dot-c]"); if (c) { if (dotEd.cur === +c.dataset.dotC && dotEd.tool !== "erase") { dotPop(true); return; } dotEd.cur = +c.dataset.dotC; if (dotEd.tool === "erase" || dotEd.tool === "move") dotEd.tool = "pen"; dotRenderEditor(); return; }
  const tl = t.closest("[data-dot-tool]"); if (tl) { dotEd.tool = tl.dataset.dotTool; dotRenderEditor(); return; }
  if (t.closest("[data-dot-undo]")) { const h = dotEd.hist.pop(); if (h) { dotEd.name = $("dot-name").value; Object.assign(dotEd, h); dotEd.cur = Math.min(dotEd.cur, dotEd.pal.length - 1); } dotRenderEditor(); return; }
  if (t.closest("[data-dot-clear]")) { if (!confirm("그린 칸을 모두 지울까요?")) return; dotPush(); dotEd.cells.fill(0); dotRenderEditor(); return; }
  if (t.closest("[data-dot-resize]")) {
    const w = Math.max(4, Math.min(80, parseInt($("dot-w").value, 10) || dotEd.w)), h = Math.max(4, Math.min(80, parseInt($("dot-h").value, 10) || dotEd.h));
    if (w === dotEd.w && h === dotEd.h) return;
    const lost = dotEd.cells.some((v, i) => v && ((i % dotEd.w) >= w || (dotEd.h - 1 - Math.floor(i / dotEd.w)) >= h));
    if (lost && !confirm("크기를 줄이면 오른쪽·위쪽에 칠한 칸이 잘려요. 바꿀까요? (되돌리기로 되살릴 수 있어요)")) return;
    dotEd.name = $("dot-name").value; dotPush(); dotResize(w, h); dotRenderEditor(); return;
  }
  if (t.closest("[data-dot-save]")) { dotSave(); return; }
  if (t.closest("[data-dot-cdel]")) {   // 색 삭제: 그 색 칸은 바탕색으로, 뒤 번호는 한 칸씩 당김
    const d = dotEd, k = d.cur, used = d.cells.filter(v => v === k).length;
    if (k === 0 || (used && !confirm(`이 색으로 칠한 칸 ${used}개는 바탕색이 돼요. 삭제할까요?`))) return;
    d.name = $("dot-name").value; dotPush();
    d.cells = d.cells.map(v => v === k ? 0 : v > k ? v - 1 : v); d.pal.splice(k, 1); d.cur = Math.min(k, d.pal.length - 1);
    dotRenderEditor(); dotPop(true); return;
  }
  if (t.closest("[data-dot-sym]")) { dotEd.name = $("dot-name").value; dotEd.sym = !dotEd.sym; dotRenderEditor(); return; }
  const vm = t.closest("[data-dot-vmode]"); if (vm) { dotView.mode = vm.dataset.dotVmode; const p = myPats.find(x => x.id === myView.id); if (p) dotOpenView(p); return; }
  const stb = t.closest("[data-dot-st]"); if (stb) { dotView.st = stb.dataset.dotSt; const p = myPats.find(x => x.id === myView.id); if (p) dotOpenView(p); return; }
  if (t.closest("[data-knit-reset]")) { const p = myPats.find(x => x.id === myView.id); if (p) { p.ymap = {}; mySave(); dotOpenView(p); } return; }
  const rp = t.closest("[data-dot-rep]"); if (rp) { dotView.rep = rp.dataset.dotRep.split("x").map(Number); const p = myPats.find(x => x.id === myView.id); if (p) dotOpenView(p); return; }
  if (t.closest("[data-knit-toggle]")) { const on = !knitLiveOn(); try { localStorage.setItem("siltare-knit-live", on ? "on" : "off"); } catch (e) {} const box = t.closest(".knit-live"); box.classList.toggle("off", !on); box.querySelector(".kl-box").hidden = !on; t.textContent = on ? "접기" : "펼치기"; if (on) knitLive(); return; }
  if (t.closest("[data-dot-vsym]")) { dotView.sym = !dotView.sym; const p = myPats.find(x => x.id === myView.id); if (p) dotOpenView(p); return; }
  const ed = t.closest("[data-dot-edit]"); if (ed) { const p = myPats.find(x => x.id === ed.dataset.dotEdit); if (p) { closeSheets(); dotOpenEditor(p); } return; }
  const rw = t.closest("[data-dot-row]"); if (rw) { const p = myPats.find(x => x.id === myView.id); if (p) { p.row = Math.max(0, Math.min(p.h, (p.row || 0) + (+rw.dataset.dotRow))); p.at = Date.now(); mySave(); dotOpenView(p); } return; }
});
document.addEventListener("input", e => {
  if (e.target.id === "dot-name") { dotEd.name = e.target.value; dotDraft(true); }
  if (e.target.id === "dot-editc") {   // 색 바꾸기: 고르는 동안 바로 반영 (처음 한 번만 되돌리기 지점 저장)
    if (!e.target.dataset.pushed) { e.target.dataset.pushed = "1"; dotPush(); }
    const c = e.target.value.toUpperCase(); dotEd.pal[dotEd.cur] = c;
    const pick = e.target.closest(".dot-cpick"); if (pick) pick.style.background = c;
    document.querySelectorAll(`[data-dot-c="${dotEd.cur}"],[data-dot-pc="${dotEd.cur}"]`).forEach(sw => sw.style.background = c);
    dotDraw.last = dotDraw($("dot-cv"), dotEd, { sym: dotEd.sym }); knitLive();
  }
});
document.addEventListener("change", e => {
  const km = e.target.closest && e.target.closest("[data-knit-map]");
  if (km) { const p = myPats.find(x => x.id === myView.id); if (p) { p.ymap = { ...(p.ymap || {}), [km.dataset.knitMap]: km.value || undefined }; if (!km.value) delete p.ymap[km.dataset.knitMap]; mySave(); dotOpenView(p); } return; }
  if (e.target.id === "dot-editc") { dotEd.name = $("dot-name").value; dotRenderEditor(); dotPop(true); return; }
  if (e.target.id !== "dot-addc") return;
  dotEd.name = $("dot-name").value; dotPush(); dotEd.pal.push(e.target.value.toUpperCase()); dotEd.cur = dotEd.pal.length - 1; dotEd.tool = "pen"; dotRenderEditor();
});
(function () {   // 칸 칠하기 (누르고 끌기)
  let painting = false;
  document.addEventListener("pointerdown", e => {
    if (e.target.id !== "dot-cv" || dotEd.tool === "move") return;
    painting = true; e.target.setPointerCapture(e.pointerId); e.preventDefault();
    dotPush();
    dotDraw.last = dotDraw.last || { cs: 20, L: 26 };
    dotPaint(dotCellAt(e)); const u = document.querySelector("[data-dot-undo]"); if (u) u.disabled = false;
  });
  document.addEventListener("pointermove", e => { if (painting && dotEd.tool !== "fill") dotPaint(dotCellAt(e)); });
  document.addEventListener("pointerup", () => { if (painting) dotDraft(true); painting = false; });
})();
document.addEventListener("keydown", e => {   // Esc는 색 편집 팝업부터 닫기
  if (e.key === "Escape" && $("dot-pop")) { e.stopImmediatePropagation(); dotPop(false); dotRenderEditor(); }
}, true);
