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
/** 대장장이: 받은 그림. x는 몸 가운데, y는 발밑. pose: 0 쉬는 중, 1 망치를 든 모습, 2 내려친 모습 */
export function drawSmith(b, x, y, pose, bob = 0) {
  const { pal, rest, up, down } = SMITH_ART, X = Math.round(x) - 10, Y = Math.round(y) - 29, dy = (i, j) => (j < 23 ? bob : 0);
  if (pose === 1) stamp(b, { pal, rows: up }, X - 4, Y - 2); else { stamp(b, { pal, rows: rest }, X, Y, { dy }); if (pose === 2) stamp(b, { pal, rows: down }, X + 5 - down[0].length, Y + 11 + bob); }
}
/** 주괴 더미: n개까지 차곡차곡 */
export function drawIngots(b, X, m, n) { const c = METAL[m]; for (let i = 0; i < Math.min(9, n); i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, k = r ? i - (r === 1 ? 4 : 7) : i, x = X + r * 4 + k * 8, y = GY + 2 - (r + 1) * 4; b.rect(x - 1, y - 1, 9, 5, INK); b.rect(x, y, 7, 3, c[2]); b.rect(x + 1, y, 5, 1, c[4]); b.rect(x + 5, y + 1, 2, 2, c[1]); } }
/** 화덕의 불: 그림의 불 위에 일렁이는 불꽃을 얹습니다. on은 0~1.4의 세기 */
export function drawFire(b, X, on, t) { const { x: cx, y } = FIRE_AT; for (let i = 0; i < 5; i++) { const a = Math.max(2, (5 + Math.sin(t * 9 + i * 2.1) * 2.5 + (i * 7) % 3) * on), x = X + cx - 6 + i * 3; b.tri(x - 3, y, x + 3, y, x + Math.sin(t * 7 + i) * 2, y - a * 1.2, FIRE[2]); b.tri(x - 2, y, x + 2, y, x, y - a * 0.75, FIRE[4]); } }
/** 굴뚝 연기: puff는 광물이 떨어진 뒤의 세기 */
export function drawSmoke(b, X, on, t, puff = 0) { const n = 3 + Math.round(puff * 5); for (let i = 0; i < n; i++) { const u = (t * (0.3 + puff * 0.4) + i / n) % 1, s = Math.round((u < 0.2 ? 3 : u < 0.7 ? 5 : 3) + puff * 3), x = Math.round(X + CHIM.x + Math.sin(u * 5 + i) * 3 + u * 9), y = Math.round(CHIM.y - 2 - u * (22 + puff * 14)); if (!on && !puff) continue; const h = s >> 1, c = u < 0.5 ? HOLY[3] : HOLY[2]; b.rect(x - h, y - h + 1, s + 1, Math.max(1, s - 1), c); if (s > 2) b.rect(x - h + 1, y - h, s - 1, s + 1, c); b.rect(x - h + 1, y + h, Math.max(1, s - 1), 1, HOLY[1]); } }
/** 받은 그림의 색: 그대로 나오게 팔레트에 넣습니다 */
export const SMITH_COLORS = [...Object.values(SMITH_ART.pal), ...Object.values(FORGE_ART.pal)];
