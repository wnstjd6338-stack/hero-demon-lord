// 창: 채광 / 재련 / 제작 / 용사 / 축복. 규칙은 main.js의 G에 있고, 여기서는 보여 주고 누름을 전합니다.
import { icon, holyBar } from './icons.js';
import { createHeroFig } from './hero.js';
import { createMonster } from './actors.js';
import { createBarFx } from './barfx.js';
import { createForge } from './forge.js';
import { sfx } from './sfx.js';
import { createTree } from './tree.js';
import { boundsOf, paintRise } from './village-art.js';

const $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s));
export function createUi(G, D) {
  const S = G.S, f = D.fmt, TABS = [['mine', '채광'], ['smelt', '재련'], ['craft', '제작'], ['hero', '용사'], ['bless', '능력']];
  let craftTier = Math.min(S.mineOpen - 1, 5), down = false, last = '', lastTab = '', asked = false, acc = 0; const faces = new Map();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const face = (id) => { let u = faces.get(id); if (!u) { const m = createMonster(id); m.build({ act: 'idle', t: 0, x: 0, y: 0, face: 1, seed: 0.55, gone: 0, portrait: true }, 0, 0); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; m.fig.draw({ rect: (x, y, w, h) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + w); d = Math.max(d, y + h); } }, 0, 0); const s = Math.max(c - a, d - b), v = document.createElement('canvas'); v.width = v.height = s; const g = v.getContext('2d'); m.fig.draw({ rect: (x, y, w, h, col) => { g.fillStyle = `#${col.toString(16).padStart(6, '0')}`; g.fillRect(x - a + ((s - (c - a)) >> 1), y - b + (s - (d - b)), w, h); } }, 0, 0); u = v.toDataURL(); faces.set(id, u); } return `<img class="face" alt="" src="${u}">`; };
  /** 건물 그림 */
  const homes = new Map(), home = (id) => { let u = homes.get(id); if (!u) { const [a, y, c, d] = boundsOf(id), w = Math.min(c - a, 46), v = document.createElement('canvas'); v.width = w; v.height = d - y; const g = v.getContext('2d'), x0 = a + Math.round((c - a - w) / 2); paintRise({ rect: (x, z, i, j, k) => { g.fillStyle = `#${k.toString(16).padStart(6, '0')}`; g.fillRect(x - x0, z - y, i, j); } }, id, 1); homes.set(id, (u = `<span class="bld"><img src="${v.toDataURL()}" width="${w}" height="${d - y}" alt=""></span>`)); } return u; };
  /** 지금 장비를 입은 용사 */
  let bodyKey = '', bodyUrl = ''; const wearing = () => { const k = JSON.stringify(S.gear); if (k !== bodyKey) { bodyKey = k; const h = createHeroFig(S.gear), v = document.createElement('canvas'); v.width = 52; v.height = 46; const g = v.getContext('2d'); h.build({ act: 'idle', face: 1, t: 0, k: 0, x: 0, y: 0, dist: 0 }, 0.1, 0, 0); h.fig.draw({ rect: (x, y, w, hh, c) => { g.fillStyle = `#${c.toString(16).padStart(6, '0')}`; g.fillRect(x + 25, y + 44, w, hh); } }, 0, 0); bodyUrl = v.toDataURL(); } return `<img class="wearing" alt="장비를 입은 용사" width="156" height="138" src="${bodyUrl}">`; };
  const esc = (k, dis, cls = '') => `data-act="${k}" data-key="${k}" class="btn ${cls}"${dis ? ' disabled' : ''}`;
  const need = (kind, tier, name, have, n) => `<span class="need ${have >= n ? 'ok' : 'no'}">${icon(kind, tier, 22)}<span>${name} <b>${f(have)}/${n}</b></span></span>`;
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.ceil(t % 60) % 60).padStart(2, '0')}`;
  /** 네임드 한 줄: 부탁, 토벌 중, 다시 나타날 때까지 */
  const namedRow = (m) => { const P = D.power(S), ok = P >= m.need, wait = D.namedWait(S, m), n = S.named[m.id]?.n ?? 0, on = S.hunt?.id === m.id, q = S.asks.some((a) => a.id === m.id); return `<section class="row mon named ${on ? 'on' : ''}">${ok || n ? face(m.id) : `<span class="dark">${face(m.id)}</span>`}<div class="grow"><h3>${m.name}</h3><p>${icon('stone', 0, 22)}<b>${f(D.bounty(S, m))}</b>${n ? '' : ' <span class="ok">첫 토벌 2.5배</span>'}</p><p class="${ok ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div>${on || q ? `<span class="busy">${on ? '토벌 중' : '다음 차례'}</span>` : wait > 0 ? `<span class="busy">${clock(wait)} 뒤<br>다시 나타남</span>` : `<button ${esc(`ask:${m.id}`, false, ok ? 'gold' : '')}>부탁</button>`}</section>`; };
  /** 장비에 넣을 재료를 고르는 창 */
  const mixPage = () => { const list = D.MONSTERS.filter((m) => D.MIX[m.id] && ((S.parts[m.id] ?? 0) > 0 || D.power(S) >= m.need)).reverse(), have = (m) => S.parts[m.id] ?? 0; list.sort((a, b) => Number(have(b) >= D.MIX_COST) - Number(have(a) >= D.MIX_COST)); return `<h2>재료 넣기 <small>하나를 ${D.MIX_COST}개 넣어 효과를 붙입니다</small></h2>${list.map((m) => { const x = D.MIX[m.id], n = have(m), lack = D.MIX_COST - n, on = S.hunt?.id === m.id; return `<section class="row">${icon(m.id, 0, 33)}<div class="grow"><h3 style="color:#${x.color.toString(16).padStart(6, '0')}">${x.name}</h3><p>${x.desc}</p><p class="${lack > 0 ? 'no' : 'ok'}">${m.part} ${f(n)}/${D.MIX_COST}</p></div>${lack <= 0 ? `<button ${esc(`mix:${m.id}`, false, 'gold')}>넣기</button>` : on ? '<span class="busy">구하는 중</span>' : S.asks.some((a) => a.id === m.id) ? '<span class="busy">다음 차례</span>' : `<button ${esc(`ask:${m.id}/${lack}`, false, 'small')}>부탁</button>`}</section>`; }).join('')}`; };
  const mixTag = (g) => (g?.mix ? `<em class="mix" style="color:#${D.MIX[g.mix].color.toString(16).padStart(6, '0')}">${D.MIX[g.mix].name}</em>` : '');
  const PAGES = {
    mine() {
      const odds = D.oreNow(S), weak = D.MINES.findIndex((_, i) => i < S.mineOpen && D.pickPower(S) < D.oreGrip(S, i)), top = S.mlv >= D.MINE_MAX, need = D.mineXp(S.mlv), next = D.OPEN_AT[S.mineOpen];
      return `<section class="row mlv"><div class="grow"><h3>광산 레벨 ${S.mlv} <small>${top ? '최고 레벨' : `경험치 ${f(S.mxp)}/${f(need)}`}</small></h3><div class="xp"><i style="width:${top ? 100 : S.mxp / need * 100}%"></i></div><p>${weak > 0 ? `곡괭이 데미지 ${f(Math.ceil(D.oreGrip(S, weak)))}부터 ${D.MINES[weak].ore} 광석을 캘 수 있습니다` : next ? `레벨 ${next}부터 ${D.MINES[S.mineOpen].ore} 광석이 나옵니다` : top ? '가장 깊은 곳까지 내려왔습니다' : '레벨이 오를수록 오리하르콘이 더 자주 나옵니다'}</p></div></section>
      <section class="row">${icon('pick', Math.min(6, D.pickTier(S)), 33)}<div class="grow"><h3>곡괭이 데미지 ${f(D.pickPower(S))}</h3><p>피버타임 ${+D.feverTime(S).toFixed(1)}초, 데미지 ${+((2 + D.stats(S).perfect) * (1 + D.stats(S).fpow)).toFixed(1)}배</p></div><button ${esc('tab:bless', false, 'gold')}>능력</button></section>
      ${(() => { const p = D.power(S), m = D.NAMED.find((x) => x.id === S.hunt?.id) ?? D.bestNamed(S) ?? D.NAMED.find((x) => p < x.need); return m ? `<h2>네임드 토벌 <small>곡괭이를 키울 신성석을 많이 줍니다</small></h2>${namedRow(m)}` : ''; })()}
      <h2>나오는 광석 <small>광산 레벨에 따라 달라집니다</small></h2><div class="mines">${D.MINES.map((m, i) => (i < S.mineOpen ? `<div class="mine">${icon('ore', i, 33)}<span>${m.ore} <small>${Math.round(odds[i] * 100)}%</small><b>${f(S.ore[i])}</b></span></div>` : `<div class="mine off">${icon('ore', i, 33)}<span>레벨 ${D.OPEN_AT[i]}</span></div>`)).join('')}</div>`;
    },
    smelt() {
      const busy = S.furnace.n > 0;
      return `<h2>녹일 광석 <small>광석 2개로 주괴 1개, 한 번에 최대 ${D.furnaceCap(S)}개, 풀무질 ${D.pumps(S)}번</small></h2>${D.MINES.slice(0, S.mineOpen).map((m, i) => { const n = G.canLoad(i); return `<section class="row">${icon('ingot', i, 33)}<div class="grow"><h3>${m.ore} 주괴 ${f(S.ingot[i])}</h3><p>광석 ${f(S.ore[i])}</p></div><button ${esc(`load:${i}`, busy || n < 1)}>${n ? `${n}개 녹이기` : '광석 부족'}</button></section>`; }).reverse().join('')}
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
      ${(() => { const n = S.tower + 1, end = S.tower >= D.TOWER_TOP, need = D.floorNeed(n), on = !!G.B.climb; return `<section class="row mlv ${on ? 'on' : ''}"><div class="grow"><h3>마왕의 탑 <small>${S.tower}/${D.TOWER_TOP}층</small></h3><div class="xp tw"><i style="width:${S.tower}%"></i></div><p>${end ? '꼭대기까지 올랐습니다' : `${n}층 필요 전투력 <b class="${P >= need ? 'ok' : 'no'}">${f(need)}</b> · 보상 ${icon('stone', 0, 22)}${f(D.floorStone(S, n))}`}</p><p>${end ? '' : on ? '오르고 있습니다' : P >= need ? '곧 탑으로 떠납니다' : '전투력이 모이면 용사가 스스로 다시 오릅니다'}</p></div></section>`; })()}
      ${(() => { const o = D.nextBuilding(S), n = D.people(S), m = o && D.MINES[o.metal].ore; return `<h2>마을 재건 <small>주민 ${n}명 · ${S.built}/${D.BUILDINGS.length}채</small></h2>${o ? `<section class="row">${n >= o.people ? home(o.id) : `<span class="dark">${home(o.id)}</span>`}<div class="grow"><h3>${o.name}</h3><p>${o.desc}</p><p><span class="${n >= o.people ? 'ok' : 'no'}">주민 ${n}/${o.people}</span> · <span class="${S.ingot[o.metal] >= o.ingot ? 'ok' : 'no'}">${m} 주괴 ${f(S.ingot[o.metal])}/${o.ingot}</span></p></div><button ${esc('build', !D.canBuild(S), 'gold')}>짓기</button></section>` : ''}${S.built ? `<div class="town">${D.BUILDINGS.slice(0, S.built).reverse().map((x) => `<div>${home(x.id)}<span>${x.name}<small>${x.desc}</small></span></div>`).join('')}</div>` : `<p class="log">용사가 탑에서 구한 사람들이 야영지에 모여 마을을 짓습니다.</p>`}`; })()}
      ${(() => { const m = D.MON.demon, on = S.hunt?.id === 'demon' || S.asks.some((a) => a.id === 'demon'); return `<section class="row mon ${on ? 'on' : ''}">${P >= m.need ? face('demon') : `<span class="dark">${face('demon')}</span>`}<div class="grow"><h3>마왕 토벌</h3><p class="${P >= m.need ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div><button ${esc('ask:demon', on, 'red')}>${on ? '토벌 중' : '부탁'}</button></section>`; })()}
      <h2>네임드 토벌 <small>잡고 3분 뒤 다시 나타납니다</small></h2>${D.NAMED.filter((m, i) => !i || S.named[m.id] || P >= D.NAMED[i - 1].need).reverse().map(namedRow).join('')}
      <h2>몬스터 도감 <small>재료는 제작 창에서 부탁합니다</small></h2>${D.MONSTERS.filter((m) => m.side !== 'boss' && (m.region <= S.mineOpen + 1 || P >= m.need)).map((m) => { const ok = P >= m.need; return `<section class="row mon ${S.hunt?.id === m.id ? 'on' : ''}">${ok || S.kills[m.id] ? face(m.id) : `<span class="dark">${face(m.id)}</span>`}<div class="grow"><h3>${m.name} <small>${D.REGIONS[m.region - 1].name}</small></h3><p>${icon(m.id, 0, 22)}${m.part} ${f(S.parts[m.id] ?? 0)}</p><p class="${ok ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div></section>`; }).join('')}
      <h2>기록</h2><p class="log">토벌 ${f(S.total)}마리 · 제작 ${f(S.crafted)}개 · 함께한 시간 ${Math.floor(S.play / 60)}분</p>${asked ? `<section class="row"><div class="grow"><h3>처음부터 다시 할까요?</h3><p>지금까지의 기록이 모두 지워집니다.</p></div><button ${esc('keep', false)}>취소</button><button ${esc('wipe', false, 'red')}>모두 지우기</button></section>` : `<button ${esc('reset', false, 'small')}>처음부터 다시 하기</button>`}`;
    },
    bless: () => '',
  };
  const tree = createTree(G, D), bar = createBarFx(calm), forge = createForge(G, D, sfx, calm);
  const ACT = { unlock: tree.unlock, zin: () => tree.zoom(1), zout: () => tree.zoom(-1), auto: () => { S.autoLoad = !S.autoLoad; }, give: () => { G.give(); craftTier = Math.min(craftTier, 6); }, offer: G.offer, build: G.build, pump: () => G.pump(), pour: () => G.pour(), reset: () => { asked = true; }, keep: () => { asked = false; }, wipe: G.wipe, sound: () => G.setSound(!S.sound), close: () => { $('#modal').hidden = true; } };
  const ACT1 = { load: (v) => G.loadFurnace(+v), tier: (v) => { craftTier = +v; }, craft: (v) => { G.startCraft(v, craftTier); $('#scroll').scrollTop = 0; }, mix: (v) => forge.mix(v), ask: (v) => { const [id, n] = v.split('/'); G.request(id, +(n ?? 1)); }, node: tree.pick, branch: tree.jump, tab: (v) => { G.setTab(v); asked = false; } };
  document.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest?.('[data-act]'); if (!b || /** @type {any} */ (b).disabled) return; G.touch(); const [a, v] = b.dataset.act.split(':'); if (v !== undefined) ACT1[a]?.(v); else ACT[a]?.(); down = false; draw(true); });
  document.addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest?.('#panel')) down = true; }); for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => setTimeout(() => { down = false; }, 60));
  const hitGauge = (e) => { e.preventDefault(); G.touch(); flash(G.strike()); };
  for (const [k, v] of Object.entries(holyBar())) $('#gauge').style.setProperty(`--${k}`, v);
  $('#gauge').addEventListener('pointerdown', hitGauge);
  $('#stage').addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest('button')) return; G.touch(); G.tapStage(); });
  document.addEventListener('keydown', (e) => { if (e.repeat || !$('#modal').hidden) return; if (S.tab === 'bless' && !/^Digit/.test(e.code)) return; const t = /** @type {HTMLElement} */ (e.target), ctl = t.closest?.('button') && t.id !== 'gauge'; if ((e.code === 'Space' || e.code === 'Enter') && !ctl) { e.preventDefault(); G.touch(); G.tapStage(); } else if (/^Digit[1-5]$/.test(e.code)) { ACT1.tab(TABS[+e.code[5] - 1][0]); draw(true); } });
  $('#gauge').addEventListener('click', (e) => e.preventDefault());
  let fl = 0; function flash(k) { if (!k) return; const g = $('#gauge'); g.dataset.hit = k; clearTimeout(fl); fl = setTimeout(() => { delete g.dataset.hit; }, 150); }
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-act="tab:${k}" data-tab="${k}"><span>${n}</span><i></i></button>`).join('');
  const set = (sel, t) => { const e = $(sel); if (e.textContent !== t) e.textContent = t; }, html = (sel, t) => { const e = $(sel); if (e.dataset.h !== t) { e.dataset.h = t; e.innerHTML = t; } }, show = (sel, v) => { const e = $(sel); if (e.hidden === v) e.hidden = !v; };

  /** 다른 창의 아이콘을 한가할 때 하나씩 미리 만들어, 창을 처음 열 때 끊기지 않게 합니다 */
  const warm = (keys) => { if (keys.length) setTimeout(() => { PAGES[keys[0]](); warm(keys.slice(1)); }, 350); };
  function draw(force) {
    tree.draw(); const P = D.power(S), tab = S.tab, forging = tab === 'craft' && !!S.forging;
    html('#coins', `<span title="신성석">${icon('stone', 0, 22)}<em>신성석</em> <b>${f(S.stone)}</b></span>`);
    set('#power', f(P));
    const m = G.B.mon, hu = S.hunt, bs = G.B.state; set('#where', G.B.climb && (G.B.away || bs === 'wait') ? `마왕의 탑 ${m.floor}층 · ${m.name}` : G.B.away || (bs === 'wait' && hu) ? `${D.REGIONS[m.region - 1].name} · ${m.name}${hu && !D.isBig(hu.id) ? ` ${Math.min(hu.got, hu.want)}/${hu.want}` : ''}` : `${D.placeName(S)} · ${bs === 'home' ? (G.B.mood === 'train' ? '수련 중' : '쉬는 중') : bs === 'return' ? '귀환' : '출발'}`);
    set('#snd', S.sound ? '소리 켬' : '소리 끔'); $('#snd').setAttribute('aria-pressed', String(S.sound)); set('#hint', G.advice());
    $('#app').classList.toggle('asking', forging && G.ui.forge.phase() === 'extra'); show('#a-gauge', tab === 'mine'); show('#a-forge', forging); show('#hint', !forging); show('#a-smelt', tab === 'smelt'); show('#a-gift', tab === 'craft' && !!S.gift);
    if (tab === 'mine') { const R = G.rock, fe = G.gauge.fever > 0; set('#g-name', `${R.gold ? '황금 ' : ''}${D.MINES[S.mine].ore} 광석 체력 ${f(Math.max(0, Math.ceil(R.hp)))}/${f(R.max)}`); set('#g-side', fe ? '마구 누르세요!' : '붉은 곳에서 누르세요'); $('#g-side').classList.toggle('hot', fe); }
    else if (forging) { const J = S.forging; const ph = G.ui.forge.phase(); const up = ph === 'extra', fg = G.ui.forge, n = fg.shown; set('#f-name', D.fullName({ ...J, plus: n })); show('#f-ask', up);  show('#f-btn', !up); if (up) { const r = D.failRisk(n), pc = (v) => Math.round(v * 100), end = n >= D.RISK.length; html('#f-odds', end ? '<h3>더는 강화할 수 없습니다</h3>' : `<div><h3>강화할까요? +${n} → +${n + 1}</h3><p>전투력 보너스 +${pc(n * D.PLUS)}% → <span class="ok">+${pc((n + 1) * D.PLUS)}%</span></p></div><div class="rate"><b class="${r > 0.4 ? 'no' : 'ok'}">성공 ${100 - pc(r)}%</b><p class="${r ? 'no' : 'dim'}">${r ? `실패 ${pc(r)}% · 장비 파괴` : '실패하지 않습니다'}</p></div>`); for (const q of ['#f-yes', '#f-no']) /** @type {any} */ ($(q)).disabled = fg.busy || end; } set('#f-side', ph === 'shape' ? (J.heat < 0.3 ? '쇠가 식었습니다. 다시 달구세요' : `빛나는 곳을 두드리세요 ${J.hits.length}/${J.n}`) : ph === 'extra' ? '모양 완성!' : ph === 'mix' ? '아래에서 재료를 고르세요' : ph === 'quench' ? '하늘색 칸에서 담그세요' : ''); }
    if (tab === 'smelt') { const F = S.furnace, full = G.melted(); set('#s-name', F.n ? `${D.MINES[F.metal].ore} 주괴 ${F.n}개` : '용광로가 비었습니다'); set('#s-side', !F.n ? '아래에서 광석을 고르세요' : full ? '다 녹았습니다' : D.autoPump(S) ? '정령이 풀무질하고 있습니다' : `풀무질 ${Math.ceil((1 - F.heat) * D.pumps(S) - 1e-6)}번 남음`); $('#heat').style.width = `${F.n ? F.heat * 100 : 0}%`; /** @type {any} */ ($('#b-pour')).disabled = !full; /** @type {any} */ ($('#b-pump')).disabled = !F.n || full; }
    if (tab === 'craft' && S.gift) { const g = S.gift, now = S.gear[g.slot], a = D.worth(S, g.slot, g), b = D.worth(S, g.slot, now); html('#a-gift', `<div class="row0">${icon(g.slot, g.tier, 55)}<div class="grow"><h3><i class="q${g.q}">${D.QUALITY[g.q].name}</i> ${D.fullName(g)}</h3>${g.mix ? `<p>${D.MIX[g.mix].desc}</p>` : ''}<p>전투력 ${f(a)} <span class="${a >= b ? 'ok' : 'no'}">${a >= b ? '+' : '-'}${f(Math.abs(a - b))}</span></p></div></div><div class="two"><button ${esc('give', false, 'gold')}>용사에게 하사</button><button ${esc('offer', false)}>녹이기 ${icon('stone', 0, 22)}+${f(D.meltValue(S, g))}</button></div>`); }
    // 알림 점: 지금 할 일이 있는 창
    const top = Math.min(6, S.mineOpen === 6 ? 6 : S.mineOpen - 1), dot = { mine: false, smelt: G.melted() || (!S.furnace.n && G.canLoad(S.mineOpen - 1) >= 2), craft: !!S.gift || !!S.forging || D.SLOTS.some((s) => { for (let t = top; t > (S.gear[s.id]?.tier ?? -1); t--) if ((t < 6 || s.id === 'sword') && G.canCraft(s.id, t)) return true; return false; }), hero: D.canBuild(S) || (P >= D.MON.demon.need && !S.won) || (!S.hunt && !!D.bestNamed(S)), bless: D.NODES.some((x) => D.canUnlock(S, x)) };
    for (const [k] of TABS) { const b = $(`[data-tab=${k}]`); b.setAttribute('aria-pressed', String(k === tab)); b.classList.toggle('dot', !!dot[k]); }
    if (down && !force) return; const h = PAGES[tab](); if (h === last) return; last = h; const key = /** @type {HTMLElement} */ (document.activeElement)?.dataset?.key, p = $('#panel'); p.innerHTML = h; if (tab !== lastTab) { $('#scroll').scrollTop = 0; lastTab = tab; } if (key) /** @type {HTMLElement} */ (p.querySelector(`[data-key="${key}"]`))?.focus({ preventScroll: true });
  }
  // 막대: 바뀐 값만 쓰고, 세로줄은 자리 계산이 필요 없는 transform으로 옮깁니다
  const wrote = {}; const put = (sel, k, v) => { const id = sel + k; if (wrote[id] !== v) { wrote[id] = v; $(sel).style[k] = v; } }; let barW = 0, barL = 0;
  let sayT = 0, sayW = 0;
  function follow() { const c = $('#view'), k = c.offsetWidth / G.viewW, off = (240 - G.viewW) / 2, x = c.offsetLeft + (G.B.hero.x - off) * k, half = sayW / 2, X = Math.max(c.offsetLeft + half + 4, Math.min(c.offsetLeft + c.offsetWidth - half - 4, x)); $('#say').style.transform = `translate(${Math.round(X - half)}px, ${Math.round(c.offsetTop + 50 * k)}px) translateY(-100%)`; $('#say').style.setProperty('--tail', `${Math.round(Math.max(10, Math.min(sayW - 10, half + x - X)))}px`); }
  function frame() {                                        // 막대는 매 프레임, 나머지는 초당 7번쯤
    if (S.tab === 'mine') { const g = G.gauge, c = g.red, half = g.half, core = half * 0.36; put('#red', 'left', `${(c - half) * 100}%`); put('#red', 'width', `${half * 200}%`); put('#core', 'left', `${(c - core) * 100}%`); put('#core', 'width', `${core * 200}%`); const len = D.barLen(S); if (len !== barL) { barL = len; barW = 0; $('#bar').style.width = `calc((100% - 84px) * ${len} + 24px)`; } if (!barW || acc % 30 === 0) barW = $('#track').clientWidth; put('#line', 'transform', `translateX(${(g.pos * barW).toFixed(1)}px)`); { const fe = g.fever > 0; if (wrote.fever !== fe) { wrote.fever = fe; $('#a-gauge').classList.toggle('fever', fe); } put('#fvbar', 'transform', `scaleX(${(fe ? g.fever / g.full : S.fever).toFixed(3)})`); const tx = fe ? `피버타임 ${g.fever.toFixed(1)}초` : `피버 ${Math.floor(S.fever * 100)}%`; if (wrote.fvt !== tx) { wrote.fvt = tx; $('#fvtext').textContent = tx; } } put('#rockhp', 'width', `${Math.max(0, G.rock.hp / G.rock.max) * 100}%`); }
    if (sayT > 0) { if (--sayT <= 0) $('#say').hidden = true; else follow(); }
    bar.frame(); forge.frame(S.tab === 'craft' && !$('#a-forge').hidden); if (++acc % 9 === 0) draw(false); if (acc % 60 === 5) fit(); requestAnimationFrame(frame);
  }
  // 화면의 도트 하나가 기기 픽셀 몇 개인지 정수로 정하고, 글자판을 그림 안쪽에 맞춥니다
  const fit = () => {
    const st = $('#stage'), c = /** @type {HTMLCanvasElement} */ ($('#view')), d = devicePixelRatio || 1, w = st.clientWidth, h = st.clientHeight; if (!w || !h) return;
    const m = Math.min(w * d / G.viewW, h * d / 200), k = m >= 1 ? Math.floor(m) : 1, css = m >= 1 ? k / d : m / d, cw = G.viewW * css, ch = 200 * css;
    if (c.width !== G.viewW || c.height !== 200) { c.width = G.viewW; c.height = 200; }   // 그리기는 원래 도트 크기로, 확대는 CSS(pixelated)가
    c.style.width = `${cw}px`; c.style.height = `${ch}px`; const x = Math.round((w - cw) / 2 * d) / d, y = Math.round((h - ch) / 2 * d) / d; c.style.left = `${x}px`; c.style.top = `${y}px`; st.style.setProperty('--bx', `${x}px`); st.style.setProperty('--by', `${y}px`);
  };
  new ResizeObserver(() => fit()).observe($('#stage'));
  const ui = {
    fit, tree, bar, forge,
    flash, veil(v, sky) { const e = $('#veil'); e.classList.toggle('sky', !!sky); e.classList.toggle('on', v); },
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
    start() { $('#loading').hidden = true; fit(); draw(true); frame(); warm(Object.keys(PAGES)); tree.show(S.tab === 'bless'); if (S.refund) { const b = S.refund; delete S.refund; ui.modal(`<h1>${b.old ? '능력 나무가 열렸습니다' : '재화가 하나가 되었습니다'}</h1><p>${b.old ? '예전 강화가 능력 나무로 바뀌었습니다. 쓰셨던 재화와 신앙을' : '이제 능력은 모두 신성석으로 해금합니다. 가지고 계시던 신앙을'} 신성석으로 바꿔 드립니다.</p><p class="haul">${icon('stone', 0, 33)} 신성석 +${f(b.stone)}</p><button class="btn gold" data-act="close">받기</button>`); return; } const a = G.away; if (a) { G.away = null; ui.modal(`<h1>용사가 기다렸습니다</h1><p>자리를 비운 ${a.sec >= 3600 ? `${Math.floor(a.sec / 3600)}시간 ` : ''}${Math.floor(a.sec % 3600 / 60)}분 동안의 수확입니다.</p><p class="haul">${a.got.map(([id, n]) => `${icon(id, 0, 33)} ${D.MON[id].part} +${f(n)}<br>`).join('')}${a.ore.map(([i, n]) => `${icon('ore', i, 33)} ${D.MINES[i].ore} 광석 +${f(n)}<br>`).join('')}${a.lv ? `광산 레벨 ${S.mlv} 달성` : ''}</p><button class="btn gold" data-act="close">받기</button>`); } },
  };
  return ui;
}
