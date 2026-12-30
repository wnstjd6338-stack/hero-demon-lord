// 천벌 채굴의 규칙: 땅은 도트 하나하나가 흙, 돌, 광석 알갱이입니다. 신이 내리쳐 부수면 알갱이가 흘러내려 바닥의 주머니로 모입니다.
// 화면을 모르므로 게임(main.js)과 밸런스 점검(tools/balance.mjs)이 같은 것을 씁니다. 좌표는 땅 안의 칸.
import * as D from './data.js';
export const GW = 212, GH = 112, OX = 14, OY = 114;          // 땅의 크기와, 방 안에서의 자리(도트)
export const DIRT = 1, STONE = 2, ORE = 3, GOLDEN = 16;     // 칸의 종류. 광석은 ORE + 종류, 황금 광석은 GOLDEN을 더합니다
const CAVE = { x: GW / 2, rx: 36, ry: 34 }, N = GW * GH, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const isOre = (k) => (k & 15) >= ORE;

export function createGround(S, on, rnd = Math.random) {
  const kind = new Uint8Array(N), loose = new Uint8Array(N), tone = new Uint8Array(N), seen = new Uint8Array(N), hurt = new Float32Array(N), mark = new Uint8Array(N), queue = new Int32Array(N);
  let solid = 0, total = 1, grains = 0, cd = 0, sand = 0, dirty = false, checkT = 0, end = 0, flip = false, blows = 0;
  const bank = new Float64Array(12);                        // 이번 틱에 바닥에 닿은 알갱이: 광석마다, 뒤의 여섯은 황금
  const F = {
    kind, loose, tone, seen, hurt, meteors: /** @type {any[]} */ ([]), dwarves: /** @type {any[]} */ ([]), hand: { x: GW / 2, y: GH - 42, vx: 0, vy: 0, idle: 0, goal: /** @type {any} */ (null) }, flow: 120, age: 0,
    /** 이번 지층에서 부순 정도 0~1 */ get done() { return clamp((1 - solid / total) / (1 - D.LEFT), 0, 1); },
    get ending() { return end > 0; },
    /** 새 지층을 만듭니다 */
    layer() {
      kind.fill(DIRT); loose.fill(0); seen.fill(0); hurt.fill(0); F.age = 0; const a = rnd() * 9, b = rnd() * 9;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) tone[y * GW + x] = clamp(Math.floor((Math.sin((y + Math.sin(x * 0.045 + a) * 5 + Math.sin(x * 0.11 + b) * 2) * 0.33) + 1) * 1.1 + rnd() * 1.6), 0, 3);
      const blob = (x, y, r, k) => { const p = rnd() * 6; for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) { const X = Math.round(x + i), Y = Math.round(y + j); if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const t = Math.atan2(j, i); if (Math.hypot(i, j) <= r * (0.86 + 0.18 * Math.sin(t * 3 + p) + 0.1 * Math.sin(t * 5 + p))) kind[Y * GW + X] = k; } };
      for (let i = 0; i < 17; i++) blob(rnd() * GW, rnd() * GH, 3 + Math.floor(rnd() * 6), STONE);
      const goal = N * 0.085 * (1 + D.stats(S).vein); let n = 0;
      for (let guard = 0; n < goal && guard < 200; guard++) {   // 광맥: 구불구불 이어지는 한 줄기
        const m = D.oreAt(S, rnd), k = ORE + m + (rnd() < D.stats(S).gold ? GOLDEN : 0); let x = rnd() * GW, y = rnd() * GH, t = rnd() * 6.3; for (let q = 8 + rnd() * 20; q > 0; q--) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j; if (X < 0 || Y < 0 || X >= GW || Y >= GH || (i && j && rnd() < 0.55)) continue; const c = Y * GW + X; if (!isOre(kind[c])) n++; kind[c] = k; } t += (rnd() - 0.5) * 1.3; x += Math.cos(t) * 1.6; y += Math.sin(t) * 1.2; }
      }
      solid = 0; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, u = (x + 0.5 - CAVE.x) / CAVE.rx, v = (GH - y) / CAVE.ry; if (u * u + v * v < 1 + Math.sin(x * 0.7 + a) * 0.06) kind[i] = 0; else solid++; }
      total = solid; grains = 0; end = 0; dirty = false; look(CAVE.x, GH - 1, CAVE.ry + 7 + D.stats(S).eye); F.dwarves.forEach((d, i) => { d.x = CAVE.x + (i % 2 ? 1 : -1) * (8 + i * 2); d.y = GH - 8; d.goal = -1; }); on('layer');
    },
    /** 가까운 곳을 때립니다. 힘은 지금 위력의 몇 배인지 */
    hit(cx, cy, r, force) {
      const p = D.divinity(S) * force; let n = 0, ores = 0; const y0 = Math.max(0, Math.ceil(cy - r)), y1 = Math.min(GH - 1, Math.floor(cy + r)), x0 = Math.max(0, Math.ceil(cx - r)), x1 = Math.min(GW - 1, Math.floor(cx + r));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * GW + x, k = kind[i]; if (!k) continue; const d = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (d > 1) continue; if (loose[i]) { if (k === DIRT) { kind[i] = 0; loose[i] = 0; grains--; } continue; } hurt[i] += p * (1 - 0.45 * d) / D.hardOf(S, k); if (hurt[i] >= 1) { crumble(i, k); n++; if (isOre(k)) ores++; } }
      if (n) { dirty = true; look(cx, cy, r + 6 + D.stats(S).eye); } return { n, ores };
    },
    /** 천벌 한 번. 능력에 따라 번개가 튀고, 빛기둥이 서고, 운석이 떨어집니다 */
    strike(x, y) {
      if (end > 0) return; const st = D.stats(S), r = D.reach(S); cd = D.strikeEvery(S); blows++; let { n, ores } = F.hit(x, y, r, 1); const pts = [[x, y]];
      for (let b = 0; b < st.bolt; b++) { const [px, py] = pts[pts.length - 1], q = nearOre(px, py, 52, pts); if (!q) break; pts.push(q); const h = F.hit(q[0], q[1], r * 0.75, 0.8); n += h.n; ores += h.ores; }
      if (st.pillar) { const w = st.pillar === 1 ? 1.5 : 5; for (let j = 0; j < GH; j += 2) { const h = F.hit(x, j, w + 0.6, 0.7); n += h.n; ores += h.ores; } }
      const every = st.doom ? 1 : [0, 8, 4, 2][st.meteor]; if (every && blows % every === 0) for (let i = st.doom ? 2 : 1; i > 0; i--) F.meteors.push({ x: clamp(x + (rnd() - 0.5) * (i > 1 ? 150 : 24), 8, GW - 8), y: clamp(y + (rnd() - 0.5) * 20, 6, GH - 6), t: -0.08 * (i - 1), side: rnd() < 0.5 ? -1 : 1 });
      on('strike', { pts, n, ores, r });
    },
    /** 점검용: 칸 하나를 놓습니다 */ put(x, y, k, free = false) { const i = y * GW + x; if (loose[i]) grains--; else if (kind[i]) solid--; kind[i] = k; loose[i] = free && k ? 1 : 0; if (free && k) grains++; else if (k) solid++; },
    /** 조준점: 바로 옮기거나, 조이스틱과 키보드로 밉니다(길이 0~1) */ move(x, y) { const h = F.hand; h.x = clamp(x, 0, GW - 1); h.y = clamp(y, 0, GH - 1); h.idle = 0; }, push(x, y) { F.hand.vx = x; F.hand.vy = y; },
    /** 스스로 고른 자리: 보이는 광석 가운데 가깝고 아래가 트인 곳(그래야 흘러내립니다), 없으면 빈 곳과 맞닿은 땅 */
    aim(from = F.hand) { let c = -1, low = 1e9; for (let x = 0; x < GW; x++) for (let y = GH - 1, n = 0, foot = 0; y >= 0; y--) { const i = y * GW + x, k = kind[i]; if (!k || (loose[i] && !n)) continue; if (seen[i] && (k & 15) >= ORE) { const s = Math.hypot(x - from.x, y - from.y) + n * 2.5; if (s < low) { low = s; c = n && n < 14 ? foot : loose[i] ? c : i; } } if (!loose[i]) { if (!n) foot = i; n++; } } if (c >= 0) return [c % GW, Math.floor(c / GW)]; let b = null, best = 1e9; for (let k = 0; k < 400; k++) { const i = Math.floor(rnd() * N); if (!kind[i] || loose[i]) continue; const x = i % GW, y = Math.floor(i / GW), d = Math.abs(x - CAVE.x) + (GH - y) * 0.6 + (open(x, y) ? 0 : 150); if (d < best) { best = d; b = [x, y]; } } return b ?? [CAVE.x, 10]; },
    tick(dt) {
      const st = D.stats(S); cd = Math.max(0, cd - dt); F.age += dt;
      if (end > 0) { if ((end -= dt) <= 0) { for (let i = 0; i < N; i++) if (kind[i] && isOre(kind[i])) keep(kind[i]); pay(); S.layer++; F.layer(); return; } }
      else {
        const h = F.hand; if (h.vx || h.vy) F.move(h.x + h.vx * D.AIM_SPEED * dt, h.y + h.vy * D.AIM_SPEED * dt); else if ((h.idle += dt) > 1 && st.self && h.goal) { const dx = h.goal[0] - h.x, dy = h.goal[1] - h.y, l = Math.hypot(dx, dy), v = Math.min(1, D.AIM_SPEED * 1.5 * dt / (l || 1)); h.x += dx * v; h.y += dy * v; }
        if (cd <= 0) { F.strike(h.x, h.y); if (st.self) h.goal = F.aim(); }   // 천벌은 저절로 떨어지고, 사람은 겨누기만 합니다
      }
      for (let i = F.meteors.length - 1; i >= 0; i--) { const m = F.meteors[i]; if ((m.t += dt) >= 0.3) { F.meteors.splice(i, 1); const r = 11 + D.reach(S) * 1.15, h = F.hit(m.x, m.y, r, 3); on('boom', { x: m.x, y: m.y, r, n: h.n }); } }
      while (F.dwarves.length < D.dwarfCount(S)) F.dwarves.push({ id: F.dwarves.length, x: CAVE.x + (F.dwarves.length % 2 ? 14 : -14), y: GH - 8, goal: -1, cool: rnd(), swing: 9, face: 1, walk: 0 }); if (F.dwarves.length > D.dwarfCount(S)) F.dwarves.length = D.dwarfCount(S); if (end <= 0) for (const d of F.dwarves) work(d, dt);
      if (dirty && (checkT += dt) > 0.22) { checkT = 0; dirty = false; settle(); }
      sand += dt * F.flow; for (let k = Math.min(4, Math.floor(sand)); k > 0; k--) if (grains > 0) pour(); sand %= 1; pay();
      if (end <= 0 && solid / total <= D.LEFT) finish();
    },
  };
  /** 남은 땅을 모두 무너뜨리고 다음 지층으로 */
  function finish() { if (end > 0) return; end = 1.25; for (let i = 0; i < N; i++) if (kind[i] && !loose[i]) crumble(i, kind[i]); on('clear', { n: S.layer, age: F.age }); }
  const open = (x, y) => (x > 0 && !kind[y * GW + x - 1]) || (x < GW - 1 && !kind[y * GW + x + 1]) || (y > 0 && !kind[(y - 1) * GW + x]) || (y < GH - 1 && !kind[(y + 1) * GW + x]);
  function look(cx, cy, r) { for (let y = Math.max(0, Math.ceil(cy - r)); y <= Math.min(GH - 1, cy + r); y++) for (let x = Math.max(0, Math.ceil(cx - r)); x <= Math.min(GW - 1, cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) seen[y * GW + x] = 1; }
  /** 칸 하나가 부서집니다. 광석은 모두 알갱이가 되고, 흙과 돌은 대부분 먼지로 사라집니다 */
  function crumble(i, k) { solid--; hurt[i] = 0; if (isOre(k) || rnd() < (k === STONE ? 0.4 : 0.22)) { loose[i] = 1; grains++; } else kind[i] = 0; }
  function nearOre(x, y, r, not = []) { let b = -1, best = r * r; for (let i = 0; i < N; i++) { if ((kind[i] & 15) < ORE || loose[i]) continue; const dx = i % GW - x, dy = (i / GW | 0) - y, d = dx * dx + dy * dy; if (d >= best) continue; if (not.some(([a, c]) => (i % GW - a) ** 2 + ((i / GW | 0) - c) ** 2 < 64)) continue; best = d; b = i; } return b < 0 ? null : [b % GW, Math.floor(b / GW)]; }
  /** 천장과 양옆에 이어지지 않은 덩어리는 무너집니다 */
  function settle() {
    mark.fill(0); let n = 0, h = 0; const add = (i) => { if (kind[i] && !loose[i] && !mark[i]) { mark[i] = 1; queue[n++] = i; } }; for (let x = 0; x < GW; x++) add(x); for (let y = 0; y < GH; y++) { add(y * GW); add(y * GW + GW - 1); }
    while (h < n) { const i = queue[h++], x = i % GW; if (x) add(i - 1); if (x < GW - 1) add(i + 1); if (i >= GW) add(i - GW); if (i < N - GW) add(i + GW); }
    let c = 0, sx = 0, sy = 0; for (let i = 0; i < N; i++) if (kind[i] && !loose[i] && !mark[i]) { c++; sx += i % GW; sy += i / GW | 0; crumble(i, kind[i]); seen[i] = 1; } if (c > 30) on('fall', { n: c, x: sx / c, y: sy / c });
  }
  /** 알갱이가 한 칸씩 흘러내립니다 */
  function pour() {
    flip = !flip; const go = (i, j) => { kind[j] = kind[i]; tone[j] = tone[i]; loose[j] = 1; seen[j] = 1; kind[i] = 0; loose[i] = 0; };
    for (let x = 0, i = N - GW; x < GW; x++, i++) if (loose[i]) { if (isOre(kind[i])) { keep(kind[i]); lastX = x; } kind[i] = 0; loose[i] = 0; grains--; }
    for (let y = GH - 2; y >= 0; y--) for (let q = 0; q < GW; q++) { const x = flip ? q : GW - 1 - q, i = y * GW + x; if (!loose[i]) continue; const d = i + GW; if (!kind[d]) { go(i, d); continue; } const s = ((x * 7 + y * 3 + (flip ? 1 : 0)) & 1) ? 1 : -1; if (x + s >= 0 && x + s < GW && !kind[d + s] && !kind[i + s]) go(i, d + s); else if (x - s >= 0 && x - s < GW && !kind[d - s] && !kind[i - s]) go(i, d - s); }
  }
  let lastX = CAVE.x; const keep = (k) => { bank[(k & 15) - ORE + (k & GOLDEN ? 6 : 0)]++; };
  /** 바닥에 닿은 광석을 주머니에 넣습니다 */
  function pay() {
    let ore = 0, stone = 0, best = -1, gold = false, count = 0; for (let k = 0; k < 12; k++) { const n = bank[k]; if (!n) continue; bank[k] = 0; const m = k % 6, l = D.pieceLoot(S, m, k > 5, rnd, n); S.ore[m] += l.ore; ore += l.ore; stone += l.stone; count += n; if (m >= best) best = m; if (k > 5) gold = true; }
    if (!count) return; S.stone += stone; on('store', { x: lastX, m: best, gold, ore, stone, count });
  }
  /** 드워프: 가장 가까운 광맥으로 굴을 파고들어 갑니다 */
  function work(d, dt) {
    d.cool -= dt; d.swing += dt; d.walk = 0; if (d.goal < 0 || !kind[d.goal] || loose[d.goal]) { if (d.cool > 0) return; const q = nearOre(d.x, d.y, 400, F.dwarves.filter((o) => o !== d && o.goal >= 0).map((o) => [o.goal % GW, Math.floor(o.goal / GW)])) ?? F.aim(d); d.goal = q[1] * GW + q[0]; if (!kind[d.goal] || loose[d.goal]) { d.goal = -1; d.cool = 0.2; return; } }
    const gx = d.goal % GW, gy = Math.floor(d.goal / GW), dx = gx - d.x, dy = gy - d.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; if (Math.abs(dx) > 1) d.face = dx > 0 ? 1 : -1;
    let block = l < 6; for (let k = 2; k <= 6 && !block; k += 2) for (const o of [-3, 0, 3]) { const x = Math.round(d.x + ux * k - uy * o), y = Math.round(d.y + uy * k + ux * o); if (x >= 0 && y >= 0 && x < GW && y < GH && kind[y * GW + x] && !loose[y * GW + x]) { block = true; break; } }
    if (!block) { const v = Math.min(l, 26 * dt); d.x += ux * v; d.y += uy * v; d.walk = 1; } else if (d.cool <= 0) { d.cool = D.dwarfEvery(S); d.swing = 0; const k = Math.min(l, 5), h = F.hit(d.x + ux * k, d.y + uy * k, D.dwarfReach(S), D.dwarfForce(S)); on('dwarf', { d, x: d.x + ux * k, y: d.y + uy * k, n: h.n }); }
  }
  F.finish = finish; F.layer(); return F;
}
