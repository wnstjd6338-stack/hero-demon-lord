// 몬스터와 신의 도구: 픽셀코어의 createFigure로 매 프레임 조립합니다.
// 용사와 같은 그림체: 큰 머리, 짧은 몸, 한 도트 외곽선, 색은 네 단계까지, 눈은 세로 막대.
// 좌표는 u 앞쪽, v 위쪽, (0,0)이 두 발 사이의 땅.
import { MON } from './data.js';
import { createFigure, rampFrom } from './px.js';
import { INK, METAL, WOOD, IRON, HOLY, GOLD, FIRE, ROCK, BLOOD } from './world.js';
import { DEMON, DEMON_FLAME, MOBS, stamp } from './art.js';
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
export const MON_RAMPS = { slime: [R4(0x5b68a7, 0x7e91e8, 0xb8c7fd, 0xfefefe)], rabbit: [R4(0x8d68b0, 0xbe8fd5, 0xddc7ed, 0xfef8fc)], goblin: [R4(0x4d5d52, 0x718465, 0x96ab77, 0xc4d698), R4(0x523d54, 0x885e60, 0xa87c74)], spider: [R4(0x413256, 0x5f4a71, 0x80658b, 0xb49cc0), R4(0xc25e70, 0xf37075, 0xfc8b70)], bat: [R4(0x453663, 0x60487f, 0x845881, 0xb890b8), R4(0xc25e70, 0xe36e7f, 0xf7767b)], skeleton: [R4(0x917d94, 0xb2a0af, 0xe3cecf, 0xfcecea), C.rag], hound: [R4(0x5e4a6f, 0xc25e70, 0xed666c, 0xffa559)], golem: [R4(0x554264, 0xbd6447, 0xfd974d, 0xfed952)], wisp: [R4(0x769dfb, 0xa2b8fc, 0xcdd7fd, 0xffffff)], yeti: [R4(0x6d74c2, 0xb1b4ef, 0xc9caf7, 0xffffff), C.ice], knight: [C.dark, C.wing], wyvern: [C.wyv, C.wing], demon: [C.demon, C.wing] };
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
  knight() { const f = make([108, 84], { cape: { ramp: C.wing }, far: { ramp: C.dark, dim: 1 }, body: { ramp: C.dark }, gold: flat(GOLD, 3, { outline: false }), near: { ramp: C.dark }, plume: { ramp: C.wing }, horn: { ramp: C.dark, dim: 1 }, head: { ramp: C.dark }, slit: flat([INK], 0, { outline: false }), blade: { ramp: C.dark, base: 2 }, edge: flat(BLOOD, 3, { outline: false }), ...EYES }), P = f.part;
    return { f, r: 16, draw(t, o) { const w = sin(t * 3) * 2; f.poly([[4, 17], [-9, 17], [-17 + w, 2], [-4, 3]], P.cape); chibi(f, P, t, o, 8, 11, (sh) => { f.poly([[-8, sh + 1], [10, sh + 1], [8, 4], [-7, 4]], P.body); f.line(-6, 8, 8, 8, P.gold); f.ellipse(-8, sh, 4.4, 3.8, P.body); }, (sh) => { f.capsule(-2, sh + 19, -14, sh + 20 + w, 3.4, 1.4, P.plume); f.capsule(-9, sh + 14, -15, sh + 19, 2.4, 1, P.horn); f.poly([[-10, sh + 3], [-12, sh + 13], [-5, sh + 20], [8, sh + 20], [14, sh + 13], [13, sh + 4], [8, sh], [-6, sh]], P.head); f.poly([[-1, sh + 6], [13, sh + 6], [13, sh + 11], [-1, sh + 11]], P.slit); bars(f, P, 4, sh + 7, 6, 3, P.red); f.line(6, sh + 13, 6, sh + 18, P.gold); }, (x, y, a) => { const c = cos(a), s = sin(a); f.capsule(x - c * 3, y - s * 3, x + c * 21, y + s * 21, 3, 2.2, P.blade); f.line(x + c * 6, y + s * 6, x + c * 20, y + s * 20, P.edge); f.capsule(x + c * 4 - s * 5, y + s * 4 + c * 5, x + c * 4 + s * 5, y + s * 4 - c * 5, 1.3, 1.3, P.blade); }, 0.7); } }; },
  wyvern() { const f = make([116, 92], { wf: { ramp: C.wing, dim: 1 }, tail: { ramp: C.wyv }, far: { ramp: C.wyv, dim: 1 }, body: { ramp: C.wyv }, belly: flat(GOLD, 4, { outline: false }), near: { ramp: C.wyv }, horn: { ramp: C.bone, dim: 1 }, head: { ramp: C.wyv }, wn: { ramp: C.wing }, fang: flat(C.bone, 3), ...EYES }), P = f.part;
    return { f, r: 19, fly: 9, draw(t, o) { const b = sin(t * 7) * 12, w = (p, d) => f.poly([[-4, 20], [-12 + d, 34 + b * 0.6], [-32 + d, 35 + b], [-28 + d, 26 + b * 0.7], [-21 + d, 25 + b * 0.5], [-18 + d, 17 + b * 0.3], [-9, 13]], p); w(P.wf, 9); for (let i = 0; i < 4; i++) f.capsule(-8 - i * 5, 10 - i + sin(t * 4 - i * 0.7) * i, -13 - i * 5, 9 - i + sin(t * 4 - (i + 1) * 0.7) * (i + 1), 4.2 - i * 0.8, 3.4 - i * 0.8, P.tail); f.ellipse(-5, 3 + sin(t * 4), 3, 3.4, P.far); const n = o.wind ? -3 : o.lunge ? 6 * out(o.lunge) : 0; f.capsule(1, 14, 5 + n * 0.8, 26, 6, 5.4, P.body); f.ellipse(-1, 12, 10.5, 9, P.body); f.ellipse(4, 11, 4.4, 5.4, P.belly); f.ellipse(4, 3 + sin(t * 4 + 1), 3.2, 3.6, P.near); f.capsule(2 + n, 36, -4 + n, 43, 2.4, 1, P.horn); f.capsule(11 + n, 37, 12 + n, 44, 2.2, 1, P.horn); f.ellipse(6 + n, 28, 11.5, 9.6, P.head); f.ellipse(14 + n, 24, 7, 5, P.head); const j = o.wind || o.lunge ? 1.5 : 0; f.capsule(12 + n, 19, 12 + n, 18 - j, 0.9, 0.7, P.fang); f.capsule(18 + n, 19, 18 + n, 18 - j, 0.9, 0.7, P.fang); bars(f, P, 6 + n, 26, 7, 5); f.line(19 + n, 26, 19 + n, 26, P.ink); w(P.wn, -1); } }; },
};
/** 마왕: 받은 그림을 그대로 쓰고 날개, 숨, 손 위의 불꽃만 움직입니다. 그림은 왼쪽을 봅니다 */
function createDemon() {
  let s = /** @type {any} */ (null); const CX = 33, H = DEMON.rows.length, w = DEMON.rows[0].length, fw = DEMON_FLAME.rows[0].length;
  const draw = (b, x, y) => {
    const { t, f, sq } = s, flip = f.face > 0, dir = flip ? 1 : -1, X = x - (flip ? w - 1 - CX : CX), Y = y - H + 1;
    if (s.portrait) { stamp(b, DEMON, X, Y, { flip, keep: (i, j) => j < 36 && i > 7 && i < 58 && !(i < 15 && j > 18) }); return; }
    const wind = f.act === 'wind' ? out(Math.min(1, f.t / 0.3)) : 0, lunge = f.act === 'lunge' ? out(Math.min(1, f.t / 0.2)) : 0, lean = (lunge * 8 - wind * 4) * dir;
    const breath = Math.max(0, Math.min(3, Math.round(0.5 + sin(t * 2.4) * 0.5 + Math.max(0, -sq) * 8 + wind * 1.5))), dx = (j) => Math.round(lean * (1 - j / H) ** 1.3);
    const wing = (i, j) => { const d = i < 17 && j > 41 ? 17 - i : i > 53 && j > 33 ? i - 53 : 0; return Math.round(sin(t * 3.2 - d * 0.22) * d * 0.13 - wind * d * 0.25 + lunge * d * 0.15); };
    const keep = f.act === 'die' ? (i, j) => noise(i, j) > f.gone * 1.1 : undefined, part = (a, c, v) => stamp(b, { pal: DEMON.pal, rows: DEMON.rows.slice(a, c) }, X, Y + a + v, { flip, dx: (j) => dx(j + a), dy: (i, j) => wing(i, j + a), keep: keep && ((i, j) => keep(i, j + a)) });
    part(46, H, 0); part(0, 47, breath);
    if (f.act === 'die') return;
    const k = 1 + wind * 0.55, fly = lunge * 34, W = Math.round(fw * k), fx = x + dir * (CX - 7 + fly) - (W >> 1) + dx(28), fy = Y + 36 - Math.round(DEMON_FLAME.rows.length * k) + breath + Math.round(sin(t * 3) * 1.4) + Math.round(lunge * 14);
    if (lunge < 0.96) stamp(b, DEMON_FLAME, fx, fy, { flip, k: k > 1.04 ? k : 1, dx: (j) => Math.round(sin(t * 10 + j * 0.6) * (1 - j / 17) * 1.6) });
    for (let i = 0; i < 5; i++) { const u = (t * 0.55 + i / 5) % 1, q = i * 2.4; b.rect(Math.round(x + dir * (CX - 6 + sin(q + t) * 9)), Math.round(Y + 38 - u * 34), u < 0.5 ? 2 : 1, u < 0.7 ? 2 : 1, u < 0.5 ? 0x9042a0 : 0x7a438b); }
  };
  return { fig: { draw }, r: 30, fly: 3, hop: 0, aura: true, build(f, t, sq) { s = { f, t: t + f.seed, sq, portrait: f.portrait }; }, lift: (f, t) => 2 + Math.round(sin((t + f.seed) * 2) * 1.5) };
}
const noise = (i, j) => { const v = sin(i * 12.99 + j * 78.23) * 43758.5; return v - Math.floor(v); };
/** 받은 그림 10종의 움직임. cut: 숨 쉴 때 내려앉는 윗몸의 끝 줄, move(칸, 줄, s): 부위의 위아래 흔들림(음수가 위), s = { t, walk, wind, lunge } */
const step = (s, p) => (s.walk && sin(s.t * 9 + p) > 0.2 ? -1 : 0), swing = (s) => Math.round(-s.wind * 4 + (s.lunge || s.wind ? 0 : sin(s.t * 3) * 0.5 - 0.5));
const ACT = {
  slime: { r: 11, hop: 1, cut: 0, jelly: [10, 14], move: (i, j, s) => (i > 12 && j < 4 ? Math.round(sin(s.t * 4) * 1.4) : 0) },
  rabbit: { r: 11, hop: 1.6, cut: 20, sway: (j, s) => (j < 7 ? sin(s.t * 4) * (7 - j) * 0.17 : 0), move: () => 0 },
  goblin: { r: 11, cut: 17, move: (i, j, s) => (j > 17 ? step(s, i < 14 ? 0 : Math.PI) : i < 7 && j < 18 ? swing(s) : 0) },
  spider: { r: 12, cut: 9, move: (i, j, s) => (j > 9 && (i < 4 || i > 19) ? step(s, i < 4 ? 0 : 2) : j > 13 && i > 13 ? step(s, 3.6) : 0) },
  bat: { r: 11, fly: 16, cut: 0, stiff: 1, move: (i, j, s) => { const d = i < 8 ? 8 - i : i > 17 ? i - 17 : 0; return Math.round((sin(s.t * 14) * 0.55 - s.wind * 0.5) * d); } },
  skeleton: { r: 11, cut: 18, move: (i, j, s) => (j > 19 ? step(s, i < 11 ? 0 : Math.PI) : i < 5 && j > 8 ? Math.max(-2, swing(s)) : 0) },
  hound: { r: 12, cut: 13, move: (i, j, s) => (j > 15 ? step(s, i < 9 ? 0 : i < 15 ? Math.PI : i < 19 ? 0.8 : Math.PI + 0.8) : i > 17 && j < 9 ? Math.round(sin(s.t * 6) * (i - 17) * 0.2) : 0) },
  golem: { r: 14, cut: 19, slow: 0.6, move: (i, j, s) => (j > 18 ? step(s, i < 13 ? 0 : Math.PI) : 0) },
  wisp: { r: 10, fly: 5, cut: 0, sway: (j, s) => (j > 19 ? sin(s.t * 4 - j * 0.5) * (j - 19) * 0.22 : 0), move: (i, j, s) => ((i < 5 && j > 2 && j < 7) || (i > 12 && j < 8) || (j > 19 && (i < 5 || i > 11)) ? Math.round(sin(s.t * 3 + i * 0.1 + (j > 12 ? 2 : 0) + (i > 8 ? 1 : 0)) * 1.5 - s.wind * 2) : 0) },
  yeti: { r: 14, cut: 22, slow: 0.7, move: (i, j, s) => (j > 23 ? step(s, i < 14 ? 0 : Math.PI) : 0) },
};
/** 받은 그림의 몬스터: 그림은 왼쪽을 봅니다 */
function createMob(id) {
  const art = MOBS[id], A = ACT[id], H = art.rows.length, w = art.rows[0].length, s = { t: 0, walk: 0, wind: 0, lunge: 0 }; let f = /** @type {any} */ (null), sq = 0;
  const draw = (b, x, y) => {
    const flip = f.face > 0, dir = flip ? 1 : -1, X = x - (w >> 1), Y = y - H + 1; if (f.portrait) { stamp(b, art, X, Y, { flip }); return; }
    let rows = art.rows, at = rows.map((_, j) => j);
    if (A.jelly) { const n = Math.max(-2, Math.min(2, Math.round((s.walk ? sin(s.t * 7) * 1.3 : 0) + sq * 6 - s.wind * 2 + s.lunge))); if (n) at = at.flatMap((j) => (A.jelly.slice(0, Math.abs(n)).includes(j) ? (n > 0 ? [j, j] : []) : [j])); rows = at.map((j) => art.rows[j]); }
    const T = y - rows.length + 1, lean = (s.lunge * 6 - s.wind * 3) * dir, dx = (j) => Math.round(lean * (A.stiff ? 0.6 : 1 - j / H) + (A.sway ? A.sway(j, s) : 0)), v = A.cut ? (sin(s.t * (s.walk ? 9 : 4)) > 0.3 ? 1 : 0) + Math.round(s.wind + Math.max(0, -sq) * 5) : 0;
    const keep = f.act === 'die' ? (i, j) => noise(i, j) > f.gone * 1.1 : undefined, part = (a, c, d) => stamp(b, { pal: art.pal, rows: rows.slice(a, c) }, X, T + a + d, { flip, dx: (j) => dx(at[j + a]), dy: (i, j) => A.move(i, at[j + a], s), keep: keep && ((i, j) => keep(i, j + a)) });
    if (A.cut) { part(A.cut, H, 0); part(0, A.cut, Math.min(2, v)); } else part(0, rows.length, 0);
  };
  return { fig: { draw }, r: A.r, fly: A.fly ?? 0, hop: A.hop ?? 0,
    build(g, t, q) { f = g; sq = q; s.t = (t + g.seed) * (A.slow ?? 1); s.walk = g.act === 'idle' || g.act === 'enter' ? 1 : 0; s.wind = g.act === 'wind' ? out(Math.min(1, g.t / 0.3)) : 0; s.lunge = g.act === 'lunge' ? out(Math.min(1, g.t / 0.16)) : 0; },
    lift: (g, t) => (A.fly ? A.fly + sin((t + g.seed) * 4) * 2.5 : 0) + (A.hop && (g.act === 'idle' || g.act === 'enter') ? Math.max(0, sin((t + g.seed) * 7 - 0.7)) * 7 * A.hop : 0) };
}
// ---- 탑의 파수꾼: 그 지역 몬스터의 색을 바꾸고 왕관을 씌웁니다. 도트 크기는 그대로 ----
const tints = new Map();
function tint(c, hue) {
  const key = c * 400 + hue; let v = tints.get(key); if (v !== undefined) return v;
  const r = c >> 16, g = c >> 8 & 255, b = c & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510, s0 = mx === mn ? 0 : (mx - mn) / (255 * (1 - Math.abs(2 * l - 1)) || 1);
  if (l < 0.17 || l > 0.96) v = c; else { const s = Math.min(1, Math.max(0.42, s0 * 1.25)), a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + hue / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; v = f(0) << 16 | f(8) << 8 | f(4); }
  tints.set(key, v); return v;
}
const baseColors = (id) => (MOBS[id] ? Object.values(MOBS[id].pal) : MON_RAMPS[id].flat());
export const guardColors = (m) => (m ? baseColors(m.base).map((c) => tint(c, m.hue)) : []);
const CROWN = ['k...k...k', 'yk.kyk.ky', 'kykyyykyk', 'kyyyryyyk', 'koooooook', '.kkkkkkk.'], CP = { k: INK, y: GOLD[3] ?? GOLD[2], o: GOLD[1], r: 0xff6484 };
function createGuard(m) {
  const M = createMonster(m.base), src = M.fig, [ox, oy] = { slime: [-4, 4], wyvern: [0, 7] }[m.base] ?? [0, 0]; let face = -1; const fig = { draw(b, x, y) {
    let top = 1e9, sum = 0, n = 0; const all = /** @type {number[][]} */ ([]); src.draw({ rect: (X, Y, w, h, c) => { all.push([X, Y, w, h, tint(c, m.hue)]); if (Y < top) top = Y; } }, x, y);
    for (const [X, Y, w, h, c] of all) { b.rect(X, Y, w, h, c); if (Y < top + 6) { sum += (X + w / 2) * w; n += w; } }
    if (!n) return; const cx = Math.round(sum / n - ox * face) - 4, cy = top - 4 + oy; CROWN.forEach((row, j) => { for (let i = 0; i < 9; i++) if (row[i] !== '.') b.rect(cx + i, cy + j, 1, 1, CP[row[i]]); });
  } };
  return { ...M, fig, build(f, t, sq) { face = f.face; M.build(f, t, sq); } };
}
export function createMonster(id) {
  if (MON[id]?.base) return createGuard(MON[id]);
  if (id === 'demon') return createDemon(); if (MOBS[id]) return createMob(id);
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
