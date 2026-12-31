// 화면: 전장과 야영지(위), 신이 신성석 바위를 부수는 곳(아래)을 그리고, 규칙(data, battle, quarry)과 창(ui)을 잇습니다.
import { createSoft } from './soft.js';
import { createLoop, bakeScene, layerStack, buildPalette, makeStyle, setFrame, font, FONT_BOLD, FONT_UI, Z } from './px.js';
import * as D from './data.js';
import * as W from './world.js';
import * as A from './actors.js';
import { GN, gearDots, GEMS } from './gear.js';
import { GEAR_ART } from './gear-art.js';
import { MOBS, DUMMY, DEMON, DEMON_FLAME, stamp as dots } from './art.js';
import { CAMP_ART, CAMP_FIRE, CAMP_FLAG } from './town-art.js';
import { createBattle, CAMP } from './battle.js';
import { createQuarry, HIT, STEP, STILL, ULTRA_EVERY } from './quarry.js';
import { GOD_COLORS, TOOL_COLORS, createGodFig, godPose, headOf, maulRamp } from './god.js';
import { BUTT, ENTRY, GX, RH, RW, RX, SPIKE_COLORS, TINTS, createRockArt, drawChisel, tintOf } from './rock-art.js';
import { createUi } from './ui.js';
import { rampOf } from './icons.js';
import { sfx } from './sfx.js';
import { createWheel } from './wheel.js';
import { boundsOf, paintLife, paintRise, paintVillage, TOWN_COLORS } from './village-art.js';

const { VW, VH, SHOW, GY, FY0 } = W, KEY = 'demonlord-save-1', TAU = Math.PI * 2;
const Q0 = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
setFrame(VW, VH);

// ---- 저장 ----
function load() { try { const o = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (o && o.v === 1) return D.restore(o); } catch { /* 저장소가 막힌 환경: 새로 시작 */ } return D.fresh(); }
const S = load(); let wiped = false;
function save() { if (wiped) return; S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 무시 */ } }
if (Q0.get('dev')) try { Object.assign(S, D.restore(JSON.parse(Q0.get('dev')))); } catch { /* 무시 */ }

// ---- 게임 (규칙 + 연출 사건) ----
const G = { S, viewW: VW, viewH: SHOW, sky: 0, away: null, ui: /** @type {any} */ (null) };
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
// ---- 신성석 바위: 신이 징에 망치를 내리칩니다 ----
const mining = () => S.tab === 'mine' && !G.wheel.on, sound = (n, a = 0) => { if (mining()) sfx.play(n, a); };
let under = 0;                                             // 1이면 지금 만드는 이펙트는 땅속의 것
const rock = createRockArt(), god = createGodFig(), splits = /** @type {any[]} */ ([]), chips = /** @type {any[]} */ ([]), leaks = /** @type {any[]} */ ([]), smear = /** @type {any[]} */ ([]);
const Q = createQuarry(S, (type, e) => { under = 1; struck(type, e); under = 0; }); G.Q = Q;
/** 부스러기: 바닥에 튕기고, 아래의 상자로 날아가 담깁니다 */
const chip = (x, y, sp, c, keep) => { if (chips.length > 90) chips.shift(); const a = rand(-Math.PI * 0.95, -0.15); chips.push({ x, y, vx: Math.cos(a) * sp * rand(0.4, 1), vy: Math.sin(a) * sp * rand(0.5, 1) - 30, t: 0, wait: rand(0.5, 0.95), c, s: rand(1.6, keep ? 3.6 : 2.6), keep, spin: rand(0, 9), x0: 0, y0: 0 }); };
/** 바위가 갈라지는 순간 */
function collapse(F) {
  F.burst = true; if (!mining()) return; under = 1; sfx.play('crash'); shake(6); flash(0.3); hold(0.06); const T = F.T;
  for (const [q, c] of [[60, 0xffffff], [105, T[3]], [160, T[2]]]) ring(RX + RW / 2, FY0 - 40, q, c); for (let i = 0; i < 34; i++) bit(rand(RX + 10, RX + RW - 10), FY0 - rand(4, 80), rand(-150, 150), rand(-240, -20), pick1(T), { life: rand(0.4, 0.9), s: 3 }); for (let x = RX; x < RX + RW; x += 9) dust(x, FY0 - 1, 1); under = 0;
}
/** 무너지는 조각들: 튕기고 구르다가 부스러져 상자로 날아갑니다 */
function tumble(dt) {
  const F = V.fall; if (!F) return; F.t += dt; if (!F.burst) { if (F.t < 0.2) return; collapse(F); } const t = F.t - 0.2; let live = 0;
  for (const p of F.bits) { if (p.dead) continue; live++; p.vy += 640 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; const R = Math.min(p.w, p.h) * 0.42; if (p.x < 16 + R || p.x > 224 - R) { p.vx *= -0.5; p.x = Math.max(16 + R, Math.min(224 - R, p.x)); } if (p.y > FY0 - R && p.vy > 0) { p.y = FY0 - R; if (p.vy > 90 && mining()) { under = 1; dust(p.x, FY0 - 1, 1); under = 0; } p.vy *= -0.36; p.vx *= 0.7; p.va *= 0.6; }
    if (t > p.life) { p.dead = true; if (!mining()) continue; under = 1; burst(p.x, p.y, 5, F.T.slice(1), 120); for (let i = 0; i < 2; i++) chip(p.x, p.y, 110, F.T, i === 0 && chips.length < 40); under = 0; sound('store', 3); } }
  if (!live) V.fall = null;
}
/** 돌린 조각을 찍습니다 */
const turned = new Uint32Array(64 * 64); function drawPiece(b, p) {
  if (!p.a) { b.image(p.px, p.w, p.h, Math.round(p.x - p.w / 2), Math.round(p.y - p.h / 2)); return; }
  const c = Math.cos(p.a), s = Math.sin(p.a), n = Math.min(64, Math.ceil(Math.hypot(p.w, p.h)) + 1), h = n / 2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - h, dy = y + 0.5 - h, u = Math.floor(dx * c + dy * s + p.w / 2), v = Math.floor(-dx * s + dy * c + p.h / 2); turned[y * n + x] = u >= 0 && v >= 0 && u < p.w && v < p.h ? p.px[v * p.w + u] : 0; }
  b.image(turned, n, n, Math.round(p.x - h), Math.round(p.y - h));
}
function struck(type, e) {
  const T = tintOf(S.rock.n), st = D.stats(S), [ex, ey] = ENTRY, [bx, by] = BUTT;
  if (type === 'still') { sound('still'); return; }
  if (type === 'land') {
    const lv = e.kind === 'ultra' ? 2 : e.kind === 'crit' ? 1 : 0, heavy = st.critMul, fast = D.swingEvery(S) < 0.8;
    V.peg.v += [9, 15, 26][lv]; V.rock.v += [5, 11, 22][lv] * (e.split ? 1.5 : 1); V.blow = e.kind;
    if (e.split) { const p = rock.split(); if (splits.length > 3) splits.shift(); splits.push(p); leaks.push({ p, t: 0 }); }
    if (!mining()) return;
    sfx.play(lv === 2 ? 'thunder' : lv ? 'smash' : 'chisel', st.maul); if (e.split) sfx.play('break');
    weld(bx, by, [7, 20, 44][lv], [230, 330, 460][lv]); sparks(bx, by, [4, 10, 20][lv], maulRamp(st.maul)); ring(bx, by, [15, 34 + heavy * 3, 66][lv], 0xfff6cc);
    burst(ex + 6, ey, [5, 13, 30][lv] + (e.split ? 12 : 0), T.slice(1), [120, 210, 320][lv]); shake([1.1, 3.2 + heavy * 0.25, 6][lv] * (fast && !lv ? 0.7 : 1) + (e.split ? 1.6 : 0));
    for (let i = 0; i < Math.min(16, e.n); i++) { const [x, y] = lv || i % 2 ? rock.spot() : [ex + 8, ey]; chip(x, y, [130, 190, 260][lv], T, true); }
    if (lv) { ring(ex, ey, lv > 1 ? 104 : 52 + heavy * 5, T[3]); dust(ex, FY0 - 1, 8 * lv); flash(lv > 1 ? 0.38 : 0.12); hold(lv > 1 ? 0.05 : 0.06); V.star = { t: 0, lv }; }
    if (lv > 1) { for (let i = 0; i < 2 + st.ultra; i++) V.later.push([i * 0.05, () => { under = 1; ring(bx + 6, by + 6, 80 + i * 46, i & 1 ? 0xffdf6c : 0xffffff); under = 0; }]); V.quake = 0.5; for (let x = 20; x < 226; x += 12) dust(x, FY0 - 1, 2); }
    else if (!lv && !e.split) hold(0.02);
  } else if (type === 'leap') { V.leap = 0; sound('leap'); if (mining()) dust(GX, FY0 - 1, 10); }
  else if (type === 'nail') { V.peg.v += 22; V.rock.v += 8; sound('chisel', 9); sound('slam'); if (mining()) { shake(2.4); ring(ex, ey, 40, 0x9be8ff); ring(ex, ey, 66, 0xffffff); weld(ex, ey, 16, 260); } }
  else if (type === 'break') {
    splits.length = leaks.length = 0; V.from = { ...godPose(V.blow, HIT[V.blow], V.time) }; V.mixT = 0; smear.length = 0; if (!mining()) return;
    // 먼저 온 바위가 빛나며 떨리고(wait), 결대로 갈라져 무너집니다
    const T0 = tintOf(e.n); V.fall = { t: 0, burst: false, T: T0, bits: rock.shatter().map((p) => { p.px = p.a; const dx = p.x - ENTRY[0] + 14, dy = p.y - ENTRY[1] - 26, d = Math.hypot(dx, dy) || 1, v = rand(70, 175); return { ...p, vx: dx / d * v + rand(-20, 20), vy: dy / d * v - rand(40, 130), a: 0, va: rand(-7, 7), life: rand(0.42, 0.66), hop: 0 }; }) };
    sfx.play('crack'); shake(3); hold(0.05); V.hpLag = 0;
  }
}
/** 능력 해금, 장비 제작 */
G.unlock = (id) => {
  const n = D.NODE[id]; if (!n || !D.canUnlock(S, n)) return false; S[n.pay] -= n.cost; S.tree[id] = 1; sfx.play('level');
  if (n.fx.slot) { const { slot, tier } = n.fx, dice = D.diceFor(tier); S.gear[slot] = { tier }; S.dice += dice; S.crafted++; V.gifts.push({ t: 0, slot, tier }); sfx.play('forge'); } else V.shine = n.fx.maul ? 'maul' : n.fx.spike ? 'spike' : V.shine;
  save(); return true;
};
// ---- 룰렛: 상자를 누르면 쌓인 조각을 붓습니다 ----
G.spin = () => {
  if (G.wheel.on || busy || !D.canSpin(S)) return; if (S.tab !== 'mine') G.setTab('mine'); sfx.play('buy');
  const speed = D.spinSpeed(S), r = D.spin(S); save();
  if (calm) { D.bankPour(S); G.ui.pop(`신성석 조각 +${D.fmt(r.stone)}`, 50, 46, 'gold'); sfx.play('pour'); return; }   // 움직임을 줄인 기기: 창 없이 받기만
  G.ui.wheel(r, 'pour'); G.wheel.maul = D.stats(S).maul; G.wheel.start(r, speed, (k) => { G.ui.wheel(r, k); if (k === 'end') { D.bankPour(S); save(); } });
};
/** 주사위로 룰렛 칸을 굴립니다 */
G.roll = (i) => { const was = S.wheel[i], v = D.rollSlot(S, i); if (!v) return null; sfx.play(v > was ? (v > 2 ? 'jackpot' : 'level') : 'miss'); save(); return { i, v, up: v > was }; };
/** 다음에 살 수 있는 가장 싼 것 */
G.next = (pay) => D.NODES.filter((n) => n.pay === pay && D.reachable(S, n)).sort((a, b) => a.cost - b.cost)[0] ?? null;
/** 상자를 비우면 장비를 만들 수 있을 때 */
G.ripe = () => { if (!D.canSpin(S)) return false; const n = G.next('stone'); return S.spins < 1 ? S.heap >= 8 : !!n && S.stone < n.cost && S.stone + S.heap * D.wheelMean(S) >= n.cost; };
G.save = () => save();
/** 마을에 다음 건물을 짓습니다 */
G.build = () => {
  if (!D.canBuild(S)) return; const o = D.nextBuilding(S); S.stone -= o.cost; S.built++; V.rise = { id: o.id, t: 0 }; V.cheer = 3.6; sfx.play('hammer'); V.later.push([0.35, () => sfx.play('hammer', 3)], [0.7, () => sfx.play('hammer', 6)], [1.05, () => sfx.play('gift')]); G.ui.pop(`${o.name} 완성!`, 50, 19, 'gold'); G.ui.pop(o.desc, 50, 27, 'good'); save();
};
/** 용사에게 부탁합니다: 마왕 토벌과 탑. 지금 하는 싸움을 마치면 갑니다 */
G.request = (id) => {
  if (id === 'demon' && D.power(S) < D.MON.demon.need) { G.ui.say('마왕은 아직 무리예요.. 더 강한 장비가 필요해요!'); sfx.play('miss'); return; }
  B.ask(id); if (B.want) { G.ui.say(id === 'demon' ? '드디어 마왕이군요. 바로 갈게요!' : B.away ? '이것만 끝내고 바로 갈게요!' : '탑에 다녀올게요!'); sfx.play('buy'); } else sfx.play('tap');
};
/** 탑의 단추: 들여보내기, 차례 취소, 내려오라고 하기 */
G.tower = () => { if (B.climb) { if (!B.climb.stop) { B.comeDown(); G.ui.say('이 층만 끝내고 내려갈게요!'); sfx.play('tap'); } return; } if (S.tower < D.TOWER_TOP) G.request('tower'); };
G.towerState = () => (B.climb ? (B.climb.stop ? 'down' : 'up') : B.want === 'tower' ? 'wait' : 'idle');
G.setTab = (t) => { if (S.tab === t) return; G.wheel?.stop(); S.tab = t; smear.length = 0; G.ui.tree.show(t === 'bless'); G.ui.fit(); sfx.play('tap'); };
G.setSound = (v) => { S.sound = v; sfx.set(v); save(); };
G.wipe = () => { wiped = true; try { localStorage.removeItem(KEY); } catch { /* 무시 */ } location.reload(); };
G.touch = () => sfx.wake(); /** 화면 안에서 용사가 선 자리 */ G.heroX = () => B.hero.x;
sfx.on = S.sound;
/** 자리를 비운 동안: 절반의 효율로 최대 2시간 */
function offline(sec) {
  if (sec < 60) return; const t = Math.min(7200, sec); let left = D.pace(S) * t * 0.5, stone = 0, rocks = 0, kills = Math.floor(t * D.KILLS * 0.5);
  while (left > 0 && rocks < 400) { const max = D.rockHp(S.rock.n), did = Math.min(left, S.rock.hp), all = D.rockStone(S, S.rock.n); left -= did; S.rock.hp -= did; stone += all * did / max; if (S.rock.hp <= 0) { stone += all * 0.35; rocks++; S.rock = { n: S.rock.n + 1, hp: D.rockHp(S.rock.n + 1) }; left -= D.pace(S) * 1.15; } }
  stone = Math.floor(stone); const faith = Math.floor(kills * D.faithOf(S, D.prey(S))); S.heap += stone; S.faith += faith; S.total += kills; if (stone || faith) G.away = { sec: t, stone, faith, rocks };
}
if (S.at && !Q0.get('dev')) offline((Date.now() - S.at) / 1000);
G.advice = () => {
  const P = D.power(S), f = G.next('faith'), g = G.next('stone');
  if (S.spins < 1) return S.heap < 8 ? '신이 징과 망치로 신성석 바위를 부숩니다. 떨어진 조각은 상자에 담깁니다.' : '상자를 눌러 보상을 받으세요. 룰렛에서 조각이 불어납니다.';
  if (g && S.stone >= g.cost) return `조각이 모였습니다. 능력 창에서 ${josa(g.name, '을', '를')} 만들어 용사에게 주세요.`;
  if (f && S.faith >= f.cost) return `신앙이 모였습니다. 능력 창에서 '${f.name}'${josa(f.name, '을', '를').slice(f.name.length)} 해금하세요.`;
  if (P >= D.MON.demon.need && !S.won) return '이제 마왕을 벨 수 있습니다. 용사 창에서 토벌을 부탁하세요.';
  if (S.dice > 0 && Math.min(...S.wheel) < D.TOP_MUL) return `주사위가 ${S.dice}개 있습니다. 룰렛 창에서 칸을 굴리세요.`;
  if (G.ripe()) return `${S.tab === 'mine' ? '' : '채굴 창에서 '}상자를 눌러 보상을 받으면 ${josa(g.name, '을', '를')} 만들 수 있습니다.`;
  if (!B.climb && !B.want && S.tower < D.TOWER_TOP - 2 && P >= D.floorNeed(S.tower + 3)) return `용사가 탑 ${S.tower + 1}층을 넘을 만큼 강해졌습니다. 용사 창에서 탑에 들여보내세요.`;
  return g ? `용사는 싸워서 신앙을, 신은 바위를 부숴 조각을 모읍니다. 다음 장비는 ${g.name}입니다.` : '용사가 가장 좋은 장비를 모두 갖췄습니다.';
};

// ---- 연출 상태 ----
const rand = (a, b) => a + Math.random() * (b - a);
const spring = (k = 420, c = 15) => ({ x: 0, v: 0, k, c });
const step = (s, dt) => { s.v += (-s.k * s.x - s.c * s.v) * dt; s.x += s.v * dt; s.x = Math.max(-0.42, Math.min(0.5, s.x)); };
const V = {
  hp: 1, hpLag: 1, fall: /** @type {any} */ (null),
  cheer: 0, rise: /** @type {any} */ (null), time: 0, stop: 0, hold: 0, shake: 0, flash: 0, flashAt: -9, later: /** @type {any[]} */ ([]), hero: spring(520, 16), peg: spring(900, 24), rock: spring(700, 17), pile: spring(420, 13), foe: new Map(),
  star: /** @type {any} */ (null), quake: 0, leap: 0, shine: '', glint: 0, from: /** @type {any} */ (null), mixT: 1, blow: 'hit', run: 0, runAt: -9, gain: 0, gainT: 0, faith: 0,
  gifts: /** @type {any[]} */ ([]), ghosts: /** @type {any[]} */ ([]), trail: 0, dawn: 0,
  monFig: /** @type {any} */ (null), monId: '', heroFig: A.createHeroFig(S.gear), gearKey: JSON.stringify(S.gear), warn: 0, dummy: spring(300, 9),
};
const cam = { shakeX: 0, shakeY: 0 };
/** 화면 폭: 기기의 픽셀에 정수 배율로 가장 크게 차도록 좌우의 돌벽까지 자릅니다 */
const measure = () => {
  const [w, h] = G.ui.room(), d = devicePixelRatio || 1; let k = Math.floor(w * d / 213); while (k > 1 && SHOW * k > h * d) k--; k = Math.max(1, k);
  const v = Math.floor(w * d / k), tall = Math.max(SHOW, Math.floor(h * d / k)), sky = Math.min(28, Math.max(0, Math.round((tall - SHOW - 56) * 0.3))); return [v >= 213 ? Math.min(VW, v) : VW, Math.min(VH + sky, tall), sky];
};
const setView = () => { const [v, h, sky] = measure(); OFF = Math.floor((VW - v) / 2); G.viewW = v; G.viewH = h; G.sky = sky; return createSoft(/** @type {any} */ (document.getElementById('view')), v, h, sky); };
/** 화면이 바뀌면(접는 휴대폰, 창 크기) 보이는 넓이를 다시 정합니다 */
G.refit = () => { if (!app) return; const [v, h] = measure(); if (v === G.viewW && h === G.viewH) return; const c = /** @type {HTMLCanvasElement} */ (document.getElementById('view')); app = setView(); c.width = G.viewW; c.height = G.viewH; if (G.app) G.app.renderer = app; eye.x = OFF; bakeNow(); };
let OFF = 0; const SPLIT = GY + 10;   // 지상과 땅속이 갈리는 줄
const eye = { x: 0, y: 0, shakeX: 0, shakeY: 0, skip: false };
const flash = (a) => { if (!calm && V.time - V.flashAt > 0.5) { V.flashAt = V.time; V.flash = a; } }, hold = (s) => { if (!calm) V.hold = Math.max(V.hold, s); };   // 번쩍임은 0.5초에 한 번까지만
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
/** 쇠를 때렸을 때 튀는 불꽃: 빛줄기로 그리고 바닥에서 튕깁니다 */
const welds = /** @type {any[]} */ ([]), weld = (x, y, n, sp) => { for (let i = 0; i < (pace.half ? n / 2 : n); i++) { const a = rand(-Math.PI * 1.08, Math.PI * 0.08), v = rand(0.35, 1) * sp; add(welds, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.25, 0.7) }, calm ? 30 : 130); } };
const loot = (x, y) => add(loots, { x, y, vx: rand(-70, 70), vy: rand(-170, -110), t: 0, wait: rand(0.42, 0.6), x0: 0, y0: 0 }, 26);
const hitFlash = () => { if (!calm) V.stop = Math.max(V.stop, 0.03); };

// ---- 전투의 사건 -> 연출. 검이 좋아질수록(L) 베기가 커지고, 잔상과 폭발과 빛기둥이 더해집니다 ----
const rig = (f) => { let s = V.foe.get(f.id); if (!s) V.foe.set(f.id, (s = spring(480, 12))); return s; };
const mixRamp = (c) => { const m = (k, w) => [16, 8, 0].reduce((o, i) => o | Math.round((c >> i & 255) * (1 - k) + w * k) << i, 0); return [m(0.5, 20), m(0.2, 20), c, m(0.35, 255), m(0.75, 255)]; };
const bladeRamp = () => rampOf('sword', S.gear.sword ? S.gear.sword.tier : -1), arc = (o) => add(arcs, o, 40);
let hitCount = 0, hitClock = 0;
const beam = (x, w = 13, c = 0xffdf6c, wait = 0) => arc({ kind: 'beam', x, y: GY, w, c, t: -wait, life: 0.32 });
const B = createBattle(S, (type, e) => {
  const mr = V.monFig?.r ?? 14, L = D.flair(S), ramp = bladeRamp(), hue = ramp[Math.max(1, ramp.length - 3)];
  if (type === 'wave') { V.foe.clear(); if (e.mon.side === 'boss') { V.warn = 1.6; G.ui.pop('마왕 강림', 50, 18, 'bad'); shake(5); } else if (e.mon.side === 'guard') { V.warn = 1; G.ui.pop(e.mon.name, 50, 27, 'gold'); shake(4); sfx.play('slam'); } }
  else if (type === 'hit') {
    const y = GY - e.y - mr * 0.9 - (V.monFig?.fly ?? 0) * 0.8, up = 1 + L * 0.13; rig(e.foe).v += e.kind === 'slam' ? 9 : -8; hitCount++; hitClock = 1.6;
    num(e.x + rand(-8, 8), y - mr - 4 - (hitCount % 4) * 8, D.short(Math.max(1, e.d)), e.crit ? 0xffdf6c : 0xffffff, e.crit, 1); sparks(e.x, y, Math.round((e.crit ? 9 : 4) * up), ramp, { scr: 1 });
    arc({ kind: 'cut', x: e.x, y, a: rand(-0.9, 0.9) + (e.face < 0 ? Math.PI : 0), r: (e.crit ? 24 : 15) * up, t: 0, life: 0.11 }); if (L > 6) arc({ kind: 'cut', x: e.x, y, a: rand(1, 2.1), r: 26, t: -0.03, life: 0.13 });
    if (L > 4 && (e.crit || Math.random() < 0.3)) { ring(e.x, y, 22 + L * 2, hue, 1); burst(e.x, y, 5 + L, ramp.slice(1), 170, { scr: 1 }); } if (L > 5 && e.crit) beam(e.x, 9 + L, L > 6 ? 0xfff0a8 : 0xffc85a);
    if (e.crit) { shake(1.4 + L * 0.3); V.stop = calm ? 0 : 0.035 + L * 0.005; } else { shake(0.4 + L * 0.1); if (L) hitFlash(); } sfx.play(e.crit ? 'crit' : 'hit');
  } else if (type === 'swing') { V.hero.v += 5; arc({ kind: 'arc', i: e.i, x: e.x, y: GY - e.y - 14, f: e.face, t: 0, life: e.i === 4 ? 0.34 : 0.17 + L * 0.008, L }); if (L > 2 && e.i !== 4) arc({ kind: 'arc', i: e.i, x: e.x - e.face * 5, y: GY - e.y - 15, f: e.face, t: -0.045, life: 0.18, L: L - 2, dim: 1 }); if (L > 6 && e.i !== 4) arc({ kind: 'arc', i: e.i, x: e.x + e.face * 12, y: GY - e.y - 20, f: e.face, t: -0.02, life: 0.24, L: L + 4, dim: 1 }); sfx.play('slash'); }
  else if (type === 'dash') { arc({ kind: 'dash', x: e.x, x1: e.to, y: GY - B.hero.y - 13, t: 0, life: 0.2, L }); V.ghosts.push({ x: e.x, x1: e.to, t: 0 }); if (V.ghosts.length > 5) V.ghosts.shift(); V.hero.v -= 6; dust(e.x, GY - 1, 4, 1); sfx.play('slash'); }
  else if (type === 'slam' || type === 'finale') {
    const end = type === 'finale', n = end ? 9 : L > 1 ? 2 + L : 0; ring(e.x, GY, end ? 120 : 28 + L * 5, 0xfff0a8, 1); burst(e.x, GY - 2, end ? 26 : 8 + L * 2, W.BIOMES[V.biome].ground.slice(2), 150 + L * 12, { scr: 1 }); shake(end ? 5 : 2 + L * 0.35); V.hero.v -= 13; V.stop = calm ? 0 : end ? 0.12 : 0.05; sfx.play(end ? 'big' : 'slam');
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) arc({ kind: 'spike', x: e.x + s * (12 + i * 12), y: GY, h: (end ? 30 : 10 + L * 2) * (1 - i / (n + 3)), t: -i * 0.022, life: 0.26 });
    if (end) { arc({ kind: 'moon', x: e.x, y: GY - 14, f: B.hero.face, t: 0, life: 0.42, L }); for (const [i, x] of e.foes.entries()) beam(x, 16 + L, L > 6 ? 0xfff0a8 : hue, i * 0.05); if (L > 6) { if (!calm && V.time - (V.dawnAt ?? -9) > 2.5) { V.dawnAt = V.time; V.dawn = 0.8; } beam(e.x, 34, 0xffe08a); ring(e.x, GY - 10, 170, 0xffffff, 1); } }
  }
  else if (type === 'gather') { ring(e.x, GY - e.y - 20, 30, 0xffffff, 1); for (let i = 0; i < 14; i++) { const a = rand(0, TAU); bit(e.x + Math.cos(a) * 34, GY - e.y - 20 + Math.sin(a) * 30, -Math.cos(a) * 190, -Math.sin(a) * 170, pick1(ramp.slice(-3)), { g: 0, life: 0.18, glow: 1, scr: 1 }); } }
  else if (type === 'kill') { const named = e.mon.side === 'guard', c = named ? mixRamp(e.mon.aura) : A.MON_RAMPS[e.mon.id][0], y = GY - e.y - mr; burst(e.x, y, e.mon.side === 'boss' ? 70 : named ? 46 : 12 + L * 2, c.slice(1), 170, { scr: 1 }); ring(e.x, y, mr * 1.9, c[c.length - 2], 1); if (named) { shake(5); ring(e.x, y, 60, e.mon.aura, 1); } for (let i = 0; i < (named ? 9 : e.mon.side === 'boss' ? 16 : 2); i++) loot(e.x, y); V.faith += e.n; sfx.play('kill'); }
  else if (type === 'hurt') { V.hero.v -= 9; shake(1.2); sfx.play('hurt'); }
  else if (type === 'lunge' && e.mon.side === 'boss') { shake(3.4); ring(e.x + e.face * 28, GY, 30, 0xf06a5e, 1); }
  else if (type === 'wavecut') arc({ kind: 'wave', x: e.x + e.face * 16, y: GY - e.y - 15, f: e.face, t: 0, life: 0.34, L });
  else if (type === 'floor') { G.ui.pop(`${e.n}층 돌파!`, 50, 19, e.boss || e.n % 5 === 0 ? 'gold floor' : 'floor'); sfx.play('perfect', (e.n - e.from) % 13); if (e.boss) { S.dice += D.diceFor(9); shake(5); sfx.play('gift'); G.ui.pop(`조각 +${D.fmt(e.stone)} · 주사위 +${D.diceFor(9)}`, 50, 27, 'gold'); save(); } if (e.n === D.TOWER_TOP) { G.ui.say('탑 꼭대기까지 올랐어요!'); sfx.play('won'); } }
  else if (type === 'wall') { G.ui.say('여긴 아직 무리예요..'); shake(4); V.hero.v -= 14; sfx.play('miss'); if (S.tower > e.from) { G.ui.pop(`신기록! ${e.from}층 → ${S.tower}층`, 50, 19, 'gold'); sfx.play('level'); } save(); }
  else if (type === 'travel') { G.ui.hush(); rebuild(() => { hitCount = 0; B.arrive(e.home); }, e.home); }
  else if (type === 'deliver') { if (e.climb) { const n = D.people(S) - D.people({ tower: e.climb.from }); if (n > 0) { V.cheer = 3.2; G.ui.say(`${n}명을 구해 왔어요!`); G.ui.pop(`주민 +${n}명`, 50, 27, 'good'); sfx.play('gift'); } } save(); }
  else if (type === 'won') { shake(6); sfx.play('won'); if (!S.ended) { S.ended = true; V.later.push([2.4, () => G.ui.ending()]); } save(); }
}); G.B = B;

// ---- 배경 굽기 ----
let app = /** @type {any} */ (null), busy = false;
const stack = layerStack({ planes: 3, near: 0, sky: true, haze: { color: 0x9aa4b0, to: 0.05 } });
for (const p of stack.planes) if (p.name in W.zOf) W.zOf[p.name] = p.z;
let place = 1;                                             // 지금 그려진 지역. 야영지는 바람 초원에 있습니다
function bakeNow() {
  const tower = place > 10, region = tower ? place - 10 : place; V.biome = place > 10 ? 6 + region : region - 1;
  const b = W.BIOMES[V.biome], mons = D.MONSTERS.filter((m) => m.region === region).flatMap((m) => A.MON_RAMPS[m.id]);
  const loose = [W.INK, 0x05030a, 0x4aa8ff, 0x9be8ff, 0xffffff, 0xfff6c0, 0xffb040, 0xfffbe0, 0xfff3b0, 0xe9f5c0, 0xf4ead8, 0xd8c8c0, 0xffd070, 0xf5a03c, 0xf4f4ee, 0xf07a78, 0xe04444, 0x9c1e30, 0x1c0a20, 0xf08a34, 0xffc85a, 0xf08a84, 0xc04468, 0x34304a, 0x504c68, 0x646080, 0x7c7898, 0xa8a4c0, 0xf4c8a0, ...W.NIGHT];
  const mobs = D.MONSTERS.filter((m) => m.region === region && MOBS[m.id]).flatMap((m) => Object.values(MOBS[m.id].pal));
  const own = region === 7 ? { ...DEMON.pal, ...DEMON_FLAME.pal } : region === 1 && !tower ? { ...DUMMY.pal } : {};   // 받은 그림의 색은 그대로 나오게
  const colors = buildPalette({ colors: [...loose, ...(b.wall ?? []), ...Object.values(own), ...mobs, ...GEMS.flat(), ...A.guardColors(D.GUARDS.find((m) => m.region === region))], ramps: [...W.COMMON.slice(1), ...A.HERO_RAMPS, ...mons, ...W.biomeColors(b).filter((r) => r.length > 1)] });
  const baked = bakeScene({ layers: stack.layers, stages: W.stages(V.biome, 3), size: [W.WW, VH], view: [app.width, VH], seed: 3 });
  app.setScene(baked.layers, [...colors, ...TINTS.flat(), ...GOD_COLORS, ...TOOL_COLORS, ...SPIKE_COLORS, ...TOWN_COLORS, ...Object.values(CAMP_ART.pal), ...Object.values(GEAR_ART.pal), ...W.biomeColors(W.BIOMES[0]).flat()]);
}
function rebuild(then, home) {                            // 지상을 어둡게 덮고, 새 배경을 굽고, 다시 엽니다
  if (busy) { V.later.push([0.5, () => rebuild(then, home)]); return; } busy = true; G.ui.veil(true);
  setTimeout(() => { const to = home ? 1 : B.place; if (to !== place) { place = to; bakeNow(); } then(); G.ui.veil(false); busy = false; }, 230);
}
function update(dt) {
  S.play += dt; if (Q.still > 0 && mining() && !G.wheel.on && !calm) { cam.shakeX = cam.shakeY = eye.shakeX = eye.shakeY = 0; Q.tick(dt); return; }   // 시간이 멈춘 동안에는 전투도 불꽃도 모두 섭니다
  V.time += dt;
  V.flash = Math.max(0, V.flash - dt * 2.6); V.dawn = Math.max(0, V.dawn - dt * 1.6); V.quake = Math.max(0, V.quake - dt);
  // 신의 망치질
  if (G.wheel.on) G.wheel.tick(dt); else { let qt = dt; if (V.hold > 0) { V.hold -= dt; qt = dt * 0.04; } const k0 = Q.k; Q.tick(qt); if (Q.act === 'ultra' && k0 < 0.42 && Q.k >= 0.42) { sound('whirl'); if (mining()) { under = 1; ring(GX, FY0 - 22, 44, 0xffe89c); dust(GX - 8, FY0 - 1, 8); dust(GX + 10, FY0 - 1, 8); under = 0; } } tumble(qt); V.leap += qt; if (V.hold <= 0) { const pose = godPose(Q.act, Q.k, V.time, Q.form < 1 ? 1 : 0), [x, y] = headOf(pose), X = GX + x, Y = FY0 + y, l = smear[smear.length - 1]; if (smear.length > (Q.act === 'ultra' ? 15 : 9)) smear.shift(); smear.push([X, Y, l && Q.form >= 1 ? Math.hypot(X - l[0], Y - l[1]) / dt : 0, pose.z]); } V.mixT = Math.min(1, V.mixT + qt / 0.35); if (V.quake > 0 && mining()) shake(6 * V.quake / 0.5 + 1); }
  { const k = Q.form < 1 ? (Q.form < STEP.rise ? 0 : Math.min(1, (Q.form - STEP.rise) / (1 - STEP.rise) * 1.2)) : Q.left; V.hp = k; V.hpLag = k > V.hpLag ? k : Math.max(k, V.hpLag - dt * (0.12 + (V.hpLag - k) * 2.2)); }   // 체력 바: 깎인 만큼 하얗게 남았다가 따라 줄어듭니다
  for (const s of [V.peg, V.rock, V.pile]) step(s, dt); if (V.star && (V.star.t += dt) > 0.2) V.star = null; if (V.shine && mining()) { V.glint = 0.9; const at = V.shine === 'spike' ? BUTT : [GX - 16, FY0 - 46]; V.shine = ''; under = 1; ring(at[0], at[1], 40, 0xffffff); ring(at[0], at[1], 66, 0xffdf6c); sparks(at[0], at[1], 16, W.GOLD); under = 0; sfx.play('perfect', 7); } V.glint = Math.max(0, V.glint - dt);
  for (let i = leaks.length - 1; i >= 0; i--) if ((leaks[i].t += dt) > 0.5) leaks.splice(i, 1);
  for (let i = chips.length - 1; i >= 0; i--) { const c = chips[i]; c.t += dt; if (c.t < c.wait) { c.vy += 620 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.spin += dt * 14; if (c.x < 18 || c.x > 222) { c.vx *= -0.6; c.x = Math.max(18, Math.min(222, c.x)); } if (c.y > FY0 - 2) { c.y = FY0 - 2; c.vy *= -0.42; c.vx *= 0.7; } c.x0 = c.x; c.y0 = c.y; } else if (!c.keep) { if (c.t > c.wait + 0.2) chips.splice(i, 1); } else if (c.t > c.wait + 0.34) { chips.splice(i, 1); V.pile.v += 3; if (V.time - V.runAt > 0.05) { V.run = V.time - V.runAt < 0.6 ? V.run + 1 : 0; V.runAt = V.time; sound('store', V.run % 13); } } }
  for (let i = V.later.length - 1; i >= 0; i--) { const l = V.later[i]; l[0] -= dt; if (l[0] <= 0) { V.later.splice(i, 1); l[1](); } }
  // 전투
  const key = JSON.stringify(S.gear); if (key !== V.gearKey && !V.gifts.length) { V.gearKey = key; V.heroFig = A.createHeroFig(S.gear); }
  if (V.monId !== B.mon.id && !B.foes.length) { V.monId = B.mon.id; V.monFig = A.createMonster(B.mon.id); }
  else if (V.monId !== B.mon.id) { V.monId = B.mon.id; V.monFig = A.createMonster(B.mon.id); }
  { let bt = dt; if (V.stop > 0) { V.stop -= dt; bt = dt * 0.08; } if (!busy) B.tick(bt); } step(V.dummy, dt); step(V.hero, dt); for (const s of V.foe.values()) step(s, dt);
  if ((hitClock -= dt) <= 0) hitCount = 0;
  V.trail += ((/run|dash|blink|slash|spin/.test(B.hero.act) ? 0.75 : 0.18) - V.trail) * Math.min(1, dt * 12);
  V.warn = Math.max(0, V.warn - dt);
  if (V.cheer > 0) V.cheer -= dt; if (V.rise && (V.rise.t += dt) > 1.1) { if (B.camp) { const [x0, y0, x1] = boundsOf(V.rise.id); ring((x0 + x1) / 2, (y0 + GY) / 2, 40, 0xffdf6c, 1); burst((x0 + x1) / 2, GY - 8, 16, [0xffffff, 0xffdf6c, 0xf4bc50], 130, { scr: 1 }); shake(2); } V.rise = null; } else if (V.rise && B.camp && !calm) { const [x0, , x1] = boundsOf(V.rise.id); if (Math.random() < 0.5) dust(rand(x0, x1), GY - 5, 2, 1); }
  if (V.gifts.length && S.tab !== 'bless' && B.hero.x > 0 && B.hero.x < 235) { const g = V.gifts[0]; g.t += dt * (V.gifts.length > 2 ? 3 : 1); if (g.t > 0.8) { V.gifts.shift(); const m = W.METAL[g.tier], x = B.hero.x, y = GY - B.hero.y - 18; ring(x, y, 40, 0xfff6dc, 1); ring(x, y, 64, m[3], 1); V.hero.v += 12; burst(x, y, 18, [0xffffff, ...m.slice(2)], 150, { scr: 1 }); beam(x, 18, m[3]); shake(2); sfx.play('gift'); } }   // 신이 만든 장비가 땅속에서 용사에게 날아갑니다
  for (const [a, fn] of [[bits, (b) => { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const fl = b.scr ? GY : FY0; if (b.y > fl) { b.y = fl; b.vy *= -0.45; b.vx *= 0.6; } return b.t < b.life; }], [arcs, (b) => b.t < b.life], [nums, (b) => b.t < 0.62], [welds, (b) => { b.vy += 520 * dt; b.vx *= 1 - 1.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > FY0 && b.vy > 0) { b.y = FY0; b.vy *= -0.5; b.vx *= 0.7; } return b.t < b.life; }], [rings, (b) => b.t < 0.36], [V.ghosts, (b) => b.t < 0.24]]) for (let i = a.length - 1; i >= 0; i--) { a[i].t += dt; if (!fn(a[i])) a.splice(i, 1); }
  for (let i = loots.length - 1; i >= 0; i--) { const l = loots[i], fl = GY - 5; l.t += dt; if (l.t < l.wait) { l.vy += 640 * dt; l.x += l.vx * dt; l.y += l.vy * dt; if (l.y > fl) { l.y = fl; l.vy *= -0.5; } l.x0 = l.x; l.y0 = l.y; } else if (l.t > l.wait + 0.42) loots.splice(i, 1); }
  // 카메라
  V.shake = Math.max(0, V.shake - dt * 16); cam.shakeX = V.shake > 0.3 ? Math.round(rand(-V.shake, V.shake)) : 0; cam.shakeY = V.shake > 0.3 ? Math.round(rand(-V.shake, V.shake) * 0.7) : 0; eye.shakeX = cam.shakeX; eye.shakeY = cam.shakeY;
  if ((V.saveT = (V.saveT ?? 0) + dt) > 5) { V.saveT = 0; save(); }
}

// ---- 그리기 ----
const ST = { foe: makeStyle({ z: 0.37 }), hero: makeStyle({ z: Z.HERO }), prop: makeStyle({ z: 0.44 }), town: makeStyle({ z: 0.45 }), tool: makeStyle({ z: 0.4 }), rock: makeStyle({ z: 0.42 }), peg: makeStyle({ z: 0.41 }), god: makeStyle({ z: 0.36 }), bit: makeStyle({ z: 0.34 }), glow: makeStyle({ z: 0.33, emis: 110 }), shadow: makeStyle({ z: 0.405 }) };
const FL = { add: { blend: 'add', lit: false, z: 0.32, gain: 1 }, alpha: { blend: 'alpha', lit: false, z: 0.33, gain: 1 }, back: { blend: 'add', lit: false, z: 0.5, gain: 1 }, trail: { blend: 'add', lit: false, z: 0.38, gain: 1 }, fore: { blend: 'add', lit: false, z: 0.355, gain: 1 }, dusk: { blend: 'alpha', lit: false, z: 0.415, gain: 1 }, veil: { blend: 'alpha', lit: false, z: 0.1, gain: 1 } };
/** 도장: 빚어 둔 도트를 그대로 다시 찍습니다. key(자세)가 같으면 새로 빚지 않습니다 */
const stamp = (keep = 0) => { let a = /** @type {number[]} */ ([]); const rec = { rect: (x, y, w, h, c) => { a.push(x, y, w, h, c); } }, kept = new Map(); let last = /** @type {any} */ (null);   // keep: 되풀이되는 자세를 몇 개까지 기억할지
  return { shape(key, fig, build) { if (key !== last) { last = key; const old = keep ? kept.get(key) : null; if (old) a = old; else { build(); if (keep) { a = []; if (kept.size >= keep) kept.delete(kept.keys().next().value); kept.set(key, a); } else a.length = 0; fig.draw(rec, 0, 0); } } return this; }, draw(b, x, y) { for (let i = 0; i < a.length; i += 5) b.rect(x + a[i], y + a[i + 1], a[i + 2], a[i + 3], a[i + 4]); } }; };
const TH = GY + 28, town = { key: '', at: /** @type {any} */ (null), px: new Uint32Array(VW * TH) };   // 마을은 한 장으로 그려 두고 되찍습니다
const ink = { hero: stamp(), god: stamp(), foe: new Map() }, foeInk = (id) => { let m = ink.foe.get(id); if (!m) { if (ink.foe.size > 40) ink.foe.clear(); ink.foe.set(id, (m = stamp())); } return m; };
/** 느린 기기: 한 프레임의 계산이 오래 걸리면 자세만 초당 30번으로 (움직임과 이펙트는 그대로 60) */
const pace = { ms: 0, half: false, note(ms) { pace.ms += (ms - pace.ms) * 0.05; if (!pace.half && pace.ms > 8) pace.half = true; else if (pace.half && pace.ms < 3) pace.half = false; } };
const beat = (n = 0) => pace.half ? Math.floor((V.time * 60 + n + 0.5) / 2) : V.time;
const near = (v, q = 50) => Math.round(v * q) / q;
/** 겹친 색으로 다시 찍기: 잔상, 하얗게 번쩍임 */
const over = (r, c, a) => ({ rect: (x, y, w, h) => r.fx.rect(x, y, w, h, c, a) });
const quant = (a, n = 5) => Math.ceil(a * n) / n;
function crescent(fx, x, y, a0, a1, R, th, f, k, c, al) {
  const n = 10; let px0 = 0, py0 = 0, qx0 = 0, qy0 = 0; for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, w = th * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - k * 0.8) * (0.35 + u), c1 = Math.cos(a) * f, s1 = -Math.sin(a), px = x + c1 * R, py = y + s1 * R, qx = x + c1 * (R - w), qy = y + s1 * (R - w); if (i) { fx.tri(px0, py0, px, py, qx, qy, c, al); fx.tri(px0, py0, qx, qy, qx0, qy0, c, al); } px0 = px; py0 = py; qx0 = qx; qy0 = qy; } }
const gem = (b, x, y, s, c, spin = 0) => { x = Math.round(x); y = Math.round(y); const w = s * (0.55 + 0.45 * Math.abs(Math.cos(spin))); b.poly([x - w - 1, y, x, y - s - 1, x + w + 1, y, x, y + s + 1], W.INK); b.poly([x - w, y, x, y - s, x + w, y, x, y + s], c[2]); b.rect(x - 1, y - Math.round(s * 0.5), 1, Math.max(1, Math.round(s)), c[4]); };

/** 땅속: 바위와 징과 신 */
/** 시간이 멈춘 화면. 처음 몇 장은 흰 바탕에 검은 그림자, 그다음은 어둠 속에서 힘이 한 점으로 모입니다 */
function frozen(r, u, blot, st) {
  const { batch, fx } = r, [x, y] = [BUTT[0] - 2, BUTT[1]], pow = u * u * (3 - 2 * u), top = -120, bed = VH + 120;
  fx.style(FL.dusk); fx.rect(-8, GY + 10, VW + 16, bed - GY, blot ? 0xfff4d8 : 0x0b0718, blot ? 0.96 : 0.74); r.zone(1); fx.style(FL.veil); fx.rect(-8, top, VW + 16, GY + 40 - top, blot ? 0xfff4d8 : 0x0b0718, blot ? 0.86 : 0.62); r.zone(0);
  if (blot) { batch.style(ST.peg); drawChisel({ rect: (a, b, w, h) => batch.rect(a, b, w, h, W.INK), color: () => W.INK }, st.spike, 0, 0); }
  // 한 점으로 몰리는 선
  for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + (i * 7 % 5) * 0.035, far = 260, near = (blot ? 46 : 78 - 34 * pow) + (i * 37 % 11) * 5, w = 0.012 + (i * 13 % 7) * 0.004; fx.style(blot ? FL.dusk : FL.fore); fx.tri(x + Math.cos(a) * near, y + Math.sin(a) * near, x + Math.cos(a - w) * far, y + Math.sin(a - w) * far, x + Math.cos(a + w) * far, y + Math.sin(a + w) * far, blot ? W.INK : i % 3 ? 0xffdf8c : 0xffffff, blot ? 0.95 : quant(0.16 + 0.34 * pow, 8)); }
  if (blot) return; fx.style(FL.add);
  for (let i = 0; i < 3; i++) { const q = (1 - pow) * (46 + i * 26); if (q > 3) fx.ring(x, y, q, 2, i ? 0xffdf6c : 0xffffff, quant(0.3 + 0.5 * pow, 8)); }
  fx.glow(x, y, 22 + 26 * pow, 0xffd45c, 0.5 + 0.4 * pow); fx.star?.(x, y, 12 + 40 * pow, 0xffffff, 0.95);
}
function drawQuarry(r, t) {
  const { batch, fx } = r, st = D.stats(S), T = tintOf(S.rock.n), form = Q.form, up = form < 1 ? (form < STEP.rise ? 0 : 1 - (1 - Math.min(1, (form - STEP.rise) / (STEP.up - STEP.rise))) ** 3) : 1, jx = Math.round(V.rock.x * 9), full = D.rockHp(S.rock.n), done = Math.max(0, 1 - S.rock.hp / full);
  // 신의 빛: 징을 바위에 붙들어 둔 힘
  fx.style(FL.back); fx.glow(RX + RW / 2, FY0 - 40, 118, 0x6a5cc8, 0.34); for (let i = 0; i < 4; i++) { const u = i * 0.42 - 0.55 + Math.sin(t * 0.3 + i) * 0.05, w = 7 + i % 2 * 5; fx.poly([RX + 62 - w / 2, GY + 14, RX + 62 + w / 2, GY + 14, RX + 62 + u * 110 + w * 1.6, FY0, RX + 62 + u * 110 - w * 1.6, FY0], 0xfff0c0, 0.05 + 0.02 * Math.sin(t * 0.9 + i * 2)); }
  const fallen = rock.bake(S.rock.n, done, batch, splits); if (fallen && mining()) { under = 1; for (const [x, y] of fallen) { burst(x, y, 5, T.slice(1), 110); for (let i = 0; i < 2; i++) chip(x, y, 90, T, false); } if (fallen.length) dust(fallen[0][0], FY0 - 1, 4); under = 0; }
  const sink = Math.round((1 - up) * (RH + 2)); if (sink < RH) { batch.style(ST.rock); batch.image(rock.px, RW, RH - sink, RX + jx, FY0 - RH + sink); } if (form > STEP.rise && form < STEP.up && !calm) { under = 1; dust(rand(RX + 14, RX + RW - 14), FY0 - 1, 1); under = 0; shake(1.1); }
  if (V.fall) { batch.style(ST.rock); const F = V.fall, j = F.burst || calm ? 0 : Math.round(Math.sin(F.t * 90) * 2); for (const p of F.bits) if (!p.dead) { if (F.burst) drawPiece(batch, p); else batch.image(p.px, p.w, p.h, Math.round(p.x - p.w / 2) + j, Math.round(p.y - p.h / 2)); }
    if (!F.burst) { const k = Math.min(1, F.t / 0.2), n = 9; fx.style(FL.add); for (const p of F.bits) fx.circle(p.x + j, p.y, Math.min(p.w, p.h) * 0.62 * k, 0xffffff, quant(k * 0.5, 6)); for (let i = 0; i < n; i++) { const a = -Math.PI * (i + 0.5) / n, l = 40 + 90 * k; fx.tri(RX + RW / 2 + Math.cos(a - 0.05) * 10, FY0 - 34 + Math.sin(a - 0.05) * 10, RX + RW / 2 + Math.cos(a - 0.05) * l, FY0 - 34 + Math.sin(a - 0.05) * l, RX + RW / 2 + Math.cos(a + 0.05) * l, FY0 - 34 + Math.sin(a + 0.05) * l, F.T[3], quant(k * 0.55, 6)); } } }
  // 징은 바위가 무너지면 신의 힘으로 떠올랐다가 새 바위에 내리꽂힙니다
  { const soft = (u) => u * u * (3 - 2 * u), float = form >= 1 || form >= STEP.nail ? 0 : form < STEP.up ? 30 * soft(Math.min(1, Math.max(0, form - 0.1) / 0.3)) + Math.sin(t * 5) * (form > 0.2 ? 1.5 : 0) : 30 + 10 * Math.sin(Math.min(1, (form - STEP.up) / 0.07) * Math.PI / 2) - 40 * Math.max(0, (form - STEP.up - 0.07) / (STEP.nail - STEP.up - 0.07)) ** 2; const up0 = Math.max(0, Math.round(float)); batch.style(ST.peg); drawChisel(batch, st.spike, Math.round(Math.max(-1, V.peg.x * 7)), form < STEP.nail ? Math.max(1, up0) : 0); if (up0 > 3) { fx.style(FL.back); fx.glow(BUTT[0] + 13, BUTT[1] + 9 - up0, 30, 0x7fd0ff, 0.6); } }
  fx.style(FL.add); if (form >= STEP.nail) { const [x, y] = ENTRY, a = 0.35 + Math.sin(t * 3) * 0.1; fx.glow(x, y, 20 + st.spike, 0x7fd0ff, a * 0.8); for (let i = 0; i < 2; i++) { const u = (t * 0.55 + i / 2) % 1; fx.ring(x, y, 7 + u * 15, 1, 0x9be8ff, (1 - u) * 0.55); } if (!calm && Math.random() < 0.14) bit(x + rand(-10, 10), y + rand(-8, 8), 0, rand(-30, -12), 0x9be8ff, { g: 0, life: rand(0.4, 0.8), glow: 1, s: 1 }); }
  if (!calm) for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i * 0.37) % 1, q = Math.floor(t * 0.6 + i * 0.37) * 7 + i, x = RX + 18 + (q * 53 % 100) / 100 * (RW - 40), y = FY0 - 12 - (q * 37 % 100) / 100 * 66; if (form >= 1 && done < 0.5) fx.star?.(x, y, 5 * Math.sin(u * Math.PI), 0xffffff, 0.8 * Math.sin(u * Math.PI)); }
  for (const l of leaks) { const k = 1 - l.t / 0.5, a = quant(k, 8), n = l.p.length - 1, show = Math.min(n, Math.ceil(l.t / 0.09 * n)); for (let i = 1; i <= show; i++) { const [x0, y0] = l.p[i - 1], [x1, y1] = l.p[i], X = RX + jx, Y = FY0 - RH; fx.band(X + x0, Y + y0, X + x1, Y + y1, 7 * k, 6 * k, T[2], a * 0.6); fx.band(X + x0, Y + y0, X + x1, Y + y1, 2.4, 2, 0xffffff, a); } }
  if (form >= 1 && done > 0.65 && !calm) { const k = (done - 0.65) / 0.35; fx.style(FL.add); fx.glow(ENTRY[0] + 22, ENTRY[1] - 4, 44, T[3], quant(k * (0.3 + 0.2 * Math.sin(t * 9)), 8)); if (Math.random() < k * 0.3) { under = 1; const [x, y] = rock.spot(); bit(x, y, rand(-20, 20), rand(-20, 10), pick1(T), { life: 0.5, s: 2 }); under = 0; } }   // 거의 부서졌을 때
  // 신
  let p = godPose(Q.act, Q.k, t, form < 1 ? Math.min(1, form / 0.2) * Math.min(1, (1 - form) / 0.1) : 0); if (V.mixT < 1 && V.from) { const k = V.mixT * V.mixT * (3 - 2 * V.mixT), q = {}; for (const n in p) q[n] = V.from[n] + (p[n] - V.from[n]) * k; p = q; }
  const him = ink.god.shape(beat(1), god.fig, () => { god.build(p, t, st.maul); V.shown = p; }), s = V.shown ?? p, gy = FY0 - Math.round(s.y), charge = st.ultra ? Q.charge / ULTRA_EVERY : 0, M = maulRamp(st.maul);
  batch.style(ST.shadow); batch.ellipse(GX + s.x, FY0 + 1, 12 * (1 - Math.min(0.5, s.y / 80)), 1.6, 0, W.INK);
  const [ox, oy] = headOf(s), wx = GX + ox, wy = FY0 + oy, air = Q.act === 'ultra' && Q.k > 0.2 && Q.k < HIT.ultra;
  // 망치가 지나간 자리
  for (let i = 1; i < smear.length; i++) { const [x0, y0, v0] = smear[i - 1], [x1, y1, v1, z1] = smear[i], k = i / smear.length; if (Math.min(v0, v1) < 230) continue; fx.style(z1 > 0 ? FL.fore : FL.trail); const w = (Q.act === 'hit' ? 13 : Q.act === 'crit' ? 20 : 28) * k; fx.band(x0, y0, x1, y1, w * 0.9, w, M[Math.min(3, M.length - 1)], quant(k * 0.5, 6)); fx.band(x0, y0, x1, y1, w * 0.4, w * 0.45, 0xffffff, quant(k * 0.75, 6)); }
  if (charge > 0.15 || air) { fx.style(FL.back); const k = air ? 1.25 : charge; fx.glow(wx, wy, 16 + 18 * k, 0xffd45c, 0.5 * k); if (!calm && Math.random() < k * 0.55) { const a = rand(0, TAU), d = rand(18, 34); under = 1; bit(wx + Math.cos(a) * d, wy + Math.sin(a) * d, -Math.cos(a) * d * 3.4, -Math.sin(a) * d * 3.4, pick1([0xffdf6c, 0xffffff, 0xf4bc50]), { g: 0, life: 0.27, glow: 1, s: k > 0.9 ? 2 : 1 }); under = 0; } }
  if (Q.act === 'crit' && Q.k < HIT.crit) { fx.style(FL.back); fx.glow(wx, wy, 26, M[3] ?? M[2], 0.45); }
  const stop = Q.still > 0 && !calm ? 1 - Q.still / STILL : -1, blot = stop >= 0 && stop < 0.17; if (stop >= 0) frozen(r, stop, blot, st);
  { const j = stop > 0.55 ? (Math.floor(stop * 27) & 1) : 0, b = blot ? { rect: (x, y, w, h) => batch.rect(x, y, w, h, W.INK) } : batch; batch.style(ST.god); him.draw(b, GX - j, gy); } if (V.glint > 0) { fx.style(FL.add); fx.star?.(V.glint > 0 ? wx : 0, wy, 26 * Math.sin(V.glint / 0.9 * Math.PI), 0xffffff, 0.9); }
  // 때린 순간의 빛
  if (V.star) { const { lv } = V.star, k = 1 - V.star.t / 0.2, a = quant(k, 8), [x, y] = BUTT; fx.style(FL.add); fx.glow(x, y, (lv > 1 ? 80 : 44) * (0.6 + 0.4 * k), 0xfff0a8, a * 0.8); const n = lv > 1 ? 14 : 8; for (let i = 0; i < n; i++) { const an = i * TAU / n + 0.3, l = (lv > 1 ? 78 : 40) * (i & 1 ? 0.6 : 1) * (1.2 - k * 0.5); fx.tri(x + Math.cos(an + 1.57) * 3 * k, y + Math.sin(an + 1.57) * 3 * k, x - Math.cos(an + 1.57) * 3 * k, y - Math.sin(an + 1.57) * 3 * k, x + Math.cos(an) * l, y + Math.sin(an) * l, i & 1 ? 0xffdf6c : 0xffffff, a); } if (lv > 1) { const w = 26 * k; fx.rect(x - w / 2, GY + 10, w, FY0 - GY - 10, 0xffe08a, a * 0.45); fx.rect(x - w / 5, GY + 10, w / 2.5, FY0 - GY - 10, 0xffffff, a * 0.8); } }
  batch.style(ST.bit); for (const c of chips) { let x = c.x, y = c.y, k = 1; if (c.t >= c.wait && c.keep) { const u = Math.min(1, (c.t - c.wait) / 0.34), e = u * u; x = c.x0 + (120 - c.x0) * e; y = c.y0 + (FY0 + 38 - c.y0) * e - Math.sin(u * Math.PI) * 18; k = 1 + 0.3 * Math.sin(u * Math.PI); } gem(batch, x, y, c.s * k, c.c, c.spin); }
  if (V.flash > 0) { fx.style(FL.add); fx.rect(-8, -40, VW + 16, VH + 80, 0xfff0d0, quant(V.flash, 12)); }
}
function render(r) {
  const t = V.time, H = B.hero, blade = bladeRamp(), { batch, fx } = r, L = D.flair(S), hue = blade[Math.max(1, blade.length - 3)];
  r.zone(0); if (S.tab === 'mine') drawQuarry(r, t);
  r.zone(1);
  // 야영지
  if (B.camp) {
    if (S.built) {
      const skip = V.rise?.id ?? '', at = { rect: (x, y, w, h, c) => batch.rect(x, y, w, h, c) }; batch.style(ST.town); { const key = `${S.built}/${skip}`; if (town.key !== key || town.at !== batch.stamp()) { town.key = key; town.at = batch.stamp(); town.px.fill(0); paintVillage({ rect(x, y, w, h, c) { const k = batch.color(c); for (let j = Math.max(0, y + 28); j < Math.min(TH, y + 28 + h); j++) for (let i = Math.max(0, x); i < Math.min(VW, x + w); i++) town.px[j * VW + i] = k; } }, S.built, skip); } batch.image(town.px, VW, TH, 0, -28); } if (V.rise) paintRise(at, V.rise.id, Math.min(1, V.rise.t));
      paintLife(at, S.built, Math.min(14, 1 + Math.floor(D.people(S) / 9)), calm ? 0 : t, Math.min(1, Math.max(0, V.cheer)));
    }
    drawCamp(r, t);
  }
  // 전장
  for (const f of B.foes) { if (f.act === 'die' && f.gone >= 1) continue; const M = V.monFig, s = rig(f), lift = M.lift(f, t), y = GY - f.y - lift; if (B.mon.side === 'guard') { fx.style(FL.back); const R = M.r + 14 + Math.round(Math.sin(t * 3) * 2); fx.glow(f.x, y - M.r, R + 12, B.mon.aura, 0.55); if (!calm && Math.random() < 0.3) bit(f.x + rand(-M.r, M.r), y - rand(0, M.r * 2), 0, -26, B.mon.aura, { g: 0, life: rand(0.3, 0.7), scr: 1, s: 1 }); } if (M.aura) { fx.style(FL.back); fx.glow(f.x, y - 32, 56 + Math.sin(t * 3) * 4, 0x9a3cc8, 0.5); fx.glow(f.x - f.face * -26, y - 42, 20, 0xb060e0, 0.4); } const it = foeInk(f.id).shape(beat(f.id), M.fig, () => M.build(f, t, s.x)); batch.style(ST.shadow); batch.ellipse(f.x, GY + 1, M.r * (1 - Math.min(0.5, (f.y + lift) / 90)), 1.6, 0, W.INK); batch.style(ST.foe); it.draw(batch, Math.round(f.x), Math.round(y)); if (f.flash > 0.45) { fx.style(FL.alpha); it.draw(over(r, 0xffffff, M.aura ? 0.25 : 0.55), Math.round(f.x), Math.round(y)); } }
  if (H.x < 246) {
    const hy = H.y, y = GY - Math.round(hy), x = Math.round(H.x); batch.style(ST.shadow); batch.ellipse(x, GY + 1, 11 * (1 - Math.min(0.5, hy / 80)), 1.6, 0, W.INK);
    const him = ink.hero.shape(beat(), V.heroFig.fig, () => V.heroFig.build(H, t, V.hero.x, V.trail));
    for (const g of V.ghosts) { fx.style(FL.alpha); const k = g.t / 0.24; for (let i = 0; i < 3; i++) { const u = (i + 0.4) / 3 * (0.6 + 0.4 * k); him.draw(over(r, i === 2 ? blade[blade.length - 1] : hue, quant((1 - k) * (0.2 + i * 0.14), 6)), Math.round(g.x + (g.x1 - g.x) * u), y); } }
    batch.style(ST.hero); him.draw(batch, x, y); if (H.hurt > 0.3) { fx.style(FL.alpha); him.draw(over(r, 0xf06a5e, 0.6), x, y); }
  }
  if (V.dawn > 0) { fx.style(FL.back); fx.rect(-8, -40, VW + 16, GY + 40, 0xffd070, quant(V.dawn * 0.5, 8)); fx.style(FL.add); for (let i = 0; i < 9; i++) { const a = -Math.PI * (i + 0.5) / 9 + Math.sin(t) * 0.05; fx.tri(H.x, GY - 10, H.x + Math.cos(a) * 200, GY - 10 + Math.sin(a) * 160, H.x + Math.cos(a + 0.12) * 200, GY - 10 + Math.sin(a + 0.12) * 160, 0xfff0a8, quant(V.dawn * 0.28, 8)); } }
  // 베기, 돌진, 타격: 크기와 겹이 검의 등급(L)을 따라갑니다
  fx.style(FL.add);
  for (const a of arcs) {
    if (a.t < 0) continue;
    const k = a.t / a.life, al = quant(1 - k * k, 4), edge = hue, core = 0xffffff, e = 1 - (1 - Math.min(1, k * 2.4)) ** 2;
    if (a.kind === 'arc') {
      const A0 = [[2.3, -0.9], [-1.3, 1.9], [2.7, -0.6], [-1.2, 2.0], [0, 0]][a.i], x = a.x + a.f * 6, R = 25 + a.L * 3, th = 8 + a.L * 1.7, dim = a.dim ? 0.55 : 1;
      if (a.i === 4) { fx.ellipse(a.x, a.y + 3, (30 + a.L * 3) * e, 7 * (1 - k * 0.5), edge, al * 0.35); fx.ring(a.x, a.y + 3, (28 + a.L * 3) * e, 3 * (1 - k) + 1, core, al * 0.8, 0.22); if (a.L > 5) fx.ring(a.x, a.y - 5, (34 + a.L * 3) * e, 3 * (1 - k), edge, al * 0.8, 0.22); }
      else { const a1 = A0[0] + (A0[1] - A0[0]) * e, a0 = A0[0] + (A0[1] - A0[0]) * Math.max(0, k * 1.5 - 0.7); crescent(fx, x, a.y, a0, a1, R, th, a.f, k, edge, al * 0.75 * dim); if (!a.dim) crescent(fx, x, a.y, a0, a1, R - 2, th * 0.45, a.f, k, core, al * 0.9); if (a.L > 4 && !a.dim && !calm) { const q = a1, X = x + Math.cos(q) * a.f * R, Y = a.y - Math.sin(q) * R; bit(X, Y, rand(-30, 30), rand(-40, 10), pick1(blade.slice(-3)), { g: 60, life: rand(0.2, 0.45), glow: 1, scr: 1, s: a.L > 6 ? 2 : 1 }); } }
    }
    else if (a.kind === 'beam') { const w = a.w * (1 - k) ** 0.7; fx.rect(a.x - w / 2, -G.sky - 8, w, GY + G.sky + 8, a.c, al * 0.5); fx.rect(a.x - w / 5, -G.sky - 8, Math.max(1, w / 2.5), GY + G.sky + 8, core, al * 0.9); fx.ellipse(a.x, GY, w * 1.5, 3, a.c, al * 0.7); }
    else if (a.kind === 'spike') { const h = a.h * (k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7); fx.tri(a.x - 5, GY + 1, a.x, GY - h, a.x + 5, GY + 1, edge, al * 0.85); fx.tri(a.x - 2, GY + 1, a.x, GY - h * 0.8, a.x + 2, GY + 1, core, al); }
    else if (a.kind === 'wave') { const x = a.x + a.f * k * 150, R = 20 + a.L * 2; crescent(fx, x - a.f * R * 0.6, a.y, -1.15, 1.15, R, 10 + a.L, a.f, k * 0.5, edge, al * 0.85); crescent(fx, x - a.f * R * 0.6, a.y, -1, 1, R - 1, 5, a.f, k * 0.5, core, al); for (let i = 1; i < 3; i++) crescent(fx, x - a.f * (R * 0.6 + i * 11), a.y, -1, 1, R - i * 3, 7, a.f, k, edge, al * 0.35); }
    else if (a.kind === 'moon') { const a1 = 2.6 - 3.6 * e, R = 62 + a.L * 3; for (const [d, w, c, z] of [[0, 30, edge, 0.7], [-3, 14, core, 0.9], [14, 10, edge, 0.45]]) crescent(fx, a.x, a.y, 2.6 - 3.6 * Math.max(0, k * 1.4 - 0.6), a1, R + d, w, a.f, k, c, al * z); }
    else if (a.kind === 'dash') { const w = (1 - k) * (0.7 + a.L * 0.1); fx.band(a.x, a.y, a.x1, a.y, 1, 11 * w, edge, al * 0.5); fx.band(a.x, a.y + 1, a.x1, a.y + 1, 0.6, 4.5 * w, core, al * 0.9); for (let i = 0; i < 3; i++) fx.line(a.x + (a.x1 - a.x) * k * 0.6, a.y - 9 + i * 8, a.x1, a.y - 9 + i * 8, 1, core, al * 0.4); }
    else { const l = a.r * (0.5 + e * 0.6), c = Math.cos(a.a) * l, s = Math.sin(a.a) * l, n = 3.4 * (1 - k), nx = -Math.sin(a.a) * n, ny = Math.cos(a.a) * n; fx.poly([a.x - c, a.y - s, a.x + nx, a.y + ny, a.x + c, a.y + s, a.x - nx, a.y - ny], core, al); if (L) fx.star?.(a.x, a.y, (7 + L) * (1 - k), 0xfff0a8, al * 0.8); }
  }
  for (const q of rings) { r.zone(q.low ? 0 : 1); const k = q.t / 0.36; fx.ring(q.x, q.y, q.r * (1 - (1 - k) ** 3), 3.4 * (1 - k) + 0.6, q.c, quant(1 - k, 4), q.scr && q.y >= GY ? 0.3 : 1); }
  if (welds.length) { fx.style(FL.add); for (const b of welds) { r.zone(b.low ? 0 : 1); const k = b.t / b.life; fx.line(b.x, b.y, b.x - b.vx * 0.03, b.y - b.vy * 0.03, 1, k < 0.25 ? 0xffffff : k < 0.55 ? 0xffe08a : k < 0.8 ? 0xffa23c : 0xe04c28, quant(1 - k * 0.6, 6)); } }
  for (const b of bits) { if (b.low && b.y < SPLIT) continue; r.zone(b.low ? 0 : 1); batch.style(b.glow ? ST.glow : ST.bit); const s = b.t > b.life * 0.7 ? 1 : b.s; batch.rect(Math.round(b.x), Math.round(b.y), s, s, b.c); }
  r.zone(1); batch.style(ST.bit); for (const l of loots) { let { x, y } = l, k = 1; if (l.t >= l.wait) { const u = Math.min(1, (l.t - l.wait) / 0.42), e = u * u * u; x = l.x0 + (OFF + 26 - l.x0) * e; y = l.y0 + (30 - G.sky - l.y0) * e - Math.sin(u * Math.PI) * 14; k = 1 - u * 0.4; } const a = Math.round(3 * k); batch.rect(Math.round(x) - a, Math.round(y), a * 2 + 1, 1, 0xf4bc50); batch.rect(Math.round(x), Math.round(y) - a, 1, a * 2 + 1, 0xf4bc50); batch.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, 0xffe89c); batch.rect(Math.round(x), Math.round(y), 1, 1, 0xffffff); }   // 신앙의 빛
  if (S.gear.charm && !calm && Math.random() < 0.05 + S.gear.charm.tier * 0.02) bit(H.x + rand(-13, 13), GY - H.y - rand(4, 34), 0, -14, GEMS[Math.min(5, S.gear.charm.tier)][1], { g: 0, life: rand(0.4, 0.8), scr: 1, s: 1 });   // 부적의 빛
  if (L > 4 && !calm && Math.random() < (/slash|dash|spin|slam|rise/.test(H.act) ? 0.8 : 0.2)) bit(H.x + H.face * rand(6, 22), GY - H.y - rand(3, 24), 0, rand(-28, -8), pick1(blade.slice(-3)), { g: 0, life: rand(0.25, 0.5), scr: 1, glow: 1, s: L > 6 ? 2 : 1 });   // 검에서 피어오르는 빛
  if (V.gifts.length && V.gifts[0].t > 0) { const g = V.gifts[0], u = Math.min(1, g.t / 0.8), e = u * u * (3 - 2 * u), x = 60 + (H.x - 60) * e, y = GY + 60 + (-H.y - 78) * e - Math.sin(u * Math.PI) * 24, m = W.METAL[g.tier]; for (const z of [0, 1]) { r.zone(z); fx.style(FL.add); fx.glow(x, y, 26, m[3], 0.6); batch.style(ST.glow); product(batch, g.slot, g.tier, x, y); } if (Math.random() < 0.7) { under = y > GY ? 1 : 0; sparks(x, y, 1, m, { scr: under ? 0 : 1 }); under = 0; } r.zone(1); }
  if (V.warn > 0) { fx.style(FL.alpha); const a = quant(Math.abs(Math.sin(V.warn * 6)) * 0.3, 5); fx.rect(-8, -40, VW + 16, GY + 40, 0x7a1730, a); }
}
/** 용사의 야영지와 허수아비: 받은 그림. 깃발, 모닥불, 등불, 맞은 허수아비만 움직입니다 */
function drawCamp({ batch: b, fx }, t) {
  const y = GY, L = CAMP.left, T = y - 49, [fx0, fy0] = CAMP_FIRE.at, FX = L + fx0 + 5, FY = T + fy0, fl = Math.sin(t * 9) * Math.sin(t * 5.3); b.style(ST.prop);
  dots(b, CAMP_ART, L, T); dots(b, CAMP_FLAG, L + CAMP_FLAG.at[0], T + CAMP_FLAG.at[1], { dy: (i) => Math.round(Math.sin(t * 5 - i * 0.7) * i * 0.13) });
  b.style(ST.tool); dots(b, CAMP_FIRE, L + fx0, FY, { dx: (j) => Math.round(Math.sin(t * 9 - j * 0.8) * Math.max(0, 7 - j) * 0.2), dy: (i) => (i > 1 && i < 9 ? Math.round(Math.sin(t * 11 + i * 1.9) * 0.8) : 0) });
  for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; b.rect(Math.round(FX + Math.sin(i * 5 + t * 2) * 5), Math.round(FY + 2 - u * 22), 1, 1, u < 0.5 ? 0xfcca4e : 0xfb5a3d); }
  fx.style(FL.back); fx.circle(FX, FY + 6, 21 + Math.round(fl * 1.5), 0xff9a3a, 0.09); fx.circle(L + 10, T + 37, 8, 0xffd46a, 0.12);
  b.style(ST.prop); const k = V.dummy.x * 24; dots(b, DUMMY, CAMP.dummy - 16, y - 36, { dx: (j) => Math.round(k * Math.max(0, 31 - j) / 31) });
  if (B.state === 'home' && B.hero.act === 'sit') { const u = (t * 0.45) % 1; b.style(ST.bit); const x = Math.round(CAMP.seat + 9 + u * 7), z = Math.round(y - 42 - u * 14), n = u > 0.5 ? 5 : 4; b.rect(x, z, n, 1, 0xffffff); b.rect(x + 1, z + 2, 2, 1, 0xffffff); b.rect(x + 2, z + 1, 2, 1, 0xffffff); b.rect(x, z + 3, n, 1, 0xffffff); }
}
/** 좁힌 화면에서도 전장의 좌표를 그대로 쓰게 하는 붓 */
let wrap = /** @type {any} */ (null); const shifted = (u) => { if (wrap?.u !== u) { wrap = Object.create(u); wrap.u = u; wrap.rect = (x, y, w, h, c, a) => u.rect(x - OFF, y + G.sky, w, h, c, a); wrap.bitmap = (b, w, h, x, y, c, a) => u.bitmap(b, w, h, x - OFF, y + G.sky, c, a); } return wrap; };
/** 장비 그림을 가운데에 */
function product(b, slot, tier, x, y) {
  const d = gearDots(slot, tier, null), H = GN / 2, X = Math.round(x) - H, Y = Math.round(y) - H;
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN;) { const c = d[j * GN + i]; if (c < 0) { i++; continue; } let n = i + 1; while (n < GN && d[j * GN + n] === c) n++; b.rect(X + i, Y + j, n - i, 1, c); i = n; }
}
function drawUi(raw) {
  const ui = OFF || G.sky ? shifted(raw) : raw;
  const bar = (x, y, w, k, c, c2) => { ui.rect(x - 1, y - 1, w + 2, 5, W.INK); ui.rect(x, y, w, 3, 0x453b4d); const n = Math.round(w * Math.max(0, k)); if (n > 0) { ui.rect(x, y, n, 3, c); ui.rect(x, y, n, 1, c2); } };
  for (const f of B.foes) {if (f.hp <= 0 || f.act === 'enter') continue; const boss = B.mon.side === 'boss' || B.mon.side === 'guard', w = boss ? 88 : 20, y = boss ? 7 : GY + 5; bar(Math.round(boss ? 100 : f.x - 10) , y, w, f.hp / f.max, 0xc22c40, 0xf06a5e); if (f.act === 'wind') { const h = Math.round(GY - V.monFig.r * 2 - 18 - V.monFig.fly - (boss ? 6 : 0)); ui.rect(Math.round(f.x) - 2, h - 1, 4, 11, W.INK); ui.rect(Math.round(f.x) - 1, h, 2, 6, 0xf5c84c); ui.rect(Math.round(f.x) - 1, h + 7, 2, 2, 0xf5c84c); } }
  if (S.tab === 'mine' && !G.wheel.on) { const w = 118, x = 98, y = GY + 13, T = tintOf(S.rock.n), n = Math.round(w * V.hp), l = Math.round(w * V.hpLag); ui.rect(x - 2, y - 2, w + 4, 8, W.INK); ui.rect(x - 1, y - 1, w + 2, 6, T[0]); ui.rect(x, y, w, 4, 0x2a1c30); if (l > n) ui.rect(x + n, y, l - n, 4, 0xffffff); if (n > 0) { ui.rect(x, y, n, 4, T[2]); ui.rect(x, y, n, 1, T[4]); ui.rect(x, y + 3, n, 1, T[1]); } for (let i = 1; i < 6; i++) ui.rect(x + Math.round(w * i / 6), y, 1, 4, W.INK); }   // 바위의 체력
  for (const n of nums) { const k = n.t / 0.62, e = 1 - (1 - k) ** 3; font.draw(ui, n.text, Math.round(n.x + n.vx * e), Math.round(n.y - 15 * e - (n.big ? Math.sin(Math.min(1, k * 5) * Math.PI) * 5 : 0)), { font: n.big ? FONT_BOLD : FONT_UI, color: n.c, outline: W.INK, align: 'center', alpha: k > 0.7 ? 0.5 : 1 }); }
  if (hitCount > 4) font.draw(ui, `${hitCount} HIT`, 5, 40, { font: FONT_BOLD, color: hitCount > 40 ? 0xffdf6c : 0xffffff, outline: W.INK, align: 'left' });
}
async function boot() {
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
  G.wheel = createWheel(document.getElementById('w-view'), sfx); G.ui = createUi(G, D); app = setView(); G.ui.fit();
  let loop;
  try {
    canvas.width = G.viewW; canvas.height = G.viewH; eye.x = OFF; bakeNow();
    loop = createLoop({ update, render() { if (G.wheel.on) { G.wheel.draw(); if (eye.skip = !eye.skip) return; } app.begin(eye.x, OFF, SPLIT);   // 룰렛이 도는 동안 뒤의 화면은 한 번 걸러 그립니다
      render(app); app.end(eye.shakeX, eye.shakeY, drawUi); } });
    const go = loop.advance; loop.advance = (ms) => { const t = performance.now(), n = go(ms); pace.note(performance.now() - t); return n; }; loop.step(0);
  } catch (e) { G.ui.trouble(`게임을 시작하지 못했습니다. ${String(e?.message ?? e).slice(0, 160)}`, true); throw e; }
  G.app = { loop, renderer: app }; G.ui.start(); if (!Q0.get('hold')) loop.start();
  if (Q0.get('dev')) { /** @type {any} */ (globalThis).G = G; /** @type {any} */ (globalThis).__px = { step: (n) => loop.step(n) }; }
  let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); save(); } else if (hid) { offline((Date.now() - hid) / 1000); hid = 0; } });
  addEventListener('pagehide', save);
}
// 새 버전이 게시되어 페이지가 다시 열릴 때, 저장소가 막힌 환경에서도 하던 판을 잇습니다
const hot = /** @type {any} */ (window).claude?.hot;
hot?.snapshot?.(() => ({ save: { ...S, at: Date.now() } }));
if (hot?.ready) hot.ready((d) => { if (d?.save?.v === 1 && d.save.at > S.at) { Object.assign(S, D.restore(d.save)); } boot(); }); else boot();
