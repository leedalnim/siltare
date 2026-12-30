// ---------- Render ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const swStyle = key => { if (key === "multi") return `background:${RAINBOW}`; const c = cinfo(key); return c.mix ? `background:${mixBg(c.mix)}` : c.hex ? `background:${c.hex}` : ""; };
const stLabel = { ok: "충분해요", tight: "빠듯해요", risk: "조금 모자랄 수도" };
const ro = w => { const c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; const j = c >= 0 && c <= 11171 ? c % 28 : 0; return w + (j && j !== 8 ? "으로" : "로"); };   // 받침에 따라 '으로/로'
const tool = () => state.craft === "knit" ? "바늘" : "코바늘";
const craftName = c => (c || state.craft) === "knit" ? "대바늘" : "코바늘";
const PH = { key: "ph", w: "mid", use: "mid", yarns: [], title: "", mpg: 2, ph: true };

const CATS = [["all", "전체"], ["small", "소품"], ["wear", "모자·워머"], ["big", "목도리·담요"], ["garment", "옷"], ["bag", "가방"], ["toy", "인형"]];
const CAT_OF = { calicowallet: "small", breadcat: "small", cardwallet: "small", cakewallet: "small", catpurse: "small", tomatowallet: "small", catcoaster: "small", catround: "small", catbag: "small", coaster: "small", scrunchie: "small", sleeve: "small", flower: "small", scrubby: "small", granny1: "small",
  beanie: "wear", babyhat: "wear", bucket: "wear", headband: "wear", wrist: "wear", mitten: "wear", socks: "wear", cowl: "wear",
  scarf: "big", shawl: "big", blanket: "big", sweater: "garment", vest: "garment", pouch: "bag", netbag: "bag", keyring: "toy", amigurumi: "toy" };

// stars & "뜨는 중"
const starKey = (kind, id, craft) => `${craft || state.craft}:${kind}:${id}`;
const isStar = k => !!state.stars[k];
function activeSet() { const s = new Set(); state.sessions.forEach(x => { s.add(`${x.craft}:p:${x.pid}`); if (x.proj) s.add(`${x.craft}:j:${x.proj}`); }); return s; }
const pinRank = (k, act) => act.has(k) ? 0 : isStar(k) ? 1 : 2;
const STAR_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/></svg>`;
const starBtn = (k, name, inline) => `<button type="button" class="star${inline ? " inline" : ""}" data-star="${k}" aria-pressed="${isStar(k)}" aria-label="${esc(name)} ${isStar(k) ? "즐겨찾기 빼기" : "즐겨찾기"}">${STAR_SVG}</button>`;

function colsFor(p, r, g) {
  const ys = r.ys || g.yarns, by = {};
  ys.forEach(y => { const k = colorKey(y); by[k] = (by[k] || 0) + y.grams; });
  let keys = Object.keys(by).sort((a, b) => (b === r.mainKey) - (a === r.mainKey) || by[b] - by[a]);
  if (!(r.multi || p.c >= 2 || p.mc)) keys = keys.slice(0, 1);
  return keys.slice(0, 4).map(k => ({ name: cinfo(k).name, hex: hexFor(k) }));
}

// 굵기는 색이 아니라 실 두께 모양으로 보여줘요
const strandFor = x => x.doubled
  ? `<span class="gstrand" aria-hidden="true"><i style="height:${WEIGHTS.thin.line}px"></i><i style="height:${WEIGHTS.thin.line}px"></i></span>`
  : `<span class="gstrand" aria-hidden="true"><i style="height:${WEIGHTS[x.w].line}px"></i></span>`;
function groupBar(gs, g) {
  if (gs.length < 2) return "";   // 실 굵기가 한 가지뿐이면 고를 게 없으니 숨겨요
  return `<div class="chiprow gbar" role="group" aria-label="어떤 실로 뜰까요">${gs.map(x =>
    `<button type="button" class="gchip" id="g-${x.key}" data-g="${x.key}" aria-pressed="${x.key === g.key}">${strandFor(x)}${x.title}<span class="n">${sum(x.yarns)}g</span></button>`).join("")}</div>`;
}
function syncLine() {
  if (sync.status === "synced") return `<p class="sync on"><i></i>계정에 저장돼요. 폰이나 다른 PC에서 같은 링크를 열면 그대로 보여요.</p>`;
  return "";   // 연결 안 됨/연결 중 안내는 화면만 차지해서 띄우지 않아요
}

// 받은 원본 이미지(도안·사진) 크게 보기 버튼
const srcBtn = (src, name) => src ? `<button type="button" class="src-btn" data-photo="${src}" data-photo-name="${esc(name)}" data-photo-kind="원본 이미지">원본 이미지 보기</button>` : "";
const refBtns = pr => srcBtn(pr.orig, pr.name) + (pr.refs || []).map(([src, kind]) => `<button type="button" class="src-btn" data-photo="${src}" data-photo-name="${esc(pr.name)}" data-photo-kind="${kind}">${kind} 보기</button>`).join("") + drawBtn(pr);
// 직접 그리는 방안 도안: 아직 없으면 '그리기', 그렸으면 '내가 그린 도안 보기' (내 도안에 저장돼요)
function drawBtn(pr) {
  if (!pr.draw) return "";
  const mine = typeof myPats !== "undefined" && myPats.find(p => p.type === "dot" && p.fromPr === pr.id);
  return mine ? `<button type="button" class="src-btn" data-my-open="${mine.id}">내가 그린 방안 도안 보기 · 단수 세기</button>`
    : `<button type="button" class="src-btn" data-dot-new data-dot-from="${pr.id}">방안 도안 그리기</button>`;
}
// ---------- 무늬 상세: 무늬 크게 / 기호 도안 / 완성품 ----------
const detailUI = { view: "swatch", zoom: 2, pid: null };
function detailChartHTML(p, rx, cols) {
  if (p.id === "cat") return catBlockHTML();
  if (rx.chart) return `<div class="kchart"><div class="chart-scroll">${chartHTML(rx.chart, chartHexes(cols), -1, labelsFor(cols))}</div><p class="cc-cap">겉면에서 본 모양, 아래에서 위로 읽어요.</p></div>`;
  if (state.craft === "crochet") { const h = crochetChartHTML(p.id, cols); if (h) return h; }
  return `<div class="empty-chart">이 무늬는 기호 도안이 없어요. 아래 '도안'의 단별 설명을 따라 떠 주세요.</div>`;
}
// 완성 사진: 누르면 크게 봐요
const photoFigure = (src, name, cap) => `<figure class="filet-photo"><button type="button" data-photo="${src}" data-photo-name="${esc(name)}" data-photo-kind="완성 사진" aria-label="완성 사진 크게 보기"><img src="${src}" alt="${esc(name)} 완성 사진" loading="lazy"></button>
  <figcaption>${cap ? esc(cap) + " " : ""}사진을 누르면 크게 볼 수 있어요.</figcaption></figure>`;
function stageHTML(p, sel, cols, rx) {
  if (p.chartFirst) return detailChartHTML(p, rx, cols);   // 무늬 크게 그림이 실제 모양과 달라서 도안(도트·원본·완성 사진)부터 보여 줘요
  if (detailUI.pid !== p.id) { detailUI.pid = p.id; detailUI.view = p.id === "cat" ? "chart" : "swatch"; detailUI.zoom = 2; }
  const views = [["swatch", "무늬 크게"], ["chart", chartLabel(state.craft, p.id)]];
  if (p.photo) views.push(["photo", "완성 사진"]);
  if (!views.some(v => v[0] === detailUI.view)) detailUI.view = "swatch";
  const seg = `<div class="seg dv-seg" role="group" aria-label="무늬 보기 방식">${views.map(([k, n]) => `<button type="button" data-dv="${k}" aria-pressed="${detailUI.view === k}">${n}</button>`).join("")}</div>`;
  let body;
  if (detailUI.view === "chart") body = detailChartHTML(p, rx, cols);
  else if (detailUI.view === "photo") body = photoFigure(p.photo, p.name, p.photoCap);
  else body = `<div class="stage"><canvas class="big swbig" data-sw="${p.id}" data-zoom="${detailUI.zoom}" role="img" aria-label="${p.name} 무늬 크게 보기"></canvas>
      <span class="zoomer"><button type="button" data-dz="-1" aria-label="작게">−</button><button type="button" data-dz="1" aria-label="크게">＋</button></span></div>`;
  return seg + body;
}
document.addEventListener("click", e => {
  const v = e.target.closest("[data-dv]"), z = e.target.closest("[data-dz]");
  if (!v && !z) return;
  if (v) detailUI.view = v.dataset.dv; else detailUI.zoom = Math.max(.8, Math.min(4, +(detailUI.zoom + (+z.dataset.dz) * 0.6).toFixed(1)));
  renderDetail();
});

function renderDetail() {
  const g = currentGroup().g || PH;
  const p = PATTERNS[state.craft].find(x => x.id === state.detail);
  if (!p) return;
  const r = evalPattern(p, g);
  $("pat-h").innerHTML = `${p.name}<small>${p.en}</small>`;
  $("pat-star-slot").innerHTML = starBtn(starKey("p", p.id), p.name, true);
  const can = (r.doable || []).filter(x => isGiven(x.pr)), later = (r.later || []).filter(x => isGiven(x.pr));
  const cols = colsFor(p, r, g), rx = recipe(state.craft, p.id, cols);
  const gs = groups().filter(x => x.key === g.key || !evalPattern(p, x).skip), gbar = g.ph ? "" : groupBar(gs, g);   // 이 무늬를 뜰 수 있는 굵기만
  const sess = state.sessions.find(s => s.craft === state.craft && s.pid === p.id);
  const startBtns = `<div class="start-row">${sess
    ? `<button type="button" class="primary wide" data-sess="${sess.id}">${sess.row + 1}단부터 이어서 뜨기</button><button type="button" class="ghost-btn" data-start>처음부터 새로 뜨기</button>`
    : `<button type="button" class="primary wide" data-start>이 무늬로 뜨기 시작</button>`}</div>`;
  if (r.skip || !r.doable.length) {
    $("pat-body").innerHTML = `${stageHTML(p, null, cols, rx)}${gbar}
      <div class="size-line">${esc(r.skip || "지금 가진 실로는 가장 작은 작품도 뜨기엔 양이 적어요. 다른 실을 더 담으면 다시 계산해요.")}</div>
      <p class="how">${p.how}</p>${srcBtn(p.src, p.name)}${startBtns}<details class="rx-fold detail-rx"><summary>도안 보기 · 코 잡기와 단별 설명</summary>${recipeHTML(rx, cols, { noChart: true })}</details>`;
    requestAnimationFrame(() => paintAll($("pat-body"), g));
    return;
  }
  const chips = [];
  chips.push(p.f > 1.05 ? `실 ${Math.round((p.f - 1) * 100)}% 더 듦` : p.f < 0.95 ? `실 ${Math.round((1 - p.f) * 100)}% 덜 듦` : "실 소모 보통");
  chips.push(["", "쉬움", "보통 난이도", "도전"][p.d]);
  chips.push(`${tool()} ${g.doubled ? WEIGHTS.mid.needle : WEIGHTS[g.w].needle}`);
  if (r.multi) chips.push(`${r.nColors}가지 색 사용`);
  if (r.fluffy) chips.push("보송한 실 OK");
  let sel = r.doable.find(x => x.pr.id === state.pv);
  if (!sel) sel = r.doable.find(x => x.st !== "risk") || r.doable[0];
  if (sel) state.pv = sel.pr.id;
  const ckeys = Object.keys(r.byColor).sort((a, b) => r.byColor[b] - r.byColor[a]);
  const cchips = ckeys.length > 1 ? `<div class="field"><span class="label">${r.multi ? "메인 색 고르기 · 나머지 색은 배색으로 들어가요" : "어떤 색으로 뜰까요"}</span>
    <div class="cchips">${ckeys.map(k => `<button type="button" class="cchip" data-main="${esc(k)}" aria-pressed="${k === r.mainKey}"><i style="${isMix(k) ? swStyle(k) : `background:${hexFor(k)}`}"></i>${cinfo(k).name}<span class="x">${r.byColor[k]}g</span></button>`).join("")}</div></div>` : "";
  const z = sizeOf(p, g, r.have);
  const mainC = r.multi ? `${r.nColors}가지 색` : r.mainKey ? cinfo(r.mainKey).name : "";
  $("pat-body").innerHTML = `${stageHTML(p, sel, cols, rx)}
    <p class="how">${p.how}</p>
    <div class="size-line">가진 실로 <b>약 ${z.side}cm × ${z.side}cm</b>만큼 뜰 수 있어요</div>
    ${startBtns}
    <div class="folds">
    ${gbar || cchips ? fold("yarn", "실 바꿔 보기", [WEIGHTS[g.w] ? WEIGHTS[g.w].name : "", mainC].filter(Boolean).join(" · "), gbar + cchips) : ""}
    ${!can.length && !later.length ? "" : fold("can", "이 무늬로 뜰 수 있는 작품", `${can.length}개`, `${(() => { const card = x => {
      const nt = x.st === "ok" ? `약 ${r.have - x.need}g 남아요` : r.have >= x.need ? "거의 딱 맞아요" : `약 ${x.need - r.have}g 부족`;
      return `<li><b class="nm">${x.pr.name}</b><span class="g">${x.need}g · ${nt}</span><span class="st-pill ${x.st}">${stLabel[x.st]}</span></li>`; };
      const first = can.slice(0, 4), rest = can.slice(4);   // 처음엔 4개만, 나머지는 접어 둬요
      return `<ul class="canlist">${first.map(card).join("")}</ul>${rest.length ? `<details class="more-fold"><summary><span class="o">${rest.length}개 더 보기</span><span class="c">접기</span></summary><ul class="canlist">${rest.map(card).join("")}</ul></details>` : ""}`; })()}
    ${later.length ? `<p class="more">실이 더 있으면: ${later.slice(0, 4).map(x => `${x.pr.name} ${x.need}g`).join(" · ")}</p>` : ""}`)}
    ${fold("rx", "단별 뜨는 법", "코 잡기부터 마무리까지", recipeHTML(rx, cols, { noChart: true }))}
    ${fold("info", "더 알아보기", "", `<div class="chips">${chips.map(c => `<span class="chip">${c}</span>`).join("")}</div>${srcBtn(p.src, p.name)}
    <p class="note">폭 20cm로 뜨면 길이 약 ${z.len}cm예요. 소요량과 크기는 일반적인 굵기와 손땀으로 잡은 대략값이라 10~20% 차이가 날 수 있어요.</p>`)}
    </div>`;
  requestAnimationFrame(() => paintAll($("pat-body"), g));
}

// 참고 사진 크게 보기
document.addEventListener("click", e => {
  const ph = e.target.closest("[data-photo]");
  if (ph) {
    const box = document.createElement("div"); box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "참고 사진");
    box.innerHTML = `<figure><img src="${ph.dataset.photo}" alt="${ph.dataset.photoName} ${ph.dataset.photoKind || "참고 사진"}"><figcaption>${ph.dataset.photoName} · ${ph.dataset.photoKind || "참고 사진"} <span>눌러서 닫기</span></figcaption></figure>`;
    document.body.appendChild(box); return;
  }
  const lb = e.target.closest(".lightbox"); if (lb) lb.remove();
});
