// ---------- 코바늘 기호 도안 (무늬 상세 > 기호 도안) ----------
// 각 무늬의 '단별 방법'(js/recipe.js)에 적힌 코 순서를 기호로 옮긴 그림이에요.
// 겉면에서 본 모양이고, 왕복으로 뜨면 단마다 읽는 방향이 바뀌는 건 생략했어요.
// 칸 단위: 가로 1칸 = 코 1개. 아래 단이 1단이에요.

const CGLYPH_EXTRA = {
  o3: `<ellipse cx="24" cy="10" rx="12" ry="6"/><ellipse cx="24" cy="28" rx="12" ry="6"/><ellipse cx="24" cy="46" rx="12" ry="6"/>`,
  fan7: [-48, -32, -16, 0, 16, 32, 48].map(a => `<g transform="rotate(${a} 24 52)">${tee(1)}</g>`).join(""),
  o4: `<ellipse cx="24" cy="6" rx="11" ry="5"/><ellipse cx="24" cy="20" rx="11" ry="5"/><ellipse cx="24" cy="34" rx="11" ry="5"/><ellipse cx="24" cy="48" rx="11" ry="5"/>`,
  blohdc: tee(0) + `<path d="M14 55H34"/>`,
  blodc: tee(1) + `<path d="M14 55H34"/>`,
  vst: `<g transform="rotate(-18 24 52)">${tee(1)}</g><g transform="rotate(18 24 52)">${tee(1)}</g><ellipse cx="24" cy="12" rx="5" ry="3"/>`,
  dc3tog: `<path d="M8 52L24 10M24 52V10M40 52L24 10M16 10H32M10 34l10-3M19 32h10M28 31l10 3"/>`,
  puff: `<path d="M24 52C10 40 12 10 24 8C36 10 38 40 24 52Z"/><path d="M24 50V12"/>`,
  fan4: [-24, -8, 8, 24].map(a => `<g transform="rotate(${a} 24 52)">${tee(1)}</g>`).join("")
};
const cg = k => GLYPH[k] || CGLYPH_EXTRA[k] || "";

// 한 단: it = [글자, 시작 칸, 차지하는 칸 수(선택), 색 번호(선택)]
const CCHART = {
  sc: () => ({ C: 8, cw: 30, rows: [1, 2, 3, 4].map(i => ({ l: `${i}단`, it: Array.from({ length: 8 }, (_, c) => ["sc", c]) })) }),
  dc: () => ({ C: 8, cw: 30, rows: [1, 2, 3, 4].map(i => ({ l: `${i}단`, it: [["o3", 0], ...Array.from({ length: 7 }, (_, c) => ["dc", c + 1])] })) }),
  hdc: () => ({ C: 8, cw: 30, rows: [1, 2, 3, 4].map(i => ({ l: `${i}단`, it: Array.from({ length: 8 }, (_, c) => ["hdc", c]) })) }),
  tr: () => ({ C: 8, cw: 30, rows: [1, 2, 3].map(i => ({ l: `${i}단`, it: [["o4", 0], ...Array.from({ length: 7 }, (_, c) => ["tr", c + 1])] })) }),
  blohdc: () => ({ C: 8, cw: 30, rows: [1, 2, 3, 4].map(i => ({ l: `${i}단`, it: Array.from({ length: 8 }, (_, c) => [i === 1 ? "hdc" : "blohdc", c]) })) }),
  blodc: () => ({ C: 8, cw: 30, rows: [1, 2, 3, 4].map(i => ({ l: `${i}단`, it: [["o3", 0], ...Array.from({ length: 7 }, (_, c) => [i === 1 ? "dc" : "blodc", c + 1])] })) }),
  vst: () => ({ C: 14, cw: 24, rows: [1, 2, 3, 4].map(i => ({ l: `${i}단`, it: [["dc", 0], ...[0, 1, 2, 3].map(k => ["vst", 1.5 + k * 3, 2]), ["dc", 13]] })) }),
  cluster: () => {
    const A = [["o3", 0], ...[0, 1, 2].map(k => ["dc3tog", 1 + k * 3, 3]), ["dc", 10]], B = Array.from({ length: 11 }, (_, c) => ["sc", c]);
    return { C: 11, cw: 26, rows: [B, A, B, A].map((it, i) => ({ l: `${i + 1}단`, it })) };
  },
  grannyst: (cols) => {
    const n = Math.max(1, Math.min(4, cols.length));
    const A = [["cl3", 0, 2], ...[0, 1, 2].map(k => ["cl3", 3 + k * 3, 2]), ["dc", 12]], B = [["dc", 0], ...[0, 1, 2, 3].map(k => ["cl3", 1.5 + k * 3, 2]), ["dc", 13]];
    return { C: 14, cw: 24, rows: [A, B, A, B].map((it, i) => ({ l: `${i + 1}단`, bg: n > 1 ? i % n : null, it })) };
  },
  puff: () => {
    const P = [["sc", 0], ...[0, 1, 2, 3, 4].map(k => ["puff", 1 + k * 2]), ...[0, 1, 2, 3, 4].map(k => ["ch", 2 + k * 2]), ["sc", 11]], S = Array.from({ length: 12 }, (_, c) => ["sc", c]);
    return { C: 12, cw: 26, rows: [S, P, S, P].map((it, i) => ({ l: `${i + 1}단`, it })) };
  },
  moss: () => ({ C: 9, cw: 30, rows: [1, 2, 3, 4].map(i => ({ l: `${i}단`, it: Array.from({ length: 9 }, (_, c) => [(c + i) % 2 ? "ch" : "sc", c]) })) }),
  stripe: (cols) => {
    const n = Math.max(1, Math.min(4, cols.length)), s = []; for (let c = 0; c < n; c++) s.push(c, c);
    return { C: 8, cw: 30, rows: [0, ...s].map((c, i) => ({ l: `${i + 1}단`, bg: c, it: Array.from({ length: 8 }, (_, k) => ["sc", k, 1, c]) })) };
  },
  mesh: () => ({ C: 10, cw: 30, rows: [
    { l: "1단", it: [["sc", 0], ["arc", 0, 5], ["sc", 5], ["arc", 5, 5], ["sc", 10]] },
    { l: "2단", it: [["sc", 2.5], ["arc", 2.5, 5], ["sc", 7.5]] },
    { l: "3단", it: [["sc", 0], ["arc", 0, 5], ["sc", 5], ["arc", 5, 5], ["sc", 10]] },
    { l: "4단", it: [["sc", 2.5], ["arc", 2.5, 5], ["sc", 7.5]] }], x0: 0, C2: 11 }),
  shell: () => {
    const A = [["sc", 0], ["shell5", 3, 3], ["sc", 6], ["shell5", 9, 3], ["sc", 12]];
    const B = [["cl3", 0, 2], ["sc", 3], ["shell5", 6, 3], ["sc", 9], ["cl3", 12, 2]];
    return { C: 14, cw: 24, rows: [A, B, A, B].map((it, i) => ({ l: `${i + 1}단`, it })) };
  },
  popcorn: () => {
    const row = pc => Array.from({ length: 12 }, (_, c) => [pc.includes(c) ? "pop" : "sc", c, pc.includes(c) ? 1.6 : 1]);
    const rest = Array.from({ length: 12 }, (_, c) => ["sc", c]);
    return { C: 12, cw: 28, rows: [row([2, 6, 10]), rest, row([4, 8]), rest].map((it, i) => ({ l: `${i + 1}단`, it })) };
  },
  waffle: () => {
    const e = Array.from({ length: 9 }, (_, c) => [c % 3 === 0 ? "fp" : "dc", c]);
    const o = Array.from({ length: 9 }, (_, c) => [c % 3 === 0 ? "dc" : "fp", c]);
    return { C: 9, cw: 30, rows: [e, o, e, o].map((it, i) => ({ l: `${i + 1}단`, it })) };
  },
  lace: () => ({ C: 19, cw: 22, rows: [
    { l: "1단", it: [["sc", 0], ["arc", 0, 4], ["sc", 4], ["arc", 4, 4], ["sc", 8], ["arc", 8, 4], ["sc", 12], ["arc", 12, 4], ["sc", 16]] },
    { l: "2단", it: [["sc", 2], ["fan7", 6, 3], ["sc", 10], ["fan7", 14, 3]] },
    { l: "3단", it: [["sc", 6], ["arc", 6, 4], ["sc", 10], ["arc", 10, 4], ["sc", 14]] },
    { l: "4단", it: [["sc", 6], ["fan7", 10, 3], ["sc", 14]] }] })
};

function cchartGridSVG(spec, hexes, hi = -1) {
  const { C, cw, rows } = spec, ch = Math.round(cw * 1.3), pad = 8, lab = 34;
  const W = (spec.C2 || C) * cw + pad * 2 + lab, H = rows.length * ch + pad * 2;
  let s = `<svg class="cchart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="기호 도안, 아래에서 위로 1단부터" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">`;
  rows.forEach((row, ri) => {
    const y = pad + (rows.length - 1 - ri) * ch;
    if (row.bg != null && hexes[row.bg]) s += `<rect x="${pad}" y="${y}" width="${C * cw}" height="${ch}" fill="${hexes[row.bg]}" stroke="none" opacity=".92"/>`;
    const ink = row.bg != null && hexes[row.bg] ? inkOn(hexes[row.bg]) : null;
    const cur = ri === hi, upc = hi >= 0 && ri > hi, dn = hi >= 0 && ri < hi;
    if (dn) s += `<rect x="${pad - 4}" y="${y}" width="${C * cw + 8}" height="${ch}" rx="6" fill="#2FA36E" fill-opacity=".24"/>`;
    if (cur) s += `<rect x="${pad - 4}" y="${y}" width="${C * cw + 8}" height="${ch}" rx="6" fill="#B9A0FF" fill-opacity=".38" stroke="#7B5CE0" stroke-width="1.6"/>`;
    s += `<g${ink ? ` style="color:${ink}"` : ""}${upc ? ' opacity=".3"' : ""}>`;
    row.it.forEach(([g, x, span = 1]) => {
      if (g === "arc") {
        const x1 = pad + (x + .5) * cw + cw * .42, x2 = pad + (x + span + .5) * cw - cw * .42, yb = y + ch * .78, mid = (x1 + x2) / 2, top = y + ch * .18;
        s += `<path d="M${x1} ${yb}Q${mid} ${top - ch * .1} ${x2} ${yb}" stroke-width="1.2" opacity=".35"/>`;
        for (let k = 0; k < 5; k++) { const t = (k + .5) / 5, px = x1 + (x2 - x1) * t, py = (1 - t) * (1 - t) * yb + 2 * t * (1 - t) * (top - ch * .1) + t * t * yb; s += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(cw * .13).toFixed(1)}" ry="${(cw * .08).toFixed(1)}" stroke-width="1.6"/>`; }
        return;
      }
      const gw = span * cw, gx = pad + x * cw + (span > 1 ? 0 : 0);
      s += `<svg x="${gx.toFixed(1)}" y="${(y + 2).toFixed(1)}" width="${gw.toFixed(1)}" height="${ch - 4}" viewBox="0 0 48 56" preserveAspectRatio="xMidYMid meet" overflow="visible" stroke-width="${(2.6 * 48 / Math.max(gw, 20)).toFixed(2)}">${cg(g)}</svg>`;
    });
    s += `</g><text x="${W - lab + 4}" y="${y + ch / 2 + 4}" class="cc-n" stroke="none" fill="${dn ? "#1B7F52" : "currentColor"}"${upc ? ' opacity=".3"' : ""}>${dn ? "✓" : row.l}</text>`;
  });
  return s + `</svg>`;
}

// 둥근 무늬: 꽃 · 아미구루미 · 그래니 스퀘어
// 둥근 무늬: 꽃 · 아미구루미 · 그래니 스퀘어 — 가운데부터 단(고리)별로 묶어 그려요.
// cur: 지금 뜨는 단의 고리 번호(0부터). -1이면 진행 표시 없이 그려요.
function cchartRadialSVG(pid, cur = -1) {
  const W = 300, c = W / 2;
  const R = [], bands = [];   // R[i]: i번째 단의 기호들, bands[i]: 그 단을 감싸는 띠 모양
  let cap = "";
  const glyphAt = (g, x, y, ang, sz = 30) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${(sz / 56).toFixed(3)}) translate(-24 -52)" stroke-width="${(2.4 * 56 / sz).toFixed(2)}" overflow="visible">${cg(g)}</g>`;
  const oval = (x, y, ang, rx = 7, ry = 3.4) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${ang.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" stroke-width="1.6"/>`;
  const ring = `<g transform="translate(${c} ${c}) scale(.5) translate(-24 -28)" stroke-width="3.4">${GLYPH.ring}</g>`;
  const circ = (r, w) => `<circle cx="${c}" cy="${c}" r="${r}" stroke-width="${w}"/>`;
  const sq = (h, w) => `<rect x="${c - h}" y="${c - h}" width="${2 * h}" height="${2 * h}" rx="6" stroke-width="${w}"/>`;
  if (pid === "flower") {
    let s = ring;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 360 - 90, r = a * Math.PI / 180; s += glyphAt("sc", c + Math.cos(r) * 34, c + Math.sin(r) * 34, 0, 16); }
    R.push(s); bands.push(circ(31, 24));
    s = "";
    for (let i = 0; i < 5; i++) { const a = i * 72 - 90, r = a * Math.PI / 180; s += glyphAt("fan4", c + Math.cos(r) * 52, c + Math.sin(r) * 52, a + 90, 54); }
    for (let i = 0; i < 5; i++) { const a = (i * 72 - 54) * Math.PI / 180; s += `<circle cx="${(c + Math.cos(a) * 50).toFixed(1)}" cy="${(c + Math.sin(a) * 50).toFixed(1)}" r="2.8" fill="currentColor" stroke="none"/>`; }
    R.push(s); bands.push(circ(80, 52));
    cap = "안쪽 고리: 1단 짧은뜨기 10코 · 바깥 꽃잎 5장(한 코에 4코씩) · 점(●)은 빼뜨기";
  } else if (pid === "amigu") {
    [6, 12, 18, 24, 30].forEach((n, k) => {
      const Rr = 20 + k * 22; let s = k === 0 ? ring : "";
      for (let i = 0; i < n; i++) { const r = (i / n * 360 - 90) * Math.PI / 180; s += glyphAt("sc", c + Math.cos(r) * Rr, c + Math.sin(r) * Rr, 0, k > 2 ? 11 : 14); }
      s += `<text x="${c + 4}" y="${c - Rr - 4}" class="cc-n" stroke="none" fill="currentColor" font-size="9">${n}</text>`;
      R.push(s); bands.push(circ(Rr - 3, 18));
    });
    cap = "안쪽부터 1단 6코 → 2단 12코 → 3단 18코 → 4단 24코 → 5단 30코 (6~10단은 30코 그대로)";
  } else if (pid === "granny") {
    const fan3 = (x, y, dx, dy) => glyphAt("cl3", x, y, Math.atan2(dy, dx) * 180 / Math.PI + 90, 34);
    const ch = (x, y, horiz) => oval(x, y, horiz ? 0 : 90, 6, 3);
    const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]], CORN = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    // 1단: 변마다 묶음, 모서리마다 사슬 2
    let s = ring; const h1 = 34;
    SIDES.forEach(([dx, dy]) => { s += fan3(c + dx * h1 * .78, c + dy * h1 * .78, dx, dy); });
    CORN.forEach(([sx, sy]) => { s += ch(c + sx * h1, c + sy * h1, true); });
    R.push(s); bands.push(sq(24, 30));
    // 2단: 모서리마다 (묶음, 사슬 2, 묶음), 변 가운데는 사슬 1
    s = ""; const h2 = 62;
    CORN.forEach(([sx, sy]) => { s += fan3(c + sx * (h2 - 15), c + sy * h2, 0, sy) + fan3(c + sx * h2, c + sy * (h2 - 15), sx, 0) + ch(c + sx * (h2 + 2), c + sy * (h2 + 2), true); });
    SIDES.forEach(([dx, dy]) => { s += ch(c + dx * h2, c + dy * h2, dy !== 0); });
    R.push(s); bands.push(sq(55, 32));
    // 3단: 모서리 (묶음, 사슬 2, 묶음), 변 가운데 묶음
    s = ""; const h3 = 90;
    CORN.forEach(([sx, sy]) => { s += fan3(c + sx * (h3 - 15), c + sy * h3, 0, sy) + fan3(c + sx * h3, c + sy * (h3 - 15), sx, 0) + ch(c + sx * (h3 + 2), c + sy * (h3 + 2), true); });
    SIDES.forEach(([dx, dy]) => { s += fan3(c + dx * h3, c + dy * h3, dx, dy); });
    R.push(s); bands.push(sq(80, 26));
    cap = "고리에서 시작해 단마다 한 겹씩 커져요. 부채꼴 = 한 코에 한길긴뜨기 3코, 작은 타원 = 사슬 · 모서리는 사슬 2코";
  }
  // 단별 색: 다 뜬 단 = 초록, 지금 단 = 보라 띠, 아직 = 흐리게
  let body = "";
  if (cur >= 0 && cur < R.length) body += `<g fill="none" stroke="#B9A0FF" stroke-opacity=".45">${bands[cur]}</g>`;
  R.forEach((s, i) => {
    const st = cur < 0 ? "" : i < cur ? ' style="color:#1F8A5A"' : i === cur ? ' style="color:#4B2FB0"' : ' opacity=".28"';
    body += `<g${st}>${s}</g>`;
  });
  return { svg: `<svg class="cchart-svg radial" viewBox="0 0 ${W} ${W}" role="img" aria-label="${pid} 기호 도안" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`, cap, n: R.length };
}
// 지금 뜨는 단(0부터) → 둥근 도안의 몇 번째 고리인지. 그림에 없는 단이면 note로 알려요.
function radialRound(pid, row) {
  if (pid === "flower") return { i: Math.min(row, 2) };
  if (pid === "granny") return row >= 2 ? { i: 2, note: row > 2 ? `${row + 1}단은 3단과 같은 방법으로 한 겹 더 커져요. 그림은 3단까지 있어요.` : "" } : { i: row };
  if (pid === "amigu") {
    if (row < 5) return { i: row };
    if (row < 10) return { i: 4, note: `${row + 1}단은 5단과 같은 30코 그대로예요. 바깥 고리를 한 번 더 둘러 떠요.` };
    return { i: 5, note: `${row + 1}단은 코를 줄이는 단이라 그림에는 없어요. 아래 '이번 단에 할 일'을 따라 주세요.` };
  }
  return { i: -1 };
}

// 무늬 상세 '기호 도안' 보기. 그릴 수 있는 도안이 없으면 null.
// 필레 커튼: 받은 모눈 도안을 칸 단위로 옮긴 도트 도안 + 원본 이미지
// grid는 위쪽 줄부터. # 채운 칸 · . 빈 칸 · v 레이스(2칸) · = 넓은 빈 칸(2칸)
// (원본 이미지에서 칸 위치를 맞춰 읽고, 겹쳐 그려 진한 칸 1,240개가 모두 맞는지 확인했어요)
const FILETCAT = { src: "images/ref/catfiletblanket.png", x0: 33.33, x1: 326.36, y0: 22.92, y1: 450.0, cols: 55, rows: 82,
  grid: [
    ".......................................................",
    ".##########################.##########################.",
    ".#========================#.#========================#.",
    ".#vvvvvvvvvvvvvvvvvvvvvvvv#.#vvvvvvvvvvvvvvvvvvvvvvvv#.",
    ".#==....................==#.#==....................==#.",
    ".#vv....................vv#.#vv....................vv#.",
    ".#==..#.................==#.#==....................==#.",
    ".#vv...#................vv#.#vv...#...#............vv#.",
    ".#==....#........#...#..==#.#==...#####.######.....==#.",
    ".#vv....#........#####..vv#.#vv...#############....vv#.",
    ".#==....#........#####..==#.#==...#.#.#########....==#.",
    ".#vv....#........#.#.#..vv#.#vv...##############...vv#.",
    ".#==....##.......#####..==#.#==....#############...==#.",
    ".#vv.....###......###...vv#.#vv...##############...vv#.",
    ".#==......###########...==#.#==...##.##.########...==#.",
    ".#vv......###########...vv#.#vv...............##...vv#.",
    ".#==......###########...==#.#==...............##...==#.",
    ".#vv......###########...vv#.#vv...............##...vv#.",
    ".#==......#########.##..==#.#==..............##....==#.",
    ".#vv......#.#....##..#..vv#.#vv.............##.....vv#.",
    ".#==......#.#.....#.##..==#.#==............##......==#.",
    ".#vv......#.##....#.....vv#.#vv....................vv#.",
    ".#==......##.##...##....==#.#==....................==#.",
    ".#vv....................vv#.#vv....................vv#.",
    ".#========================#.#========================#.",
    ".#vvvvvvvvvvvvvvvvvvvvvvvv#.#vvvvvvvvvvvvvvvvvvvvvvvv#.",
    ".##########################.##########################.",
    ".......................................................",
    ".##########################.##########################.",
    ".#========================#.#========================#.",
    ".#vvvvvvvvvvvvvvvvvvvvvvvv#.#vvvvvvvvvvvvvvvvvvvvvvvv#.",
    ".#==....................==#.#==....................==#.",
    ".#vv....#...............vv#.#vv....................vv#.",
    ".#==...#................==#.#==.................#..==#.",
    ".#vv...#................vv#.#vv................#...vv#.",
    ".#==...#.........#...#..==#.#==..#...#........#....==#.",
    ".#vv...#.........#####..vv#.#vv..#####........#....vv#.",
    ".#==...#...#####.#####..==#.#==..#####........#....==#.",
    ".#vv...#..########.#.#..vv#.#vv..#.#.#........#....vv#.",
    ".#==...#.#############..==#.#==..#####.......##....==#.",
    ".#vv....#############...vv#.#vv...###......###.....vv#.",
    ".#==....#############...==#.#==...###########......==#.",
    ".#vv....#####.######....vv#.#vv...###########......vv#.",
    ".#==....####...####.....==#.#==...###########......==#.",
    ".#vv.....###...####.....vv#.#vv...###########......vv#.",
    ".#==.....##.....###.....==#.#==..##.#########......==#.",
    ".#vv.....##.....##......vv#.#vv..#..##....#.#......vv#.",
    ".#==.....##.....##......==#.#==..##.#.....#.#......==#.",
    ".#vv.....##.....##......vv#.#vv.....#....##.#......vv#.",
    ".#==......##.....##.....==#.#==....##...##.##......==#.",
    ".#vv....................vv#.#vv....................vv#.",
    ".#========================#.#========================#.",
    ".#vvvvvvvvvvvvvvvvvvvvvvvv#.#vvvvvvvvvvvvvvvvvvvvvvvv#.",
    ".##########################.##########################.",
    ".......................................................",
    ".##########################.##########################.",
    ".#========================#.#========================#.",
    ".#vvvvvvvvvvvvvvvvvvvvvvvv#.#vvvvvvvvvvvvvvvvvvvvvvvv#.",
    ".#==....................==#.#==....................==#.",
    ".#vv....................vv#.#vv....................vv#.",
    ".#==....................==#.#==....................==#.",
    ".#vv............#...#...vv#.#vv....#...#...........vv#.",
    ".#==.....######.#####...==#.#==....#####......#....==#.",
    ".#vv....#############...vv#.#vv....#####.....#.....vv#.",
    ".#==....#########.#.#...==#.#==....#.#.#....#......==#.",
    ".#vv...##############...vv#.#vv....#####....#......vv#.",
    ".#==...#############....==#.#==.....###.....#......==#.",
    ".#vv...##############...vv#.#vv.....####....#......vv#.",
    ".#==...########.##.##...==#.#==.....#######..#.....==#.",
    ".#vv...##...............vv#.#vv.....########..#....vv#.",
    ".#==...##...............==#.#==.....#########.#....==#.",
    ".#vv...##...............vv#.#vv.....#########.#....vv#.",
    ".#==....##..............==#.#==.....###########....==#.",
    ".#vv.....##.............vv#.#vv.....##..#####......vv#.",
    ".#==......##............==#.#==....###.######......==#.",
    ".#vv....................vv#.#vv....................vv#.",
    ".#==....................==#.#==....................==#.",
    ".#vv....................vv#.#vv....................vv#.",
    ".#========================#.#========================#.",
    ".#vvvvvvvvvvvvvvvvvvvvvvvv#.#vvvvvvvvvvvvvvvvvvvvvvvv#.",
    ".##########################.##########################.",
    "......................................................."
  ] };
const FILETWALK = { name: "걷는 고양이 필레 커튼", src: "images/ref/walkcat-chart.webp", iw: 721, ih: 916, vb: "30 10 670 900", x0: 43.40, x1: 683.00, y0: 20.5, y1: 906.32, cols: 52, rows: 72, topDown: true,
  grid: [
    "####################################################",
    "....................................................",
    "##...###...###...###...###...###...###...###...###..",
    "###.#####.#####.#####.#####.#####.#####.#####.#####.",
    "###.#####.#####.#####.#####.#####.#####.#####.#####.",
    "####################################################",
    "....................................................",
    "............#...#........##...#######.......#.....#.",
    ".........#..##..##.###....#####.............##..#..#",
    "....##...##.##..##..###..##..#..##....##.....#..##.#",
    ".....##...#..#...#.....##...#..##....##..##.....##.#",
    "..##...........##....##...###.......##....##.....#..",
    "...##..###.......#####...###.......##........#....#.",
    "..........#######...#.#....#.......##.........#...#.",
    ".....###............#.##...#.......##.......#..#..##",
    "....###.........####..##...........##...###..#..#.##",
    "...............###.#...#..#........###...###....#..#",
    "..................#.#....##.........##.......##..#.#",
    ".............##...#.##...##.........###........###.#",
    "............##......##...#...........##..........#.#",
    ".................#...#...............###...........#",
    "................##....................##...........#",
    "................##....................###..........#",
    "................#......................###.........#",
    ".......................................####.....#..#",
    "...........##..............######.......####....##.#",
    "........##.###...........##########......###....##.#",
    "........###.###.........##############...###.....#.#",
    "........####.##........#################.###.......#",
    "........#####.##.......#####################.......#",
    ".......##########.....#####################........#",
    "......###########.....####################.........#",
    "......############...####################........#.#",
    ".....##..#########..#####################.........##",
    ".....##..################################..........#",
    "....#####################################..........#",
    "....######################################.........#",
    "....#####################################.#.......##",
    ".....###################################.####......#",
    "......#################################.#######....#",
    "..........#############################.########...#",
    "...........############################.########...#",
    "............################...#########...######..#",
    ".............#############.......#########...#####.#",
    "..............##########..........##########...###.#",
    "................#######..............#######..####.#",
    "#...............######.#...............####...####.#",
    "#...............#####.###...............###....##..#",
    "#..............#####.####...............###........#",
    "#..............####...####.............###.........#",
    "#..#..........####.....###...........#####......#..#",
    "##...........#####....####..........#####.........##",
    "##...###...######....#####..........####....###...##",
    "##.###....######....#####............##.......###.##",
    "#.###.....#####......###.......................###.#",
    "####....#..###..................................####",
    "######..................#..#..................######",
    "###.####.........#...##......##...#.........####.###",
    "##.....##....#........##....##........#....##.....##",
    "#.#......#......###....##..##....###......#......#.#",
    "##.##.............###..######..###.............##.##",
    "##...##.....###.....###.####.###.....###.....##..###",
    "## ##..##.....#####..##########..#####.....##..## ##",
    "   ####..###.....##################.....###..####   ",
    "   ######...#####.....########.....#####...######   ",
    "    ### ####.....#####........#####.....#### ###    ",
    "        #########.....########.......#######        ",
    "         ### #########........######### ###         ",
    "             ##### ############## #####             ",
    "              ###  ##############  ###              ",
    "                    ### #### ###                    ",
    "                         ##                         "
  ] };
FILETCAT.name = "고양이 필레 커튼"; FILETCAT.iw = 367; FILETCAT.ih = 617; FILETCAT.vb = "14 14 340 445";
FILETCAT.photo = "images/ref/catfiletcurtain.webp"; FILETCAT.photoCap = "같은 고양이 칸을 3×3(9칸)으로 늘리고 아래에 레이스 단을 단 커튼이에요.";
// 방안뜨기 도안 모음. FT는 지금 보여 주는 도안이에요(filetUse로 바꿔요)
const FILETS = { filetcat: FILETCAT, filetwalk: FILETWALK };
let FT = FILETCAT;
const filetUse = pid => (FT = FILETS[pid] || FILETCAT);
// k단(1부터)이 도안의 몇째 줄인지: 아래에서 뜨면 맨 아래 줄이 1단, 위에서 뜨면(topDown) 맨 위 줄이 1단
const filetGi = k => FT.topDown ? k - 1 : FT.rows - k;
// k단에 실제로 있는 칸 수 (물결 끝처럼 칸이 없는 곳은 빼요)
const filetCells = k => { const g = FT.grid[filetGi(k)]; return g ? g.replace(/ /g, "").length : FT.cols; };
// v: 보기, scale: 확대 배율(두 손가락으로 조절), flip: 뒤집어 뜨는(짝수) 단은 도안도 좌우로 뒤집어 보기
// flip: "even" 짝수 단이 뒤집은 면 / "odd" 홀수 단이 뒤집은 면 (1단을 반대쪽에서 시작한 경우) / "off" 반전 안 함
// 카운터마다 따로 기억해요(s.flip). 카운터에 아직 없으면 마지막으로 고른 값을 써요
const filetFlipDefault = () => { try { const v = localStorage.getItem("siltare-filet-flip"); return v === "off" || v === "odd" ? v : "even"; } catch (e) { return "even"; } };
const filetUI = { v: "dot", scale: 1, flip: filetFlipDefault() };
const FLIP_NEXT = { even: "odd", odd: "off", off: "even" }, FLIP_LABEL = { even: "좌우 반전: 짝수 단", odd: "좌우 반전: 홀수 단", off: "좌우 반전: 끔" };
// k단이 편물 뒷면(뒤집어 뜨는 면)인지. 반전을 끄면 짝수 단을 뒷면으로 봐요
const filetBack = k => filetUI.flip === "odd" ? k % 2 === 1 : k % 2 === 0;
const filetMirror = cur => filetUI.flip !== "off" && cur >= 0 && cur < FT.rows && filetBack(cur + 1);
const FILET_NAME = { "#": "채움", ".": "빈칸", v: "레이스", "=": "넓은 빈칸", " ": "뜨지 않음" }, FILET_MARK = { "#": "■", ".": "□", v: "V", "=": "═", " ": "–" };
// k단(1부터, 아래에서)의 칸을 뜨는 순서대로 묶어요. 레이스·넓은 빈 칸은 2칸이 한 묶음이에요.
function filetUnits(k) {
  const s = FT.grid[filetGi(k)], u = [];
  for (let c = 0; c < s.length; c++) { const ch = s[c]; if (ch === "v" || ch === "=") { u.push(ch); c++; } else u.push(ch); }
  return filetBack(k) ? u : u.reverse();   // 앞면 단은 도안을 오른쪽부터, 뒷면 단은 도안을 왼쪽부터 읽어요
}
// k단: 뜨는 방향과 [칸 종류, 몇 묶음] 목록
function filetRowParts(k) {
  const u = filetUnits(k), runs = []; let i = 0;
  while (i < u.length) { let j = i; while (u[j] === u[i]) j++; runs.push([u[i], j - i]); i = j; }
  return { dir: !filetBack(k) ? "← 오른쪽부터" : filetUI.flip !== "off" ? "← 오른쪽부터 (뒤집은 면)" : "왼쪽부터 →", runs };
}
function filetRowText(k) {
  const { runs } = filetRowParts(k), out = runs.map(([m, n]) => `${FILET_MARK[m]}${n}`);
  const dir = !filetBack(k) ? "← 오른쪽부터" : filetUI.flip !== "off" ? "← 오른쪽부터 (뒤집은 면 · 도안도 뒤집어 보여요)" : "왼쪽부터 →";
  return `${dir}  ${out.join(" · ")}${runs.some(r => r[0] === " ") ? "  (– 칸은 뜨지 않아요. 끝은 빼뜨기로 건너가거나 남기고, 가운데가 끊기면 실을 끊고 다음 조각에 새로 걸어요)" : ""}`;
}
function filetDotSVG(cur) {
  const F = FT, cs = 10, L = 22, T = 4, Rm = 30, W = L + F.cols * cs + Rm, H = T + F.rows * cs + 6;
  const mir = filetMirror(cur);
  let s = `<g${mir ? ` transform="translate(${2 * L + F.cols * cs} 0) scale(-1 1)"` : ""}><rect x="${L}" y="${T}" width="${F.cols * cs}" height="${F.rows * cs}" fill="#fff"/>`;
  F.grid.forEach((row, r) => {
    const y = T + r * cs;
    for (let c = 0; c < row.length; c++) {
      const ch = row[c], x = L + c * cs;
      if (ch === " ") s += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="#E6E1EA"/>`;
      else if (ch === "#") s += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="#3A3346"/>`;
      else if (ch === "v") { s += `<path d="M${x + 1} ${y + 1.5}L${x + cs} ${y + cs - 1.5}L${x + 2 * cs - 1} ${y + 1.5}" fill="none" stroke="#C0563B" stroke-width="1.4"/>`; c++; }
      else if (ch === "=") { s += `<rect x="${x + .6}" y="${y + .6}" width="${2 * cs - 1.2}" height="${cs - 1.2}" fill="#EFE7D6"/><path d="M${x + 3} ${y + cs / 2}H${x + 2 * cs - 3}" stroke="#8C7A5B" stroke-width="1"/>`; c++; }
    }
  });
  for (let c = 0; c <= F.cols; c++) s += `<path d="M${L + c * cs} ${T}V${T + F.rows * cs}" stroke="#000" stroke-opacity="${c % 5 ? .14 : .4}" stroke-width="${c % 5 ? .5 : .9}"/>`;
  for (let r = 0; r <= F.rows; r++) s += `<path d="M${L} ${T + r * cs}H${L + F.cols * cs}" stroke="#000" stroke-opacity="${(F.rows - r) % 5 ? .14 : .4}" stroke-width="${(F.rows - r) % 5 ? .5 : .9}"/>`;
  const yTop = k => T + (F.topDown ? k - 1 : F.rows - k) * cs;   // k단 칸의 위쪽 선
  if (cur >= 0) {
    if (cur > 0) s += `<rect x="${L}" y="${F.topDown ? T : yTop(cur)}" width="${F.cols * cs}" height="${cur * cs}" fill="#2FA36E" fill-opacity=".3"/>`;
    if (cur < F.rows) {
      s += F.topDown ? `<rect x="${L}" y="${yTop(cur + 1) + cs}" width="${F.cols * cs}" height="${(F.rows - cur - 1) * cs}" fill="#fff" fill-opacity=".55"/>`
        : `<rect x="${L}" y="${T}" width="${F.cols * cs}" height="${yTop(cur + 1) - T}" fill="#fff" fill-opacity=".55"/>`;
      s += `<rect class="filet-band" x="${L - 2}" y="${yTop(cur + 1) - 1}" width="${F.cols * cs + 4}" height="${cs + 2}" fill="#B9A0FF" fill-opacity=".3" stroke="#7B5CE0" stroke-width="2"/>`;
    }
  }
  s += `</g>`;
  if (cur >= 0 && cur < F.rows) s += `<text x="${L + F.cols * cs + 4}" y="${yTop(cur + 1) + cs - 1.5}" font-size="9" font-weight="700" fill="#7B5CE0">${!filetBack(cur + 1) || mir ? "◀" : "▶"}${cur + 1}</text>`;
  for (let k = 1; k <= F.rows; k++) if (k === 1 || k % 5 === 0) s += `<text x="${L - 3}" y="${yTop(k) + cs - 2}" font-size="7.5" text-anchor="end" fill="${cur >= 0 && k <= cur ? "#1F8A5A" : "#6F6A7E"}">${k}</text>`;
  return `<svg class="filet-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${F.name} 방안 도안 ${F.cols}칸 × ${F.rows}단">${s}</svg>`;
}
function filetImgSVG(cur) {
  const F = FT, ph = (F.y1 - F.y0) / F.rows, yOf = k => F.topDown ? F.y0 + (k - 1) * ph : F.y1 - k * ph;   // k단의 위쪽 선
  let ov = "";
  if (cur >= 0) {
    if (cur > 0) ov += `<rect x="${F.x0}" y="${F.topDown ? F.y0 : yOf(cur)}" width="${F.x1 - F.x0}" height="${cur * ph}" fill="#2FA36E" fill-opacity=".28"/>`;
    if (cur < F.rows) {
      ov += F.topDown ? `<rect x="${F.x0}" y="${yOf(cur + 2)}" width="${F.x1 - F.x0}" height="${F.y1 - yOf(cur + 2)}" fill="#17141F" fill-opacity=".4"/>`
        : `<rect x="${F.x0}" y="${F.y0}" width="${F.x1 - F.x0}" height="${yOf(cur + 1) - F.y0}" fill="#17141F" fill-opacity=".4"/>`;
      ov += `<rect class="filet-band" x="${F.x0 - 2}" y="${yOf(cur + 1)}" width="${F.x1 - F.x0 + 4}" height="${ph}" fill="#B9A0FF" fill-opacity=".35" stroke="#7B5CE0" stroke-width="1.2"/>`;
    }
  }
  let num = "";
  for (let k = 5; k <= F.rows; k += 5) num += `<text x="${F.x0 - 3}" y="${yOf(k) + ph * .8}" font-size="${F.numFs || 5.5}" text-anchor="end" fill="#6F6A7E">${k}</text>`;
  const mir = filetMirror(cur);
  return `<svg class="filet-svg" viewBox="${F.vb}" role="img" aria-label="${F.name} 원본 모눈 도안${mir ? " (좌우로 뒤집어 보기)" : ""}"><g${mir ? ` transform="translate(${F.x0 + F.x1} 0) scale(-1 1)"` : ""}><image href="${F.src}" x="0" y="0" width="${F.iw}" height="${F.ih}"/>${ov}</g>${num}</svg>`;
}
function filetChartHTML(hiRow, opt = {}) {
  const F = FT, cur = hiRow >= 0 ? Math.min(hiRow, F.rows) : -1, photo = F.photo && filetUI.v === "photo", dot = !photo && filetUI.v !== "img";
  const tools = `<div class="filet-tools">${opt.noSeg ? "" : `<div class="seg" role="group" aria-label="도안 보기"><button type="button" data-filet-v="dot" aria-pressed="${dot}">방안 도안</button><button type="button" data-filet-v="img" aria-pressed="${!dot && !photo}">원본 이미지</button>${F.photo ? `<button type="button" data-filet-v="photo" aria-pressed="${photo}">완성 사진</button>` : ""}</div>`}
    <button type="button" class="ghost-btn" data-filet-z aria-pressed="${filetUI.scale > 1.05}">${filetUI.scale > 1.05 ? "− 화면에 맞추기" : "＋ 크게 보기"}</button>
    ${cur >= 0 ? `<button type="button" class="ghost-btn" data-filet-flip aria-pressed="${filetUI.flip !== "off"}" title="누를 때마다 짝수 단 → 홀수 단 → 끔">${FLIP_LABEL[filetUI.flip]}</button>` : ""}</div>`;
  const now = !opt.noNow && cur >= 0 && cur < F.rows ? `<div class="filet-now fr-now">${filetRowBody(cur + 1)}</div>` : "";
  const first = F.topDown ? "맨 위 줄이 1단이에요(위에서 아래로 떠요)" : "맨 아래 줄이 1단", hasV = F.grid.some(r => /[v=]/.test(r)), hasN = F.grid.some(r => r.includes(" "));
  const legend = dot ? `<p class="cc-cap">■ 채운 칸 · □ 빈 칸${hasV ? ` · <b style="color:#C0563B">V</b> 레이스(2칸) · ═ 넓은 빈 칸(2칸)` : ""}${hasN ? " · 회색은 뜨지 않는 칸" : ""}. ${first}${F.topDown ? ". 홀수 단은 오른쪽부터 읽어요." : "이고, 홀수 단은 오른쪽부터 읽어요."}</p>` : `<p class="cc-cap">받은 원본 모눈 도안이에요. ${first}${F.topDown ? "." : "이에요."}</p>`;
  const cap = cur < 0 ? "" : cur >= F.rows ? `<p class="cc-cap">모든 단을 다 떴어요!</p>` : `<p class="cc-cap">초록 = 다 뜬 단 · 보라 띠 = 지금 단 · 흐림 = 아직이에요.</p>`;
  if (photo) return `<div class="cchart filet">${tools.replace(/<button type="button" class="ghost-btn" data-filet-z[^]*?<\/button>/, "")}${now}
    ${photoFigure(F.photo, F.name, F.photoCap)}</div>`;
  return `<div class="cchart filet">${tools}${now}<div class="cchart-card filet-scroll" data-filet-scroll style="--fz:${filetUI.scale}">${dot ? filetDotSVG(cur) : filetImgSVG(cur)}</div>${filetMirror(cur) ? `<p class="cc-cap flip-note">↔ ${cur + 1}단은 편물을 뒤집어 뜨는 단이라, 내 쪽에서 보이는 대로 도안을 좌우로 뒤집어 보여 줘요.</p>` : ""}${cap}${legend}</div>`;
}
document.addEventListener("click", e => {
  const v = e.target.closest("[data-filet-v]"), z = e.target.closest("[data-filet-z]"), fl = e.target.closest("[data-filet-flip]");
  if (!v && !z && !fl) return;
  if (v) filetUI.v = v.dataset.filetV;
  else if (z) filetUI.scale = filetUI.scale > 1.05 ? 1 : 2.6;
  else {
    filetUI.flip = FLIP_NEXT[filetUI.flip]; try { localStorage.setItem("siltare-filet-flip", filetUI.flip); } catch (err) {}
    const cs = state.tab === "counter" && state.sessions.find(x => x.id === state.sess);
    if (cs && FILETS[cs.pid]) { cs.flip = filetUI.flip; save(); }   /* 이 카운터(도안)에 기억 */
    toast(filetUI.flip === "off" ? "좌우 반전을 껐어요" : `${filetUI.flip === "even" ? "짝수" : "홀수"} 단을 좌우로 뒤집어 보여 줘요`); }
  const y = scroller().scrollTop, inSheet = !$("sheet-pat").hidden, panel = inSheet && $("sheet-pat").querySelector(".sheet-panel"), py = panel ? panel.scrollTop : 0;
  if (inSheet) { renderDetail(); panel.scrollTop = py; } else { renderCounter(); scroller().scrollTop = y; }
  requestAnimationFrame(() => { const box = document.querySelector(".cchart.filet"); if (box) box.scrollIntoView({ block: "nearest" }); });
});
function crochetChartHTML(pid, cols, hiRow = -1) {
  if (FILETS[pid]) { filetUse(pid); return filetChartHTML(hiRow); }
  if (pid === "butterfly") return bflyChartHTML(hiRow);
  if (pid === "doily") return doilyChartHTML(hiRow);
  const hexes = chartHexes(cols);
  if (["flower", "amigu", "granny"].includes(pid)) {
    const rr = hiRow >= 0 ? radialRound(pid, hiRow) : { i: -1 }, r = cchartRadialSVG(pid, rr.i);
    const prog = hiRow < 0 ? "" : rr.i >= r.n ? "모든 고리를 다 떴어요. " : `지금은 안쪽에서 ${rr.i + 1}번째 고리예요. 초록 = 다 뜬 단, 보라 띠 = 지금 단, 흐림 = 아직이에요. `;
    return `<div class="cchart"><div class="cchart-card">${r.svg}</div><p class="cc-cap">${prog}${rr.note ? rr.note + " " : ""}${r.cap}</p></div>`;
  }
  if (CCHART[pid]) {
    const spec = CCHART[pid](cols), hi = hiRow >= 0 ? hiRow % spec.rows.length : -1;
    return `<div class="cchart"><div class="cchart-card scroll">${cchartGridSVG(spec, hexes, hi)}</div><p class="cc-cap">${hi >= 0 ? `지금은 ${hi + 1}번 줄이에요. 초록 ✓ = 다 뜬 줄, 보라 띠 = 지금 줄, 흐림 = 아직이에요. ` : ""}겉면에서 본 모양, 아래에서 위로 읽어요. 왕복으로 뜨면 단마다 읽는 방향이 바뀌어요.</p></div>`;
  }
  return null;
}

// 도안 상자 안에서 두 손가락으로 확대·축소 (화면 전체는 커지지 않아요). 트랙패드는 ctrl+스크롤.
(function () {
  let pz = null;
  const box = e => e.target.closest && e.target.closest("[data-filet-scroll]");
  const apply = (sc, scale, fx, fy) => {   // (fx, fy): 상자 안 손가락 위치. 그 지점이 그대로 머물게 스크롤을 맞춰요
    const old = filetUI.scale, k = scale / old; filetUI.scale = scale; sc.style.setProperty("--fz", scale);
    sc.scrollLeft = (sc.scrollLeft + fx) * k - fx; sc.scrollTop = (sc.scrollTop + fy) * k - fy;
    const zb = sc.closest(".cchart").querySelector("[data-filet-z]"); if (zb) { zb.textContent = scale > 1.05 ? "− 화면에 맞추기" : "＋ 크게 보기"; zb.setAttribute("aria-pressed", scale > 1.05); }
  };
  const clamp = x => Math.max(1, Math.min(6, x));
  const mid = (t, r) => [(t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top];
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  document.addEventListener("touchstart", e => { const sc = box(e); if (!sc || e.touches.length !== 2) return; pz = { sc, d0: dist(e.touches), s0: filetUI.scale }; }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (!pz || e.touches.length !== 2) return; e.preventDefault();
    const r = pz.sc.getBoundingClientRect(), [fx, fy] = mid(e.touches, r);
    apply(pz.sc, clamp(pz.s0 * dist(e.touches) / pz.d0), fx, fy);
  }, { passive: false });
  document.addEventListener("touchend", e => { if (pz && e.touches.length < 2) pz = null; });
  document.addEventListener("gesturestart", e => { if (box(e)) e.preventDefault(); });   // 아이폰: 페이지 전체 확대 막기
  document.addEventListener("gesturechange", e => { if (box(e)) e.preventDefault(); });
  document.addEventListener("wheel", e => {
    const sc = box(e); if (!sc || !e.ctrlKey) return; e.preventDefault();
    const r = sc.getBoundingClientRect(); apply(sc, clamp(filetUI.scale * Math.exp(-e.deltaY / 200)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
})();

// 한 단을 '몇 단 · 방향 · 칸 묶음'으로 (지금 단 상자와 단별 읽기에서 같이 써요)
function filetRowBody(k) {
  const { dir, runs } = filetRowParts(k);
  return `<span class="fr-k">${k}단</span><span class="fr-dir">${dir}</span><span class="fr-runs">${runs.map(([m, n]) => `<span class="fr-run m${m === "#" ? "f" : m === "." ? "e" : m === "v" ? "v" : m === " " ? "n" : "w"}"><i>${FILET_MARK[m]}</i>${n}</span>`).join("")}</span>`;
}
// 단별 읽기: 다 뜬 단은 접고, 지금 단과 다음 3단을 칸 순서로 보여 줘요
function filetRowsHTML(cur) {
  const F = FT, row = filetRowBody;
  if (cur >= F.rows) return `<div class="frows"><p class="fr-all">✓ ${F.rows}단을 모두 떴어요!</p></div>`;
  const now = cur + 1, next = [now + 1, now + 2, now + 3].filter(k => k <= F.rows), restFrom = now + 4;
  let h = `<div class="frows">`;
  if (cur > 0) h += `<details class="fr-fold"><summary>✓ 1~${cur}단 다 떴어요</summary><ol class="fr-list done">${Array.from({ length: cur }, (_, i) => `<li>${row(i + 1)}</li>`).join("")}</ol></details>`;
  h += `<div class="fr-now"><span class="label">지금 뜰 단</span>${row(now)}</div>`;
  if (next.length) h += `<ol class="fr-list">${next.map(k => `<li>${row(k)}</li>`).join("")}</ol>`;
  if (restFrom <= F.rows) h += `<details class="fr-fold"><summary>나머지 ${restFrom}~${F.rows}단 보기</summary><ol class="fr-list">${Array.from({ length: F.rows - restFrom + 1 }, (_, i) => `<li>${row(restFrom + i)}</li>`).join("")}</ol></details>`;
  return h + `<p class="cc-cap">■ 채움 · □ 빈칸${F.grid.some(r => /[v=]/.test(r)) ? " · ═ 넓은 빈칸 · V 레이스 (2칸짜리는 1묶음으로 셈)" : ""}${F.grid.some(r => r.includes(" ")) ? " · – 뜨지 않는 칸(끝은 빼뜨기로 건너가거나 남기고, 가운데가 끊기면 실을 끊고 다음 조각에 새로 걸어요)" : ""}. 숫자는 이어지는 묶음 수예요.</p></div>`;
}

// ---------- 나비 레이스 귀마개 머리띠 ----------
// 받은 원본 기호 도안: 한 단 22코(7칸, 칸 = 3코), 2~7단 6단이 나비 하나. 머리띠 전체는
// 뾰족한 끝(늘림) → 귀 덮개(한길긴 꽉 채움) → 나비 레이스 → 귀 덮개 → 뾰족한 끝(줄임) → 끈 순서로 한 장에 떠요.
const BFLY = { tip: 6, ear: 8, rep: 4, tie: 50 };
// 나비 무늬 한 줄씩: o = 빈 칸, F = 채운 칸, 가운데 나비 부분은 따로 그려요
const BF_ROW = {
  m1: { c: "ooooooo", t: "□ 7칸 (모두 빈 칸)" },
  m2: { c: "oooFooo", t: "□ 3 · ■ 1 · □ 3" },
  m3: { c: "ooFoFoo", t: "□ 2 · ■ 1 · □ 1 · ■ 1 · □ 2" },
  m4: { c: "oF---Fo", t: "□ 1 · ■ 1 · 나비 아랫날개 · ■ 1 · □ 1", d: "사슬 5로 시작해 □ 1칸, ■ 1칸을 뜨고 나비 아랫날개: 사슬 4, 앞단 가운데 빈 칸 구멍에 짧은 1, 사슬 4 (그 사이 ■ 두 칸 위는 건너뛰어요). 이어서 ■ 1칸, □ 1칸" },
  m5: { c: "F-----F", t: "■ 1 · 나비 몸통 · ■ 1", d: "사슬 3(한길긴 1로 셈)으로 시작해 사슬 구멍에 한길긴 2, 다음 한길긴 위에 1 (■). 나비 몸통: 사슬 5, 앞단 첫 사슬 4 고리에 짧은 1, 짧은뜨기 위에 짧은 1, 다음 사슬 4 고리에 짧은 1, 사슬 5. 이어서 ■ 1칸" },
  m6: { c: "oF---Fo", t: "□ 1 · ■ 1 · 나비 윗날개 · ■ 1 · □ 1", d: "사슬 5로 시작해 □ 1칸, 이어서 ■: 앞단 한길긴 위에 한길긴 1을 뜨고 사슬 5 고리에 한길긴 3. 나비 윗날개: 사슬 4, 짧은뜨기 3코 중 가운데 코에 짧은 1, 사슬 4. 다음 사슬 5 고리에 한길긴 3, 다음 한길긴 위에 1 (■), □ 1칸" },
  m7: { c: "ooFoFoo", t: "□ 2 · ■ 1 · □ 1 · ■ 1 · □ 2", d: "사슬 5로 시작해 □ 2칸, 앞단 사슬 4 고리에 한길긴 3 (■), 사슬 2 (□), 다음 사슬 4 고리에 한길긴 3, 다음 한길긴 위에 1 (■), □ 2칸" }
};
// 머리띠 전체 단 목록: [{ t, d, sec: 구역, m: 나비 도안의 줄 번호(0~6, 레이스 구역만) }]
function bflyRows() {
  const B = BFLY, out = [], add = (sec, d, m) => out.push({ k: out.length + 1, sec, d, m });
  add("tip", "사슬 6, 바늘에서 4번째 사슬부터 한길긴 3 → 4코 (기둥 사슬 3을 1코로 세요). 뾰족한 끝이에요");
  let n = 4;
  for (let i = 2; i < B.tip; i++) { n += 4; add("tip", `사슬 3, 뒤집어 첫 코에 한길긴 2, 끝 코 전까지 한길긴 1씩, 마지막 코(기둥 사슬 맨 위)에 한길긴 3 → ${n}코`); }
  add("tip", "사슬 3, 뒤집어 첫 코에 한길긴 1, 끝 코 전까지 한길긴 1씩, 마지막 코에 한길긴 2 → 22코");
  for (let i = 1; i <= B.ear; i++) add("ear", `사슬 3, 뒤집어 다음 코부터 끝까지 한길긴 → 22코 (귀 덮개 ${i}/${B.ear})`);
  add("lace", "사슬 5(한길긴 1 + 사슬 2로 셈), 뒤집어 2코 건너 한길긴 1, *사슬 2, 2코 건너 한길긴 1*을 끝까지 → □ 7칸 (한길긴 8개)", 0);
  for (let r = 1; r <= B.rep; r++) ["m2", "m3", "m4", "m5", "m6", "m7"].forEach((m, j) => {
    const R = BF_ROW[m]; add("lace", `[나비 ${r}/${B.rep} · ${j + 1}/6단] ${R.d || R.t}`, j + 1);
  });
  add("lace", `[마무리] ${BF_ROW.m2.t}`, 1);
  add("lace", `[마무리] ${BF_ROW.m1.t}`, 0);
  add("ear", "사슬 3, 뒤집어 사슬 구멍마다 한길긴 2, 한길긴 위에 한길긴 1 → 22코 (귀 덮개 1/" + B.ear + ")");
  for (let i = 2; i <= B.ear; i++) add("ear", `사슬 3, 뒤집어 다음 코부터 끝까지 한길긴 → 22코 (귀 덮개 ${i}/${B.ear})`);
  add("tip", "빼뜨기 1로 1코 건너가서 사슬 3, 마지막 1코는 남기고 한길긴 → 20코");
  for (n = 16; n >= 4; n -= 4) add("tip", `빼뜨기 2로 2코 건너가서 사슬 3, 마지막 2코는 남기고 한길긴 → ${n}코`);
  add("tie", `끝에서 그대로 사슬 ${B.tie}(약 30cm), 바늘에서 두 번째 사슬부터 빼뜨기로 되돌아와 끈 하나를 만들어요`);
  add("tie", `처음 뜬 뾰족한 끝(1단) 가운데에 실을 새로 걸고 사슬 ${B.tie} + 빼뜨기로 두 번째 끈을 만들어요`);
  return out;
}
const bfUI = { v: "chart" };
const BF_SEC = { tip: "뾰족한 끝", ear: "귀 덮개", lace: "나비 레이스", tie: "끈" };
// 기호 도안: 빈 칸 한 줄 + 나비 6단. 겉면에서 본 모양, 아래가 첫 줄이에요
function bflyChartSVG(hi) {
  const u = 15, h = 44, L = 30, T = 10, Rm = 56, rows = ["m1", "m2", "m3", "m4", "m5", "m6", "m7"];
  const W = L + 21 * u + Rm, H = T + rows.length * h + 12, X = st => L + st * u;
  const dc = (x, yb, yt) => `<path d="M${x} ${yb}V${yt}M${x - 4.5} ${yt}H${x + 4.5}M${x - 3.2} ${(yb + yt) / 2 + 3}L${x + 3.2} ${(yb + yt) / 2 - 3}"/>`;
  const ch = (x, y) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3" ry="1.9" stroke-width="1.3"/>`;
  const sc = (x, y) => `<path d="M${x - 3.6} ${y - 3.6}l7.2 7.2M${x + 3.6} ${y - 3.6}l-7.2 7.2" stroke-width="2"/>`;
  const chain = (x1, y1, x2, y2, n, bend = 0) => {   // 사슬 n코를 (x1,y1)→(x2,y2) 사이에 고르게, bend만큼 휘게
    let o = ""; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - bend;
    for (let i = 1; i <= n; i++) { const t = i / (n + 1), a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; o += ch(a * x1 + b * mx + c * x2, a * y1 + b * my + c * y2); }
    return o;
  };
  let s = "";
  rows.forEach((m, ri) => {
    const yb = T + (rows.length - ri) * h - 4, yt = yb - h + 10, cur = ri === hi, dn = hi >= 0 && ri < hi, up = hi >= 0 && ri > hi;
    if (dn) s += `<rect x="${L - 10}" y="${yt - 6}" width="${21 * u + 20}" height="${h}" rx="6" fill="#2FA36E" fill-opacity=".2" stroke="none"/>`;
    if (cur) s += `<rect x="${L - 10}" y="${yt - 6}" width="${21 * u + 20}" height="${h}" rx="6" fill="#B9A0FF" fill-opacity=".38" stroke="#7B5CE0" stroke-width="1.6"/>`;
    let g = "";
    const cells = BF_ROW[m].c, posts = new Set([0]);
    for (let c = 0; c < 7; c++) {
      const a = c * 3;
      if (cells[c] === "o") { posts.add(a); posts.add(a + 3); g += ch(X(a + 1), yt + 2) + ch(X(a + 2), yt + 2); }
      else if (cells[c] === "F") [a, a + 1, a + 2, a + 3].forEach(p => posts.add(p));
    }
    posts.forEach(p => { g += dc(X(p), yb, yt); });
    const ym = (yb + yt) / 2;
    if (m === "m4" || m === "m6") g += chain(X(6), yt, X(10.5), yb - 4, 4) + sc(X(10.5), yb - 4) + chain(X(10.5), yb - 4, X(15), yt, 4);
    if (m === "m5") g += chain(X(3), yt, X(8.3), ym, 5, 6) + sc(X(8.3), ym) + sc(X(10.5), ym) + sc(X(12.7), ym) + chain(X(12.7), ym, X(18), yt, 5, 6);
    s += `<g${up ? ' opacity=".3"' : ""}>${g}</g>`;
    s += `<text x="${L + 21 * u + 12}" y="${ym + 4}" font-size="11" stroke="none" fill="${dn ? "#1B7F52" : "currentColor"}"${up ? ' opacity=".3"' : ""}>${dn ? "✓" : ri === 0 ? "빈 칸" : `나비 ${ri}`}</text>`;
  });
  return `<svg class="cchart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="나비 레이스 기호 도안: 빈 칸 한 줄과 나비 6단" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
}
// 구성도: 머리띠를 펼친 모양. 왼쪽 끈부터 오른쪽 끈까지, 지금 뜨는 곳에 표시
function bflyPlanSVG(cur) {
  const R = bflyRows(), N = R.filter(r => r.sec !== "tie").length, x0 = 34, len = 292, y = 48, hw = 24, W = x0 * 2 + len, H = 150;
  const X = k => x0 + (k - 1) / (N - 1) * len, tipN = BFLY.tip, earN = BFLY.ear;
  const a = X(tipN), b = X(tipN + earN), c = X(N - tipN - earN + 2), d = X(N - tipN + 1);
  const col = "#F2E3DA", ink = "#3A3346";
  let s = `<path d="M${x0 - 34} ${y + 30}Q${x0 - 20} ${y + 6} ${x0} ${y}" stroke="${ink}" stroke-width="2" fill="none"/><path d="M${W - x0 + 34} ${y + 30}Q${W - x0 + 20} ${y + 6} ${W - x0} ${y}" stroke="${ink}" stroke-width="2" fill="none"/>`;
  s += `<path d="M${x0} ${y - 5}L${a} ${y - hw}H${d}L${W - x0} ${y - 5}V${y + 5}L${d} ${y + hw}H${a}L${x0} ${y + 5}Z" fill="${col}" stroke="${ink}" stroke-width="1.6"/>`;
  s += `<rect x="${a}" y="${y - hw}" width="${b - a}" height="${hw * 2}" fill="#D8C2B4"/><rect x="${c}" y="${y - hw}" width="${d - c}" height="${hw * 2}" fill="#D8C2B4"/>`;
  for (let r = 0; r < BFLY.rep; r++) {   // 나비 자리
    const cx = X(tipN + earN + 2 + r * 6 + 3), w = (X(2) - X(1)) * 1.9;
    s += `<g fill="#fff" stroke="${ink}" stroke-width="1.2"><path d="M${cx} ${y}C${cx - w} ${y - 20} ${cx - w * 1.5} ${y - 4} ${cx - w * .9} ${y}C${cx - w * 1.5} ${y + 4} ${cx - w} ${y + 20} ${cx} ${y}Z"/><path d="M${cx} ${y}C${cx + w} ${y - 20} ${cx + w * 1.5} ${y - 4} ${cx + w * .9} ${y}C${cx + w * 1.5} ${y + 4} ${cx + w} ${y + 20} ${cx} ${y}Z"/></g>`;
  }
  const lab = (x, t, sub, lv = 0) => { const ty = y + hw + 17 + lv * 30; return (lv ? `<path d="M${x} ${y + hw + 2}V${ty - 12}" stroke="#B5ADBF" stroke-width="1"/>` : "") + `<text x="${x}" y="${ty}" font-size="12" text-anchor="middle" fill="${ink}" font-weight="700">${t}</text><text x="${x}" y="${ty + 13}" font-size="10.5" text-anchor="middle" fill="#6F6A7E">${sub}</text>`; };
  s += lab((x0 + a) / 2, "끝", `1~${tipN}단`, 1) + lab((a + b) / 2, "귀 덮개", `${tipN + 1}~${tipN + earN}단`) + lab((b + c) / 2, `나비 ${BFLY.rep}개`, `${tipN + earN + 1}~${N - tipN - earN}단`)
    + lab((c + d) / 2, "귀 덮개", `${N - tipN - earN + 1}~${N - tipN + 1}단`) + lab((d + W - x0) / 2, "끝", `~${N}단`, 1);
  s += `<text x="${x0 - 26}" y="${y + 40}" font-size="11" fill="#6F6A7E">끈</text><text x="${W - x0 + 14}" y="${y + 40}" font-size="11" fill="#6F6A7E">끈</text>`;
  if (cur >= 0) {
    const k = Math.min(cur + 1, N), done = cur >= N, xm = X(k);
    if (cur > 0) s += `<rect x="${x0}" y="${y - hw - 4}" width="${X(Math.min(cur, N)) - x0}" height="${hw * 2 + 8}" fill="#2FA36E" fill-opacity=".22"/>`;
    if (!done) s += `<path d="M${xm} ${y - hw - 8}V${y + hw + 4}" stroke="#7B5CE0" stroke-width="3"/><text x="${xm}" y="${y - hw - 12}" font-size="12" font-weight="700" text-anchor="middle" fill="#7B5CE0">지금 ${k}단</text>`;
    else if (cur < R.length) s += `<text x="${W / 2}" y="${y - hw - 12}" font-size="11" font-weight="700" text-anchor="middle" fill="#7B5CE0">편물 완성! 끈을 달아요</text>`;
  }
  return `<svg class="cchart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="머리띠 구성도: 끝, 귀 덮개, 나비 레이스, 귀 덮개, 끝">${s}</svg>`;
}
// 지금 단(전체 단 번호, 0부터)이 나비 도안의 몇째 줄인지. 레이스 구역이 아니면 -1
function bflyChartRow(cur) { const r = cur >= 0 && bflyRows()[cur]; return r && r.sec === "lace" ? r.m : -1; }
function bflyChartHTML(hiRow, opt = {}) {
  const R = bflyRows(), cur = hiRow >= 0 ? Math.min(hiRow, R.length) : -1, v = bfUI.v, now = cur >= 0 && cur < R.length ? R[cur] : null;
  const seg = opt.noSeg ? "" : `<div class="seg" role="group" aria-label="도안 보기">${[["chart", "기호 도안"], ["plan", "구성도"], ["photo", "완성 사진"]].map(([k, n]) => `<button type="button" data-bf-v="${k}" aria-pressed="${v === k}">${n}</button>`).join("")}</div>`;
  const orig = `<button type="button" class="src-btn" data-photo="images/ref/butterflyband-chart.png" data-photo-name="나비 레이스" data-photo-kind="원본 도안">원본 도안 보기</button>`;
  if (v === "photo") return `<div class="cchart">${seg}${photoFigure("images/ref/butterflyband.webp", "나비 레이스 머리띠", "같은 나비 레이스로 뜬 머리띠예요. 귀마개로 쓰려면 양 끝을 한길긴뜨기로 채워 귀를 덮어요.")}</div>`;
  if (v === "plan") return `<div class="cchart">${seg}<div class="cchart-card scroll">${bflyPlanSVG(cur)}</div><p class="cc-cap">${now ? `지금은 ${BF_SEC[now.sec]} 부분이에요. ` : ""}뾰족한 한쪽 끝부터 반대쪽 끝까지 한 장으로 이어 떠요. 진한 부분(귀 덮개)은 한길긴뜨기로 꽉 채워 귀를 가려요. 머리 크기에 맞게 나비 수(3~5개)나 귀 덮개 단수를 바꿔도 돼요.</p></div>`;
  const hi = bflyChartRow(cur);
  const where = cur < 0 ? "" : cur >= R.length ? "모든 단을 다 떴어요! " : hi >= 0 ? `지금 단은 ${hi === 0 ? "빈 칸 줄" : `나비 ${hi}번째 줄`}이에요. 초록 ✓ = 다 뜬 줄, 보라 = 지금 줄이에요. ` : `지금은 ${BF_SEC[now.sec]} 부분이라 이 도안은 쓰지 않아요. '구성도'에서 위치를 볼 수 있어요. `;
  return `<div class="cchart">${seg}<div class="cchart-card scroll">${bflyChartSVG(hi)}</div><p class="cc-cap">${where}나비 1~6줄을 ${BFLY.rep}번 반복해요. 한 칸 = 3코: <b>□</b> 빈 칸은 한길긴 1 + 사슬 2, <b>■</b> 채운 칸은 한길긴 3. 기호: 사선 그은 기둥 = 한길긴뜨기 · ○ = 사슬 · × = 짧은뜨기. 무늬가 좌우 대칭이라 왕복으로 떠도 읽는 방향은 상관없어요.</p>${orig}</div>`;
}
document.addEventListener("click", e => {
  const v = e.target.closest("[data-bf-v]"); if (!v) return;
  bfUI.v = v.dataset.bfV;
  const inSheet = !$("sheet-pat").hidden, panel = inSheet && $("sheet-pat").querySelector(".sheet-panel"), py = panel ? panel.scrollTop : 0;
  if (inSheet) { renderDetail(); panel.scrollTop = py; } else { const y = scroller().scrollTop; renderCounter(); scroller().scrollTop = y; }
});

// ---------- 원형 레이스 도일리 ----------
// 받은 원본 기호 도안(반쪽 그림)을 바탕으로 다시 설계했어요. 16구역이 똑같이 반복되고,
// 단마다 코 수가 16으로 나눠지며 앞 단과 맞아떨어지게 숫자를 맞췄어요. 1단(16코)은 원본 그대로예요.
// els: 한 구역(0~1) 안의 기호. g: tr 한길긴 · dtr 두길긴 · sc 짧은 · cl 3코 모아뜨기 · pop 팝콘 · fan 부채(n코) · arc 사슬 고리(n코)
const DOILY = { rep: 16, ring: 1.6, rounds: [
  { h: 2.2, n: "16코", t: "사슬 3(한길긴 1로 셈), 고리에 한길긴 15, 사슬 3의 맨 위 코에 빼뜨기 → 16코",
    els: [{ g: "tr", f: .5 }] },
  { h: 3, n: "두길긴 16 · 사슬 구멍 16", t: "사슬 6(두길긴 1 + 사슬 2로 셈), *다음 코에 두길긴 1, 사슬 2*를 15번, 사슬 6의 4번째 코에 빼뜨기 → 두길긴 16, 사슬 2 구멍 16",
    els: [{ g: "dtr", f: .5 }, { g: "arc", f1: .5, f2: 1.5, n: 2, a: 1, b: 1, bulge: .1 }] },
  { h: 2.2, n: "모아뜨기 16 · 사슬 3 고리 16", t: "빼뜨기 1로 첫 구멍으로, 사슬 3 + 한길긴 2코 모아뜨기(첫 모아뜨기), 사슬 3, *다음 구멍에 3코 모아뜨기, 사슬 3*을 15번, 첫 모아뜨기 위에 빼뜨기 → 모아뜨기 16",
    els: [{ g: "cl", f: 0 }, { g: "arc", f1: 0, f2: 1, n: 3, a: 1, b: 1, bulge: .15 }] },
  { h: 1.8, n: "사슬 4 고리 16", t: "빼뜨기 2로 첫 고리 가운데로, 사슬 1, 같은 고리에 짧은 1, 사슬 4, *다음 고리에 짧은 1, 사슬 4*를 15번, 첫 짧은뜨기에 빼뜨기 → 사슬 4 고리 16",
    els: [{ g: "sc", f: .5, at: 0 }, { g: "arc", f1: .5, f2: 1.5, n: 4, a: 0, b: 0, bulge: 1 }] },
  { h: 1, n: "80코", t: "빼뜨기로 첫 고리 안으로, 사슬 1, 고리마다 짧은 5, 첫 짧은뜨기에 빼뜨기 → 80코 (구역마다 5코)",
    els: [0, 1, 2, 3, 4].map(i => ({ g: "sc", f: (i + .5) / 5 })) },
  { h: 1.6, n: "사슬 5 고리 16", t: "사슬 1, 첫 코에 짧은 1, 사슬 5, 4코 건너, *다음 코에 짧은 1, 사슬 5, 4코 건너*를 15번, 첫 짧은뜨기에 빼뜨기 → 사슬 5 고리 16",
    els: [{ g: "sc", f: .1, at: 0 }, { g: "arc", f1: .1, f2: 1.1, n: 5, a: 0, b: 0, bulge: 1 }] },
  { h: 2, n: "96코", t: "빼뜨기로 첫 고리 안으로, 사슬 3(한길긴 1로 셈), 같은 고리에 한길긴 4, 짧은뜨기 위에 한길긴 1, *다음 고리에 한길긴 5, 짧은뜨기 위에 한길긴 1*을 15번, 빼뜨기 → 96코 (구역마다 6코)",
    els: [0, 1, 2, 3, 4, 5].map(i => ({ g: "tr", f: (i + .5) / 6 })) },
  { h: 2, n: "128코", t: "사슬 3(한길긴 1로 셈), 다음 코에 한길긴 1, 다음 코에 한길긴 2, *다음 2코에 한길긴 1씩, 다음 코에 한길긴 2*를 끝까지, 빼뜨기 → 128코 (3코마다 1코 늘림, 구역마다 8코)",
    els: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ g: "tr", f: (i + .5) / 8 })) },
  { h: 2.6, n: "두길긴 32 · 사슬 3 구멍 32", t: "사슬 7(두길긴 1 + 사슬 3으로 셈), 3코 건너, *다음 코에 두길긴 1, 사슬 3, 3코 건너*를 31번, 사슬 7의 4번째 코에 빼뜨기 → 두길긴 32, 사슬 3 구멍 32",
    els: [{ g: "dtr", f: 1 / 16 }, { g: "dtr", f: 9 / 16 }, { g: "arc", f1: 1 / 16, f2: 9 / 16, n: 3, a: 1, b: 1, bulge: .1 }, { g: "arc", f1: 9 / 16, f2: 17 / 16, n: 3, a: 1, b: 1, bulge: .1 }] },
  { h: 1.6, n: "사슬 4 고리 32", t: "빼뜨기 2로 첫 구멍 안으로, 사슬 1, 같은 구멍에 짧은 1, 사슬 4, *다음 구멍에 짧은 1, 사슬 4*를 31번, 빼뜨기 → 사슬 4 고리 32",
    els: [{ g: "sc", f: 5 / 16, at: 0 }, { g: "sc", f: 13 / 16, at: 0 }, { g: "arc", f1: 5 / 16, f2: 13 / 16, n: 4, a: 0, b: 0, bulge: 1 }, { g: "arc", f1: 13 / 16, f2: 21 / 16, n: 4, a: 0, b: 0, bulge: 1 }] },
  { h: 2, n: "모아뜨기 16 · 짧은 16", t: "빼뜨기로 첫 고리 안으로, 사슬 3 + 2코 모아뜨기(첫 모아뜨기), 사슬 4, 다음 고리에 짧은 1, 사슬 4, *다음 고리에 3코 모아뜨기, 사슬 4, 다음 고리에 짧은 1, 사슬 4*를 15번, 빼뜨기 → 잎(모아뜨기) 16",
    els: [{ g: "cl", f: 5 / 16 }, { g: "sc", f: 13 / 16, at: .2 }, { g: "arc", f1: 5 / 16, f2: 13 / 16, n: 4, a: 1, b: .2, bulge: .2 }, { g: "arc", f1: 13 / 16, f2: 21 / 16, n: 4, a: .2, b: 1, bulge: .2 }] },
  { h: 2, n: "팝콘 16 · 짧은 16", t: "빼뜨기로 모아뜨기 위로, 사슬 3 + 한길긴 4로 첫 팝콘, 사슬 4, 짧은뜨기 위에 짧은 1, 사슬 4, *모아뜨기 위에 5코 팝콘, 사슬 4, 짧은뜨기 위에 짧은 1, 사슬 4*를 15번, 빼뜨기 → 팝콘 16",
    els: [{ g: "pop", f: 5 / 16 }, { g: "sc", f: 13 / 16, at: .2 }, { g: "arc", f1: 5 / 16, f2: 13 / 16, n: 4, a: 1, b: .2, bulge: .2 }, { g: "arc", f1: 13 / 16, f2: 21 / 16, n: 4, a: .2, b: 1, bulge: .2 }] },
  { h: 2, n: "작은 부채 16", t: "사슬 1, 팝콘 위에 짧은 1, 사슬 2, 짧은뜨기 위에 한길긴 5(작은 부채), 사슬 2, *팝콘 위에 짧은 1, 사슬 2, 짧은뜨기 위에 한길긴 5, 사슬 2*를 15번, 빼뜨기 → 작은 부채 16",
    els: [{ g: "sc", f: 5 / 16, at: .2 }, { g: "fan", f: 13 / 16, n: 5, spread: 46 }, { g: "arc", f1: 5 / 16, f2: 10 / 16, n: 2, a: .4, b: .3, bulge: 0 }, { g: "arc", f1: 16 / 16, f2: 21 / 16, n: 2, a: .3, b: .4, bulge: 0 }] },
  { h: 2, n: "사슬 6 고리 32", t: "사슬 1, 짧은뜨기 위에 짧은 1, 사슬 6, 부채 가운데(3번째) 코에 짧은 1, 사슬 6, *짧은뜨기 위에 짧은 1, 사슬 6, 부채 가운데 코에 짧은 1, 사슬 6*을 15번, 빼뜨기 → 사슬 6 고리 32",
    els: [{ g: "sc", f: 5 / 16, at: 0 }, { g: "sc", f: 13 / 16, at: 0 }, { g: "arc", f1: 5 / 16, f2: 13 / 16, n: 6, a: 0, b: 0, bulge: 1 }, { g: "arc", f1: 13 / 16, f2: 21 / 16, n: 6, a: 0, b: 0, bulge: 1 }] },
  { h: 2, n: "192코", t: "빼뜨기로 첫 고리 안으로, 사슬 3(한길긴 1로 셈), 같은 고리에 한길긴 5, *다음 고리에 한길긴 6*을 끝까지, 빼뜨기 → 192코 (구역마다 12코)",
    els: Array.from({ length: 12 }, (_, i) => ({ g: "tr", f: (i + .5) / 12 })) },
  { h: 1, n: "192코", t: "사슬 1, 코마다 짧은 1, 첫 코에 빼뜨기 → 192코",
    els: Array.from({ length: 12 }, (_, i) => ({ g: "sc", f: (i + .5) / 12 })) },
  { h: 3, n: "큰 부채 16 · 사슬 5 고리 16", t: "사슬 1, *짧은 1, 2코 건너, 다음 코에 (두길긴 1, 사슬 1)을 6번 + 두길긴 1 (큰 부채: 두길긴 7), 2코 건너, 짧은 1, 사슬 5, 5코 건너*를 16번, 빼뜨기 → 큰 부채 16 (12코마다 1번)",
    els: [{ g: "sc", f: .5 / 12, at: 0 }, { g: "fan", f: 3.5 / 12, n: 7, spread: 70, d: true }, { g: "sc", f: 6.5 / 12, at: 0 }, { g: "arc", f1: 6.5 / 12, f2: 12.5 / 12, n: 5, a: 0, b: 0, bulge: .55 }] },
  { h: 1.2, n: "마무리", t: "빼뜨기로 첫 부채 구멍으로, *부채의 사슬 1 구멍마다 (짧은 1, 피코 1, 짧은 1), 사슬 5 고리에 (짧은 2, 피코 1, 짧은 2)*를 16번, 빼뜨기 후 실을 끊어 정리해요. 피코 = 사슬 3, 첫 사슬에 빼뜨기",
    els: [{ g: "pico", f: 3.5 / 12, n: 6, spread: 70 }, { g: "pico1", f: 9.5 / 12 }] }
] };
function doilyRadii() { let r = DOILY.ring; return DOILY.rounds.map(o => { const a = r; r += o.h; return [a, r]; }); }
function doilySVG(hi = -1) {
  const RR = doilyRadii(), Rmax = RR[RR.length - 1][1] + .6, S = 300, u = S / Rmax, C = S + 10, W = C * 2;
  const P = (th, r) => [C + r * u * Math.sin(th), C - r * u * Math.cos(th)];
  const deg = th => (th * 180 / Math.PI).toFixed(1), seg = Math.PI * 2 / DOILY.rep;
  const ink = "#4A3B36", grn = "#3E7A6E", org = "#C98A2E", red = "#B0413E";
  const post = (x, y, th, h, bars, col) => { const L = h * u, b = Math.max(2.4, u * .32); let d = `M0 0V${-L}M${-b} ${-L}H${b}`; for (let i = 0; i < bars; i++) { const yy = -L * (.42 + i * .2); d += `M${-b * .8} ${yy + b * .5}L${b * .8} ${yy - b * .5}`; } return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg(th)})" d="${d}" stroke="${col || ink}"/>`; };
  const dot = (x, y, th, col) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(u * .3).toFixed(1)}" ry="${(u * .18).toFixed(1)}" transform="rotate(${deg(th + Math.PI / 2)} ${x.toFixed(1)} ${y.toFixed(1)})" stroke="${col || ink}" stroke-width="1"/>`;
  let s = "", bands = "";
  DOILY.rounds.forEach((o, ri) => {
    const [r0, r1] = RR[ri], up = hi >= 0 && ri > hi;
    const circ = r => `M${(C - r * u).toFixed(1)} ${C}a${(r * u).toFixed(1)} ${(r * u).toFixed(1)} 0 1 0 ${(2 * r * u).toFixed(1)} 0a${(r * u).toFixed(1)} ${(r * u).toFixed(1)} 0 1 0 ${(-2 * r * u).toFixed(1)} 0Z`;
    if (ri === hi) bands += `<path d="${circ(r1)}${circ(r0)}" fill="#B9A0FF" fill-opacity=".42" stroke="#7B5CE0" stroke-width="1.2" fill-rule="evenodd"/>`;
    let g = "";
    for (let k = 0; k < DOILY.rep; k++) {
      const th0 = k * seg;
      o.els.forEach(e => {
        const th = th0 + (e.f || 0) * seg;
        if (e.g === "tr" || e.g === "dtr") { const [x, y] = P(th, r0); g += post(x, y, th, o.h * .92, e.g === "dtr" ? 2 : 1); }
        else if (e.g === "sc") { const [x, y] = P(th, r0 + o.h * (e.at != null ? e.at : .5) + (e.at === 0 ? .15 : 0)), z = u * .32; g += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg(th)})" d="M${-z} ${-z}L${z} ${z}M${z} ${-z}L${-z} ${z}" stroke="${ink}" stroke-width="1.4"/>`; }
        else if (e.g === "cl" || e.g === "pop") { const [x, y] = P(th, r0 + o.h * .48), a = u * (e.g === "pop" ? .5 : .32), b = o.h * u * .44, col = e.g === "pop" ? org : grn;
          g += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg(th)})" stroke="${col}" stroke-width="1.2"><ellipse rx="${a.toFixed(1)}" ry="${b.toFixed(1)}"/><path d="M0 ${b.toFixed(1)}V${(-b).toFixed(1)}${e.g === "pop" ? `M${(-a * .5).toFixed(1)} ${(b * .8).toFixed(1)}Q${(-a * .75).toFixed(1)} 0 ${(-a * .5).toFixed(1)} ${(-b * .8).toFixed(1)}M${(a * .5).toFixed(1)} ${(b * .8).toFixed(1)}Q${(a * .75).toFixed(1)} 0 ${(a * .5).toFixed(1)} ${(-b * .8).toFixed(1)}` : ""}"/></g>`; }
        else if (e.g === "fan") { const [x, y] = P(th, r0); for (let i = 0; i < e.n; i++) { const a = th + ((i / (e.n - 1)) - .5) * e.spread * Math.PI / 180; g += post(x, y, a, o.h * .95, e.d ? 2 : 1, red); } }
        else if (e.g === "pico" || e.g === "pico1") { const n = e.n || 1; for (let i = 0; i < n; i++) { const a = n > 1 ? th + (((i + .5) / n) - .5) * e.spread * Math.PI / 180 * .8 : th, rr = n > 1 ? RR[ri - 1][1] + .25 : r0 + .5; const [x, y] = P(a, rr); g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(u * .3).toFixed(1)}" stroke="${ink}" stroke-width="1"/>`; } }
        else if (e.g === "arc") {
          const ta = th0 + e.f1 * seg, tb = th0 + e.f2 * seg, ra = r0 + o.h * e.a, rb = r0 + o.h * e.b, rm = r0 + o.h * (e.bulge > .5 ? e.bulge : Math.max(e.a, e.b) + e.bulge * .5);
          for (let i = 1; i <= e.n; i++) { const t = i / (e.n + 1), q = (1 - t) * (1 - t), w = 2 * t * (1 - t), z = t * t, tt = ta + (tb - ta) * t, rr = q * ra + w * rm + z * rb; const [x, y] = P(tt, rr); g += dot(x, y, tt); }
        }
      });
    }
    s += `<g${up ? ' opacity=".22"' : ""}>${g}</g>`;
    if (hi >= 0 && ri < hi && ri === hi - 1) bands = `<circle cx="${C}" cy="${C}" r="${r1 * u}" fill="#2FA36E" fill-opacity=".16"/>` + bands;
  });
  const ring = `<circle cx="${C}" cy="${C}" r="${DOILY.ring * u * .6}" stroke="${ink}" stroke-width="1.4"/>`;
  return `<svg class="filet-svg doily-svg" viewBox="0 0 ${W} ${W}" role="img" aria-label="원형 레이스 도일리 기호 도안, 16구역 ${DOILY.rounds.length}단" fill="none" stroke-linecap="round" stroke-width="1.5">${bands}${ring}${s}</svg>`;
}
const dlUI = { v: "chart" };
function doilyChartHTML(hiRow, opt = {}) {
  const N = DOILY.rounds.length, cur = hiRow >= 0 ? Math.min(hiRow, N) : -1, v = dlUI.v;
  const seg = opt.noSeg ? "" : `<div class="seg" role="group" aria-label="도안 보기">${[["chart", "다시 그린 도안"], ["img", "원본"]].map(([k, n]) => `<button type="button" data-dl-v="${k}" aria-pressed="${v === k}">${n}</button>`).join("")}</div>`;
  const zoom = `<button type="button" class="ghost-btn" data-filet-z aria-pressed="${filetUI.scale > 1.05}">${filetUI.scale > 1.05 ? "− 화면에 맞추기" : "＋ 크게 보기"}</button>`;
  if (v === "img") return `<div class="cchart filet"><div class="filet-tools">${seg}${zoom}</div><div class="cchart-card filet-scroll" data-filet-scroll style="--fz:${filetUI.scale}"><img class="filet-svg" src="images/ref/doily-chart.webp" alt="원형 레이스 원본 기호 도안 (반쪽)"></div><p class="cc-cap">받은 원본 도안(반쪽)이에요. 기호가 영국식이라 double crochet = 짧은뜨기, treble = 한길긴뜨기, double treble = 두길긴뜨기예요. 이미지가 작아 2단부터는 숫자를 읽을 수 없어서, '다시 그린 도안'은 이 모양을 따라 코 수가 맞게 새로 짰어요.</p></div>`;
  const now = cur >= 0 && cur < N ? `<div class="filet-now"><b>${cur + 1}단</b> · ${DOILY.rounds[cur].n}</div>` : cur >= N ? `<p class="cc-cap">모든 단을 다 떴어요!</p>` : "";
  return `<div class="cchart filet"><div class="filet-tools">${seg}${zoom}</div>${now}<div class="cchart-card filet-scroll" data-filet-scroll style="--fz:${filetUI.scale}">${doilySVG(cur < N ? cur : -1)}</div><p class="cc-cap">${cur >= 0 ? "초록 = 다 뜬 단 · 보라 띠 = 지금 단 · 흐림 = 아직이에요. " : ""}가운데 고리부터 바깥으로 떠요. 16구역이 똑같이 반복돼요. ┬ 한길긴 · 사선 2개 = 두길긴 · × 짧은 · ○ 사슬 · <b style="color:#3E7A6E">잎</b> 3코 모아뜨기 · <b style="color:#C98A2E">통통한 잎</b> 5코 팝콘 · <b style="color:#B0413E">빨강</b> 부채.</p></div>`;
}
document.addEventListener("click", e => {
  const v = e.target.closest("[data-dl-v]"); if (!v) return;
  dlUI.v = v.dataset.dlV;
  const inSheet = !$("sheet-pat").hidden, panel = inSheet && $("sheet-pat").querySelector(".sheet-panel"), py = panel ? panel.scrollTop : 0;
  if (inSheet) { renderDetail(); panel.scrollTop = py; } else { const y = scroller().scrollTop; renderCounter(); scroller().scrollTop = y; }
});
