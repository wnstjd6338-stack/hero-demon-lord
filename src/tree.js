// 능력 나무 화면: 끌어서 옮기고, 능력을 누르면 아래에 설명과 해금 단추가 나옵니다
import { icon } from './icons.js';
const $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s)), U = 88, HALF = 28;
export function createTree(G, D) {
  const S = G.S, box = $('#tree'), map = $('#map'), world = $('#world'), card = $('#card'), els = new Map(), lines = new Map(), f = D.fmt;
  const color = Object.fromEntries(D.BRANCHES.map((b) => [b.id, b.color]));
  let x = 0, y = 0, k = 1, sel = /** @type {any} */ (null), open = false, seen = '', placed = false;
  // 선과 마디를 한 번만 만들고, 뒤로는 상태만 바꿉니다
  const mid = (a, b) => (a.x === b.x || a.y === b.y ? `M${a.x * U} ${a.y * U}L${b.x * U} ${b.y * U}` : `M${a.x * U} ${a.y * U}V${(a.y + b.y) / 2 * U}H${b.x * U}V${b.y * U}`);
  let svg = ''; for (const n of D.NODES) for (const p of n.from.length ? n.from : ['root']) svg += `<path data-l="${p}>${n.id}" d="${mid(p === 'root' ? { x: 0, y: 0 } : D.NODE[p], n)}" stroke="${color[n.branch]}"/>`;
  world.innerHTML = `<svg width="1" height="1" aria-hidden="true">${svg}</svg><div class="node root" style="left:${-HALF}px;top:${-HALF}px">${icon('faith', 0, 33)}</div>` + D.NODES.map((n) => `<button class="node" data-act="node:${n.id}" data-key="node:${n.id}" style="left:${n.x * U - HALF}px;top:${n.y * U - HALF}px;--c:${color[n.branch]}"></button>`).join('');
  for (const e of world.querySelectorAll('button')) els.set(/** @type {any} */ (e).dataset.key.slice(5), e);
  for (const e of world.querySelectorAll('path')) lines.set(e.dataset.l, e);
  const have = (id) => id === 'root' || !!S.tree[id];
  /** own 해금함, buy 지금 해금 가능, next 재화가 모자람, dark 앞 능력이 먼저, off 아직 보이지 않음 */
  const state = (n) => (S.tree[n.id] ? 'own' : D.reachable(S, n) ? (S[n.pay] >= n.cost ? 'buy' : 'next') : n.from.some((p) => have(p) || D.reachable(S, D.NODE[p])) ? 'dark' : 'off');
  const put = () => { const r = map.getBoundingClientRect(), b = [-4.6 * U, 5.6 * U, -10.4 * U, 8.4 * U]; x = Math.max(-b[1] * k, Math.min(-b[0] * k, x)); y = Math.max(-b[3] * k, Math.min(-b[2] * k, y)); world.style.transform = `translate(${Math.round(r.width / 2 + x)}px,${Math.round(r.height / 2 + y)}px) scale(${k})`; };
  const look = (n) => { x = -n.x * U * k; y = -n.y * U * k; put(); };
  const zoom = (v, cx = 0, cy = 0) => { const q = Math.max(0.45, Math.min(1.25, v)); x = cx - (cx - x) * q / k; y = cy - (cy - y) * q / k; k = q; put(); };
  /** 갈래에서 다음에 해금할 능력 중 가장 싼 것 */
  const front = (id) => D.NODES.filter((n) => n.branch === id && D.reachable(S, n)).sort((a, b) => a.cost - b.cost)[0] ?? D.NODES.filter((n) => n.branch === id).pop();
  function draw() {
    if (!open) return; const sts = D.NODES.map(state), sig = `${sts.join()}|${sel?.id}|${f(S.stone)}|${f(S.faith)}`; if (sig === seen) return; seen = sig;
    D.NODES.forEach((n, i) => { const e = els.get(n.id), st = sts[i], key = `${st}${sel === n}`; if (e.dataset.st !== key) { e.dataset.st = key; e.className = `node ${st}${sel === n ? ' sel' : ''}`; e.disabled = st === 'off'; e.setAttribute('aria-label', st === 'dark' ? '아직 모르는 능력' : `${n.name}, ${{ own: '해금함', buy: '해금 가능', next: '재화 부족' }[st] ?? ''}`); e.innerHTML = st === 'dark' ? '<b>?</b>' : `${icon(n.icon[0], n.icon[1], 33)}${st === 'own' ? '' : `<span class="${n.pay}">${f(n.cost)}</span>`}`; }
      for (const p of n.from.length ? n.from : ['root']) lines.get(`${p}>${n.id}`)?.setAttribute('class', st === 'own' ? 'on' : st === 'off' ? 'off' : have(p) ? 'half' : 'dim'); });
    $('#t-coins').innerHTML = `<span>${icon('faith', 0, 22)}<em>신앙</em> <b>${f(S.faith)}</b></span><span>${icon('stone', 0, 22)}<em>신성석 조각</em> <b>${f(S.stone)}</b></span>`;
    $('#t-jump').innerHTML = D.BRANCHES.map((b) => { const l = D.NODES.filter((n) => n.branch === b.id), can = l.some((n) => D.canUnlock(S, n)); return `<button data-act="branch:${b.id}" data-key="branch:${b.id}" style="--c:${b.color}" class="${can ? 'can' : ''}">${b.name}<small>${l.filter((n) => S.tree[n.id]).length}/${l.length}</small></button>`; }).join('');
    if (!sel) { card.innerHTML = '<p>위쪽의 징과 망치는 신앙으로, 아래쪽의 용사 장비는 신성석 조각으로 얻습니다.</p>'; return; }
    const n = sel, st = state(n), focus = /** @type {any} */ (document.activeElement)?.dataset?.key === 'unlock';
    if (st === 'dark' || st === 'off') card.innerHTML = `<div class="grow"><h3>아직 모르는 능력</h3><p>먼저 ${n.from.filter((p) => !S.tree[p]).map((p) => (state(D.NODE[p]) === 'dark' ? '앞의 능력' : `'${D.NODE[p].name}'`)).join(', ')}을(를) 해금하세요.</p></div>`;
    else card.innerHTML = `<div class="grow"><h3>${n.name} <small>${D.BRANCHES.find((b) => b.id === n.branch).name}</small></h3><p>${n.fx.slot ? `전투력 +${f(D.itemPower(n.fx.slot, n.fx.tier) - (n.fx.tier ? D.itemPower(n.fx.slot, n.fx.tier - 1) : 0))}. ` : ''}${n.desc}</p></div>${st === 'own' ? `<span class="ok">${n.fx.slot ? '만들었음' : '해금함'}</span>` : `<button data-act="unlock" data-key="unlock" class="btn gold"${st === 'buy' ? '' : ' disabled'}>${n.fx.slot ? '제작' : '해금'} ${icon(n.pay, 0, 22)}${f(n.cost)}</button>`}`;
    if (focus) /** @type {any} */ (card.querySelector('button') ?? els.get(n.id))?.focus({ preventScroll: true });
  }
  // 끌기, 두 손가락 확대, 휠
  const pts = new Map(); let moved = 0, gap = 0;
  map.addEventListener('pointerdown', (e) => { if (!pts.size) moved = 0; pts.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
  map.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); p[0] = e.clientX; p[1] = e.clientY; if (moved > 9 && !map.hasPointerCapture(e.pointerId)) map.setPointerCapture(e.pointerId);
    if (pts.size === 2) { const [a, b] = [...pts.values()], r = map.getBoundingClientRect(), g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(k * g / gap, (a[0] + b[0]) / 2 - r.left - r.width / 2, (a[1] + b[1]) / 2 - r.top - r.height / 2); gap = g; } else if (moved > 9) { x += dx; y += dy; put(); }
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) map.addEventListener(t, (e) => { pts.delete(/** @type {any} */ (e).pointerId); gap = 0; });
  map.addEventListener('click', (e) => { if (moved > 9) { e.stopPropagation(); e.preventDefault(); } }, true);
  map.addEventListener('wheel', (e) => { e.preventDefault(); const r = map.getBoundingClientRect(); zoom(k * (e.deltaY > 0 ? 0.88 : 1.14), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, { passive: false });
  world.addEventListener('focusin', (e) => { const n = D.NODE[/** @type {any} */ (e.target).dataset?.key?.slice(5)]; if (n && /** @type {any} */ (e.target).matches(':focus-visible')) look(n); });
  new ResizeObserver(() => { if (open) put(); }).observe(map);
  return {
    show(v) { if (v === open) return; open = v; box.hidden = !v; $('#app').classList.toggle('treeing', v); pts.clear(); if (v) { seen = ''; if (!placed) { placed = true; if (innerWidth < 640) k = 0.85; } put(); draw(); } },
    draw, pick(id) { sel = sel?.id === id && !D.canUnlock(S, sel) ? null : D.NODE[id]; draw(); },
    /** 그 능력을 바로 보여 줍니다 */
    reveal(id) { sel = D.NODE[id]; look(sel); draw(); },
    jump(id) { sel = front(id); look(sel); draw(); }, zoom: (d) => zoom(k * (d > 0 ? 1.25 : 0.8)),
    unlock() { if (!sel || !G.unlock(sel.id)) return; const e = els.get(sel.id); draw(); e.classList.add('pop1'); setTimeout(() => e.classList.remove('pop1'), 450); },
  };
}
