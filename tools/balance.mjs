// 밸런스 점검: 능력 나무의 이음새, 단계별 토벌 속도, 평범한 손놀림의 플레이어가 마왕을 잡기까지의 시간
import * as D from '../src/data.js';
import { createBattle } from '../src/battle.js';
import { createField, isStone } from '../src/make.js';
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
// 나무 검사
const at = new Map(); for (const n of D.NODES) { const k = `${n.x},${n.y}`; if (at.has(k) || k === '0,0') console.log('겹친 자리', n.id, at.get(k)); at.set(k, n.id); for (const f of n.from) if (!D.NODE[f]) console.log('없는 앞 능력', n.id, f); }
{ const S = D.fresh(); let n = 0; for (let go = true; go;) { go = false; for (const x of D.NODES) if (D.reachable(S, x)) { S.tree[x.id] = 1; n++; go = true; } } console.log(`능력 ${n}/${D.NODES.length}개 도달`, D.BRANCHES.map((b) => `${b.name} ${D.NODES.filter((x) => x.branch === b.id).length}`).join(' '), '| 풀무질', D.pumps(S), '망치질', D.strikes(S)); }
function play(seed, verbose, acc = 0.75) {
  let towerStone = 0; const homes = [], climbs = [], m1 = (t) => (t / 60).toFixed(0);
  const rnd = seeded(seed), S = D.fresh(), B = createBattle(S, (t, e) => { if (t === 'travel') B.arrive(e.home); if (t === 'floor') { towerStone += e.stone; } if (t === 'wall') climbs.push(`${m1(S.play)}분 ${e.from}→${S.tower}`); if (t === 'travel' && e.home) trips++; }, rnd), M = D.MONSTERS, log = [], got = [];
  let last = 0, maxAt = 0, trips = 0, away = 0, T = 0, fevers = 0, fvT = 0, hand = 0, craft = 0, auto = 0, pumped = 0, made = 0, junk = 0, moved = 0, turn = 0;
  const field = createField(S, (t, e) => { if (t === 'make') { made += e.born.length; junk += e.born.filter(isStone).length; } if (t === 'fever') fevers++; if (t === 'store' || t === 'void') mineStone += e.stone; if (t === 'level' && e.deeper) { log.push([T, `레벨 ${S.mlv} ${D.MINES[S.mineOpen - 1].ore} (조각 ${made}개 중 조약돌 ${Math.round(junk / made * 100)}%, ${(made / (T - last) * 60).toFixed(0)}개/분, 신력 ${D.fmt(D.divinity(S))})`]); made = junk = 0; last = T; } if (t === 'level' && S.mlv === D.MINE_MAX && !maxAt) maxAt = T; }, rnd);
  let redo = 0, broken = 0, mineStone = 0;
  // 전투력이 모자라면 품질이 가장 낮은 장비를 다시 만듭니다
  const weakest = () => { let b = null; for (const sl of D.SLOTS) { const g = S.gear[sl.id]; if (g && g.q < 4 && (!b || g.tier * 10 + g.q < b[2])) b = [sl.id, g.tier, g.tier * 10 + g.q]; } return b; };
  const blocked = (slot, tier) => { const p = D.power(S); if (!slot) return p < D.MON.demon.need; const rc = D.recipe(S, slot, tier); return Object.entries(rc.parts).some(([k, n]) => { const m = D.monOf(Math.min(tier, 6), k); return (S.parts[m.id] ?? 0) < n && p < m.need; }); };
  const want = () => { const w = S.gear.sword?.tier === 6 ? [null, 6] : plain(); return blocked(...w) ? weakest() ?? w : w; };
  const plain = () => { if (Object.values(S.gear).every((g) => g && g.tier === 5)) return ['sword', 6]; let best = null; for (const sl of D.SLOTS) { const t = S.gear[sl.id] ? S.gear[sl.id].tier + 1 : 0; if (t <= 5 && (!best || t < best[1])) best = [sl.id, t]; } return best; };
  while (!S.won && T < 4 * 3600) {
    const dt = 1 / 30, st = D.stats(S); T += dt; S.play = T; B.tick(dt);
    const [slot, tier] = want(), rc = slot && D.recipe(S, slot, tier), p = D.power(S); if (B.away) away += dt;
    if (!S.hunt && B.free) { let h = null; if (!slot) { if (p >= M[12].need) h = ['demon', 1]; } else for (const k of ['a', 'b']) { const m = D.monOf(Math.min(tier, 6), k), lack = m ? (rc.parts[k] ?? 0) + (tier && k === 'a' ? D.MIX_COST : 0) - (S.parts[m.id] ?? 0) : 0; if (lack > 0 && p >= m.need) { h = [m.id, lack]; break; } } if (h) { S.hunt = { id: h[0], want: h[1], got: 0 }; B.go(); } else if (D.canClimb(S)) B.climbUp(); }
    // 손은 하나: 제작 > 풀무 > 채굴
    const F = S.furnace; if (F.n && F.heat < 1) { F.heat = Math.min(1, F.heat + dt * D.warmth(S)); const e = D.autoPump(S); if (e && (auto += dt) >= e) { auto = 0; F.heat = Math.min(1, F.heat + 1 / D.pumps(S)); } }
    if (field.fever > 0) fvT += dt; if (craft > 0) craft -= dt; else if ((hand -= dt) <= 0) {
      if (F.n && F.heat < 1 && !st.auto) { hand = 0.35; F.heat = Math.min(1, F.heat + 1 / D.pumps(S)); pumped++; }
      else if (field.fever <= 0) {
        const p = field.near(120, 150, 400, (q) => q.t > 0.5), many = field.count; if (field.tool.id === 'chop') { hand = Math.max(D.chopEvery(S) / 2, 0.34 - 0.14 * acc); field.chop(turn ^= 1); moved++; } else if (field.ready >= 1 && !st.self && many + D.perMake(S) <= D.roomMax(S)) { field.make(true); hand = 0.25; }
        else if (p) { hand = 1.5 - 0.6 * acc; field.send(p, 'throw'); moved++; for (let i = 1; i < D.handMany(S); i++) { const q = field.near(p.x, p.y, 60, (q) => isStone(q) === isStone(p)); if (!q) break; field.send(q, 'throw'); hand += 0.12; } }
        else hand = 0.1;
      }
    }
    field.tick(dt);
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
  console.log(`정확도 ${acc}: ${S.won ? '클리어' : '실패'} ${m(T)}분, 능력 ${got.length}/${D.NODES.length}, 첫 능력 ${m(got[0][0])}분, 능력 사이 최장 ${m(Math.max(...got.map((g, i) => g[0] - (got[i - 1]?.[0] ?? 0))))}분, 창조 레벨 ${S.mlv}, 피버 ${fevers}번 (시간의 ${Math.round(fvT / T * 100)}%), 풀무질 ${pumped}번, 손으로 옮김 ${moved}번, 버린 조약돌 ${S.tossed}개, 끝 조약돌 ${Math.round(junk / Math.max(1, made) * 100)}% ${(made / (T - last) * 60).toFixed(0)}개/분, 남은 신성석 ${D.fmt(S.stone)}, 다시 만든 장비 ${redo}개, 부서진 장비 ${broken}개, 탑 ${S.tower}층 (신성석의 ${Math.round(towerStone / (mineStone + towerStone) * 100)}%, 등반 ${climbs.length}번)${verbose ? ' ' + climbs.join(', ') : ''}, 마을 ${homes.join(' ')}, 사냥 ${trips}번 (시간의 ${Math.round(away / T * 100)}%)`);
}
if (process.argv[2]) for (const x of process.argv.slice(2)) { const [n, a] = x.split(','); play(+n, false, +a); } else { play(7, true); play(8, false, 0.55); play(9, false, 0.92); }
