// 게임 데이터: 숫자를 바꾸면 밸런스가 바뀝니다. 검증은 tools/balance.mjs
import { stats, NODE, NODES, PERK } from './skills.js';
import { wheel0 } from './roulette.js';
export * from './skills.js';
export * from './village.js';
export * from './roulette.js';
/** 한 세트(검, 투구, 갑옷, 부적)를 모두 갖췄을 때의 전투력 */
export const SET_POWER = [40, 320, 3200, 45000, 900000, 25000000, 1000000000];
export const SLOTS = [{ id: 'sword', name: '검', share: 0.4 }, { id: 'helm', name: '투구', share: 0.2 }, { id: 'armor', name: '갑옷', share: 0.25 }, { id: 'charm', name: '부적', share: 0.15 }];
export const REGIONS = [
  { name: '바람 초원' }, { name: '속삭이는 숲' }, { name: '잊힌 묘지' }, { name: '용암 협곡' }, { name: '서리 봉우리' }, { name: '마왕성 외곽' }, { name: '마왕의 옥좌' },
];
/** region: 1부터. need: 토벌에 필요한 전투력 */
export const MONSTERS = [
  { id: 'slime', name: '슬라임', region: 1, side: 'a', need: 0 },
  { id: 'rabbit', name: '뿔토끼', region: 1, side: 'b', need: 22 },
  { id: 'goblin', name: '고블린', region: 2, side: 'a', need: 120 },
  { id: 'spider', name: '숲거미', region: 2, side: 'b', need: 210 },
  { id: 'bat', name: '묘지박쥐', region: 3, side: 'a', need: 1300 },
  { id: 'skeleton', name: '해골 병사', region: 3, side: 'b', need: 2300 },
  { id: 'hound', name: '지옥견', region: 4, side: 'a', need: 18000 },
  { id: 'golem', name: '용암 골렘', region: 4, side: 'b', need: 32000 },
  { id: 'wisp', name: '서리 정령', region: 5, side: 'a', need: 350000 },
  { id: 'yeti', name: '설인', region: 5, side: 'b', need: 650000 },
  { id: 'knight', name: '흑기사', region: 6, side: 'a', need: 9000000 },
  { id: 'wyvern', name: '와이번', region: 6, side: 'b', need: 17000000 },
  { id: 'demon', name: '마왕', region: 7, side: 'boss', need: 400000000 },
];
/** 탑의 파수꾼: 10층마다 하나. 지역 몬스터의 색을 바꾸고 왕관을 씌웁니다. hue는 몸 색(도), aura는 기운의 색 */
export const GUARDS = [
  { id: 'n1', base: 'slime', hue: 44, aura: 0xffc84a }, { id: 'n2', base: 'goblin', hue: 2, aura: 0xff5a3c }, { id: 'n3', base: 'skeleton', hue: 276, aura: 0xb060e0 },
  { id: 'n4', base: 'golem', hue: 205, aura: 0x4aa8ff }, { id: 'n5', base: 'yeti', hue: 345, aura: 0xff5a7c }, { id: 'n6', base: 'wyvern', hue: 0, aura: 0xff3030 },
].map((g, i) => ({ ...g, region: i + 1, side: 'guard' }));
export const MON = Object.fromEntries([...MONSTERS, ...GUARDS].map((m) => [m.id, m]));
export const monOf = (region, side) => MONSTERS.find((m) => m.region === region && m.side === side);

// ---- 마왕의 탑: 들여보내면 막힐 때까지 오릅니다. 층마다 1.2배 가까이씩 강해집니다 ----
export const TOWER_TOP = 100;
export const floorNeed = (n) => 8 * Math.pow(1.196, n - 1);
/** n층의 몬스터. 10층마다 파수꾼 */
export function floorMon(n) {
  const region = 1 + Math.floor(Math.floor((n - 1) / 10) * 0.6), boss = n % 10 === 0, m = boss ? GUARDS[region - 1] : monOf(region, n % 2 ? 'a' : 'b');
  return { ...m, name: boss ? `${n}층의 파수꾼` : m.name, need: floorNeed(n), floor: n };
}
/** n층을 처음 깼을 때의 신성석 조각 */
export const floorStone = (S, n) => Math.round(1.2 * Math.pow(1.07, n - 1) * (n % 10 ? 1 : 6) * (1 + stats(S).bounty));
export const canClimb = (S) => S.tower < TOWER_TOP && power(S) >= floorNeed(S.tower + 1);

// ---- 신성석 바위: 부술 때마다 더 단단하고 알찬 바위가 솟습니다 ----
const HARD = 1.103, RICH = 1.039;
export const rockHp = (n) => 55 * HARD ** (n - 1);
/** 바위 하나에서 나오는 조각 */
export const rockStone = (S, n) => 1.9 * RICH ** (n - 1) * (1 + stats(S).stone);
/** 망치질 한 번의 힘 */
export const force = (S) => 5 * stats(S).force;
export const swingEvery = (S) => 1.35 * (1 - stats(S).quick);
/** 1초에 부수는 양의 어림 (자리를 비운 동안의 셈과 처음 바위 고르기) */
export const pace = (S) => { const s = stats(S); return force(S) / swingEvery(S) * (1 + s.crit * (1.5 + s.critMul) + s.crack * (4 + s.deep)) + (s.ultra ? force(S) * 6 * 2 ** s.ultra / 5 : 0); };

// ---- 용사: 장비로만 강해지고, 싸워서 신앙을 모읍니다 ----
export const itemPower = (slot, tier) => SET_POWER[tier] * SLOTS.find((x) => x.id === slot).share;
export const power = (S) => { let p = 10; for (const s of SLOTS) { const g = S.gear[s.id]; if (g) p += itemPower(s.id, g.tier); } return p * (1 + stats(S).might); };
/** 싸움의 화려함: 맨손 0, 구리 검 1, 성검 7 */
export const flair = (S) => (S.gear.sword ? S.gear.sword.tier + 1 : 0);
/** 장비가 용사에게 주는 것 */
export function heroStats(S) { const o = { crit: 0.12, critMul: 2, tempo: 0, faith: stats(S).faith }; for (const [slot, fx] of Object.entries(PERK)) { const n = (S.gear[slot]?.tier ?? -1) + 1; for (const [k, v] of Object.entries(fx)) o[k] += v * n; } o.critMul += flair(S) * 0.2; return o; }
export const monHp = (m) => Math.max(12, m.need) * (m.side === 'boss' ? 60 : m.side === 'guard' ? 38 : 11);
const HUNTS = MONSTERS.filter((m) => m.side !== 'boss');
/** 몬스터 하나를 잡아 얻는 신앙: 강할수록 많습니다. 탑에서는 그 층의 몬스터만큼 */
export const faithOf = (S, m) => (m.side === 'boss' ? 3000 : 0.42 * 1.31 ** Math.max(0, HUNTS.findIndex((h) => h.id === (m.base ?? m.id))) * (m.side === 'guard' ? 12 : 1)) * (1 + heroStats(S).faith);
/** 지금 잡을 수 있는 가장 강한 몬스터 */
export const prey = (S) => { const p = power(S); let b = HUNTS[0]; for (const m of HUNTS) if (p >= m.need * 1.15) b = m; return b; };
/** 1초에 잡는 몬스터 수의 어림 (자리를 비운 동안의 셈) */
export const KILLS = 0.6;
/** 화면 속 글꼴용 짧은 수: 숫자와 영문만 */
export const short = (n) => { if (n < 1000) return String(Math.floor(n)); const i = Math.min(5, Math.floor(Math.log10(n) / 3)), v = n / 1000 ** i; return (v < 10 ? v.toFixed(1) : Math.floor(v)) + ' KMBTQ'[i]; };
/** 새 장비를 맞출 때와 탑의 파수꾼을 이겼을 때의 주사위 */
export const diceFor = (tier) => (tier < 2 ? 1 : 2);

export const fresh = () => ({
  v: 1, unit: 4, tree: {}, faith: 0, stone: 0, heap: 0, pour: 0, rock: { n: 1, hp: rockHp(1) }, tower: 0, built: 0,
  gear: { sword: null, helm: null, armor: null, charm: null }, wheel: wheel0(), dice: 0, spins: 0,
  tab: 'mine', ended: false, kills: {}, total: 0, won: false, crafted: 0, play: 0, sound: true, at: 0,
});

/** 저장된 기록을 지금 규칙에 맞춥니다 */
export function restore(o) {
  if (o.unit === 4) { const S = Object.assign(fresh(), o); S.gear = { ...fresh().gear, ...o.gear }; S.tree = Object.fromEntries(Object.entries(S.tree).filter(([id]) => NODE[id])); for (const n of NODES) if (n.branch === 'gear' && (S.gear[n.fx.slot]?.tier ?? -1) >= n.fx.tier) S.tree[n.id] = 1; if (S.pour) { S.stone += S.pour; S.pour = 0; } if (!(S.rock?.n >= 1)) S.rock = fresh().rock; return S; }
  // 땅을 파서 광석을 캐던 기록: 장비, 탑, 마을, 룰렛, 신성석은 그대로 두고, 열었던 광맥만큼 징과 망치를 채워 드립니다
  const S = fresh(); for (const k of ['tower', 'built', 'dice', 'spins', 'total', 'won', 'ended', 'crafted', 'play', 'sound', 'at', 'wheel', 'kills']) if (o[k] !== undefined) S[k] = o[k];
  if (o.gift && !(o.gear?.[o.gift.slot]?.tier >= o.gift.tier)) o.gear = { ...o.gear, [o.gift.slot]: o.gift }; for (const s of SLOTS) if (o.gear?.[s.id]) S.gear[s.id] = { tier: o.gear[s.id].tier };
  let vein = 1; while (o.tree?.[`vein${vein}`]) vein++; vein = Math.max(vein, Math.min(6, o.mineOpen ?? 1), Math.min(6, 1 + Math.min(...SLOTS.map((s) => S.gear[s.id]?.tier ?? -1))));
  const unit = o.unit === 3 ? 1 : 1 / Math.max(1, 0.8 * 4.525 ** (vein - 1)); S.stone = Math.round(((o.stone ?? 0) + (o.pile?.stone ?? 0) + (o.pour?.stone ?? 0)) * unit);
  const gift = [0, 45, 200, 900, 4000, 13000][vein - 1]; for (const n of NODES) if (n.branch === 'gear' ? (S.gear[n.fx.slot]?.tier ?? -1) >= n.fx.tier : n.cost <= gift) S.tree[n.id] = 1;
  if (S.gear.sword?.tier === 6) for (const s of SLOTS) { if (!(S.gear[s.id].tier >= 5)) S.gear[s.id] = { tier: 5 }; for (let t = 0; t < 6; t++) S.tree[s.id + t] = 1; }
  S.rock = fresh().rock; { const want = pace(S) * 14; let n = 1; while (n < 400 && rockHp(n + 1) < want) n++; S.rock = { n, hp: rockHp(n) }; }
  if (['hero', 'bless'].includes(o.tab)) S.tab = o.tab; if (o.at || o.play) S.news = 1; return S;
}

export const fmt = (n) => {
  if (n < 10000) return Math.floor(n).toLocaleString('ko-KR');
  if (n < 1e8) return `${(n / 1e4).toFixed(n < 1e5 ? 1 : 0)}만`;
  if (n < 1e12) return `${(n / 1e8).toFixed(n < 1e10 ? 1 : 0)}억`;
  return `${(n / 1e12).toFixed(n < 1e14 ? 1 : 0)}조`;
};
