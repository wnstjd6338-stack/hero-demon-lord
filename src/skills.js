// 능력 나무: 앞 능력(from)을 모두 해금해야 다음 능력을 해금할 수 있습니다. 능력마다 한 번만 해금합니다.
// x, y는 나무 위의 칸. 비용은 모두 신성석입니다. fx의 수는 stats()에서 합치거나 곱합니다
import { wornMix } from './mix.js';
import { BUILDINGS } from './village.js';
export const BRANCHES = [
  { id: 'mine', name: '창조', color: '#7fd0ff' }, { id: 'fever', name: '피버', color: '#ff7fb0' }, { id: 'smelt', name: '재련', color: '#ff9a52' },
  { id: 'craft', name: '제작', color: '#d9a7ff' }, { id: 'hero', name: '용사', color: '#ffd45c' },
];
const mineCost = (k, m) => 11 * Math.pow(4.5, k) * m, depthCost = (d) => 9 * Math.pow(4.5, d * 0.54);
const round = (n) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
export const NODES = /** @type {any[]} */ ([]);
const add = (branch, id, x, y, from, cost, icon, name, desc, fx) => NODES.push({ branch, id, x, y, from: from ? from.split(' ') : [], cost: round(cost), icon, name, desc, fx });

// ---- 창조 (위로): 두 갈래로 신력을 올려 신의 격을 높이고, 바깥으로 도구와 자동 능력이 뻗습니다 ----
/** 신의 격. 처음에는 이름뿐인 신입니다 */
export const RANKS = ['허접한 신', '견습 신', '그럴듯한 신', '쓸 만한 신', '이름난 신', '위대한 신', '창조의 신', '창세신'];
const EDGE = [['집중하기', '숨 고르기'], ['또렷한 상상', '굳은 의지'], ['신성한 말', '맑은 눈'], ['빛의 손길', '별의 숨결'], ['대지의 노래', '하늘의 뜻'], ['태초의 불', '태초의 말씀']];
const SIDE = [
  [['hand1', 'hand', '두 손 가득', '조각을 끌고 가면서 스친 같은 종류를 3개까지 함께 줍습니다', { hand: 2 }], ['hand2', 'hand', '한 아름', '한 번에 6개까지 줍습니다', { hand: 3 }],
    ['room1', 'orb', '넓어진 아공간', '아공간에 조각을 5개 더 띄울 수 있습니다', { room: 5 }], ['quick1', 'hourglass', '빠른 손짓', '창조가 20% 빨라집니다', { quick: 0.2 }]],
  [['chop1', 'chop', '젓가락', '새 도구! 왼쪽 젓가락은 조약돌을 블랙홀로, 오른쪽 젓가락은 광석을 주머니로 튕깁니다. 번갈아 챱챱!', { tool: 1 }], ['chop2', 'chop', '챱챱 연타', '젓가락이 2배 빨리 돌아옵니다', { chopFast: 1 }],
    ['many1', 'twin', '겹친 창조', '한 번에 조각을 1개 더 빚습니다', { many: 1 }], ['ore1', 'ore', '알찬 광석', '광석을 30% 더 얻습니다', { ore: 0.3 }]],
  [['pull1', 'hole', '블랙홀의 숨', '블랙홀 가까이 떠 있는 조약돌이 저절로 빨려 들어갑니다', { pull: 1 }], ['pull2', 'hole', '블랙홀의 갈증', '더 멀리 있는 조약돌까지 더 자주 빨아들입니다', { pull: 1 }],
    ['spirit1', 'spirit', '주머니 정령', '정령이 3초마다 광석을 하나씩 주머니에 넣습니다', { spirit: 1 }], ['spirit2', 'spirit', '부지런한 정령', '정령이 1.8초마다 움직입니다', { haste: 0.4 }]],
  [['chop3', 'chop', '한 젓가락에 셋', '젓가락 한 짝이 한 번에 3개씩 튕깁니다', { chopMany: 2 }], ['room2', 'orb', '드넓은 아공간', '아공간에 조각을 8개 더 띄울 수 있습니다', { room: 8 }],
    ['gold1', 'nugget', '황금의 기적', '광석 중 10%가 보상이 5배인 황금 광석이 됩니다', { gold: 0.1 }], ['many2', 'twin', '쏟아지는 창조', '한 번에 조각을 2개 더 빚습니다', { many: 2 }]],
  [['pull3', 'hole', '블랙홀의 폭식', '아공간 절반의 조약돌을 쉴 새 없이 빨아들입니다', { pull: 1 }], ['press', 'stone', '압축', '블랙홀이 삼킨 조약돌이 신성석이 되어 돌아옵니다', { press: 1 }],
    ['spirit3', 'spirit', '정령의 각성', '정령이 한 번에 3개씩 나릅니다', { carry: 2 }], ['ore2', 'ore', '풍요의 광석', '광석을 60% 더 얻습니다', { ore: 0.6 }]],
  [['pull4', 'hole', '사건의 지평선', '모든 조약돌이 저절로 블랙홀에 빨려 들어갑니다', { pull: 1 }], ['many3', 'twin', '창조의 폭포', '한 번에 조각을 3개 더 빚습니다', { many: 3 }],
    ['gold2', 'nugget', '황금의 손', '광석 중 25%가 황금 광석이 됩니다', { gold: 0.15 }], ['spirit4', 'spirit', '정령 군단', '정령들이 빚은 광석을 바로바로 주머니로 나릅니다', { haste: 0.4 }]],
];
// 신력의 배수: 뒤로 갈수록 광석보다 더 가파르게 강해집니다
const BLADE = [1.4, 1.7, 2.2, 3, 4, 5], PICK = [2, 2.5, 3.5, 5, 7, 10];
for (let k = 0; k < 6; k++) {
  const y = -(2 * k + 1), root = k ? `pick${k}` : '', [a, b, c, d] = SIDE[k];
  add('mine', `edge${k}`, -1, y, root, mineCost(k, 1), ['faith', 0], EDGE[k][0], `신력이 ${BLADE[k]}배가 됩니다. 조약돌이 줄고 광석이 늘어납니다`, { dmg: BLADE[k] });
  add('mine', `heft${k}`, 1, y, root, mineCost(k, 1.4), ['faith', 0], EDGE[k][1], `신력이 ${BLADE[k]}배가 됩니다. 조약돌이 줄고 광석이 늘어납니다`, { dmg: BLADE[k] });
  add('mine', `pick${k + 1}`, 0, y - 1, `edge${k} heft${k}`, mineCost(k, 3), ['orb', k + 1], RANKS[k + 1], `신의 격이 오릅니다. 신력이 ${PICK[k]}배가 됩니다`, { dmg: PICK[k], pick: 1 });
  for (const [n, x, from, m] of [[a, -2, `edge${k}`, 1.8], [b, -3, a[0], 3], [c, 2, `heft${k}`, 1.8], [d, 3, c[0], 3]]) add('mine', n[0], x, y, from, mineCost(k, n[0] === 'chop1' ? 1 : m), [n[1], n[1] === 'ore' ? k : 0], n[2], n[3], n[4]);
}
add('mine', 'quick2', 4, -1, 'quick1', mineCost(0, 2.4), ['hourglass', 0], '재빠른 손짓', '창조가 15% 더 빨라집니다', { quick: 0.15 });
add('mine', 'stone1', 4, -3, 'quick2', mineCost(1, 2.4), ['stone', 0], '신성석 감별', '신성석을 40% 더 얻습니다', { stone: 0.4 });
add('mine', 'self1', 4, -5, 'stone1', mineCost(2, 2.4), ['spirit', 0], '넘치는 신력', '누르지 않아도 저절로 조각을 빚습니다', { self: 1 });
add('mine', 'quick3', 4, -7, 'self1', mineCost(3, 2.4), ['hourglass', 0], '찰나의 창조', '창조가 20% 더 빨라집니다', { quick: 0.2 });
add('mine', 'genesis', 0, -13, 'pick6 many3', mineCost(6, 1.6), ['orb', 6], '창세신', '조약돌이 더는 나오지 않습니다. 빚는 것마다 광석이고, 광석을 2배로 얻습니다', { dmg: 20, pure: 1, ore: 1, pick: 1 });

// ---- 피버 (왼쪽 위로): 게이지를 빨리 채우고, 오래, 많이 ----
add('fever', 'fgain1', -4, -1, 'hand2', mineCost(0, 3), ['flame', 0], '뜨거운 손', '피버 게이지가 25% 더 찹니다', { fgain: 0.25 });
add('fever', 'flen1', -5, -2, 'fgain1', mineCost(1, 1.8), ['hourglass', 0], '식지 않는 열기', '피버타임이 5초에서 6.5초로 길어집니다', { flen: 1.5 });
add('fever', 'fpow1', -6, -2, 'flen1', mineCost(1, 3), ['burst', 0], '불타는 창조', '피버타임에는 한 번에 광석을 1개 더 빚습니다', { fpow: 1 });
add('fever', 'fgain2', -5, -4, 'flen1', mineCost(2, 2), ['flame', 0], '타오르는 손', '피버 게이지가 35% 더 찹니다', { fgain: 0.35 });
add('fever', 'fore', -6, -4, 'fgain2', mineCost(2, 3), ['ore', 2], '황금빛 축제', '피버타임에 빚은 광석에서 광석과 신성석을 50% 더 얻습니다', { fore: 0.5 });
add('fever', 'flen2', -5, -6, 'fgain2', mineCost(3, 2), ['hourglass', 0], '꺼지지 않는 열기', '피버타임이 2초 길어집니다', { flen: 2 });
add('fever', 'fpow2', -6, -6, 'flen2', mineCost(3, 3), ['burst', 0], '용암의 창조', '피버타임에는 한 번에 광석을 2개 더 빚습니다', { fpow: 2 });
add('fever', 'fleft', -4, -6, 'flen2', mineCost(3, 2.4), ['spirit', 0], '남은 불씨', '피버타임이 끝나도 게이지가 25% 남습니다', { fleft: 0.25 });
add('fever', 'fgain3', -5, -8, 'flen2', mineCost(4, 2), ['flame', 0], '신의 열정', '피버 게이지가 50% 더 찹니다', { fgain: 0.5 });
add('fever', 'fgold', -6, -8, 'fgain3', mineCost(4, 3), ['nugget', 0], '황금 비', '피버타임에는 황금 광석이 20% 더 섞여 나옵니다', { fgold: 0.2 });
/** 없앤 채광 능력의 값: 예전 기록에 신성석으로 돌려줍니다 */
export const REFUND = Object.fromEntries(Object.entries({ eye1: [0, 1.8], eye2: [0, 3], combo1: [0, 1.8], calm1: [0, 3], twin1: [1, 1.8], twin2: [1, 3], crush1: [2, 1.8], crush2: [2, 3], triple: [3, 1.8], combo2: [3, 3], keep: [3, 3], quake1: [4, 1.8], quake2: [4, 3], smash1: [5, 1.8], smash2: [5, 3], short1: [0, 2.4], short2: [1, 2.4], short3: [2, 2.4], short4: [3, 2.4], fspirit: [4, 3] }).map(([id, [k, m]]) => [id, round(mineCost(k, m))]));

// ---- 재련 (왼쪽으로): 풀무질 횟수를 줄여 가다 끝내 모두 자동으로 ----
add('smelt', 'bel1', -1, 0, '', depthCost(0), ['bellows', 0], '손에 익은 풀무', '풀무질이 10번에서 8번으로 줄어듭니다', { pump: 2 });
add('smelt', 'bel2', -2, 0, 'bel1', depthCost(1.2), ['bellows', 0], '큰 풀무', '풀무질이 6번으로 줄어듭니다', { pump: 2 });
add('smelt', 'cap1', -2, 1, 'bel2', depthCost(1.5), ['furnace', 0], '넓은 용광로', '한 번에 녹이는 주괴가 4개 늘어납니다', { room: 4 });
add('smelt', 'cap2', -3, 1, 'cap1', depthCost(3), ['furnace', 0], '깊은 용광로', '한 번에 녹이는 주괴가 8개 늘어납니다', { room: 8 });
add('smelt', 'bel3', -3, 0, 'bel2', depthCost(2.6), ['bellows', 0], '쌍둥이 풀무', '풀무질이 4번으로 줄어듭니다', { pump: 2 });
add('smelt', 'pour', -4, 0, 'bel3', depthCost(3.8), ['mold', 0], '자동 거푸집', '다 녹은 쇳물을 스스로 부어 주괴로 만듭니다', { pour: 1 });
add('smelt', 'ember', -4, 1, 'pour', depthCost(4), ['flame', 0], '꺼지지 않는 불씨', '풀무질하지 않아도 3배 빨리 녹습니다', { ember: 2 });
add('smelt', 'sift', -5, 1, 'pour', depthCost(4), ['ore', 1], '알뜰한 수레', '용광로가 비면 남아 있는 광석을 스스로 찾아 넣습니다. 다음 광산을 열 광석은 남겨 둡니다', { loader: 1 });
add('smelt', 'bel4', -5, 0, 'pour', depthCost(4.6), ['bellows', 0], '강철 풀무', '풀무질이 3번으로 줄어듭니다', { pump: 1 });
add('smelt', 'loader', -6, 0, 'bel4', depthCost(5.4), ['cart', 0], '달아오른 수레', '광석을 미리 달궈 넣어, 풀무질하지 않아도 훨씬 빨리 녹습니다', { ember: 3 });
add('smelt', 'cap3', -6, 1, 'loader', depthCost(5.8), ['furnace', 0], '거인의 용광로', '한 번에 녹이는 주괴가 20개 늘어납니다', { room: 20 });
add('smelt', 'bel5', -7, 0, 'loader', depthCost(6.2), ['bellows', 0], '바람의 풀무', '풀무질이 2번으로 줄어듭니다', { pump: 1 });
add('smelt', 'yield1', -7, -1, 'bel5', depthCost(6.6), ['ingot', 3], '순도 높은 쇳물', '주괴를 30% 더 얻습니다', { yield: 0.3 });
add('smelt', 'bel6', -8, 0, 'bel5', depthCost(7), ['bellows', 0], '폭풍의 풀무', '풀무질 한 번이면 모두 녹습니다', { pump: 1 });
add('smelt', 'auto1', -9, 0, 'bel6', depthCost(7.8), ['spirit', 0], '풀무 정령', '정령이 6초마다 스스로 풀무질합니다. 재련이 완전히 자동이 됩니다', { auto: 1 });
add('smelt', 'yield2', -9, 1, 'auto1', depthCost(8.6), ['ingot', 5], '연금술', '주괴를 70% 더 얻습니다', { yield: 0.7 });
add('smelt', 'auto2', -10, 0, 'auto1', depthCost(9.2), ['furnace', 0], '영원의 용광로', '정령이 1초마다 풀무질합니다', { auto: 1 });

// ---- 제작 (오른쪽으로): 망치질은 끝까지 신의 몫입니다 ----
add('craft', 'ham1', 1, 0, '', depthCost(0.6), ['hammer', 0], '무거운 망치', '쇠가 더 넓게 펴져 망치질이 10번에서 8번으로 줄어듭니다', { hammer: 1 });
add('craft', 'sense1', 2, 0, 'ham1', depthCost(1.8), ['eye', 0], '장인의 감각', '망치질과 담금질 판정이 25% 너그러워집니다', { tol: 0.25 });
add('craft', 'offer', 2, 1, 'sense1', depthCost(2.2), ['mold', 0], '타오르는 제단', '녹인 장비에서 나오는 신성석이 2배가 됩니다', { offer: 1 });
add('craft', 'ham2', 3, 0, 'sense1', depthCost(3.2), ['hammer', 0], '거인의 망치', '쇠가 더 넓게 펴져 망치질이 6번으로 줄어듭니다', { hammer: 1 });
add('craft', 'save1', 4, 0, 'ham2', depthCost(4.4), ['ingot', 1], '알뜰한 벼리기', '제작에 드는 주괴가 20% 줄어듭니다', { save: 0.2 });
add('craft', 'save2', 4, 1, 'save1', depthCost(5), ['skeleton', 0], '남김없이 쓰기', '제작에 드는 부산물이 20% 줄어듭니다', { savePart: 0.2 });
add('craft', 'soul1', 5, 0, 'save1', depthCost(5.6), ['sword', 2], '장인의 혼', '25% 확률로 품질이 한 단계 오릅니다', { soul: 0.25 });
add('craft', 'ham3', 6, 0, 'soul1', depthCost(6.8), ['hammer', 0], '번개 망치', '쇠가 더 넓게 펴져 망치질이 5번으로 줄어듭니다', { hammer: 1 });
add('craft', 'sense2', 6, 1, 'ham3', depthCost(7.2), ['eye', 0], '신의 감각', '망치질과 담금질 판정이 50% 더 너그러워집니다', { tol: 0.5 });
add('craft', 'soul2', 7, 0, 'ham3', depthCost(8), ['sword', 5], '명장의 혼', '품질이 오를 확률이 60%가 됩니다', { soul: 0.35 });
add('craft', 'ham4', 8, 0, 'soul2', depthCost(9), ['hammer', 0], '창세의 망치', '망치질 4번이면 모양이 완성됩니다', { hammer: 1 });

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
