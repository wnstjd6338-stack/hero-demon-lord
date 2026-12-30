// 아공간의 그림: 조각(조약돌, 광석), 블랙홀, 젓가락. 모두 도트로 찍습니다
import { FIRE, GOLD, HOLY, INK, METAL, ROCK } from './world.js';
export const VOID = [0x0a0616, 0x140d26, 0x1b1332, 0x5a2f9c, 0x9a5af0, 0xd8b0ff];
const cache = new Map();
/** 조각 하나의 도트: [x, y, 너비, 색] 묶음. 조약돌은 납작한 돌멩이, 광석은 뾰족한 결정 */
const PEBBLE = [['.333.', '33222', '32221', '.111.'], ['.33..', '3322.', '32221', '.2111'], ['..33.', '.3222', '32221', '1111.'], ['.3332', '32221', '.211.'], ['.33.', '3222', '2221', '.11.']];
const CRYSTAL = [['..4..', '.432.', '4432.', '44321', '43321', '.321.'], ['.4...', '432..', '4432.', '43324', '43321', '.3211'], ['...4.', '..432', '.4432', '44321', '43321', '.321.'], ['..4..', '.442.', '.432.', '44321', '43211', '.321.'], ['.4.4.', '43432', '44321', '43321', '.321.']];
function dotsOf(m, gold, seed) {
  const key = `${m}/${gold ? 1 : 0}/${seed}`; let u = cache.get(key); if (u) return u; const art = (m < 0 ? PEBBLE : CRYSTAL)[seed], ramp = m < 0 ? [INK, ROCK[2], ROCK[3], HOLY[0]] : gold ? GOLD : METAL[m], W = 9, H = art.length + 2, g = new Int32Array(W * H).fill(-1);
  art.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') g[(y + 1) * W + x + 1] = ramp[Math.min(ramp.length - 1, +c)]; }));
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : g[y * W + x]), o = Int32Array.from(g); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y * W + x] < 0 && (at(x - 1, y) >= 0 || at(x + 1, y) >= 0 || at(x, y - 1) >= 0 || at(x, y + 1) >= 0)) o[y * W + x] = INK;
  u = []; for (let y = 0; y < H; y++) for (let x = 0; x < W;) { const c = o[y * W + x]; if (c < 0) { x++; continue; } let e = x + 1; while (e < W && o[y * W + e] === c) e++; u.push(x - 3, y - (H >> 1), e - x, c); x = e; } cache.set(key, u); return u;
}
/** 조각을 찍습니다. k는 크기(빨려 들어갈 때 작아집니다) */
export function drawPiece(b, p, x, y, k = 1) { const u = dotsOf(p.m, p.gold, p.seed); x = Math.round(x); y = Math.round(y); if (k >= 0.95) { for (let i = 0; i < u.length; i += 4) b.rect(x + u[i], y + u[i + 1], u[i + 2], 1, u[i + 3]); return; } for (let i = 0; i < u.length; i += 4) { const a = Math.round(u[i] * k), e = Math.round((u[i] + u[i + 2]) * k); if (e > a) b.rect(x + a, y + Math.round(u[i + 1] * k), e - a, 1, u[i + 3]); } }
export const pieceColor = (p) => (p.m < 0 ? ROCK[3] : (p.gold ? GOLD : METAL[p.m])[3]);

/** 블랙홀. r은 크기, t는 시간 */
export function drawHole(b, x, y, r, t) {
  for (let q = 0; q < 3; q++) for (let j = 0; j < 15; j++) { const a = t * 2.2 + q * 2.094 - j * 0.24, R = r - 2 + j * 0.62, s = j < 5 ? 3 : j < 10 ? 2 : 1; b.rect(Math.round(x + Math.cos(a) * R * 1.12) - (s >> 1), Math.round(y + Math.sin(a) * R * 0.86) - (s >> 1), s, s, j < 2 ? FIRE[4] : j < 4 ? FIRE[2] : j < 8 ? VOID[4] : VOID[3]); }
  b.ellipse(x, y, r * 0.92, r * 0.74, 0, VOID[5]); b.ellipse(x, y, r * 0.84, r * 0.66, 0, VOID[3]); b.ellipse(x, y, r * 0.74, r * 0.57, 0, VOID[0]);
}
/** 신의 젓가락 한 짝. (x, y)는 끝, (hx, hy)는 손잡이 쪽. rank가 오를수록 금빛 마디가 늘고 보석빛이 돕니다 */
export function drawStick(b, x, y, hx, hy, rank, t) {
  const n = Math.ceil(Math.max(Math.abs(hx - x), Math.abs(hy - y))); if (n < 1) return; const band = 13 - Math.min(6, rank), gem = METAL[Math.min(METAL.length - 1, rank)], run = (t * 34) % (n + 24);
  for (const ink of [true, false]) for (let i = 0; i <= n; i++) { const u = i / n, X = Math.round(x + (hx - x) * u), Y = Math.round(y + (hy - y) * u), w = i > 10 ? 3 : 2; if (ink) { b.rect(X - 1, Y - 1, w + 2, 3, INK); continue; } const gold = i < 6 || i % band < 2, hot = Math.abs(i - run) < 2.5; b.rect(X, Y, w, 1, hot ? HOLY[3] : i < 3 ? GOLD[4] : gold ? GOLD[2] : i % band === 3 && i > 10 ? gem[2] : HOLY[1]); b.rect(X, Y, w - 1, 1, hot || i < 3 ? HOLY[3] : gold ? GOLD[3] : i % band === 3 && i > 10 ? gem[3] : HOLY[3]); }
}
/** 네 갈래로 뻗는 별빛 */
export function drawStar(b, x, y, r, c) { x = Math.round(x); y = Math.round(y); r = Math.round(r); if (r < 1) { b.rect(x, y, 1, 1, c); return; } b.rect(x - r, y, r * 2 + 1, 1, c); b.rect(x, y - r, 1, r * 2 + 1, c); if (r > 2) b.rect(x - 1, y - 1, 3, 3, c); }
