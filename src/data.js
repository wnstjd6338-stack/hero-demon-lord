// 게임 데이터: 숫자를 바꾸면 밸런스가 바뀝니다. 검증은 tools/balance.mjs
import { stats, NODES, REFUND } from './skills.js';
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
export const floorStone = (S, n) => Math.round(1.2 * Math.pow(1.13, n - 1) * (n % 10 ? 1 : 6) * (1 + stats(S).stone) * (1 + stats(S).bounty));
export const canClimb = (S) => S.tower < TOWER_TOP && power(S) >= floorNeed(S.tower + 1);

// ---- 창조: 조각은 늘 다섯에 넷이 조약돌입니다. 젓가락에 닿은 조약돌이 광휘만큼의 확률로 광석이 됩니다 ----
export const ORE_PER_INGOT = 5;
export const rankOf = (S) => stats(S).pick;
export const divinity = (S) => Math.round(5 * stats(S).dmg);
// 광석별 [변하기 어려운 정도, 광석, 신성석]. 어려움은 폭발적으로 크고, 광휘(skills.js)의 배수는 그보다 더 크게 자랍니다
const ORES = [[28, 1, 0.2], [130, 1, 0.22], [1300, 1.1, 0.34], [70000, 1.2, 0.56], [12000000, 1.4, 2], [30000000000, 1.6, 2.6]];
/** 조각이 처음부터 광석일 확률. 능력으로 바뀌지 않습니다 */
export const RAW = 0.2;
/** 젓가락에 닿은 조약돌이 광석으로 변할 확률: 품은 광석(t)마다, 그리고 지금 레벨의 평균 */
export const turnOf = (S, t) => (stats(S).pure ? 1 : divinity(S) / (divinity(S) + ORES[t][0]));
export const turnNow = (S) => oreOdds(S.mlv).reduce((a, o, i) => a + o * turnOf(S, i), 0);
/** 모두 젓가락으로 갈랐을 때 조각이 광석이 되는 비율, 광석마다 */
export const oreNow = (S) => oreOdds(S.mlv).map((o, i) => o * (RAW + (1 - RAW) * turnOf(S, i)));
export const oreShare = (S) => oreNow(S).reduce((a, b) => a + b, 0);
/** 새로 빚은 조각. m이 -1이면 조약돌이고, o는 변하면 될 광석 */
export function nextPiece(S, rnd = Math.random) {
  const odds = oreOdds(S.mlv); let x = rnd(), o = 0; for (let i = odds.length - 1; i > 0; i--) if ((x -= odds[i]) < 0) { o = i; break; }
  return { m: rnd() < RAW ? o : -1, o, gold: rnd() < stats(S).gold };
}
export const perMake = (S) => 12 + stats(S).many;
export const roomMax = (S) => 45 + stats(S).pile;
export const makeEvery = (S) => 1.3 * (1 - stats(S).quick);
/** 튕긴 젓가락 한 짝이 돌아오는 시간(초) */
export const chopEvery = (S) => (stats(S).chopFast ? 0.15 : 0.32);
export const chopMany = (S) => 1 + stats(S).chopMany;
export const spiritEvery = (S) => [1, 0.5, 0.17][Math.round(stats(S).haste / 0.4)];
export const spiritMany = (S) => 1 + stats(S).carry;
/** 조각 하나를 주머니에 넣은 보상. 새 광석이 열릴수록 예전 광석은 더 크게 나옵니다 */
export function pieceLoot(S, t, gold, rnd = Math.random) {
  const s = stats(S), k = gold ? 5 : 1, n = ORES[t][1] * (1 + 0.8 * Math.max(0, S.mineOpen - 1 - t)) * (1 + s.ore) * k, g = ORES[t][2] * (1 + s.stone) * k; return { ore: Math.floor(n) + (rnd() < n % 1 ? 1 : 0), stone: Math.floor(g) + (rnd() < g % 1 ? 1 : 0) };
}
/** 블랙홀이 삼킨 조약돌이 돌려주는 신성석 */
export const pressStone = (S, rnd = Math.random) => { if (!stats(S).press) return 0; const g = ORES[S.mineOpen - 1][2] * 0.25 * (1 + stats(S).stone); return Math.floor(g) + (rnd() < g % 1 ? 1 : 0); };
// 광석을 담을 때마다 창조 경험치가 차고, 레벨이 오르면 빚을 수 있는 광석이 달라집니다
export const OPEN_AT = [1, 6, 11, 16, 21, 26], MINE_MAX = 30;            // 새 광석이 나오기 시작하는 레벨
export const oreOpen = (lv) => OPEN_AT.filter((x) => lv >= x).length;
export const mineXp = (lv) => Math.round(29 * Math.pow(1.462, lv - 1));    // 다음 레벨까지의 경험치
/** 광석이 나올 확률: 가장 좋은 광석은 레벨마다 늘고, 예전 광석도 조금씩 나옵니다 */
export function oreOdds(lv) {
  const top = oreOpen(lv) - 1; if (!top) return [1, 0, 0, 0, 0, 0];
  const best = 0.3 + 0.12 * Math.min(4, lv - OPEN_AT[top]), low = 0.06 * Math.max(0, top - 1); return MINES.map((_, i) => (i > top ? 0 : i === top ? best : i === top - 1 ? 1 - best - low : 0.06));
}
export const oreXp = (t, gold) => 2 ** t * (gold ? 3 : 1);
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
  if (tier === 6) return { ingot: ing(12000), metal: 5, parts: cut({ a: 100, b: 100 }) };
  return { ingot: ing(Math.round(s.ingot * (1 + 2.4 * tier + 3.4 * tier * tier))), metal: tier, parts: tier ? cut(s.parts(tier)) : {} };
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
export const monHp = (m) => Math.max(12, m.need) * (m.side === 'boss' ? 60 : m.side === 'guard' ? 38 : 11);

export const fresh = () => ({
  v: 1, tree: {}, tossed: 0, mineOpen: 1, mlv: 1, mxp: 0, stone: 0, fine: 1, tower: 0, built: 0,
  ore: [0, 0, 0, 0, 0, 0], ingot: [0, 0, 0, 0, 0, 0], parts: {},
  gear: { sword: null, helm: null, armor: null, charm: null }, gift: null,
  furnace: { metal: 0, n: 0, heat: 0 }, load: 0,
  forging: null, autoLoad: true, tab: 'mine', ended: false, hunt: null, asks: [], kills: {}, total: 0, won: false, crafted: 0, play: 0, seen: 0, sound: true, at: 0,
});

/** 저장된 기록을 지금 규칙에 맞춥니다. 예전 강화에 쓴 재화와 신앙은 신성석으로 돌려줍니다 */
export function restore(o) {
  const S = fresh(), { fever, mine, named, up, pick, dead, target, faith, lv, xp, ...rest } = o; void fever, mine, named, dead, target, lv, xp; Object.assign(S, rest, { gear: { ...S.gear, ...o.gear }, tree: Object.fromEntries(Object.entries(o.tree ?? {}).map(([id, v]) => [{ faith1: 'train1', faith2: 'road1' }[id] ?? id, v]).filter(([id]) => NODES.some((n) => n.id === id))) });
  if (o.tree?.fmore) S.stone += 49000;                    // 없앤 능력(끝나지 않는 축제)의 값을 돌려줍니다
  let back = 0; for (const id of Object.keys(o.tree ?? {})) back += REFUND[id] ?? 0; if (back) { S.stone += back; S.refund = { stone: back, make: true }; }   // 채광이 창조로 바뀌며 없앤 능력
  if (!o.fine) { S.fine = 1; S.ore = S.ore.map((n) => Math.round(n * 2.5)); }   // 조각이 잘아져 주괴 하나에 드는 광석이 4배가 됐습니다
  if (S.tree.loader) S.tree.sift = 1;                     // 예전 광석 수레를 가진 기록은 새 수레도 그대로 씁니다
  if (!o.mlv) S.mlv = OPEN_AT[S.mineOpen - 1];            // 광산을 하나씩 열던 기록은 그만큼의 레벨로
  S.mineOpen = oreOpen(S.mlv);
  let st = 0, fa = faith ?? 0;
  if (up || pick) {
    const OLD = { eye: [6, 1.9], calm: [8, 2], spirit: [30, 2.3], furnace: [10, 1.9], bellows: [18, 2.1], loader: [60, 1], pour: [90, 1], hammer: [40, 3], sense: [24, 2.2], grace: [14, 2], luck: [20, 2.2] };
    for (let l = 1; l < (pick ?? 1); l++) st += Math.ceil(6 * Math.pow(1.285, l - 1)); for (const [k, n] of Object.entries(up ?? {})) for (let l = 0; l < n; l++) fa += Math.ceil(OLD[k][0] * Math.pow(OLD[k][1], l));
    S.furnace = { ...S.furnace, heat: 0 };
  }
  if (st || fa) { const sum = Math.round(st + fa * (1 + S.mineOpen)); S.stone += sum; S.refund = { stone: sum, old: !!(up || pick) }; }   // 신앙은 신성석으로 바꿔 드립니다
  if (S.forging && !S.forging.hits) S.forging = { slot: S.forging.slot, tier: S.forging.tier, hits: [], heat: 1, n: strikes(S) };   // 예전 방식으로 만들던 장비는 처음부터
  const gone = (h) => !MON[h.id] || MON[h.id].side === 'guard'; S.asks = S.asks.filter((h) => !gone(h)); if (S.hunt && gone(S.hunt)) S.hunt = null;   // 없앤 네임드 토벌
  return S;
}

export const fmt = (n) => {
  if (n < 10000) return Math.floor(n).toLocaleString('ko-KR');
  if (n < 1e8) return `${(n / 1e4).toFixed(n < 1e5 ? 1 : 0)}만`;
  if (n < 1e12) return `${(n / 1e8).toFixed(n < 1e10 ? 1 : 0)}억`;
  return `${(n / 1e12).toFixed(n < 1e14 ? 1 : 0)}조`;
};
