// 마을의 그림. 용사보다 멀리 있는 언덕 위라 작게 그리지만, 도트의 크기는 같습니다.
import { WOOD, BRICK, GOLD, IRON, INK, METAL, HOLY, BLOOD, BIOMES, GY } from './world.js';
import { stamp as dots } from './art.js';
import { TOWN_ART } from './town-art.js';
import { BUILDINGS } from './village.js';

const GRASS = BIOMES[0].near;
// ---- 자리: [왼쪽, 바닥의 높이]. 뒤에서 앞으로 세 줄, 성벽은 이어서 두 장 ----
const LAY = { wall: [84, GY - 30], castle: [130, GY - 25], watch: [106, GY - 17], cabin: [80, GY - 15], house: [125, GY - 15], chapel: [187, GY - 16], smithy: [153, GY - 5], market: [115, GY - 4], well: [94, GY - 4], farm: [196, GY - 3] };
const BACK = Object.keys(LAY), FAR = new Set(['wall', 'castle', 'watch', 'cabin', 'house', 'chapel']);
const sizeOf = (id) => [TOWN_ART[id][0].length, TOWN_ART[id].length], many = (id) => (id === 'wall' ? 2 : 1);
/** 멀수록 하늘빛이 섞입니다: 앞줄의 용사와 허수아비가 묻히지 않게 */
const haze = (k) => Object.fromEntries(Object.entries(TOWN_ART.pal).map(([n, c]) => [n, [16, 8, 0].reduce((o, i) => o | Math.round((c >> i & 255) * (1 - k) + (0x9cc0de >> i & 255) * k) << i, 0)]));
const DEPTH = [TOWN_ART.pal, haze(0.17), haze(0.34)], palOf = (id) => DEPTH[id === 'wall' || id === 'castle' ? 2 : FAR.has(id) ? 1 : 0];
/** 마을에 쓰는 모든 색 */
export const TOWN_COLORS = DEPTH.flatMap((p) => Object.values(p));
const put = (b, id) => { const [x, y] = LAY[id], [w, h] = sizeOf(id); for (let i = 0; i < many(id); i++) dots(b, { pal: palOf(id), rows: TOWN_ART[id] }, x + i * w, y - h); };
/** 언덕: 앞줄은 야트막하고, 뒷줄 건물이 생기면 한 단 올라갑니다 */
const mound = (b, x0, h, c) => { for (let j = 0; j < h; j++) { const x = x0 + Math.round((1 - (j + 1) / h) ** 2 * h * 1.3); b.rect(x, GY - h + j, 240 - x, 1, j ? c[j > h * 0.6 ? 0 : 1] : c[2]); } };
/** 멀리 있는 것부터 한 번에. skip: 지금 올라가고 있는 건물 */
export function paintVillage(b, built, skip = '') {
  if (!built) return; const on = new Set(BUILDINGS.slice(0, built).map((x) => x.id)); let near = false;
  for (const id of BACK) { if (id === 'castle' && [...FAR].some((x) => on.has(x))) mound(b, 62, 27, GRASS); if (!near && !FAR.has(id)) { near = true; mound(b, 80, 7, GRASS); } if (on.has(id) && id !== skip) put(b, id); }
}
/** 건물 하나. k(0~1)만큼 아래에서부터 올라옵니다 */
export function paintRise(b, id, k) { const [, y] = LAY[id], cut = y - Math.round(sizeOf(id)[1] * k); put({ rect: (x, v, w, h, c) => { if (v >= cut) b.rect(x, v, w, h, c); } }, id); }
/** 건물이 차지하는 자리: 이펙트용 */
export function boundsOf(id) { const [x, y] = LAY[id], [w, h] = sizeOf(id); return [x, y - h, x + w * many(id), y]; }
/** 건물 하나의 그림: 아이콘용 */
export const picOf = (id) => ({ w: sizeOf(id)[0], h: sizeOf(id)[1], paint: (b) => dots(b, { pal: TOWN_ART.pal, rows: TOWN_ART[id] }, 0, 0) });
const from = (id, x) => [LAY[id][0] + x, LAY[id][1] - sizeOf(id)[1] - 2], SMOKE = { cabin: from('cabin', 27), house: from('house', 26), smithy: from('smithy', 9) };
const COATS = [BLOOD, METAL[3], GOLD, METAL[4], BRICK, METAL[2], WOOD], HAIR = [WOOD[0], GOLD[1], BRICK[0], IRON[1], WOOD[1]];
/** 움직이는 것들: 굴뚝 연기와 주민. cheer(0~1)면 만세를 부릅니다 */
export function paintLife(b, built, n, t, cheer) {
  if (!built) return; const on = new Set(BUILDINGS.slice(0, built).map((x) => x.id));
  for (const [id, [x, y]] of Object.entries(SMOKE)) if (on.has(id)) for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3 + x * 0.1) % 1, s = u < 0.35 ? 2 : u < 0.75 ? 3 : 2; b.rect(Math.round(x + Math.sin(u * 5 + x) * 2 + u * 4), Math.round(y - u * 13), s, s, u < 0.5 ? HOLY[2] : HOLY[1]); }
  for (let i = 0; i < n; i++) {
    const sp = 0.13 + (i * 7 % 5) * 0.03, a = t * sp + i * 2.4, mid = 94 + (i * 53) % 136, x = Math.round(Math.max(90, Math.min(234, mid + Math.sin(a) * 16))), v = Math.cos(a), go = Math.abs(v) > 0.3 && !cheer, up = cheer ? Math.max(0, Math.round(Math.sin(t * 11 + i * 1.7) * 3 * cheer)) : 0, y = GY - 2 - (i % 3) - up, c = COATS[i % 7], leg = go && Math.sin(t * 9 + i) > 0 ? 1 : 0;
    b.rect(x - 1, y - 9, 5, 9, INK); b.rect(x, y - 10, 3, 1, INK); b.rect(x, y - 9, 3, 1, HAIR[i % 5]); b.rect(v > 0 ? x : x + 2, y - 8, 1, 2, HAIR[i % 5]); b.rect(v > 0 ? x + 1 : x, y - 8, 2, 2, 0xf4d1bb); b.rect(x, y - 6, 3, 4, c[2]); b.rect(x, y - 6, 1, 4, c[3] ?? c[2]); b.rect(x + leg, y - 2, 1, 2, WOOD[1]); b.rect(x + 2 - leg, y - 2, 1, 2, WOOD[1]);
    if (cheer) { b.rect(x - 2, y - 10, 1, 4, INK); b.rect(x + 4, y - 10, 1, 4, INK); b.rect(x - 2, y - 11, 1, 2, 0xf4d1bb); b.rect(x + 4, y - 11, 1, 2, 0xf4d1bb); }
  }
}
