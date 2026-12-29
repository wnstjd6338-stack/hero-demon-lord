// 자동 전투: 화면과 무관한 순수 로직. 그림은 main.js가 이 기록(hero, foes)을 읽어 그립니다.
import { MON, power, heroHp, monHp, monHit, xpNeed, xpOf, faithOf, REVIVE } from './data.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const HOME = 58;
const SAFE = { dash: 1, blink: 1, rise: 1, slam: 1 };
const DMG = 0.62;                                  // 기본 타격 하나의 세기 (전투력 배율)

/** @param {any} S 저장 상태 @param {(type: string, e?: any) => void} on 사건 @param {() => number} rnd */
export function createBattle(S, on, rnd = Math.random) {
  const hero = { x: HOME, y: 0, face: 1, act: 'run', k: 0, t: 0, hp: 1, max: 1, hurt: 0, swing: 0, from: 0, dist: 0 };
  /** @type {any[]} */ let foes = [];
  /** @type {any[]} */ let queue = [];
  let state = 'march', clock = 0, mon = MON[S.target], cur = null, entered = false;
  const alive = () => foes.filter((f) => f.hp > 0);

  function refresh() { const m = heroHp(S); if (Math.abs(m - hero.max) > 1e-6) { hero.hp = hero.hp / hero.max * m; hero.max = m; } }
  function march() {
    state = 'march'; clock = 0; queue = []; cur = null; mon = MON[S.target]; foes = [];
    hero.act = 'run'; hero.y = 0; hero.face = 1; entered = hero.x < HOME - 1;
  }
  function spawn() {
    mon = MON[S.target];
    const n = mon.side === 'boss' ? 1 : 3;
    foes = Array.from({ length: n }, (_, i) => {
      const hp = monHp(mon);
      return { id: i, x: 252 + i * 34, home: n === 1 ? 160 : 116 + i * 38, y: 0, vy: 0, vx: 0, face: -1, hp, max: hp, act: 'enter', t: 0, cd: 0.8 + i * 0.45 + rnd() * 0.3, flash: 0, squash: 0, gone: 0, seed: rnd() * 10 };
    });
    state = 'fight'; clock = 0;
    on('wave', { mon });
  }
  function hit(f, mul, o = {}) {
    if (!f || f.hp <= 0) return;
    const crit = rnd() < 0.2, d = power(S) * DMG * mul * (0.86 + rnd() * 0.28) * (crit ? 2 : 1);
    f.hp -= d; f.flash = 1; f.squash = o.up ? -1 : 1;
    const heavy = mon.side === 'boss' ? 0.15 : 1;
    f.vx += 0.72 * (o.push ?? 50) * hero.face * heavy;
    if (o.up && heavy === 1) f.vy = o.up;
    on('hit', { x: f.x, y: f.y, d, crit, foe: f, kind: o.kind ?? 'slash', face: hero.face });
    if (f.hp <= 0) kill(f);
  }
  function kill(f) {
    f.hp = 0; f.act = 'die'; f.t = 0; f.vy = Math.max(f.vy, 130); f.vx = hero.face * 86;
    S.total++; S.kills[mon.id] = (S.kills[mon.id] ?? 0) + 1;
    const n = 1 + (rnd() < 0.15 + S.up.luck * 0.12 ? 1 : 0), faith = faithOf(mon);
    S.parts[mon.id] = (S.parts[mon.id] ?? 0) + n; S.faith += faith; S.xp += xpOf(mon);
    on('kill', { x: f.x, y: f.y, mon, n, faith });
    while (S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; refresh(); hero.hp = hero.max; on('level', { lv: S.lv }); }
    if (mon.side === 'boss') { S.won = true; on('won'); }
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
      tick(k, dt) { hero.x = clamp(hero.x + hero.face * 32 * dt, 22, 206); if (!done && k > 0.3) { done = true; hit(f, mul, { push: i === 2 ? 90 : 34 }); } } };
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
    if (hero.hp <= 0 || state !== 'fight') return;
    if (SAFE[hero.act]) { on('dodge', { x: hero.x, y: hero.y }); return; }
    const d = monHit(mon) * (0.85 + rnd() * 0.3);
    hero.hp -= d; hero.hurt = 1; hero.x = clamp(hero.x + f.face * 4, 18, 222);
    on('hurt', { x: hero.x, y: hero.y, d });
    if (hero.hp <= 0) { hero.hp = 0; hero.y = 0; hero.act = 'fall'; hero.t = 0; queue = []; cur = null; state = 'fall'; clock = 0; on('down', { x: hero.x }); }
  }

  refresh(); hero.hp = hero.max; hero.x = -24; march();
  if (S.dead > 0) { state = 'temple'; hero.act = 'pray'; }

  const B = {
    hero, get foes() { return foes; }, get state() { return state; }, get mon() { return mon; }, get clock() { return clock; },
    /** 새 목표: 지금 적을 물리고 다시 출발 */
    retarget() { if (state === 'march' || state === 'fight') { march(); } else mon = MON[S.target]; },
    refresh,
    tick(dt) {
      clock += dt; hero.t += dt; refresh();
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
        const d = hero.x - f.x, reach = mon.side === 'boss' ? 52 : 32;
        if (f.act === 'idle') {
          f.face = d < 0 ? -1 : 1; f.cd -= dt;
          if (Math.abs(d) > reach && f.y === 0) f.x += f.face * (mon.side === 'boss' ? 28 : 24) * dt;
          if (f.cd <= 0 && f.y === 0 && Math.abs(d) < reach + 28) { f.act = 'wind'; f.t = 0; }
        } else if (f.act === 'wind' && f.t > 0.36) { f.act = 'lunge'; f.t = 0; f.did = false; }
        else if (f.act === 'lunge') {
          if (!f.did && f.t > 0.07) { f.did = true; if (Math.abs(d) < reach + 32) strike(f); on('lunge', { x: f.x, face: f.face, mon }); }
          if (f.t > 0.26) { f.act = 'idle'; f.t = 0; f.cd = (mon.side === 'boss' ? 1.25 : 1.35) + rnd() * 0.5; }
        }
      }
      if (state === 'march') {                            // 오른쪽으로 달려 나가 다음 전장의 왼쪽에서 등장
        const v = 180 * dt; hero.dist += v; hero.act = 'run'; hero.face = 1; hero.x += v;
        hero.hp = Math.min(hero.max, hero.hp + hero.max * 0.42 * dt);
        if (!entered && hero.x > 262) { entered = true; hero.x = -24; on('enter'); }
        else if (entered && hero.x >= HOME) { hero.x = HOME; spawn(); }
      } else if (state === 'fight') {
        let left = dt;
        while (left > 0) {
          if (!cur) {
            if (!queue.length) plan();
            cur = queue.shift() ?? null;
            if (cur?.lazy) cur = cur.lazy();
            if (!cur) { if (queue.length) continue; break; }
            cur.t = 0; hero.act = cur.name; hero.t = 0; cur.begin();
          }
          const step = Math.min(left, cur.dur - cur.t); cur.t += step; left -= step;
          hero.k = Math.min(1, cur.t / cur.dur); cur.tick(hero.k, step);
          if (cur.t >= cur.dur - 1e-9) cur = null;
          if (step <= 0 && cur) cur = null;
        }
        if (!alive().length) { state = 'clear'; clock = 0; hero.act = 'pose'; hero.t = 0; hero.y = 0; queue = []; cur = null; on('clear', { mon }); }
      } else if (state === 'clear') { if (clock > (mon.side === 'boss' ? 3 : 0.55)) march(); }
      else if (state === 'fall') { if (clock > 1.3) { S.dead = REVIVE; state = 'temple'; hero.act = 'pray'; on('temple'); } }
      else if (state === 'temple' && S.dead <= 0) {
        hero.hp = hero.max; hero.x = HOME; state = 'return'; clock = 0; hero.act = 'drop'; hero.t = 0; foes = []; on('revive');
      } else if (state === 'return' && clock > 1.1) spawn();
    },
  };
  return B;
}
