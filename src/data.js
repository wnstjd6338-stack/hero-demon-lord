// 게임 데이터: 숫자를 바꾸면 밸런스가 바뀝니다. 검증은 tools/balance.mjs
import { RISE, stats, NODES, REFUND } from './skills.js';
import { MIX, MIX_COST } from './mix.js';
import { newJob, wheel0 } from './smith.js';
export * from './skills.js';
export { MIX, MIX_COST };
export * from './village.js';
export * from './smith.js';
export const MINES = [
  { ore: '구리', place: '얕은 구리 광산' }, { ore: '철', place: '붉은 철 광산' }, { ore: '은', place: '달빛 은 광산' },
  { ore: '미스릴', place: '푸른 미스릴 갱도' }, { ore: '아다만트', place: '심층 아다만트 갱도' }, { ore: '오리하르콘', place: '별의 오리하르콘 광맥' },
];
/** 한 세트(검, 투구, 갑옷, 부적)를 모두 갖췄을 때의 전투력 */
export const SET_POWER = [40, 320, 3200, 45000, 900000, 25000000, 1000000000];

export const SLOTS = [
  { id: 'sword', name: '검', share: 0.4, ingot: 11, parts: (n) => ({ b: 5 + 7 * n }) },
  { id: 'helm', name: '투구', share: 0.2, ingot: 10, parts: (n) => ({ a: 6 + 7 * n }) },
  { id: 'armor', name: '갑옷', share: 0.25, ingot: 15, parts: (n) => ({ a: 5 + 7 * n, b: 4 + 5 * n }) },
  { id: 'charm', name: '부적', share: 0.15, ingot: 8, parts: (n) => ({ a: 4 + 5 * n, b: 4 + 5 * n }) },
];
export const QUALITY = [
  { name: '일반', mul: 1, from: 0 }, { name: '고급', mul: 1.15, from: 0.5 }, { name: '희귀', mul: 1.35, from: 0.72 },
  { name: '걸작', mul: 1.6, from: 0.88 }, { name: '신화', mul: 2, from: 0.97 },
];
export const REGIONS = [
  { name: '바람 초원' }, { name: '속삭이는 숲' }, { name: '잊힌 묘지' }, { name: '용암 협곡' }, { name: '서리 봉우리' }, { name: '마왕성 외곽' }, { name: '마왕의 옥좌' },
];
/** region: 1부터. need: 토벌에 필요한 전투력 */
export const MONSTERS = [
  { id: 'slime', name: '슬라임', region: 1, side: 'a', need: 0, part: '슬라임 점액' },
  { id: 'rabbit', name: '뿔토끼', region: 1, side: 'b', need: 22, part: '토끼 가죽' },
  { id: 'goblin', name: '고블린', region: 2, side: 'a', need: 190, part: '고블린 귀걸이' },
  { id: 'spider', name: '숲거미', region: 2, side: 'b', need: 310, part: '거미 비단' },
  { id: 'bat', name: '묘지박쥐', region: 3, side: 'a', need: 2300, part: '박쥐 날개막' },
  { id: 'skeleton', name: '해골 병사', region: 3, side: 'b', need: 3800, part: '저주받은 뼈' },
  { id: 'hound', name: '지옥견', region: 4, side: 'a', need: 33000, part: '불타는 송곳니' },
  { id: 'golem', name: '용암 골렘', region: 4, side: 'b', need: 55000, part: '용암 핵' },
  { id: 'wisp', name: '서리 정령', region: 5, side: 'a', need: 700000, part: '얼음 결정' },
  { id: 'yeti', name: '설인', region: 5, side: 'b', need: 1000000, part: '설인 털가죽' },
  { id: 'knight', name: '흑기사', region: 6, side: 'a', need: 20000000, part: '어둠의 갑주 조각' },
  { id: 'wyvern', name: '와이번', region: 6, side: 'b', need: 35000000, part: '와이번 역린' },
  { id: 'demon', name: '마왕', region: 7, side: 'boss', need: 900000000, part: '마왕의 뿔' },
];
/** 탑의 파수꾼: 10층마다 하나. 지역 몬스터의 색을 바꾸고 왕관을 씌웁니다. hue는 몸 색(도), aura는 기운의 색 */
export const GUARDS = [
  { id: 'n1', base: 'slime', hue: 44, aura: 0xffc84a }, { id: 'n2', base: 'goblin', hue: 2, aura: 0xff5a3c }, { id: 'n3', base: 'skeleton', hue: 276, aura: 0xb060e0 },
  { id: 'n4', base: 'golem', hue: 205, aura: 0x4aa8ff }, { id: 'n5', base: 'yeti', hue: 345, aura: 0xff5a7c }, { id: 'n6', base: 'wyvern', hue: 0, aura: 0xff3030 },
].map((g, i) => ({ ...g, region: i + 1, side: 'guard' }));
export const MON = Object.fromEntries([...MONSTERS, ...GUARDS].map((m) => [m.id, m]));
export const monOf = (region, side) => MONSTERS.find((m) => m.region === region && m.side === side);

// ---- 마왕의 탑: 들여보내면 막힐 때까지 오릅니다. 층마다 1.2배씩 강해집니다 ----
export const TOWER_TOP = 100;
export const floorNeed = (n) => 8 * Math.pow(1.2045, n - 1);
/** n층의 몬스터. 10층마다 파수꾼 */
export function floorMon(n) {
  const region = 1 + Math.floor(Math.floor((n - 1) / 10) * 0.6), boss = n % 10 === 0, m = boss ? GUARDS[region - 1] : monOf(region, n % 2 ? 'a' : 'b');
  return { ...m, name: boss ? `${n}층의 파수꾼` : m.name, need: floorNeed(n), floor: n };
}
/** n층을 처음 깼을 때의 신성석 */
export const floorStone = (S, n) => Math.round(0.35 * Math.pow(1.085, n - 1) * (n % 10 ? 1 : 6) * (1 + stats(S).stone) * (1 + stats(S).bounty));
export const canClimb = (S) => S.tower < TOWER_TOP && power(S) >= floorNeed(S.tower + 1);

// ---- 천벌 채굴: 땅을 부숴 광석을 얻습니다. 단단함은 폭발적으로 커지고, 천벌의 위력(skills.js)은 그보다 더 크게 자랍니다 ----
export const ORE_PER_INGOT = 20, LEFT = 0.32;             // 주괴 하나에 드는 광석, 
/** 처음 몇 지층은 얇아 금방 무너집니다 */
export const crust = (S) => [0.3, 0.45, 0.6, 0.8][S.layer - 1] ?? 1;
export const rankOf = (S) => stats(S).pick;
export const divinity = (S) => Math.round(5 * stats(S).dmg);
// 광석별 [단단함, 알갱이 하나의 광석]
const ORES = [[16, 0.4], [110, 0.2], [2000, 0.065], [280000, 0.04], [30000000, 0.026], [80000000000, 0.09]];
/** 알갱이 하나의 신성석: 지금 연 광석까지의 단계마다 */
const STONE = [0.018, 0.013, 0.0085, 0.011, 0.0085, 0.008];
/** 칸의 단단함: 흙은 지금 가장 귀한 광석의 1/4, 돌은 그만큼, 광석은 제 단단함의 절반 남짓 */
export const hardOf = (S, k) => { const t = (k & 15) - 3; return t >= 0 ? ORES[t][0] * 0.55 : ORES[S.mineOpen - 1][0] * (k === 1 ? 0.25 : 0.7); };
/** 부수는 데 필요한 횟수 (창에 보여 줍니다) */
export const hitsOf = (S, k) => Math.max(1, Math.ceil(hardOf(S, k) / divinity(S)));
/** 천벌이 닿는 반지름: 흙보다 강할수록 조금씩 더 넓어집니다 */
export const reach = (S) => (2.6 + stats(S).reach) * (1 + 0.06 * Math.min(9, Math.max(0, Math.log2(divinity(S) / hardOf(S, 1)))));
export const AIM_SPEED = 95;                             // 조준점이 1초에 움직이는 도트
export const strikeEvery = (S) => 0.42 * (1 - stats(S).quick);
export const oreAt = (S, rnd = Math.random) => { const o = oreOdds(S.mineOpen); let x = rnd(); for (let i = o.length - 1; i > 0; i--) if ((x -= o[i]) < 0) return i; return 0; };
export const dwarfCount = (S) => stats(S).dwarf;
export const dwarfEvery = (S) => (stats(S).dig ? 0.32 : 0.65);
export const dwarfReach = (S) => 3.2 + stats(S).dig * 1.8 + reach(S) * 0.12;
export const dwarfForce = () => 0.7;
/** 드워프가 1초에 캐는 광석 알갱이 (자리를 비운 동안의 어림) */
export const dwarfRate = (S) => dwarfCount(S) * 1.2 * (stats(S).dig ? 3 : 1) * Math.min(1, divinity(S) * 0.7 / hardOf(S, 1));
/** 블랙홀은 지층을 삼킬수록 자랍니다: 단계마다 광석과 신성석을 10% 더 얻습니다 */
export const HOLE_AT = [3, 10, 25, 50, 90, 150, 250, 400, 600, 800], holeLevel = (S) => HOLE_AT.filter((n) => S.layer > n).length;
/** 알갱이 n개를 블랙홀이 삼킨 보상. 쓸 일이 줄어든 예전 광석은 갈수록 적게 나옵니다 */
export function pieceLoot(S, t, gold, rnd = Math.random, n = 1) {
  const s = stats(S), k = (gold ? 5 : 1) * n * (1 + 0.1 * holeLevel(S)), a = ORES[t][1] * 0.6 ** Math.max(0, S.mineOpen - 1 - t) * (1 + s.ore) * k, g = STONE[S.mineOpen - 1] * (1 + s.stone) * k; return { ore: Math.floor(a) + (rnd() < a % 1 ? 1 : 0), stone: Math.floor(g) + (rnd() < g % 1 ? 1 : 0) };
}
// 다음 광석은 능력 나무에서 신성석으로 엽니다
/** 열어 둔 광석의 가짓수: 구리에 능력(vein1~5)으로 연 만큼 */
export const veins = (S) => { let n = 1; while (S.tree[`vein${n}`]) n++; return n; };
/** 광석이 나올 확률: 새로 연 광석이 절반을 넘고, 예전 광석도 조금씩 나옵니다 */
export function oreOdds(open) {
  const top = open - 1; if (!top) return [1, 0, 0, 0, 0, 0];
  const best = 0.6, low = 0.06 * Math.max(0, top - 1); return MINES.map((_, i) => (i > top ? 0 : i === top ? best : i === top - 1 ? 1 - best - low : 0.06));
}



// ---- 제작의 재료 ----
export const recipe = (S, slot, tier) => {
  const s = SLOTS.find((x) => x.id === slot), t = stats(S), cut = (o) => Object.fromEntries(Object.entries(o).map(([k, n]) => [k, Math.ceil(n * (1 - t.savePart))])), ing = (n) => Math.ceil(n * (1 - t.save));
  if (tier === 6) return { ingot: ing(12000), metal: 5, parts: cut({ a: 100, b: 100 }) };
  return { ingot: ing(Math.round(s.ingot * (1 + 2.4 * tier + 3.4 * tier * tier * Math.max(1, 2 ** (tier - 2))))), metal: tier, parts: tier ? cut(s.parts(tier)) : {} };
};
const ITEM_NAMES = { sword: '검', helm: '투구', armor: '갑옷', charm: '부적' };
export const itemName = (slot, tier) => (tier === 6 ? '여명의 성검' : `${MINES[tier].ore} ${ITEM_NAMES[slot]}`);
export const itemPower = (slot, tier, q) => SET_POWER[tier] * SLOTS.find((x) => x.id === slot).share * QUALITY[q].mul;

/** 강화: +n에서 한 단계 더 오르지 못하고 멈출 확률. 단계마다 전투력 +10% */
export const RISK = [0, 0.05, 0.12, 0.21, 0.32, 0.44, 0.56, 0.67, 0.77, 0.85], PLUS = 0.1;
export const failRisk = (plus) => RISK[plus] ?? 1;
export const fullName = (g) => `${g.mix ? `${MIX[g.mix].name} ` : ''}${itemName(g.slot, g.tier)}${g.plus ? ` +${g.plus}` : ''}`;

// ---- 용사 ----
/** 장비 하나가 용사에게 주는 전투력: 능력으로 받은 장비의 축복까지 */
export const gearPower = (S, slot, tier, q, plus = 0) => { const t = stats(S); return itemPower(slot, tier, q) * (1 + PLUS * plus) * (1 + t[`b_${slot}`]) * (1 + t.b_all); };
export const worth = (S, slot, g) => (g ? gearPower(S, slot, g.tier, g.q, g.plus) : 0);
export const power = (S) => {
  let p = 10;                                            // 용사는 장비로만 강해집니다
  for (const s of SLOTS) { const g = S.gear[s.id]; p += worth(S, s.id, g); }
  return p * (1 + stats(S).might);
};
export const monHp = (m) => Math.max(12, m.need) * (m.side === 'boss' ? 60 : m.side === 'guard' ? 38 : 11);

export const fresh = () => ({
  v: 1, unit: 3, tree: {}, layer: 1, mineOpen: 1, stone: 0, fine: 2, tower: 0, built: 0,
  ore: [0, 0, 0, 0, 0, 0], ingot: [0, 0, 0, 0, 0, 0], parts: {},
  gear: { sword: null, helm: null, armor: null, charm: null }, gift: null,
  furnace: { metal: 0, n: 0, heat: 0 }, pile: { ore: [0, 0, 0, 0, 0, 0], stone: 0 }, pour: null, wheel: wheel0(), dice: 0, spins: 0,
  forging: null, tab: 'mine', ended: false, hunt: null, asks: [], kills: {}, total: 0, won: false, crafted: 0, play: 0, seen: 0, sound: true, at: 0,
});

/** 저장된 기록을 지금 규칙에 맞춥니다. 예전 강화에 쓴 재화와 신앙은 신성석으로 돌려줍니다 */
export function restore(o) {
  const S = fresh(), { load, autoLoad, fever, tossed, mine, named, up, pick, dead, mlv, mxp, target, faith, lv, xp, ...rest } = o; void load, autoLoad, mlv, mxp, fever, tossed, mine, named, dead, target, lv, xp; Object.assign(S, rest, { gear: { ...S.gear, ...o.gear }, tree: Object.fromEntries(Object.entries(o.tree ?? {}).map(([id, v]) => [{ faith1: 'train1', faith2: 'road1' }[id] ?? id, v]).filter(([id]) => NODES.some((n) => n.id === id))) });
  const unit = o.unit === 3 ? 1 : 1 / Math.max(1, 0.8 * (16.2 / RISE) ** (veins(S) - 1)); S.unit = 3; if (unit < 1) { S.stone = Math.round(S.stone * unit); if (S.pile) S.pile = { ...S.pile, stone: Math.round(S.pile.stone * unit) }; if (S.pour) S.pour = { ...S.pour, stone: Math.round(S.pour.stone * unit) }; }   // 신성석의 단위를 낮췄습니다: 살 수 있는 만큼은 그대로
  if (o.tree?.fmore) S.stone += 9400;                    // 없앤 능력(끝나지 않는 축제)의 값을 돌려줍니다
  let back = 0; for (const id of Object.keys(o.tree ?? {})) back += REFUND[id] ?? 0; if (back) { S.stone += back; S.refund = { stone: back, make: true, self: !!o.tree.self1 && back === REFUND.self1 }; }   // 캐는 방식이 바뀌며 없앤 능력
  if ((o.fine ?? 0) < 2) { const k = o.fine ? 4 : 10; S.ore = S.ore.map((n) => n * k); S.fine = 2; }   // 광석이 알갱이로 잘아졌습니다
  if (S.tree.loader) S.tree.sift = 1;                     // 예전 광석 수레를 가진 기록은 새 수레도 그대로 씁니다
  const open = Math.max(o.mineOpen ?? 1, [1, 6, 11, 16, 21, 26].filter((x) => (o.mlv ?? 1) >= x).length); for (let k = 1; k < open; k++) S.tree[`vein${k}`] = 1;   // 채굴 레벨로 열었던 광석은 그대로 열어 둡니다
  S.mineOpen = veins(S);
  let st = 0, fa = faith ?? 0;
  if (up || pick) {
    const OLD = { eye: [6, 1.9], calm: [8, 2], spirit: [30, 2.3], furnace: [10, 1.9], bellows: [18, 2.1], loader: [60, 1], pour: [90, 1], hammer: [40, 3], sense: [24, 2.2], grace: [14, 2], luck: [20, 2.2] };
    for (let l = 1; l < (pick ?? 1); l++) st += Math.ceil(6 * Math.pow(1.285, l - 1)); for (const [k, n] of Object.entries(up ?? {})) for (let l = 0; l < n; l++) fa += Math.ceil(OLD[k][0] * Math.pow(OLD[k][1], l));
    S.furnace = { ...S.furnace, heat: 0 };
  }
  if (st || fa) { const sum = Math.round((st + fa * (1 + S.mineOpen)) / (5.4 / RISE) ** (S.mineOpen - 1)); S.stone += sum; S.refund = { stone: sum, old: !!(up || pick) }; }   // 신앙은 신성석으로 바꿔 드립니다
  if (S.pour) { const p = S.pour; S.pour = null; p.ore.forEach((n, i) => { S.ore[i] += n; }); S.stone += p.stone; }   // 룰렛이 도는 사이에 닫은 기록
  if (S.tab === 'smelt' || S.tab === 'craft') S.tab = 'forge';
  if (!o.wheel && (o.crafted || o.at)) { S.dice = Math.min(40, o.crafted ?? 0); S.news = S.dice; }   // 대장장이가 오기 전의 기록: 만든 장비만큼 주사위
  if (S.forging && !S.forging.dur) S.forging = newJob(S, S.forging.slot, S.forging.tier); if (S.furnace.heat > 1) S.furnace.heat = 0;
  const gone = (h) => !MON[h.id] || MON[h.id].side === 'guard'; S.asks = S.asks.filter((h) => !gone(h)); if (S.hunt && gone(S.hunt)) S.hunt = null;   // 없앤 네임드 토벌
  return S;
}

export const fmt = (n) => {
  if (n < 10000) return Math.floor(n).toLocaleString('ko-KR');
  if (n < 1e8) return `${(n / 1e4).toFixed(n < 1e5 ? 1 : 0)}만`;
  if (n < 1e12) return `${(n / 1e8).toFixed(n < 1e10 ? 1 : 0)}억`;
  return `${(n / 1e12).toFixed(n < 1e14 ? 1 : 0)}조`;
};
