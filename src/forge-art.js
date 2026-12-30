// 지상의 대장간: 들판의 배경 위에 집을 올려 한 장으로 굽고(판), 대장장이와 불, 주괴는 매번 그립니다.
// 좌표는 대장간 방의 왼쪽 위에서부터, 땅은 GY. 굴뚝은 CHIM.x에 있어 룰렛 창(wheel.js)의 한가운데와 이어집니다
import { FIRE, GY, HOLY, INK, METAL } from './world.js';
import { stamp } from './art.js';
import { FORGE_ART, SMITH_ART } from './gear-art.js';
export const PW = 240, PT = 28, PH = 150;                 // 판의 너비, 땅 위 하늘을 더 보여 줄 줄 수, 높이
const HOUSE = { x: 38, y: GY - 72 };                       // 집 그림의 왼쪽 위
/** 굴뚝 입, 화덕의 불, 모루의 윗면, 대장장이의 자리 */
export const CHIM = { x: HOUSE.x + 102, y: HOUSE.y }, FIRE_AT = { x: HOUSE.x + 64, y: HOUSE.y + 55 }, ANVIL = FIRE_AT.x, TOP = HOUSE.y + 56, SMITH = ANVIL + 22;

/** 구운 배경 층을 x에서부터 한 장으로 모으고 집을 올립니다. 색은 0xRRGGBB */
export function makePlate(layers, x) {
  const p = new Int32Array(PW * PH).fill(-1), all = [...layers].sort((a, b) => b.z - a.z);
  for (const l of all) { const par = Array.isArray(l.parallax) ? l.parallax[0] : l.parallax, s = Math.max(0, Math.min(l.width - PW, Math.floor(x * par))); for (let j = 0; j < PH; j++) { const v = j - PT, row = (v < 0 ? -v & 1 : v) * l.width + s; for (let i = 0; i < PW; i++) { const q = row + i; if (l.albedo[q * 4 + 3] >= 128 || l.aux[q * 4]) p[j * PW + i] = l.albedo[q * 4] << 16 | l.albedo[q * 4 + 1] << 8 | l.albedo[q * 4 + 2]; } } }
  stamp({ rect(X, Y, w, h, c) { X = Math.round(X); Y = Math.round(Y) + PT; for (let j = Math.max(0, Y); j < Math.min(PH, Y + Math.round(h)); j++) for (let i = Math.max(0, X); i < Math.min(PW, X + Math.round(w)); i++) p[j * PW + i] = c; } }, FORGE_ART, HOUSE.x, HOUSE.y);
  return p;
}
// ---- 대장장이: 받은 그림을 머리, 몸통, 발, 두 팔로 나눠 따로 움직입니다. 망치 든 팔은 어깨와 손목으로 돌립니다 ----
const REST = SMITH_ART.rest, P = SMITH_ART.pal, part = (y0, y1, fix) => ({ pal: P, rows: REST.map((r, j) => (j < y0 || j > y1 ? '.'.repeat(r.length) : [...r].map((c, i) => fix?.(i, j, c) ?? c).join(''))) });
const near = (i, j) => j >= 16 && j <= 22 && i >= (j < 19 ? 11 : 12);
const HEAD = part(0, 15), CHEST = part(16, 24, (i, j) => (near(i, j) ? (i === 12 ? 'k' : '.') : j < 23 && i < 4 ? (i === 3 ? 'k' : '.') : undefined)), ARM = part(16, 22, (i, j) => (near(i, j) ? undefined : j > 16 && j < 22 && i === 11 && j > 18 ? 'k' : '.')), FEET = part(25, 29);
/** 자세: lift 몸이 솟은 높이, lean 기운 정도(왼쪽이 -), head 머리의 [x, y], hand 가까운 손의 높이, arm과 mal 팔과 망치의 각도(0 왼쪽, 1.57 위), len 팔 길이, grip 망치를 짧게 쥔 정도 */
const mix = (a, b, k) => { const o = {}; for (const n in a) o[n] = a[n] + (b[n] - a[n]) * k; return o; }, soft = (u) => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
const HIT = { lift: -1.2, lean: -1.8, hx: -1, hy: 1.2, hand: 1, arm: 0.35, mal: 0.1, len: 7, grip: 0 }, UP = { lift: 1, lean: 1.2, hx: 0.6, hy: -0.4, hand: -1, arm: 0.86, mal: 1.72, len: 9, grip: 0 }, BACK = { ...UP, lift: 1.4, lean: 1.8, hx: 1, hand: -1.4, mal: 2.05 }, BOUNCE = { ...HIT, lift: -0.4, lean: -1, hx: -0.8, hy: 0.4, hand: 0, arm: 0.5, mal: 0.42 };
/** 망치질 한 번: u는 0(때린 순간)~1. 튕기고, 들어 올리고, 뒤로 젖혔다가, 빠르게 내려칩니다 */
const blow = (u) => (u < 0.07 ? HIT : u < 0.24 ? mix(HIT, BOUNCE, soft((u - 0.07) / 0.17)) : u < 0.6 ? mix(BOUNCE, UP, soft((u - 0.24) / 0.36)) : u < 0.84 ? mix(UP, BACK, soft((u - 0.6) / 0.24)) : mix(BACK, HIT, ((u - 0.84) / 0.16) ** 2));
/** t: 시간, u: 망치질(-1이면 쉼), work: 쉬는 자세(0)와 망치질(1) 사이, call: 손을 흔들어 부르는 정도(0~1) */
export function smithPose(t, u, work, call = 0) {
  const s = Math.sin(t * 2.2), late = Math.sin(t * 2.2 - 0.7), look = Math.sin(t * 0.37) > 0.55 ? 1 : 0;
  let p = { lift: s * 0.6, lean: Math.sin(t * 0.8) * 0.45, hx: Math.sin(t * 0.8 - 0.5) * 0.4 - look, hy: -late * 0.55, hand: -late * 0.6, arm: -0.2 + s * 0.03, mal: -1.38, len: 7, grip: 3.5 };
  if (work > 0) p = mix(p, blow(u < 0 ? 0.3 : u), soft(work));
  if (call > 0) { const w = Math.sin(t * 13), h = Math.abs(Math.sin(t * 6.5)); p = mix(p, { lift: h * 2.4, lean: -0.8, hx: -0.8, hy: -h * 0.6, hand: -1.5, arm: 0.95, mal: 1.45 + w * 0.34, len: 9, grip: 1 }, soft(call)); }
  const b = t % 3.7; return { ...p, shut: b < 0.12 || (b > 0.3 && b < 0.4 && Math.floor(t / 3.7) % 3 === 0) };
}
/** 돌아간 네모를 도트로: 원점과 방향, 길이 방향의 두 끝, 너비 방향의 두 끝, 색을 고르는 함수 */
function bar(b, x, y, a, s0, s1, w0, w1, c) {
  const ux = -Math.cos(a), uy = -Math.sin(a), R = Math.ceil(Math.max(Math.abs(s0), Math.abs(s1)) + Math.max(Math.abs(w0), Math.abs(w1))), X = Math.round(x), Y = Math.round(y);
  for (let j = Y - R; j <= Y + R; j++) for (let i = X - R, run = i, was = -1; i <= X + R + 1; i++) { const dx = i + 0.5 - x, dy = j + 0.5 - y, s = dx * ux + dy * uy, w = dx * uy - dy * ux, k = i <= X + R && s >= s0 && s < s1 && w >= w0 && w < w1 ? c(s, w) : -1; if (k !== was) { if (was >= 0) b.rect(run, j, i - run, 1, was); run = i; was = k; } }
}
const blob = (b, x, y, r, c) => { for (let j = Math.floor(y - r); j <= y + r; j++) { const h = r * r - (j + 0.5 - y) ** 2; if (h <= 0) continue; const l = Math.round(x - Math.sqrt(h)), e = Math.round(x + Math.sqrt(h)); if (e > l) b.rect(l, j, e - l, 1, c); } }, flat = (c) => () => c;
/** x는 몸 가운데, y는 발밑 */
export function drawSmith(b, x, y, p) {
  const X = Math.round(x) - 10, Y = Math.round(y) - 29, up = -Math.round(p.lift), lean = Math.round(p.lean), bx = X + lean, by = Y + up;
  const sx = bx + 4, sy = by + 18.5, hx = sx - Math.cos(p.arm) * p.len, hy = sy - Math.sin(p.arm) * p.len, g = p.grip, top = Math.sin(p.mal) > 0.75 ? -1 : 1;
  bar(b, hx, hy, p.mal, -3.5 - g * 0.4, 9 - g, -2, 2, flat(INK)); bar(b, hx, hy, p.mal, 6 - g, 15.5 - g, -6, 6, (s, w) => (Math.abs(w) > 5 && (s < 7 - g || s > 14.5 - g) ? -1 : INK));   // 자루와 쇠머리
  bar(b, hx, hy, p.mal, -2.5 - g * 0.4, 8 - g, -1, 1, (s, w) => (w < 0 ? P.B : P.C)); bar(b, hx, hy, p.mal, 7 - g, 14.5 - g, -5, 5, (s, w) => (Math.abs(w) > 3.6 ? (w * top > 0 ? P.d : P.i) : s > 13 - g ? P.d : s < 8.4 - g ? P.z : w * top > 0.6 ? P.i : P.e));
  bar(b, sx, sy, p.arm, -1, p.len, -2.6, 2.6, flat(INK)); bar(b, sx, sy, p.arm, 0, p.len, -1.6, 1.6, (s) => (s < p.len * 0.45 ? P.F : P.t)); blob(b, hx, hy, 3.9, INK); blob(b, hx, hy, 2.9, P.c); b.rect(Math.round(hx) - 1, Math.round(hy) + 1, 3, 1, P.h);
  const air = Math.max(0, -up - 1); stamp(b, FEET, X, Y - air); if (up < 0) b.rect(X + 5, by + 24, 11, Y - air + 26 - by - 24, INK);   // 뛰면 발도 뜨고, 늘어난 허리와 목은 이어 줍니다
  stamp(b, CHEST, X, by, { dx: (j) => Math.round(p.lean * Math.min(1, (25 - j) / 7)) });
  const qx = bx + Math.round(p.hx), qy = by + Math.round(p.hy); if (qy < by) b.rect(bx + 5, qy + 15, 8, by + 17 - qy - 15, INK); stamp(b, ARM, bx, by + Math.round(p.hand)); stamp(b, HEAD, qx, qy); if (p.shut) { b.rect(qx + 4, qy + 10, 1, 1, P.b); b.rect(qx + 8, qy + 11, 1, 1, P.b); }
}
/** 주괴 더미: n개까지 차곡차곡 */
export function drawIngots(b, X, m, n) { const c = METAL[m]; for (let i = 0; i < Math.min(9, n); i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, k = r ? i - (r === 1 ? 4 : 7) : i, x = X + r * 4 + k * 8, y = GY + 2 - (r + 1) * 4; b.rect(x - 1, y - 1, 9, 5, INK); b.rect(x, y, 7, 3, c[2]); b.rect(x + 1, y, 5, 1, c[4]); b.rect(x + 5, y + 1, 2, 2, c[1]); } }
/** 화덕의 불: 그림의 불 위에 일렁이는 불꽃을 얹습니다. on은 0~1.4의 세기 */
export function drawFire(b, X, on, t) { const { x: cx, y } = FIRE_AT; for (let i = 0; i < 5; i++) { const a = Math.max(2, (5 + Math.sin(t * 9 + i * 2.1) * 2.5 + (i * 7) % 3) * on), x = X + cx - 6 + i * 3; b.tri(x - 3, y, x + 3, y, x + Math.sin(t * 7 + i) * 2, y - a * 1.2, FIRE[2]); b.tri(x - 2, y, x + 2, y, x, y - a * 0.75, FIRE[4]); } }
/** 굴뚝 연기: puff는 광물이 떨어진 뒤의 세기 */
export function drawSmoke(b, X, on, t, puff = 0) { const n = 3 + Math.round(puff * 5); for (let i = 0; i < n; i++) { const u = (t * (0.3 + puff * 0.4) + i / n) % 1, s = Math.round((u < 0.2 ? 3 : u < 0.7 ? 5 : 3) + puff * 3), x = Math.round(X + CHIM.x + Math.sin(u * 5 + i) * 3 + u * 9), y = Math.round(CHIM.y - 2 - u * (22 + puff * 14)); if (!on && !puff) continue; const h = s >> 1, c = u < 0.5 ? HOLY[3] : HOLY[2]; b.rect(x - h, y - h + 1, s + 1, Math.max(1, s - 1), c); if (s > 2) b.rect(x - h + 1, y - h, s - 1, s + 1, c); b.rect(x - h + 1, y + h, Math.max(1, s - 1), 1, HOLY[1]); } }
/** 받은 그림의 색: 그대로 나오게 팔레트에 넣습니다 */
export const SMITH_COLORS = [...Object.values(SMITH_ART.pal), ...Object.values(FORGE_ART.pal)];
