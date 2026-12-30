// 담금질 직전에 넣는 재료: 몬스터의 부산물마다 장비에 붙는 효과가 다릅니다. 같은 효과도 장비마다 더해집니다
export const MIX_COST = 10;
export const MIX = {
  slime: { name: '끈적이는', color: 0x7e91e8, desc: '부산물을 하나 더 얻을 확률 +12%', fx: { luck: 0.12 } },
  rabbit: { name: '날쌘', color: 0xddc7ed, desc: '용사의 속도 +6%', fx: { tempo: 0.06 } },
  goblin: { name: '욕심쟁이', color: 0xffc84a, desc: '탑에서 얻는 신성석 +10%', fx: { bounty: 0.1 } },
  spider: { name: '예리한', color: 0xf37075, desc: '치명타 확률 +5%', fx: { crit: 0.05 } },
  bat: { name: '밤을 나는', color: 0x8a7ad8, desc: '사냥터를 오가는 걸음 +30%', fx: { travel: 0.3 } },
  skeleton: { name: '저주받은', color: 0xb060e0, desc: '탑의 파수꾼과 마왕에게 주는 데미지 +15%', fx: { bane: 0.15 } },
  hound: { name: '불타는', color: 0xff7a2a, desc: '맞은 적이 불타 데미지의 20%를 더 입음', fx: { burn: 0.2 } },
  golem: { name: '용암의', color: 0xff4a30, desc: '치명타 데미지 +0.3배', fx: { critMul: 0.3 } },
  wisp: { name: '얼어붙은', color: 0x7fe0ff, desc: '맞은 적이 얼어 느려지고 데미지를 12% 더 입음', fx: { chill: 0.12 } },
  yeti: { name: '설산의', color: 0xd8f0ff, desc: '용사의 전투력 +4%', fx: { might: 0.04 } },
  knight: { name: '어둠의', color: 0x9a5ad0, desc: '용사의 전투력 +7%', fx: { might: 0.07 } },
  wyvern: { name: '천둥의', color: 0xffe66a, desc: '때릴 때 8% 확률로 벼락이 떨어짐', fx: { bolt: 0.08 } },
};
/** 용사가 두른 장비의 효과를 합칩니다 */
export const wornMix = (gear) => { const o = {}; for (const g of Object.values(gear ?? {})) for (const [k, v] of Object.entries(MIX[g?.mix]?.fx ?? {})) o[k] = (o[k] ?? 0) + v; return o; };
