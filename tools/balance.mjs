// 밸런스 점검: 전투 생존율과, 평범한 손놀림의 플레이어가 마왕을 잡기까지의 시간
import * as D from '../src/data.js';
import { createBattle } from '../src/battle.js';
let s = 7; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
console.log('전투력/요구치별 5분 전투: 처치수, 사망수');
for (const id of ['slime', 'rabbit', 'goblin', 'golem', 'wyvern', 'demon']) for (const r of [1, 1.25, 1.6]) {
  const S = D.fresh(); S.target = id; let dead = 0, kills = 0; const m = D.MON[id];
  const need = Math.max(10, m.need) * r; S.lv = 1 + (need / 10 - 1) / 0.02;
  const lv0 = S.lv;
  const B = createBattle(S, (t) => { if (t === 'down') dead++; if (t === 'kill') kills++; }, rnd);
  for (let i = 0; i < 300 * 60; i++) { B.tick(1 / 60); S.lv = lv0; S.xp = 0; if (S.dead > 0) S.dead -= 1 / 60; }
  console.log(id.padEnd(8), r, 'kills', kills, 'deaths', dead);
}
// 플레이 봇
const S = D.fresh(), B = createBattle(S, () => {}, rnd); let T = 0, rock = D.rockHp(0), nextHit = 1, craft = 0, spir = 0; const log = [];
const M = D.MONSTERS;
function want() {                       // 다음에 만들 장비: 가장 낮은 등급부터
  if (Object.values(S.gear).every((g) => g && g.tier === 5)) return ['sword', 6];
  let best = null; for (const sl of D.SLOTS) { const t = S.gear[sl.id] ? S.gear[sl.id].tier + 1 : 0; if (t <= 5 && (!best || t < best[1])) best = [sl.id, t]; } return best;
}
while (!S.won && T < 6 * 3600) {
  const dt = 1 / 30; T += dt; B.tick(dt); if (S.dead > 0) S.dead -= dt;
  const [slot, tier] = S.gear.sword?.tier === 6 ? [null, 6] : want(), rc = slot && D.recipe(slot, tier);
  // 목표 몬스터
  const p = D.power(S); let tgt = null;
  if (!slot) tgt = p >= M[12].need ? 'demon' : 'wyvern';
  else for (const k of ['a', 'b']) { const m = D.monOf(tier, k); if (m && (S.parts[m.id] ?? 0) < (rc.parts[k] ?? 0) && p >= m.need) { tgt = m.id; break; } }
  if (!tgt) tgt = M.filter((m) => m.side !== 'boss' && p >= m.need * 1.15).pop()?.id ?? 'slime';
  if (tgt !== S.target && (B.state === 'march' || B.state === 'fight')) { S.target = tgt; B.retarget(); }
  // 광산 선택: 필요한 금속
  const need = rc ? rc.metal : 5; const mt = Math.min(need, S.mineOpen - 1); if (mt !== S.mine) { S.mine = mt; rock = D.rockHp(mt); }
  const next = S.mineOpen; if (next < 6) { const n = D.mineNeed(next); if (S.pick >= n.pick && S.ore[next - 1] >= n.ore) { S.ore[next - 1] -= n.ore; S.mineOpen++; log.push([T, `광산 ${D.MINES[next].ore}`]); } }
  while (S.stone >= D.pickCost(S.pick) && S.pick < 60) { S.stone -= D.pickCost(S.pick); S.pick++; }
  if (craft > 0) craft -= dt;
  else if ((nextHit -= dt) <= 0) { nextHit = 1.3; if (rnd() < 0.75) rock -= D.pickPower(S.pick) * 1.45 * (rnd() < 0.3 ? 2 : 1); }
  if (S.up.spirit && (spir -= dt) <= 0) { spir = D.spiritEvery(S.up.spirit); rock -= D.pickPower(S.pick) * 0.5; }
  if (rock <= 0) { rock = D.rockHp(S.mine); S.ore[S.mine] += D.rockOre(S.mine, rnd()); S.stone += D.rockStone(S.mine); }
  const F = S.furnace; if (F.n) { F.heat += dt * (1 + 1.5 * S.up.bellows) * 1.5; if (F.heat >= F.n * D.smeltWork(F.metal)) { S.ingot[F.metal] += F.n; F.n = 0; F.heat = 0; } }
  else { const res = next < 6 && need === S.mine && S.mine === next - 1 ? 0 : 0; const n = Math.min(D.furnaceCap(S.up.furnace), Math.floor((S.ore[S.mine] - res) / 2)); if (n >= 2 && rc && S.ingot[rc.metal] < rc.ingot && rc.metal === S.mine) { S.ore[S.mine] -= n * 2; F.metal = S.mine; F.n = n; F.heat = 0; } }
  if (rc && S.ingot[rc.metal] >= rc.ingot && Object.entries(rc.parts).every(([k, n]) => (S.parts[D.monOf(tier, k).id] ?? 0) >= n)) {
    S.ingot[rc.metal] -= rc.ingot; for (const [k, n] of Object.entries(rc.parts)) S.parts[D.monOf(tier, k).id] -= n;
    const r = rnd(), q = r < 0.15 ? 0 : r < 0.5 ? 1 : r < 0.85 ? 2 : r < 0.98 ? 3 : 4; S.gear[slot] = { tier, q }; craft = 8; if (slot === 'charm' || tier === 6) log.push([T, `${tier + 1}단계 완성 P=${D.power(S).toFixed(0)} lv${S.lv} pick${S.pick} 신앙${S.faith}`]);
  }
  for (const u of D.UPGRADES) if (S.up[u.id] < u.max && S.faith >= D.upCost(u, S.up[u.id]) * 1.5) { S.faith -= D.upCost(u, S.up[u.id]); S.up[u.id]++; }
}
for (const [t, m] of log) console.log((t / 60).toFixed(1) + '분', m); console.log('클리어', S.won, (T / 60).toFixed(1) + '분', JSON.stringify(S.up), 'P', D.power(S).toFixed(0));
