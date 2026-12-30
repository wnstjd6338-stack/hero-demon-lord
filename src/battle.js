// 용사의 하루와 자동 전투: 화면과 무관한 순수 로직.
// 평소에는 야영지에서 수련하고 쉽니다. S.hunt(부탁받은 사냥)가 생기면 다녀와서 부산물을 전합니다.
// 그림은 main.js가 이 기록(hero, foes)을 읽어 그립니다.
import { MON, TOWER_TOP, floorMon, floorStone, power, monHp, stats, takeGift } from './data.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const HOME = 58, CAMP = { left: 14, seat: 84, dummy: 176 }, COUNTER = 240 + 50;   // COUNTER: 대장간에서 장비를 받는 자리
const EDGE = 236;                                  // 야영지와 대장간의 경계: 대장간에서 이 밖으로 나가면 바로 사냥터로 바뀝니다
const SAFE = { dash: 1, blink: 1, rise: 1, slam: 1 };
const DMG = 0.62;                                  // 기본 타격 하나의 세기 (전투력 배율)

/** @param {any} S 저장 상태 @param {(type: string, e?: any) => void} on 사건 @param {() => number} rnd */
export function createBattle(S, on, rnd = Math.random) {
  const hero = { x: HOME, y: 0, face: 1, act: 'run', k: 0, t: 0, hurt: 0, swing: 0, from: 0, dist: 0 };
  /** @type {any[]} */ let foes = [];
  /** @type {any[]} */ let queue = [];
  let state = 'home', called = false, clock = 0, mon = MON[S.hunt?.id ?? 'slime'], mood = 'rest', moodT = 3, cur = null, entered = false, smite = 0;
  let climb = /** @type {any} */ (null), over = 1;               // 탑을 오르는 중: { from }. over: 이 층에 필요한 힘의 몇 배인가
  const rush = () => (climb && over > 1 ? Math.min(4, Math.sqrt(over)) : 1);
  const big = () => mon.side === 'boss' || mon.side === 'guard', alive = () => foes.filter((f) => f.hp > 0);

  function march() {
    state = 'march'; clock = 0; queue = []; cur = null; foes = [];
    hero.act = 'run'; hero.y = 0; hero.face = 1; entered = hero.x < HOME - 1;
  }
  function spawn() {
    if (climb) over = power(S) / mon.need; const n = big() ? 1 : 3 + stats(S).mob, st = stats(S);
    // 아직 넘지 못할 층: 물러날 때까지 때려도 한참 남을 만큼 체력이 커집니다
    const tough = climb && over < 1 ? power(S) * DMG * 150 * (1 + st.tempo) * (1 + (0.2 + st.crit) * (1 + st.critMul)) * (1 + st.burn) * (big() ? 1 + st.bane : 1) * (1 + st.chill) / Math.max(0.3, over) : 0;
    foes = Array.from({ length: n }, (_, i) => {
      const hp = Math.max(monHp(mon), tough);
      return { id: i, x: 252 + i * 34, home: n === 1 ? 160 : (n > 3 ? 104 : 116) + i * (n > 3 ? 33 : 38), y: 0, vy: 0, vx: 0, face: -1, hp, max: hp, act: 'enter', t: 0, cd: 0.8 + i * 0.45 + rnd() * 0.3, flash: 0, burn: 0, cold: 0, squash: 0, gone: 0, seed: rnd() * 10 };
    });
    state = 'fight'; clock = 0;
    on('wave', { mon });
  }
  function hit(f, mul, o = {}) {
    if (!f || f.hp <= 0) return;
    const st = stats(S), crit = rnd() < 0.2 + st.crit, d = power(S) * DMG * mul * (0.86 + rnd() * 0.28) * (crit ? 2 + st.critMul : 1) * (big() ? 1 + st.bane : 1) * (f.cold > 0 ? 1 + st.chill : 1);
    f.hp -= d; if (climb && over < 1) f.hp = Math.max(f.hp, f.max * 0.3); f.flash = 1; if (st.burn) f.burn += d * st.burn; if (st.chill) f.cold = 1.5; f.squash = o.up ? -1 : 1;
    const heavy = mon.side === 'boss' ? 0.15 : mon.side === 'guard' ? 0.3 : 1;
    f.vx += 0.72 * (o.push ?? 50) * hero.face * heavy;
    if (o.up && heavy === 1) f.vy = o.up;
    on('hit', { x: f.x, y: f.y, d, crit, foe: f, kind: o.kind ?? 'slash', face: hero.face });
    if (f.hp > 0 && st.bolt && o.kind !== 'bolt' && rnd() < st.bolt) { on('smite', { x: f.x }); hit(f, 2.5, { push: 10, kind: 'bolt' }); return; }
    if (f.hp <= 0) kill(f);
    if (climb && over >= 3 && !o.all) for (const g of alive()) if (g !== f) hit(g, mul, { ...o, all: 1 });   // 압도하는 층은 한 번에 쓸어버립니다
  }
  function kill(f) {
    f.hp = 0; f.act = 'die'; f.t = 0; f.vy = Math.max(f.vy, 130); f.vx = hero.face * 86;
    S.total++; if (climb) { on('kill', { x: f.x, y: f.y, mon, n: 0 }); return; } S.kills[mon.id] = (S.kills[mon.id] ?? 0) + 1;
    const st = stats(S), n = (rnd() < 0.6 ? 1 : 0) + st.loot + (rnd() < 0.15 + st.luck ? 1 : 0);
    if (S.hunt) S.hunt.got += n;
    on('kill', { x: f.x, y: f.y, mon, n });
    if (mon.side === 'boss') { S.won = true; on('won'); }
  }
  // ---- 야영지: 수련과 휴식 ----
  function home() { state = 'home'; climb = null; clock = 0; queue = []; cur = null; foes = []; hero.y = 0; hero.act = 'idle'; hero.t = 0; mood = 'rest'; moodT = 5; }
  function practice(i, mul) {
    let done = false;
    return { name: `slash${i % 3}`, dur: 0.15, begin() { hero.face = 1; hero.swing++; on('swing', { x: hero.x, y: 0, i, face: 1 }); }, tick(k) { if (!done && k > 0.3) { done = true; on('train', { x: CAMP.dummy, big: mul > 1 }); } } };
  }
  function drill() {
    const r = rnd(); queue.push(pause('idle', 0.5 + rnd() * 0.5));
    if (r < 0.35) queue.push(practice(0, 1), pause('idle', 0.25), practice(1, 1));
    else if (r < 0.75) queue.push(practice(0, 1), practice(1, 1), practice(2, 2));
    else { let down = false; queue.push(pause('crouch', 0.12), { name: 'rise', dur: 0.24, begin() { hero.swing++; on('swing', { x: hero.x, y: 0, i: 3, face: 1 }); }, tick(k) { hero.y = 30 * (1 - (1 - k) ** 2); } }, pause('hang', 0.08), { name: 'slam', dur: 0.1, begin() {}, tick(k) { hero.y = 30 * (1 - k * k); if (!down && k > 0.85) { down = true; hero.y = 0; on('train', { x: CAMP.dummy, big: true }); } } }, pause('land', 0.16, () => { hero.y = 0; })); }
  }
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
      tick(k, dt) { hero.x = clamp(hero.x + hero.face * 32 * dt, 22, 206); if (!done && k > 0.3) { done = true; hit(f, mul, { push: i === 2 ? 90 : 34 }); if (stats(S).wave) { on('wavecut', { x: hero.x, y: hero.y, face: hero.face }); for (const g of alive()) if (g !== f) hit(g, mul * 0.6, { push: 16 }); } } } };
  }
  function plan() {
    const live = alive(); if (!live.length) return;
    const f = live.reduce((a, b) => (Math.abs(a.x - hero.x) < Math.abs(b.x - hero.x) ? a : b)), far = Math.abs(f.x - hero.x) > 38;
    if (far) { queue.push(pause('crouch', 0.08), dash(f)); return; }
    const r = rnd();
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
  function strike(f) {
    if (state !== 'fight') return;
    if (SAFE[hero.act]) { on('dodge', { x: hero.x, y: hero.y }); return; }
    hero.hurt = 1; hero.x = clamp(hero.x + f.face * 4, 18, 222);   // 신의 가호: 밀려날 뿐 쓰러지지 않습니다
    on('hurt', { x: hero.x, y: hero.y });
  }

  if (S.hunt) { hero.x = -24; march(); entered = true; } else { home(); hero.x = CAMP.seat; }

  const B = {
    hero, get foes() { return foes; }, get state() { return state; }, get mon() { return mon; }, /** 탑을 오르는 중 */ get climb() { return climb; }, /** 지금 싸우는 곳: 지역 1~7, 탑은 11~16 */ get place() { return mon.region + (climb ? 10 : 0); }, get clock() { return clock; },
    get mood() { return mood; }, get away() { return state === 'march' || state === 'fight' || state === 'clear' || state === 'wall' || state === 'back'; },
    /** 새 부탁을 바로 들을 수 있는지 */ get free() { return state === 'home' && hero.act !== 'pose' && !S.gift; }, /** 야영지가 보이는지 */ /** 대장간 쪽에 있는지: 화면이 대장간을 비춥니다 */ get visit() { return state === 'fetch' || state === 'take' || state === 'ask' || ((state === 'stroll' || state === 'leave') && hero.x > EDGE); },
    /** 지상을 걷는 중 */ get errand() { return state === 'fetch' || state === 'take' || state === 'ask' || state === 'stroll' || state === 'leave'; }, get camp() { return state === 'home' || state === 'fetch' || state === 'take' || state === 'ask' || state === 'stroll' || state === 'answer' || state === 'leave' || state === 'return' || (state === 'wait' && !!S.hunt && S.hunt.got < S.hunt.want); },
    /** S.hunt를 정한 뒤 부르면 대답하고 떠납니다. call이면 대장장이가 불러서, 대장간에 들러 부탁을 듣고 갑니다 */
    go(call = false) { if (state !== 'home' && state !== 'stroll') return; mon = MON[S.hunt.id]; if (call) { called = true; state = 'fetch'; clock = 0; queue = []; cur = null; hero.y = 0; on('call', { mon }); return; } state = 'answer'; clock = 0; queue = []; cur = null; hero.y = 0; hero.act = 'pose'; hero.t = 0; hero.face = 1; },
    /** 탑으로. 막힐 때까지, 또는 다른 부탁이 올 때까지 오릅니다 */
    climbUp() { if (state !== 'home' || S.tower >= TOWER_TOP) return; climb = { from: S.tower }; mon = floorMon(S.tower + 1); over = 1; state = 'answer'; clock = 0; queue = []; cur = null; hero.y = 0; hero.act = 'pose'; hero.t = 0; hero.face = 1; },
    /** 지금 층만 끝내고 내려옵니다 */ comeDown() { if (climb) climb.stop = true; },
    /** 화면이 새 장소로 바뀐 뒤: 사냥터에 들어서거나 야영지로 돌아옵니다 */
    arrive(home) { if (home) { state = 'return'; hero.x = -24; hero.face = 1; } else { hero.x = -24; march(); entered = true; } clock = 0; foes = []; },
    tick(dt) {
      const fast = (1 + stats(S).tempo) * rush(); clock += dt; hero.t += dt * fast;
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
        if (f.cold > 0) f.cold -= dt;
        if (f.burn > 0) { const b = Math.min(f.burn, Math.max(f.burn * 2.2, f.max * 0.002) * dt); f.burn -= b; f.hp -= b; if (climb && over < 1) f.hp = Math.max(f.hp, f.max * 0.3); if (b > 0 && rnd() < dt * 14) on('burn', { x: f.x, y: f.y }); if (f.hp <= 0) { kill(f); continue; } }
        if (state !== 'fight') { f.act = 'idle'; continue; }
        const d = hero.x - f.x, reach = mon.side === 'boss' ? 52 : mon.side === 'guard' ? 38 : 32, slow = f.cold > 0 ? 0.5 : 1;
        if (f.act === 'idle') {
          f.face = d < 0 ? -1 : 1; f.cd -= dt * slow;
          if (Math.abs(d) > reach && f.y === 0) f.x += f.face * (big() ? 28 : 24) * slow * dt;
          if (f.cd <= 0 && f.y === 0 && Math.abs(d) < reach + 28) { f.act = 'wind'; f.t = 0; }
        } else if (f.act === 'wind' && f.t > 0.36) { f.act = 'lunge'; f.t = 0; f.did = false; }
        else if (f.act === 'lunge') {
          if (!f.did && f.t > 0.07) { f.did = true; if (Math.abs(d) < reach + 32) strike(f); on('lunge', { x: f.x, face: f.face, mon }); }
          if (f.t > 0.26) { f.act = 'idle'; f.t = 0; f.cd = (mon.side === 'boss' ? 1.25 : 1.35) + rnd() * 0.5; }
        }
      }
      const v = 180 * dt * fast * (1 + stats(S).travel);
      if (state === 'home' && S.gift && !cur && !queue.length && hero.act !== 'pose') { state = 'fetch'; clock = 0; hero.y = 0; on('fetch'); }
      if (state === 'fetch') { if (walk(COUNTER, v * 0.75 / dt, dt)) { state = 'take'; clock = 0; hero.act = 'idle'; hero.t = 0; hero.face = 1; if (called) { called = false; state = 'ask'; on('ask', { mon }); } else on('take', { x: hero.x }); } }
      else if (state === 'take') { if (clock > 0.75 && hero.act !== 'pose') { hero.act = 'pose'; hero.t = 0; const gift = S.gift; on('wear', { x: hero.x, gift, dice: takeGift(S) }); } if (clock > 1.5) { state = 'stroll'; clock = 0; } }
      else if (state === 'ask') { if (clock > 1.5 && hero.act !== 'pose') { hero.act = 'pose'; hero.t = 0; on('accept', { mon }); } if (clock > 2.3) { state = 'leave'; clock = 0; } }
      else if (state === 'stroll') { if (walk(CAMP.seat + 30, v * 0.75 / dt, dt)) home(); }
      else if (state === 'home') {
        if ((moodT -= dt) <= 0 && !cur && !queue.length) { mood = mood === 'rest' ? 'train' : 'rest'; moodT = mood === 'rest' ? 7 + rnd() * 4 : 13 + rnd() * 5; }
        if (mood === 'train') { if (cur || queue.length || walk(CAMP.dummy - 27, 62, dt)) { hero.face = 1; if (!cur && !queue.length) drill(); run(dt); } }
        else if (cur || queue.length) run(dt);
        else if (walk(CAMP.seat, 62, dt)) { hero.act = 'sit'; hero.face = -1; }
      } else if (state === 'answer') { if (clock > 1) { state = 'leave'; hero.act = 'run'; } }
      else if (state === 'leave' || state === 'back') {      // 사냥터는 왼쪽에 있습니다 (오른쪽은 대장간)
        const out = state === 'leave'; hero.face = -1; hero.act = 'run'; hero.dist += v; const was = hero.x; hero.x += hero.face * v;
        if (hero.x < -24 || (out && !climb && was > EDGE && hero.x <= EDGE)) { state = 'wait'; hero.x = Math.min(hero.x, -24); on('travel', { home: !out }); }
      } else if (state === 'return') {
        hero.act = 'run'; hero.face = 1; hero.dist += v; hero.x += v;
        if (hero.x >= 100) { const h = S.hunt, up = climb; S.hunt = null; if (h) { S.parts[h.id] = (S.parts[h.id] ?? 0) + h.got; } home(); hero.act = 'pose'; queue.push(pause('pose', 0.9)); on('deliver', { x: hero.x, hunt: h, climb: up }); }
      } else if (state === 'march') {                       // 오른쪽으로 달려 나가 다음 전장의 왼쪽에서 등장
        hero.dist += v; hero.act = 'run'; hero.face = 1; hero.x += v;
        if (!entered && hero.x > 262) { entered = true; hero.x = -24; on('enter'); }
        else if (entered && hero.x >= HOME) { hero.x = HOME; spawn(); }
      } else if (state === 'fight') {
        const sm = stats(S).smite; if (sm && (smite += dt) >= (sm > 1 ? 3 : 8)) { const l = alive().filter((f) => f.act !== 'enter'); if (l.length) { smite = 0; for (const f of l) { on('smite', { x: f.x }); hit(f, sm > 1 ? 7 : 3.5, { up: 120, push: 10, kind: 'slam' }); } } }
        let left = dt * fast;
        while (left > 0) { const d = Math.min(left, 1 / 60); left -= d; if (!cur && !queue.length) plan(); run(d); }
        if (climb && over < 1 && clock > 5) { state = 'wall'; clock = 0; queue = []; cur = null; hero.y = 0; hero.act = 'crouch'; hero.t = 0; hero.hurt = 1; on('wall', { floor: mon.floor, from: climb.from, need: mon.need }); return; }
        if (!alive().length) { if (climb) { const n = mon.floor, stone = floorStone(S, n); S.tower = n; S.stone += stone; on('floor', { n, stone, x: hero.x, from: climb.from, boss: mon.side === 'guard' }); }
          state = 'clear'; clock = 0; hero.act = 'pose'; hero.t = 0; hero.y = 0; queue = []; cur = null; on('clear', { mon }); }
      } else if (state === 'wall') { if (clock > 1.5) { state = 'back'; clock = 0; }
      } else if (state === 'clear' && climb) {
        if (clock > (mon.side === 'guard' ? 1 : 0.5) / rush()) { if (S.asks.length || climb.stop || S.tower >= TOWER_TOP) { state = 'back'; clock = 0; } else { const was = mon.region; mon = floorMon(S.tower + 1); if (mon.region !== was) { state = 'wait'; on('travel', { home: false }); } else march(); } }
      } else if (state === 'clear') { if (clock > (mon.side === 'boss' ? 3 : 0.55)) { if (S.hunt && S.hunt.got < S.hunt.want) march(); else { state = 'back'; clock = 0; } } }
    },
  };
  return B;
}
