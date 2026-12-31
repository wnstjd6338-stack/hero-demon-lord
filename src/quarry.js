// 신이 신성석 바위를 부수는 규칙: 징에 망치질, 치명타, 5초마다 초치명타, 큰 균열. 화면을 모르므로 밸런스 점검도 같은 것을 씁니다.
import * as D from './data.js';
/** 한 번의 망치질 가운데 징을 때리는 순간 (0~1) */
export const HIT = { hit: 0.62, crit: 0.64, ultra: 0.66 };
export const ULTRA_EVERY = 5, FORM = 1.9;                 // 초치명타가 차는 시간, 바위가 무너지고 새 바위가 솟는 시간
/** 바위가 바뀌는 차례(0~1): 무너짐이 끝나고 솟기 시작, 다 솟음, 징이 박힘 */
export const STEP = { rise: 0.45, up: 0.72, nail: 0.84 };
/** 초치명타가 닿는 순간 시간이 멈추는 길이(초) */
export const STILL = 0.16;
export function createQuarry(S, on, rnd = Math.random) {
  let carry = 0;
  const Q = {
    /** 지금 하는 동작과 그 진행(0~1). form은 새 바위가 솟는 중이면 0~1 */ act: 'hit', k: 0.02, n: 0, form: 1, charge: 0, landed: false, still: 0,
    get left() { return Math.max(0, S.rock.hp / D.rockHp(S.rock.n)); },
    tick(dt) {
      if (Q.still > 0) { Q.still -= dt; if (Q.still <= 0) { Q.still = 0; land(D.stats(S)); } return; }
      const st = D.stats(S); if (st.ultra) Q.charge = Math.min(ULTRA_EVERY, Q.charge + dt);
      if (Q.form < 1) { const was = Q.form; Q.form = Math.min(1, Q.form + dt / FORM); if (was < STEP.nail && Q.form >= STEP.nail) on('nail', {}); if (Q.form < 1) return; Q.k = 0; Q.landed = false; }
      const dur = Q.act === 'ultra' ? 1.9 : D.swingEvery(S) * (Q.act === 'crit' ? 1.12 : 1); Q.k += dt / dur;
      if (!Q.landed && Q.k >= HIT[Q.act]) { Q.landed = true; if (Q.act === 'ultra') { Q.k = HIT.ultra; Q.still = STILL; on('still', {}); return; } land(st); if (Q.form < 1) return; }
      if (Q.k >= 1) { Q.k = Math.min(0.2, Q.k - 1); Q.landed = false; Q.n++; Q.act = st.ultra && Q.charge >= ULTRA_EVERY ? 'ultra' : rnd() < st.crit ? 'crit' : 'hit'; if (Q.act === 'ultra') { Q.charge = 0; on('leap', {}); } }
    },
  };
  function land(st) {
    const R = S.rock, max = D.rockHp(R.n), ultra = Q.act === 'ultra', crit = Q.act === 'crit', split = rnd() < st.crack || (ultra && st.ultra > 2);
    const blow = D.force(S) * (0.9 + rnd() * 0.2) * (ultra ? 6 * 2 ** st.ultra : crit ? 2.5 + st.critMul : 1), d = blow + (split ? D.force(S) * (4 + st.deep) * (ultra ? 3 : crit ? 1.6 : 1) : 0), did = Math.min(R.hp, d);
    R.hp -= d; let gain = D.rockStone(S, R.n) * did / max * (split ? 1.5 : 1); const broke = R.hp <= 0; if (broke) gain += D.rockStone(S, R.n) * 0.35;
    carry += gain; const n = Math.floor(carry); carry -= n; S.heap += n; on('land', { kind: Q.act, split, d, n, broke, left: Math.max(0, R.hp / max) });
    if (broke) { S.rock = { n: R.n + 1, hp: D.rockHp(R.n + 1) }; Q.form = 0; Q.k = 0; Q.landed = false; Q.act = 'hit'; on('break', { n: R.n }); }
  }
  return Q;
}
