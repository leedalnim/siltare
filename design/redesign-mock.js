// 시안 화면용: 마크업이 달라지는 부분을 흉내 내요. 적용할 때는 render.js/counter.js에 직접 넣어요.
function yarnBall(hexes, d, id) {   // 같은 중심의 둥근 결을 세 방향으로 겹쳐 감아요
  const c = hexes[0], wrap = (x, y, R, k) => { let o = `<circle cx="${x}" cy="${y}" r="${R + 2.2}" fill="#000" opacity=".16"/><circle cx="${x}" cy="${y}" r="${R}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${R}" fill="#000" opacity=".2"/>`;
    for (let r = R - 2.6, i = k; r > 0; r -= 5.6, i++) o += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="none" stroke="${hexes[i % hexes.length]}" stroke-width="4.5"/>`; return o; };
  return `<svg width="${d}" height="${d}" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="48"/></clipPath><radialGradient id="${id}g" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></radialGradient></defs>
  <path d="M58 96.5C78 100 90 93 104 97S122 102 128 96" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>
  <g clip-path="url(#${id})">${wrap(112, -26, 170, 0)}${wrap(-16, 112, 88, 1)}${wrap(112, 112, 72, 2)}<rect width="100" height="100" fill="url(#${id}g)"/></g></svg>`;
}
const _render = render; render = function () { _render(); mock(); };
function mock() {
  document.querySelectorAll(".yarn").forEach((li, i) => { const y = state.yarns[i]; if (!y || li.dataset.m) return; li.dataset.m = 1; const c = cinfo(y.color);
    li.querySelector(".ball").innerHTML = yarnBall(c.mix || [c.hex || "#B9B2BE"], Math.round(Math.max(52, Math.min(128, 30 + Math.sqrt(y.grams) * 9.8))), "yb" + i);
    li.querySelector(".s").innerHTML = `<b class="w" style="color:var(--ink)">${y.grams}g</b>${esc(y.label)} · ${y.texture === "fluffy" ? "보송" : "매끈"}`; });
  const m = document.querySelector("#v-basket .meta"); if (m && state.yarns.length) m.textContent = `${state.yarns.length}뭉치, 약 ${sum(state.yarns)}g`;
  document.querySelectorAll(".pcard .st-pill.ok").forEach(e => e.textContent = "작품 " + e.textContent.replace("가지", "개"));
  document.querySelectorAll(".prow").forEach(li => { const p = li.querySelector(".st-pill"), s = li.querySelector(".sub"); if (p && s && !li.dataset.m) { li.dataset.m = 1; const c = p.classList.contains("tight") ? "tight" : p.classList.contains("ok") ? "" : "risk"; s.innerHTML = `<span class="st ${c}">${p.textContent}</span><span>${s.textContent.replace(" ·", ", ")}</span>`; } });
  document.querySelectorAll(".prow .src-btn.go").forEach(b => b.textContent = b.textContent.replace(" 무늬 보기 · 단수 세기", "로 뜨기 시작").replace("줄무늬로", "줄무늬로"));
  const h = document.querySelector("#v-counter .ctr-head"), s = state.sessions.find(x => x.id === state.sess);
  if (h && s && s.target && !document.querySelector(".ctr-now")) { const pct = Math.round(s.row / s.target * 100);
    h.insertAdjacentHTML("afterend", `<div class="ctr-now"><b>${s.row + 1}<small>단 뜰 차례</small></b><p><strong>${s.row} / ${s.target}단</strong>${pct}% 떴어요</p><div class="knitbar"><i style="width:${pct}%"></i></div></div>`);
    const sp = h.querySelector("span"), t = h.querySelector("h2").textContent; if (sp.textContent.startsWith(t + " · ")) sp.textContent = sp.textContent.slice(t.length + 3); }
}
