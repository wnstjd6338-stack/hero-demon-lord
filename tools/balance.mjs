// 밸런스 점검: 능력 나무의 이음새, 단계별 토벌 속도, 평범한 손놀림의 플레이어가 마왕을 잡기까지의 시간
import * as D from '../src/data.js';
import { createBattle } from '../src/battle.js';
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
// 나무 검사
const at = new Map(); for (const n of D.NODES) { const k = `${n.x},${n.y}`; if (at.has(k) || k === '0,0') console.log('겹친 자리', n.id, at.get(k)); at.set(k, n.id); for (const f of n.from) if (!D.NODE[f]) console.log('없는 앞 능력', n.id, f); }
{ const S = D.fresh(); let n = 0; for (let go = true; go;) { go = false; for (const x of D.NODES) if (D.reachable(S, x)) { S.tree[x.id] = 1; n++; go = true; } } console.log(`능력 ${n}/${D.NODES.length}개 도달`, D.BRANCHES.map((b) => `${b.name} ${D.NODES.filter((x) => x.branch === b.id).length}`).join(' '), '| 풀무질', D.pumps(S), '망치질', D.strikes(S)); }
function play(seed, verbose, acc = 0.75) {
  let towerStone = 0; const homes = [], climbs = [], m1 = (t) => (t / 60).toFixed(0);
  const rnd = seeded(seed), S = D.fresh(), B = createBattle(S, (t, e) => { if (t === 'travel') B.arrive(e.home); if (t === 'floor') { towerStone += e.stone; } if (t === 'wall') climbs.push(`${m1(S.play)}분 ${e.from}→${S.tower}`); if (t === 'travel' && e.home) trips++; }, rnd), M = D.MONSTERS, log = [], got = [];
  let last = 0, maxAt = 0, trips = 0, away = 0, T = 0, rock = D.rockHp(0), count = 0, fever = 0, fevers = 0, fvT = 0, hand = 0, craft = 0, spir = 0, auto = 0, pumped = 0, hits = 0, rocks = 0, gold = false;
  let redo = 0, broken = 0, bossStone = 0, named = 0, mineStone = 0;
  // 전투력이 모자라면 품질이 가장 낮은 장비를 다시 만듭니다
  const weakest = () => { let b = null; for (const sl of D.SLOTS) { const g = S.gear[sl.id]; if (g && g.q < 4 && (!b || g.tier * 10 + g.q < b[2])) b = [sl.id, g.tier, g.tier * 10 + g.q]; } return b; };
  const blocked = (slot, tier) => { const p = D.power(S); if (!slot) return p < D.MON.demon.need; const rc = D.recipe(S, slot, tier); return Object.entries(rc.parts).some(([k, n]) => { const m = D.monOf(Math.min(tier, 6), k); return (S.parts[m.id] ?? 0) < n && p < m.need; }); };
  const want = () => { const w = S.gear.sword?.tier === 6 ? [null, 6] : plain(); return blocked(...w) ? weakest() ?? w : w; };
  const plain = () => { if (Object.values(S.gear).every((g) => g && g.tier === 5)) return ['sword', 6]; let best = null; for (const sl of D.SLOTS) { const t = S.gear[sl.id] ? S.gear[sl.id].tier + 1 : 0; if (t <= 5 && (!best || t < best[1])) best = [sl.id, t]; } return best; };
  while (!S.won && T < 4 * 3600) {
    const dt = 1 / 30, st = D.stats(S); T += dt; S.play = T; { const h = S.hunt, s0 = S.stone; B.tick(dt); if (h && !S.hunt && S.stone > s0) { bossStone += S.stone - s0; named++; } }
    const [slot, tier] = want(), rc = slot && D.recipe(S, slot, tier), p = D.power(S); if (B.away) away += dt;
    if (!S.hunt && B.free) { let h = null; const nm = D.bestNamed(S); if (nm && (nm.region >= S.mineOpen - 1 || !slot)) h = [nm.id, 1]; else if (!slot) { if (p >= M[12].need) h = ['demon', 1]; } else for (const k of ['a', 'b']) { const m = D.monOf(Math.min(tier, 6), k), lack = m ? (rc.parts[k] ?? 0) + (tier && k === 'a' ? D.MIX_COST : 0) - (S.parts[m.id] ?? 0) : 0; if (lack > 0 && p >= m.need) { h = [m.id, lack]; break; } } if (h) { S.hunt = { id: h[0], want: h[1], got: 0 }; B.go(); } else if (D.canClimb(S)) B.climbUp(); }
    // 손은 하나: 제작 > 풀무 > 채굴
    const F = S.furnace; if (F.n && F.heat < 1) { F.heat = Math.min(1, F.heat + dt * D.warmth(S)); const e = D.autoPump(S); if (e && (auto += dt) >= e) { auto = 0; F.heat = Math.min(1, F.heat + 1 / D.pumps(S)); } }
    if (fever > 0 && craft <= 0) { fvT += dt; if ((fever -= dt) <= 0) { S.fever = st.fleft; hand = 0.6; } } if (craft > 0) craft -= dt; else if ((hand -= dt) <= 0) {
      if (F.n && F.heat < 1 && !st.auto) { hand = 0.35; F.heat = Math.min(1, F.heat + 1 / D.pumps(S)); pumped++; }
      else if (fever > 0) { hand = 0.2; const r = D.strikeOf(S, ++count, true, rnd, true); hits++; for (const d of r.hits) rock -= d; }
      else { hand = 0.35 + 0.9 * D.barLen(S); if (rnd() < acc) { count++; hits++; const pf = rnd() < 0.35, r = D.strikeOf(S, count, pf, rnd); for (const d of r.hits) rock -= d; if (r.smash) rock = 0; S.fever += D.feverGain(S, pf); if (S.fever >= 1) { fever = D.feverTime(S); fevers++; S.fever = 0; hand = 0.3; } } else S.fever = Math.max(0, S.fever - D.feverMiss(S)); }
    }
    if (st.spirit && (spir += dt) >= D.spiritEvery(S) / (fever > 0 && st.fspirit ? 4 : 1)) { spir = 0; rock -= D.spiritHit(S); }
    if (rock <= 0) { rocks++; const l = D.rockLoot(S, S.mine, gold, rnd, fever > 0); S.ore[S.mine] += l.ore; S.stone += l.stone; mineStone += l.stone; { const o = S.mineOpen; D.addXp(S, D.rockXp(S.mine, gold)); if (S.mineOpen > o) { log.push([T, `레벨 ${S.mlv} ${D.MINES[S.mineOpen - 1].ore} (광석 하나에 직접 타격 ${(hits / rocks).toFixed(1)}번, ${(rocks / (T - last) * 60).toFixed(0)}개/분, 데미지 ${D.fmt(D.pickPower(S))})`]); hits = rocks = 0; last = T; } if (S.mlv === D.MINE_MAX && !maxAt) maxAt = T; } gold = rnd() < st.gold; S.mine = D.nextOre(S, rnd); rock = D.rockHp(S.mine, S.mlv) * (1 - st.quake); hand = Math.max(hand, fever > 0 ? 0.22 : 0.4); }
    if (F.n && F.heat >= 1) { S.ingot[F.metal] += D.poured(S, F.n, rnd); F.n = 0; F.heat = 0; }
    else if (!F.n) { if (rc && rc.metal < S.mineOpen) S.load = rc.metal; const a = st.loader ? D.autoLoad(S) : { m: S.load, n: Math.min(D.furnaceCap(S), Math.floor(S.ore[S.load] / 2)) }, n = a ? a.n : 0; if (st.loader ? n >= 1 : n >= 2 && rc && S.ingot[rc.metal] < rc.ingot && a.m === rc.metal) { S.ore[a.m] -= n * 2; Object.assign(F, { metal: a.m, n, heat: 0 }); } }
    if (D.canBuild(S)) { const o = D.nextBuilding(S); if (S.ingot[o.metal] - o.ingot >= (rc?.metal === o.metal ? rc.ingot : 0)) { S.ingot[o.metal] -= o.ingot; S.built++; homes.push(`${o.name}@${m1(T)}`); } }
    if (rc && S.ingot[rc.metal] >= rc.ingot && Object.entries(rc.parts).every(([k, n]) => (S.parts[D.monOf(Math.min(tier, 6), k).id] ?? 0) >= n)) {
      S.ingot[rc.metal] -= rc.ingot; for (const [k, n] of Object.entries(rc.parts)) S.parts[D.monOf(Math.min(tier, 6), k).id] -= n;
      const r = rnd(); let q = r < 0.1 ? 0 : r < 0.35 ? 1 : r < 0.75 ? 2 : r < 0.95 ? 3 : 4; if (q < 4 && rnd() < st.soul) q++; let plus = 0; for (let i = 0; i < 3; i++) { if (rnd() < D.failRisk(plus)) { plus = -1; broken++; break; } plus++; } const mm = tier && D.monOf(Math.min(tier, 6), 'a').id, mix = mm && (S.parts[mm] ?? 0) >= D.MIX_COST ? mm : null; if (mix) S.parts[mix] -= D.MIX_COST; const old = S.gear[slot]; if (old?.tier === tier) redo++; if (plus >= 0 && D.gearPower(S, slot, tier, q, plus) > D.worth(S, slot, old)) S.gear[slot] = { tier, q, plus, mix }; craft = 9 + 0.55 * D.strikes(S) + (D.strikes(S) > 5 ? 1.2 : 0); if (plus >= 0 && (slot === 'charm' || tier === 6) && old?.tier !== tier) log.push([T, `${tier + 1}단계 장비 완성, 전투력 ${D.fmt(D.power(S))}`]);
    }
    { const l = D.NODES.filter((n) => D.reachable(S, n)).sort((a, b) => a.cost - b.cost)[0]; if (l && S.stone >= l.cost) { S.stone -= l.cost; S.tree[l.id] = 1; got.push([T, l]); } }
  }
  const m = (t) => (t / 60).toFixed(1); if (verbose) { for (const [t, x] of log) console.log(`${m(t)}분`.padStart(8), x); for (const b of D.BRANCHES) console.log(b.name, got.filter((g) => g[1].branch === b.id).map(([t, n]) => `${n.id}@${m(t)}`).join(' ')); }
  console.log(`정확도 ${acc}: ${S.won ? '클리어' : '실패'} ${m(T)}분, 능력 ${got.length}/${D.NODES.length}, 첫 능력 ${m(got[0][0])}분, 능력 사이 최장 ${m(Math.max(...got.map((g, i) => g[0] - (got[i - 1]?.[0] ?? 0))))}분, 광산 레벨 ${S.mlv}, 피버 ${fevers}번 (시간의 ${Math.round(fvT / T * 100)}%), 풀무질 ${pumped}번, 끝 데미지 ${D.fmt(D.pickPower(S))}, 끝 ${(hits / rocks).toFixed(1)}번에 하나 ${(rocks / (T - last) * 60).toFixed(0)}개/분, 남은 신성석 ${D.fmt(S.stone)}, 다시 만든 장비 ${redo}개, 부서진 장비 ${broken}개, 네임드 ${named}번 (신성석의 ${Math.round(bossStone / (bossStone + mineStone + towerStone) * 100)}%), 탑 ${S.tower}층 (신성석의 ${Math.round(towerStone / (bossStone + mineStone + towerStone) * 100)}%, 등반 ${climbs.length}번)${verbose ? ' ' + climbs.join(', ') : ''}, 마을 ${homes.join(' ')}, 사냥 ${trips}번 (시간의 ${Math.round(away / T * 100)}%)`);
}
if (process.argv[2]) for (const x of process.argv.slice(2)) { const [n, a] = x.split(','); play(+n, false, +a); } else { play(7, true); play(8, false, 0.55); play(9, false, 0.92); }
