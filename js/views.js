// ---------- 탭 화면: 뜨는 중(목록) · 작품 · 무늬 · 내 도안 · 내 실 ----------
const chips = (attr, on, list, label) => `<div class="chiprow cats" role="group" aria-label="${label}">${list.map(([k, nm, n]) =>
  `<button type="button" class="gchip" data-${attr}="${k}" aria-pressed="${on === k}">${nm}${n != null ? `<span class="n">${n}</span>` : ""}</button>`).join("")}</div>`;

// ----- 내 실 -----
const ICON_EDIT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>`;
// 설정: 내 실 등록 · 화면 · 백업
function renderBasket() {
  const ys = state.yarns, row = y => {
    const c = cinfo(y.color), nm = `${c.hex ? c.name + " " : ""}${WEIGHTS[y.weight].name}`;
    return `<li class="yrow"><i class="ydot ${c.hex ? "" : "unknown-sw"}" style="${swStyle(y.color)}"></i>
        <div><b>${c.hex ? c.name : "색 모름"}</b><span>${WEIGHTS[y.weight].name}, ${esc(y.label)}${y.texture === "fluffy" ? ", 보송" : ""}</span></div><em>${y.grams}g</em>
        <span class="acts"><button type="button" class="edit" data-edit="${esc(y.id)}" aria-label="${nm} 수정">${ICON_EDIT}</button><button type="button" class="del" data-del="${esc(y.id)}" aria-label="${nm} 삭제">${BAR_ICON.del}</button></span></li>`; };
  const n = ys.length ? projList().filter(r => PJ_CAN.includes(r.st)).length : 0, first = ys.length > 6 ? ys.slice(0, 5) : ys, rest = ys.slice(first.length);
  $("v-basket").innerHTML = `<div class="view-hd"><h2 id="h-basket">설정</h2></div>
    <section class="set-g"><h3>내 실</h3><div class="set-card">
      ${ys.length ? `<ul class="yarns">${first.map(row).join("")}</ul>${rest.length ? `<details class="fd tiny" data-fold="yarns"${folds.yarns ? " open" : ""}><summary><span>${rest.length}개 더 보기</span></summary><ul class="yarns">${rest.map(row).join("")}</ul></details>` : ""}`
        : `<p class="set-note">집에 남은 실을 등록하면 그 실로 뜰 수 있는 작품을 찾아 드려요.</p>`}
      <button type="button" class="set-add" data-open-add>+ 실 등록하기</button></div>
      ${n ? `<button type="button" class="band-btn" data-can-knit><span>이 실로 뜰 수 있는 ${craftName()} 작품 ${n}개 보기</span><span aria-hidden="true">›</span></button>` : ""}</section>
    <section class="set-g"><h3>화면</h3><div class="set-card">
      <div class="set-row"><b>밝기</b><div class="sg" role="group" aria-label="화면 밝기">${Object.entries(THEME_NAME).map(([k, t]) => `<button type="button" data-theme-set="${k}" aria-pressed="${themePref() === k}">${t}</button>`).join("")}</div></div>
      <label class="set-row can-sw"><b>뜨는 동안 화면 안 꺼지게</b><input type="checkbox" id="wake"${state.wake ? " checked" : ""}><i aria-hidden="true"></i></label></div></section>
    <section class="set-g"><h3>백업</h3><div class="set-card">${backupHTML()}</div></section>`;
}

// ----- 작품 -----
const PJ_CAN = ["ok", "tight", "risk"], PJ_TEXT = { ok: "실이 충분해요", tight: "실이 딱 맞아요", risk: "작게 뜨면 돼요" };
// 사진이 없는 작품은 어울리는 무늬를 크게 보여 줘요 (작품마다 다른 무늬)
const PJ_PAT = { knit: { coaster: "garter", scrunchie: "stock", sleeve: "rib", pouch: "seed", headband: "cable", wrist: "rib", babyhat: "stock", cowl: "brioche", mitten: "fairisle", beanie: "rib", socks: "stripe", scarf: "cable", shawl: "lace", vest: "waffle", sweater: "fairisle", blanket: "basket" },
  crochet: { flower: "flower", catcoaster: "cat", catround: "blackcat", catbag: "blackcat", coaster: "granny", scrubby: "puff", scrunchie: "hdc", granny1: "granny", keyring: "amigu", sleeve: "moss", headband: "blodc", pouch: "popcorn", amigurumi: "amigu", beanie: "blohdc", bucket: "sc", netbag: "mesh", scarf: "shell", shawl: "lace", blanket: "grannyst" } };
const pjFit = (pr, craft) => shownPats(PATTERNS[craft].filter(p => (pr.tags || []).some(t => p.suits.includes(t))));   // 직접 등록한 작품은 tags가 없어요
const isCatPj = pr => /cat/.test(pr.id) || pr.tags.includes("cat") || /고양이|냥이/.test(pr.name);
// 작품 하나를 내 실 전부(모든 굵기)와 맞춰 봐요: 가장 넉넉한 굵기를 골라요
function projInfo(pr, gs) {
  const rank = { ok: 0, tight: 1, risk: 2, no: 3 }, pats = pjFit(pr, state.craft); let best = null;
  (gs || groups()).forEach(g => pats.forEach(p => {
    const r = evalPattern(p, g); if (r.skip) return; const x = [...r.doable, ...r.later].find(q => q.pr.id === pr.id); if (!x) return;
    const it = { p, g, x, have: r.have }; if (!best || rank[x.st] < rank[best.x.st] || (x.st === best.x.st && x.st === "no" && x.need - r.have < best.x.need - best.have)) best = it;
  }));
  const want = PJ_PAT[state.craft][pr.id], ok = best ? pats.filter(p => { const r = evalPattern(p, best.g); return !r.skip && [...r.doable, ...r.later].some(q => q.pr.id === pr.id && (q.st === "no") === (best.x.st === "no")); }) : pats;
  const pat = ok.find(p => p.id === want) || (best ? best.p : pats.find(p => p.id === want) || pats[0]);
  let st = best ? best.x.st : "other", text;
  if (st === "no") text = `실이 ${best.x.need - best.have}g 더 있으면 돼요`;
  else if (st === "other") { const ws = WKEYS.filter((w, i) => pr.g[i] != null && pats.some(q => q.w.includes(w))); text = `${ws.length > 1 && ws.length < 3 ? ws.map(w => WEIGHTS[w].name).join("이나 ") : ws.length === 3 ? "아무 굵기" : WEIGHTS[ws[0] || "mid"].name}로 떠요`.replace("굵기로", "굵기로나"); }
  else text = PJ_TEXT[st];
  return { pr, best, pat, pats: ok, st, text };
}
const projList = () => { const gs = groups(); return PROJECTS[state.craft].filter(pr => isGiven(pr) && pjFit(pr, state.craft).length).map(pr => projInfo(pr, gs)); };
const pjPic = (r, big) => r.pr.photo ? `<img src="${r.pr.photo}" alt="" ${big ? "" : 'loading="lazy"'}>` : `<canvas data-hue="${r.pat.id}" data-n="${Math.max(0, PROJECTS[state.craft].indexOf(r.pr))}" aria-hidden="true"></canvas>`;
function renderProjects() {
  $("v-projects").innerHTML = `<div class="view-hd"><h2 id="h-projects">작품</h2></div>${projList().length ? findBox("projects", "작품 찾기 (예: 고양이, 지갑)") : ""}${findBody("projects")}`;
  requestAnimationFrame(() => paintHues($("v-projects")));
}
function projBody() {
  const q = finding("projects");
  const act = activeSet(), all = projList(), rank = { ok: 0, tight: 0, risk: 1, no: 2, other: 3 }, key = r => starKey("j", r.pr.id);
  if (!all.length) return `<div class="empty">${craftName()} 작품은 아직 없어요.<button type="button" class="primary" data-new-sess>+ 새로 뜨기</button></div>`;
  const has = state.yarns.length > 0, list0 = state.onlyCan && has ? all.filter(r => PJ_CAN.includes(r.st) || act.has(key(r))) : all, inCat = (r, c) => c === "all" || (c === "cat" ? isCatPj(r.pr) : c === "star" ? isStar(key(r)) : (CAT_OF[r.pr.id] || "small") === c);
  const cats = [["all", "전체"], ["cat", "고양이"], ...CATS.slice(1), ["star", "★ 즐겨찾기"]].filter(([k]) => k === "all" || all.some(r => inCat(r, k)));
  const cat = cats.some(c => c[0] === state.cat) ? state.cat : "all";
  const list = (q ? all.filter(r => pjHit(q, r.pr)) : list0.filter(r => inCat(r, cat))).map((r, i) => [r, i]).sort((a, b) => pinRank(key(a[0]), act) - pinRank(key(b[0]), act) || !!b[0].pr.photo - !!a[0].pr.photo || rank[a[0].st] - rank[b[0].st] || a[1] - b[1]).map(x => x[0]);
  let html = "";
  if (!q) html += has ? `<label class="can-sw"><span>내 실로 뜰 수 있는 것만</span><input type="checkbox" id="only-can" role="switch"${state.onlyCan ? " checked" : ""}><i aria-hidden="true"></i></label>`
    : `<button type="button" class="band-btn" data-open-add><span>내 실을 등록하면 뜰 수 있는지 알려 드려요</span><span aria-hidden="true">+ 등록</span></button>`;
  if (!q) html += chips("cat", cat, cats, "작품 종류");
  html += list.length ? `<div class="g2">${list.map(r => `<div class="gcard"><button type="button" class="gmain" data-proj="${r.pr.id}">${pjPic(r)}<b>${r.pr.name}</b>${has || r.st === "other" && r.pats.length ? `<span class="${PJ_CAN.includes(r.st) ? "can " + r.st : ""}">${r.text}</span>` : ""}</button>${starBtn(key(r), r.pr.name)}${act.has(key(r)) ? `<span class="ing">뜨는 중</span>` : ""}</div>`).join("")}</div>`
    : q ? findNone(q) : `<div class="empty">지금 실로 뜰 수 있는 작품이 여기엔 없어요.<button type="button" class="primary" data-can-off>모든 작품 보기</button></div>`;
  const oc = otherCraft(state.craft);
  return html + (q ? findOther(PROJECTS[oc].filter(pr => isGiven(pr) && pjFit(pr, oc).length && pjHit(q, pr)).length, oc) : "");
}
// 작품 자세히: 사진 · 실 형편 · 무늬 고르기 · 뜨기 시작
function openProj(id) { state.projId = id; state.projPat = null; renderProj(); if ($("sheet-proj").hidden) openSheet("sheet-proj"); $("sheet-proj").querySelector(".sheet-panel").scrollTop = 0; }
function renderProj() {
  const pr = PROJECTS[state.craft].find(x => x.id === state.projId); if (!pr) return;
  const r = projInfo(pr), pat = r.pats.find(p => p.id === state.projPat) || r.pat, g = r.best ? r.best.g : null;
  $("proj-h").textContent = pr.name; $("proj-star-slot").innerHTML = starBtn(starKey("j", pr.id), pr.name, true);
  const sess = state.sessions.filter(s => s.craft === state.craft && s.proj === pr.id).sort((a, b) => (b.at || 0) - (a.at || 0))[0];
  let line = "";
  if (g) { const e = evalPattern(pat, g), x = [...(e.doable || []), ...(e.later || [])].find(q => q.pr.id === pr.id);
    if (x) line = `<b>${x.st === "no" ? r.text : PJ_TEXT[x.st]}</b><span>${g.title}로 약 ${x.need}g 들어요. 지금 ${e.have}g 있어요.</span>`; }
  else { const ws = WKEYS.map((w, i) => [w, pr.g[i]]).filter(([w, v]) => v != null && r.pats.some(p => p.w.includes(w))); line = `<b>이만큼 필요해요</b><span>${ws.map(([w, v]) => `${WEIGHTS[w].name} 약 ${v}g`).join(", ")}</span>`; }
  const pic = pr.photo ? `<button type="button" class="pj-pic" data-photo="${pr.photo}" data-photo-name="${esc(pr.name)}" data-photo-kind="${pr.photoKind || "참고 사진"}" aria-label="${pr.name} 사진 크게 보기"><img src="${pr.photo}" alt="${pr.name}"></button>`
    : `<div class="pj-pic"><canvas data-sw="${pat.id}" role="img" aria-label="${pat.name}"></canvas></div>`;
  const refs = refBtns(pr);
  $("proj-body").innerHTML = `${pic}<div class="pj-line">${line}</div>
    ${r.pats.length > 1 ? `<div class="field"><span class="label">어떤 무늬로 뜰까요</span><div class="pj-pats">${r.pats.map(p => `<button type="button" data-proj-pat="${p.id}" aria-pressed="${p.id === pat.id}"><canvas data-sw="${p.id}" aria-hidden="true"></canvas><span>${p.name}</span></button>`).join("")}</div></div>` : ""}
    <div class="start-row">${sess ? `<button type="button" class="primary wide" data-sess="${sess.id}">${sess.row + 1}단부터 이어서 뜨기</button><button type="button" class="ghost-btn" data-proj-start="${pat.id}">처음부터 새로 뜨기</button>` : `<button type="button" class="primary wide" data-proj-start="${pat.id}">뜨기 시작</button>`}</div>
    ${pr.how ? `<p class="how">${pr.how}</p>` : ""}
    <div class="pj-refs">${refs}<button type="button" class="src-btn" data-p="${pat.id}" data-pv="${pr.id}">${pat.name} 뜨는 법 보기</button></div>`;
  requestAnimationFrame(() => paintAll($("proj-body"), g || PH));
}

// ----- 무늬 -----
const PAT_CATS = [["all", "전체"], ["base", "기본"], ["hole", "구멍 무늬"], ["color", "배색"], ["tex", "입체"], ["motif", "모티브"]];
const PAT_CAT = { knit: { stock: "base", garter: "base", rib: "base", seed: "base", lace: "hole", stripe: "color", slip: "color", fairisle: "color", basket: "tex", waffle: "tex", cable: "tex", brioche: "tex" },
  crochet: { sc: "base", hdc: "base", dc: "base", tr: "base", blohdc: "base", blodc: "base", moss: "base", shell: "hole", vst: "hole", cluster: "hole", mesh: "hole", lace: "hole", stripe: "color", grannyst: "color", c2c: "color", popcorn: "tex", puff: "tex", waffle: "tex", granny: "motif", flower: "motif", cat: "motif", amigu: "motif" } };   // 여기 없는 무늬(필레 커튼 등)는 작품 하나뿐이라 작품 탭에만 있어요
function renderPatterns() {
  const guide = state.pview === "guide";
  let html = `<div class="view-hd"><h2 id="h-patterns">무늬</h2></div>
    <div class="sg" role="group" aria-label="보기"><button type="button" data-pview="list" aria-pressed="${!guide}">무늬 모음</button><button type="button" data-pview="guide" aria-pressed="${guide}">기호 사전</button></div>`;
  if (guide) { $("v-patterns").innerHTML = html; return; }
  $("v-patterns").innerHTML = html + (PATTERNS[state.craft].some(p => PAT_CAT[state.craft][p.id] && patShown(p)) ? findBox("patterns", "무늬 찾기 (예: 부채, 퍼프)") : "") + findBody("patterns");
  requestAnimationFrame(() => paintHues($("v-patterns")));
}
function patBody() {
  const act = activeSet(), C = PAT_CAT[state.craft], q = finding("patterns");
  const cats = PAT_CATS.filter(([k]) => k === "all" || PATTERNS[state.craft].some(p => C[p.id] === k && patShown(p))), cat = cats.some(c => c[0] === state.pcat) ? state.pcat : "all";
  const ids = Object.keys(C), list = PATTERNS[state.craft].filter(p => C[p.id] && patShown(p)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  if (!list.length) return `<div class="empty">${craftName()} 무늬는 아직 없어요.<button type="button" class="primary" data-new-sess>+ 새로 뜨기</button></div>`;
  const oc = otherCraft(state.craft), show = p => q ? patHit(q, p) : cat === "all" || C[p.id] === cat;
  return (q ? "" : chips("pcat", cat, cats, "무늬 종류")) + (!list.some(show) ? findNone(q) : `<div class="g2">${list.map((p, i) => !show(p) ? "" : `<div class="gcard"><button type="button" class="gmain" data-p="${p.id}"><canvas data-hue="${p.id}" data-n="${i}" aria-hidden="true"></canvas><b>${p.name}</b><span>${p.note}</span></button>${starBtn(starKey("p", p.id), p.name)}${act.has(starKey("p", p.id)) ? `<span class="ing">뜨는 중</span>` : ""}</div>`).join("")}</div>`) + (q ? findOther(PATTERNS[oc].filter(p => PAT_CAT[oc][p.id] && patShown(p) && patHit(q, p)).length, oc) : "");
}
// 무늬를 열 때: 지금 고른 굵기로 안 되면, 되는 굵기의 실로 바꿔서 계산해요
function fitGroup(pid) {
  const p = PATTERNS[state.craft].find(x => x.id === pid), { gs, g } = currentGroup(); if (!p || !g || !evalPattern(p, g).skip) return;
  const ok = gs.filter(x => !evalPattern(p, x).skip).sort((a, b) => sum(b.yarns) - sum(a.yarns))[0]; if (ok) state.group = ok.key;
}

// ----- 내 도안 -----
function starRows() {   // 즐겨찾기한 무늬·작품 (대바늘·코바늘 모두)
  return Object.keys(state.stars).map(k => { const [craft, kind, ...r] = k.split(":"), id = r.join(":"), it = ((kind === "j" ? PROJECTS : PATTERNS)[craft] || []).find(x => x.id === id); return it && { k, craft, kind, id, it, at: +state.stars[k] || 0 }; })
    .filter(Boolean).sort((a, b) => b.at - a.at);
}
function renderMine() {
  $("v-mine").innerHTML = `<div class="view-hd"><h2 id="h-mine">내 도안</h2></div>
    <div class="two"><button type="button" data-dot-new>+ 도안 그리기</button><button type="button" data-my-add>+ 사진·PDF 올리기</button></div>
    ${myPats.length + starRows().length ? findBox("mine", "내 도안 찾기") : ""}${findBody("mine")}`;
  requestAnimationFrame(() => paintHues($("v-mine")));
}
function mineBody() {
  const q = finding("mine");
  const stars = starRows(), pats = myPats.slice().sort((a, b) => b.created - a.created), draw = pats.filter(p => p.type === "dot"), up = pats.filter(p => p.type !== "dot");
  const cat = ["draw", "up", "star"].includes(state.mcat) ? state.mcat : "all", shown = cat === "draw" ? draw : cat === "up" ? up : cat === "star" ? [] : pats;
  const mine = p => {
    return `<li><button type="button" class="row" data-my-open="${p.id}"><span class="pic${p.type === "dot" ? " dot" : ""}">${p.thumb ? `<img src="${p.thumb}" alt="">` : `<span class="my-pdf">PDF</span>`}</span>
      <span class="tx"><b>${esc(p.name)}</b><span>${p.type === "dot" ? `직접 그린 ${dotChartName(p.kind)}, ${p.w}×${p.h}칸` : `올린 도안${MY_CRAFT[p.craft] ? ", " + MY_CRAFT[p.craft] : ""}${(p.pages || []).length > 1 ? `, ${p.pages.length}장` : ""}`}</span></span>${p.row ? `<em>${p.row}단${p.target ? ` / ${p.target}` : ""}</em>` : ""}</button></li>`; };
  const fav = s => `<li><button type="button" class="row" data-fav="${s.k}"><span class="pic">${s.kind === "j" && s.it.photo ? `<img src="${s.it.photo}" alt="" loading="lazy">` : `<canvas data-hue="${s.kind === "j" ? PJ_PAT[s.craft][s.id] || (pjFit(s.it, s.craft)[0] || {}).id : s.id}" data-craft="${s.craft}" aria-hidden="true"></canvas>`}</span>
      <span class="tx"><b>${s.it.name}</b><span>★ 즐겨찾기한 ${craftName(s.craft)} ${s.kind === "j" ? "작품" : "무늬"}</span></span></button></li>`;
  const rows = q ? pats.filter(p => findHit(q, p.name, p.memo, p.type === "dot" ? "직접 그린 " + dotChartName(p.kind) : "올린 도안")).map(mine).join("") + stars.filter(s => s.kind === "j" ? pjHit(q, s.it) : patHit(q, s.it)).map(fav).join("")
    : shown.map(mine).join("") + (cat === "all" || cat === "star" ? stars.map(fav).join("") : "");
  const none = { all: "아직 도안이 없어요. 직접 그리거나, 받은 사진·PDF를 올려 보세요. ☆를 누른 무늬와 작품도 여기에 모여요.", draw: "직접 그린 도안이 없어요.", up: "올린 도안이 없어요.", star: "즐겨찾기가 없어요. 작품이나 무늬의 ☆를 누르면 여기에 모여요." }[cat];
  return `${q ? "" : chips("mcat", cat, [["all", "전체"], ["draw", "직접 그린 것", draw.length], ["up", "올린 것", up.length], ["star", "★ 즐겨찾기", stars.length]], "도안 종류")}
    ${rows ? `<ul class="rows">${rows}</ul>` : q ? findNone(q) : `<div class="empty">${none}</div>`}
    ${myPats.length ? `<p class="note">직접 그리거나 올린 도안은 이 기기에만 저장돼요.</p>` : ""}`;
}

// ----- 뜨는 중 (목록) -----
function nowItems() {   // 단수 카운터 + 세고 있는 내 도안을 최근에 만진 순서로
  const ss = state.sessions.map(s => {
    const p = PATTERNS[s.craft].find(q => q.id === s.pid) || {}, pr = projFind(s.craft, s.proj), info = rowInfo(recipe(s.craft, s.pid, s.cols, s.mode), s.row), photo = (pr && pr.photo) || p.photo;
    return { at: s.at || 0, attr: `data-sess="${s.id}"`, name: pr ? pr.name : p.name, sub: pr && pr.name !== p.name ? p.name : "", row: s.row, target: s.target || 0, done: info.done || (s.target && s.row >= s.target), pic: photo ? `<img src="${photo}" alt="">` : `<canvas data-ss="${s.id}" aria-hidden="true"></canvas>` };
  });
  const ps = myPats.filter(p => p.row > 0).map(p => { const pr = p.fromPr && PROJECTS.crochet.find(x => x.id === p.fromPr), pic = p.thumb || (pr && pr.photo);
    return { at: p.at || p.created || 0, attr: `data-my-open="${p.id}"`, name: esc(p.name), sub: "내 도안", row: p.row, target: p.target || 0, done: p.target && p.row >= p.target, dot: p.type === "dot" && !!p.thumb, pic: pic ? `<img src="${pic}" alt="">` : `<span class="my-pdf">PDF</span>` }; });
  return [...ss, ...ps].sort((a, b) => b.at - a.at);
}
const rowText = x => x.done ? "다 떴어요!" : x.target ? `${x.target}단 중 ${x.row}단까지 떴어요` : x.row ? `${x.row}단까지 떴어요` : "아직 시작 전이에요";
// ----- 단 칸: 한 단 뜰 때마다 한 칸씩 차요 (단이 많으면 한 칸에 여러 단을 묶어요) -----
const DOODLE = ['<path d="M12 19C5 14 4 9 7.5 7.5 10 6.5 12 9 12 10 12.5 8 15 6 17.5 8 20 11 17 15 12 19"/>', '<path d="M12 4l2 6 6 .5-5 3.5 2 6-5-4-5 4 1.5-6-5-3.5 6-.5z"/>', '<circle cx="12" cy="12" r="7.5"/><path d="M9.5 10v1M14.5 10v1M9 14c2 2 4 2 6 0"/>', '<path d="M12 12c1-2 4 0 2.5 2.500S8 16 8 12s5-7 9-4 3 9 0 11"/>', '<path d="M5 17c-3-3 0-6 2-5 0-4 6-6 8-2 4-1 6 4 3 7z"/>', '<path d="M3 14l3-4 3 4 3-4 3 4 3-4 3 4"/>', '<path d="M6 10L5 4l5 3h4l5-3-1 6c2 5-1 10-6 10S4 15 6 10zM9.5 12v1M14.5 12v1M11 16l1 .8 1-.8"/>'].map(d => `<svg viewBox="0 0 24 24">${d}</svg>`);
function rowGrid(row, target, wide) {
  const per = [1, 2, 5, 10, 20, 50].find(n => target / n <= 96) || Math.ceil(target / 96), n = Math.ceil(target / per), full = row >= target ? n : Math.floor(row / per);
  const cells = Array.from({ length: n }, (_, i) => `<i class="${i < full ? "t" + "01023012"[(i * 5 + (i >> 3)) % 8] : i === full ? "c" : ""}">${i < full && i * 7 % 5 < 2 ? DOODLE[(i * 3 + (i >> 2)) % 7] : ""}</i>`).join("");
  return `<div class="rg" style="--n:${n <= 40 ? 10 : wide ? 12 : 16}" aria-hidden="true">${cells}</div>${per > 1 ? `<small class="rg-note">한 칸이 ${per}단이에요</small>` : ""}`;
}
const HELLO = `<div class="hello"><svg width="92" height="62" viewBox="0 0 92 62" aria-hidden="true"><path d="M10 58c0-9 1-17 5-23l-2-14 10 7c4-1 9-1 13 0l9-7-1 14c4 6 6 14 6 23"/><path d="M23 38v3M36 38v3M28 45l2 2 2-2M30 47c0 3-4 3-5 1M30 47c0 3 4 3 5 1M8 42l8 1M8 48l8-1M52 41l-8 2M52 47l-8-1"/><path d="M3 58c14 1 34-1 55 0M57 52c4-9 9-2 6 2s-7 0-4-5 12-10 14-3-4 11-8 8M80 12l2 5 5 1-4 3 1 5-4-3-5 3 2-5-4-3 5-1z"/></svg><p>오늘도 한 단,<br>천천히 떠요</p></div>`;
function counterListHTML() {
  const [a, ...rest] = nowItems();
  let html = `<div class="view-hd"><h2 id="h-counter">뜨는 중</h2>${a ? `<button type="button" class="primary" data-new-sess>+ 새로 뜨기</button>` : ""}</div>${HELLO}`;
  if (!a) return html + `<div class="empty">지금 뜨는 작품이 없어요. 하나 고르면 몇 단까지 떴는지 여기서 세어 드려요.<button type="button" class="primary" data-new-sess>+ 새로 뜨기</button></div>`;
  html += `<div class="now"><button type="button" class="now-pic${a.dot ? " dot" : ""}" ${a.attr} aria-label="${a.name} 열기">${a.pic}</button><div><div><b>${a.name}</b><span>${rowText(a)}</span></div>
    ${a.target ? `${rowGrid(a.row, a.target, true)}` : ""}<button type="button" class="now-go" ${a.attr}>${a.done ? "열어 보기" : a.row ? `${a.row + 1}단부터 이어서 뜨기` : "1단부터 뜨기"}</button></div></div>`;
  if (rest.length) html += `<h3 class="sub-t">다른 작품</h3><ul class="rows">${rest.map(x => `<li><button type="button" class="row" ${x.attr}><span class="pic${x.dot ? " dot" : ""}">${x.pic}</span><span class="tx"><b>${x.name}</b><span>${x.done ? "다 떴어요!" : x.target ? `${x.target}단 중 ${x.row}단` : `${x.row}단`}${x.sub ? `, ${x.sub}` : ""}</span></span><em>${x.done ? "" : "이어서"}</em></button></li>`).join("")}</ul>`;
  return html;
}

// ----- 화면 이동 버튼 -----
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("button"); if (!t) return; const d = t.dataset;
  if (d.pview) { state.pview = d.pview; saveLocal(); render(); }
  else if (d.pcat) { state.pcat = d.pcat; saveLocal(); keepChips("v-patterns", renderPatterns); }
  else if (d.mcat) { state.mcat = d.mcat; saveLocal(); keepChips("v-mine", renderMine); }
  else if (d.proj) openProj(d.proj);
  else if (d.projPat) { state.projPat = d.projPat; const b = document.querySelector(".pj-pats"), x = b ? b.scrollLeft : 0; renderProj(); const n = document.querySelector(".pj-pats"); if (n) n.scrollLeft = x; }
  else if (d.projStart) openSetup({ pid: d.projStart, craft: state.craft, proj: state.projId });
  else if ("canKnit" in d) { state.onlyCan = true; state.cat = "all"; state.tab = "projects"; saveLocal(); render(); scroller().scrollTo(0, 0); }
  else if ("canOff" in d) { state.onlyCan = false; state.cat = "all"; saveLocal(); render(); }
  else if (d.fav) { const [craft, kind, id] = d.fav.split(":"); state.craft = craft; saveLocal(); renderNav();
    if (kind === "j") openProj(id); else { fitGroup(id); state.detail = id; state.pv = null; $("sheet-pat").hidden = false; renderDetail(); openSheet("sheet-pat"); $("sheet-pat").querySelector(".sheet-panel").scrollTop = 0; } }
});
document.addEventListener("change", e => { if (e.target.id === "only-can") { state.onlyCan = e.target.checked; saveLocal(); keepChips("v-projects", renderProjects); const i = $("only-can"); if (i) i.focus({ preventScroll: true }); } });
function keepChips(id, fn) { const q = () => document.querySelector(`#${id} .chiprow`), x = q() ? q().scrollLeft : 0; fn(); if (q()) q().scrollLeft = x; }   // 칩 줄을 옆으로 밀어 둔 자리를 지켜요
