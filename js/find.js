// ---------- 찾기: 도안 · 뜨는 법 목록과 '새로 뜨기'에서 이름으로 찾아요 ----------
const finder = { projects: "", patterns: "", nw: "" };   // 저장하지 않아요. 다른 메뉴로 가면 비워요
const FIND_BODY = { projects: () => projBody(), patterns: () => patBody(), nw: () => nwBody() };
// 흔히 부르는 다른 이름으로도 찾게 해 줘요
const FIND_ALIAS = { beanie: "모자", babyhat: "모자", bucket: "모자 벙거지", scarf: "목도리", cowl: "목도리", headband: "머리띠", scrunchie: "머리끈 헤어끈", wrist: "장갑 팔토시", mitten: "장갑", socks: "양말", keyring: "열쇠고리", amigurumi: "인형",
  netbag: "가방 장바구니", pouch: "주머니 가방", blanket: "블랭킷 이불", sweater: "옷 니트", vest: "옷 베스트", coaster: "컵받침", catcoaster: "컵받침", sleeve: "텀블러", flower: "꽃", shawl: "숄 어깨" };
// 한글은 쓰는 중에도 찾아져요: "고ㅇ", "고야"까지만 쳐도 '고양이'가 나와요
const JA = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JU = ["ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅗㅏ", "ㅗㅐ", "ㅗㅣ", "ㅛ", "ㅜ", "ㅜㅓ", "ㅜㅔ", "ㅜㅣ", "ㅠ", "ㅡ", "ㅡㅣ", "ㅣ"],
  JO = ["", "ㄱ", "ㄲ", "ㄱㅅ", "ㄴ", "ㄴㅈ", "ㄴㅎ", "ㄷ", "ㄹ", "ㄹㄱ", "ㄹㅁ", "ㄹㅂ", "ㄹㅅ", "ㄹㅌ", "ㄹㅍ", "ㄹㅎ", "ㅁ", "ㅂ", "ㅂㅅ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const jamo = s => [...s].map(ch => { const c = ch.charCodeAt(0) - 0xAC00; return c < 0 || c > 11171 ? ch : JA[Math.floor(c / 588)] + JU[Math.floor(c / 28) % 21] + JO[c % 28]; }).join("");
const findNorm = s => String(s || "").normalize("NFC").toLowerCase().replace(/[\s·,()]/g, "");
function findHit(q, ...texts) {   // 띄어 쓴 낱말은 모두 들어 있어야 해요
  const hay = texts.map(findNorm).join("|");
  return String(q).trim().split(/\s+/).map(findNorm).filter(Boolean).every(w => {
    if (hay.includes(w)) return true;
    const ch = [...w], head = ch.slice(0, -1).join(""), tail = jamo(ch[ch.length - 1]);
    for (let i = hay.indexOf(head); i >= 0 && i < hay.length; i = hay.indexOf(head, i + 1)) if (jamo(hay.substr(i + head.length, 3)).startsWith(tail)) return true;
    return false;
  });
}
const finding = k => finder[k].trim();
const pjHit = (q, pr) => findHit(q, pr.name, FIND_ALIAS[pr.id]), patHit = (q, p) => findHit(q, p.name, p.en, p.note);
const findBox = (k, ph) => `<label class="find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></svg><span class="sr">찾기</span><input type="search" data-find="${k}" placeholder="${ph}" value="${esc(finder[k])}" autocomplete="off" enterkeyhint="search"></label>`;
const findBody = k => `<div class="find-body" id="fb-${k}">${FIND_BODY[k]()}</div>`;
const findNone = q => `<div class="empty">'${esc(q)}'에 맞는 것이 없어요. 짧게 다시 찾아보세요.</div>`;
const otherCraft = c => c === "knit" ? "crochet" : "knit";
const findOther = (n, c) => n ? `<button type="button" class="band-btn" data-find-craft="${c}"><span>${craftName(c)}에도 ${n}개 있어요</span><span aria-hidden="true">›</span></button>` : "";
function findPaint(k) { const b = $("fb-" + k); if (!b) return; b.innerHTML = FIND_BODY[k](); requestAnimationFrame(() => paintHues(b)); }
document.addEventListener("input", e => { const k = e.target.dataset && e.target.dataset.find; if (!k) return; finder[k] = e.target.value; findPaint(k); });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset && e.target.dataset.find) { e.preventDefault(); e.target.blur(); } });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-tab]")) finder.projects = finder.patterns = ""; }, true);

// ---------- 새로 뜨기: 바늘 고르기 → 뜰 것 고르기 (찾기) → 무늬 → 크기 ----------
const nw = { craft: "crochet", cat: "all" };
function nwOpen() { nw.craft = state.craft; nw.cat = "all"; finder.nw = ""; nwRender(); openSheet("sheet-new"); $("sheet-new").querySelector(".sheet-panel").scrollTop = 0; }
function nwRender() {
  $("new-body").innerHTML = `<div class="field"><span class="label">어떤 바늘로 뜰까요</span><div class="sg" role="group" aria-label="바늘">${["crochet", "knit"].map(c => `<button type="button" data-nw-craft="${c}" aria-pressed="${nw.craft === c}">${craftName(c)}</button>`).join("")}</div></div>
    <div class="field"><span class="label">무엇을 뜰까요</span>${findBox("nw", "이름으로 찾기 (예: 고양이, 지갑)")}</div>${findBody("nw")}`;
  requestAnimationFrame(() => paintHues($("new-body")));
}
const nwList = c => PROJECTS[c].filter(pr => isGiven(pr) && pjFit(pr, c).length);
function nwBody() {
  const c = nw.craft, q = finding("nw"), all = nwList(c), own = state.myProj.filter(m => m.craft === c), pats = ownPats().filter(p => !chartCraft(p) || chartCraft(p) === c), inCat = (pr, k) => k === "all" || (k === "cat" ? isCatPj(pr) : (CAT_OF[pr.id] || "small") === k);
  const noPat = `<button type="button" class="band-btn" data-nw-pat><span>작품 없이 무늬만 골라서 뜨기</span><span aria-hidden="true">›</span></button>`;
  if (!all.length && !own.length && !pats.length && !q) return `<div class="empty">${craftName(c)} 작품은 아직 없어요. 무늬를 골라서 바로 떠 보세요.<button type="button" class="primary" data-nw-pat>무늬 고르기</button></div>`;
  const cats = [["all", "전체"], ["cat", "고양이"], ...CATS.slice(1), ["own", "내가 넣은 것"]].filter(([k]) => k === "all" || (k === "own" ? own.length + pats.length : all.some(pr => inCat(pr, k)))), cat = cats.some(x => x[0] === nw.cat) ? nw.cat : "all";
  const prs = q ? all.filter(pr => pjHit(q, pr)) : cat === "own" ? [] : all.filter(pr => inCat(pr, cat)), mine = q ? own.filter(m => findHit(q, m.name)) : cat === "own" || cat === "all" ? own : [];
  const my = q ? pats.filter(p => findHit(q, p.name)) : cat === "own" || cat === "all" ? pats : [], myCard = p => `<div class="ncard"><button type="button" class="${isDot(p) ? "dot" : ""}" ${isDot(p) ? `data-dot-start="${p.id}"` : `data-nw-up="${p.id}"`}>${p.thumb ? `<img src="${p.thumb}" alt="">` : `<span class="my-pdf">PDF</span>`}<b>${esc(p.name)}</b><span>${isDot(p) ? "직접 그린 도안" : "올린 도안"}</span></button></div>`;
  const pic = pr => (chartsOf(pr.id)[0] || {}).thumb ? `<img class="ct" src="${chartsOf(pr.id)[0].thumb}" alt="">` : pr.photo ? `<img src="${pr.photo}" alt="" loading="lazy">` : `<canvas data-hue="${PJ_PAT[c][pr.id] || (pjFit(pr, c)[0] || PATTERNS[c][0]).id}" data-craft="${c}" data-n="${Math.max(0, PROJECTS[c].indexOf(pr))}" aria-hidden="true"></canvas>`;
  const card = (pr, sub) => `<div class="ncard"><button type="button" data-nw-pr="${esc(pr.id)}">${pic(pr)}<b>${esc(pr.name)}</b>${sub ? `<span>${sub}</span>` : ""}</button></div>`;
  const sorted = prs.slice().sort((a, b) => !!chartsOf(b.id).length - !!chartsOf(a.id).length || !!b.photo - !!a.photo), oc = otherCraft(c), more = q ? nwList(oc).filter(pr => pjHit(q, pr)).length + state.myProj.filter(m => m.craft === oc && findHit(q, m.name)).length : 0;
  return `${q ? "" : chips("nw-cat", cat, cats, "작품 종류")}${my.length + mine.length + sorted.length ? `<div class="g3">${sorted.filter(pr => chartsOf(pr.id).length).map(pr => card(pr, "직접 그린 도안")).join("")}${my.map(myCard).join("")}${mine.map(m => card(m, "내가 등록한 것")).join("")}${sorted.filter(pr => !chartsOf(pr.id).length).map(pr => card(pr)).join("")}</div>` : findNone(q)}
    ${q ? findOther(more, oc) : ""}${noPat}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-nw-craft],[data-nw-cat],[data-nw-pr],[data-nw-pat],[data-nw-up],[data-find-craft]"); if (!b) return; const d = b.dataset;
  if ("nwPat" in d) newSessPattern(nw.craft, null);
  else if (d.nwUp) { const id = d.nwUp; closeSheets(); myOpenView(id); }
  else if (d.nwPr) newSessPattern(nw.craft, d.nwPr);
  else if (d.nwCat) { nw.cat = d.nwCat; const x = $("fb-nw").querySelector(".chiprow").scrollLeft; findPaint("nw"); $("fb-nw").querySelector(".chiprow").scrollLeft = x; }
  else if (d.nwCraft || !$("sheet-new").hidden) { nw.craft = d.nwCraft || d.findCraft; if (d.nwCraft) nw.cat = "all"; nwRender(); }
  else { state.craft = d.findCraft; saveLocal(); render(); }
});
