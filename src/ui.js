// 창: 채광 / 재련 / 제작 / 용사 / 축복. 규칙은 main.js의 G에 있고, 여기서는 보여 주고 누름을 전합니다.
import { icon } from './icons.js';
import { createMonster } from './actors.js';

const $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s));
export function createUi(G, D) {
  const S = G.S, f = D.fmt, TABS = [['mine', '채광'], ['smelt', '재련'], ['craft', '제작'], ['hero', '용사'], ['bless', '축복']];
  let craftTier = Math.min(S.mineOpen - 1, 5), down = false, last = '', lastTab = '', asked = false, acc = 0; const faces = new Map();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const face = (id) => { let u = faces.get(id); if (!u) { const m = createMonster(id); m.build({ act: 'idle', t: 0, x: 0, y: 0, face: 1, seed: 0.55, gone: 0 }, 0, 0); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; m.fig.draw({ rect: (x, y, w, h) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + w); d = Math.max(d, y + h); } }, 0, 0); const s = Math.max(c - a, d - b), v = document.createElement('canvas'); v.width = v.height = s; const g = v.getContext('2d'); m.fig.draw({ rect: (x, y, w, h, col) => { g.fillStyle = `#${col.toString(16).padStart(6, '0')}`; g.fillRect(x - a + ((s - (c - a)) >> 1), y - b + (s - (d - b)), w, h); } }, 0, 0); u = v.toDataURL(); faces.set(id, u); } return `<img class="face" alt="" src="${u}">`; };
  const esc = (k, dis, cls = '') => `data-act="${k}" data-key="${k}" class="btn ${cls}"${dis ? ' disabled' : ''}`;
  const need = (kind, tier, name, have, n) => `<span class="need ${have >= n ? 'ok' : 'no'}">${icon(kind, tier, 22)}<span>${name} <b>${f(have)}/${n}</b></span></span>`;
  const PAGES = {
    mine() {
      const c = D.pickCost(S.pick), t = S.mineOpen, n = t < 6 ? D.mineNeed(t) : null;
      return `<section class="row"><div class="grow"><h3>신의 곡괭이 ${S.pick}단계</h3><p>타격 ${f(D.pickPower(S.pick))} → <b class="up">${f(D.pickPower(S.pick + 1))}</b></p></div><button ${esc('pick', S.stone < c, 'gold')}>강화 ${icon('stone', 0, 22)}${f(c)}</button></section>
      <h2>광산</h2><div class="mines">${D.MINES.map((m, i) => (i < S.mineOpen ? `<button data-act="mine:${i}" data-key="mine:${i}" class="mine ${i === S.mine ? 'on' : ''}" aria-pressed="${i === S.mine}">${icon('ore', i, 33)}<span>${m.ore}<b>${f(S.ore[i])}</b></span></button>` : `<div class="mine off">${icon('ore', i, 33)}<span>${i === t ? '다음' : '잠김'}</span></div>`)).join('')}</div>
      ${n ? `<section class="row"><div class="grow"><h3>${D.MINES[t].place}</h3><p><span class="${S.pick >= n.pick ? 'ok' : 'no'}">곡괭이 ${S.pick}/${n.pick}단계</span> · <span class="${S.ore[t - 1] >= n.ore ? 'ok' : 'no'}">${D.MINES[t - 1].ore} 광석 ${f(S.ore[t - 1])}/${n.ore}</span></p></div><button ${esc('open', S.pick < n.pick || S.ore[t - 1] < n.ore)}>개방</button></section>` : ''}`;
    },
    smelt() {
      const busy = S.furnace.n > 0;
      return `<h2>녹일 광석 <small>광석 2개로 주괴 1개, 한 번에 최대 ${D.furnaceCap(S.up.furnace)}개</small></h2>${D.MINES.slice(0, S.mineOpen).map((m, i) => { const n = G.canLoad(i); return `<section class="row">${icon('ingot', i, 33)}<div class="grow"><h3>${m.ore} 주괴 ${f(S.ingot[i])}</h3><p>광석 ${f(S.ore[i])}</p></div><button ${esc(`load:${i}`, busy || n < 1)}>${n ? `${n}개 녹이기` : '광석 부족'}</button></section>`; }).reverse().join('')}
      ${S.up.loader ? `<section class="row"><div class="grow"><h3>광석 수레</h3><p>${D.MINES[S.load].ore} 광석을 자동으로 넣습니다. 다른 광석을 직접 녹이면 그 광석으로 바뀝니다.</p></div><button ${esc('auto', false)} aria-pressed="${S.autoLoad}">${S.autoLoad ? '켜짐' : '꺼짐'}</button></section>` : ''}`;
    },
    craft() {
      if (S.gift) return ''; const top = Math.min(6, S.mineOpen + (S.mineOpen === 6 ? 1 : 0) - 1); if (craftTier > top) craftTier = top;
      const chips = Array.from({ length: top + 1 }, (_, t) => `<button data-act="tier:${t}" data-key="tier:${t}" class="chip ${t === craftTier ? 'on' : ''}" aria-pressed="${t === craftTier}">${t === 6 ? '성검' : D.MINES[t].ore}</button>`).join('');
      return `<div class="chips">${chips}</div>${D.SLOTS.filter((s) => craftTier < 6 || s.id === 'sword').map((s) => {
        const t = craftTier, r = D.recipe(s.id, t), g = S.gear[s.id], ps = Object.entries(r.parts).map(([k, n]) => [D.monOf(Math.min(t, 6), k), n]), p0 = D.itemPower(s.id, t, 0), now = g ? D.itemPower(s.id, g.tier, g.q) : 0, diff = p0 - now;
        const ask = ps.find(([m, n]) => (S.parts[m.id] ?? 0) < n && S.target !== m.id && D.power(S) >= m.need);
        return `<section class="item"><div class="row0">${icon(s.id, t, 44)}<div class="grow"><h3>${D.itemName(s.id, t)}</h3><p>전투력 ${f(p0)}부터 <span class="${diff > 0 ? 'ok' : 'dim'}">${diff > 0 ? `(+${f(diff)})` : '(착용 장비 이하)'}</span></p></div><button ${esc(`craft:${s.id}`, !!S.forging || !G.canCraft(s.id, t), 'gold')}>제작</button></div><div class="needs">${need('ingot', r.metal, '주괴', S.ingot[r.metal], r.ingot)}${ps.map(([m, n]) => need(m.id, 0, m.part, S.parts[m.id] ?? 0, n)).join('')}${ask ? `<button ${esc(`ask:${ask[0].id}`, false, 'small')}>${ask[0].name} 토벌 요청</button>` : ''}</div></section>`;
      }).join('')}`;
    },
    hero() {
      const P = D.power(S);
      return `<section class="gear">${D.SLOTS.map((s) => { const g = S.gear[s.id]; return `<div class="slot">${g ? icon(s.id, g.tier, 33) : `<span class="empty">${icon(s.id, -1, 33)}</span>`}<span>${g ? D.itemName(s.id, g.tier) : `${s.name} 없음`}</span>${g ? `<i class="q${g.q}">${D.QUALITY[g.q].name}</i>` : ''}</div>`; }).join('')}</section>
      <h2>부산물 요청 <small>전투력이 되면 용사가 바로 사냥합니다</small></h2>${D.MONSTERS.filter((m) => m.region <= D.MON[S.target].region + 1 || P >= m.need * 0.3 || m.side === 'boss').map((m) => { const on = S.target === m.id, ok = P >= m.need; return `<section class="row mon ${on ? 'on' : ''}">${ok || (S.kills[m.id] ?? 0) ? face(m.id) : `<span class="dark">${face(m.id)}</span>`}<div class="grow"><h3>${m.name} <small>${D.REGIONS[m.region - 1].name}</small></h3><p>${icon(m.id, 0, 22)}${m.part} ${f(S.parts[m.id] ?? 0)}</p><p class="${ok ? 'ok' : 'no'}">필요 전투력 ${f(m.need)}</p></div><button ${esc(`ask:${m.id}`, on || !ok, m.side === 'boss' ? 'red' : '')}>${on ? '토벌 중' : ok ? '요청' : '부족'}</button></section>`; }).join('')}
      <h2>기록</h2><p class="log">토벌 ${f(S.total)}마리 · 제작 ${f(S.crafted)}개 · 함께한 시간 ${Math.floor(S.play / 60)}분</p>${asked ? `<section class="row"><div class="grow"><h3>처음부터 다시 할까요?</h3><p>지금까지의 기록이 모두 지워집니다.</p></div><button ${esc('keep', false)}>취소</button><button ${esc('wipe', false, 'red')}>모두 지우기</button></section>` : `<button ${esc('reset', false, 'small')}>처음부터 다시 하기</button>`}`;
    },
    bless() {
      let group = ''; return D.UPGRADES.map((u) => { const lv = S.up[u.id], max = lv >= u.max, c = D.upCost(u, lv), h = u.group === group ? '' : `<h2>${(group = u.group)}</h2>`; return `${h}<section class="row"><div class="grow"><h3>${u.name} <small>${lv}/${u.max}</small></h3><p>${u.desc}</p><p class="dim">${u.fx(lv)}${max ? '' : ` → <b class="up">${u.fx(lv + 1)}</b>`}</p></div><button ${esc(`up:${u.id}`, max || S.faith < c, 'gold')}>${max ? '완성' : `${icon('faith', 0, 22)}${f(c)}`}</button></section>`; }).join('');
    },
  };
  const ACT = { pick: G.upPick, open: G.openMine, auto: () => { S.autoLoad = !S.autoLoad; }, give: () => { G.give(); craftTier = Math.min(craftTier, 6); }, offer: G.offer, pump: G.pump, pour: () => G.pour(), reset: () => { asked = true; }, keep: () => { asked = false; }, wipe: G.wipe, sound: () => G.setSound(!S.sound), close: () => { $('#modal').hidden = true; } };
  const ACT1 = { mine: (v) => G.setMine(+v), load: (v) => G.loadFurnace(+v), tier: (v) => { craftTier = +v; }, craft: (v) => { G.startCraft(v, craftTier); $('#scroll').scrollTop = 0; }, ask: G.request, up: G.buyUp, tab: (v) => { G.setTab(v); asked = false; } };
  document.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest?.('[data-act]'); if (!b || /** @type {any} */ (b).disabled) return; G.touch(); const [a, v] = b.dataset.act.split(':'); if (v !== undefined) ACT1[a]?.(v); else ACT[a]?.(); down = false; draw(true); });
  document.addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest?.('#panel')) down = true; }); for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => setTimeout(() => { down = false; }, 60));
  const hitGauge = (e) => { e.preventDefault(); G.touch(); if (S.forging && S.tab === 'craft') G.forgeStrike(); else flash(G.strike()); };
  $('#gauge').addEventListener('pointerdown', hitGauge);
  $('#stage').addEventListener('pointerdown', (e) => { if (/** @type {HTMLElement} */ (e.target).closest('button')) return; G.touch(); G.tapStage(); });
  document.addEventListener('keydown', (e) => { if (e.repeat || !$('#modal').hidden) return; const t = /** @type {HTMLElement} */ (e.target), ctl = t.closest?.('button') && t.id !== 'gauge'; if ((e.code === 'Space' || e.code === 'Enter') && !ctl) { e.preventDefault(); G.touch(); G.tapStage(); } else if (/^Digit[1-5]$/.test(e.code)) { ACT1.tab(TABS[+e.code[5] - 1][0]); draw(true); } });
  $('#gauge').addEventListener('click', (e) => e.preventDefault());
  let fl = 0; function flash(k) { if (!k) return; const g = $('#gauge'); g.dataset.hit = k; clearTimeout(fl); fl = setTimeout(() => { delete g.dataset.hit; }, 150); }
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-act="tab:${k}" data-tab="${k}"><span>${n}</span><i></i></button>`).join('');
  const set = (sel, t) => { const e = $(sel); if (e.textContent !== t) e.textContent = t; }, html = (sel, t) => { const e = $(sel); if (e.dataset.h !== t) { e.dataset.h = t; e.innerHTML = t; } }, show = (sel, v) => { const e = $(sel); if (e.hidden === v) e.hidden = !v; };

  /** 다른 창의 아이콘을 한가할 때 하나씩 미리 만들어, 창을 처음 열 때 끊기지 않게 합니다 */
  const warm = (keys) => { if (keys.length) setTimeout(() => { PAGES[keys[0]](); warm(keys.slice(1)); }, 350); };
  function draw(force) {
    const P = D.power(S), H = G.B.hero, tab = S.tab, forging = tab === 'craft' && !!S.forging;
    html('#coins', `<span title="신성석">${icon('stone', 0, 22)}<em>신성석</em> <b>${f(S.stone)}</b></span><span title="신앙">${icon('faith', 0, 22)}<em>신앙</em> <b>${f(S.faith)}</b></span>`);
    set('#power', f(P)); set('#lv', `용사 Lv.${S.lv}`); $('#hp').style.width = `${Math.max(0, H.hp / H.max) * 100}%`; $('#xp').style.width = `${S.xp / D.xpNeed(S.lv) * 100}%`;
    const m = G.B.mon; set('#where', S.dead > 0 ? `신전에서 부활 중 ${Math.ceil(S.dead)}초` : `${D.REGIONS[m.region - 1].name} · ${m.name}`); $('#where').classList.toggle('bad', S.dead > 0);
    set('#snd', S.sound ? '소리 켬' : '소리 끔'); $('#snd').setAttribute('aria-pressed', String(S.sound)); set('#hint', G.advice());
    show('#a-gauge', tab === 'mine' || forging); show('#a-smelt', tab === 'smelt'); show('#a-gift', tab === 'craft' && !!S.gift);
    if (tab === 'mine') { set('#g-name', `${D.MINES[S.mine].ore} 광맥`); set('#g-side', G.gauge.combo > 1 ? `연속 ${G.gauge.combo}회 · 타격 ${Math.round(G.comboMul() * 100)}%` : '붉은 곳에서 누르세요'); }
    else if (forging) { const J = S.forging; set('#g-name', `${D.itemName(J.slot, J.tier)} 벼리기`); set('#g-side', `망치질 ${J.got.length}/${J.n}`); }
    if (tab === 'smelt') { const F = S.furnace, max = G.heatMax(), full = F.n && F.heat >= max; set('#s-name', F.n ? `${D.MINES[F.metal].ore} 주괴 ${F.n}개` : '용광로가 비었습니다'); set('#s-side', !F.n ? '아래에서 광석을 고르세요' : full ? '다 녹았습니다' : `${Math.ceil((max - F.heat) / (1 + 1.5 * S.up.bellows))}초 남음`); $('#heat').style.width = `${F.n ? F.heat / max * 100 : 0}%`; /** @type {any} */ ($('#b-pour')).disabled = !full; /** @type {any} */ ($('#b-pump')).disabled = !F.n || !!full; }
    if (tab === 'craft' && S.gift) { const g = S.gift, now = S.gear[g.slot], a = D.itemPower(g.slot, g.tier, g.q), b = now ? D.itemPower(g.slot, now.tier, now.q) : 0; html('#a-gift', `<div class="row0">${icon(g.slot, g.tier, 55)}<div class="grow"><h3><i class="q${g.q}">${D.QUALITY[g.q].name}</i> ${D.itemName(g.slot, g.tier)}</h3><p>전투력 ${f(a)} <span class="${a >= b ? 'ok' : 'no'}">${a >= b ? '+' : '-'}${f(Math.abs(a - b))}</span></p></div></div><div class="two"><button ${esc('give', false, 'gold')}>용사에게 하사</button><button ${esc('offer', false)}>제물로 녹이기 ${icon('faith', 0, 22)}+${f(G.offerValue(g))}</button></div>`); }
    // 알림 점: 지금 할 일이 있는 창
    const n = S.mineOpen < 6 ? D.mineNeed(S.mineOpen) : null, top = Math.min(6, S.mineOpen === 6 ? 6 : S.mineOpen - 1), dot = { mine: S.stone >= D.pickCost(S.pick) || (n && S.pick >= n.pick && S.ore[S.mineOpen - 1] >= n.ore), smelt: (S.furnace.n && S.furnace.heat >= G.heatMax()) || (!S.furnace.n && G.canLoad(S.mineOpen - 1) >= 2), craft: !!S.gift || !!S.forging || D.SLOTS.some((s) => { for (let t = top; t > (S.gear[s.id]?.tier ?? -1); t--) if ((t < 6 || s.id === 'sword') && G.canCraft(s.id, t)) return true; return false; }), hero: P >= D.MON.demon.need && !S.won, bless: D.UPGRADES.some((u) => S.up[u.id] < u.max && S.faith >= D.upCost(u, S.up[u.id])) };
    for (const [k] of TABS) { const b = $(`[data-tab=${k}]`); b.setAttribute('aria-pressed', String(k === tab)); b.classList.toggle('dot', !!dot[k]); }
    if (down && !force) return; const h = PAGES[tab](); if (h === last) return; last = h; const key = /** @type {HTMLElement} */ (document.activeElement)?.dataset?.key, p = $('#panel'); p.innerHTML = h; if (tab !== lastTab) { $('#scroll').scrollTop = 0; lastTab = tab; } if (key) /** @type {HTMLElement} */ (p.querySelector(`[data-key="${key}"]`))?.focus({ preventScroll: true });
  }
  // 막대: 바뀐 값만 쓰고, 세로줄은 자리 계산이 필요 없는 transform으로 옮깁니다
  const wrote = {}; const put = (sel, k, v) => { const id = sel + k; if (wrote[id] !== v) { wrote[id] = v; $(sel).style[k] = v; } }; let barW = 0;
  function frame() {                                        // 막대는 매 프레임, 나머지는 초당 7번쯤
    const forging = S.tab === 'craft' && S.forging;
    if (S.tab === 'mine' || forging) { const g = forging ? G.forge : G.gauge, tol = G.forgeTol(), c = forging ? g.at : g.red, half = forging ? tol.w * 0.5 : g.half, core = forging ? tol.p : g.half * 0.36; put('#red', 'left', `${(c - half) * 100}%`); put('#red', 'width', `${half * 200}%`); put('#core', 'left', `${(c - core) * 100}%`); put('#core', 'width', `${core * 200}%`); if (!barW || acc % 30 === 0) barW = $('#gauge').clientWidth; put('#line', 'transform', `translateX(${(g.pos * barW).toFixed(1)}px)`); put('#rockhp', 'width', `${forging ? forging.got.length / forging.n * 100 : Math.max(0, G.rock.hp / G.rock.max) * 100}%`); }
    if (++acc % 9 === 0) draw(false); if (acc % 60 === 5) fit(); requestAnimationFrame(frame);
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
    fit,
    flash, veil: (v) => $('#veil').classList.toggle('on', v),
    pop(text, x, y, cls = '') { const box = $('#pops'); if (box.children.length > 5) box.firstElementChild.remove(); for (const o of box.children) if (/** @type {any} */ (o).dataset.y === String(y)) o.remove(); const e = document.createElement('div'); e.className = `pop ${cls}`; e.dataset.y = String(y); e.textContent = text; e.style.top = `${y}%`; box.append(e); setTimeout(() => e.remove(), calm ? 1500 : 1300); void x; },
    modal(h) { $('#sheet').innerHTML = h; $('#modal').hidden = false; /** @type {HTMLElement} */ ($('#sheet').querySelector('button'))?.focus(); },
    ending() { ui.modal(`${face('demon')}<h1>마왕을 토벌했습니다</h1><p>당신이 벼린 장비를 두른 용사가 마왕의 왕관을 바쳤습니다. 세상에 여명이 찾아옵니다.</p><p class="log">${Math.floor(S.play / 60)}분 동안 몬스터 ${f(S.total)}마리를 토벌하고 장비 ${f(S.crafted)}개를 만들었습니다.</p><button class="btn gold" data-act="close">계속 다스리기</button>`); },
    /** 화면 위쪽의 알림: 빈 글이면 지웁니다. reload면 새로고침 단추를 답니다 */
    trouble(text, reload = false) {
      const d = $('#trouble'); d.textContent = text; d.hidden = !text; if (!text) return;
      const b = document.createElement('button'); b.textContent = reload ? '새로고침' : '닫기'; b.onclick = () => { if (reload) location.reload(); else d.hidden = true; }; d.append(b);
    },
    start() { $('#loading').hidden = true; fit(); draw(true); frame(); warm(Object.keys(PAGES)); const a = G.away; if (a) { G.away = null; ui.modal(`<h1>용사가 기다렸습니다</h1><p>자리를 비운 ${a.sec >= 3600 ? `${Math.floor(a.sec / 3600)}시간 ` : ''}${Math.floor(a.sec % 3600 / 60)}분 동안의 수확입니다.</p><p class="haul">${a.kills ? `${icon(a.mon.id, 0, 33)} ${a.mon.part} +${f(a.part)}<br>${icon('faith', 0, 33)} 신앙 +${f(a.faith)}<br>` : ''}${a.ore ? `${icon('ore', S.mine, 33)} ${D.MINES[S.mine].ore} 광석 +${f(a.ore)}` : ''}</p><button class="btn gold" data-act="close">받기</button>`); } },
  };
  return ui;
}
