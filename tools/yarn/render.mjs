// 실 한 가닥의 3D 경로를 높이 버퍼에 그리고, 꼬임·섬유 결·그늘을 계산해요.
// 결과는 색 없는 음영(0~255), 투명도, 색 자리 번호예요. 색은 앱에서 입혀요 (js/yarn.js).
const hash = (a, b, c) => { let v = Math.imul(a * 73856093 ^ b * 19349663 ^ c * 83492791, 0x5bd1e995); v ^= v >>> 15; v = Math.imul(v, 0x5bd1e995); return (v ^ v >>> 13) >>> 0; };
export class Fabric {
  // w×h = 저장할 크기, m = 둘레 여유. tile이면 (nx, ny)칸마다 되풀이돼서 이어 붙일 수 있어요.
  constructor(w, h, { m = 90 } = {}) {
    this.ow = w; this.oh = h; this.m = m; this.w = w + 2 * m; this.h = h + 2 * m; const n = this.w * this.h;
    this.z = new Float32Array(n).fill(-1e3); for (const k of ["s", "l", "dx", "dy", "r"]) this[k] = new Float32Array(n); this.c = new Uint8Array(n); this.pid = new Uint16Array(n); this.sd = 1; this.id = 1;
  }
  key(a, b = 0, c = 0) { this.sd = hash(a + 50, b + 90, c + 7) % 2147483646 + 1; this.id = this.sd % 997; return this; }
  rnd() { this.sd = (this.sd * 16807) % 2147483647; return this.sd / 2147483647; }
  tube(P, r, col = 0, per = 0) {   // P: [x, y, z] 점들, per: 이 길이(점 개수)마다 꼬임이 딱 맞게 이어지도록
    const q = [], g = i => P[Math.max(0, Math.min(P.length - 1, i))], at = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / 1.1)); at.push(q.length);
      for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); q.push([f(0), f(1), f(2)]); }
    }
    q.push(P[P.length - 1]); at.push(q.length - 1);
    const S = [0]; for (let i = 1; i < q.length; i++) S.push(S[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1], q[i][2] - q[i - 1][2]));
    let k = 1; if (per && P.length > 2 * per) { const L = S[at[2 * per]] - S[at[per]], T = r * 3; k = Math.max(1, Math.round(L / T)) * T / L; }
    const s0 = Math.floor(this.rnd() * 60) * r * 3 * (per ? 1 : .37), id = this.id++;
    const M = this.m;
    for (let i = 0; i < q.length; i++) {
      const x = q[i][0] + M, y = q[i][1] + M, z = q[i][2], a = q[Math.max(0, i - 2)], b = q[Math.min(q.length - 1, i + 2)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      if (x < -r || y < -r || x > this.w + r || y > this.h + r) continue;
      const s = s0 + S[i] * k, R = r * (1 + .035 * Math.sin(s / (r * 3) * Math.PI * 2 / 3 * (per ? 3 : 1) + id * (per ? 0 : 1)));
      for (let py = Math.max(0, Math.ceil(y - R)); py <= Math.min(this.h - 1, y + R); py++) for (let px = Math.max(0, Math.ceil(x - R)); px <= Math.min(this.w - 1, x + R); px++) {
        const ex = px - x, ey = py - y, e = ex * ex + ey * ey; if (e > R * R) continue; const zz = z + Math.sqrt(R * R - e), n = py * this.w + px;
        if (zz > this.z[n]) { this.z[n] = zz; this.s[n] = s; this.l[n] = (-ex * dy + ey * dx) / R; this.dx[n] = dx; this.dy[n] = dy; this.c[n] = col; this.r[n] = r; this.pid[n] = id % 997; }
      }
    }
  }
  done({ ao = 1, hole = 14, shadow = .42 } = {}) {
    const { w, h } = this, n = w * h, zf = new Float32Array(n); let mn = 1e9; for (let i = 0; i < n; i++) if (this.z[i] > -900) mn = Math.min(mn, this.z[i]); for (let i = 0; i < n; i++) zf[i] = this.z[i] > -900 ? this.z[i] : mn - hole;
    const blur = (src, R) => { const t = new Float32Array(n), d = new Float32Array(n);
      for (let y = 0; y < h; y++) { let a = 0; for (let x = -R; x <= R; x++) a += src[y * w + Math.max(0, Math.min(w - 1, x))]; for (let x = 0; x < w; x++) { t[y * w + x] = a / (2 * R + 1); a += src[y * w + Math.min(w - 1, x + R + 1)] - src[y * w + Math.max(0, x - R)]; } }
      for (let x = 0; x < w; x++) { let a = 0; for (let y = -R; y <= R; y++) a += t[Math.max(0, Math.min(h - 1, y)) * w + x]; for (let y = 0; y < h; y++) { d[y * w + x] = a / (2 * R + 1); a += t[Math.min(h - 1, y + R + 1) * w + x] - t[Math.max(0, y - R) * w + x]; } } return d; };
    const b1 = blur(blur(zf, 5), 5), b2 = blur(blur(zf, 14), 14);
    const H = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    const N = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, m = u * u * (3 - 2 * u), k = v * v * (3 - 2 * v); return (H(i, j) * (1 - m) + H(i + 1, j) * m) * (1 - k) + (H(i, j + 1) * (1 - m) + H(i + 1, j + 1) * m) * k; };
    const sh = new Float32Array(n), al = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (this.z[i] < -900) { al[i] = 255 * Math.max(0, Math.min(shadow, (b1[i] - zf[i]) * .03)); continue; }
      const l = Math.max(-1, Math.min(1, this.l[i])), th = Math.asin(l), s = this.s[i], R = this.r[i], dx = this.dx[i], dy = this.dy[i], ph = s / (R * 3) + th / Math.PI * 1.15, fr = ph - Math.floor(ph), ply = Math.sin(fr * Math.PI), tilt = Math.cos(fr * Math.PI);
      const nl = l * .85 + tilt * .38, ns = tilt * .42, nx = nl * -dy + ns * dx, ny = nl * dx + ns * dy, nz = Math.sqrt(Math.max(.06, 1 - Math.min(.94, nx * nx + ny * ny)));
      const fib = N(fr * 13 + this.pid[i] * 7, s * .05 + th) - .5, fib2 = N(fr * 31, s * .12) - .5;
      let v = .40 + .62 * Math.max(0, nx * -.42 + ny * -.55 + nz * .72) + .05 * nz; v *= .70 + .30 * Math.sqrt(Math.max(0, ply)); v *= 1 + fib * .17 + fib2 * .12;
      const o = Math.max(0, Math.min(1, (b1[i] - zf[i]) * .045 + .05)) + Math.max(0, Math.min(.6, (b2[i] - zf[i]) * .022)); sh[i] = v * (1 - Math.min(.72, o * ao)); al[i] = 255;
    }
    const { ow, oh, m } = this, S = new Float32Array(ow * oh), A = Buffer.alloc(ow * oh), I = Buffer.alloc(ow * oh);
    for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) { const i = (y + m) * w + x + m, j = y * ow + x; S[j] = sh[i]; A[j] = al[i]; I[j] = this.c[i]; }
    this.key(3); for (let k = 0; k < ow * oh / 260; k++) {   // 잔털: 가장자리를 넘어가면 반대쪽에서 이어져요
      let x = this.rnd() * ow, y = this.rnd() * oh, a = this.rnd() * 6.3; if (A[(y | 0) * ow + (x | 0)] < 255) continue; const L = 4 + this.rnd() * 11, q = .10 + .14 * this.rnd();
      for (let t = 0; t < L; t++) { a += (this.rnd() - .5) * .35; x = (x + Math.cos(a) + ow) % ow; y = (y + Math.sin(a) + oh) % oh; const j = Math.min(oh - 1, y | 0) * ow + Math.min(ow - 1, x | 0); if (A[j] === 255) S[j] = S[j] * (1 - q) + 1.02 * q; } }
    const G = Buffer.alloc(ow * oh); for (let j = 0; j < G.length; j++) G[j] = Math.max(0, Math.min(255, S[j] * 200));
    return { w: ow, h: oh, G, A, I };
  }
}
