// 밸런스 점검: 능력 나무의 이음새와, 두 재화를 버는 대로 쓰는 플레이어가 마왕을 잡기까지의 시간
import * as D from '../src/data.js';
import { createBattle } from '../src/battle.js';
import { createQuarry } from '../src/quarry.js';
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const at = new Map(); for (const n of D.NODES) { const k = `${n.x},${n.y}`; if (at.has(k) || k === '0,0') console.log('겹친 자리', n.id, at.get(k)); at.set(k, n.id); for (const f of n.from) if (!D.NODE[f]) console.log('없는 앞 능력', n.id, f); }
{ const S = D.fresh(); let n = 0; for (let go = true; go;) { go = false; for (const x of D.NODES) if (D.reachable(S, x)) { S.tree[x.id] = 1; n++; go = true; } } console.log(`능력 ${n}/${D.NODES.length}개 도달`); }
/** lazy: 상자를 몇 초마다 누르는지 */
function play(seed, lazy = 45, verbose = false) {
  const rnd = seeded(seed), S = D.fresh(), got = [], homes = [], m = (t) => (t / 60).toFixed(1), rows = []; let T = 0, spun = 0, hold = 0, tower = 0, faith = 0, stone = 0, dice = 0, climbs = 0, mined = 0, rocks = 0;
  const B = createBattle(S, (t, e) => { if (t === 'travel') B.arrive(e.home); if (t === 'kill') faith += e.n; if (t === 'floor') { tower += e.stone; if (e.boss) S.dice += D.diceFor(9); } if (t === 'wall') climbs++; }, rnd), Q = createQuarry(S, (t, e) => { if (t === 'land') mined += e.n; if (t === 'break') rocks++; }, rnd);
  while (!S.won && T < (Number(process.env.MAX) || 240) * 60) {
    const dt = 1 / 30; T += dt; B.tick(dt); Q.tick(dt);
    if (hold > 0 && (hold -= dt) <= 0) D.bankPour(S); if (hold <= 0 && T - spun > lazy && D.canSpin(S)) { spun = T; hold = 4.2 / D.spinSpeed(S); stone += D.spin(S, rnd).stone; }
    while (S.dice && Math.min(...S.wheel) < D.TOP_MUL) { D.rollSlot(S, D.lowSlot(S), rnd); dice++; }
    if (!B.climb && !B.want) { if (D.power(S) >= D.MON.demon.need && !B.duel) B.ask('demon'); else if (S.tower < 99 && D.power(S) >= D.floorNeed(S.tower + 4)) B.ask('tower'); }
    if (D.canBuild(S)) { const o = D.nextBuilding(S); S.stone -= o.cost; S.built++; homes.push(`${o.name}@${m(T)}`); }
    for (const pay of ['faith', 'stone']) { const n = D.NODES.filter((x) => x.pay === pay && D.reachable(S, x)).sort((a, b) => a.cost - b.cost)[0]; if (n && S[pay] >= n.cost) { S[pay] -= n.cost; S.tree[n.id] = 1; got.push([T, n]); if (n.fx.slot) { S.gear[n.fx.slot] = { tier: n.fx.tier }; S.dice += D.diceFor(n.fx.tier); } } }
    if (T % 900 < dt && T > 10) { rows.push(`${m(T)}분: 신앙 ${D.fmt(faith)} 조각 ${D.fmt(mined)}→${D.fmt(stone)} 바위 ${S.rock.n} (${rocks}개) 사냥감 ${D.prey(S).name} 탑 ${S.tower} 룰렛 x${D.wheelMean(S).toFixed(2)} 힘 ${D.fmt(D.force(S))} 간격 ${D.swingEvery(S).toFixed(2)}`); faith = stone = mined = rocks = 0; }
  }
  const gaps = (l) => { const a = [0, ...l, T]; return a.slice(1).map((t, i) => [t - a[i], a[i]]).sort((x, y) => y[0] - x[0]).slice(0, 4).map(([g, t]) => `${m(g)}분(${m(t)}~)`).join(' '); };
  if (verbose) { console.log(rows.join('\n')); for (const b of D.BRANCHES) console.log(b.name, got.filter((g) => g[1].branch === b.id).map(([t, n]) => `${n.id}@${m(t)}`).join(' ')); console.log('마을', homes.join(' ')); }
  console.log(`상자 ${lazy}초마다: ${S.won ? '클리어' : '실패'} ${m(T)}분, 능력 ${got.length}/${D.NODES.length}, 보상 사이 ${gaps(got.map((g) => g[0]))} | 신앙 ${gaps(got.filter((g) => g[1].pay === 'faith').map((g) => g[0]))} | 조각 ${gaps(got.filter((g) => g[1].pay === 'stone').map((g) => g[0]))}, 바위 ${S.rock.n}, 탑 ${S.tower}층 ${climbs}번, 룰렛 ${S.spins}번, 주사위 ${dice}`);
}
const [seed, lazy] = (process.argv[2] ?? '7,45').split(',').map(Number); play(seed, lazy, !process.env.QUIET);
