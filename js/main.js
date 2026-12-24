let rz = null, lastW = window.innerWidth;
window.addEventListener("resize", () => { if (window.innerWidth === lastW) return; lastW = window.innerWidth; clearTimeout(rz); rz = setTimeout(render, 150); });

// 기기의 밝게/어둡게 설정이 바뀌면 무늬 그림도 다시 그려요
if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: dark)"); (mq.addEventListener ? mq.addEventListener("change", () => { applyTheme(); render(); }) : mq.addListener(() => { applyTheme(); render(); })); }
// 화면 밝기: 자동(기기 설정) · 밝게 · 어둡게 (설정에서 골라요)
const THEME_NAME = { auto: "자동", light: "밝게", dark: "어둡게" };
function applyTheme() {
  const t = themePref(), root = document.documentElement;
  if (t === "auto") delete root.dataset.theme; else root.dataset.theme = t;
  const bg = getComputedStyle(root).getPropertyValue("--head").trim();
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute("content", bg));
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-theme-set]"); if (!b) return; const next = b.dataset.themeSet;
  try { localStorage.setItem("siltare-theme", next); } catch (err) {}
  applyTheme(); render();
});
applyTheme();
render();
if (state.wake && state.tab === "counter") setWake(true);
initSync();

// 고정된 상단 막대 높이를 --tbh로: 스크롤 상자는 막대 바로 아래에서 시작해요 (밝기·카운터 상세 등으로 높이가 바뀌면 따라가요)
(function () {
  const tb = document.querySelector(".topbar"), root = document.documentElement; if (!tb) return;
  const set = () => root.style.setProperty("--tbh", Math.ceil(tb.getBoundingClientRect().height) + "px");
  set(); if (window.ResizeObserver) new ResizeObserver(set).observe(tb); else window.addEventListener("resize", set);
})();
