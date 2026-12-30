// 능력 나무: 앞 능력(from)을 모두 해금해야 다음 능력을 해금할 수 있습니다. 능력마다 한 번만 해금합니다.
// x, y는 나무 위의 칸. 비용은 모두 신성석입니다. fx의 수는 stats()에서 합치거나 곱합니다
import { wornMix } from './mix.js';
import { BUILDINGS } from './village.js';
export const BRANCHES = [
  { id: 'mine', name: '채광', color: '#7fd0ff' }, { id: 'fever', name: '피버', color: '#ff7fb0' }, { id: 'smelt', name: '재련', color: '#ff9a52' },
  { id: 'craft', name: '제작', color: '#d9a7ff' }, { id: 'hero', name: '용사', color: '#ffd45c' },
];
const mineCost = (k, m) => 11 * Math.pow(4.5, k) * m, depthCost = (d) => 9 * Math.pow(4.5, d * 0.54);
const round = (n) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
export const NODES = /** @type {any[]} */ ([]);
const add = (branch, id, x, y, from, cost, icon, name, desc, fx) => NODES.push({ branch, id, x, y, from: from ? from.split(' ') : [], cost: round(cost), icon, name, desc, fx });

// ---- 채광 (위로): 두 갈래로 데미지를 올려 새 곡괭이를 얻고, 바깥으로 특수 능력이 뻗습니다 ----
const PICKS = ['철 곡괭이', '은 곡괭이', '미스릴 곡괭이', '아다만트 곡괭이', '오리하르콘 곡괭이', '여명의 곡괭이'];
const EDGE = [['단단한 촉', '무게 추'], ['벼린 촉', '묵직한 자루'], ['은빛 날', '두 손 내려치기'], ['마력 날', '신력 주입'], ['파쇄 날', '대지의 힘'], ['별빛 날', '신의 완력']];
const SIDE = [
  [['eye1', 'eye', '넓은 급소', '붉은 구간이 25% 넓어집니다', { red: 0.25 }], ['eye2', 'eye', '꿰뚫는 눈', '노란 구간을 맞힌 완벽한 타격이 2배에서 2.5배로 세집니다', { perfect: 0.5 }],
    ['combo1', 'flame', '몰아치기', '노란 구간을 맞힌 완벽한 타격이 피버 게이지를 더 많이 채웁니다', { fperf: 1 }], ['calm1', 'hourglass', '고요한 손', '세로줄이 15% 느려집니다', { slow: 0.15 }]],
  [['twin1', 'twin', '이중 타격', '20% 확률로 한 번 더 내려칩니다', { twin: 0.2 }], ['twin2', 'twin', '능숙한 이중 타격', '이중 타격 확률이 40%가 됩니다', { twin: 0.2 }],
    ['ore1', 'ore', '알뜰한 채굴', '광석을 30% 더 얻습니다', { ore: 0.3 }], ['stone1', 'stone', '신성석 감별', '신성석을 40% 더 얻습니다', { stone: 0.4 }]],
  [['crush1', 'burst', '파쇄 일격', '5번째 타격마다 데미지가 3배로 터집니다', { crush: 3 }], ['crush2', 'burst', '분쇄 일격', '파쇄 일격이 5배로 세집니다', { crush: 2 }],
    ['spirit1', 'spirit', '곡괭이 정령', '정령이 3초마다 곡괭이 데미지의 절반으로 대신 두드립니다', { spirit: 1 }], ['spirit2', 'spirit', '부지런한 정령', '정령이 1.8초마다 두드립니다', { haste: 0.4 }]],
  [['triple', 'twin', '삼중 타격', '이중 타격이 터지면 세 번 내려칩니다', { extra: 1 }], ['combo2', 'flame', '무아지경', '피버타임이 2초 길어집니다', { flen: 2 }],
    ['gold1', 'nugget', '황금 광맥', '10% 확률로 보상이 5배인 황금 광석이 나옵니다', { gold: 0.1 }], ['keep', 'hourglass', '흔들리지 않는 손', '빗나가도 피버 게이지가 줄지 않습니다', { keep: 1 }]],
  [['quake1', 'burst', '지진파', '광석을 부수면 다음 광석의 체력이 30% 깎인 채 나옵니다', { quake: 0.3 }], ['quake2', 'burst', '대지진', '다음 광석의 체력이 60% 깎인 채 나옵니다', { quake: 0.3 }],
    ['spirit3', 'spirit', '정령의 각성', '정령의 데미지가 3배가 됩니다', { spiritMul: 3 }], ['ore2', 'ore', '풍요의 광맥', '광석을 60% 더 얻습니다', { ore: 0.6 }]],
  [['smash1', 'bolt', '신의 일격', '완벽한 타격이 12% 확률로 광석을 단번에 부숩니다', { smash: 0.12 }], ['smash2', 'bolt', '심판의 일격', '단번에 부술 확률이 30%가 됩니다', { smash: 0.18 }],
    ['gold2', 'nugget', '황금의 손', '황금 광석이 25% 확률로 나옵니다', { gold: 0.15 }], ['spirit4', 'spirit', '정령 군단', '정령이 0.6초마다 두드립니다', { haste: 0.4 }]],
];
// 곡괭이 데미지의 배수: 뒤로 갈수록 광석보다 더 가파르게 강해집니다
const BLADE = [1.4, 1.7, 2.2, 3, 4, 5], PICK = [2, 2.5, 3.5, 5, 7, 10];
for (let k = 0; k < 6; k++) {
  const y = -(2 * k + 1), root = k ? `pick${k}` : '', [a, b, c, d] = SIDE[k];
  add('mine', `edge${k}`, -1, y, root, mineCost(k, 1), ['pick', k], EDGE[k][0], `곡괭이 데미지가 ${BLADE[k]}배가 됩니다`, { dmg: BLADE[k] });
  add('mine', `heft${k}`, 1, y, root, mineCost(k, 1.4), ['pick', k], EDGE[k][1], `곡괭이 데미지가 ${BLADE[k]}배가 됩니다`, { dmg: BLADE[k] });
  add('mine', `pick${k + 1}`, 0, y - 1, `edge${k} heft${k}`, mineCost(k, 3), ['pick', k + 1], PICKS[k], `곡괭이 데미지가 ${PICK[k]}배가 됩니다`, { dmg: PICK[k], pick: 1 });
  for (const [n, x, from, m] of [[a, -2, `edge${k}`, 1.8], [b, -3, a[0], 3], [c, 2, `heft${k}`, 1.8], [d, 3, c[0], 3]]) add('mine', n[0], x, y, from, mineCost(k, m), [n[1], n[1] === 'ore' ? k : 0], n[2], n[3], n[4]);
}
// 막대를 짧게: 세로줄의 빠르기와 붉은 구간의 크기는 그대로인데 오가는 길이 줄어 더 자주 때립니다
[['short1', 'calm1', 0, '모여드는 빛', 0.15], ['short2', 'short1', 1, '응축된 빛', 0.15], ['short3', 'short2', 2, '찰나의 성소', 0.15], ['short4', 'short3', 3, '신의 찰나', 0.1]].reduce((left, [id, from, k, name, n]) => { left -= n; add('mine', id, 4, -(2 * k + 1), from, mineCost(k, 2.4), ['narrow', 0], name, `채굴 막대의 길이가 처음의 ${Math.round(left * 100)}%로 줄어 더 빨리 때릴 수 있습니다. 붉은 구간의 크기는 그대로입니다`, { short: n }); return left; }, 1);
add('mine', 'genesis', 0, -13, 'pick6 smash2', mineCost(6, 1.6), ['pick', 6], '창세의 곡괭이', '곡괭이 데미지가 20배가 되고, 이중 타격이 반드시 터집니다', { dmg: 20, twin: 1 });

// ---- 피버 (왼쪽 위로): 게이지를 빨리 채우고, 오래, 세게 ----
add('fever', 'fgain1', -4, -1, 'eye2', mineCost(0, 3), ['flame', 0], '뜨거운 손', '피버 게이지가 25% 더 찹니다', { fgain: 0.25 });
add('fever', 'flen1', -5, -2, 'fgain1', mineCost(1, 1.8), ['hourglass', 0], '식지 않는 열기', '피버타임이 5초에서 6.5초로 길어집니다', { flen: 1.5 });
add('fever', 'fpow1', -6, -2, 'flen1', mineCost(1, 3), ['burst', 0], '불타는 곡괭이', '피버타임의 데미지가 40% 오릅니다', { fpow: 0.4 });
add('fever', 'fgain2', -5, -4, 'flen1', mineCost(2, 2), ['flame', 0], '타오르는 손', '피버 게이지가 35% 더 찹니다', { fgain: 0.35 });
add('fever', 'fore', -6, -4, 'fgain2', mineCost(2, 3), ['ore', 2], '황금빛 축제', '피버타임에 부순 광석에서 광석과 신성석을 50% 더 얻습니다', { fore: 0.5 });
add('fever', 'flen2', -5, -6, 'fgain2', mineCost(3, 2), ['hourglass', 0], '꺼지지 않는 열기', '피버타임이 2초 길어집니다', { flen: 2 });
add('fever', 'fpow2', -6, -6, 'flen2', mineCost(3, 3), ['burst', 0], '용암의 곡괭이', '피버타임의 데미지가 60% 더 오릅니다', { fpow: 0.6 });
add('fever', 'fleft', -4, -6, 'flen2', mineCost(3, 2.4), ['spirit', 0], '남은 불씨', '피버타임이 끝나도 게이지가 25% 남습니다', { fleft: 0.25 });
add('fever', 'fgain3', -5, -8, 'flen2', mineCost(4, 2), ['flame', 0], '신의 열정', '피버 게이지가 50% 더 찹니다', { fgain: 0.5 });
add('fever', 'fspirit', -6, -8, 'fgain3', mineCost(4, 3), ['spirit', 0], '정령의 춤', '피버타임에는 곡괭이 정령이 4배 빨리 두드립니다', { fspirit: 1 });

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
const MUL = { dmg: 1, spiritMul: 1 }, ZERO = Object.fromEntries(NODES.flatMap((n) => Object.keys(n.fx).map((k) => [k, k in MUL ? 1 : 0])));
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
