// 아공간의 그림: 조각(조약돌, 광석), 블랙홀, 젓가락. 모두 도트로 찍습니다
import { BLOOD, FIRE, GOLD, HOLY, INK, METAL, ROCK } from './world.js';
export const VOID = [0x0a0616, 0x140d26, 0x1b1332, 0x5a2f9c, 0x9a5af0, 0xd8b0ff];
const cache = new Map();
/** 조각 하나의 도트: [x, y, 너비, 색] 묶음 */
function dotsOf(m, gold, seed) {
  const key = `${m}/${gold ? 1 : 0}/${seed}`; let u = cache.get(key); if (u) return u;
  const S = 23, H = 11, g = new Int32Array(S * S).fill(-1), put = (x, y, c) => { x += H; y += H; if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }, stone = m < 0, r = stone ? 5 + (seed % 3) * 0.6 : 6.4, low = stone ? 0 : 3;
  for (let y = -9; y < 10; y++) for (let x = -10; x < 11; x++) { const a = Math.atan2(y - low, x), R = r * (1 + 0.13 * Math.sin(3 * a + seed * 1.7) + 0.08 * Math.sin(5 * a + seed)), d = Math.hypot(x, (y - low) * (stone ? 1.2 : 1.7)); if (d > R) continue; const l = -(x * 0.6 + (y - low) * 0.95) / r + ((x * 7 + y * 13 + seed * 5) % 11 === 0 ? -0.5 : 0); put(x, y, ROCK[l > 0.45 ? 3 : l > -0.25 ? 2 : 1]); }
  if (stone) { put(-1 + seed % 3, 1, ROCK[0]); put(seed % 3, 2, ROCK[0]); }
  else {
    const M = gold ? GOLD : METAL[m], n = M.length; for (const [x0, h, w, lean] of [[-5, 7, 2, -0.35], [5, 6, 2, 0.4], [0, 11, 3, (seed - 2) * 0.05]]) for (let j = 0; j < h; j++) { const k = j > h - 3 ? h - 1 - j : w - (j < 1 ? 1 : 0), cx = Math.round(x0 + lean * j), y = 4 - j; for (let i = -Math.min(k, w); i <= Math.min(k, w); i++) put(cx + i, y, i === -w + 1 && j > 1 ? M[n - 1] : i < 0 ? M[n - 2] : i === 0 ? M[n - 3] : M[Math.max(0, n - 4)]); }
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? -1 : g[y * S + x]), o = Int32Array.from(g); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (g[y * S + x] < 0 && (at(x - 1, y) >= 0 || at(x + 1, y) >= 0 || at(x, y - 1) >= 0 || at(x, y + 1) >= 0)) o[y * S + x] = INK;
  u = []; for (let y = 0; y < S; y++) for (let x = 0; x < S;) { const c = o[y * S + x]; if (c < 0) { x++; continue; } let e = x + 1; while (e < S && o[y * S + e] === c) e++; u.push(x - H, y - H, e - x, c); x = e; } cache.set(key, u); return u;
}
/** 조각을 찍습니다. k는 크기(빨려 들어갈 때 작아집니다) */
export function drawPiece(b, p, x, y, k = 1) { const u = dotsOf(p.m, p.gold, p.seed); x = Math.round(x); y = Math.round(y); if (k >= 0.95) { for (let i = 0; i < u.length; i += 4) b.rect(x + u[i], y + u[i + 1], u[i + 2], 1, u[i + 3]); return; } for (let i = 0; i < u.length; i += 4) { const a = Math.round(u[i] * k), e = Math.round((u[i] + u[i + 2]) * k); if (e > a) b.rect(x + a, y + Math.round(u[i + 1] * k), e - a, 1, u[i + 3]); } }
export const pieceColor = (p) => (p.m < 0 ? ROCK[3] : (p.gold ? GOLD : METAL[p.m])[3]);

/** 블랙홀. r은 크기, t는 시간 */
export function drawHole(b, x, y, r, t) {
  for (let q = 0; q < 3; q++) for (let j = 0; j < 15; j++) { const a = t * 2.2 + q * 2.094 - j * 0.24, R = r - 2 + j * 0.62, s = j < 5 ? 3 : j < 10 ? 2 : 1; b.rect(Math.round(x + Math.cos(a) * R * 1.12) - (s >> 1), Math.round(y + Math.sin(a) * R * 0.86) - (s >> 1), s, s, j < 2 ? FIRE[4] : j < 4 ? FIRE[2] : j < 8 ? VOID[4] : VOID[3]); }
  b.ellipse(x, y, r * 0.92, r * 0.74, 0, VOID[5]); b.ellipse(x, y, r * 0.84, r * 0.66, 0, VOID[3]); b.ellipse(x, y, r * 0.74, r * 0.57, 0, VOID[0]);
}
/** 젓가락 한 짝. (x, y)는 끝, (hx, hy)는 손잡이 쪽 */
export function drawStick(b, x, y, hx, hy) {
  const n = Math.ceil(Math.max(Math.abs(hx - x), Math.abs(hy - y))); if (n < 1) return;
  for (const ink of [true, false]) for (let i = 0; i <= n; i++) { const u = i / n, X = Math.round(x + (hx - x) * u), Y = Math.round(y + (hy - y) * u), w = i > 12 ? 3 : 2; if (ink) b.rect(X - 1, Y - 1, w + 2, 3, INK); else { b.rect(X, Y, w, 1, i < 9 ? GOLD[2] : BLOOD[i % 9 < 2 ? 2 : 1]); b.rect(X, Y, 1, 1, i < 9 ? GOLD[3] : BLOOD[2]); } }
}
