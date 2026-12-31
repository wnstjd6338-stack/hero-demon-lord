// 능력 나무: 앞 능력(from)을 모두 해금해야 다음 능력을 해금할 수 있습니다. 능력마다 한 번만 해금합니다.
// 징과 망치(위로)는 용사가 싸워서 얻은 신앙으로, 용사의 장비(아래로)는 신이 바위에서 떼어 낸 신성석 조각으로 삽니다.
// x, y는 나무 위의 칸. fx의 수는 stats()에서 합치거나 곱합니다
import { BUILDINGS } from './village.js';
export const BRANCHES = [
  { id: 'chisel', name: '징', color: '#7fd0ff', pay: 'faith' }, { id: 'hammer', name: '망치', color: '#ffb45a', pay: 'faith' }, { id: 'gear', name: '용사 장비', color: '#d9a7ff', pay: 'stone' },
];
export const PAY = { faith: '신앙', stone: '신성석 조각' };
const round = (n) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
export const NODES = /** @type {any[]} */ ([]);
const add = (branch, id, x, y, from, cost, icon, name, desc, fx) => NODES.push({ branch, id, x, y, from: from ? from.split(' ') : [], pay: branch === 'gear' ? 'stone' : 'faith', cost: round(cost), icon, name, desc, fx });
/** 신앙의 값: 단 하나 오를 때마다 RISE배. 맨 위의 능력이 3만 */
const RISE = 2.72, up = (row, m = 1) => 10 * RISE ** (row - 1) * m, pct = (v) => `${Math.round(v * 100)}%`;

// ---- 망치 (위로): 공격력이 줄기이고, 옆으로 속도, 치명타, 초치명타가 뻗습니다 ----
/** 공격력을 올릴 때마다 망치의 모습도 바뀝니다 */
export const HAMMERS = ['돌망치', '무쇠 망치', '은빛 망치', '미스릴 망치', '아다만트 망치', '황금 망치', '여명의 망치', '별의 망치', '창세의 망치'];
const POW = [1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 4];
POW.forEach((m, i) => add('hammer', `pow${i + 1}`, 0, -(i + 1), i ? `pow${i}` : '', up(i + 1), ['maul', i + 1], HAMMERS[i + 1], `망치의 공격력이 ${m}배가 됩니다`, { force: m, maul: 1 }));
[['가벼운 어깨', 0.14], ['익숙한 손놀림', 0.12], ['바람 가르기', 0.1], ['쉬지 않는 팔', 0.09], ['신들린 박자', 0.08], ['천둥의 박자', 0.07]].forEach(([n, v], i) => add('hammer', `spd${i + 1}`, 1, -(i + 1), `${i ? `spd${i} ` : ''}pow${i + 1}`.trim(), up(i + 1, 1.5), ['hourglass', 0], n, `망치질이 ${pct(v)} 빨라집니다`, { quick: v }));
[['급소 두드리기', 0.1, '10% 확률로 치명타가 터집니다. 훨씬 크게 내리쳐 2.5배로 부숩니다'], ['매서운 눈', 0.08], ['바위의 결', 0.09], ['꿰뚫어 보기', 0.1], ['빗나가지 않는 손', 0.13]].forEach(([n, v, d], i) => add('hammer', `crit${i + 1}`, 2, -(i + 2), i ? `crit${i}` : 'spd2', up(i + 2, 1.7), ['target', 0], n, d ?? `치명타 확률이 ${pct(v)} 오릅니다`, { crit: v }));
[['온몸으로 치기', 0.8], ['땅을 울리는 힘', 1.2], ['산을 옮기는 힘', 1.8], ['하늘이 무너지는 힘', 2.7]].forEach(([n, v], i) => add('hammer', `heavy${i + 1}`, 3, -(i + 3), i ? `heavy${i}` : 'crit2', up(i + 3, 1.9), ['burst', 0], n, `치명타 공격력이 ${v}배만큼 더 세지고, 충격파가 커집니다`, { critMul: v }));
add('hammer', 'ultra1', 4, -5, 'heavy2', up(5, 1.4), ['star', 0], '하늘을 도는 망치', '5초마다 초치명타가 찹니다. 신이 뛰어올라 한 바퀴 돌며 12배로 내리칩니다', { ultra: 1 });
add('hammer', 'ultra2', 4, -7, 'ultra1 heavy4', up(7, 1.1), ['star', 0], '별을 떨구는 망치', '초치명타의 공격력이 2배가 되고, 충격파가 한 겹 더 퍼집니다', { ultra: 1 });
add('hammer', 'ultra3', 0, -9, 'pow8 ultra2', 30000, ['star', 0], '천지개벽', '초치명타의 공격력이 다시 2배가 되고, 반드시 큰 균열을 냅니다', { ultra: 1 });

// ---- 징 (위로, 왼쪽): 큰 균열이 터질 확률이 줄기입니다 ----
export const CHISELS = ['나무 징', '무쇠 징', '은빛 징', '미스릴 징', '아다만트 징', '황금 징', '여명의 징', '창세의 징'];
[['8% 확률로 큰 균열이 터져 바위가 크게 갈라지고, 조각이 쏟아집니다', 0.08], ['', 0.05], ['', 0.06], ['', 0.06], ['', 0.07], ['', 0.08], ['', 0.1]].forEach(([d, v], i) => add('chisel', `crk${i + 1}`, -1, -(i + 1), i ? `crk${i}` : '', up(i + 1, 1.2), ['chisel', i + 1], CHISELS[i + 1], d || `큰 균열이 터질 확률이 ${pct(v)} 오릅니다`, { crack: v, spike: 1 }));
[['깊이 박힌 징', 1], ['번지는 균열', 1.5], ['땅속까지 울리는 징', 2], ['갈라지는 산', 3], ['하늘과 땅의 틈', 4]].forEach(([n, v], i) => add('chisel', `deep${i + 1}`, -2, -(i + 2), `${i ? `deep${i} ` : ''}crk${i + 2}`, up(i + 2, 1.6), ['crack', 0], n, `큰 균열의 힘이 망치질 ${v}번만큼 더 커집니다`, { deep: v }));
[['고운 부스러기', 0.25], ['결을 따라 쪼개기', 0.3], ['남김없이 모으기', 0.35], ['알찬 조각', 0.4], ['쏟아지는 조각', 0.5]].forEach(([n, v], i) => add('chisel', `yield${i + 1}`, -3, -(i + 2), i ? `yield${i}` : 'deep1', up(i + 2, 1.5), ['stone', 0], n, `신성석 조각을 ${pct(v)} 더 얻습니다`, { stone: v }));
add('chisel', 'faith1', -2, -7, 'deep5', up(7, 0.9), ['faith', 0], '울려 퍼지는 망치 소리', '망치 소리에 용기를 얻은 용사가 신앙을 50% 더 모읍니다', { faith: 0.5 });

// ---- 용사의 장비 (아래로): 네 가지를 한 단계씩 ----
const METALS = ['구리', '철', '은', '미스릴', '아다만트', '오리하르콘'], SLOT = [['charm', '부적', -2, 0.7], ['sword', '검', -1, 1], ['armor', '갑옷', 1, 0.95], ['helm', '투구', 2, 0.8]];
const GEAR_COST = [14, 75, 340, 1300, 4300, 12500];
const TELL = { sword: ['용사가 검을 쥡니다. 베기에 구릿빛이 돕니다', '베기가 커지고, 내려찍기를 익힙니다', '은빛 잔상이 남고, 순간 돌진 연격을 익힙니다', '벨 때마다 푸른 검기가 날아가 모든 적을 함께 벱니다', '때린 자리에서 보랏빛 폭발이 터집니다', '황금빛 기둥이 하늘에서 내리꽂힙니다'] };
/** 장비마다 전투력 말고 더해지는 것 */
export const PERK = { helm: { crit: 0.05 }, armor: { tempo: 0.07 }, charm: { faith: 0.3 } };
for (let t = 0; t < 6; t++) for (const [slot, name, x, m] of SLOT) add('gear', `${slot}${t}`, x, t + 1, t ? `${slot}${t - 1}` : '', GEAR_COST[t] * m, [slot, t], `${METALS[t]} ${name}`, { sword: TELL.sword[t], helm: '용사의 치명타 확률이 5% 오릅니다', armor: '용사가 7% 빨라집니다', charm: '용사가 신앙을 30% 더 모읍니다' }[slot], { slot, tier: t });
add('gear', 'sword6', 0, 7, 'sword5 armor5 helm5 charm5', 30000, ['sword', 6], '여명의 성검', '마왕을 벨 수 있는 검입니다. 베기마다 여명의 빛이 온 전장을 뒤덮습니다', { slot: 'sword', tier: 6 });

export const NODE = Object.fromEntries(NODES.map((n) => [n.id, n]));
const MUL = { force: 1 }, ZERO = { force: 1, maul: 0, quick: 0, crit: 0, critMul: 0, ultra: 0, crack: 0, spike: 0, deep: 0, stone: 0, faith: 0, might: 0, bounty: 0 };
let memo = /** @type {any} */ ({ tree: null, n: -1, built: -1, v: null });
/** 해금한 능력과 마을 건물의 효과를 합친 것 (용사의 장비는 data.js의 heroStats) */
export function stats(S) {
  const ids = Object.keys(S.tree); if (memo.tree === S.tree && memo.n === ids.length && memo.built === S.built) return memo.v;
  const v = /** @type {any} */ ({ ...ZERO }), put = (fx) => { for (const [k, x] of Object.entries(fx)) if (k in MUL) v[k] *= x; else if (k in v) v[k] += x; };
  for (const id of ids) if (NODE[id] && NODE[id].branch !== 'gear') put(NODE[id].fx); for (const o of BUILDINGS.slice(0, S.built ?? 0)) put(o.fx);
  memo = { tree: S.tree, n: ids.length, built: S.built, v }; return v;
}
/** 앞 능력이 모두 열렸는지 */
export const reachable = (S, n) => !S.tree[n.id] && n.from.every((id) => S.tree[id]);
export const canUnlock = (S, n) => reachable(S, n) && S[n.pay] >= n.cost;
