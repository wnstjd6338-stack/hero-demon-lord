// 지상의 대장간: 들판의 배경 위에 집을 올려 한 장으로 굽고(판), 대장장이와 불, 주괴는 매번 그립니다.
// 좌표는 대장간 방의 왼쪽 위에서부터, 땅은 GY. 굴뚝은 CHIM.x에 있어 룰렛 창(wheel.js)의 한가운데와 이어집니다
import { BRICK, CAVE, FIRE, GOLD, GY, HOLY, INK, IRON, METAL, STONE, WOOD } from './world.js';
export const PW = 240, PT = 28, PH = 150;                 // 판의 너비, 땅 위 하늘을 더 보여 줄 줄 수, 높이
export const CHIM = { x: 132, y: 9 }, ANVIL = 82, SMITH = 106;

/** 구운 배경 층을 x에서부터 한 장으로 모으고 집을 올립니다. 색은 0xRRGGBB */
export function makePlate(layers, x) {
  const p = new Int32Array(PW * PH).fill(-1), all = [...layers].sort((a, b) => b.z - a.z);
  for (const l of all) { const par = Array.isArray(l.parallax) ? l.parallax[0] : l.parallax, s = Math.max(0, Math.min(l.width - PW, Math.floor(x * par))); for (let j = 0; j < PH; j++) { const v = j - PT, row = (v < 0 ? -v & 1 : v) * l.width + s; for (let i = 0; i < PW; i++) { const q = row + i; if (l.albedo[q * 4 + 3] >= 128 || l.aux[q * 4]) p[j * PW + i] = l.albedo[q * 4] << 16 | l.albedo[q * 4 + 1] << 8 | l.albedo[q * 4 + 2]; } } }
  house({ rect(X, Y, w, h, c) { X = Math.round(X); Y = Math.round(Y) + PT; for (let j = Math.max(0, Y); j < Math.min(PH, Y + Math.round(h)); j++) for (let i = Math.max(0, X); i < Math.min(PW, X + Math.round(w)); i++) p[j * PW + i] = c; } });
  return p;
}
const box = (b, x, y, w, h, r, m = 2) => { b.rect(x - 1, y - 1, w + 2, h + 2, INK); b.rect(x, y, w, h, r[m]); b.rect(x, y, w, 1, r[m + 1]); b.rect(x, y, 1, h, r[m + 1]); b.rect(x + 1, y + h - 1, w - 1, 1, r[m - 1]); b.rect(x + w - 1, y + 1, 1, h - 1, r[m - 1]); };
const bricks = (b, x, y, w, h, m, shade = 0) => { b.rect(x - 1, y - 1, w + 2, h + 2, INK); for (let j = 0; j < h; j++) { const r = Math.floor((y + j) / 4), o = (r & 1) * 4; for (let i = 0; i < w; i++) { const u = x + i + o, k = (Math.floor(u / 8) * 7 + r * 5) % 6, line = (y + j) % 4 === 3 || u % 8 === 0; b.rect(x + i, y + j, 1, 1, BRICK[Math.max(0, (line ? m - 1 : k === 0 ? m + 1 : m) - (i > w * 0.72 ? 1 : 0) - shade)]); } } };
function house(b) {
  // 뒷벽과 바닥
  b.rect(64, 44, 146, GY - 44, INK); for (let j = 0; j < GY - 46; j++) { const y = 46 + j, r = Math.floor(y / 7), o = (r & 1) * 9; for (let x = 66; x < 208; x++) b.rect(x, y, 1, 1, y % 7 === 6 || (x + o) % 18 === 0 ? CAVE[0] : (Math.floor((x + o) / 18) * 5 + r * 3) % 7 === 0 ? CAVE[2] : CAVE[1]); }
  b.rect(60, GY - 3, 154, 3, INK); b.rect(61, GY - 2, 152, 2, STONE[1]); for (let x = 61; x < 213; x += 13) b.rect(x, GY - 2, 1, 2, STONE[0]);
  // 벽에 걸린 무기와 선반
  for (const [x, l] of [[172, 15], [182, 19], [192, 13]]) { b.rect(x - 1, 55, 5, l + 1, INK); b.rect(x + 1, 55 + l, 1, 2, INK); b.rect(x, 55, 1, l, IRON[5]); b.rect(x + 1, 55, 2, l, IRON[3]); b.rect(x - 3, 52, 9, 3, INK); b.rect(x - 2, 53, 7, 1, GOLD[2]); b.rect(x, 49, 3, 3, WOOD[1]); }
  b.rect(168, 48, 31, 1, WOOD[3]); box(b, 164, 77, 40, 3, WOOD, 2); b.rect(168, 81, 2, 12, WOOD[0]); b.rect(198, 81, 2, 12, WOOD[0]);
  // 화덕: 벽돌 몸, 쇠 테, 지붕으로 올라가는 목
  for (let j = 0; j < 14; j++) bricks(b, 114 + Math.round(-j * 0.5), 46 + j, 36 + j, 1, 1);
  bricks(b, 105, 60, 54, GY - 63, 2); b.rect(104, 64, 56, 4, INK); b.rect(105, 65, 54, 2, IRON[3]); b.rect(105, 65, 54, 1, IRON[5]); for (let x = 109; x < 158; x += 8) b.rect(x, 65, 1, 2, IRON[1]);
  for (let j = 0; j < 22; j++) { const w = Math.round(14 * Math.sqrt(Math.max(0, 1 - Math.max(0, (9 - j) / 9.5) ** 2))); b.rect(132 - w - 2, 71 + j, w * 2 + 4, 1, INK); b.rect(132 - w - 1, 71 + j, w * 2 + 2, 1, (j & 3) === 3 ? STONE[1] : STONE[3]); } for (let j = 0; j < 19; j++) { const w = Math.round(11 * Math.sqrt(Math.max(0, 1 - Math.max(0, (8 - j) / 8.5) ** 2))); b.rect(132 - w - 1, 74 + j, w * 2 + 2, 1, INK); b.rect(132 - w, 74 + j, w * 2, 1, 0x1c0a20); }
  // 지붕
  for (let j = 0; j < 20; j++) { const x0 = Math.round(74 - j * 0.9), w = Math.round(126 + j * 1.8), y = 27 + j, r = Math.floor(j / 4), l = j % 4; b.rect(x0 - 1, y, w + 2, 1, INK); for (let x = x0; x < x0 + w; x++) { const u = (x + (r & 1) * 5) % 10; b.rect(x, y, 1, 1, l === 3 || u === 0 ? BRICK[0] : l === 0 ? BRICK[2] : BRICK[1]); } } b.rect(74, 26, 126, 1, INK); b.rect(74, 27, 126, 1, BRICK[3]); b.rect(55, 47, 163, 2, INK); b.rect(56, 47, 161, 1, WOOD[2]);
  // 굴뚝
  bricks(b, CHIM.x - 11, CHIM.y + 4, 22, 25, 2); box(b, CHIM.x - 14, CHIM.y, 28, 4, STONE, 2); b.rect(CHIM.x - 9, CHIM.y, 18, 2, INK);
  // 기둥과 간판
  for (const x of [64, 204]) { box(b, x, 49, 5, GY - 51, WOOD, 2); b.rect(x + 2, 56, 1, 14, WOOD[1]); b.rect(x + 2, 76, 1, 9, WOOD[1]); }
  b.rect(46, 52, 19, 3, INK); b.rect(47, 53, 17, 1, WOOD[2]); b.rect(50, 55, 1, 3, INK); b.rect(60, 55, 1, 3, INK); box(b, 47, 58, 17, 13, WOOD, 2); b.rect(52, 60, 8, 4, INK); b.rect(53, 61, 6, 2, IRON[4]); b.rect(55, 64, 2, 5, INK); b.rect(55, 64, 1, 5, GOLD[3]);
  // 상자와 등불
  box(b, 217, GY - 12, 16, 11, WOOD, 2); b.rect(218, GY - 8, 14, 1, WOOD[1]); b.rect(219, GY - 11, 1, 9, WOOD[1]); b.rect(230, GY - 11, 1, 9, WOOD[1]); box(b, 220, GY - 22, 11, 8, WOOD, 2); b.rect(221, GY - 18, 9, 1, WOOD[1]);
  b.rect(74, 49, 1, 5, INK); b.rect(71, 54, 7, 8, INK); b.rect(72, 55, 5, 6, FIRE[3]); b.rect(73, 56, 3, 3, FIRE[4]);
}
// ---- 대장장이: 왼쪽을 봅니다 ----
const BODY = [
  '......kkkkkkkk......', '....kksssssssskk....', '...ksLLsssssssssk...', '..kssLssssssssssSk..', '..krrrrrrrrrrrrrrk..', '..kRRrrrrrrrrrrrrkkk', '..ksssssssssssSSSkrk', '..khhhssshhhssSSSkRk', '..ksesssseessSssSk.k', '.kksesssseesssSsSk..', '.kNnsssssssssssSSk..', '.kknhhhhhhsssshSk...', '..khhhhhhhhhhhhhk...', '..kHhhhhhhhhhhhhk...', '..kHHhhhhhhhhhhgk...', '...kHhhhhhhhhhgkk...',
];
const LOW = ['..kkkHhhhhhhhgktk...', '.ktTkkHhhhhhgkttsk..', '.ktTkakhhhhhkattssk.', '..kkkaaakhhkaaatksk.', '...kaaaaakkaaaatksk.', '...kbbbbbggbbbbbkk..', '...kaaaaaaaaaaAk....', '...kaaaaaaaaaaAk....', '...kAaaaaaaaaAAk....', '....kppkkkkkppk.....', '....kppk...kppk.....', '...kbbbk..kbbbk.....', '...kkkkk..kkkkk.....'];
const PAL = { k: INK, s: 0xf4c8a0, S: 0xd89a78, L: 0xffe6cc, r: 0xb83c50, R: 0xe05c60, h: 0xb85c30, H: 0xe08a48, g: 0x8a4028, e: INK, N: 0xf89c88, n: 0xe08070, t: 0x5d6fa5, T: 0x8fa6dc, a: 0x8a5644, A: 0x5c3638, b: 0x5c3638, p: 0x4b4668 }; PAL.G = GOLD[2];
/** arm: 망치 든 팔의 각도, bob: 몸의 들썩임, hold: 장비를 들어 올린 모습 */
export function drawSmith(b, x, y, arm, bob, blink, hold = false) {
  const X = x - 10, H = BODY.length, Y = y - H - LOW.length + 1; const put = (rows, y0) => rows.forEach((l, j) => { for (let i = 0; i < l.length;) { const ch = l[i]; if (ch === '.') { i++; continue; } let n = i + 1; while (n < l.length && l[n] === ch) n++; b.rect(X + i, y0 + j, n - i, 1, blink && ch === 'e' ? PAL.S : PAL[ch]); i = n; } });
  put(LOW, Y + H); put(BODY, Y + bob);
  // 앞팔: 어깨에서 손까지, 손에는 망치
  const sx = X + 4, sy = Y + H + 3 + Math.min(1, bob), co = -Math.cos(arm), si = -Math.sin(arm), L = 9, hx = sx + co * L, hy = sy + si * L, dot = (u, v, r, c) => b.rect(Math.round(u - r / 2), Math.round(v - r / 2), r, r, c);
  if (!hold) { const a2 = arm * 1.3, hc = -Math.cos(a2), hs = -Math.sin(a2); for (const ink of [1, 0]) { for (let i = -2; i < 13; i++) dot(hx + hc * i, hy + hs * i, ink ? 4 : 2, ink ? INK : WOOD[2]); for (let i = -5; i <= 5; i++) for (let k = 0; k < 6; k++) dot(hx + hc * (11 + k) - hs * i, hy + hs * (11 + k) + hc * i, ink ? 3 : 2, ink ? INK : i < -2 ? IRON[5] : i > 3 ? IRON[2] : IRON[4]); } }
  for (const ink of [1, 0]) { for (let i = 0; i <= L; i++) dot(sx + co * i, sy + si * i, ink ? 7 : 5, ink ? INK : i < 4 ? PAL.T : PAL.s); dot(hx, hy, ink ? 7 : 5, ink ? INK : PAL.s); }
}
/** 주괴 더미: n개까지 차곡차곡 */
export function drawIngots(b, X, m, n) { const c = METAL[m]; for (let i = 0; i < Math.min(9, n); i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, k = r ? i - (r === 1 ? 4 : 7) : i, x = X + r * 4 + k * 8, y = 76 - (r + 1) * 4; b.rect(x - 1, y - 1, 9, 5, INK); b.rect(x, y, 7, 3, c[2]); b.rect(x + 1, y, 5, 1, c[4]); b.rect(x + 5, y + 1, 2, 2, c[1]); } }
/** 화덕의 불. on은 0~1.4의 세기 */
export function drawFire(b, X, on, t) { for (let i = 0; i < 6; i++) { const a = Math.max(2, (6 + Math.sin(t * 9 + i * 2.1) * 3 + (i * 7) % 4) * on), x = X + CHIM.x - 8 + i * 3.2; b.tri(x - 3, 93, x + 3, 93, x + Math.sin(t * 7 + i) * 2, 93 - a * 1.4, FIRE[1]); b.tri(x - 2, 93, x + 2, 93, x, 93 - a * 0.8, FIRE[3]); } }
/** 굴뚝 연기: puff는 광물이 떨어진 뒤의 세기 */
export function drawSmoke(b, X, on, t, puff = 0) { const n = 3 + Math.round(puff * 5); for (let i = 0; i < n; i++) { const u = (t * (0.3 + puff * 0.4) + i / n) % 1, s = Math.round((u < 0.2 ? 2 : u < 0.7 ? 4 : 3) + puff * 3), x = Math.round(X + CHIM.x + Math.sin(u * 5 + i) * 3 + u * 9), y = Math.round(CHIM.y - 2 - u * (22 + puff * 14)); if (!on && !puff) continue; b.rect(x - (s >> 1), y - (s >> 1), s, s, u < 0.4 ? HOLY[2] : HOLY[1]); b.rect(x - (s >> 1), y - (s >> 1), Math.max(1, s - 2), 1, HOLY[3]); } }
export const SMITH_COLORS = Object.values(PAL);
