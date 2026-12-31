// 용사의 하루와 자동 전투: 화면과 무관한 순수 로직.
// 스스로 사냥터에 나가 싸워 신앙을 모으고, 몇 판 싸우면 야영지에 돌아와 잠깐 쉽니다. 부탁(탑, 마왕)은 다음에 나갈 때 먼저 합니다.
// 그림은 main.js가 이 기록(hero, foes)을 읽어 그립니다.
import { MON, TOWER_TOP, faithOf, flair, floorMon, floorStone, heroStats, power, monHp, prey } from './data.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const HOME = 58, CAMP = { left: 14, seat: 84, dummy: 176 };
const TRIP = 9, REST = 4.5;                        // 한 번 나가서 싸우는 판 수, 야영지에서 쉬는 시간
const SAFE = { dash: 1, blink: 1, rise: 1, slam: 1 };
const DMG = 0.62;                                  // 기본 타격 하나의 세기 (전투력 배율)

/** @param {any} S 저장 상태 @param {(type: string, e?: any) => void} on 사건 @param {() => number} rnd */
export function createBattle(S, on, rnd = Math.random) {
  const hero = { x: HOME, y: 0, face: 1, act: 'run', k: 0, t: 0, hurt: 0, swing: 0, from: 0, dist: 0 };
  /** @type {any[]} */ let foes = [];
  /** @type {any[]} */ let queue = [];
  let state = 'home', clock = 0, mon = prey(S), cur = null, entered = false, waves = 0, want = '', carry = 0, combo = 0;
  let climb = /** @type {any} */ (null), over = 1;               // 탑을 오르는 중: { from }. over: 이 층에 필요한 힘의 몇 배인가
  const rush = () => (climb && over > 1 ? Math.min(4, Math.sqrt(over)) : 1);
  const big = () => mon.side === 'boss' || mon.side === 'guard', alive = () => foes.filter((f) => f.hp > 0);

  function march() {
    state = 'march'; clock = 0; queue = []; cur = null; foes = [];
    hero.act = 'run'; hero.y = 0; hero.face = 1; entered = hero.x < HOME - 1;
  }
  function spawn() {
    if (climb) over = power(S) / mon.need; const n = big() ? 1 : 3, st = heroStats(S);
    // 아직 넘지 못할 층: 물러날 때까지 때려도 한참 남을 만큼 체력이 커집니다
    const tough = climb && over < 1 ? power(S) * DMG * 150 * (1 + st.tempo) * (1 + st.crit * st.critMul) * 1.6 / Math.max(0.3, over) : 0;
    foes = Array.from({ length: n }, (_, i) => {
      const hp = Math.max(monHp(mon), tough);
      return { id: i, x: 252 + i * 34, home: n === 1 ? 160 : 116 + i * 38, y: 0, vy: 0, vx: 0, face: -1, hp, max: hp, act: 'enter', t: 0, cd: 0.8 + i * 0.45 + rnd() * 0.3, flash: 0, squash: 0, gone: 0, seed: rnd() * 10 };
    });
    state = 'fight'; clock = 0;
    on('wave', { mon });
  }
  function hit(f, mul, o = {}) {
    if (!f || f.hp <= 0) return;
    const st = heroStats(S), crit = rnd() < st.crit + (o.sure ? 1 : 0), d = power(S) * DMG * mul * (0.86 + rnd() * 0.28) * (crit ? st.critMul : 1);
    f.hp -= d; if (climb && over < 1) f.hp = Math.max(f.hp, f.max * 0.3); f.flash = 1; f.squash = o.up ? -1 : 1;
    const heavy = mon.side === 'boss' ? 0.15 : mon.side === 'guard' ? 0.3 : 1;
    f.vx += 0.72 * (o.push ?? 50) * hero.face * heavy;
    if (o.up && heavy === 1) f.vy = o.up;
    on('hit', { x: f.x, y: f.y, d, crit, foe: f, kind: o.kind ?? 'slash', face: hero.face });
    if (f.hp <= 0) kill(f);
    if (climb && over >= 3 && !o.all) for (const g of alive()) if (g !== f) hit(g, mul, { ...o, all: 1 });   // 압도하는 층은 한 번에 쓸어버립니다
  }
  function kill(f) {
    f.hp = 0; f.act = 'die'; f.t = 0; f.vy = Math.max(f.vy, 130); f.vx = hero.face * 86;
    S.total++; S.kills[mon.id] = (S.kills[mon.id] ?? 0) + 1; carry += faithOf(S, mon); const n = Math.floor(carry); carry -= n; S.faith += n;
    on('kill', { x: f.x, y: f.y, mon, n });
    if (mon.side === 'boss') { S.won = true; on('won'); }
  }
  // ---- 야영지: 잠깐의 휴식과 몸풀기 ----
  function home() { state = 'home'; climb = null; clock = 0; waves = 0; queue = []; cur = null; foes = []; hero.y = 0; hero.act = 'idle'; hero.t = 0; }
  /** 다음에 갈 곳을 정합니다 */
  function aim() { climb = null; over = 1; if (want === 'tower' && S.tower < TOWER_TOP) { climb = { from: S.tower }; mon = floorMon(S.tower + 1); } else mon = want === 'demon' ? MON.demon : prey(S); want = ''; waves = 0; }
  /** 걸어서 x까지. 도착하면 true */
  function walk(x, v, dt) { const d = x - hero.x; if (Math.abs(d) <= v * dt) { hero.x = x; return true; } hero.face = d > 0 ? 1 : -1; hero.x += hero.face * v * dt; hero.dist += v * dt; hero.act = 'run'; return false; }
  function run(dt) {                                        // 이어 붙인 동작을 차례로
    let left = dt;
    while (left > 0) {
      if (!cur) {
        cur = queue.shift() ?? null; if (cur?.lazy) cur = cur.lazy();
        if (!cur) { if (queue.length) continue; break; }
        cur.t = 0; hero.act = cur.name; hero.t = 0; cur.begin();
      }
      const step = Math.min(left, cur.dur - cur.t); cur.t += step; left -= step;
      hero.k = Math.min(1, cur.t / cur.dur); cur.tick(hero.k, step);
      if (cur.t >= cur.dur - 1e-9 || step <= 0) cur = null;
      if (!cur && !queue.length) break;
    }
  }
  // ---- 용사의 기술: 짧은 동작을 이어 붙입니다 ----
  const goal = (f, side) => clamp(f.x + side * 25, 22, 206);
  function dash(f, name = 'dash', dur = 0.1, mul = 1.3) {
    const side = f.x >= hero.x ? 1 : -1; let done = false;
    return { name, dur, begin() { hero.from = hero.x; hero.to = goal(f, side); hero.face = side; hero.swing++; on('dash', { x: hero.x, to: hero.to }); },
      tick(k) { const e = 1 - (1 - k) ** 2; hero.x = hero.from + (hero.to - hero.from) * e; if (!done && k > 0.5) { done = true; hit(f, mul, { push: 70, kind: 'dash' }); } } };
  }
  const pause = (name, dur, begin) => ({ name, dur, begin: begin ?? (() => {}), tick() {} });
  function slash(f, i, mul = 1) {
    let done = false;
    return { name: `slash${i % 3}`, dur: 0.13, begin() { if (f.hp > 0) hero.face = f.x >= hero.x ? 1 : -1; hero.swing++; on('swing', { x: hero.x, y: hero.y, i, face: hero.face }); },
      tick(k, dt) { hero.x = clamp(hero.x + hero.face * 32 * dt, 22, 206); if (!done && k > 0.3) { done = true; hit(f, mul, { push: i === 2 ? 90 : 34 }); if (flair(S) > 3) { on('wavecut', { x: hero.x, y: hero.y, face: hero.face }); for (const g of alive()) if (g !== f) hit(g, mul * 0.6, { push: 16, kind: 'wave' }); } } } };
  }
  function plan() {
    const live = alive(); if (!live.length) return;
    const f = live.reduce((a, b) => (Math.abs(a.x - hero.x) < Math.abs(b.x - hero.x) ? a : b)), far = Math.abs(f.x - hero.x) > 38;
    if (far) { queue.push(pause('crouch', 0.08), dash(f)); return; }
    // 검이 좋아질수록 기술이 늘어납니다: 연속 베기 -> 내려찍기 -> 순간 돌진 -> 회전 베기 -> 마무리 일격
    const L = flair(S), r = rnd() * [0.4, 0.4, 0.6, 0.8, 0.9, 1, 1, 1][L]; combo++;
    if (L > 4 && combo % (L > 6 ? 3 : 5) === 0) { finale(); return; }
    if (r < 0.4) queue.push(slash(f, 0), slash(f, 1), slash(f, 2, 1.3), pause('rest', 0.12));
    else if (r < 0.6) {                                   // 올려 베고, 내려찍기
      let up = false, down = false;
      queue.push(pause('crouch', 0.06), { name: 'rise', dur: 0.22, begin() { hero.face = f.x >= hero.x ? 1 : -1; hero.swing++; on('swing', { x: hero.x, y: 0, i: 3, face: hero.face }); },
        tick(k) { hero.y = 34 * (1 - (1 - k) ** 2); if (!up && k > 0.25) { up = true; hit(f, 1.1, { up: 165, push: 10 }); } } },
      pause('hang', 0.07),
      { name: 'slam', dur: 0.09, begin() {}, tick(k) { hero.y = 34 * (1 - k * k); if (!down && k > 0.85) { down = true; hero.y = 0; on('slam', { x: hero.x + hero.face * 12 }); for (const g of alive()) if (Math.abs(g.x - hero.x) < 48) hit(g, 1.2, { up: 110, push: 60, kind: 'slam' }); } } },
      pause('land', 0.14, () => { hero.y = 0; }));
    } else if (r < 0.8) {                                 // 순간 돌진 연격
      queue.push(pause('crouch', 0.07));
      for (let i = 0; i < 4; i++) queue.push({ lazy: () => { const l = alive(); return l.length ? dash(l[Math.floor(rnd() * l.length)], 'blink', 0.065, 0.95) : null; } });
      queue.push(pause('rest', 0.12));
    } else {
      let n = 0;
      queue.push({ name: 'spin', dur: 0.34, begin() { hero.swing++; on('swing', { x: hero.x, y: 0, i: 4, face: hero.face }); },
        tick(k) { if (k * 3 > n) { n++; for (const g of alive()) if (Math.abs(g.x - hero.x) < 44) hit(g, 0.85, { push: 24 }); } } }, pause('rest', 0.1));
    }
  }
  /** 마무리 일격: 높이 뛰어올라 온 전장을 내리칩니다 */
  function finale() {
    let down = false; queue.push(pause('crouch', 0.12), { name: 'rise', dur: 0.24, begin() { hero.swing++; on('swing', { x: hero.x, y: 0, i: 3, face: hero.face }); }, tick(k) { hero.y = 46 * (1 - (1 - k) ** 2); } }, pause('hang', 0.12, () => on('gather', { x: hero.x, y: 46 })),
      { name: 'slam', dur: 0.09, begin() {}, tick(k) { hero.y = 46 * (1 - k * k); if (!down && k > 0.85) { down = true; hero.y = 0; on('finale', { x: hero.x, foes: alive().map((g) => g.x) }); for (const g of alive()) hit(g, 2.2, { up: 130, push: 40, kind: 'slam', sure: 1 }); } } }, pause('land', 0.2, () => { hero.y = 0; }));
  }
  function strike(f) {
    if (state !== 'fight') return;
    if (SAFE[hero.act]) { on('dodge', { x: hero.x, y: hero.y }); return; }
    hero.hurt = 1; hero.x = clamp(hero.x + f.face * 4, 18, 222);   // 신의 가호: 밀려날 뿐 쓰러지지 않습니다
    on('hurt', { x: hero.x, y: hero.y });
  }

  home(); hero.x = CAMP.seat;

  const B = {
    hero, get foes() { return foes; }, get state() { return state; }, get mon() { return mon; }, /** 탑을 오르는 중 */ get climb() { return climb; }, /** 지금 싸우는 곳: 지역 1~7, 탑은 11~16 */ get place() { return mon.region + (climb ? 10 : 0); }, get clock() { return clock; },
    get away() { return state === 'march' || state === 'fight' || state === 'clear' || state === 'wall' || state === 'back'; },
    get camp() { return state === 'home' || state === 'answer' || state === 'leave' || state === 'return'; },
    /** 부탁: 'tower'나 'demon'. 다음에 나갈 때 먼저 합니다. 같은 것을 다시 부르면 취소 */
    get want() { return want; }, ask(id) { want = want === id ? '' : id; if (state === 'home' && want) clock = Math.max(clock, REST); }, /** 마왕과 싸우러 갔는지 */ get duel() { return mon.id === 'demon' && state !== 'home'; },
    /** 지금 층만 끝내고 내려옵니다 */ comeDown() { if (climb) climb.stop = true; },
    /** 화면이 새 장소로 바뀐 뒤: 사냥터에 들어서거나 야영지로 돌아옵니다 */
    arrive(home) { if (home) { state = 'return'; hero.x = -24; hero.face = 1; } else { hero.x = -24; march(); entered = true; } clock = 0; foes = []; },
    tick(dt) {
      const fast = (1 + heroStats(S).tempo) * rush(); clock += dt; hero.t += dt * fast;
      hero.hurt = Math.max(0, hero.hurt - dt * 6);
      for (const f of foes) {
        f.t += dt; f.flash = Math.max(0, f.flash - dt * 13); f.x += f.vx * dt; f.vx *= Math.exp(-7 * dt);
        if (f.y > 0 || f.vy > 0) { f.y += f.vy * dt; f.vy -= 720 * dt; if (f.y <= 0) { f.y = 0; f.vy = 0; f.squash = 1; } }
        if (f.act !== 'enter') {              // 화면 가운데로 살짝 모이고, 서로 겹치지 않게
          f.x += ((f.x > 158 ? 158 - f.x : f.x < 64 ? 64 - f.x : 0) * 4) * dt;
          if (f.hp > 0) for (const g of foes) if (g !== f && g.hp > 0 && Math.abs(g.x - f.x) < 31) f.x += (f.x > g.x || (f.x === g.x && f.id > g.id) ? 1 : -1) * 95 * dt;
          f.x = clamp(f.x, 24, 216); }
        if (f.act === 'die') { f.gone = Math.min(1, f.t / 0.42); continue; }
        if (f.act === 'enter') { f.x += (f.home - f.x) * (1 - Math.exp(-7 * dt)); if (Math.abs(f.x - f.home) < 3) { f.act = 'idle'; f.t = 0; } continue; }
        if (state !== 'fight') { f.act = 'idle'; continue; }
        const d = hero.x - f.x, reach = mon.side === 'boss' ? 52 : mon.side === 'guard' ? 38 : 32;
        if (f.act === 'idle') {
          f.face = d < 0 ? -1 : 1; f.cd -= dt;
          if (Math.abs(d) > reach && f.y === 0) f.x += f.face * (big() ? 28 : 24) * dt;
          if (f.cd <= 0 && f.y === 0 && Math.abs(d) < reach + 28) { f.act = 'wind'; f.t = 0; }
        } else if (f.act === 'wind' && f.t > 0.36) { f.act = 'lunge'; f.t = 0; f.did = false; }
        else if (f.act === 'lunge') {
          if (!f.did && f.t > 0.07) { f.did = true; if (Math.abs(d) < reach + 32) strike(f); on('lunge', { x: f.x, face: f.face, mon }); }
          if (f.t > 0.26) { f.act = 'idle'; f.t = 0; f.cd = (mon.side === 'boss' ? 1.25 : 1.35) + rnd() * 0.5; }
        }
      }
      const v = 200 * dt * fast;
      if (state === 'home') {
        if (walk(CAMP.seat, 62, dt)) { hero.act = 'sit'; hero.face = -1; }
        if (clock > REST) { aim(); state = 'answer'; clock = 0; hero.act = 'pose'; hero.t = 0; hero.face = 1; on('depart', { mon, climb }); }
      } else if (state === 'answer') { if (clock > 0.6) { state = 'leave'; hero.act = 'run'; } }
      else if (state === 'leave' || state === 'back') {      // 사냥터는 왼쪽에 있습니다
        const out = state === 'leave'; hero.face = -1; hero.act = 'run'; hero.dist += v; hero.x += hero.face * v;
        if (hero.x < -24) { state = 'wait'; hero.x = Math.min(hero.x, -24); on('travel', { home: !out }); }
      } else if (state === 'return') {
        hero.act = 'run'; hero.face = 1; hero.dist += v; hero.x += v;
        if (hero.x >= 100) { const up = climb; home(); on('deliver', { x: hero.x, climb: up }); }
      } else if (state === 'march') {                       // 오른쪽으로 달려 나가 다음 전장의 왼쪽에서 등장
        hero.dist += v; hero.act = 'run'; hero.face = 1; hero.x += v;
        if (!entered && hero.x > 262) { entered = true; hero.x = -24; on('enter'); }
        else if (entered && hero.x >= HOME) { hero.x = HOME; spawn(); }
      } else if (state === 'fight') {
        let left = dt * fast;
        while (left > 0) { const d = Math.min(left, 1 / 60); left -= d; if (!cur && !queue.length) plan(); run(d); }
        if (climb && over < 1 && clock > 5) { state = 'wall'; clock = 0; queue = []; cur = null; hero.y = 0; hero.act = 'crouch'; hero.t = 0; hero.hurt = 1; on('wall', { floor: mon.floor, from: climb.from, need: mon.need }); return; }
        if (!alive().length) { if (climb) { const n = mon.floor, stone = floorStone(S, n); S.tower = n; S.stone += stone; on('floor', { n, stone, x: hero.x, from: climb.from, boss: mon.side === 'guard' }); }
          state = 'clear'; clock = 0; hero.act = 'pose'; hero.t = 0; hero.y = 0; queue = []; cur = null; on('clear', { mon }); }
      } else if (state === 'wall') { if (clock > 1.5) { state = 'back'; clock = 0; }
      } else if (state === 'clear' && climb) {
        if (clock > (mon.side === 'guard' ? 1 : 0.5) / rush()) { if (climb.stop || S.tower >= TOWER_TOP) { state = 'back'; clock = 0; } else { const was = mon.region; mon = floorMon(S.tower + 1); if (mon.region !== was) { state = 'wait'; on('travel', { home: false }); } else march(); } }
      } else if (state === 'clear') {
        if (clock > (mon.side === 'boss' ? 3 : 0.4)) { const better = prey(S), other = better.region !== mon.region; if (mon.side === 'boss' || ++waves >= TRIP || want) { state = 'back'; clock = 0; } else if (other) { mon = better; state = 'wait'; on('travel', { home: false }); } else { mon = better; march(); } }
      }
    },
  };
  return B;
}
