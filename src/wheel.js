// 룰렛 창: 상자를 누르면 올라옵니다. 쌓인 조각이 도는 판에 쏟아져 칸마다 불어나고, 가운데 문이 열리면 신의 앞에 쏟아집니다.
// 결과는 roulette.js의 spin()이 미리 정하고, 여기서는 보여 주기만 합니다. 판은 비스듬히 눕힌 원판이라, 화면의 도트마다 원판 위의 거리와 각도를 미리 구해 두고 칸을 찾아 그립니다
import { CAVE, GOLD, HOLY, INK, IRON, METAL, ROCK, WOOD } from './world.js';
import { createGodFig, godPose } from './god.js';
import { FONT_BOLD, FONT_UI, font } from './px.js';
export const WW = 196, WH = 150;
// 원판의 반지름들(도트), 눕힌 정도, 기울기, 옆면의 두께, 블랙홀의 높이
const CX = 98, CY = 92, R = 86, R1 = 76, R2 = 32, GATE = 20, FLAT = 0.54, TILT = -0.11, SIDE = 9, HOLE = 17, TAU = Math.PI * 2, FLOOR = 128;
/** 장면이 바뀌는 때(초) */
export const AT = { pour: 0.3, stop: 2.35, mul: 2.45, open: 3.2, scroll: 3.95, fall: 4.15, coin: 4.85, end: 5.6 };
/** 배수마다 칸의 색: 어두운, 바탕, 밝은 */
export const HUE = { 1: [0x34304a, 0x4c4868, 0x6c688c], 1.5: [0x2c6048, 0x3f8a58, 0x7cc474], 2: [0x2c4f8a, 0x4078c0, 0x86b8ec], 3: [0x5c3490, 0x8a54c4, 0xc494ec], 4: [0x96421c, 0xd8702c, 0xf8b060], 5: [0xa87418, 0xf0b830, 0xfff0a0] };
const CT = Math.cos(TILT), ST = Math.sin(TILT); /** 원판의 (거리, 각도) → 화면 */ const spot = (d, a) => { const u = Math.cos(a) * d, v = Math.sin(a) * d * FLAT; return [CX + u * CT - v * ST, CY + u * ST + v * CT]; };
const abgr = (c) => (0xff000000 | (c & 255) << 16 | (c & 0xff00) | c >> 16 & 255) >>> 0, clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), ease = (u) => 1 - (1 - u) ** 3;
export function createWheel(canvas, sfx) {
  canvas.width = WW; canvas.height = WH; const g = canvas.getContext('2d', { alpha: false }), img = g.createImageData(WW, WH), out = new Uint32Array(img.data.buffer);
  let dy = 0; const rect = (x, y, w, h, c, a = 1) => {
    x = Math.round(x); y = Math.round(y) + dy; const x0 = Math.max(0, x), x1 = Math.min(WW, x + Math.round(w)), y1 = Math.min(WH, y + Math.round(h)), k = abgr(c); if (x1 <= x0) return;
    for (let j = Math.max(0, y); j < y1; j++) { const r = j * WW; if (a >= 1) { for (let i = r + x0; i < r + x1; i++) out[i] = k; continue; } for (let i = r + x0; i < r + x1; i++) { const o = out[i], m = (s) => ((o >> s & 255) + ((k >> s & 255) - (o >> s & 255)) * a) & 255; out[i] = (0xff000000 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0; } }
  };
  const ui = { width: WW, height: WH, rect: (...a) => { rect(...a); return ui; }, bitmap(bits, w, h, x, y, c, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bits[j * w + i]) rect(Math.round(x) + i, Math.round(y) + j, 1, 1, c, a); return ui; } };
  const brush = { rect };
  // 화면의 도트마다: 원판 위의 거리와 각도, 원판 밖이면 옆면의 깊이(1~SIDE)
  const dist = new Float32Array(WW * WH), ang = new Float32Array(WW * WH), side = new Uint8Array(WW * WH), flat = (x, y) => { const X = x - CX, Y = y - CY; return [X * CT + Y * ST, (Y * CT - X * ST) / FLAT]; };
  for (let y = 0, i = 0; y < WH; y++) for (let x = 0; x < WW; x++, i++) { let [u, v] = flat(x, y); dist[i] = Math.hypot(u, v); if (dist[i] > R) for (let k = 1; k <= SIDE + 1; k++) { const [a, b] = flat(x, y - k); if (Math.hypot(a, b) <= R) { side[i] = k; u = a; v = b; break; } } ang[i] = (Math.atan2(v, u) + TAU) % TAU; }
  // 원판에 닿는 도트만 추려 둔 목록. 종류: 0 그대로, 1 옆면의 못, 2 테두리의 못, 3 칸과 안쪽 고리(칸막이), 4 문
  const K = abgr(INK), VOID = abgr(0x05030a), G2 = abgr(GOLD[2]), G3 = abgr(GOLD[3]), W0 = abgr(WOOD[0]), I2 = abgr(IRON[2]), I3 = abgr(IRON[3]), I5 = abgr(IRON[5]), FIRED = [G3, abgr(GOLD[1])], list = /** @type {any[]} */ ([]);
  for (let i = 0; i < WW * WH; i++) {
    const d = dist[i], q = side[i]; let kind = 0, c = INK;
    if (d > R) { if (!q) { if (i + WW * 2 >= WW * WH || dist[i + WW * 2] > R) continue; } else if (q <= SIDE) { c = q === 1 ? WOOD[3] : q > 6 ? WOOD[0] : WOOD[1]; kind = q > 2 && q < 7 ? 1 : 0; } }
    else if (d > R1 + 1.6) { c = d > R - 1.8 ? WOOD[4] ?? WOOD[3] : d < R1 + 3.4 ? WOOD[0] : WOOD[2]; kind = d <= R - 1.8 && d >= R1 + 3.4 ? 2 : 0; }
    else if (d > R1) c = INK; else if (d > R2) kind = 3; else if (d > GATE + 2) { c = d > R2 - 2 ? GOLD[2] : d < GATE + 4 ? INK : WOOD[d > (R2 + GATE) / 2 ? 2 : 1]; kind = d <= R2 - 2 && d >= GATE + 4 ? 3 : 0; } else if (d <= GATE + 0.4) kind = 4;
    list.push([i, kind, abgr(c), d, ang[i] / TAU, (ang[i] + d * 0.07) / TAU * 6]);
  }
  const N = list.length, col = (T, k) => T.from(list, (e) => e[k]), PX = col(Int32Array, 0), KIND = col(Uint8Array, 1), BASE = col(Uint32Array, 2), DIST = col(Float32Array, 3), TURN = col(Float32Array, 4), SWIRL = col(Float32Array, 5);
  const tint = (wheel) => { const C = new Uint32Array(wheel.length * 3); wheel.forEach((v, s) => { const h = HUE[v]; C[s * 3] = abgr(h[0]); C[s * 3 + 1] = abgr(v === 1 && s & 1 ? h[0] : h[1]); C[s * 3 + 2] = abgr(h[2]); }); return C; };
  const stars = Array.from({ length: 60 }, (_, i) => [(i * 73) % WW, (i * 131) % WH, i % 7 ? CAVE[2] : HOLY[0]]);
  let run = /** @type {any} */ (null), last = -1, maul = 0; const god = createGodFig();
  const turn = (t) => run.w0 + TAU * 1.9 * ease(clamp(t / AT.stop)), ore = (x, y, k = 0) => { for (let j = -5; j <= 5; j++) { const h = 5 - Math.abs(j); rect(x - h, y + j, h * 2 + 1, 1, INK); if (h) rect(x - h + 1, y + j, h * 2 - 1, 1, j < 0 ? HOLY[3] : HOLY[2]); } rect(x, y - 3, 1, 6, 0xffffff); rect(x - 2, y, 5, 1, 0xffffff); if (k) rect(x - 1, y - 1, 3, 3, 0xffffff); };
  function board(t) {
    const w = turn(t), n = run.wheel.length, open = ease(clamp((t - AT.open) / 0.35)), lit = t > AT.mul && t < AT.open + 0.2, blink = Math.floor(t * 12) & 1, k = TAU / n;
    const C = tint(run.wheel), hot = lit && blink, hole = open * GATE, ring = FIRED[Math.floor(t * 14) & 1], w1 = 1 - w % TAU / TAU, lift = dy * WW, end = WH * WW;
    for (let q = 0; q < N; q++) {
      const at = PX[q] + lift; if (at < 0 || at >= end) continue; const kind = KIND[q]; if (!kind) { out[at] = BASE[q]; continue; }
      if (kind === 4) { const d = DIST[q]; if (d < hole) { out[at] = d < hole - 2.6 ? VOID : ring; continue; } let p = SWIRL[q] + open * 1.5 / TAU * 6; p -= Math.floor(p); out[at] = p < 0.08 ? K : p < 0.2 ? I5 : p > 0.8 ? I2 : I3; continue; }   // 조리개 문
      let f = TURN[q] + w1; if (f >= 1) f -= 1;
      if (kind === 3) { const a = f * n, s = a | 0, r = a - s, e = (r < 0.5 ? r : 1 - r) * DIST[q] * k; out[at] = DIST[q] <= R2 ? (e < 1 ? W0 : BASE[q]) : e < 1.1 ? G2 : C[s * 3 + (hot && run.wheel[s] > 1 ? 2 : DIST[q] > R1 - 3.5 ? 0 : 1)]; continue; }
      const r = f * 24; out[at] = Math.abs(r - (r | 0) - 0.5) < (kind === 1 ? 0.16 : 0.14) ? (kind === 1 ? G2 : G3) : BASE[q];
    }
  }
  function digits(t) {
    const w = turn(t), n = run.wheel.length, k = TAU / n, lit = t > AT.mul && t < AT.open + 0.2, blink = Math.floor(t * 12) & 1;
    for (let s = 0; s < n; s++) { const [px, py] = spot(62, w + (s + 0.5) * k), v = run.wheel[s], hot = lit && v > 1; font.draw(ui, `x${v}`, Math.round(px), Math.round(py) - 4 - (hot ? 1 : 0), { font: v > 1 ? FONT_BOLD : FONT_UI, color: hot && blink ? 0xffffff : v > 1 ? 0xfff6cc : 0xb6b1cf, outline: INK, align: 'center' }); }
  }
  /** 알의 자리 [x, 바닥 y, 뜬 높이]: 블랙홀에서 판으로 떨어져 통통 튀며 돌다가 제 칸에 앉고, 문이 열리면 가운데로 */
  function place(b, t) {
    const at = t - b.t0; if (at < 0) return null; const [lx, ly] = spot(b.r0, b.a0); if (at < FALL) { const u = at / FALL; return [CX + b.dx + (lx - CX - b.dx) * u, ly, (ly - HOLE) * (1 - u * u)]; }
    const w = turn(t), n = run.wheel.length; if (b.rel === undefined) { b.rel = b.a0 - turn(b.t0 + FALL); b.go = (((b.slot + 0.5 + b.off) * TAU / n - b.rel) % TAU + TAU) % TAU - TAU; }
    const v = clamp(at - FALL), u = ease(v), q = clamp((t - AT.open - 0.12 - b.wait) / 0.4); if (q >= 1) return null; const [x, y] = spot((b.r0 + (b.r - b.r0) * u) * (1 - q * q), w + b.rel + b.go * u + q * 1.6); return [x, y + q * q * 3, Math.abs(Math.sin(v * Math.PI * 3)) * 15 * (1 - v) ** 2];
  }
  const shade = (x, y) => rect(x - 2, y + 2, 5, 2, INK, 0.4);
  /** 위에서 열리는 블랙홀: 도는 빛의 고리와 검은 입 */
  function mouth(t) {
    const k = ease(clamp(t / 0.3)) * (1 - clamp((t - AT.pour - 1.15) / 0.3)), rx = 38 * k, ry = 12 * k; if (rx < 2) return;
    for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) { const d = Math.hypot(x / rx, y / ry); if (d > 1) continue; const p = ((Math.atan2(y / ry, x / rx) + d * 5 - t * 9) / TAU * 3 % 1 + 1) % 1; rect(CX + x, HOLE + y, 1, 1, d < 0.56 ? 0x05030a : d < 0.66 ? GOLD[4] ?? GOLD[3] : d < 0.8 ? (p < 0.5 ? GOLD[3] : METAL[4][4]) : p < 0.6 ? METAL[4][3] : METAL[4][1]); }
  }
  function draw(t) {
    const go = Math.round(WH * (1 - (1 - clamp((t - AT.scroll) / 0.45)) ** 2)); out.fill(abgr(go < WH ? CAVE[0] : INK));
    if (go < WH) {
      dy = -go; for (const [x, y, c] of stars) rect(x, y, 1, 1, c);
mouth(t);
      board(t); let sat = 0; const show = /** @type {any[]} */ ([]); for (const b of run.balls) { const p = place(b, t); if (t > b.t0 + FALL) sat++; if (p) show.push([p[0], p[1], p[2], 0]); }
      for (const c of run.more) { const p = place(c.b, t); if (p && t > AT.mul + c.d) { const u = ease(clamp((t - AT.mul - c.d) / 0.22)); show.push([p[0] + c.x * u, p[1] + c.y * u * 0.6, p[2] + Math.sin(u * Math.PI) * 9, u < 1 ? 1 : 0]); } }
      show.sort((a, b) => a[1] - b[1]); for (const q of show) if (q[2] < 40) shade(Math.round(q[0]), Math.round(q[1])); for (const q of show) if (q[2] < 26) ore(Math.round(q[0]), Math.round(q[1] - q[2]), q[3]);
      digits(t); for (const q of show) if (q[2] >= 26) ore(Math.round(q[0]), Math.round(q[1] - q[2]));
      if (sat > run.sat) { run.sat = sat; sfx.play('gem'); }
    }
    if (go > 0) {
      dy = WH - go; rect(0, 0, WW, FLOOR, CAVE[0]); for (const [x, y, c] of stars) rect(x, y, 1, 1, c); for (let i = 0; i < 5; i++) { const w = 74 - i * 13; rect(CX + 14 - w, 0, w * 2, FLOOR, 0xffd45c, 0.035 + clamp((t - AT.fall) / 0.6) * 0.03); }
      rect(0, FLOOR, WW, WH - FLOOR, ROCK[1]); rect(0, FLOOR, WW, 1, INK); rect(0, FLOOR + 1, WW, 2, ROCK[3]); for (let i = 0; i < 26; i++) rect((i * 47) % WW, FLOOR + 6 + (i * 29) % 16, 5 + i % 4, 2, ROCK[i & 1 ? 0 : 2]);
      let n = 0; for (const b of run.drop) if ((t - AT.fall - b.wait) / 0.42 >= 1) n++; const all = run.drop.length || 1, full = Math.min(1, n / all), joy = clamp((t - AT.fall - 0.2) / 0.3);
      { const p = { ...godPose('hit', 0, t, 1), y: 0, wing: joy * (0.5 + Math.sin(t * 16) * 0.4), sq: joy * (1 + Math.sin(t * 16)) }; rect(26, FLOOR + 1, 26, 2, INK, 0.4); god.build(p, t, run.tier); god.fig.draw(brush, 40, FLOOR - Math.round(joy * Math.abs(Math.sin(t * 8)) * 7)); }
      { const H = Math.round(6 + 34 * Math.sqrt(full) * run.rich), W2 = Math.round(H * 1.5); if (full) for (let j = H, q = 0; j >= 0; j -= 6, q++) { const w = W2 * Math.sqrt(1 - (j / (H + 6)) ** 1.6); for (let i = -Math.floor(w / 7); i <= w / 7; i++) ore(Math.round(CX + 26 + i * 7 + (q & 1) * 3), FLOOR - 3 - j); } run.top = H; }   // 쌓이는 조각 더미
      for (const b of run.drop) { const u = (t - AT.fall - b.wait) / 0.42; if (u > 0 && u < 1) ore(Math.round(CX + 26 + b.x * (0.6 + u)), Math.round(-8 + (FLOOR - 2 - run.top) * u * u)); }
      if (n > run.fell) { run.fell = n; if (n % 4 === 1) sfx.play('store', Math.min(12, n / 5)); }
      if (t > AT.coin - 0.25) for (let i = 0; i < 12; i++) { const u = (t - AT.coin + 0.25) / 0.7 - (i % 4) * 0.08, a = -Math.PI / 2 + (i - 5.5) * 0.24; if (u <= 0 || u >= 1) continue; const x = CX + 26 + Math.cos(a) * 66 * ease(u), y = FLOOR - 24 + Math.sin(a) * 40 * ease(u) + u * u * 34; rect(x - 2, y, 5, 1, HOLY[2]); rect(x, y - 2, 1, 5, HOLY[2]); rect(x - 1, y - 1, 3, 3, HOLY[3]); }   // 신성석의 빛
    }
    dy = 0; g.putImageData(img, 0, 0);
  }
  return {
    get on() { return !!run; }, get t() { return run?.t ?? 0; }, /** 채굴하던 손이 스쳐서 넘어가지 않게, 뜨고 나서 조금 뒤부터 받습니다 */ hurry() { if (run && run.age > 1) run.speed = Math.max(run.speed, 3.2); },
    /** 신이 든 망치의 단계 */ set maul(v) { maul = v; },
    /** r은 spin()의 결과. cue(이름)는 창의 글을 바꿀 때 */
    start(r, speed, cue) {
      const n = r.balls.length; const balls = r.balls.map((b, i) => ({ ...b, id: i, t0: AT.pour + i / n * 0.95, off: (Math.random() - 0.5) * 0.6, r: R2 + 7 + Math.random() * 14, r0: R2 + 6 + Math.random() * 34, a0: Math.random() * TAU, dx: (Math.random() - 0.5) * 26, wait: Math.random() * 0.2 })), more = /** @type {any[]} */ ([]), drop = /** @type {any[]} */ ([]);
      for (const b of balls) { const k = Math.floor(b.mul - 1 + (b.id & 1 ? 0.5 : 0)); for (let i = 0; i < k; i++) { const a = Math.random() * TAU; more.push({ b, d: Math.random() * 0.4, x: Math.cos(a) * (3 + i * 1.5), y: Math.sin(a) * (3 + i * 1.5) }); } }
      for (const b of [...balls, ...more.map((c) => c.b)].slice(0, 90)) drop.push({ wait: Math.random() * 0.5, x: (Math.random() - 0.5) * 22 }); run = { t: 0, age: 0, speed, cue, balls, more, drop, wheel: r.wheel, tier: maul, sat: 0, fell: 0, top: 6, rich: Math.min(1.35, 0.55 + n / 34), w0: Math.random() * TAU }; last = -1; draw(0); cue('pour');
    },
    tick(dt) {
      if (!run) return; run.age += dt; const was = run.t, t = (run.t += dt * run.speed), hit = (k) => was < AT[k] && t >= AT[k], cue = run.cue; if (hit('pour')) sfx.play('rumble'); if (hit('mul')) { sfx.play(run.more.length > run.balls.length ? 'jackpot' : 'level'); cue('mul'); } if (hit('open')) sfx.play('slam'); if (hit('fall')) sfx.play('pour'); if (hit('coin')) { sfx.play('gift'); cue('coin'); }
      if (t >= AT.end) { run = null; cue('end'); return; } 
    },
    /** 화면을 그릴 때 한 번만 */ draw() { if (run && run.t !== last) { last = run.t; draw(last); } },
    stop() { if (run) { const c = run.cue; run = null; c('end'); } },
  };
}
const FALL = 0.42;
