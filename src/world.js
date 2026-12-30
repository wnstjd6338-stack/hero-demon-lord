// 배경 굽기: 지상(전장)과 신의 지하(광산, 재련소, 대장간, 신전)를 한 장의 단면으로 그립니다.
// 화면은 240 x 200 도트. 용사(36도트)와 같은 크기의 도트, 한 도트 외곽선, 서너 단계의 평평한 색만 씁니다.
import { rampFrom, skyGradient, starField, Plate, hash2, paintLobes, mottled, Z } from './px.js';

export const VW = 240, VH = 200, ROOMS = 4, WW = VW * ROOMS;
export const GY = 96;                          // 지상의 땅 높이
export const TOP = 114, FY = 190;              // 지하 방의 천장과 바닥
export const roomX = (i) => i * VW;

// ---- 공통 색 ----
export const INK = 0x1b1026;
const R4 = (...a) => rampFrom(a, a.length);
export const ROCK = R4(0x3a2f4c, 0x554866, 0x756684, 0x9a8ca4, 0xc4b8c8);
export const CAVE = R4(0x241b36, 0x2f2545, 0x3b3056, 0x4b3f6a);
export const BRICK = R4(0x6c3446, 0x9c5054, 0xc87468, 0xeca488);
export const STONE = R4(0x5c5878, 0x8884a4, 0xb6b1cf, 0xe2ddea, 0xf8f6fa);
export const WOOD = R4(0x5c3638, 0x8a5644, 0xb87c54, 0xe0ac74);
export const IRON = R4(0x3c3858, 0x605c80, 0x8c8aac, 0xb6b1cf, 0xe2ddea, 0xf8f6fa);
export const FIRE = R4(0xb83c38, 0xec6c3c, 0xfca44c, 0xfedc80, 0xfff6cc);
export const HOLY = R4(0x8c84b4, 0xbcb4d8, 0xe8e2f2, 0xfff8e4);
export const GOLD = R4(0x9c5c34, 0xd0903c, 0xf4bc50, 0xfedc80, 0xfff6cc);
export const BLOOD = R4(0x7c2440, 0xb83c50, 0xe05c60, 0xf89c88);
/** 금속: 구리, 철, 은, 미스릴, 아다만트, 오리하르콘, 성검 */
export const METAL = [
  R4(0x7c4038, 0xb06848, 0xdc9464, 0xfcc490, 0xffe8c4), R4(0x484860, 0x686c88, 0x9098b0, 0xbcc4d4, 0xe8ecf2), R4(0x68749c, 0x94a4c8, 0xc0d0e8, 0xe6f0fa, 0xffffff), R4(0x286c94, 0x3c9cb8, 0x68cccc, 0xa8f0e0, 0xe8fff6),
  R4(0x703c94, 0xa058c0, 0xd080dc, 0xf4b4f0, 0xffe4fc), R4(0xb06430, 0xe49838, 0xfcc450, 0xffe888, 0xfffad4), R4(0x8c88bc, 0xc0bce4, 0xeeecfc, 0xfff8dc, 0xffffff),
];
export const COMMON = [[INK], ROCK, CAVE, BRICK, STONE, WOOD, IRON, FIRE, HOLY, GOLD, BLOOD, ...METAL];

// ---- 지역 ----
const R = (a, n) => rampFrom(a, n);
export const BIOMES = [
  { sky: R([0x3f7fd0, 0x6fb1e8, 0xa9dcf2, 0xe6f6e4], 7), cloud: [0xd3ecf4, 0xffffff, 0xb9dbee, 0x94c2e4], far: [0x86b6d8, 0x9cc7dd, 0xb4d8dd], mid: [0x5f9f9a, 0x79b795, 0x98cd92], near: [0x3f7f58, 0x5a9f55, 0x83bf59], ground: R([0x22151a, 0x4a2d26, 0x7a4e34, 0xa87747, 0xd3a766], 6), top: R([0x173a2c, 0x2b6a35, 0x4c9a3c, 0x8ccb4b, 0xd8f07c], 6), kind: 'meadow', light: 1 },
  { sky: R([0x1d4a57, 0x2f7a72, 0x68ab81, 0xc7dd95], 7), cloud: [0x5d9f86, 0x7fbb8c, 0x4c8c7d, 0x3f7c72], far: [0x3a7c72, 0x4a8d78, 0x5b9d7d], mid: [0x24594f, 0x2f6b55, 0x3e7d58], near: [0x163c36, 0x1f4d3d, 0x2d6143], ground: R([0x140f14, 0x31221f, 0x533b2c, 0x7a5c3d, 0xa88a58], 6), top: R([0x10291f, 0x1d4a2c, 0x35703a, 0x639a45, 0xaaca5e], 6), kind: 'forest', light: 0.9 },
  { sky: R([0x17142e, 0x2c2650, 0x574478, 0x9a6f91], 7), cloud: [0x5a4a80, 0x6f5a90, 0x483b6c, 0x3a3060], far: [0x40366a, 0x4d4178, 0x5c4d85], mid: [0x2a2449, 0x352d58, 0x433a68], near: [0x1b1734, 0x252044, 0x322b54], ground: R([0x12101c, 0x272438, 0x433f55, 0x67627a, 0x958fa3], 6), top: R([0x182028, 0x2c3a40, 0x4b5e58, 0x788c73, 0xabb993], 6), kind: 'grave', light: 0.8 },
  { sky: R([0x2a0f1e, 0x5e1a24, 0xa8381f, 0xf08a34], 7), cloud: [0x7e2a28, 0x9c3a2a, 0x5c1f26, 0x481824], far: [0x6b2229, 0x832d2b, 0xa03d2d], mid: [0x45161f, 0x5a1d24, 0x742a28], near: [0x2a0e18, 0x3b141d, 0x541d23], ground: R([0x120b12, 0x2a171c, 0x4a2a2a, 0x70443a, 0xa06c50], 6), top: R([0x240f14, 0x55201c, 0xa03a1e, 0xe87a28, 0xffc85a], 6), kind: 'volcano', light: 0.9 },
  { sky: R([0x3c5f9e, 0x6f9ccc, 0xafd3e8, 0xf4f4ee], 7), cloud: [0xcfe2ef, 0xffffff, 0xb4cfe4, 0x9bbcd9], far: [0x9bbbd8, 0xb4cfe3, 0xd4e6ee], mid: [0x6d90b8, 0x8fb0cf, 0xc2d9e8], near: [0x44658f, 0x6688b0, 0xaac7de], ground: R([0x1c2238, 0x3a4766, 0x5f7596, 0x8ba5c0, 0xbfd3e0], 6), top: R([0x5a79a4, 0x8fb0d0, 0xc3dcea, 0xeaf6fa, 0xffffff], 6), kind: 'snow', light: 1 },
  { sky: R([0x120a20, 0x2b1238, 0x5c1d4c, 0xb23a56], 7), cloud: [0x481a48, 0x5c2454, 0x36143c, 0x280f30], far: [0x3c163e, 0x4b1d49, 0x5e2553], mid: [0x260e2c, 0x331438, 0x451c46], near: [0x170820, 0x210d2a, 0x301438], ground: R([0x0f0a14, 0x241a2c, 0x3f3046, 0x614c64, 0x8f7588], 6), top: R([0x200d22, 0x431640, 0x7a2656, 0xc04468, 0xf08a84], 6), kind: 'castle', light: 0.8 },
  { sky: R([0x0a0512, 0x1c0a20, 0x3d1026, 0x7e1c2c], 7), cloud: [0x2f0d22, 0x401226, 0x220a1c, 0x180716], far: [0x2a0c20, 0x3a1024, 0x4e162a], mid: [0x1c0818, 0x280b1e, 0x380f24], near: [0x110512, 0x1a0818, 0x280c20], ground: R([0x0d0810, 0x201622, 0x382838, 0x584256, 0x867082], 6), top: R([0x2a0812, 0x5c1020, 0x9c1e30, 0xe04444, 0xff9a70], 6), kind: 'throne', light: 0.8 },
];
// 마왕의 탑: 지역의 하늘이 창밖으로 보이는 돌 복도. 위로 갈수록 마왕의 기운이 짙어집니다
const HALL = [[0x4a4464, 0x5c5578, 0x716a8e], [0x34504c, 0x43635a, 0x5a7c6c], [0x332b52, 0x413766, 0x56497e], [0x4a2630, 0x61333a, 0x7e4848], [0x46618a, 0x5c7ba4, 0x7f9fc4], [0x2c1634, 0x3d1e44, 0x582c5a]];
const RUG = [[0x2c1a4c, 0x43307a, 0x6a54b0, 0xa088dc], [0x143c30, 0x1f6048, 0x3c9068, 0x84c890], [0x2a1650, 0x4c2a80, 0x8048b8, 0xc088e4], [0x5a1418, 0x942420, 0xd05030, 0xf4a050], [0x1c3c78, 0x2c62ac, 0x5898d8, 0xa8d8f4], [0x4c0c20, 0x86162c, 0xc83040, 0xf47860]];
HALL.forEach((wall, i) => BIOMES.push(/** @type {any} */ ({ ...BIOMES[i], wall, kind: 'tower', ground: R([0x17121f, 0x2c2638, 0x474058, 0x6a6280, 0x948cab], 6), top: R(RUG[i], 6) })));
export const biomeColors = (b) => [b.sky, b.cloud, b.far, b.mid, b.near, b.ground, b.top];

const noise1 = (x, seed, s) => { const i = Math.floor(x / s), f = x / s - i, k = f * f * (3 - 2 * f); return hash2(i, seed, 1) * (1 - k) + hash2(i + 1, seed, 1) * k; };
/** 방의 안쪽인가 */
export function inRoom(x, y) {
  const i = Math.floor(x / VW), u = x - i * VW, side = i === 0 ? 10 : 14; if (y >= FY || i < 0 || i >= ROOMS) return false;
  const n = i === 0 ? Math.round(noise1(y, 3, 11) * 6) : 0; if (u < side + n || u >= VW - side - n) return false;
  const d = Math.abs(u + 0.5 - 120) / (120 - side), arch = i === 0 ? noise1(u, 5, 15) * 6 + d ** 5 * 18 : d ** 4 * 16;
  return y > TOP + arch - 4;
}
/** 뒷배경 층의 깊이: main.js가 layerStack의 값으로 채웁니다 */
export const zOf = { bg1: 0.68, bg2: 0.8, bg3: 0.92 };

/** @param {import('../engine/world/bake.js').StageDef[]} out */
export function stages(biome, mineTier, seed = 3) {
  const b = BIOMES[biome], flat = { unlit: true }, k = b.kind, tones = (L, z) => L.brush({ z, mat: flat, occ: 0, emis: 0 });
  const sky = { name: 'sky', paint(ctx) {
    const S = ctx.layers.sky; tones(S, 1);
    skyGradient(S, 0, 0, S.w, GY + 14, b.sky, { seam: 2, warp: 4, glow: { x: 160, y: 84, r: 110, ry: 54, steps: 1.4 }, seed: seed + biome });
    if (k === 'tower') { const P = new Plate(S.w, S.h); paintLobes(P, { laid: mottled({ cover: 0.5, cell: [40, 12] }), box: [0, 34, S.w, 74], colors: [4, 3, 2, 1], sun: [-0.7, 0.8], seed: seed + biome }); P.flush(S, b.cloud); return; }
    if (biome === 2 || biome >= 5) starField(S, 0, 0, S.w, 54, [b.sky[3], b.sky[4], 0xfff6dc], { density: 6, seed });
    const [sx, sy, r, c, e] = [[150, 24, 9, 0xfffbe0, 0xfff3b0], [150, 28, 8, 0xe9f5c0, 0xc7dd95], [152, 26, 11, 0xf4ead8, 0xd8c8c0], [160, 62, 16, 0xffd070, 0xf5a03c], [140, 24, 8, 0xffffff, 0xf4f4ee], [152, 28, 13, 0xf07a78, 0xc04468], [120, 36, 18, 0xe04444, 0x9c1e30]][biome];
    S.disc(sx, sy, r + 1.5, e); S.disc(sx, sy, r, c); if (biome === 6) S.disc(sx, sy, r - 4, 0x1c0a20); if (biome === 2) { S.disc(sx - 3, sy + 3, 3, e); S.disc(sx + 4, sy - 3, 2, e); }
    const P = new Plate(S.w, S.h); paintLobes(P, { laid: mottled({ cover: biome === 1 ? 0.28 : 0.38, cell: [54, 13] }), box: [0, 6, S.w, 52], colors: [4, 3, 2, 1], sun: [-0.7, 0.8], seed: seed + 11 + biome }); P.flush(S, b.cloud);
  } };
  const far = { name: 'far', paint(ctx) {
    const H = GY + 20, [F, M, N] = [ctx.layers.bg3, ctx.layers.bg2, ctx.layers.bg1], sharp = k === 'snow' || k === 'volcano' || k === 'castle' || k === 'throne';
    if (k === 'tower') {                                    // 벽돌 벽, 기둥, 아치 창, 횃불. 창은 뚫어 두어 하늘이 비칩니다
      tones(N, zOf.bg1); const [d, m, l] = b.wall, gap = 78, arch = (u, y, g) => Math.abs(u) < 13 + g && y < 68 + g && (y > 34 || u * u + (y - 34) ** 2 < (13 + g) ** 2);
      for (let y = 0; y < H; y++) for (let x = 0; x < N.w; x++) {
        const u = ((x + 20) % gap) - gap / 2 + 0.5, a = Math.abs(u); if (arch(u, y, 0)) { if (a < 1) N.put(x, y, INK); continue; }
        if (arch(u, y, 1)) { N.put(x, y, INK); continue; } if (arch(u, y, 4)) { N.put(x, y, (Math.floor(Math.atan2(y - 34, u) * 5) + (y >> 3)) % 2 ? l : m); continue; }
        if (a > gap / 2 - 7) { const e = a > gap / 2 - 1; N.put(x, y, a < gap / 2 - 6 ? INK : y % 24 === 0 ? d : u > 0 ? (e ? m : l) : e ? m : d); continue; }
        if (y > 82) { N.put(x, y, y === 83 ? INK : y < 86 ? l : m); continue; }
        const row = Math.floor(y / 8), q = x + (row & 1) * 9, h = hash2(Math.floor(q / 18), row, seed + biome); N.put(x, y, y % 8 === 7 || q % 18 === 0 ? d : h < 0.18 ? l : h < 0.5 ? m : y % 8 === 0 ? m : d);
      }
      for (let x = gap - 20; x < N.w; x += gap) { N.rect(x - 3, 50, 6, 3, INK); N.rect(x - 1, 53, 2, 8, INK); N.rect(x - 2, 51, 4, 1, GOLD[2]); N.poly([[x - 4, 50], [x, 38], [x + 4, 50]], FIRE[1]); N.poly([[x - 2, 50], [x, 43], [x + 2, 50]], FIRE[3]); }
      return;
    }
    const land = (L, z, base, amp, t, sd, freq) => {
      tones(L, z); const top = [];
      for (let x = 0; x < L.w; x++) { let h = noise1(x, sd, freq) * 0.7 + noise1(x, sd + 9, freq * 0.4) * 0.3; if (sharp) h = Math.abs(((x / freq + hash2(Math.floor(x / freq), sd, 2) * 0.4) % 1) - 0.5) * 1.4 * (0.6 + 0.6 * hash2(Math.floor(x / freq), sd, 4)) + h * 0.3; top[x] = Math.round(base - amp * h); }
      for (let x = 0; x < L.w; x++) { const slope = top[Math.min(L.w - 1, x + 3)] - top[Math.max(0, x - 3)]; for (let y = top[x]; y < H; y++) { const d = y - top[x]; L.put(x, y, d < 2 || (sharp && slope > 0 && d < 12 + noise1(x, sd, 5) * 6) ? t[2] : d < 16 + noise1(x, sd + 2, 9) * 7 ? t[1] : t[0]); } }
      return top;
    };
    const tf = land(F, zOf.bg3, 74, 34, b.far, seed + biome * 31, 46), tm = land(M, zOf.bg2, 84, 22, b.mid, seed + 3 + biome * 31, 34), tn = land(N, zOf.bg1, 93, 12, b.near, seed + 6 + biome * 31, 42);
    const each = (L, gap, sd, fn) => { for (let x = 4, i = 0; x < L.w - 4; i++) { fn(Math.round(x), hash2(i, sd, 3)); x += gap * (0.55 + hash2(i, sd, 1)); } };
    const pine = (L, x, y, h, t) => { L.rect(x, y - 3, 2, 5, t[0]); for (let j = 0; j < h; j++) { const w = Math.round((j % 6) * 0.6 + j * 0.26); L.hline(x - w, x + w + 1, y - 3 - h + j, t[0]); if (w > 1) L.hline(x - w + 1, x, y - 3 - h + j, t[j % 6 < 3 ? 2 : 1]); } };
    const puff = (L, x, y, r, t) => { L.rect(x, y - 5, 3, 8, t[0]); L.disc(x + 1, y - r - 3, r + 1, t[0]); L.disc(x + 0.5, y - r - 3.5, r, t[1]); L.disc(x - r * 0.3, y - r * 1.3 - 4, r * 0.55, t[2]); };
    if (k === 'meadow') { each(M, 30, 1, (x, h) => puff(M, x, tm[x] + 1, 4 + h * 3, b.mid)); each(N, 52, 2, (x, h) => puff(N, x, tn[x] + 1, 7 + h * 4, b.near)); }
    if (k === 'forest') { each(F, 13, 4, (x, h) => pine(F, x, tf[x] + 4, 14 + h * 12, b.far)); each(M, 18, 5, (x, h) => pine(M, x, tm[x] + 4, 24 + h * 16, b.mid)); each(N, 40, 6, (x, h) => { const w = 6 + (h * 4 | 0); N.rect(x, 8, w, 96, b.near[0]); N.rect(x + 1, 8, 2, 96, b.near[1]); N.ellipse(x + 3, 8 + h * 6, 20, 9, b.near[0]); N.ellipse(x, 5 + h * 6, 15, 6, b.near[1]); }); }
    if (k === 'grave') {
      each(M, 58, 7, (x, h) => { const y = tm[x] + 4, w = 9, g = 20 + (h * 14 | 0); M.rect(x, y - g, w, g, b.mid[0]); M.rect(x + 1, y - g + 1, 2, g, b.mid[2]); M.tri(x - 2, y - g, x + w + 2, y - g, x + w / 2, y - g - 10, b.mid[0]); M.rect(x + 4, y - g + 6, 2, 4, 0xf4ead8); });
      each(N, 24, 8, (x, h) => { const y = tn[x] + 2; if (h < 0.4) { N.rect(x + 3, y - 13, 3, 13, b.near[2]); N.rect(x, y - 10, 9, 3, b.near[2]); } else { N.rect(x, y - 8, 9, 9, b.near[1]); N.ellipse(x + 4.5, y - 8, 4.5, 4, b.near[1]); N.rect(x, y - 8, 2, 8, b.near[2]); } });
      each(N, 130, 9, (x) => { const y = tn[x] + 2, c = b.near[0]; N.line(x, y, x - 2, y - 26, c, 4); N.line(x - 2, y - 24, x + 11, y - 42, c, 2); N.line(x - 2, y - 18, x - 14, y - 34, c, 2); N.line(x + 5, y - 33, x + 3, y - 44, c, 2); });
    }
    if (k === 'volcano') { const v = 84; for (let y = 24; y < 100; y++) { const w = 8 + (y - 24) * 0.86; F.hline(v - w, v + w, y, b.far[0]); F.hline(v - w, v - w * 0.4, y, b.far[1]); } for (let y = 24; y < 74; y++) { const x = v + Math.round(Math.sin(y * 0.2) * 3 + (y - 24) * 0.1); F.hline(x - 1, x + 2, y, 0xf08a34); F.put(x, y, 0xffc85a); } F.rect(v - 7, 23, 15, 2, 0xffc85a); each(N, 40, 8, (x, h) => { N.poly([[x, tn[x] + 5], [x + 5, tn[x] - 12 - h * 16], [x + 12, tn[x] + 5]], b.near[0]); N.poly([[x + 1, tn[x] + 5], [x + 5, tn[x] - 9 - h * 16], [x + 6, tn[x] + 5]], b.near[2]); }); }
    if (k === 'snow') { each(M, 24, 3, (x, h) => pine(M, x, tm[x] + 3, 13 + h * 9, b.mid)); each(N, 50, 6, (x, h) => pine(N, x, tn[x] + 3, 22 + h * 12, b.near)); }
    if (k === 'castle' || k === 'throne') {
      const tower = (L, x, y, w, h, t) => { L.rect(x, y - h, w, h + 12, t[0]); L.rect(x + 1, y - h, 2, h + 10, t[2]); L.tri(x - 3, y - h, x + w + 3, y - h, x + w / 2, y - h - 4 - w * 1.3, t[1]); L.rect(x + (w >> 1), y - h + 5, 2, 4, 0xf08a84); if (h > 36) L.rect(x + (w >> 1), y - h + 16, 2, 4, 0xc04468); };
      const c = Math.round(F.w * 0.4); F.rect(c - 32, 58, 74, 40, b.far[0]); for (const [dx, w, h] of [[-34, 10, 32], [-20, 11, 46], [-1, 15, 58], [20, 11, 42], [36, 9, 28]]) tower(F, c + dx, 80, w, h, b.far);
      each(M, 70, 5, (x, h) => tower(M, x, tm[x] + 6, 10, 20 + (h * 20 | 0), b.mid)); each(N, 42, 7, (x, h) => { N.poly([[x, 102], [x + 4, 80 - h * 16], [x + 10, 102]], b.near[0]); N.poly([[x + 1, 102], [x + 4, 83 - h * 16], [x + 5, 102]], b.near[2]); });
    }
  } };
  const ore = METAL[mineTier], G = b.ground;
  const under = { name: 'under', paint(ctx) {
    const P = ctx.layers.surface, solid = (x, y) => y >= GY && !inRoom(x, y), soil = (x) => GY + 9 + Math.round(noise1(x, 41, 17) * 5); tones(P, Z.SURFACE);
    // 둥근 돌무더기: 가장 가까운 두 점의 거리로 돌과 틈을 가릅니다
    const stone = (x, y, cw, ch, sd) => { const cx = Math.floor(x / cw), cy = Math.floor(y / ch); let d1 = 1e9, d2 = 1e9, id = 0, vx = 0, vy = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = cx + i, c = cy + j, px = (a + 0.2 + hash2(a, c, sd) * 0.6 + (c & 1) * 0.3) * cw, py = (c + 0.25 + hash2(a, c, sd + 1) * 0.5) * ch, dx = (x - px) / cw, dy = (y - py) / ch, d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; id = hash2(a, c, sd + 2); vx = dx; vy = dy; } else if (d < d2) d2 = d; } return [d2 - d1, id, vx, vy]; };
    for (let y = GY; y < VH; y++) for (let x = 0; x < WW; x++) {
      if (!solid(x, y)) continue; const top = soil(x);
      if (y < top) { const r = Math.floor((y - GY) / 4), br = (y - GY) % 4 === 3 || (x + r * 7) % 14 === 0; P.put(x, y, br ? G[1] : hash2(Math.floor((x + r * 7) / 14), r, seed) < 0.25 ? G[3] : G[2]); continue; }
      if (y === top) { P.put(x, y, INK); continue; }
      const [e, id, vx, vy] = stone(x, y, 16, 11, seed); P.put(x, y, e < 0.13 ? ROCK[0] : vx + vy < -0.34 ? ROCK[id > 0.6 ? 3 : 2] : id > 0.72 ? ROCK[2] : ROCK[1]);
    }
    for (let x = 0; x < WW; x++) { const h = k === 'tower' ? 4 : 3 + Math.round(noise1(x, 77, 3) * 3); P.brush({ z: Z.SURFACE - 0.01 }); for (let y = 0; y < h; y++) P.put(x, GY + y, b.top[y === 0 ? 4 : y < h - 1 ? 3 : 2]); P.put(x, GY + h, INK); }
    for (let i = 0; i < 30; i++) { const x = Math.round(hash2(i, seed, 8) * 228 + 6), y = Math.round(GY + 22 + hash2(i, seed, 9) * 80); if (!solid(x - 4, y) || !solid(x + 4, y) || !solid(x, y - 4) || y > VH - 5) continue; P.poly([[x - 3, y + 0.5], [x + 0.5, y - 3], [x + 4, y + 0.5], [x + 0.5, y + 4]], INK); P.poly([[x - 2, y + 0.5], [x + 0.5, y - 2], [x + 3, y + 0.5], [x + 0.5, y + 3]], ore[2]); P.put(x, y - 1, ore[4]); P.put(x - 1, y, ore[3]); }
    // 방의 뒷벽: 평평한 벽에 드문드문 벽돌
    tones(P, Z.WALL);
    for (let y = TOP - 6; y <= FY; y++) for (let x = 0; x < WW; x++) { if (!inRoom(x, y)) { if (inRoom(x - 1, y) || inRoom(x + 1, y) || inRoom(x, y + 1) || inRoom(x, y - 1)) { P.brush({ z: Z.SURFACE - 0.01 }); P.put(x, y, INK); P.brush({ z: Z.WALL }); } continue; }
      const i = Math.floor(x / VW), t = i === 3 ? [STONE[0], 0x4c4868, 0x6c688c] : [CAVE[1], CAVE[0], CAVE[2]]; let c = t[0];
      if (i === 0) { const [e, id] = stone(x, y, 24, 15, seed + 5); c = id > 0.62 && e > 0.16 ? CAVE[2] : e < 0.07 && id > 0.4 ? CAVE[0] : CAVE[1]; } else { const r = Math.floor(y / 7), u = x + (r & 1) * 8, q = Math.floor(u / 16), h = hash2(q, r, seed + i); if (h < 0.3) c = y % 7 === 6 || u % 16 === 0 ? t[1] : y % 7 === 0 ? t[2] : h < 0.12 ? t[2] : t[0]; }
      if (!inRoom(x, y - 3) || !inRoom(x - 3, y) || !inRoom(x + 3, y)) c = t[1]; P.put(x, y, c); }
  } };
  const rooms = { name: 'rooms', paint(ctx) {
    const P = ctx.layers.surface, z = (v) => tones(P, v);
    /** 외곽선, 바탕, 밝은 왼쪽 위, 어두운 오른쪽 아래 */
    const box = (x, y, w, h, r, m) => { P.rect(x - 1, y - 1, w + 2, h + 2, INK); P.rect(x, y, w, h, r[m]); P.rect(x, y, w, 1, r[m + 1]); P.rect(x, y, 1, h, r[m + 1]); if (h > 3) P.rect(x + 1, y + h - 1, w - 1, 1, r[m - 1]); if (w > 3) P.rect(x + w - 1, y + 1, 1, h - 1, r[m - 1]); };
    const form = (x0, y0, x1, y1, f, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!f(x, y) && (f(x - 1, y) || f(x + 1, y) || f(x, y - 1) || f(x, y + 1))) P.put(x, y, INK); else if (f(x, y)) P.put(x, y, c(x, y)); };
    const lamp = (x, y) => { z(Z.PROP); P.rect(x, y - 9, 1, 9, INK); P.rect(x - 3, y, 7, 8, INK); P.rect(x - 2, y + 1, 5, 6, FIRE[3]); P.rect(x - 1, y + 2, 3, 3, FIRE[4]); P.rect(x - 2, y + 6, 5, 1, FIRE[2]); };
    const crate = (x, y, w, h) => { z(Z.PROP); box(x, y - h, w, h, WOOD, 2); for (let q = 4; q < h - 1; q += 4) P.rect(x + 1, y - h + q, w - 2, 1, WOOD[1]); P.rect(x + 2, y - h + 1, 1, h - 2, WOOD[1]); P.rect(x + w - 3, y - h + 1, 1, h - 2, WOOD[1]); };
    const wood = (x, y, w, h) => { box(x, y, w, h, WOOD, 2); if (w > h) { P.rect(x + 8, y + (h >> 1), w * 0.3 | 0, 1, WOOD[1]); P.rect(x + (w * 0.55 | 0), y + (h >> 1), w * 0.3 | 0, 1, WOOD[1]); } else { P.rect(x + (w >> 1), y + 8, 1, h * 0.3 | 0, WOOD[1]); P.rect(x + (w >> 1), y + (h * 0.55 | 0), 1, h * 0.3 | 0, WOOD[1]); } };
    { // 0. 광산
      z(Z.WALL - 0.04); wood(30, TOP + 10, 7, FY - TOP - 10); wood(203, TOP + 10, 7, FY - TOP - 10); wood(24, TOP + 5, 192, 7); z(Z.WALL - 0.03); P.line(38, TOP + 24, 49, TOP + 13, INK, 5); P.line(202, TOP + 24, 191, TOP + 13, INK, 5); P.line(38, TOP + 24, 49, TOP + 13, WOOD[1], 3); P.line(202, TOP + 24, 191, TOP + 13, WOOD[1], 3);
      z(Z.PROP); for (let x = 16; x < 224; x += 11) { P.rect(x, FY - 2, 6, 3, INK); P.rect(x + 1, FY - 1, 4, 1, WOOD[2]); } P.rect(12, FY - 4, 216, 3, INK); P.rect(12, FY - 3, 216, 1, IRON[4]);
      z(Z.PROP - 0.015); for (const [x, y, r] of [[50, -21, 4], [57, -23, 4], [64, -21, 4]]) { P.disc(x, FY + y, r + 1, INK); P.disc(x, FY + y, r, ore[2]); P.rect(x - 2, FY + y - 2, 2, 2, ore[4]); P.rect(x, FY + y + 2, 3, 1, ore[1]); }
      z(Z.PROP - 0.02); form(42, FY - 20, 72, FY - 6, (x, y) => y >= FY - 19 && y <= FY - 7 && x >= 43 + (y - FY + 19) * 0.3 && x <= 71 - (y - FY + 19) * 0.3, (x, y) => IRON[y < FY - 16 ? 4 : x < 49 ? 3 : 2]); for (const x of [50, 64]) { P.disc(x, FY - 6, 4, INK); P.disc(x, FY - 6, 2.6, IRON[3]); P.rect(x - 1, FY - 7, 1, 1, INK); }
      lamp(56, TOP + 21); lamp(184, TOP + 21); }
    { // 1. 재련소
      const c = VW + 120, bk = (x, y, m) => { const r = Math.floor(y / 5), u = x + (r & 1) * 5; return y % 5 === 4 || u % 10 === 0 ? BRICK[m - 1] : hash2(Math.floor(u / 10), r, 4) < 0.22 ? BRICK[m + 1] : BRICK[m]; }; z(Z.WALL - 0.05); form(c - 15, TOP - 8, c + 15, FY - 40, (x, y) => Math.abs(x - c) < 14 && y > TOP - 7, (x, y) => (x > c + 8 ? BRICK[0] : bk(x, y, 1)));
      z(Z.PROP); const dome = (x, y) => { const v = (FY - y) / 58; return v <= 1 && y < FY && Math.abs(x - c) < 41 * Math.sqrt(Math.max(0, 1 - Math.max(0, v - 0.32) ** 2 * 2)); }; form(c - 44, FY - 60, c + 44, FY - 1, dome, (x, y) => (x > c + 27 ? bk(x, y, 1) : bk(x, y, 2)));
      z(Z.PROP - 0.01); box(c - 42, FY - 40, 84, 3, IRON, 3); box(c - 45, FY - 5, 90, 5, STONE, 2); const arch = (r, h) => (x, y) => { const dy = Math.max(0, FY - 18 - y); return y < FY - 5 && (x - c) ** 2 / (r * r) + dy * dy / (h * h) < 1; }; z(Z.PROP - 0.012); form(c - 24, FY - 40, c + 24, FY - 6, arch(21, 18), (x, y) => ((x * 3 + y * 5) % 17 < 2 ? STONE[1] : STONE[3])); z(Z.PROP - 0.014); form(c - 18, FY - 36, c + 18, FY - 6, arch(15.5, 13), () => CAVE[0]);
      crate(VW + 24, FY, 18, 13); crate(VW + 196, FY, 22, 14); crate(VW + 200, FY - 15, 14, 10); lamp(VW + 50, TOP + 20); lamp(VW + 190, TOP + 20); }
    { // 2. 대장간
      const x0 = VW * 2, c = x0 + 120; z(Z.PROP); box(x0 + 24, FY - 22, 42, 22, STONE, 2); for (const [x, y] of [[30, 16], [46, 16], [37, 10], [55, 10], [30, 4], [47, 4]]) P.rect(x0 + x, FY - y, 9, 1, STONE[1]); box(x0 + 21, FY - 26, 48, 4, STONE, 3);
      z(Z.WALL - 0.05); form(x0 + 18, TOP - 2, x0 + 72, TOP + 27, (x, y) => y > TOP - 3 && y < TOP + 26 && Math.abs(x - x0 - 45) < 9 + Math.max(0, y - TOP - 2) * 0.68, (x, y) => IRON[y > TOP + 22 ? 4 : x < x0 + 38 ? 2 : 1]);
      z(Z.PROP); box(c - 17, FY - 13, 34, 13, WOOD, 2); P.rect(c - 17, FY - 9, 34, 3, INK); P.rect(c - 17, FY - 8, 34, 1, IRON[3]);
      z(Z.WALL - 0.03); wood(x0 + 162, TOP + 15, 54, 4); for (let i = 0; i < 4; i++) { const x = x0 + 168 + i * 13, l = 14 + (i * 5) % 7; P.rect(x - 1, TOP + 21, 6, l + 1, INK); P.rect(x + 1, TOP + 21 + l, 2, 2, INK); P.rect(x, TOP + 21, 2, l, IRON[5]); P.rect(x + 2, TOP + 21, 2, l, IRON[3]); P.rect(x - 3, TOP + 19, 10, 3, INK); P.rect(x - 2, TOP + 20, 8, 1, GOLD[2]); }
      crate(x0 + 188, FY, 26, 15); z(Z.PROP); box(x0 + 164, FY - 17, 16, 17, WOOD, 2); for (const y of [13, 5]) { P.rect(x0 + 164, FY - y - 1, 16, 3, INK); P.rect(x0 + 164, FY - y, 16, 1, IRON[3]); } lamp(c, TOP + 13); }
    { // 3. 신전
      const x0 = VW * 3, c = x0 + 120; for (const x of [27, 58, 173, 204]) { z(Z.WALL - 0.04); box(x0 + x, TOP + 12, 9, FY - TOP - 12, STONE, 3); P.rect(x0 + x + 3, TOP + 14, 1, FY - TOP - 18, STONE[2]); P.rect(x0 + x + 6, TOP + 14, 1, FY - TOP - 18, STONE[2]); z(Z.WALL - 0.05); box(x0 + x - 3, TOP + 8, 15, 4, STONE, 3); box(x0 + x - 2, FY - 5, 13, 5, STONE, 3); }
      z(Z.PROP); box(c - 46, FY - 4, 92, 4, STONE, 2); box(c - 34, FY - 9, 68, 4, STONE, 3); box(c - 23, FY - 16, 46, 6, STONE, 2);
      z(Z.WALL - 0.06); for (const s of [-1, 1]) { const w = (x, y) => { const u = (x - c) * s, v = FY - y; return u > 3 && u < 26 && v > 34 - u * 0.12 + Math.max(0, u - 12) * 0.9 && v < 40 + u * 1.05 - Math.max(0, u - 21) * 3; }; form(c - 28, FY - 68, c + 28, FY - 28, w, (x, y) => (((x - c) * s + (FY - y) * 0.8) % 6 < 1.2 ? HOLY[1] : HOLY[2])); }
      form(c - 12, FY - 46, c + 12, FY - 17, (x, y) => { const v = FY - y; return v > 16 && v < 45 && Math.abs(x - c) < 9 - (v - 16) * 0.17; }, (x) => (x < c - 1 ? HOLY[3] : x < c + 4 ? HOLY[2] : HOLY[1])); form(c - 9, FY - 60, c + 9, FY - 43, (x, y) => (x - c) ** 2 / 56 + (y - FY + 51) ** 2 / 50 < 1, (x, y) => (y < FY - 53 || Math.abs(x - c) > 5 ? HOLY[2] : HOLY[3])); P.rect(c - 3, FY - 51, 2, 1, HOLY[0]); P.rect(c + 2, FY - 51, 2, 1, HOLY[0]); P.ellipse(c + 0.5, FY - 62, 7, 2.6, INK); P.ellipse(c + 0.5, FY - 62, 6, 1.8, GOLD[3]); P.rect(c - 3, FY - 62, 7, 1, INK);
      for (const x of [46, 78, 160, 192]) { const h = 7 + (x % 4); z(Z.PROP - 0.02); P.rect(x0 + x - 1, FY - h - 1, 4, h + 1, INK); P.rect(x0 + x, FY - h, 2, h, HOLY[3]); } }
  } };
  return [sky, far, under, rooms];
}
