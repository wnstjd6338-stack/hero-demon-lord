// 신: 받은 그림의 도트를 부위별로 옮겨 적고, 용사와 같은 방식(hero.js의 격자 인형)으로 매 프레임 다시 조립합니다.
import { INK, GOLD, HOLY, METAL, ROCK, WOOD } from './world.js';
import { grid, OX, OY } from './hero.js';
import { HIT } from './quarry.js';
const PAL = { K: INK, W: 0xf0ecfc, w: 0xbeb8e8, B: 0x233ef0, D: 0x0a1ea0, F: 0xfedcc8, P: 0xff9b96, Y: 0xffcd50, L: 0xffe46e, C: 0xfff3e2, c: 0xd8c0b4, U: 0x2c44d0, u: 0x1c2882, V: 0x5068e0, R: 0xa0582c, r: 0x783e1e, T: 0x7d4b41 };
/** 그림의 칸(x 7~34, 땅 y 51)을 앞을 보는 인형의 칸으로 옮깁니다 */
const S = (x, y, rows) => { const w = Math.max(...rows.map((r) => r.length)); return { x: 37 - x - w, y: y - 14, w, h: rows.length, pal: PAL, rows: rows.map((r) => [...r.padEnd(w)].reverse().join('')) }; };
const HALO = S(7, 2, ['            L', '            L', '     YYYY  LLL  YYY', '  YYYYYYY LLLLL YYYYYY', ' YYY       LLL     YYYY', 'YYY         L       YYY', 'YYY         L      YYYY', ' YYYY           YYYYYY', '  YYYYYYYYYYYYYYYYY']);
// ---- 몸을 돌리는 그림: 도트를 원통에 두른 것처럼 돌려 보여 줍니다. 뒷면은 따로 찍었습니다 ----
const HEAD_BACK = ['WWWWWWWWWWWW', 'WWwWWWWwWWWW', 'WwWWWWWWwWWW', 'wWWWWwWWWWwW', 'WWWWwWWWWWWw', 'WWWwWWWWwWWW', 'KKKKKKKKKKKK', 'BBBBBBBBBBBB', 'BBBBBDDBBBBB', 'BBDDDBBDDDBB', 'DDDDDDDDDDDD', 'KKKKKKKKKKKK', 'WWwWWWWWwWWW', 'WwWWwWWWWwWW', 'wWWwWWWwWWwW', 'WWwWWWwWWWWw', 'wwWWwWWwWWww', ' wWwwWwWwWw ', '  wwwwwwww  '], BODY_BACK = ['UUUUUUUUUUUU', 'UUUUUuuUUUUU', 'CUUUUYYUUUUC', 'CUUUUYYUUUUC', 'UUUYYYYYYUUU', 'UUUUUYYUUUUU', 'UuUUUYYUUUuU', 'UuUUUYYUUUuU', 'UuUUUUUUUUuU', 'RRRRRRRRRRRR', 'RRRRRRRRRRRR', 'rrUUUUUUUUrr', 'UUUUUUUUUUUU'];
function wrap(s, back, d) {                                // d: 오른쪽으로 돈 각도. 0이면 원래 그림 그대로
  const PI = Math.PI, ends = s.ends ??= s.rows.map((r) => { const a = r.search(/\S/); return a < 0 ? null : [a, r.trimEnd().length]; });
  return { ...s, at: (u, v) => { const y = Math.floor(OY - v - s.y + 1e-6), e = ends[y]; if (!e) return -1; const c = (e[0] + e[1]) / 2, w = (e[1] - e[0]) / 2, q = (c - (OX - u - s.x)) / w; if (q < -1 || q > 1) return -1;
    let g = Math.asin(q) - d; g -= Math.round(g / (2 * PI)) * 2 * PI; let ch; if (Math.abs(g) < PI / 2) ch = s.rows[y][Math.min(e[1] - 1, Math.max(e[0], Math.floor(c - w * Math.sin(g))))]; else { const r = back[y], b = (g > 0 ? g - PI : g + PI) / PI + 0.5; ch = r[Math.min(r.length - 1, Math.max(0, Math.floor(b * r.length)))]; }
    return !ch || ch === ' ' ? PAL.w : PAL[ch]; } };
}
const flipped = (s) => ({ ...s, x: 2 * OX - s.x - s.w, rows: s.rows.map((r) => [...r].reverse().join('')) });
const HEAD = S(8, 16, ['        WWWWWWW', '     WWWWWWwWWWW', '   wwwWWWWWwWWWwW', '  wWWWwwWWWKKKKKWWW', '  WWWWWKKKBBBBBKKWW', '  WwwwWKBBBBBBBBBBKW', '  wwWWKBBBBDDDDDDBBK', ' WWWWKBBBBDDKKKKKDDB', ' wWWKBBBDDKFFFFFKKDB', ' wWKBBDDKFFFFFFFFFKD', ' wWKBDDKFFFFFFFFFFFK', ' wwKDDKFFFFFFFFFFFFw', '  wKDWFFKKFFFFKKFFWw', '   KWwFFKKFFFFKKFFw', '  FFWwFFKKFFFFKKFFw', '  FFwFFFKKFFFFKKFF', '  FFwFPPFFFFFFFFPP', '    wFFFFFFFFFFFFF', '      FFFFFFFFFFF']);
/** 온 힘을 쓰는 얼굴: 질끈 감은 눈과 벌린 입 */
const GRIT = S(8, 16, ['        WWWWWWW', '     WWWWWWwWWWW', '   wwwWWWWWwWWWwW', '  wWWWwwWWWKKKKKWWW', '  WWWWWKKKBBBBBKKWW', '  WwwwWKBBBBBBBBBBKW', '  wwWWKBBBBDDDDDDBBK', ' WWWWKBBBBDDKKKKKDDB', ' wWWKBBBDDKFFFFFKKDB', ' wWKBBDDKFFFFFFFFFKD', ' wWKBDDKFFFFFFFFFFFK', ' wwKDDKFFFFFFFFFFFFw', '  wKDWFKFFFFFFFFKFWw', '   KWwFFKKFFFFKKFFw', '  FFWwFKFFFFFFFFKFw', '  FFwFFFFFFFFFFFFF', '  FFwFPPFKKKKFFFPP', '    wFFFKTPTKFFFFF', '      FFFKKKFFFFF']);
const PONY = S(1, 16, ['    WWW', '    wWWWW', '   WWWWwWW', ' WWWWWWWwW', ' WWwwwwWW', '   wWWWwYY', '  WWWWwwYY', '  WWwwwwY', ' WWwwww', '  Wwww', '    ww', '    w']);
const PONY2 = flipped(PONY);
const WING_L = S(4, 33, ['WWW', 'WWWWW', 'WWWWWW', ' WWwWWWW', '   WWWWWW', ' WWWWWwww', ' WWWwww']);
const WING_R = S(25, 34, ['   WWW', '  WWWW', ' WWWWW', 'WWWW', 'wWWWW', ' wwWW']);
const BODY = S(13, 34, ['  U CCC U', ' CUUCCCUUC', 'CCUUUUUUUCC', 'CCYYUUUYYCC', 'CCYYUYUYYCC', ' UUUYYYUUU', ' UuUUYUUuU', ' UuUYUYUuU', ' UuUUUUUuU', ' RRRYYYRRR', ' RRRYKYRYR', ' UUUYYYrrr', ' UUUUUUUUU']);
const LEG = S(13, 46, ['UUUUU', 'VVVVV', 'VVVVV', 'TTTTT', 'TTTTT']);
/** 신발: 발끝이 앞을 봅니다 */
const BOOT = S(16, 48, ['TTTT', 'TTTTT', 'rTTTT']);
export const GOD_COLORS = Object.values(PAL);
// ---- 망치: 신의 몸보다 조금 큽니다. 공격력을 올릴 때마다 모습이 바뀝니다 ----
const NIGHTY = [0x1c2468, 0x2c3ca0, 0x4a66d8, 0x8cb0ff, 0xe4f0ff], DAWN = [0xc8782c, 0xf4bc50, 0xffe89c, 0xfffae4, 0xffffff];
const MAULS = [[ROCK, 0x8a5644, -1], [METAL[1], 0x9098b0, -1], [METAL[2], GOLD[2], 0], [METAL[3], GOLD[3], 0x3c9cb8], [METAL[4], GOLD[3], 0xffe4fc], [METAL[5], 0xb83c50, 0xffffff], [METAL[6], GOLD[3], 0xffcd50], [NIGHTY, GOLD[3], 0xffe888], [DAWN, 0x4aa8ff, 0x9be8ff]];
export const TOOL_COLORS = [...MAULS.flatMap((m) => [...m[0], m[1], ...(m[2] > 0 ? [m[2]] : [])])];
/** 망치 머리의 빛깔 [어두운 .. 밝은] */
export const maulRamp = (t) => MAULS[Math.min(8, t)][0];
export const HEAD_AT = 32, FACE = 15;                     // 손에서 망치 머리까지, 머리의 반 길이
export function maul(t) {
  const [m, band, gem] = MAULS[Math.min(8, t)], top = HEAD_AT + 10 + (t > 4 ? 1 : 0), low = HEAD_AT - 10;
  return (l, k) => {
    const a = Math.abs(k);
    if (l < low) { if (l < -7 || a > 2) return -1; if (l < -4) return a > 1.9 ? -1 : t > 1 ? GOLD[2] : WOOD[0]; return a > 1.35 ? -1 : (Math.floor(l + 40) % 7 === 0 && l < 14) ? (t > 1 ? GOLD[2] : WOOD[0]) : k > 0 ? WOOD[t > 5 ? 3 : 2] : WOOD[1]; }
    const cut = a > 10.5 ? 0 : 1.5;                           // 가운데는 조금 잘록하게
    if (l > top - cut || l < low + cut) { return t > 3 && a < 2.6 && l < top + 3 - a ? band : -1; } if (a > FACE) return -1;
    if (a > 10.6 && a < 12) return band; if (t > 5 && a > 8.2 && a < 9.4) return band;
    if (gem >= 0 && a < 5.4) { const y = l - HEAD_AT, d = Math.abs(y) + a; if (d < 5.6) return d > 4.4 ? INK : gem || GOLD[3]; }
    const h = (l - low) / (top - low); return a > 13.6 ? m[Math.min(m.length - 1, 4)] : h > 0.84 ? m[4] ?? m[3] : h > 0.55 ? m[3] : h > 0.22 ? m[2] : m[1];
  };
}
const sin = Math.sin, cos = Math.cos, mix = (a, b, k) => a + (b - a) * k, cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), out = (k) => 1 - (1 - cl(k)) ** 3, soft = (k) => { k = cl(k); return k * k * (3 - 2 * k); }, fall = (k) => cl(k) ** 2.4, seg = (k, a, b) => cl((k - a) / (b - a));
/** 망치가 징을 때리는 각도: 이때 망치의 얼굴이 (STRIKE)에 닿습니다 */
const REST_A = 1.86;
export const A_HIT = 0.95, GRIP = (a, f = 1) => [2 + cos(a) * 7 * f, 12 + sin(a) * 6 * f];
export const STRIKE = (() => { const [u, v] = GRIP(A_HIT); return [u + cos(A_HIT) * HEAD_AT + sin(A_HIT) * FACE, v + sin(A_HIT) * HEAD_AT - cos(A_HIT) * FACE]; })();
// ---- 초치명타: 한 장면씩 잡은 자세. 사이는 부드러운 곡선으로 잇습니다 ----
// a 망치 각도(0 앞, 1.57 위, 3.14 뒤, 4 뒤쪽 아래), rot 몸의 기울기(+ 뒤로), f* 앞발, b* 뒷발 (u 앞, v 높이, a 발끝)
// 망치는 몸을 축으로 돕니다. psi 망치가 있는 쪽(바퀴의 절반 단위: 0 오른쪽, 0.5 앞, 1 왼쪽, 1.5 뒤), el 높낮이, yaw 몸이 돈 정도. 이 셋에서 a, f(원근으로 짧아진 자루), z(앞 +, 뒤 -)가 나옵니다
const STAND = { a: REST_A, lean: 0, x: 0, y: 0, rot: 0, sq: 0, wing: 0, look: 0, fu: 0, fv: 0, fa: 0, bu: 0, bv: 0, ba: 0, grit: 0, psi: 1, el: Math.PI - REST_A, yaw: 0, f: 1, z: 0 };
const key = (k, o) => ({ ...STAND, ...o, k }), POWER = [
  key(0, {}),
  key(0.12, { el: 0.75, yaw: 0.14, sq: 4, lean: 0.04, x: 1, fu: 1, bu: -2, wing: -0.3 }),                                                                 // 망치를 뒤로 떨구며
  key(0.24, { el: -0.05, yaw: 0.5, sq: 7, lean: -0.1, rot: 0.06, x: 1, fu: 2, bu: -3, wing: -0.6, grit: 1 }),                                             // 몸통을 비틀어 감고
  key(0.35, { psi: 1.03, el: -0.36, yaw: 0.62, lean: -0.16, rot: 0.2, x: 0, y: 12, fu: 6, fv: 9, fa: 0.6, bu: -2, ba: -0.4, wing: 0.8, grit: 1 }),         // 뒷발로 뛰며 한쪽 다리를 들고
  key(0.41, { psi: 1.16, el: -0.38, yaw: 0.86, lean: -0.14, rot: 0.2, x: -3, y: 16, fu: 7, fv: 10, fa: 0.7, bu: -3, bv: 1, ba: -0.5, wing: 1, grit: 1 }),
  key(0.48, { psi: 1.72, el: -0.26, yaw: 1.5, lean: -0.06, rot: 0.14, x: -7, y: 19, fu: 6, fv: 10, fa: 0.6, bu: -3, bv: 1, ba: -0.5, wing: 1, grit: 1 }),   // 온몸이 돌기 시작
  key(0.55, { psi: 2.6, el: -0.12, yaw: 2.45, lean: 0, rot: 0.08, x: -6, y: 18, fu: 6, fv: 9, fa: 0.5, bu: -4, bv: 1, ba: -0.6, wing: 0.7, grit: 1 }),
  key(0.6, { psi: 3.22, el: 0.3, yaw: 3.15, lean: 0.06, rot: 0.02, x: -5, y: 15, fu: 7, fv: 7, fa: 0.3, bu: -5, bv: 2, ba: -0.7, wing: 0.3, grit: 1 }),     // 그 힘을 실어 등 뒤에서 머리 위로
  key(0.635, { psi: 3.62, el: 0.95, yaw: 3.66, lean: 0.16, rot: -0.06, x: -6, y: 9, fu: 7, fv: 3, bu: -6, bv: 3, ba: -0.9, wing: -0.2, grit: 1 }),
  key(HIT.ultra, { a: 1.12, psi: 4, el: 1.12, yaw: 4, lean: 0.3, rot: -0.17, x: -7, sq: 5, fu: 8, bu: -7, bv: 5, ba: -1.15, wing: -0.6, grit: 1 }),        // 꽝
  key(0.72, { a: 1.06, lean: 0.34, rot: -0.2, x: -7, sq: 7, fu: 8, bu: -8, bv: 6, ba: -1.25, wing: -0.6, grit: 1 }),
  key(0.8, { a: 1.12, lean: 0.28, rot: -0.14, x: -6, sq: 6, fu: 7, bu: -6, bv: 2, ba: -0.5, wing: -0.3, grit: 1 }),
  key(0.9, { a: 1.5, lean: 0.12, rot: -0.03, x: -2, sq: 3, fu: 3, bu: -2 }),
  key(1, {}),
];
/** 자세와 자세 사이: 앞뒤 자세의 흐름을 이어받되 넘치지 않는 곡선 */
function pick(l, k) {
  let i = 0; while (i < l.length - 2 && k > l[i + 1].k) i++; const p = l[i], q = l[i + 1], h = q.k - p.k, u = cl((k - p.k) / h), o = /** @type {any} */ ({}), tan = (j, n) => { if (j < 1 || j > l.length - 2) return 0; const m0 = (l[j][n] - l[j - 1][n]) / (l[j].k - l[j - 1].k), m1 = (l[j + 1][n] - l[j][n]) / (l[j + 1].k - l[j].k); return m0 * m1 <= 0 ? 0 : 2 * m0 * m1 / (m0 + m1); };
  const u2 = u * u, u3 = u2 * u; for (const n in STAND) o[n] = p[n] * (2 * u3 - 3 * u2 + 1) + tan(i, n) * h * (u3 - 2 * u2 + u) + q[n] * (3 * u2 - 2 * u3) + tan(i + 1, n) * h * (u3 - u2); return o;
}
/** 동작 하나의 자세: act와 진행 k(0~1)로 정해집니다. 앞 동작의 끝과 다음 동작의 처음이 이어집니다 */
export function godPose(act, k, t, rest = 0) {
  const H = HIT[act] ?? HIT.hit, br = sin(t * 2.4); let a = REST_A, lean = 0, y = 0, x = 0, rot = 0, sq = 0, step = 0, look = 0, wing = 0;
  if (rest > 0) { const u = soft(rest); a = REST_A + br * 0.02; sq = br * 0.4; wing = 0.2 + br * 0.2; }
  if (act === 'ultra') { const p = pick(POWER, k); if (k < H) { const g = p.psi * Math.PI, c = cos(p.el), u = c * cos(g), v = sin(p.el) - 0.3 * c * sin(g); p.a = Math.atan2(v, u); p.f = Math.hypot(u, v); p.z = c * sin(g); p.yaw *= Math.PI; } else p.yaw = p.z = 0; p.wing += sin(t * 20) * 0.12 * cl(p.y / 8); return p; }
  {
    const big = act === 'crit' ? 1 : 0, back = big ? 3 : 2.7, W = H - (big ? 0.15 : 0.13), up = seg(k, 0, W - 0.05), hold = seg(k, W - 0.05, W), dn = seg(k, W, H), re = seg(k, H, 1);
    if (k < H) { a = mix(mix(REST_A, back, soft(up)) + hold * 0.12, A_HIT, fall(dn)); sq = mix(soft(up) * (big ? 3 : 1), big ? 5 : 3, dn); lean = mix(-0.1 - big * 0.1, 0.24 + big * 0.08, fall(dn)) * (k < W ? soft(up) : 1); y = big ? sin(dn * Math.PI) * 5 + soft(up) * 0 : 0; step = mix(0, 3 + big * 2, fall(dn)); wing = soft(up) * 0.9 * (1 - dn); }
    else { const q = cl(re / 0.35); a = mix(mix(A_HIT, 1.35, out(q)), REST_A, soft(re)); sq = (big ? 5 : 3) * (1 - out(re)); lean = (0.24 + big * 0.08) * (1 - soft(re)); step = (3 + big * 2) * (1 - soft(re)); wing = -0.4 * (1 - re); }
    look = cl(1 - re * 2) * (k > H ? 1 : 0);
  }
  return { ...STAND, a, lean, x, y, rot, sq, wing, look, fu: step, bu: -step * 0.7, grit: act === 'crit' && k > 0.3 && k < 0.8 ? 1 : 0 };
}
/** 이 자세에서 망치 머리가 놓이는 자리 (발밑 기준, 화면의 아래가 +) */
export function headOf(p) { const [gu, gv] = GRIP(p.a, p.f), L = HEAD_AT * p.f, u = gu + cos(p.a) * L, v = gv - Math.round(p.sq) + sin(p.a) * L, c = cos(p.rot), s = sin(p.rot); return [u * c + v * (p.lean * c - s) + sin(p.rot) * 20 + p.x, -u * s - v * (p.lean * s + c) - 20 + 20 * c - p.y]; }
/** 신의 인형. build(자세, 시간, 망치 단계) */
export function createGodFig() {
  const f = grid(150, 150, 74, 102), pose = { sy: 1, sx: 1, shear: 0, rot: 0, turn: 1, dx: 0, dy: 0 }; let tier = -1, head = maul(0);
  /** 다리: 서 있을 때는 그림 그대로, 들거나 뻗으면 무릎을 굽혀 다시 짓습니다 */
  function leg(u, du, v, a, b, c) {
    if (Math.abs(v) < 0.4 && Math.abs(a) < 0.08) { f.sprite(LEG, u + 3 + du, 0); return; }
    const hu = u * 0.8 + du * 0.12, hv = 6.5 + b * 0.5, au = u + du, av = v + 3 * cos(a), d = Math.hypot(au - hu, av - hv) || 1, bend = Math.sqrt(Math.max(0, 20 - d * d / 4)) * 0.8, ku = (hu + au) / 2 - (av - hv) / d * bend, kv = (hv + av) / 2 + (au - hu) / d * bend;
    f.limb(hu, hv, ku, kv, 2.2, c); f.limb(ku, kv, au, av, 2, c); f.sprite(BOOT, au, v, a, 0, 2);
  }
  function build(p, t, maulTier) {
    if (tier !== maulTier) { tier = maulTier; head = maul(tier); }
    pose.shear = p.lean; pose.rot = p.rot; pose.dx = Math.sin(p.rot) * 20 + p.x; pose.dy = -20 + 20 * Math.cos(p.rot); f.begin(pose);
    const b = -Math.round(p.sq), [gu, gv] = GRIP(p.a, p.f), hu = gu, hv = gv + b, flap = p.wing * 0.55 + sin(t * 3.1) * 0.07, sway = sin(t * 5) * 0.8 - p.lean * 6, near = (v) => Math.max(0, v) * 0.16, behind = p.z ? p.z < 0 : p.a > 1.75, near2 = 1 + p.z * 0.16, L = HEAD_AT * p.f, short = p.f > 0.995 && !p.z ? head : (l, k) => (l > L - 10 * near2 ? head((l - L) / near2 + HEAD_AT, k / near2) : head(Math.min(HEAD_AT - 10.1, l / Math.max(0.3, p.f)), k)), hammer = () => f.tool(hu, hv, p.a, -7, Math.max(L, 4) + 18, FACE * near2 + 1, short);
    const turned = Math.abs(sin(p.yaw / 2)) > 0.01, FACING = 0.7, az = (o, r) => r * (sin(FACING - p.yaw + o) - sin(FACING + o)), back = turned ? cos(FACING - p.yaw) < 0 : false;
    const wings = () => { f.sprite(WING_L, az(4.5, 7), b, -flap, -6, 13); f.sprite(WING_R, az(1.8, 7), b, flap, 6, 13); }, tail = () => { const w = (u, v) => { const r = near(Math.abs(u) - 8); return [sin(t * 5 + v * 0.35) * r * 0.5, (sin(t * 4 + u * 0.4) * 0.7 + sway * 0.35) * r]; }, d = az(Math.PI, 14), right = d - 9 > 1; f.sprite(right ? PONY2 : PONY, right ? d - 18 : d, b, turned ? (right ? 0.5 : -0.5) : p.lean * 0.9 + sin(t * 2.6) * 0.05, right ? 9 : -9, 28, w); };
    if (!back) { wings(); tail(); }
    const legs = [() => leg(-3, p.bu, p.bv, p.ba, b, PAL.U), () => leg(3, p.fu, p.fv, p.fa, b, PAL.V)]; if (back) legs.reverse(); legs[0](); legs[1]();
    if (behind) hammer();
    const g2u = hu + cos(p.a) * 6 * p.f, g2v = hv + sin(p.a) * 6 * p.f, arm = (u0, u, v) => { f.limb(u0, 14 + b, mix(u0, u, 0.45), mix(14 + b, v, 0.45) - 1, 2, PAL.C); f.limb(mix(u0, u, 0.5), mix(14 + b, v, 0.5) - 1, u, v, 1.4, PAL.F); }, s0 = turned ? 5 * cos(p.yaw) : 5, hands = () => { f.dot(g2u, g2v, 2.3, PAL.R); f.dot(hu, hv, 2.4, PAL.R); }, face = p.grit > 0.5 ? GRIT : HEAD;
    arm(s0, g2u, g2v); if (back) { arm(-s0, hu, hv); hands(); }
    f.sprite(turned ? wrap(BODY, BODY_BACK, -p.yaw) : BODY, 0, b); if (back) wings();
    f.sprite(turned ? wrap(face, HEAD_BACK, -p.yaw) : face, p.lean * 5, b, -p.lean * 0.2, 0, 17); if (back) tail();
    f.sprite(HALO, p.lean * 9, b + 1 + sin(t * 2.2) * 1.3, -p.lean * 0.3, 0, 44);
    if (!behind) hammer();
    if (!back) { arm(-s0, hu, hv); hands(); }
  }
  return { fig: f, build, /** 인형 위의 점이 화면에서 놓이는 자리 (발밑 기준) */ at: (u, v) => { const [x, y] = f.at(u, v); return [x + pose.dx, y + pose.dy]; } };
}
