// 대장간: 달군 쇳덩이를 두드려 유도선에 맞는 모양으로 펴고, 마지막에 담금질합니다.
// 판은 120x76 도트. 모양을 n개의 구역으로 나누고, 구역마다 두드릴 자리(표시) 하나가 있습니다.
import { METAL, WOOD, FIRE, INK } from './world.js';
import { forgeShape } from './gear.js';
export const FW = 120, FH = 76;
const COLD = 0.3, COST = 0.125, hash = (x, y) => { const v = Math.sin(x * 12.99 + y * 78.23) * 43758.5; return v - Math.floor(v); }, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rand = (a, b) => a + Math.random() * (b - a);
const plans = new Map();
/** 모양을 n개 구역으로 나눈 설계도. 같은 값이면 늘 같은 결과입니다 */
export function plan(slot, tier, n) {
  const key = `${slot}${tier}/${n}`; const old = plans.get(key); if (old) return old;
  const M = forgeShape(slot, tier), N = FW * FH, zone = new Int16Array(N).fill(-1), cells = /** @type {number[]} */ ([]); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (M.has(x, y)) cells.push(y * FW + x);
  const X = (c) => c % FW, Y = (c) => (c / FW) | 0, has = new Uint8Array(N); for (const c of cells) has[c] = 1;
  // 가장 먼 자리부터 고르고, 몇 번 고르게 다듬습니다
  let at = [M.at]; while (at.length < n) { let b = cells[0], d = -1; for (const c of cells) { let m = 1e9; for (const [x, y] of at) m = Math.min(m, (x - X(c)) ** 2 + (y - Y(c)) ** 2); if (m > d) { d = m; b = c; } } at.push([X(b), Y(b)]); }
  for (let k = 0; k < 14; k++) { const s = at.map(() => [0, 0, 0]); for (const c of cells) { let b = 0, d = 1e9; at.forEach(([x, y], i) => { const m = (x - X(c)) ** 2 + (y - Y(c)) ** 2; if (m < d) { d = m; b = i; } }); zone[c] = b; s[b][0] += X(c); s[b][1] += Y(c); s[b][2]++; } if (k < 13) at = s.map((v, i) => (v[2] ? [v[0] / v[2], v[1] / v[2]] : at[i])); }
  at = at.map(([x, y], i) => { let b = 0, d = 1e9; for (const c of cells) if (zone[c] === i) { const m = (x - X(c)) ** 2 + (y - Y(c)) ** 2; if (m < d) { d = m; b = c; } } return [X(b), Y(b)]; });
  const near = at.map(() => new Set()), link = (a, b) => { if (a >= 0 && b >= 0 && a !== b) { near[a].add(b); near[b].add(a); } }; for (const c of cells) { link(zone[c], X(c) < FW - 1 ? zone[c + 1] : -1); link(zone[c], c + FW < N ? zone[c + FW] : -1); }
  const lump = new Uint8Array(N); let first = 0, d0 = 1e9; at.forEach(([x, y], i) => { const m = (x - M.at[0]) ** 2 + (y - M.at[1]) ** 2; if (m < d0) { d0 = m; first = i; } });
  const [lx, ly] = at[first]; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (((x - lx) / 14) ** 2 + ((y - ly) / 9) ** 2 < 1 - hash(x >> 1, y >> 1) * 0.12) lump[y * FW + x] = 1;
  const rim = []; for (let y = 1; y < FH - 1; y++) for (let x = 1; x < FW - 1; x++) { const c = y * FW + x; if (!has[c]) { const z = [c - 1, c + 1, c - FW, c + FW].map((q) => zone[q]).find((q) => q >= 0); if (z !== undefined) rim.push([c, z]); } }
  // 다듬은 뒤의 밝기: 왼쪽 위 모서리는 밝게, 오른쪽 아래는 어둡게
  const tone = new Uint8Array(N); for (const c of cells) { const x = X(c), y = Y(c), no = (i, j) => !has[(y + j) * FW + x + i]; tone[c] = no(-1, 0) || no(0, -1) ? 4 : no(1, 0) || no(0, 1) ? 1 : no(-2, 0) || no(0, -2) ? 3 : no(2, 0) || no(0, 2) ? 1 : M.tone(x, y) ?? 2; }
  const trim = []; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = M.trim(x, y); if (c >= 0) trim.push([y * FW + x, c]); }
  const inTrim = new Set(trim.map((t) => t[0])), ring = new Set(); for (const [c] of trim) for (const q of [c - 1, c + 1, c - FW, c + FW]) if (!inTrim.has(q) && !has[q]) ring.add(q); for (const c of ring) trim.push([c, INK]);
  const P = { n, at, zone, has, near, lump, first, rim, tone, trim, cells, reach: 11 * Math.sqrt(10 / n) }; plans.set(key, P); return P;
}
/** 지금 두드릴 수 있는 자리: 이미 펴진 쇠와 맞닿은 구역 */
export const openZones = (P, hits) => { const done = new Set(hits.map((h) => h.i)); if (!done.size) return [P.first]; return P.at.map((_, i) => i).filter((i) => !done.has(i) && [...P.near[i]].some((j) => done.has(j))); };

const RAMPS = [[0x3a1622, 0x5c1f2a, 0x842c32, 0xa83f3a, 0xc65a48], [0x7c2026, 0xb0302c, 0xdc4c30, 0xf47840, 0xffa060], [0xc04a1c, 0xec6c24, 0xfc9c3c, 0xfec868, 0xffeca0], [0xf08a30, 0xfcb850, 0xfee088, 0xfff6cc, 0xffffff]];
const mixc = (a, b, k) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * k) << s; return o; };
/** 온도에 따른 쇠의 색 다섯 단계 */
const hot = (h) => { const v = clamp(Math.round(h * 9) / 9, 0, 1) * 2.999, i = Math.floor(v); return RAMPS[i].map((c, j) => mixc(c, RAMPS[i + 1][j], v - i)); };
const ab = (c) => 0xff000000 | (c & 255) << 16 | (c & 0xff00) | c >> 16;

export function createForge(G, D, sfx, calm) {
  const S = G.S, $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s)), cv = /** @type {HTMLCanvasElement} */ ($('#forge')), box = $('#f-box'); cv.width = FW; cv.height = FH;
  const g = cv.getContext('2d'), img = g.createImageData(FW, FH), px = new Uint32Array(img.data.buffer), base = new Uint32Array(FW * FH);
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) base[y * FW + x] = ab(y < 2 ? 0x8c8aac : y > FH - 3 ? 0x241b36 : hash(x >> 2, y) > 0.965 ? 0x484466 : hash(x, y >> 1) > 0.985 ? 0x342f4c : 0x3c3858);
  let J = /** @type {any} */ (null), P = /** @type {any} */ (null), born = new Float64Array(FW * FH), spill = new Map(), bits = /** @type {any[]} */ ([]), waves = /** @type {any[]} */ ([]), now = 0, last = 0, lock = 0, heating = 0, jolt = 0, ham = /** @type {any} */ (null), pos = 0, dir = 1, dip = -1, score = 0, cold = 0, size = '', swing = /** @type {any} */ (null), glow = 0;
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < FW && y < FH) px[y * FW + x] = ab(c); }, rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  const bit = (x, y, vx, vy, c, life, o = {}) => { if (bits.length < 260 && !(calm && Math.random() < 0.6)) bits.push({ x, y, vx, vy, c, t: 0, life, g: 260, s: 1, ...o }); };
  /** 구역이 펴집니다. 두드린 곳에서 가까운 도트부터 */
  function spread(h, t) {
    const [ax, ay] = P.at[h.i], hx = ax + h.x, hy = ay + h.y; for (const c of P.cells) if (P.zone[c] === h.i) born[c] = t ? t + Math.hypot(c % FW - hx, ((c / FW) | 0) - hy) * 0.006 : 1e-9;
    const w = Math.ceil((1 - h.s) * 5); if (w < 2) return; const L = Math.hypot(h.x, h.y) || 1;
    for (const c of P.cells) if (P.zone[c] === h.i) for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) { const q = c + y * FW + x; if (x * x + y * y > w * w || (x * h.x + y * h.y) / L < Math.hypot(x, y) * 0.5 || q < 0 || q >= FW * FH || P.has[q] || spill.has(q)) continue; spill.set(q, t ? t + 0.1 : 1e-9); }
  }
  function begin() {
    J = S.forging; if (!J) { P = null; return; } P = plan(J.slot, J.tier, J.n); J.plus ??= 0; swing = null; glow = 0; if (J.broken) { G.forgeBreak(); J = null; P = null; return; } born.fill(0); spill = new Map(); bits = []; waves = []; dip = -1; heating = 0; ham = null; pos = 0; lock = 0; if (J.zone === undefined) J.zone = 0.34 + Math.random() * 0.32;
    for (const h of J.hits) spread(h, 0); if (J.q !== undefined) G.forgeEnd();
  }
  const phase = () => (!J ? '' : dip >= 0 ? 'dip' : J.hits.length < J.n ? 'shape' : !J.done ? 'extra' : J.mix === undefined ? 'mix' : 'quench');
  const word = (text, x, y, cls = '') => { for (const o of box.querySelectorAll('.word')) o.remove(); const e = document.createElement('div'), b = cv.getBoundingClientRect(), a = box.getBoundingClientRect(); e.className = `word ${cls}`; e.textContent = text; box.append(e); const half = e.offsetWidth / 2 + 4; e.style.bottom = 'auto'; e.style.top = `${cls.startsWith('big') ? -14 : -6}px`; void y; e.style.left = `${clamp(b.left - a.left + x / FW * b.width, half, a.width - half)}px`; setTimeout(() => e.remove(), 900); };
  const shown = () => (J?.plus ?? S.forging?.plus ?? 0) - (swing && !swing.broke && !swing.hit ? 1 : 0);
  const next = () => { const o = openZones(P, J.hits); if (o.length < 2) return o[0]; const l = J.hits[J.hits.length - 1], [x, y] = l ? P.at[l.i] : P.at[P.first]; return o.reduce((a, b) => ((P.at[a][0] - x) ** 2 + (P.at[a][1] - y) ** 2 <= (P.at[b][0] - x) ** 2 + (P.at[b][1] - y) ** 2 ? a : b)); };
  function strike(x, y) {
    if (lock > 0 || heating > 0) return;
    if (J.heat < COLD) { cold = 0.5; lock = 0.25; sfx.play('miss'); word('쇠가 식었어요', x, y, 'miss'); return; }
    const k = 1 + D.stats(S).tol, o = openZones(P, J.hits); let i = o[0], d = 1e9; for (const z of o) { const m = Math.hypot(P.at[z][0] - x, P.at[z][1] - y); if (m < d) { d = m; i = z; } }
    ham = { x, y, t: 0 }; lock = 0.2;
    if (d > P.reach * k + 5) { sfx.play('tap'); word('빛나는 곳을 두드리세요', x, y, 'miss'); return; }
    const p = 2 * k * (P.reach / 11), s = clamp(1 - Math.max(0, d - p) / (P.reach * 1.25 * k), 0, 1), h = { i, s: +s.toFixed(3), x: Math.round(x - P.at[i][0]), y: Math.round(y - P.at[i][1]) };
    J.hits.push(h); J.heat = Math.max(0, J.heat - COST); const perfect = s > 0.96, at = now + 0.055; spread(h, at);
    setTimeout(() => { sfx.play('hammer', J ? J.hits.length : 0); if (perfect) sfx.play('shatter'); /** @type {any} */ (navigator).vibrate?.(perfect ? 25 : 12); jolt = perfect ? 1 : 0.6; waves.push({ x, y, t: 0, big: perfect }); for (let n = 0; n < (perfect ? 34 : 18); n++) { const a = rand(0, Math.PI * 2), v = rand(30, perfect ? 170 : 110); bit(x, y, Math.cos(a) * v, Math.sin(a) * v - 40, FIRE[1 + (Math.random() * 4 | 0)], rand(0.2, 0.55), { s: Math.random() < 0.3 ? 2 : 1 }); } word(perfect ? '완벽한 타격!' : s > 0.72 ? '좋아요!' : '빗맞았어요', x, y, perfect ? '' : s > 0.72 ? 'nice' : 'miss'); G.forgeFx(s); }, 55);
    if (J.hits.length >= J.n) lock = 0.8; G.save();
  }
  // ---- 강화: 물어보고, 망치로 한 번 내려칩니다. 실패하면 부서집니다 ----
  const UP = 0.42, HIT = 0.52, DONE = 1.15, GONE = 2, mid = () => (J.slot === 'sword' ? [66, 38] : J.slot === 'helm' ? [60, 30] : J.slot === 'armor' ? [60, 36] : [60, 46]);
  function extra() {
    if (lock > 0 || swing || phase() !== 'extra') return; const broke = Math.random() < D.failRisk(J.plus); if (broke) J.broken = 1; else J.plus++;
    swing = { t: 0, broke, hit: false }; sfx.play('slash'); for (const q of ['#f-yes', '#f-no']) /** @type {any} */ ($(q)).disabled = true; G.save();                    // 결과를 먼저 저장해 새로고침으로 되돌릴 수 없게
  }
  function impact() {
    const [x, y] = mid(), n = J.plus; jolt = 1.6; G.forgeFx(1); waves.push({ x, y, t: 0, big: true }); sfx.play('hammer', n + 3);
    if (swing.broke) {
      sfx.play('break'); sfx.play('miss'); /** @type {any} */ (navigator).vibrate?.([40, 40, 90]); word('장비가 부서졌습니다', 60, y, 'crack');
      const k = Math.max(1, Math.ceil(P.cells.length / 190)); for (let i = 0; i < P.cells.length; i += k) { const c = P.cells[i], cx = c % FW, cy = (c / FW) | 0, a = Math.atan2(cy - y, cx - x) + rand(-0.4, 0.4), v = rand(30, 120); bit(cx, cy, Math.cos(a) * v, Math.sin(a) * v - 55, i % 5 ? hot(0.45)[i % 4] : INK, rand(0.6, 1.3), { s: 2 + (i % 3 === 0 ? 1 : 0), g: 300 }); } return;
    }
    glow = 0.6; sfx.play('shatter'); if (n > 3) sfx.play('level'); /** @type {any} */ (navigator).vibrate?.(20 + n * 5); word(`강화 성공! +${n}`, 60, y, `big plus${n > 4 ? ' hot' : ''}`); const pal = n > 6 ? [0xffffff, 0xd9b2ff, 0xff8fd0] : n > 3 ? [0xffffff, 0xfff3b8, 0xffdf6c] : FIRE.slice(2);
    for (let i = 0; i < 34 + n * 9; i++) { const a = rand(0, 6.28), v = rand(50, 130 + n * 12); bit(x, y, Math.cos(a) * v, Math.sin(a) * v - 30, pal[i % 3], rand(0.3, 0.7), { s: i % 3 ? 1 : 2 }); }
    for (let i = 0; i < 26; i++) { const c = P.cells[Math.random() * P.cells.length | 0]; bit(c % FW, (c / FW) | 0, 0, rand(-70, -30), pal[i % 3], rand(0.4, 0.8), { g: 0, s: 1 + i % 2 }); }
  }
  /** 큰 망치: 자루 끝을 축으로 들어 올렸다 내려칩니다 */
  function bigHammer() {
    const t = swing.t, [x, y] = mid(), e = t < UP ? 1 - (1 - t / UP) ** 3 : t < HIT ? 1 - ((t - UP) / (HIT - UP)) ** 2 : t < 0.68 ? 0 : (t - 0.68) / 0.3, out = t > 0.68 ? (t - 0.68) * 160 : 0; if (t > 0.98) return;
    const a = 0.06 + e * 0.62, cs = Math.cos(a), sn = Math.sin(a), px0 = x + 46 + out, py0 = y - 12 - out * 0.4;
    for (let Y = 0; Y < FH; Y++) for (let X = 0; X < FW; X++) { const dx = px0 - X, dy = Y - py0, u = dx * cs - dy * sn, v = dx * sn + dy * cs; if (u < -4 || u > 56) continue;
      if (u > 35 && Math.abs(v) < 14) set(X, Y, u < 36.2 || u > 54.8 || Math.abs(v) > 12.8 ? INK : v > 8 ? 0x605c80 : v < -8 ? 0xe2ddea : u > 43 && u < 47 ? 0xd9a03c : u < 40 ? 0x76739a : 0x9a98bc); else if (Math.abs(v) < 3.4 && u <= 35.2) set(X, Y, Math.abs(v) > 2.2 || u < -3 ? INK : (Math.floor(u) % 9 === 0) ? WOOD[0] : v < 0 ? WOOD[2] : WOOD[1]); }
  }
  /** 그만 두드리고 재료를 고르러 */
  function stop() { if (lock > 0 || swing || phase() !== 'extra') return; J.done = 1; lock = 0.2; sfx.play('tap'); G.save(); }
  /** 재료를 넣거나(id) 그냥 넘어갑니다(null) */
  function mix(id) { if (phase() !== 'mix' || (id && !G.useMix(id))) return; J.mix = id; cv.style.display = ''; pos = 0; dir = 1; lock = 0.7; if (id) { const c = D.MIX[id].color, [x, y] = mid(); sfx.play('gift'); word(D.MIX[id].name, x, y, 'nice'); for (let i = 0; i < 60; i++) { const a = rand(0, 6.28), q = rand(20, 46); bit(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7, -Math.cos(a) * q * 2.4, -Math.sin(a) * q * 1.7, i % 4 ? c : 0xffffff, 0.4, { g: 0, s: 1 + i % 2 }); } } else sfx.play('tap'); G.save(); }
  function heat() { if (!J || phase() !== 'shape' || heating > 0 || J.heat > 0.92) return; heating = 0.7; sfx.play('bellows'); }
  function quench() {
    if (lock > 0 || phase() !== 'quench') return; const { p, w } = G.forgeTol(), d = Math.abs(pos - J.zone), s = clamp(1 - Math.max(0, d - p) / w, 0, 1); dip = 0; score = s;
    const shape = J.hits.reduce((a, h) => a + h.s, 0) / J.hits.length; G.forgeScore(shape * 0.65 + s * 0.35); sfx.play('quench'); word(s > 0.96 ? '완벽한 담금질!' : s > 0.5 ? '치이익!' : '조금 어긋났어요', 60, 30, s > 0.5 ? '' : 'miss');
  }
  const tap = (x, y) => { G.touch(); if (!J || !P) return; const f = phase(); if (f === 'shape') strike(x, y); else if (f === 'quench') quench(); };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const b = cv.getBoundingClientRect(); tap((e.clientX - b.left) / b.width * FW, (e.clientY - b.top) / b.height * FH); });
  $('#f-yes').addEventListener('click', () => { G.touch(); extra(); }); $('#f-no').addEventListener('click', () => { G.touch(); stop(); });
  $('#f-btn').addEventListener('click', () => { G.touch(); const f = phase(); if (f === 'quench') quench(); else if (f === 'mix') mix(null); else heat(); });

  function fit() { const w = box.clientWidth, side = $('#side').clientHeight, free = side - $('#coins').offsetHeight - $('#tabs').offsetHeight - 122, low = phase() === 'mix', ask = phase() === 'extra', key = `${w},${side},${low}${ask}`; if (key === size || !w) return; size = key; const d = devicePixelRatio || 1; let m = Math.min(w * d / FW, Math.max(low || ask ? 96 : 120, free * (low ? 0.4 : 1) - (ask ? 46 : 0)) * d / FH, 5 * d); if (m % 1 < 0.35 && m > 2) m = Math.floor(m); cv.style.display = low && side < 400 ? 'none' : ''; cv.style.width = `${FW * m / d}px`; cv.style.height = `${FH * m / d}px`; }
  function paint(dt) {
    px.set(base); const f = phase(), done = new Set(J.hits.map((h) => h.i)), t = now, final = dip > 0.55, M = METAL[J.tier]; let oy = 0;
    const h = f === 'shape' ? J.heat : f === 'extra' || f === 'mix' ? Math.min(1, 0.5 + shown() * 0.06) : f === 'quench' ? 0.12 + (1 - pos) * 0.88 : 0.12 + (1 - pos) * 0.88, R = final ? M : hot(h);
    if (dip >= 0) oy = dip < 0.14 ? Math.round(dip / 0.14 * 60) : dip < 0.6 ? 60 : Math.round(60 * (1 - Math.min(1, (dip - 0.6) / 0.22)) ** 2);
    const put = (c, col) => { const q = c + oy * FW; if (q < FW * FH) px[q] = ab(col); };
    // 유도선: 아직 펴지 않은 곳은 밝은 판과 흐르는 점선, 다 편 곳은 외곽선
    if (f === 'shape') { for (const c of P.cells) if (!done.has(P.zone[c]) && !P.lump[c]) { const x = c % FW, y = (c / FW) | 0; px[c] = ab((x + y) % 4 === 0 ? 0x605a84 : 0x4e4970); } }
    for (const [c, z] of P.rim) { const x = c % FW, y = (c / FW) | 0; if (f !== 'shape' || done.has(z)) put(c, INK); else if (((x + y - Math.floor(t * 9)) % 7 + 7) % 7 < 5) px[c] = ab(0xffdf6c); }
    // 쇠
    const cell = (c, tone, b) => { const a = t - b; if (a < 0) return; put(c, a < 0.09 && b > 1e-6 ? 0xffffff : R[clamp(tone, 0, 4)]); };
    if (f === 'shape') { const [lx, ly] = P.at[P.first]; for (let c = 0; c < P.lump.length; c++) if (P.lump[c] && !born[c] && !(done.size && !P.has[c])) { const x = c % FW, y = (c / FW) | 0, e = ((x - lx) / 14) ** 2 + ((y - ly) / 9) ** 2; put(c, e > 0.8 ? INK : R[clamp(Math.round(3.6 - e * 1.6 - (x - lx + (y - ly) * 1.5) * 0.09), 0, 4)]); } }
    if (!final) for (const [c, b] of spill) if (t > b) put(c, R[1]);
    const gone = swing?.broke && swing.t >= HIT; if (gone) { px.set(base); } else for (const c of P.cells) { const b = born[c]; if (b) cell(c, final ? P.tone[c] : clamp(P.tone[c], 0, 3) + (hash(c % FW >> 1, (c / FW) >> 1) > 0.82 ? 1 : 0) - (hash(c % FW, (c / FW) | 0) > 0.93 ? 1 : 0), b); }
    if (final && dip > 0.86) { const k = dip - 0.86; for (const [c, col] of P.trim) put(c, k < 0.08 ? 0xffffff : col); for (const c of P.cells) { const s = c % FW + ((c / FW) | 0) - (k - 0.1) * 330; if (s > 0 && s < 7) put(c, 0xffffff); } }
    if (glow > 0) { const k = 1 - glow / 0.6; for (const c of P.cells) { const v = c % FW + ((c / FW) | 0) - k * 260; if (k < 0.16 || (v > -14 && v < 0)) put(c, 0xffffff); } for (const [c] of P.rim) if (k < 0.8) put(c, k < 0.4 ? 0xffffff : 0xffdf6c); }   // 강화 성공: 하얗게 번쩍이고 빛이 훑고 지나갑니다
    // 두드릴 자리
    if (f === 'shape' && J.heat >= COLD && heating <= 0) { const nx = next(); for (const z of openZones(P, J.hits)) { const [x, y] = P.at[z], me = z === nx, r = me ? 5 + Math.round((Math.sin(t * 7) + 1) * 1.6) : 3, n = me ? 28 : 12; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; set(Math.round(x + Math.cos(a) * (r + 1)), Math.round(y + Math.sin(a) * (r + 1)), INK); } for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; set(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), me ? 0x6ff0ff : 0xc9b2ff); } rect(x - 1, y - 1, 3, 3, INK); rect(x, y - 1, 1, 3, me ? 0x6ff0ff : 0xc9b2ff); rect(x - 1, y, 3, 1, me ? 0x6ff0ff : 0xc9b2ff); } }
    if ((f === 'extra' || f === 'mix') && J.plus > 2 && !swing && Math.random() < J.plus * 0.05) { const c = P.cells[Math.random() * P.cells.length | 0]; bit(c % FW, (c / FW) | 0, rand(-6, 6), rand(-34, -12), J.plus > 4 ? 0xfff3b8 : 0xffb45a, rand(0.3, 0.7), { g: 0 }); }
    if (J.mix && f !== 'mix' && Math.random() < 0.3) { const c = P.cells[Math.random() * P.cells.length | 0]; bit(c % FW, (c / FW) | 0, rand(-8, 8), rand(-40, -14), D.MIX[J.mix].color, rand(0.3, 0.7), { g: 0 }); }
    if (heating > 0) for (let i = 0; i < 24; i++) { const x = i * 5 + 2, hh = 10 + Math.sin(t * 16 + i * 1.7) * 5 + hash(i, 3) * 9; for (let k = 0; k < hh; k++) rect(x - Math.round(3 * (1 - k / hh)), FH - 1 - k, 1 + 2 * Math.round(3 * (1 - k / hh)), 1, FIRE[clamp(4 - Math.floor(k / hh * 4.5), 0, 4)]); }
    // 담금질: 물통과 온도 막대
    if (f === 'quench' || f === 'dip') {
      const wy = 65, lift = f === 'dip' && dip < 0.9; for (let x = 0; x < FW; x++) { const s = wy + Math.round(Math.sin(x * 0.3 + t * 4) * (lift ? 1.6 : 0.6)) + (dip > 0.95 ? Math.min(12, Math.round((dip - 0.95) * 60)) : 0); for (let y = s; y < FH; y++) set(x, y, y === s ? 0xcdeeff : y < s + 3 ? 0x5fa8e0 : 0x35689c); }
      if (f === 'quench') { const X = 12, W = 96, Y = 2; rect(X - 2, Y - 1, W + 4, 9, INK); for (let i = 0; i < W; i++) rect(X + i, Y, 1, 7, hot(0.12 + (1 - i / W) * 0.88)[2]); const { p, w } = G.forgeTol(), a = Math.round(X + (J.zone - w * 0.45) * W), b = Math.round(X + (J.zone + w * 0.45) * W), c0 = Math.round(X + (J.zone - p) * W), c1 = Math.max(c0 + 3, Math.round(X + (J.zone + p) * W)); rect(a, Y, b - a, 7, 0x8fd0ff); rect(c0, Y, c1 - c0, 7, 0xffffff); const m = Math.round(X + pos * (W - 1)); rect(m - 2, Y - 2, 5, 11, INK); rect(m - 1, Y - 1, 3, 9, 0xffdf6c); }
    }
    for (const w of waves) { const k = w.t / (w.big ? 0.3 : 0.2), r = (w.big ? 26 : 15) * (1 - (1 - k) ** 3), n = w.big ? 60 : 34; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; if (hash(i, Math.floor(k * 6)) > k) set(Math.round(w.x + Math.cos(a) * r), Math.round(w.y + Math.sin(a) * r), w.big ? 0xfff3b8 : 0xffb45a); } }
    for (const b of bits) { const s = b.puff ? Math.max(1, Math.round(b.s * (0.5 + b.t / b.life) * (b.t > b.life * 0.7 ? 0.6 : 1))) : b.s; if (b.puff) { for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (i * i + j * j <= s * s && !((i + j + Math.round(b.x)) % 2 && b.t > b.life * 0.45)) set(b.x + i, b.y + j, b.c); } else rect(b.x, b.y, s, s, b.c); }
    if (swing) bigHammer();
    if (ham) { const k = ham.t < 0.055 ? ham.t / 0.055 : 1 - Math.min(1, (ham.t - 0.08) / 0.16), e = Math.max(0, 1 - k), x = Math.round(ham.x + e * 12), y = Math.round(ham.y - 4 - e * 20); for (let i = 0; i < 20; i++) { rect(x + 4 + i, y - 4 - Math.round(i * 0.55), 2, 4, INK); rect(x + 4 + i, y - 3 - Math.round(i * 0.55), 1, 2, WOOD[i % 5 ? 2 : 1]); } rect(x - 8, y - 9, 15, 13, INK); rect(x - 7, y - 8, 13, 11, 0x8c8aac); rect(x - 7, y - 8, 13, 3, 0xe2ddea); rect(x - 7, y, 13, 3, 0x605c80); }
    g.putImageData(img, 0, 0); void dt;
  }
  let btn = '';
  return {
    begin, heat, mix, /** 강화 중인지, 화면에 보이는 +수 */ get busy() { return !!swing || lock > 0; }, get shown() { return shown(); }, plan: () => P, phase, fit: () => { size = ''; },
    /** 지금 두드릴 자리의 화면 좌표 (점검용) */
    guide() { const [x, y] = P.at[next()], b = cv.getBoundingClientRect(); return [b.left + (x + 0.5) / FW * b.width, b.top + (y + 0.5) / FH * b.height]; }, get pos() { return pos; }, set pos(v) { pos = v; },
    /** 키보드와 위 화면 누르기: 표시 근처를 어림으로 두드립니다 */
    auto() { const f = phase(); if (f === 'quench') quench(); else if (f === 'shape') { if (J.heat < COLD) heat(); else { const [x, y] = P.at[next()], a = rand(0, 6.28), r = rand(1, 5); strike(x + Math.cos(a) * r, y + Math.sin(a) * r); } } },
    frame(show) {
      const n = performance.now() / 1000, dt = Math.min(0.05, n - last); last = n; if (S.forging !== J) begin(); if (!J || !show) return; now += dt; fit(); lock = Math.max(0, lock - dt); cold = Math.max(0, cold - dt);
      const f = phase(); if (heating > 0) { heating -= dt; J.heat = Math.min(1, J.heat + dt * 1.6); if (heating <= 0) J.heat = 1; } else if (f === 'shape') J.heat = Math.max(0, J.heat - dt / 40);
      if (swing) { swing.t += dt; if (!swing.hit && swing.t >= HIT) { swing.hit = true; impact(); } if (swing.broke ? swing.t > GONE : swing.t > DONE) { const b = swing.broke; swing = null; if (b) { G.forgeBreak(); J = null; P = null; return; } if (J.plus >= D.RISK.length) { J.done = 1; G.save(); } } } glow = Math.max(0, glow - dt);
      if (f === 'quench' && lock <= 0) { pos += dir * dt * 0.85; if (pos > 1) { pos = 1; dir = -1; } else if (pos < 0) { pos = 0; dir = 1; } }
      if (f === 'dip') { const a = dip; dip += dt; if (a < 0.1 && dip >= 0.1) for (let i = 0; i < 26; i++) bit(rand(20, 100), 64, rand(-50, 50), rand(-150, -50), 0x8fd0ff, rand(0.3, 0.6)); if (dip > 0.1 && dip < 0.75) for (let i = 0; i < 3; i++) bit(rand(15, 105), rand(50, 68), rand(-8, 8), rand(-60, -22), Math.random() < 0.5 ? 0xf3f1f7 : 0xc9c3dc, rand(0.4, 0.8), { g: -20, puff: true, s: rand(2, 5) }); if (a < 0.9 && dip >= 0.9) { const q = J.q; word(`${D.QUALITY[q].name}${J.plus ? ` +${J.plus}` : '!'}`, 60, 44, `big q${q}`); G.forgeReveal(q); for (let i = 0; i < 14 + q * 16; i++) { const an = rand(0, 6.28), v = rand(40, 130); bit(60, 38, Math.cos(an) * v, Math.sin(an) * v, [0xffffff, 0xffdf6c, 0xfff3b8][i % 3], rand(0.4, 0.9), { g: 60, s: i % 3 ? 1 : 2 }); } } if (dip > 1.9) { G.forgeEnd(); J = null; P = null; return; } }
      for (const b of bits) { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter((b) => b.t < b.life); for (const w of waves) w.t += dt; waves = waves.filter((w) => w.t < (w.big ? 0.3 : 0.2)); if (ham && (ham.t += dt) > 0.24) ham = null;
      jolt = Math.max(0, jolt - dt * 7); cv.style.transform = jolt > 0 && !calm ? `translate(${Math.round(Math.sin(n * 90) * jolt * 5)}px, ${Math.round(jolt * 7)}px)` : '';
      paint(dt); const low = f === 'shape' && J.heat < COLD, l = f === 'shape' ? '화로에 달구기' : f === 'mix' ? '재료 없이 담금질' : f === 'quench' ? '담금질!' : '치이익...', key = `${l}${low}${heating > 0}${J.heat > 0.92}`; if (key !== btn) { btn = key; const e = /** @type {HTMLButtonElement} */ ($('#f-btn')); e.textContent = l; e.className = `btn ${low ? 'gold call' : f === 'quench' ? 'gold' : ''}`; e.disabled = f === 'dip' || heating > 0 || (f === 'shape' && J.heat > 0.92); }
      $('#f-heat').style.width = `${f === 'shape' ? J.heat * 100 : 0}%`; { const c = $('#f-heat').parentElement.classList; c.toggle('low', low); c.toggle('gone', f === 'mix' || f === 'extra'); }
    },
  };
}
