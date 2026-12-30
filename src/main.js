// 화면: 전장(위)과 신의 지하(아래)를 그리고, 규칙(data, battle)과 창(ui)을 잇습니다.
import { createSoft } from './soft.js';
import { createLoop, bakeScene, layerStack, buildPalette, makeStyle, setFrame, font, FONT_BOLD, FONT_UI, Z } from './px.js';
import * as D from './data.js';
import * as W from './world.js';
import * as A from './actors.js';
import { gearDots, GEMS } from './gear.js';
import { MOBS, DUMMY, DEMON, DEMON_FLAME, CAMP_ART, FLAG, FIRE_ART, stamp as dots } from './art.js';
import { createBattle, CAMP } from './battle.js';
import { createUi } from './ui.js';
import { rampOf } from './icons.js';
import { sfx } from './sfx.js';
import { GH, GW, HOLE, OX, OY, createGround } from './dig.js';
import { SOIL, drawBolt, drawDwarf, drawGem, drawGround, drawHole, drawMeteor, drawStar, oreColor } from './dig-art.js';
import { boundsOf, paintLife, paintRise, paintVillage } from './village-art.js';

const { VW, VH, SHOW, GY, FY, FY0, roomX } = W, KEY = 'demonlord-save-1', TAU = Math.PI * 2;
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
  viewW: VW, viewH: SHOW, sky: 0, autoP: 0, hint: '', away: null, ui: /** @type {any} */ (null),
  tabs: ['mine', 'smelt', 'craft', 'hero', 'bless'], room() { return { mine: 0, smelt: 1, craft: 2, hero: 3, bless: 3 }[S.tab]; },
};
const part = (id) => S.parts[id] ?? 0;
// ---- 천벌 채굴: 땅을 내리쳐 부수고, 부서진 것은 모두 블랙홀이 삼킵니다 ----
const sound = (n, a = 0) => { if (S.tab === 'mine') sfx.play(n, a); }, inX = (x) => roomX(0) + OX + x, inY = (y) => OY + y;
const F0 = createGround(S, (type, e) => {
  if (type === 'strike') { const [x, y] = e.pts[0], st = D.stats(S); add(strikes, { pts: e.pts, t: 0, r: e.r, seed: Math.random() * 9, pillar: st.pillar, bolt: st.bolt }, 3); if (e.n) sound(st.bolt ? 'zap' : 'poke', D.rankOf(S)); if (e.ores) sound('gem'); if (S.tab !== 'mine') return; if (e.big) { sound('big'); shake(4); flash(0.2); freeze(0.07); ring(inX(x), inY(y), e.r * 3.2, 0xfff6cc); ring(inX(x), inY(y), e.r * 2, 0xffb040); word(OX + x, OY + y - 12, '쾅!', 0xffd76a); burst(inX(x), inY(y), 16, [...W.FIRE.slice(2), 0xffffff], 210, { s: 2 }); } else if (e.n) { shake(Math.min(2.6, 0.9 + e.n / 110)); if (rings.length < 8) ring(inX(x), inY(y), e.r * 1.7 + 3, 0xffe08a); } for (const [i, p] of e.pts.entries()) if (i < 4) sparks(inX(p[0]), inY(p[1]), i ? 3 : 4, W.HOLY); if (e.n) burst(inX(x), inY(y), Math.min(9, 2 + e.n / 12), SOIL[S.mineOpen - 1].slice(2), 80 + e.r * 6); }
  else if (type === 'boom') { sound('boom'); if (S.tab === 'mine') { shake(3.4); ring(inX(e.x), inY(e.y), e.r * 1.6, 0xffb040); if (rings.length < 6) ring(inX(e.x), inY(e.y), e.r * 2.4, 0xfff6cc); burst(inX(e.x), inY(e.y), 12, SOIL[S.mineOpen - 1].slice(2), 220); sparks(inX(e.x), inY(e.y), 14, W.FIRE); } }
  else if (type === 'gem') {
    if (!e.broke) { sound('perfect', e.k * 12); if (S.tab === 'mine') { shake(1.6); sparks(inX(e.x), inY(e.y), 8, W.METAL[S.mineOpen - 1]); ring(inX(e.x), inY(e.y), 20, 0xffffff); } return; }
    sound('jackpot'); if (S.tab !== 'mine') return; shake(6); flash(0.4); freeze(0.1); for (const [r, c] of [[34, 0xffffff], [58, 0xffdf6c], [90, W.METAL[S.mineOpen - 1][3]]]) ring(inX(e.x), inY(e.y), r, c); word(OX + e.x, OY + e.y - 6, '대박!', 0xffd76a); burst(inX(e.x), inY(e.y), 30, [...W.GOLD.slice(1), ...W.METAL[S.mineOpen - 1].slice(2)], 260, { s: 2 });
  }
  else if (type === 'next') {
    if (e.grew) { sfx.play('gift'); if (S.tab === 'mine') { shake(5); flash(0.3); } G.ui.pop(`블랙홀이 자랐습니다! 광석과 신성석 +${D.holeLevel(S) * 10}%`, 50, 46, 'gold'); }
    else if (S.tab === 'mine' && e.age > 9) { const to = D.HOLE_AT.find((x) => x >= S.layer); G.ui.pop(`지층 ${e.n} 완파! 광석 +${D.fmt(e.haul)}${to ? ` · 블랙홀 성장까지 ${to + 1 - S.layer}층` : ''}`, 50, 46, 'good'); }
    if (S.tab === 'mine') { V.hole.v += 14; for (const r of e.grew ? [40, 80, 130] : [44, 80]) ring(inX(HOLE.x), inY(HOLE.y), r, 0xc8a8ff); }
  }
  else if (type === 'fall') { sound('rumble'); if (S.tab === 'mine') { shake(1 + Math.min(3, e.n / 200)); dust(inX(e.x), inY(e.y), 10); } }
  else if (type === 'dwarf') { sound('pick'); if (S.tab === 'mine' && e.n) burst(inX(e.x), inY(e.y), 2, SOIL[S.mineOpen - 1].slice(2), 60); }
  else if (type === 'clear') { sfx.play(S.tab === 'mine' ? 'crash' : ''); if (S.tab === 'mine') { shake(e.age > 6 ? 5 : 2); word(120, 134, '와르르!', 0xffd76a); for (let i = 0; i < 40; i++) bit(inX(rand(0, GW)), inY(rand(0, GH)), rand(-60, 60), rand(-90, 20), pick1(SOIL[S.mineOpen - 1].slice(2)), { life: rand(0.4, 0.8), s: 2 }); } }
  else if (type === 'store') { V.hole.v += V.hole.x > 0.3 ? 0.5 : e.gold ? 7 : 3; V.run = V.time - V.runAt < 0.8 ? V.run + 1 : 0; V.runAt = V.time; if (V.run % 3 === 0) sound('store', (V.run / 3) % 13); if (S.tab === 'mine') sparks(inX(HOLE.x), inY(HOLE.y - 6), e.gold ? 3 : 1, e.gold ? W.GOLD : W.METAL[e.m]); V.gain.ore += e.ore; V.gain.stone += e.stone; V.gain.c = oreColor(e.m, e.gold); }
}); G.field = F0;
/** 새 광석을 열었습니다: 채굴 화면으로 돌아가 땅이 무너지고 새 지층이 나옵니다 */
function deeper() {
  S.mineOpen = D.veins(S); S.load = S.mineOpen - 1; const t = S.load, c = W.METAL[t], x = roomX(0) + 120; G.setTab('mine'); F0.finish();
  for (const n of [46, 84]) ring(x, FY0 - 20, n, c[4]); burst(x, FY0 - 18, 30, [0xffffff, ...c.slice(2)], 220); rebuild(() => G.ui.pop(`이제 ${josa(D.MINES[t].ore, '이', '가')} 묻혀 있습니다!`, 50, 54, 'gold'));
}
/** 능력 해금 */
G.unlock = (id) => {
  const n = D.NODE[id]; if (!n || !D.canUnlock(S, n)) return false; S.stone -= n.cost; S.tree[id] = 1; sfx.play('level'); if (n.fx.open) deeper();
  save(); return true;
};
// 재련
G.canLoad = (m) => Math.min(D.furnaceCap(S), Math.floor(S.ore[m] / D.ORE_PER_INGOT));
G.loadFurnace = (m, quiet, n = G.canLoad(m)) => { const F = S.furnace; if (F.n || n < 1) return; S.ore[m] -= n * D.ORE_PER_INGOT; S.furnace = { metal: m, n, heat: 0 }; if (!quiet) S.load = m; V.furnace.v += 5; if (!quiet) sfx.play('tap'); };
const FULL = 0.9999;
G.melted = () => S.furnace.n > 0 && S.furnace.heat >= FULL;
G.pump = (quiet) => { const F = S.furnace; if (quiet && (!F.n || G.melted())) return; V.bellows.v = 9; V.bellows.x = 1; if (!quiet || S.tab === 'smelt') sfx.play('bellows'); if (!F.n || G.melted()) return; F.heat = Math.min(1, F.heat + 1 / D.pumps(S)); V.fire = 1; V.furnace.v += 3; sparks(roomX(1) + 120, FY - 22, 6, W.FIRE); };
G.pour = (quiet) => { const F = S.furnace; if (!G.melted()) return; const n = D.poured(S, F.n); S.ingot[F.metal] += n; V.pour = { t: 0, metal: F.metal, n }; if (!quiet || S.tab === 'smelt') sfx.play('pour'); if (S.tab === 'smelt') G.ui.pop(`${D.MINES[F.metal].ore} 주괴 +${D.fmt(n)}`, 50, 62, 'good'); S.furnace = { metal: F.metal, n: 0, heat: 0 }; save(); };
// 제작
G.canCraft = (slot, tier) => { const r = D.recipe(S, slot, tier); if (S.ingot[r.metal] < r.ingot) return false; return Object.entries(r.parts).every(([k, n]) => part(D.monOf(Math.min(tier, 6), k).id) >= n); };
G.startCraft = (slot, tier) => { if (S.forging || S.gift || !G.canCraft(slot, tier)) return; const r = D.recipe(S, slot, tier); S.ingot[r.metal] -= r.ingot; for (const [k, n] of Object.entries(r.parts)) S.parts[D.monOf(Math.min(tier, 6), k).id] -= n; S.forging = { slot, tier, hits: [], heat: 1, n: D.strikes(S), plus: 0 }; sfx.play('buy'); save(); };
G.save = () => save();
/** 담금질 직전에 넣는 재료 */
G.useMix = (id) => { if (!D.MIX[id] || part(id) < D.MIX_COST) return false; S.parts[id] -= D.MIX_COST; return true; };
G.forgeTol = () => { const k = 1 + D.stats(S).tol; return { p: 0.022 * k, w: 0.2 * k }; };
/** 망치가 내려앉을 때 위 화면의 모루 */
G.forgeFx = (sc) => { V.hammerT = 0.1; V.anvil.v -= 6 + sc * 6; sparks(roomX(2) + 120, FY - 29, 5 + Math.round(sc * 18), W.FIRE); shake(1 + sc * 2); };
/** 모양과 담금질의 점수로 품질을 정합니다 */
G.forgeScore = (avg) => { const J = S.forging; let q = 0; D.QUALITY.forEach((x, i) => { if (avg >= x.from) q = i; }); if (q < 4 && Math.random() < D.stats(S).soul) { q++; J.soul = true; } J.q = q; save(); };
G.forgeReveal = (q) => { const J = S.forging; sfx.play('level'); if (q > 2) sfx.play('gift'); if (J.soul) G.ui.pop('장인의 혼: 품질 상승!', 50, 50, 'gold'); ring(roomX(2) + 120, FY - 36, 44, W.METAL[J.tier][4]); burst(roomX(2) + 120, FY - 36, 16, W.METAL[J.tier].slice(2), 150); };
/** 강화 실패: 만들던 장비가 사라집니다 */
G.forgeBreak = () => { if (!S.forging) return; S.forging = null; G.ui.pop('장비가 부서졌습니다', 50, 58, 'bad'); save(); };
G.forgeEnd = () => { const J = S.forging; if (!J) return; S.gift = { slot: J.slot, tier: J.tier, q: J.q, plus: J.plus ?? 0, mix: J.mix ?? null }; S.forging = null; S.crafted++; save(); };
/** 마을에 다음 건물을 짓습니다 */
G.build = () => {
  if (!D.canBuild(S)) return; const o = D.nextBuilding(S); S.ingot[o.metal] -= o.ingot; S.built++; V.rise = { id: o.id, t: 0 }; V.cheer = 3.6; sfx.play('hammer'); V.later.push([0.35, () => sfx.play('hammer', 3)], [0.7, () => sfx.play('hammer', 6)], [1.05, () => sfx.play('gift')]); G.ui.pop(`${o.name} 완성!`, 50, 19, 'gold'); G.ui.pop(o.desc, 50, 27, 'good'); save();
};
G.give = () => { const g = S.gift; if (!g) return; S.gift = null; S.gear[g.slot] = { tier: g.tier, q: g.q, plus: g.plus ?? 0, mix: g.mix ?? null }; V.gift = { t: 0, slot: g.slot, tier: g.tier, x0: roomX(2) + 120 - cam.x }; sfx.play('gift'); save(); };
G.offer = () => { const g = S.gift; if (!g) return; S.gift = null; const f = D.meltValue(S, g); S.stone += f; sfx.play('buy'); G.ui.pop(`신성석 +${D.fmt(f)}`, 50, 58, 'gold'); save(); };
// 용사
/** 용사에게 부탁합니다. 전투력이 모자라면 가지 않습니다 */
G.request = (id, want = 1) => {
  const m = D.MON[id]; if (S.hunt?.id === id || S.asks.some((a) => a.id === id)) return;
  if (D.power(S) < m.need) { G.ui.say(id === 'demon' ? '마왕은 아직 무리예요.. 더 강한 장비가 필요해요!' : '그 몬스터는 너무 강해요..'); sfx.play('miss'); return; }
  const ask = { id, want, got: 0 }; if (S.hunt || !B.free) { S.asks.push(ask); G.ui.say('이것만 끝내고 바로 갈게요!'); sfx.play('tap'); save(); return; }
  depart(ask);
};
function depart(ask) { S.hunt = ask; G.ui.say(ask.id === 'demon' ? '드디어 마왕이군요. 다녀올게요!' : '지금 잡아올게요!'); sfx.play('buy'); B.go(); save(); }
/** 탑의 단추: 들여보내기, 차례 취소, 내려오라고 하기 */
G.tower = () => {
  if (B.climb) { if (!B.climb.stop) { B.comeDown(); G.ui.say('이 층만 끝내고 내려갈게요!'); sfx.play('tap'); } return; } if (S.tower >= D.TOWER_TOP) return;
  if (V.enter) { V.enter = false; sfx.play('tap'); return; } if (S.hunt || S.asks.length || !B.free) { V.enter = true; V.climbT = 0; G.ui.say('이것만 끝내고 바로 갈게요!'); sfx.play('tap'); return; } startClimb();
};
G.towerState = () => (B.climb ? (B.climb.stop ? 'down' : 'up') : V.enter ? 'wait' : 'idle');
function startClimb() { V.enter = false; V.climbT = 0; G.ui.say(D.canClimb(S) ? '탑에 다녀올게요!' : '한번 부딪쳐 볼게요!'); sfx.play('buy'); B.climbUp(); }
G.setTab = (t) => { if (S.tab === t) return; S.tab = t; cam.x = roomX(G.room()); eye.x = cam.x + OFF; F0.push(0, 0); G.ui.tree.show(t === 'bless'); G.ui.fit(); sfx.play('tap'); };
G.setSound = (v) => { S.sound = v; sfx.set(v); save(); };
G.wipe = () => { wiped = true; try { localStorage.removeItem(KEY); } catch { /* 무시 */ } location.reload(); };
G.touch = () => sfx.wake();
sfx.on = S.sound;
G.tapStage = () => { if (S.tab === 'smelt') { if (G.melted()) G.pour(); else G.pump(); } else if (S.tab === 'craft' && S.forging) G.ui.forge.auto(); };
/** 자리를 비운 동안: 절반의 효율로 최대 2시간 */
function offline(sec) {
  if (sec < 20) return; const F = S.furnace, st = D.stats(S); if (F.n) F.heat = Math.min(1, F.heat + sec * D.warmth(S));
  if (sec < 90) return; const t = Math.min(7200, sec), a = { sec: t, got: /** @type {any[]} */ ([]), ore: /** @type {any[]} */ ([]) };
  for (const h of [S.hunt, ...S.asks]) if (h && h.id !== 'demon') { const n = Math.max(h.got, h.want); S.parts[h.id] = part(h.id) + n; S.total += h.want - h.got > 0 ? h.want - h.got : 0; S.kills[h.id] = (S.kills[h.id] ?? 0) + 1; a.got.push([h.id, n]); }
  S.asks = S.asks.filter((h) => h.id === 'demon'); if (S.hunt && S.hunt.id !== 'demon') S.hunt = null;
  if (st.dwarf) { const n = t * 0.5 * D.dwarfRate(S); D.oreOdds(S.mineOpen).forEach((p, i) => { const k = Math.floor(n * p), l = D.pieceLoot(S, i, false, () => 0.5, k); if (!k) return; a.ore.push([i, l.ore]); S.ore[i] += l.ore; S.stone += l.stone; }); }
  if (a.got.length || a.ore.length) G.away = a;
}
if (S.at && !Q.get('dev')) offline((Date.now() - S.at) / 1000);
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
G.advice = () => {
  if (S.gift) return '완성한 장비가 기다립니다. 제작 창에서 용사에게 하사하세요.';
  if (S.forging) return '제작 창에서 만들던 장비를 마무리하세요.';
  if (S.gear.sword?.tier === 6) return D.power(S) >= D.MON.demon.need ? '이제 마왕을 벨 수 있습니다. 용사 창에서 토벌을 부탁하세요.' : '성검을 얻었습니다. 남은 장비를 높여 마왕에게 도전할 전투력을 채우세요.';
  const all5 = D.SLOTS.every((s) => (S.gear[s.id]?.tier ?? -1) >= 5); let slot = 'sword', tier = 6;
  if (!all5) { let best = 9; for (const s of D.SLOTS) { const t = (S.gear[s.id]?.tier ?? -1) + 1; if (t < best) { best = t; slot = s.id; } } tier = best; }
  if (B.free && !S.hunt && S.tower < D.TOWER_TOP - 2 && D.power(S) >= D.floorNeed(S.tower + 3)) return `용사가 탑 ${S.tower + 1}층을 넘을 만큼 강해졌습니다. 용사 창에서 탑에 들여보내세요.`;
  const name = D.itemName(slot, tier), r = D.recipe(S, slot, tier);
  if (r.metal >= S.mineOpen) return S.tree[`pick${S.mineOpen < 5 ? S.mineOpen : 6}`] ? `신성석을 모아 능력 창에서 ${D.MINES[S.mineOpen].ore} 광맥을 여세요.` : `능력 창에서 '${D.NODE[`pick${S.mineOpen < 5 ? S.mineOpen : 6}`].name}'까지 신의 격을 올리면 ${D.MINES[S.mineOpen].ore} 광맥을 열 수 있습니다.`;
  for (const [k, n] of Object.entries(r.parts)) { const m = D.monOf(Math.min(tier, 6), k); if (part(m.id) < n) return S.hunt?.id === m.id || S.asks.some((a) => a.id === m.id) ? `용사가 ${josa(m.part, '을', '를')} 구하러 갔습니다. 그동안 광석을 모으고 주괴를 만드세요.` : D.power(S) >= m.need ? `${name}에 쓸 ${josa(m.part, '이', '가')} ${n - part(m.id)}개 더 필요합니다. 제작 창에서 용사에게 부탁하세요.` : `${josa(m.name, '을', '를')} 잡으려면 전투력이 ${D.fmt(m.need)} 필요합니다. 품질이 좋은 장비를 더 만드세요.`; }
  if (S.ingot[r.metal] < r.ingot) { const ore = D.MINES[r.metal].ore, lack = r.ingot - S.ingot[r.metal]; if (S.furnace.n && S.furnace.metal === r.metal) return `${josa(ore, '이', '가')} 녹고 있습니다. 재련 창에서 풀무질하세요.`; return S.ore[r.metal] >= 2 * Math.min(lack, D.furnaceCap(S)) ? `재련 창에서 ${ore} 광석을 녹이세요. ${name}에 주괴 ${lack}개가 더 필요합니다.` : `${ore} 광석을 더 모으세요. ${name}에 주괴 ${lack}개가 더 필요합니다.`; }
  return `재료가 모였습니다. 제작 창에서 ${josa(name, '을', '를')} 만드세요.`;
};

// ---- 연출 상태 ----
const rand = (a, b) => a + Math.random() * (b - a);
const spring = (k = 420, c = 15) => ({ x: 0, v: 0, k, c });
const step = (s, dt) => { s.v += (-s.k * s.x - s.c * s.v) * dt; s.x += s.v * dt; s.x = Math.max(-0.42, Math.min(0.5, s.x)); };
const V = {
  enter: false, cheer: 0, rise: /** @type {any} */ (null), time: 0, stop: 0, shake: 0, flash: 0, flashAt: -9, later: /** @type {any[]} */ ([]), hero: spring(520, 16), hole: spring(420, 11), run: 0, runAt: -9, gain: { ore: 0, stone: 0, c: 0xffffff, t: 0 }, anvil: spring(600, 16), bellows: { x: 0, v: 0, k: 60, c: 13 }, furnace: spring(380, 12), foe: new Map(),
  hammerT: 9, fire: 0, holy: 0, pour: /** @type {any} */ (null), gift: /** @type {any} */ (null), ghosts: /** @type {any[]} */ ([]), trail: 0,
  forge: A.createForge(), bel: A.createBellows(), monFig: /** @type {any} */ (null), monId: '', heroFig: A.createHeroFig(S.gear), gearKey: JSON.stringify(S.gear), warn: 0, dummy: spring(300, 9),
};
const cam = { x: roomX(G.room()), y: 0, shakeX: 0, shakeY: 0 };
/** 화면 폭: 기기의 픽셀에 정수 배율로 가장 크게 차도록 좌우의 돌벽까지 자릅니다 */
const measure = () => {
  const [w, h] = G.ui.room(), d = devicePixelRatio || 1; let k = Math.floor(w * d / 213); while (k > 1 && SHOW * k > h * d) k--; k = Math.max(1, k);
  const v = Math.floor(w * d / k), tall = Math.max(SHOW, Math.floor(h * d / k)), sky = Math.min(28, Math.max(0, Math.round((tall - SHOW - 56) * 0.3))); return [v >= 213 ? Math.min(VW, v) : VW, Math.min(VH + sky, tall), sky];
};
const setView = () => { const [v, h, sky] = measure(); OFF = Math.floor((VW - v) / 2); G.viewW = v; G.viewH = h; G.sky = sky; return createSoft(/** @type {any} */ (document.getElementById('view')), v, h, sky); };
/** 화면이 바뀌면(접는 휴대폰, 창 크기) 보이는 넓이를 다시 정합니다 */
G.refit = () => { if (!app) return; const [v, h] = measure(); if (v === G.viewW && h === G.viewH) return; const c = /** @type {HTMLCanvasElement} */ (document.getElementById('view')); app = setView(); c.width = G.viewW; c.height = G.viewH; if (G.app) G.app.renderer = app; eye.x = cam.x + OFF; bakeNow(); };
let OFF = 0; const eye = { x: 0, y: 0, shakeX: 0, shakeY: 0 };
const flash = (a) => { if (!calm && V.time - V.flashAt > 0.5) { V.flashAt = V.time; V.flash = a; } }, freeze = (s) => { if (!calm) V.stop = Math.max(V.stop, s); };   // 번쩍임은 0.5초에 한 번까지만
const shake = (n) => { if (!calm) V.shake = Math.min(6, Math.max(V.shake, n)); };
/** @type {any[]} */ const bits = []; /** @type {any[]} */ const arcs = []; /** @type {any[]} */ const nums = []; /** @type {any[]} */ const loots = []; /** @type {any[]} */ const rings = [];
const add = (a, o, max) => { if (a.length >= max) a.shift(); a.push(o); };
// 전장의 것은 화면을 따라다닙니다(scr), 지하의 것은 방에 있습니다
function bit(x, y, vx, vy, c, o = {}) { add(bits, { x, y, vx, vy, c, t: 0, life: o.life ?? rand(0.3, 0.6), g: o.g ?? 420, s: o.s ?? (Math.random() < 0.4 ? 2 : 1), glow: o.glow ?? 0, scr: o.scr ?? 0, floor: o.floor ?? 0 }, calm ? 70 : 260); }
const pick1 = (a) => a[Math.floor(Math.random() * a.length)];
function burst(x, y, n, ramp, sp, o = {}) { for (let i = 0; i < n; i++) { const a = rand(-Math.PI, 0.2), v = rand(0.3, 1) * sp; bit(x, y, Math.cos(a) * v, Math.sin(a) * v - 40, pick1(ramp), { ...o, s: Math.random() < 0.35 ? 3 : 2, life: rand(0.35, 0.75) }); } }
function sparks(x, y, n, ramp, o = {}) { for (let i = 0; i < n; i++) { const a = rand(-Math.PI, 0), v = rand(60, 210); bit(x, y, Math.cos(a) * v, Math.sin(a) * v, pick1(ramp.slice(-3)), { life: rand(0.15, 0.42), glow: 1, ...o }); } }
function dust(x, y, n, scr = 0) { for (let i = 0; i < n; i++) bit(x + rand(-5, 5), y, rand(-50, 50), rand(-46, -8), 0xb5a7a8, { life: rand(0.2, 0.45), g: 60, s: 2, scr }); }
const ring = (x, y, r, c, scr = 0) => add(rings, { x, y, r, c, t: 0, scr }, 12);
const dig = (n) => String(Math.floor(n));                 // 화면 속 글꼴은 숫자와 영문만
const num = (x, y, text, c, big, scr = 0) => add(nums, { x, y, text, c, big, t: 0, vx: rand(-12, 12), scr }, 22);
/** 한글 효과 글자: 픽셀 글꼴을 도트로 옮겨 둡니다 */
const wordArt = new Map(), wordDots = (s) => { let u = wordArt.get(s); if (u) return u; if (!document.fonts.check('700 11px G11')) { void document.fonts.load('700 11px G11'); return []; } const c = document.createElement('canvas'), w = (c.width = s.length * 12 + 2), h = (c.height = 15), g = /** @type {any} */ (c.getContext('2d')); g.font = '700 11px G11'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(s, 1, 12); const d = g.getImageData(0, 0, w, h).data; u = []; for (let y = 0; y < h; y++) for (let x = 0; x < w;) { if (d[(y * w + x) * 4 + 3] < 128) { x++; continue; } let e = x + 1; while (e < w && d[(y * w + e) * 4 + 3] >= 128) e++; u.push(x - (w >> 1), y - 7, e - x); x = e; } wordArt.set(s, u); return u; };
const strikes = /** @type {any[]} */ ([]);
const words = /** @type {any[]} */ ([]), word = (x, y, s, c) => { if (S.tab === 'mine') add(words, { x, y, s, c, t: 0 }, 5); };
const loot = (kind, tier, x, y, scr = 0) => add(loots, { kind, tier, x, y, scr, vx: rand(-70, 70), vy: rand(-170, -110), t: 0, wait: rand(0.42, 0.6), x0: 0, y0: 0 }, 26);
const hitFlash = () => { if (!calm) V.stop = Math.max(V.stop, 0.03); };

// ---- 전투의 사건 -> 연출 ----
const rig = (f) => { let s = V.foe.get(f.id); if (!s) V.foe.set(f.id, (s = spring(480, 12))); return s; };
const mixRamp = (c) => { const m = (k, w) => [16, 8, 0].reduce((o, i) => o | Math.round((c >> i & 255) * (1 - k) + w * k) << i, 0); return [m(0.5, 20), m(0.2, 20), c, m(0.35, 255), m(0.75, 255)]; }, MIXR = Object.fromEntries(Object.entries(D.MIX).map(([k, v]) => [k, mixRamp(v.color)]));
const bladeRamp = () => MIXR[S.gear.sword?.mix] ?? rampOf('sword', S.gear.sword ? S.gear.sword.tier : -1);
let hitCount = 0, hitClock = 0;
const B = createBattle(S, (type, e) => {
  const mr = V.monFig?.r ?? 14;
  if (type === 'wave') { V.foe.clear(); if (e.mon.side === 'boss') { V.warn = 1.6; G.ui.pop('마왕 강림', 50, 18, 'bad'); shake(5); } else if (e.mon.side === 'guard') { V.warn = 1; G.ui.pop(e.mon.name, 50, 27, 'gold'); shake(4); sfx.play('slam'); } }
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
  const loose = [W.INK, 0x05030a, 0xffffff, 0xfff6c0, 0xffb040, 0xfffbe0, 0xfff3b0, 0xe9f5c0, 0xf4ead8, 0xd8c8c0, 0xffd070, 0xf5a03c, 0xf4f4ee, 0xf07a78, 0xe04444, 0x9c1e30, 0x1c0a20, 0xf08a34, 0xffc85a, 0xf08a84, 0xc04468, ...SOIL[S.mineOpen - 1], 0x34304a, 0x504c68, 0x646080, 0x7c7898, 0xa8a4c0, 0xf4c8a0, ...W.NIGHT];
  const mobs = D.MONSTERS.filter((m) => m.region === region && MOBS[m.id]).flatMap((m) => Object.values(MOBS[m.id].pal));
  const own = region === 7 ? { ...DEMON.pal, ...DEMON_FLAME.pal } : region === 1 && !tower ? { ...CAMP_ART.pal, ...Object.fromEntries(Object.entries(DUMMY.pal).map(([k, v]) => [k + 2, v])), ...Object.fromEntries(Object.entries(FIRE_ART.pal).map(([k, v]) => [k + 3, v])), f: FLAG.pal.s } : {};   // 받은 그림의 색은 그대로 나오게
  const colors = buildPalette({ colors: [...loose, ...(b.wall ?? []), ...Object.values(own), ...mobs, ...GEMS.flat(), ...Object.values(D.MIX).map((x) => x.color), ...A.guardColors(D.GUARDS.find((m) => m.region === region))], ramps: [...W.COMMON.slice(1), ...A.HERO_RAMPS, ...mons, ...W.biomeColors(b).filter((r) => r.length > 1)] });
  const baked = bakeScene({ layers: stack.layers, stages: W.stages(V.biome, deep), size: [W.WW, VH], view: [app.width, VH], seed: 3 });
  app.setScene(baked.layers, colors);
}
function rebuild(then, sky = false, home = false) {       // 어둡게 덮고, 새 배경을 굽고, 다시 엽니다. sky면 지상만
  if (busy) { V.later.push([0.5, () => rebuild(then, sky, home)]); return; } busy = true; G.ui.veil(true, sky);
  setTimeout(() => { const to = sky ? (home ? 1 : B.place) : place; if (!sky || to !== place) { place = to; bakeNow(); } then?.(); G.ui.veil(false, sky); busy = false; }, 230);
}
function update(dt) {
  V.time += dt; S.play += dt;
  F0.tick(V.stop > 0 ? dt * 0.08 : dt); V.flash = Math.max(0, V.flash - dt * 2.6);
  for (let i = strikes.length - 1; i >= 0; i--) if ((strikes[i].t += dt) > 0.22) strikes.splice(i, 1);
  { const n = V.gain; if ((n.t -= dt) <= 0 && (n.ore || n.stone)) { n.t = 0.28; if (n.ore) num(inX(HOLE.x), FY0 - 20, `+${dig(n.ore)}`, n.c, n.ore > 9); if (n.stone) num(inX(HOLE.x) + 32, FY0 - 10, `+${dig(n.stone)}`, 0xfff6dc, false); n.ore = n.stone = 0; } }
  for (let i = V.later.length - 1; i >= 0; i--) { const l = V.later[i]; l[0] -= dt; if (l[0] <= 0) { V.later.splice(i, 1); l[1](); } }
  // 자동화
  const st = D.stats(S);
  const U = S.furnace, ap = D.autoPump(S);
  if (U.n) { U.heat = Math.min(1, U.heat + dt * D.warmth(S)); if (ap && (G.autoP += dt) >= ap) { G.autoP = 0; G.pump(true); } if (st.pour && G.melted()) G.pour(true); }
  else if (st.loader && S.autoLoad && !V.pour) { const l = D.autoLoad(S); if (l) G.loadFurnace(l.m, true, l.n); }
  // 전투
  const key = JSON.stringify(S.gear); if (key !== V.gearKey && !V.gift) { V.gearKey = key; V.heroFig = A.createHeroFig(S.gear); }
  if (V.monId !== B.mon.id && !B.foes.length) { V.monId = B.mon.id; V.monFig = A.createMonster(B.mon.id); }
  else if (V.monId !== B.mon.id) { V.monId = B.mon.id; V.monFig = A.createMonster(B.mon.id); }
  let bt = dt; if (V.stop > 0) { V.stop -= dt; bt = dt * 0.08; } if (!busy) B.tick(bt); step(V.dummy, dt); if (B.free && !S.hunt && S.asks.length && !V.gift && (V.askT = (V.askT ?? 0) + dt) > 1.6) { V.askT = 0; depart(S.asks.shift()); }
  if (V.enter && B.free && !S.hunt && !S.asks.length && !V.gift && (V.climbT = (V.climbT ?? 0) + dt) > 1.2) startClimb();
  if ((hitClock -= dt) <= 0) hitCount = 0;
  for (const s of [V.hero, V.hole, V.anvil, V.bellows, V.furnace]) step(s, dt); for (const s of V.foe.values()) step(s, dt);
  V.trail += ((/run|dash|blink|slash|spin/.test(B.hero.act) ? 0.75 : B.hero.act === 'pray' ? 0 : 0.18) - V.trail) * Math.min(1, dt * 12);
  V.hammerT += dt; V.fire = Math.max(0, V.fire - dt * 1.4); V.holy = Math.max(0, V.holy - dt); V.warn = Math.max(0, V.warn - dt);
  if (V.cheer > 0) V.cheer -= dt; if (V.rise && (V.rise.t += dt) > 1.1) { if (B.camp) { const [x0, y0, x1] = boundsOf(V.rise.id); ring((x0 + x1) / 2, (y0 + GY) / 2, 40, 0xffdf6c, 1); burst((x0 + x1) / 2, GY - 8, 16, [0xffffff, 0xffdf6c, 0xf4bc50], 130, { scr: 1 }); shake(2); } V.rise = null; } else if (V.rise && B.camp && !calm) { const [x0, , x1] = boundsOf(V.rise.id); if (Math.random() < 0.5) dust(rand(x0, x1), GY - 5, 2, 1); }
  if (V.pour) { V.pour.t += dt; if (V.pour.t > 1.1) V.pour = null; } if (V.gift) { V.gift.t += dt; if (V.gift.t > 0.95) { V.gift = null; ring(B.hero.x, GY - 16, 36, 0xfff6dc, 1); V.hero.v += 12; burst(B.hero.x, GY - 18, 14, [0xffffff, 0xffdf6c], 120, { scr: 1 }); G.ui.pop('용사가 장비를 입었습니다', 50, 14, 'gold'); if (B.free && !S.hunt && D.canClimb(S)) G.ui.say('탑에 다시 가 볼까요?'); } }
  for (const [a, fn] of [[bits, (b) => { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const fl = b.scr ? GY : b.x < VW ? FY0 : FY; if (b.y > fl) { b.y = fl; b.vy *= -0.45; b.vx *= 0.6; } return b.t < b.life; }], [arcs, (b) => b.t < b.life], [nums, (b) => b.t < 0.62], [words, (b) => b.t < 0.42], [rings, (b) => b.t < 0.36], [V.ghosts, (b) => b.t < 0.24]]) for (let i = a.length - 1; i >= 0; i--) { a[i].t += dt; if (!fn(a[i])) a.splice(i, 1); }
  for (let i = loots.length - 1; i >= 0; i--) { const l = loots[i], fl = l.scr ? GY - 5 : FY - 5; l.t += dt; if (l.t < l.wait) { l.vy += 640 * dt; l.x += l.vx * dt; l.y += l.vy * dt; if (l.y > fl) { l.y = fl; l.vy *= -0.5; } l.x0 = l.scr ? l.x : l.x - cam.x; l.y0 = l.y; } else if (l.t > l.wait + 0.42) loots.splice(i, 1); }
  // 카메라
  const to = roomX(G.room()), d = to - cam.x; cam.x = calm || Math.abs(d) < 0.6 ? to : cam.x + d * (1 - Math.exp(-9 * dt));
  V.shake = Math.max(0, V.shake - dt * 16); cam.shakeX = V.shake > 0.3 ? Math.round(rand(-V.shake, V.shake)) : 0; cam.shakeY = V.shake > 0.3 ? Math.round(rand(-V.shake, V.shake) * 0.7) : 0; eye.x = cam.x + OFF; eye.shakeX = cam.shakeX; eye.shakeY = cam.shakeY;
  if ((V.saveT = (V.saveT ?? 0) + dt) > 5) { V.saveT = 0; save(); }
}

// ---- 그리기 ----
const ST = { foe: makeStyle({ z: 0.37 }), hero: makeStyle({ z: Z.HERO }), prop: makeStyle({ z: 0.44 }), piece: makeStyle({ z: 0.42 }), town: makeStyle({ z: 0.45 }), tool: makeStyle({ z: 0.4 }), ore: makeStyle({ z: 0.39 }), bit: makeStyle({ z: 0.34 }), glow: makeStyle({ z: 0.33, emis: 110 }), fire: makeStyle({ z: 0.442, emis: 120 }), shadow: makeStyle({ z: 0.405 }) };
const FL = { add: { blend: 'add', lit: false, z: 0.32, gain: 1 }, alpha: { blend: 'alpha', lit: false, z: 0.33, gain: 1 }, back: { blend: 'add', lit: false, z: 0.5, gain: 1 } };
/** 도장: 빚어 둔 도트를 그대로 다시 찍습니다. key(자세)가 같으면 새로 빚지 않습니다 */
const stamp = (keep = 0) => { let a = /** @type {number[]} */ ([]); const rec = { rect: (x, y, w, h, c) => { a.push(x, y, w, h, c); } }, kept = new Map(); let last = /** @type {any} */ (null);   // keep: 되풀이되는 자세를 몇 개까지 기억할지
  return { shape(key, fig, build) { if (key !== last) { last = key; const old = keep ? kept.get(key) : null; if (old) a = old; else { build(); if (keep) { a = []; if (kept.size >= keep) kept.delete(kept.keys().next().value); kept.set(key, a); } else a.length = 0; fig.draw(rec, 0, 0); } } return this; }, draw(b, x, y) { for (let i = 0; i < a.length; i += 5) b.rect(x + a[i], y + a[i + 1], a[i + 2], a[i + 3], a[i + 4]); } }; };
const ink = { town: stamp(), hero: stamp(), bel: stamp(), anvil: stamp(), hammer: stamp(), foe: new Map() }, foeInk = (id) => { let m = ink.foe.get(id); if (!m) { if (ink.foe.size > 40) ink.foe.clear(); ink.foe.set(id, (m = stamp())); } return m; };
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
  const cx = cam.x, t = V.time, bx = Math.round(cx), H = B.hero, blade = bladeRamp(), { batch, fx } = r;
  // 신의 공간
  const seen = (i) => Math.abs(roomX(i) - cx) < VW, halo = (x, y, r0, c, a) => { fx.style(FL.back); fx.circle(x, y, r0, c, a); fx.circle(x, y, r0 * 0.62, c, a); };
  if (seen(0)) {
    const X = roomX(0), F = F0, st = D.stats(S), gx = X + OX;
    batch.style(ST.piece); drawGround(batch, F, X, S.mineOpen - 1, t); batch.style(ST.piece); drawHole(batch, fx.style(FL.add), X, t, quant(Math.max(0, Math.min(1.4, V.hole.x + (F.ending ? 0.8 : 0))), 8), D.holeLevel(S), pace.half && (V.odd = !V.odd)); if (F.gem) { batch.style(ST.piece); fx.style(FL.add); drawGem(batch, fx, X, F.gem, S.mineOpen - 1, t); }
    if (F.ending && F.grains) { fx.style(FL.add); for (let i = 0; i < 2; i++) { const q = Math.floor(((t * 17 + i * 0.37) % 1) * F.grains); drawBolt(fx, gx + F.gx[q], OY + F.gy[q], gx + HOLE.x, OY + HOLE.y - 6, Math.floor(t * 20) + i, 0.6, 0.7, pace.half); } }
    if (V.flash > 0 && S.tab === 'mine') { fx.style(FL.add); fx.rect(bx - 8, -40, VW + 16, VH + 80, 0xfff0d0, quant(V.flash, 12)); }
    batch.style(ST.tool); for (const d of F.dwarves) drawDwarf(batch, gx + d.x, OY + d.y, d.face, d.id, d.walk, d.swing, t);
    if (S.tab === 'mine' && !F.ending) {   // 조준점: 어두운 테를 둘러 어디서나 보입니다
      const h = F.hand, R = Math.round(D.reach(S) + 1.5), x = Math.floor(gx + h.x), y = Math.floor(OY + h.y), c = h.idle < 1 ? 0xffdf6c : 0xffffff; batch.style(ST.bit);
      for (const ink of [1, 0]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const L = 4 + Math.round(Math.sin(t * 6) * 0.6), u = Math.min(a * R, a * (R + L)), v = Math.min(b * R, b * (R + L)); batch.rect(x + u - ink, y + v - ink, (a ? L : 1) + ink * 2, (b ? L : 1) + ink * 2, ink ? W.INK : c); }
      fx.style(FL.add); fx.ring(x + 0.5, y + 0.5, R, 1, 0xfff6cc, 0.4);
    }
    for (const q of strikes) {   // 천벌: 하늘에서 내려온 빛, 번개, 빛기둥
      const k = 1 - q.t / 0.22, [x, y] = q.pts[0], a = quant(k, 8), px = gx + x, py = OY + y; fx.style(FL.add);
      if (q.pillar) { const w = (q.pillar === 1 ? 5 : 14) * (0.4 + 0.6 * k); fx.rect(px - w / 2, -G.sky, w, FY0 + G.sky, 0xffe08a, a * 0.4); fx.rect(px - w / 4, -G.sky, w / 2, FY0 + G.sky, 0xfffbe0, a * 0.8); }
      if (q.bolt) { drawBolt(fx, px + Math.sin(q.seed) * 26, -G.sky, px, py, q.seed, a, 0.8 + q.bolt * 0.12); for (let i = 1; i < q.pts.length; i++) drawBolt(fx, gx + q.pts[i - 1][0], OY + q.pts[i - 1][1], gx + q.pts[i][0], OY + q.pts[i][1], q.seed + i, a, 0.8, pace.half); } else if (!q.pillar) fx.poly([px - 2, OY - 2, px + 2, OY - 2, px + 1 + q.r * 0.5, py, px - q.r * 0.5, py], 0xfff6cc, a * 0.5);
      q.pts.forEach((p, i) => { if (!i && !pace.half) fx.glow(gx + p[0], OY + p[1], q.r * 1.5 + 5, 0xffe08a, a * 0.6); else fx.circle(gx + p[0], OY + p[1], (q.r * 0.7 + 2) * k, 0xffe08a, a * 0.35); }); batch.style(ST.bit); drawStar(batch, px, py, (3 + q.r * 0.7) * k, W.HOLY[3]);
    }
    for (const m of F.meteors) if (m.t > 0) { const u = m.t / 0.3; fx.style(FL.add); batch.style(ST.bit); drawMeteor(batch, fx, gx + m.x + m.side * (1 - u) * 46, OY + m.y - (1 - u) * (m.y + OY + 14), 6 + D.reach(S) * 0.25, m.side, t, pace.half); }
  }
  if (seen(1)) {
    const X = roomX(1), F = S.furnace, h = F.n ? Math.min(1, F.heat) : 0, on = F.n ? 0.55 + h * 0.45 + V.fire * 0.4 : 0.25, c = X + 120; for (const x of [50, 190]) halo(X + x, 138, 20, 0xffb45a, 0.045); halo(c, FY - 14, 34 + Math.round(on * 14 + Math.sin(t * 9) * 1.5), 0xff7a2a, 0.05 + on * 0.04); batch.style(ST.fire);
    for (let i = 0; i < 7; i++) { const a = Math.max(2, (6 + Math.sin(t * 9 + i * 2.1) * 3 + ((i * 7) % 4)) * on * 1.5), x = c - 11 + i * 3.7; batch.tri(x - 3, FY - 5, x + 3, FY - 5, x + Math.sin(t * 7 + i) * 2, FY - 5 - a * 1.2, W.FIRE[1]); batch.tri(x - 2, FY - 5, x + 2, FY - 5, x, FY - 5 - a * 0.7, W.FIRE[3]); }
    if (F.n) { const m = W.METAL[F.metal], y = FY - 21; batch.style(ST.ore); batch.poly([c - 11, y - 4, c + 11, y - 4, c + 8, y + 5, c - 8, y + 5], W.INK); batch.poly([c - 10, y - 3, c + 10, y - 3, c + 7, y + 4, c - 7, y + 4], W.IRON[2]); if (h < 0.98) for (let i = 0; i < Math.ceil((1 - h) * 4); i++) { batch.ellipse(c - 6 + i * 4, y - 4, 3, 2.6, 0, W.INK); batch.ellipse(c - 6 + i * 4, y - 4, 2, 1.6, 0, m[3]); } batch.style(ST.glow); batch.rect(c - 9, y - 3, 18, Math.max(1, Math.round(h * 3)), h >= 1 ? W.FIRE[4] : W.FIRE[3]); }
    { const a = near(Math.max(0, Math.min(1, V.bellows.x + 0.25 + (D.stats(S).auto ? 0.4 * Math.max(0, Math.sin(t * 5)) : 0))), 40); ink.bel.shape(a, V.bel.fig, () => V.bel.build(a)); } batch.style(ST.tool); ink.bel.draw(batch, c - 62, FY); if (D.stats(S).auto) { batch.style(ST.ore); drawDwarf(batch, c - 84, FY - 6, 1, 3, 1, 0.24, t * 0.6); } if (V.pour) { const u = V.pour.t, m = W.METAL[V.pour.metal]; batch.style(ST.glow); if (u < 0.6) batch.rect(c + 57, FY - 34 + Math.max(0, u - 0.4) * 130, 3, Math.min(29, u * 150) * (u > 0.4 ? 1 - (u - 0.4) * 4 : 1), W.FIRE[4]); batch.style(ST.bit); const hot = u < 0.7; batch.poly([c + 46, FY, c + 71, FY, c + 67, FY - 9, c + 50, FY - 9], W.INK); batch.poly([c + 48, FY - 1, c + 69, FY - 1, c + 66, FY - 8, c + 51, FY - 8], hot ? W.FIRE[2] : m[2]); batch.rect(c + 51, FY - 8, 14, 2, hot ? W.FIRE[4] : m[4]); }
  }
  if (seen(2)) {
    const X = roomX(2), c = X + 120; halo(X + 45, FY - 30, 32 + Math.round(Math.sin(t * 8)), 0xff7a2a, 0.055); halo(c, 131, 22, 0xffb45a, 0.045); batch.style(ST.fire); for (let i = 0; i < 7; i++) { const a = 5 + Math.sin(t * 8 + i * 1.9) * 2.4 + (i % 3) * 2 + (S.forging ? 4 : 0), x = X + 27 + i * 6; batch.tri(x - 4, FY - 26, x + 4, FY - 26, x + Math.sin(t * 6 + i) * 2, FY - 26 - a * 1.2, W.FIRE[1]); batch.tri(x - 2, FY - 26, x + 2, FY - 26, x, FY - 26 - a * 0.6, W.FIRE[3]); }
    { const a = near(V.anvil.x * 0.5, 80); ink.anvil.shape(a, V.forge.anvil, () => V.forge.buildAnvil(a)); } batch.style(ST.tool); ink.anvil.draw(batch, c, FY - 13); const J = S.forging ?? S.gift; if (J) { const m = W.METAL[J.tier], k = S.gift ? 1 : J.hits.length / J.n, y = FY - 30 + Math.round(V.anvil.x * 5) - (S.gift ? 13 + Math.round(Math.sin(t * 3) * 2) : 0); if (S.gift) { fx.style(FL.back); for (let i = 0; i < 8; i++) { const a = t * 0.5 + i * TAU / 8; fx.tri(c, y, c + Math.cos(a) * 46, y + Math.sin(a) * 46, c + Math.cos(a + 0.2) * 46, y + Math.sin(a + 0.2) * 46, m[3], 0.2); } } batch.style(ST.bit); product(batch, J.slot, J.tier, c, y - 6, k, S.gift ? null : W.FIRE); }
    const k = V.hammerT; let rot = 0.55 + Math.sin(t * 2) * 0.06; if (k < 0.1) rot = 0.8 - (k / 0.1) ** 2 * 1.95; else if (k < 0.42) { const u = (k - 0.1) / 0.32; rot = -1.15 + 1.7 * (1 - Math.cos(u * Math.PI)) / 2; } if (!S.gift) { const a = near(rot); ink.hammer.shape(a, V.forge.hammer, () => V.forge.buildHammer(a)); batch.style(ST.ore); ink.hammer.draw(batch, c + 28, FY - 37 + Math.round(Math.sin(t * 2) * 1.5) + (k < 0.42 ? 4 : 0)); }
  }
  if (seen(3)) {
    const X = roomX(3), c = X + 120; fx.style(FL.back); fx.poly([c - 10, W.TOP - 4, c + 10, W.TOP - 4, c + 40, FY - 4, c - 40, FY - 4], 0xfff0c8, 0.1 + V.holy * 0.15); fx.poly([c - 4, W.TOP - 4, c + 4, W.TOP - 4, c + 20, FY - 16, c - 20, FY - 16], 0xfff0c8, 0.09);
    for (const x of [46, 78, 160, 192]) { const h = 7 + (x % 4); halo(X + x + 1, FY - h - 3, 9, 0xffb45a, 0.07); batch.style(ST.glow); batch.rect(X + x, FY - h - 4, 2, 3, W.FIRE[2]); batch.rect(X + x + (Math.sin(t * 9 + x) > 0 ? 1 : 0), FY - h - 5, 1, 2, W.FIRE[3]); } batch.style(ST.glow); for (let i = 0; i < 6; i++) { const u = (t * 0.12 + i / 6) % 1; batch.rect(Math.round(c + Math.sin(i * 7 + t * 0.6) * 28), Math.round(FY - 18 - u * 62), 1, 1, 0xfff6dc); }
  }
  // 야영지
  if (B.camp) {
    if (S.built) {
      const skip = V.rise?.id ?? '', at = { rect: (x, y, w, h, c) => batch.rect(x + bx, y, w, h, c) }; batch.style(ST.town); ink.town.shape(`${S.built}/${skip}`, { draw: (b) => paintVillage(b, S.built, skip) }, () => {}).draw(batch, bx, 0); if (V.rise) paintRise(at, V.rise.id, Math.min(1, V.rise.t));
      paintLife(at, S.built, Math.min(14, 1 + Math.floor(D.people(S) / 9)), calm ? 0 : t, Math.min(1, Math.max(0, V.cheer)));
    }
    drawCamp(r, bx, t);
  }
  // 전장
  for (const f of B.foes) { if (f.act === 'die' && f.gone >= 1) continue; const M = V.monFig, s = rig(f), lift = M.lift(f, t), y = GY - f.y - lift; if (B.mon.side === 'guard') { fx.style(FL.back); const R = M.r + 14 + Math.round(Math.sin(t * 3) * 2); fx.glow(bx + f.x, y - M.r, R + 12, B.mon.aura, 0.55); if (!calm && Math.random() < 0.3) bit(f.x + rand(-M.r, M.r), y - rand(0, M.r * 2), 0, -26, B.mon.aura, { g: 0, life: rand(0.3, 0.7), scr: 1, s: 1 }); } if (M.aura) { fx.style(FL.back); fx.glow(bx + f.x, y - 32, 56 + Math.sin(t * 3) * 4, 0x9a3cc8, 0.5); fx.glow(bx + f.x - f.face * -26, y - 42, 20, 0xb060e0, 0.4); } const it = foeInk(f.id).shape(beat(f.id), M.fig, () => M.build(f, t, s.x)); batch.style(ST.shadow); batch.ellipse(bx + f.x, GY + 1, M.r * (1 - Math.min(0.5, (f.y + lift) / 90)), 1.6, 0, W.INK); batch.style(ST.foe); it.draw(batch, bx + Math.round(f.x), Math.round(y)); if (f.flash > 0.45) { fx.style(FL.alpha); it.draw(over(r, 0xffffff, M.aura ? 0.25 : 0.55), bx + Math.round(f.x), Math.round(y)); } }
  {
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
  for (const q of rings) { const k = q.t / 0.36; fx.ring((q.scr ? bx : 0) + q.x, q.y, q.r * (1 - (1 - k) ** 3), 3.4 * (1 - k) + 0.6, q.c, quant(1 - k, 4), q.scr && q.y >= GY ? 0.3 : 1); }
  for (const b of bits) { batch.style(b.glow ? ST.glow : ST.bit); const s = b.t > b.life * 0.7 ? 1 : b.s; batch.rect(Math.round((b.scr ? bx : 0) + b.x), Math.round(b.y), s, s, b.c); }
  batch.style(ST.bit); for (const l of loots) { let x, y, k = 1; if (l.t < l.wait) { x = (l.scr ? bx : 0) + l.x; y = l.y; } else { const u = (l.t - l.wait) / 0.42, e = u * u * u; x = bx + l.x0 + ((l.kind === 'stone' ? 40 : 200) - l.x0) * e; y = l.y0 + (VH + 6 - l.y0) * e - Math.sin(u * Math.PI) * 14; k = 1 + Math.sin(u * Math.PI) * 0.3; } smallIcon(r, l.kind, l.tier, Math.round(x), Math.round(y), k); }
  if (S.gear.sword?.mix && !calm && Math.random() < (/slash|dash|spin|slam/.test(H.act) ? 0.7 : 0.16)) bit(H.x + H.face * rand(6, 20), GY - H.y - rand(3, 20), 0, rand(-26, -8), D.MIX[S.gear.sword.mix].color, { g: 0, life: rand(0.25, 0.5), scr: 1, s: Math.random() < 0.3 ? 2 : 1 });   // 검에 깃든 재료의 기운
  if (S.gear.charm && !calm && Math.random() < 0.05 + S.gear.charm.tier * 0.012) bit(H.x + rand(-13, 13), GY - H.y - rand(4, 34), 0, -14, GEMS[Math.min(5, S.gear.charm.tier)][1], { g: 0, life: rand(0.4, 0.8), scr: 1, s: 1 });   // 부적의 빛
  if (V.gift) { const u = V.gift.t / 0.95, e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2, x = bx + V.gift.x0 + (H.x - V.gift.x0) * e, y = FY - 43 + (GY - 20 - FY + 43) * e, m = W.METAL[V.gift.tier]; fx.style(FL.add); fx.glow(x, y, 24, m[3], 0.6); product(batch, V.gift.slot, V.gift.tier, x, y); if (Math.random() < 0.6) sparks(x, y, 1, m); }
  if (V.warn > 0) { fx.style(FL.alpha); const a = quant(Math.abs(Math.sin(V.warn * 6)) * 0.3, 5); fx.rect(bx - 8, -40, VW + 16, GY + 40, 0x7a1730, a); }
}
/** 용사의 야영지와 허수아비: 받은 그림. 깃발, 모닥불, 등불, 맞은 허수아비만 움직입니다 */
function drawCamp({ batch: b, fx }, bx, t) {
  const y = GY, L = bx + CAMP.left, T = y - 45, fl = Math.sin(t * 9) * Math.sin(t * 5.3); b.style(ST.prop);
  dots(b, CAMP_ART, L, T); dots(b, FLAG, L + 37, T + 2, { dy: (i) => Math.round(Math.sin(t * 5 - i * 0.7) * i * 0.13) });
  b.style(ST.tool); dots(b, FIRE_ART, L + 27, T + 31, { dx: (j) => Math.round(Math.sin(t * 9 - j * 0.8) * Math.max(0, 7 - j) * 0.24), dy: (i) => (i > 1 && i < 7 ? Math.round(Math.sin(t * 11 + i * 1.9) * 0.8) : 0) });
  for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; b.rect(Math.round(L + 31 + Math.sin(i * 5 + t * 2) * 5), Math.round(T + 34 - u * 22), 1, 1, u < 0.5 ? 0xfcca4e : 0xfb5a3d); }
  fx.style(FL.back); fx.circle(L + 31, T + 38, 19 + Math.round(fl * 1.5), 0xff9a3a, 0.09); fx.circle(L + 20, T + 21, 8, 0xffd46a, 0.12);
  b.style(ST.prop); const k = V.dummy.x * 24; dots(b, DUMMY, bx + CAMP.dummy - 16, y - 36, { dx: (j) => Math.round(k * Math.max(0, 31 - j) / 31) });
  if (B.state === 'home' && B.hero.act === 'sit') { const u = (t * 0.45) % 1; b.style(ST.bit); const x = Math.round(bx + CAMP.seat + 9 + u * 7), z = Math.round(y - 42 - u * 14), n = u > 0.5 ? 5 : 4; b.rect(x, z, n, 1, 0xffffff); b.rect(x + 1, z + 2, 2, 1, 0xffffff); b.rect(x + 2, z + 1, 2, 1, 0xffffff); b.rect(x, z + 3, n, 1, 0xffffff); }
}
/** 좁힌 화면에서도 전장의 좌표를 그대로 쓰게 하는 붓 */
let wrap = /** @type {any} */ (null); const shifted = (u) => { if (wrap?.u !== u) { wrap = Object.create(u); wrap.u = u; wrap.rect = (x, y, w, h, c, a) => u.rect(x - OFF, y + G.sky, w, h, c, a); wrap.bitmap = (b, w, h, x, y, c, a) => u.bitmap(b, w, h, x - OFF, y + G.sky, c, a); } return wrap; };
/** 모루 위의 물건 */
/** 장비 그림을 가운데에. ramp를 주면 달군 쇠로, k만큼 펴진 모습 */
function product(b, slot, tier, x, y, k = 1, ramp = null) {
  const d = gearDots(slot, tier, ramp), X = Math.round(x) - 12, Y = Math.round(y) - 12, R = 5 + k * 14;
  for (let j = 0; j < 24; j++) for (let i = 0; i < 24;) { const c = d[j * 24 + i], on = k >= 1 || (i - 11.5) ** 2 + (j - 11.5) ** 2 < R * R; if (c < 0 || !on) { i++; continue; } let n = i + 1; while (n < 24 && d[j * 24 + n] === c && (k >= 1 || (n - 11.5) ** 2 + (j - 11.5) ** 2 < R * R)) n++; b.rect(X + i, Y + j, n - i, 1, c); i = n; }
}
function drawUi(raw) {
  const ui = OFF || G.sky ? shifted(raw) : raw;
  const bar = (x, y, w, k, c, c2) => { ui.rect(x - 1, y - 1, w + 2, 5, W.INK); ui.rect(x, y, w, 3, 0x453b4d); const n = Math.round(w * Math.max(0, k)); if (n > 0) { ui.rect(x, y, n, 3, c); ui.rect(x, y, n, 1, c2); } };
  for (const f of B.foes) { if (f.hp <= 0 || f.act === 'enter') continue; const boss = B.mon.side === 'boss' || B.mon.side === 'guard', w = boss ? 88 : 20, y = boss ? 7 : GY + 5; bar(Math.round(boss ? 100 : f.x - 10), y, w, f.hp / f.max, 0xc22c40, 0xf06a5e); if (f.act === 'wind') { const h = Math.round(GY - V.monFig.r * 2 - 18 - V.monFig.fly - (boss ? 6 : 0)); ui.rect(Math.round(f.x) - 2, h - 1, 4, 11, W.INK); ui.rect(Math.round(f.x) - 1, h, 2, 6, 0xf5c84c); ui.rect(Math.round(f.x) - 1, h + 7, 2, 2, 0xf5c84c); } }
  const bx = Math.round(cam.x);
  for (const q of words) { const k = q.t / 0.42, x = Math.round(q.x + roomX(0) - bx), y = Math.round(q.y - 9 * (1 - (1 - k) ** 3)), u = wordDots(q.s); for (const [a, b, c] of [[-1, 0, W.INK], [1, 0, W.INK], [0, -1, W.INK], [0, 1, W.INK], [0, 0, q.c]]) for (let i = 0; i < u.length; i += 3) ui.rect(x + u[i] + a, y + u[i + 1] + b, u[i + 2], 1, c); }
  for (const n of nums) { const k = n.t / 0.62, e = 1 - (1 - k) ** 3; font.draw(ui, n.text, Math.round((n.scr ? 0 : -bx) + n.x + n.vx * e), Math.round(n.y - 15 * e - (n.big ? Math.sin(Math.min(1, k * 5) * Math.PI) * 5 : 0)), { font: n.big ? FONT_BOLD : FONT_UI, color: n.c, outline: W.INK, align: 'center', alpha: k > 0.7 ? 0.5 : 1 }); }
  if (hitCount > 4) font.draw(ui, `${hitCount} HIT`, 5, 40, { font: FONT_BOLD, color: hitCount > 40 ? 0xffdf6c : 0xffffff, outline: W.INK, align: 'left' });
}
async function boot() {
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
  G.ui = createUi(G, D); app = setView(); G.ui.fit();
  let loop;
  try {
    canvas.width = G.viewW; canvas.height = G.viewH; eye.x = cam.x + OFF; bakeNow();
    loop = createLoop({ update, render() { app.begin(eye.x); render(app); app.end(eye.shakeX, eye.shakeY, drawUi); } });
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
