// 화면: 전장과 대장간(위), 천벌로 파는 땅(아래)을 그리고, 규칙(data, battle)과 창(ui)을 잇습니다.
import { createSoft } from './soft.js';
import { createLoop, bakeScene, layerStack, buildPalette, makeStyle, setFrame, font, FONT_BOLD, FONT_UI, Z } from './px.js';
import * as D from './data.js';
import * as W from './world.js';
import * as A from './actors.js';
import { GN, gearDots, GEMS } from './gear.js';
import { DWARF_ART, GEAR_ART } from './gear-art.js';
import { MOBS, DUMMY, DEMON, DEMON_FLAME, stamp as dots } from './art.js';
import { CAMP_ART, CAMP_FIRE, CAMP_FLAG } from './town-art.js';
import { createBattle, CAMP, COUNTER } from './battle.js';
import { createUi } from './ui.js';
import { rampOf } from './icons.js';
import { sfx } from './sfx.js';
import { GH, GW, HOLE, OX, OY, createGround } from './dig.js';
import { SOIL, VOLT, drawBolt, drawDwarf, drawGem, drawGround, drawHole, drawMeteor, drawStar, oreColor } from './dig-art.js';
import { ANVIL, CHIM, FIRE_AT, PH, PT, PW, SMITH, SMITH_COLORS, TOP, drawFire, drawIngots, drawSmith, drawSmoke, makePlate, smithPose } from './forge-art.js';
import { createWheel } from './wheel.js';
import { boundsOf, paintLife, paintRise, paintVillage, TOWN_COLORS } from './village-art.js';

const { VW, VH, SHOW, GY, FY0, roomX } = W, KEY = 'demonlord-save-1', TAU = Math.PI * 2;
const Q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
setFrame(VW, VH);

// ---- 저장 ----
function load() { try { const o = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (o && o.v === 1) return D.restore(o); } catch { /* 저장소가 막힌 환경: 새로 시작 */ } return D.fresh(); }
const S = load(); let wiped = false;
function save() { if (wiped) return; S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 무시 */ } }
if (Q.get('dev')) try { Object.assign(S, D.restore(JSON.parse(Q.get('dev')))); } catch { /* 무시 */ }

// ---- 게임 (규칙 + 연출 사건) ----
const G = {
  S, hold: false,
  viewW: VW, viewH: SHOW, sky: 0, hint: '', away: null, ui: /** @type {any} */ (null),
  tabs: ['mine', 'forge', 'hero', 'bless'], room() { return S.tab === 'forge' ? 1 : 0; },
};
const part = (id) => S.parts[id] ?? 0;
// ---- 천벌 채굴: 땅을 내리쳐 부수고, 부서진 것은 모두 블랙홀이 삼킵니다 ----
const sound = (n, a = 0) => { if (S.tab === 'mine') sfx.play(n, a); }, inX = (x) => roomX(0) + OX + x, inY = (y) => OY + y;
let under = 0;                                             // 1이면 지금 만드는 이펙트는 땅속의 것 (지상과 땅속은 다른 곳을 비출 수 있습니다)
const F0 = createGround(S, (type, e) => { under = 1; dug(type, e); under = 0; }); G.field = F0;
function dug(type, e) {
  if (type === 'strike') { const [x, y] = e.pts[0], st = D.stats(S); add(strikes, { pts: e.pts, t: 0, r: e.r, seed: Math.random() * 9, big: e.big, amps: e.amps, pillar: st.pillar, bolt: st.bolt }, 3); if (e.n) sound(st.bolt ? 'zap' : 'poke', D.rankOf(S)); if (e.ores || e.amps) sound('clang', D.rankOf(S)); if (S.tab !== 'mine') return; for (const [i, p] of e.pts.entries()) if (i < 4) weld(inX(p[0]), inY(p[1]), (e.amps ? 11 : 3) * (e.big ? 2 : 1) / (i ? 2 : 1), e.big ? 330 : 240); if (e.big) { sound('big'); shake(4); flash(0.2); freeze(0.07); ring(inX(x), inY(y), e.r * 3.2, 0xfff6cc); ring(inX(x), inY(y), e.r * 2, VOLT[1]); burst(inX(x), inY(y), 16, [...W.FIRE.slice(2), 0xffffff], 210, { s: 2 }); } else if (e.n) { shake(Math.min(2.6, 0.9 + e.n / 110)); if (rings.length < 8) ring(inX(x), inY(y), e.r * 1.7 + 3, VOLT[1]); } for (const [i, p] of e.pts.entries()) if (i < 4) sparks(inX(p[0]), inY(p[1]), 2, VOLT); if (e.n) burst(inX(x), inY(y), Math.min(9, 2 + e.n / 12), SOIL[S.mineOpen - 1].slice(2), 80 + e.r * 6); }
  else if (type === 'boom') { sound('boom'); if (S.tab === 'mine') { shake(3.4); ring(inX(e.x), inY(e.y), e.r * 1.6, 0xffb040); if (rings.length < 6) ring(inX(e.x), inY(e.y), e.r * 2.4, 0xfff6cc); burst(inX(e.x), inY(e.y), 12, SOIL[S.mineOpen - 1].slice(2), 220); sparks(inX(e.x), inY(e.y), 14, W.FIRE); } }
  else if (type === 'gem') {
    if (!e.broke) { sound('clang', e.k * 14); if (S.tab === 'mine') { shake(1.6); weld(inX(e.x), inY(e.y), 16, 300); sparks(inX(e.x), inY(e.y), 8, W.METAL[S.mineOpen - 1]); ring(inX(e.x), inY(e.y), 20, 0xffffff); } return; }
    sound('jackpot'); if (S.tab !== 'mine') return; shake(6); flash(0.4); freeze(0.1); for (const [r, c] of [[34, 0xffffff], [58, 0xffdf6c], [90, W.METAL[S.mineOpen - 1][3]]]) ring(inX(e.x), inY(e.y), r, c); burst(inX(e.x), inY(e.y), 30, [...W.GOLD.slice(1), ...W.METAL[S.mineOpen - 1].slice(2)], 260, { s: 2 });
  }
  else if (type === 'next') {
    if (D.spinDue(S)) roulette();
    if (e.grew) { sfx.play('gift'); if (S.tab === 'mine') { shake(5); flash(0.3); } G.ui.pop(`블랙홀이 자랐습니다! 광석과 신성석 +${D.holeLevel(S) * 10}%`, 50, 46, 'gold'); }
    if (S.tab === 'mine') { V.hole.v += 14; for (const r of e.grew ? [40, 80, 130] : [44, 80]) ring(inX(HOLE.x), inY(HOLE.y), r, 0xc8a8ff); }
  }
  else if (type === 'fall') { sound('rumble'); if (S.tab === 'mine') { shake(1 + Math.min(3, e.n / 200)); dust(inX(e.x), inY(e.y), 10); } }
  else if (type === 'dwarf') { sound('pick'); if (S.tab === 'mine' && e.n) burst(inX(e.x), inY(e.y), 2, SOIL[S.mineOpen - 1].slice(2), 60); }
  else if (type === 'clear') { sfx.play(S.tab === 'mine' ? 'crash' : ''); if (S.tab === 'mine') { shake(e.age > 6 ? 5 : 2); for (let i = 0; i < 40; i++) bit(inX(rand(0, GW)), inY(rand(0, GH)), rand(-60, 60), rand(-90, 20), pick1(SOIL[S.mineOpen - 1].slice(2)), { life: rand(0.4, 0.8), s: 2 }); } }
  else if (type === 'store') { V.hole.v += V.hole.x > 0.3 ? 0.5 : e.gold ? 7 : 3; V.run = V.time - V.runAt < 0.8 ? V.run + 1 : 0; V.runAt = V.time; if (V.run % 3 === 0) sound('store', (V.run / 3) % 13); if (S.tab === 'mine') sparks(inX(HOLE.x), inY(HOLE.y - 6), e.gold ? 3 : 1, e.gold ? W.GOLD : W.METAL[e.m]); V.gain.ore += e.ore; V.gain.stone += e.stone; V.gain.c = oreColor(e.m, e.gold); }
}
/** 새 광석을 열었습니다: 채굴 화면으로 돌아가 땅이 무너지고 새 지층이 나옵니다 */
function deeper() {
  S.mineOpen = D.veins(S); const t = S.mineOpen - 1, c = W.METAL[t], x = roomX(0) + 120; G.setTab('mine'); F0.finish(); under = 1;
  for (const n of [46, 84]) ring(x, FY0 - 20, n, c[4]); burst(x, FY0 - 18, 30, [0xffffff, ...c.slice(2)], 220); under = 0; rebuild(() => G.ui.pop(`이제 ${josa(D.MINES[t].ore, '이', '가')} 묻혀 있습니다!`, 50, 54, 'gold'));
}
/** 능력 해금 */
G.unlock = (id) => {
  const n = D.NODE[id]; if (!n || !D.canUnlock(S, n)) return false; S.stone -= n.cost; S.tree[id] = 1; sfx.play('level'); if (n.fx.open) deeper();
  save(); return true;
};
// ---- 룰렛: 지반이 무너지면 쌓인 광물을 붓습니다. 채굴 창에서는 팝업으로, 다른 창에서는 바로 굴뚝으로 떨어집니다 ----
function roulette() {
  const pace = D.spinSpeed(S), r = D.spin(S); save(); if (!r.balls.length) return;
  if (S.tab !== 'mine' || calm || !G.plate) { land(r); return; }
  G.ui.wheel(r, 'pour'); G.wheel.start(r, G.plate, pace, (k) => { G.ui.wheel(r, k); if (k === 'end') { D.bankPour(S); save(); } });
}
/** 창 없이: 굴뚝으로 쏟아지는 모습만 */
function land(r) { D.bankPour(S); if (S.tab !== 'forge') return; V.rain = r.balls.map((b, i) => ({ m: b.m, t: -i * 0.03, x: rand(-8, 8) })); if (r.stone) V.later.push([0.8, () => { G.ui.pop(`신성석 +${D.fmt(r.stone)}`, 50, 14, 'gold'); sfx.play('gift'); }]); sfx.play('pour'); }
/** 주사위로 룰렛 칸을 굴립니다 */
G.roll = (i) => { const was = S.wheel[i], v = D.rollSlot(S, i); if (!v) return null; sfx.play(v > was ? (v > 2 ? 'jackpot' : 'level') : 'miss'); save(); return { i, v, up: v > was }; };
// ---- 대장간: 규칙은 smith.js, 여기서는 연출 ----
/** here: 대장간이 보이는지, desk: 대장간 창을 열어 두었는지 */
const forgeX = roomX(1), here = () => S.tab !== 'bless' && cam.top > VW / 2, desk = () => S.tab === 'forge';
function smithy(type, e) {
  if (type === 'pour') { V.fire = 1; if (here()) { sfx.play('pour'); sparks(forgeX + FIRE_AT.x, FIRE_AT.y - 4, 8, W.FIRE); if (desk()) G.ui.pop(`${D.MINES[e.m].ore} 주괴 +${D.fmt(e.n)}`, 50, 74, 'good'); } }
  else if (type === 'load') V.fire = Math.max(V.fire, 0.5);
  else if (type === 'plus') { V.anvil.v -= 9; if (here()) { sfx.play('perfect', e.n); num(forgeX + ANVIL, TOP - 26, `+${e.n}`, 0xffdf6c, true); ring(forgeX + ANVIL, TOP - 6, 22, 0xffdf6c); weld(forgeX + ANVIL, TOP - 3, 14, 230); } }
  else if (type === 'done') { V.quench = 0.9; if (here()) { sfx.play('quench'); const c = W.METAL[Math.min(5, e.tier)]; ring(forgeX + ANVIL, 48, 40, c[4]); burst(forgeX + ANVIL, 48, 16, c.slice(2), 140); if (desk()) G.ui.pop(`${D.QUALITY[e.q].name} ${D.fullName(e)}`, 50, 16, e.q > 2 ? 'gold' : 'good'); } save(); }
}
G.save = () => save();
/** 마을에 다음 건물을 짓습니다 */
G.build = () => {
  if (!D.canBuild(S)) return; const o = D.nextBuilding(S); S.ingot[o.metal] -= o.ingot; S.built++; V.rise = { id: o.id, t: 0 }; V.cheer = 3.6; sfx.play('hammer'); V.later.push([0.35, () => sfx.play('hammer', 3)], [0.7, () => sfx.play('hammer', 6)], [1.05, () => sfx.play('gift')]); G.ui.pop(`${o.name} 완성!`, 50, 19, 'gold'); G.ui.pop(o.desc, 50, 27, 'good'); save();
};
// 용사
/** 용사에게 부탁합니다. 전투력이 모자라면 가지 않습니다 */
G.request = (id, want = 1) => {
  const m = D.MON[id]; if (S.hunt?.id === id || S.asks.some((a) => a.id === id)) return;
  if (D.power(S) < m.need) { G.ui.say(id === 'demon' ? '마왕은 아직 무리예요.. 더 강한 장비가 필요해요!' : '그 몬스터는 너무 강해요..'); sfx.play('miss'); return; }
  const ask = { id, want, got: 0 }; if (S.hunt || !B.free) { S.asks.push(ask); G.ui.say('이것만 끝내고 바로 갈게요!'); sfx.play('tap'); save(); return; }
  depart(ask);
};
function depart(ask, own = false) { S.hunt = ask; if (!own) { G.ui.say(ask.id === 'demon' ? '드디어 마왕이군요. 다녀올게요!' : '지금 잡아올게요!'); sfx.play('buy'); } B.go(own); save(); }
/** 탑의 단추: 들여보내기, 차례 취소, 내려오라고 하기 */
G.tower = () => {
  if (B.climb) { if (!B.climb.stop) { B.comeDown(); G.ui.say('이 층만 끝내고 내려갈게요!'); sfx.play('tap'); } return; } if (S.tower >= D.TOWER_TOP) return;
  if (V.enter) { V.enter = false; sfx.play('tap'); return; } if (S.hunt || S.asks.length || !B.free) { V.enter = true; V.climbT = 0; G.ui.say('이것만 끝내고 바로 갈게요!'); sfx.play('tap'); return; } startClimb();
};
G.towerState = () => (B.climb ? (B.climb.stop ? 'down' : 'up') : V.enter ? 'wait' : 'idle');
function startClimb() { V.enter = false; V.climbT = 0; G.ui.say(D.canClimb(S) ? '탑에 다녀올게요!' : '한번 부딪쳐 볼게요!'); sfx.play('buy'); B.climbUp(); }
G.setTab = (t) => { if (S.tab === t) return; G.wheel?.stop(); S.tab = t; cam.x = roomX(G.room()); cam.top = lookAt(); eye.x = cam.x + OFF; F0.push(0, 0); G.ui.tree.show(t === 'bless'); G.ui.fit(); sfx.play('tap'); };
G.setSound = (v) => { S.sound = v; sfx.set(v); save(); };
G.wipe = () => { wiped = true; try { localStorage.removeItem(KEY); } catch { /* 무시 */ } location.reload(); };
G.touch = () => sfx.wake(); /** 화면 안에서 용사가 선 자리 */ G.heroX = () => B.hero.x - cam.top; /** 말하는 사람의 자리 */ G.whoX = (who) => (who === 'smith' ? forgeX + SMITH - cam.top : G.heroX());
/** 지상이 비추는 곳: 대장장이가 용사를 부르거나 용사가 장비를 받으러 가면 대장간, 사냥을 떠나면 전장 */
const lookAt = () => (S.tab === 'forge' || (S.tab !== 'bless' && B.visit) ? roomX(1) : 0);
sfx.on = S.sound;
/** 자리를 비운 동안: 절반의 효율로 최대 2시간 */
function offline(sec) {
  if (sec < 20) return; const st = D.stats(S); for (let i = Math.min(900, sec); i > 0; i--) D.forgeTick(S, 1, () => {});
  if (sec < 90) return; const t = Math.min(7200, sec), a = { sec: t, got: /** @type {any[]} */ ([]), ore: /** @type {any[]} */ ([]) };
  for (const h of [S.hunt, ...S.asks]) if (h && h.id !== 'demon') { const n = Math.max(h.got, h.want); S.parts[h.id] = part(h.id) + n; S.total += h.want - h.got > 0 ? h.want - h.got : 0; S.kills[h.id] = (S.kills[h.id] ?? 0) + 1; a.got.push([h.id, n]); }
  S.asks = S.asks.filter((h) => h.id === 'demon'); if (S.hunt && S.hunt.id !== 'demon') S.hunt = null;
  if (st.dwarf) { const n = t * 0.5 * D.dwarfRate(S); D.oreOdds(S.mineOpen).forEach((p, i) => { const k = Math.floor(n * p), l = D.pieceLoot(S, i, false, () => 0.5, k); if (!k) return; a.ore.push([i, l.ore]); S.pile.ore[i] += l.ore; S.pile.stone += l.stone; }); }
  if (a.got.length || a.ore.length) G.away = a;
}
if (S.at && !Q.get('dev')) offline((Date.now() - S.at) / 1000);
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
G.advice = () => {
  const p = D.plan(S), g = D.goal(S);
  if (S.spins < 1) return S.pile.ore[0] < 1 ? '천벌로 광맥을 부수세요. 부서진 광물은 블랙홀 아래 상자에 담깁니다.' : '지반이 무너지면 쌓인 광물이 룰렛으로 쏟아집니다.';
  if (S.dice > 0) return `주사위가 ${S.dice}개 있습니다. 대장간에서 룰렛 칸을 굴리세요.`;
  if (S.gift) return `${josa(D.fullName(S.gift), '이', '가')} 완성되어 용사를 기다립니다.`;
  if (D.power(S) >= D.MON.demon.need && !S.won) return '이제 마왕을 벨 수 있습니다. 용사 창에서 토벌을 부탁하세요.';
  if (B.free && !S.hunt && S.tower < D.TOWER_TOP - 2 && D.power(S) >= D.floorNeed(S.tower + 3)) return `용사가 탑 ${S.tower + 1}층을 넘을 만큼 강해졌습니다. 용사 창에서 탑에 들여보내세요.`;
  if (g && g.tier < 6 && g.tier >= S.mineOpen) { const k = `pick${S.mineOpen < 5 ? S.mineOpen : 6}`; return S.tree[k] ? `신성석을 모아 능력 창에서 ${D.MINES[S.mineOpen].ore} 광맥을 여세요.` : `능력 창에서 '${D.NODE[k].name}'까지 신의 격을 올리면 ${D.MINES[S.mineOpen].ore} 광맥을 열 수 있습니다.`; }
  if (S.forging) return `대장장이가 ${josa(D.itemName(S.forging.slot, S.forging.tier), '을', '를')} 벼리고 있습니다.`;
  if (!p) return '대장장이가 만들 수 있는 가장 좋은 장비를 모두 만들었습니다.';
  const r = D.recipe(S, p.slot, p.tier), name = D.itemName(p.slot, p.tier); for (const [k, n] of Object.entries(r.parts)) { const m = D.monOf(Math.min(p.tier, 6), k); if (part(m.id) < n) return `${name}에 쓸 ${josa(m.part, '을', '를')} 용사가 구하러 갑니다.`; }
  return S.ore[r.metal] >= D.ORE_PER_INGOT || S.furnace.n ? `${name}에 쓸 주괴를 녹이고 있습니다.` : `${name}에 쓸 ${D.MINES[r.metal].ore} 광석이 모자랍니다. 땅을 무너뜨려 룰렛을 돌리세요.`;
};

// ---- 연출 상태 ----
const rand = (a, b) => a + Math.random() * (b - a);
const spring = (k = 420, c = 15) => ({ x: 0, v: 0, k, c });
const step = (s, dt) => { s.v += (-s.k * s.x - s.c * s.v) * dt; s.x += s.v * dt; s.x = Math.max(-0.42, Math.min(0.5, s.x)); };
const V = {
  enter: false, cheer: 0, rise: /** @type {any} */ (null), time: 0, stop: 0, shake: 0, flash: 0, flashAt: -9, later: /** @type {any[]} */ ([]), hero: spring(520, 16), hole: spring(420, 11), run: 0, runAt: -9, gain: { ore: 0, stone: 0, c: 0xffffff, t: 0 }, anvil: spring(600, 16), rain: /** @type {any[]} */ ([]), quench: 0, blowT: 0, foe: new Map(),
  fire: 0, gift: /** @type {any} */ (null), ghosts: /** @type {any[]} */ ([]), trail: 0,
  monFig: /** @type {any} */ (null), monId: '', heroFig: A.createHeroFig(S.gear), gearKey: JSON.stringify(S.gear), warn: 0, wave: 0, work: 0, callK: 0, dummy: spring(300, 9),
};
const cam = { x: roomX(G.room()), top: roomX(G.room()), y: 0, shakeX: 0, shakeY: 0 };
/** 화면 폭: 기기의 픽셀에 정수 배율로 가장 크게 차도록 좌우의 돌벽까지 자릅니다 */
const measure = () => {
  const [w, h] = G.ui.room(), d = devicePixelRatio || 1; let k = Math.floor(w * d / 213); while (k > 1 && SHOW * k > h * d) k--; k = Math.max(1, k);
  const v = Math.floor(w * d / k), tall = Math.max(SHOW, Math.floor(h * d / k)), sky = Math.min(28, Math.max(0, Math.round((tall - SHOW - 56) * 0.3))); return [v >= 213 ? Math.min(VW, v) : VW, Math.min(VH + sky, tall), sky];
};
const setView = () => { const [v, h, sky] = measure(); OFF = Math.floor((VW - v) / 2); G.viewW = v; G.viewH = h; G.sky = sky; return createSoft(/** @type {any} */ (document.getElementById('view')), v, h, sky); };
/** 화면이 바뀌면(접는 휴대폰, 창 크기) 보이는 넓이를 다시 정합니다 */
G.refit = () => { if (!app) return; const [v, h] = measure(); if (v === G.viewW && h === G.viewH) return; const c = /** @type {HTMLCanvasElement} */ (document.getElementById('view')); app = setView(); c.width = G.viewW; c.height = G.viewH; if (G.app) G.app.renderer = app; eye.x = cam.x + OFF; bakeNow(); };
let OFF = 0; const SPLIT = GY + 10;   // 지상과 땅속이 갈리는 줄
const eye = { x: 0, y: 0, shakeX: 0, shakeY: 0 };
const flash = (a) => { if (!calm && V.time - V.flashAt > 0.5) { V.flashAt = V.time; V.flash = a; } }, freeze = (s) => { if (!calm) V.stop = Math.max(V.stop, s); };   // 번쩍임은 0.5초에 한 번까지만
const shake = (n) => { if (!calm) V.shake = Math.min(6, Math.max(V.shake, n)); };
/** @type {any[]} */ const bits = []; /** @type {any[]} */ const arcs = []; /** @type {any[]} */ const nums = []; /** @type {any[]} */ const loots = []; /** @type {any[]} */ const rings = [];
const add = (a, o, max) => { if (a.length >= max) a.shift(); o.low = under; a.push(o); };
// 전장의 것은 화면을 따라다닙니다(scr), 지하의 것은 방에 있습니다
function bit(x, y, vx, vy, c, o = {}) { add(bits, { x, y, vx, vy, c, t: 0, life: o.life ?? rand(0.3, 0.6), g: o.g ?? 420, s: o.s ?? (Math.random() < 0.4 ? 2 : 1), glow: o.glow ?? 0, scr: o.scr ?? 0, floor: o.floor ?? 0 }, calm ? 70 : 260); }
const pick1 = (a) => a[Math.floor(Math.random() * a.length)];
function burst(x, y, n, ramp, sp, o = {}) { for (let i = 0; i < n; i++) { const a = rand(-Math.PI, 0.2), v = rand(0.3, 1) * sp; bit(x, y, Math.cos(a) * v, Math.sin(a) * v - 40, pick1(ramp), { ...o, s: Math.random() < 0.35 ? 3 : 2, life: rand(0.35, 0.75) }); } }
function sparks(x, y, n, ramp, o = {}) { for (let i = 0; i < n; i++) { const a = rand(-Math.PI, 0), v = rand(60, 210); bit(x, y, Math.cos(a) * v, Math.sin(a) * v, pick1(ramp.slice(-3)), { life: rand(0.15, 0.42), glow: 1, ...o }); } }
function dust(x, y, n, scr = 0) { for (let i = 0; i < n; i++) bit(x + rand(-5, 5), y, rand(-50, 50), rand(-46, -8), 0xb5a7a8, { life: rand(0.2, 0.45), g: 60, s: 2, scr }); }
const ring = (x, y, r, c, scr = 0) => add(rings, { x, y, r, c, t: 0, scr }, 12);
const dig = (n) => String(Math.floor(n));                 // 화면 속 글꼴은 숫자와 영문만
const num = (x, y, text, c, big, scr = 0) => add(nums, { x, y, text, c, big, t: 0, vx: rand(-12, 12), scr }, 22);
const strikes = /** @type {any[]} */ ([]);
/** 쇠를 때렸을 때 튀는 불꽃: 빛줄기로 그리고 바닥에서 튕깁니다 */
const welds = /** @type {any[]} */ ([]), weld = (x, y, n, sp) => { for (let i = 0; i < (pace.half ? n / 2 : n); i++) { const a = rand(-Math.PI * 1.08, Math.PI * 0.08), v = rand(0.35, 1) * sp; add(welds, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.25, 0.7) }, calm ? 30 : 130); } };
const loot = (kind, tier, x, y, scr = 0) => add(loots, { kind, tier, x, y, scr, vx: rand(-70, 70), vy: rand(-170, -110), t: 0, wait: rand(0.42, 0.6), x0: 0, y0: 0 }, 26);
const hitFlash = () => { if (!calm) V.stop = Math.max(V.stop, 0.03); };

// ---- 전투의 사건 -> 연출 ----
const rig = (f) => { let s = V.foe.get(f.id); if (!s) V.foe.set(f.id, (s = spring(480, 12))); return s; };
const mixRamp = (c) => { const m = (k, w) => [16, 8, 0].reduce((o, i) => o | Math.round((c >> i & 255) * (1 - k) + w * k) << i, 0); return [m(0.5, 20), m(0.2, 20), c, m(0.35, 255), m(0.75, 255)]; }, MIXR = Object.fromEntries(Object.entries(D.MIX).map(([k, v]) => [k, mixRamp(v.color)]));
const bladeRamp = () => MIXR[S.gear.sword?.mix] ?? rampOf('sword', S.gear.sword ? S.gear.sword.tier : -1);
/** 대장간을 보는 동안에는 보이지 않는 싸움의 연출 */
const FAR = new Set(['wave', 'hit', 'swing', 'dash', 'slam', 'kill', 'hurt', 'dodge', 'lunge', 'wavecut', 'burn', 'smite', 'train']);
let hitCount = 0, hitClock = 0;
const B = createBattle(S, (type, e) => {
  const mr = V.monFig?.r ?? 14; if (S.tab === 'forge' && FAR.has(type)) { if (type === 'wave') V.foe.clear(); return; }
  if (type === 'wear') { const g = e.gift; V.gift = { t: 0, slot: g.slot, tier: g.tier }; sfx.play('gift'); V.dice = e.dice; save(); }
  else if (type === 'fetch') { V.wave = 1.8; if (S.tab !== 'bless') G.ui.say(`${josa(D.itemName(S.gift.slot, S.gift.tier), '이', '가')} 다 됐네!`, 'smith'); }
  else if (type === 'call') { V.wave = 1.8; if (S.tab !== 'bless') { G.ui.say('어이, 용사! 이리 와 보게!', 'smith'); sfx.play('tap'); } }
  else if (type === 'ask') { V.wave = 0; if (here()) G.ui.say(`${D.MON[e.mon.id].part} ${S.hunt.want}개만 구해 주게!`, 'smith'); }
  else if (type === 'accept') { if (here()) G.ui.say('지금 잡아올게요!'); }
  else if (type === 'take') { V.wave = 0; if (here()) G.ui.say('와, 정말 고마워요!'); }
  else if (type === 'wave') { V.foe.clear(); if (e.mon.side === 'boss') { V.warn = 1.6; G.ui.pop('마왕 강림', 50, 18, 'bad'); shake(5); } else if (e.mon.side === 'guard') { V.warn = 1; G.ui.pop(e.mon.name, 50, 27, 'gold'); shake(4); sfx.play('slam'); } }
  else if (type === 'hit') {
    const y = GY - e.y - mr * 0.9 - (V.monFig?.fly ?? 0) * 0.8; rig(e.foe).v += e.kind === 'slam' ? 9 : -8; hitCount++; hitClock = 1.6; V.combo = hitCount;
    num(e.x + rand(-8, 8), y - mr - 4 - (hitCount % 4) * 8, dig(Math.max(1, e.d)), e.crit ? 0xffdf6c : 0xffffff, e.crit, 1); sparks(e.x, y, e.crit ? 11 : 6, bladeRamp(), { scr: 1 });
    add(arcs, { kind: 'cut', x: e.x, y, a: rand(-0.9, 0.9) + (e.face < 0 ? Math.PI : 0), r: e.crit ? 24 : 16, t: 0, life: 0.11 }, 24); if (e.crit) { shake(2.4); V.stop = calm ? 0 : 0.055; } else { shake(0.9); hitFlash(); } sfx.play(e.crit ? 'crit' : 'hit');
  } else if (type === 'swing') { V.hero.v += 5; add(arcs, { kind: 'arc', i: e.i, x: e.x, y: GY - e.y - 14, f: e.face, t: 0, life: e.i === 4 ? 0.34 : 0.17 }, 24); sfx.play('slash'); }
  else if (type === 'dash') { add(arcs, { kind: 'dash', x: e.x, x1: e.to, y: GY - B.hero.y - 13, t: 0, life: 0.2 }, 24); V.ghosts.push({ x: e.x, x1: e.to, t: 0 }); if (V.ghosts.length > 5) V.ghosts.shift(); V.hero.v -= 6; dust(e.x, GY - 1, 4, 1); sfx.play('slash'); }
  else if (type === 'slam') { ring(e.x, GY, 34, 0xfff0a8, 1); burst(e.x, GY - 2, 12, W.BIOMES[V.biome].ground.slice(2), 150, { scr: 1 }); shake(3.2); V.hero.v -= 13; V.stop = calm ? 0 : 0.05; sfx.play('slam'); }
  else if (type === 'kill') { const named = e.mon.side === 'guard', c = named ? mixRamp(e.mon.aura) : A.MON_RAMPS[e.mon.id][0], y = GY - e.y - mr; burst(e.x, y, e.mon.side === 'boss' ? 70 : named ? 46 : 14, c.slice(1), 170, { scr: 1 }); ring(e.x, y, mr * 1.9, c[c.length - 2], 1); for (let i = 0; i < (named ? 9 : e.n); i++) loot(named ? 'stone' : e.mon.id, 0, e.x, y, 1); if (named) { shake(5); ring(e.x, y, 60, e.mon.aura, 1); } sfx.play('kill'); }
  else if (type === 'hurt') { V.hero.v -= 9; shake(1.2); sfx.play('hurt'); }
  else if (type === 'dodge') num(e.x, GY - 46, 'DODGE', 0x9cccf4, false, 1);
  else if (type === 'lunge' && e.mon.side === 'boss') { shake(3.4); ring(e.x + e.face * 28, GY, 30, 0xf06a5e, 1); }
  else if (type === 'wavecut') { for (const o of [0, 26, 52]) add(arcs, { kind: 'arc', i: 0, x: e.x + e.face * (20 + o), y: GY - e.y - 14, f: e.face, t: -o / 900, life: 0.2 }, 24); }
  else if (type === 'burn') bit(e.x + rand(-9, 9), GY - e.y - rand(2, mr * 1.6), rand(-6, 6), rand(-40, -16), pick1(W.FIRE.slice(2)), { g: 0, life: rand(0.2, 0.45), scr: 1, s: 2 });
  else if (type === 'smite') { add(arcs, { kind: 'bolt', x: e.x, y: GY, a: Math.random() * 9, t: 0, life: 0.26 }, 24); ring(e.x, GY, 26, 0xfff0a8, 1); shake(3); sfx.play('slam'); }
  else if (type === 'train') { V.dummy.v += e.big ? 11 : 6; sparks(e.x - 6, GY - 20, e.big ? 9 : 4, bladeRamp(), { scr: 1 }); dust(e.x, GY - 1, 2, 1); if (e.big) shake(0.8); if (S.tab === 'hero') sfx.play('hit'); }
  else if (type === 'floor') { G.ui.pop(`${e.n}층 돌파!`, 50, 19, e.boss || e.n % 5 === 0 ? 'gold floor' : 'floor'); for (let i = 0; i < (e.boss ? 9 : 2); i++) loot('stone', 0, e.x + rand(10, 50), GY - 16, 1); sfx.play('perfect', (e.n - e.from) % 13); if (e.boss) { shake(5); sfx.play('gift'); G.ui.pop(`신성석 +${D.fmt(e.stone)}`, 50, 27, 'gold'); save(); } if (e.n === D.TOWER_TOP) { G.ui.say('탑 꼭대기까지 올랐어요!'); sfx.play('won'); } }
  else if (type === 'wall') { G.ui.say('여긴 아직 무리예요..'); shake(4); V.hero.v -= 14; sfx.play('miss'); if (S.tower > e.from) { G.ui.pop(`신기록! ${e.from}층 → ${S.tower}층`, 50, 19, 'gold'); sfx.play('level'); } save(); }
  else if (type === 'travel') { G.ui.hush(); rebuild(() => { hitCount = 0; B.arrive(e.home); }, true, e.home); }
  else if (type === 'deliver') { const h = e.hunt; if (h) { const m = D.MON[h.id]; G.ui.say(h.id === 'demon' ? '마왕을 쓰러뜨렸어요!' : `${m.part} ${h.got}개 가져왔어요!`); for (let i = 0; i < Math.min(8, h.got); i++) loot(h.id, 0, e.x, GY - 18, 1); sfx.play('gift'); } else if (e.climb) { const n = D.people(S) - D.people({ tower: e.climb.from }); if (n > 0) { V.cheer = 3.2; G.ui.say(`${n}명을 구해 왔어요!`); G.ui.pop(`주민 +${n}명`, 50, 27, 'good'); sfx.play('gift'); } } save(); }
  else if (type === 'won') { shake(6); sfx.play('won'); if (!S.ended) { S.ended = true; V.later.push([2.4, () => G.ui.ending()]); } save(); }
}); G.B = B;

// ---- 배경 굽기 ----
let app = /** @type {any} */ (null), busy = false;
const stack = layerStack({ planes: 3, near: 0, sky: true, haze: { color: 0x9aa4b0, to: 0.05 } });
for (const p of stack.planes) if (p.name in W.zOf) W.zOf[p.name] = p.z;
let place = S.hunt ? D.MON[S.hunt.id].region : 1;        // 지금 그려진 지역. 야영지는 바람 초원에 있습니다
function bakeNow() {
  const tower = place > 10, region = tower ? place - 10 : place, deep = S.mineOpen - 1; V.biome = place > 10 ? 6 + region : region - 1;
  const b = W.BIOMES[V.biome], mons = D.MONSTERS.filter((m) => m.region === region).flatMap((m) => A.MON_RAMPS[m.id]);
  const loose = [W.INK, 0x05030a, ...VOLT, 0xffffff, 0xfff6c0, 0xffb040, 0xfffbe0, 0xfff3b0, 0xe9f5c0, 0xf4ead8, 0xd8c8c0, 0xffd070, 0xf5a03c, 0xf4f4ee, 0xf07a78, 0xe04444, 0x9c1e30, 0x1c0a20, 0xf08a34, 0xffc85a, 0xf08a84, 0xc04468, ...SOIL[S.mineOpen - 1], 0x34304a, 0x504c68, 0x646080, 0x7c7898, 0xa8a4c0, 0xf4c8a0, ...W.NIGHT];
  const mobs = D.MONSTERS.filter((m) => m.region === region && MOBS[m.id]).flatMap((m) => Object.values(MOBS[m.id].pal));
  const own = region === 7 ? { ...DEMON.pal, ...DEMON_FLAME.pal } : region === 1 && !tower ? { ...DUMMY.pal } : {};   // 받은 그림의 색은 그대로 나오게
  const colors = buildPalette({ colors: [...loose, ...(b.wall ?? []), ...Object.values(own), ...mobs, ...GEMS.flat(), ...Object.values(D.MIX).map((x) => x.color), ...A.guardColors(D.GUARDS.find((m) => m.region === region))], ramps: [...W.COMMON.slice(1), ...A.HERO_RAMPS, ...mons, ...W.biomeColors(b).filter((r) => r.length > 1)] });
  const baked = bakeScene({ layers: stack.layers, stages: W.stages(V.biome, deep), size: [W.WW, VH], view: [app.width, VH], seed: 3 });
  if (!G.plate) G.plate = makePlate((V.biome ? bakeScene({ layers: stack.layers, stages: W.stages(0, 0), size: [W.WW, VH], view: [app.width, VH], seed: 3 }) : baked).layers, VW);
  app.setScene(baked.layers, [...colors, ...SMITH_COLORS, ...TOWN_COLORS, ...Object.values(CAMP_ART.pal), ...Object.values(DWARF_ART.pal), ...Object.values(GEAR_ART.pal), ...W.biomeColors(W.BIOMES[0]).flat()]);
}
function rebuild(then, sky = false, home = false) {       // 어둡게 덮고, 새 배경을 굽고, 다시 엽니다. sky면 지상만
  if (busy) { V.later.push([0.5, () => rebuild(then, sky, home)]); return; } busy = true; G.ui.veil(true, sky);
  setTimeout(() => { const to = sky ? (home ? 1 : B.place) : place; if (!sky || to !== place) { place = to; bakeNow(); } then?.(); G.ui.veil(false, sky); busy = false; }, 230);
}
function update(dt) {
  V.time += dt; S.play += dt;
  if (G.wheel.on) G.wheel.tick(dt); else F0.tick(V.stop > 0 ? dt * 0.08 : dt); V.flash = Math.max(0, V.flash - dt * 2.6);
  for (let i = strikes.length - 1; i >= 0; i--) if ((strikes[i].t += dt) > 0.22) strikes.splice(i, 1);
  { const n = V.gain; if ((n.t -= dt) <= 0 && (n.ore || n.stone)) { n.t = 0.28; if (n.ore) num(inX(HOLE.x), FY0 - 20, `+${dig(n.ore)}`, n.c, n.ore > 9); if (n.stone) num(inX(HOLE.x) + 32, FY0 - 10, `+${dig(n.stone)}`, 0xfff6dc, false); n.ore = n.stone = 0; } }
  for (let i = V.later.length - 1; i >= 0; i--) { const l = V.later[i]; l[0] -= dt; if (l[0] <= 0) { V.later.splice(i, 1); l[1](); } }
  // 자동화
  D.forgeTick(S, dt, smithy); if (S.forging) { const every = Math.max(0.26, Math.min(0.62, S.forging.dur / 14)); if ((V.blowT += dt) >= every) { V.blowT = 0; V.anvil.v -= 7; if (here()) { sfx.play('hammer', Math.floor(S.forging.t / S.forging.dur * 12)); weld(forgeX + ANVIL, TOP - 3, 9, 190); sparks(forgeX + ANVIL, TOP - 3, 4, W.FIRE); if (desk()) shake(0.8); } } V.blow = V.blowT / every; } else V.blow = -1;
  V.wave = Math.max(0, V.wave - dt); V.work += ((S.forging && !V.wave ? 1 : 0) - V.work) * Math.min(1, dt * 7); if (V.work > 0.99) V.work = 1; V.callK += ((V.wave > 0 ? 1 : 0) - V.callK) * Math.min(1, dt * 9);
  { const h = (B.free || (B.state === 'stroll' && !S.gift)) && !S.hunt && !S.asks.length && !V.gift && !V.enter && B.hero.act !== 'pose' ? D.errand(S) : null; if (h && (V.errandT = (V.errandT ?? 0) + dt) > (B.state === 'stroll' ? 0 : 0.8)) { V.errandT = 0; depart({ ...h, got: 0 }, true); } }
  for (let i = V.rain.length - 1; i >= 0; i--) if ((V.rain[i].t += dt) > 0.4) { V.rain.splice(i, 1); V.fire = 1; V.puff = 1; } V.puff = Math.max(0, (V.puff ?? 0) - dt * 0.7);
  // 전투
  const key = JSON.stringify(S.gear); if (key !== V.gearKey && !V.gift) { V.gearKey = key; V.heroFig = A.createHeroFig(S.gear); }
  if (V.monId !== B.mon.id && !B.foes.length) { V.monId = B.mon.id; V.monFig = A.createMonster(B.mon.id); }
  else if (V.monId !== B.mon.id) { V.monId = B.mon.id; V.monFig = A.createMonster(B.mon.id); }
  let bt = dt; if (V.stop > 0) { V.stop -= dt; bt = dt * 0.08; } if (!busy) B.tick(bt); step(V.dummy, dt); if (B.free && !S.hunt && S.asks.length && !V.gift && (V.askT = (V.askT ?? 0) + dt) > 1.6) { V.askT = 0; depart(S.asks.shift()); }
  if (V.enter && B.free && !S.hunt && !S.asks.length && !V.gift && (V.climbT = (V.climbT ?? 0) + dt) > 1.2) startClimb();
  if ((hitClock -= dt) <= 0) hitCount = 0;
  for (const s of [V.hero, V.hole, V.anvil]) step(s, dt); for (const s of V.foe.values()) step(s, dt);
  V.trail += ((/run|dash|blink|slash|spin/.test(B.hero.act) ? 0.75 : B.hero.act === 'pray' ? 0 : 0.18) - V.trail) * Math.min(1, dt * 12);
  V.fire = Math.max(0, V.fire - dt * 1.4); V.quench = Math.max(0, V.quench - dt); V.warn = Math.max(0, V.warn - dt);
  if (V.cheer > 0) V.cheer -= dt; if (V.rise && (V.rise.t += dt) > 1.1) { if (B.camp) { const [x0, y0, x1] = boundsOf(V.rise.id); ring((x0 + x1) / 2, (y0 + GY) / 2, 40, 0xffdf6c, 1); burst((x0 + x1) / 2, GY - 8, 16, [0xffffff, 0xffdf6c, 0xf4bc50], 130, { scr: 1 }); shake(2); } V.rise = null; } else if (V.rise && B.camp && !calm) { const [x0, , x1] = boundsOf(V.rise.id); if (Math.random() < 0.5) dust(rand(x0, x1), GY - 5, 2, 1); }
  if (V.gift) { V.gift.t += dt; if (V.gift.t > 0.7) { V.gift = null; if (V.dice) { if (here()) { if (desk()) G.ui.pop(`주사위 +${V.dice}`, 50, 30, 'gold'); for (let i = 0; i < Math.min(5, V.dice); i++) loot('dice', 0, B.hero.x, GY - 30); } V.dice = 0; } ring(B.hero.x, GY - 16, 36, 0xfff6dc, 1); V.hero.v += 12; burst(B.hero.x, GY - 18, 14, [0xffffff, 0xffdf6c], 120, { scr: 1 }); if (S.tab !== 'mine') G.ui.pop('용사가 장비를 입었습니다', 50, 16, 'gold'); } }
  for (const [a, fn] of [[bits, (b) => { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const fl = b.scr || b.x >= VW ? GY - (b.x >= VW ? 2 : 0) : FY0; if (b.y > fl) { b.y = fl; b.vy *= -0.45; b.vx *= 0.6; } return b.t < b.life; }], [arcs, (b) => b.t < b.life], [nums, (b) => b.t < 0.62], [welds, (b) => { b.vy += 520 * dt; b.vx *= 1 - 1.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > FY0 && b.vy > 0) { b.y = FY0; b.vy *= -0.5; b.vx *= 0.7; } return b.t < b.life; }], [rings, (b) => b.t < 0.36], [V.ghosts, (b) => b.t < 0.24]]) for (let i = a.length - 1; i >= 0; i--) { a[i].t += dt; if (!fn(a[i])) a.splice(i, 1); }
  for (let i = loots.length - 1; i >= 0; i--) { const l = loots[i], fl = GY - 5; l.t += dt; if (l.t < l.wait) { l.vy += 640 * dt; l.x += l.vx * dt; l.y += l.vy * dt; if (l.y > fl) { l.y = fl; l.vy *= -0.5; } l.x0 = l.x - (l.low ? cam.x : cam.top); l.y0 = l.y; } else if (l.t > l.wait + 0.42) loots.splice(i, 1); }
  // 카메라
  const to = roomX(G.room()), d = to - cam.x; cam.x = calm || Math.abs(d) < 0.6 ? to : cam.x + d * (1 - Math.exp(-9 * dt)); { const to = lookAt(), d = to - cam.top; cam.top = calm || busy || Math.abs(d) < 0.6 ? to : cam.top + d * (1 - Math.exp(-7 * dt)); }
  V.shake = Math.max(0, V.shake - dt * 16); cam.shakeX = V.shake > 0.3 ? Math.round(rand(-V.shake, V.shake)) : 0; cam.shakeY = V.shake > 0.3 ? Math.round(rand(-V.shake, V.shake) * 0.7) : 0; eye.x = cam.x + OFF; eye.shakeX = cam.shakeX; eye.shakeY = cam.shakeY;
  if ((V.saveT = (V.saveT ?? 0) + dt) > 5) { V.saveT = 0; save(); }
}

// ---- 그리기 ----
const ST = { foe: makeStyle({ z: 0.37 }), hero: makeStyle({ z: Z.HERO }), prop: makeStyle({ z: 0.44 }), piece: makeStyle({ z: 0.42 }), town: makeStyle({ z: 0.45 }), tool: makeStyle({ z: 0.4 }), ore: makeStyle({ z: 0.39 }), bit: makeStyle({ z: 0.34 }), glow: makeStyle({ z: 0.33, emis: 110 }), fire: makeStyle({ z: 0.442, emis: 120 }), shadow: makeStyle({ z: 0.405 }), plate: makeStyle({ z: 0.3647 }), shop: makeStyle({ z: 0.3568 }), smith: makeStyle({ z: 0.353 }) };   // 판은 적보다 앞, 용사보다 뒤
const FL = { add: { blend: 'add', lit: false, z: 0.32, gain: 1 }, alpha: { blend: 'alpha', lit: false, z: 0.33, gain: 1 }, back: { blend: 'add', lit: false, z: 0.5, gain: 1 } };
/** 도장: 빚어 둔 도트를 그대로 다시 찍습니다. key(자세)가 같으면 새로 빚지 않습니다 */
const stamp = (keep = 0) => { let a = /** @type {number[]} */ ([]); const rec = { rect: (x, y, w, h, c) => { a.push(x, y, w, h, c); } }, kept = new Map(); let last = /** @type {any} */ (null);   // keep: 되풀이되는 자세를 몇 개까지 기억할지
  return { shape(key, fig, build) { if (key !== last) { last = key; const old = keep ? kept.get(key) : null; if (old) a = old; else { build(); if (keep) { a = []; if (kept.size >= keep) kept.delete(kept.keys().next().value); kept.set(key, a); } else a.length = 0; fig.draw(rec, 0, 0); } } return this; }, draw(b, x, y) { for (let i = 0; i < a.length; i += 5) b.rect(x + a[i], y + a[i + 1], a[i + 2], a[i + 3], a[i + 4]); } }; };
const TH = GY + 28, town = { key: '', at: /** @type {any} */ (null), px: new Uint32Array(VW * TH) };   // 마을은 한 장으로 그려 두고 되찍습니다
const ink = { hero: stamp(), foe: new Map() }, foeInk = (id) => { let m = ink.foe.get(id); if (!m) { if (ink.foe.size > 40) ink.foe.clear(); ink.foe.set(id, (m = stamp())); } return m; };
/** 느린 기기: 한 프레임의 계산이 오래 걸리면 자세만 초당 30번으로 (움직임과 이펙트는 그대로 60) */
const pace = { ms: 0, half: false, note(ms) { pace.ms += (ms - pace.ms) * 0.05; if (!pace.half && pace.ms > 8) pace.half = true; else if (pace.half && pace.ms < 3) pace.half = false; } };
const beat = (n = 0) => pace.half ? Math.floor((V.time * 60 + n + 0.5) / 2) : V.time;
const near = (v, q = 50) => Math.round(v * q) / q;
/** 겹친 색으로 다시 찍기: 잔상, 하얗게 번쩍임 */
const over = (r, c, a) => ({ rect: (x, y, w, h) => r.fx.rect(x, y, w, h, c, a) });
const quant = (a, n = 5) => Math.ceil(a * n) / n;
function crescent(fx, x, y, a0, a1, R, th, f, k, c, al) {
  const n = 10; let px0 = 0, py0 = 0, qx0 = 0, qy0 = 0; for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, w = th * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - k * 0.8) * (0.35 + u), c1 = Math.cos(a) * f, s1 = -Math.sin(a), px = x + c1 * R, py = y + s1 * R, qx = x + c1 * (R - w), qy = y + s1 * (R - w); if (i) { fx.tri(px0, py0, px, py, qx, qy, c, al); fx.tri(px0, py0, qx, qy, qx0, qy0, c, al); } px0 = px; py0 = py; qx0 = qx; qy0 = qy; } }
const smallIcon = (r, kind, tier, x, y, k = 1) => { const c = rampOf(kind, tier), n = c.length, s = Math.max(1, Math.round(3 * k)); r.batch.poly([[x - s - 1, y], [x, y - s - 1], [x + s + 1, y], [x, y + s + 1]].flat(), W.INK); r.batch.poly([[x - s, y], [x, y - s], [x + s, y], [x, y + s]].flat(), c[Math.floor(n / 2)]); r.batch.rect(Math.round(x) - 1, Math.round(y) - 1, 1, 1, c[n - 1]); };

function render(r) {
  const cx = cam.x, tx = cam.top, t = V.time, vx = Math.round(cx), bx = 0, H = B.hero, blade = bladeRamp(), { batch, fx } = r;
  // 신의 공간
  const seen = (i) => Math.abs(roomX(i) - cx) < VW, halo = (x, y, r0, c, a) => { fx.style(FL.back); fx.circle(x, y, r0, c, a); fx.circle(x, y, r0 * 0.62, c, a); };
  r.zone(0); if (seen(0) && S.tab !== 'hero') {
    const X = roomX(0), F = F0, st = D.stats(S), gx = X + OX;
    batch.style(ST.piece); drawGround(batch, F, X, S.mineOpen - 1, t); batch.style(ST.piece); drawHole(batch, fx.style(FL.add), X, t, quant(Math.max(0, Math.min(1.4, V.hole.x + (F.ending ? 0.8 : 0))), 8), D.holeLevel(S), pace.half && (V.odd = !V.odd)); if (F.gem) { batch.style(ST.piece); fx.style(FL.add); drawGem(batch, fx, X, F.gem, S.mineOpen - 1, t); }
    if (F.ending && F.grains) { fx.style(FL.add); for (let i = 0; i < 2; i++) { const q = Math.floor(((t * 17 + i * 0.37) % 1) * F.grains); drawBolt(fx, gx + F.gx[q], OY + F.gy[q], gx + HOLE.x, OY + HOLE.y - 6, Math.floor(t * 20) + i, 0.6, 0.7, pace.half, 0xa884e0, 0xe8d8ff); } }
    if (V.flash > 0 && S.tab === 'mine') { fx.style(FL.add); fx.rect(vx - 8, -40, VW + 16, VH + 80, 0xfff0d0, quant(V.flash, 12)); }
    batch.style(ST.tool); for (const d of F.dwarves) drawDwarf(batch, gx + d.x, OY + d.y + 5, d.face, d.id, d.walk, d.goal >= 0, d.swing, t);
    if (S.tab === 'mine' && !F.ending) {   // 조준점: 어두운 테를 둘러 어디서나 보입니다
      const h = F.hand, R = Math.round(D.reach(S) + 1.5), x = Math.floor(gx + h.x), y = Math.floor(OY + h.y), c = h.idle < 1 ? 0xffdf6c : 0xffffff; batch.style(ST.bit);
      for (const ink of [1, 0]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const L = 4 + Math.round(Math.sin(t * 6) * 0.6), u = Math.min(a * R, a * (R + L)), v = Math.min(b * R, b * (R + L)); batch.rect(x + u - ink, y + v - ink, (a ? L : 1) + ink * 2, (b ? L : 1) + ink * 2, ink ? W.INK : c); }
      fx.style(FL.add); fx.ring(x + 0.5, y + 0.5, R, 1, 0xfff6cc, 0.4);
    }
    for (const q of strikes) {   // 천벌: 하늘에서 내려온 빛, 번개, 빛기둥
      const k = 1 - q.t / 0.22, [x, y] = q.pts[0], a = quant(k, 8), px = gx + x, py = OY + y; fx.style(FL.add);
      if (q.pillar) { const w = (q.pillar === 1 ? 5 : 14) * (0.4 + 0.6 * k); fx.rect(px - w / 2, -G.sky, w, FY0 + G.sky, 0xffe08a, a * 0.4); fx.rect(px - w / 4, -G.sky, w / 2, FY0 + G.sky, 0xfffbe0, a * 0.8); }
      { const jig = q.seed + Math.floor(q.t * 30) * 1.7; drawBolt(fx, px + Math.sin(q.seed) * 26, -G.sky, px, py, jig, a, 0.7 + q.bolt * 0.12 + (q.big ? 0.8 : 0)); if (q.big || q.amps) for (let i = 0; i < (q.big ? 6 : 3); i++) { const u = q.seed * 5 + i * (q.big ? 1.05 : 2.1), l = (q.big ? 26 : 13) * (0.6 + 0.4 * Math.sin(i * 7 + jig)); drawBolt(fx, px, py, px + Math.cos(u) * l, py + Math.sin(u) * l, jig + i, a, 0.55, true); } for (let i = 1; i < q.pts.length; i++) drawBolt(fx, gx + q.pts[i - 1][0], OY + q.pts[i - 1][1], gx + q.pts[i][0], OY + q.pts[i][1], q.seed + i, a, 0.8, pace.half); }
      q.pts.forEach((p, i) => { if (!i && !pace.half) fx.glow(gx + p[0], OY + p[1], q.r * 1.5 + 7, 0x9be8ff, a * 0.7); else fx.circle(gx + p[0], OY + p[1], (q.r * 0.7 + 2) * k, 0x9be8ff, a * 0.4); }); batch.style(ST.bit); drawStar(batch, px, py, (3 + q.r * 0.7) * k, W.HOLY[3]);
    }
    for (const m of F.meteors) if (m.t > 0) { const u = m.t / 0.3; fx.style(FL.add); batch.style(ST.bit); drawMeteor(batch, fx, gx + m.x + m.side * (1 - u) * 46, OY + m.y - (1 - u) * (m.y + OY + 14), 6 + D.reach(S) * 0.25, m.side, t, pace.half); }
  }
  r.zone(1); if (Math.abs(roomX(1) - tx) < VW) drawForge(r, t);
  // 야영지
  if (B.camp && tx < VW) {
    if (S.built) {
      const skip = V.rise?.id ?? '', at = { rect: (x, y, w, h, c) => batch.rect(x + bx, y, w, h, c) }; batch.style(ST.town); { const key = `${S.built}/${skip}`; if (town.key !== key || town.at !== batch.stamp()) { town.key = key; town.at = batch.stamp(); town.px.fill(0); paintVillage({ rect(x, y, w, h, c) { const k = batch.color(c); for (let j = Math.max(0, y + 28); j < Math.min(TH, y + 28 + h); j++) for (let i = Math.max(0, x); i < Math.min(VW, x + w); i++) town.px[j * VW + i] = k; } }, S.built, skip); } batch.image(town.px, VW, TH, bx, -28); } if (V.rise) paintRise(at, V.rise.id, Math.min(1, V.rise.t));
      paintLife(at, S.built, Math.min(14, 1 + Math.floor(D.people(S) / 9)), calm ? 0 : t, Math.min(1, Math.max(0, V.cheer)));
    }
    drawCamp(r, bx, t);
  }
  // 전장
  for (const f of B.foes) { if (f.act === 'die' && f.gone >= 1) continue; const M = V.monFig, s = rig(f), lift = M.lift(f, t), y = GY - f.y - lift; if (B.mon.side === 'guard') { fx.style(FL.back); const R = M.r + 14 + Math.round(Math.sin(t * 3) * 2); fx.glow(bx + f.x, y - M.r, R + 12, B.mon.aura, 0.55); if (!calm && Math.random() < 0.3) bit(f.x + rand(-M.r, M.r), y - rand(0, M.r * 2), 0, -26, B.mon.aura, { g: 0, life: rand(0.3, 0.7), scr: 1, s: 1 }); } if (M.aura) { fx.style(FL.back); fx.glow(bx + f.x, y - 32, 56 + Math.sin(t * 3) * 4, 0x9a3cc8, 0.5); fx.glow(bx + f.x - f.face * -26, y - 42, 20, 0xb060e0, 0.4); } const it = foeInk(f.id).shape(beat(f.id), M.fig, () => M.build(f, t, s.x)); batch.style(ST.shadow); batch.ellipse(bx + f.x, GY + 1, M.r * (1 - Math.min(0.5, (f.y + lift) / 90)), 1.6, 0, W.INK); batch.style(ST.foe); it.draw(batch, bx + Math.round(f.x), Math.round(y)); if (f.flash > 0.45) { fx.style(FL.alpha); it.draw(over(r, 0xffffff, M.aura ? 0.25 : 0.55), bx + Math.round(f.x), Math.round(y)); } }
  if (H.x < 246 || B.errand) {
    const hy = H.y, y = GY - Math.round(hy), x = bx + Math.round(H.x); batch.style(ST.shadow); batch.ellipse(x, GY + 1, 11 * (1 - Math.min(0.5, hy / 80)), 1.6, 0, W.INK);
    const him = ink.hero.shape(beat(), V.heroFig.fig, () => V.heroFig.build(H, t, V.hero.x, V.trail));
    for (const g of V.ghosts) { fx.style(FL.alpha); const k = g.t / 0.24; for (let i = 0; i < 3; i++) { const u = (i + 0.4) / 3 * (0.6 + 0.4 * k); him.draw(over(r, i === 2 ? 0x9cccf4 : 0x4a7fd4, quant((1 - k) * (0.2 + i * 0.14), 6)), Math.round(bx + g.x + (g.x1 - g.x) * u), y); } }
    batch.style(ST.hero); him.draw(batch, x, y); if (H.hurt > 0.3) { fx.style(FL.alpha); him.draw(over(r, 0xf06a5e, 0.6), x, y); }
  }
  // 베기, 돌진, 타격
  fx.style(FL.add);
  for (const a of arcs) {
    if (a.t < 0) continue;
    const k = a.t / a.life, al = quant(1 - k * k, 4), edge = blade[Math.max(1, blade.length - 3)], core = 0xffffff, e = 1 - (1 - Math.min(1, k * 2.4)) ** 2;
    if (a.kind === 'arc') { const A0 = [[2.3, -0.9], [-1.3, 1.9], [2.7, -0.6], [-1.2, 2.0], [0, 0]][a.i], x = bx + a.x + a.f * 6; if (a.i === 4) { fx.ellipse(bx + a.x, a.y + 3, 36 * e, 7 * (1 - k * 0.5), edge, al * 0.35); fx.ring(bx + a.x, a.y + 3, 34 * e, 3 * (1 - k) + 1, core, al * 0.8, 0.22); } else { const a1 = A0[0] + (A0[1] - A0[0]) * e, a0 = A0[0] + (A0[1] - A0[0]) * Math.max(0, k * 1.5 - 0.7); crescent(fx, x, a.y, a0, a1, 31, 13, a.f, k, edge, al * 0.75); crescent(fx, x, a.y, a0, a1, 29, 6, a.f, k, core, al * 0.9); } }
    else if (a.kind === 'bolt') { let px = bx + a.x + Math.sin(a.a) * 22, py = -6; for (let i = 1; i <= 6; i++) { const nx = bx + a.x + (i === 6 ? 0 : Math.sin(a.a + i * 2.4) * 11), ny = -6 + (GY + 6) * i / 6; fx.band(px, py, nx, ny, 9 * (1 - k), 9 * (1 - k), 0xffc85a, al * 0.6); fx.band(px, py, nx, ny, 3, 3, core, al); px = nx; py = ny; } fx.glow(bx + a.x, GY - 8, 30, 0xfff0a8, al * 0.7); }
    else if (a.kind === 'dash') { const w = 1 - k; fx.band(bx + a.x, a.y, bx + a.x1, a.y, 1, 11 * w, edge, al * 0.5); fx.band(bx + a.x, a.y + 1, bx + a.x1, a.y + 1, 0.6, 4.5 * w, core, al * 0.9); for (let i = 0; i < 3; i++) fx.line(bx + a.x + (a.x1 - a.x) * k * 0.6, a.y - 9 + i * 8, bx + a.x1, a.y - 9 + i * 8, 1, core, al * 0.4); }
    else { const L = a.r * (0.5 + e * 0.6), c = Math.cos(a.a) * L, s = Math.sin(a.a) * L, n = 3.4 * (1 - k), nx = -Math.sin(a.a) * n, ny = Math.cos(a.a) * n; fx.poly([bx + a.x - c, a.y - s, bx + a.x + nx, a.y + ny, bx + a.x + c, a.y + s, bx + a.x - nx, a.y - ny], core, al); fx.star?.(bx + a.x, a.y, 9 * (1 - k), 0xfff0a8, al * 0.8); }
  }
  for (const q of rings) { r.zone(q.low ? 0 : 1); const k = q.t / 0.36; fx.ring((q.scr ? bx : 0) + q.x, q.y, q.r * (1 - (1 - k) ** 3), 3.4 * (1 - k) + 0.6, q.c, quant(1 - k, 4), q.scr && q.y >= GY ? 0.3 : 1); }
  if (welds.length) { fx.style(FL.add); for (const b of welds) { r.zone(b.low ? 0 : 1); const k = b.t / b.life; fx.line(b.x, b.y, b.x - b.vx * 0.03, b.y - b.vy * 0.03, 1, k < 0.25 ? 0xffffff : k < 0.55 ? 0xffe08a : k < 0.8 ? 0xffa23c : 0xe04c28, quant(1 - k * 0.6, 6)); } }
  for (const b of bits) { r.zone(b.low ? 0 : 1); batch.style(b.glow ? ST.glow : ST.bit); const s = b.t > b.life * 0.7 ? 1 : b.s; batch.rect(Math.round((b.scr ? bx : 0) + b.x), Math.round(b.y), s, s, b.c); }
  r.zone(0); batch.style(ST.bit); for (const l of loots) { let x, y, k = 1; if (l.t < l.wait) { x = (l.scr ? bx : 0) + l.x + (l.low ? 0 : cx - tx); y = l.y; } else { const u = (l.t - l.wait) / 0.42, e = u * u * u; x = vx + l.x0 + ((l.kind === 'stone' ? 40 : 200) - l.x0) * e; y = l.y0 + (VH + 6 - l.y0) * e - Math.sin(u * Math.PI) * 14; k = 1 + Math.sin(u * Math.PI) * 0.3; } smallIcon(r, l.kind, l.tier, Math.round(x), Math.round(y), k); }
  r.zone(1); if (S.gear.sword?.mix && !calm && Math.random() < (/slash|dash|spin|slam/.test(H.act) ? 0.7 : 0.16)) bit(H.x + H.face * rand(6, 20), GY - H.y - rand(3, 20), 0, rand(-26, -8), D.MIX[S.gear.sword.mix].color, { g: 0, life: rand(0.25, 0.5), scr: 1, s: Math.random() < 0.3 ? 2 : 1 });   // 검에 깃든 재료의 기운
  if (S.gear.charm && !calm && Math.random() < 0.05 + S.gear.charm.tier * 0.012) bit(H.x + rand(-13, 13), GY - H.y - rand(4, 34), 0, -14, GEMS[Math.min(5, S.gear.charm.tier)][1], { g: 0, life: rand(0.4, 0.8), scr: 1, s: 1 });   // 부적의 빛
  if (V.gift) { const u = Math.min(1, V.gift.t / 0.7), e = u * u * (3 - 2 * u), x0 = forgeX + ANVIL, x = x0 + (H.x - x0) * e, y = 48 + (GY - 20 - 48) * e - Math.sin(u * Math.PI) * 16, m = W.METAL[V.gift.tier]; fx.style(FL.add); fx.glow(x, y, 24, m[3], 0.6); batch.style(ST.bit); product(batch, V.gift.slot, V.gift.tier, x, y); if (Math.random() < 0.6) sparks(x, y, 1, m); }
  if (V.warn > 0 && S.tab !== 'forge') { fx.style(FL.alpha); const a = quant(Math.abs(Math.sin(V.warn * 6)) * 0.3, 5); fx.rect(tx - 8, -40, VW + 16, GY + 40, 0x7a1730, a); }
}
/** 지상의 대장간: 구워 둔 판 위에 불, 모루, 대장장이, 만들고 있는 장비 */
let shop = /** @type {any} */ (null);
function drawForge(r, t) {
  const { batch: b, fx } = r, X = forgeX, J = S.forging, g = S.gift, p = J ?? g, F = S.furnace, on = F.n ? 0.9 + V.fire * 0.5 : 0.35 + V.fire * 0.4;
  if (!shop || shop.at !== b.stamp()) { const c = new Map(); shop = { at: b.stamp(), px: Uint32Array.from(G.plate, (v) => { if (v < 0) return 0; let k = c.get(v); if (k === undefined) c.set(v, (k = b.color(v))); return k; }) }; }
  b.style(ST.plate); b.image(shop.px, PW, PH, X, -PT); b.style(ST.shop); fx.style({ ...FL.add, z: 0.36 });
  drawFire(b, X, on, t); fx.circle(X + FIRE_AT.x, FIRE_AT.y - 8, 14 + Math.round(on * 4 + Math.sin(t * 9) * 1.5), 0xff7a2a, 0.05 + on * 0.04); fx.circle(X + FIRE_AT.x, FIRE_AT.y - 3, 11, 0xffb45a, 0.05 + on * 0.05); drawSmoke(b, X, F.n ? 1 : 0, calm ? 0 : t, V.puff ?? 0);
  if (F.n) { const m = W.METAL[F.metal], y = TOP - 4; b.rect(X + FIRE_AT.x - 8, y - 1, 16, 5, W.INK); b.rect(X + FIRE_AT.x - 7, y, 14, 3, m[1]); b.rect(X + FIRE_AT.x - 7, y, Math.max(1, Math.round(14 * Math.min(1, F.heat))), 2, W.FIRE[F.heat > 0.7 ? 4 : 3]); }
  { const q = D.plan(S), m = q ? D.recipe(S, q.slot, q.tier).metal : S.mineOpen - 1, n = S.ingot[m]; if (n) drawIngots(b, X + 176, m, Math.ceil(Math.min(9, n / 6))); }
  for (const q of V.rain) if (q.t > 0) { const u = q.t / 0.4, y = -PT + (CHIM.y + PT) * u * u; smallIcon(r, 'ore', q.m, X + CHIM.x + q.x * (1 - u * 0.5), y, 0.8); }
  // 때리는 순간은 blow가 0으로 돌아올 때
  b.style(ST.smith); drawSmith(b, X + SMITH, GY - 2, smithPose(calm ? 0 : t, V.blow ?? -1, V.work, V.callK));
  if (J) { const k = Math.min(1, J.t / J.dur / 0.55); b.style(ST.smith); product(b, J.slot, J.tier, X + ANVIL, TOP - 9 + Math.round(V.anvil.x * 3), k, k < 1 || Math.sin(t * 9) > 0.6 ? W.FIRE : null); }
  if (g && p) { const y = 44 + Math.round(Math.sin(t * 3) * 2), m = W.METAL[Math.min(6, g.tier)], c = X + ANVIL; fx.style({ ...FL.add, z: 0.36 }); for (let i = 0; i < 8; i++) { const a = t * 0.5 + i * TAU / 8; fx.tri(c, y, c + Math.cos(a) * 40, y + Math.sin(a) * 40, c + Math.cos(a + 0.2) * 40, y + Math.sin(a + 0.2) * 40, m[3], 0.2); } b.style(ST.smith); product(b, g.slot, g.tier, c, y); }
}
/** 용사의 야영지와 허수아비: 받은 그림. 깃발, 모닥불, 등불, 맞은 허수아비만 움직입니다 */
function drawCamp({ batch: b, fx }, bx, t) {
  const y = GY, L = bx + CAMP.left, T = y - 49, [fx0, fy0] = CAMP_FIRE.at, FX = L + fx0 + 5, FY = T + fy0, fl = Math.sin(t * 9) * Math.sin(t * 5.3); b.style(ST.prop);
  dots(b, CAMP_ART, L, T); dots(b, CAMP_FLAG, L + CAMP_FLAG.at[0], T + CAMP_FLAG.at[1], { dy: (i) => Math.round(Math.sin(t * 5 - i * 0.7) * i * 0.13) });
  b.style(ST.tool); dots(b, CAMP_FIRE, L + fx0, FY, { dx: (j) => Math.round(Math.sin(t * 9 - j * 0.8) * Math.max(0, 7 - j) * 0.2), dy: (i) => (i > 1 && i < 9 ? Math.round(Math.sin(t * 11 + i * 1.9) * 0.8) : 0) });
  for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; b.rect(Math.round(FX + Math.sin(i * 5 + t * 2) * 5), Math.round(FY + 2 - u * 22), 1, 1, u < 0.5 ? 0xfcca4e : 0xfb5a3d); }
  fx.style(FL.back); fx.circle(FX, FY + 6, 21 + Math.round(fl * 1.5), 0xff9a3a, 0.09); fx.circle(L + 10, T + 37, 8, 0xffd46a, 0.12);
  b.style(ST.prop); const k = V.dummy.x * 24; dots(b, DUMMY, bx + CAMP.dummy - 16, y - 36, { dx: (j) => Math.round(k * Math.max(0, 31 - j) / 31) });
  if (B.state === 'home' && B.hero.act === 'sit') { const u = (t * 0.45) % 1; b.style(ST.bit); const x = Math.round(bx + CAMP.seat + 9 + u * 7), z = Math.round(y - 42 - u * 14), n = u > 0.5 ? 5 : 4; b.rect(x, z, n, 1, 0xffffff); b.rect(x + 1, z + 2, 2, 1, 0xffffff); b.rect(x + 2, z + 1, 2, 1, 0xffffff); b.rect(x, z + 3, n, 1, 0xffffff); }
}
/** 좁힌 화면에서도 전장의 좌표를 그대로 쓰게 하는 붓 */
let wrap = /** @type {any} */ (null); const shifted = (u) => { if (wrap?.u !== u) { wrap = Object.create(u); wrap.u = u; wrap.rect = (x, y, w, h, c, a) => u.rect(x - OFF, y + G.sky, w, h, c, a); wrap.bitmap = (b, w, h, x, y, c, a) => u.bitmap(b, w, h, x - OFF, y + G.sky, c, a); } return wrap; };
/** 모루 위의 물건 */
/** 장비 그림을 가운데에. ramp를 주면 달군 쇠로, k만큼 펴진 모습 */
function product(b, slot, tier, x, y, k = 1, ramp = null) {
  const d = gearDots(slot, tier, ramp), H = GN / 2, X = Math.round(x) - H, Y = Math.round(y) - H, R = 5 + k * 16;
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN;) { const c = d[j * GN + i], on = k >= 1 || (i - (H - 0.5)) ** 2 + (j - (H - 0.5)) ** 2 < R * R; if (c < 0 || !on) { i++; continue; } let n = i + 1; while (n < GN && d[j * GN + n] === c && (k >= 1 || (n - (H - 0.5)) ** 2 + (j - (H - 0.5)) ** 2 < R * R)) n++; b.rect(X + i, Y + j, n - i, 1, c); i = n; }
}
function drawUi(raw) {
  const ui = OFF || G.sky ? shifted(raw) : raw;
  const bar = (x, y, w, k, c, c2) => { ui.rect(x - 1, y - 1, w + 2, 5, W.INK); ui.rect(x, y, w, 3, 0x453b4d); const n = Math.round(w * Math.max(0, k)); if (n > 0) { ui.rect(x, y, n, 3, c); ui.rect(x, y, n, 1, c2); } };
  const low = Math.round(cam.x), bx = Math.round(cam.top), field = Math.abs(bx) < 120;
  if (field) for (const f of B.foes) { if (f.hp <= 0 || f.act === 'enter') continue; const boss = B.mon.side === 'boss' || B.mon.side === 'guard', w = boss ? 88 : 20, y = boss ? 7 : GY + 5; bar(Math.round(boss ? 100 : f.x - 10) - bx, y, w, f.hp / f.max, 0xc22c40, 0xf06a5e); if (f.act === 'wind') { const h = Math.round(GY - V.monFig.r * 2 - 18 - V.monFig.fly - (boss ? 6 : 0)); ui.rect(Math.round(f.x) - 2, h - 1, 4, 11, W.INK); ui.rect(Math.round(f.x) - 1, h, 2, 6, 0xf5c84c); ui.rect(Math.round(f.x) - 1, h + 7, 2, 2, 0xf5c84c); } }
  for (const n of nums) { const k = n.t / 0.62, e = 1 - (1 - k) ** 3; font.draw(ui, n.text, Math.round(n.x - (n.low ? low : bx) + n.vx * e), Math.round(n.y - 15 * e - (n.big ? Math.sin(Math.min(1, k * 5) * Math.PI) * 5 : 0)), { font: n.big ? FONT_BOLD : FONT_UI, color: n.c, outline: W.INK, align: 'center', alpha: k > 0.7 ? 0.5 : 1 }); }
  if (hitCount > 4 && field) font.draw(ui, `${hitCount} HIT`, 5, 40, { font: FONT_BOLD, color: hitCount > 40 ? 0xffdf6c : 0xffffff, outline: W.INK, align: 'left' });
}
async function boot() {
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
  G.wheel = createWheel(document.getElementById('w-view'), sfx); G.ui = createUi(G, D); app = setView(); G.ui.fit();
  let loop;
  try {
    canvas.width = G.viewW; canvas.height = G.viewH; eye.x = cam.x + OFF; bakeNow();
    loop = createLoop({ update, render() { if (G.wheel.on) { G.wheel.draw(); if (eye.skip = !eye.skip) return; } app.begin(eye.x, cam.top + OFF, SPLIT);   // 룰렛이 도는 동안 뒤의 화면은 한 번 걸러 그립니다
      render(app); app.end(eye.shakeX, eye.shakeY, drawUi); } });
    const go = loop.advance; loop.advance = (ms) => { const t = performance.now(), n = go(ms); pace.note(performance.now() - t); return n; }; loop.step(0);
  } catch (e) { G.ui.trouble(`게임을 시작하지 못했습니다. ${String(e?.message ?? e).slice(0, 160)}`, true); throw e; }
  G.app = { loop, renderer: app }; G.ui.start(); if (!Q.get('hold')) loop.start();
  if (Q.get('dev')) { /** @type {any} */ (globalThis).G = G; /** @type {any} */ (globalThis).__px = { step: (n) => loop.step(n) }; }
  let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); save(); } else if (hid) { offline((Date.now() - hid) / 1000); hid = 0; } });
  addEventListener('pagehide', save);
}
// 새 버전이 게시되어 페이지가 다시 열릴 때, 저장소가 막힌 환경에서도 하던 판을 잇습니다
const hot = /** @type {any} */ (window).claude?.hot;
hot?.snapshot?.(() => ({ save: { ...S, at: Date.now() } }));
if (hot?.ready) hot.ready((d) => { if (d?.save?.v === 1 && d.save.at > S.at) { Object.assign(S, D.restore(d.save)); } boot(); }); else boot();
