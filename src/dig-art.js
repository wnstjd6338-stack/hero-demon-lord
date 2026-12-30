// 천벌 채굴의 그림: 땅의 도트, 번개와 빛기둥, 운석, 드워프
import { FIRE, GOLD, HOLY, INK, IRON, METAL, STONE, WOOD } from './world.js';
import { GW, GH, HOLE, OX, OY } from './dig.js';
/** 지층의 흙빛: 어두운 색부터. 새 광석이 열릴수록 다른 땅이 나옵니다 */
export const SOIL = [[0x4a2c34, 0x6a4038, 0x7e5040, 0x94644a, 0xb88860], [0x40303a, 0x5a4448, 0x6e5654, 0x856c62, 0xae947e], [0x2c3448, 0x3e4a60, 0x4e5e74, 0x64768a, 0x8ca0ae], [0x1f3a44, 0x2c5258, 0x3a686a, 0x4e807c, 0x7caaa0], [0x36264e, 0x4c366c, 0x604886, 0x785ea0, 0xa48cc6], [0x4a1e2c, 0x6c2c34, 0x88403c, 0xa65a48, 0xd28c66]];
/** 번개와 전류의 빛 */
export const VOLT = [0x4aa8ff, 0x9be8ff, 0xffffff];
const ROCKY = [0x34304a, 0x504c68, 0x646080, 0x7c7898, 0xa8a4c0];
const DEEP = GH + 26, img = new Uint32Array(GW * DEEP); let lutKey = -1, lut = /** @type {any} */ (null);
/** 땅을 찍습니다. t는 반짝임에 씁니다 */
export function drawGround(b, F, X, soil, t) {
  if (lutKey !== soil || lut.stamp !== b.stamp()) { const c = (r) => r.map((v) => b.color(v)); lutKey = soil; lut = { stamp: b.stamp(), ink: b.color(INK), white: b.color(0xffffff), dirt: c(SOIL[soil]), stone: c(ROCKY), gold: c(GOLD), fire: c(FIRE), volt: c(VOLT), ore: METAL.map((m) => c(m)) }; }
  const { kind, tone, seen, hurt, heat, volt, clock } = F, w = Math.floor(t * 40) % 420, at = (r, i) => r[Math.max(0, Math.min(r.length - 1, i))];
  for (let y = 0, i = 0; y < GH; y++) for (let x = 0; x < GW; x++, i++) {
    const k = kind[i]; if (!k) { img[i] = 0; continue; } const m = (k & 15) - 3, shine = Math.abs(x + y - w) < 2, tw = tone[i], hot = heat[i] - clock, amp = clock - volt[i]; if (m >= 0 && amp >= 0 && amp < 0.26 && volt[i]) { img[i] = lut.volt[amp < 0.05 ? 2 : amp < 0.13 ? 1 + ((x * 3 + y * 5) & 1) : (x * 7 + y * 3) % 5 < 3 ? 0 : 1]; continue; } if (hot > 0) { img[i] = hot > 0.4 ? lut.white : lut.fire[hot > 0.26 ? 4 : hot > 0.14 ? 3 : 1]; continue; }
    if (m >= 0 && seen[i]) { const r = k & 16 ? lut.gold : lut.ore[m]; img[i] = shine && tw > 1 ? lut.white : at(r, y && !kind[i - GW] ? 4 : tw > 2 ? 4 : tw > 0 ? 3 : 2); continue; }

    const r = k === 2 ? lut.stone : lut.dirt; if (m >= 0 && shine && (x * 7 + y * 13) % 11 === 0) { img[i] = at(lut.dirt, 4); continue; }   // 숨은 광맥은 가끔 반짝입니다
    const up = y && !kind[i - GW], dn = y < GH - 1 && !kind[i + GW], lf = x && !kind[i - 1], rt = x < GW - 1 && !kind[i + 1];
    img[i] = dn || rt ? lut.ink : up || lf ? r[4] : hurt[i] > 0.55 && (x * 5 + y * 3) % 4 < 2 ? r[0] : k === 2 ? (x && kind[i - 1] !== 2 || y && kind[i - GW] !== 2 ? r[4] : x < GW - 1 && kind[i + 1] !== 2 || y < GH - 1 && kind[i + GW] !== 2 ? r[0] : r[1 + (tw > 1 ? 1 : 0)]) : r[1 + (tw > 2 ? 2 : tw > 0 ? 1 : 0)];
  }
  img.fill(0, GW * GH);   // 날아가는 알갱이는 땅 위에, 아래 돌바닥까지
  const many = F.grains > 1500; for (let i = 0; i < F.grains; i++) { const x = Math.round(F.gx[i]), y = Math.round(F.gy[i]), k = F.gk[i]; if (x < 0 || y < 0 || x >= GW || y >= DEEP) continue; const m = (k & 15) - 3; if (m >= 0 && F.gt[i] > 0.15) { const dx = x - HOLE.x, dy = y - HOLE.y, l = Math.sqrt(dx * dx + dy * dy) || 1, r = k & 16 ? lut.gold : lut.ore[m]; for (let q = many ? 1 : k & 16 ? 4 : 2; q > 0; q--) { const X2 = Math.round(x + dx / l * q), Y2 = Math.round(y + dy / l * q); if (X2 >= 0 && X2 < GW && Y2 >= 0 && Y2 < DEEP) img[Y2 * GW + X2] = at(r, q > 1 ? 1 : 2); } }   // 광석은 꼬리를 끕니다
    img[y * GW + x] = m >= 0 ? at(k & 16 ? lut.gold : lut.ore[m], 3 + (i & 1)) : at(k === 2 ? lut.stone : lut.dirt, 3 + (i & 1)); }
  b.image(img, GW, DEEP, X + OX, OY);
}
const HW = 95, HH = 47, hole = new Uint32Array(HW * HH), DISK = [METAL[4][1], METAL[4][2], METAL[4][3], GOLD[2], GOLD[3], GOLD[4], HOLY[3]];
/** 블랙홀: 검은 구슬을 빛의 고리가 비스듬히 감고 돕니다. puff는 광석을 삼킬 때 부푸는 정도 */
export function drawHole(b, fx, X, t, puff, lv, skip) {
  const cx = X + OX + HOLE.x, cy = OY + HOLE.y, R = HOLE.r + lv * 0.5 + puff * 2, A = R * 2.6, B = R * 0.95, ink = b.color(INK), black = b.color(0x05030a), c = DISK.map((v) => b.color(v)), far = (R + 3.6) ** 2; if (!skip) { hole.fill(0);
  for (let j = 0, i = 0; j < HH; j++) for (let k = 0; k < HW; k++, i++) {
    const x = k - 47, y = j - 23, dd = x * x + y * y, u = x / A, v = (y - x * 0.12) / B, qq = u * u + v * v; if (dd > far && qq > 1.26) continue; const d = Math.sqrt(dd), q = Math.sqrt(qq), front = y - x * 0.12 > 0;
    if (q > 0.5 && q <= 1 && (front || d > R)) { const w = Math.sin(Math.atan2(y / B, x / A) * 3 + q * 13 + t * 7), h = Math.max(0, Math.min(6, Math.floor((1 - q) * 11 + w * 1.3 + 0.6))); hole[i] = c[h]; }
    else if (d <= R) hole[i] = black; else if (d <= R + 1.2) hole[i] = c[6]; else if (d <= R + 2.4) hole[i] = c[y < 0 ? 4 : 3];
    else if (d <= R + 3.6 || q <= 1.12) hole[i] = ink;
  } }
  b.image(hole, HW, HH, cx - 47, cy - 23); for (let i = 0; i < 3; i++) fx.ring(cx, cy, R * (3.4 - i * 0.6) + puff * 5, R * (2.2 - i * 0.6), 0xa884e0, 0.06 + puff * 0.06, 0.62);
}
/** 땅에 묻힌 커다란 원석. 맞을 때마다 떨리고 금이 갑니다 */
export function drawGem(b, fx, X, g, m, t) {
  const j = g.t < 0.18 ? Math.round(Math.sin(g.t * 90) * 2) : 0, x = Math.round(X + OX + g.x) + j, y = Math.round(OY + g.y), c = METAL[m], hit = g.t < 0.07, P = (p, v) => b.poly(p.map((q, i) => q + (i & 1 ? y : x)), hit ? 0xffffff : v), n = g.max - g.hp;
  b.poly([-10, -2, -5, -10, 6, -10, 11, -2, 6, 8, 0, 11, -6, 8].map((q, i) => q + (i & 1 ? y : x)), INK);
  P([-8, -2, -4, -8, 5, -8, 9, -2, 5, 6, 0, 9, -5, 6], c[2]); P([-8, -2, -4, -8, -2, -2, 0, 9, -5, 6], c[3]); P([-4, -8, 5, -8, 3, -2, -2, -2], c[4]); P([3, -2, 9, -2, 5, 6, 0, 9], c[1]);
  for (let i = 0; i < Math.min(7, n); i++) { const a = i * 2.4 + 0.6; let px = x + Math.cos(a) * 2, py = y + Math.sin(a) * 2; for (let q = 0; q < 6; q++) { b.rect(Math.round(px), Math.round(py), 1, 1, INK); px += Math.cos(a + (q % 2 ? 0.8 : -0.8)); py += Math.sin(a + (q % 2 ? 0.8 : -0.8)); } }
  const s = (t * 0.8) % 1; if (s < 0.35) drawStar(b, x - 3, y - 6, Math.sin(s / 0.35 * Math.PI) * 4, 0xffffff); fx.ring(x, y, 13 + Math.sin(t * 4) * 1.5, 2, c[4], 0.35); if (n) fx.ring(x, y, 17, 3, 0xffc84a, 0.12 + n / g.max * 0.4);
}
export const oreColor = (m, gold) => (gold ? GOLD : METAL[m])[3];

const BODY = ['..44433..', '.4433322.', '.3333332.', '.hsssshh.', '.hsesesh.', '.aaanaaa.', '.baaaaab.', 'tbaaaaabt', '.tbaaabt.'], LEGS = [['.kk..kk..'], ['..kk.kk..']];
const COAT = [WOOD, METAL[4], METAL[1], FIRE, METAL[3], HOLY, GOLD, METAL[2]], BEARD = [[0xb83c38, 0xec6c3c], [0xd0903c, 0xf4bc50], [0x8c84b4, 0xe8e2f2], [0x5c3638, 0x8a5644]];
/** 드워프. (x, y)는 몸 가운데, swing은 곡괭이를 휘두른 뒤의 시간 */
export function drawDwarf(b, x, y, face, id, walk, swing, t) {
  x = Math.round(x); y = Math.round(y) - 5; const c = COAT[id % 8], h = BEARD[id % 4], step = walk && Math.floor(t * 9 + id) % 2 ? 1 : 0, rows = [...BODY, ...LEGS[step]], P = { h: h[0], a: h[1], b: h[0], n: 0xf89c88, s: 0xf4c8a0, e: INK, t: c[2], k: WOOD[0], 2: IRON[1], 3: IRON[2], 4: IRON[4] }, F = (i, w = 1) => (face > 0 ? x - 4 + i : x + 5 - i - w), Y = y - step;
  for (const ink of [true, false]) rows.forEach((l, j) => { for (let i = 0; i < 9;) { const ch = l[i]; if (ch === '.') { i++; continue; } let n = i + 1; while (n < 9 && (ink ? l[n] !== '.' : l[n] === ch)) n++; if (ink) b.rect(F(i, n - i) - 1, Y + j - 1, n - i + 2, 3, INK); else b.rect(F(i, n - i), Y + j, n - i, 1, P[ch]); i = n; } });
  const u = Math.min(1, swing / 0.24), a = u < 0.35 ? -1.9 + u / 0.35 * 2.3 : 0.4 - (u - 0.35) / 0.65 * 1.5, px = x + face * 3, py = Y + 7, co = Math.cos(a) * face, si = Math.sin(a);   // 곡괭이
  for (const ink of [true, false]) { for (let i = 0; i < 8; i++) { const X = Math.round(px + co * i), Z = Math.round(py + si * i); if (ink) b.rect(X - 1, Z - 1, 3, 3, INK); else b.rect(X, Z, 1, 1, WOOD[3]); } for (let i = -4; i <= 4; i++) { const r = 8 - Math.abs(i) * 0.3, X = Math.round(px + co * r - Math.sin(a) * i * face), Z = Math.round(py + si * r + Math.cos(a) * i); if (ink) b.rect(X - 1, Z - 1, 3, 3, INK); else b.rect(X, Z, 1, 1, Math.abs(i) > 2 ? IRON[5] : IRON[3]); } }
}
/** 꺾이며 내려가는 번개 */
export function drawBolt(fx, x0, y0, x1, y1, seed, a, w = 1, lean = false, c = VOLT[0], c2 = 0xe4f8ff) {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9)); let px = x0, py = y0; for (let i = 1; i <= n; i++) { const u = i / n, r = i < n ? Math.sin(seed * 9.7 + i * 12.9) * 6.5 : 0, x = x0 + (x1 - x0) * u + r, y = y0 + (y1 - y0) * u + r * 0.4; if (!lean) fx.band(px, py, x, y, 5 * w, 5 * w, c, a * 0.45); fx.band(px, py, x, y, 1.6 * w, 1.6 * w, c2, a); px = x; py = y; }
}
/** 불타며 떨어지는 운석 */
export function drawMeteor(b, fx, x, y, r, side, t, lean) {
  for (let i = lean ? 3 : 6, n = i; i > 0; i--) { const q = i / n, w = r * (1 - q * 0.8); fx.circle(x + side * q * r * 3 + Math.sin(t * 40 + i) * 2, y - q * r * 5, w, i < 3 ? 0xfedc80 : i < 6 ? 0xfca44c : 0xec6c3c, 0.35 * (1 - q * 0.6)); } if (!lean) fx.glow(x, y, r * 2, 0xffb040, 0.6);
  b.ellipse(x, y, r + 1, r + 1, 0, INK); b.ellipse(x, y, r, r, 0, FIRE[1]); b.ellipse(x - side * r * 0.2, y + r * 0.2, r * 0.75, r * 0.75, 0, STONE[0]); b.ellipse(x - side * r * 0.3, y + r * 0.35, r * 0.4, r * 0.4, 0, FIRE[3]);
}
/** 네 갈래로 뻗는 별빛 */
export function drawStar(b, x, y, r, c) { x = Math.round(x); y = Math.round(y); r = Math.round(r); if (r < 1) { b.rect(x, y, 1, 1, c); return; } b.rect(x - r, y, r * 2 + 1, 1, c); b.rect(x, y - r, 1, r * 2 + 1, c); if (r > 2) b.rect(x - 1, y - 1, 3, 3, c); }
