// 룰렛의 규칙: 상자에 쌓인 신성석 조각을 원할 때 부어 불립니다. 칸은 주사위로 키웁니다. 그림은 wheel.js
/** 열두 칸. 처음에는 절반이 1배입니다 */
export const wheel0 = () => [1, 1.5, 1, 2, 1, 1, 1.5, 1, 2, 1, 1.5, 1];
/** 주사위로 칸을 굴렸을 때 [배수, 확률] */
export const ODDS = [[1, 0.3], [1.5, 0.28], [2, 0.22], [3, 0.12], [4, 0.055], [5, 0.025]];
export const TOP_MUL = 5;
export const wheelMean = (S) => S.wheel.reduce((a, b) => a + b, 0) / S.wheel.length;
export const canSpin = (S) => S.heap >= 1;
export const spinSpeed = (S) => (S.spins > 24 ? 1.4 : 1);
/** 쌓인 조각을 룰렛에 붓습니다. 알마다 칸이 정해지고, 불어난 몫은 S.pour에 담겼다가 룰렛이 끝나면 들어옵니다 */
export function spin(S, rnd = Math.random) {
  bankPour(S); const from = Math.floor(S.heap), n = Math.max(8, Math.min(40, Math.round(9 * Math.log10(from + 1)))), balls = /** @type {any[]} */ ([]); let all = 0;
  for (let i = 0; i < n; i++) { const slot = Math.floor(rnd() * S.wheel.length), mul = S.wheel[slot]; balls.push({ slot, mul }); all += mul; }
  const stone = Math.max(from, Math.round(from * all / n)); S.pour = stone; S.heap = 0; S.spins++; return { balls, from, stone, mul: all / n, wheel: [...S.wheel] };
}
export function bankPour(S) { if (S.pour) S.stone += S.pour; S.pour = 0; }
/** 주사위 하나로 칸을 굴립니다. 더 높은 배수가 나왔을 때만 바뀝니다 */
export function rollSlot(S, i, rnd = Math.random) {
  if (S.dice < 1 || !(S.wheel[i] < TOP_MUL)) return 0; S.dice--; let x = rnd(), v = ODDS[0][0]; for (const [m, p] of ODDS) { v = m; if ((x -= p) < 0) break; }
  if (v > S.wheel[i]) S.wheel[i] = v; return v;
}
export const lowSlot = (S) => S.wheel.indexOf(Math.min(...S.wheel));
