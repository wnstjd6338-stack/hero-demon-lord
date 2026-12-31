// 신성석 바위와 징의 그림. 바위는 모서리가 선 수정 덩어리로 빚어 한 장으로 구워 두고, 금이 가거나 조각이 떨어질 때만 다시 굽습니다.
import { hash2 } from './px.js';
import { FY0, GOLD, INK, METAL, WOOD } from './world.js';
import { STRIKE } from './god.js';
/** 신이 선 자리, 징의 머리, 징이 박힌 곳 */
export const GX = 43, BUTT = [GX + STRIKE[0], FY0 - STRIKE[1]], AXIS = [Math.sin(0.95), Math.cos(0.95)], DEEP = 18, ENTRY = [BUTT[0] + AXIS[0] * DEEP, BUTT[1] + AXIS[1] * DEEP];
export const RX = 77, RW = 148, RH = 100;                // 바위 그림의 왼쪽, 너비, 높이
const CX = 74, X0 = RW / 2;
/** 바위의 빛깔 [어두운, , , , 밝은]. 여덟 개마다 바뀝니다 */
export const TINTS = [
  [0x6c64a0, 0x9890c8, 0xc4bce8, 0xe8e2f8, 0xffffff], [0x3c6cac, 0x5c9cd4, 0x90c8f0, 0xc8ecfc, 0xffffff], [0x2c8078, 0x48b09c, 0x80dcbc, 0xc0f8dc, 0xffffff], [0x4c8c3c, 0x7cbc50, 0xb0e070, 0xe0f8b0, 0xffffff],
  [0xb07428, 0xe0a83c, 0xfcd468, 0xfff0ac, 0xffffff], [0xb84c50, 0xe87c70, 0xfcac98, 0xffdccc, 0xffffff], [0xa04088, 0xd068b4, 0xf09cd8, 0xfcd0f0, 0xffffff], [0x6838b4, 0x9460e0, 0xbc98fc, 0xe0d0ff, 0xffffff], [0x3848c8, 0x6078f4, 0x94b0ff, 0xd0e0ff, 0xfff8d0],
];
export const tintOf = (n) => TINTS[Math.floor((n - 1) / 8) % TINTS.length];
/** 금: 징이 박힌 곳에서 뻗는 꺾은선. 길이가 곧 나타나는 차례입니다 */
function veins(n) {
  const list = [], ex = ENTRY[0] - RX, ey = RH - (FY0 - ENTRY[1]), go = (x, y, a, len, born, w, dep) => {
    const p = [[x, y]]; let q = 0; for (let i = 0; q < len; i++) { const s = 5 + hash2(i, dep * 31 + Math.round(a * 50), n) * 8, b = a + (hash2(i + 7, dep * 17 + Math.round(a * 90), n) - 0.5) * 1.5; x += Math.cos(b) * s; y += Math.sin(b) * s; q += s; p.push([x, y]); if (dep < 1 + (q > 20 ? 0.5 : 0) && hash2(i + 3, dep + Math.round(x), n) < 0.32) go(x, y, a + (hash2(i, 5, n) < 0.5 ? -1 : 1) * (0.6 + hash2(i, 9, n) * 0.5), len * 0.4, born + (q / len) * 0.3, w * 0.6, dep + 1); }
    list.push({ p, born, w });
  };
  for (let i = 0; i < 6; i++) go(ex, ey, -1.45 + i * 0.4 + (hash2(i, 1, n) - 0.5) * 0.25, 70 + hash2(i, 2, n) * 60, [0.03, 0.55, 0.3, 0.12, 0.42, 0.2, 0.7][i], 1.6, 0);
  return list;
}
export function createRockArt() {
  let n = 0, key = '', cells = /** @type {any[]} */ ([]), own = new Int16Array(RW * RH), tone = new Uint8Array(RW * RH), cracks = /** @type {any[]} */ ([]); const px = new Uint32Array(RW * RH), solid = new Uint8Array(RW * RH);
  function shape(k) {                                      // 바위 하나를 새로 빚습니다
    n = k; key = ''; cells = []; const G = 17, ex = ENTRY[0] - RX, ey = RH - (FY0 - ENTRY[1]);
    for (let j = -1; j < RH / G + 1; j++) for (let i = -1; i < RW / G + 1; i++) cells.push([(i + 0.15 + hash2(i, j, n) * 0.7) * G, (j + 0.15 + hash2(i, j, n + 50) * 0.7) * G, hash2(i, j, n + 90)]);
    const edge = (a) => 1 - 0.13 * hash2(Math.floor(a * 3.1 + 20), 3, n) - 0.05 * Math.sin(a * 5 + n);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const i = y * RW + x, u = (x + 0.5 - X0) / CX, v = (RH - y) / (RH - 2), a = Math.atan2(v, u), r = (Math.abs(u) ** 2.5 + Math.abs(v) ** 2.5) ** (1 / 2.5); own[i] = -1; if (r > edge(a) + (y > RH - 14 ? 0.06 : 0)) continue;
      let b = 1e9, c = 1e9, q = 0; for (let m = 0; m < cells.length; m++) { const dx = (x - cells[m][0]) * 1.1, dy = y - cells[m][1], d = dx * dx + dy * dy; if (d < b) { c = b; b = d; q = m; } else if (d < c) c = d; }
      own[i] = q; const [sx, sy, h] = cells[q], g = Math.sqrt(c) - Math.sqrt(b), lit = -((x - sx) * 0.55 + (y - sy)) / 12, side = -(u * 0.55) + (v - 0.45) * 1.3;   // 왼쪽 위에서 비치는 빛
      let s = 1.75 + side * 1.15 + (h - 0.5) * 1.5 + (lit > 0.45 ? 0.75 : lit < -0.4 ? -0.55 : 0); if (g < 1.5) s += lit > 0 ? 1.3 : -0.9; tone[i] = Math.max(0, Math.min(4, Math.round(s)));
    }
    // 떨어져 나가는 차례: 징에서 먼 위쪽과 오른쪽부터. 징이 박힌 언저리는 끝까지 남습니다
    for (const c of cells) { const d = Math.hypot(c[0] - ex - 12, (c[1] - ey) * 1.1); c.far = d; } const far = Math.max(...cells.filter((c, q) => own.includes(q)).map((c) => c.far)); for (const c of cells) c.off = c.far < 46 ? 2 : 0.22 + 2.1 * (1 - (c.far - 46) / (far - 46)) + c[2] * 0.12;
    cracks = veins(n);
  }
  return {
    get px() { return px; },
    /** 진행 done(0~1)에 맞춰 굽습니다. 새로 떨어진 조각들의 자리를 돌려줍니다 */
    bake(k, done, b, extra) {
      if (k !== n) shape(k); const step = Math.floor(done * 24), id = `${step}/${extra.length}`, at = b.stamp(); if (id === key && this.at === at) return null; const was = this.gone ?? new Set(), fresh = key !== ''; key = id; this.at = at;
      const gone = new Set(cells.map((c, q) => (c.off < step / 24 ? q : -1)).filter((q) => q >= 0)), T = tintOf(n).map((c) => b.color(c)), K = b.color(INK), drop = []; if (fresh) for (const q of gone) if (!was.has(q) && own.includes(q)) drop.push([RX + cells[q][0], FY0 - RH + cells[q][1]]); this.gone = gone;
      for (let i = 0; i < RW * RH; i++) { solid[i] = own[i] >= 0 && !gone.has(own[i]) ? 1 : 0; px[i] = solid[i] ? T[tone[i]] : 0; }
      const has = (x, y) => x >= 0 && x < RW && y >= 0 && (y >= RH || solid[y * RW + x]);
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x; if (!solid[i]) continue; if (!has(x - 1, y) || !has(x + 1, y) || !has(x, y - 1)) px[i] = K; else if (!has(x - 2, y) || !has(x, y - 2)) px[i] = T[4]; else if (!has(x + 2, y)) px[i] = T[0]; }
      const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < RW && y < RH && solid[y * RW + x]) px[y * RW + x] = c; };
      const line = (p, w, k2) => { for (let i = 1; i < p.length; i++) { const u = Math.min(1, k2 * (p.length - 1) - (i - 1)); if (u <= 0) break; const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * u) || 1; for (let j = 0; j <= L; j++) { const x = x0 + (x1 - x0) * u * j / L, y = y0 + (y1 - y0) * u * j / L, r = w * (1 - 0.7 * (i - 1 + j / L) / p.length); dot(x + 1, y + 1 + r, T[4]); for (let q = 0; q <= r; q++) { dot(x, y + q, K); if (r > 1.4) dot(x + 1, y + q, K); } } } };
      for (const c of cracks) if (done > c.born) line(c.p, c.w + done * 0.8, Math.min(1, (done - c.born) * 3.2 + 0.25)); for (const c of extra) line(c, 2.6, 1);
      return drop;
    },
    /** 무너질 때: 지금 모습을 결대로 쪼갠 조각들. x, y는 가운데, r은 반지름 */
    shatter() {
      const list = new Map(); for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x; if (!solid[i]) continue; let p = list.get(own[i]); if (!p) list.set(own[i], (p = { x0: x, y0: y, x1: x, y1: y, id: own[i] })); p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x); p.y1 = y; }
      return [...list.values()].map((p) => { const w = p.x1 - p.x0 + 1, h = p.y1 - p.y0 + 1, a = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (p.y0 + y) * RW + p.x0 + x; if (solid[i] && own[i] === p.id) a[y * w + x] = px[i]; } return { w, h, a, x: RX + p.x0 + w / 2, y: FY0 - RH + p.y0 + h / 2 }; });
    },
    /** 큰 균열 하나: 징에서 바위 끝까지 */
    split() { const ex = ENTRY[0] - RX, ey = RH - (FY0 - ENTRY[1]), a = -1.25 + Math.random() * 1.5, p = [[ex, ey]]; let x = ex, y = ey; for (let i = 0; i < 14; i++) { const b = a + (Math.random() - 0.5) * 1.7, s = 7 + Math.random() * 8; x += Math.cos(b) * s; y += Math.sin(b) * s; p.push([x, y]); if (x > RW || y < 0 || y > RH) break; } return p; },
    /** 바위 겉의 아무 자리: 반짝임과 파편용 */
    spot() { for (let i = 0; i < 12; i++) { const x = Math.floor(Math.random() * RW), y = Math.floor(Math.random() * RH); if (solid[y * RW + x]) return [RX + x, FY0 - RH + y]; } return [RX + X0, FY0 - 40]; },
  };
}
/** 징: 신의 힘으로 박혀 있습니다. push만큼 깊이 밀려 들어갑니다 */
const SPIKES = [WOOD, METAL[1], METAL[2], METAL[3], METAL[4], METAL[5], METAL[6], [0x3a86c8, 0x4aa8ff, 0x9be8ff, 0xe4f8ff, 0xffffff]];
export const SPIKE_COLORS = SPIKES.flat();
export function drawChisel(b, tier, push, lift = 0) {
  const m = SPIKES[Math.min(7, tier)], hi = m[m.length - 1], [cu, cv] = AXIS, x0 = BUTT[0] + cu * push, y0 = BUTT[1] + cv * push - lift, L = lift > 0 ? 34 : DEEP - push, at = (x, y) => {
    const l = (x - x0) * cu + (y - y0) * cv, k = -(x - x0) * cv + (y - y0) * cu, a = Math.abs(k); if (l < 0 || l > L) return -1;
    if (l < 4) return a > 7 ? -1 : l < 1.4 ? hi : k < -1 ? m[m.length - 2] : m[1]; if (l < 6.4) return a > 4.6 ? -1 : tier > 1 ? GOLD[k < 0 ? 3 : 1] : m[0];
    const w = l > 22 ? 4.4 * (1 - (l - 22) / 13) : 4.4; return a > w ? -1 : k < -2 ? hi : k < 0.8 ? m[Math.max(1, m.length - 3)] : m[tier ? 1 : 0]; };
  const X0 = Math.floor(x0 - 9), Y0 = Math.floor(y0 - 9), W = 48, H = 42; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = X0 + i, y = Y0 + j; let c = at(x + 0.5, y + 0.5); if (c < 0) { if (at(x - 0.5, y + 0.5) >= 0 || at(x + 1.5, y + 0.5) >= 0 || at(x + 0.5, y - 0.5) >= 0 || at(x + 0.5, y + 1.5) >= 0) c = INK; else continue; } b.rect(x, y, 1, 1, c); }
}
