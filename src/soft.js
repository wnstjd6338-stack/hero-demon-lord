// 240 x 200 도트 전용 렌더러. 픽셀코어의 범용 WebGL 단계(조명, 안개, 번짐, 확대) 대신 도트를 메모리에 바로 찍어
// 캔버스에 한 번 올립니다. 그래픽 가속이 없어도 가볍고, 확대는 CSS의 image-rendering: pixelated가 합니다.
// 붓의 이름과 도트 규칙은 픽셀코어의 batch / fx / ui와 같습니다: 도트 중심이 도형 안이면 칠하고, 번짐은 없습니다.
// 순서: 배경 -> batch(불투명, 깊이 비교) -> fx(반투명, 뒤에 모아 그림) -> 팔레트로 맞춤 -> 흔들림 -> ui
const LIN = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
const BITS = 6, SIDE = 1 << BITS;                          // 팔레트 표: 색마다 64단계
const TO = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) { const c = i / 4096; TO[i] = Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * (SIDE - 1)); }
const abgr = (c) => (0xff000000 | (c & 255) << 16 | (c & 0xff00) | c >> 16 & 255) >>> 0;
const lab = (r, g, b) => { const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
const RECT = 0, TRI = 1, DISC = 2, RING = 3, GLOW = 4, LINE = 5, REC = 13;

/** top: 위로 더 보여 줄 하늘의 줄 수 */
export function createSoft(canvas, W, H, top = 0) {
  const g2 = canvas.getContext('2d', { alpha: false }), img = g2.createImageData(W, H), out = new Uint32Array(img.data.buffer), N = W * H;
  const col = new Uint32Array(N), zb = new Uint8Array(N), bgC = new Uint32Array(N), bgZ = new Uint8Array(N);
  const lr = new Float32Array(N), lg = new Float32Array(N), lb = new Float32Array(N), hit = new Uint8Array(N), touched = new Int32Array(N); let nt = 0;
  let layers = [], bgKey = '', ox = 0, lim = H, low = 0, high = 0, cut = 0, tip = 0, seam = 0;   // 위아래가 다른 곳을 비출 때: 위는 high에서 cut줄까지, 아래는 low
  const oy = -top;
  // ---- 팔레트 ----
  let pal = [], palLab = new Float32Array(0), exact = new Map(); const lut = new Uint32Array(SIDE ** 3);
  const nearest = (r, g, b) => { const [L, A, B] = lab(r, g, b); let best = 0, d = 1e9; for (let i = 0; i < pal.length; i++) { const x = L - palLab[i * 3], y = A - palLab[i * 3 + 1], z = B - palLab[i * 3 + 2], e = x * x + y * y + z * z; if (e < d) { d = e; best = i; } } return pal[best]; };
  const snap = (c) => { let v = exact.get(c); if (v === undefined) exact.set(c, (v = nearest(LIN[c >> 16 & 255], LIN[c >> 8 & 255], LIN[c & 255]))); return v; };
  const mixed = (i) => { let v = lut[i]; if (!v) { const k = 255 / (SIDE - 1); v = lut[i] = nearest(LIN[Math.round((i >> 2 * BITS) * k)], LIN[Math.round((i >> BITS & SIDE - 1) * k)], LIN[Math.round((i & SIDE - 1) * k)]); } return v; };

  // ---- 불투명한 붓 ----
  let Z = 0, style = null;
  const span = (y, x0, x1, c) => { if (y < 0 || y >= lim) return; if (x0 < 0) x0 = 0; if (x1 > W) x1 = W; for (let i = y * W + x0, e = y * W + x1; i < e; i++) if (Z <= zb[i]) { zb[i] = Z; col[i] = c; } };
  /** 볼록 다각형의 줄: 좌표 배열 p의 n점을 훑어 줄마다 fn(y, x0, x1) */
  const P = new Float64Array(64);
  const fill = (n, fn, c) => {
    let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { const y = P[i * 2 + 1]; if (y < lo) lo = y; if (y > hi) hi = y; }
    const y0 = Math.max(0, Math.ceil(lo - 0.502)), y1 = Math.min(H - 1, Math.floor(hi - 0.501));
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5 + 1 / 512; let a = 1e9, b = -1e9;
      for (let i = 0, j = n - 1; i < n; j = i++) { const ya = P[j * 2 + 1], yb = P[i * 2 + 1]; if (ya <= yc === yb <= yc) continue; const x = P[j * 2] + (yc - ya) / (yb - ya) * (P[i * 2] - P[j * 2]); if (x < a) a = x; if (x > b) b = x; }
      if (b > a) fn(y, Math.ceil(a - 0.5 - 1 / 256), Math.ceil(b - 0.5 - 1 / 256), c);
    }
  };
  const batch = {
    /** 미리 팔레트에 맞춘 색으로 된 그림을 통째로 찍습니다 (0은 투명). stamp는 팔레트가 바뀌었는지 보는 표 */
    color: (c) => snap(c), stamp: () => exact,
    image(p, w, h, x, y) { x = Math.round(x - ox); y -= oy; const a = Math.max(0, -x), b = Math.min(w, W - x); for (let j = Math.max(0, -y); j < h && y + j < lim; j++) for (let i = a, q = j * w + a, k = (y + j) * W + x + a; i < b; i++, q++, k++) if (p[q] && Z <= zb[k]) { zb[k] = Z; col[k] = p[q]; } return batch; },
    style(s) { if (s !== style) { style = s; Z = s._zb; } return batch; },
    rect(x, y, w, h, c) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } x -= ox; y -= oy; const x0 = Math.ceil(x - 0.5), x1 = Math.ceil(x + w - 0.5), y1 = Math.ceil(y + h - 0.5), k = snap(c); for (let j = Math.ceil(y - 0.5); j < y1; j++) span(j, x0, x1, k); return batch; },
    tri(ax, ay, bx, by, cx, cy, c) { P[0] = ax - ox; P[1] = ay - oy; P[2] = bx - ox; P[3] = by - oy; P[4] = cx - ox; P[5] = cy - oy; fill(3, span, snap(c)); return batch; },
    poly(p, c) { const n = p.length >> 1; for (let i = 0; i < n; i++) { P[i * 2] = p[i * 2] - ox; P[i * 2 + 1] = p[i * 2 + 1] - oy; } fill(n, span, snap(c)); return batch; },
    ellipse(x, y, rx, ry, rot, c) { rx = Math.max(0.5, rx); ry = Math.max(0.5, ry); x -= ox; y -= oy; const k = snap(c), y1 = Math.floor(y + ry - 0.5); for (let j = Math.ceil(y - ry - 0.5); j <= y1; j++) { const v = (j + 0.5 - y) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v)); span(j, Math.ceil(x - h - 0.5), Math.floor(x + h - 0.5) + 1, k); } return batch; },
  };

  // ---- 반투명한 붓: 적어 두었다가 불투명한 것이 다 놓인 뒤 그립니다 ----
  let rec = new Float64Array(REC * 2048), nr = 0, fz = 0, fadd = 0;
  const put = (t, a, b, c, d, e, f, color, al) => { if (!(al > 0)) return fx; b -= oy; if (t === RECT || t === LINE || t === TRI) d -= oy; if (t === TRI) f -= oy; if ((nr + 1) * REC > rec.length) { const n = new Float64Array(rec.length * 2); n.set(rec); rec = n; } const i = nr++ * REC; rec[i] = t; rec[i + 1] = a; rec[i + 2] = b; rec[i + 3] = c; rec[i + 4] = d; rec[i + 5] = e; rec[i + 6] = f; rec[i + 7] = color; rec[i + 8] = al; rec[i + 9] = fz; rec[i + 10] = fadd; rec[i + 11] = lim; rec[i + 12] = tip; return fx; };
  const fx = {
    style(s) { fz = Math.max(1, Math.round(s.z * 255)); fadd = s.blend === 'add' ? 1 : 0; return fx; },
    rect(x, y, w, h, c, a = 1) { return w > 0 && h > 0 ? put(RECT, x - ox, y, x - ox + w, y + h, 0, 0, c, a) : fx; },
    tri(ax, ay, bx, by, cx, cy, c, a = 1) { return put(TRI, ax - ox, ay, bx - ox, by, cx - ox, cy, c, a); },
    poly(p, c, a = 1) { for (let k = 1; k + 1 < p.length >> 1; k++) fx.tri(p[0], p[1], p[k * 2], p[k * 2 + 1], p[k * 2 + 2], p[k * 2 + 3], c, a); return fx; },
    band(x0, y0, x1, y1, w0, w1, c, a = 1) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (l < 1e-6) return fx; const nx = -dy / l / 2, ny = dx / l / 2; fx.tri(x0 + nx * w0, y0 + ny * w0, x1 + nx * w1, y1 + ny * w1, x1 - nx * w1, y1 - ny * w1, c, a); return fx.tri(x0 + nx * w0, y0 + ny * w0, x1 - nx * w1, y1 - ny * w1, x0 - nx * w0, y0 - ny * w0, c, a); },
    circle(x, y, r, c, a = 1) { return r < 0.75 ? fx.rect(Math.floor(x), Math.floor(y), 1, 1, c, a) : put(RING, x - ox, y, r, r, 1, 0, c, a); },
    ring(x, y, r, w, c, a = 1, q = 1) { return r > 0 && w > 0 ? put(RING, x - ox, y, r, w, q > 0 ? q : 1, 0, c, a) : fx; },
    ellipse(x, y, rx, ry, c, a = 1) { return rx > 0 && ry > 0 ? fx.ring(x, y, rx, rx, c, a, ry / rx) : fx; },
    glow(x, y, r, c, a = 1) { return r > 0 ? put(GLOW, x - ox, y, r, 0, 0, 0, c, a) : fx; },
    line(x0, y0, x1, y1, w, c, a = 1) { return put(LINE, x0 - ox, y0, x1 - ox, y1, 0, 0, c, a); },
    star(x, y, r, c, a = 1) { x = Math.floor(x); y = Math.floor(y); const R = Math.max(0, Math.round(r)); fx.rect(x, y, 1, 1, c, a); if (R) { const n = Math.ceil(R / 2), m = R - n, h = a / 2; fx.rect(x - n, y, n, 1, c, a).rect(x + 1, y, n, 1, c, a).rect(x, y - n, 1, n, c, a).rect(x, y + 1, 1, n, c, a); if (m) fx.rect(x - R, y, m, 1, c, h).rect(x + 1 + n, y, m, 1, c, h).rect(x, y - R, 1, m, c, h).rect(x, y + 1 + n, 1, m, c, h); } return fx; },
  };
  let cr = 0, cg = 0, cb = 0, ca = 0, keep = 0, cz = 0, cl = H, ct = 0;      // 지금 그리는 붓: 빛으로 바꾼 색 x 세기, 바탕이 남는 몫, 깊이
  const dot = (i, k) => { if (i < ct || zb[i] < cz) return; if (!hit[i]) { hit[i] = 1; touched[nt++] = i; const c = col[i]; lr[i] = LIN[c & 255]; lg[i] = LIN[c >> 8 & 255]; lb[i] = LIN[c >> 16 & 255]; } const m = keep ? 1 : 1 - ca * k; lr[i] = lr[i] * m + cr * k; lg[i] = lg[i] * m + cg * k; lb[i] = lb[i] * m + cb * k; };
  const soft = (y, x0, x1) => { if (y < 0 || y >= cl) return; if (x0 < 0) x0 = 0; if (x1 > W) x1 = W; for (let i = y * W + x0, e = y * W + x1; i < e; i++) dot(i, 1); };
  function flush() {
    for (let q = 0; q < nr; q++) {
      const i = q * REC, t = rec[i], a = rec[i + 1], b = rec[i + 2], c = rec[i + 3], d = rec[i + 4], e = rec[i + 5], f = rec[i + 6], k = rec[i + 7]; ca = rec[i + 8]; cz = rec[i + 9]; keep = rec[i + 10]; cl = rec[i + 11]; ct = rec[i + 12] * W; cr = LIN[k >> 16 & 255] * ca; cg = LIN[k >> 8 & 255] * ca; cb = LIN[k & 255] * ca;
      if (t === RECT) { const x0 = Math.ceil(a - 0.5), x1 = Math.ceil(c - 0.5), y1 = Math.ceil(d - 0.5); for (let y = Math.ceil(b - 0.5); y < y1; y++) soft(y, x0, x1); }
      else if (t === TRI) { P[0] = a; P[1] = b; P[2] = c; P[3] = d; P[4] = e; P[5] = f; fill(3, soft); }
      else if (t === RING) { const ry = c * e, ri = c - d, y1 = Math.floor(b + ry - 0.5); for (let y = Math.ceil(b - ry - 0.5); y <= y1; y++) { const v = (y + 0.5 - b) / e, h = Math.sqrt(Math.max(0, c * c - v * v)), x0 = Math.ceil(a - h - 0.5), x1 = Math.floor(a + h - 0.5) + 1; if (ri > 0 && Math.abs(v) <= ri) { const n = Math.sqrt(ri * ri - v * v); soft(y, x0, Math.ceil(a - n - 0.5)); soft(y, Math.max(x0, Math.floor(a + n - 0.5) + 1), x1); } else soft(y, x0, x1); } }
      else if (t === GLOW) { const y1 = Math.min(cl - 1, Math.floor(b + c)), xa = Math.max(0, Math.ceil(a - c - 0.5)), xb = Math.min(W - 1, Math.floor(a + c - 0.5)); for (let y = Math.max(0, Math.ceil(b - c - 0.5)); y <= y1; y++) { const dy = y + 0.5 - b, q2 = dy * dy; for (let x = xa; x <= xb; x++) { const dx = x + 0.5 - a, e2 = dx * dx + q2; if (e2 < c * c) { const r = 1 - Math.sqrt(e2) / c; dot(y * W + x, r * r); } } } }
      else { const n = Math.max(1, Math.round(Math.max(Math.abs(c - a), Math.abs(d - b)))); for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, x = Math.floor(a + (c - a) * u), y = Math.floor(b + (d - b) * u); if (x >= 0 && x < W && y >= 0 && y < cl) dot(y * W + x, 1); } }
    }
    const S = (v) => TO[v >= 1 ? 4096 : v * 4096 | 0];
    for (let q = 0; q < nt; q++) { const i = touched[q]; hit[i] = 0; col[i] = mixed(S(lr[i]) << 2 * BITS | S(lg[i]) << BITS | S(lb[i])); }
    nt = 0; nr = 0;
  }

  // ---- 화면에 붙은 글자와 막대 ----
  const over = (i, c, a) => { if (a >= 1) { out[i] = abgr(c); return; } const o = out[i], r = o & 255, g = o >> 8 & 255, b = o >> 16 & 255; out[i] = (0xff000000 | b + ((c & 255) - b) * a << 16 | g + ((c >> 8 & 255) - g) * a << 8 | r + ((c >> 16 & 255) - r) * a) >>> 0; };
  const ui = {
    width: W, height: H,
    rect(x, y, w, h, c, a = 1) { const x0 = Math.max(0, Math.round(x)), x1 = Math.min(W, Math.round(x) + Math.round(w)), y1 = Math.min(H, Math.round(y) + Math.round(h)); for (let j = Math.max(0, Math.round(y)); j < y1; j++) for (let i = x0; i < x1; i++) over(j * W + i, c, a); return ui; },
    bitmap(bits, w, h, x, y, c, a = 1) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) if (y + j >= 0 && y + j < H) for (let i = 0; i < w; i++) if (bits[j * w + i] && x + i >= 0 && x + i < W) over((y + j) * W + x + i, c, a); return ui; },
  };

  function background() {
    const see = (cam) => layers.map((l) => Math.max(0, Math.min(l.w - W, Math.floor(cam * l.par)))), at = see(low), up = see(high), key = `${at}/${up}/${cut}`; if (key === bgKey) return; bgKey = key; bgC.fill(0xff000000); bgZ.fill(255);
    layers.forEach((l, q) => { const all = l.solid; for (let y = 0; y < Math.min(H, l.h - oy); y++) { const v = y + oy, s = y < cut ? up[q] : at[q], a = (v < 0 ? -v & 1 : v) * l.w + s, b = y * W; if (all) { bgC.set(l.c.subarray(a, a + W), b); bgZ.set(l.z.subarray(a, a + W), b); } else for (let x = 0; x < W; x++) { const c = l.c[a + x]; if (c) { bgC[b + x] = c; bgZ[b + x] = l.z[a + x]; } } } });
  }
  return {
    width: W, height: H, top, batch, fx, ui,
    /** 배경과 그 팔레트: 층마다 색을 미리 팔레트에 맞춰 둡니다 (뒤에서 앞으로) */
    setScene(baked, colors) {
      pal = [...new Set(colors)].map(abgr); palLab = new Float32Array(pal.length * 3); pal.forEach((c, i) => palLab.set(lab(LIN[c & 255], LIN[c >> 8 & 255], LIN[c >> 16 & 255]), i * 3)); exact = new Map(); lut.fill(0); bgKey = '';
      layers = [...baked].sort((a, b) => b.z - a.z).map((l) => { const n = l.width * l.height, c = new Uint32Array(n), z = new Uint8Array(n); let solid = true; for (let i = 0; i < n; i++) { if (l.albedo[i * 4 + 3] < 128 && !l.aux[i * 4]) { solid = false; continue; } c[i] = snap(l.albedo[i * 4] << 16 | l.albedo[i * 4 + 1] << 8 | l.albedo[i * 4 + 2]); z[i] = l.aux[i * 4] || Math.round(l.z * 255); } return { w: l.width, h: l.height, par: Array.isArray(l.parallax) ? l.parallax[0] : l.parallax, c, z, solid }; });
    },
    begin(cam, top_ = cam, line = 0) { low = Math.floor(cam); high = Math.floor(top_); cut = line ? line - oy : 0; seam = line ? Math.max(0, line - oy) : 0; tip = 0; ox = low; lim = H; background(); col.set(bgC); zb.set(bgZ); style = null; },
    /** 붓이 닿을 곳: 1이면 위쪽(지상), 0이면 아래쪽(땅속) */
    zone(up) { if (up) { ox = high; lim = cut || H; tip = 0; } else { ox = low; lim = H; tip = seam; } },   // 땅속의 빛은 땅 위로 새지 않습니다
    /** 반투명 붓을 풀고, 흔들어서, 글자를 얹어 올립니다 */
    end(sx, sy, drawUi) {
      flush();
      if (sx || sy) for (let y = 0; y < H; y++) { const r = Math.max(0, Math.min(H - 1, y - sy)) * W; for (let x = 0; x < W; x++) out[y * W + x] = col[r + Math.max(0, Math.min(W - 1, x - sx))]; } else out.set(col);
      drawUi(ui); g2.putImageData(img, 0, 0);
    },
  };
}
