// ---------- 단수 세기 ----------
let confirmState = null;
const isConfirming = (kind, id) => confirmState && confirmState.kind === kind && confirmState.id === id && Date.now() < confirmState.until;
function confirmed(kind, id) {
  if (isConfirming(kind, id)) { confirmState = null; return true; }
  confirmState = { kind, id, until: Date.now() + 3000 };
  setTimeout(() => { if (confirmState && Date.now() >= confirmState.until) { confirmState = null; renderCounter(); } }, 3100);
  renderCounter();
  return false;
}
function paintSess(root) {
  root.querySelectorAll("canvas[data-ss]").forEach(cv => {
    const s = state.sessions.find(x => x.id === cv.dataset.ss); if (!s) return;
    const C = (s.cols.length ? s.cols : [{ hex: FALLBACK[0] }]).map(c => liftDark(c.hex || FALLBACK[0]));
    paintSwatch(cv, s.pid, C, false, s.craft);
  });
}
// 삼각형: 이번 단에 늘리는지(줄이는지), 다 뜨면 몇 코가 되는지
function triLine(s) {
  if (!triOk(s.tri) || !s.n) return "";
  const t = s.tri, r = triRow(t, s.n, s.row), nx = triRow(t, s.n, s.row + 1), word = t.dir === "inc" ? "늘림" : "줄임";
  const when = r.chg ? "" : nx.chg && s.row + 1 < s.target ? ` · 다음 단에서 ${word}` : "";
  return `<div class="tri-now${r.chg ? " chg" : ""}"><span class="tri-ic" aria-hidden="true">${t.dir === "inc" ? "◢◣" : "◥◤"}</span>
    <div>${r.chg ? `<b>${word} 단</b> · ${esc(triHow(t, s.craft))}<br><span>${r.from}코 → <b>${r.to}코</b>가 돼요</span>`
      : `<b>${word} 없이</b> 떠요<br><span><b>${r.from}코</b> 그대로${when}</span>`}</div></div>`;
}
// 카운터 상세에서는 맨 위 막대가 '목록으로 · 삭제' 막대로 바뀌어요
const BAR_ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
};
function barDetail() {
  const s = state.tab === "counter" && state.sessions.find(x => x.id === state.sess), bd = $("bar-detail");
  document.querySelector(".topbar").classList.toggle("detail", !!s); bd.hidden = !s;
  if (!s) { bd.innerHTML = ""; return; }
  const delC = isConfirming("del", s.id);
  bd.innerHTML = `<button type="button" class="bar-btn" data-sess-back aria-label="뜨는 중 목록으로">${BAR_ICON.back}<span>뜨는 중</span></button>
    <button type="button" class="bar-btn del${delC ? " warn" : ""}" data-sess-del="${s.id}" aria-label="${delC ? "한 번 더 누르면 삭제돼요" : "이 카운터 삭제"}">${BAR_ICON.del}${delC ? "<span>한 번 더 누르면 삭제</span>" : ""}</button>`;
}
// 코 세기: 이 단에서 세야 할 코 수 (삼각형은 단이 끝났을 때 콧수, 필레는 칸 수, 나머지는 코 잡은 수)
function stTarget(s) {
  if (triOk(s.tri) && s.n) return triRow(s.tri, s.n, s.row).to;
  if (typeof FILETS !== "undefined" && FILETS[s.pid]) { filetUse(s.pid); return filetCells(s.row + 1); }
  return +s.n > 0 ? +s.n : 0;
}
// 고정 막대에 코 세기 줄을 둘지: 직접 고른 값, 없으면 코 수가 단마다 바뀌는 삼각형만 켜요
const stDockOn = s => s.stDock != null ? !!s.stDock : !!(triOk(s.tri) && s.n);
function dockStHTML(s) {
  const t = stTarget(s), full = t && s.st >= t;
  return `<div class="dock-st${full ? " full" : ""}"><span class="ds-l">코</span><output aria-live="polite"><b>${s.st}</b>${t ? `<small> / ${t}코</small>` : ""}</output>${full ? `<span class="ds-ok">이 단 끝!</span>` : ""}
    <button type="button" data-st="-1" aria-label="코 하나 빼기">−</button><button type="button" data-st="1" aria-label="코 하나 더하기">＋</button></div>`;
}
// 지금 단 설명: 필레는 칸 묶음으로, 나머지는 글로 쓰되 길면 세 줄까지만 보이고 눌러서 펼쳐요
// 무늬 안의 순서("5단")는 위에 적힌 진짜 단수와 헷갈려서 숨기고, 이름이 있는 단("겉면 1단" 등)만 적어요
const plainRow = t => /^\d+단$/.test(String(t).trim()), rowName = t => plainRow(t) ? "" : `<b>${esc(t)}</b>`;
function instHTML(s, info) {
  if (typeof FILETS !== "undefined" && FILETS[s.pid]) {
    filetUse(s.pid);
    const k = s.row + 1, { dir, runs } = filetRowParts(k);
    return `<div class="inst fr-inst"><span class="fr-dir">${dir}</span><span class="fr-runs">${runs.map(([m, n]) => `<span class="fr-run m${m === "#" ? "f" : m === "." ? "e" : m === "v" ? "v" : m === " " ? "n" : "w"}"><i>${FILET_MARK[m]}</i>${n}</span>`).join("")}</span></div>`;
  }
  return `<p class="inst clamp" data-clamp>${rowName(info.row.t)}${esc(info.row.d)}</p>`;
}
// 다음 단: 한 줄만. 필레는 방향만 보여 줘요(칸 묶음은 '단별 읽기'에)
function nextHTML(s, next) {
  if (typeof FILETS !== "undefined" && FILETS[s.pid]) return filetUse(s.pid) && `<p class="next">다음 단: ${s.row + 2}단 · ${filetRowParts(s.row + 2).dir}</p>`;
  return `<p class="next one" data-clamp>다음 단: ${plainRow(next.row.t) ? "" : esc(next.row.t) + " · "}${esc(next.row.d)}</p>`;
}
document.addEventListener("click", e => { const c = e.target.closest && e.target.closest("[data-clamp].more"); if (c) c.classList.toggle("open"); });
// 단수 세기 탭에서 바로 새 카운터: ① 어떤 작품을 뜰까요 → ② 어떤 무늬로 뜰까요 → '어떻게 뜰까요' 설정 (실을 안 담아도 돼요)
function newSessPick() {
  const items = [], crafts = [state.craft, state.craft === "knit" ? "crochet" : "knit"];
  crafts.forEach(c => {
    const prs = PROJECTS[c].filter(pr => PATTERNS[c].some(p => pr.tags.some(t => p.suits.includes(t))));
    items.push({ grp: `${craftName(c)} 작품` });
    prs.forEach(pr => items.push({ v: `p:${c}:${pr.id}`, label: pr.name }));
    const mine = state.myProj.filter(m => m.craft === c);
    if (mine.length) { items.push({ grp: `내가 등록한 작품 · ${craftName(c)}` }); mine.forEach(m => items.push({ v: `p:${c}:${m.id}`, label: m.name })); }
  });
  items.push({ v: "pat", label: "작품 없이 무늬만 고르기", cls: "new" });
  pickShow("어떤 작품을 뜰까요?", items, v => {
    if (v === "pat") return setTimeout(() => newSessPattern(null, null), 0);
    const [, c, proj] = v.split(":"); setTimeout(() => newSessPattern(c, proj), 0);
  });
}
function newSessPattern(craft, proj) {
  const pr = proj && PROJECTS[craft].find(x => x.id === proj);
  const fit = (c) => PATTERNS[c].filter(p => !pr || pr.tags.some(t => p.suits.includes(t)));
  if (pr) { const ps = fit(craft); if (ps.length === 1) return openSetup({ pid: ps[0].id, craft, proj }); }
  const items = [], crafts = craft ? [craft] : [state.craft, state.craft === "knit" ? "crochet" : "knit"];
  crafts.forEach(c => { items.push({ grp: `${craftName(c)} 무늬` }); fit(c).forEach(p => items.push({ v: `${c}:${p.id}`, label: p.name, sub: p.en })); });
  pickShow(pr ? `${pr.name} · 어떤 무늬로 뜰까요?` : proj ? `${(state.myProj.find(m => m.id === proj) || {}).name || ""} · 어떤 무늬로 뜰까요?` : "어떤 무늬로 뜰까요?", items,
    v => { const [c, pid] = v.split(":"); openSetup({ pid, craft: c, proj: proj || null }); });
}
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-new-sess]")) newSessPick(); });
function renderCounter() {
  const box = $("v-counter");
  const s = state.sessions.find(x => x.id === state.sess);
  if (!s) {
    state.sess = null;
    const html = counterListHTML() + syncLine();
    box.innerHTML = html; barDetail();
    requestAnimationFrame(() => paintSess(box));
    return;
  }
  const p = PATTERNS[s.craft].find(q => q.id === s.pid), pr = projFind(s.craft, s.proj);
  const rx = recipe(s.craft, s.pid, s.cols, s.mode), info = rowInfo(rx, s.row), next = rowInfo(rx, s.row + 1);
  const reached = s.target && s.row >= s.target && !info.done;
  const kP = starKey("p", s.pid, s.craft);
  const delC = isConfirming("del", s.id), resetC = isConfirming("reset", s.id);
  let html = `<div class="ctr-head"><div><h2 id="h-counter">${pr ? pr.name : p ? p.name : ""}</h2><span>${pr && p && pr.name !== p.name ? p.name + ", " : ""}${craftName(s.craft)}</span></div>${starBtn(kP, p ? p.name : "", true)}</div>
    ${s.target && !info.done ? `<div class="ctr-now"><b>${s.row + 1}<small>단 뜰 차례</small></b><p><strong>${s.row} / ${s.target}단</strong>${Math.min(100, Math.round(s.row / s.target * 100))}% 떴어요</p>${rowGrid(s.row, s.target)}</div>` : ""}
`;
  // 도안을 보며 뜨는 작품은 도안이 먼저, 나머지는 '이번 단 뜨는 법'이 먼저예요
  const pic = progressHTML(s, rx, info), chartFirst = FILETS[s.pid] || ["cat", "doily", "butterfly"].includes(s.pid);
  let how = "", more = "";
  if (info.done) {
    how = `<div class="ctr-card done" aria-live="polite"><span class="label">${s.row}단 완료</span><div class="big">완성!</div><p class="inst">도안의 마지막 단까지 다 떴어요. 마무리하고 실 끝을 정리해 주세요.</p></div>
      <div class="ctr-sub"><button type="button" data-row="-1">− 1단 되돌리기</button><button type="button" data-reset class="${resetC ? "warn" : ""}">${resetC ? "한 번 더 누르면 0단으로" : "처음부터 다시"}</button></div>`;
  } else {
    how = `<div class="ctr-card" aria-live="polite">
        <span class="label">${s.row + 1}단은 이렇게 떠요</span>
        ${s.target ? "" : `<div class="big">${s.row + 1}<small>단째</small></div>`}
        <span class="phase">${/^\d+ \/ \d+단$/.test(info.phase) && s.target ? "" : info.phase}${reached ? " · 목표 단수를 다 떴어요!" : ""}</span>
        ${triLine(s)}
        ${instHTML(s, info)}
        ${next.done ? `<p class="next">이 단이 마지막이에요</p>` : nextHTML(s, next)}
      </div>`;
  }
  html += chartFirst && !info.done ? pic + how : how + pic;
  if (!info.done) {
    html += `<div class="ctr-dock">${stDockOn(s) ? dockStHTML(s) : ""}<button type="button" class="dock-undo" data-row="-1" aria-label="1단 되돌리기"${s.row ? "" : " disabled"}>−1</button><button type="button" class="done-btn" data-row="1">${s.row + 1}단 다 떴어요 <span aria-hidden="true">+1</span></button></div>`;
    more = `<div class="ctr-sub one"><button type="button" data-reset class="${resetC ? "warn" : ""}"${s.row ? "" : " disabled"}>${resetC ? "한 번 더 누르면 0단으로" : "처음부터 다시 세기"}</button></div>`;
  }
  const stitch = `<div class="stitch"><div class="st-hd"><span class="label">코 세기</span><span class="hint">한 단 안에서 몇 코 떴는지 세요</span></div>
      <div class="st-row"><button type="button" data-st="-1" aria-label="코 하나 빼기">−</button><output aria-live="polite">${s.st}<small>코</small></output><button type="button" data-st="1" aria-label="코 하나 더하기">+</button></div>
      <label class="toggle"><input type="checkbox" id="st-auto" ${s.stAuto ? "checked" : ""}> 다음 단으로 넘어가면 0으로 돌리기</label>
      <label class="toggle"><input type="checkbox" id="st-dock" ${stDockOn(s) ? "checked" : ""}> 아래 고정 막대에 같이 두기${stTarget(s) ? ` (이 단 목표 ${stTarget(s)}코)` : ""}</label></div>`;
  html += `<div class="folds">${fold("st:" + s.id, "코 세기", s.st ? `지금 ${s.st}코` : "", stitch, s.st > 0 && !stDockOn(s))}${fold("set:" + s.id, "이 작품 설정", setLine(s), (s.target ? `<button type="button" class="ghost-btn" data-su-edit="${s.id}">크기·단수 바꾸기</button>` : "") + more, resetC)}</div>`;
  html += syncLine();
  box.innerHTML = html; barDetail();
  requestAnimationFrame(() => { paintSess(box);
    box.querySelectorAll("[data-clamp]").forEach(el => { if (el.scrollHeight > el.clientHeight + 2) el.classList.add("more"); });   /* 잘린 글만 '더 보기' */
    box.querySelectorAll("canvas[data-prog]").forEach(cv => drawProgress(cv, s)); box.querySelectorAll("canvas[data-pw]").forEach(cv => drawPatWindow(cv, s));
    const fs = box.querySelector("[data-filet-scroll]"), fb = fs && fs.querySelector(".filet-band");   // 필레 도안: 지금 단이 보이게 스크롤
    if (fb) { fs.scrollTop = Math.max(0, fb.getBoundingClientRect().top - fs.getBoundingClientRect().top + fs.scrollTop - fs.clientHeight / 2);
      if (fs.scrollWidth > fs.clientWidth) fs.scrollLeft = !filetBack(s.row + 1) || filetUI.flip !== "off" ? fs.scrollWidth : 0; } });   // 크게 볼 땐 그 단을 시작하는 쪽으로 (뒤집어 보면 늘 오른쪽)
}

let wakeLock = null, wakeAsk = false;
// 설정에서 켜 두면 카운터를 열 때마다 다시 걸어요 (다른 앱에 다녀오면 브라우저가 풀어 버려요)
const keepWake = () => { if (state.wake && state.tab === "counter" && !wakeAsk && (!wakeLock || wakeLock.released)) setWake(true); };
async function setWake(on) {
  state.wake = on; saveLocal(); wakeAsk = true;
  try {
    if (on && navigator.wakeLock) wakeLock = await navigator.wakeLock.request("screen");
    else if (on) throw new Error("x");
    else if (wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) {
    state.wake = false; saveLocal(); toast("이 화면에서는 꺼짐 방지를 쓸 수 없어요"); if (state.tab === "basket") renderBasket();
  } finally { wakeAsk = false; }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") keepWake(); });

const mixMode = () => form.color === "multi" || isMix(form.color);
// 색 고르기: 평소엔 하나만, '여러 색' 칩을 켜면 2~4가지를 차례로 골라 섞인 실로 담아요
function pickColor(k) {
  const parts = mixParts(form.color);
  if (k === "multi") {
    if (mixMode()) form.color = parts[0] || "unknown";
    else form.color = form.color && form.color !== "unknown" && cinfo(form.color).hex ? mixKey([form.color]) : "multi";
  } else if (k === "unknown") form.color = "unknown";
  else if (mixMode()) {
    const i = parts.indexOf(k);
    if (i >= 0) parts.splice(i, 1);
    else if (parts.length >= MIX_MAX) { toast(`섞인 색은 ${MIX_MAX}가지까지 고를 수 있어요`); return; }
    else parts.push(k);
    form.color = mixKey(parts);
  } else form.color = k;
  renderForm();
}
// 담을 때 정리: 섞인 색이 한 가지뿐이면 그냥 그 색으로
const finalColor = c => { const ps = mixParts(c); return isMix(c) && ps.length < 2 ? (ps[0] || "multi") : c; };
function renderForm() {
  $("opt-weight").innerHTML = WKEYS.map(k => `<button type="button" class="opt" id="w-${k}" data-w="${k}" aria-pressed="${form.weight === k}"><span class="strand" style="height:${WEIGHTS[k].line}px"></span><span>${WEIGHTS[k].name}</span><small>${WEIGHTS[k].needle}</small></button>`).join("");
  $("opt-size").innerHTML = Object.entries(SIZES).map(([k, s]) => `<button type="button" class="opt" id="s-${k}" data-s="${k}" aria-pressed="${form.size === k}"><span class="size-slot"><span class="size-ball" style="width:${s.px}px;height:${s.px}px"></span></span><span>${s.name}</span><small>${s.sub}</small></button>`).join("");
  $("opt-texture").innerHTML = Object.entries(TEXTURES).map(([k, t]) => `<button type="button" class="opt" id="t-${k}" data-t="${k}" aria-pressed="${form.texture === k}"><span>${t.name}</span><small>${t.sub}</small></button>`).join("");
  const mixing = mixMode(), parts = mixParts(form.color);
  const isCustom = !mixing && /^#/.test(form.color || "");
  const hexParts = parts.filter(p => p[0] === "#");
  $("opt-color").innerHTML = COLORS.map(([k, n, h]) => {
    const on = k === "multi" ? mixing : mixing ? parts.includes(k) : form.color === k, no = mixing && on && k !== "multi" ? parts.indexOf(k) + 1 : 0;
    const nm = k === "multi" ? "여러 색 섞인 실" : n;
    return `<button type="button" class="sw ${h ? "" : "unknown-sw"}${no ? " num" : ""}" id="c-${k}" data-c="${k}" style="${swStyle(k)}" aria-pressed="${on}" aria-label="${nm}${no ? ` (${no}번째)` : ""}" title="${nm}">${h ? (no ? `<b>${no}</b>` : "") : "?"}</button>`;
  }).join("")
    + hexParts.map(p => `<button type="button" class="sw num" data-c="${p}" style="background:${p}" aria-pressed="true" aria-label="${nearestName(p)} 계열 (${parts.indexOf(p) + 1}번째) 빼기" title="눌러서 빼기"><b>${parts.indexOf(p) + 1}</b></button>`).join("")
    + `<label class="sw-custom ${isCustom ? "on" : ""}" id="c-custom-wrap"><i id="c-custom-dot" style="background:${isCustom ? form.color : "transparent"}"></i>${mixing ? "+ 색 더하기" : isCustom ? "고른 색" : "+ 직접 고르기"}<input type="color" id="c-custom" aria-label="${mixing ? "섞인 색 하나 더 고르기" : "색 직접 고르기"}" value="${isCustom ? form.color.toLowerCase() : "#9e2a6b"}"></label>`;
  $("color-name").textContent = form.color && form.color !== "unknown" ? (mixing && parts.length < 2 ? "여러 색 섞임" : cinfo(form.color).name) : "선택 안 함";
  const mh = $("mix-hint");
  mh.hidden = !mixing;
  if (mixing) mh.innerHTML = `<span class="mix-ball" style="${swStyle(parts.length > 1 ? form.color : "multi")}"></span><span>섞여 있는 색을 <b>${MIX_MAX}가지까지</b> 차례로 눌러 주세요. ${parts.length ? `<b>${parts.length}가지</b> 골랐어요 · 1번이 대표색이에요.` : "먼저 누른 색이 대표색이 돼요."}</span>`;
  $("cnt-out").textContent = form.count + "개";
}

const TABS = ["counter", "projects", "patterns", "mine", "basket"];
function renderNav() {
  TABS.forEach(t => {
    $("v-" + t).hidden = state.tab !== t;
    const b = $("tab-" + t); if (state.tab === t) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  ["knit", "crochet"].forEach(k => $("craft-" + k).setAttribute("aria-pressed", String(state.craft === k)));
  $("v-guide").hidden = !(state.tab === "patterns" && state.pview === "guide");   // 기호 사전은 무늬 탭 안에 있어요
  document.querySelector(".topbar").classList.toggle("no-craft", !["projects", "patterns"].includes(state.tab));   // 대바늘/코바늘은 고를 게 있는 화면에서만
  barDetail();
  const bc = $("badge-counter"); const n = nowItems().filter(x => !x.done).length; bc.hidden = !n; bc.textContent = n;
}
function render() {
  renderNav();
  if (state.tab === "basket") renderBasket();
  if (state.tab === "patterns") { renderPatterns(); if (state.pview === "guide") renderGuide(); }
  if (state.tab === "mine") renderMine();
  if (state.tab === "projects") renderProjects();
  if (state.tab === "counter") { renderCounter(); keepWake(); }
  if (!$("sheet-pat").hidden) renderDetail();
  if (!$("sheet-proj").hidden) renderProj();
}
