// 밸런스 점검: 능력 나무의 이음새, 단계별 토벌 속도, 평범한 손놀림의 플레이어가 마왕을 잡기까지의 시간
import * as D from '../src/data.js';
import { createBattle } from '../src/battle.js';
import { createGround } from '../src/dig.js';
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
// 나무 검사
const at = new Map(); for (const n of D.NODES) { const k = `${n.x},${n.y}`; if (at.has(k) || k === '0,0') console.log('겹친 자리', n.id, at.get(k)); at.set(k, n.id); for (const f of n.from) if (!D.NODE[f]) console.log('없는 앞 능력', n.id, f); }
{ const S = D.fresh(); let n = 0; for (let go = true; go;) { go = false; for (const x of D.NODES) if (D.reachable(S, x)) { S.tree[x.id] = 1; n++; go = true; } } console.log(`능력 ${n}/${D.NODES.length}개 도달`, D.BRANCHES.map((b) => `${b.name} ${D.NODES.filter((x) => x.branch === b.id).length}`).join(' ')); }
function play(seed, verbose, acc = 0.75) {
  let towerStone = 0; const homes = [], climbs = [], m1 = (t) => (t / 60).toFixed(0);
  const rnd = seeded(seed), S = D.fresh(), B = createBattle(S, (t, e) => { if (t === 'travel') B.arrive(e.home); if (t === 'floor') { towerStone += e.stone; } if (t === 'wall') climbs.push(`${m1(S.play)}분 ${e.from}→${S.tower}`); if (t === 'travel' && e.home) trips++; }, rnd), M = D.MONSTERS, log = [], got = [];
  let last = 0, spunAt = 0, trips = 0, away = 0, T = 0, busy = Number(process.env.BUSY) || 1, hand = 0, dots = 0, layers = 0, hold = 0, dice = 0, muls = [], tierAt = -1, idle = 0, goal = /** @type {any} */ (null), stoneIn = 0;
  const field = createGround(S, (t, e) => { if (t === 'store') dots += e.count; if (t === 'layer') layers++; }, rnd);
  while (!S.won && T < (Number(process.env.MAX) || 240) * 60) {
    const dt = 1 / 30; T += dt; S.play = T; B.tick(dt); const p = D.power(S); if (B.away) away += dt; if (!S.forging && !S.gift) idle += dt;
    D.forgeTick(S, dt, () => {}, rnd);
    if (S.dice && !hold) { D.rollSlot(S, D.lowSlot(S), rnd); dice++; }
    if (!S.hunt && B.free) { const h = p >= D.MON.demon.need ? { id: 'demon', want: 1 } : D.errand(S); if (h) { S.hunt = { ...h, got: 0 }; B.go(h.id !== 'demon'); } else if (D.canClimb(S)) B.climbUp(); }
    // 대장장이가 광석을 기다리거나 한동안 쌓였으면 룰렛을 돌립니다
    if (!hold && D.canSpin(S) && (D.needSpin(S) || T - spunAt > 60)) { spunAt = T; hold = 5.6 / D.spinSpeed(S); const r = D.spin(S, rnd); stoneIn += r.stone; muls.push(r.mul); }
    // 룰렛이 도는 동안은 땅도 멈춥니다. 조이스틱으로 광맥을 좇습니다
    if (hold > 0) { if ((hold -= dt) <= 0) { hold = 0; D.bankPour(S); } } else {
      if ((hand -= dt) <= 0) { hand = 0.35 + 0.25 * (1 - acc); if (rnd() < busy) goal = field.aim(); }
      if (goal) { const h = field.hand, dx = goal[0] - h.x, dy = goal[1] - h.y, l = Math.hypot(dx, dy); if (l > 2) field.push(dx / l * 0.85, dy / l * 0.85); else field.push(0, 0); }
      field.tick(dt);
    }
    if (D.canBuild(S)) { const o = D.nextBuilding(S); S.ingot[o.metal] -= o.ingot; S.built++; homes.push(`${o.name}@${m1(T)}`); }
    { const t = Math.min(...Object.values(S.gear).map((g) => g?.tier ?? -1)), t2 = S.gear.sword?.tier === 6 ? 6 : t; if (t2 > tierAt) { tierAt = t2; log.push([T, `${t2 + 1}단계 장비 완성, 전투력 ${D.fmt(p)}, 룰렛 평균 x${D.wheelMean(S).toFixed(2)}, 주사위 ${dice}번, 만든 장비 ${S.crafted}`]); } }
    { const l = D.NODES.filter((n) => D.reachable(S, n)).sort((a, b) => a.cost - b.cost)[0]; if (l && S.stone >= l.cost) { S.stone -= l.cost; S.tree[l.id] = 1; got.push([T, l]); if (l.fx.open) { S.mineOpen = D.veins(S); field.finish(); log.push([T, `[격 ${D.rankOf(S)}, 천벌 능력 ${D.NODES.filter((n) => n.branch === 'mine' && S.tree[n.id]).length}개] ${D.MINES[S.mineOpen - 1].ore} (지층 ${layers}번째, 광석 알 ${(dots / Math.max(1, T - last) * 60).toFixed(0)}개/분, 흙 ${D.hitsOf(S, 1)}번 돌 ${D.hitsOf(S, 2)}번 새 광석 ${D.hitsOf(S, 2 + S.mineOpen)}번)`]); dots = 0; last = T; } } }
  }
  const m = (t) => (t / 60).toFixed(1); { const at = [0, ...got.map((g) => g[0]), ...log.map((l) => l[0]), T].sort((a, b) => a - b), gap = at.slice(1).map((t, i) => [t - at[i], at[i]]).sort((a, b) => b[0] - a[0]).slice(0, 5); console.log(`보상 사이 긴 틈: ${gap.map(([g, t]) => `${m(g)}분(${m(t)}~)`).join(' ')}`); } if (verbose) { for (const [t, x] of log) console.log(`${m(t)}분`.padStart(8), x); for (const b of D.BRANCHES) console.log(b.name, got.filter((g) => g[1].branch === b.id).map(([t, n]) => `${n.id}@${m(t)}`).join(' ')); }
  console.log(`정확도 ${acc}: ${S.won ? '클리어' : '실패'} ${m(T)}분, 능력 ${got.length}/${D.NODES.length}, 첫 능력 ${m(got[0][0])}분, 능력 사이 최장 ${m(Math.max(...got.map((g, i) => g[0] - (got[i - 1]?.[0] ?? 0))))}분, 광석 ${S.mineOpen}가지, 지층 ${S.layer}층, 룰렛 ${S.spins}번 (마지막 x${(muls.at(-1) ?? 1).toFixed(2)}, 칸 ${S.wheel.join('/')}), 주사위 ${dice}번, 만든 장비 ${S.crafted}개, 대장장이가 쉰 시간 ${Math.round(idle / T * 100)}%, 남은 신성석 ${D.fmt(S.stone)}, 탑 ${S.tower}층 (신성석의 ${Math.round(towerStone / (stoneIn + towerStone) * 100)}%, 등반 ${climbs.length}번), 마을 ${homes.join(' ')}, 사냥 ${trips}번 (시간의 ${Math.round(away / T * 100)}%)`);
}
if (process.argv[2]) for (const x of process.argv.slice(2)) { const [n, a] = x.split(','); play(+n, !!process.env.LOG, +a); } else { play(7, true); play(8, false, 0.55); play(9, false, 0.92); }
