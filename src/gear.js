// 장비 도안: 등급마다 다른 모양을 식으로 그립니다. 아이콘, 대장간의 유도선, 용사가 입은 모습이 모두 이 도안을 씁니다.
// metal(x, y)은 두드려 만드는 쇠의 밝기(0~4), trim(x, y)은 나중에 붙는 장식의 색. 없으면 -1
import { INK, METAL, GOLD, WOOD, HOLY, IRON } from './world.js';
/** 등급마다의 보석 [어두운색, 바탕색] */
export const GEMS = [[0x2f8a52, 0x6fd68a], [0x3560b8, 0x62a4f4], [0x6a48b8, 0xb48af6], [0xb8602c, 0xffb04c], [0x1f9490, 0x66eee0], [0xb02c50, 0xff6484], [0x3a86c8, 0x9adcff]];
const CLOTH = [0x34437f, 0x4358a8, 0x6278cc, 0x8fa4e8], LEATHER = [0x4a2c30, 0x6c4236, 0x94604a, 0xb8825c];
const trimOf = (t) => (t === 0 ? LEATHER : t === 1 ? CLOTH : t === 5 ? [HOLY[0], HOLY[1], HOLY[2], 0xffffff] : [GOLD[0], GOLD[1], GOLD[2], GOLD[4]]);
const H = Math.hypot, A = Math.abs, disc = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 < r * r;
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const capsule = (x, y, ax, ay, bx, by, r0, r1) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return H(x - ax - dx * k, y - ay - dy * k) < r0 + (r1 - r0) * k; };
const gem = (x, y, cx, cy, r, t) => (!disc(x, y, cx, cy, r) ? -1 : disc(x, y, cx - r * 0.35, cy - r * 0.35, r * 0.42) ? 0xffffff : disc(x, y, cx - r * 0.2, cy - r * 0.2, r * 0.85) ? GEMS[t][1] : GEMS[t][0]);

// ---- 검: l은 자루 끝에서 칼끝으로, k는 날의 폭(음수가 위) ----
const LEN = [27, 26.6, 28, 29, 30, 31, 33], WID = [1.9, 2.4, 2.1, 2.3, 2.5, 2.8, 2.7];
const bladeW = (t, l) => { const L = LEN[t], u = (l - 10.6) / (L - 10.6), tip = Math.min(1, (L - l) / (t === 1 ? 3 : 4.6)), w = WID[t];
  const s = t === 2 ? 0.78 + 0.42 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.86) : t === 3 ? (u < 0.16 ? 1.45 - u * 3 : 0.96) : t === 4 ? 0.86 + 0.36 * (1 - ((l * 0.27) % 1)) : t === 5 ? (u < 0.2 ? 0.72 : 1.12 - u * 0.24) : t === 6 ? (u < 0.12 ? 1.5 - u * 4 : 1) : 1; return w * s * tip; };
export const sword = (t) => {
  const R = trimOf(t), gw = [3.4, 4.4, 5, 5.4, 5.6, 6.2, 7][t], bend = [0, 0, 0.05, 0.075, -0.05, 0.085, 0.1][t], gl = (k) => 10 + k * k * bend;
  return {
    metal(l, k) {
      const a = A(k); if (a < gw && A(l - gl(k)) < (t < 2 ? 0.95 : 1.15 - a * 0.06 + (t > 2 && a > gw - 1.6 ? 0.45 : 0))) return k < 0 ? 3 : 2;
      if (l < 10.4 || l > LEN[t]) return -1; const w = bladeW(t, l); if (a > w) return -1;
      if (t !== 0 && l > 12.5 && l < LEN[t] - 6 && a < 0.5) return t > 4 ? 4 : 1; return k < -w * 0.52 ? 4 : k < 0 ? 3 : k > w * 0.62 ? 1 : 2;
    },
    trim(l, k) {
      const g = t ? gem(l, k, 10, 0, t > 3 ? 1.75 : 1.4, t) : -1; if (g >= 0) return g;
      if (t === 6 && l > 13 && l < 27 && A(k) < 0.45) return 0x9adcff; if (t === 5 && l > 13.5 && l < 20 && A(k) < 0.45 && (l * 2 | 0) % 3) return GEMS[5][1];
      if (t > 1) { const p = gem(l, k, 2, 0, 1.75, t); if (p >= 0) return p; } else if (disc(l, k, 2.2, 0, 1.6)) return R[k < 0 ? 3 : 1];
      if (l > 3.2 && l < 9.2 && A(k) < 1.1) return (l + k * 0.7) % 2 < 0.9 ? R[1] : t < 2 ? R[2] : WOOD[1]; return -1;
    },
  };
};
// ---- 투구: 용사의 머리 그림과 같은 좌표(왼쪽을 보는 얼굴) ----
export const helm = (t) => {
  const R = trimOf(t), W = [0, 0, 0.72, 0.9, 1, 1.22][t] ?? 1, F = [HOLY[1], HOLY[2], 0xffffff];
  const feather = (x, y, bx, by, d) => { for (let i = 0; i < 3; i++) { const ex = bx + d * (4.6 + i * 1.5) * W, ey = by - (9.6 - i * 3.1) * W; if (capsule(x, y, bx + d * i * 0.4, by + i * 1.1, ex, ey, 1.35, 0.75)) return F[2 - i]; } return -1; };
  return {
    metal(x, y) {
      const dome = ((x - 17) / 11.8) ** 2 + ((y - 13.2) / 10.6) ** 2 < 1 && y < 13.4, back = t > 0 && x > 22 && x < 27.4 - Math.max(0, y - 16) * 0.5 && y >= 13 && y < (t > 2 ? 20 : 18), front = t > 2 && x > 5.6 && x < 8.2 && y >= 13 && y < 17.5 - (8.2 - x) * 0.4;
      if (!dome && !back && !front) return -1; if (back || front) return x < 24 ? 3 : 1;
      if (t > 0 && A(x - 17 - (y - 13) * 0.05) < 0.8) return 4; if (t > 0 && x > 17.8 && x < 18.9) return 1; if (t > 3 && (x < 14 || x > 20) && A(H(x - 17, y - 13.2) - 7.4) < 0.5) return 1;
      return disc(x, y, 12.4, 7.6, 2.6) ? 4 : x < 19 ? 3 : x < 25 ? 2 : 1;
    },
    trim(x, y) {
      if (t > 1) { const g = gem(x, y, 14.6, 12, t > 3 ? 2.1 : 1.7, t); if (g >= 0) return g; const f = feather(x, y, 23.4, 12.4, 1); if (f >= 0) return f; if (t > 3) { const q = feather(x, y, 9.2, 12.2, -0.75); if (q >= 0 && x < 9.6) return q; } }
      const inside = ((x - 17) / 12.2) ** 2 + ((y - 13.2) / 11) ** 2 < 1; if (y > 11 && y < 13.4 && inside) return y < 12 ? R[3] : R[(x * 1 | 0) % 4 === 0 && t < 2 ? 3 : 1];
      if (t > 3) for (const [cx, h] of [[9.4, 3], [14.6, 5], [19.8, 3.6]]) if (y <= 11 && y > 11 - h && A(x - cx) < (y - 11 + h) * 0.42) return y < 11 - h * 0.45 ? R[3] : R[2]; return -1;
    },
  };
};
// ---- 갑옷: 24칸 정면 ----
export const armor = (t) => {
  const R = trimOf(t), px = 5 - t * 0.16, rx = 2.9 + t * 0.34, ry = 3 + t * 0.22, body = [[12, 5.4], [9.8, 4.8], [8.2, 2.2], [5.4, 2.4], [4, 6], [4.4, 12.5], [5.6, 16], [t > 1 ? 4 : 5.6, 20.5], [8.6, 22.6], [12, t > 2 ? 23.6 : 22.4], [12.1, 5.4]];
  const paul = (u, y) => t > 0 && (((u - px) / rx) ** 2 + ((y - 5.6) / ry) ** 2 < 1 && y < 8.6 || (t > 2 && inPoly([[px + 1.6, 4.4], [px - rx + 0.4, 6.6], [px - rx - (t > 4 ? 0.8 : 0.2), 0.2 + (t === 3 ? 1.4 : 0)]], u, y)));
  return {
    metal(x, y) {
      const u = x > 12 ? 24 - x : x; if (paul(u, y)) return y > 6.6 && y < 7.5 ? 1 : y < 4.4 && x < 12 ? 4 : x < 12 ? 3 : 2; if (!inPoly(body, u, y)) return -1;
      if (y > 16 && y < 17) return 1; if (y > 17) return A(u - 8.2) < 0.45 ? 1 : x < 12 ? 3 : 2; if (t > 1 && A(y - 12 - (12 - u) * 0.34) < 0.5) return 1; if (A(x - 12) < 0.5) return 1;
      return x < 12 && x - y > 0.2 && x - y < 2.2 ? 4 : x < 12 ? 3 : 2;
    },
    trim(x, y) {
      const u = x > 12 ? 24 - x : x, on = inPoly(body, u, y) && !paul(u, y);
      if (t > 1) { const g = gem(x, y, 12, 9.2, t > 3 ? 2.2 : 1.8, t); if (g >= 0) return g; }
      if (t > 3 && on && (disc(x, y, 12, 9.2, 3.1) || (A(y - 9.2 + (12 - u) * 0.42) < 0.7 && u > 5.6))) return R[y < 9 ? 3 : 1];
      if (t === 0 && on && A(x - y - 1.5) < 0.95) return R[2]; if (t === 1 && on && A(x - 12) < 1.6 && y < 15.4) return R[A(x - 12) < 0.8 ? 2 : 1];
      if (on && y > 14.6 && y < 16.6) return A(x - 12) < 1.4 ? (t < 2 ? IRON[4] : R[3]) : R[y < 15.4 ? 2 : 1];
      if (t > 1 && u > 7.6 && y < 6.4 + (12 - u) * -0.05 && on && !inPoly(body, u + 0.1, y - 1.2)) return R[3]; if (t > 2 && paul(u, y) && !paul(u, y + 1.1) && y > 5) return R[2]; return -1;
    },
  };
};
// ---- 부적: 24칸 정면. 동전, 방패, 초승달, 물방울, 별, 태양 ----
export const charm = (t) => {
  const cy = 14.4, gx = t === 2 ? 15 : 12, gr = [2.9, 2.6, 2.5, 2.7, 2.6, 3][t], shape = (x, y) => { const dx = x - 12, dy = y - cy, r = H(dx, dy), a = Math.atan2(dy, dx);
    if (t === 0) return r < 7.4; if (t === 1) return A(dx) < 6.4 && dy > -7.2 && dy < 7.8 - dx * dx * 0.17 ; if (t === 2) return r < 8.4 && !disc(x, y, 16, 14.2, 6.3); if (t === 3) return A(dx) / 6.4 + A(dy) / 8.8 < 1;
    if (t === 4) { const s = A((((a + Math.PI / 2) / (Math.PI * 2 / 5) % 1) + 1.5) % 1 - 0.5) * 2; return r < 4.6 + (1 - s) * 4.6 - (1 - s) * s * 2; } const s = A((((a + Math.PI / 2) / (Math.PI / 4) % 1) + 1.5) % 1 - 0.5) * 2; return r < 5.9 || r < 9.2 - s * 5; };
  return {
    metal(x, y) { const q = H(x - 12, y - 4.4); if (q < 2.5 && q > 1) return x < 12 ? 4 : 2; if (!shape(x, y)) return -1; const r = H(x - gx, y - cy); return r > gr + 0.6 && r < gr + 1.5 ? 1 : x + y < 24.6 ? (x + y < 21 ? 4 : 3) : 2; },
    trim(x, y) { const g = gem(x, y, gx, cy, gr, t); if (g >= 0) return g; const R = trimOf(t), c = x > 12 ? 24 - x : x; if (y < 4 && A(y - 3.2 + (12 - c) * 0.42) < 0.62 && c < 11) return R[(c * 1 | 0) % 2 ? 3 : 1]; return -1; },
  };
};
const MAKE = { sword, helm, armor, charm }, cut = (slot, t) => (slot === 'sword' ? t : Math.min(5, t));
const R2 = Math.SQRT1_2;
/** 아이콘 칸(24x24)에서 도안 좌표로 */
const VIEW = { sword: (x, y) => [((x - 0.6) + (23.4 - y)) * R2, ((x - 0.6) - (23.4 - y)) * R2], helm: (x, y) => [4.4 + x * 1.1, -1.6 + y * 1.1], armor: (x, y) => [x, y], charm: (x, y) => [x, y] };
const icons = new Map();
/** 외곽선까지 두른 24x24 도트. ramp를 주면 쇠의 색을 바꾸고 장식은 뺍니다 */
export function gearDots(slot, tier, ramp = null) {
  const t = cut(slot, Math.max(0, tier)), key = `${slot}${tier}${ramp ? ramp.join() : ''}`; const old = icons.get(key); if (old) return old;
  const g = MAKE[slot](t), V = VIEW[slot], m = ramp ?? METAL[t], N = 24, px = new Int32Array(N * N).fill(-1);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [u, v] = V(x + 0.5, y + 0.5), c = ramp ? -1 : g.trim(u, v), k = c < 0 ? g.metal(u, v) : 0; px[y * N + x] = c >= 0 ? c : k >= 0 ? m[Math.min(m.length - 1, k)] : -1; }
  const o = px.slice(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (px[i] < 0 && ((x && px[i - 1] >= 0) || (x < N - 1 && px[i + 1] >= 0) || (y && px[i - N] >= 0) || (y < N - 1 && px[i + N] >= 0))) o[i] = INK; }
  if (icons.size > 90) icons.clear(); icons.set(key, o); return o;
}
/** 대장간 판(120x76)에 놓을 모양 */
export function forgeShape(slot, tier) {
  const t = cut(slot, tier), g = MAKE[slot](t), K = slot === 'sword' ? 3.42 : slot === 'helm' ? 3.3 : 3.05, V = slot === 'sword' ? (x, y) => [(x - 2) / K, (y - 38) / K] : slot === 'helm' ? (x, y) => [(x - 60) / K + 17, (y - 41) / K + 11] : (x, y) => [(x - 60) / K + 12, (y - 1.5) / K];
  return { at: slot === 'sword' ? [66, 38] : slot === 'helm' ? [52, 28] : slot === 'armor' ? [60, 34] : [60, 62], has: (x, y) => { const [u, v] = V(x + 0.5, y + 0.5); return g.metal(u, v) >= 0; }, tone: (x, y) => { const [u, v] = V(x + 0.5, y + 0.5); return Math.max(0, g.metal(u, v)); }, trim: (x, y) => { const [u, v] = V(x + 0.5, y + 0.5); return g.trim(u, v); } };
}

/** 용사가 입은 모습의 부위들. 좌표는 용사 원본 그림의 칸 */
const part = (x, y, w, h, at) => { const px = new Int32Array(w * h).fill(-1); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px[j * w + i] = at(x + i + 0.5, y + j + 0.5, i, j);
  let a = w, b = h, c = 0, d = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (px[j * w + i] >= 0) { a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i + 1); d = Math.max(d, j + 1); }   // 빈 테두리는 잘라 냅니다
  const W = c - a, q = new Int32Array(W * (d - b)); for (let j = b; j < d; j++) for (let i = a; i < c; i++) q[(j - b) * W + i - a] = px[j * w + i]; return { x: x + a, y: y + b, w: W, h: d - b, px: q }; };
export function wornHelm(t) { const g = helm(t), m = METAL[t]; return part(1, 0, 33, 22, (x, y) => { const c = g.trim(x, y); if (c >= 0) return c; const k = g.metal(x, y); return k < 0 ? -1 : m[k]; }); }
/** 갑옷: 몸통과 장화의 흰 쇠를 갑옷의 쇠로 바꾸고, 어깨와 망토를 더합니다 */
export function wornArmor(t, BODY, BOOT, HC) {
  const m = METAL[t], R = trimOf(t), K = { W: m[3], w: m[2], v: m[1] }, of = (s, f) => part(s.x, s.y, s.w, s.h, (x, y, i, j) => { const ch = s.rows[j][i]; return !ch || ch === ' ' ? -1 : f(ch, i, j) ?? HC[ch]; });
  const body = of(BODY, (ch, i, j) => (j === 5 ? (ch === 'P' ? R[1] : R[3]) : j < 5 ? (j === 3 && i === 3 && t > 1 ? GEMS[t][1] : ch === 'P' ? R[1] : K[ch]) : t > 1 && j < 9 && (i < 2 || i > 4) ? m[i < 2 ? 3 : 1] : j === 9 && t > 0 && ch !== ' ' ? R[2] : undefined));
  const boot = of(BOOT, (ch) => K[ch]), rr = 1.7 + t * 0.24, pad = (cx, cy, dim) => part(Math.floor(cx - 5), Math.floor(cy - 6), 11, 11, (x, y) => { const d = H(x - cx, (y - cy) * 1.05); if (t > 2 && !dim && inPoly([[cx - 1.6, cy - 1], [cx + 1, cy - 1.6], [cx - 2.6, cy - 3.2 - t * 0.35]], x, y)) return R[3]; if (d > rr) return -1; return t > 1 && y - cy > rr - 1.1 ? R[2] : x - cx + (y - cy) < -0.9 ? m[dim ? 3 : 4] : x - cx + (y - cy) < 1.2 ? m[dim ? 2 : 3] : m[1]; });
  const G = GEMS[t], cape = t < 3 ? null : part(19, 23, 18, 14, (x, y, i, j) => (i > 5 + j * 0.92 || i < j * 0.12 ? -1 : j === 13 || i > 4 + j * 0.92 || (j > 11 && i % 3 === 0) ? R[2] : i % 3 === 2 ? G[0] : G[1]));
  return { body, boot, near: pad(12.4, 25, false), far: pad(21, 25, true), cape };
}
/** 용사 손의 검: 도안을 손 크기에 맞춰 줄입니다. l은 손에서 칼끝으로 */
export function wornSword(t) { const g = sword(t), m = METAL[t], len = 13 + t * 0.85, half = 2.15 + t * 0.15, KL = (LEN[t] - 9) / len, KW = WID[t] / half; const reach = 6, F = 4, NL = Math.ceil((len + 1) * F), NK = reach * 2 * F, tab = new Int32Array(NL * NK), dot = (l, k) => { const u = 9 + l * KL, v = -k * KW, c = l < 0.2 ? -1 : g.trim(u, v); if (c >= 0) return c; if (l < 0.2) return -1; const q = g.metal(u, v); return q < 0 ? -1 : m[q]; };
  for (let i = 0; i < NL; i++) for (let j = 0; j < NK; j++) tab[i * NK + j] = dot((i + 0.5) / F, (j + 0.5) / F - reach);   // 매 프레임 식을 풀지 않게 미리 적어 둡니다
  return { len, reach, at(l, k) { const i = Math.floor(l * F), j = Math.floor((k + reach) * F); return i < 0 || j < 0 || i >= NL || j >= NK ? -1 : tab[i * NK + j]; } }; }
export const ribbonOf = (t) => ({ B: GEMS[t][1], D: GEMS[t][0] });
