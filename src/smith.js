// 대장장이와 룰렛의 규칙: 화면을 모르므로 게임(main.js)과 밸런스 점검(tools/balance.mjs)이 같은 것을 씁니다.
// 흐름: 블랙홀 아래 상자에 쌓인 광물 -> 원할 때 룰렛 -> 굴뚝 -> 용광로 -> 대장장이가 제작 -> 용사가 받아 감 -> 주사위
import * as D from './data.js';

// ---- 룰렛: 열두 칸. 처음에는 절반 넘게 1배입니다 ----
export const wheel0 = () => [1, 1.5, 1, 2, 1, 1, 1.5, 1, 2, 1, 1.5, 1];
/** 주사위로 칸을 굴렸을 때 [배수, 확률] */
export const ODDS = [[1, 0.3], [1.5, 0.28], [2, 0.22], [3, 0.12], [4, 0.055], [5, 0.025]];
export const TOP_MUL = 5;
export const wheelMean = (S) => S.wheel.reduce((a, b) => a + b, 0) / S.wheel.length;
export const pileSum = (S) => S.pile.ore.reduce((a, b) => a + b, 0);
/** 룰렛은 원할 때 돌립니다: 상자에 담긴 것이 있으면 언제든 */
export const canSpin = (S) => pileSum(S) + S.pile.stone > 0;
export const spinSpeed = (S) => (S.spins > 24 ? 1.4 : 1);
/** 지금 돌리면 좋은 때: 대장장이가 기다리는 광석이 상자에 넉넉할 때 */
export function needSpin(S) {
  if (S.spins < 1) return pileSum(S) >= 20; const p = plan(S); if (!p || S.furnace.n) return false; const r = D.recipe(S, p.slot, p.tier), lack = (r.ingot - S.ingot[r.metal]) * D.ORE_PER_INGOT - S.ore[r.metal];
  return lack > 0 && S.pile.ore[r.metal] * wheelMean(S) >= lack * 0.3;
}
/** 쌓인 광물을 룰렛에 붓습니다. 알마다 칸이 정해지고, 불어난 몫은 S.pour에 담겼다가 굴뚝으로 떨어집니다 */
export function spin(S, rnd = Math.random) {
  bankPour(S); const { ore, stone } = S.pile, sum = pileSum(S), n = Math.max(10, Math.min(44, Math.round(9 * Math.log10(sum + 1)))), balls = /** @type {any[]} */ ([]), out = ore.map(() => 0); let all = 0, holy = 0;
  ore.forEach((v, m) => { if (!v) return; const k = Math.max(1, Math.round(n * v / sum)); let got = 0; for (let i = 0; i < k; i++) { const slot = Math.floor(rnd() * S.wheel.length), mul = S.wheel[slot]; balls.push({ m, slot, mul }); got += mul; all += mul; } out[m] = Math.round(v * got / k); });
  const mul = balls.length ? all / balls.length : 1; if (stone > 0) { const k = Math.max(3, Math.min(12, Math.round(3 * Math.log10(stone + 1)))); let got = 0; for (let i = 0; i < k; i++) { const slot = Math.floor(rnd() * S.wheel.length); balls.push({ m: -1, slot, mul: S.wheel[slot] }); got += S.wheel[slot]; } holy = Math.max(stone, Math.round(stone * got / k)); }   // 신성석(m이 -1)도 함께 떨어져 제 칸의 배수를 받습니다
  for (let i = balls.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [balls[i], balls[j]] = [balls[j], balls[i]]; }
  S.pour = { ore: out, stone: holy }; S.pile = { ore: [0, 0, 0, 0, 0, 0], stone: 0 }; S.spins++;
  return { balls, from: ore, fromStone: stone, ore: out, stone: S.pour.stone, mul, wheel: [...S.wheel] };
}
/** 굴뚝으로 떨어진 것을 거둡니다: 광석은 대장간에, 신성석은 신에게 */
export function bankPour(S) { const p = S.pour; if (!p) return; S.pour = null; p.ore.forEach((n, i) => { S.ore[i] += n; }); S.stone += p.stone; }
/** 주사위 하나로 칸을 굴립니다. 더 높은 배수가 나왔을 때만 바뀝니다 */
export function rollSlot(S, i, rnd = Math.random) {
  if (S.dice < 1 || !(S.wheel[i] < TOP_MUL)) return 0; S.dice--; let x = rnd(), v = ODDS[0][0]; for (const [m, p] of ODDS) { v = m; if ((x -= p) < 0) break; }
  if (v > S.wheel[i]) S.wheel[i] = v; return v;
}
export const lowSlot = (S) => S.wheel.indexOf(Math.min(...S.wheel));
/** 장비를 받아 갈 때의 주사위: 새 단계의 장비일수록 많습니다 */
export const diceFor = (S, g) => (S.gear[g.slot]?.tier === g.tier ? 1 : g.tier < 3 ? 1 : 2) + D.stats(S).dice;

// ---- 용광로 ----
export const furnaceCap = (S) => 6 + D.stats(S).room;
export const smeltTime = (S) => 8 / (1 + D.stats(S).melt);
export const poured = (S, n, rnd = Math.random) => { const x = n * (1 + D.stats(S).yield); return Math.floor(x) + (rnd() < x % 1 ? 1 : 0); };
/** 다음에 녹일 광석: 대장장이가 기다리는 것부터, 아니면 귀한 것부터 */
export function nextLoad(S) {
  const cap = furnaceCap(S), can = (m) => Math.min(cap, Math.floor(S.ore[m] / D.ORE_PER_INGOT)), p = plan(S);
  if (p) { const r = D.recipe(S, p.slot, p.tier); if (S.ingot[r.metal] < r.ingot && can(r.metal)) return { m: r.metal, n: can(r.metal) }; }
  let b = null; for (let m = 5; m >= 0; m--) { const n = can(m); if (n && (!b || n > b.n * 2)) b = { m, n }; } return b;
}

// ---- 제작 ----
export const craftTime = (S, tier) => [15, 11.5, 8.5, 6, 4][D.stats(S).hammer] * (tier === 6 ? 2 : 1);
/** 이미 가진 장비를 더 좋게 다시 만드는 일은 공이 더 듭니다 */
const AGAIN = 4;
const partsOf = (S, slot, tier) => Object.entries(D.recipe(S, slot, tier).parts).map(([k, n]) => [D.monOf(Math.min(tier, 6), k), n]);
const have = (S, id) => S.parts[id] ?? 0;
/** 광석이 아직 안 열렸거나, 재료를 가진 몬스터가 너무 강한지 */
const stuck = (S, slot, tier) => { const r = D.recipe(S, slot, tier), p = D.power(S); return r.metal >= S.mineOpen || partsOf(S, slot, tier).some(([m, n]) => have(S, m.id) < n && p < m.need); };
/** 다음 단계의 장비: 넷을 고르게 올리고, 다 올리면 성검 */
export function goal(S) {
  let b = null; for (const s of D.SLOTS) { const t = (S.gear[s.id]?.tier ?? -1) + 1; if (t < 6 && (!b || t < b.tier)) b = { slot: s.id, tier: t }; }
  return b ?? (S.gear.sword.tier < 6 ? { slot: 'sword', tier: 6 } : null);
}
/** 다시 만들면 더 좋아질 장비 가운데 가장 뒤처진 것 */
function weakest(S) { let b = null, low = 1e9; for (const s of D.SLOTS) { const g = S.gear[s.id]; if (!g || (g.q >= 4 && (g.plus ?? 0) >= 10)) continue; const v = g.tier * 100 + g.q * 12 + (g.plus ?? 0); if (v < low) { low = v; b = { slot: s.id, tier: g.tier, again: true }; } } return b; }
/** 대장장이가 지금 만들려는 것. 다음 단계가 막혀 있으면 지금 장비를 더 좋게 다시 만듭니다 */
export function plan(S) { const g = goal(S); if (g && !stuck(S, g.slot, g.tier)) return g; const w = weakest(S); return w && !stuck(S, w.slot, w.tier) ? w : null; }
/** 마을에 쓸 주괴는 남겨 둡니다 */
const spare = (S, metal) => { const b = D.nextBuilding(S); return b && b.metal === metal && D.people(S) >= b.people ? b.ingot : 0; };
export const canCraft = (S, p) => { const r = D.recipe(S, p.slot, p.tier); return S.ingot[r.metal] >= r.ingot + (p.again ? spare(S, r.metal) : 0) && partsOf(S, p.slot, p.tier).every(([m, n]) => have(S, m.id) >= n); };
/** 용사에게 구해 달라고 할 재료 */
export function errand(S) {
  if (S.forging || S.gift) return null; const p = plan(S); if (!p || !p.tier) return null; const w = D.power(S);
  for (const [i, [m, n]] of partsOf(S, p.slot, p.tier).entries()) { const lack = n + (i ? 0 : D.MIX_COST) - have(S, m.id); if (lack > 0 && w >= m.need) return { id: m.id, want: lack }; } return null;
}
const quality = (S, rnd) => { const r = rnd() ** (1 / (1 + D.stats(S).tol)); let q = r < 0.25 ? 0 : r < 0.6 ? 1 : r < 0.87 ? 2 : r < 0.97 ? 3 : 4; if (q < 4 && rnd() < D.stats(S).soul) q++; return q; };
/** 만들 장비의 품질과 강화가 정해집니다. 같은 장비를 다시 만들면 반드시 더 좋아집니다 */
export function newJob(S, slot, tier, rnd = Math.random) {
  let q = quality(S, rnd), plus = 0; while (plus < 10 && rnd() >= D.failRisk(plus)) plus++;
  const old = S.gear[slot]; if (old?.tier === tier) { if (old.q < 4) { q = Math.max(q, old.q + 1); plus = Math.max(plus, old.plus ?? 0); } else { q = 4; plus = Math.min(10, Math.max(plus, (old.plus ?? 0) + 1)); } }
  const mat = D.MONSTERS.filter((m) => D.MIX[m.id] && have(S, m.id) >= D.MIX_COST).pop(); if (mat) S.parts[mat.id] -= D.MIX_COST;
  return { slot, tier, t: 0, dur: craftTime(S, tier) * (old?.tier === tier ? AGAIN : 1), q, plus, mix: mat?.id ?? null };
}
/** 만드는 동안 보이는 강화 수치: 뒤쪽에서 하나씩 오릅니다 */
export const plusNow = (J) => { const u = J.t / J.dur; return u < 0.55 ? 0 : Math.min(J.plus, Math.floor((u - 0.55) / 0.36 * (J.plus + 1))); };
/** 대장간의 시간이 흐릅니다: 녹이고, 만들고, 다 되면 S.gift에 올려 용사를 기다립니다 */
export function forgeTick(S, dt, on, rnd = Math.random) {
  const F = S.furnace;
  if (F.n) { F.heat += dt / smeltTime(S); if (F.heat >= 1) { const n = poured(S, F.n, rnd); S.ingot[F.metal] += n; S.furnace = { metal: F.metal, n: 0, heat: 0 }; on('pour', { m: F.metal, n }); } }
  else { const l = nextLoad(S); if (l) { S.ore[l.m] -= l.n * D.ORE_PER_INGOT; S.furnace = { metal: l.m, n: l.n, heat: 0 }; on('load', l); } }
  const J = S.forging;
  if (J) { const was = plusNow(J); J.t += dt; const now = plusNow(J); if (now > was) on('plus', { n: now }); if (J.t >= J.dur) { S.forging = null; S.gift = { slot: J.slot, tier: J.tier, q: J.q, plus: J.plus, mix: J.mix }; S.crafted++; on('done', S.gift); } }
  else if (!S.gift) { const p = plan(S); if (p && canCraft(S, p)) { const r = D.recipe(S, p.slot, p.tier); S.ingot[r.metal] -= r.ingot; for (const [m, n] of partsOf(S, p.slot, p.tier)) S.parts[m.id] -= n; S.forging = newJob(S, p.slot, p.tier, rnd); on('start', S.forging); } }
}
/** 용사가 대장간에서 장비를 받아 갑니다. 돌려주는 값은 주사위의 수 */
export function takeGift(S) { const g = S.gift; if (!g) return 0; const n = diceFor(S, g); S.gift = null; if (D.worth(S, g.slot, g) > D.worth(S, g.slot, S.gear[g.slot])) S.gear[g.slot] = { tier: g.tier, q: g.q, plus: g.plus ?? 0, mix: g.mix ?? null }; S.dice += n; return n; }
