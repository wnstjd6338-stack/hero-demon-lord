// 천벌 채굴의 규칙: 땅은 도트 하나하나가 흙, 돌, 광석 알갱이입니다. 신이 내리쳐 부수면 알갱이가 되어 바닥의 블랙홀로 빨려듭니다.
// 화면을 모르므로 게임(main.js)과 밸런스 점검(tools/balance.mjs)이 같은 것을 씁니다. 좌표는 땅 안의 칸.
import * as D from './data.js';
export const GW = 212, GH = 100, OX = 14, OY = 114;          // 땅의 크기와, 방 안에서의 자리(도트)
export const DIRT = 1, STONE = 2, ORE = 3, GOLDEN = 16;     // 칸의 종류. 광석은 ORE + 종류, 황금 광석은 GOLDEN을 더합니다
/** 블랙홀: 땅 바로 아래 돌바닥에 걸쳐 있습니다 */
export const HOLE = { x: GW / 2, y: GH + 11, r: 10 }, GRAINS = 5000;
const N = GW * GH, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const isOre = (k) => (k & 15) >= ORE;

export function createGround(S, on, rnd = Math.random) {
  const kind = new Uint8Array(N), tone = new Uint8Array(N), seen = new Uint8Array(N), hurt = new Float32Array(N), heat = new Float32Array(N), volt = new Float32Array(N), mark = new Uint8Array(N), queue = new Int32Array(N);
  let solid = 0, total = 1, ores0 = 1, left = 0, cd = 0, dirty = false, checkT = 0, end = 0, blows = 0;
  const gx = new Float32Array(GRAINS), gy = new Float32Array(GRAINS), gt = new Float32Array(GRAINS), vx = new Float32Array(GRAINS), vy = new Float32Array(GRAINS), gk = new Uint8Array(GRAINS); let gn = 0;   // 날아가는 알갱이: 자리, 나이, 튕겨 나간 속도, 종류
  const bank = new Float64Array(12);                        // 이번 틱에 블랙홀이 삼킨 알갱이: 광석마다, 뒤의 여섯은 황금
  const F = {
    kind, tone, seen, hurt, /** 이 시각(clock)까지 달아올라 빛납니다 */ heat, /** 전류가 지나가는 시각 */ volt, clock: 0, haul: 0, /** 묻힌 원석 */ gem: /** @type {any} */ (null), meteors: /** @type {any[]} */ ([]), dwarves: /** @type {any[]} */ ([]), hand: { x: GW / 2, y: GH - 30, vx: 0, vy: 0, idle: 0, goal: /** @type {any} */ (null) }, gx, gy, gt, gk, /** 날아가는 알갱이 수 */ get grains() { return gn; }, age: 0,
    /** 이번 지층에서 부순 정도 0~1: 땅을 충분히 부수거나 광석을 거의 다 캐면 1 */ get done() { return clamp(Math.max((1 - solid / total) / (1 - D.LEFT), (1 - left / ores0) / 0.85) / D.crust(S), 0, 1); },
    get ending() { return end > 0; },
    /** 새 지층을 만듭니다 */
    layer() {
      kind.fill(DIRT); gn = 0; seen.fill(0); hurt.fill(0); heat.fill(0); volt.fill(0); F.age = 0; F.haul = 0; F.gem = S.layer === 2 || (S.layer > 2 && rnd() < 0.34) ? { x: 24 + rnd() * (GW - 48), y: 16 + rnd() * (GH - 46), r: 9, hp: 8, max: 8, t: 9 } : null; const a = rnd() * 9, b = rnd() * 9;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) tone[y * GW + x] = clamp(Math.floor((Math.sin((y + Math.sin(x * 0.045 + a) * 5 + Math.sin(x * 0.11 + b) * 2) * 0.33) + 1) * 1.1 + rnd() * 1.6), 0, 3);
      const blob = (x, y, r, k) => { const p = rnd() * 6; for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) { const X = Math.round(x + i), Y = Math.round(y + j); if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const t = Math.atan2(j, i); if (Math.hypot(i, j) <= r * (0.86 + 0.18 * Math.sin(t * 3 + p) + 0.1 * Math.sin(t * 5 + p))) kind[Y * GW + X] = k; } };
      for (let i = 0; i < 17; i++) blob(rnd() * GW, rnd() * GH, 3 + Math.floor(rnd() * 6), STONE);
      const goal = N * 0.085 * (1 + D.stats(S).vein); let n = 0;
      for (let guard = 0; n < goal && guard < 200; guard++) {   // 광맥: 구불구불 이어지는 한 줄기
        const m = D.oreAt(S, rnd), k = ORE + m + (rnd() < D.stats(S).gold ? GOLDEN : 0); let x = rnd() * GW, y = rnd() * GH, t = rnd() * 6.3; for (let q = 8 + rnd() * 20; q > 0; q--) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j; if (X < 0 || Y < 0 || X >= GW || Y >= GH || (i && j && rnd() < 0.55)) continue; const c = Y * GW + X; if (!isOre(kind[c])) n++; kind[c] = k; } t += (rnd() - 0.5) * 1.3; x += Math.cos(t) * 1.6; y += Math.sin(t) * 1.2; }
      }
      solid = N; left = 0; for (let i = 0; i < N; i++) if (isOre(kind[i])) left++; ores0 = Math.max(1, left);      total = solid; end = 0; dirty = false; look(HOLE.x, GH - 1, 38 + D.stats(S).eye); F.dwarves.forEach((d, i) => { d.x = post(i); d.y = GH - 6; d.goal = -1; }); on('layer');
    },
    /** 가까운 곳을 때립니다. 힘은 지금 위력의 몇 배인지 */
    hit(cx, cy, r, force, glow = true) {
      const p = D.divinity(S) * force; let n = 0, ores = 0; const y0 = Math.max(0, Math.ceil(cy - r)), y1 = Math.min(GH - 1, Math.floor(cy + r)), x0 = Math.max(0, Math.ceil(cx - r)), x1 = Math.min(GW - 1, Math.floor(cx + r));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * GW + x, k = kind[i]; if (!k) continue; const d = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (d > 1) continue; if (glow) heat[i] = F.clock + 0.2; hurt[i] += p * (1 - 0.45 * d) / D.hardOf(S, k); if (hurt[i] >= 1) { kick(x - cx, y - cy, r); crumble(i, k); jx = jy = 0; n++; if (isOre(k)) ores++; } }
      if (n && glow) { const R = r + 1.7; for (let y = Math.max(0, Math.ceil(cy - R)); y <= Math.min(GH - 1, cy + R); y++) for (let x = Math.max(0, Math.ceil(cx - R)); x <= Math.min(GW - 1, cx + R); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= R * R) heat[y * GW + x] = F.clock + 0.42 + rnd() * 0.25; }   // 구덩이 둘레가 달아오릅니다
      if (n) { dirty = true; look(cx, cy, r + 6 + D.stats(S).eye); } return { n, ores };
    },
    /** 천벌 한 번. 능력에 따라 번개가 튀고, 빛기둥이 서고, 운석이 떨어집니다 */
    strike(x, y) {
      // 열에 한 번은 강타
      if (end > 0) return; const st = D.stats(S); cd = D.strikeEvery(S); blows++; const big = blows > 5 && rnd() < 0.1, r = D.reach(S) * (big ? 1.7 : 1); let { n, ores } = F.hit(x, y, r, big ? 3 : 1); const pts = [[x, y]];
      for (let b = 0; b < st.bolt; b++) { const [px, py] = pts[pts.length - 1], q = nearOre(px, py, 52, pts); if (!q) break; pts.push(q); const h = F.hit(q[0], q[1], r * 0.75, 0.8); n += h.n; ores += h.ores; }
      if (st.pillar) { const w = st.pillar === 1 ? 1.5 : 5; for (let j = 0; j < GH; j += 2) { const h = F.hit(x, j, w + 0.6, 0.7); n += h.n; ores += h.ores; } }
      const every = st.doom ? 1 : [0, 8, 4, 2][st.meteor]; if (every && blows % every === 0) for (let i = st.doom ? 2 : 1; i > 0; i--) F.meteors.push({ x: clamp(x + (rnd() - 0.5) * (i > 1 ? 150 : 24), 8, GW - 8), y: clamp(y + (rnd() - 0.5) * 20, 6, GH - 6), t: -0.08 * (i - 1), side: rnd() < 0.5 ? -1 : 1 });
      let amps = 0; for (const [a, b] of pts) amps += conduct(a, b, r + 3, big ? 260 : 110); on('strike', { pts, n, ores, r, big, amps }); if (pts.some(([a, b]) => tap(a, b, r))) crack(big ? 3 : 1);
    },
    /** 점검용: 칸 하나를 놓습니다 */ put(x, y, k, free = false) { const i = y * GW + x; if (kind[i]) solid--; if (isOre(kind[i])) left--; if (isOre(k) && !free) left++; kind[i] = free ? 0 : k; if (free) grain(i, k); else if (k) solid++; },
    /** 조준점: 바로 옮기거나, 조이스틱과 키보드로 밉니다(길이 0~1) */ move(x, y) { const h = F.hand; h.x = clamp(x, 0, GW - 1); h.y = clamp(y, 0, GH - 1); h.idle = 0; }, push(x, y) { F.hand.vx = x; F.hand.vy = y; },
    /** 스스로 고른 자리: 원석, 보이는 광석 가운데 가장 가까운 곳, 그다음은 숨은 광석, 없으면 블랙홀에서 가까운 땅의 가장자리 */
    aim(from = F.hand) { if (F.gem && from === F.hand) return [Math.round(F.gem.x), Math.round(F.gem.y)]; let c = -1, low = 1e9; for (let i = 0; i < N; i++) if ((kind[i] & 15) >= ORE) { const s = (i % GW - from.x) ** 2 + ((i / GW | 0) - from.y) ** 2 + (seen[i] ? 0 : 1e6); if (s < low) { low = s; c = i; } } if (c >= 0) return [c % GW, Math.floor(c / GW)]; let b = null, best = 1e9; for (let k = 0; k < 400; k++) { const i = Math.floor(rnd() * N); if (!kind[i]) continue; const x = i % GW, y = Math.floor(i / GW), d = Math.abs(x - HOLE.x) + (GH - y) * 0.6 + (open(x, y) ? 0 : 150); if (d < best) { best = d; b = [x, y]; } } return b ?? [HOLE.x, 10]; },
    tick(dt) {
      const st = D.stats(S); cd = Math.max(0, cd - dt); F.age += dt; F.clock += dt; if (F.gem) F.gem.t += dt;
      if (end > 0) { if ((end -= dt) <= 0) { for (let i = 0; i < gn; i++) if (isOre(gk[i])) keep(gk[i]); pay(); const was = D.holeLevel(S), age = F.age, haul = F.haul; S.layer++; F.layer(); on('next', { n: S.layer - 1, age, haul, grew: D.holeLevel(S) > was }); return; } }
      else {
        const h = F.hand; if (h.vx || h.vy) F.move(h.x + h.vx * D.AIM_SPEED * dt, h.y + h.vy * D.AIM_SPEED * dt); else if ((h.idle += dt) > 1 && st.self && h.goal) { const dx = h.goal[0] - h.x, dy = h.goal[1] - h.y, l = Math.hypot(dx, dy), v = Math.min(1, D.AIM_SPEED * 1.5 * dt / (l || 1)); h.x += dx * v; h.y += dy * v; }
        if (cd <= 0) { F.strike(h.x, h.y); if (st.self) h.goal = F.aim(); }   // 천벌은 저절로 떨어지고, 사람은 겨누기만 합니다
      }
      for (let i = F.meteors.length - 1; i >= 0; i--) { const m = F.meteors[i]; if ((m.t += dt) >= 0.3) { F.meteors.splice(i, 1); const r = 11 + D.reach(S) * 1.15, h = F.hit(m.x, m.y, r, 3); on('boom', { x: m.x, y: m.y, r, n: h.n }); if (tap(m.x, m.y, r)) crack(2); } }
      while (F.dwarves.length < D.dwarfCount(S)) F.dwarves.push({ id: F.dwarves.length, x: post(F.dwarves.length), y: GH - 6, goal: -1, cool: rnd(), swing: 9, face: 1, walk: 0 }); if (F.dwarves.length > D.dwarfCount(S)) F.dwarves.length = D.dwarfCount(S); if (end <= 0) for (const d of F.dwarves) work(d, dt);
      if (dirty && (checkT += dt) > 0.22) { checkT = 0; dirty = false; settle(); }
      pull(dt); pay();
      if (end <= 0 && F.done >= 1) finish();
    },
  };
  /** 남은 땅을 모두 무너뜨리고 다음 지층으로 */
  function finish() { if (end > 0) return; if (F.gem) crack(99); const q = F.age < 6 ? 0.6 : 1; end = 1.6 * q; for (let i = 0; i < N; i++) if (kind[i]) crumble(i, kind[i], Math.hypot(i % GW - HOLE.x, (i / GW | 0) - HOLE.y) / 210 * q); on('clear', { n: S.layer, age: F.age }); }
  const tap = (x, y, r) => F.gem && end <= 0 && Math.hypot(x - F.gem.x, y - F.gem.y) < r + F.gem.r;
  /** 원석에 금이 갑니다. 다 깨지면 황금 광석이 쏟아집니다 */
  function crack(n) {
    const g = F.gem; if (!g) return; g.hp -= n; g.t = 0; if (g.hp > 0) { on('gem', { x: g.x, y: g.y, k: 1 - g.hp / g.max }); return; }
    F.gem = null; const k = ORE + S.mineOpen - 1 + GOLDEN; for (let i = 0; i < 140; i++) { const a = rnd() * 6.3, q = 30 + rnd() * 190; jx = Math.cos(a) * q; jy = Math.sin(a) * q; grain(clamp(Math.round(g.y + Math.sin(a) * 4), 0, GH - 1) * GW + clamp(Math.round(g.x + Math.cos(a) * 4), 0, GW - 1), k, 0.25); } jx = jy = 0;
    for (let i = 0; i < N; i++) if (kind[i] && Math.hypot(i % GW - g.x, (i / GW | 0) - g.y) < g.r + 3) crumble(i, kind[i]); dirty = true; on('gem', { x: g.x, y: g.y, k: 1, broke: true });
  }
  let jx = 0, jy = 0; const kick = (x, y, r) => { const l = Math.sqrt(x * x + y * y) || 1, q = 25 + rnd() * 60 + r * 4; jx = x / l * q; jy = y / l * q - 20; };   // 맞은 자리에서 튕겨 나갑니다
  const post = (i) => HOLE.x + (i % 2 ? 1 : -1) * (24 + (i >> 1) * 21);   // 드워프가 나타나는 자리
  const open = (x, y) => (x > 0 && !kind[y * GW + x - 1]) || (x < GW - 1 && !kind[y * GW + x + 1]) || (y > 0 && !kind[(y - 1) * GW + x]) || (y < GH - 1 && !kind[(y + 1) * GW + x]);
  function look(cx, cy, r) { for (let y = Math.max(0, Math.ceil(cy - r)); y <= Math.min(GH - 1, cy + r); y++) for (let x = Math.max(0, Math.ceil(cx - r)); x <= Math.min(GW - 1, cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) seen[y * GW + x] = 1; }
  /** 칸 하나가 부서져 빈칸이 됩니다. 광석은 모두, 흙과 돌은 절반쯤 알갱이가 되어 빨려듭니다. wait초 뒤에 움직입니다 */
  function crumble(i, k, wait = 0) { solid--; hurt[i] = 0; kind[i] = 0; if (isOre(k)) left--; if (isOre(k) || rnd() < 0.5) grain(i, k, wait); }
  function grain(i, k, wait = 0) {
    if (gn >= GRAINS) { if (isOre(k)) keep(k); return; } if (!isOre(k) && gn > GRAINS * 0.7) return;   // 넘치면 흙은 버리고 광석은 바로 담습니다
    gx[gn] = i % GW; gy[gn] = i / GW | 0; gt[gn] = -wait - (jx || jy ? 0.1 : 0) - rnd() * 0.12; vx[gn] = jx; vy[gn] = jy; gk[gn++] = k;
  }
  /** 블랙홀이 알갱이를 끌어당깁니다: 휘어지며 점점 빨라집니다 */
  function pull(dt) {
    for (let i = gn - 1; i >= 0; i--) {
      const a = (gt[i] += dt); if (vx[i] || vy[i]) { const s = Math.max(0, 1 - 5 * dt); gx[i] = clamp(gx[i] + vx[i] * dt, 0, GW - 1); gy[i] = Math.max(0, gy[i] + vy[i] * dt); vx[i] *= s; vy[i] *= s; if (a > 0.5) vx[i] = vy[i] = 0; } if (a <= 0) continue; const dx = HOLE.x - gx[i], dy = HOLE.y - gy[i], l = Math.sqrt(dx * dx + dy * dy) || 1, v = (14 + 260 * a) * dt;
      if (l < 4 || v >= l) { if (isOre(gk[i])) keep(gk[i]); gn--; gx[i] = gx[gn]; gy[i] = gy[gn]; gt[i] = gt[gn]; vx[i] = vx[gn]; vy[i] = vy[gn]; gk[i] = gk[gn]; continue; }
      const w = l < 30 ? 0.9 : dx > 0 ? 0.4 : -0.4; gx[i] += (dx + dy * w) / l * v; gy[i] += (dy - dx * w) / l * v;
    }
  }
  /** 번개가 금속에 닿으면 이어진 광맥을 타고 전류가 흐릅니다. 지나간 광맥은 드러납니다 */
  function conduct(x, y, r, max) {
    mark.fill(0); let n = 0, h = 0; const add = (i, at) => { if (n < max && !mark[i] && isOre(kind[i])) { mark[i] = 1; volt[i] = at; seen[i] = 1; queue[n++] = i; } };
    for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(GH - 1, y + r); j++) for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(GW - 1, x + r); i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r) add(j * GW + i, F.clock + 0.01);
    while (h < n) { const i = queue[h++], a = i % GW, at = volt[i] + 0.007; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = a + u, Y = (i / GW | 0) + v; if (X >= 0 && Y >= 0 && X < GW && Y < GH) add(Y * GW + X, at); } }
    return n;
  }
  function nearOre(x, y, r, not = []) { let b = -1, best = r * r; for (let i = 0; i < N; i++) { if ((kind[i] & 15) < ORE) continue; const dx = i % GW - x, dy = (i / GW | 0) - y, d = dx * dx + dy * dy; if (d >= best) continue; if (not.some(([a, c]) => (i % GW - a) ** 2 + ((i / GW | 0) - c) ** 2 < 64)) continue; best = d; b = i; } return b < 0 ? null : [b % GW, Math.floor(b / GW)]; }
  /** 천장과 양옆에 이어지지 않은 덩어리는 무너집니다 */
  function settle() {
    mark.fill(0); let n = 0, h = 0; const add = (i) => { if (kind[i] && !mark[i]) { mark[i] = 1; queue[n++] = i; } }; for (let x = 0; x < GW; x++) add(x); for (let y = 0; y < GH; y++) { add(y * GW); add(y * GW + GW - 1); }
    while (h < n) { const i = queue[h++], x = i % GW; if (x) add(i - 1); if (x < GW - 1) add(i + 1); if (i >= GW) add(i - GW); if (i < N - GW) add(i + GW); }
    let c = 0, sx = 0, sy = 0; for (let i = 0; i < N; i++) if (kind[i] && !mark[i]) { c++; sx += i % GW; sy += i / GW | 0; crumble(i, kind[i]); } if (c > 30) on('fall', { n: c, x: sx / c, y: sy / c });
  }
  const keep = (k) => { bank[(k & 15) - ORE + (k & GOLDEN ? 6 : 0)]++; };
  /** 블랙홀이 삼킨 광석은 옆에 쌓여 룰렛을 기다립니다 */
  function pay() {
    let ore = 0, stone = 0, best = -1, gold = false, count = 0; for (let k = 0; k < 12; k++) { const n = bank[k]; if (!n) continue; bank[k] = 0; const m = k % 6, l = D.pieceLoot(S, m, k > 5, rnd, n); S.pile.ore[m] += l.ore; ore += l.ore; stone += l.stone; count += n; if (m >= best) best = m; if (k > 5) gold = true; }
    if (!count) return; S.pile.stone += stone; F.haul += ore; on('store', { m: best, gold, ore, stone, count });
  }
  /** 드워프: 가장 가까운 광맥으로 굴을 파고들어 갑니다 */
  function work(d, dt) {
    d.cool -= dt; d.swing += dt; d.walk = 0; if (d.goal < 0 || !kind[d.goal]) { if (d.cool > 0) return; const q = nearOre(d.x, d.y, 400, F.dwarves.filter((o) => o !== d && o.goal >= 0).map((o) => [o.goal % GW, Math.floor(o.goal / GW)])) ?? F.aim(d); d.goal = q[1] * GW + q[0]; if (!kind[d.goal]) { d.goal = -1; d.cool = 0.2; return; } }
    const gx = d.goal % GW, gy = Math.floor(d.goal / GW), dx = gx - d.x, dy = gy - d.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; if (Math.abs(dx) > 1) d.face = dx > 0 ? 1 : -1;
    let block = l < 6, at = Math.min(l, 5); for (let k = 2; k <= 6 && !block; k += 2) for (const o of [-3, 0, 3]) { const x = Math.round(d.x + ux * k - uy * o), y = Math.round(d.y + uy * k + ux * o); if (x >= 0 && y >= 0 && x < GW && y < GH && kind[y * GW + x]) { block = true; at = Math.min(at, k); break; } }
    if (!block) { const v = Math.min(l, 26 * dt); d.x += ux * v; d.y += uy * v; d.walk = 1; } else if (d.cool <= 0) { d.cool = D.dwarfEvery(S); d.swing = 0; const k = at, h = F.hit(d.x + ux * k, d.y + uy * k, D.dwarfReach(S), D.dwarfForce(S), false); on('dwarf', { d, x: d.x + ux * k, y: d.y + uy * k, n: h.n }); }
  }
  F.finish = finish; F.layer(); return F;
}
