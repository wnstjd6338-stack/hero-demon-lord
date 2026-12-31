// 용사: 받은 그림의 도트를 부위별로 옮겨 적고, 매 프레임 같은 격자 위에서 다시 조립합니다.
// 부위마다 한 도트짜리 외곽선을 다시 두르므로 어떤 자세에서도 그림체가 유지됩니다.
import { INK } from './world.js';
import { wornHelm, wornArmor, wornSword, ribbonOf } from './gear.js';

export const HC = { K: INK, H: 0xfedeaa, h: 0xfad49c, m: 0xe7b690, b: 0xbd8977, F: 0xfde7e3, W: 0xf3f1f7, w: 0xe2ddea, v: 0xb6b1cf, B: 0x6278cc, D: 0x4358a8, P: 0x4d4c7f };
export const HERO_RAMPS = [[HC.b, HC.m, HC.h, HC.H], [HC.F], [HC.v, HC.w, HC.W], [HC.P, HC.D, HC.B]];
export const OX = 18.5, OY = 37;                               // 원본 그림에서 두 발 사이의 땅
const S = (x, y, rows) => ({ x, y, w: Math.max(...rows.map((r) => r.length)), h: rows.length, rows });
const HEAD = S(6, 5, [
  '        HHHHHHHH', '      HHHHHHHHHHH', '     HHHHHHHHHHHH', '    HHHHHHHHHHHHHH', '    HHHHHHHHHHHHHHH', '  HHHHHHHHHHHHHHHHHH', '  HHHHHHHHHHHHHHHHHHH', ' HHHHHHHHHHHHHHHHHHHHH',
  ' HHHHHHHHHHHHmHHHHHHHH', ' HHHHHmHHHHHHmHHHHHHHh', 'hHHHHHbmHHHHbmHhHHbhhh', 'HHbHHHmmHHHHbFmhHHbhhm', '   HHbKKFmmmFKKbHHbbb', '   HHFKKFFFFFKKFHHmFb', '   hhFKKFFFFFKKFHHmF', '   hhFKKFFFFFKKFHh', '    h FFFFFFFFFF',
]);
const PONY = S(20, 3, [
  '  HHHh', ' hHHHHHh', '  hHHhHHH', '       hHH', '       HHH', '       hHH', '       hhhh', '       HHHh', '        HHHHH', '        HHH', '       bmH', '       bHH', '      bbHHH', '     bbHHHH', '    bbbHHHHH', '    bbbmHHHHm', '    bbbbHHHbHHH', '    bbbbhhHhh', '    bbbbmmhhh', '    bbbbbbbhhh', '         bbbhhm', '          bbhbb', '            mb', '            b',
]);
const RIBBON = S(23, 7, ['BBBD', 'BBBD', '   D', '   DBB', '    BB']);
const BODY = S(13, 23, [' DDDDD ', 'wWDDDWw', 'wWFFWWw', 'vWFWWWv', ' vPPPPv', 'PbHHPPP', ' vWWWv ', 'BvWWwWW', ' WWWvWW', ' WWWvWw']);
const PAULDRON_F = S(20, 23, ['WW', 'Ww', 'wv']);
const PAULDRON = S(11, 23, [' vW', 'vwW', 'wWw', ' vv']);
const BOOT = S(13, 34, [' WW ', 'vvvw', 'WWvv']);
const CLOTH = S(29, 31, ['   B', '  BBB', '  BBBB', ' BBBBB', 'BBBBBB', ' BBBB']);
const SHIELD = S(22, 23, ['    HHH', '  hHBBhh', 'hhhBBBBBhh', 'HBBBBHhBBH', 'hBBBBHhBBh', 'hBBHHHHHBh', 'hBBBBHhBBh', ' hBBBHhBBh', ' hhBBHhBhh', '  hHBHhBh', '   hHHHh', '    hhh']);

const sin = Math.sin, cos = Math.cos, mix = (a, b, k) => a + (b - a) * k, out = (k) => 1 - (1 - k) ** 3, TAU = Math.PI * 2;

/** 도트 격자 위의 인형. draw(붓, x, y)는 createFigure의 것과 같은 방식으로 씁니다 */
export function grid(W = 96, H = 92, RX = 48, RY = 70) {
  const px = new Int32Array(W * H).fill(-1), own = new Uint8Array(W * H); let M = [1, 0, 0, 1, 0, 0], bb = [W, H, 0, 0];
  const mark = (x0, y0, x1, y1, at) => {                 // 한 부위: 속을 칠하고, 바깥에 외곽선 한 도트
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1); x1 = Math.min(W - 2, Math.ceil(x1) + 1); y1 = Math.min(H - 2, Math.ceil(y1) + 1);
    const D = M[0] * M[3] - M[1] * M[2], ia = M[3] / D, ib = -M[1] / D, ic = -M[2] / D, id = M[0] / D;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x + 0.5 - M[4], dy = y + 0.5 - M[5], c = at(dx * ia + dy * ic, dx * ib + dy * id); own[y * W + x] = c < 0 ? 0 : 1; if (c >= 0) px[y * W + x] = c; }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (!own[i] && (own[i - 1] | own[i + 1] | own[i - W] | own[i + W])) px[i] = INK; }
    for (let y = y0 - 1; y <= y1 + 1; y++) own.fill(0, y * W + x0 - 1, y * W + x1 + 2);
    bb = [Math.min(bb[0], x0), Math.min(bb[1], y0), Math.max(bb[2], x1), Math.max(bb[3], y1)];
  };
  const box = (pts) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [u, v] of pts) { const x = M[0] * u + M[2] * v + M[4], y = M[1] * u + M[3] * v + M[5]; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); } return [a, b, c, d]; };
  return {
    begin(p) {                                           // u 앞, v 위 -> 화면: 회전 다음에 좌우 뒤집기
      px.fill(-1); bb = [W, H, 0, 0]; const c = cos(p.rot), s = sin(p.rot), t = p.turn;
      M = [t * p.sx * c, -p.sx * s, t * (p.shear * c - p.sy * s), -(p.shear * s + p.sy * c), RX + (p.dx ?? 0), RY + (p.dy ?? 0)];
    },
    /** 옮겨 적은 도트. du, dv 옮김, a 회전(축 pu, pv), wave 흔들림 */
    sprite(s, du = 0, dv = 0, a = 0, pu = 0, pv = 0, wave = null) {
      const u0 = OX - s.x - s.w, u1 = OX - s.x, v1 = OY - s.y, v0 = v1 - s.h, c = cos(a), n = sin(a), m = wave ? (s.px ? 3 : 7) : 0;
      const fw = (u, v) => [pu + (u - pu) * c - (v - pv) * n + du, pv + (u - pu) * n + (v - pv) * c + dv];
      const [x0, y0, x1, y1] = box([fw(u0 - m, v0 - m), fw(u1 + m, v0 - m), fw(u0 - m, v1 + m), fw(u1 + m, v1 + m)]);
      mark(x0, y0, x1, y1, (u, v) => { const p = u - du - pu, q = v - dv - pv; let lu = pu + p * c + q * n, lv = pv - p * n + q * c; if (wave) { const w = wave(lu, lv); lu += w[0]; lv += w[1]; } if (s.at) return s.at(lu, lv); const x = Math.floor(OX - lu - s.x + 1e-6), y = Math.floor(OY - lv - s.y + 1e-6); if (s.px) return x < 0 || y < 0 || x >= s.w || y >= s.h ? -1 : s.px[y * s.w + x]; const ch = s.rows[y]?.[x]; return ch && ch !== ' ' ? s.pal?.[ch] ?? HC[ch] : -1; });
    },
    /** 넓적한 검 */
    blade(u, v, a, len, half, c) {
      const cu = cos(a), sv = sin(a), [x0, y0, x1, y1] = box([[u - 7, v - 7], [u + 7, v + 7], [u + cu * len - 5, v + sv * len - 5], [u + cu * len + 5, v + sv * len + 5]]);
      mark(x0, y0, x1, y1, (p, q) => { const l = (p - u) * cu + (q - v) * sv, k = -(p - u) * sv + (q - v) * cu; if (l < 1.6 || l > len) return -1; const h = half * (l > len - 4 ? 0.35 + 0.65 * (len - l) / 4 : l < 4 ? 0.8 : 1); return Math.abs(k) > h ? -1 : k > half * 0.35 ? c[2] : k > -half * 0.3 ? c[1] : c[0]; });
      mark(x0, y0, x1, y1, (p, q) => { const l = (p - u) * cu + (q - v) * sv, k = -(p - u) * sv + (q - v) * cu; return l > 0.4 && l < 2.2 && Math.abs(k) < half + 1.3 ? HC.m : -1; });
    },
    /** 하사받은 검: 도안 그대로 */
    sword(u, v, a, w) { const cu = cos(a), sv = sin(a), r = w.reach, L = w.len + 1, [x0, y0, x1, y1] = box([[u - r, v - r], [u + r, v + r], [u + cu * L - r, v + sv * L - r], [u + cu * L + r, v + sv * L + r]]); mark(x0, y0, x1, y1, (p, q) => w.at((p - u) * cu + (q - v) * sv, -(p - u) * sv + (q - v) * cu)); },
    /** 자루가 달린 물건: l은 손에서 끝으로, k는 자루의 왼쪽(+)과 오른쪽(-). at이 -1이면 빈 곳 */
    tool(u, v, a, l0, l1, w, at) { const cu = cos(a), sv = sin(a), P = (l, k) => [u + cu * l - sv * k, v + sv * l + cu * k], [x0, y0, x1, y1] = box([P(l0, -w), P(l0, w), P(l1, -w), P(l1, w)]); mark(x0, y0, x1, y1, (p, q) => at((p - u) * cu + (q - v) * sv, -(p - u) * sv + (q - v) * cu)); },
    /** 팔다리: 두 점을 잇는 둥근 막대 */
    limb(u0, v0, u1, v1, r, c) { const du = u1 - u0, dv = v1 - v0, L = du * du + dv * dv || 1, [x0, y0, x1, y1] = box([[u0 - r, v0 - r], [u0 + r, v0 + r], [u1 - r, v1 - r], [u1 + r, v1 + r], [u0 - r, v0 + r], [u1 + r, v1 - r]]); mark(x0, y0, x1, y1, (p, q) => { const k = Math.max(0, Math.min(1, ((p - u0) * du + (q - v0) * dv) / L)); return (p - u0 - du * k) ** 2 + (q - v0 - dv * k) ** 2 <= r * r ? (typeof c === 'number' ? c : c(k)) : -1; }); },
    dot(u, v, r, c) { const [x0, y0, x1, y1] = box([[u - r, v - r], [u + r, v + r]]); mark(x0, y0, x1, y1, (p, q) => ((p - u) ** 2 + (q - v) ** 2 <= r * r ? c : -1)); },
    at(u, v) { return [M[0] * u + M[2] * v, M[1] * u + M[3] * v]; },
    draw(b, x, y) { for (let j = bb[1]; j <= bb[3]; j++) for (let i = bb[0]; i <= bb[2];) { const c = px[j * W + i]; if (c < 0) { i++; continue; } let n = i + 1; while (n <= bb[2] && px[j * W + n] === c) n++; b.rect(x + i - RX, y + j - RY, n - i, 1, c); i = n; } },
  };
}

export function createHeroFig(gear) {
  const f = grid(), own = (k) => (gear[k] ? gear[k].tier : -1), edge = gear.sword ? wornSword(own('sword')) : null, hat = gear.helm ? wornHelm(own('helm')) : null, suit = gear.armor ? wornArmor(own('armor'), BOOT) : null, ribbon = gear.charm ? { ...RIBBON, pal: ribbonOf(own('charm')) } : RIBBON;
  const boot = suit?.boot ?? BOOT, plain = [HC.v, HC.w, HC.W], blade = (u, v, a) => (edge ? f.sword(u, v, a, edge) : f.blade(u, v, a, 12.5, 2, plain));
  const pose = { sy: 1, sx: 1, shear: 0, rot: 0, turn: 1 };
  /** @param {any} h battle.hero @param {number} time @param {number} sq 탄력 @param {number} trail 머리칼이 뒤로 날리는 정도 */
  function build(h, time, sq, trail) {
    const k = h.k ?? 0, a = h.act; let sy = 1 + sq, lean = 0, rot = 0, arm = -1.2, bl = -0.64, bob = 0, nu = 0, nv = 0, fu = 0, fv = 0, turn = h.face, hu = 0, hv = 0, su = 0, sv = 0, sa = 0;
    if (a === 'run' || a === 'drop') { const c = h.dist * 0.055 * TAU / 1.7; nu = sin(c) * 4; nv = Math.max(0, cos(c)) * 3.4; fu = -nu; fv = Math.max(0, -cos(c)) * 3.4; bob = Math.abs(cos(c)) * 2; hv = Math.abs(cos(c - 0.6)) * 1.2; lean = 0.12; arm = -2.2 + sin(c) * 0.4; bl = 2.8; su = sin(c) * 1.4; }
    else if (a === 'crouch') { sy *= 0.74; nu = 2; fu = -2; arm = -2.6; bl = 2.9; lean = 0.18; hv = -1.5; }
    else if (a === 'dash' || a === 'blink') { sy *= 0.86; lean = 0.42; nu = 4; nv = 1; fu = -6; fv = 2; const q = out(Math.min(1, k * 1.6)); arm = mix(-2.7, 0.1, q); bl = mix(3, 0.02, q); hu = 1.5; su = -3; sv = -1; sa = 0.25; }
    else if (a === 'slash0') { const q = out(k); arm = mix(2.2, -0.7, q); bl = mix(2.7, -0.8, q); lean = 0.16; nu = 4; fu = -2; sy *= mix(1.1, 0.92, q); su = -2 * q; }
    else if (a === 'slash1') { const q = out(k); arm = mix(-1.3, 1.4, q); bl = mix(-1.5, 1.9, q); nu = 3; fu = -3; sy *= mix(0.88, 1.12, q); su = 2 * q; }
    else if (a === 'slash2') { const q = out(k); arm = mix(2.6, -0.2, q); bl = mix(3.3, -0.35, q); lean = 0.26; nu = 5; fu = -4; sy *= 0.93; hu = 1; su = -3 * q; }
    else if (a === 'rise') { const q = out(k); arm = mix(-1.2, 1.6, q); bl = mix(-1.3, 1.75, q); sy *= 1.14; nu = 1; nv = 2; fu = -1; fv = -1; hv = 1; sv = -2; }
    else if (a === 'hang') { arm = 2; bl = 2.6; nu = 1; nv = 3; fu = -1; fv = 2; sy *= 0.93; sv = 2; }
    else if (a === 'slam') { arm = mix(2, -0.6, k); bl = mix(2.4, -1.1, k); sy *= 1.16; nv = 2; fu = -2; fv = 4; lean = 0.14; sv = 3; }
    else if (a === 'land') { sy *= mix(0.6, 1, out(k)); nu = 3; fu = -3; arm = -0.5; bl = -0.7; lean = 0.1; su = -2; }
    else if (a === 'spin') { turn = h.face * (cos(k * TAU * 1.5) || 0.05); arm = 0.05; bl = 0; nu = 2; fu = -2; sy *= 0.94; su = 2; }
    else if (a === 'pose') { const q = out(Math.min(1, h.t * 5)); arm = mix(-0.8, 1.4, q); bl = mix(-0.6, 1.57, q); sy *= 1 + 0.1 * sin(Math.min(1, h.t * 4) * Math.PI); }
    else if (a === 'sit') { const s = sin(time * 1.8); sy = 0.8; nu = 6; fu = 2; nv = 1; hv = -1.5 + (s > 0.3 ? 0.6 : 0); arm = -1.35; bl = -2.9; su = -2; sv = -2; }
    else { const s = sin(time * 5); hv = s > 0 ? 0.6 : 0; }
    // 도트를 눌러 찌그러뜨리지 않습니다: 낮은 자세는 무릎을 굽혀 몸을 내리고, 늘어남만 아주 조금 줍니다
    const drop = Math.max(0, Math.min(6, Math.round((1 - sy) * 24))); bob -= drop; sv += drop * 0.6; sy = Math.max(1, Math.min(1.07, sy)); if (sy < 1.03) sy = 1; if (drop > 2) { nu += 1; fu -= 1; }
    pose.sy = sy; pose.sx = 1 / Math.sqrt(sy); pose.shear = lean; pose.rot = rot; pose.turn = Math.abs(turn) < 0.16 ? 0.16 * (turn < 0 ? -1 : 1) : turn; f.begin(pose);
    const T = trail, w = time * 9, near = (r) => Math.max(0, r) * 0.16;
    if (!suit?.cape) f.sprite(CLOTH, -T * 3, bob + drop + T * 3, -T * 0.9, -9, 8, (u, v) => [sin(w - v * 0.5) * 0.8, 0]);
    if (suit?.cape) f.sprite(suit.cape, -T * 2, bob + T * 2, -T * 0.75, -3, 13, (u, v) => [sin(w * 0.9 - v * 0.45) * near(13 - v) * 0.9, 0]);
    f.sprite(PONY, hu, bob + hv, -T * 0.95, -6, 30, (u, v) => { const r = near(30 - v); return [sin(w * 0.8 + v * 0.3) * r * (0.5 + T), sin(w * 0.6 + u * 0.4) * r * 0.3]; });
    f.sprite(boot, fu - 7.5, fv); f.sprite(boot, nu, nv);
    if (!suit) f.sprite(PAULDRON_F, 0, bob); f.sprite(BODY, 0, bob); if (suit) f.sprite(suit.plate, 0, bob);
    const up = Math.max(0, sin(arm)), L = 4.5 + up * 9, au = 6 + cos(arm) * L + up * 4, av = 12 + bob + sin(arm) * L, swing = arm > 0.2 || Math.abs(arm) < 0.6;
    if (!swing) { blade(au, av, bl); if (!suit) f.sprite(PAULDRON, 0, bob); f.dot(au, av, 1.6, HC.w); }
    f.sprite(HEAD, hu, bob + hv); if (hat) f.sprite(hat, hu, bob + hv); if (!hat || gear.helm.tier < 2) f.sprite(ribbon, hu, bob + hv);
    if (swing) { if (!suit) f.sprite(PAULDRON, 1, bob); blade(au + 1.5, av, bl); f.dot(au + 1.5, av, 1.7, HC.w); }
    f.sprite(SHIELD, su, bob + sv, sa, -8, 8);
  }
  return { fig: f, build };
}
