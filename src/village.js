// 마을 재건: 탑에서 구한 사람들이 야영지 뒤에 짓는 건물의 규칙. 그림은 village-art.js
/** 짓는 차례. people: 필요한 주민, metal과 ingot: 드는 주괴, fx: 능력 나무와 같은 효과 */
export const BUILDINGS = [
  { id: 'well', name: '우물', people: 5, metal: 0, ingot: 10, desc: '피버 게이지가 10% 더 찹니다', fx: { fgain: 0.1 } },
  { id: 'cabin', name: '통나무집', people: 12, metal: 0, ingot: 25, desc: '광석을 10% 더 얻습니다', fx: { ore: 0.1 } },
  { id: 'farm', name: '밀밭', people: 20, metal: 1, ingot: 25, desc: '사냥터를 오가는 걸음이 30% 빨라집니다', fx: { travel: 0.3 } },
  { id: 'smithy', name: '마을 대장간', people: 30, metal: 1, ingot: 45, desc: '주괴를 10% 더 얻습니다', fx: { yield: 0.1 } },
  { id: 'house', name: '이층집', people: 40, metal: 2, ingot: 45, desc: '광석을 15% 더 얻습니다', fx: { ore: 0.15 } },
  { id: 'market', name: '시장', people: 52, metal: 2, ingot: 70, desc: '네임드가 주는 신성석이 20% 늘어납니다', fx: { bounty: 0.2 } },
  { id: 'chapel', name: '기도당', people: 66, metal: 3, ingot: 90, desc: '신성석을 20% 더 얻습니다', fx: { stone: 0.2 } },
  { id: 'watch', name: '망루', people: 80, metal: 4, ingot: 110, desc: '용사의 전투력이 10% 오릅니다', fx: { might: 0.1 } },
  { id: 'wall', name: '성벽', people: 95, metal: 4, ingot: 150, desc: '용사의 전투력이 15% 오릅니다', fx: { might: 0.15 } },
  { id: 'castle', name: '왕성', people: 115, metal: 5, ingot: 220, desc: '곡괭이 데미지가 2배가 됩니다', fx: { dmg: 2 } },
];
/** 탑에서 구한 사람: 층마다 한 명, 파수꾼이 지키던 층에서는 여섯 명 */
export const people = (S) => S.tower + 5 * Math.floor(S.tower / 10);
export const nextBuilding = (S) => BUILDINGS[S.built];
export const canBuild = (S) => { const b = nextBuilding(S); return !!b && people(S) >= b.people && S.ingot[b.metal] >= b.ingot; };
export const placeName = (S) => (S.built > 9 ? '용사의 왕국' : S.built > 6 ? '번성한 마을' : S.built > 3 ? '용사의 마을' : S.built > 1 ? '작은 마을' : '용사의 야영지');
