// 창: 채굴 / 재련 / 제작 / 용사 / 축복. 규칙은 main.js의 G에 있고, 여기서는 보여 주고 누름을 전합니다.
import { icon } from './icons.js';
import { createHeroFig } from './hero.js';
import { createMonster } from './actors.js';
import { createForge } from './forge.js';
import { sfx } from './sfx.js';
import { createTree } from './tree.js';
import { boundsOf, paintRise } from './village-art.js';

const $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s));
export function createUi(G, D) {
  const S = G.S, f = D.fmt, TABS = [['mine', '채굴'], ['smelt', '재련'], ['craft', '제작'], ['hero', '용사'], ['bless', '능력']];
  let craftTier = Math.min(S.mineOpen - 1, 5), down = false, last = '', lastTab = '', acc = 0; const faces = new Map();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const face = (id) => { let u = faces.get(id); if (!u) { const m = createMonster(id); m.build({ act: 'idle', t: 0, x: 0, y: 0, face: 1, seed: 0.55, gone: 0, portrait: true }, 0, 0); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; m.fig.draw({ rect: (x, y, w, h) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + w); d = Math.max(d, y + h); } }, 0, 0); const s = Math.max(c - a, d - b), v = document.createElement('canvas'); v.width = v.height = s; const g = v.getContext('2d'); m.fig.draw({ rect: (x, y, w, h, col) => { g.fillStyle = `#${col.toString(16).padStart(6, '0')}`; g.fillRect(x - a + ((s - (c - a)) >> 1), y - b + (s - (d - b)), w, h); } }, 0, 0); u = v.toDataURL(); faces.set(id, u); } return `<img class="face" alt="" src="${u}">`; };
  /** 건물 그림 */
  const setup = (sure = false) => ui.modal(sure ? `<h1>처음부터 다시 할까요?</h1><p>장비, 능력, 광맥, 탑, 마을까지 지금까지의 기록이 모두 지워집니다. 되돌릴 수 없습니다.</p><div class="two"><button ${esc('setup', false)}>취소</button><button ${esc('wipe', false, 'red')}>모두 지우기</button></div>` : `<h1>설정</h1><div class="opts"><div><span>소리</span><button ${esc('sound', false, S.sound ? 'gold' : '')} aria-pressed="${S.sound}">${S.sound ? '켬' : '끔'}</button></div><div><span>게임 초기화<small>모든 기록을 지우고 처음부터</small></span><button ${esc('reset', false, 'red')}>초기화</button></div></div><button ${esc('close', false)}>닫기</button>`);
  const homes = new Map(), home = (id) => { let u = homes.get(id); if (!u) { const [a, y, c, d] = boundsOf(id), w = Math.min(c - a, 46), v = document.createElement('canvas'); v.width = w; v.height = d - y; const g = v.getContext('2d'), x0 = a + Math.round((c - a - w) / 2); paintRise({ rect: (x, z, i, j, k) => { g.fillStyle = `#${k.toString(16).padStart(6, '0')}`; g.fillRect(x - x0, z - y, i, j); } }, id, 1); homes.set(id, (u = `<span class="bld"><img src="${v.toDataURL()}" width="${w}" height="${d - y}" alt=""></span>`)); } return u; };
  /** 지금 장비를 입은 용사 */
  let bodyKey = '', bodyUrl = ''; const wearing = () => { const k = JSON.stringify(S.gear); if (k !== bodyKey) { bodyKey = k; const h = createHeroFig(S.gear), v = document.createElement('canvas'); v.width = 52; v.height = 46; const g = v.getContext('2d'); h.build({ act: 'idle', face: 1, t: 0, k: 0, x: 0, y: 0, dist: 0 }, 0.1, 0, 0); h.fig.draw({ rect: (x, y, w, hh, c) => { g.fillStyle = `#${c.toString(16).padStart(6, '0')}`; g.fillRect(x + 25, y + 44, w, hh); } }, 0, 0); bodyUrl = v.toDataURL(); } return `<img class="wearing" alt="장비를 입은 용사" width="156" height="138" src="${bodyUrl}">`; };
  const esc = (k, dis, cls = '') => `data-act="${k}" data-key="${k}" class="btn ${cls}"${dis ? ' disabled' : ''}`;
  const need = (kind, tier, name, have, n) => `<span class="need ${have >= n ? 'ok' : 'no'}">${icon(kind, tier, 22)}<span>${name} <b>${f(have)}/${n}</b></span></span>`;
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.ceil(t % 60) % 60).padStart(2, '0')}`;
  /** 장비에 넣을 재료를 고르는 창 */
  const mixPage = () => { const list = D.MONSTERS.filter((m) => D.MIX[m.id] && ((S.parts[m.id] ?? 0) > 0 || D.power(S) >= m.need)).reverse(), have = (m) => S.parts[m.id] ?? 0; list.sort((a, b) => Number(have(b) >= D.MIX_COST) - Number(have(a) >= D.MIX_COST)); return `<h2>재료 넣기 <small>하나를 ${D.MIX_COST}개 넣어 효과를 붙입니다</small></h2>${list.map((m) => { const x = D.MIX[m.id], n = have(m), lack = D.MIX_COST - n, on = S.hunt?.id === m.id; return `<section class="row">${icon(m.id, 0, 33)}<div class="grow"><h3 style="color:#${x.color.toString(16).padStart(6, '0')}">${x.name}</h3><p>${x.desc}</p><p class="${lack > 0 ? 'no' : 'ok'}">${m.part} ${f(n)}/${D.MIX_COST}</p></div>${lack <= 0 ? `<button ${esc(`mix:${m.id}`, false, 'gold')}>넣기</button>` : on ? '<span class="busy">구하는 중</span>' : S.asks.some((a) => a.id === m.id) ? '<span class="busy">다음 차례</span>' : `<button ${esc(`ask:${m.id}/${lack}`, false, 'small')}>부탁</button>`}</section>`; }).join('')}`; };
  const mixTag = (g) => (g?.mix ? `<em class="mix" style="color:#${D.MIX[g.mix].color.toString(16).padStart(6, '0')}">${D.MIX[g.mix].name}</em>` : '');
  const PAGES = {
    mine: () => '',
    smelt() {
      const busy = S.furnace.n > 0;
      return `<h2>녹일 광석 <small>광석 ${D.ORE_PER_INGOT}개로 주괴 1개, 한 번에 최대 ${D.furnaceCap(S)}개, 풀무질 ${D.pumps(S)}번</small></h2>${D.MINES.slice(0, S.mineOpen).map((m, i) => { const n = G.canLoad(i); return `<section class="row">${icon('ingot', i, 33)}<div class="grow"><h3>${m.ore} 주괴 ${f(S.ingot[i])}</h3><p>광석 ${f(S.ore[i])}</p></div><button ${esc(`load:${i}`, busy || n < 1)}>${n ? `${n}개 녹이기` : '광석 부족'}</button></section>`; }).reverse().join('')}
      ${D.stats(S).loader ? `<section class="row"><div class="grow"><h3>알뜰한 수레</h3><p>남은 광석을 스스로 녹입니다. ${D.MINES[S.load].ore} 광석을 먼저 넣고, 직접 녹인 광석이 있으면 그 광석을 먼저 넣습니다.</p></div><button ${esc('auto', false)} aria-pressed="${S.autoLoad}">${S.autoLoad ? '켜짐' : '꺼짐'}</button></section>` : ''}`;
    },
    craft() {
      if (S.forging && !S.gift && G.ui.forge.phase() === 'mix') return mixPage(); if (S.gift || S.forging) return ''; const top = Math.min(6, S.mineOpen + (S.mineOpen === 6 ? 1 : 0) - 1); if (craftTier > top) craftTier = top;
      const chips = Array.from({ length: top + 1 }, (_, t) => `<button data-act="tier:${t}" data-key="tier:${t}" class="chip ${t === craftTier ? 'on' : ''}" aria-pressed="${t === craftTier}">${t === 6 ? '성검' : D.MINES[t].ore}</button>`).join('');
      return `<div class="chips">${chips}</div>${D.SLOTS.filter((s) => craftTier < 6 || s.id === 'sword').map((s) => {
        const t = craftTier, r = D.recipe(S, s.id, t), g = S.gear[s.id], ps = Object.entries(r.parts).map(([k, n]) => [D.monOf(Math.min(t, 6), k), n]), p0 = D.gearPower(S, s.id, t, 0), now = D.worth(S, s.id, g), diff = p0 - now;
        return `<section class="item"><div class="row0">${icon(s.id, t, 44)}<div class="grow"><h3>${D.itemName(s.id, t)}</h3><p>전투력 ${f(p0)}부터 <span class="${diff > 0 ? 'ok' : 'dim'}">${diff > 0 ? `(+${f(diff)})` : '(착용 장비 이하)'}</span></p></div><button ${esc(`craft:${s.id}`, !!S.forging || !G.canCraft(s.id, t), 'gold')}>제작</button></div><div class="needs">${need('ingot', r.metal, '주괴', S.ingot[r.metal], r.ingot)}</div>${ps.map(([m, n]) => { const have = S.parts[m.id] ?? 0, lack = n - have, h = S.hunt?.id === m.id; return `<div class="askrow">${need(m.id, 0, m.part, have, n)}${lack > 0 ? (h ? `<span class="busy">${G.B.away ? `사냥 중 ${Math.min(S.hunt.got, S.hunt.want)}/${S.hunt.want}` : '다녀오는 중'}</span>` : S.asks.some((a) => a.id === m.id) ? '<span class="busy">다음 차례</span>' : `<button ${esc(`ask:${m.id}/${lack}`, false, 'small')}>용사에게 부탁</button>`) : ''}</div>`; }).join('')}</section>`;
      }).join('')}`;
    },
    hero() {
      const P = D.power(S);
      return `<section class="dress">${wearing()}<div class="gear">${D.SLOTS.map((s) => { const g = S.gear[s.id]; return `<div class="slot">${g ? icon(s.id, g.tier, 44) : `<span class="empty">${icon(s.id, -1, 44)}</span>`}${mixTag(g)}<span>${g ? D.itemName(s.id, g.tier) : `${s.name} 없음`}</span>${g ? `<i class="q${g.q}">${D.QUALITY[g.q].name}${g.plus ? ` +${g.plus}` : ''}</i>` : ''}</div>`; }).join('')}</div></section>
      ${(() => { const n = S.tower + 1, end = S.tower >= D.TOWER_TOP, need = D.floorNeed(n), on = !!G.B.climb, st = G.towerState(); return `<section class="row mlv ${on ? 'on' : ''}"><div class="grow"><h3>마왕의 탑 <small>${S.tower}/${D.TOWER_TOP}층</small></h3><div class="xp tw"><i style="width:${S.tower}%"></i></div><p>${end ? '꼭대기까지 올랐습니다' : `${n}층 필요 전투력 <b class="${P >= need ? 'ok' : 'no'}">${f(need)}</b> · 보상 ${icon('stone', 0, 22)}${f(D.floorStone(S, n))}`}</p>${end ? '' : `<p>${on ? '오르고 있습니다' : P >= need ? '지금 들어가면 오를 수 있습니다' : '더 강한 장비가 필요합니다'}</p>`}</div>${end ? '' : `<button ${esc('tower', st === 'down', st === 'idle' ? 'gold' : '')}>${{ idle: '입장', wait: '취소', up: '내려오기', down: '내려오는 중' }[st]}</button>`}</section>`; })()}
      ${(() => { const o = D.nextBuilding(S), n = D.people(S), m = o && D.MINES[o.metal].ore; return `<h2>마을 재건 <small>주민 ${n}명 · ${S.built}/${D.BUILDINGS.length}채</small></h2>${o ? `<section class="row">${n >= o.people ? home(o.id) : `<span class="dark">${home(o.id)}</span>`}<div class="grow"><h3>${o.name}</h3><p>${o.desc}</p><p><span class="${n >= o.people ? 'ok' : 'no'}">주민 ${n}/${o.people}</span> · <span class="${S.ingot[o.metal] >= o.ingot ? 'ok' : 'no'}">${m} 주괴 ${f(S.ingot[o.metal])}/${o.ingot}</span></p></div><button ${esc('build', !D.canBuild(S), 'gold')}>짓기</button></section>` : ''}${S.built ? `<div class="town">${D.BUILDINGS.slice(0, S.built).reverse().map((x) => `<div>${home(x.id)}<span>${x.name}<small>${x.desc}</small></span></div>`).join('')}</div>` : `<p class="log">용사가 탑에서 구한 사람들이 야영지에 모여 마을을 짓습니다.</p>`}`; })()}
      ${(() => { const m = D.MON.demon, on = S.hunt?.id === 'demon' || S.asks.some((a) => a.id === 'demon'); return `<section class="row mon ${on ? 'on' : ''}">${P >= m.need ? face('demon') : `<span class="dark">${face('demon')}</span>`}<div class="grow"><h3>마왕 토벌</h3><p class="${P >= m.need ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div><button ${esc('ask:demon', on, 'red')}>${on ? '토벌 중' : '부탁'}</button></section>`; })()}
      <h2>몬스터 도감 <small>재료는 제작 창에서 부탁합니다</small></h2>${D.MONSTERS.filter((m) => m.side !== 'boss' && (m.region <= S.mineOpen + 1 || P >= m.need)).map((m) => { const ok = P >= m.need; return `<section class="row mon ${S.hunt?.id === m.id ? 'on' : ''}">${ok || S.kills[m.id] ? face(m.id) : `<span class="dark">${face(m.id)}</span>`}<div class="grow"><h3>${m.name} <small>${D.REGIONS[m.region - 1].name}</small></h3><p>${icon(m.id, 0, 22)}${m.part} ${f(S.parts[m.id] ?? 0)}</p><p class="${ok ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div></section>`; }).join('')}
      <h2>기록</h2><p class="log">토벌 ${f(S.total)}마리 · 제작 ${f(S.crafted)}개 · 함께한 시간 ${Math.floor(S.play / 60)}분</p>`;
    },
    bless: () => '',
  };
  /** 채굴 상세 */
  const info = () => {
      const odds = D.oreOdds(S.mineOpen), pc = (v) => { const n = v * 100; return n > 0 && n < 1 ? '1% 미만' : `${Math.round(n)}%`; }, rank = D.rankOf(S), st = D.stats(S), new_ = D.MINES[S.mineOpen - 1].ore, hit = (k) => { const n = D.hitsOf(S, k); return `<b class="${n < 3 ? 'ok' : n > 9 ? 'no' : ''}">${n > 999 ? '999+' : n}번</b>`; };
    ui.modal(`<div class="left"><section class="row">${icon(st.bolt ? 'bolt' : 'burst', 0, 33)}<div class="grow"><h3>${D.RANKS[Math.min(7, rank)]}의 천벌 <small>위력 ${f(D.divinity(S))}</small></h3><p>흙 ${hit(1)} · 돌 ${hit(2)} · ${new_} ${hit(2 + S.mineOpen)}</p>${st.dwarf ? `<p>드워프 ${D.dwarfCount(S)}명이 함께 팝니다</p>` : ''}</div></section>
      <section class="row"><div class="grow"><h3>블랙홀 ${D.holeLevel(S) + 1}단계 <small>광석과 신성석 +${D.holeLevel(S) * 10}%</small></h3><p>${D.HOLE_AT[D.holeLevel(S)] ? `지층 ${D.HOLE_AT[D.holeLevel(S)]}개를 삼키면 더 자랍니다 (지금 ${S.layer - 1}개)` : '끝까지 자랐습니다'}</p></div></section>
      <h2>묻힌 광석</h2><div class="mines">${D.MINES.map((m, i) => (i < S.mineOpen ? `<div class="mine">${icon('ore', i, 33)}<span>${m.ore} <small>${pc(odds[i])}</small><b>${f(S.ore[i])}</b></span></div>` : `<div class="mine off">${icon('ore', i, 33)}<span>${i === S.mineOpen ? m.ore : '???'}<small>${i === S.mineOpen ? '능력 창에서 열기' : ''}</small></span></div>`)).join('')}</div></div><button class="btn gold" data-act="close">닫기</button>`);
  };
  const tree = createTree(G, D), forge = createForge(G, D, sfx, calm);
  const ACT = { info, vein: () => { const n = D.NODE[`vein${S.mineOpen}`]; if (!n) return info(); G.setTab('bless'); const at = !S.tree[n.from[0]] ? D.NODES.filter((q) => D.reachable(S, q) && D.NODE[n.from[0]].from.concat(n.from[0]).includes(q.id))[0] : null; tree.reveal((at ?? n).id); }, unlock: tree.unlock, zin: () => tree.zoom(1), zout: () => tree.zoom(-1), auto: () => { S.autoLoad = !S.autoLoad; }, give: () => { G.give(); craftTier = Math.min(craftTier, 6); }, offer: G.offer, build: G.build, pump: () => G.pump(), pour: () => G.pour(), tower: G.tower, setup: () => setup(), reset: () => setup(true), wipe: G.wipe, sound: () => { G.setSound(!S.sound); setup(); }, close: () => { $('#modal').hidden = true; } };
  const ACT1 = { load: (v) => G.loadFurnace(+v), tier: (v) => { craftTier = +v; }, craft: (v) => { G.startCraft(v, craftTier); $('#scroll').scrollTop = 0; }, mix: (v) => forge.mix(v), ask: (v) => { const [id, n] = v.split('/'); G.request(id, +(n ?? 1)); }, node: tree.pick, branch: tree.jump, tab: (v) => { G.setTab(v); } };
  document.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest?.('[data-act]'); if (!b || /** @type {any} */ (b).disabled) return; G.touch(); const [a, v] = b.dataset.act.split(':'); if (v !== undefined) ACT1[a]?.(v); else ACT[a]?.(); down = false; draw(true); });
  document.addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest?.('#panel')) down = true; }); for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => setTimeout(() => { down = false; }, 60));
  // 천벌은 저절로 떨어집니다. 조이스틱, WASD와 화살표로 조준점을 밀고, 마우스와 손끝으로는 바로 옮깁니다
  const F = G.field, view = $('#view'), stick = $('#stick'), knob = /** @type {HTMLElement} */ (stick.firstElementChild); let finger = /** @type {any} */ (null), thumb = /** @type {any} */ (null);
  const cell = (e) => { const b = view.getBoundingClientRect(), k = b.width / G.viewW; return [(e.clientX - b.left) / k + (240 - G.viewW) / 2 - 14, (e.clientY - b.top) / k - G.sky - 114]; }, inside = ([x, y]) => x > -6 && x < 218 && y > -6 && y < 118;
  const tilt = (e) => { const b = stick.getBoundingClientRect(), R = b.width / 2, x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R, l = Math.hypot(x, y), q = l > 1 ? 1 / l : 1, v = l < 0.12 ? 0 : 1; knob.style.transform = `translate(${x * q * R * 0.62}px, ${y * q * R * 0.62}px)`; F.push(x * q * v, y * q * v); };
  const rest = () => { thumb = null; knob.style.transform = ''; stick.classList.remove('on'); F.push(0, 0); };
  stick.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); G.touch(); thumb = e.pointerId; stick.classList.add('on'); tilt(e); });
  $('#stage').addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest('button')) return; G.touch(); if (S.tab !== 'mine') { G.tapStage(); return; } e.preventDefault(); const c = cell(e); if (!inside(c)) return; finger = e.pointerId; F.move(...c); });
  addEventListener('pointermove', (e) => { if (e.pointerId === thumb) { tilt(e); return; } if (S.tab !== 'mine' || !$('#modal').hidden) return; const c = cell(e); if (e.pointerId === finger || (e.pointerType === 'mouse' && inside(c))) F.move(...c); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { const id = /** @type {PointerEvent} */ (e).pointerId; if (id === finger) finger = null; if (id === thumb) rest(); });
  const DIR = { KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1] }, keys = new Set(), steer = () => { let x = 0, y = 0; for (const k of keys) { x += DIR[k][0]; y += DIR[k][1]; } const l = Math.hypot(x, y) || 1; F.push(x / l, y / l); };
  addEventListener('blur', () => { finger = null; keys.clear(); rest(); }); document.addEventListener('keyup', (e) => { if (keys.delete(e.code)) steer(); });
  if (matchMedia('(any-pointer: coarse)').matches) $('#app').classList.add('touch'); addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') $('#app').classList.add('touch'); }, true);
  document.addEventListener('keydown', (e) => { if (e.code === 'Escape' && !$('#modal').hidden) { $('#modal').hidden = true; return; } if (e.repeat || !$('#modal').hidden) return; if (S.tab === 'bless' && !/^Digit/.test(e.code)) return; const t = /** @type {HTMLElement} */ (e.target), ctl = t.closest?.('button'); if (DIR[e.code] && S.tab === 'mine' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); G.touch(); keys.add(e.code); steer(); return; } if ((e.code === 'Space' || e.code === 'Enter') && !ctl) { e.preventDefault(); G.touch(); if (S.tab !== 'mine') G.tapStage(); } else if (/^Digit[1-5]$/.test(e.code)) { ACT1.tab(TABS[+e.code[5] - 1][0]); draw(true); } });
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-act="tab:${k}" data-tab="${k}"><span>${n}</span><i></i></button>`).join('');
  const set = (sel, t) => { const e = $(sel); if (e.textContent !== t) e.textContent = t; }, html = (sel, t) => { const e = $(sel); if (e.dataset.h !== t) { e.dataset.h = t; e.innerHTML = t; } }, show = (sel, v) => { const e = $(sel); if (e.hidden === v) e.hidden = !v; };

  /** 다른 창의 아이콘을 한가할 때 하나씩 미리 만들어, 창을 처음 열 때 끊기지 않게 합니다 */
  const warm = (keys) => { if (keys.length) setTimeout(() => { PAGES[keys[0]](); warm(keys.slice(1)); }, 350); };
  function draw(force) {
    tree.draw(); const P = D.power(S), tab = S.tab, forging = tab === 'craft' && !!S.forging;
    html('#coins', `<span title="신성석">${icon('stone', 0, 22)}<em>신성석</em> <b>${f(S.stone)}</b></span>`);
    set('#power', f(P)); set('#stones', f(S.stone)); html('#h-stone', icon('stone', 0, 22));
    const m = G.B.mon, hu = S.hunt, bs = G.B.state; set('#where', G.B.climb && (G.B.away || bs === 'wait') ? `마왕의 탑 ${m.floor}층 · ${m.name}` : G.B.away || (bs === 'wait' && hu) ? `${D.REGIONS[m.region - 1].name} · ${m.name}${hu && hu.id !== 'demon' ? ` ${Math.min(hu.got, hu.want)}/${hu.want}` : ''}` : `${D.placeName(S)} · ${bs === 'home' ? (G.B.mood === 'train' ? '수련 중' : '쉬는 중') : bs === 'return' ? '귀환' : '출발'}`);
    set('#hint', G.advice());
    $('#app').classList.toggle('asking', forging && G.ui.forge.phase() === 'extra'); show('#a-forge', forging); show('#hint', !forging); show('#a-smelt', tab === 'smelt'); show('#a-gift', tab === 'craft' && !!S.gift);
    if (tab === 'mine') {
      const done = F.done, vein = D.NODE[`vein${S.mineOpen}`], rank = vein && !S.tree[vein.from[0]] ? D.NODE[vein.from[0]] : null; set('#d-hint', S.layer < 2 && S.ore[0] < 20 && S.mineOpen < 2 ? `천벌은 저절로 떨어집니다. ${$('#app').classList.contains('touch') ? '조이스틱' : '마우스나 WASD'}로 광맥을 겨누세요. 부서진 광석은 블랙홀이 삼킵니다.` : G.advice());
      set('#m-name', `지층 ${f(S.layer)}`); set('#m-side', F.ending ? '무너집니다!' : `붕괴까지 ${100 - Math.floor(done * 100)}%`); $('#m-bar').style.width = `${F.ending ? 100 : done * 100}%`;
      const can = vein && !rank && S.stone >= vein.cost; set('#l-name', vein ? vein.name : '모든 광맥을 열었습니다'); set('#l-side', !vein ? '' : rank ? `'${rank.name}' 다음에` : can ? '지금 열기' : `${$('#app').classList.contains('compact') ? '' : '신성석 '}${f(S.stone)}/${f(vein.cost)}`); $('#l-bar').style.width = `${vein ? (rank ? 0 : Math.min(100, S.stone / vein.cost * 100)) : 100}%`; $('.gauge.lv').classList.toggle('can', !!can);
      html('#d-ore', D.MINES.slice(0, S.mineOpen).map((m, i) => `<span title="${m.ore}">${icon('ore', i, 22)}${f(S.ore[i])}</span>`).reverse().join(''));
    }
    if (forging) { const J = S.forging; const ph = G.ui.forge.phase(); const up = ph === 'extra', fg = G.ui.forge, n = fg.shown; set('#f-name', D.fullName({ ...J, plus: n })); show('#f-ask', up);  show('#f-btn', !up); if (up) { const r = D.failRisk(n), pc = (v) => Math.round(v * 100), end = n >= D.RISK.length; html('#f-odds', end ? '<h3>더는 강화할 수 없습니다</h3>' : `<div><h3>강화할까요? +${n} → +${n + 1}</h3><p>전투력 보너스 +${pc(n * D.PLUS)}% → <span class="ok">+${pc((n + 1) * D.PLUS)}%</span></p></div><div class="rate"><b class="${r > 0.4 ? 'no' : 'ok'}">성공 ${100 - pc(r)}%</b><p class="${r ? 'no' : 'dim'}">${r ? `실패 ${pc(r)}% · 장비 파괴` : '실패하지 않습니다'}</p></div>`); for (const q of ['#f-yes', '#f-no']) /** @type {any} */ ($(q)).disabled = fg.busy || end; } set('#f-side', ph === 'shape' ? (J.heat < 0.3 ? '쇠가 식었습니다. 다시 달구세요' : `빛나는 곳을 두드리세요 ${J.hits.length}/${J.n}`) : ph === 'extra' ? '모양 완성!' : ph === 'mix' ? '아래에서 재료를 고르세요' : ph === 'quench' ? '하늘색 칸에서 담그세요' : ''); }
    if (tab === 'smelt') { const F = S.furnace, full = G.melted(); set('#s-name', F.n ? `${D.MINES[F.metal].ore} 주괴 ${F.n}개` : '용광로가 비었습니다'); set('#s-side', !F.n ? '아래에서 광석을 고르세요' : full ? '다 녹았습니다' : D.autoPump(S) ? '드워프가 풀무질하고 있습니다' : `풀무질 ${Math.ceil((1 - F.heat) * D.pumps(S) - 1e-6)}번 남음`); $('#heat').style.width = `${F.n ? F.heat * 100 : 0}%`; /** @type {any} */ ($('#b-pour')).disabled = !full; /** @type {any} */ ($('#b-pump')).disabled = !F.n || full; }
    if (tab === 'craft' && S.gift) { const g = S.gift, now = S.gear[g.slot], a = D.worth(S, g.slot, g), b = D.worth(S, g.slot, now); html('#a-gift', `<div class="row0">${icon(g.slot, g.tier, 55)}<div class="grow"><h3><i class="q${g.q}">${D.QUALITY[g.q].name}</i> ${D.fullName(g)}</h3>${g.mix ? `<p>${D.MIX[g.mix].desc}</p>` : ''}<p>전투력 ${f(a)} <span class="${a >= b ? 'ok' : 'no'}">${a >= b ? '+' : '-'}${f(Math.abs(a - b))}</span></p></div></div><div class="two"><button ${esc('give', false, 'gold')}>용사에게 하사</button><button ${esc('offer', false)}>녹이기 ${icon('stone', 0, 22)}+${f(D.meltValue(S, g))}</button></div>`); }
    // 알림 점: 지금 할 일이 있는 창
    const top = Math.min(6, S.mineOpen === 6 ? 6 : S.mineOpen - 1), dot = { mine: false, smelt: G.melted() || (!S.furnace.n && G.canLoad(S.mineOpen - 1) >= 2), craft: !!S.gift || !!S.forging || D.SLOTS.some((s) => { for (let t = top; t > (S.gear[s.id]?.tier ?? -1); t--) if ((t < 6 || s.id === 'sword') && G.canCraft(s.id, t)) return true; return false; }), hero: D.canBuild(S) || (P >= D.MON.demon.need && !S.won) || (G.B.free && !S.hunt && D.canClimb(S)), bless: D.NODES.some((x) => D.canUnlock(S, x)) };
    for (const [k] of TABS) { const b = $(`[data-tab=${k}]`); b.setAttribute('aria-pressed', String(k === tab)); b.classList.toggle('dot', !!dot[k]); }
    if (down && !force) return; const h = PAGES[tab](); if (h === last) return; last = h; const key = /** @type {HTMLElement} */ (document.activeElement)?.dataset?.key, p = $('#panel'); p.innerHTML = h; if (tab !== lastTab) { $('#scroll').scrollTop = 0; lastTab = tab; } if (key) /** @type {HTMLElement} */ (p.querySelector(`[data-key="${key}"]`))?.focus({ preventScroll: true });
  }
  // 바뀐 값만 씁니다
  const wrote = {}; const put = (sel, k, v) => { const id = sel + k; if (wrote[id] !== v) { wrote[id] = v; $(sel).style[k] = v; } };
  let sayT = 0, sayW = 0;
  function follow() { const c = $('#view'), k = c.offsetWidth / G.viewW, off = (240 - G.viewW) / 2, x = c.offsetLeft + (G.B.hero.x - off) * k, half = sayW / 2, X = Math.max(c.offsetLeft + half + 4, Math.min(c.offsetLeft + c.offsetWidth - half - 4, x)); $('#say').style.transform = `translate(${Math.round(X - half)}px, ${Math.round(Math.max(40, c.offsetTop + (50 + G.sky) * k))}px) translateY(-100%)`; $('#say').style.setProperty('--tail', `${Math.round(Math.max(10, Math.min(sayW - 10, half + x - X)))}px`); }
  function frame() {                                        // 게이지는 매 프레임, 나머지는 초당 7번쯤
    if (sayT > 0) { if (--sayT <= 0) $('#say').hidden = true; else follow(); }
    forge.frame(S.tab === 'craft' && !$('#a-forge').hidden); if (++acc % 9 === 0) draw(false); if (acc % 60 === 5) fit(); requestAnimationFrame(frame);
  }
  // 창마다 게임 화면에서 보여 줄 높이(도트): 채굴은 전부, 재련과 제작은 지하의 방, 용사는 지상
  const CROP = { smelt: [106, 194], craft: [106, 194], hero: [6, 104], bless: [6, 104] }, wide = () => innerWidth >= innerHeight;
  /** 창 이동줄을 뺀 넓이: 채굴 화면이 이만큼을 다 씁니다 */
  const room = () => { const a = $('#app'), t = $('#tabs'), h = a.clientHeight - parseFloat(getComputedStyle(a).paddingTop); return wide() ? [a.clientWidth - t.offsetWidth, h] : [a.clientWidth, h - t.offsetHeight]; };
  // 화면의 도트 하나가 기기 픽셀 몇 개인지 정수로 정하고, 글자판을 그림 안쪽에 맞춥니다
  const fit = () => {
    const a = $('#app'), st = $('#stage'), c = /** @type {HTMLCanvasElement} */ (view), d = devicePixelRatio || 1, mine = S.tab === 'mine', side = wide(); a.classList.toggle('mining', mine); a.classList.toggle('wide', side); $('#dock').hidden = !mine; $('#where').hidden = !mine && S.tab !== 'hero'; $('#side').hidden = mine || S.tab === 'bless'; G.refit?.();
    const [w, rh] = room(), full = G.viewH, y0 = mine ? 0 : CROP[S.tab][0] + G.sky, n = mine ? full : CROP[S.tab][1] + G.sky - y0, h = mine ? rh : rh * 0.34; if (w < 1 || h < 1) return;
    const m = Math.min(w * d / G.viewW, h * d / n), k = m >= 1 ? Math.floor(m) : 1, css = m >= 1 ? k / d : m / d, cw = G.viewW * css, ch = n * css; st.style.height = `${mine ? rh : Math.ceil(ch)}px`;
    if (c.width !== G.viewW || c.height !== full) { c.width = G.viewW; c.height = full; }   // 그리기는 원래 도트 크기로, 확대는 CSS(pixelated)가
    c.style.width = `${cw}px`; c.style.height = `${full * css}px`; const x = Math.round((w - cw) / 2 * d) / d, y = mine ? Math.round(Math.max(0, h - ch) / 2 * d) / d : 0; c.style.left = `${x}px`; c.style.top = `${y - y0 * css}px`; st.style.setProperty('--bx', `${x}px`); st.style.setProperty('--by', `${y}px`); st.style.setProperty('--sky', `${y + (96 + G.sky - y0) * css}px`);
    if (mine) { const low = h - y - (238 + G.sky) * css; a.style.setProperty('--gap', `${x}px`); a.classList.toggle('compact', !side && low < 96); }   // 파는 땅 아래에 남는 높이
  };
  new ResizeObserver(() => fit()).observe($('#app'));
  const ui = {
    fit, room, tree, forge,
    veil(v, sky) { const e = $('#veil'); e.classList.toggle('sky', !!sky); e.classList.toggle('on', v); },
    hush() { sayT = 0; $('#say').hidden = true; },
    /** 용사의 말풍선. 용사를 따라다닙니다 */
    say(text) { const e = $('#say'); e.textContent = text; e.hidden = false; sayT = 2.6 * 60; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); sayW = e.offsetWidth; follow(); },
    pop(text, x, y, cls = '') { const box = $('#pops'); if (box.children.length > 5) box.firstElementChild.remove(); for (const o of box.children) if (/** @type {any} */ (o).dataset.y === String(y)) o.remove(); const e = document.createElement('div'); e.className = `pop ${cls}`; e.dataset.y = String(y); e.textContent = text; e.style.top = `${y}%`; box.append(e); setTimeout(() => e.remove(), calm ? 1500 : 1300); void x; },
    modal(h) { $('#sheet').innerHTML = h; $('#modal').hidden = false; /** @type {HTMLElement} */ ($('#sheet').querySelector('button'))?.focus(); },
    ending() { ui.modal(`${face('demon')}<h1>마왕을 토벌했습니다</h1><p>당신이 벼린 장비를 두른 용사가 마왕의 뿔을 바쳤습니다. 세상에 여명이 찾아옵니다.</p><p class="log">${Math.floor(S.play / 60)}분 동안 몬스터 ${f(S.total)}마리를 토벌하고 장비 ${f(S.crafted)}개를 만들었습니다.</p><button class="btn gold" data-act="close">계속 다스리기</button>`); },
    /** 화면 위쪽의 알림: 빈 글이면 지웁니다. reload면 새로고침 단추를 답니다 */
    trouble(text, reload = false) {
      const d = $('#trouble'); d.textContent = text; d.hidden = !text; if (!text) return;
      const b = document.createElement('button'); b.textContent = reload ? '새로고침' : '닫기'; b.onclick = () => { if (reload) location.reload(); else d.hidden = true; }; d.append(b);
    },
    start() { $('#loading').hidden = true; fit(); draw(true); frame(); warm(Object.keys(PAGES)); tree.show(S.tab === 'bless'); if (S.refund) { const b = S.refund; delete S.refund; ui.modal(b.make ? `<h1>천벌 채굴</h1><p>이제 땅을 직접 내리쳐 광석을 캡니다. 천벌은 저절로 떨어지니, 조이스틱이나 마우스로 광맥을 겨누세요. 사라진 능력에 쓰신 신성석은 돌려드립니다.</p><p class="haul">${icon('stone', 0, 33)} 신성석 +${f(b.stone)}</p><button class="btn gold" data-act="close">받기</button>` : `<h1>${b.old ? '능력 나무가 열렸습니다' : '재화가 하나가 되었습니다'}</h1><p>${b.old ? '예전 강화가 능력 나무로 바뀌었습니다. 쓰셨던 재화와 신앙을' : '이제 능력은 모두 신성석으로 해금합니다. 가지고 계시던 신앙을'} 신성석으로 바꿔 드립니다.</p><p class="haul">${icon('stone', 0, 33)} 신성석 +${f(b.stone)}</p><button class="btn gold" data-act="close">받기</button>`); return; } const a = G.away; if (a) { G.away = null; ui.modal(`<h1>용사가 기다렸습니다</h1><p>자리를 비운 ${a.sec >= 3600 ? `${Math.floor(a.sec / 3600)}시간 ` : ''}${Math.floor(a.sec % 3600 / 60)}분 동안의 수확입니다.</p><p class="haul">${a.got.map(([id, n]) => `${icon(id, 0, 33)} ${D.MON[id].part} +${f(n)}<br>`).join('')}${a.ore.map(([i, n]) => `${icon('ore', i, 33)} ${D.MINES[i].ore} 광석 +${f(n)}<br>`).join('')}</p><button class="btn gold" data-act="close">받기</button>`); } },
  };
  return ui;
}
