// 광물 창조의 규칙: 신이 빚은 조각을 신의 젓가락으로 가릅니다. 조약돌은 블랙홀로, 광석은 주머니로.
// 젓가락에 닿은 조약돌은 광휘만큼의 확률로 광석이 됩니다.
// 화면을 모르므로 게임(main.js)과 밸런스 점검(tools/balance.mjs)이 같은 것을 씁니다. 좌표는 방 안의 도트.
import * as D from './data.js';
export const HOLE = { x: 30, y: 151, r: 15 }, BAG = { x: 207, y: 154, r: 15 };
/** 조각이 섞여 쌓이는 위쪽 무더기, 앞의 몇 개가 흘러내리는 곳, 두 젓가락 끝이 쉬는 자리 */
export const PILE = { x0: 64, x1: 176, y0: 123, y1: 142 }, DROP = { x: 120, y: 166 }, TIPS = [{ x: 104, y: 158 }, { x: 136, y: 158 }];
export const isStone = (p) => p.m < 0;

export function createField(S, on, rnd = Math.random) {
  let id = 0, cd = 0, pullT = 0, spiritT = 0; const wait = [0, 0];
  const F = {
    pieces: /** @type {any[]} */ ([]),
    get count() { let n = 0; for (const p of F.pieces) if (!p.aim) n++; return n; },
    /** 조각을 빚어 무더기 위로 쏟습니다 */
    make() {
      const left = D.roomMax(S) - F.count; if (cd > 0 || left <= 0) return false;
      cd = D.makeEvery(S); const born = [];
      for (let i = Math.min(left, D.perMake(S)); i > 0; i--) {
        let hx = 0, hy = 0, far = -1; for (let k = 0; k < 6; k++) { const x = PILE.x0 + rnd() * (PILE.x1 - PILE.x0), y = PILE.y0 + rnd() * (PILE.y1 - PILE.y0); let d = 1e9; for (const p of F.pieces) if (!p.aim) d = Math.min(d, (p.hx - x) ** 2 + (p.hy - y) ** 2); if (d > far) { far = d; hx = x; hy = y; } }
        const p = { id: ++id, ...D.nextPiece(S, rnd), seed: Math.floor(rnd() * 5), x: hx + (rnd() - 0.5) * 16, y: 112 - rnd() * 8, vx: 0, vy: 0, hx, hy, t: 0, aim: null, low: false, lit: false }; F.pieces.push(p); born.push(p);
      }
      on('make', { born }); return true;
    },
    /** 제자리로 보냅니다: 조약돌은 블랙홀, 광석은 주머니 */
    send(p, how) { if (p.aim) return; p.aim = isStone(p) ? HOLE : BAG; p.how = how; p.at = 0; p.x0 = p.x; p.y0 = p.y; },
    near(x, y, r, ok = (_) => true) { let b = null, d = r * r; for (const p of F.pieces) { if (p.aim || p.t < 0.12 || !ok(p)) continue; const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) { d = q; b = p; } } return b; },
    /** 조약돌에 광휘가 닿습니다. 조약돌마다 한 번뿐이고, 되면 광석으로 변합니다 */
    touch(p, k = 1, chain = D.stats(S).chain) {
      if (!isStone(p) || p.lit) return false; p.lit = true; if (rnd() >= D.turnOf(S, p.o) * k) return false; p.m = p.o; on('turn', { p });
      for (; chain > 0; chain--) { const q = F.near(p.x, p.y, 26, (q) => isStone(q) && !q.lit); if (!q) break; F.touch(q, 1, 0); } return true;
    },
    /** 젓가락 한 짝을 튕깁니다. 왼쪽(0)은 조약돌을, 오른쪽(1)은 광석을 집습니다. 닿은 조약돌이 광석으로 변하면 주머니로 날아갑니다.
     *  튕긴 짝은 돌아올 때까지 쉬므로 번갈아 누를 때 가장 빠릅니다. 제 몫이 없으면 남의 몫을 다른 짝 앞으로 모아 줍니다 */
    chop(side) {
      if (wait[side] > 0) return false; wait[side] = D.chopEvery(S); F.make(); const mine = (p) => isStone(p) === !side, got = [], pack = [], hit = (p) => { F.touch(p); F.send(p, 'chop'); got.push(p); };
      for (const p of F.pieces) if (p.pack && !p.aim && mine(p)) hit(p);
      for (let n = D.chopMany(S); n > 0; n--) { const p = F.near(DROP.x, DROP.y, 400, mine); if (!p) break; hit(p); }
      if (!got.length) for (let n = D.chopMany(S); n > 0; n--) { const o = TIPS[1 - side], p = F.near(DROP.x, DROP.y, 400, (q) => !mine(q) && !q.pack); if (!p) break; if (F.touch(p)) { F.send(p, 'chop'); got.push(p); continue; } p.pack = true; p.hx = o.x + (side ? 6 : -6) * rnd(); p.hy = o.y - 7 + rnd() * 12; pack.push(p); }
      on('chop', { side, got, pack }); return true;
    },
    tick(dt) {
      const st = D.stats(S); cd = Math.max(0, cd - dt); for (const i of [0, 1]) wait[i] = Math.max(0, wait[i] - dt); if (st.self) F.make(); flow();
      if (st.pull) { pullT += dt; const [e, r] = [[0, 0], [0.7, 66], [0.35, 90], [0.12, 122], [0.033, 400]][st.pull]; if (pullT >= e) { pullT = 0; const p = F.near(HOLE.x, HOLE.y, r, (q) => isStone(q) && q.t > 0.45); if (p) { F.touch(p, 0.5); F.send(p, 'pull'); } } }
      if (st.spirit) { spiritT += dt; if (spiritT >= D.spiritEvery(S)) { let n = 0; for (; n < D.spiritMany(S); n++) { const p = F.near(BAG.x, BAG.y, 400, (q) => !isStone(q) && q.t > 0.45); if (!p) break; F.send(p, 'spirit'); } if (n) spiritT = 0; } }
      for (let i = F.pieces.length - 1; i >= 0; i--) {
        const p = F.pieces[i]; p.t += dt;
        if (p.aim) { p.at += dt; const T = p.how === 'pull' ? 0.6 : 0.3, u = p.at / T; if (u >= 1) { F.pieces.splice(i, 1); land(p); continue; } const e = u * u; p.x = p.x0 + (p.aim.x - p.x0) * e; p.y = p.y0 + (p.aim.y - p.y0) * e - Math.sin(u * Math.PI) * (p.how === 'pull' ? 4 : 13); continue; }
        p.vx += (p.hx - p.x) * 60 * dt; p.vy += (p.hy - p.y) * 60 * dt; const f = Math.exp(-10 * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
      }
    },
  };
  /** 무더기에서 종류마다 앞의 몇 개가 젓가락 사이로 흘러내립니다. 위로 갈수록 넓은 깔때기 모양 */
  function flow() {
    const n = [0, 0], most = D.chopMany(S) + 3, gap = 24 / (most * 2); let k = 0;
    for (const p of F.pieces) { if (p.aim || p.pack || n[isStone(p) ? 0 : 1]++ >= most) continue; p.low = true; p.hy = DROP.y - 1 - k * gap; p.hx = DROP.x + (k % 2 ? 1 : -1) * (1 + ((p.id * 7) % 5) * (0.6 + k * 0.28)); k++; }
  }
  /** 조각이 제자리에 들어갔습니다 */
  function land(p) {
    if (isStone(p)) { const stone = D.pressStone(S, rnd); S.stone += stone; S.tossed++; on('void', { p, stone }); return; }
    const { ore, stone } = D.pieceLoot(S, p.m, p.gold, rnd), was = S.mineOpen; S.ore[p.m] += ore; S.stone += stone; const up = D.addXp(S, D.oreXp(p.m, p.gold)); on('store', { p, ore, stone }); if (up) on('level', { deeper: S.mineOpen > was });
  }
  return F;
}
