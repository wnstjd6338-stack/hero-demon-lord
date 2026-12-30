// 광물 창조의 규칙: 신이 아공간에 조각을 빚으면 조약돌은 블랙홀로, 광석은 주머니로 보냅니다.
// 화면을 모르므로 게임(main.js)과 밸런스 점검(tools/balance.mjs)이 같은 것을 씁니다. 좌표는 방 안의 도트.
import * as D from './data.js';
export const HOLE = { x: 30, y: 151, r: 15 }, BAG = { x: 207, y: 154, r: 15 }, HEART = { x: 120, y: 150 };
const BOX = { x0: 60, x1: 180, y0: 123, y1: 181 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** 젓가락을 쥐면 조각은 위쪽에 섞여 쌓이고, 앞의 몇 개만 두 젓가락 끝 사이로 흘러내립니다 */
const PILE = { x0: 76, x1: 164, y0: 126, y1: 139 };
export const TIPS = [{ x: 103, y: 154 }, { x: 137, y: 154 }];
/** 도구. 새 도구는 여기에 더하고 skills.js에서 tool을 올리면 됩니다 */
export const TOOLS = [{ id: 'hand', name: '맨손', tip: '끌어서 던지세요' }, { id: 'chop', name: '젓가락', tip: '왼쪽과 오른쪽을 번갈아 누르세요' }];
export const isStone = (p) => p.m < 0;

export function createField(S, on, rnd = Math.random) {
  let id = 0, cd = 0, pullT = 0, spiritT = 0, room = 0.1;
  const wait = [0, 0], box = () => (F.tool.id === 'chop' ? PILE : BOX);
  const F = {
    pieces: /** @type {any[]} */ ([]), held: /** @type {any[]} */ ([]), point: { x: HEART.x, y: HEART.y, down: false }, fever: 0, full: 5,
    get tool() { return TOOLS[Math.min(TOOLS.length - 1, D.stats(S).tool)]; },
    /** 창조를 기다린 정도 (1이면 준비됨) */ get ready() { return 1 - clamp(cd / D.makeEvery(S), 0, 1); },
    get count() { let n = 0; for (const p of F.pieces) if (!p.aim) n++; return n; },
    /** 조각을 빚습니다. 아공간이 꽉 차면 치울 때까지 빚을 수 없습니다 */
    make(quiet = false) {
      if (cd > 0) return 'wait'; const hot = F.fever > 0, left = (hot ? 34 : D.roomMax(S)) - (hot ? F.pieces.length : F.count); if (left <= 0) { if (!quiet) on('full'); return 'full'; }
      const n = Math.min(left, D.perMake(S, hot)); cd = D.makeEvery(S) * (hot ? 0.36 : 1); const born = [], A = box();
      for (let i = 0; i < n; i++) {
        let best = null, far = -1; for (let k = 0; k < 9; k++) { const x = A.x0 + rnd() * (A.x1 - A.x0), y = A.y0 + rnd() * (A.y1 - A.y0); let d = 1e9; for (const p of F.pieces) d = Math.min(d, (p.hx - x) ** 2 + (p.hy - y) ** 2); if (d > far) { far = d; best = [x, y]; } if (d > 700) break; }
        const p = { id: ++id, ...D.nextPiece(S, rnd, hot), seed: id % 5, x: HEART.x, y: HEART.y, vx: 0, vy: 0, hx: best[0], hy: best[1], t: 0, held: false, aim: null, free: 0 }; F.pieces.push(p); born.push(p);
      }
      on('make', { born, hot }); return 'ok';
    },
    /** 제자리로 보냅니다: 조약돌은 블랙홀, 광석은 주머니 */
    send(p, how) { if (p.aim) return; p.aim = isStone(p) ? HOLE : BAG; p.how = how; p.held = false; p.at = 0; p.x0 = p.x; p.y0 = p.y; p.vx *= 0.3; },
    near(x, y, r, ok = (_) => true) { let b = null, d = r * r; for (const p of F.pieces) { if (p.aim || p.held || p.t < 0.12 || !ok(p)) continue; const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) { d = q; b = p; } } return b; },
    /** 젓가락 한 짝을 튕깁니다. 왼쪽(0)은 조약돌을 블랙홀로, 오른쪽(1)은 광석을 주머니로.
     *  튕긴 짝은 돌아올 때까지 쉬므로 번갈아 누를 때 가장 빠릅니다. 제 몫이 없으면 남의 몫을 다른 짝 앞으로 모아 줍니다 */
    chop(side) {
      if (F.tool.id !== 'chop' || wait[side] > 0) return false; wait[side] = D.chopEvery(S); if (cd <= 0 && F.fever <= 0) F.make(true);
      const mine = (p) => isStone(p) === !side, got = [], pack = []; for (const p of F.pieces) if (p.pack && !p.aim && mine(p)) { p.pack = false; F.send(p, 'chop'); got.push(p); }
      for (let n = D.chopMany(S); n > 0; n--) { const p = F.near(120, 166, 400, mine); if (!p) break; F.send(p, 'chop'); got.push(p); }
      if (!got.length) for (let n = D.chopMany(S); n > 0; n--) { const o = TIPS[1 - side], p = F.near(120, 166, 400, (q) => !mine(q) && !q.pack); if (!p) break; p.pack = true; p.hx = o.x + (side ? 7 : -7) * (rnd() * 1.4); p.hy = o.y - 8 + rnd() * 14; pack.push(p); }
      on('chop', { side, got, pack }); return true;
    },
    /** 누르기 시작. 집은 것이 있으면 true */
    down(x, y) {
      Object.assign(F.point, { x, y, down: true }); const p = F.near(x, y, 15); if (!p) return false; p.held = true; F.held.push(p); on('grab', { p }); return true;
    },
    move(x, y) {
      F.point.x = x; F.point.y = y; if (!F.point.down || !F.held.length) return; const kind = isStone(F.held[0]);
      while (F.held.length < D.handMany(S)) { const p = F.near(x, y, 13, (q) => isStone(q) === kind); if (!p) break; p.held = true; F.held.push(p); on('grab', { p }); }
    },
    /** 놓기. vx, vy는 놓을 때의 빠르기(도트/초): 휙 던져도 들어갑니다 */
    up(vx = 0, vy = 0) {
      F.point.down = false; if (!F.held.length) return; const { x, y } = F.point, stone = isStone(F.held[0]), to = stone ? HOLE : BAG, no = stone ? BAG : HOLE, sp = Math.hypot(vx, vy), dx = to.x - x, dy = to.y - y, l = Math.hypot(dx, dy) || 1;
      const inside = (o) => (x - o.x) ** 2 + (y - o.y) ** 2 < (o.r + 13) ** 2, throwIn = sp > 90 && (vx * dx + vy * dy) / sp / l > 0.62;
      if (inside(no)) on('wrong', { stone }); for (const p of F.held) { p.held = false; if (inside(to) || throwIn) F.send(p, 'throw'); else { p.free = 0.5; p.vx = clamp(vx, -260, 260) * 0.7; p.vy = clamp(vy, -260, 260) * 0.7; p.hx = clamp(x + p.vx * 0.22, BOX.x0, BOX.x1); p.hy = clamp(y + p.vy * 0.22, BOX.y0, BOX.y1); } } F.held.length = 0;
    },
    tick(dt) {
      const st = D.stats(S), hot = F.fever > 0; cd = Math.max(0, cd - dt); for (const i of [0, 1]) wait[i] = Math.max(0, wait[i] - dt); room = Math.min(0.25, room + dt * (1 + st.fgain) / 60);
      if (hot && (F.fever -= dt) <= 0) { F.fever = 0; S.fever = st.fleft; on('feverEnd'); } if (hot || st.self) if (cd <= 0) F.make(true);
      if (F.tool.id === 'chop') flow();
      if (st.pull) { pullT += dt; const e = [0, 0.9, 0.5, 0.25, 0.05][st.pull], r = [0, 62, 88, 118, 400][st.pull]; if (pullT >= e) { pullT = 0; const p = F.near(HOLE.x, HOLE.y, r, (q) => isStone(q) && q.t > 0.45); if (p) F.send(p, 'pull'); } }
      if (st.spirit) { spiritT += dt; if (spiritT >= D.spiritEvery(S)) { let n = 0; for (; n < D.spiritMany(S); n++) { const p = F.near(BAG.x, BAG.y, 400, (q) => !isStone(q) && q.t > 0.45); if (!p) break; F.send(p, 'spirit'); if (!n) on('spirit', { p }); } if (n) spiritT = 0; } }
      for (let i = F.pieces.length - 1; i >= 0; i--) {
        const p = F.pieces[i]; p.t += dt; if (hot && !p.aim && !p.held && p.t > 0.3) F.send(p, 'fever');
        if (p.aim) { p.at += dt; const T = p.how === 'pull' ? 0.6 : 0.3, u = p.at / T; if (u >= 1) { F.pieces.splice(i, 1); land(p); continue; } const e = u * u; p.x = p.x0 + (p.aim.x - p.x0) * e; p.y = p.y0 + (p.aim.y - p.y0) * e - Math.sin(u * Math.PI) * (p.how === 'pull' ? 4 : 13); continue; }
        if (p.held) { const k = F.held.indexOf(p), a = k * 2.4, r = k ? 5 + k * 0.7 : 0, q = 1 - Math.exp(-26 * dt); p.x += (F.point.x + Math.cos(a) * r - p.x) * q; p.y += (F.point.y + Math.sin(a) * r - p.y) * q; p.vx = p.vy = 0; continue; }
        if (p.free > 0) p.free -= dt; const k = p.free > 0 ? 8 : 46; p.vx += (p.hx - p.x) * k * dt; p.vy += (p.hy - p.y) * k * dt; const f = Math.exp(-(p.free > 0 ? 4 : 9) * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
      }
    },
  };
  /** 무더기에서 종류마다 앞의 몇 개를 젓가락 앞으로 내려보냅니다 */
  function flow() {
    const n = [0, 0], most = D.chopMany(S) + 1; let k = 0; for (const p of F.pieces) {
      if (p.aim || p.pack) continue; const i = isStone(p) ? 0 : 1;
      if (n[i]++ < most) { p.hx = 120 + (i ? 4 : -4) + ((k % 3) - 1) * 6; p.hy = 162 - k * (most > 2 ? 3 : 5); k++; p.low = true; }
      else if (p.low !== false) { p.low = false; p.hx = clamp(p.hx, PILE.x0, PILE.x1); p.hy = clamp(p.hy, PILE.y0, PILE.y1); }
    }
  }
  /** 조각이 제자리에 들어갔습니다 */
  function land(p) {
    if (F.fever <= 0) { const g = Math.min(room, D.feverGain(S)); room -= g; S.fever = Math.min(1, S.fever + g); if (S.fever >= 0.9999) { S.fever = 0; F.fever = F.full = D.feverTime(S); cd = 0; on('fever'); } }
    if (isStone(p)) { const stone = D.pressStone(S); S.stone += stone; S.tossed++; on('void', { p, stone }); return; }
    const { ore, stone } = D.pieceLoot(S, p.m, p.gold, rnd, F.fever > 0), was = S.mineOpen; S.ore[p.m] += ore; S.stone += stone; const up = D.addXp(S, D.oreXp(p.m, p.gold)); on('store', { p, ore, stone }); if (up) on('level', { deeper: S.mineOpen > was });
  }
  return F;
}
