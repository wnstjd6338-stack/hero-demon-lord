// 장비 그림: 받은 그림(gear-art.js)을 아이콘, 대장간의 물건, 용사가 입은 모습으로 씁니다
import { INK, METAL } from './world.js';
import { GEAR_ART, WORN_ART } from './gear-art.js';
/** 등급마다의 빛 [어두운색, 바탕색]. 망토와 부적의 빛, 리본에 씁니다 */
export const GEMS = [[0xb46848, 0xf0a878], [0x747088, 0xc4c0d0], [0x8090c0, 0xe0ecff], [0x3a7ae0, 0x84e0ff], [0x7a34b8, 0xd884fc], [0xd88820, 0xffd464], [0x3a86c8, 0x9adcff]];
/** 장비 그림 한 칸의 크기(도트) */
export const GN = 28;
const lum = (c) => ((c >> 16) * 0.3 + (c >> 8 & 255) * 0.59 + (c & 255) * 0.11) / 255, pick = (list, t) => list[Math.max(0, Math.min(list.length - 1, t))];
const cache = new Map();
/** GN x GN 도트, 빈 곳은 -1. ramp를 주면 그림의 밝기를 그 색들로 바꿉니다(달군 쇠, 아직 없는 장비) */
export function gearDots(slot, tier, ramp = null) {
  const key = `${slot}${tier}${ramp ? ramp.join() : ''}`, old = cache.get(key); if (old) return old;
  const rows = pick(GEAR_ART[slot], tier), P = GEAR_ART.pal, w = rows[0].length, h = rows.length, X = (GN - w) >> 1, Y = (GN - h) >> 1, o = new Int32Array(GN * GN).fill(-1);
  rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const c = P[r[i]]; if (c === undefined) continue; o[(Y + j) * GN + X + i] = ramp && c !== INK ? ramp[Math.max(0, Math.min(ramp.length - 1, Math.round((lum(c) - 0.2) / 0.7 * (ramp.length - 1))))] : c; } });
  cache.set(key, o); return o;
}

/** 용사가 입은 모습의 부위. 좌표는 용사 원본 그림의 칸, 외곽선은 용사 쪽에서 두릅니다 */
const worn = (list, t, x, y) => { const rows = pick(list, t), P = WORN_ART.pal, w = rows[0].length, h = rows.length, px = new Int32Array(w * h).fill(-1); rows.forEach((r, j) => { for (let i = 0; i < w; i++) px[j * w + i] = P[r[i]] ?? -1; }); return { x, y, w, h, px }; };
/** 투구: 두 눈이 테두리에 붙지 않게 양쪽 볼 가리개를 바깥으로 조금 벌립니다 */
export function wornHelm(t) {
  const s = worn(WORN_ART.helm, t, 6, 3), { w, h, px } = s, W = w + 2, q = new Int32Array(W * h).fill(-1);
  for (let j = 0; j < h; j++) { const row = px.subarray(j * w, j * w + w); let l = -1, r = w; if (j > 10) { for (let i = 0; i < 9; i++) if (row[i] >= 0) l = i; for (let i = w - 1; i > 8; i--) if (row[i] >= 0) r = i; } const dl = l > 2 ? 2 - l : 0, dr = r < w ? Math.max(0, 17 - r) : 0; for (let i = 0; i < w; i++) { const x = i + (j > 10 ? (i < 9 ? dl : dr) : 0); if (row[i] >= 0 && x >= 0 && x < W) q[j * W + x] = row[i]; } }
  return { ...s, w: W, px: q };
}
/** 갑옷: 몸통 위에 덮고, 장화의 흰 쇠를 같은 쇠로 바꾸고, 높은 등급에는 망토를 더합니다 */
export function wornArmor(t, BOOT) {
  const m = METAL[t], G = GEMS[t], K = { W: m[3], w: m[2], v: m[1] }, put = (x, y, w, h, at) => { const px = new Int32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px[j * w + i] = at(i, j); return { x, y, w, h, px }; };
  const cape = t < 3 ? null : put(19, 23, 18, 14, (i, j) => (i > 5 + j * 0.92 || i < j * 0.12 ? -1 : j === 13 || i > 4 + j * 0.92 || (j > 11 && i % 3 === 0) ? m[4] : i % 3 === 2 ? G[0] : G[1]));
  return { plate: worn(WORN_ART.armor, t, 9, 22), boot: put(BOOT.x, BOOT.y, BOOT.w, BOOT.h, (i, j) => K[BOOT.rows[j][i]] ?? -1), cape };
}
/** 용사 손의 검. l은 손에서 칼끝으로, k는 날의 폭. 등급이 오를수록 조금씩 깁니다 */
export function wornSword(t) {
  const s = worn(WORN_ART.sword, t, 0, 0), len = 14.5 + t * 0.6, GRIP = t > 5 ? 9 : 7, F = (s.w - GRIP) / len;
  return { len, reach: 6, at(l, k) { const i = Math.floor(l * F + GRIP), j = Math.floor(s.h / 2 - k * F); return i < 0 || j < 0 || i >= s.w || j >= s.h ? -1 : s.px[j * s.w + i]; } };
}
export const ribbonOf = (t) => ({ B: GEMS[t][1], D: GEMS[t][0] });
