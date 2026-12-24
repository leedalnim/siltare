// ---------- 실 무늬 그림 ----------
// images/yarn의 색 없는 뜨개 그림에 실 색을 입혀서 이어 붙여요 (tools/yarn에서 만든 그림).
// 그림을 못 받으면(오프라인 첫 실행 등) draw.js의 예전 그림이 대신 나와요.
const YK = 5;   // 그림 5px = 무늬 좌표 1칸
const yarnImg = {}, yarnCache = new Map();
// 색 자리 번호 → 실 색 (0번 자리가 메인 색)
const yRow = seq => (C, i) => C[seq(C.length)[i % seq(C.length).length]];
const YCOL = {
  "k-stripe": yRow(stripeSeq), "c-stripe": yRow(stripeSeq), "c-grannyst": (C, i) => C[i % C.length], "c-granny": (C, i) => C[i % C.length],
  "k-slip": (C, i) => i ? C[1] || mix(C[0], .45) : C[0], "c-c2c": (C, i) => i ? C[1] || mix(C[0], .5) : C[0],
  "k-fairisle": (C, i) => i === 2 ? C[2] || C[1] || mix(C[0], .5) : i ? C[1] || mix(C[0], .5) : C[0],
  "c-flower": (C, i) => i ? C[1] || mix(C[0], -.35) : C[0],
  "c-blackcat": (C, i) => i === 1 ? C[1] || mix(C[0], -.7) : i ? C[2] || mix(C[0], -.35) : C[0],
};
const yFace = (C, i) => { if (!i) return C[0]; const a = toArr(C[0]); return .3 * a[0] + .59 * a[1] + .11 * a[2] > 95 ? [44, 36, 50] : [240, 232, 222]; };   // 눈·입: 바탕과 대비되게
YCOL["c-cat"] = YCOL["c-amigu"] = yFace;
const yLen = { "k-stripe": n => stripeSeq(n).length, "c-stripe": n => stripeSeq(n).length };   // 색 순서가 되풀이되는 단 수
const YOPEN = new Set(["c-vst", "c-cluster", "c-grannyst", "c-mesh", "c-lace", "c-butterfly", "k-lace"]);
const gcd = (a, b) => b ? gcd(b, a % b) : a;

function yarnLoad(id) {
  if (yarnImg[id]) return yarnImg[id];
  const o = yarnImg[id] = { ok: false, bad: false }, m = YARN_TILES[id];
  const one = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
  Promise.all([one(`images/yarn/${id}.webp`), m[3] ? one(`images/yarn/${id}-i.webp`) : null]).then(([g, i]) => {
    const px = im => { const c = document.createElement("canvas"); c.width = m[0]; c.height = m[1]; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, m[0], m[1]).data; };
    o.g = px(g); o.i = i && px(i); o.ok = true;
  }).catch(() => { o.bad = true; }).then(() => {
    document.querySelectorAll("canvas").forEach(cv => { if (cv._yarn === id && cv._re && cv.isConnected) cv._re(); });
  });
  return o;
}
// 색을 입힌 한 조각 (같은 색이면 다시 만들지 않아요)
function yarnTint(id, C) {
  const m = YARN_TILES[id], key = id + C.map(c => toArr(c).join()).join("/"); if (yarnCache.has(key)) return yarnCache.get(key);
  const o = yarnImg[id], [w, h] = m, col = YCOL[id] || (() => C[0]), rows = Math.round(h / (m[2] * YK)), L = yLen[id] ? yLen[id](C.length) : 1, reps = L > 1 ? L / gcd(L, rows) : 1;
  const c = document.createElement("canvas"); c.width = w; c.height = h * reps; const x = c.getContext("2d");
  for (let q = 0; q < reps; q++) {   // q = 아래에서 몇 번째 조각
    const out = x.createImageData(w, h), d = out.data, base = q * rows, pal = [], g = o.g, ix = o.i;
    for (let j = 0; j < d.length; j += 4) {
      const n = ix ? Math.round(ix[j] / 20) : 0, a = g[j + 3];
      if (a < 200) { d[j] = 58; d[j + 1] = 34; d[j + 2] = 20; d[j + 3] = a; continue; }
      const p = pal[n] || (pal[n] = toArr(col(C, yLen[id] ? n + base : n))), v = .26 + .74 * g[j] / 172, k = Math.max(0, 1 - v) , hi = Math.max(0, g[j] - 140) * .3;   // 그늘은 갈색 쪽으로 천천히, 밝은 곳은 크림빛으로
      d[j] = p[0] * Math.pow(v, .92) + k * 5 + hi; d[j + 1] = p[1] * Math.pow(v, .98) + hi * .94; d[j + 2] = p[2] * Math.pow(v, 1.03) + hi * .84; d[j + 3] = 255;
    }
    x.putImageData(out, 0, (reps - 1 - q) * h);
  }
  if (yarnCache.size > 40) yarnCache.delete(yarnCache.keys().next().value);
  yarnCache.set(key, c); return c;
}
function yarnScaled(src, w, h) {   // 여러 번 반씩 줄여서 자글거리지 않게
  let c = src; while (c.width > w * 2 && c.height > h * 2) { const n = document.createElement("canvas"); n.width = Math.ceil(c.width / 2); n.height = Math.ceil(c.height / 2); const x = n.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, n.width, n.height); c = n; }
  const n = document.createElement("canvas"); n.width = w; n.height = h; const x = n.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h); return n;
}
function yarnDraw(ctx, id, W, H, C, old) {
  const m = YARN_TILES[id], o = yarnLoad(id); ctx.canvas._yarn = id;
  if (o.bad) return old(ctx, W, H, C);
  if (!o.ok) { ctx.fillStyle = css(C[0], -.12); ctx.fillRect(0, 0, W, H); return; }
  // 구멍 뒤: 촘촘한 무늬는 실 그늘색, 성긴 무늬는 따뜻한 바탕, 필레는 짙은 바탕(무늬가 또렷하게)
  ctx.fillStyle = /filet/.test(id) ? "#5A4336" : m[4] || YOPEN.has(id) ? (isDark() ? "#3D2F26" : "#F8EDDD") : css(C[0], -.62); ctx.fillRect(0, 0, W, H);
  const t = yarnTint(id, C), T = ctx.getTransform(), s = T.a;
  if (m[4]) {   // 한 장짜리: 통째로 (고양이 배색·필레는 칸을 꽉 채워요)
    const cover = m[4] > 150, k = cover ? Math.max(W / t.width, H / t.height) : Math.min(W / t.width, H / t.height) * .92, w = t.width * k, h = t.height * k;
    const c = yarnScaled(t, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))); ctx.drawImage(c, (W - w) / 2, cover ? (id === "c-blackcat" ? H - h * .97 : 0) : (H - h) / 2, w, h); return;
  }
  const w = t.width / YK * s, h = t.height / YK * s, rw = Math.max(2, Math.round(w)), rh = Math.max(2, Math.round(h)), c = yarnScaled(t, rw, rh);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.setTransform(w / rw, 0, 0, h / rh, T.e, T.f + H * s);   // 아래 끝이 1단
  ctx.fillStyle = ctx.createPattern(c, "repeat"); ctx.fillRect(0, -H * s * rh / h, W * s * rw / w, H * s * rh / h); ctx.restore();
}
for (const [cr, pre] of [["knit", "k-"], ["crochet", "c-"]]) for (const k of Object.keys(DRAW[cr])) {
  const id = pre + k, old = DRAW[cr][k]; if (!YARN_TILES[id]) continue;
  DRAW[cr][k] = (ctx, W, H, C) => yarnDraw(ctx, id, W, H, C, old);
}
// 그림을 받은 뒤 다시 그릴 수 있게, 캔버스마다 그리는 방법을 기억해 둬요
{ const f = paintSwatch; paintSwatch = function (cv, ...a) { cv._re = () => f(cv, ...a); f(cv, ...a); }; }
