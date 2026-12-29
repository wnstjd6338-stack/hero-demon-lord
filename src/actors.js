// 몬스터와 신의 도구: 픽셀코어의 createFigure로 매 프레임 조립합니다.
// 용사와 같은 그림체: 큰 머리, 짧은 몸, 한 도트 외곽선, 색은 네 단계까지, 눈은 세로 막대.
// 좌표는 u 앞쪽, v 위쪽, (0,0)이 두 발 사이의 땅.
import { createFigure, rampFrom } from './px.js';
import { INK, METAL, WOOD, IRON, HOLY, GOLD, FIRE, ROCK, BLOOD } from './world.js';
import { DEMON, DEMON_FLAME, stamp } from './art.js';
export { createHeroFig, HERO_RAMPS } from './hero.js';

const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, out = (k) => 1 - (1 - k) ** 3, sin = Math.sin, cos = Math.cos;

// ---- 몬스터 ----
const R4 = (...a) => rampFrom(a, a.length);
const C = {
  slime: R4(0x2f8f78, 0x5cc48c, 0x98e8a4, 0xe6ffd2), fur: R4(0xb08a94, 0xe0c4c0, 0xf8ece6, 0xffffff), pink: R4(0xc86a80, 0xf4a4ac, 0xffd6d0),
  gob: R4(0x4c7c3c, 0x7cb050, 0xb0d86c, 0xe2f4a4), rag: R4(0x6c4636, 0x9c6c4c, 0xc89c6c), web: R4(0x503878, 0x7c5cac, 0xac8cd8, 0xdcc8f8),
  bat: R4(0x4c3c84, 0x7460b4, 0xa490dc, 0xd8ccfa), bone: R4(0x9c8c98, 0xcfc4c0, 0xf2ece0, 0xffffff), hound: R4(0x5c2438, 0x8c3c48, 0xc06058, 0xec9c7c),
  magma: R4(0x4c3c4c, 0x786470, 0xa89498, 0xd4c4c0), ice: R4(0x5c94d8, 0x94c8f0, 0xc8ecfa, 0xffffff), yeti: R4(0x8ca4cc, 0xbcd0e8, 0xe6f0f8, 0xffffff),
  dark: R4(0x302a4c, 0x50487a, 0x7c74a8, 0xb4b0d4), wyv: R4(0x2c706c, 0x4ca484, 0x88d09c, 0xd0f0b8), wing: R4(0x84304c, 0xc05464, 0xec8c84),
  demon: R4(0x4a2f5a, 0x7a438b, 0x9a62a4, 0xcf87dd), eye: [0xfff6c0], glow: [0xffb040],
};
export const MON_RAMPS = { slime: [C.slime], rabbit: [C.fur, C.pink], goblin: [C.gob, C.rag], spider: [C.web, C.pink], bat: [C.bat, C.pink], skeleton: [C.bone, C.rag], hound: [C.hound], golem: [C.magma], wisp: [C.ice], yeti: [C.yeti, C.ice, C.pink], knight: [C.dark, C.wing], wyvern: [C.wyv, C.wing], demon: [C.demon, C.wing] };
const flat = (ramp, base, o = {}) => ({ ramp, flat: true, base, ...o });
const EYES = { ink: flat([INK], 0, { outline: false }), eye: flat(C.eye, 0, { outline: false }), glow: flat(C.glow, 0, { outline: false }), red: flat(BLOOD, 3, { outline: false }), blush: flat(C.pink, 1, { outline: false }) };
/** 바탕색은 네 단계 중 밝은 쪽: 용사처럼 환한 톤 */
const bright = (parts) => Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, p.flat || p.base !== undefined || p.ramp.length !== 4 ? p : { ...p, base: 2 }]));
const make = (size, parts, root) => createFigure({ size, root, outline: INK, light: [-0.6, -0.8], parts: bright(parts) });
/** 용사와 같은 세로 막대 눈 */
const bars = (f, P, u, v, gap = 7, h = 4, p = P.ink) => { f.poly([[u - 1, v], [u + 1, v], [u + 1, v + h], [u - 1, v + h]], p); f.poly([[u + gap - 1, v], [u + gap + 1, v], [u + gap + 1, v + h], [u + gap - 1, v + h]], p); };
/** 두 발 몬스터의 공통 몸: 짧은 다리, 작은 몸통, 큰 머리는 각자 그린다 */
function chibi(f, P, t, o, w, h, body, head, weapon, tilt = 0.9) {
  const c = t * 8, step = sin(c) * 2.6 * o.walk, bob = Math.abs(cos(c)) * 1.2 * o.walk, sh = h + 3 + bob;
  const A = o.wind ? 2.1 : o.lunge ? mix(2.1, -0.6, out(o.lunge)) : -0.8 + sin(t * 3) * 0.12, L = w * 0.55 + 2 + Math.max(0, sin(A)) * 6;
  f.capsule(-w * 0.9, sh - 2, -w * 1.15 - cos(c) * o.walk, sh - 6, 2.2, 2.4, P.far);
  f.ellipse(-w * 0.45 - step, 2 + Math.max(0, -cos(c)) * 1.6 * o.walk, 3.4, 2.4, P.far); f.ellipse(w * 0.5 + step, 2 + Math.max(0, cos(c)) * 1.6 * o.walk, 3.6, 2.5, P.near);
  body(sh, bob); head(sh, bob);
  const hx = w * 0.75 + cos(A) * L, hy = sh - 3 + sin(A) * L; weapon?.(hx, hy, A + tilt); f.capsule(w * 0.75, sh - 3, hx, hy, 2.2, 2.7, P.near);
}
const DEF = {
  slime() { const f = make([60, 52], { body: { ramp: C.slime }, shine: flat(C.slime, 3, { outline: false }), ...EYES }), P = f.part;
    return { f, r: 13, hop: 1, draw() { f.ellipse(0, 9, 13, 11, P.body); f.ellipse(0, 4, 15, 4.6, P.body); f.ellipse(-6, 15, 2.6, 1.6, P.shine, 0.4); bars(f, P, 2, 7, 8, 4); f.line(-2, 5, -1, 5, P.blush); f.line(13, 5, 13, 5, P.blush); f.line(5, 6, 7, 6, P.ink); } }; },
  rabbit() { const f = make([64, 66], { ear2: { ramp: C.fur, dim: 1 }, tail: { ramp: C.fur }, foot: { ramp: C.fur, dim: 1 }, body: { ramp: C.fur }, head: { ramp: C.fur }, ear: { ramp: C.fur }, inn: flat(C.pink, 1, { outline: false }), horn: { ramp: GOLD }, ...EYES }), P = f.part;
    return { f, r: 14, hop: 1.6, draw(t) { const e = sin(t * 4) * 1.5; f.capsule(-3, 24, -8 + e, 33, 2.6, 2.2, P.ear2); f.ellipse(-11, 6, 3, 3, P.tail); f.ellipse(-5, 2, 4.6, 2.2, P.foot); f.ellipse(6, 2, 3.4, 2.2, P.foot); f.ellipse(-1, 7, 9, 6, P.body); f.ellipse(2, 17, 11.5, 9, P.head); f.capsule(-1, 25, -4 + e, 36, 3, 2.4, P.ear); f.capsule(-1, 27, -3.4 + e, 35, 1, 0.8, P.inn); f.poly([[5, 24], [10, 23], [11, 33]], P.horn); bars(f, P, 4, 14, 7, 4); f.line(0, 13, 1, 13, P.blush); f.line(7, 13, 8, 13, P.inn); } }; },
  goblin() { const f = make([88, 72], { far: { ramp: C.gob, dim: 1 }, near: { ramp: C.gob }, body: { ramp: C.rag }, belt: flat(GOLD, 3, { outline: false }), ear: { ramp: C.gob }, head: { ramp: C.gob }, club: { ramp: WOOD }, spike: flat(IRON, 4, { outline: false }), ...EYES }), P = f.part;
    return { f, r: 14, draw(t, o) { chibi(f, P, t, o, 7, 9, (sh) => { f.poly([[-6, sh], [7, sh], [8, 4], [-8, 4]], P.body); f.line(-6, 8, 7, 8, P.belt); }, (sh) => { const w = sin(t * 5); f.poly([[-6, sh + 12], [-19, sh + 16 + w], [-6, sh + 5]], P.ear); f.ellipse(1, sh + 9, 11.5, 9, P.head); f.poly([[11, sh + 12], [19, sh + 15 + w], [11, sh + 6]], P.ear); bars(f, P, 2, sh + 5, 7, 5); f.line(4, sh + 2, 8, sh + 2, P.ink); f.line(4, sh + 3, 4, sh + 3, P.eye); }, (x, y, a) => { f.capsule(x, y, x + cos(a) * 11, y + sin(a) * 11, 1.5, 3.6, P.club); f.line(x + cos(a) * 11 + 1, y + sin(a) * 11 + 1, x + cos(a) * 11 + 1, y + sin(a) * 11 + 1, P.spike); }); } }; },
  spider() { const f = make([88, 56], { far: { ramp: C.web, dim: 1 }, ab: { ramp: C.web }, mark: flat(C.pink, 1, { outline: false }), near: { ramp: C.web }, head: { ramp: C.web }, fang: flat(C.bone, 3), ...EYES }), P = f.part;
    return { f, r: 16, draw(t, o) { const leg = (i, p, d) => { const s = [-1, -0.45, 0.5, 1][i], w = sin(t * 9 + i * 1.7 + d) * 2.2 * o.walk, up = o.wind && i === 3 ? 11 : 0; f.capsule(s * 5, 9, s * 15, 17 + (i % 2) * 2 + up * 0.7, 1.7, 1.5, p); f.capsule(s * 15, 17 + (i % 2) * 2 + up * 0.7, s * 19 + w + up * 0.3, 1 + up, 1.5, 1.2, p); }; for (let i = 0; i < 4; i++) leg(i, P.far, 2); f.ellipse(-9, 15, 10, 9, P.ab); f.poly([[-12, 19], [-9, 15], [-6, 19]], P.mark); f.poly([[-12, 11], [-9, 15], [-6, 11]], P.mark); for (let i = 0; i < 4; i++) leg(i, P.near, 0); f.ellipse(6, 11, 9, 7.6, P.head); f.capsule(8, 4, 8, 2, 1, 0.8, P.fang); f.capsule(12, 5, 12, 3, 1, 0.8, P.fang); bars(f, P, 5, 9, 6, 4); f.line(2, 14, 2, 14, P.red); f.line(8, 15, 8, 15, P.red); } }; },
  bat() { const f = make([88, 60], { wf: { ramp: C.bat, dim: 1 }, ear: { ramp: C.bat }, body: { ramp: C.bat }, inn: flat(C.pink, 1, { outline: false }), wn: { ramp: C.bat }, fang: flat(C.bone, 3, { outline: false }), ...EYES }), P = f.part;
    return { f, r: 13, fly: 16, draw(t) { const b = sin(t * 15) * 9, w = (p, d) => f.poly([[-3, 14], [-13 + d, 18 + b], [-27 + d, 13 + b * 1.3], [-22 + d, 8 + b * 0.8], [-16 + d, 9 + b * 0.5], [-10 + d, 5 + b * 0.2], [-3, 7]], p); w(P.wf, 5); f.poly([[-5, 17], [-6, 27], [2, 20]], P.ear); f.poly([[4, 20], [9, 27], [10, 16]], P.ear); f.ellipse(2, 11, 10.5, 9.4, P.body); f.line(-4, 21, -4, 23, P.inn); f.line(8, 21, 8, 23, P.inn); w(P.wn, -2); bars(f, P, 2, 9, 7, 4); f.line(4, 7, 7, 7, P.ink); f.line(4, 6, 4, 6, P.fang); f.line(7, 6, 7, 6, P.fang); } }; },
  skeleton() { const f = make([92, 76], { cloak: { ramp: C.rag }, far: { ramp: C.bone, dim: 1 }, body: { ramp: C.bone, dim: 1 }, gap: flat([INK], 0, { outline: false }), near: { ramp: C.bone }, head: { ramp: C.bone }, sword: { ramp: IRON, base: 3 }, hilt: flat(GOLD, 3), ...EYES }), P = f.part;
    return { f, r: 14, draw(t, o) { f.poly([[2, 16], [-8, 16], [-13 + sin(t * 4), 3], [-3, 4]], P.cloak); chibi(f, P, t, o, 6, 9, (sh) => { f.poly([[-6, sh], [7, sh], [5, 4], [-4, 4]], P.body); for (const v of [3, 6]) f.line(-3, sh - v, 5, sh - v, P.gap); }, (sh) => { f.ellipse(1, sh + 10, 11, 9, P.head); f.poly([[-3, sh + 4], [8, sh + 4], [7, sh], [-1, sh]], P.head); f.ellipse(2, sh + 9, 2, 2.8, P.gap); f.ellipse(9, sh + 9, 1.8, 2.8, P.gap); f.line(2, sh + 9, 2, sh + 9, P.red); f.line(9, sh + 9, 9, sh + 9, P.red); for (const u of [1, 4]) f.line(u, sh + 1, u, sh + 2, P.gap); }, (x, y, a) => { f.capsule(x, y, x + cos(a) * 14, y + sin(a) * 14, 1.9, 1.3, P.sword); f.capsule(x + cos(a) * 3 - sin(a) * 3, y + sin(a) * 3 + cos(a) * 3, x + cos(a) * 3 + sin(a) * 3, y + sin(a) * 3 - cos(a) * 3, 0.9, 0.9, P.hilt); }); } }; },
  hound() { const f = make([92, 64], { far: { ramp: C.hound, dim: 1 }, tail: { ramp: FIRE, base: 3 }, body: { ramp: C.hound }, near: { ramp: C.hound }, mane: { ramp: FIRE, base: 3 }, ear: { ramp: C.hound, dim: 1 }, head: { ramp: C.hound }, fang: flat(C.bone, 3), ...EYES }), P = f.part;
    return { f, r: 17, draw(t, o) { const leg = (u, p, d) => { const a = sin(t * 11 + d) * 3.4 * o.walk; f.capsule(u, 9, u + a, 2.4, 2.8, 2.5, p); }; leg(-10, P.far, 2); leg(5, P.far, 4); for (let i = 0; i < 3; i++) f.capsule(-13, 13, -20 - i * 1.6, 15 + i * 4 + sin(t * 12 + i) * 2, 2.8, 1, P.tail); f.ellipse(-3, 11, 12.5, 6.4, P.body); leg(-8, P.near, 0); leg(7, P.near, 3); for (let i = 0; i < 4; i++) f.capsule(4 - i * 2, 20 - i * 2, -3 - i * 3, 29 - i * 5 + sin(t * 14 + i * 2) * 2, 3.4, 1, P.mane); f.poly([[3, 24], [2, 33], [9, 27]], P.ear); f.poly([[13, 27], [18, 32], [18, 23]], P.ear); f.ellipse(10, 19, 10.5, 8.6, P.head); f.ellipse(17, 15, 6, 4.4, P.head); bars(f, P, 9, 17, 7, 4); f.line(21, 17, 22, 17, P.ink); f.capsule(15, 11, 15, 10 - (o.wind ? 1.5 : 0), 0.9, 0.7, P.fang); f.capsule(20, 11, 20, 10 - (o.wind ? 1.5 : 0), 0.9, 0.7, P.fang); } }; },
  golem() { const f = make([104, 84], { far: { ramp: C.magma, dim: 1 }, body: { ramp: C.magma }, head: { ramp: C.magma }, near: { ramp: C.magma }, hot: flat(FIRE, 3, { outline: false }), ...EYES }), P = f.part;
    return { f, r: 19, draw(t, o) { const w = sin(t * 5) * 2.6 * o.walk, a = o.wind ? 16 : o.lunge ? mix(16, -5, out(o.lunge)) : sin(t * 3) * 1.4; f.ellipse(-17, 12 + a * 0.5, 6, 6, P.far); f.ellipse(-7 - w, 4, 5.4, 4.6, P.far); f.ellipse(7 + w, 4, 5.6, 4.8, P.near); f.poly([[-14, 17], [-10, 27], [11, 27], [15, 17], [9, 5], [-8, 5]], P.body); f.poly([[-11, 26], [-13, 38], [-6, 45], [10, 45], [16, 38], [14, 26]], P.head); f.ellipse(1, 15, 4, 4, P.hot); f.line(-10, 42, -6, 37, P.hot); f.line(-6, 37, -8, 33, P.hot); f.line(-9, 22, -4, 18, P.hot); f.line(9, 22, 5, 18, P.hot); f.poly([[1, 32], [4, 32], [4, 37], [1, 37]], P.hot); f.poly([[9, 32], [12, 32], [12, 37], [9, 37]], P.hot); f.ellipse(19, 12 + a, 7, 7, P.near); f.line(16, 14 + a, 20, 11 + a, P.hot); } }; },
  wisp() { const f = make([72, 72], { back: { ramp: C.ice, dim: 1 }, core: { ramp: C.ice }, shard: { ramp: C.ice }, ...EYES }), P = f.part;
    return { f, r: 14, fly: 9, draw(t) { for (let i = 0; i < 5; i++) { const a = t * 2.2 + i * TAU / 5, u = cos(a) * 17, v = 15 + sin(a) * 5; f.poly([[u - 2.4, v], [u, v - 5], [u + 2.4, v], [u, v + 5]], sin(a) > 0 ? P.back : P.shard); } f.poly([[-9, 24], [-15, 33], [-3, 30]], P.back); f.poly([[9, 24], [15, 33], [3, 30]], P.back); f.poly([[-11, 18], [-8, 10], [0, 1 + sin(t * 5)], [8, 10], [11, 18], [8, 27], [0, 34], [-8, 27]], P.core); bars(f, P, -1, 14, 7, 5); f.line(-4, 13, -3, 13, P.blush); f.line(9, 13, 9, 13, P.blush); } }; },
  yeti() { const f = make([104, 84], { far: { ramp: C.yeti, dim: 1 }, body: { ramp: C.yeti }, near: { ramp: C.yeti }, horn: { ramp: C.bone, dim: 1 }, head: { ramp: C.yeti }, face: flat(C.ice, 1), ...EYES }), P = f.part;
    return { f, r: 19, draw(t, o) { const w = sin(t * 5) * 2.6 * o.walk, a = o.wind ? 19 : o.lunge ? mix(19, -5, out(o.lunge)) : sin(t * 3) * 1.6; f.capsule(-11, 20, -17, 10 + a * 0.5, 4.6, 5, P.far); f.ellipse(-7 - w, 3.4, 5.4, 4, P.far); f.ellipse(8 + w, 3.4, 5.6, 4.2, P.near); f.ellipse(0, 14, 13.5, 12, P.body); f.capsule(-6, 42, -13, 47, 2.8, 1.2, P.horn); f.capsule(13, 42, 19, 47, 2.8, 1.2, P.horn); f.ellipse(3, 33, 14.5, 12, P.head); f.poly([[-4, 43], [-2, 48], [2, 44], [5, 49], [9, 43]], P.head); f.ellipse(7, 31, 8.4, 6.4, P.face); bars(f, P, 4, 30, 7, 4); f.line(6, 28, 10, 28, P.ink); f.line(6, 27, 6, 27, P.eye); f.line(10, 27, 10, 27, P.eye); f.capsule(12, 20, 18, 9 + a, 5, 5.4, P.near); } }; },
  knight() { const f = make([108, 84], { cape: { ramp: C.wing }, far: { ramp: C.dark, dim: 1 }, body: { ramp: C.dark }, gold: flat(GOLD, 3, { outline: false }), near: { ramp: C.dark }, plume: { ramp: C.wing }, horn: { ramp: C.dark, dim: 1 }, head: { ramp: C.dark }, slit: flat([INK], 0, { outline: false }), blade: { ramp: C.dark, base: 2 }, edge: flat(BLOOD, 3, { outline: false }), ...EYES }), P = f.part;
    return { f, r: 16, draw(t, o) { const w = sin(t * 3) * 2; f.poly([[4, 17], [-9, 17], [-17 + w, 2], [-4, 3]], P.cape); chibi(f, P, t, o, 8, 11, (sh) => { f.poly([[-8, sh + 1], [10, sh + 1], [8, 4], [-7, 4]], P.body); f.line(-6, 8, 8, 8, P.gold); f.ellipse(-8, sh, 4.4, 3.8, P.body); }, (sh) => { f.capsule(-2, sh + 19, -14, sh + 20 + w, 3.4, 1.4, P.plume); f.capsule(-9, sh + 14, -15, sh + 19, 2.4, 1, P.horn); f.poly([[-10, sh + 3], [-12, sh + 13], [-5, sh + 20], [8, sh + 20], [14, sh + 13], [13, sh + 4], [8, sh], [-6, sh]], P.head); f.poly([[-1, sh + 6], [13, sh + 6], [13, sh + 11], [-1, sh + 11]], P.slit); bars(f, P, 4, sh + 7, 6, 3, P.red); f.line(6, sh + 13, 6, sh + 18, P.gold); }, (x, y, a) => { const c = cos(a), s = sin(a); f.capsule(x - c * 3, y - s * 3, x + c * 21, y + s * 21, 3, 2.2, P.blade); f.line(x + c * 6, y + s * 6, x + c * 20, y + s * 20, P.edge); f.capsule(x + c * 4 - s * 5, y + s * 4 + c * 5, x + c * 4 + s * 5, y + s * 4 - c * 5, 1.3, 1.3, P.blade); }, 0.7); } }; },
  wyvern() { const f = make([116, 92], { wf: { ramp: C.wing, dim: 1 }, tail: { ramp: C.wyv }, far: { ramp: C.wyv, dim: 1 }, body: { ramp: C.wyv }, belly: flat(GOLD, 4, { outline: false }), near: { ramp: C.wyv }, horn: { ramp: C.bone, dim: 1 }, head: { ramp: C.wyv }, wn: { ramp: C.wing }, fang: flat(C.bone, 3), ...EYES }), P = f.part;
    return { f, r: 19, fly: 9, draw(t, o) { const b = sin(t * 7) * 12, w = (p, d) => f.poly([[-4, 20], [-12 + d, 34 + b * 0.6], [-32 + d, 35 + b], [-28 + d, 26 + b * 0.7], [-21 + d, 25 + b * 0.5], [-18 + d, 17 + b * 0.3], [-9, 13]], p); w(P.wf, 9); for (let i = 0; i < 4; i++) f.capsule(-8 - i * 5, 10 - i + sin(t * 4 - i * 0.7) * i, -13 - i * 5, 9 - i + sin(t * 4 - (i + 1) * 0.7) * (i + 1), 4.2 - i * 0.8, 3.4 - i * 0.8, P.tail); f.ellipse(-5, 3 + sin(t * 4), 3, 3.4, P.far); f.ellipse(-1, 12, 10.5, 9, P.body); f.ellipse(4, 11, 4.4, 5.4, P.belly); f.ellipse(4, 3 + sin(t * 4 + 1), 3.2, 3.6, P.near); const n = o.wind ? -3 : o.lunge ? 6 * out(o.lunge) : 0; f.capsule(2 + n, 36, -4 + n, 43, 2.4, 1, P.horn); f.capsule(11 + n, 37, 12 + n, 44, 2.2, 1, P.horn); f.ellipse(6 + n, 28, 11.5, 9.6, P.head); f.ellipse(14 + n, 24, 7, 5, P.head); const j = o.wind || o.lunge ? 1.5 : 0; f.capsule(12 + n, 19, 12 + n, 18 - j, 0.9, 0.7, P.fang); f.capsule(18 + n, 19, 18 + n, 18 - j, 0.9, 0.7, P.fang); bars(f, P, 6 + n, 26, 7, 5); f.line(19 + n, 26, 19 + n, 26, P.ink); w(P.wn, -1); } }; },
};
/** 마왕: 받은 그림을 그대로 쓰고 날개, 숨, 손 위의 불꽃만 움직입니다. 그림은 왼쪽을 봅니다 */
function createDemon() {
  let s = /** @type {any} */ (null); const CX = 33, H = DEMON.rows.length, w = DEMON.rows[0].length, fw = DEMON_FLAME.rows[0].length;
  const hash = (i, j) => { const v = sin(i * 12.99 + j * 78.23) * 43758.5; return v - Math.floor(v); };
  const draw = (b, x, y) => {
    const { t, f, sq } = s, flip = f.face > 0, dir = flip ? 1 : -1, X = x - (flip ? w - 1 - CX : CX), Y = y - H + 1;
    if (s.portrait) { stamp(b, DEMON, X, Y, { flip, keep: (i, j) => j < 36 && i > 7 && i < 58 && !(i < 15 && j > 18) }); return; }
    const wind = f.act === 'wind' ? out(Math.min(1, f.t / 0.3)) : 0, lunge = f.act === 'lunge' ? out(Math.min(1, f.t / 0.2)) : 0, lean = (lunge * 8 - wind * 4) * dir;
    const breath = Math.max(0, Math.min(3, Math.round(0.5 + sin(t * 2.4) * 0.5 + Math.max(0, -sq) * 8 + wind * 1.5))), dx = (j) => Math.round(lean * (1 - j / H) ** 1.3);
    const wing = (i, j) => { const d = i < 17 && j > 41 ? 17 - i : i > 53 && j > 33 ? i - 53 : 0; return Math.round(sin(t * 3.2 - d * 0.22) * d * 0.13 - wind * d * 0.25 + lunge * d * 0.15); };
    const keep = f.act === 'die' ? (i, j) => hash(i, j) > f.gone * 1.1 : undefined, part = (a, c, v) => stamp(b, { pal: DEMON.pal, rows: DEMON.rows.slice(a, c) }, X, Y + a + v, { flip, dx: (j) => dx(j + a), dy: (i, j) => wing(i, j + a), keep: keep && ((i, j) => keep(i, j + a)) });
    part(46, H, 0); part(0, 47, breath);
    if (f.act === 'die') return;
    const k = 1 + wind * 0.55, fly = lunge * 34, W = Math.round(fw * k), fx = x + dir * (CX - 7 + fly) - (W >> 1) + dx(28), fy = Y + 36 - Math.round(DEMON_FLAME.rows.length * k) + breath + Math.round(sin(t * 3) * 1.4) + Math.round(lunge * 14);
    if (lunge < 0.96) stamp(b, DEMON_FLAME, fx, fy, { flip, k: k > 1.04 ? k : 1, dx: (j) => Math.round(sin(t * 10 + j * 0.6) * (1 - j / 17) * 1.6) });
    for (let i = 0; i < 5; i++) { const u = (t * 0.55 + i / 5) % 1, q = i * 2.4; b.rect(Math.round(x + dir * (CX - 6 + sin(q + t) * 9)), Math.round(Y + 38 - u * 34), u < 0.5 ? 2 : 1, u < 0.7 ? 2 : 1, u < 0.5 ? 0x9042a0 : 0x7a438b); }
  };
  return { fig: { draw }, r: 30, fly: 3, hop: 0, aura: true, build(f, t, sq) { s = { f, t: t + f.seed, sq, portrait: f.portrait }; }, lift: (f, t) => 2 + Math.round(sin((t + f.seed) * 2) * 1.5) };
}
export function createMonster(id) {
  if (id === 'demon') return createDemon();
  const d = DEF[id](), pose = { sy: 1, sx: 1, shear: 0, rot: 0, turn: -1 }, o = { walk: 0, wind: false, lunge: 0 };
  return { fig: d.f, r: d.r, fly: d.fly ?? 0, hop: d.hop ?? 0,
    build(f, t, sq) {
      o.walk = f.act === 'idle' || f.act === 'enter' ? 1 : 0; o.wind = f.act === 'wind'; o.lunge = f.act === 'lunge' ? Math.min(1, f.t / 0.16) : 0;
      let sy = 1 + sq, shear = 0; if (o.wind) { const w = out(Math.min(1, f.t / 0.3)); sy *= 1 - 0.2 * w; shear = -0.2 * w; } else if (o.lunge) { shear = 0.32; sy *= 1.06; }
      if (d.hop && o.walk) { const h = sin((t + f.seed) * 7); sy *= 1 + 0.13 * h; }
      const z = f.act === 'die' ? 1 - f.gone * 0.75 : 1; pose.sy = sy * z; pose.sx = z / Math.sqrt(Math.max(0.3, sy)); pose.shear = shear; pose.turn = f.face; pose.rot = f.act === 'die' ? -f.gone * 1.2 : 0;
      d.f.begin(pose); d.draw(t + f.seed, o); d.f.finish();
    },
    /** 떠 있거나 뛰는 높이 */
    lift(f, t) { return (d.fly ? d.fly + sin((t + f.seed) * 4) * 3 : 0) + (d.hop && (f.act === 'idle' || f.act === 'enter') ? Math.max(0, sin((t + f.seed) * 7 - 0.7)) * 7 * d.hop : 0); } };
}

// ---- 신의 도구 ----
const K = 0.74;                                          // 용사와 어울리는 크기
export function createPick(tier) {
  const f = make([150, 150], { haft: { ramp: WOOD }, wrap: { ramp: GOLD }, head: { ramp: METAL[tier], finish: 'metal', base: 3 }, gem: { ramp: HOLY, flat: true, base: 3 } }, [75, 75]), P = f.part;
  return { fig: f, build(rot, sq) { f.begin({ rot, sy: K * (1 + sq), sx: K * (1 - sq * 0.5), turn: 1 }); f.capsule(0, -10, 0, 44, 2.6, 2.6, P.haft); f.capsule(0, 34, 0, 37, 3.6, 3.6, P.wrap); f.poly([[-26, 34], [-22, 41], [-10, 48], [0, 50], [10, 48], [22, 41], [26, 34], [16, 39], [6, 42], [-6, 42], [-16, 39]], P.head); f.ellipse(0, 46, 2.4, 2.4, P.gem); f.capsule(0, -12, 0, -8, 3.6, 3.6, P.wrap); f.finish(); } };
}
export function createRock(tier, seed) {
  const M = tier === 'gold' ? GOLD : METAL[tier];
  const f = make([116, 92], { back: { ramp: M, finish: 'gloss', dim: 1 }, rock: { ramp: ROCK, base: 3 }, face: { ramp: ROCK, base: 4, seam: false }, gem: { ramp: M, finish: 'metal', base: 3 }, crack: { ramp: [INK], flat: true, outline: false } }, [58, 86]), P = f.part, h = (i) => { const x = sin((i + 1) * 91.7 + seed * 13.1) * 43758.5; return x - Math.floor(x); };
  const top = [[-36, 0], [-39, 14 + h(1) * 5], [-30, 29 + h(2) * 6], [-13, 40 + h(3) * 7], [8, 43 + h(4) * 6], [26, 33 + h(5) * 6], [37, 17 + h(6) * 5], [36, 0]];
  const gems = Array.from({ length: 7 }, (_, i) => [-26 + i * 8.6 + h(i + 10) * 4, 9 + h(i + 20) * 19 + (i > 1 && i < 5 ? 6 : 0), (h(i + 30) - 0.5) * 1.6, 5 + h(i + 40) * 4]);
  return { fig: f, build(sq, hp, shake) {
    f.begin({ sy: K * (1 + sq), sx: K * (1 - sq * 0.6), shear: shake, turn: 1 });
    for (const [u, r, l] of [[-20, 0.5, 15], [2, -0.12, 19], [22, -0.6, 14]]) { const v = 30 + (u === 2 ? 8 : 0), x = u - Math.sin(r) * l, y = v + Math.cos(r) * l; f.poly([[u - 5, v], [x - 3, y - 4], [x, y], [x + 3, y - 5], [u + 5, v]], P.back); }
    f.poly(top, P.rock); f.poly([[-30, 3], [-27, 20], [-10, 32], [4, 30], [-2, 12], [-14, 2]], P.face);
    for (const [u, v, a, l] of gems) { const c = Math.sin(a), s = Math.cos(a); f.poly([[u - s * 3.2, v + c * 3.2], [u - s * 2.6 + c * l, v + c * 2.6 + s * l], [u + c * (l + 4), v + s * (l + 4)], [u + s * 2.6 + c * l, v - c * 2.6 + s * l], [u + s * 3.2, v - c * 3.2]], P.gem); }
    const lines = [[2, 42, -4, 30], [-4, 30, 5, 22], [5, 22, -3, 10], [5, 22, 20, 17], [-4, 30, -19, 24], [20, 17, 29, 6], [-3, 10, -12, 2]]; for (let i = 0; i < Math.ceil((1 - hp) * 7.4); i++) if (lines[i]) f.line(...lines[i], P.crack);
    f.finish(); } };
}
export function createForge() {
  const f = make([96, 60], { foot: { ramp: IRON, base: 2 }, body: { ramp: IRON, finish: 'metal', base: 3 } }, [48, 54]), P = f.part, h = make([120, 120], { haft: { ramp: WOOD }, head: { ramp: IRON, finish: 'metal', base: 4 }, band: { ramp: GOLD, flat: true }, cuff: { ramp: GOLD }, hand: { ramp: HOLY } }, [60, 60]), Q = h.part;
  return { anvil: f, hammer: h,
    buildAnvil(sq) { f.begin({ sy: K * (1 + sq), sx: K * (1 - sq * 0.5) }); f.poly([[-14, 0], [14, 0], [9, 5], [-9, 5]], P.foot); f.poly([[-7, 4], [7, 4], [9, 12], [-9, 12]], P.body); f.poly([[-20, 11], [19, 11], [34, 19], [20, 20], [-20, 20]], P.body); f.finish(); },
    buildHammer(rot) { h.begin({ rot, sx: K, sy: K }); h.capsule(0, -4, 0, 30, 2.2, 2.2, Q.haft); h.poly([[-13, 28], [11, 28], [11, 42], [-13, 42]], Q.head); h.line(-9, 28, -9, 41, Q.band); h.line(7, 28, 7, 41, Q.band); h.capsule(6, -6, 13, -13, 5, 6, Q.cuff); h.ellipse(1, -1, 6, 6, Q.hand); for (let i = 0; i < 3; i++) h.capsule(-3, 3 - i * 3.4, 3, 4 - i * 3.4, 1.9, 1.9, Q.hand); h.finish(); } };
}
export function createBellows() {
  const f = make([84, 52], { back: { ramp: WOOD, dim: 1 }, skin: { ramp: C.rag, pattern: (u) => (Math.round(u) % 5 === 0 ? -1 : 0) }, wood: { ramp: WOOD }, tip: { ramp: IRON } }, [42, 46]), P = f.part;
  return { fig: f, build(k) { const h = 7 + (1 - k) * 15; f.begin({ sx: K, sy: K }); f.poly([[-22, 4], [16, 6], [16, 9], [-22, 6 + h]], P.skin); f.poly([[-26, 3], [18, 6], [18, 3], [-26, 0]], P.back); f.poly([[-26, 6 + h], [18, 9], [18, 12], [-26, 10 + h]], P.wood); f.capsule(16, 8, 30, 8, 3, 1.8, P.tip); f.finish(); } };
}
