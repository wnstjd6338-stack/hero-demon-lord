// 게임 데이터: 숫자를 바꾸면 밸런스가 바뀝니다. 검증은 tools/balance.mjs
export const MINES = [
  { ore: '구리', place: '얕은 구리 광산' }, { ore: '철', place: '붉은 철 광산' }, { ore: '은', place: '달빛 은 광산' },
  { ore: '미스릴', place: '푸른 미스릴 갱도' }, { ore: '아다만트', place: '심층 아다만트 갱도' }, { ore: '오리하르콘', place: '별의 오리하르콘 광맥' },
];
/** 한 세트(검, 투구, 갑옷, 부적)를 모두 갖췄을 때의 전투력 */
export const SET_POWER = [40, 110, 300, 820, 2200, 6000, 16000];

export const SLOTS = [
  { id: 'sword', name: '검', share: 0.4, ingot: 6, parts: (n) => ({ b: 4 + 4 * n }) },
  { id: 'helm', name: '투구', share: 0.2, ingot: 5, parts: (n) => ({ a: 5 + 4 * n }) },
  { id: 'armor', name: '갑옷', share: 0.25, ingot: 8, parts: (n) => ({ a: 4 + 4 * n, b: 3 + 3 * n }) },
  { id: 'charm', name: '부적', share: 0.15, ingot: 4, parts: (n) => ({ a: 3 + 3 * n, b: 3 + 3 * n }) },
];
export const QUALITY = [
  { name: '일반', mul: 1, from: 0 }, { name: '고급', mul: 1.15, from: 0.45 }, { name: '희귀', mul: 1.35, from: 0.68 },
  { name: '걸작', mul: 1.6, from: 0.86 }, { name: '신화', mul: 2, from: 0.965 },
];
export const REGIONS = [
  { name: '바람 초원' }, { name: '속삭이는 숲' }, { name: '잊힌 묘지' }, { name: '용암 협곡' }, { name: '서리 봉우리' }, { name: '마왕성 외곽' }, { name: '마왕의 옥좌' },
];
/** region: 1부터. need: 토벌에 필요한 전투력 */
export const MONSTERS = [
  { id: 'slime', name: '슬라임', region: 1, side: 'a', need: 0, part: '슬라임 점액' },
  { id: 'rabbit', name: '뿔토끼', region: 1, side: 'b', need: 22, part: '뿔토끼 뿔' },
  { id: 'goblin', name: '고블린', region: 2, side: 'a', need: 66, part: '고블린 귀걸이' },
  { id: 'spider', name: '숲거미', region: 2, side: 'b', need: 108, part: '거미 비단' },
  { id: 'bat', name: '묘지박쥐', region: 3, side: 'a', need: 185, part: '박쥐 날개막' },
  { id: 'skeleton', name: '해골 병사', region: 3, side: 'b', need: 300, part: '저주받은 뼈' },
  { id: 'hound', name: '지옥견', region: 4, side: 'a', need: 510, part: '불타는 송곳니' },
  { id: 'golem', name: '용암 골렘', region: 4, side: 'b', need: 830, part: '용암 핵' },
  { id: 'wisp', name: '서리 정령', region: 5, side: 'a', need: 1400, part: '얼음 결정' },
  { id: 'yeti', name: '설인', region: 5, side: 'b', need: 2300, part: '설인 털가죽' },
  { id: 'knight', name: '흑기사', region: 6, side: 'a', need: 3900, part: '어둠의 갑주 조각' },
  { id: 'wyvern', name: '와이번', region: 6, side: 'b', need: 6500, part: '와이번 역린' },
  { id: 'demon', name: '마왕', region: 7, side: 'boss', need: 16000, part: '마왕의 왕관' },
];
export const MON = Object.fromEntries(MONSTERS.map((m) => [m.id, m]));
export const monOf = (region, side) => MONSTERS.find((m) => m.region === region && m.side === side);

export const UPGRADES = [
  { id: 'eye', group: '채광', name: '집중의 눈', desc: '채굴 막대의 붉은 구간이 넓어집니다', max: 8, base: 6, grow: 1.9, fx: (n) => `붉은 구간 +${n * 12}%` },
  { id: 'calm', group: '채광', name: '고요한 손', desc: '세로줄이 조금 더 천천히 움직입니다', max: 6, base: 8, grow: 2.0, fx: (n) => `속도 -${n * 6}%` },
  { id: 'spirit', group: '채광', name: '곡괭이 정령', desc: '정령이 곁에서 광석을 대신 두드립니다', max: 8, base: 30, grow: 2.3, fx: (n) => (n ? `${spiritEvery(n).toFixed(1)}초마다 약한 타격` : '정령 없음') },
  { id: 'furnace', group: '재련', name: '넓은 용광로', desc: '한 번에 녹이는 양이 늘어납니다', max: 8, base: 10, grow: 1.9, fx: (n) => `최대 ${furnaceCap(n)}주괴` },
  { id: 'bellows', group: '재련', name: '자동 풀무', desc: '풀무가 스스로 움직여 빨리 녹습니다', max: 6, base: 18, grow: 2.1, fx: (n) => `녹는 속도 ${1 + n * 1.5}배` },
  { id: 'loader', group: '재련', name: '광석 수레', desc: '비어 있는 용광로에 광석을 자동으로 넣습니다', max: 1, base: 60, grow: 1, fx: (n) => (n ? '자동 투입 작동' : '직접 투입') },
  { id: 'pour', group: '재련', name: '자동 거푸집', desc: '다 녹은 쇳물을 자동으로 부어 주괴로 만듭니다', max: 1, base: 90, grow: 1, fx: (n) => (n ? '자동 붓기 작동' : '직접 붓기') },
  { id: 'hammer', group: '제작', name: '무거운 망치', desc: '제작에 필요한 망치질 횟수가 줄어듭니다', max: 3, base: 40, grow: 3, fx: (n) => `망치질 ${strikes(n)}번` },
  { id: 'sense', group: '제작', name: '장인의 감각', desc: '망치질 판정이 너그러워집니다', max: 6, base: 24, grow: 2.2, fx: (n) => `판정 +${n * 12}%` },
  { id: 'grace', group: '용사', name: '여신의 가호', desc: '용사의 체력이 늘어납니다', max: 8, base: 14, grow: 2.0, fx: (n) => `체력 +${n * 8}%` },
  { id: 'luck', group: '용사', name: '전리품 주머니', desc: '부산물을 하나 더 얻을 확률이 오릅니다', max: 6, base: 20, grow: 2.2, fx: (n) => `추가 획득 ${15 + n * 12}%` },
];
export const UP = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const spiritEvery = (n) => 4.2 * Math.pow(0.84, n - 1);
export const furnaceCap = (n) => 4 + n * 3;
export const strikes = (n) => 6 - n;
export const upCost = (u, lv) => Math.ceil(u.base * Math.pow(u.grow, lv));

// ---- 채광 ----
export const ORE_PER_INGOT = 2;
export const pickPower = (lv) => 5 * Math.pow(1.22, lv - 1);
export const pickCost = (lv) => Math.ceil(6 * Math.pow(1.285, lv - 1));
export const rockHp = (t) => Math.round(20 * Math.pow(3.25, t));
export const rockStone = (t) => Math.round(2 * Math.pow(3.3, t));
export const rockOre = (t, r) => 2 + (r < 0.5 ? 1 : 0);
export const mineNeed = (t) => ({ pick: 1 + 6 * t, ore: 14 + 10 * t });   // t번 광산을 여는 조건: 곡괭이 레벨, 이전 광석 수
export const smeltWork = (t) => 5 * (1 + 0.3 * t);                       // 주괴 하나에 드는 열

// ---- 제작 ----
export const recipe = (slot, tier) => {
  const s = SLOTS.find((x) => x.id === slot);
  if (tier === 6) return { ingot: 100, metal: 5, parts: { a: 60, b: 60 } };
  return { ingot: Math.round(s.ingot * (1 + 0.95 * tier)), metal: tier, parts: tier ? s.parts(tier) : {} };
};
const ITEM_NAMES = { sword: '검', helm: '투구', armor: '갑옷', charm: '부적' };
export const itemName = (slot, tier) => (tier === 6 ? '여명의 성검' : `${MINES[tier].ore} ${ITEM_NAMES[slot]}`);
export const itemPower = (slot, tier, q) => SET_POWER[tier] * SLOTS.find((x) => x.id === slot).share * QUALITY[q].mul;

// ---- 용사 ----
export const xpNeed = (lv) => Math.ceil(6 * Math.pow(lv, 1.55));
export const xpOf = (m) => Math.round(Math.pow(m.region, 1.7) * (m.side === 'b' ? 1.4 : 1));
export const faithOf = (m) => Math.ceil(Math.pow(m.region, 2.1) * (m.side === 'b' ? 1.6 : 1));
export const power = (S) => {
  let p = 10;
  for (const s of SLOTS) { const g = S.gear[s.id]; if (g) p += itemPower(s.id, g.tier, g.q); }
  return p * (1 + 0.02 * (S.lv - 1));
};
export const heroHp = (S) => power(S) * 10 * (1 + 0.08 * S.up.grace);
export const monHp = (m) => Math.max(12, m.need) * (m.side === "boss" ? 95 : 11);
export const monHit = (m) => Math.max(m.id === 'slime' ? 3 : 8, m.need) * (m.side === "boss" ? 0.95 : 1.5);
export const REVIVE = 60;

export const fresh = () => ({
  v: 1, pick: 1, mine: 0, mineOpen: 1, stone: 0, faith: 0,
  ore: [0, 0, 0, 0, 0, 0], ingot: [0, 0, 0, 0, 0, 0], parts: {},
  up: Object.fromEntries(UPGRADES.map((u) => [u.id, 0])),
  gear: { sword: null, helm: null, armor: null, charm: null }, gift: null,
  furnace: { metal: 0, n: 0, heat: 0 }, load: 0,
  forging: null, autoLoad: true, tab: 'mine', ended: false, target: 'slime', lv: 1, xp: 0, dead: 0, kills: {}, total: 0, won: false, crafted: 0, play: 0, seen: 0, sound: true, at: 0,
});

export const fmt = (n) => {
  if (n < 10000) return Math.floor(n).toLocaleString('ko-KR');
  if (n < 1e8) return `${(n / 1e4).toFixed(n < 1e5 ? 1 : 0)}만`;
  return `${(n / 1e8).toFixed(1)}억`;
};
