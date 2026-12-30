// 창: 채굴 / 대장간 / 용사 / 능력. 규칙은 main.js의 G에 있고, 여기서는 보여 주고 누름을 전합니다.
import { icon } from './icons.js';
import { createHeroFig } from './hero.js';
import { createMonster } from './actors.js';
import { createTree } from './tree.js';
import { picOf } from './village-art.js';

const $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s));
export function createUi(G, D) {
  const S = G.S, f = D.fmt, TABS = [['mine', '채굴'], ['forge', '대장간'], ['hero', '용사'], ['bless', '능력']];
  let rolled = /** @type {any} */ (null), down = false, last = '', lastTab = '', acc = 0; const faces = new Map();
  const FY = 214, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const face = (id) => { let u = faces.get(id); if (!u) { const m = createMonster(id); m.build({ act: 'idle', t: 0, x: 0, y: 0, face: 1, seed: 0.55, gone: 0, portrait: true }, 0, 0); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; m.fig.draw({ rect: (x, y, w, h) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + w); d = Math.max(d, y + h); } }, 0, 0); const s = Math.max(c - a, d - b), v = document.createElement('canvas'); v.width = v.height = s; const g = v.getContext('2d'); m.fig.draw({ rect: (x, y, w, h, col) => { g.fillStyle = `#${col.toString(16).padStart(6, '0')}`; g.fillRect(x - a + ((s - (c - a)) >> 1), y - b + (s - (d - b)), w, h); } }, 0, 0); u = v.toDataURL(); faces.set(id, u); } return `<img class="face" alt="" src="${u}">`; };
  /** 건물 그림 */
  const setup = (sure = false) => ui.modal(sure ? `<h1>처음부터 다시 할까요?</h1><p>장비, 능력, 광맥, 탑, 마을까지 지금까지의 기록이 모두 지워집니다. 되돌릴 수 없습니다.</p><div class="two"><button ${esc('setup', false)}>취소</button><button ${esc('wipe', false, 'red')}>모두 지우기</button></div>` : `<h1>설정</h1><div class="opts"><div><span>소리</span><button ${esc('sound', false, S.sound ? 'gold' : '')} aria-pressed="${S.sound}">${S.sound ? '켬' : '끔'}</button></div><div><span>게임 초기화<small>모든 기록을 지우고 처음부터</small></span><button ${esc('reset', false, 'red')}>초기화</button></div></div><button ${esc('close', false)}>닫기</button>`);
  const homes = new Map(), home = (id) => { let u = homes.get(id); if (!u) { const { w, h, paint } = picOf(id), d = devicePixelRatio || 1, m = Math.max(1, Math.floor(60 * d / Math.max(w, h))) / d, v = document.createElement('canvas'); v.width = w; v.height = h; const g = v.getContext('2d'); paint({ rect: (x, z, i, j, k) => { g.fillStyle = `#${k.toString(16).padStart(6, '0')}`; g.fillRect(x, z, i, j); } }); homes.set(id, (u = `<span class="bld"><img src="${v.toDataURL()}" width="${w * m}" height="${h * m}" alt=""></span>`)); } return u; };
  /** 지금 장비를 입은 용사 */
  let bodyKey = '', bodyUrl = ''; const wearing = () => { const k = JSON.stringify(S.gear); if (k !== bodyKey) { bodyKey = k; const h = createHeroFig(S.gear), v = document.createElement('canvas'); v.width = 52; v.height = 46; const g = v.getContext('2d'); h.build({ act: 'idle', face: 1, t: 0, k: 0, x: 0, y: 0, dist: 0 }, 0.1, 0, 0); h.fig.draw({ rect: (x, y, w, hh, c) => { g.fillStyle = `#${c.toString(16).padStart(6, '0')}`; g.fillRect(x + 25, y + 44, w, hh); } }, 0, 0); bodyUrl = v.toDataURL(); } return `<img class="wearing" alt="장비를 입은 용사" width="156" height="138" src="${bodyUrl}">`; };
  const esc = (k, dis, cls = '') => `data-act="${k}" data-key="${k}" class="btn ${cls}"${dis ? ' disabled' : ''}`;
  const need = (kind, tier, name, have, n) => `<span class="need ${have >= n ? 'ok' : 'no'}">${icon(kind, tier, 22)}<span>${name} <b>${f(have)}/${n}</b></span></span>`;
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.ceil(t % 60) % 60).padStart(2, '0')}`;
  const mixTag = (g) => (g?.mix ? `<em class="mix" style="color:#${D.MIX[g.mix].color.toString(16).padStart(6, '0')}">${D.MIX[g.mix].name}</em>` : '');
  const PAGES = {
    mine: () => '',
    forge() {
      const p = S.forging || S.gift ? null : D.plan(S), top = Math.max(...S.wheel), mean = D.wheelMean(S);
      const next = p ? (() => { const r = D.recipe(S, p.slot, p.tier); return `<section class="item"><div class="row0">${icon(p.slot, p.tier, 44)}<div class="grow"><h3>다음: ${D.itemName(p.slot, p.tier)}${p.again ? ' <small>더 좋게 다시</small>' : ''}</h3><div class="needs">${need('ingot', r.metal, '주괴', S.ingot[r.metal], r.ingot)}${Object.entries(r.parts).map(([k, n]) => { const m = D.monOf(Math.min(p.tier, 6), k); return need(m.id, 0, m.part, S.parts[m.id] ?? 0, n); }).join('')}</div></div></div></section>`; })() : '';
      return `${next}<h2>광물 룰렛 <small>평균 x${mean.toFixed(2)}</small></h2><section class="item"><div class="row0">${icon('dice', 0, 33)}<div class="grow"><h3>주사위 ${f(S.dice)}개</h3><p>칸을 누르면 하나를 써서 1~5배로 다시 굴립니다. 지금보다 높을 때만 바뀝니다.</p></div><button ${esc('rollLow', !S.dice || Math.min(...S.wheel) >= D.TOP_MUL, 'gold')}>낮은 칸<br>굴리기</button></div><div class="slots">${S.wheel.map((v, i) => `<button data-act="roll:${i}" data-key="roll:${i}" class="m${String(v).replace('.', '_')}${rolled?.i === i ? (rolled.up ? ' up' : ' miss') : ''}"${S.dice && v < D.TOP_MUL ? '' : ' disabled'} aria-label="${i + 1}번 칸 ${v}배">x${v}${rolled?.i === i && !rolled.up ? `<small>x${rolled.v}</small>` : ''}</button>`).join('')}</div>${S.dice || top >= 3 ? '' : '<p class="log">용사가 새 장비를 받아 갈 때마다 주사위를 얻습니다.</p>'}</section>
      <h2>창고 <small>광석 ${D.ORE_PER_INGOT}개로 주괴 1개</small></h2><div class="mines">${D.MINES.slice(0, S.mineOpen).map((m, i) => `<div class="mine">${icon('ingot', i, 33)}<span>${m.ore}<b>${f(S.ingot[i])}</b><small class="dim">광석 ${f(S.ore[i])}</small></span></div>`).reverse().join('')}</div>`;
    },
    hero() {
      const P = D.power(S);
      return `<section class="dress">${wearing()}<div class="gear">${D.SLOTS.map((s) => { const g = S.gear[s.id]; return `<div class="slot">${g ? icon(s.id, g.tier, 44) : `<span class="empty">${icon(s.id, -1, 44)}</span>`}${mixTag(g)}<span>${g ? D.itemName(s.id, g.tier) : `${s.name} 없음`}</span>${g ? `<i class="q${g.q}">${D.QUALITY[g.q].name}${g.plus ? ` +${g.plus}` : ''}</i>` : ''}</div>`; }).join('')}</div></section>
      ${(() => { const n = S.tower + 1, end = S.tower >= D.TOWER_TOP, need = D.floorNeed(n), on = !!G.B.climb, st = G.towerState(); return `<section class="row mlv ${on ? 'on' : ''}"><div class="grow"><h3>마왕의 탑 <small>${S.tower}/${D.TOWER_TOP}층</small></h3><div class="xp tw"><i style="width:${S.tower}%"></i></div><p>${end ? '꼭대기까지 올랐습니다' : `${n}층 필요 전투력 <b class="${P >= need ? 'ok' : 'no'}">${f(need)}</b> · 보상 ${icon('stone', 0, 22)}${f(D.floorStone(S, n))}`}</p>${end ? '' : `<p>${on ? '오르고 있습니다' : P >= need ? '지금 들어가면 오를 수 있습니다' : '더 강한 장비가 필요합니다'}</p>`}</div>${end ? '' : `<button ${esc('tower', st === 'down', st === 'idle' ? 'gold' : '')}>${{ idle: '입장', wait: '취소', up: '내려오기', down: '내려오는 중' }[st]}</button>`}</section>`; })()}
      ${(() => { const o = D.nextBuilding(S), n = D.people(S), m = o && D.MINES[o.metal].ore; return `<h2>마을 재건 <small>주민 ${n}명 · ${S.built}/${D.BUILDINGS.length}채</small></h2>${o ? `<section class="row">${n >= o.people ? home(o.id) : `<span class="dark">${home(o.id)}</span>`}<div class="grow"><h3>${o.name}</h3><p>${o.desc}</p><p><span class="${n >= o.people ? 'ok' : 'no'}">주민 ${n}/${o.people}</span> · <span class="${S.ingot[o.metal] >= o.ingot ? 'ok' : 'no'}">${m} 주괴 ${f(S.ingot[o.metal])}/${o.ingot}</span></p></div><button ${esc('build', !D.canBuild(S), 'gold')}>짓기</button></section>` : ''}${S.built ? `<div class="town">${D.BUILDINGS.slice(0, S.built).reverse().map((x) => `<div>${home(x.id)}<span>${x.name}<small>${x.desc}</small></span></div>`).join('')}</div>` : `<p class="log">용사가 탑에서 구한 사람들이 야영지에 모여 마을을 짓습니다.</p>`}`; })()}
      ${(() => { const m = D.MON.demon, on = S.hunt?.id === 'demon' || S.asks.some((a) => a.id === 'demon'); return `<section class="row mon ${on ? 'on' : ''}">${P >= m.need ? face('demon') : `<span class="dark">${face('demon')}</span>`}<div class="grow"><h3>마왕 토벌</h3><p class="${P >= m.need ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div><button ${esc('ask:demon', on, 'red')}>${on ? '토벌 중' : '부탁'}</button></section>`; })()}
      <h2>몬스터 도감 <small>재료는 대장장이가 부탁하면 용사가 구해 옵니다</small></h2>${D.MONSTERS.filter((m) => m.side !== 'boss' && (m.region <= S.mineOpen + 1 || P >= m.need)).map((m) => { const ok = P >= m.need; return `<section class="row mon ${S.hunt?.id === m.id ? 'on' : ''}">${ok || S.kills[m.id] ? face(m.id) : `<span class="dark">${face(m.id)}</span>`}<div class="grow"><h3>${m.name} <small>${D.REGIONS[m.region - 1].name}</small></h3><p>${icon(m.id, 0, 22)}${m.part} ${f(S.parts[m.id] ?? 0)}</p><p class="${ok ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div></section>`; }).join('')}
      <h2>기록</h2><p class="log">토벌 ${f(S.total)}마리 · 제작 ${f(S.crafted)}개 · 함께한 시간 ${Math.floor(S.play / 60)}분</p>`;
    },
    bless: () => '',
  };
  /** 채굴 상세 */
  const info = () => {
      const odds = D.oreOdds(S.mineOpen), pc = (v) => { const n = v * 100; return n > 0 && n < 1 ? '1% 미만' : `${Math.round(n)}%`; }, rank = D.rankOf(S), st = D.stats(S), new_ = D.MINES[S.mineOpen - 1].ore, hit = (k) => { const n = D.hitsOf(S, k); return `<b class="${n < 3 ? 'ok' : n > 9 ? 'no' : ''}">${n > 999 ? '999+' : n}번</b>`; };
    ui.modal(`<div class="left"><section class="row">${icon(st.bolt ? 'bolt' : 'burst', 0, 33)}<div class="grow"><h3>${D.RANKS[Math.min(7, rank)]}의 천벌 <small>위력 ${f(D.divinity(S))}</small></h3><p>흙 ${hit(1)} · 돌 ${hit(2)} · ${new_} ${hit(2 + S.mineOpen)}</p>${st.dwarf ? `<p>드워프 ${D.dwarfCount(S)}명이 함께 팝니다</p>` : ''}</div></section>
      <section class="row"><div class="grow"><h3>블랙홀 ${D.holeLevel(S) + 1}단계 <small>광석과 신성석 +${D.holeLevel(S) * 10}%</small></h3><p>${D.HOLE_AT[D.holeLevel(S)] ? `지층 ${D.HOLE_AT[D.holeLevel(S)]}개를 삼키면 더 자랍니다 (지금 ${S.layer - 1}개)` : '끝까지 자랐습니다'}</p></div></section>
      <h2>묻힌 광석</h2><div class="mines">${D.MINES.map((m, i) => (i < S.mineOpen ? `<div class="mine">${icon('ore', i, 33)}<span>${m.ore} <small>${pc(odds[i])}</small></span></div>` : `<div class="mine off">${icon('ore', i, 33)}<span>${i === S.mineOpen ? m.ore : '???'}<small>${i === S.mineOpen ? '능력 창에서 열기' : ''}</small></span></div>`)).join('')}</div></div><button class="btn gold" data-act="close">닫기</button>`);
  };
  const tree = createTree(G, D), roll = (i) => { const r = G.roll(i); if (!r) return; rolled = r; clearTimeout(roll.t); roll.t = setTimeout(() => { rolled = null; }, 900); }; roll.t = 0;
  const ACT = { info, spin: () => G.spin(), vein: () => { const n = D.NODE[`vein${S.mineOpen}`]; if (!n) return info(); G.setTab('bless'); const at = !S.tree[n.from[0]] ? D.NODES.filter((q) => D.reachable(S, q) && D.NODE[n.from[0]].from.concat(n.from[0]).includes(q.id))[0] : null; tree.reveal((at ?? n).id); }, unlock: tree.unlock, zin: () => tree.zoom(1), zout: () => tree.zoom(-1), rollLow: () => roll(D.lowSlot(S)), build: G.build, tower: G.tower, setup: () => setup(), reset: () => setup(true), wipe: G.wipe, sound: () => { G.setSound(!S.sound); setup(); }, close: () => { $('#modal').hidden = true; } };
  const ACT1 = { roll: (v) => roll(+v), ask: (v) => { const [id, n] = v.split('/'); G.request(id, +(n ?? 1)); }, node: tree.pick, branch: tree.jump, tab: (v) => { G.setTab(v); } };
  document.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest?.('[data-act]'); if (!b || /** @type {any} */ (b).disabled) return; G.touch(); const [a, v] = b.dataset.act.split(':'); if (v !== undefined) ACT1[a]?.(v); else ACT[a]?.(); down = false; draw(true); });
  document.addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest?.('#panel')) down = true; }); for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => setTimeout(() => { down = false; }, 60));
  // 천벌은 저절로 떨어집니다. 조이스틱, WASD와 화살표로 조준점을 밀고, 마우스와 손끝으로는 바로 옮깁니다
  const F = G.field, view = $('#view'), stick = $('#stick'), knob = /** @type {HTMLElement} */ (stick.firstElementChild); let finger = /** @type {any} */ (null), thumb = /** @type {any} */ (null);
  const cell = (e) => { const b = view.getBoundingClientRect(), k = b.width / G.viewW; return [(e.clientX - b.left) / k + (240 - G.viewW) / 2 - 14, (e.clientY - b.top) / k - G.sky - 114]; }, inside = ([x, y]) => x > -6 && x < 218 && y > -6 && y < 118;
  const tilt = (e) => { const b = stick.getBoundingClientRect(), R = b.width / 2, x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R, l = Math.hypot(x, y), q = l > 1 ? 1 / l : 1, v = l < 0.12 ? 0 : 1; knob.style.transform = `translate(${x * q * R * 0.62}px, ${y * q * R * 0.62}px)`; F.push(x * q * v, y * q * v); };
  const rest = () => { thumb = null; knob.style.transform = ''; stick.classList.remove('on'); F.push(0, 0); };
  stick.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); G.touch(); thumb = e.pointerId; stick.classList.add('on'); tilt(e); });
  $('#stage').addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest('button')) return; G.touch(); if (G.wheel.on) { G.wheel.hurry(); return; } if (S.tab !== 'mine') return; e.preventDefault(); const c = cell(e); if (!inside(c)) return; finger = e.pointerId; F.move(...c); });
  addEventListener('pointermove', (e) => { if (e.pointerId === thumb) { tilt(e); return; } if (S.tab !== 'mine' || !$('#modal').hidden) return; const c = cell(e); if (e.pointerId === finger || (e.pointerType === 'mouse' && inside(c))) F.move(...c); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { const id = /** @type {PointerEvent} */ (e).pointerId; if (id === finger) finger = null; if (id === thumb) rest(); });
  const DIR = { KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1] }, keys = new Set(), steer = () => { let x = 0, y = 0; for (const k of keys) { x += DIR[k][0]; y += DIR[k][1]; } const l = Math.hypot(x, y) || 1; F.push(x / l, y / l); };
  addEventListener('blur', () => { finger = null; keys.clear(); rest(); }); document.addEventListener('keyup', (e) => { if (keys.delete(e.code)) steer(); });
  if (matchMedia('(any-pointer: coarse)').matches) $('#app').classList.add('touch'); addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') $('#app').classList.add('touch'); }, true);
  document.addEventListener('keydown', (e) => { if (e.code === 'Escape' && !$('#modal').hidden) { $('#modal').hidden = true; return; } if (e.repeat || !$('#modal').hidden) return; if (S.tab === 'bless' && !/^Digit/.test(e.code)) return; const t = /** @type {HTMLElement} */ (e.target), ctl = t.closest?.('button'); if (DIR[e.code] && S.tab === 'mine' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); G.touch(); keys.add(e.code); steer(); return; } if ((e.code === 'Space' || e.code === 'Enter') && !ctl) { e.preventDefault(); G.touch(); if (G.wheel.on) G.wheel.hurry(); else if (S.tab === 'mine') G.spin(); } else if (/^Digit[1-4]$/.test(e.code)) { ACT1.tab(TABS[+e.code[5] - 1][0]); draw(true); } });
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-act="tab:${k}" data-tab="${k}"><span>${n}</span><i></i></button>`).join('');
  const set = (sel, t) => { const e = $(sel); if (e.textContent !== t) e.textContent = t; }, html = (sel, t) => { const e = $(sel); if (e.dataset.h !== t) { e.dataset.h = t; e.innerHTML = t; } }, show = (sel, v) => { const e = $(sel); if (e.hidden === v) e.hidden = !v; };

  /** 다른 창의 아이콘을 한가할 때 하나씩 미리 만들어, 창을 처음 열 때 끊기지 않게 합니다 */
  const warm = (keys) => { if (keys.length) setTimeout(() => { PAGES[keys[0]](); warm(keys.slice(1)); }, 350); };
  function draw(force) {
    tree.draw(); const P = D.power(S), tab = S.tab, J = S.forging;
    html('#coins', `<span title="신성석">${icon('stone', 0, 22)}<em>신성석</em> <b>${f(S.stone)}</b></span>`);
    set('#power', f(P)); set('#stones', f(S.stone)); html('#h-stone', icon('stone', 0, 22));
    const m = G.B.mon, hu = S.hunt, bs = G.B.state; set('#where', G.B.climb && (G.B.away || bs === 'wait') ? `마왕의 탑 ${m.floor}층 · ${m.name}` : G.B.away || (bs === 'wait' && hu) ? `${D.REGIONS[m.region - 1].name} · ${m.name}${hu && hu.id !== 'demon' ? ` ${Math.min(hu.got, hu.want)}/${hu.want}` : ''}` : `${D.placeName(S)} · ${bs === 'home' ? (G.B.mood === 'train' ? '수련 중' : '쉬는 중') : bs === 'fetch' || bs === 'take' || bs === 'ask' ? '대장간' : bs === 'return' ? '귀환' : '출발'}`);
    set('#hint', G.advice());
    show('#a-forge', tab === 'forge'); show('#pile', tab === 'mine'); { const cell = (k, i, n, name) => `<span title="${name}"${n > 0 ? '' : ' class="none"'}>${icon(k, i, 22)}<b>${f(n)}</b></span>`, l = [cell('stone', 0, S.pile.stone, '신성석'), ...S.pile.ore.slice(0, S.mineOpen).map((n, i) => cell('ore', i, n, D.MINES[i].ore))]; const go = D.canSpin(S); html('#pile', `${l.join('')}<em>${go ? '눌러서 보상받기' : '부서진 광물이 여기에 담깁니다'}</em>`); $('#pile').classList.toggle('hot', D.needSpin(S)); if ($('#pile').disabled === go) $('#pile').disabled = !go; $('#pile').style.setProperty('--n', `${Math.min(4, l.length)}`); }   // 블랙홀이 삼킨 것들
    if (tab === 'mine') {
      const done = F.done, vein = D.NODE[`vein${S.mineOpen}`], rank = vein && !S.tree[vein.from[0]] ? D.NODE[vein.from[0]] : null; set('#d-hint', S.layer < 2 && S.pile.ore[0] < 20 && S.mineOpen < 2 ? `천벌은 저절로 떨어집니다. ${$('#app').classList.contains('touch') ? '조이스틱으로' : '마우스나 WASD로'} 광맥을 겨누세요.` : G.advice());
      set('#m-name', `지층 ${f(S.layer)}`); set('#m-side', F.ending ? '무너집니다!' : `붕괴까지 ${100 - Math.floor(done * 100)}%`); $('#m-bar').style.width = `${F.ending ? 100 : done * 100}%`;
      const can = vein && !rank && S.stone >= vein.cost; set('#l-name', vein ? vein.name : '모든 광맥을 열었습니다'); set('#l-side', !vein ? '' : rank ? `'${rank.name}' 다음에` : can ? '지금 열기' : `${$('#app').classList.contains('compact') ? '' : '신성석 '}${f(S.stone)}/${f(vein.cost)}`); $('#l-bar').style.width = `${vein ? (rank ? 0 : Math.min(100, S.stone / vein.cost * 100)) : 100}%`; $('.gauge.lv').classList.toggle('can', !!can);
    }
    if (tab === 'forge') {
      const g = S.gift, F0 = S.furnace, it = J ?? g; set('#f-name', it ? D.fullName({ ...it, plus: J ? D.plusNow(J) : it.plus }) : '모루가 비었습니다'); set('#f-side', J ? (J.t / J.dur < 0.55 ? '두드리는 중' : J.t / J.dur < 0.92 ? '강화하는 중' : '담금질하는 중') : g ? `${D.QUALITY[g.q].name} · 용사를 기다립니다` : D.plan(S) ? '재료를 기다립니다' : '모두 만들었습니다'); put('#f-heat', 'width', `${J ? Math.min(100, J.t / J.dur * 100) : g ? 100 : 0}%`);
      set('#s-name', F0.n ? `${D.MINES[F0.metal].ore} 주괴 ${F0.n}개` : '용광로가 비었습니다'); set('#s-side', F0.n ? '녹이는 중' : '룰렛에서 떨어질 광석을 기다립니다');
    }
    // 알림 점: 지금 할 일이 있는 창
    const dot = { mine: S.tab !== 'mine' && D.needSpin(S), forge: S.dice > 0 && Math.min(...S.wheel) < D.TOP_MUL, hero: D.canBuild(S) || (P >= D.MON.demon.need && !S.won) || (G.B.free && !S.hunt && D.canClimb(S)), bless: D.NODES.some((x) => D.canUnlock(S, x)) };
    for (const [k] of TABS) { const b = $(`[data-tab=${k}]`); b.setAttribute('aria-pressed', String(k === tab)); b.classList.toggle('dot', !!dot[k]); }
    if (down && !force) return; const h = PAGES[tab](); if (h === last) return; last = h; const key = /** @type {HTMLElement} */ (document.activeElement)?.dataset?.key, p = $('#panel'); p.innerHTML = h; if (tab !== lastTab) { $('#scroll').scrollTop = $('#side').scrollTop = 0; lastTab = tab; } if (key) /** @type {HTMLElement} */ (p.querySelector(`[data-key="${key}"]`))?.focus({ preventScroll: true });
  }
  // 바뀐 값만 씁니다
  const wrote = {}; const put = (sel, k, v) => { const id = sel + k; if (wrote[id] !== v) { wrote[id] = v; $(sel).style[k] = v; } };
  let sayT = 0, sayW = 0, sayer = 'hero';
  function follow() { const c = $('#view'), k = c.offsetWidth / G.viewW, off = (240 - G.viewW) / 2, x = c.offsetLeft + (G.whoX(sayer) - off) * k, half = sayW / 2, X = Math.max(c.offsetLeft + half + 4, Math.min(c.offsetLeft + c.offsetWidth - half - 4, x)); $('#say').style.transform = `translate(${Math.round(X - half)}px, ${Math.round(Math.max(40, c.offsetTop + (50 + G.sky) * k))}px) translateY(-100%)`; $('#say').style.setProperty('--tail', `${Math.round(Math.max(10, Math.min(sayW - 10, half + x - X)))}px`); }
  function frame() {                                        // 게이지는 매 프레임, 나머지는 초당 7번쯤
    if (sayT > 0) { if (--sayT <= 0) $('#say').hidden = true; else follow(); }
    if (S.tab === 'forge') { const F1 = S.furnace; put('#heat', 'width', `${F1.n ? Math.min(100, F1.heat * 100) : 0}%`); }
    if (++acc % 9 === 0) draw(false); if (acc % 60 === 5) fit(); requestAnimationFrame(frame);
  }
  // 창마다 게임 화면에서 보여 줄 높이(도트): 채굴은 전부, 대장간과 용사는 지상
  const LAND = 104, wide = () => innerWidth >= innerHeight;
  /** 창 이동줄을 뺀 넓이: 채굴 화면이 이만큼을 다 씁니다 */
  const room = () => { const a = $('#app'), t = $('#tabs'), h = a.clientHeight - parseFloat(getComputedStyle(a).paddingTop); return wide() ? [a.clientWidth - t.offsetWidth, h] : [a.clientWidth, h - t.offsetHeight]; };
  // 화면의 도트 하나가 기기 픽셀 몇 개인지 정수로 정하고, 글자판을 그림 안쪽에 맞춥니다
  const fit = () => {
    const a = $('#app'), st = $('#stage'), c = /** @type {HTMLCanvasElement} */ (view), d = devicePixelRatio || 1, mine = S.tab === 'mine', side = wide(); a.classList.toggle('mining', mine); a.classList.toggle('wide', side); $('#dock').hidden = !mine; $('#where').hidden = !mine && S.tab !== 'hero'; $('#side').hidden = mine || S.tab === 'bless'; G.refit?.();
    const [w, rh] = room(), full = G.viewH, bless = S.tab === 'bless', y0 = bless ? 6 + G.sky : 0, n = bless ? LAND - 6 : full, h = bless ? rh * 0.34 : rh;   // 대장간과 용사 창의 지상은 채굴 화면의 윗부분과 배율도 자리도 같습니다
     if (w < 1 || h < 1) return;
    const m = Math.min(w * d / G.viewW, h * d / n), k = m >= 1 ? Math.floor(m) : 1, css = m >= 1 ? k / d : m / d, cw = G.viewW * css, ch = n * css, y = bless ? 0 : Math.round(Math.max(0, h - ch) / 2 * d) / d; st.style.height = `${mine ? rh : Math.ceil(y + (LAND + G.sky - y0) * css)}px`;
    if (c.width !== G.viewW || c.height !== full) { c.width = G.viewW; c.height = full; }   // 그리기는 원래 도트 크기로, 확대는 CSS(pixelated)가
    c.style.width = `${cw}px`; c.style.height = `${full * css}px`; const x = Math.round((w - cw) / 2 * d) / d; c.style.left = `${x}px`; c.style.top = `${y - y0 * css}px`; st.style.setProperty('--bx', `${x}px`); st.style.setProperty('--by', `${y}px`); st.style.setProperty('--sky', `${y + (96 + G.sky - y0) * css}px`);
    { const e = $('#pile'); const top = y + (FY + 24 + G.sky) * css, end = side ? h : h - 108, rows = Math.ceil((1 + S.mineOpen) / 4), low = mine && end - top < rows * 23 + 40, tall = low ? rows * 14 + 26 : rows * 23 + 42; e.style.left = `${x + cw / 2}px`; e.style.top = `${Math.round(Math.min(top + (low ? 0 : 5), end + (low && !side ? 22 : 0) - tall))}px`; e.style.setProperty('--w', `${cw - 8}px`); e.classList.toggle('low', low); a.classList.toggle('tight', low && !side); const q = Math.min(css, (w - 20) / 196, (rh - 130) / 150), z = q * d >= 1 ? Math.floor(q * d) / d : q, v = $('#w-view'); v.style.width = `${196 * z}px`; v.style.height = `${150 * z}px`; $('#w-sum').style.width = `${Math.min(w - 20, Math.max(280, 196 * z))}px`; }
    if (mine) { const low = h - y - (238 + G.sky) * css; a.style.setProperty('--gap', `${x}px`); a.classList.toggle('compact', !side && low < 96); }   // 파는 땅 아래에 남는 높이
  };
  new ResizeObserver(() => fit()).observe($('#app'));
  const ui = {
    fit, room, tree,
    /** 룰렛 창의 글: 붓기 전, 불어난 뒤, 신성석 */
    wheel(r, k) {
      if (k === 'end') { $('#wheel').hidden = true; return; } if (k === 'pour') { $('#wheel').hidden = false; fit(); }
      const up = k !== 'pour'; $('#w-sum').innerHTML = `${r.from.map((n, i) => (n ? `<span>${icon('ore', i, 22)}${f(n)}${up ? ` <b>${f(r.ore[i])}</b>` : ''}</span>` : '')).reverse().join('')}<span class="st2">${icon('stone', 0, 22)}${k === 'coin' ? `<b class="coin">+${f(r.stone)}</b>` : up ? `<b>${f(r.stone)}</b>` : f(r.fromStone)}</span>`;
    },
    veil(v, sky) { const e = $('#veil'); e.classList.toggle('sky', !!sky); e.classList.toggle('on', v); },
    hush() { sayT = 0; $('#say').hidden = true; },
    /** 용사의 말풍선. 용사를 따라다닙니다 */
    say(text, who = 'hero') { if (S.tab === 'bless' || (who === 'hero' && (G.heroX() < -20 || G.heroX() > 260))) return; sayer = who; const e = $('#say'); e.textContent = text; e.hidden = false; sayT = 2.6 * 60; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); sayW = e.offsetWidth; follow(); },
    pop(text, x, y, cls = '') { const box = $('#pops'); if (box.children.length > 5) box.firstElementChild.remove(); for (const o of box.children) if (/** @type {any} */ (o).dataset.y === String(y)) o.remove(); const e = document.createElement('div'); e.className = `pop ${cls}`; e.dataset.y = String(y); e.textContent = text; e.style.top = `${y}%`; box.append(e); setTimeout(() => e.remove(), calm ? 1500 : 1300); void x; },
    modal(h) { $('#sheet').innerHTML = h; $('#modal').hidden = false; /** @type {HTMLElement} */ ($('#sheet').querySelector('button'))?.focus(); },
    ending() { ui.modal(`${face('demon')}<h1>마왕을 토벌했습니다</h1><p>당신이 벼린 장비를 두른 용사가 마왕의 뿔을 바쳤습니다. 세상에 여명이 찾아옵니다.</p><p class="log">${Math.floor(S.play / 60)}분 동안 몬스터 ${f(S.total)}마리를 토벌하고 장비 ${f(S.crafted)}개를 만들었습니다.</p><button class="btn gold" data-act="close">계속 다스리기</button>`); },
    /** 화면 위쪽의 알림: 빈 글이면 지웁니다. reload면 새로고침 단추를 답니다 */
    trouble(text, reload = false) {
      const d = $('#trouble'); d.textContent = text; d.hidden = !text; if (!text) return;
      const b = document.createElement('button'); b.textContent = reload ? '새로고침' : '닫기'; b.onclick = () => { if (reload) location.reload(); else d.hidden = true; }; d.append(b);
    },
    start() { $('#loading').hidden = true; fit(); draw(true); frame(); warm(Object.keys(PAGES)); tree.show(S.tab === 'bless'); if (S.news !== undefined) { const n = S.news; delete S.news; if (!S.refund) { ui.modal(`<h1>대장장이가 왔습니다</h1><p>이제 녹이고 벼리는 일은 지상의 대장장이가 알아서 합니다. 캔 광물은 블랙홀 아래 상자에 담깁니다. 상자를 눌러 보상을 받으면 룰렛에서 불어나 대장간 굴뚝으로 떨어집니다.</p>${n ? `<p>지금까지 만든 장비만큼 주사위를 드립니다. 대장간에서 룰렛 칸을 굴리세요.</p><p class="haul">${icon('dice', 0, 33)} 주사위 +${n}</p>` : ''}<button class="btn gold" data-act="close">시작하기</button>`); return; } } if (S.refund) { const b = S.refund; delete S.refund; ui.modal(b.self ? `<h1>스스로 겨누는 천벌</h1><p>이 능력은 나무의 훨씬 위쪽으로 옮겨졌습니다. 쓰신 신성석은 돌려드립니다.</p><p class="haul">${icon('stone', 0, 33)} 신성석 +${f(b.stone)}</p><button class="btn gold" data-act="close">받기</button>` : b.make ? `<h1>천벌 채굴</h1><p>이제 땅을 직접 내리쳐 광석을 캡니다. 천벌은 저절로 떨어지니, 조이스틱이나 마우스로 광맥을 겨누세요. 사라진 능력에 쓰신 신성석은 돌려드립니다.</p><p class="haul">${icon('stone', 0, 33)} 신성석 +${f(b.stone)}</p><button class="btn gold" data-act="close">받기</button>` : `<h1>${b.old ? '능력 나무가 열렸습니다' : '재화가 하나가 되었습니다'}</h1><p>${b.old ? '예전 강화가 능력 나무로 바뀌었습니다. 쓰셨던 재화와 신앙을' : '이제 능력은 모두 신성석으로 해금합니다. 가지고 계시던 신앙을'} 신성석으로 바꿔 드립니다.</p><p class="haul">${icon('stone', 0, 33)} 신성석 +${f(b.stone)}</p><button class="btn gold" data-act="close">받기</button>`); return; } const a = G.away; if (a) { G.away = null; ui.modal(`<h1>용사가 기다렸습니다</h1><p>자리를 비운 ${a.sec >= 3600 ? `${Math.floor(a.sec / 3600)}시간 ` : ''}${Math.floor(a.sec % 3600 / 60)}분 동안의 수확입니다.</p><p class="haul">${a.got.map(([id, n]) => `${icon(id, 0, 33)} ${D.MON[id].part} +${f(n)}<br>`).join('')}${a.ore.map(([i, n]) => `${icon('ore', i, 33)} ${D.MINES[i].ore} 광석 +${f(n)}<br>`).join('')}</p>${a.ore.length ? '<p>드워프가 캔 광석은 블랙홀 아래 상자에 쌓여 있습니다.</p>' : ''}<button class="btn gold" data-act="close">받기</button>`); } },
  };
  return ui;
}
