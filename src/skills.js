// 능력 나무: 앞 능력(from)을 모두 해금해야 다음 능력을 해금할 수 있습니다. 능력마다 한 번만 해금합니다.
// x, y는 나무 위의 칸. 비용은 모두 신성석입니다. fx의 수는 stats()에서 합치거나 곱합니다
import { wornMix } from './mix.js';
import { BUILDINGS } from './village.js';
export const BRANCHES = [
  { id: 'mine', name: '천벌', color: '#7fd0ff' }, { id: 'smelt', name: '재련', color: '#ff9a52' },
  { id: 'craft', name: '제작', color: '#d9a7ff' }, { id: 'hero', name: '용사', color: '#ffd45c' },
];
/** 신성석은 새 광석을 열 때마다 GROW배로 불어나고, 가격도 같은 걸음으로 오릅니다 */
export const GROW = 3;
const LATE = 0.2, pay = (k) => 5.4 ** k * GROW ** Math.max(0, k - LATE), mineCost = (k, m) => 13 * pay(k) * m, depthCost = (d) => 10 * pay(d * 0.54);
const round = (n) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
export const NODES = /** @type {any[]} */ ([]);
const add = (branch, id, x, y, from, cost, icon, name, desc, fx) => NODES.push({ branch, id, x, y, from: from ? from.split(' ') : [], cost: round(cost), icon, name, desc, fx });

// ---- 천벌 (위로): 두 갈래로 위력을 올려 신의 격을 높이고, 바깥으로 새로운 천벌과 드워프가 뻗습니다 ----
/** 신의 격. 처음에는 이름뿐인 신입니다 */
export const RANKS = ['허접한 신', '견습 신', '그럴듯한 신', '쓸 만한 신', '이름난 신', '위대한 신', '창조의 신', '창세신'];
const EDGE = [['집중하기', '숨 고르기'], ['또렷한 분노', '굳은 의지'], ['신성한 말', '매서운 눈'], ['하늘의 손길', '별의 숨결'], ['대지의 진노', '하늘의 뜻'], ['태초의 불', '태초의 말씀']];
const SIDE = [
  [['reach1', 'burst', '굵은 손가락', '천벌이 닿는 범위가 넓어집니다', { reach: 0.8 }], ['bolt1', 'bolt', '날벼락', '천벌이 번개가 됩니다. 가까운 광맥으로 한 번 더 튑니다', { bolt: 1 }],
    ['eye1', 'eye', '꿰뚫는 눈', '땅속에 숨은 광맥이 훨씬 멀리까지 보입니다', { eye: 14 }], ['quick1', 'hourglass', '급한 성미', '천벌이 20% 빨라집니다', { quick: 0.2 }]],
  [['reach2', 'burst', '묵직한 꾸지람', '천벌이 닿는 범위가 더 넓어집니다', { reach: 1 }], ['bolt2', 'bolt', '번지는 벼락', '번개가 2번 더 튑니다', { bolt: 2 }],
    ['rich1', 'ore', '살찐 땅', '땅에 묻힌 광맥이 40% 늘어납니다', { vein: 0.4 }], ['dwarf1', 'dwarf', '드워프 광부', '드워프가 찾아와 스스로 광맥을 팝니다', { dwarf: 1 }]],
  [['pillar1', 'pillar', '빛기둥', '천벌이 떨어진 자리를 빛기둥이 위아래로 꿰뚫습니다', { pillar: 1 }], ['reach3', 'burst', '큰 꾸짖음', '천벌이 닿는 범위가 크게 넓어집니다', { reach: 1.6 }],
    ['ore1', 'ore', '알찬 광석', '광석을 30% 더 얻습니다', { ore: 0.3 }], ['dwarf2', 'dwarf', '드워프 형제', '드워프가 한 명 더 옵니다', { dwarf: 1 }]],
  [['meteor1', 'meteor', '별똥별', '천벌을 8번 내릴 때마다 운석이 떨어집니다', { meteor: 1 }], ['bolt3', 'bolt', '벼락 폭풍', '번개가 3번 더 튑니다', { bolt: 3 }],
    ['gold1', 'nugget', '황금의 기적', '광맥 중 10%가 보상이 5배인 황금 광맥이 됩니다', { gold: 0.1 }], ['dwarf3', 'dwarf', '드워프 가족', '드워프가 2명 더 옵니다', { dwarf: 2 }]],
  [['pillar2', 'pillar', '심판의 기둥', '빛기둥이 3배 넘게 굵어집니다', { pillar: 1 }], ['meteor2', 'meteor', '쏟아지는 별', '4번마다 운석이 떨어집니다', { meteor: 1 }],
    ['dwarf4', 'pick', '신이 벼린 곡괭이', '드워프가 2배 빨리, 더 넓게 팝니다', { dig: 1 }], ['ore2', 'ore', '풍요의 광석', '광석을 60% 더 얻습니다', { ore: 0.6 }]],
  [['meteor3', 'meteor', '유성우', '2번마다 운석이 떨어집니다', { meteor: 1 }], ['reach4', 'burst', '하늘이 무너지듯', '천벌이 닿는 범위가 아주 크게 넓어집니다', { reach: 2.6 }],
    ['gold2', 'nugget', '황금의 땅', '광맥 중 25%가 황금 광맥이 됩니다', { gold: 0.15 }], ['dwarf5', 'dwarf', '드워프 왕국', '드워프가 4명 더 옵니다', { dwarf: 4 }]],
];
// 위력의 배수: 뒤로 갈수록 광석보다 더 가파르게 강해집니다
const BLADE = [1.4, 1.7, 2.2, 3, 4, 5], PICK = [2, 2.5, 3.5, 5, 7, 10];
for (let k = 0; k < 6; k++) {
  const y = -(2 * k + 1), root = k ? `pick${k}` : '', [a, b, c, d] = SIDE[k];
  add('mine', `edge${k}`, -1, y, root, mineCost(k, 1), ['faith', 0], EDGE[k][0], `천벌의 위력이 ${BLADE[k]}배가 됩니다`, { dmg: BLADE[k] });
  add('mine', `heft${k}`, 1, y, root, mineCost(k, 1.4), ['faith', 0], EDGE[k][1], `천벌의 위력이 ${BLADE[k]}배가 됩니다`, { dmg: BLADE[k] });
  add('mine', `pick${k + 1}`, 0, y - 1, `edge${k} heft${k}`, mineCost(k, 3), ['orb', k + 1], RANKS[k + 1], `신의 격이 오릅니다. 천벌의 위력이 ${PICK[k]}배가 됩니다`, { dmg: PICK[k], pick: 1 });
  for (const [n, x, from, m] of [[a, -2, `edge${k}`, 1.8], [b, -3, a[0], 3], [c, 2, `heft${k}`, 1.8], [d, 3, c[0], 3]]) add('mine', n[0], x, y, from, mineCost(k, m), [n[1], n[1] === 'ore' ? k : 0], n[2], n[3], n[4]);
}
// 새 광석은 신의 격을 올린 다음 신성석으로 엽니다
[['철', 0.8], ['은', 1.2], ['미스릴', 1.5], ['아다만트', 2], ['오리하르콘', 0.6]].forEach(([ore, m], i) => { const k = i + 1; const r = k < 5 ? k : 6; add('mine', `vein${k}`, -1, -2 * r, `pick${r}${i ? ` vein${i}` : ''}`, mineCost(k, m), ['ore', k], `${ore} 광맥`, `새로운 땅에 ${ore} 광맥이 묻힙니다. 땅도 그만큼 단단해집니다`, { open: 1 }); });
add('mine', 'quick2', 4, -1, 'quick1', mineCost(0, 2.4), ['hourglass', 0], '불같은 성미', '천벌이 15% 더 빨라집니다', { quick: 0.15 });
add('mine', 'stone1', 4, -3, 'quick2', mineCost(1, 2.4), ['stone', 0], '신성석 감별', '신성석을 40% 더 얻습니다', { stone: 0.4 });
add('mine', 'self', 4, -9, 'dwarf4', mineCost(4, 14), ['eye', 0], '스스로 겨누는 천벌', '손을 놓고 있으면 천벌이 스스로 광맥을 찾아갑니다', { self: 1 });
add('mine', 'quick3', 4, -5, 'stone1', mineCost(3, 1.6), ['hourglass', 0], '찰나의 심판', '천벌이 20% 더 빨라집니다', { quick: 0.2 });
add('mine', 'genesis', 0, -13, 'pick6 reach4', mineCost(6, 1.1), ['orb', 6], '천지개벽', '천벌을 내릴 때마다 운석이 쏟아지고, 광석을 2배로 얻습니다', { dmg: 20, doom: 1, ore: 1, pick: 1 });

/** 없앤 능력(채광, 맨손, 피버, 젓가락)의 값: 예전 기록에 신성석으로 돌려줍니다 */
export const REFUND = Object.fromEntries(Object.entries({ self1: [2, 2.4], eye2: [0, 3], combo1: [0, 1.8], calm1: [0, 3], twin1: [1, 1.8], twin2: [1, 3], crush1: [2, 1.8], crush2: [2, 3], triple: [3, 1.8], combo2: [3, 3], keep: [3, 3], quake1: [4, 1.8], quake2: [4, 3], smash1: [5, 1.8], smash2: [5, 3], short1: [0, 2.4], short2: [1, 2.4], short3: [2, 2.4], short4: [3, 2.4], fspirit: [4, 3], hand1: [0, 1.8], hand2: [0, 3], chop1: [1, 1], fgain1: [0, 3], flen1: [1, 1.8], fpow1: [1, 3], fgain2: [2, 2], fore: [2, 3], flen2: [3, 2], fpow2: [3, 3], fleft: [3, 2.4], fgain3: [4, 2], fgold: [4, 3], grip1: [0, 1.8], grip2: [0, 3], room1: [0, 1.8], chain1: [1, 1.8], chop2: [1, 3], many1: [1, 1.8], pull1: [2, 1.8], pull2: [2, 3], spirit1: [2, 1.8], spirit2: [2, 3], chop3: [3, 1.8], room2: [3, 1.8], many2: [3, 3], pull3: [4, 1.8], press: [4, 3], spirit3: [4, 1.8], pull4: [5, 1.8], many3: [5, 3], spirit4: [5, 3] }).map(([id, [k, m]]) => [id, round(mineCost(k, m))]));

// ---- 재련 (왼쪽으로): 용광로가 점점 빨라집니다. 녹이는 일은 대장장이가 알아서 합니다 ----
const melt = (n) => ({ melt: n }), fast = (n) => `광석을 녹이는 속도가 ${Math.round(n * 100)}% 오릅니다`;
add('smelt', 'bel1', -1, 0, '', depthCost(0), ['bellows', 0], '손에 익은 풀무', fast(0.5), melt(0.5));
add('smelt', 'bel2', -2, 0, 'bel1', depthCost(1.2), ['bellows', 0], '큰 풀무', fast(0.5), melt(0.5));
add('smelt', 'cap1', -2, 1, 'bel2', depthCost(1.5), ['furnace', 0], '넓은 용광로', '한 번에 녹이는 주괴가 10개 늘어납니다', { room: 10 });
add('smelt', 'cap2', -3, 1, 'cap1', depthCost(3), ['furnace', 0], '깊은 용광로', '한 번에 녹이는 주괴가 20개 늘어납니다', { room: 20 });
add('smelt', 'bel3', -3, 0, 'bel2', depthCost(2.6), ['bellows', 0], '쌍둥이 풀무', fast(1), melt(1));
add('smelt', 'pour', -4, 0, 'bel3', depthCost(3.8), ['mold', 0], '넉넉한 거푸집', fast(1), melt(1));
add('smelt', 'ember', -4, 1, 'pour', depthCost(4), ['flame', 0], '꺼지지 않는 불씨', fast(1), melt(1));
add('smelt', 'sift', -5, 1, 'pour', depthCost(4), ['ore', 1], '알뜰한 수레', '흘린 광석까지 긁어모아 주괴를 15% 더 얻습니다', { yield: 0.15 });
add('smelt', 'bel4', -5, 0, 'pour', depthCost(4.6), ['bellows', 0], '강철 풀무', fast(1), melt(1));
add('smelt', 'loader', -6, 0, 'bel4', depthCost(5.4), ['cart', 0], '달아오른 수레', fast(2), melt(2));
add('smelt', 'cap3', -6, 1, 'loader', depthCost(5.8), ['furnace', 0], '거인의 용광로', '한 번에 녹이는 주괴가 80개 늘어납니다', { room: 80 });
add('smelt', 'bel5', -7, 0, 'loader', depthCost(6.2), ['bellows', 0], '바람의 풀무', fast(2), melt(2));
add('smelt', 'yield1', -7, -1, 'bel5', depthCost(6.6), ['ingot', 3], '순도 높은 쇳물', '주괴를 30% 더 얻습니다', { yield: 0.3 });
add('smelt', 'bel6', -8, 0, 'bel5', depthCost(7), ['bellows', 0], '폭풍의 풀무', fast(3), melt(3));
add('smelt', 'auto1', -9, 0, 'bel6', depthCost(7.8), ['dwarf', 0], '풀무 드워프', '드워프가 풀무를 맡아 녹이는 속도가 400% 오릅니다', { melt: 4, helper: 1 });
add('smelt', 'yield2', -9, 1, 'auto1', depthCost(8.6), ['ingot', 5], '연금술', '주괴를 70% 더 얻습니다', { yield: 0.7 });
add('smelt', 'auto2', -10, 0, 'auto1', depthCost(9.2), ['furnace', 0], '영원의 용광로', fast(10), melt(10));

// ---- 제작 (오른쪽으로): 대장장이의 솜씨 ----
add('craft', 'ham1', 1, 0, '', depthCost(0.6), ['hammer', 0], '무거운 망치', '장비를 만드는 시간이 15초에서 11.5초로 줄어듭니다', { hammer: 1 });
add('craft', 'sense1', 2, 0, 'ham1', depthCost(1.8), ['eye', 0], '장인의 감각', '좋은 품질이 나올 확률이 오릅니다', { tol: 0.35 });
add('craft', 'offer', 2, 1, 'sense1', depthCost(2.2), ['dice', 0], '행운을 부르는 모루', '용사가 장비를 받아 갈 때 주사위를 1개 더 얻습니다', { dice: 1 });
add('craft', 'ham2', 3, 0, 'sense1', depthCost(3.2), ['hammer', 0], '거인의 망치', '장비를 만드는 시간이 8.5초로 줄어듭니다', { hammer: 1 });
add('craft', 'save1', 4, 0, 'ham2', depthCost(4.4), ['ingot', 1], '알뜰한 벼리기', '제작에 드는 주괴가 20% 줄어듭니다', { save: 0.2 });
add('craft', 'save2', 4, 1, 'save1', depthCost(5), ['skeleton', 0], '남김없이 쓰기', '제작에 드는 부산물이 20% 줄어듭니다', { savePart: 0.2 });
add('craft', 'soul1', 5, 0, 'save1', depthCost(5.6), ['sword', 2], '장인의 혼', '25% 확률로 품질이 한 단계 오릅니다', { soul: 0.25 });
add('craft', 'ham3', 6, 0, 'soul1', depthCost(6.8), ['hammer', 0], '번개 망치', '장비를 만드는 시간이 6초로 줄어듭니다', { hammer: 1 });
add('craft', 'sense2', 6, 1, 'ham3', depthCost(7.2), ['eye', 0], '신의 감각', '좋은 품질이 나올 확률이 크게 오릅니다', { tol: 0.9 });
add('craft', 'soul2', 7, 0, 'ham3', depthCost(8), ['sword', 5], '명장의 혼', '품질이 오를 확률이 60%가 됩니다', { soul: 0.35 });
add('craft', 'ham4', 8, 0, 'soul2', depthCost(9), ['hammer', 0], '창세의 망치', '장비를 만드는 시간이 4초로 줄어듭니다', { hammer: 1 });

// ---- 용사 (아래로) ----
add('hero', 'pow1', 0, 1, '', depthCost(0.2), ['sword', 0], '검의 축복', '검이 주는 전투력이 20% 오릅니다', { b_sword: 0.2 });
add('hero', 'tempo1', 0, 2, 'pow1', depthCost(1.4), ['boot', 0], '바람의 발', '용사가 15% 빨라집니다', { tempo: 0.15 });
add('hero', 'luck1', -1, 2, 'pow1', depthCost(1.3), ['bag', 0], '전리품 주머니', '부산물을 하나 더 얻을 확률이 40%가 됩니다', { luck: 0.25 });
add('hero', 'train1', 1, 2, 'pow1', depthCost(1.6), ['boot', 0], '가벼운 짐', '사냥터를 오가는 걸음이 50% 빨라집니다', { travel: 0.5 });
add('hero', 'pow2', 0, 3, 'tempo1', depthCost(2.8), ['armor', 1], '방어구의 축복', '투구와 갑옷이 주는 전투력이 25% 오릅니다', { b_helm: 0.25, b_armor: 0.25 });
add('hero', 'smite1', 0, 4, 'pow2', depthCost(3.8), ['bolt', 0], '천벌', '8초마다 하늘에서 벼락이 떨어져 모든 적을 때립니다', { smite: 1 });
add('hero', 'crit1', -1, 4, 'pow2', depthCost(4), ['target', 0], '급소 찌르기', '치명타 확률이 20%에서 35%로 오릅니다', { crit: 0.15 });
add('hero', 'crit2', -2, 4, 'crit1', depthCost(5.2), ['target', 0], '일섬', '치명타 데미지가 2배에서 3배로 오릅니다', { critMul: 1 });
add('hero', 'xp1', 1, 4, 'pow2', depthCost(4), ['bag', 0], '몰이사냥', '몬스터가 한 번에 세 마리 대신 네 마리씩 나옵니다', { mob: 1 });
add('hero', 'road1', 2, 4, 'xp1', depthCost(5), ['boot', 0], '지름길', '사냥터를 오가는 걸음이 100% 더 빨라집니다', { travel: 1 });
add('hero', 'pow3', 0, 5, 'smite1', depthCost(5), ['charm', 3], '부적의 축복', '부적이 주는 전투력이 60% 오릅니다', { b_charm: 0.6 });
add('hero', 'tempo2', 0, 6, 'pow3', depthCost(6), ['boot', 0], '질풍', '용사가 25% 더 빨라집니다', { tempo: 0.25 });
add('hero', 'luck2', -1, 6, 'pow3', depthCost(6.2), ['bag', 0], '바닥 없는 주머니', '토벌할 때마다 부산물을 하나 더 얻습니다', { loot: 1 });
add('hero', 'wave', 0, 7, 'tempo2', depthCost(7), ['twin', 0], '여명의 검기', '베기가 검기가 되어 모든 적을 함께 벱니다', { wave: 1 });
add('hero', 'pow4', 0, 8, 'wave', depthCost(8), ['sword', 5], '여명의 가호', '모든 장비가 주는 전투력이 25% 오릅니다', { b_all: 0.25 });
add('hero', 'smite2', 0, 9, 'pow4', depthCost(9), ['bolt', 0], '신의 심판', '벼락이 3초마다 떨어지고 두 배로 세집니다', { smite: 1 });

export const NODE = Object.fromEntries(NODES.map((n) => [n.id, n]));
const MUL = { dmg: 1 }, ZERO = Object.fromEntries(NODES.flatMap((n) => Object.keys(n.fx).map((k) => [k, k in MUL ? 1 : 0])));
for (const k of ['bounty', 'bane', 'burn', 'chill', 'might', 'bolt']) ZERO[k] = 0;   // 장비에 넣은 재료로만 생기는 효과
let memo = /** @type {any} */ ({ tree: null, n: -1, key: '', v: null });
/** 해금한 능력과 용사가 두른 장비의 효과를 합친 것 */
export function stats(S) {
  const ids = Object.keys(S.tree), g = S.gear, key = `${g.sword?.mix},${g.helm?.mix},${g.armor?.mix},${g.charm?.mix},${S.built}`; if (memo.tree === S.tree && memo.n === ids.length && memo.key === key) return memo.v;
  const v = /** @type {any} */ ({ ...ZERO }); for (const id of ids) for (const [k, x] of Object.entries(NODE[id]?.fx ?? {})) if (k in MUL) v[k] *= x; else v[k] += x;
  for (const [k, x] of Object.entries(wornMix(g))) v[k] += x;
  for (const o of BUILDINGS.slice(0, S.built ?? 0)) for (const [k, x] of Object.entries(o.fx)) if (k in MUL) v[k] *= x; else v[k] += x;
  memo = { tree: S.tree, n: ids.length, key, v }; return v;
}
/** 앞 능력이 모두 열렸는지 */
export const reachable = (S, n) => !S.tree[n.id] && n.from.every((id) => S.tree[id]);
export const canUnlock = (S, n) => reachable(S, n) && S.stone >= n.cost;
