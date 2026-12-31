// 마을 재건: 탑에서 구한 사람들이 야영지 뒤에 짓는 건물의 규칙. 그림은 village-art.js
/** 짓는 차례. people: 필요한 주민, cost: 드는 신성석 조각, fx: 능력 나무와 같은 효과 */
export const BUILDINGS = [
  { id: 'well', name: '우물', people: 5, cost: 40, desc: '신성석 조각을 10% 더 얻습니다', fx: { stone: 0.1 } },
  { id: 'cabin', name: '통나무집', people: 12, cost: 110, desc: '용사가 신앙을 10% 더 모읍니다', fx: { faith: 0.1 } },
  { id: 'farm', name: '밀밭', people: 20, cost: 260, desc: '용사가 신앙을 15% 더 모읍니다', fx: { faith: 0.15 } },
  { id: 'smithy', name: '마을 대장간', people: 30, cost: 600, desc: '용사의 전투력이 10% 오릅니다', fx: { might: 0.1 } },
  { id: 'house', name: '이층집', people: 40, cost: 1200, desc: '신성석 조각을 15% 더 얻습니다', fx: { stone: 0.15 } },
  { id: 'market', name: '시장', people: 52, cost: 2200, desc: '탑에서 얻는 신성석 조각이 50% 늘어납니다', fx: { bounty: 0.5 } },
  { id: 'chapel', name: '기도당', people: 66, cost: 4000, desc: '용사가 신앙을 30% 더 모읍니다', fx: { faith: 0.3 } },
  { id: 'watch', name: '망루', people: 74, cost: 6500, desc: '용사의 전투력이 10% 오릅니다', fx: { might: 0.1 } },
  { id: 'wall', name: '성벽', people: 84, cost: 9500, desc: '용사의 전투력이 15% 오릅니다', fx: { might: 0.15 } },
  { id: 'castle', name: '왕성', people: 95, cost: 14000, desc: '망치의 공격력이 2배가 됩니다', fx: { force: 2 } },
];
/** 탑에서 구한 사람: 층마다 한 명, 파수꾼이 지키던 층에서는 여섯 명 */
export const people = (S) => S.tower + 5 * Math.floor(S.tower / 10);
export const nextBuilding = (S) => BUILDINGS[S.built];
export const canBuild = (S) => { const b = nextBuilding(S); return !!b && people(S) >= b.people && S.stone >= b.cost; };
export const placeName = (S) => (S.built > 9 ? '용사의 왕국' : S.built > 6 ? '번성한 마을' : S.built > 3 ? '용사의 마을' : S.built > 1 ? '작은 마을' : '용사의 야영지');
