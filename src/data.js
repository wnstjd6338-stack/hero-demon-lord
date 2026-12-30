// 게임 데이터: 숫자를 바꾸면 밸런스가 바뀝니다. 검증은 tools/balance.mjs
import { stats, NODES } from './skills.js';
import { MIX, MIX_COST } from './mix.js';
export * from './skills.js';
export { MIX, MIX_COST };
export * from './village.js';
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
/** 네임드: 지역마다 하나. 신성석을 덩어리로 주고, 시간이 지나면 다시 나타납니다. hue는 몸 색(도), aura는 기운의 색 */
export const NAMED = [
  { id: 'n1', base: 'slime', name: '슬라임 왕 몰캉', region: 1, side: 'named', need: 58, stone: 170, hue: 44, aura: 0xffc84a },
  { id: 'n2', base: 'goblin', name: '고블린 두목 가르크', region: 2, side: 'named', need: 500, stone: 760, hue: 2, aura: 0xff5a3c },
  { id: 'n3', base: 'skeleton', name: '백골 기사 모르간', region: 3, side: 'named', need: 5100, stone: 3400, hue: 276, aura: 0xb060e0 },
  { id: 'n4', base: 'golem', name: '푸른 불의 이그니스', region: 4, side: 'named', need: 74000, stone: 15000, hue: 205, aura: 0x4aa8ff },
  { id: 'n5', base: 'yeti', name: '만년설의 왕 오르그', region: 5, side: 'named', need: 1800000, stone: 68000, hue: 345, aura: 0xff5a7c },
  { id: 'n6', base: 'wyvern', name: '핏빛 날개 자칸', region: 6, side: 'named', need: 54000000, stone: 300000, hue: 0, aura: 0xff3030 },
];
export const MON = Object.fromEntries([...MONSTERS, ...NAMED].map((m) => [m.id, m]));
export const RESPAWN = 180;
/** 다시 나타나기까지 남은 시간(초). 0이면 지금 있습니다 */
export const namedWait = (S, m) => Math.max(0, (S.named[m.id]?.at ?? 0) - S.play);
/** 네임드가 주는 신성석. 처음 잡으면 2.5배 */
export const bounty = (S, m) => Math.round(m.stone * 0.32 * (S.named[m.id]?.n ? 1 : 2.5) * (1 + stats(S).bounty) * (1 + stats(S).stone));
/** 지금 부탁하면 이길 수 있는 가장 강한 네임드 */
export const bestNamed = (S) => { const p = power(S); return NAMED.filter((m) => p >= m.need && !namedWait(S, m) && S.hunt?.id !== m.id && !S.asks.some((a) => a.id === m.id)).pop(); };
export const isBig = (id) => MON[id]?.side === 'boss' || MON[id]?.side === 'named';
export const monOf = (region, side) => MONSTERS.find((m) => m.region === region && m.side === side);

// ---- 마왕의 탑: 용사가 틈날 때마다 스스로 오릅니다. 층마다 1.2배씩 강해집니다 ----
export const TOWER_TOP = 100;
export const floorNeed = (n) => 8 * Math.pow(1.2045, n - 1);
/** n층의 몬스터. 10층마다 네임드 모습의 파수꾼 */
export function floorMon(n) {
  const region = 1 + Math.floor(Math.floor((n - 1) / 10) * 0.6), boss = n % 10 === 0, m = boss ? NAMED[region - 1] : monOf(region, n % 2 ? 'a' : 'b');
  return { ...m, name: boss ? `${n}층의 파수꾼` : m.name, need: floorNeed(n), floor: n };
}
/** n층을 처음 깼을 때의 신성석 */
export const floorStone = (S, n) => Math.round(1.6 * Math.pow(1.11, n - 1) * (n % 10 ? 1 : 6) * (1 + stats(S).stone));
export const canClimb = (S) => S.tower < TOWER_TOP && power(S) >= floorNeed(S.tower + 1);

// ---- 채광: 광석마다 체력이 있어 여러 번 내려쳐야 부서집니다 ----
export const ORE_PER_INGOT = 2;
export const pickTier = (S) => stats(S).pick;
export const pickPower = (S) => 5 * stats(S).dmg;
/** 채굴 막대의 길이 (1이 처음) */
export const barLen = (S) => 1 - stats(S).short;
// 광석별 [처음 나올 때의 체력, 광석 배수, 신성석, 레벨마다 단단해지는 배수]. 체력은 폭발적으로 크고, 곡괭이 능력(skills.js)의 배수는 그보다 더 크게 자랍니다
const ROCKS = [[95, 0.4, 3, 1.08], [850, 0.42, 10, 1.1], [7500, 0.5, 32, 1.15], [160000, 0.6, 90, 1.25], [30000000, 0.8, 260, 1.4], [10000000000, 1, 800, 1.6]];
/** 광석의 체력. 새 광석이 나온 뒤로도 다섯 레벨 동안 점점 단단해집니다 */
export const rockHp = (t, lv = OPEN_AT[t]) => Math.round(ROCKS[t][0] * Math.pow(ROCKS[t][3], Math.max(0, Math.min(5, lv - OPEN_AT[t]))));
// 피버타임: 맞힐 때마다 게이지(0~1)가 차고, 가득 차면 잠시 어디를 눌러도 완벽한 타격이 됩니다
export const feverGain = (S, perfect) => (1 + stats(S).fgain) * (perfect ? 1.5 + stats(S).fperf : 1) / 40;
export const feverMiss = (S) => (stats(S).keep ? 0 : 0.05);
export const feverTime = (S) => 5 + stats(S).flen;
/** 한 번 누른 타격: 내려치는 횟수만큼의 데미지 목록. count는 지금까지 맞힌 횟수 */
export function strikeOf(S, count, perfect, rnd = Math.random, fever = false) {
  const t = stats(S), crush = t.crush > 0 && count > 0 && count % 5 === 0, smash = perfect && !fever && rnd() < t.smash;
  const d = pickPower(S) * (perfect ? 2 + t.perfect : 1) * (fever ? 1 + t.fpow : 1);
  const n = rnd() < t.twin ? 2 + t.extra : 1;
  return { hits: Array.from({ length: n }, (_, i) => d * (i === 0 && crush ? t.crush : 1)), crush, smash };
}
export const spiritEvery = (S) => [3, 1.8, 0.6][Math.round(stats(S).haste / 0.4)];
export const spiritHit = (S) => pickPower(S) * 0.5 * stats(S).spiritMul;
/** 부순 광석의 보상. 갱도가 깊어질수록 예전 광석은 한 번에 더 많이 나옵니다 */
export const rockLoot = (S, t, gold, rnd = Math.random, fever = false) => { const s = stats(S), k = (gold ? 5 : 1) * (fever ? 1 + s.fore : 1), old = 1 + 1.2 * Math.max(0, S.mineOpen - 1 - t); return { ore: Math.round((7 + Math.floor(rnd() * 3)) * ROCKS[t][1] * old * (1 + s.ore) * k), stone: Math.round(ROCKS[t][2] * (1 + s.stone) * k) }; };
// 광산은 하나입니다. 캘 때마다 경험치가 차고, 레벨이 오르면 나오는 광석이 달라집니다
export const OPEN_AT = [1, 6, 11, 16, 21, 26], MINE_MAX = 30;            // 새 광석이 나오기 시작하는 레벨
export const oreOpen = (lv) => OPEN_AT.filter((x) => lv >= x).length;
export const mineXp = (lv) => Math.round(5 * Math.pow(1.2, lv - 1));    // 다음 레벨까지의 경험치
/** 광석이 나올 확률: 가장 좋은 광석은 레벨마다 늘고, 예전 광석도 조금씩 나옵니다 */
export function oreOdds(lv) {
  const top = oreOpen(lv) - 1; if (!top) return [1, 0, 0, 0, 0, 0];
  const best = 0.3 + 0.12 * Math.min(4, lv - OPEN_AT[top]), low = 0.06 * Math.max(0, top - 1); return MINES.map((_, i) => (i > top ? 0 : i === top ? best : i === top - 1 ? 1 - best - low : 0.06));
}
/** 이 광석이 나오려면 필요한 곡괭이 데미지: 너무 단단해 깰 수 없는 광석에 갇히지 않게 합니다 */
export const oreGrip = (S, t) => (t ? rockHp(t, S.mlv) / 100 : 0);
/** 지금 실제로 나올 확률. 아직 못 깨는 광석의 몫은 깰 수 있는 가장 좋은 광석이 가져갑니다 */
export function oreNow(S) {
  const o = oreOdds(S.mlv), p = pickPower(S); for (let i = o.length - 1; i > 0; i--) if (o[i] && p < oreGrip(S, i)) { o[i - 1] += o[i]; o[i] = 0; }
  return o;
}
export const nextOre = (S, rnd = Math.random) => { const o = oreNow(S); let x = rnd(); for (let i = o.length - 1; i > 0; i--) if ((x -= o[i]) < 0) return i; return 0; };
export const rockXp = (t, gold) => 2 ** t * (gold ? 3 : 1);
/** 경험치를 더하고 오른 레벨 수를 돌려줍니다 */
export function addXp(S, n) { const at = S.mlv; S.mxp += n; while (S.mlv < MINE_MAX && S.mxp >= mineXp(S.mlv)) S.mxp -= mineXp(S.mlv++); if (S.mlv >= MINE_MAX) S.mxp = 0; const open = oreOpen(S.mlv); if (open > S.mineOpen) S.load = open - 1; S.mineOpen = open; return S.mlv - at; }

// ---- 재련: 불길은 0에서 1까지. 풀무질 pumps()번이면 다 녹습니다 ----
export const furnaceCap = (S) => 6 + stats(S).room;
export const pumps = (S) => 10 - stats(S).pump;
export const warmth = (S) => (1 + stats(S).ember) / 45;                 // 가만히 두어도 초당 오르는 불길
export const autoPump = (S) => [0, 6, 1][stats(S).auto];                // 정령이 풀무질하는 간격(초), 0이면 없음
export const poured = (S, n, rnd = Math.random) => { const x = n * (1 + stats(S).yield); return Math.floor(x) + (rnd() < x % 1 ? 1 : 0); };
/** 수레가 다음에 넣을 광석과 개수. 고른 광석이 용광로의 절반만큼 있으면 그것부터, 아니면 가장 많이 남은 광석. */
export function autoLoad(S) {
  const cap = furnaceCap(S), can = (m) => Math.min(cap, Math.floor(S.ore[m] / ORE_PER_INGOT));
  let m = S.load, n = can(m); if (n < cap / 2) for (let k = 5; k >= 0; k--) if (can(k) > n) { m = k; n = can(k); }
  return n >= 1 ? { m, n } : null;
}

// ---- 제작 ----
/** 모양을 다 펴는 데 드는 망치질 */
export const strikes = (S) => [10, 8, 6, 5, 4][stats(S).hammer];
export const recipe = (S, slot, tier) => {
  const s = SLOTS.find((x) => x.id === slot), t = stats(S), cut = (o) => Object.fromEntries(Object.entries(o).map(([k, n]) => [k, Math.ceil(n * (1 - t.savePart))])), ing = (n) => Math.ceil(n * (1 - t.save));
  if (tier === 6) return { ingot: ing(480), metal: 5, parts: cut({ a: 100, b: 100 }) };
  return { ingot: ing(Math.round(s.ingot * (1 + 1.3 * tier + 0.3 * tier * tier))), metal: tier, parts: tier ? cut(s.parts(tier)) : {} };
};
const ITEM_NAMES = { sword: '검', helm: '투구', armor: '갑옷', charm: '부적' };
export const itemName = (slot, tier) => (tier === 6 ? '여명의 성검' : `${MINES[tier].ore} ${ITEM_NAMES[slot]}`);
export const itemPower = (slot, tier, q) => SET_POWER[tier] * SLOTS.find((x) => x.id === slot).share * QUALITY[q].mul;

/** 강화: +n에서 한 번 더 두드릴 때 실패할 확률. 실패하면 장비가 부서지고, 성공마다 전투력 +10% */
export const RISK = [0, 0.05, 0.12, 0.21, 0.32, 0.44, 0.56, 0.67, 0.77, 0.85], PLUS = 0.1;
export const failRisk = (plus) => RISK[plus] ?? 1;
export const fullName = (g) => `${g.mix ? `${MIX[g.mix].name} ` : ''}${itemName(g.slot, g.tier)}${g.plus ? ` +${g.plus}` : ''}`;

// ---- 용사 ----
/** 장비 하나가 용사에게 주는 전투력: 능력으로 받은 장비의 축복까지 */
export const gearPower = (S, slot, tier, q, plus = 0) => { const t = stats(S); return itemPower(slot, tier, q) * (1 + PLUS * plus) * (1 + t[`b_${slot}`]) * (1 + t.b_all); };
export const worth = (S, slot, g) => (g ? gearPower(S, slot, g.tier, g.q, g.plus) : 0);
/** 필요 없는 장비를 녹였을 때의 신성석: 그 등급 광석 몇 개 몫 */
export const meltValue = (S, g) => Math.round(12 * Math.pow(3.3, Math.min(5, g.tier)) * QUALITY[g.q].mul * (1 + stats(S).offer));
export const power = (S) => {
  let p = 10;                                            // 용사는 장비로만 강해집니다
  for (const s of SLOTS) { const g = S.gear[s.id]; p += worth(S, s.id, g); }
  return p * (1 + stats(S).might);
};
export const monHp = (m) => Math.max(12, m.need) * (m.side === 'boss' ? 60 : m.side === 'named' ? 38 : 11);

export const fresh = () => ({
  v: 1, tree: {}, mine: 0, mineOpen: 1, mlv: 1, mxp: 0, stone: 0, fever: 0, tower: 0, built: 0,
  ore: [0, 0, 0, 0, 0, 0], ingot: [0, 0, 0, 0, 0, 0], parts: {},
  gear: { sword: null, helm: null, armor: null, charm: null }, gift: null,
  furnace: { metal: 0, n: 0, heat: 0 }, load: 0,
  forging: null, autoLoad: true, tab: 'mine', ended: false, hunt: null, asks: [], kills: {}, named: {}, total: 0, won: false, crafted: 0, play: 0, seen: 0, sound: true, at: 0,
});

/** 저장된 기록을 지금 규칙에 맞춥니다. 예전 강화에 쓴 재화와 신앙은 신성석으로 돌려줍니다 */
export function restore(o) {
  const S = fresh(), { up, pick, dead, target, faith, lv, xp, ...rest } = o; void dead, target, lv, xp; Object.assign(S, rest, { gear: { ...S.gear, ...o.gear }, tree: Object.fromEntries(Object.entries(o.tree ?? {}).map(([id, v]) => [{ faith1: 'train1', faith2: 'road1' }[id] ?? id, v]).filter(([id]) => NODES.some((n) => n.id === id))) });
  if (o.tree?.fmore) S.stone += 49000;                    // 없앤 능력(끝나지 않는 축제)의 값을 돌려줍니다
  if (S.tree.loader) S.tree.sift = 1;                     // 예전 광석 수레를 가진 기록은 새 수레도 그대로 씁니다
  if (!o.mlv) S.mlv = OPEN_AT[S.mineOpen - 1];            // 광산을 하나씩 열던 기록은 그만큼의 레벨로
  S.mineOpen = oreOpen(S.mlv); S.mine = Math.min(S.mine, S.mineOpen - 1);
  let st = 0, fa = faith ?? 0;
  if (up || pick) {
    const OLD = { eye: [6, 1.9], calm: [8, 2], spirit: [30, 2.3], furnace: [10, 1.9], bellows: [18, 2.1], loader: [60, 1], pour: [90, 1], hammer: [40, 3], sense: [24, 2.2], grace: [14, 2], luck: [20, 2.2] };
    for (let l = 1; l < (pick ?? 1); l++) st += Math.ceil(6 * Math.pow(1.285, l - 1)); for (const [k, n] of Object.entries(up ?? {})) for (let l = 0; l < n; l++) fa += Math.ceil(OLD[k][0] * Math.pow(OLD[k][1], l));
    S.furnace = { ...S.furnace, heat: 0 };
  }
  if (st || fa) { const sum = Math.round(st + fa * (1 + S.mineOpen)); S.stone += sum; S.refund = { stone: sum, old: !!(up || pick) }; }   // 신앙은 신성석으로 바꿔 드립니다
  if (S.forging && !S.forging.hits) S.forging = { slot: S.forging.slot, tier: S.forging.tier, hits: [], heat: 1, n: strikes(S) };   // 예전 방식으로 만들던 장비는 처음부터
  if (S.hunt && !MON[S.hunt.id]) S.hunt = null;
  return S;
}

export const fmt = (n) => {
  if (n < 10000) return Math.floor(n).toLocaleString('ko-KR');
  if (n < 1e8) return `${(n / 1e4).toFixed(n < 1e5 ? 1 : 0)}만`;
  if (n < 1e12) return `${(n / 1e8).toFixed(n < 1e10 ? 1 : 0)}억`;
  return `${(n / 1e12).toFixed(n < 1e14 ? 1 : 0)}조`;
};
