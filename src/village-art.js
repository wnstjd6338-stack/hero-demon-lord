// 마을의 그림. 용사보다 멀리 있는 언덕 위라 작게 그리지만, 도트의 크기는 같습니다.
import { STONE, WOOD, BRICK, GOLD, IRON, FIRE, INK, METAL, HOLY, BLOOD, BIOMES, GY } from './world.js';
import { BUILDINGS } from './village.js';

const BLUE = [0x4b5684, 0x5d6fa5, 0x728ac2], BY = GY - 6, GRASS = BIOMES[0].near;
// ---- 그림: rect만 쓰므로 한 번 기록해 두고 되찍을 수 있습니다 ----
const box = (b, x, y, w, h, r, m = 2) => { b.rect(x - 1, y - 1, w + 2, h + 2, INK); b.rect(x, y, w, h, r[m]); b.rect(x, y, w, 1, r[m + 1]); b.rect(x + w - 2, y + 1, 2, h - 1, r[m - 1]); };
const roof = (b, x, y, w, h, r, over = 2) => { const c = x + w / 2, W = w / 2 + over; for (let j = 0; j < h; j++) { const u = Math.max(1, Math.round(W * (j + 1) / h)); b.rect(Math.round(c - u) - 1, y - h + j, u * 2 + 2, 1, INK); b.rect(Math.round(c - u), y - h + j, u * 2, 1, j % 3 === 2 ? r[0] : r[1]); b.rect(Math.round(c - u), y - h + j, Math.max(1, u >> 1), 1, j % 3 === 2 ? r[1] : r[2]); } b.rect(Math.round(c) - 1, y - h - 1, 2, 1, INK); b.rect(Math.round(c - W) - 1, y, Math.round(W * 2) + 2, 1, INK); };
const pane = (b, x, y, w = 3, h = 4) => { b.rect(x - 1, y - 1, w + 2, h + 2, INK); b.rect(x, y, w, h, FIRE[3]); b.rect(x, y + h - 1, w, 1, FIRE[2]); };
const door = (b, x, y, w = 5, h = 8) => { b.rect(x - 1, y - h - 1, w + 2, h + 1, INK); b.rect(x, y - h, w, h, WOOD[1]); b.rect(x, y - h, 1, h, WOOD[2]); b.rect(x + w - 2, y - 4, 1, 1, GOLD[3]); };
const keep = (b, x, top, w, base, r) => { box(b, x, top, w, base - top, STONE, 2); for (let i = 0; i < w; i += 4) { b.rect(x + i - 1, top - 4, 4, 4, INK); b.rect(x + i, top - 3, 2, 3, STONE[3]); } if (r) roof(b, x, top - 3, w, r, BLUE); };
const ART = {
  castle(b) { const y = GY - 18; keep(b, 108, 44, 74, y, 0); for (const [x, t, w, r] of [[102, 34, 11, 11], [177, 34, 11, 11], [124, 28, 12, 13], [154, 28, 12, 13]]) keep(b, x, t, w, y, r); keep(b, 137, 20, 16, y, 14); for (const [x, z] of [[106, 42], [181, 42], [129, 38], [159, 38], [143, 30], [143, 42], [118, 54], [170, 54]]) pane(b, x, z, 3, 5); b.rect(144, 0, 1, 7, INK); b.rect(145, 0, 7, 4, BLOOD[1]); b.rect(145, 1, 5, 2, BLOOD[2]); },
  wall(b) { const y = GY - 24; box(b, 88, y, 152, 20, STONE, 1); for (let x = 88; x < 240; x += 8) { b.rect(x - 1, y - 5, 6, 5, INK); b.rect(x, y - 4, 4, 4, STONE[2]); b.rect(x, y - 4, 4, 1, STONE[3]); } for (let j = 0; j < 4; j++) for (let x = 90 + (j & 1) * 5; x < 238; x += 10) b.rect(x, y + 3 + j * 4, 7, 1, STONE[0]); },
  watch(b) { const x = 222, y = BY - 34; box(b, x, y, 10, 34, WOOD, 2); for (let j = 0; j < 4; j++) b.rect(x, y + 6 + j * 7, 10, 1, WOOD[0]); box(b, x - 3, y - 8, 16, 8, WOOD, 2); b.rect(x - 1, y - 6, 12, 4, INK); b.rect(x + 3, y - 5, 4, 3, FIRE[3]); roof(b, x - 3, y - 8, 16, 7, [BRICK[0], BRICK[1], BRICK[2]], 1); door(b, x + 3, BY, 4, 7); },
  chapel(b) { const x = 153; box(b, x, BY - 21, 19, 21, STONE, 3); roof(b, x, BY - 21, 19, 10, BLUE); box(b, x + 6, BY - 39, 7, 14, STONE, 3); roof(b, x + 6, BY - 39, 7, 9, BLUE, 1); b.rect(x + 9, BY - 53, 1, 5, GOLD[2]); b.rect(x + 8, BY - 52, 3, 1, GOLD[3]); b.rect(x + 8, BY - 36, 3, 4, INK); b.rect(x + 8, BY - 35, 3, 2, GOLD[2]); pane(b, x + 8, BY - 18, 3, 5); door(b, x + 7, BY, 5, 8); },
  house(b) { const x = 128; box(b, x, BY - 25, 21, 25, HOLY, 2); b.rect(x, BY - 14, 21, 2, WOOD[1]); b.rect(x + 10, BY - 25, 1, 12, WOOD[1]); b.rect(x + 13, BY - 38, 5, 9, INK); b.rect(x + 14, BY - 37, 3, 8, BRICK[2]); roof(b, x, BY - 25, 21, 11, [BRICK[0], BRICK[1], BRICK[2]]); pane(b, x + 3, BY - 21); pane(b, x + 14, BY - 21); pane(b, x + 14, BY - 9); door(b, x + 4, BY); },
  cabin(b) { const x = 91; box(b, x, BY - 15, 20, 15, WOOD, 2); for (let j = 1; j < 4; j++) b.rect(x, BY - 15 + j * 4, 20, 1, WOOD[1]); b.rect(x + 2, BY - 25, 5, 9, INK); b.rect(x + 3, BY - 24, 3, 8, STONE[1]); roof(b, x, BY - 15, 20, 9, [GOLD[0], GOLD[1], GOLD[2]]); pane(b, x + 13, BY - 10); door(b, x + 4, BY); },
  market(b) { const x = 176; b.rect(x, BY - 13, 2, 13, INK); b.rect(x + 18, BY - 13, 2, 13, INK); box(b, x + 1, BY - 6, 18, 6, WOOD, 2); for (let i = 0; i < 6; i++) { b.rect(x - 2 + i * 4, BY - 18, 4, 6, INK); b.rect(x - 2 + i * 4, BY - 17, 4, 4, i & 1 ? HOLY[2] : BLOOD[2]); } b.rect(x - 3, BY - 18, 1, 5, INK); b.rect(x + 22, BY - 18, 1, 5, INK); for (const [i, c] of [[2, BLOOD[2]], [6, GOLD[2]], [10, GRASS[2]], [14, FIRE[1]]]) { b.rect(x + i, BY - 9, 3, 2, c); } },
  smithy(b) { const x = 198; box(b, x, BY - 14, 20, 14, STONE, 1); b.rect(x + 13, BY - 30, 6, 13, INK); b.rect(x + 14, BY - 29, 4, 12, BRICK[1]); b.rect(x + 14, BY - 29, 2, 12, BRICK[2]); roof(b, x, BY - 14, 20, 8, [IRON[0], IRON[1], IRON[2]]); b.rect(x + 2, BY - 9, 9, 9, INK); b.rect(x + 3, BY - 8, 7, 8, FIRE[0]); b.rect(x + 4, BY - 5, 5, 5, FIRE[2]); b.rect(x + 5, BY - 3, 3, 3, FIRE[3]); pane(b, x + 14, BY - 9, 3, 3); },
  well(b) { const x = 115; b.rect(x, BY - 14, 1, 9, INK); b.rect(x + 9, BY - 14, 1, 9, INK); roof(b, x, BY - 13, 10, 5, [WOOD[0], WOOD[1], WOOD[2]], 1); b.rect(x + 5, BY - 12, 1, 4, INK); b.rect(x + 4, BY - 9, 3, 2, WOOD[2]); box(b, x, BY - 6, 10, 6, STONE, 2); b.rect(x + 1, BY - 5, 8, 1, METAL[3][1]); },
  farm(b) { for (let j = 0; j < 2; j++) for (let x = 200 + j * 2; x < 240; x += 4) { b.rect(x, GY - 7 + j * 3, 1, 5, GOLD[1]); b.rect(x - 1, GY - 9 + j * 3, 3, 3, GOLD[2]); b.rect(x, GY - 9 + j * 3, 1, 2, GOLD[3]); } },
};
const BACK = ['castle', 'mound', 'wall', 'watch', 'chapel', 'house', 'cabin', 'market', 'smithy', 'well', 'farm'];
const mound = (b) => { for (let j = 0; j < 7; j++) { const x = 84 + Math.round((6 - j) ** 1.5 * 0.7); b.rect(x, GY - 7 + j, 240 - x, 1, j ? GRASS[j > 3 ? 0 : 1] : GRASS[2]); } };
/** 멀리 있는 것부터 한 번에. skip: 지금 올라가고 있는 건물 */
export function paintVillage(b, built, skip = '') { if (!built) return; const on = new Set(BUILDINGS.slice(0, built).map((x) => x.id)); for (const id of BACK) if (id === 'mound') mound(b); else if (on.has(id) && id !== skip) ART[id](b); }
/** 건물 하나. k(0~1)만큼 아래에서부터 올라옵니다 */
export function paintRise(b, id, k) { let top = GY; ART[id]({ rect: (x, y) => { top = Math.min(top, y); } }); const cut = GY - Math.round((GY - top) * k); ART[id]({ rect: (x, y, w, h, c) => { const y0 = Math.max(y, cut); if (y0 < y + h) b.rect(x, y0, w, y + h - y0, c); } }); }
/** 건물이 차지하는 자리: 아이콘과 이펙트용 */
export function boundsOf(id) { let x0 = 999, y0 = 999, x1 = 0, y1 = 0; ART[id]({ rect: (x, y, w, h) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); } }); return [x0, y0, x1, y1]; }
const SMOKE = { cabin: [95, BY - 27], house: [144, BY - 40], smithy: [216, BY - 32] };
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
