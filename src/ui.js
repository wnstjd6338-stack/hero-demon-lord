// 창: 채굴 / 룰렛 / 용사 / 능력. 규칙은 main.js의 G에 있고, 여기서는 보여 주고 누름을 전합니다.
import { icon } from './icons.js';
import { createHeroFig } from './hero.js';
import { createMonster } from './actors.js';
import { createTree } from './tree.js';
import { picOf } from './village-art.js';

const $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s));
export function createUi(G, D) {
  const S = G.S, f = D.fmt, TABS = [['mine', '채굴'], ['dice', '룰렛'], ['hero', '용사'], ['bless', '능력']];
  let rolled = /** @type {any} */ (null), down = false, last = '', lastTab = '', acc = 0; const faces = new Map();
  const FY = 214, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const face = (id) => { let u = faces.get(id); if (!u) { const m = createMonster(id); m.build({ act: 'idle', t: 0, x: 0, y: 0, face: 1, seed: 0.55, gone: 0, portrait: true }, 0, 0); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; m.fig.draw({ rect: (x, y, w, h) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + w); d = Math.max(d, y + h); } }, 0, 0); const s = Math.max(c - a, d - b), v = document.createElement('canvas'); v.width = v.height = s; const g = v.getContext('2d'); m.fig.draw({ rect: (x, y, w, h, col) => { g.fillStyle = `#${col.toString(16).padStart(6, '0')}`; g.fillRect(x - a + ((s - (c - a)) >> 1), y - b + (s - (d - b)), w, h); } }, 0, 0); u = v.toDataURL(); faces.set(id, u); } return `<img class="face" alt="" src="${u}">`; };
  /** 건물 그림 */
  const setup = (sure = false) => ui.modal(sure ? `<h1>처음부터 다시 할까요?</h1><p>장비, 능력, 바위, 탑, 마을까지 지금까지의 기록이 모두 지워집니다. 되돌릴 수 없습니다.</p><div class="two"><button ${esc('setup', false)}>취소</button><button ${esc('wipe', false, 'red')}>모두 지우기</button></div>` : `<h1>설정</h1><div class="opts"><div><span>소리</span><button ${esc('sound', false, S.sound ? 'gold' : '')} aria-pressed="${S.sound}">${S.sound ? '켬' : '끔'}</button></div><div><span>게임 초기화<small>모든 기록을 지우고 처음부터</small></span><button ${esc('reset', false, 'red')}>초기화</button></div></div><button ${esc('close', false)}>닫기</button>`);
  const homes = new Map(), home = (id) => { let u = homes.get(id); if (!u) { const { w, h, paint } = picOf(id), d = devicePixelRatio || 1, m = Math.max(1, Math.floor(60 * d / Math.max(w, h))) / d, v = document.createElement('canvas'); v.width = w; v.height = h; const g = v.getContext('2d'); paint({ rect: (x, z, i, j, k) => { g.fillStyle = `#${k.toString(16).padStart(6, '0')}`; g.fillRect(x, z, i, j); } }); homes.set(id, (u = `<span class="bld"><img src="${v.toDataURL()}" width="${w * m}" height="${h * m}" alt=""></span>`)); } return u; };
  /** 지금 장비를 입은 용사 */
  let bodyKey = '', bodyUrl = ''; const wearing = () => { const k = JSON.stringify(S.gear); if (k !== bodyKey) { bodyKey = k; const h = createHeroFig(S.gear), v = document.createElement('canvas'); v.width = 52; v.height = 46; const g = v.getContext('2d'); h.build({ act: 'idle', face: 1, t: 0, k: 0, x: 0, y: 0, dist: 0 }, 0.1, 0, 0); h.fig.draw({ rect: (x, y, w, hh, c) => { g.fillStyle = `#${c.toString(16).padStart(6, '0')}`; g.fillRect(x + 25, y + 44, w, hh); } }, 0, 0); bodyUrl = v.toDataURL(); } return `<img class="wearing" alt="장비를 입은 용사" width="156" height="138" src="${bodyUrl}">`; };
  const esc = (k, dis, cls = '') => `data-act="${k}" data-key="${k}" class="btn ${cls}"${dis ? ' disabled' : ''}`;
  const PAGES = {
    mine: () => '',
    dice() {
      return `<h2>조각 룰렛 <small>평균 x${D.wheelMean(S).toFixed(2)}</small></h2><section class="item"><div class="row0">${icon('dice', 0, 33)}<div class="grow"><h3>주사위 ${f(S.dice)}개</h3><p>칸을 누르면 하나를 써서 1~5배로 다시 굴립니다. 지금보다 높을 때만 바뀝니다.</p></div><button ${esc('rollLow', !S.dice || Math.min(...S.wheel) >= D.TOP_MUL, 'gold')}>낮은 칸<br>굴리기</button></div><div class="slots">${S.wheel.map((v, i) => `<button data-act="roll:${i}" data-key="roll:${i}" class="m${String(v).replace('.', '_')}${rolled?.i === i ? (rolled.up ? ' up' : ' miss') : ''}"${S.dice && v < D.TOP_MUL ? '' : ' disabled'} aria-label="${i + 1}번 칸 ${v}배">x${v}${rolled?.i === i && !rolled.up ? `<small>x${rolled.v}</small>` : ''}</button>`).join('')}</div></section>
      <p class="log">주사위는 용사의 장비를 새로 만들 때마다, 그리고 탑의 파수꾼을 쓰러뜨릴 때마다 얻습니다.</p><section class="row">${icon('stone', 0, 33)}<div class="grow"><h3>상자에 ${f(S.heap)}개</h3><p>룰렛에 부으면 약 ${f(S.heap * D.wheelMean(S))}개가 됩니다</p></div><button ${esc('spin', !D.canSpin(S), 'gold')}>보상받기</button></section>`;
    },
    hero() {
      const P = D.power(S);
      return `<section class="dress">${wearing()}<div class="gear">${D.SLOTS.map((s) => { const g = S.gear[s.id]; return `<div class="slot">${g ? icon(s.id, g.tier, 44) : `<span class="empty">${icon(s.id, -1, 44)}</span>`}<span>${g ? D.NODE[s.id + g.tier].name : `${s.name} 없음`}</span></div>`; }).join('')}</div></section>
      ${(() => { const n = G.next('stone'), h = D.heroStats(S); return `<p class="log">신앙 +${Math.round(h.faith * 100)}% · 치명타 ${Math.round(h.crit * 100)}% · 빠르기 +${Math.round(h.tempo * 100)}%</p>${n ? `<section class="row">${icon(n.fx.slot, n.fx.tier, 44)}<div class="grow"><h3>다음: ${n.name}</h3><p>${icon('stone', 0, 22)}<span class="${S.stone >= n.cost ? 'ok' : ''}">${f(S.stone)}/${f(n.cost)}</span></p></div><button ${esc('make', false, S.stone >= n.cost ? 'gold' : '')}>만들기</button></section>` : ''}`; })()}
      ${(() => { const n = S.tower + 1, end = S.tower >= D.TOWER_TOP, need = D.floorNeed(n), on = !!G.B.climb, st = G.towerState(); return `<section class="row mlv ${on ? 'on' : ''}"><div class="grow"><h3>마왕의 탑 <small>${S.tower}/${D.TOWER_TOP}층</small></h3><div class="xp tw"><i style="width:${S.tower}%"></i></div><p>${end ? '꼭대기까지 올랐습니다' : `${n}층 필요 전투력 <b class="${P >= need ? 'ok' : 'no'}">${f(need)}</b> · 보상 ${icon('stone', 0, 22)}${f(D.floorStone(S, n))}`}</p>${end ? '' : `<p>${on ? '오르고 있습니다' : P >= need ? '지금 들어가면 오를 수 있습니다' : '더 강한 장비가 필요합니다'}</p>`}</div>${end ? '' : `<button ${esc('tower', st === 'down', st === 'idle' ? 'gold' : '')}>${{ idle: '입장', wait: '취소', up: '내려오기', down: '내려오는 중' }[st]}</button>`}</section>`; })()}
      ${(() => { const o = D.nextBuilding(S), n = D.people(S), q = o && S.stone >= o.cost; return `<h2>마을 재건 <small>주민 ${n}명 · ${S.built}/${D.BUILDINGS.length}채</small></h2>${o ? `<section class="row">${n >= o.people ? home(o.id) : `<span class="dark">${home(o.id)}</span>`}<div class="grow"><h3>${o.name}</h3><p>${o.desc}</p><p><span class="${n >= o.people ? 'ok' : 'no'}">주민 ${n}/${o.people}</span> · ${icon('stone', 0, 22)}<span class="${q ? 'ok' : 'no'}">${f(S.stone)}/${f(o.cost)}</span></p></div><button ${esc('build', !D.canBuild(S), 'gold')}>짓기</button></section>` : ''}${S.built ? `<div class="town">${D.BUILDINGS.slice(0, S.built).reverse().map((x) => `<div>${home(x.id)}<span>${x.name}<small>${x.desc}</small></span></div>`).join('')}</div>` : `<p class="log">용사가 탑에서 구한 사람들이 야영지에 모여 마을을 짓습니다.</p>`}`; })()}
      ${(() => { const m = D.MON.demon, on = G.B.want === 'demon' || G.B.duel; return `<section class="row mon ${on ? 'on' : ''}">${P >= m.need ? face('demon') : `<span class="dark">${face('demon')}</span>`}<div class="grow"><h3>마왕 토벌</h3><p class="${P >= m.need ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div><button ${esc('ask:demon', G.B.duel, 'red')}>${G.B.duel ? '토벌 중' : on ? '취소' : '부탁'}</button></section>`; })()}
      <h2>몬스터 도감 <small>강한 몬스터일수록 신앙을 많이 줍니다</small></h2>${D.MONSTERS.filter((m) => m.side !== 'boss' && (P >= m.need || S.kills[m.id] || m.region <= D.prey(S).region + 1)).map((m) => { const ok = P >= m.need; return `<section class="row mon ${G.B.away && !G.B.climb && G.B.mon.id === m.id ? 'on' : ''}">${ok || S.kills[m.id] ? face(m.id) : `<span class="dark">${face(m.id)}</span>`}<div class="grow"><h3>${m.name} <small>${D.REGIONS[m.region - 1].name}</small></h3><p>${icon('faith', 0, 22)}한 마리에 ${D.faithOf(S, m).toFixed(D.faithOf(S, m) < 10 ? 1 : 0)}</p><p class="${ok ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div></section>`; }).join('')}
      <h2>기록</h2><p class="log">토벌 ${f(S.total)}마리 · 부순 바위 ${f(S.rock.n - 1)}개 · 만든 장비 ${f(S.crafted)}개 · 함께한 시간 ${Math.floor(S.play / 60)}분</p>`;
    },
    bless: () => '',
  };
  /** 신의 도구 상세 */
  const info = () => {
    const st = D.stats(S), pc = (v) => `${Math.round(v * 100)}%`;
    ui.modal(`<div class="left"><section class="row">${icon('maul', st.maul, 33)}<div class="grow"><h3>${D.HAMMERS[st.maul]}</h3><p>공격력 ${f(D.force(S))} · ${D.swingEvery(S).toFixed(2)}초에 한 번</p><p>${st.crit ? `치명타 ${pc(st.crit)} · ${(2.5 + st.critMul).toFixed(1)}배` : '치명타는 아직 없습니다'}</p>${st.ultra ? `<p>5초마다 초치명타 · ${6 * 2 ** st.ultra}배</p>` : ''}</div></section>
      <section class="row">${icon('chisel', st.spike, 33)}<div class="grow"><h3>${D.CHISELS[st.spike]}</h3><p>${st.crack ? `큰 균열 ${pc(st.crack)} · 망치질 ${(4 + st.deep).toFixed(1).replace('.0', '')}번만큼 더` : '큰 균열은 아직 없습니다'}</p><p>신성석 조각 +${pc(st.stone)}</p></div></section>
      <section class="row">${icon('stone', 0, 33)}<div class="grow"><h3>${f(S.rock.n)}번째 바위</h3><p>단단함 ${f(D.rockHp(S.rock.n))} · 조각 약 ${f(D.rockStone(S, S.rock.n) * 1.35)}개</p></div></section></div><button class="btn gold" data-act="close">닫기</button>`);
  };
  const tree = createTree(G, D), roll = (i) => { const r = G.roll(i); if (!r) return; rolled = r; clearTimeout(roll.t); roll.t = setTimeout(() => { rolled = null; }, 900); }; roll.t = 0;
  /** 채굴 화면의 막대: 두 재화 가운데 먼저 살 수 있는 것 */
  const goal = () => { const a = G.next('faith'), b = G.next('stone'), k = (n) => (n ? Math.min(1, S[n.pay] / n.cost) : -1); return k(b) >= k(a) ? b : a; };
  const ACT = { info, spin: () => G.spin(), want: () => { const n = goal(); G.setTab('bless'); if (n) tree.reveal(n.id); }, make: () => { const n = G.next('stone'); G.setTab('bless'); if (n) tree.reveal(n.id); }, unlock: tree.unlock, zin: () => tree.zoom(1), zout: () => tree.zoom(-1), rollLow: () => roll(D.lowSlot(S)), build: G.build, tower: G.tower, setup: () => setup(), reset: () => setup(true), wipe: G.wipe, sound: () => { G.setSound(!S.sound); setup(); }, close: () => { $('#modal').hidden = true; } };
  const ACT1 = { roll: (v) => roll(+v), ask: (v) => G.request(v), node: tree.pick, branch: tree.jump, tab: (v) => { G.setTab(v); } };
  document.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest?.('[data-act]'); if (!b || /** @type {any} */ (b).disabled) return; G.touch(); const [a, v] = b.dataset.act.split(':'); if (v !== undefined) ACT1[a]?.(v); else ACT[a]?.(); down = false; draw(true); });
  document.addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest?.('#panel')) down = true; }); for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => setTimeout(() => { down = false; }, 60));
  const view = $('#view'); $('#stage').addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest('button')) return; G.touch(); if (G.wheel.on) G.wheel.hurry(); });
  document.addEventListener('keydown', (e) => { if (e.code === 'Escape' && !$('#modal').hidden) { $('#modal').hidden = true; return; } if (e.repeat || !$('#modal').hidden) return; if (S.tab === 'bless' && !/^Digit/.test(e.code)) return; const t = /** @type {HTMLElement} */ (e.target), ctl = t.closest?.('button'); if ((e.code === 'Space' || e.code === 'Enter') && !ctl) { e.preventDefault(); G.touch(); if (G.wheel.on) G.wheel.hurry(); else if (S.tab === 'mine') G.spin(); } else if (/^Digit[1-4]$/.test(e.code)) { ACT1.tab(TABS[+e.code[5] - 1][0]); draw(true); } });
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-act="tab:${k}" data-tab="${k}"><span>${n}</span><i></i></button>`).join('');
  const set = (sel, t) => { const e = $(sel); if (e.textContent !== t) e.textContent = t; }, html = (sel, t) => { const e = $(sel); if (e.dataset.h !== t) { e.dataset.h = t; e.innerHTML = t; } }, show = (sel, v) => { const e = $(sel); if (e.hidden === v) e.hidden = !v; };

  /** 다른 창의 아이콘을 한가할 때 하나씩 미리 만들어, 창을 처음 열 때 끊기지 않게 합니다 */
  const warm = (keys) => { if (keys.length) setTimeout(() => { PAGES[keys[0]](); warm(keys.slice(1)); }, 350); };
  function draw(force) {
    tree.draw(); const P = D.power(S), tab = S.tab, B = G.B, m = B.mon, bs = B.state;
    set('#power', f(P)); set('#stones', f(S.stone)); set('#faiths', f(S.faith)); html('#h-stone', icon('stone', 0, 22)); html('#h-faith', icon('faith', 0, 22));
    set('#where', B.climb && (B.away || bs === 'wait') ? `마왕의 탑 ${m.floor}층 · ${m.name}` : B.away ? `${D.REGIONS[m.region - 1].name} · ${m.name}` : `${D.placeName(S)} · ${bs === 'home' ? '쉬는 중' : bs === 'return' ? '귀환' : '출발'}`);
    set('#hint', G.advice());
    show('#pile', tab === 'mine'); { const go = D.canSpin(S), pile = $('#pile'); html('#pile', `<span title="신성석 조각">${icon('stone', 0, 22)}<b>${f(S.heap)}</b></span><em>${go ? '눌러서 보상받기' : '조각이 여기에 담깁니다'}</em>`); pile.classList.toggle('hot', G.ripe()); if (pile.disabled === go) pile.disabled = !go; }
    if (tab === 'mine') {
      set('#d-hint', G.advice()); set('#m-name', `${f(S.rock.n)}번째 바위`); const n = goal();
      set('#l-name', n ? n.name : '모든 능력을 열었습니다'); set('#l-side', !n ? '' : S[n.pay] >= n.cost ? (n.fx.slot ? '지금 만들기' : '지금 해금') : `${$('#app').classList.contains('compact') ? '' : `${n.pay === 'faith' ? '신앙' : '조각'} `}${f(S[n.pay])}/${f(n.cost)}`); put('#l-bar', 'width', `${n ? Math.min(100, S[n.pay] / n.cost * 100) : 100}%`); $('.gauge.lv').classList.toggle('can', !!n && S[n.pay] >= n.cost);
    }
    // 알림 점: 지금 할 일이 있는 창
    const dot = { mine: tab !== 'mine' && G.ripe(), dice: S.dice > 0 && Math.min(...S.wheel) < D.TOP_MUL, hero: D.canBuild(S) || (P >= D.MON.demon.need && !S.won) || (!B.climb && !B.want && D.canClimb(S)), bless: D.NODES.some((x) => D.canUnlock(S, x)) };
    for (const [k] of TABS) { const b = $(`[data-tab=${k}]`); b.setAttribute('aria-pressed', String(k === tab)); b.classList.toggle('dot', !!dot[k]); }
    if (down && !force) return; const h = PAGES[tab](); if (h === last) return; last = h; const key = /** @type {HTMLElement} */ (document.activeElement)?.dataset?.key, p = $('#panel'); p.innerHTML = h; if (tab !== lastTab) { $('#scroll').scrollTop = $('#side').scrollTop = 0; lastTab = tab; } if (key) /** @type {HTMLElement} */ (p.querySelector(`[data-key="${key}"]`))?.focus({ preventScroll: true });
  }
  // 바뀐 값만 씁니다
  const wrote = {}; const put = (sel, k, v) => { const id = sel + k; if (wrote[id] !== v) { wrote[id] = v; $(sel).style[k] = v; } };
  let sayT = 0, sayW = 0;
  function follow() { const c = $('#view'), k = c.offsetWidth / G.viewW, off = (240 - G.viewW) / 2, x = c.offsetLeft + (G.heroX() - off) * k, half = sayW / 2, X = Math.max(c.offsetLeft + half + 4, Math.min(c.offsetLeft + c.offsetWidth - half - 4, x)); $('#say').style.transform = `translate(${Math.round(X - half)}px, ${Math.round(Math.max(40, c.offsetTop + (50 + G.sky) * k))}px) translateY(-100%)`; $('#say').style.setProperty('--tail', `${Math.round(Math.max(10, Math.min(sayW - 10, half + x - X)))}px`); }
  function frame() {                                        // 게이지는 매 프레임, 나머지는 초당 7번쯤
    if (sayT > 0) { if (--sayT <= 0) $('#say').hidden = true; else follow(); }
    if (S.tab === 'mine') { const k = G.Q.form < 1 ? 1 : G.Q.left; put('#m-bar', 'width', `${(k * 100).toFixed(1)}%`); set('#m-side', G.Q.form < 1 ? '새 바위가 솟습니다' : `체력 ${f(Math.max(1, Math.ceil(S.rock.hp)))}/${f(Math.ceil(D.rockHp(S.rock.n)))}`); const u = D.stats(S).ultra; show('#u-gauge', !!u); if (u) put('#u-bar', 'width', `${Math.round(G.Q.charge / 5 * 50) * 2}%`); }
    if (++acc % 9 === 0) draw(false); if (acc % 60 === 5) fit(); requestAnimationFrame(frame);
  }
  // 창마다 게임 화면에서 보여 줄 높이(도트): 채굴은 전부, 룰렛과 용사는 지상
  const LAND = 104, wide = () => innerWidth >= innerHeight;
  /** 창 이동줄을 뺀 넓이: 채굴 화면이 이만큼을 다 씁니다 */
  const room = () => { const a = $('#app'), t = $('#tabs'), h = a.clientHeight - parseFloat(getComputedStyle(a).paddingTop); return wide() ? [a.clientWidth - t.offsetWidth, h] : [a.clientWidth, h - t.offsetHeight]; };
  // 화면의 도트 하나가 기기 픽셀 몇 개인지 정수로 정하고, 글자판을 그림 안쪽에 맞춥니다
  const fit = () => {
    const a = $('#app'), st = $('#stage'), c = /** @type {HTMLCanvasElement} */ (view), d = devicePixelRatio || 1, mine = S.tab === 'mine', side = wide(); a.classList.toggle('mining', mine); a.classList.toggle('wide', side); $('#dock').hidden = !mine; $('#side').hidden = mine || S.tab === 'bless'; G.refit?.();
    const [w, rh] = room(), full = G.viewH, bless = S.tab === 'bless', y0 = bless ? 6 + G.sky : 0, n = bless ? LAND - 6 : full, h = bless ? rh * 0.34 : rh;   // 룰렛과 용사 창의 지상은 채굴 화면의 윗부분과 배율도 자리도 같습니다
     if (w < 1 || h < 1) return;
    const m = Math.min(w * d / G.viewW, h * d / n), k = m >= 1 ? Math.floor(m) : 1, css = m >= 1 ? k / d : m / d, cw = G.viewW * css, ch = n * css, y = bless ? 0 : Math.round(Math.max(0, h - ch) / 2 * d) / d; st.style.height = `${mine ? rh : Math.ceil(y + (LAND + G.sky - y0) * css)}px`;
    if (c.width !== G.viewW || c.height !== full) { c.width = G.viewW; c.height = full; }   // 그리기는 원래 도트 크기로, 확대는 CSS(pixelated)가
    c.style.width = `${cw}px`; c.style.height = `${full * css}px`; const x = Math.round((w - cw) / 2 * d) / d; c.style.left = `${x}px`; c.style.top = `${y - y0 * css}px`; st.style.setProperty('--bx', `${x}px`); st.style.setProperty('--by', `${y}px`); st.style.setProperty('--sky', `${y + (96 + G.sky - y0) * css}px`);
    { const e = $('#pile'); const top = y + (FY + 2 + G.sky) * css, end = side ? h : h - $('#d-info').offsetHeight - 10, low = mine && end - top < 66, tall = low ? 32 : 60; e.style.left = `${x + cw / 2}px`; e.style.top = `${Math.round(Math.min(top + (low ? 1 : 5), end - tall))}px`; e.style.setProperty('--w', `${cw - 8}px`); e.classList.toggle('low', low); a.classList.toggle('tight', low && !side); const q = Math.min(css, (w - 20) / 196, (rh - 130) / 150), z = q * d >= 1 ? Math.floor(q * d) / d : q, v = $('#w-view'); v.style.width = `${196 * z}px`; v.style.height = `${150 * z}px`; $('#w-sum').style.width = `${Math.min(w - 20, Math.max(280, 196 * z))}px`; }
    if (mine) { const low = h - y - (238 + G.sky) * css; a.style.setProperty('--gap', `${x}px`); a.classList.toggle('compact', !side && low < 96); }   // 파는 땅 아래에 남는 높이
  };
  new ResizeObserver(() => fit()).observe($('#app'));
  const ui = {
    fit, room, tree,
    /** 룰렛 창의 글: 붓기 전, 불어난 뒤, 신성석 */
    wheel(r, k) {
      if (k === 'end') { $('#wheel').hidden = true; return; } if (k === 'pour') { $('#wheel').hidden = false; fit(); }
      const up = k !== 'pour'; $('#w-sum').innerHTML = `<span class="st2">${icon('stone', 0, 22)}${f(r.from)}${up ? ` → <b${k === 'coin' ? ' class="coin"' : ''}>${f(r.stone)}</b>` : ''}</span>`;
    },
    veil(v) { $('#veil').classList.toggle('on', v); },
    hush() { sayT = 0; $('#say').hidden = true; },
    /** 용사의 말풍선. 용사를 따라다닙니다 */
    say(text) { if (S.tab === 'bless' || G.heroX() < -20 || G.heroX() > 260) return; const e = $('#say'); e.textContent = text; e.hidden = false; sayT = 2.6 * 60; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); sayW = e.offsetWidth; follow(); },
    pop(text, x, y, cls = '') { const box = $('#pops'); if (box.children.length > 5) box.firstElementChild.remove(); for (const o of box.children) if (/** @type {any} */ (o).dataset.y === String(y)) o.remove(); const e = document.createElement('div'); e.className = `pop ${cls}`; e.dataset.y = String(y); e.textContent = text; e.style.top = `${y}%`; box.append(e); setTimeout(() => e.remove(), calm ? 1500 : 1300); void x; },
    modal(h) { $('#sheet').innerHTML = h; $('#modal').hidden = false; /** @type {HTMLElement} */ ($('#sheet').querySelector('button'))?.focus(); },
    ending() { ui.modal(`${face('demon')}<h1>마왕을 토벌했습니다</h1><p>당신이 벼린 장비를 두른 용사가 마왕의 뿔을 바쳤습니다. 세상에 여명이 찾아옵니다.</p><p class="log">${Math.floor(S.play / 60)}분 동안 몬스터 ${f(S.total)}마리를 토벌하고 신성석 바위 ${f(S.rock.n - 1)}개를 부쉈습니다.</p><button class="btn gold" data-act="close">계속 다스리기</button>`); },
    /** 화면 위쪽의 알림: 빈 글이면 지웁니다. reload면 새로고침 단추를 답니다 */
    trouble(text, reload = false) {
      const d = $('#trouble'); d.textContent = text; d.hidden = !text; if (!text) return;
      const b = document.createElement('button'); b.textContent = reload ? '새로고침' : '닫기'; b.onclick = () => { if (reload) location.reload(); else d.hidden = true; }; d.append(b);
    },
    start() { $('#loading').hidden = true; fit(); draw(true); frame(); warm(Object.keys(PAGES)); tree.show(S.tab === 'bless'); if (S.news) { delete S.news; ui.modal(`<h1>신이 직접 망치를 들었습니다</h1><p>이제 땅을 파는 대신, 신이 징과 망치로 거대한 신성석 바위를 부숩니다. 용사는 쉬지 않고 싸워 신앙을 모으고, 신앙으로 징과 망치가 강해집니다. 바위에서 떨어진 조각으로는 용사의 장비를 만듭니다.</p><p>대장간, 광석, 재련은 사라졌습니다. 가지고 계시던 장비와 탑, 마을, 룰렛, 신성석은 그대로 두었고, 지금까지 열었던 광맥만큼 징과 망치를 미리 키워 두었습니다.</p><button class="btn gold" data-act="close">시작하기</button>`); G.away = null; return; } const a = G.away; if (a) { G.away = null; ui.modal(`<h1>신과 용사가 기다렸습니다</h1><p>자리를 비운 ${a.sec >= 3600 ? `${Math.floor(a.sec / 3600)}시간 ` : ''}${Math.floor(a.sec % 3600 / 60)}분 동안의 수확입니다.</p><p class="haul">${icon('faith', 0, 33)} 신앙 +${f(a.faith)}<br>${icon('stone', 0, 33)} 신성석 조각 +${f(a.stone)}</p><p>조각은 상자에 쌓여 있습니다. 룰렛에 부으면 불어납니다.</p><button class="btn gold" data-act="close">받기</button>`); } },
  };
  return ui;
}
