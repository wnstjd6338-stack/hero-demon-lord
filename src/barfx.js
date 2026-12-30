// 채굴 막대의 타격 연출: 맞은 칸이 도트로 깨져 튀고, 글자가 막대 위로 솟습니다. 도트 하나는 3px
const DOT = 3, GOLD = ['#ffffff', '#fff3b8', '#ffd45c', '#c98a2c'], RED = ['#ffc2ac', '#ee5a4c', '#c93444', '#86182f'], rand = (a, b) => a + Math.random() * (b - a);
export function createBarFx(calm) {
  const $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s)), cv = /** @type {HTMLCanvasElement} */ ($('#barfx')), g = cv.getContext('2d'), box = $('#a-gauge'), bar = $('#bar'), track = $('#track');
  /** @type {any[]} */ let bits = []; /** @type {any[]} */ let waves = []; let last = 0, dirty = false, back = 0;
  const shake = (name) => { if (calm) return; bar.classList.remove('hit1', 'hit2', 'hit0'); void bar.offsetWidth; bar.classList.add(name); };
  return {
    /** kind: miss | hit | perfect | crush. z: 맞은 순간의 { pos, red, half } (막대 길이에 대한 비율), hold: 새 칸이 나타날 때까지의 초 */
    hit(kind, z, hold) {
      const c = cv.getBoundingClientRect(), t = track.getBoundingClientRect(), W = Math.round(c.width / DOT), H = Math.round(c.height / DOT); if (!W) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const x0 = (t.left - c.left) / DOT, y0 = Math.round((t.top - c.top) / DOT), h = Math.round(t.height / DOT), w = t.width / DOT, hx = x0 + z.pos * w; last = performance.now();
      if (kind === 'miss') { shake('hit0'); for (let i = 0; i < 5; i++) bits.push({ x: hx, y: y0 + h - 1, vx: rand(-26, 26), vy: rand(-40, -14), s: 1, c: '#a9b8b0', t: 0, life: rand(0.2, 0.35) }); return; }
      const big = kind !== 'hit', core = z.half * (z.gold ? 1 : 0.36) * w, half = z.half * w, mid = x0 + z.red * w;
      // 칸을 2x2 도트 조각으로 쪼개, 세로줄이 닿은 곳에서 바깥으로 날립니다
      for (let y = 0; y < h; y += 2) for (let x = Math.round(mid - half); x < mid + half; x += 2) {
        const gold = Math.abs(x + 1 - mid) <= core; if (z.gold && Math.random() < 0.55) continue; if (!gold && Math.random() < (big ? 0.45 : 0.3) || calm && Math.random() < 0.7) continue;
        const dx = x + 1 - hx, dy = y + 1 - h * 0.6, d = Math.hypot(dx, dy) + 1, v = (gold ? (big ? rand(70, 150) : rand(20, 50)) : big ? rand(30, 80) : rand(24, 64));
        bits.push({ x, y: y0 + y, vx: dx / d * v + rand(-12, 12), vy: dy / d * v * 0.8 - (gold && big ? rand(40, 95) : rand(14, 46)), s: Math.random() < 0.72 ? 2 : 1, c: (gold ? GOLD : RED)[Math.min(3, Math.floor(y / h * 4))], t: big ? -0.06 : -0.03, life: gold && big ? rand(0.45, 0.8) : rand(0.25, 0.5) });
      }
      for (let i = 0; i < (big ? 18 : 7); i++) { const a = rand(-Math.PI, 0), v = rand(60, big ? 190 : 110); bits.push({ x: hx, y: y0 + h / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 1, c: big ? '#fffbe0' : '#ffd0b0', t: 0, life: rand(0.15, 0.4) }); }
      waves.push({ x: hx, y: y0 + h / 2, r: big ? 30 : 13, c: kind === 'crush' ? '#ffb040' : big ? '#fff3b8' : '#ffb59a', t: 0, life: big ? 0.3 : 0.18, y0, h, big });
      if (bits.length > 420) bits = bits.slice(-420);
      track.classList.remove('back'); track.classList.add('gone'); clearTimeout(back); back = setTimeout(() => { track.classList.remove('gone'); track.classList.add('back'); }, hold * 1000);
      shake(big ? 'hit2' : 'hit1'); /** @type {any} */ (navigator).vibrate?.(big ? 28 : 10);
    },
    /** 막대 위의 글자 */
    word(text, z, cls = '') {
      const b = box.getBoundingClientRect(), t = track.getBoundingClientRect(); if (!b.width) return; for (const o of box.querySelectorAll('.word')) o.remove();
      const e = document.createElement('div'); e.className = `word ${cls}`; e.textContent = text; box.append(e); const half = e.offsetWidth / 2 + 4; e.style.left = `${Math.round(Math.max(half, Math.min(b.width - half, t.left - b.left + z.pos * t.width)))}px`; setTimeout(() => e.remove(), 900);
    },
    /** 매 프레임. 그릴 것이 없으면 아무 일도 하지 않습니다 */
    frame() {
      if (!bits.length && !waves.length) { if (dirty) { g.clearRect(0, 0, cv.width, cv.height); dirty = false; } return; }
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; dirty = true; g.clearRect(0, 0, cv.width, cv.height);
      for (const w of waves) { w.t += dt; const k = w.t / w.life; if (k >= 1) continue; g.globalAlpha = 1 - k; g.fillStyle = w.c; if (w.big && k < 0.4) { g.fillRect(Math.round(w.x) - 2, w.y0 - 14, 4, w.h + 20); g.fillRect(Math.round(w.x) - 1, w.y0 - 24, 2, w.h + 40); } const r = w.r * (1 - (1 - k) ** 3), n = w.big ? 40 : 22; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; g.fillRect(Math.round(w.x + Math.cos(a) * r), Math.round(w.y + Math.sin(a) * r * 0.7), k < 0.4 ? 2 : 1, k < 0.4 ? 2 : 1); } }
      g.globalAlpha = 1; for (const b of bits) { b.t += dt; if (b.t < 0) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(b.x), Math.round(b.y), b.s, b.s); continue; } b.vy += 330 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.fillStyle = b.c; const s = b.t > b.life * 0.7 ? 1 : b.s; g.fillRect(Math.round(b.x), Math.round(b.y), s, s); }
      bits = bits.filter((b) => b.t < b.life && b.y < cv.height + 2); waves = waves.filter((w) => w.t < w.life);
    },
  };
}
