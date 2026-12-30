(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // engine/core/options.js
  function takes(what, have2, also = "", groups = {}) {
    const inner = Object.entries(groups).map(([name, names]) => ({ name, check: takes(`${what}: ${name}`, names) })), words = [];
    const list = have2.split(" ").map((one) => {
      const at2 = one.indexOf(":");
      if (at2 < 0) return one;
      words.push([one.slice(0, at2), `${what}: ${one.slice(0, at2)}`, one.slice(at2 + 1).split("|")]);
      return one.slice(0, at2);
    });
    let known;
    let at = what;
    for (let k = 2; TAKES.has(at) && WRITTEN.get(at) !== have2; k++) at = `${what} (${k})`;
    TAKES.set(at, list);
    WRITTEN.set(at, have2);
    if (words.length) WORDS.set(at, Object.fromEntries(words.map(([name, , set]) => [name, set])));
    return (o) => {
      if (typeof o !== "object" || o === null) return;
      known ??= /* @__PURE__ */ new Set([...list, ...also.split(" ")]);
      for (const k in o) if (!known.has(k)) throw new Error(refusal(what, k, list));
      for (let i = 0; i < words.length; i++) {
        const w = o[words[i][0]];
        if (typeof w === "string") wordOf(words[i][1], w, words[i][2]);
        else if (Array.isArray(w)) {
          for (let n = 0; n < w.length; n++) if (typeof w[n] === "string") wordOf(words[i][1], w[n], words[i][2]);
        }
      }
      for (let i = 0; i < inner.length; i++) if (!Array.isArray(o[inner[i].name])) inner[i].check(o[inner[i].name]);
    };
  }
  function often(check) {
    let made = 0, left = 0, last2;
    const look = (o) => {
      left = ++made < 500 ? 0 : made < 1500 ? 60 : 1020;
      if (o !== last2) {
        check(o);
        last2 = o;
      }
    };
    return (o) => {
      if (--left < 0) look(o);
    };
  }
  function wordOf(what, word, have2) {
    if (!have2.includes(word)) {
      const near = nearest(String(word), have2);
      throw new Error(`${what} "${word}"${near ? `, did you mean "${near}"?` : "?"} (have: ${have2.join(", ")})`);
    }
    return word;
  }
  function refusal(what, k, list) {
    const near = nearest(k, list);
    return `${what}: no option "${k}"${near && `, did you mean "${near}"?`} (have: ${list.join(" ")})`;
  }
  function nearest(k, list) {
    let near = "", least = 0.4;
    for (const name of list) {
      const d = unlike(k.toLowerCase(), name.toLowerCase());
      if (d < least) {
        least = d;
        near = name;
      }
    }
    return near;
  }
  function unlike(a, b) {
    const D2 = [Array.from({ length: b.length + 1 }, (_, j) => j)];
    for (let i = 1; i <= a.length; i++) {
      D2.push([i]);
      for (let j = 1; j <= b.length; j++) {
        D2[i][j] = Math.min(D2[i - 1][j] + 1, D2[i][j - 1] + 1, D2[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D2[i][j] = Math.min(D2[i][j], D2[i - 2][j - 2] + 1);
      }
    }
    const share2 = D2[a.length][b.length] / Math.max(a.length, b.length);
    return a.startsWith(b) || b.startsWith(a) ? Math.min(share2, 0.3) : share2;
  }
  var TAKES, WORDS, WRITTEN;
  var init_options = __esm({
    "engine/core/options.js"() {
      TAKES = /* @__PURE__ */ new Map();
      WORDS = /* @__PURE__ */ new Map();
      WRITTEN = /* @__PURE__ */ new Map();
    }
  });

  // engine/core/scale.js
  function createScale(w, h, unit) {
    w = Math.max(1, Math.round(+w || 0));
    h = Math.max(1, Math.round(+h || 0));
    const k = unit !== void 0 && unit > 0 ? +unit : Math.min(w, h) / REF_SIDE;
    const key = `${w}x${h}@${k}`;
    let S4 = CACHE.get(key);
    if (S4) return S4;
    const area = w * h / REF_AREA;
    S4 = Object.freeze({
      w,
      h,
      k,
      area,
      px: (n, min = 1) => n === 0 ? 0 : Math.sign(n) * Math.max(min, Math.round(Math.abs(n) * k)),
      len: (n) => n * k,
      count: (n, min = 1) => Math.max(min, Math.round(n * area)),
      fx: (f) => Math.round(f * w),
      fy: (f) => Math.round(f * h)
    });
    if (CACHE.size > 64) CACHE.clear();
    CACHE.set(key, S4);
    return S4;
  }
  function setFrame(w, h, unit) {
    const next = createScale(w, h, unit);
    if (!E[1] && E[0] > 0 && next.k !== 1 && !E[2]) {
      E[2] = 1;
      const text = `setFrame(${next.w}, ${next.h}): the frame was asked ${E[0]} time(s) before it was set, and answered 640 × 360 (unit 1): whatever was built then (kits, figures, feel tables at a module's top level) took its size DEFAULTS at that size and keeps them; this frame's unit is ${Math.round(next.k * 1e3) / 1e3}. Call setFrame(w, h) FIRST in the module (createApp calls it too, but only when it runs)`;
      WARNED.push(text);
      if (typeof console !== "undefined") console.warn(`[pixelcore] ${text}`);
    }
    E[1] = 1;
    AMBIENT = next;
    return AMBIENT;
  }
  function frameScale() {
    if (!E[1]) E[0]++;
    return AMBIENT;
  }
  function scaleOf(src) {
    if (src === void 0 || src === null) {
      if (!E[1]) E[0]++;
      return AMBIENT;
    }
    if (typeof src === "number") return src > 0 ? createScale(AMBIENT.w, AMBIENT.h, src) : AMBIENT;
    if (Array.isArray(src) || ArrayBuffer.isView(src)) {
      const a = (
        /** @type {any} */
        src
      );
      return a.length >= 2 && a[0] > 0 && a[1] > 0 ? ofSize(a[0], a[1]) : AMBIENT;
    }
    if (typeof src !== "object" && typeof src !== "function") return AMBIENT;
    if (typeof src.px === "function" && typeof src.k === "number") return src;
    if (src.unit !== void 0 && src.unit !== null && src.unit !== src && typeof src.unit !== "function") {
      const u = src.unit;
      if (typeof u !== "number" || u > 0) return scaleOf(u);
    }
    if (src.view && src.view !== src && typeof src.view === "object" && src.view.length >= 2) return scaleOf(src.view);
    if (src.viewW > 0 && src.viewH > 0) return ofSize(src.viewW, src.viewH);
    if (typeof src.width === "number" && typeof src.height === "number" && src.width > 0 && src.height > 0 && src.albedo === void 0) return ofSize(src.width, src.height);
    if (!E[1]) E[0]++;
    return AMBIENT;
  }
  function within(v, key, by) {
    if (typeof v === "number") return key === "0" ? by(v) : v;
    if (typeof v === "function") return key[0] === "*" ? v : (...a) => within(v(...a), key, by);
    const dot = key.indexOf("."), name = dot < 0 ? key : key.slice(0, dot), list = isList(v);
    if (name === "*") return !list ? v : typeof v[0] === "number" ? within(v, key.slice(dot + 1), by) : Array.from(v, (one) => within(one, key.slice(dot + 1), by));
    if (list && !/^\d+$/.test(name)) return Array.from(v, (one) => typeof one === "object" ? within(one, key, by) : one);
    if (!list && (!v || typeof v !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(v))) || v[name] === void 0) return v;
    const out4 = list ? Array.from(v) : { ...v };
    out4[name] = dot < 0 ? grown(v[name], by) : within(v[name], key.slice(dot + 1), by);
    return out4;
  }
  function scaleTable(table, lengths, src, whole = [], specks = []) {
    const S4 = scaleOf(src);
    let out4 = { ...table };
    if (S4.k === 1) return out4;
    for (const key of lengths) out4 = within(out4, key, S4.len);
    for (const key of whole) out4 = within(out4, key, S4.px);
    for (const key of specks) out4 = within(out4, key, (n) => n > 1 ? Math.max(1, n * S4.k) : n);
    return out4;
  }
  var REF_SIDE, REF_AREA, CACHE, AMBIENT, E, WARNED, ofSize, grown, isList;
  var init_scale = __esm({
    "engine/core/scale.js"() {
      REF_SIDE = 360;
      REF_AREA = 640 * 360;
      CACHE = /* @__PURE__ */ new Map();
      AMBIENT = createScale(640, 360);
      E = new Int32Array(3);
      WARNED = [];
      ofSize = (w, h) => Math.round(w) === AMBIENT.w && Math.round(h) === AMBIENT.h ? AMBIENT : createScale(w, h);
      grown = (v, by) => typeof v === "number" ? by(v) : typeof v === "function" ? (...a) => grown(v(...a), by) : isList(v) ? Array.from(v, (n) => grown(n, by)) : v;
      isList = (v) => Array.isArray(v) || ArrayBuffer.isView(v);
    }
  });

  // engine/core/period.js
  function snapPeriod(p, T) {
    if (!(T > 0) || !(p > 0)) return p;
    return T / Math.max(1, Math.round(T / p));
  }
  function stepRate(hz, T = 0) {
    if (!(hz > 0)) return 0;
    const want = 60 / hz, loops = T > 0, N2 = loops ? Math.round(T * 60) : 0;
    if (!loops || Math.abs(T * 60 - N2) < 1e-4) {
      if (want < 1.34) return 60;
      let lo = 2 * Math.floor(want / 2), hi = 2 * Math.ceil(want / 2);
      while (lo > 0 && N2 % lo) lo -= 2;
      while (N2 % hi && hi < 2 * want) hi += 2;
      const down = lo > 0 ? want / lo : 9, up = N2 % hi ? 9 : hi / want;
      if (Math.min(down, up) <= 1.75) return 60 / (down < up ? lo : hi);
    }
    return loops ? Math.max(1, Math.round(T * hz)) / T : hz;
  }
  var TAU, loopT;
  var init_period = __esm({
    "engine/core/period.js"() {
      TAU = Math.PI * 2;
      loopT = (t, T) => T > 0 ? t - Math.floor(t / T) * T : t;
    }
  });

  // engine/gfx/air.js
  var AIR_KINDS, AIR_STEPS, AIR_LAST, DEG, ROUND, STEP2, LAB, createLitAir, NONE2;
  var init_air = __esm({
    "engine/gfx/air.js"() {
      AIR_KINDS = Object.freeze({
        clean: Object.freeze({ show: 0, reach: 0.3, grain: 8, rough: 2 }),
        dust: Object.freeze({ show: 0.8, reach: 0.32, grain: Object.freeze([10, 7]), rough: 3 }),
        smoke: Object.freeze({ show: 1, reach: 0.36, grain: Object.freeze([15, 10]), rough: 5 }),
        mist: Object.freeze({ show: 0.9, reach: 0.36, grain: Object.freeze([20, 10]), rough: 3 }),
        rain: Object.freeze({ show: 0.6, reach: 0.28, grain: Object.freeze([4, 13, -0.35]), rough: 3 }),
        snow: Object.freeze({ show: 0.8, reach: 0.32, grain: Object.freeze([13, 6]), rough: 4 }),
        spray: Object.freeze({ show: 0.9, reach: 0.36, grain: Object.freeze([13, 7]), rough: 7 }),
        water: Object.freeze({ show: 0.8, reach: 0.36, grain: Object.freeze([24, 9]), rough: 3, hue: 190 })
      });
      AIR_STEPS = Object.freeze({
        halo: Object.freeze([0.12, 0.78]),
        beam: Object.freeze([0.1, 0.72]),
        steps: Object.freeze([5, 8]),
        dense: 0.7,
        late: 1.6,
        heart: 0.5,
        mantle: 0.5,
        core: 0.62,
        tone: Object.freeze([0.45, 0.62]),
        behind: Object.freeze([0.85, 0.7]),
        least: Object.freeze([0.69, 0.83]),
        most: Object.freeze([0.4, 0.6]),
        turn: 6,
        deep: 0.1,
        seam: 6,
        power: 1.1
      });
      AIR_LAST = Object.freeze([AIR_STEPS.halo, AIR_STEPS.beam].map((run, k) => run[0] + 0.5 * (run[1] - run[0]) / AIR_STEPS.steps[k]));
      DEG = Math.PI / (2 * 90);
      ROUND = 4 * 90;
      STEP2 = Math.log(1.25);
      LAB = new Float64Array(3);
      createLitAir = () => new Float64Array(10);
      NONE2 = Object.freeze([0, 0]);
    }
  });

  // engine/gfx/palette.js
  function oklab(r, g, b) {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    lab2[0] = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    lab2[1] = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    lab2[2] = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  }
  function rampSteps(name, colors, who = "registerRamps") {
    const n = colors && typeof colors === "object" ? colors.length : 0;
    if (!(n >= 1 && n <= RAMP_STEPS)) throw new Error(`${who}: ${name}: give an array of 1 to ${RAMP_STEPS} colours 0xRRGGBB (got ${Array.isArray(colors) ? n : typeof colors})`);
    const out4 = [];
    let last2 = -1;
    for (let i = 0; i < n; i++) {
      const c = colors[i];
      if (!Number.isInteger(c) || c < 0 || c > 16777215) throw new Error(`${who}: ${name}: step ${i} is ${c}, not a colour 0xRRGGBB`);
      const L = hexToOklab(c)[0];
      if (L < last2 - 5e-4) throw new Error(`${who}: ${name}: step ${i} (${hexText(c)}) is darker than step ${i - 1} (${hexText(out4[i - 1])}); give the steps dark to light`);
      last2 = L;
      out4.push(c);
    }
    return out4;
  }
  function hexToOklab(hex2) {
    oklab(srgbToLinear(hex2 >> 16 & 255), srgbToLinear(hex2 >> 8 & 255), srgbToLinear(hex2 & 255));
    return [lab2[0], lab2[1], lab2[2]];
  }
  function oklabToHex(L, A2, B2) {
    const l = (L + 0.3963377774 * A2 + 0.2158037573 * B2) ** 3;
    const m = (L - 0.1055613458 * A2 - 0.0638541728 * B2) ** 3;
    const s = (L - 0.0894841775 * A2 - 1.291485548 * B2) ** 3;
    const enc = (v) => {
      const c = v <= 31308e-7 ? v * 12.92 : 1.055 * Math.pow(Math.max(0, v), 1 / 2.4) - 0.055;
      return Math.max(0, Math.min(255, Math.round(c * 255)));
    };
    return enc(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) << 16 | enc(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) << 8 | enc(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
  }
  function rampFrom(anchors, steps, o = {}) {
    RAMP_FROM_OPTIONS(o);
    if (!anchors || !anchors.length) throw new Error("rampFrom: at least one anchor");
    const n = Math.max(1, steps | 0);
    const pts = anchors.map(hexToOklab);
    if (pts.length === 1) {
      const [L, A2, B2] = pts[0], sp = o.spread ?? 0.3;
      const lo = Math.max(0.04, L - sp), hi = Math.min(0.98, L + sp);
      const out5 = [];
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0.5 : i / (n - 1), l = lo + (hi - lo) * t;
        const k = 1 - Math.min(1, Math.abs(l - L) / Math.max(1e-3, sp)) * 0.6;
        out5.push(oklabToHex(l, A2 * k, B2 * k));
      }
      return out5;
    }
    const out4 = [];
    const segs = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : i / (n - 1) * segs;
      const k = Math.min(segs - 1, Math.floor(u)), t = u - k, a = pts[k], b = pts[k + 1];
      out4.push(oklabToHex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t));
    }
    return out4;
  }
  function greyRamp(n = 16, lo = 0.15, hi = 0.96) {
    const out4 = [];
    for (let i = 0; i < n; i++) out4.push(oklabToHex(lo + (hi - lo) * (n === 1 ? 0 : i / (n - 1)), 0, 0));
    return out4;
  }
  function buildPalette(spec) {
    BUILD_PALETTE_OPTIONS(spec);
    const b = paletteBudget(spec);
    if (b.count > 256) throw new Error(b.message);
    return b.colors;
  }
  function paletteBudget(spec, o = {}) {
    BUDGET_SPEC_OPTIONS(spec);
    PALETTE_BUDGET_OPTIONS(o);
    const out4 = [];
    const seen = /* @__PURE__ */ new Set();
    const ramps = [];
    const merge = Math.max(0, spec && spec.merge || 0);
    const labs = [];
    const add3 = (c, whole = false) => {
      c = c & 16777215;
      if (seen.has(c)) return 0;
      if (merge > 0) {
        const q = hexToOklab(c);
        if (!whole && labs.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < merge)) return 0;
        labs.push(q);
      }
      seen.add(c);
      out4.push(c);
      return 1;
    };
    const names = spec && spec.names || [];
    const addRamp = (r, name, whole) => {
      const cols = Array.isArray(r) ? r : rampFrom(r.anchors, r.steps, { spread: r.spread });
      let a2 = 0;
      for (const c of cols) a2 += add3(c, whole);
      ramps.push({ name, size: cols.length, adds: a2 });
    };
    (spec && spec.exact || []).forEach((r, i) => addRamp(r, `exact ${i}`, true));
    (spec && spec.ramps || []).forEach((r, i) => addRamp(r, names[i] ?? `ramp ${i}`, false));
    let a = 0;
    for (const c of spec && spec.colors || []) a += add3(c);
    if (a) ramps.push({ name: "colors", size: (spec && spec.colors || []).length, adds: a });
    if (spec && spec.grey) {
      a = 0;
      for (const c of greyRamp(spec.grey)) a += add3(c);
      ramps.push({ name: "grey", size: spec.grey, adds: a });
    }
    const tw = o.twin ?? 0.012, lab3 = out4.map(hexToOklab);
    let twins = 0;
    for (let i = 0; i < lab3.length; i++) {
      for (let j = 0; j < i; j++) {
        const d = Math.hypot(lab3[i][0] - lab3[j][0], lab3[i][1] - lab3[j][1], lab3[i][2] - lab3[j][2]);
        if (d < tw) {
          twins++;
          break;
        }
      }
    }
    const count2 = out4.length, near = o.near ?? 224, ok = count2 <= 256;
    const top = [...ramps].sort((p, q) => q.adds - p.adds).slice(0, 5).map((r) => `${r.name} +${r.adds}`).join(", ");
    let message = `palette: ${count2} colours of 256 (${256 - count2} left)`;
    if (count2 > near) {
      message = (ok ? `palette: ${count2} colours (near the cap: at most 256, ${256 - count2} left).` : `buildPalette: ${count2} colours (at most 256: ${count2 - 256} over).`) + ` Biggest additions: ${top}. ${twins} colours are near-twins of another (Oklab < ${tw}). What to cut:` + (twins && !merge ? ` \`merge: ${tw}\` in the spec leaves the near-twins out;` : "") + " fewer steps in mix / lit ramps (4–5 instead of 6–9); slice each ramp to the steps a plane really paints (body ± 2) before mixRamps / litRamp; mix ramps only for materials a light covers in BIG areas (props snap fine to their own ramps); one ramp per far plane, not per object; drop `grey` when the materials already hold neutrals.";
    }
    return { count: count2, left: 256 - count2, colors: out4, ramps, twins, ok, message };
  }
  var srgbToLinear, lab2, PALETTE_LUTBUILDER_OPTIONS, PREBUILD_PALETTE_LUT_OPTIONS, RAMP_STEPS, hexText, RAMP_FROM_OPTIONS, BUILD_PALETTE_OPTIONS, PALETTE_BUDGET_OPTIONS, BUDGET_SPEC_OPTIONS, TRANSITION_PALETTES_OPTIONS, AIR_RAMPS_OPTIONS, GRADE_OPTIONS, LIT_RAMP_OPTIONS;
  var init_palette = __esm({
    "engine/gfx/palette.js"() {
      init_options();
      init_air();
      srgbToLinear = (c) => {
        const v = c / 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      lab2 = new Float64Array(3);
      PALETTE_LUTBUILDER_OPTIONS = takes("createPaletteLUTBuilder", "size maxDitherDist chromaWeight deadZone");
      PREBUILD_PALETTE_LUT_OPTIONS = takes("prebuildPaletteLUT", "sliceMs");
      RAMP_STEPS = 16;
      hexText = (c) => "#" + c.toString(16).padStart(6, "0");
      RAMP_FROM_OPTIONS = often(takes("rampFrom", "spread"));
      BUILD_PALETTE_OPTIONS = takes("buildPalette", "ramps colors grey exact merge", "names");
      PALETTE_BUDGET_OPTIONS = takes("paletteBudget", "near twin");
      BUDGET_SPEC_OPTIONS = takes("paletteBudget: spec", "ramps colors grey exact merge names");
      TRANSITION_PALETTES_OPTIONS = takes("transitionPalettes", "keep twin maxTwin max names");
      AIR_RAMPS_OPTIONS = takes("airRamps", "levels fogAt lamps add sky");
      GRADE_OPTIONS = often(takes("gradeColor", "exposure tint shoulder contrast saturation", "dither ditherFar bands"));
      LIT_RAMP_OPTIONS = takes("litRamp", "fill steps levels from to litClamp fog fogAmount grade", "", { grade: "exposure tint shoulder contrast saturation dither ditherFar bands" });
    }
  });

  // engine/gfx/material.js
  function heldId(colors, name) {
    const seen = colors && typeof colors === "object" ? heldOf.get(colors) : void 0, S4 = seen === void 0 ? null : HELD[seen];
    if (S4 && S4.length === colors.length) {
      let i = 0;
      while (i < S4.length && S4[i] === colors[i]) i++;
      if (i === S4.length) return (
        /** @type {number} */
        seen
      );
    }
    const steps = rampSteps(name, colors, "materialId"), text = steps.join();
    let id = HELD_IDS.get(text);
    if (id === void 0) {
      if (HELD.length > HELD_MAX) throw new RangeError(`materialId: more than ${HELD_MAX} distinct ramps in the materials of one page`);
      id = HELD.length;
      HELD.push(steps);
      HELD_IDS.set(text, id);
    }
    heldOf.set(colors, id);
    return id;
  }
  function heldKey(props) {
    const q = (
      /** @type {any} */
      props.ramp
    ), c = props.contrast;
    if (q === true) throw new TypeError("materialId: ramp: true is for a painter that knows its ramp (paintSurface); here give the colours, dark to light");
    if (q === void 0 || q === null || q === false) {
      if (c !== void 0 && c !== null && c !== 1) throw new RangeError("materialId: contrast is how far the light moves a px along its ramp: give `ramp` with it");
      return 0;
    }
    if (props.unlit) throw new TypeError("materialId: a px of an unlit material shows the tone it is painted with, no light picks its step: leave out `unlit` or `ramp`");
    const n = c === void 0 || c === null ? Q : Math.round(+c * Q);
    if (!(n >= 1 && n <= 127)) throw new RangeError(`materialId: contrast ${c} is outside 1/${Q} … 7.9 (1 = as the light falls, 2 = twice as far along the ramp)`);
    if (typeof q !== "object" || typeof q[0] !== "object") return heldId(q, "ramp") << 7 | n;
    if (q.length > MAT_RAMPS) throw new RangeError(`materialId: ramp: ${q.length} ramps, at most ${MAT_RAMPS} (one for each colour of light)`);
    let key = 0;
    for (let i = q.length - 1; i >= 0; i--) key = key * 128 + heldId(q[i], q.length > 1 ? `ramp ${i + 1}` : "ramp");
    return key * 128 + n;
  }
  function materialId(props) {
    OPTIONS3(props);
    if (typeof props === "number") {
      if (!(props >= 0 && props < MAT_MAX)) throw new RangeError(`materialId: id ${props} is outside 0..${MAT_MAX - 1}`);
      return props | 0;
    }
    if (!props) return 0;
    const r = q01(props.receive, 1, 2), g = q01(props.gloss, 0, 1), t = q01(props.transl, 0, 1), f = q01(props.reflect, 0, 1);
    const l = q01(props.lamps, 1, 2), k = q01(props.key, 1, 1), off = (props.rim === false ? MAT_OFF.rim : 0) + (props.cast === false ? MAT_OFF.cast : 0) + (props.shafts === false ? MAT_OFF.shafts : 0);
    const cy = props.cycle || 0;
    if (!(Number.isInteger(cy) && cy >= 0 && cy <= CYCLE_MAX)) throw new RangeError(`materialId: cycle ${props.cycle} is not 1..${CYCLE_MAX} (the place in env.cycles, counted from 1; 0 = none)`);
    const key = rowKey(r, g, t, f, props.unlit ? 1 : 0, cy, l, k, off), own = props.ramp === void 0 && props.contrast === void 0 ? 0 : heldKey(props);
    let rows = own ? HELD_ROWS.get(own) : IDS;
    if (!rows) HELD_ROWS.set(own, rows = /* @__PURE__ */ new Map());
    const have2 = rows.get(key);
    if (have2 !== void 0) return have2;
    if (count >= MAT_MAX) throw new RangeError(`materialId: more than ${MAT_MAX} distinct materials (light props are held in 1/16 steps: merge the ones that differ by less; each different ramp is one: give the whole ramp, not slices of it)`);
    const id = count++, o = id * MAT_STRIDE;
    MATERIAL_TABLE[o] = r / Q;
    MATERIAL_TABLE[o + 1] = g / Q;
    MATERIAL_TABLE[o + 2] = t / Q;
    MATERIAL_TABLE[o + 3] = f / Q;
    MATERIAL_TABLE[o + 4] = props.unlit ? 1 : 0;
    MATERIAL_TABLE[o + 5] = cy;
    MATERIAL_TABLE[o + 6] = l / Q;
    MATERIAL_TABLE[o + 7] = k / Q;
    MATERIAL_TABLE[o + 8] = off & MAT_OFF.rim ? 0 : 1;
    MATERIAL_TABLE[o + 9] = off & MAT_OFF.cast ? 0 : 1;
    MATERIAL_TABLE[o + 10] = off & MAT_OFF.shafts ? 0 : 1;
    if (off & MAT_OFF.cast) OFF_CAST[id >> 5] |= 1 << (id & 31);
    if (off & MAT_OFF.shafts) OFF_SHAFTS[id >> 5] |= 1 << (id & 31);
    if (own) {
      let v = Math.floor(own / 128);
      for (let i = 0; i < MAT_RAMPS; i++) {
        MATERIAL_RAMPS[id * 4 + i] = v % 128;
        v = Math.floor(v / 128);
      }
      MATERIAL_RAMPS[id * 4 + 3] = own % 128;
      HELD_BITS[id >> 5] |= 1 << (id & 31);
    }
    rows.set(key, id);
    version++;
    return id;
  }
  var MAT_MAX, MAT_RAMPS, HELD_MAX, CYCLE_MAX, MAT_STRIDE, MAT_RECEIVE_SCALE, MAT_OFF, PLAIN, MATERIAL_TABLE, Q, rowKey, PLAIN_KEY, IDS, count, version, OFF_CAST, OFF_SHAFTS, HELD, HELD_IDS, heldOf, HELD_ROWS, MATERIAL_RAMPS, HELD_BITS, q01, OPTIONS3, MATERIAL_OFF_GLSL;
  var init_material = __esm({
    "engine/gfx/material.js"() {
      init_options();
      init_palette();
      MAT_MAX = 64;
      MAT_RAMPS = 3;
      HELD_MAX = 127;
      CYCLE_MAX = 4;
      MAT_STRIDE = 11;
      MAT_RECEIVE_SCALE = 255 / 112;
      MAT_OFF = Object.freeze({ rim: 1, cast: 2, shafts: 4 });
      PLAIN = [1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
      MATERIAL_TABLE = new Float32Array(MAT_MAX * MAT_STRIDE).map((_, i) => PLAIN[i % MAT_STRIDE]);
      Q = 16;
      rowKey = (r, g, t, f, u, cy, l, k, off) => r + 64 * (g + 32 * (t + 32 * (f + 32 * (u + 2 * (cy + 8 * (l + 64 * (k + 32 * off)))))));
      PLAIN_KEY = rowKey(Q, 0, 0, 0, 0, 0, Q, Q, 0);
      IDS = /* @__PURE__ */ new Map([[PLAIN_KEY, 0]]);
      count = 1;
      version = 1;
      OFF_CAST = new Int32Array(MAT_MAX / 32);
      OFF_SHAFTS = new Int32Array(MAT_MAX / 32);
      HELD = [[]];
      HELD_IDS = /* @__PURE__ */ new Map();
      heldOf = /* @__PURE__ */ new WeakMap();
      HELD_ROWS = /* @__PURE__ */ new Map();
      MATERIAL_RAMPS = new Uint8Array(MAT_MAX * 4);
      HELD_BITS = new Int32Array(MAT_MAX / 32);
      q01 = (v, d, hi) => {
        const n = v === void 0 || v === null ? d : +v;
        return Math.max(0, Math.min(hi * Q, Math.round((n === n ? n : d) * Q)));
      };
      OPTIONS3 = often(takes("materialId", "receive gloss transl reflect unlit cycle lamps key rim cast shafts ramp contrast"));
      MATERIAL_OFF_GLSL = "bool materialOff(ivec2 mask, int id) { return (((id < 32 ? mask.x : mask.y) >> (id & 31)) & 1) == 1; }\n";
    }
  });

  // engine/gfx/gl.js
  var TEXTURE_OPTIONS, TARGET_OPTIONS;
  var init_gl = __esm({
    "engine/gfx/gl.js"() {
      init_options();
      TEXTURE_OPTIONS = takes("createTexture", "width height depth internalFormat format type filter wrap data");
      TARGET_OPTIONS = takes("createTarget", "width height depth attachments");
    }
  });

  // engine/gfx/depth.js
  function createDepthModel(bands = DEFAULT_BANDS, over2 = {}) {
    OPTIONS4(over2);
    const list = [];
    for (const name of Object.keys(bands)) {
      const b = bands[name];
      if (!b || typeof b.z !== "number" || !(b.z > 0 && b.z <= 1)) throw new Error(`depth band ${name}: z must be in (0, 1]`);
      list.push({ name, z: b.z, parallax: typeof b.parallax === "number" ? b.parallax : 1 });
    }
    for (const r of REQUIRED) if (!list.some((b) => b.name === r)) throw new Error(`depth model needs a ${r} band`);
    list.sort((a, b) => a.z - b.z);
    const Z2 = {};
    const PARALLAX2 = {};
    for (const b of list) {
      Z2[b.name] = b.z;
      PARALLAX2[b.name] = b.parallax;
    }
    const WALL2 = Z2.WALL, FRONT = Z2.FRONT;
    const bg = list.filter((b) => b.z > WALL2 && b.parallax !== 1 && b.z < 0.97);
    const sky = list.filter((b) => b.z >= 0.97);
    const far = bg.length ? bg[bg.length - 1].z : WALL2;
    const mid = (a, b) => (a + b) / 2;
    const bgStart = over2.bgStart ?? (bg.length ? mid(WALL2, bg[0].z) : mid(WALL2, 1));
    const bgSplit1 = bg.length > 1 ? mid(bg[0].z, bg[1].z) : 2;
    const bgSplit2 = bg.length > 2 ? mid(bg[1].z, bg[2].z) : 2;
    const steps = [];
    for (let i = 0; i < list.length; i++) {
      const b = list[i], n = list[i + 1];
      if (!n) {
        steps.push([Infinity, b.parallax]);
        break;
      }
      if (n.parallax !== b.parallax) steps.push([mid(b.z, n.z), b.parallax]);
    }
    const parallaxOf = (z) => {
      for (const [t, p] of steps) if (z < t) return p;
      return steps[steps.length - 1][1];
    };
    let pg = fl(steps[steps.length - 1][1]);
    for (let i = steps.length - 2; i >= 0; i--) pg = `(z) < ${fl(steps[i][0])} ? ${fl(steps[i][1])} : ${pg}`;
    const m = {
      playMin: over2.playMin ?? FRONT - 0.05,
      playMax: over2.playMax ?? WALL2,
      behind: over2.behind ?? WALL2 + 0.02,
      frameZ: over2.frameZ ?? 0.18,
      fullFg: over2.fullFg ?? FRONT - 0.02,
      skyZ: over2.skyZ ?? 0.97,
      airZ: over2.airZ ?? 0.5,
      tol: over2.tol ?? 0.045
    };
    const zbHero = Math.round(Z2.HERO * 255), zbActor = Math.round(Z2.ACTOR * 255);
    const glsl = [
      `#define Z_FRONT ${fl(FRONT)}`,
      `#define Z_WALL ${fl(WALL2)}`,
      `#define Z_FAR ${fl(far)}`,
      `#define Z_SURFACE ${fl(Z2.SURFACE)}`,
      `#define PLAY_Z_MIN ${fl(m.playMin)}`,
      `#define PLAY_Z_MAX ${fl(m.playMax)}`,
      `#define Z_BEHIND ${fl(m.behind)}`,
      `#define Z_FRAME ${fl(m.frameZ)}`,
      `#define Z_FULL_FG ${fl(m.fullFg)}`,
      `#define Z_BG_START ${fl(bgStart)}`,
      `#define Z_BG_SPLIT1 ${fl(bgSplit1)}`,
      `#define Z_BG_SPLIT2 ${fl(bgSplit2)}`,
      `#define Z_AIR ${fl(m.airZ)}`,
      `#define CLS_TOL ${fl(m.tol)}`,
      `#define ZB_ACTOR_MIN ${fl(zbHero - 1)}`,
      // actor band (HERO … ACTOR), z bytes ±1
      `#define ZB_ACTOR_MAX ${fl(zbActor + 1)}`,
      `#define ZB_HERO_MAX ${fl(zbHero + 1.5)}`,
      // the HERO band's own pixels (a carried light's owner)
      `#define PARALLAX_OF(z) (${pg})`
    ].join("\n") + "\n";
    return Object.freeze({
      Z: Object.freeze(Z2),
      PARALLAX: Object.freeze(PARALLAX2),
      bands: Object.freeze(list),
      ...m,
      bgStart,
      bgSplit1,
      bgSplit2,
      far,
      zToByte,
      byteToZ,
      parallaxOf,
      glsl,
      parallaxGlsl: pg
    });
  }
  var DEFAULT_BANDS, REQUIRED, fl, SKY_SNAP_Z, zToByte, byteToZ, OPTIONS4, DEPTH, Z, PARALLAX, PLAY_Z_MIN, PLAY_Z_MAX;
  var init_depth = __esm({
    "engine/gfx/depth.js"() {
      init_options();
      DEFAULT_BANDS = Object.freeze({
        NEAR: { z: 0.06, parallax: 1.25 },
        FORE: { z: 0.14, parallax: 1.1 },
        FRONT: { z: 0.3 },
        HERO: { z: 0.36 },
        ACTOR: { z: 0.38 },
        SURFACE: { z: 0.42 },
        PROP: { z: 0.46 },
        WALL: { z: 0.56 },
        BG1: { z: 0.68, parallax: 0.75 },
        BG2: { z: 0.8, parallax: 0.5 },
        BG3: { z: 0.92, parallax: 0.25 },
        SKY: { z: 1, parallax: 0.05 }
      });
      REQUIRED = ["FRONT", "HERO", "ACTOR", "SURFACE", "WALL"];
      fl = (n) => Number.isInteger(n) ? n.toFixed(1) : String(n);
      SKY_SNAP_Z = 0.97;
      zToByte = (z) => Math.max(1, Math.min(255, Math.round(z * 255)));
      byteToZ = (b) => b / 255;
      OPTIONS4 = takes("createDepthModel", "playMin playMax behind frameZ fullFg bgStart skyZ airZ tol");
      DEPTH = createDepthModel();
      Z = DEPTH.Z;
      PARALLAX = DEPTH.PARALLAX;
      PLAY_Z_MIN = DEPTH.playMin;
      PLAY_Z_MAX = DEPTH.playMax;
    }
  });

  // engine/gfx/lightcells.js
  var init_lightcells = __esm({
    "engine/gfx/lightcells.js"() {
    }
  });

  // engine/gfx/shaders/common.glsl.js
  var HEADER, HDR_FLAG, DEPTH2, SRGB, OKLAB_L, BAYER, ORDERED8, LUT_ENTRY, NOISE, THIN_LINE, SCROLL_CLASS, HOME_VIEW;
  var init_common_glsl = __esm({
    "engine/gfx/shaders/common.glsl.js"() {
      HEADER = /* glsl */
      `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision mediump sampler3D;
`;
      HDR_FLAG = /* glsl */
      `
#ifdef HDR8
float flagOut(float f) { return f / 15.0; }
float flagIn(float a) { return floor(a * 15.0 + 0.5); }
#else
float flagOut(float f) { return f; }
float flagIn(float a) { return a; }
#endif
`;
      DEPTH2 = /* glsl */
      `
// depth defines: see depth.js (Z_FRONT, Z_WALL, PLAY_Z_MIN, PLAY_Z_MAX, …)
`;
      SRGB = /* glsl */
      `
vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
`;
      OKLAB_L = /* glsl */
      `
float okL(vec3 c) {
  vec3 lms = vec3(dot(c, vec3(0.4122214708, 0.5363325363, 0.0514459929)), dot(c, vec3(0.2119034982, 0.6806995451, 0.1073969566)),
                  dot(c, vec3(0.0883024619, 0.2817188376, 0.6299787005)));
  return dot(pow(max(lms, vec3(0.0)), vec3(1.0 / 3.0)), vec3(0.2104542553, 0.7936177850, -0.0040720468));
}
`;
      BAYER = /* glsl */
      `
const int BAYER4[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
float bayer4(ivec2 p) { return (float(BAYER4[(p.y & 3) * 4 + (p.x & 3)]) + 0.5) / 16.0; }
`;
      ORDERED8 = /* glsl */
      `
const int ORDERED8_B2[4] = int[4](0, 2, 3, 1);
int ordered8(ivec2 q) { return BAYER4[(q.y & 3) * 4 + (q.x & 3)] * 4 + ORDERED8_B2[((q.y >> 2) & 1) * 2 + ((q.x >> 2) & 1)]; }
`;
      LUT_ENTRY = /* glsl */
      `
int lutEntry(sampler3D lut, vec3 s, float thr, float width) {
  int n = textureSize(lut, 0).x;
  vec4 e = texelFetch(lut, min(ivec3(s * float(n)), ivec3(n - 1)), 0);
  float t = e.b * 0.5;                                    // 0 .. 0.5
  float p = width > 0.0 ? max(0.0, 0.5 - (0.5 - t) / width) : 0.0;
  return int((p > thr ? e.g : e.r) * 255.0 + 0.5);
}
`;
      NOISE = /* glsl */
      `
float hash21(ivec2 p) {
  uint h = (uint(p.x) * 0x27D4EB2Du) ^ (uint(p.y) * 0x165667B1u);
  h = (h ^ (h >> 15)) * 0x2C1B3C6Du;
  h = (h ^ (h >> 12)) * 0x297A2D39u;
  return float(h ^ (h >> 15)) / 4294967296.0;
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  ivec2 ip = ivec2(i);
  float a = hash21(ip), b = hash21(ip + ivec2(1, 0));
  float c = hash21(ip + ivec2(0, 1)), d = hash21(ip + ivec2(1, 1));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
`;
      THIN_LINE = /* glsl */
      `
bool thinLine(vec2 p, vec2 a, vec2 b, bool firstIsB) {
  const float TIE = 1.0 / 1024.0;
  vec2 d = b - a;
  vec2 m = 0.5 * (a + b);
  bool xMajor = abs(d.x) >= abs(d.y);
  // "u" = major axis, "v" = minor axis
  float pu = xMajor ? p.x : p.y, pv = xMajor ? p.y : p.x;
  float au = xMajor ? a.x : a.y, av = xMajor ? a.y : a.x;
  float bu = xMajor ? b.x : b.y, bv = xMajor ? b.y : b.x;
  float du = bu - au, dv = bv - av;
  float mv = xMajor ? m.y : m.x;
  float lo = min(au, bu), hi = max(au, bu);
  if (ceil(lo - 0.5) + 0.5 > hi) return all(equal(floor(p), floor(m)));   // no pixel centre in range
  if (pu < lo || pu > hi) return false;
  float v = du != 0.0 ? av + (pu - au) * (dv / du) : av;
  float vr = floor(v + 0.5);                 // nearest pixel boundary
  float row = floor(v);
  if (abs(v - vr) < TIE) {                   // through a pixel corner: rows vr-1 and vr tie
    float toward = mv - v;
    if (abs(toward) < TIE) toward = (firstIsB ? bv : av) - v;
    if (abs(toward) < TIE) toward = 1.0;
    row = toward > 0.0 ? vr : vr - 1.0;
  }
  return row == floor(pv);
}
float distL1(vec2 p, vec2 a, vec2 b) {
  vec2 d = b - a, q = p - a;
  float best = min(abs(q.x) + abs(q.y), abs(q.x - d.x) + abs(q.y - d.y));
  if (d.x != 0.0) { vec2 e = q - d * clamp(q.x / d.x, 0.0, 1.0); best = min(best, abs(e.x) + abs(e.y)); }
  if (d.y != 0.0) { vec2 e = q - d * clamp(q.y / d.y, 0.0, 1.0); best = min(best, abs(e.x) + abs(e.y)); }
  return best;
}
bool thinChain(vec2 p, vec2 a, vec2 b) {
  // sampled slightly up-left so a segment exactly on a pixel boundary takes the pixel that starts there
  return distL1(p - vec2(1.0 / 256.0, 1.0 / 512.0), a, b) <= 0.5;
}
`;
      SCROLL_CLASS = /* glsl */
      `
#define MAX_CLS 8
uniform float u_clsZ[MAX_CLS];   // nominal z per class; world and unused slots hold -10
uniform int u_clsWorld;          // index of the world class
uniform int u_clsSky;            // index of the screen-anchored sky class, or -1
uniform int u_clsCount;
int scrollClass(float zb) {
  if (zb >= 254.5 && u_clsSky >= 0) return u_clsSky;
  float z = zb / 255.0;
  int best = u_clsWorld;
  float bd = CLS_TOL;
  for (int i = 0; i < MAX_CLS; i++) {
    if (i >= u_clsCount) break;
    float d = abs(z - u_clsZ[i]);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
`;
      HOME_VIEW = /* glsl */
      `
vec2 homeView(vec2 lp, vec2 par, vec2 range, out vec2 homeCam) {
  homeCam = clamp((lp - VIEW_HALF) / max(par, vec2(1.0e-3)), vec2(0.0), range);
  return lp - homeCam * par;
}
`;
    }
  });

  // engine/gfx/shaders/batch.glsl.js
  var LIT_ONE, TYPES, BATCH_VS, BATCH_FS;
  var init_batch_glsl = __esm({
    "engine/gfx/shaders/batch.glsl.js"() {
      init_common_glsl();
      LIT_ONE = 32;
      TYPES = /* glsl */
      `
#define T_RECT 0
#define T_RECT_ROT 1
#define T_LINE 2
#define T_CAPSULE 3
#define T_CIRCLE 4
#define T_ELLIPSE 5
#define T_QUAD 6
#define T_TRI 7
`;
      BATCH_VS = /* glsl */
      `#version 300 es
precision highp float;
precision highp int;
${TYPES}
layout(location = 0) in vec4 a_g0;
layout(location = 1) in vec4 a_g1;
layout(location = 2) in vec4 a_color;
layout(location = 3) in uvec4 a_style;
layout(location = 4) in vec4 a_outline;
layout(location = 5) in float a_param;
layout(location = 6) in float a_foot;
uniform vec2 u_origin;    // world px of buffer coordinate (0,0)  (= integer camera - pad)
uniform vec2 u_bufSize;
flat out vec4 v_g0;
flat out vec4 v_g1;
flat out vec4 v_color;
flat out ivec4 v_style;
flat out float v_mat;
flat out vec3 v_outline;
flat out float v_param;
flat out float v_foot;

void main() {
  int type = int(a_style.z & 15u);
  vec2 c = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  vec2 s = c * 2.0 - 1.0;
  vec4 g0 = a_g0, g1 = a_g1;
  vec2 pos;
  const float PAD = 1.5;
  if (type == T_RECT) {
    g0 -= u_origin.xyxy;
    if ((a_style.w & 64u) != 0u) g1.zw -= u_origin;
    pos = mix(g0.xy - 0.5, g0.zw + 0.5, c);
  } else if (type == T_RECT_ROT || type == T_ELLIPSE) {
    g0.xy -= u_origin;
    vec2 ax = g1.xy, ay = vec2(-g1.y, g1.x);
    vec2 h = g0.zw + PAD;
    pos = g0.xy + ax * (h.x * s.x) + ay * (h.y * s.y);
  } else if (type == T_LINE || type == T_CAPSULE) {
    g0 -= u_origin.xyxy;
    vec2 a = g0.xy, b = g0.zw;
    vec2 d = b - a;
    float len = length(d);
    vec2 t = len > 1e-5 ? d / len : vec2(1.0, 0.0);
    vec2 n = vec2(-t.y, t.x);
    float r = (type == T_LINE ? 0.5 : max(g1.x, g1.y)) + PAD;
    pos = mix(a - t * r, b + t * r, c.x) + n * (r * s.y);
  } else if (type == T_CIRCLE) {
    g0.xy -= u_origin;
    pos = g0.xy + (g0.z + PAD) * s;
  } else {
    g0 -= u_origin.xyxy;
    g1 -= u_origin.xyxy;
    vec2 lo = min(min(g0.xy, g0.zw), min(g1.xy, g1.zw));
    vec2 hi = max(max(g0.xy, g0.zw), max(g1.xy, g1.zw));
    pos = mix(lo - PAD, hi + PAD, c);
  }
  v_g0 = g0;
  v_g1 = g1;
  v_color = a_color;
  v_style = ivec4(a_style);
  v_outline = a_outline.rgb;
  v_mat = a_outline.a > 0.99 ? 0.0 : a_outline.a;   // 255 = an outline without a material
  v_param = a_param;
  v_foot = a_foot - u_origin.y;
  gl_Position = vec4(pos / u_bufSize * 2.0 - 1.0, 0.0, 1.0);
}
`;
      BATCH_FS = /* glsl */
      `${HEADER}
${TYPES}
flat in vec4 v_g0;
flat in vec4 v_g1;
flat in vec4 v_color;
flat in ivec4 v_style;
flat in float v_mat;
flat in vec3 v_outline;
flat in float v_param;
flat in float v_foot;
layout(location = 0) out vec4 o_albedo;
layout(location = 1) out vec4 o_aux;
layout(location = 2) out vec4 o_mat;   // material id, ao (of dynamic primitives: 1 = lit as one mark, o_aux.ba is the way from its middle, px)

const vec2 BIAS = vec2(1.0 / 256.0, 1.0 / 512.0);
const float SLACK = 1.0 / 4096.0;
const float BEVEL_W = 2.0;
${THIN_LINE}

// Exact signed distance to a tapered capsule (hull of two discs). g = unit gradient,
// rl = local radius (for the shading dome). Requires |b-a| > |ra-rb| (batch.js guarantees it).
float sdCapsule(vec2 p, vec2 a, vec2 b, float ra, float rb, out vec2 g, out float rl) {
  vec2 ab = b - a;
  float len = length(ab);
  vec2 t = ab / len;
  vec2 n = vec2(-t.y, t.x);
  vec2 q = p - a;
  float y = dot(q, t);
  float xs = dot(q, n);
  float x = abs(xs);
  float sx = xs < 0.0 ? -1.0 : 1.0;
  float s = (ra - rb) / len;
  float c = sqrt(max(0.0, 1.0 - s * s));
  float k = c * y - s * x;
  float d;
  vec2 gl;
  if (k < 0.0) {
    float l = length(vec2(x, y));
    d = l - ra;
    gl = l > 1e-5 ? vec2(x, y) / l : vec2(0.0);
    rl = ra;
  } else if (k > c * len) {
    vec2 e = vec2(x, y - len);
    float l = length(e);
    d = l - rb;
    gl = l > 1e-5 ? e / l : vec2(0.0);
    rl = rb;
  } else {
    d = c * x + s * y - ra;
    gl = vec2(c, s);
    rl = mix(ra, rb, clamp(k / max(c * len, 1e-5), 0.0, 1.0));
  }
  g = n * (gl.x * sx) + t * gl.y;
  return d;
}

float capsuleD(vec2 p) {
  vec2 g; float rl;
  return sdCapsule(p, v_g0.xy, v_g0.zw, v_g1.x, v_g1.y, g, rl);
}

float ellipseF(vec2 q, vec2 r) { vec2 k = q / r; return dot(k, k); }

void main() {
  vec2 p = gl_FragCoord.xy;       // buffer px centre (y down)
  vec2 pb = p + BIAS;
  int flags = v_style.z;
  int type = flags & 15;
  int shade = (flags >> 4) & 3;
  bool wantOutline = (flags & 64) != 0;
  bool assist = (flags & 128) != 0;
  int flags1 = v_style.w;

  float d = 0.0;        // signed distance (<= 0 inside), exact enough for the 1 px bands
  vec2 g = vec2(0.0);   // outward unit gradient
  float R = v_param;    // dome half-width
  bool edge = false;    // pixel has a 4-neighbour outside the shape

  if (type == T_RECT) {
    vec2 lo = v_g0.xy, hi = v_g0.zw;
    if (p.x < lo.x || p.y < lo.y || p.x >= hi.x || p.y >= hi.y) discard;
    vec2 dq = max(lo - p, p - hi);
    vec2 sg = vec2(p.x * 2.0 < lo.x + hi.x ? -1.0 : 1.0, p.y * 2.0 < lo.y + hi.y ? -1.0 : 1.0);
    if (dq.x > dq.y) { d = dq.x; g = vec2(sg.x, 0.0); } else { d = dq.y; g = vec2(0.0, sg.y); }
    edge = p.x - 1.0 < lo.x || p.y - 1.0 < lo.y || p.x + 1.0 >= hi.x || p.y + 1.0 >= hi.y;
  } else if (type == T_RECT_ROT) {
    vec2 ax = v_g1.xy, ay = vec2(-v_g1.y, v_g1.x);
    vec2 q = pb - v_g0.xy;
    vec2 ql = vec2(dot(q, ax), dot(q, ay));
    vec2 dq = abs(ql) - v_g0.zw;
    if (max(dq.x, dq.y) > SLACK) discard;
    if (dq.x > dq.y) { d = dq.x; g = ax * (ql.x < 0.0 ? -1.0 : 1.0); }
    else { d = dq.y; g = ay * (ql.y < 0.0 ? -1.0 : 1.0); }
    float m = max(abs(ax.x), abs(ax.y));
    edge = max(dq.x, dq.y) + m > SLACK;
  } else if (type == T_LINE) {
    if (!((flags1 & 16) != 0 ? thinChain(p, v_g0.xy, v_g0.zw) : thinLine(p, v_g0.xy, v_g0.zw, (flags1 & 32) != 0))) discard;
    wantOutline = false;
  } else if (type == T_CAPSULE) {
    float rl;
    d = sdCapsule(pb, v_g0.xy, v_g0.zw, v_g1.x, v_g1.y, g, rl);
    R = rl;
    if (d > SLACK) {
      if (!(assist && ((flags1 & 16) != 0 ? thinChain(p, v_g0.xy, v_g0.zw) : thinLine(p, v_g0.xy, v_g0.zw, false)))) discard;
      d = 0.0; g = vec2(0.0); edge = true;
    } else if (wantOutline) {
      edge = capsuleD(pb + vec2(1.0, 0.0)) > SLACK || capsuleD(pb - vec2(1.0, 0.0)) > SLACK
          || capsuleD(pb + vec2(0.0, 1.0)) > SLACK || capsuleD(pb - vec2(0.0, 1.0)) > SLACK;
    }
  } else if (type == T_CIRCLE) {
    vec2 q = p - v_g0.xy;
    float r = v_g0.z, r2 = r * r;
    float l2 = dot(q, q);
    if (l2 > r2) discard;
    float l = sqrt(l2);
    d = l - r;
    g = l > 1e-5 ? q / l : vec2(0.0);
    R = r;
    vec2 qa = abs(q) + 1.0;   // the farther of the two neighbours on each axis
    edge = qa.x * qa.x + q.y * q.y > r2 || q.x * q.x + qa.y * qa.y > r2;
  } else if (type == T_ELLIPSE) {
    vec2 ax = v_g1.xy, ay = vec2(-v_g1.y, v_g1.x);
    vec2 q = p - v_g0.xy;
    vec2 ql = vec2(dot(q, ax), dot(q, ay));
    vec2 r = v_g0.zw;
    float f = ellipseF(ql, r);
    if (f > 1.0) discard;
    float k1 = sqrt(f);
    vec2 gq = ql / (r * r);
    float k2 = length(gq);
    d = k2 > 1e-6 ? k1 * (k1 - 1.0) / k2 : -min(r.x, r.y);
    vec2 gl = k2 > 1e-6 ? gq / k2 : vec2(0.0);
    g = ax * gl.x + ay * gl.y;
    R = min(r.x, r.y);
    if (shade == 1) { d = (k1 - 1.0) * R; }   // dome from the implicit function: smooth on any aspect
    // neighbours along world x / y expressed in the ellipse frame
    vec2 ex = vec2(ax.x, ay.x), ey = vec2(ax.y, ay.y);
    edge = ellipseF(ql + ex, r) > 1.0 || ellipseF(ql - ex, r) > 1.0
        || ellipseF(ql + ey, r) > 1.0 || ellipseF(ql - ey, r) > 1.0;
  } else {
    // convex polygon: 3 or 4 half-planes; flags1 bits 0..3 mark edges that are real silhouette
    // edges (fan-internal edges do not outline or bevel)
    vec2 V[4] = vec2[4](v_g0.xy, v_g0.zw, v_g1.xy, v_g1.zw);
    int n = type == T_TRI ? 3 : 4;
    float dmax = -1e9, dext = -1e9, band = -1e9;
    for (int i = 0; i < 4; i++) {
      if (i >= n) break;
      vec2 va = V[i];
      vec2 vb = V[i + 1 == n ? 0 : i + 1];
      vec2 e = vb - va;
      float l = length(e);
      if (l < 1e-6) continue;
      vec2 nn = vec2(e.y, -e.x) / l;
      float di = dot(pb - va, nn);
      dmax = max(dmax, di);
      if (((flags1 >> i) & 1) != 0) {
        if (di > dext) { dext = di; g = nn; }
        band = max(band, di + max(abs(nn.x), abs(nn.y)));
      }
    }
    if (dmax > SLACK) discard;
    d = min(dext, 0.0);
    edge = band > SLACK;
  }

  vec3 col = v_color.rgb;
  float emis = float(v_style.y);
  if (wantOutline && edge) { col = v_outline; emis = 0.0; }

  vec2 nrm = vec2(0.0);
  if (shade == 1) nrm = g * clamp(1.0 + d / max(R, 0.5), 0.0, 1.0);
  else if (shade == 2) nrm = g * clamp(1.0 + d / min(max(R, 0.5), BEVEL_W), 0.0, 1.0);
  else if (shade == 3 && (flags & 64) == 0) nrm = (floor(v_outline.rg * 255.0 + 0.5) - 128.0) / 127.0;
  if (type == T_RECT) nrm += v_g1.xy;   // Batch.facet(): the block's own normal (0, 0 in every other rect)
  if (v_foot > -1.0e8 && nrm == vec2(0.0)) nrm = vec2(0.0, 1.0);   // it stands on a floor (pinZ): upright, it faces the viewer
  bool one = v_foot < -1.0e8 && (type == T_RECT ? (flags1 & 64) != 0 : shade == 0 && (type == T_CIRCLE ? v_g0.z <= ${LIT_ONE.toFixed(1)} : type == T_ELLIPSE && max(v_g0.z, v_g0.w) <= ${LIT_ONE.toFixed(1)}));
  vec4 facing = one ? vec4(0.0, 0.0, clamp(floor(p - (type == T_RECT ? v_g1.zw : v_g0.xy) + 0.5), -127.0, 127.0)) : vec4(0.0, 0.0, nrm * 127.0);

  float zb = float(v_style.x);
  if (v_foot > -1.0e8) zb = clamp(zb - max(floor(v_foot - p.y), 0.0), min(zb, ceil(PLAY_Z_MIN * 255.0)), zb);
  float z = zb / 255.0;
  o_albedo = vec4(col, v_color.a);
  o_aux = vec4(z, emis / 255.0, (facing.zw + 128.0) / 255.0);
  o_mat = vec4(v_mat, one ? 1.0 : 0.0, 0.0, 0.0);
  gl_FragDepth = z;
}
`;
    }
  });

  // engine/gfx/batch.js
  function checkFields(who, s) {
    (OURS.some((k) => k in s) || !Object.keys(s).some((k) => FX_ONLY.includes(k)) ? STYLE : FX_STYLE)(s);
    if (!said && s.outline >= 0 && s.outline !== null && s.outline !== false && (s.nx !== void 0 || s.ny !== void 0)) {
      said = true;
      console.warn(`[pixelcore] ${who}: a style holds an outline or nx, ny, not both: the outline stays, the px face the viewer`);
    }
  }
  function makeStyle(s) {
    checkFields("makeStyle", s);
    const o = { ...s };
    let m = 0;
    if (s.z !== void 0) {
      m |= M_Z;
      o._zb = zToByte(s.z);
    }
    if (s.occ !== void 0) {
      m |= M_OCC;
      o._occ = byte(s.occ);
    }
    if (s.emis !== void 0) {
      m |= M_EMIS;
      o._emis = byte(s.emis);
    }
    if (s.shade !== void 0) {
      m |= M_SHADE;
      o._shade = s.shade === "round" ? 1 : s.shade === "bevel" ? 2 : 0;
    }
    if (s.outline !== void 0) {
      m |= M_OUTLINE;
      o._outline = s.outline === null || /** @type {any} */
      s.outline === false || s.outline < 0 ? -1 : s.outline | 0;
    }
    const eg = egiOf(
      /** @type {any} */
      s
    );
    if (eg !== -2) {
      m |= M_EGI;
      o._egi = eg;
    }
    if (
      /** @type {any} */
      s.mat !== void 0
    ) {
      m |= M_MAT;
      o._mat = materialId(
        /** @type {any} */
        s.mat
      );
    }
    if (s.nx !== void 0 || s.ny !== void 0) {
      m |= M_N;
      o._n = nByte(s.nx) | nByte(s.ny) << 8;
    }
    o._m = m;
    return Object.freeze(o);
  }
  var DEFAULT_ZB, WORDS2, STRIDE, F_OUTLINE, F_ONE, F_ASSIST, F_CHAIN, F_SWAPPED, LINE_STRIDE, byte, SCR, egiOf, M_Z, M_OCC, M_EMIS, M_SHADE, M_OUTLINE, M_EGI, M_MAT, M_N, nByte, COMPILED, STYLE, STYLE_NOW, FX_STYLE, FX_ONLY, OURS, said;
  var init_batch = __esm({
    "engine/gfx/batch.js"() {
      init_options();
      init_material();
      init_gl();
      init_depth();
      init_lightcells();
      init_batch_glsl();
      DEFAULT_ZB = zToByte(Z.ACTOR);
      WORDS2 = 12;
      STRIDE = WORDS2 * 4;
      F_OUTLINE = 64 << 16;
      F_ONE = 64 << 24;
      F_ASSIST = 128 << 16;
      F_CHAIN = 16 << 24;
      F_SWAPPED = 32 << 24;
      LINE_STRIDE = 6;
      byte = (v) => v === true ? 255 : v < 0 ? 0 : v > 255 ? 255 : v | 0;
      SCR = new Float64Array(2);
      egiOf = (s) => s.emisGI !== void 0 ? s.emisGI === null || s.emisGI === false || s.emisGI < 0 ? -1 : s.emisGI > 255 ? 255 : s.emisGI | 0 : s.noGI !== void 0 ? s.noGI ? 0 : -1 : -2;
      M_Z = 1;
      M_OCC = 2;
      M_EMIS = 4;
      M_SHADE = 8;
      M_OUTLINE = 16;
      M_EGI = 32;
      M_MAT = 64;
      M_N = 128;
      nByte = (v) => v === void 0 ? 128 : Math.round(Math.max(-1, Math.min(1, v)) * 127) + 128;
      COMPILED = "_m _zb _occ _emis _shade _outline _egi _mat _n";
      STYLE = takes("r.batch.style", "z occ emis shade:flat|round|bevel nx ny outline emisGI noGI mat", COMPILED);
      STYLE_NOW = often(STYLE);
      FX_STYLE = takes("makeStyle for r.fx.style", "z blend lit gain air on absorb onMat ramp thin mark parallax", COMPILED);
      FX_ONLY = ["blend", "lit", "gain", "air", "on", "absorb", "onMat", "ramp", "thin", "mark", "parallax"];
      OURS = ["occ", "emis", "shade", "nx", "ny", "outline", "emisGI", "noGI", "mat"];
      said = false;
    }
  });

  // engine/gfx/shaders/lut.glsl.js
  var LENS_MAX, GRADE_FS, DEBUG_VIEWS, DEBUG_FS;
  var init_lut_glsl = __esm({
    "engine/gfx/shaders/lut.glsl.js"() {
      init_common_glsl();
      init_palette();
      LENS_MAX = 8;
      GRADE_FS = /* glsl */
      `${HEADER}
${HDR_FLAG}
${SRGB}
${BAYER}
${LUT_ENTRY}
${SCROLL_CLASS}
uniform sampler2D u_hdr;
uniform sampler2D u_bloom;
uniform sampler2D u_aux;
uniform sampler2D u_albedo;  // material colour (sRGB) for the landed share of the bloom
uniform vec4 u_land;         // x = landed share of the bloom on surfaces, y = gain on albedo, z = cap (× plain add)
uniform sampler3D u_lutA;
uniform sampler3D u_lutB;
uniform sampler2D u_palA;
uniform sampler2D u_palB;
uniform vec2 u_invBuf;
uniform vec4 u_grade[2];     // [0] exposure, contrast, saturation, dither · [1] env.dof: focus z, range, strength (0 = off), 1 / range
uniform vec3 u_tint;
#ifdef HDR8
uniform float u_skyGain;     // the light of the sky (env.sky.gain, less the darkness behind the play plane)
#endif
uniform vec4 u_opts;         // shoulder, palette mix, snap (0/1/2 = off / A / A+B), bloom gain
uniform vec4 u_post;         // bloom quantum (0 = smooth), dither behind the play plane, framing band z (0 = none), hdr.a flags point light (0/1)
uniform ivec2 u_clsAnchor[MAX_CLS];
uniform int u_lensN;         // lenses this frame (passes/fx.js FxBatch.lenses, three vec4 each)
uniform vec4 u_lens[${LENS_MAX * 3}];
uniform sampler2D u_mat;     // gMat: r = material id    (these three are read only while a material cycles)
uniform sampler2D u_matTab;  // the material table; row 1 g = cycle
uniform sampler2D u_cycle;   // palette entry → the entry it shows now, one row per cycle
uniform int u_cycles;
uniform vec4 u_screen;       // env.screen: vignette (0 = off), its levels, colour split px (0 = off), where the split begins
uniform vec4 u_window;       // what the screen shows of the view (the punch-in): centre px, 1 / half size
uniform vec4 u_vig;          // the vignette: centre in view px, 1 / its radius along x and y
uniform vec4 u_vigCol;       // the colour it gives the px to: linear rgb, 1 when it is not black
uniform vec4 u_flash;        // r.flash 'camera': sRGB colour × its share, share of the picture that stays (1 = no flash)
out vec4 o;

// LENS. s = the way what lies here has moved; the px then shows what lies at P − s. Shifts of overlapping lenses add up.
bool lensNear(ivec2 p, float z) { float zb = floor(texelFetch(u_aux, p, 0).r * 255.0 + 0.5); return zb > 0.5 && zb < z - 0.5; }
ivec2 lensSrc(ivec2 P) {
  const float TAU = 6.2831853;
  ivec2 hi = textureSize(u_aux, 0) - 1;
  vec2 sum = vec2(0.0);
  float zr = 0.0;
  for (int i = 0; i < ${LENS_MAX}; i++) {
    if (i >= u_lensN) break;
    vec4 A = u_lens[i * 3], B = u_lens[i * 3 + 1], C = u_lens[i * 3 + 2];
    vec2 q = vec2(P) - A.xy, s = vec2(0.0);
    if (B.x > 3.5) {                                      // heat: rows slip sideways, columns stand higher or lower; its pattern climbs
      vec2 h = A.zw - abs(q);
      float m = min(h.x, h.y);
      if (m < 0.0) continue;
      float f = B.w > 0.0 ? min(m / (B.w * min(A.z, A.w)), 1.0) : 1.0, g = C.w * 0.618 + 0.35 * sin(TAU * q.x / (C.z * 4.3) + C.w);
      s.x = B.y * f * (0.7 * sin(TAU * (q.y / (C.z * 0.34) + B.z + g)) + 0.3 * sin(TAU * (q.y / (C.z * 0.13) + 2.0 * B.z + 1.7 * g)));
      s.y = fract(B.x) * 32.0 * f * (0.65 * sin(TAU * (q.x / C.z - B.z + C.w * 0.377)) + 0.35 * sin(TAU * (q.x / (C.z * 0.43) + 2.0 * B.z + g)));
    } else if (B.x < 0.5) {                               // ring: pushed out, most in the middle of the band
      float d = length(vec2(q.x, q.y / C.z)), t = (d - A.z) / max(0.5 * A.w, 0.5);    // C.z: height / width of the ring
      if (d < 0.5 || abs(t) >= 1.0) continue;
      s = q / d * B.y * (0.5 + 0.5 * cos(0.5 * TAU * t));
    } else if (B.x < 1.5 || B.x > 2.5) {                  // disc: grown about its centre · swirl: turned about it
      vec2 u = q / A.zw;
      float d = length(u);
      if (d >= 1.0) continue;
      float f = B.w > 0.0 ? min((1.0 - d) / B.w, 1.0) : 1.0;
      f = f * f * (3.0 - 2.0 * f);
      if (B.x < 1.5) s = u * B.y * f;
      else {
        float g = B.y * f * (1.0 + 0.25 * sin(TAU * (B.z - d))), cs = cos(g), sn = sin(g);
        s = (u - vec2(cs * u.x + sn * u.y, cs * u.y - sn * u.x)) * A.zw;
      }
    } else {                                              // wave: columns up and down
      vec2 h = A.zw - abs(q);
      float m = min(h.x, h.y);
      if (m < 0.0) continue;
      float f = B.w > 0.0 ? min(m / (B.w * min(A.z, A.w)), 1.0) : 1.0, x = float(P.x) + C.y;
      s.y = B.y * f * (0.65 * sin(TAU * (fract(x / C.z) - B.z + C.w * 0.618)) + 0.35 * sin(TAU * (fract(x / (C.z * 0.43)) + 2.0 * B.z + C.w * 0.377)));
    }
    s = floor(s + 0.5);
    if (s == vec2(0.0)) continue;
    if (C.x > 0.5) {
      if (lensNear(P, C.x) || lensNear(clamp(P - ivec2(s), ivec2(0), hi), C.x)) continue;
      zr = max(zr, C.x);
    }
    sum += s;
  }
  ivec2 src = clamp(P - ivec2(sum), ivec2(0), hi);
  return zr > 0.5 && lensNear(src, zr) ? P : src;
}

// the vignette's level at the px P of the screen, d radii from its centre: 0 .. 1 in whole steps with a dithered seam
float vignette(ivec2 P, float d) {
  float n = u_screen.y, t = smoothstep(0.5, 1.35, d);
  return clamp(floor(t * n + 0.5 + (bayer4(P) - 0.5) * 0.5), 0.0, n) / n;
}

#ifdef RAMPS
uniform sampler2D u_tag;     // the fx pass's ramp tag: R = ramp id + 64 behind the play plane, G = anchor x | y << 2 | class nibble << 4
uniform sampler2D u_ramps;   // palette.js RampSet.texels: row = ramp id, texel 0 = steps, texel k = sRGB + Oklab L of step k
${OKLAB_L}
vec3 rampSnap(sampler2D tab, int id, float L, float thr, float width) {
  int n = int(texelFetch(tab, ivec2(0, id), 0).r + 0.5);
  vec4 lo = texelFetch(tab, ivec2(1, id), 0), hi = lo;
  for (int k = 2; k <= ${RAMP_STEPS}; k++) {                 // the last step no lighter than L, and the next one
    if (k > n) break;
    hi = texelFetch(tab, ivec2(k, id), 0);
    if (hi.a > L) break;
    lo = hi;
  }
  float u = hi.a > lo.a ? clamp((L - lo.a) / (hi.a - lo.a), 0.0, 1.0) : 0.0;
  float t = min(u, 1.0 - u);                              // 0 .. 0.5 from the nearer step, as in snap()
  float p = width > 0.0 ? max(0.0, 0.5 - (0.5 - t) / width) : 0.0;
  bool up = (u > 0.5) != (p > thr);
  return up ? hi.rgb : lo.rgb;
}
#endif
#ifdef SURF
uniform sampler2D u_held;    // gfx/material.js MATERIAL_RAMPS: column = material id; rgb = its ramps (0 = none)
uniform sampler2D u_own;     // those ramps, laid out as u_ramps is
uniform int u_tagged;        // 1 = the fx pass wrote u_tag this frame, 0 = it did not, -1 = the picture before any snap is asked for
#endif

// env.dof: how far out of focus a px of depth byte zb is, 0 … 1 (0 behind the play plane, on sky and empty px).
float dofW(float zb) {
  if (zb < 0.5 || zb > Z_BEHIND * 255.0) return 0.0;
  return clamp((abs(zb / 255.0 - u_grade[1].x) - u_grade[1].y) * u_grade[1].w, 0.0, 1.0);
}

// light → sRGB before the snap: exposure and tint, less what the vignette takes, the shoulder sh (1: none), contrast, saturation. top: the
// lightest it may get, over 1 where only its lightness is asked for
vec3 graded(vec3 c, float keep, float sh, float top) {
  c = max(c * u_grade[0].x * u_tint, vec3(0.0));
  if (keep < 1.0) c *= keep;
  if (sh < 0.999) c = mix(c, sh + (1.0 - sh) * (1.0 - exp(-(c - sh) / (1.0 - sh))), step(vec3(sh), c));
  vec3 s = linearToSrgb(min(c, vec3(top)));
  s = (s - 0.5) * u_grade[0].y + 0.5;
  s = mix(vec3(luma(s)), s, u_grade[0].z);
  return clamp(s, 0.0, top);
}

void main() {
  ivec2 P = ivec2(gl_FragCoord.xy), px = u_lensN > 0 ? lensSrc(P) : P;   // px: where this px takes the picture from
  vec2 uv = (vec2(px) + 0.5) * u_invBuf;
  float zb = floor(texelFetch(u_aux, px, 0).r * 255.0 + 0.5);
  bool frame = u_post.z > 0.0 && zb > 0.5 && zb < u_post.z * 255.0;
  vec3 bloom = textureLod(u_bloom, uv, 0.0).rgb * u_opts.w;
  ivec2 split = ivec2(0);
  if (u_screen.z > 0.0) {
    float away = length((vec2(P) - 0.5 - u_window.xy) * u_window.zw);   // 1 at the middle of the screen's sides, 1.41 in its corners
    split.x = int(ceil(u_screen.z * clamp((away * 0.70710678 - u_screen.w) / (1.0 - u_screen.w), 0.0, 1.0)));
    if (split.x > 0) {
      vec2 k = vec2(split) * u_invBuf;
      bloom.r = textureLod(u_bloom, uv + k, 0.0).r * u_opts.w;
      bloom.b = textureLod(u_bloom, uv - k, 0.0).b * u_opts.w;
    }
  }
  if (u_post.x > 0.0) {                                   // two flat levels: ≥ ½ quant → quant, ≥ 1½ quant → 2 quant
    float bl = max(max(bloom.r, bloom.g), bloom.b);
    bloom *= bl > 1e-5 ? min(floor(bl / u_post.x + 0.5), 2.0) * u_post.x / bl : 0.0;
  }
  vec4 hdr = texelFetch(u_hdr, px, 0);                    // a = 1: lit by a point light (composite) → no dither
  hdr.a = flagIn(hdr.a);
#ifdef SURF
  int own = 0;                                            // the ramp it keeps to
  if (hdr.a > 3.5) {
    int b = int(hdr.a - 3.5);                             // composite.glsl.js: 1 = lit by a lamp, + 2 · which of its ramps
    hdr.a = float(b & 1);
    if (u_tagged >= 0) own = int(texelFetch(u_held, ivec2(int(texelFetch(u_mat, px, 0).r * 255.0 + 0.5), 0), 0)[b >> 1] * 255.0 + 0.5);
  }
#endif
  bool glows = false;                                     // an unlit SKY px in the glow of something: its tone + what the glow adds to a plain sky
#ifdef HDR8
  if (u_post.w > 0.5 && hdr.a > 1.5) {                    // its colour with the grade undone (composite.glsl.js unlitTone) may be over 1, where 8 bits end: taken from its paint again
    vec3 t = texelFetch(u_albedo, px, 0).rgb;
    if (zb > 254.5 && u_skyGain != 1.0) t = linearToSrgb(min(srgbToLinear(t) * u_skyGain, vec3(1.0)));
    vec3 u = srgbToLinear(clamp((t - 0.5) / max(u_grade[0].y, 1.0e-3) + 0.5, 0.0, 1.0)) / (max(u_grade[0].x, 1.0e-3) * max(u_tint, vec3(1.0e-3)));
    // (as it was stored: it is that colour; else haze or an fx mark lies over it)
    hdr.rgb = mix(hdr.rgb * max(u, vec3(1.0)), u, step(abs(hdr.rgb - min(u, vec3(1.0))), vec3(1.01 / 255.0)));
  }
#endif
  if (u_post.w > 0.5 && hdr.a > 1.5) {                    // a = 2: an UNLIT material px (fixed tone): no bloom, no dither
    glows = zb > 254.5 && max(max(bloom.r, bloom.g), bloom.b) > 0.0;
    if (glows) hdr.a = 0.0; else frame = true;
  }
  if (u_grade[1].z > 0.0) {                               // env.dof (see the header)
    float w = dofW(zb);
    if (w > 0.0) {
      int c0 = scrollClass(zb);
      ivec2 hi = textureSize(u_hdr, 0) - 1;
      vec3 sum = hdr.rgb;
      float n = 1.0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        if (i == 0 && j == 0) continue;
        ivec2 q = clamp(px + ivec2(i, j), ivec2(0), hi);
        float qz = floor(texelFetch(u_aux, q, 0).r * 255.0 + 0.5);
        if (dofW(qz) <= 0.0 || scrollClass(qz) != c0) continue;
        sum += texelFetch(u_hdr, q, 0).rgb; n += 1.0;
      }
      hdr.rgb = mix(hdr.rgb, sum / n, w * u_grade[1].z);
    }
  }
  if (split.x > 0) {                                      // env.screen.chroma: red from the right, blue from the left
    ivec2 hi = textureSize(u_hdr, 0) - 1;
    hdr.r = texelFetch(u_hdr, min(px + split, hi), 0).r;
    hdr.b = texelFetch(u_hdr, max(px - split, ivec2(0)), 0).b;
  }
  if (u_land.x > 0.0 && zb > 0.5 && zb < 254.5) {
    vec4 ax = texelFetch(u_aux, px, 0);
    if (ax.g < 0.002) {                                   // a lit surface (not an emitter): the glow lands on its material
      vec3 alb = srgbToLinear(texelFetch(u_albedo, px, 0).rgb);
      bloom = mix(bloom, min(bloom * alb * u_land.y, bloom * u_land.z), u_land.x);
    }
  }
  float taken = 0.0;                                      // env.screen.vignette: the share of the px it has taken
  if (u_screen.x > 0.0) taken = u_screen.x * vignette(P, length((vec2(P) - 0.5 - u_vig.xy) * u_vig.zw));
  float stays = (1.0 - taken * u_vigCol.a) * u_flash.a;   // (a flash or a coloured vignette of half or more takes the px over, as a later mark does)
  bool keeps = false;                                     // it shows a step of its own ramp: by its lightness before the shoulder, so that light 1 shows every step as painted
#ifdef RAMPS
  ivec2 tag = ivec2(texelFetch(u_tag, px, 0).rg * 255.0 + 0.5);
#ifdef SURF
  if (u_tagged < 1) tag = ivec2(0);
  keeps = own > 0 && !frame && (tag.x & 63) == 0 && tag.y != 255 && stays > 0.5;
#endif
#endif
  vec3 s = graded(hdr.rgb + (frame || glows ? vec3(0.0) : bloom), 1.0 - taken, frame || glows || keeps ? 1.0 : u_opts.x, keeps ? 64.0 : 1.0);
  if (glows) s = clamp(s + graded(hdr.rgb + bloom, 1.0 - taken, u_opts.x, 1.0) - graded(hdr.rgb, 1.0 - taken, u_opts.x, 1.0), 0.0, 1.0);
  // (its colour comes in as light after the grade: at a share of 1 the px is that colour, whatever the exposure)
  taken *= u_vigCol.a;
  if (taken > 0.0) s = linearToSrgb(min(srgbToLinear(s) + u_vigCol.rgb * taken, vec3(1.0)));
  if (u_flash.a < 1.0) s = s * u_flash.a + u_flash.rgb;

  int cls = scrollClass(zb);
#ifdef RAMPS
  if ((tag.x & 63) > 0 && stays > 0.5) {
    if ((tag.y & 128) != 0) cls = (tag.y >> 4) & 7;
    s = rampSnap(u_ramps, tag.x & 63, okL(srgbToLinear(s)), bayer4(px + ivec2(tag.y & 3, (tag.y >> 2) & 3)), (tag.x & 64) != 0 ? u_post.y : u_grade[0].w);
  } else
#endif
#ifdef SURF
  if (keeps) {
    s = rampSnap(u_own, own, okL(srgbToLinear(s)), bayer4(px + u_clsAnchor[cls]), u_post.w > 0.5 && hdr.a > 0.5 ? 0.0 : zb > Z_BEHIND * 255.0 ? u_post.y : u_grade[0].w);
  } else
#endif
  if (u_opts.z > 0.5) {
    float thr = bayer4(px + u_clsAnchor[cls]);
    float width = frame || (u_post.w > 0.5 && hdr.a > 0.5) ? 0.0 : zb > Z_BEHIND * 255.0 ? u_post.y : u_grade[0].w;
    int i = lutEntry(u_lutA, s, thr, width);
    if (u_cycles > 0 && stays > 0.5) {     // (what takes a px off its ramp takes it out of its ring)
      int c = int(texelFetch(u_matTab, ivec2(int(texelFetch(u_mat, px, 0).r * 255.0 + 0.5), 1), 0).g * 255.0 + 0.5);
      if (c > 0) i = int(texelFetch(u_cycle, ivec2(i, c - 1), 0).r * 255.0 + 0.5);
    }
    vec3 a = texelFetch(u_palA, ivec2(i, 0), 0).rgb;
    if (u_opts.z > 1.5) a = mix(a, texelFetch(u_palB, ivec2(lutEntry(u_lutB, s, thr, width), 0), 0).rgb, u_opts.y);
    s = a;
  }
  o = vec4(s, float(cls) / 255.0);
}
`;
      DEBUG_VIEWS = Object.freeze({
        albedo: 1,
        depth: 2,
        normal: 3,
        emissive: 4,
        occluder: 5,
        scene: 6,
        sun: 7,
        gi: 8,
        shafts: 9,
        linear: 10,
        // any linear RGB texture (fog / hdr / bloom)
        lightHatch: 11,
        // the light view: light × gain, clipped at 1, and a hatch over the clipped px whose density is the stop
        lightStops: 12,
        // light in stops (log2), hue kept — never clips
        shadow: 13,
        // the sun pass's SHADOW TERM alone (its G channel: 1 = unshadowed), without the cloud cookie
        material: 14,
        // gMat ids: 0 = dark grey, every other id its own flat hue (gfx/material.js)
        occlusion: 15,
        // gMat ao: white = open, darker = deeper in baked contact / crevice occlusion
        ramp: 16
        // the px an fx mark holds to a ramp (fx.style({ ramp })): every ramp its own flat hue, the rest dark grey
      });
      DEBUG_FS = /* glsl */
      `${HEADER}
${SRGB}
${SCROLL_CLASS}
uniform sampler2D u_albedo;
uniform sampler2D u_aux;
uniform sampler2D u_tex;     // the texture being inspected (scene / sun / gi / shafts / linear)
uniform vec2 u_invBuf;
uniform int u_view;
uniform float u_gain;
uniform vec4 u_lview;        // lightStops view: x unused, y = stops black → white, z = log2 of the light shown white
out vec4 o;
vec3 tone(vec3 c) { return linearToSrgb(c / (1.0 + c)); }   // Reinhard, so HDR values stay readable
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec2 uv = gl_FragCoord.xy * u_invBuf;
  vec4 alb = texelFetch(u_albedo, px, 0);
  vec4 aux = texelFetch(u_aux, px, 0);
  float zb = floor(aux.r * 255.0 + 0.5);
  vec4 t = textureLod(u_tex, uv, 0.0);
  vec3 c;
  if (u_view == 1) c = alb.rgb;
  else if (u_view == 2) c = zb < 0.5 ? vec3(0.4, 0.0, 0.4) : vec3(1.0 - aux.r);                 // near = white
  else if (u_view == 3) c = t.g > 0.998 ? vec3(128.0 / 255.0, 128.0 / 255.0, 0.5) : vec3(aux.b, aux.a, 0.5);     // flat = grey, and so is a mark lit as one (batch.glsl.js)
  else if (u_view == 4) c = alb.rgb * min(aux.g * 4.0, 1.0) + vec3(aux.g > 0.0 ? 0.0 : 0.02);
  else if (u_view == 5) c = mix(alb.rgb * 0.2, vec3(1.0), alb.a);                               // occluders white
  else if (u_view == 6) c = mix(tone(t.rgb * u_gain), vec3(0.10, 0.16, 0.36), t.a * 0.7);       // occluders blue
  else if (u_view == 7) c = vec3(t.r);                                                          // sun visibility (shadow × cookie)
  else if (u_view == 13) c = vec3(t.g);                                                         // the shadow term alone
  else if (u_view == 14) {
    float id = floor(t.r * 255.0 + 0.5);
    c = zb < 0.5 ? vec3(0.0) : id < 0.5 ? vec3(0.12) : 0.55 + 0.45 * cos(6.2831853 * (id * 0.381966 + vec3(0.0, 0.33, 0.67)));
  }
  else if (u_view == 15) c = zb < 0.5 ? vec3(0.4, 0.0, 0.4) : vec3(t.g > 0.998 ? 1.0 : 1.0 - t.g);
  else if (u_view == 16) {
    int id = int(t.r * 255.0 + 0.5) & 63;
    c = id == 0 ? vec3(0.12) : 0.55 + 0.45 * cos(6.2831853 * (float(id) * 0.381966 + vec3(0.0, 0.33, 0.67)));
  }
  else if (u_view == 8) c = tone(t.rgb * u_gain);
  else if (u_view == 9) c = tone(t.rgb * u_gain);
  else if (u_view == 11) {
    // the light view: light × u_gain (the renderer passes 0.5: light 2 = white); ABOVE white a diagonal hatch whose
    // density is the stop: 1 line in 4 for light 2–4, 2 in 4 for 4–8, 3 in 4 for 8 and more. A pool brighter than 2
    // shows its shape as hatch bands instead of a flat white floor.
    vec3 x = max(t.rgb * u_gain, vec3(0.0));
    c = linearToSrgb(min(x, vec3(1.0)));
    float m = max(max(x.r, x.g), x.b);
    if (m >= 1.0) {
      float k = min(floor(log2(m)), 2.0);
      if (float((px.x + px.y) & 3) <= k) c *= 0.72;
    }
  }
  else if (u_view == 12) {
    // 'lightstops': light in STOPS, never clips. Every doubling is one equal step of grey (u_lview.y stops from black to
    // white, white at light 2^u_lview.z), hue kept: light 1 ≈ 0.67, 2 ≈ 0.78, 4 ≈ 0.89, 8 = white, 1/8 ≈ 0.33.
    vec3 x = max(t.rgb, vec3(0.0));
    float m = max(max(x.r, x.g), x.b);
    float v = clamp((log2(max(luma(x), 1.0e-6)) - u_lview.z) / u_lview.y + 1.0, 0.0, 1.0);
    c = m > 1.0e-6 ? v * linearToSrgb(x / m) : vec3(0.0);     // the hue as the eye reads it (sRGB), value in stops
  }
  else c = linearToSrgb(clamp(t.rgb * u_gain, 0.0, 1.0));
  o = vec4(c, float(scrollClass(zb)) / 255.0);
}
`;
    }
  });

  // engine/gfx/lightenv.js
  var LIGHT_ENV_FIELDS, LIGHT, LIGHT_OPTIONS, NAMES, ENV_OPTIONS, OPTIONS5, DITHER_MAX;
  var init_lightenv = __esm({
    "engine/gfx/lightenv.js"() {
      init_scale();
      init_options();
      init_palette();
      LIGHT_ENV_FIELDS = Object.freeze([
        // palette + grade
        ["palette", "null", "registered palette name or a STABLE colour array; null = no snap", "24–96 colours as hue ramps"],
        ["paletteB / paletteMix", "null / 0", "second palette and cross-fade 0..1", ""],
        ["cycles [{colors, period, dir, step}]", "– (none)", "up to 4 rings of palette colours that turn (what flows, blinks or fills): a px of materialId({ cycle: n }) painted colors[k] shows colors[k − 1] a step later. period = seconds a turn (1; whole turns per env.loop), dir 1 / −1; step = where the ring stands, in place of the clock. Works on the finished colour, moves no light (gfx/material.js)", "3–8 colours, period 0.5–4"],
        ["screen {vignette, chroma, scan}", "– (none)", "the picture as a camera or a tube shows it, still in palette colours: vignette {amount 0.4, levels 3, color black, x y the middle, radius half the screen} the picture away from a centre goes over to a colour, chroma {px 1, edge 0.6} red and blue apart, scan {dim 0.7} scan lines at a whole scale ≥ 2 and in recorded files (gfx/passes/present.js). Not light: rigid.mjs turns the first two off", "amount .3–.6, px 1–2, dim .6–.8"],
        ["grade.exposure", "1", "multiplies the lit image before the shoulder", "0.8–1.2"],
        ["grade.contrast", "1", "contrast about 0.5 (sRGB)", "0.9–1.1"],
        ["grade.saturation", "1", "0 = grey", "0.75–1.1"],
        ["grade.tint", "[1,1,1]", "multiplies the image (keep ~neutral: tint shifts every material)", ""],
        ["grade.shoulder", "0.6", "identity below, soft roll-off to 1 above", "0.5–0.8"],
        ["grade.dither", "0.03", "width of the dithered seam between two palette entries (0 hard, 1 full ordered gradient); wide dither reads as a checker at 1×. Past 0.06 with a palette set the renderer says so once (ditherNotice)", "0–0.06"],
        ["grade.ditherFar", "0", "the same behind the play plane [bg]", "0"],
        ["grade.bands", "0", "> 0: light quantised to that many perceptual bands before shading", "0"],
        // sky + well
        ["sky.top / sky.bottom", "[.03,.03,.03] / [.05,.05,.05]", "sky gradient (unlit; × sky.gain) [bg]", ""],
        ["sky.gain", "1", "sky brightness. The grade squeezes the bright tones of a painted sky like all others (shoulder); painted with mat { unlit: true } or { ramp } it shows them as painted, and this moves them [bg]", "0.5–1.5"],
        ["sky.glow {x,y,radius,color}", ".5, .1, .6, black", "glow blob (x, y view fractions; radius of the view height) [bg]", "radius 0.45–0.6"],
        ["sky.glow {levels,dither,radiusY,ramp}", "3 when sky.glow is given, else 0; 0.2, = radius, –", "the glow as 1–4 FLAT levels, layer-anchored dither, ellipse, colour per level [bg]. levels > 0 REBUILDS the gradient px the sky pass wrote (z 1.0) from these numbers; a px whose albedo is not that gradient (a painted sky layer, a kit drawn on the sky plane) keeps it, so a sky you painted whole needs no sky.glow block (or levels 0)", "levels 3, dither 0.2"],
        ["well {x, y?, parallax}", "–, –, 0.25", "anchor the glow / shaft source in FAR-LAYER px (y for scenes that scroll vertically) [bg]", ""],
        // fill + key
        ["ambient.near / ambient.far", "[.3,.3,.3] / [.4,.4,.4]", "fill at z = FRONT → at the last background band", "near 0.05–0.3, far 0.1–0.45"],
        ["ambient.bg1 / bg2 / bg3", "–", "a background band's own constant ambient [bg]", ""],
        ["ambient.ceiling", "– (silent)", "true, or the share of the key the fill must stay under (0.5): ONE console line per scene when ambient.near is past it — the key = the sun + the strongest light of the frame; past half of it lit and shaded sides sit under a stop apart (flat light). stats.ambientCeiling holds fill / key for every env, asked or not", "true while lighting a scene"],
        ["ambient.form", "0", "the fill comes from the sky: a facet facing up gets (1 + form) of it, one facing down (1 − form). The form a mass keeps where no key reaches (in shade, and behind the play plane where the GI is one constant) [rigid]", "0.4–0.7 with relief normals"],
        ["fgLight", "0.1", "share of key / GI the framing foreground (z < frameZ) gets", "0–0.2"],
        ["sun.enabled", "true", "key light on", ""],
        ["sun.dir", "[0.35, 0.94]", "direction the light TRAVELS (x right, y down)", "mostly down"],
        ["sun.at {x, y, reach}", "– (off)", "the sun stands IN the picture, at view px (x, y): behind the play plane every px takes the key from THERE, so masses left of it are lit on their right side and masses right of it on their left. reach = px at which the key has fallen to half (0: as strong everywhere). The play plane keeps sun.dir, its shadows run along it: point sun.dir from the sun to the middle of the play band. Baked shade must run the same way: paintLobes reads it; castKeyShade, bakeCast and bakeRim take the dir of each mass. Where the scene scrolls, x and y are the view at each px's home camera [bg, rigid]", "a low sun, a moon, a window"],
        ["sun.color / sun.intensity", "white / 1 (0.6 without a sun block)", "key light", "intensity 0–1.6"],
        ["sun.wrap", "0.6", "normal wrap of the key (face + wrap·N·L)", "0.3–0.9; relief 0.9–1"],
        ["sun.face", "1", "share of the key a CAMERA-FACING px gets (flat normal); a facet tilted away gets face × nz. < 1 = tops, ledges and lit flanks carry the key, faces sit in half light (high suns). FIGURES TAKE IT TOO: a flat-drawn mover is all camera-facing px, so every px of it gets exactly face × the key (one tone per colour, never a split) and it sits in the same half light as the walls round it. A figure whose ramp was picked for the full key reads a step dark under face < 1: lift it with env.actorLight, or pass keyLight({ face: 1 })", "noon 0.35–0.5; 1 elsewhere"],
        ["sun.shadowLength / softness / bias / slack / maxDist", "90 / .5 / .012 / .75 / 48", "depth-offset shadows (shadowLength and maxDist are px that scale with the frame)", ""],
        ["sun.casterMin / casterClamp / farFade / shadowStrength", ".24 / Z.HERO / [WALL+.015, bgStart] / 1", "who casts; receivers fade before the background", ""],
        ["sun.cast {dist, floor, floorFar, near, spread, soak, topDist}", "160, .2, .55, [40,88], .06, [2.5,6], = dist", "play-plane cast shadow (umbra floor, steps by distance; spread = the half-tone band at a shadow's edge, 2 × spread × distance px wide and drawn from where that is a whole px: within 0.5 / spread px of its caster a shadow is crisp, so a short one is all umbra; spread 0 = crisp at any distance)", "floor 0.18–0.25, floorFar ~0.55"],
        ["sun.cookie {scale, contrast, speed, coverage, softness, wind, fps, far}", "140, 0 (off), 0, .55, .5, [1,.25], 12, 0", "dappled light patches (contrast > 0 turns them on; speed > 0 makes the scene boil)", "contrast ≤ 0.3, speed 0"],
        ["sun.cookie {kind, aspect, farAspect}", "'dapple', 1.5, 3", "kind 'cloud' = CLOUD SHADOW, the key that is SEEN to move: a few large masses (scale px wide, scale / aspect tall) in two flat levels (umbra + a half-tone band `softness` wide) that TRANSLATE by whole px (wind × speed), so a shadow slides and nothing boils. Evaluated at the px's own layer position: with `far` > 0 the planes behind show it too (each at its own scale and speed × its parallax, squashed by farAspect: shadows lying on a sea, a plain), moving in time only, never with the camera [bg, rigid]. The dapple (default) is leaf light: it morphs, and at contrast < 0.3 its drift changes a few px in a hundred. stats.key.cloud says which", "contrast 0.3–0.45, scale 200–300, speed 4–10, far 0.5–0.8"],
        ["sun.cast {casterDist, self}", "48, true", "FORM CASTERS: a play-plane solid painted with occ OCC_CAST (176; gfx/pixelbuf.js) keeps its own light — the key never shades it with its own body — and throws its shadow at most casterDist px: nothing more than casterDist px from a form caster is shaded by it, on the ground or on another form caster. casterDist is ONE length for every form caster of the frame, the CAP: under it each caster throws as far as its own body runs along the light (the casterThrow row), so a low prop's shadow is as long as the prop is tall and only a mass taller than the cap reaches it. keyLight() writes the cap from the elevation (48 up to 45°, 28 at 60°, 13 at 75°, never under 12; its `caster` option sets it outright). A thing whose shadow must be longer than the cap, or lie apart from its body, leaves the per-frame cast: a thin thing held off the ground (a rail, a bar on posts) is painted occ 0 with contact shade (paint/rimbake.js bakeOcclusion), a standing mass gets its own baked cast (bakeCast with its `length` and `perByte`). For a mass with its own normals over what it shades (a hull, an envelope, a tank, a boulder); ground and ledges stay occ 255. self false = every solid is a form caster. A low sun with occ 255 masses otherwise puts each mass and everything `dist` px behind it in umbra", "casterDist 12–64"],
        ["sun.cast.casterThrow", "1 (0 with a casterDist of your own)", "px of shadow a FORM CASTER throws per px of its OWN BODY along the light, up to casterDist. The cast reads a silhouette, so the body behind the face that looks at a receiver stands for the caster's height: a bar 2 px thick throws 2 px × casterThrow, a prop 9 px tall 9 px × casterThrow, a tall mass the whole casterDist, and a rounded body a rounded shadow. An upright throws from its FOOT by the body straight above it: a pole 2 px thick under a side key throws a line as long as it is tall × casterThrow from its foot (beside its length only its thickness × casterThrow). keyLight() writes cot(elevation), 0.25 … 3 (1.28 at 38°, 1 at 45°, 0.58 at 60°; its `throw` option sets it outright). A COVER is exempt: an awning, a porch roof, a roof over an open side painted occ OCC_COVER (192; gfx/pixelbuf.js) shades everything within casterDist px down-light of it however thin it is. 0 = no such limit for any form caster, and that is what an env gets that sets casterDist itself and no casterThrow (the length it names is thrown by every form caster). Not applied with self false", "0.25–3; 0 for the plain sweep"],
        ["sun.cast.actorDist", "– (no cap of its own)", "px a MOVER throws its shadow: every px the frame drew that is not the play layer's own (a figure, a carried prop, a Batch platform). Caps the depth-offset shadow (a figure onto the wall behind it) and the cast march (a Batch solid) alike; the scene's own relief keeps shadowLength / maxDist / cast.dist. keyLight() sets it (24 px × the frame unit, less under a high key), so a low key that runs the scene's shadows long leaves a figure a short one. Needs the play layer's caster map (the renderer builds it for every scene)", "12–32 × the frame unit"],
        ["sun.farShadowAir", "1", "share of the shafts and area pools (env.areas) that still lands on a background px in FULL baked key shade (needs sun.farShadow). They are added after the key, so at 1 they lift a baked shade back to the plane's mid value [bg, rigid]", "0.2–0.5"],
        ["fog.keepShade", "0", "share of the haze taken off a background px in FULL baked key shade (needs sun.farShadow; mark door voids, deep undersides, the lee of a mass with paintKeyShade / castKeyShade): the darks of a far plane survive a daylight haze [bg, rigid]", "0.4–0.7"],
        ["rim {plane, minThick}", "false, 10", "the rim as a LIT PLANE (plane: true — ask for this one): an edge that faces the light along x is round(width × |dir.x|) px wide, one that faces it along y round(width × |dir.y|) (width default 2 here: 2 px where the edge faces the key squarely, 1 where it grazes it), and only a mass at least minThick px thick, into the mass and along the edge, takes it: posts, poles, crate lips, ropes, nets and grass keep their own colour. A painted mass is measured without what moves, so a figure at a thin bar lights nothing and one before a lit edge leaves no gap in it. The foreground takes none unless fg is given (true / 'all'). solid defaults to 0.3; undithered and under the bloom threshold like the line. stats.key.rim = 3", "width 2, minThick 8–14, gain 1–2.5"],
        ["sun.farWell / farWellRange", "0 / [.05,.35]", "farWell > 0 WITH env.shafts: background layers get the key only where the frozen shaft haze amount passes farWellRange (the well). 0 = the key reaches every far layer. Without a shafts block the gate is off (a warning says so); a well with no visible haze = shafts.intensity 0 [bg]", "0; 1 with a well"],
        ["sun.farShadow", "– (off)", "key share left in a baked KEY SHADE behind the play plane: on background layers the occ byte becomes how deep a px sits in the key's shadow (paint/surface.js castKeyShade, paintKeyShade). The px keeps its relief and the fill, so the shaded part stays a form [bg, rigid]", "0.1–0.25"],
        ["litClamp", "0.7", "the brightest channel a non-emissive px reaches (the colour is scaled down whole, hue kept): keeps lit surfaces under the hot palette entries. White under a warm SUN needs 1–1.1, or it stops at a light grey and snaps to whatever pale entry is nearest; white under a warm LAMP is the lamp case (at 1–1.1 its pool sits near white and takes the ramp's own top steps)", "0.42–0.7 lamps (on white 0.6–0.8); 1–1.1 sunlit white"],
        ["warmCap {clamp, knee, ratio}", "off (clamp .45, knee .6, ratio [1.15,1.6])", "light whose r/g is in ratio stops at clamp through a shoulder", ""],
        ["emissiveGain", "0.5", "self-brightness of emissive pixels (albedo × emis × 4 × gain)", "0.25–1"],
        // GI
        ["gi.intensity", "1", "scale of the bounce / emitter light", "0.6–1.4"],
        ["gi.emissiveGain", "1", "how strongly emissive pixels light the scene", "1–3 (small emitters need more)"],
        ["gi.bgGain", "0.3", "emitters on background layers, relative", ""],
        ["gi.lightGain", "0.35", "gain of what addLight() and emit() give the GI", ""],
        ["gi.sky / gi.skyBelow", "[0,0,0] / 1", "skylight radiance and its share from below (world-space sky map)", "outdoors 0.1–0.25; closed 0"],
        ["gi.far", "0.55", "constant GI behind the play plane = sky × far [bg]", ""],
        ["gi.depthFalloff / normal / dirSign", "2 / .7 / 1", "GI behind the wall, normal response, direction sign", ""],
        ["gi.absorption / bounce / solidDepth / emitMin / opaqueAt / emitterOpacity / bgOpacity", ".008 / 1 / 4 / .02 / .5 / .1 / 0", "transport details (passes/gi.js)", "solidDepth 6–12 in caves"],
        ["gi.cadence / cadenceFrom / lowPool / edgeFade", "2 / 0 / 1 / 0", "perf knobs", ""],
        ["gi.sceneScale", "1", "multiplies all that gives light to the GI, emissive px and lamps alike", ""],
        ["gi.lowShadows", "true", "tier 'low' only: solids stop the bounce of a lamp; false = they do not", ""],
        // fog + haze
        ["fog {near, far, density, start}", "[.21]×3, [.52]×3, .825 (0 without a block), .46", "depth fog behind the play plane only; the defaults give 24 / 48 / 70 % at z .68 / .80 / .92 [bg]", "bg1 ~20–25 %, bg2 ~45 %, bg3 ~75 %"],
        ["fog.hue", "0", "share of the material's own hue the fog colour takes on (its luma unchanged): a warm far mass in bright daylight stays warm and lighter instead of going to the fog's grey-blue [bg, rigid]", "0.4–0.6 high-key daylight"],
        ["fog.form", "0", "share of the key's MODELLING (lit facets brighter, shaded facets darker than a flat face) kept through the depth fog: the fog veils the body, the form stays [bg, rigid]", "0.4–0.7 with relief normals behind"],
        ["fog {heightFalloff, baseY, heightRange, mist, mistScale, emissiveCut}", "0, view bottom, view height, 0, 90, 0", "height fog, quantised mist that stands still (mist that moves: createLobes with lie(), lobes/lie.js), far emitters cut through [bg]", "mist ≤ 0.05"],
        ["shafts.enabled / mode / dir / origin", "true when env.shafts is given, else off / auto / sun.dir / –", "god rays (parallel or radial); FROZEN per scene in scrolling scenes [bg]", "parallel"],
        ["shafts.color / intensity / gain", "[1,1,1] / .75 / 1", "haze colour and strength [bg]", "intensity 0.3–1"],
        ["shafts.sky", "1", "share of the haze added over SKY px (z 255). Over a painted sky the haze draws its own discs and arcs round the source: 0–0.2 keeps it on the far layers only [bg]", "0–0.2 over a painted sky"],
        ["shafts.decay / density / zNear / zFar / zFrame", ".985 / 1.5 / .5 / .95 / .2", "march reach and the volume's depth range [bg]", "decay 0.96–0.99"],
        ["shafts.occlusion / midOcclusion / softness / sourceDepth / farGain / glowWeight / skyLum", ".4 / .15 / .4 / 20 / .9 / 1 / 0", "volume definition [bg]", ""],
        ["shafts.samples", "512 high, 216 med, 125 low", "samples along a ray, at least 27; fewer are cheaper and coarser [bg]", ""],
        ["shafts.source {x, y, radius, radiusY, power} / sources[≤2]", "sky.glow", "bright source region; radiusY ≫ radius + power 2 = flat-topped column [bg]", ""],
        ["shafts.sources[] {worldX, worldY, weight}", "= its x, y, .5", "a further source at px of the sky layer, as env.well stands; weight = its strength beside the first [bg]", ""],
        ["shafts.streak {scale|count, contrast, speed, parallax, sway, breathe}", "{36, .26, 0, .1, 0, 0}", "beam structure (frozen at t = 0 when rigid) [bg]", "contrast ≤ 0.3"],
        ["shafts.streak {swayPeriod, breathePeriod}", "24, 6.5", "seconds a turn of sway (px the pattern rocks) and of breathe (share the beams swell by); a whole number of turns in a loop [bg]", ""],
        ["shafts.levels / levelTop", "3 / .9", "haze resolved to flat levels with binary beam edges at full res [bg]", "levels 3"],
        ["shafts.bars {x, y, count, width, pitch, vary, widen, length, edge, seed, dir, z}", "– (off) / {view middle, 0, 3, 14, width × 2.5, .3, 0, 0 (no end), 0 (hard), 0, shafts.dir or sun.dir, zNear}", "the shafts as a few slanted BARS of light instead of a haze (an object, or true for the defaults): the middle of the group starts at layer px (x, y) and travels along dir; width and pitch are px ACROSS the light; widen = px of width gained per px travelled; length > 0 steps the level down to nothing over that many px; edge = px of ordered-dither edge. Whole levels (shafts.levels up to levelTop × intensity × 0.4 × color), drawn in each layer's own px; what is behind z receives, the play plane in front of zNear cuts them along the light (occlusion .7, midOcclusion 0, softness 0 by default here) and takes none. Palette tones: airRamps. View: haze [bg, rigid]", "count 2–4, intensity 0.3–0.8"],
        ["shafts.peak / peakNear / peakRange", "1 / 1 / [.45,.95]", "frozen-light resolve: mean vs brightest moment per layer pixel [bg]", ""],
        ["shafts.noise / motes / fps / anchor / overlay", "0 / 0 / 12 / world / –", "dust variation along the beams, mote sparkle, beam animation steps per second (0 = continuous), what the half-res grid is locked to ('world' | 'screen'). overlay: 'far' breaks the rigid rule on purpose: only for seeing a rigid check fail [bg]", ""],
        // bloom
        ["bloom.enabled / threshold / knee / intensity", "true / .95 / .5 / 1.6", "glow source and strength", "threshold 0.9–1.2, intensity 1–3"],
        ["bloom.radius / halo / tight / emissive / sky / max / gain", "10 / .1 / 1.4 / .8 / .1 / 6 / 1", 'shape of the glow (a wide halo on small emitters draws a flat "soap bubble")', "radius 10, halo 0.1"],
        ["bloom.quant / hyst / half / dither / ditherFar", ".05 / .2 / 0 / 0 / 0", "glow as flat levels with hysteresis (no flicker between palette steps)", "quant 0.05; 0 while env.palette is null, or the levels stand as flat discs round lamps over dark ground"],
        ["bloom.land / landGain / landMax", ".85 / 4 / 1.5", "share of the glow that lands on a surface as light on its material (× albedo × landGain, ≤ landMax × the plain add): bricks round a lamp brighten in their own hue, joints stay dark. Sky, emitters: plain add. 0 = a flat veil (grey / violet discs over dark walls)", "land .85; 0 only for a lens-glare look"],
        ["bloom.glow {gain, radius, window, threshold, knee, points, step, stepDither}", "{1.8, 8, 10, .02, .04, true, 0, 0}", "a light's presence in the air: wide smooth halo round 'point' and 'spot' lights' emitters", "gain ≤ 2, radius 6–10"],
        // analytic lights
        ["lights.enabled / k", "true / 3", "analytic surface term of addLight kinds point / spot / tube / spark / glow / pools", "k 2–4"],
        ["lights.falloff / cutoff / steps", ".55 / 2 / [[.635,1.1],[.32,.42],[.15,.15]]", "u = e^(−d / (falloff·radius)) → value through steps; cut at cutoff·radius", ""],
        ["lights.levels / fade", "0 / .4", "flat levels of the falloff (0 smooth, −1 three hard steps); fade end. Flat levels on a standing light = hard concentric discs", "levels 0"],
        ["lights.color / tint / tintNear", "own / [1,1,1] / [1,1,1]", "one colour for every point / spark light; multiplier; extra tint near the light", ""],
        ["lights.soak / shadow / free / normal / stride", "28 / 6 / 3 / .3 / 2", "occlusion march: soak = px a light fades over INSIDE the solid it touches; shadow = px over which it fades through OTHER solids (bigger = lighter shadows); free = px passed for free; normal = how much a surface facing the light gains (bumps, bevels, tilted blocks)", "speckle: shadow 2, soak 40; figures by a lamp: shadow 12–16"],
        ["lights.floor {z, slant}", "off; Z.WALL / .5", "THE PLAY PLANE IS A FLOOR SEEN FROM ABOVE AT A SLANT (three-quarter, isometric). A px then stands one px over the floor for every depth byte it is nearer than z: paint the floor at z, a wall px h px over its foot at z − h / 255 (paintSurface({ z: (F) => … }), batch.pinZ(byte, footY)). Every lamp lights a px where its foot stands: shadows lie on the ground and climb a wall straight up. slant = px down the picture per px of floor (.5 = the 2:1 of isometric art). The occ byte of a floor px is its FOOTPRINT: what stands there, whatever is painted over it. 0 = nothing. 1–127 = nothing either: no part of a light is held back, there is no half shade (1–15 on a glowing px is its emisGI step). 128–254 = something 128 + h stands h px high, 0 to 126: light that passes over it goes on, so a table top is lit by a lamp above it and a crate throws a short shadow. 255 = it has no end; write it for whatever is taller than 126 px, or to stop every lamp. Heights count for the lamps that hang (point, glow, spark, plain); to a spot, a tube and the global light all from 128 up has no end. A face turned from the lamp stays dark, however low its body. A lamp says how high it hangs: addLight({ lift }). A normal is the way a face looks along the floor: [0, 0] = up. soak, shadow, free, normal and stride then default to 6, 3, .5, .85 and 1.5", "penumbra .1–.2; sun.cast.dist 0"],
        ["lights.penumbra", "0", "soft occluder shadows: two more rays to the light's edges (± penumbra × distance) — the shadow of an occ 255 solid gets a half-tone band that widens away from it instead of a stepped hard wedge (3× the march cost of point / glow lights)", "0.15–0.25 by shelves, beams, props"],
        ["air", "what the weather or mist kits of the scene hold (life.lights), else nothing", "WHAT THE AIR HOLDS, said once: 'clean' | 'dust' | 'smoke' | 'mist' | 'rain' | 'snow' | 'spray' | 'water' (gfx/air.js AIR_KINDS), or a row of your own { show 0..1, reach, grain [across, down, lean] px, rough px, hue }. Every lamp then shows in it: a beam under a spot, a glow round a point or a tube, as px of the lamp's two clean tones that get fewer outward among what floats there, over a ground a little lighter in its own hue; what stands behind shows through. In clean air none does, and it costs nothing", "dust in a workshop, water under the sea, clean for a clear night with rain on the ground only"],
        ["lights.scatter {gain, levels, hue, seam, z}", "{.35, the steps, 1, 6, half way from the walkable surfaces to the back wall}", "how lamps show in the air, whatever it holds (addLight scatter: one lamp by its own amount). gain = how strong: beside a lamp of intensity 1 the light is whole at .35; less of it has fewer px, not darker ones. levels left out = the steps of gfx/air.js; n = n even tones (at most 64) and 0 = a smooth beam, which only ADD the lamp's light: smooth it goes on until it is too faint to see, some three radii off, bent by lights.wobble, and dies away across a spot over the px of its `edge` (20 … 31 for a soft cone); hue, for these two = how far the light takes on the hue of what stands behind it where it is faint against that (0: the lamp's colour is only added and a blue night turns brown). seam = px of ordered dither between two tones. It is air at the lamp's own plane, seen in front of every px farther than z that is no solid: the back wall, the layers behind it, the sky; and before its lamp's own housing (addLight front). Their own light stays as it is, and in a pan the beam moves with the play plane, past them (rigid.mjs --noair, as for rain). Solids cut wedges into it", "gain .2–.7; palette: airRamps { lamps } tones of the wall, of each far layer and of the sky, or tone.mjs fit"],
        ["lights.shadowMin", "0", "least share of a point light that gets through other solids: the floor of every occluder shadow (an occ 255 figure by a lamp throws a readable shadow, not a black cone)", "0.25–0.45"],
        ["lights.dither / wobble / wobbleScale", ".02 / .4 / 9", "world-anchored dither seam and noise that bends the falloff contours (0 / 0 = the palette draws contour RINGS round every light). A dither past 0.02 stipples every lamp pool with single px: with a palette set the renderer says so once (ditherNotice); break rings with wobble and with ramps that hold the lamp-lit tones instead", "dither ≤ 0.02, wobble 0.1–0.4"],
        ["lights.breath / breathPeriod / arrive / budget", ".02 / 4.2 / 9 (0 in a loop) / 12", "slow swell of point lights; ticks to come on; lights shown in full (past it the furthest from the view centre fade: addLight({ important: true }) keeps one, the renderer names the faded ones once)", "breath ≤ 0.03"],
        // time
        ["loop", "the loop the scene states (inspect().loop, read by createApp into r.loop), else 0 (off)", "seamless-loop length in seconds; the light then repeats with it and asks for no setting of its own: every time-driven period (lights.breathPeriod, shafts.streak.swayPeriod / breathePeriod) snaps to a divisor of it, every drift (sun.cookie.speed, shafts.streak.speed, shaft noise and motes) stops, lights are there at once (lights.arrive 0) and darkFar is not eased. Time-driven fields otherwise: breath 4.2 s, sway 24 s, breathe 6.5 s", "only for a page without createApp, or a light that repeats faster than the page"],
        ["lights.spark {k, reach, lit, self, levels, dither, wobble}", "{.5, 1.5, .12, .2, 3, .1, .35}", "small carried light; weak on the HERO band (its carrier)", "levels 3"],
        ["lights.glow {k, reach}", "{1, .6}", "kind 'glow': own colour, lit scenes too", ""],
        ["lights.pool {enabled, k, reach, min, own, normal, levels, dither, wobble}", "{true, 2.2, 1.8, .2, true, .55, 0, 0, = lights.wobble}", "'plain' lights as pools of light in a dark scene", "k 2–2.5"],
        // darkness + darks
        ["dark / darkGain", "0 / 1", "darkness of the play plane + foreground (× setDarkMap map)", "0–0.95"],
        ["darkAmbient", "0.6", "share of the fill that dims with darkness (rest = floor that keeps form)", "0.6–0.85"],
        ["darkFar / darkFarGain / darkFarRate", "= dark / 1 / 3.5", "constant darkness behind the play plane, the painted sky included, eased per second [bg]", ""],
        ["toe", "–", "[r,g,b] darkest lit tone (soft max) or [r,g,b,K] fading lift", "K 5"],
        ["toeAlbedo", "–", "[gain, refLuma, low]: toe follows albedo (dark keeps form)", "[0.3, 0.014, 0]"],
        ["actorLight", "–", "least light an actor-band pixel (HERO … ACTOR) receives", "open-shade level"],
        ["frame", "–", "[r,g,b] or {color, z}: EVERY px nearer than z (default .18: NEAR and FORE) outputs this one flat colour — no light, bloom, dither or detail. A near layer that must show lit detail goes past z (or set z lower)", "the palette's darkest ink; z .1–.18"],
        ["areas / areaGlow {color, gain, levels, spread, height}", "– / {[.2,.2,.2], 1, [1,.55,.25], 1, 110}", "columns of glow rising from world points, in each layer's own px; `levels`: the shares from the core outward, 3 to 8 of them. Where two areas overlap the brighter counts, they do not add [bg]", "a spill that dies away softly: [1,.8,.6,.44,.3,.18,.09,.04]"],
        ["areas[] {x, y, w, h, color, gain, shape, falloff, onMaterial, level, on}", "≤ 8; color / gain = areaGlow's, column, 1, 0, 1, every depth", "one SPILL of light onto everything behind the play plane, placed in each layer's own px at the point's home camera (rigid: keep x, y fixed, e.g. a lamp's pivot, never its swinging bob). shape 'column' rises from (x, y); 'pool' is an ellipse w × h round it. gain multiplies areaGlow.gain; falloff = share kept per background band further back (wall 1, bg1 f, bg2 f², bg3 f³, sky f⁴); onMaterial = share that lands × the layer's albedo (sky px: plain); level 0..1 is held to 8 steps (a lamp that kindles); on: [z0, z1] = only px in that depth range take it, as in addLight() (every depth): one cloud bank and not the sky behind it, a wall and not the water before it [bg]", "pool w 80–160; falloff 0.6–0.8; onMaterial 0.5–1"],
        ["areaGlow {shape, falloff, onMaterial}", "'column', 1, 0", "what an area takes that has none of its own [bg]", ""],
        ["areaGlow.sky", "1", "share of every area that shows on open sky (z 1). 0 = a painted sky keeps its own tones, and the glow shows only on what stands before it: clouds round a low sun, smoke over a fire [bg]", "0 with a painted sky"],
        ["areaGlow.wobble", "0.25", "how far a layer-anchored noise bends the edge of a 'pool' spill (0 = clean ellipses) [bg, rigid]", "0.15–0.3"],
        ["lamps [{plane, x, y, kind, color, radius, intensity, dir, angle}]", "≤ 32; –, –, –, 'point', white, 64, 1, down, 25", "lamps that STAND ON A LAYER behind the play plane: plane = that layer's name, x, y (a tube's ends too) in its own px. kind 'point', 'spot' or 'tube', with edge, cookie, soft, aspect and on as in addLight(), under the falloff of env.lights; what is painted solid on that layer (occ ≥ 128) throws its shadow there, and the layer's haze lies over the light. Worked out once, and again when a lamp, env.lights or the layer's px change: for lights that stand still. No breath, arrival, scatter, bounce or bloom: paint the glass emissive [rigid]", "radius 30–90"],
        ["rim {dir, width, color, gain, emissive, glow, fg}", "– (off); sun.dir, 1, sun.color, 1, 0, 0, true", "light from BEHIND on silhouette edges: a play-plane or foreground px whose neighbour toward the light (dir = the way the light TRAVELS, snapped to 8 ways; 1–4 px) is a background layer or the sky adds albedo × color × gain. emissive / glow: + that share of the neighbour's own emissive light / of the area glow there (light bleeding through). fg false = play plane only. With env.frame the flat band takes the rim too. Receivers are never behind the play plane", "gain 0.4–1.5, width 1; glow ≤ 1"],
        ["rim {line, solid, bloom}", "false, 0.5, false", "the rim as ONE UNBROKEN LINE (line: true; also on when solid or bloom is given; off by default: an env with only rim {width, color, gain} gets the plain albedo × color × gain rim): the share `solid` of it is the light's own colour whatever the albedo under it (an ink outline or a flat black frame px takes it too; albedo alone leaves a dotted edge), a rim px is never dithered by the grade, and it stops just under bloom.threshold, so gain is free of the bloom (bloom true = let it glow; a blooming rim slides its halo over the planes behind). Without line = albedo × color × gain only, dithered: a dotted edge wherever the edge px is dark. fg 'all' = a foreground px takes the rim against the play plane too (rope coils, caps of a fore frame in front of a lit deck), not only against the background. A rim for the planes BEHIND the play plane is baked: paint/rimbake.js bakeRim", "solid 0.4–0.8; gain 1–3"],
        ["fog.layers {bg1, bg2, bg3: {density, amount, color}}", "– (the one fog curve)", "a background band's own fog: density = fog.density for that band, or amount = its fog share 0..1 outright; color = one flat fog colour for it (else fog.near → fog.far). One haze step per plane [bg, rigid]", "amount .2 / .45 / .7"],
        ["occlusion {fill, key}", "0.6, 0.3", "how far a px's baked ao byte (paint/rimbake.js bakeOcclusion: contact and crevice darkening from the forms, on any plane) dims the fill and the key (and lamps). 0, 0 = the ao byte is ignored [rigid: a constant of the layer's own px]", "fill 0.4–0.8, key 0.2–0.4"],
        ["dof {focus, range, strength}", "– (off); the middle of the play band, its half depth + .02, 0.6", "depth of field on the play band and foreground ONLY: a px mixes toward the mean of its 3 × 3 neighbours of the same scroll layer by strength × how far its z lies outside focus ± range (full at 2 × range). Only out-of-focus px of the same layer are tapped: silhouettes stay crisp; background softness is baked into the layers, never blurred here", "strength 0.4–0.8"],
        ["sun.cast.enabled / rim.enabled / dof.enabled / areaGlow.enabled / lights.scatter.enabled / lights.spark.enabled", "true", "false switches that block off and leaves its numbers in the env", ""]
      ]);
      LIGHT = "x y color intensity radius kind:plain|point|spark|glow|spot|tube|pane soft aspect gi important name on lift scatter land front width z dir angle edge cookie x0 y0 x1 y1 across up rows blur below above";
      LIGHT_OPTIONS = often(takes("r.addLight", LIGHT, "layer emis"));
      NAMES = Object.entries({
        env: "palette paletteB paletteMix cycles screen grade sky well ambient fgLight sun litClamp warmCap emissiveGain gi fog shafts bloom lights air:clean|dust|smoke|mist|rain|snow|spray|water loop dark darkGain darkAmbient darkFar darkFarGain darkFarRate toe toeAlbedo actorLight frame areas areaGlow lamps rim occlusion dof",
        "env.screen": "vignette chroma scan",
        "env.screen.vignette": "amount levels color radius x y",
        "env.screen.chroma": "px edge",
        "env.screen.scan": "dim",
        "env.frame": "color z",
        "env.grade": "exposure contrast saturation tint shoulder dither ditherFar bands",
        "env.warmCap": "clamp knee ratio",
        "env.well": "x y parallax",
        "env.sky": "top bottom gain glow",
        "env.sky.glow": "x y radius color levels dither radiusY ramp",
        "env.ambient": "near far bg1 bg2 bg3 ceiling form",
        "env.sun": "enabled dir at color intensity wrap face shadowLength softness bias slack maxDist casterMin casterClamp farFade shadowStrength cast cookie farShadow farShadowAir farWell farWellRange",
        "env.sun.cast": "enabled dist floor floorFar near spread soak topDist casterDist self casterThrow actorDist",
        "env.sun.cookie": "scale contrast speed coverage softness wind fps far kind:dapple|cloud aspect farAspect",
        "env.fog": "near far density start hue form keepShade heightFalloff baseY heightRange mist mistScale emissiveCut layers",
        "env.fog.layers": "bg1 bg2 bg3",
        "env.gi": "intensity emissiveGain bgGain lightGain sky skyBelow far depthFalloff normal dirSign absorption bounce solidDepth emitMin opaqueAt emitterOpacity bgOpacity cadence cadenceFrom lowPool lowShadows edgeFade sceneScale",
        "env.shafts": "enabled mode:radial|parallel dir origin color intensity gain sky samples decay density zNear zFar zFrame occlusion midOcclusion softness sourceDepth farGain glowWeight skyLum source sources streak levels levelTop bars peak peakNear peakRange noise motes fps anchor overlay",
        "env.shafts.streak": "scale count contrast speed parallax sway swayPeriod breathe breathePeriod",
        "env.shafts.bars": "x y count width pitch vary widen length edge seed dir z",
        "env.bloom": "enabled threshold knee intensity radius halo tight emissive sky max gain quant hyst half dither ditherFar land landGain landMax glow",
        "env.bloom.glow": "gain radius window threshold knee points step stepDither",
        "env.lights": "enabled k falloff cutoff steps levels fade color tint tintNear soak shadow shadowMin free normal stride floor penumbra scatter dither wobble wobbleScale breath breathPeriod arrive budget spark glow pool",
        "env.lights.floor": "z slant",
        "env.lights.scatter": "enabled gain levels hue seam z",
        "env.lights.spark": "enabled k reach lit self levels dither wobble",
        "env.lights.glow": "k reach",
        "env.lights.pool": "enabled k reach min own normal levels dither wobble",
        "env.areaGlow": "enabled color gain levels spread shape falloff onMaterial height sky wobble",
        "env.rim": "enabled plane minThick dir width color gain emissive glow fg line solid bloom",
        "env.occlusion": "fill key",
        "env.dof": "enabled focus range strength",
        // (rows of them, or one)
        "env.sun.at": "x y reach",
        "env.shafts.source": "x y radius radiusY power",
        "env.shafts.sources": "x y worldX worldY radius radiusY weight",
        "env.cycles": "colors period dir step",
        "env.fog.layers.bg1": "density amount color",
        "env.fog.layers.bg2": "density amount color",
        "env.fog.layers.bg3": "density amount color",
        "env.areas": "x y w h color gain shape:pool|column falloff onMaterial level on",
        "env.lamps": `plane ${LIGHT}`
      }).map(([at, names]) => ({ path: at.split(".").slice(1), check: takes(at, names, at === "env.areas" ? "owner" : "") }));
      ENV_OPTIONS = often((env2) => {
        for (const { path, check } of NAMES) {
          let group = env2;
          for (const k of path) group = group && typeof group === "object" ? group[k] : void 0;
          if (Array.isArray(group)) for (const one of group) check(one);
          else check(group);
        }
      });
      OPTIONS5 = takes("keyLight", "azimuth elevation behind rim color intensity length face actor caster throw unit");
      DITHER_MAX = Object.freeze({ lights: 0.02, grade: 0.06 });
    }
  });

  // engine/gfx/passes/lut.js
  var SPREAD_FS, RING2, RING_AT, AT;
  var init_lut = __esm({
    "engine/gfx/passes/lut.js"() {
      init_gl();
      init_lut_glsl();
      init_common_glsl();
      init_palette();
      init_material();
      init_lightenv();
      SPREAD_FS = /* glsl */
      `${HEADER}
${BAYER}
${ORDERED8}
uniform sampler2D u_prev;
uniform ivec2 u_scroll[8];
uniform vec4 u_plane[8];     // x = turn of the order (0 … 63), y = window start, z = 1 / window length
uniform vec2 u_lc;           // level 0 … 1, cell size in px
out vec4 o;
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec4 a = texelFetch(u_prev, px, 0);
  int cls = min(int(a.a * 255.0 + 0.5), 7);
  ivec2 q = ivec2(floor((vec2(px + u_scroll[cls]) + 0.5) / u_lc.y));
  int i = (ordered8(q) + int(u_plane[cls].x)) & 63;
  float lv = clamp((u_lc.x - u_plane[cls].y) * u_plane[cls].z, 0.0, 1.0);
  if ((float(i) + 0.5) / 64.0 < lv) discard;              // crossed: the current environment's px stays
  o = a;
}`;
      RING2 = new Uint32Array(32);
      RING_AT = new Uint8Array(32);
      AT = new Float64Array(1);
    }
  });

  // engine/gfx/governor.js
  var init_governor = __esm({
    "engine/gfx/governor.js"() {
    }
  });

  // engine/gfx/shaders/gbuffer.glsl.js
  var SKY_FS, LAYER_FS;
  var init_gbuffer_glsl = __esm({
    "engine/gfx/shaders/gbuffer.glsl.js"() {
      init_common_glsl();
      SKY_FS = /* glsl */
      `${HEADER}
${SRGB}
uniform vec2 u_view;        // view size (px)
uniform vec3 u_top;
uniform vec3 u_bottom;
uniform vec3 u_glowColor;
uniform vec3 u_glow;        // centre x, y (home view px; x = far-layer px with u_glowFar), radius (px)
uniform ivec2 u_scroll;     // layer px = buffer px + u_scroll (the sky's scroll class)
uniform vec2 u_par;         // parallax of that class
uniform vec2 u_camRange;    // camera travel of the scene
uniform vec2 u_glowPar;     // parallax the glow centre scrolls with per axis (env.well; 0 = fixed in the view)
${HOME_VIEW}
layout(location = 0) out vec4 o_albedo;
layout(location = 1) out vec4 o_aux;
layout(location = 2) out vec4 o_mat;
void main() {
  o_mat = vec4(0.0);
  vec2 lp = vec2(ivec2(gl_FragCoord.xy) + u_scroll), hc;
  vec2 v = homeView(lp, u_par, u_camRange, hc) + 0.5;     // home view px (pixel centre)
  float t = clamp(v.y / u_view.y, 0.0, 1.0);
  vec3 c = mix(u_top, u_bottom, t);
  // the glow where it is in the pixel's home view (a well on the far layer: a fixed place on that layer)
  vec2 gc = u_glow.xy - floor(hc * u_glowPar);
  float g = clamp(1.0 - length(v - gc) / max(u_glow.z, 1.0), 0.0, 1.0);
  c += u_glowColor * (g * g * (3.0 - 2.0 * g));
  o_albedo = vec4(linearToSrgb(clamp(c, 0.0, 1.0)), 0.0);
  o_aux = vec4(1.0, 0.0, 128.0 / 255.0, 128.0 / 255.0);
  gl_FragDepth = 1.0;
}
`;
      LAYER_FS = /* glsl */
      `${HEADER}
uniform sampler2D u_albedo;
uniform sampler2D u_aux;
uniform sampler2D u_mat;    // material id, ao, shade of a live layer's own mass (bound only when u_hasMat = 1)
uniform int u_hasMat;
uniform ivec2 u_off;        // buffer px of the chunk's texel (0,0)
layout(location = 0) out vec4 o_albedo;
layout(location = 1) out vec4 o_aux;
layout(location = 2) out vec4 o_mat;
void main() {
  ivec2 t = ivec2(gl_FragCoord.xy) - u_off;
  vec4 aux = texelFetch(u_aux, t, 0);
  float zb = floor(aux.r * 255.0 + 0.5);
  if (zb < 0.5) discard;
  o_albedo = texelFetch(u_albedo, t, 0);
  o_aux = aux;
  o_mat = u_hasMat != 0 ? min(texelFetch(u_mat, t, 0), vec4(1.0, 254.0 / 255.0, 1.0, 1.0)) : vec4(0.0);   // (ao 255 is a mark of the batch: batch.glsl.js)
  gl_FragDepth = zb / 255.0;
}
`;
    }
  });

  // engine/gfx/passes/gbuffer.js
  var MAX_CLS, CLEAR_ALBEDO, CLEAR_AUX, CLEAR_DEPTH, CLEAR_MAT;
  var init_gbuffer = __esm({
    "engine/gfx/passes/gbuffer.js"() {
      init_gl();
      init_gbuffer_glsl();
      init_depth();
      init_lightcells();
      init_material();
      MAX_CLS = 8;
      CLEAR_ALBEDO = new Float32Array([0, 0, 0, 0]);
      CLEAR_AUX = new Float32Array([0, 0, 128 / 255, 128 / 255]);
      CLEAR_DEPTH = new Float32Array([1]);
      CLEAR_MAT = new Float32Array([0, 0, 0, 0]);
    }
  });

  // engine/gfx/pixelbuf.js
  var OCC_CAST, OCC_COVER, BRUSH_OPTIONS, BLIT_OPTIONS, PixelBuf;
  var init_pixelbuf = __esm({
    "engine/gfx/pixelbuf.js"() {
      init_options();
      init_depth();
      init_material();
      init_material();
      OCC_CAST = 176;
      OCC_COVER = 192;
      BRUSH_OPTIONS = often(takes("brush", "z occ emis nx ny ztest mat ao"));
      BLIT_OPTIONS = often(takes("blit", "flipX zShift"));
      PixelBuf = class {
        /** @param {number} w @param {number} h */
        constructor(w, h) {
          this.w = w | 0;
          this.h = h | 0;
          this.albedo = new Uint8Array(this.w * this.h * 4);
          this.aux = new Uint8Array(this.w * this.h * 4);
          this.zb = zToByte(Z.SURFACE);
          this.occ = 0;
          this.emis = 0;
          this.nx = 128;
          this.ny = 128;
          this.ztest = true;
          this.lift = 0;
          this.relief = null;
          this.mat = null;
          this.matId = 0;
          this.ao = 0;
          this.rejected = 0;
          this.view = null;
          this.quiet = null;
        }
        /**
         * Set brush state. Any omitted field keeps its value.
         * @param {{ z?: number, occ?: number, emis?: number, nx?: number, ny?: number, ztest?: boolean,
         *           mat?: number | import('./material.js').LightProps | null, ao?: number }} b
         *   z in 0..1 (z ≥ SKY_SNAP_Z 0.97 paints SKY: byte 255, unlit and unfogged, so depth tells no bands of cloud apart
         *   there: a layer each); occ/emis 0..255; nx/ny in -1..1;
         *   mat = a material id or its light props { receive, gloss, transl, reflect, unlit } (gfx/material.js; null / {} =
         *   plain shading); ao 0..255 = baked occlusion written with the px
         */
        brush(b) {
          BRUSH_OPTIONS(b);
          if (b.z !== void 0) this.zb = b.z >= SKY_SNAP_Z ? 255 : zToByte(b.z);
          if (b.occ !== void 0) this.occ = b.occ & 255;
          if (b.emis !== void 0) this.emis = b.emis & 255;
          if (b.nx !== void 0) this.nx = Math.round(b.nx * 127 + 128);
          if (b.ny !== void 0) this.ny = Math.round(b.ny * 127 + 128);
          if (b.ztest !== void 0) this.ztest = b.ztest;
          if (b.mat !== void 0) this.matId = materialId(b.mat);
          if (b.ao !== void 0) this.ao = b.ao < 0 ? 0 : b.ao > 255 ? 255 : b.ao | 0;
          if ((this.matId !== 0 || this.ao !== 0) && !this.mat) this.mat = new Uint8Array(this.w * this.h * 2);
          return this;
        }
        /** The material bytes, allocated now if the buffer has none. @returns {Uint8Array} */
        needMat() {
          return this.mat || (this.mat = new Uint8Array(this.w * this.h * 2));
        }
        // ---- queries ----------------------------------------------------------------------------
        /** @returns {boolean} */
        inside(x, y) {
          return x >= 0 && y >= 0 && x < this.w && y < this.h;
        }
        /** true if the pixel holds geometry */
        has(x, y) {
          return x >= 0 && y >= 0 && x < this.w && y < this.h && this.aux[(y * this.w + x) * 4] !== 0;
        }
        /** z byte at pixel (0 = empty / out of bounds) */
        zAt(x, y) {
          return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.aux[(y * this.w + x) * 4] : 0;
        }
        /** colour at pixel as 0xRRGGBB (0 when empty) */
        colorAt(x, y) {
          if (!this.inside(x, y)) return 0;
          const i = (y * this.w + x) * 4;
          return this.albedo[i] << 16 | this.albedo[i + 1] << 8 | this.albedo[i + 2];
        }
        /** true if (x,y) is set and its neighbour at (x+dx,y+dy) is empty */
        isEdge(x, y, dx, dy) {
          return this.has(x, y) && !this.has(x + dx, y + dy);
        }
        /** material id at pixel (0 = plain shading / none) */
        matAt(x, y) {
          return this.mat && x >= 0 && y >= 0 && x < this.w && y < this.h ? this.mat[(y * this.w + x) * 2] : 0;
        }
        /** ao byte at pixel */
        aoAt(x, y) {
          return this.mat && x >= 0 && y >= 0 && x < this.w && y < this.h ? this.mat[(y * this.w + x) * 2 + 1] : 0;
        }
        /** number of empty pixels straight above (x,y), up to `max` — how exposed a surface is */
        clearAbove(x, y, max = 8) {
          let n = 0;
          while (n < max && !this.has(x, y - 1 - n)) n++;
          return n;
        }
        // ---- core writes ------------------------------------------------------------------------
        /** Write one pixel with the current brush (z-tested, clipped). */
        put(x, y, color) {
          x |= 0;
          y |= 0;
          if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
          const i = (y * this.w + x) * 4;
          const dz = this.aux[i], R6 = this.relief;
          let z = this.zb, up = this.lift;
          if (this.ztest && dz !== 0 && dz < z) {
            const r = R6 === null ? 0 : R6[i >> 2];
            if (r >> 8 !== dz || z + up > dz + (r & 255) - 128) {
              this.rejected++;
              return;
            }
            up += z - dz;
            z = dz;
          }
          const a = this.albedo, u = this.aux;
          a[i] = color >> 16 & 255;
          a[i + 1] = color >> 8 & 255;
          a[i + 2] = color & 255;
          a[i + 3] = this.occ;
          u[i] = z;
          u[i + 1] = this.emis;
          u[i + 2] = this.nx;
          u[i + 3] = this.ny;
          if (up !== 0) (R6 ?? (this.relief = new Uint16Array(this.w * this.h)))[i >> 2] = z << 8 | up + 128;
          else if (R6 !== null) R6[i >> 2] = 0;
          const m = this.mat;
          if (m !== null) {
            m[i >> 1] = this.matId;
            m[(i >> 1) + 1] = this.ao;
          }
        }
        /** Recolour an existing pixel without touching depth/occluder/normal (no-op on empty pixels). */
        tint(x, y, color) {
          if (!this.has(x, y)) return;
          const i = (y * this.w + x) * 4;
          this.albedo[i] = color >> 16 & 255;
          this.albedo[i + 1] = color >> 8 & 255;
          this.albedo[i + 2] = color & 255;
        }
        /** Set emissive on an existing pixel. */
        setEmis(x, y, emis) {
          if (this.has(x, y)) this.aux[(y * this.w + x) * 4 + 1] = emis & 255;
        }
        /** Set the 2D normal (-1..1) on an existing pixel. */
        setNormal(x, y, nx, ny) {
          if (!this.has(x, y)) return;
          const i = (y * this.w + x) * 4;
          this.aux[i + 2] = Math.round(nx * 127 + 128);
          this.aux[i + 3] = Math.round(ny * 127 + 128);
        }
        /** Set the material (an id or light props) of an existing pixel; its ao is kept. */
        setMat(x, y, mat) {
          if (!this.has(x, y)) return;
          const id = materialId(mat);
          if (id === 0 && !this.mat) return;
          this.needMat()[(y * this.w + x) * 2] = id;
        }
        /** Set the ao byte of an existing pixel; `max` keeps the deeper of the old and the new. */
        setAo(x, y, ao, max = false) {
          if (!this.has(x, y)) return;
          const v = ao < 0 ? 0 : ao > 255 ? 255 : ao | 0;
          if (v === 0 && !this.mat) return;
          const m = this.needMat(), i = (y * this.w + x) * 2 + 1;
          m[i] = max && m[i] > v ? m[i] : v;
        }
        /** Erase a pixel. */
        erase(x, y) {
          if (!this.inside(x, y)) return;
          const i = (y * this.w + x) * 4;
          this.albedo[i] = this.albedo[i + 1] = this.albedo[i + 2] = this.albedo[i + 3] = 0;
          this.aux[i] = this.aux[i + 1] = 0;
          this.aux[i + 2] = this.aux[i + 3] = 128;
          if (this.mat) {
            this.mat[i >> 1] = 0;
            this.mat[(i >> 1) + 1] = 0;
          }
        }
        /** Clear everything. */
        clear() {
          this.albedo.fill(0);
          this.aux.fill(0);
          if (this.mat) this.mat.fill(0);
          return this;
        }
        // ---- shapes -----------------------------------------------------------------------------
        rect(x, y, w, h, color) {
          x |= 0;
          y |= 0;
          w |= 0;
          h |= 0;
          const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
          for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) this.put(i, j, color);
          return this;
        }
        hline(x0, x1, y, color) {
          if (x1 < x0) {
            const t = x0;
            x0 = x1;
            x1 = t;
          }
          for (let x = x0 | 0; x <= (x1 | 0); x++) this.put(x, y, color);
          return this;
        }
        vline(x, y0, y1, color) {
          if (y1 < y0) {
            const t = y0;
            y0 = y1;
            y1 = t;
          }
          for (let y = y0 | 0; y <= (y1 | 0); y++) this.put(x, y, color);
          return this;
        }
        /** Line. width 1 = Bresenham; wider = capsule. */
        line(x0, y0, x1, y1, color, width = 1) {
          if (!(width >= 0 && width <= 1024)) throw new RangeError(`PixelBuf.line(x0, y0, x1, y1, color, width): width ${width} is not a px width (r.batch.line takes width, color; PixelBuf.line takes color, width)`);
          if (!Number.isFinite(x0 + y0 + x1 + y1)) throw new RangeError(`PixelBuf.line: endpoint not a finite number (${x0}, ${y0}) → (${x1}, ${y1})`);
          if (width > 1.5) return this.capsule(x0, y0, x1, y1, width / 2, width / 2, color);
          x0 = Math.round(x0);
          y0 = Math.round(y0);
          x1 = Math.round(x1);
          y1 = Math.round(y1);
          const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
          const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
          let err = dx + dy;
          for (; ; ) {
            this.put(x0, y0, color);
            if (x0 === x1 && y0 === y1) break;
            const e2 = 2 * err;
            if (e2 >= dy) {
              err += dy;
              x0 += sx;
            }
            if (e2 <= dx) {
              err += dx;
              y0 += sy;
            }
          }
          return this;
        }
        disc(cx, cy, r, color) {
          return this.ellipse(cx, cy, r, r, color);
        }
        ellipse(cx, cy, rx, ry, color) {
          if (rx <= 0 || ry <= 0) return this;
          if (!(rx <= 4096 && ry <= 4096)) throw new RangeError(`PixelBuf.ellipse: radius ${Math.max(rx, ry)} (a colour passed as a size?)`);
          const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
          const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
              if (dx * dx + dy * dy <= 1) this.put(x, y, color);
            }
          }
          return this;
        }
        /**
         * Filled ellipse rotated by `angle` (radians, clockwise on screen since y points down). Inverse-mapped: every
         * destination px asks "am I inside?", so a rotated shape never has holes (forward-mapping source px leaves a hole
         * lattice that reads as dither).
         */
        ellipseRot(cx, cy, rx, ry, angle, color) {
          if (rx <= 0 || ry <= 0) return this;
          const c = Math.cos(angle), s = Math.sin(angle);
          if (!(rx <= 4096 && ry <= 4096)) throw new RangeError(`PixelBuf.ellipseRot: radius ${Math.max(rx, ry)} (a colour passed as a size?)`);
          const ex = Math.sqrt(rx * rx * c * c + ry * ry * s * s), ey = Math.sqrt(rx * rx * s * s + ry * ry * c * c);
          const ya = Math.max(0, Math.floor(cy - ey)), yb = Math.min(this.h - 1, Math.ceil(cy + ey));
          const xa = Math.max(0, Math.floor(cx - ex)), xb = Math.min(this.w - 1, Math.ceil(cx + ex));
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry;
              if (u * u + v * v <= 1) this.put(x, y, color);
            }
          }
          return this;
        }
        /**
         * Paint any shape under rotation, inverse-mapped (no holes): for every destination px inside the rotated box of
         * half-size hw × hh centred on (cx, cy), fn(u, v, x, y) gets the px centre in the shape's own frame (u along the
         * rotated x axis, v along the rotated y axis, both 0 at the centre) and returns a colour, or −1 to skip.
         * @param {number} cx @param {number} cy @param {number} angle radians @param {number} hw @param {number} hh
         * @param {(u: number, v: number, x: number, y: number) => number} fn
         */
        paintRotated(cx, cy, angle, hw, hh, fn) {
          const c = Math.cos(angle), s = Math.sin(angle);
          const ex = Math.abs(hw * c) + Math.abs(hh * s), ey = Math.abs(hw * s) + Math.abs(hh * c);
          const x0 = Math.max(0, Math.floor(cx - ex)), x1 = Math.min(this.w - 1, Math.ceil(cx + ex));
          const y0 = Math.max(0, Math.floor(cy - ey)), y1 = Math.min(this.h - 1, Math.ceil(cy + ey));
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * c + dy * s, v = -dx * s + dy * c;
              if (u < -hw || u > hw || v < -hh || v > hh) continue;
              const col = fn(u, v, x, y);
              if (col >= 0) this.put(x, y, col);
            }
          }
          return this;
        }
        /** Tapered capsule from (x0,y0) radius r0 to (x1,y1) radius r1. */
        capsule(x0, y0, x1, y1, r0, r1, color) {
          const rm = Math.max(r0, r1);
          if (!(rm <= 4096)) throw new RangeError(`PixelBuf.capsule: radius ${rm} (a colour passed as a size?)`);
          const bx0 = Math.max(0, Math.floor(Math.min(x0, x1) - rm)), bx1 = Math.min(this.w - 1, Math.ceil(Math.max(x0, x1) + rm));
          const by0 = Math.max(0, Math.floor(Math.min(y0, y1) - rm)), by1 = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1) + rm));
          const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1e-6;
          for (let y = by0; y <= by1; y++) {
            for (let x = bx0; x <= bx1; x++) {
              const px2 = x + 0.5 - x0, py = y + 0.5 - y0;
              let t = (px2 * vx + py * vy) / len2;
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const dx = px2 - vx * t, dy = py - vy * t, r = r0 + (r1 - r0) * t;
              if (dx * dx + dy * dy <= r * r) this.put(x, y, color);
            }
          }
          return this;
        }
        /** Filled polygon (even-odd scanline). points = [[x,y], ...] */
        poly(points, color) {
          const n = points.length;
          if (n < 3) return this;
          let minY = Infinity, maxY = -Infinity;
          for (const p of points) {
            if (p[1] < minY) minY = p[1];
            if (p[1] > maxY) maxY = p[1];
          }
          const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(this.h - 1, Math.ceil(maxY));
          const xs = [];
          for (let y = y0; y <= y1; y++) {
            const sy = y + 0.5;
            xs.length = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const ay = points[i][1], by = points[j][1];
              if (ay <= sy && by > sy || by <= sy && ay > sy) {
                xs.push(points[i][0] + (sy - ay) / (by - ay) * (points[j][0] - points[i][0]));
              }
            }
            xs.sort((a, b) => a - b);
            for (let k = 0; k + 1 < xs.length; k += 2) {
              const xa = Math.ceil(xs[k] - 0.5), xb = Math.floor(xs[k + 1] - 0.5);
              for (let x = xa; x <= xb; x++) this.put(x, y, color);
            }
          }
          return this;
        }
        tri(x0, y0, x1, y1, x2, y2, color) {
          return this.poly([[x0, y0], [x1, y1], [x2, y2]], color);
        }
        /**
         * Thick polyline with per-point width (branches, roots, vines, cables).
         * @param {Array<[number, number]>} points
         * @param {number | ((t: number) => number)} width  px, or function of t in 0..1 along the line
         * @param {number | ((t: number, x: number, y: number) => number)} color
         */
        strip(points, width, color) {
          const n = points.length;
          for (let i = 0; i + 1 < n; i++) {
            const t0 = i / (n - 1), t1 = (i + 1) / (n - 1);
            const w0 = typeof width === "function" ? width(t0) : width;
            const w1 = typeof width === "function" ? width(t1) : width;
            const c = typeof color === "function" ? color(t0, points[i][0], points[i][1]) : color;
            if (w0 <= 1.5 && w1 <= 1.5) this.line(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], c, 1);
            else this.capsule(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], w0 / 2, w1 / 2, c);
          }
          return this;
        }
        /**
         * Procedural fill: call fn(x,y) for each pixel of the rect; write the returned colour, skip on -1.
         * @param {(x: number, y: number) => number} fn
         */
        paintRect(x, y, w, h, fn) {
          const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0), x1 = Math.min(this.w, x + w | 0), y1 = Math.min(this.h, y + h | 0);
          for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
            const c = fn(i, j);
            if (c >= 0) this.put(i, j, c);
          }
          return this;
        }
        /**
         * Re-colour existing pixels in a rect: fn(x,y,currentHex) returns a new colour or -1 to keep.
         * Depth/occluder/normal are preserved. Use for texturing, staining, edge highlights.
         * @param {(x: number, y: number, c: number) => number} fn
         */
        recolorRect(x, y, w, h, fn) {
          const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0), x1 = Math.min(this.w, x + w | 0), y1 = Math.min(this.h, y + h | 0);
          const a = this.albedo, u = this.aux, W3 = this.w;
          for (let j = y0; j < y1; j++) {
            for (let i = x0; i < x1; i++) {
              const k = (j * W3 + i) * 4;
              if (u[k] === 0) continue;
              const c = fn(i, j, a[k] << 16 | a[k + 1] << 8 | a[k + 2]);
              if (c >= 0) {
                a[k] = c >> 16 & 255;
                a[k + 1] = c >> 8 & 255;
                a[k + 2] = c & 255;
              }
            }
          }
          return this;
        }
        /**
         * Derive 2D normals for pixels near silhouette/depth edges inside a rect: each set pixel gets a
         * normal pointing toward nearby empty (or clearly farther) pixels within `radius`; interior
         * pixels keep a flat normal. Gives terrain and props a lit bevel/rim.
         */
        computeNormals(x, y, w, h, radius = 2, depthGap = 10) {
          const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0), x1 = Math.min(this.w, x + w | 0), y1 = Math.min(this.h, y + h | 0);
          const u = this.aux, W3 = this.w, H2 = this.h;
          for (let j = y0; j < y1; j++) {
            for (let i = x0; i < x1; i++) {
              const k = (j * W3 + i) * 4;
              const z = u[k];
              if (z === 0) continue;
              let sx = 0, sy = 0;
              for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                  if (dx === 0 && dy === 0) continue;
                  const xx = i + dx, yy = j + dy;
                  let open2 = true;
                  if (xx >= 0 && yy >= 0 && xx < W3 && yy < H2) {
                    const nz = u[(yy * W3 + xx) * 4];
                    open2 = nz === 0 || nz > z + depthGap;
                  }
                  if (open2) {
                    const inv = 1 / Math.hypot(dx, dy);
                    sx += dx * inv * inv;
                    sy += dy * inv * inv;
                  }
                }
              }
              const len = Math.hypot(sx, sy);
              if (len > 1e-4) {
                const s = Math.min(1, len / radius) / len;
                u[k + 2] = Math.round(sx * s * 127 + 128);
                u[k + 3] = Math.round(sy * s * 127 + 128);
              }
            }
          }
          return this;
        }
        /**
         * Copy another PixelBuf onto this one at (dx,dy) using the SOURCE pixels' own z/occ/emis/normal
         * (z-tested against the destination). Options: flipX, zShift (bytes added to source z).
         * @param {PixelBuf} src
         * @param {{ flipX?: boolean, zShift?: number }} [o]
         */
        blit(src, dx, dy, o = {}) {
          BLIT_OPTIONS(o);
          const flip = !!o.flipX, zs = o.zShift | 0;
          const sm = src.mat, dm = sm ? this.needMat() : this.mat;
          for (let y = 0; y < src.h; y++) {
            const ty = y + dy;
            if (ty < 0 || ty >= this.h) continue;
            for (let x = 0; x < src.w; x++) {
              const tx = (flip ? src.w - 1 - x : x) + dx;
              if (tx < 0 || tx >= this.w) continue;
              const si = (y * src.w + x) * 4;
              const sz = src.aux[si];
              if (sz === 0) continue;
              const z = Math.max(1, Math.min(255, sz + zs));
              const di = (ty * this.w + tx) * 4;
              const dz = this.aux[di];
              if (dz !== 0 && dz < z) continue;
              this.albedo[di] = src.albedo[si];
              this.albedo[di + 1] = src.albedo[si + 1];
              this.albedo[di + 2] = src.albedo[si + 2];
              this.albedo[di + 3] = src.albedo[si + 3];
              this.aux[di] = z;
              this.aux[di + 1] = src.aux[si + 1];
              this.aux[di + 2] = flip ? 256 - src.aux[si + 2] : src.aux[si + 2];
              this.aux[di + 3] = src.aux[si + 3];
              if (dm) {
                dm[di >> 1] = sm ? sm[si >> 1] : 0;
                dm[(di >> 1) + 1] = sm ? sm[(si >> 1) + 1] : 0;
              }
            }
          }
          return this;
        }
        /**
         * Package as a BakedLayer for the renderer.
         * @returns {BakedLayer}
         */
        toLayer(name, z, parallax = [1, 1], x = 0, y = 0) {
          const L = { name, z, parallax: (
            /** @type {[number, number]} */
            parallax
          ), x, y, width: this.w, height: this.h, albedo: this.albedo, aux: this.aux };
          if (this.mat) L.mat = this.mat;
          else {
            let own = null;
            Object.defineProperty(L, "mat", { get: () => own ?? this.mat ?? void 0, set: (v) => {
              own = v;
            }, enumerable: false, configurable: true });
          }
          return L;
        }
      };
    }
  });

  // engine/gfx/shaders/extract.glsl.js
  var EXTRACT_FS, LIGHT_FS;
  var init_extract_glsl = __esm({
    "engine/gfx/shaders/extract.glsl.js"() {
      init_common_glsl();
      EXTRACT_FS = /* glsl */
      `${HEADER}
${SRGB}
${DEPTH2}
uniform sampler2D u_albedo;
uniform sampler2D u_aux;
uniform vec2 u_gain;     // x = emissive gain on the play plane, y = gain of background emitters
out vec4 o;
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec4 alb = texelFetch(u_albedo, px, 0);
  vec4 aux = texelFetch(u_aux, px, 0);
  float zb = floor(aux.r * 255.0 + 0.5);
  float z = zb / 255.0;
  if (zb < 0.5 || zb > 254.5 || z < PLAY_Z_MIN) { o = vec4(0.0); return; }   // empty, sky, framing foreground
  // play range [FRONT-0.05, WALL]: full gain; behind it the gain falls to bgGain within 0.06 z
  float back = smoothstep(PLAY_Z_MAX + 0.005, PLAY_Z_MAX + 0.06, z);
  float emis = aux.g * 4.0;                                   // 255 → 4× albedo radiance
  float ob = floor(alb.a * 255.0 + 0.5);
  bool own = ob > 0.5 && ob < 15.5;                           // batch.js emisGI: its own light level, no occlusion
  if (own) emis = emis > 0.0 ? (ob - 1.0) * (4.0 / 14.0) : 0.0;
  vec3 rad = srgbToLinear(alb.rgb) * (emis * mix(u_gain.x, u_gain.y, back));
  float occ = z <= PLAY_Z_MAX + 0.02 ? (own ? 0.0 : alb.a) : (emis > 0.0 ? -1.0 : 0.0);
  o = vec4(rad, occ);
}
`;
      LIGHT_FS = /* glsl */
      `${HEADER}
flat in vec4 v_light;
flat in vec3 v_rad;
flat in vec2 v_half;
out vec4 o;
void main() {
  vec2 q = gl_FragCoord.xy - v_light.xy;
  float hh = dot(v_half, v_half);
  if (hh > 0.0) q -= v_half * clamp(dot(q, v_half) / hh, -1.0, 1.0);   // to the nearest point of the segment
  float r2 = dot(q, q) / (v_light.z * v_light.z);
  if (r2 > 1.0) discard;
  // soft: radiance (1 − ρ²)² × 3 (the same flux as the flat disc): no rim where the fluence would step
  float w = v_light.w > 0.5 ? 3.0 * (1.0 - r2) * (1.0 - r2) : 1.0;
  o = vec4(v_rad * w, 0.0);
}
`;
    }
  });

  // engine/gfx/passes/extract.js
  var SPREAD;
  var init_extract = __esm({
    "engine/gfx/passes/extract.js"() {
      init_gl();
      init_extract_glsl();
      SPREAD = new Float64Array(2);
    }
  });

  // engine/gfx/shaders/composite.glsl.js
  var MAX_POINTS, MAX_AREAS, TUBE_TAPS, f3, vec2, MASK_MAX, PANE_CRISP, PANE_TAP, PANE_FULL, PANE_HALF, LAMPS, COMPOSITE_FS, LAMP_MAP_FS;
  var init_composite_glsl = __esm({
    "engine/gfx/shaders/composite.glsl.js"() {
      init_common_glsl();
      init_material();
      init_air();
      MAX_POINTS = 16;
      MAX_AREAS = 8;
      TUBE_TAPS = 9;
      f3 = (n) => n.toFixed(3);
      vec2 = (v) => `vec2(${v.map(f3).join(", ")})`;
      MASK_MAX = 64;
      PANE_CRISP = 0.75;
      PANE_TAP = 0.67;
      PANE_FULL = 0.72;
      PANE_HALF = 0.28;
      LAMPS = /* glsl */
      `
#define MAX_POINTS ${MAX_POINTS}
#define PT_TAPS 72
uniform sampler2D u_scene;  // a = play-plane occluder (point-light visibility)
uniform sampler2D u_aux;    // r = depth byte (0 = empty): of the frame, or of the one layer of LAMP_MAP_FS
uniform vec4 u_misc;        // x = share of the shaft haze added over SKY px (env.shafts.sky), y = lights.penumbra, z = share of the shafts
                            // and area glow that lands on a px in full baked key shade (sun.farShadowAir; 1 = all), w = share of the
                            // haze taken off such a px (fog.keepShade; 0 = none)
uniform int u_ptCount;
uniform vec4 u_ptPos[MAX_POINTS];    // xy = buffer px, z = falloff length (px; < 0: a soft light, no core), w = cutoff (px)
uniform vec4 u_ptCol[MAX_POINTS];    // rgb = colour × intensity (× lights.tint), a = kind: 1 point, 1e-3 glow, 2 spot, 3 tube, 4 pane, < 0 spark, 0 pool
uniform vec4 u_ptExt[MAX_POINTS];    // x = aspect (pool height / width), of a spot the px from its glass back to the tip of its cone (0 = it
                                     // starts at a point), y = scatter + 2 × front, or −1 − that for a soft light (flat-topped bell, no
                                     // core), z = depth range (near byte × 256 + far byte, 0 = all), w = a spot's cookie and rim (composite.js)
uniform vec4 u_ptShape[MAX_POINTS];  // spot: axis x, y, cos(half angle), cookie width and phase; tube: half segment x, y, 1 / tubeSpan;
                                     // else, on a floor: x = its bounce (share of its colour × px), y = px round it that are level.
                                     // A PANE: Pos = the corner x, y of its picture, blur there, more blur across; Ext = more blur up, ±(the row
                                     // it ends at + 8192), depth range + 65536 × (way to the light in 1 / 256 turns), its band (−1: all open);
                                     // Shape = px → its place across (xy) and up (zw) the picture
uniform vec3 u_ptT;         // falloff thresholds on u, descending
uniform vec3 u_ptV;         // value of each step × lights.k
uniform vec4 u_ptOpt;       // x shadowMin (least share passing other solids), y soakOwn px, z soakOther px, w free px
uniform vec2 u_ptN;         // x normal strength, y march stride px
uniform vec4 u_floor;       // env.lights.floor: x = depth byte of the floor (0 = off), y = px down the picture per px of floor,
                            // zw = u_plan texel of buffer px (0, 0)
uniform sampler2D u_plan;   // the scene's caster mask (sun.js casterMap; RG8): g = what stands on the floor there
uniform sampler2D u_masks;  // the callers' cookie bitmaps in view, RG8, a band of MASK_MAX + 1 rows each (composite.js maskBand)
uniform vec3 u_ptNear;      // extra tint of the surface term inside the first step (gone halfway to the second)
uniform vec4 u_ptQ;         // x levels (0 smooth, < 0 three hard steps), y fade end (fraction of the last threshold),
                            // z spark light on its carrier's pixels (0..1), w unused
uniform vec4 u_scat;        // the air's share of lights with scatter: x = gain, y = flat levels (0 = smooth, −1 = the steps of gfx/air.js), z = px of
                            // ordered seam between two of them, w = depth byte beyond which a px shows it
uniform vec4 u_ptAir[MAX_POINTS];    // a lamp's two tones in the air (gfx/air.js airTones): Oklab a, b of its body, a, b of its core …
uniform vec4 u_ptAir2[MAX_POINTS];   // … how much of a hue it has, its lightness at full strength, how strong the air shows it (airStrength), airPower of that
uniform vec4 u_airK;        // what floats in the air: xy = 1 / px of a clump across and down, z = px it goes to the right per px down, w = px by which it moves an edge
uniform vec4 u_airH;        // x = 1 / reach of a glow (share of the radius), zw = Oklab a, b of the air's own hue (0: none)
uniform vec4 u_ptDith;      // x = width of the world-anchored dither on a point light's smooth falloff (share of the value; 0 = off),
                            // y = flat levels of the spark's falloff (0 = smooth), z = dither between those levels
                            // (share of a level), w = how far faint lit air takes the hue of what stands behind it (lights.scatter.hue)
uniform vec4 u_ptW;         // x = wobble of a point light's falloff (share of the value), y = wobble of the spark's,
                            // z = normal strength of pools (< 0: the point lights'), w = 1 / cell size of the wobble noise (px)
uniform vec4 u_poolQ;       // pools of plain lights: x = flat levels (0 = smooth), y = dither between levels, z = wobble, w unused
vec3 g_air = vec3(0.0);     // what the air in front of this px scatters of the lamps, where that is only added (lights.scatter.levels 0 … n) …
vec2 g_airT = vec2(0.0);    // … and in steps, of the lamp whose step the px has: x = strength × light there, y = its weight (0: none)
vec4 g_airC = vec4(0.0);    // that tone: Oklab a, b, how much of a hue, the lamp's lightness
float g_airS = 0.0;         // the strength of that step, 0 … 1, + 1 in the lamp's brighter tone
float g_grain = 0.0;        // noise of what floats in the air at this px, −0.5 … 0.5
float g_order = 0.5;        // the px's place in the ordered pattern of the lit air
float g_across = 0.0;       // where in a spot's cone the px is: 0 its axis … 1 its side
float g_gloss = 0.0;        // gloss of this px's material (the lamps add their highlight to g_spec)
float g_thin = 0.0;         // transl of this px's material: that share of what a lamp sheds on its far side comes through
vec3 g_spec = vec3(0.0);
vec3 g_edge = vec3(0.0);    // light of lamps that stand behind this px, where it is an edge of its body (backLit)
vec3 g_bounce = vec3(0.0);  // on a floor seen from above: the lamps' bounce (extract.js ownBounce)
// two flat levels of a highlight: the cosine between the px's normal and the half vector of view and light
float glossLevel(vec2 n, vec3 toL) {
  float sp = dot(vec3(n, sqrt(max(1.0 - dot(n, n), 0.0))), normalize(normalize(toL) + vec3(0.0, 0.0, 1.0)));
  return sp >= 0.985 ? 1.0 : sp >= 0.94 ? 0.5 : 0.0;
}
float g_poolK = 1.0;        // pools (lights with u_ptCol.a == 0) × the darkness of the receiving pixel (darkness map)
float g_dith = 0.5;         // world-anchored Bayer threshold of this pixel (falloff dither)
float g_wob = 0.0;          // world-anchored low-frequency noise of this pixel, −0.5 … 0.5 (irregular falloff contours)
vec2 g_mid = vec2(0.0);     // px from the middle of the round mark this px is of (batch.glsl.js): how far a lamp is, is asked there
float vnoise1(float x) {
  float i = floor(x), u = x - i; u = u * u * (3.0 - 2.0 * u);
  return mix(hash21(ivec2(int(i), 77)), hash21(ivec2(int(i) + 1, 77)), u);
}

// What stands at buffer px q. On a floor (u_floor) the scene's own footprints count too where a figure drawn in front of
// them, or the end of the view, hides them from the frame.
float standsAt(ivec2 q, ivec2 hi) {
  float c = texelFetch(u_scene, clamp(q, ivec2(0), hi), 0).a;
  if (u_floor.x > 0.5) {
    ivec2 m = q + ivec2(u_floor.zw);
    if (all(greaterThanEqual(m, ivec2(0))) && all(lessThan(m, textureSize(u_plan, 0)))) c = max(c, texelFetch(u_plan, m, 0).g);
  }
  return c;
}

// On a floor: how high over it the light's ray runs at this px, and how far it climbs to the lamp. A footprint of byte
// 128 + h stands h px high, and a ray above it goes on. Under 0, and for byte 255, a footprint has no end
vec2 g_ray = vec2(-1.0, 0.0);

// Transmittance of the play-plane solids between this pixel and a light (see the header).
float pointVis(vec2 p, vec2 lp, float dist, bool solid) {
  float n = clamp(ceil(dist / u_ptN.y), 1.0, float(PT_TAPS));
  vec2 dv = (lp - p) / n;
  float s = dist / n, own = 0.0, other = 0.0;
  bool inOwn = solid;
  ivec2 hi = textureSize(u_scene, 0) - 1;
  for (int i = 0; i < PT_TAPS; i++) {
    if (float(i) >= n - 0.5) break;
    float c = standsAt(ivec2(p + dv * (float(i) + 0.75)), hi);
    if (g_ray.x >= 0.0 && c < 0.998 && floor(c * 255.0 + 0.5) - 128.0 <= g_ray.x + g_ray.y * (float(i) + 0.75) / n) c = 0.0;
    if (inOwn) { if (c >= 0.5) own += s; else inOwn = false; }
    else if (c >= 0.5) { other += s; if (other > u_ptOpt.w + 4.0 * u_ptOpt.z) { other = 1.0e6; break; } }
  }
  if (u_floor.x > 0.5) own = max(own - 3.0, 0.0);           // (the foot of a face lies on the stepped rim of its own footprint)
  return exp(-own / u_ptOpt.y) * max(exp(-max(other - u_ptOpt.w, 0.0) / u_ptOpt.z), u_ptOpt.x);
}

// A CALLER'S COOKIE (kind 6), 1, 0.5 or 0 at a px ac across and al along the beam. Its band: the first row holds the size
// in chars and where the rows begin and end (px × 8, low byte first; end 0 = where the light ends), the rows below it the
// bitmap, r = what a char lets through, g = the most any char of its column does: a ray in the air crosses all rows, so
// that is what the air there shows (ray), before the rows and behind them too
float maskLevel(int pk, int q, float A, float ac, float al, float dist, float reach, out float ray) {
  int b = ((pk >> 9) & 255) * ${MASK_MAX + 1};
  ivec2 size = ivec2(texelFetch(u_masks, ivec2(0, b), 0).rg * 255.0 + 0.5);
  float from = dot(texelFetch(u_masks, ivec2(1, b), 0).rg, vec2(31.875, 8160.0));
  float to = dot(texelFetch(u_masks, ivec2(2, b), 0).rg, vec2(31.875, 8160.0));
  if (to <= 0.0) to = reach;
  float N = float((pk >> 3) & 63), y = ((A > 1.5707963 ? dist : al) - from) / (to - from);
  bool rows = y >= 0.0 && y < 1.0;
  // the first char on the left of a beam that points down (the rim, just past the cone, takes its outermost char)
  float x = fract(clamp(0.5 - 0.5 * atan(ac, al) / A, 0.0, 0.99999) * N - float(q & 4095) / 4096.0);
  ivec2 c = min(ivec2(vec2(x, clamp(y, 0.0, 1.0)) * vec2(size)), size - 1);
  // a char under a px wide or high: the mean of the whole, in half steps
  float w = float(q >> 12) / 255.0, mean = w > 0.75 ? 1.0 : w > 0.2 ? 0.5 : 0.0, wide = 2.0 * A * dist / (N * float(size.x));
  ray = wide < 1.0 ? mean : floor(texelFetch(u_masks, ivec2(c.x, b + 1), 0).g * 2.0 + 0.5) * 0.5;
  if (!rows) return 0.0;
  return min(wide, (to - from) / float(size.y)) < 1.0 ? mean : floor(texelFetch(u_masks, ivec2(c.x, b + 1 + c.y), 0).r * 2.0 + 0.5) * 0.5;
}

// PANE: what of the opening's picture lies on a px: 1, 0.5 or 0. q: how far it lies across and up the picture, 0 … 1 inside, inv: a px of the
// screen → that, blur: px its edges are soft there, band: the picture's in u_masks (−1: all of it is open). A picture finer than the px is averaged
float paneLevel(int band, vec2 q, vec4 inv, float blur) {
  int b = band * ${MASK_MAX + 1};
  vec2 size = band < 0 ? vec2(1.0) : texelFetch(u_masks, ivec2(0, b), 0).rg * 255.0;
  vec2 px = abs(inv.xz) + abs(inv.yw);
  float w = ${PANE_TAP.toFixed(2)} * (blur >= ${PANE_CRISP.toFixed(2)} ? blur : any(greaterThan(px * size, vec2(1.0))) ? 0.5 : 0.0);
  if (any(lessThan(q, -w * px)) || any(greaterThan(q, 1.0 + w * px))) return 0.0;
  float s = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 t = q + w * (float(i) * inv.xz + float(j) * inv.yw);
    if (any(lessThan(t, vec2(0.0))) || any(greaterThanEqual(t, vec2(1.0)))) continue;
    s += band < 0 ? 1.0 : texelFetch(u_masks, ivec2(int(t.x * size.x), b + 1 + int(min((1.0 - t.y) * size.y, size.y - 0.5))), 0).r;
  }
  return s > ${(9 * PANE_FULL).toFixed(2)} ? 1.0 : s > ${(9 * PANE_HALF).toFixed(2)} ? 0.5 : 0.0;
}

// SPOT: what the cone and its cookie let through at v = px − lamp (dist = |v|): 1, 0.5 or 0. pkf, sh: as composite.js
// packs them (cookie kind | count << 3 | seed << 9 | rim × 2 << 17; axis, cos of the half angle, width and phase).
// reach = lp.w, where the light ends. air: the same for the light in the air there, where only a cookie's columns show,
// as rays from the lamp; what it has across them (a lattice's rows, rings) falls on a surface and nowhere else.
float spotLevel(float pkf, vec4 sh, vec2 v, float dist, float reach, out float air) {
  int pk = int(pkf + 0.5), kind = pk & 7;
  float al = dot(v, sh.xy), ac = sh.x * v.y - sh.y * v.x;    // px along the axis and across it
  float sa = sqrt(max(1.0 - sh.z * sh.z, 0.0));
  float e = sa * al - sh.z * abs(ac), hw = float(pk >> 17) * 0.25;   // px inside the cone's edge; half the rim
  if (sh.z > 0.0) hw = min(hw, 0.25 * dist * sa);            // (near the lamp a thin beam is not all rim)
  air = 0.0;
  g_across = clamp(1.0 - e / max(dist * sa, 1.0), 0.0, 1.0);
  // in steps the side of the beam is broken by what floats there, near the lamp by less than its own width
  bool steps = u_scat.y < -0.5;
  float torn = steps ? min(2.0 * u_airK.w, 0.6 * dist * sa) * g_grain + (g_order - 0.5) * min(u_scat.z, 0.5 * dist * sa) : 0.0;
  if (e < -hw && e + torn < 0.0) return 0.0;
  float lv = e < -hw ? 0.0 : e < hw ? 0.5 : 1.0, la = steps ? step(0.0, e + torn) : u_scat.y < 0.5 && hw > 0.0 ? smoothstep(-hw, hw, e) : lv;   // (smooth air: a smooth rim)
  air = la;
  if (kind == 0) return lv;
  if (kind == 6) { float ray, m = maskLevel(pk, int(sh.w + 0.5), atan(sa, sh.z), ac, al, dist, reach, ray); air = la * ray; return lv * m; }
  int q = int(sh.w + 0.5);
  float N = float((pk >> 3) & 63), w = float(q >> 12) / 255.0, ph = float(q & 4095) / 4096.0, hf = 0.5 * w;
  if (w < 0.002) { air = 0.0; return 0.0; }
  if (w > 0.998) return lv;
  // cell = px of one cell of the pattern here. Where a part of it is under a px (a leaf: a cell under 5 px), close to the
  // lamp, there is no pattern, only the light the cells let through on average, in half steps
  float A = atan(sa, sh.z), cell = kind == 3 ? reach / N : 2.0 * A * dist / N;
  if (cell * min(w, 1.0 - w) < 1.0 || (kind == 4 && cell < 5.0)) { float m = w > 0.75 ? 1.0 : 0.5; air = la * m; return lv * m; }
  if (kind == 3) return abs(fract(dist / cell - ph) - 0.5) < hf ? lv : 0.0;   // rings round the lamp, N in its reach
  float x = (atan(ac, al) / A * 0.5 + 0.5) * N;              // 0 … N across the beam, by angle: a cell's edge is a ray
  float col = abs(fract(x + ph) - 0.5);                      // from the middle of a column of the pattern
  // (a grille's two rows show both their columns; leaves let rays of uneven width through)
  bool ray = kind == 4 ? vnoise1(x * 1.7 + float((pk >> 9) & 255) * 3.1 + 0.4 * sin(6.2831853 * ph)) < 0.5 + (w - 0.5) * 0.65
           : (kind == 5 ? min(col, 0.5 - col) : col) < hf;
  air = ray ? la : 0.0;
  if (kind == 1) return ray ? lv : 0.0;                                // bars: blinds, slats
  // rows across the beam grow with the distance as its width does: a cell stays square (a slot: three times as long)
  float y = log(max(al, 0.25 * dist)) / log(1.0 + 2.0 * A / N * (kind == 5 ? 3.0 : 1.0));
  if (kind == 2) return max(col, abs(fract(y) - 0.5)) < hf ? lv : 0.0;   // grid: a lattice
  if (kind == 5) {                                           // slots: a grille, every other row half a cell over
    float r = floor(y);
    return abs(fract(x + ph + 0.5 * mod(r, 2.0)) - 0.5) < hf && abs(y - r - 0.5) < 0.38 ? lv : 0.0;
  }
  // leaves: in each cell a pointed leaf |v| < .42 (1 − u²) at a turn of its own, rocking with phase (one phase = one
  // sway); what is between them is lit. k = their size for a lit share of w (as far down as .2), m = px from the nearest
  float s = sqrt(-log(w)), k = min(s * (1.04 - 0.155 * s), 1.05), m = 9.0;
  ivec2 c0 = ivec2(floor(vec2(x, y)));
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    ivec2 c = c0 + ivec2(i, j);
    float h = hash21(c + ivec2(((pk >> 9) & 255) * 131, 0)), h2 = fract(h * 57.31);
    float t = fract(h * 113.17) * 6.2831853 + 0.5 * sin(6.2831853 * (ph + h2)), sz = k * (0.75 + 0.35 * h);
    vec2 r = vec2(x, y) - (vec2(c) + 0.5 + (vec2(h, h2) - 0.5) * 0.7), a = vec2(cos(t), sin(t));
    float u = dot(r, a) / sz;
    if (abs(u) < 1.0) m = min(m, abs(r.y * a.x - r.x * a.y) - 0.42 * sz * (1.0 - u * u));
  }
  m *= cell;
  return m > 1.0 ? lv : m > -1.0 ? 0.5 * lv : 0.0;
}

// SCATTER: the light of a lamp that the air in front of a px sends to the eye, whatever the px's albedo. a = its strength here,
// 0 … 1, falloff × the solids between: resolved to the steps of gfx/air.js, or (levels n) to n even tones that are added, so a
// beam and the wedges cut into it are flat areas with an ordered seam of world px between them.
// Smooth (levels 0) it has no last tone to end in, so it dies away to nothing at the light's reach (lp.w).
float airFall(float d, vec4 lp) {
  float a = exp(-d / lp.z);
  if (abs(u_scat.y) > 0.5) return a;
  float z = exp(-lp.w / lp.z);
  return max(a - z, 0.0) / (1.0 - z);
}
float airGrain(vec2 w) {
  if (u_airK.w <= 0.0) return 0.0;
  vec2 q = vec2(w.x - u_airK.z * w.y, w.y) * u_airK.xy;
  return 0.6 * vnoise(q) + 0.4 * vnoise(q * 2.3 + 17.7) - 0.5;
}
const vec2 AIR_BEAM = ${vec2(AIR_STEPS.beam)}, AIR_HALO = ${vec2(AIR_STEPS.halo)};
void scatterAir(int i, vec3 rgb, float a, float kind) {
  float n = u_scat.y, f = u_ptPos[i].z;
  if (n > -0.5) { g_air += rgb * (n < 0.5 ? a * (1.0 + g_wob * u_ptW.x) : clamp(floor(a * n + 0.5 + (g_dith - 0.5) * min(n * a * u_scat.z / f, 1.0)), 0.0, n) / n); return; }
  bool beam = kind > 1.5 && kind < 2.5;
  float r = beam ? 1.0 : u_airH.x;
  f /= r; a = pow(a, r);                                     // (px over which it falls to 1 / e: a halo ends sooner than the light on surfaces)
  vec4 B = u_ptAir2[i];
  // light one sees through: outward the same light in fainter steps, of a beam a heart in a fainter mantle, with straight sides. What floats there and an
  // ordered seam move the borders between them. Where lamps meet each px belongs to the stronger one
  float push = 1.0 + (2.0 * g_grain * min(u_airK.w, 0.5 * f) + (g_order - 0.5) * min(u_scat.z, f)) / f, at = a * B.w * push;
  vec2 run = beam ? AIR_BEAM : AIR_HALO;
  float m = beam ? ${f3(AIR_STEPS.steps[1])} : ${f3(AIR_STEPS.steps[0])};
  bool heart = !beam || g_across < ${f3(AIR_STEPS.heart)} * push, core = heart && at > ${f3(AIR_STEPS.core)};
  float s = floor(min(1.0, (at - run.x) / (run.y - run.x)) * m + 0.5) / m * (heart ? 1.0 : ${f3(AIR_STEPS.mantle)}), v = a * B.z * s;
  if (s <= 0.0 || v <= g_airT.y) return;
  g_airT = vec2(a * B.z, v);
  g_airC = vec4(core ? u_ptAir[i].zw : u_ptAir[i].xy, B.xy);
  g_airS = s + (core ? 1.0 : 0.0);
}

// Falloff: u = e^(−d/falloff)·vis·N → value (see the header).
float pointValue(float u) {
  if (u_ptQ.x < -0.5) return u >= u_ptT.x ? u_ptV.x : u >= u_ptT.y ? u_ptV.y : u >= u_ptT.z ? u_ptV.z : 0.0;
  float end = u_ptT.z * u_ptQ.y;
  float v = u >= u_ptT.x ? u_ptV.x
          : u >= u_ptT.y ? mix(u_ptV.y, u_ptV.x, (u - u_ptT.y) / (u_ptT.x - u_ptT.y))
          : u >= u_ptT.z ? mix(u_ptV.z, u_ptV.y, (u - u_ptT.z) / (u_ptT.y - u_ptT.z))
          : u_ptV.z * clamp((u - end) / max(u_ptT.z - end, 1.0e-4), 0.0, 1.0);
  if (u_ptQ.x > 0.5) v = floor(v / u_ptV.x * u_ptQ.x + 0.5) * (u_ptV.x / u_ptQ.x);
  return v;
}

// TUBE: surface light at p of the segment lp.xy ± tb.xy, tb.z = 1 / tubeSpan (see the header). rgb = its colour × strength,
// sc = what the air scatters of it (that of its nearest point). front, open: as in pointLight.
// a px that stands BEFORE a lamp (nearer to the viewer than the lamp's own depth) has it at its back: none of its light on its face,
// some where its normal turns toward the lamp (to: unit vector), and some on the edge of its body (edgeTo): three px at most,
// where what comes next on the way to the lamp stands farther back. So a figure without normals has a lit outline too
float backLit(vec2 n, vec2 to) { return 1.5 * smoothstep(0.2, 0.75, dot(n, to)); }
float edgeTo(vec2 p, vec2 to, float zb) {
  ivec2 hi = textureSize(u_aux, 0) - 1;
  for (int k = 1; k <= 3; k++) {
    float q = floor(texelFetch(u_aux, clamp(ivec2(p + to * float(k)), ivec2(0), hi), 0).r * 255.0 + 0.5);
    if (q < 0.5 || q > zb + 3.0) return k == 1 ? 1.0 : k == 2 ? 0.7 : 0.35;
  }
  return 0.0;
}
// eb: how much of an edge the px is, −1 = it does not stand before the lamp
vec3 tubeLight(int id, vec2 p, vec2 n, bool solid, vec4 lp, vec3 rgb, vec3 tb, float uMin, float sc, float front, bool open, float eb) {
  float h = length(tb.xy);
  vec2 T = tb.xy / h, rel = p - lp.xy;
  float t0 = dot(rel, T), dp = length(rel - T * t0);          // px along the tube from its middle, px off its line
  float rr = min(lp.w, lp.z * log(1.0 / uMin));
  float near = length(vec2(dp, max(abs(t0) - h, 0.0)));
  if (near >= rr) return vec3(0.0);
  if (!open && near >= front) sc = 0.0;
  // the stretch of the tube in reach, a … a + w (centred on the px while it is inside: no beads along the tube)
  float half_ = sqrt(max(rr * rr - dp * dp, 0.0)), a = max(-h, t0 - half_), w = min(h, t0 + half_) - a;
  float nk = u_ptN.x, nr = max(0.5, min(nk, 0.75)), end = u_ptT.z * u_ptQ.y, s = 0.0, vs = 0.0, top = 0.0;
  bool bumpy = dot(n, n) > 0.001;
  for (int g = 0; g < 3; g++) {
    vec2 dg = T * (a + w * (float(g) + 0.5) / 3.0) - rel;    // to the middle of this third: its shadow ray
    float far = length(dg), run = far - front;
    float vis = front < 0.5 ? pointVis(p, p + dg, far, solid) : run > 0.0 ? pointVis(p, p + dg * (run / far), run, solid) : 1.0;
    vs += vis;
    if (vis <= 0.0) continue;
    for (int j = 0; j < ${TUBE_TAPS / 3}; j++) {
      vec2 dk = T * (a + w * (float(g * ${TUBE_TAPS / 3} + j) + 0.5) / ${TUBE_TAPS.toFixed(1)}) - rel;
      float r = length(dk), u = exp(-r / lp.z);
      if (g_thin > 0.0) u *= max(g_thin * (1.0 + nk * abs(dot(n, dk)) / max(r, 1.0)), eb > -0.5 ? max(backLit(n, dk / max(r, 1.0)), eb) : clamp(1.0 + nk * dot(n, dk) / max(r, 1.0), 1.0 - nr, 1.0 + nr));
      else if (eb > -0.5) u *= max(backLit(n, dk / max(r, 1.0)), eb);
      else if (bumpy && r > 1.0) u *= clamp(1.0 + nk * dot(n, dk / r), 1.0 - nr, 1.0 + nr);
      if (u < uMin) continue;
      u *= vis; top = max(top, u);
      s += u >= u_ptT.x ? u_ptV.x
         : u >= u_ptT.y ? mix(u_ptV.y, u_ptV.x, (u - u_ptT.y) / (u_ptT.x - u_ptT.y))
         : u >= u_ptT.z ? mix(u_ptV.z, u_ptV.y, (u - u_ptT.z) / (u_ptT.y - u_ptT.z))
         : u_ptV.z * clamp((u - end) / max(u_ptT.z - end, 1.0e-4), 0.0, 1.0);
    }
  }
  if (sc > 0.0) scatterAir(id, rgb * sc, airFall(near, lp) * vs / 3.0, 3.0);
  float v = s * w * tb.z * ${(1 / TUBE_TAPS).toFixed(9)};
  // flat levels (lights.levels) resolve the sum: per tap they would only blur
  if (u_ptQ.x > 0.5) v = floor(v / u_ptV.x * u_ptQ.x + 0.5) * (u_ptV.x / u_ptQ.x);
  else if (u_ptQ.x < -0.5) v = v >= 0.5 * (u_ptV.x + u_ptV.y) ? u_ptV.x : v >= 0.5 * (u_ptV.y + u_ptV.z) ? u_ptV.y : v >= 0.5 * u_ptV.z ? u_ptV.z : 0.0;
  v *= 1.0 + (g_dith - 0.5) * u_ptDith.x + g_wob * u_ptW.x;
  if (g_gloss > 0.0) g_spec += rgb * (vs / 3.0 * glossLevel(n, vec3(T * clamp(t0, -h, h) - rel, max(lp.z, 1.0))));
  return rgb * mix(vec3(1.0), u_ptNear, smoothstep(0.5 * (u_ptT.y + u_ptT.x), u_ptT.x, top)) * v;
}

// Surface light of all analytic lights (rgb). carrier: the pixel belongs to the HERO band (a spark barely lights the one
// who carries it). lit: the px takes surface light. air: 2 = beams may stand in front of it (they go to g_air), 1 = only where
// it is a lamp's own housing (front), 0 = none. A px behind the play plane has beams alone. The caller works both out once: do
// not test u_scat again in here (see rimPlane, issue #3).
vec3 pointLight(vec2 p, vec2 n, bool solid, bool carrier, float zb, bool lit, float air) {
  vec3 sum = vec3(0.0);
  // A FLOOR SEEN FROM ABOVE (env.lights.floor): a px stands rise px over the floor, one per depth byte it is nearer. It is
  // lit where its FOOT is: distance and shadow run along the floor from there to the lamp's foot (lp, which composite.js
  // has moved down by the lamp's lift ex.w), so a shadow lies on the ground and climbs a wall straight up
  bool onFloor = u_floor.x > 0.5;
  float rise = onFloor ? max(u_floor.x - zb, 0.0) : 0.0, flat_ = onFloor ? u_floor.y : 1.0, tall = onFloor ? inversesqrt(max(1.0 - flat_ * flat_, 0.04)) : 0.0;
  // (a face asks from 2.5 px in front of its foot: the rim of a slanted footprint goes in steps)
  vec2 ahead = onFloor ? vec2(n.x, n.y * flat_) * 2.5 : vec2(0.0);
  if (onFloor) { p.y += rise; p += ahead; solid = standsAt(ivec2(p), textureSize(u_scene, 0) - 1) >= 0.5; }
  // where the px looks, for the bounce: (0, 0) is up, but what stands on no footprint and gives no normal (a figure) shows its front
  vec3 look = rise > 1.5 && !solid && dot(n, n) < 0.001 ? vec3(0.0, 1.0, 0.0) : vec3(n, sqrt(max(1.0 - dot(n, n), 0.0)));
  float uMin = u_ptQ.x < -0.5 ? u_ptT.z : u_ptT.z * u_ptQ.y;
  bool open = air > 1.5 && !solid, stepped = air > 0.5 && u_scat.y < -0.5;
  float grain = g_grain, order = g_order;                    // what breaks the light in the air, at the px's place in the world
  for (int i = 0; i < MAX_POINTS; i++) {
    if (i >= u_ptCount) break;
    vec4 lp = u_ptPos[i], ex = u_ptExt[i], col = u_ptCol[i];
    bool lands = lit && ex.z > -0.5;                       // (land: false: a light for the air alone)
    float ez = ex.z > -0.5 ? ex.z : -1.0 - ex.z, za = floor(ez / 65536.0), zr = ez - za * 65536.0;
    if (zr > 0.5) { float zn = floor(zr / 256.0); if (zb < zn - 0.5 || zb > zr - zn * 256.0 + 0.5) continue; }   // on
    if (col.a > 3.5) {
      // light from afar: as strong all over what it falls on, no falloff, no march
      float end = abs(ex.y) - 8192.0;
      if (!lands || (ex.y > 0.5 && p.y < end) || (ex.y < -0.5 && p.y >= end)) continue;
      vec2 rel = p - g_mid - lp.xy, at = vec2(dot(rel, u_ptShape[i].xy), dot(rel, u_ptShape[i].zw)), to = vec2(cos(za * 0.02454369), sin(za * 0.02454369));
      float lv = paneLevel(int(floor(ex.w + 0.5)), at, u_ptShape[i], lp.z + lp.w * at.x + ex.x * at.y);
      if (lv <= 0.0) continue;
      if (g_gloss > 0.0) g_spec += col.rgb * (lv * glossLevel(n, vec3(to, 0.6)));
      if (dot(n, n) > 0.001) lv *= clamp(1.0 + u_ptN.x * dot(n, to), 0.5, 1.5);
      sum += col.rgb * (lv * u_ptV.x);                     // (as bright as a lamp of the same intensity at its core)
      continue;
    }
    bool before = zb < za - 0.5;                           // z: the px stands between the lamp and the viewer
    // FRONT: px round the lamp that are its own housing: its beam stands before them, and they stop none of its light
    float sf = ex.y < -0.5 ? -1.0 - ex.y : ex.y, front = floor(sf * 0.5);
    bool seen = open && (za < 0.5 || zb > za + 1.5);       // (a lamp with a depth of its own lights the air behind it)
    float sc = seen || (air > 0.5 && front > 0.5) ? (sf - 2.0 * front) * u_scat.x : 0.0;
    if (!lands && sc <= 0.0) continue;
    if (stepped && sc > 0.0) {
      g_grain = grain; g_order = order;
      if (front > 0.5) { vec2 at = floor(p - lp.xy); g_grain = airGrain(at); g_order = bayer4(ivec2(at)); }   // (a lamp on a body: it rides with it)
    }
    g_ray.x = -1.0;
    vec2 pm = before ? p : p - g_mid;                      // (what stands before the lamp is lit at its edges: px by px)
    vec2 d = lp.xy - pm, tip = -d, q = lp.xy;              // d: to where the light comes from · tip: from the tip of a spot's cone to the px
    if (col.a > 2.5) {
      vec2 hx = u_ptShape[i].xy, dn = d + hx * clamp(-dot(d, hx) / dot(hx, hx), -1.0, 1.0);     // to the tube's nearest point
      float eb = before ? edgeTo(p, dn / max(length(dn), 1.0), zb) : -1.0;
      vec3 spec = g_spec, tl = tubeLight(i, pm, n, solid, lp, col.rgb, u_ptShape[i].xyz, uMin, sc, front, seen, eb);
      if (lands) { sum += tl; if (eb > 0.0) g_edge += tl * eb; } else g_spec = spec;
      continue;
    }
    bool spot = col.a > 1.5;
    if (spot && ex.x > 0.0) {
      // WIDE: the tip lies ex.x px behind the glass, and the glass across the axis with the lamp's place in its middle. The light
      // of a px leaves it where the ray from the tip does; behind the glass there is none
      float al = dot(tip, u_ptShape[i].xy);
      if (al < 0.0) continue;
      tip += u_ptShape[i].xy * ex.x; d = -tip * (al / (al + ex.x)); q = pm + d;
    }
    float dist = length(d);
    if (!seen && dist >= front) sc = 0.0;
    float up = spot ? 0.0 : (ex.w - rise) * tall;          // on a floor: how far the lamp hangs over this px
    // distance in the pool's own shape (aspect = height / width); on a floor by its slant, and up to the lamp
    float de = length(vec3(d.x, d.y / ((spot ? 1.0 : ex.x) * flat_), up));
    if (de >= lp.w) continue;
    float ray = 1.0, cut = spot ? spotLevel(ex.w, u_ptShape[i], tip, length(tip), lp.w, ray) : 1.0;
    sc *= ray;
    if (sc <= 0.0 && (cut <= 0.0 || !lands)) continue;
    float u;
    if (ex.y < -0.5) {
      // soft: NO CORE — the light of a lamp that stands a little IN FRONT of the surface (height h): flat on top,
      // peaks at the SECOND step, a long gentle tail, u' = T.y · (1 + (s / h)²)^−1.5 with s = d / D, D = −ln(T.z) ·
      // falloff (where the plain falloff reaches the third step) and h chosen so u' = T.z at s = 1. The light's own
      // position is no brighter than the plateau round it: a light can stand ON a wall or land on a floor
      float s = de / (-log(u_ptT.z) * lp.z);
      float h2 = 1.0 / (pow(u_ptT.z / u_ptT.y, -2.0 / 3.0) - 1.0);
      u = u_ptT.y * pow(1.0 + s * s / h2, -1.5);
    } else u = exp(-de / lp.z);
    if (u < uMin && sc <= 0.0) continue;
    // form: point lights and sparks with lights.normal; pools with their own strength (rims that face the light are lit)
    float nk = col.a == 0.0 && u_ptW.z >= 0.0 ? u_ptW.z : u_ptN.x;
    float nr = max(0.5, min(nk, 0.75));
    // on a floor n is the way a face looks along the floor (0, 0 = up): a face that looks up as well turns from a lamp under it
    vec3 dn = vec3(d.x, d.y / flat_, min(up, 0.0));
    float nn = 1.0;
    if (dot(n, n) > 0.001 && dist > 1.0) {
      float sky = sqrt(max(1.0 - dot(n, n), 0.0)), facing = (dot(n, dn.xy) + sky * dn.z) / length(dn);
      nn = clamp(1.0 + nk * facing, 1.0 - nr, 1.0 + nr);
      if (dn.z < 0.0) nn *= mix(1.0, smoothstep(0.0, 0.6, facing), sky);     // (a pitched roof over a lantern)
    }
    float eb = 0.0;
    if (before) { vec2 to = d / max(dist, 1.0); eb = edgeTo(p, to, zb); nn = max(backLit(n, to), eb); }
    if (g_thin > 0.0) nn = max(nn, g_thin * (before ? 1.5 : dist > 1.0 ? 1.0 + nk * abs(dot(n, d)) / dist : 1.0));
    u *= nn;
    // on a floor the bounce of a lamp goes where its light goes: smooth, out to the lamp's reach, none on a side turned away
    float bo = onFloor && lands && col.a < 1.5 ? u_ptShape[i].x : 0.0;
    if (bo > 0.0) {
      vec3 to = vec3(d.x + ahead.x, (d.y + ahead.y) / flat_, up);
      float w = 1.0 - de * de / (lp.w * lp.w);
      bo *= w * w / max(de, u_ptShape[i].y) * smoothstep(-0.35, 0.0, dot(look, to) / max(length(to), 1.0));
    }
    if (u < uMin && sc <= 0.0 && bo < 0.002) continue;
    // (a face turned from the lamp has its own body in the way, however low that is)
    if (onFloor && col.a < 1.5 && dot(n, dn.xy) + sqrt(max(1.0 - dot(n, n), 0.0)) * up > 0.0) g_ray = vec2(rise, ex.w - rise);
    vec2 dq = d;                                           // the march: to the light, or as far as its housing
    float run = dist;
    if (front > 0.5) { run -= front; dq *= max(run, 0.0) / dist; q = pm + dq; }
    float vis = run > 0.0 ? pointVis(p, q, run, solid) : 1.0;
    if (u_misc.y > 0.0 && col.a > 0.0 && run > 0.0) {
      // penumbra: two more rays to the light's edges (± penumbra × distance, across the ray): the shadow of a solid
      // gets a half-tone band that widens with its distance from the receiver instead of a stepped hard wedge
      vec2 pr = vec2(-dq.y, dq.x) * u_misc.y;
      vis = (vis + pointVis(p, q + pr, length(dq + pr), solid) + pointVis(p, q - pr, length(dq - pr), solid)) * (1.0 / 3.0);
    }
    if (bo > 0.0) g_bounce += col.rgb * (bo * vis);
    // (a px in the air has no body of its own: what the march let through is what the air in front of it gets)
    if (sc > 0.0) { scatterAir(i, col.rgb * sc, airFall(de, lp) * vis, col.a); if (!lands || u < uMin || cut <= 0.0) continue; }
    if (u < uMin) continue;                                // (it came this far for its bounce)
    u *= vis;
    // gloss: the lamp's own colour where the surface mirrors it toward the viewer (never a spark on its carrier)
    if (g_gloss > 0.0 && !before && !(col.a < 0.0 && carrier)) g_spec += col.rgb * (vis * cut * glossLevel(n, vec3(d, max(abs(lp.z), 1.0))) * (col.a == 0.0 ? g_poolK : 1.0));
    float v = pointValue(u);
    if (col.a < 0.0 && carrier) v *= u_ptQ.z;
    if (col.a > 0.0) {
      // a point light: the smooth falloff is dithered in WORLD space — where the palette would draw a closed contour
      // arc on a bare surface it draws an ordered-dither seam that stays on the surface — and bent by the wobble
      v *= 1.0 + (g_dith - 0.5) * u_ptDith.x + g_wob * u_ptW.x;
    } else {
      // a spark MOVES: flat levels, so the moving pool changes pixels at two or three ring edges instead of along every
      // palette contour; the edges are bent by the world-fixed wobble and carry a narrow ordered seam. Pools of plain
      // lights STAND: their own levels / dither / wobble (lights.pool.*; levels 0 = smooth, the palette resolves the
      // falloff per material).
      bool pl = col.a == 0.0;
      float lvN = pl ? u_poolQ.x : u_ptDith.y;
      v *= 1.0 + g_wob * (pl ? u_poolQ.z : u_ptW.y);
      if (lvN > 0.5) v = floor(v / u_ptV.x * lvN + 0.5 + (g_dith - 0.5) * (pl ? u_poolQ.y : u_ptDith.z)) * (u_ptV.x / lvN);
      if (pl) v *= g_poolK;
    }
    if (cut < 1.0) v *= cut;
    // optional extra tint next to the light (lights.tintNear), plain light colour further out
    sum += col.rgb * mix(vec3(1.0), u_ptNear, smoothstep(0.5 * (u_ptT.y + u_ptT.x), u_ptT.x, u)) * v;
    if (eb > 0.0) g_edge += col.rgb * (v * eb);
  }
  return sum;
}
`;
      COMPOSITE_FS = /* glsl */
      `${HEADER}
${HDR_FLAG}
#define MAX_AREAS ${MAX_AREAS}
${SRGB}
${OKLAB_L}
${DEPTH2}
${BAYER}
${NOISE}
float parallaxOf(float z) { return PARALLAX_OF(z); }
${SCROLL_CLASS}
${HOME_VIEW}
${LAMPS}
uniform ivec2 u_clsScroll[MAX_CLS];   // per scroll class: layer px = buffer px + scroll (world px on the play plane)
uniform vec2 u_clsPar[MAX_CLS];       // per scroll class: parallax
uniform vec2 u_camRange;              // camera travel of the scene (px)
uniform vec2 u_farPar;                // parallax of the far layer (the frozen light's own space)
uniform vec4 u_frz;                   // frozen light: xy = 1 / atlas size (half-res texels), z = on
uniform vec4 u_frzBand[MAX_CLS];      // per scroll class: band y (texels), width, height, 1 = the class has a band
uniform int u_frzCls;                 // >= 0: every pixel reads THIS class's band at its position there (overlay mode)
uniform vec4 u_giFar;                 // rgb = constant GI behind the play plane, a = rigid background on
uniform sampler2D u_albedo;
uniform sampler2D u_sunTex;
uniform sampler2D u_giTex;
uniform sampler2D u_giDir;
uniform sampler2D u_shaftsTex;
uniform vec2 u_invBuf;
uniform vec2 u_camera;      // integer world px of buffer pixel (1,1)
uniform vec3 u_ambNear;
uniform vec3 u_ambFar;
uniform vec3 u_sunColor;    // colour × intensity
uniform vec3 u_ambNearF;    // ambient / sun colour for pixels BEHIND the play plane: dimmed by the scene's constant
uniform vec3 u_ambFarF;     //   darkness only (env.darkFar), never by env.dark, so the background does not re-tone
uniform vec3 u_sunColorF;   //   when the darkness of the place an actor stands in changes
uniform vec4 u_sun;         // toLight.x, toLight.y, wrap, face (share of the key a camera-facing px gets)
uniform vec4 u_sunAt;       // env.sun.at: the sun's place in home-view px, z > 0 = on, w = 1 / reach²
uniform vec4 u_gi;          // intensity, depthFalloff, normal strength, direction source (0 gradient, ±1 texture)
uniform vec4 u_light;       // fgLight, emissiveGain, bands, skyGain
uniform vec3 u_fogNear;
uniform vec3 u_fogFar;
uniform vec4 u_fog;         // density, start, heightFalloff, mist
uniform vec4 u_fog2;        // height base y (world px), 1/height range, 1/mist scale, w unused
uniform vec3 u_shaft;       // zNear, zFar, gain
uniform vec4 u_shaftCol;    // rgb = shaft colour × intensity × 0.4 (what the pass multiplies its amount by), a = beam contrast
uniform vec4 u_shaftQ;      // x levels (0 = smooth, as rendered), y amount of the top level, z far-sun well lo, w far-sun well hi
uniform vec4 u_barA;        // env.shafts.bars: x count (0 = off), y width px (across the light), z pitch px, w widening per px travelled
uniform vec4 u_barB;        // xy = unit direction the light travels, zw = layer px where the middle of the group starts
uniform vec4 u_barC;        // x length px (0 = no end), y width variation (0..1), z seed, w ordered-dither edge px (0 = hard)
uniform vec4 u_barD;        // x = depth of the bars' plane (px behind it receive), y levels, z amount of the top level, w unused
uniform vec4 u_far;         // x farWell (0..1), y lit-clamp, z unused, w fog.form (share of the key's modelling kept through fog)
uniform vec4 u_warm;        // warm cap: x clamp, y shoulder knee (fraction of the clamp), zw r/g ratio range (z >= w: off)
uniform vec4 u_beamA;       // x 1/scale (0 = threshold the half-res beams instead), yzw = octave phases
uniform vec4 u_beamB;       // xy = toward the light (parallel) or origin px (radial), zw = lateral origin px
uniform vec4 u_beamC;       // x radial (0/1), y reference radius, z breathe amplitude, w breathe phase
uniform vec4 u_frame;       // rgb = colour to output for z < a (already grade-inverted), a = env.frame's z (0 = off)
uniform vec4 u_far2;        // x = 1: behind the play plane the occ byte is KEY SHADE (env.sun.farShadow), y = key share in
                            // full shade, z = ambient.form (the fill models normals: up-facing lighter), w = fog.hue
uniform vec4 u_actor;       // rgb = least light an actor pixel receives (linear), a = on
uniform vec4 u_toe;         // rgb = the darkest a lit pixel gets (linear), a = on
uniform int u_areaCount;
uniform vec4 u_area[MAX_AREAS];      // xy = world px of the glow's base (centre), z = half width px, w = height px
uniform vec4 u_areaCol[MAX_AREAS];   // rgb = linear light added at the core level (colour × gain × level), a = onMaterial share
uniform vec4 u_areaK[MAX_AREAS];     // x = shape (0 column, 1 pool) + 2 × depth range (near byte × 256 + far byte, 0 = all), y = share kept per background band further back,
                                     // z = wobble of a pool's edge, w unused
uniform vec3 u_areaLv[8];   // the levels from the core outward: share of u_areaCol, radius, height of its column
uniform int u_areaNl;       // how many there are (3 unless env.areaGlow.levels names more)
uniform float u_areaSky;    // share of every area that shows on open sky (areaGlow.sky)
uniform vec4 u_rim;         // xy = whole-px step toward the rim light, z = width px (1 … 4), w = 1: the foreground takes it too (2: against the play plane as well)
uniform vec4 u_rimCol;      // rgb = rim colour × gain (linear), a = 1 when env.rim is on
uniform vec4 u_rimK;        // x = share of the neighbour's own emissive light, y = share of the area glow there, z = 0 (albedo × rim) or 1 + rim.solid (the line), w = luminance the rim stops under (0 = none)
uniform vec4 u_rimP;        // the rim as a LIT PLANE (rim.plane): xy = px wide on an edge facing the light along x / y, signed toward the
                            // light (0 = that axis takes none), z = least member thickness px (0 = off: the edge / line rim), w unused
uniform ivec4 u_rimExt;     // the play layers' extent in buffer px, inclusive (x0, y0, x1, y1): a neighbour outside it is never an open edge
uniform vec4 u_fogL[3];     // rgb = flat fog colour of bg1 / bg2 / bg3 (dimmed by the scene's darkness), a = 1 when set
uniform vec4 u_fogLK[3];    // x = 0 the one curve, 1 own density (y), 2 own fog share (y)
uniform sampler2D u_darkMap; // R8 darkness map of the scene: one texel per tile, world space; 1 = env.dark in full
uniform vec4 u_darkRect;    // xy = world px of the map's top-left corner, zw = 1 / the map's size in px
uniform vec4 u_dark;        // x = env.dark (what a map value of 1 stands for), y = darkAmbient, z = the sky scale the GI pass
                            // traced with (one per scene), w = 1 while a map is set (0: the uniforms are already dimmed)
uniform vec3 u_giSky;       // env.gi.sky × that sky scale: the most skylight a GI texel can hold
uniform vec4 u_skyA;        // rgb = sky top (linear), a = flat levels of the well (0 = off: the sky pass's gradient as written)
uniform vec4 u_skyB;        // rgb = sky bottom, a = dither between two levels (share of a level)
uniform vec4 u_skyG;        // rgb = glow colour, a = 1: u_skyRamp holds the colour of each level
uniform vec4 u_skyP;        // xy = glow centre (home view px), zw = 1 / radius x, y (px)
uniform vec4 u_skyQ;        // xy = parallax the glow centre scrolls with per axis, z = view height px, w unused
uniform vec3 u_skyRamp[4];  // linear colour of level 1 … 4 (u_skyG.a = 1)
uniform vec4 u_toe2;        // x = how far the toe follows the albedo (0 = off), y = 1 / reference albedo luma, z = fog cut per unit
                            // of a background pixel's emissive (0 = off), w = lower limit of the albedo term (−1 … 0)
uniform vec4 u_ambL[3];     // rgb = ambient of bg1 / bg2 / bg3 pixels (already dimmed by the scene's darkness), a = 1 when set
uniform sampler2D u_mat;    // gMat: r = material id, g = ao
uniform sampler2D u_matTab; // MAT_MAX × 4: gfx/material.js materialBytes
uniform sampler2D u_lampTex;        // env.lamps: what they give the px of each background layer, in its own px (LAMP_MAP_FS)
uniform sampler2D u_still;          // u_aux as the painted layers left it, before anything that moves was drawn (gbuffer.js still); u_aux itself without rim.plane
uniform vec4 u_lampBand[MAX_CLS];   // per scroll class: xy = first layer px of its band, z = the band's row in the map, w = rows (0 = no lamps)
uniform float u_lampK;              // the map's scale (0 = none)
uniform vec4 u_matK;        // x = 1 while materials or ao are in use, y = occlusion.fill, z = occlusion.key, w = luminance the gloss stops under (0 = none)
uniform vec4 u_unlit;       // undo of the grade for an unlit px: x = 1 / contrast, yzw = 1 / (exposure × tint)
uniform int u_mode;
out vec4 o;
uniform float u_giRange;    // 0 = u_giTex holds linear fluence; > 0 = RGBA8 sqrt-encoded (rgb·rgb·range)

vec3 giFetch(vec2 uv) {
  vec3 g = textureLod(u_giTex, uv, 0.0).rgb;
  return u_giRange > 0.0 ? g * g * u_giRange : g;
}

vec3 bandLight(vec3 L, float n, float thr) {
  float l = max(max(L.r, L.g), L.b);
  if (l <= 1e-5) return L;
  float s = sqrt(l);                                        // band on a perceptual axis
  float q = max(floor(s * n + 0.5 + (thr - 0.5) * 0.6), 0.0) / n;
  return L * (q * q / l);
}

// Shaft light at this pixel; amt = raw amount (0 … ~1) for the far-sun term.
// Frozen (u_frz.z): the band of a scroll layer read at the layer position llp (px), beams measured there too;
// else the per-frame pass at the screen position.
vec3 shaftLight(vec2 uv, vec2 llp, vec4 band, out float amt) {
  vec4 sh;
  if (u_frz.z > 0.5) {
    if (band.w < 0.5) { amt = 0.0; return vec3(0.0); }
    vec2 t = clamp((llp + 1.5) * 0.5, vec2(0.5), band.yz - 0.5);
    sh = textureLod(u_shaftsTex, (t + vec2(0.0, band.x)) * u_frz.xy, 0.0);
  } else sh = textureLod(u_shaftsTex, uv, 0.0);
  amt = sh.a;
  if (u_barA.x > 0.5) {
    // env.shafts.bars: a few slanted bars in the px's OWN layer (rigid), in whole levels. sh.a is the transmittance
    // from this px toward the light (shafts.js): under a half, something stands in the bar here and it is cut.
    vec2 rel = llp + 0.5 - u_barB.zw;                       // layer px centre, from where the group starts
    float s = dot(rel, u_barB.xy);                          // px travelled along the light
    float a = dot(rel, vec2(u_barB.y, -u_barB.x)) + 0.5 * (u_barA.x - 1.0) * u_barA.z;   // px across it, bar 0 at 0
    float dth = u_barC.w > 0.0 ? (bayer4(ivec2(llp)) - 0.5) * u_barC.w : 0.0;
    float i = clamp(floor(a / u_barA.z + 0.5), 0.0, u_barA.x - 1.0);
    float hw = 0.5 * u_barA.y * (1.0 + u_barC.y * (hash21(ivec2(int(i) + 31, int(u_barC.z) + 113)) * 2.0 - 1.0)) + 0.5 * u_barA.w * max(s, 0.0);
    float lv = u_barD.y;
    if (u_barC.x > 0.0) lv = clamp(ceil(u_barD.y * (1.0 - (s + dth) / u_barC.x)), 0.0, u_barD.y);
    bool on = s + dth >= 0.0 && abs(a - i * u_barA.z) + dth < hw && sh.a >= 0.5;
    amt = on ? lv / u_barD.y : 0.0;
    return u_shaftCol.rgb * (amt * u_barD.z * u_shaft.z);
  }
  if (u_shaftQ.x < 0.5 || sh.a <= 1e-5) return sh.rgb * u_shaft.z;
  float q = min(floor(sh.a / u_shaftQ.y * u_shaftQ.x + 0.5), u_shaftQ.x + 1.0) * (u_shaftQ.y / u_shaftQ.x);
  float fb;
  if (u_beamA.x > 0.0) {
    // the pass's beam pattern (shafts.js stage 2) re-evaluated per full-res pixel and made binary
    vec2 p = u_frz.z > 0.5 ? llp + 1.5 : gl_FragCoord.xy;
    float a;
    if (u_beamC.x > 0.5) { vec2 rel = p - u_beamB.xy; a = atan(rel.x, rel.y) * u_beamC.y; }
    else a = dot(p - u_beamB.zw, vec2(-u_beamB.y, u_beamB.x));
    a *= u_beamA.x;
    float b = 0.46 * vnoise1(a + u_beamA.y) + 0.24 * vnoise1(a * 2.37 + u_beamA.z) + 0.30 * vnoise1(a * 0.41 + u_beamA.w);
    fb = 1.0 + u_shaftCol.a * (b >= 0.5 ? 1.0 : -1.0);
    if (u_beamC.z > 0.0) fb *= 1.0 + u_beamC.z * sin(u_beamC.w + 12.566 * vnoise1(a * 0.37 + 5.3));
  } else {
    float base = luma(u_shaftCol.rgb) * sh.a;
    float beam = base > 1e-6 ? luma(sh.rgb) / base : 1.0;   // 1 ± contrast (+ motes) as rendered at half res
    fb = 1.0 + u_shaftCol.a * (beam >= 1.0 ? 1.0 : -1.0);
  }
  return u_shaftCol.rgb * (q * fb * u_shaft.z);
}

// linear rgb → Oklab, and back (what lies outside the gamut is cut at 0)
vec3 okOf(vec3 c) {
  vec3 l = pow(max(vec3(dot(c, vec3(0.4122214708, 0.5363325363, 0.0514459929)), dot(c, vec3(0.2119034982, 0.6806995451, 0.1073969566)), dot(c, vec3(0.0883024619, 0.2817188376, 0.6299787005))), vec3(0.0)), vec3(1.0 / 3.0));
  return vec3(dot(l, vec3(0.2104542553, 0.7936177850, -0.0040720468)), dot(l, vec3(1.9779984951, -2.4285922050, 0.4505937099)), dot(l, vec3(0.0259040371, 0.7827717662, -0.8086757660)));
}
vec3 okTo(vec3 q) {
  vec3 l = vec3(q.x + 0.3963377774 * q.y + 0.2158037573 * q.z, q.x - 0.1055613458 * q.y - 0.0638541728 * q.z, q.x - 0.0894841775 * q.y - 1.2914855480 * q.z);
  l = l * l * l;
  return max(vec3(dot(l, vec3(4.0767416621, -3.3077115913, 0.2309699292)), dot(l, vec3(-1.2684380046, 2.6097574011, -0.3413193965)), dot(l, vec3(-0.0041960863, -0.7034186147, 1.7076147010))), vec3(0.0));
}

// What the lit air adds over c, the px behind it (CPU twin: gfx/air.js layLitAir). In steps: a lit px lies between c and the lamp's tone, which has
// the light and dark of c. Bright ground swallows it.
// Only added (levels 0 … n), an amber lamp's light over a dark blue makes a brown before it makes a glow: so where it is faint against c
// it takes on c's own hue (its brightness unchanged), where it is strong its own.
vec3 airOver(vec3 c) {
  if (g_airT.y > 0.0) {
    vec3 q = okOf(c);
    float y = luma(c), shown = g_airT.x / (g_airT.x + 0.7 * y * (1.0 + 4.0 * y)), core = g_airS > 1.0 ? 1.0 : 0.0, s = (g_airS - core) * smoothstep(0.1, 0.5, shown);
    vec4 k = core > 0.5 ? vec4(${[1].flatMap((s) => [AIR_STEPS.tone[s], AIR_STEPS.behind[s], AIR_STEPS.least[s], AIR_STEPS.most[s]]).map(f3).join(", ")}) : vec4(${[0].flatMap((s) => [AIR_STEPS.tone[s], AIR_STEPS.behind[s], AIR_STEPS.least[s], AIR_STEPS.most[s]]).map(f3).join(", ")});
    float top = g_airC.w, x = min(1.0, top / 0.8) * max(k.z, k.x + k.y * q.x), room = max(0.01, k.w * (1.0 - top));
    float L = max(q.x, min(0.97, max(q.x + 0.03, x > top ? top + room * (1.0 - exp((top - x) / room)) : x)));
    vec2 tone = g_airC.xy * min(1.0, (1.0 - L) / max(0.02, 1.0 - top)) + q.yz * (0.45 - 0.33 * g_airC.z);   // (no lighter colour is as rich as the lamp's own)
    if (abs(u_airH.z) + abs(u_airH.w) > 0.0) tone = mix(u_airH.zw, tone, s);       // (faint light has the hue of the water it came through)
    return okTo(vec3(mix(q.x, L, ${f3(AIR_STEPS.dense)} * s), mix(q.yz, tone, pow(s, ${f3(AIR_STEPS.late)})))) - c;   // (a step lies between the ground and that tone, its hue behind its light)
  }
  float a = luma(g_air), b = luma(c);
  return a > 0.0 && b > 0.0 ? mix(g_air, c * (a / b), u_ptDith.w * b / (a + b)) : g_air;
}

// What haze (l: shafts, a glow in the sky) adds over c (CPU twin: gfx/air.js hazeOver). As bright as light that is only added; but where the
// light has a colour of its own it keeps it, so a little gold over blue is a dull gold and not the grey between the two.
vec3 hazeOver(vec3 c, vec3 l) {
  float a = luma(l), b = luma(c), top = max(max(l.r, l.g), l.b);
  if (a <= 0.0 || b <= 0.0) return l;
  float own = smoothstep(0.1, 0.5, 1.0 - min(min(l.r, l.g), l.b) / top), w = a / (a + b * (1.0 - 0.6 * own));
  return (a + b) * mix(c / b, l / a, w) - c;
}

// Area glow at the layer position lp of a pixel of scroll class cls (see the header): flat levels per area, the
// brightest area per channel. mat = what the landed share (onMaterial) is multiplied by (the layer's albedo × 4; 1 on
// sky px), zb = the px's depth byte: which areas land there at all (on), and how many bands behind the back wall it is
// (falloff: 0 the wall, 1 … 3 bg1 … bg3, 4 the sky).
vec3 areaGlow(vec2 lp, int cls, vec3 mat, float zb) {
  vec3 g = vec3(0.0);
  vec2 par = u_clsPar[cls];
  float z = zb / 255.0, band = zb > 254.5 ? 4.0 : z <= Z_BG_START ? 0.0 : z < Z_BG_SPLIT1 ? 1.0 : z < Z_BG_SPLIT2 ? 2.0 : 3.0;
  for (int i = 0; i < MAX_AREAS; i++) {
    if (i >= u_areaCount) break;
    vec4 pt = u_area[i], k = u_areaK[i];
    float on = floor(k.x * 0.5), zn = floor(on / 256.0);
    if (on > 0.5 && (zb < zn - 0.5 || zb > on - zn * 256.0 + 0.5)) continue;   // area.on: only px in that depth range
    // the point's place on this layer: where it lines up with the play plane at the point's home camera
    vec2 hc = clamp(pt.xy - VIEW_HALF, vec2(0.0), u_camRange);
    vec2 d = lp + 0.5 - (pt.xy - hc * (vec2(1.0) - par));
    float lv = 0.0;
    if (k.x - 2.0 * on > 0.5) {
      // a pool: nested flat ellipses round the point (pt.zw = half width, half height); the edge is bent by a
      // noise of the pixel's own layer position, so the levels are patches of light and not clean discs
      float e = length(d / pt.zw);
      if (e >= 1.5) continue;
      // (the noise is offset by the point's own place, never by its index in the list: an area keeps its edge when
      // others are added, dropped or reordered, and two identical areas are one)
      // (k.w: the noise cell of a frame that is not 640 × 360-class, 1 / px; 0 = the 9 px cell)
      if (k.z > 0.0) e *= 1.0 + k.z * ((k.w > 0.0 ? vnoise(lp * k.w + pt.xy * vec2(0.37, 0.61)) : vnoise(lp * (1.0 / 9.0) + pt.xy * vec2(0.37, 0.61))) - 0.5);
      for (int j = 0; j < 8; j++) { if (j >= u_areaNl) break; if (e < u_areaLv[j].y) { lv = u_areaLv[j].x; break; } }
    } else {
      float ax = abs(d.x) / pt.z, up = -d.y / pt.w;        // up: 0 at the base, 1 at the top of the glow
      if (up < -0.1 || up >= 1.0 || ax >= 1.0) continue;
      up = max(up, 0.0);
      // nested tapering columns, each one flat
      for (int j = 0; j < 8; j++) { if (j >= u_areaNl) break; if (ax < u_areaLv[j].y * pow(max(1.0 - up / u_areaLv[j].z, 0.0), 0.6)) { lv = u_areaLv[j].x; break; } }
    }
    vec4 col = u_areaCol[i];
    vec3 c = col.rgb * lv;
    if (k.y != 1.0 && band > 0.5) c *= pow(k.y, band);     // weaker on every band further back
    if (col.a > 0.0) c *= mix(vec3(1.0), mat, col.a);      // the share that lands on the layer's material
    g = max(g, c);
  }
  return band > 3.5 ? g * u_areaSky : g;
}

// is buffer px q beyond the play layers' own extent (the world's end)? What shows there is not behind an edge.
bool rimBeyond(ivec2 q) { return q.x < u_rimExt.x || q.y < u_rimExt.y || q.x > u_rimExt.z || q.y > u_rimExt.w; }

// ---- the rim as a LIT PLANE (rim.plane; see the header)
#define RIM_T 24
// rimPlane: this px is of the painted scene, so its mass is measured there, without what moves. A figure that stands under a
// thin bar does not make it thick, and one before a wall's lit top takes nothing from it: no rim follows it about
bool g_still = false;
// is buffer px q OPEN to a rim receiver: a background layer or the sky (fgAll: anything behind the foreground)?
bool rimOpen(ivec2 q, ivec2 hi, bool fgAll, out vec4 na) {
  na = g_still ? texelFetch(u_still, clamp(q, ivec2(0), hi), 0) : texelFetch(u_aux, clamp(q, ivec2(0), hi), 0);
  if (rimBeyond(q)) return false;                           // past the end of the world: not an edge
  float nzb = floor(na.r * 255.0 + 0.5), nz = nzb / 255.0;
  return nzb > 0.5 && (fgAll ? nz >= PLAY_Z_MIN : nz > Z_BEHIND);
}
// One px axis: s = the whole-px step toward the light along it, w = px the rim is wide there, T = least thickness.
// true = px is within w px of an open px that way AND its mass is ≥ T px into the mass and ≥ T px along the edge, on
// the px's own row and on the row T px in.
bool rimAxis(ivec2 px, ivec2 s, int w, int T, ivec2 hi, bool fgAll, out ivec2 q, out vec4 na) {
  int k = 0;
  for (int i = 1; i <= 4; i++) {
    if (i > w) break;
    if (rimOpen(px + s * i, hi, fgAll, na)) { k = i; break; }
  }
  if (k == 0) return false;
  q = clamp(px + s * k, ivec2(0), hi);
  vec4 t;
  // The thickness is counted INSIDE the world: a px beyond the play layers' extent is neither open nor mass, so it
  // ends a run and adds nothing to it (a member that only touches the world's end is as thin as it shows)
  for (int j = 1; j <= RIM_T; j++) {                         // into the mass (away from the light)
    if (j > T - k) break;
    if (rimBeyond(px - s * j) || rimOpen(px - s * j, hi, fgAll, t)) return false;
  }
  // along the edge: the member's width on the px's own row AND on the row T px into the mass. A thin member standing
  // under a thin one (a strand or a post under a bar, a comb of strands) is deep on its own column and long on the
  // bar's row, yet narrow on the far row: neither is a mass
  ivec2 p = abs(s.yx);
  for (int r = 0; r < 2; r++) {
    ivec2 o = r == 0 ? px : px - s * max(T - k, 0);
    int run = 1;
    for (int j = 1; j < RIM_T; j++) { if (run >= T || rimBeyond(o + p * j) || rimOpen(o + p * j, hi, fgAll, t)) break; run++; }
    for (int j = 1; j < RIM_T; j++) { if (run >= T || rimBeyond(o - p * j) || rimOpen(o - p * j, hi, fgAll, t)) break; run++; }
    if (run < T) return false;
  }
  return true;
}
// Rim colour is gated once by the callers of rimLight (u_rimCol.a > 0.5). Do not repeat that compare inside these
// two functions: on ANGLE D3D11 it makes FXC recurse until the GPU process overflows its stack, so composite fails
// to link (issue #3).
vec3 rimPlane(ivec2 px, float z) {
  if (z > Z_BEHIND || (u_rim.w < 0.5 && z < PLAY_Z_MIN)) return vec3(0.0);
  ivec2 hi = textureSize(u_aux, 0) - 1, q;
  bool fgAll = u_rim.w > 1.5 && z < PLAY_Z_MIN;
  int T = int(u_rimP.z + 0.5), wx = int(abs(u_rimP.x) + 0.5), wy = int(abs(u_rimP.y) + 0.5);
  vec4 na;
  g_still = texelFetch(u_still, px, 0).r == texelFetch(u_aux, px, 0).r;
  bool hit = wy > 0 && rimAxis(px, ivec2(0, u_rimP.y > 0.0 ? 1 : -1), wy, T, hi, fgAll, q, na);
  if (!hit) hit = wx > 0 && rimAxis(px, ivec2(u_rimP.x > 0.0 ? 1 : -1, 0), wx, T, hi, fgAll, q, na);
  if (!hit) return vec3(0.0);
  float nzb = floor(na.r * 255.0 + 0.5), nz = nzb / 255.0;
  vec3 r = u_rimCol.rgb;
  if (nz <= Z_BEHIND) return r;
  // (not through something that moves and stands before that neighbour now: the colour there is its own)
  if (u_rimK.x > 0.0 && na.g > 0.0 && texelFetch(u_aux, q, 0).r == na.r) r += srgbToLinear(texelFetch(u_albedo, q, 0).rgb) * (na.g * 4.0 * u_light.y * u_rimK.x);
  if (u_rimK.y > 0.0 && u_areaCount > 0) {
    int nc = scrollClass(nzb);
    r += areaGlow(vec2(q + u_clsScroll[nc]), nc, vec3(1.0), nzb) * u_rimK.y;
  }
  return r;
}


// Rim light of a play-plane or foreground px (env.rim; see the header): its colour when a neighbour toward the light
// is behind the play plane, plus what bleeds through from that neighbour. × the receiver's albedo by the caller.
vec3 rimLight(ivec2 px, float z) {
  if (u_rimP.z > 0.5) return rimPlane(px, z);              // rim.plane: the lit plane instead of the edge
  if (z > Z_BEHIND || (u_rim.w < 0.5 && z < PLAY_Z_MIN)) return vec3(0.0);
  ivec2 st = ivec2(u_rim.xy), hi = textureSize(u_aux, 0) - 1;
  if (rimBeyond(px)) return vec3(0.0);                     // a px that is itself past the world's end has no edge
  // the world ends at the play layers' extent: a neighbour past it is read at the nearest px inside, so the face the
  // world's end cuts meets only its own mass (no rim) and an edge that runs up to the end keeps its rim to the last px
  ivec2 lo = max(ivec2(0), u_rimExt.xy), up = min(hi, u_rimExt.zw);
  // rim.fg 'all': a foreground px stands against whatever is behind the foreground (the play plane too)
  bool fgAll = u_rim.w > 1.5 && z < PLAY_Z_MIN;
  for (int k = 1; k <= 4; k++) {
    if (float(k) > u_rim.z + 0.5) break;
    ivec2 q = clamp(px + st * k, lo, up);
    vec4 na = texelFetch(u_aux, q, 0);
    float nzb = floor(na.r * 255.0 + 0.5), nz = nzb / 255.0;
    if (nzb < 0.5 || (fgAll ? nz < PLAY_Z_MIN : nz <= Z_BEHIND)) continue;   // still the play plane / foreground: look one px further
    vec3 r = u_rimCol.rgb;
    if (nz <= Z_BEHIND) return r;                          // (fg 'all') a play-plane neighbour: the rim colour, no bleed
    if (u_rimK.x > 0.0 && na.g > 0.0) r += srgbToLinear(texelFetch(u_albedo, q, 0).rgb) * (na.g * 4.0 * u_light.y * u_rimK.x);
    if (u_rimK.y > 0.0 && u_areaCount > 0) {
      int nc = scrollClass(nzb);
      r += areaGlow(vec2(q + u_clsScroll[nc]), nc, vec3(1.0), nzb) * u_rimK.y;
    }
    return r;
  }
  return vec3(0.0);
}

// The rim on its receiver: c + rim × albedo, of which the share rim.solid is the light's own colour whatever the
// albedo; then held under the bloom threshold (u_rimK.w > 0), unless the px was over it before the rim.
vec3 rimAdd(vec3 c, vec3 albedo, vec3 r) {
  vec3 v = c + r * mix(albedo, vec3(1.0), max(u_rimK.z - 1.0, 0.0));
  if (u_rimK.w > 0.0) {
    float cap = max(u_rimK.w, luma(c)), m = luma(v);
    if (m > cap) v *= cap / m;
  }
  return v;
}

// an unlit px: the tone t (sRGB) with the grade undone
vec3 unlitTone(vec3 t) { return srgbToLinear(clamp((t - 0.5) * u_unlit.x + 0.5, 0.0, 1.0)) * u_unlit.yzw; }

// a px of material id that keeps to a ramp, under a light: its lightness goes as far along the ramp as the light takes the ramp's
// middle. which: the ramp the colour of the light asks for, 0 … 2
vec3 onRamp(vec3 albedo, vec3 light, int id, out float which) {
  vec4 own = texelFetch(u_matTab, ivec2(id, 3), 0), of = texelFetch(u_matTab, ivec2(id, 2), 0) * 255.0;
  vec3 mid = srgbToLinear(own.rgb), v = albedo * light + mid * 0.002;      // (its hue still counts under a thick veil)
  float to = clamp(okL(albedo) + (okL(mid * light) - okL(mid)) * own.a * 15.9375, 0.0, 1.0) / max(okL(v), 1.0e-4);     // (black paint on a black ramp: 0 / 0)
  which = 0.0;
  if (of.r > 0.5) {
    vec3 q = log(max(light, vec3(1.0e-4)));
    vec2 hue = vec2(q.r - q.g, q.b - q.g);
    float d = length(hue), e = distance(hue, (of.rg - 128.0) / 32.0);
    if (e < d) { d = e; which = 1.0; }
    if (of.b > 0.5 && distance(hue, (of.ba - 128.0) / 32.0) < d) which = 2.0;
  }
  return v * (to * to * to);
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec2 uv = gl_FragCoord.xy * u_invBuf;
  vec4 alb = texelFetch(u_albedo, px, 0);
  vec4 aux = texelFetch(u_aux, px, 0);
  float zb = floor(aux.r * 255.0 + 0.5);
  vec3 albedo = srgbToLinear(alb.rgb);
  // the pixel's own layer, its home view and the far-layer position its frozen light comes from
  int cls = scrollClass(zb);
  vec2 lp = vec2(px + u_clsScroll[cls]), homeCam;
  vec2 hv = homeView(lp, u_clsPar[cls], u_camRange, homeCam);
  // frozen light: read in the pixel's own layer (rigid on every layer), or — overlay mode — in one layer's
  // space for every pixel
  int lc = u_frzCls >= 0 ? u_frzCls : cls;
  float shAmt;
  vec3 shafts = shaftLight(uv, vec2(px + u_clsScroll[lc]), u_frzBand[lc], shAmt);
  bool rigid = u_giFar.a > 0.5;

  if (zb < 0.5) { o = vec4(0.0, 0.0, 0.0, 0.0); return; }

  float z = zb / 255.0;
  // the px's material row and baked occlusion (id 0, ao 0 = plain shading)
  vec4 mrow = vec4(1.0, 0.0, 0.0, 0.0);
  float mao = 0.0;
  bool munlit = false, mrim = true, lone = false;
  int mheld = 0;                                            // the material of a px that keeps to a ramp
  float mkey = 1.0, mlamps = 1.0;                           // the px's own share of the key and of the lamps
  if (u_matK.x > 0.5) {
    vec2 mb = texelFetch(u_mat, px, 0).rg;
    int mid = int(mb.r * 255.0 + 0.5);
    if (zb < 254.5) mao = mb.g;                             // (of its material the sky takes unlit and ramp alone)
    if (mao > 0.998) { mao = 0.0; lone = true; g_mid = floor(aux.ba * 255.0 + 0.5) - 128.0; }   // a round mark of the batch: its facing is the way from its middle
    if (mid > 0) {
      mrow = texelFetch(u_matTab, ivec2(mid, 0), 0);
      mrow.x *= ${MAT_RECEIVE_SCALE.toFixed(7)};
      vec4 m2 = texelFetch(u_matTab, ivec2(mid, 1), 0);
      int mk = int(m2.a * 255.0 + 0.5);                     // key × 16 over the switches that are off (material.js MAT_OFF)
      munlit = m2.r > 0.5; mheld = !munlit && m2.r > 0.2 ? mid : 0; mlamps = m2.b * ${MAT_RECEIVE_SCALE.toFixed(7)}; mkey = float(mk >> 3) / 16.0; mrim = (mk & ${MAT_OFF.rim}) == 0;
    }
  }
  // (an unlit material wins over the framing band: its own tone, not the band's)
  if (u_frame.a > 0.0 && z < u_frame.a) if (!munlit) {      // framing band: one fixed tone (env.frame, nearer than its z)
    vec3 fc = u_frame.rgb, fr = vec3(0.0);
    if (u_rimCol.a > 0.5 && mrim) { fr = rimLight(px, z); fc = rimAdd(fc, albedo, fr); }   // env.rim: the edge of the flat band that faces the light
    // a rim-LINE px is never dithered, on the flat frame as on the play plane (alpha 1 = the grade leaves it alone)
    o = vec4(u_mode != 0 ? vec3(0.0) : fc, u_rimK.z > 0.5 && max(max(fr.r, fr.g), fr.b) > 0.0 ? 1.0 : 0.0);
    o.a = flagOut(o.a);
    return;
  }
  vec2 n = lone ? vec2(0.0) : (aux.ba * 255.0 - 128.0) / 127.0;
  float nl = dot(n, n);
  vec2 world = u_camera + gl_FragCoord.xy - 1.5;            // integer world px
  bool behind = z > Z_BEHIND;                               // background layers
  // darkness of the PLACE: play plane and foreground only, read at the pixel's world position
  float dk = 0.0;
  if (u_dark.w > 0.5 && !behind) {
    dk = u_dark.x * textureLod(u_darkMap, (world + 0.5 - u_darkRect.xy) * u_darkRect.zw, 0.0).r;
    g_poolK = smoothstep(0.05, 0.30, dk);
  }
  g_dith = bayer4(ivec2(world - g_mid));

  // ---- the lamps of the play plane (addLight), in ONE call for every px: the shader holds their code once. Their surface
  // light is for the play plane and the foreground, never behind it (it would slide). Their beams stand in the air at
  // their own plane, in front of the layers behind and of the sky too
  vec3 ptL = vec3(0.0);
  bool actor = zb >= ZB_ACTOR_MIN && zb <= ZB_ACTOR_MAX;
  float beams = u_scat.x > 0.0 ? (zb > u_scat.w ? 2.0 : 1.0) : 0.0;     // (1: a nearer px has them where it is a lamp's housing)
  if (u_ptCount > 0 && (beams > 1.5 || !behind)) {
    if (beams > 0.5 && u_scat.y < -0.5) { g_grain = airGrain(world); g_order = bayer4(ivec2(world)); }
    if (u_ptW.x > 0.0 || u_ptW.y > 0.0) {
      vec2 wq = (world - g_mid) * u_ptW.w;
      g_wob = 0.62 * vnoise(wq) + 0.38 * vnoise(wq * 2.3 + 31.7) - 0.5;
    }
    if (!behind) { g_gloss = mrow.y; g_thin = mrow.z; }
    ptL = pointLight(gl_FragCoord.xy, behind ? vec2(0.0) : n, !behind && z >= PLAY_Z_MIN - 0.004 && alb.a >= 0.5, actor && zb < ZB_HERO_MAX, zb, !behind, beams);
  }

  if (zb > 254.5) {                                         // sky: unlit backdrop + air light
    vec3 skyC = albedo;
    if (u_skyA.a > 0.5 && !munlit && mheld == 0) {
      // the well in flat levels: the sky pass's own expression at the pixel's home view, elliptical, resolved to
      // u_skyA.a levels whose edges are an ordered dither in the sky's own layer
      vec2 v = hv + 0.5;
      vec2 gc = u_skyP.xy - floor(homeCam * u_skyQ.xy);
      vec3 base = mix(u_skyA.rgb, u_skyB.rgb, clamp(v.y / u_skyQ.z, 0.0, 1.0));
      // only the sky pass's OWN px: what it wrote here is this gradient + its round glow (gbuffer.glsl.js SKY_FS). A px
      // that holds anything else was painted on the sky layer or drawn there by a kit, and keeps its albedo
      float g0 = clamp(1.0 - length(v - gc) * u_skyP.z, 0.0, 1.0);
      vec3 own = linearToSrgb(clamp(base + u_skyG.rgb * (g0 * g0 * (3.0 - 2.0 * g0)), 0.0, 1.0));
      vec3 dv = abs(own - alb.rgb);
      if (max(max(dv.r, dv.g), dv.b) < 2.5 / 255.0) {
        // (no perfect rings round a sun: a noise of the sky's own px moves the edge of a level by a few px)
        float g = clamp(1.0 - length((v - gc) * u_skyP.zw) + 8.0 * u_skyP.z * (vnoise(lp * 0.13) - 0.5), 0.0, 1.0);
        g = g * g * (3.0 - 2.0 * g);
        float lv = clamp(floor(g * u_skyA.a + 0.5 + (bayer4(ivec2(lp)) - 0.5) * u_skyB.a), 0.0, u_skyA.a);
        skyC = lv < 0.5 ? base : u_skyG.a > 0.5 ? u_skyRamp[int(min(lv, 4.0)) - 1] : base + hazeOver(base, u_skyG.rgb * (lv / u_skyA.a));
      }
    }
    // (a tone that is to stay as it is painted: only sky.gain moves it)
    float skyW = 0.0;
    if (munlit) skyC = unlitTone(u_light.w == 1.0 ? alb.rgb : linearToSrgb(min(skyC * u_light.w, vec3(1.0))));
    else if (mheld > 0) skyC = onRamp(skyC, vec3(u_light.w), mheld, skyW);
    else skyC *= u_light.w;
    vec3 air = hazeOver(skyC, shafts * u_misc.x);           // env.shafts.sky: the haze over a painted sky (1 = all of it)
    if (u_areaCount > 0) air += areaGlow(lp, cls, vec3(1.0), zb);
    vec3 c = skyC + air;
    c += airOver(c); air += g_airT.x > 0.0 ? airOver(vec3(0.0)) : g_air;   // (the 'haze' view shows the light in the air as it is)
    // a = 1 in a beam: its flat tones are not dithered, on the sky as on a wall
    o = vec4(u_mode == 1 ? vec3(0.0) : u_mode == 2 ? vec3(1.0) : u_mode == 3 ? air : c, munlit ? 2.0 : mheld > 0 ? 4.0 : g_airT.x > 0.0 || max(max(g_air.r, g_air.g), g_air.b) > 0.02 ? 1.0 : 0.0);
    o.a = flagOut(o.a);
    return;
  }

  // ---- light
  float fgW = mix(u_light.x, 1.0, smoothstep(Z_FRAME, Z_FULL_FG, z));
  vec3 L = mix(behind ? u_ambNearF : u_ambNear, behind ? u_ambFarF : u_ambFar, clamp((z - Z_FRONT) / (Z_FAR - Z_FRONT), 0.0, 1.0));
  int li = z < Z_BG_SPLIT1 ? 0 : z < Z_BG_SPLIT2 ? 1 : 2;   // background band of a px beyond Z_BG_START (bg1 … bg3)
  if (behind) {                                             // a far layer's own ambient (env.ambient.bg1 … bg3)
    if (z > Z_BG_START && u_ambL[li].a > 0.5) L = u_ambL[li].rgb;
  }
  L *= 1.0 - u_dark.y * dk;                                 // the fill keeps a floor in the dark (darkAmbient)
  // ambient.form: the fill comes from the sky, so a facet that faces up gets more of it and one that faces down less —
  // the form a mass keeps where no key reaches it (in shade, behind the play plane where the GI is one constant)
  if (u_far2.z > 0.0 && nl > 0.001) L *= max(1.0 - u_far2.z * n.y, 0.0);
  // baked contact / crevice occlusion dims the fill, and the key less (env.occlusion)
  float aoKey = 1.0;
  if (mao > 0.0) { L *= 1.0 - mao * u_matK.y; aoKey = 1.0 - mao * u_matK.z; }
  vec3 Lfill = L;

  float sunVis = textureLod(u_sunTex, uv, 0.0).r;
  if (behind && u_far.x > 0.0) sunVis *= mix(1.0, smoothstep(u_shaftQ.z, u_shaftQ.w, shAmt), u_far.x);
  // key shade baked into a background layer (paint/surface.js castKeyShade / paintKeyShade write the occ byte there):
  // a function of the layer's own px, so rigid
  if (behind && u_far2.x > 0.5) sunVis *= mix(1.0, u_far2.y, alb.a);
  // how deep this px sits in that baked shade, for what is added after the key (haze, shafts, pools); an emitter's
  // occ byte is its GI level, never shade
  float shade = behind && u_far2.x > 0.5 && aux.g <= 0.0 ? alb.a : 0.0;
  // sun.face < 1: a camera-facing px gets that share of the key, a facet tilted toward the light more, one rolling away
  // less (its face share × nz) — high suns light tops and ledges, faces stay in half light (face 1 = 1 + wrap·N·L)
  float face = u_sun.w < 0.999 ? mix(1.0, sqrt(max(1.0 - nl, 0.0)), 1.0 - u_sun.w) * u_sun.w : 1.0;
  vec2 toSun = u_sun.xy;
  if (behind && u_sunAt.z > 0.5) {                          // the sun stands in the picture: the px's own way to it (home view: rigid)
    vec2 d = u_sunAt.xy - hv - 0.5; float d2 = dot(d, d);
    toSun = d * inversesqrt(max(d2, 1.0)); sunVis /= 1.0 + d2 * u_sunAt.w;
  }
  float sunN = clamp(face + u_sun.z * dot(n, toSun), 0.0, 2.0);
  vec3 sunK = (behind ? u_sunColorF : u_sunColor) * (sunVis * fgW * (1.0 - dk) * aoKey * mkey);
  L += sunK * sunN;
  vec3 sunMod = sunK * (sunN - u_sun.w);                   // the key's MODELLING: lit facets +, shaded facets − (fog.form)

  bool giConst = rigid && behind;                           // constant skylight behind the play plane
  vec3 gi = giConst ? u_giFar.rgb / max(u_gi.x, 1.0e-4) : giFetch(uv - g_mid * u_invBuf);
  // darkness map: the GI was traced with ONE sky scale for the scene; give this pixel the skylight of its own place
  // (alpha: the scene's share of the GI, below 1 where the marks of effects shine; their light is no skylight)
  if (u_dark.w > 0.5 && !giConst) gi += min(gi * textureLod(u_giTex, uv, 0.0).a, u_giSky) * ((1.0 - dk) / max(u_dark.z, 1.0e-3) - 1.0);
  float giD = z <= Z_WALL ? 1.0 : exp(-(z - Z_WALL) * u_gi.y * 3.0);
  float giN = 1.0;
  if (!giConst && nl > 0.001 && u_gi.z > 0.0) {
    vec2 dir; float conf;
    if (u_gi.w != 0.0) {
      dir = textureLod(u_giDir, uv, 0.0).rg * u_gi.w;       // toward the dominant light
      float dl = length(dir);
      conf = clamp(dl * 4.0, 0.0, 1.0);
      dir = dl > 1e-5 ? dir / dl : vec2(0.0);
    } else {
      vec2 e = 2.0 * u_invBuf;
      float gx = luma(giFetch(uv + vec2(e.x, 0.0))) - luma(giFetch(uv - vec2(e.x, 0.0)));
      float gy = luma(giFetch(uv + vec2(0.0, e.y))) - luma(giFetch(uv - vec2(0.0, e.y)));
      dir = vec2(gx, gy);
      float gl = length(dir);
      conf = clamp(gl / (luma(gi) * 0.2 + 1e-4), 0.0, 1.0);   // relative change over 4 px
      dir = gl > 1e-7 ? dir / gl : vec2(0.0);
    }
    giN = clamp(1.0 + u_gi.z * conf * dot(n, dir), 0.0, 2.0);
  }
  L += gi * (u_gi.x * giD * giN * fgW) + g_bounce * (u_gi.x * giD * fgW);

  if (u_light.z > 0.5) L = bandLight(L, u_light.z, bayer4(ivec2(lp)));
  // actors keep a least light: the tones of a character survive in a dark scene
  if (u_actor.a > 0.5 && actor) L = max(L, u_actor.rgb);

  // the lamps' surface light as this px takes it
  if (!behind) { float k = fgW * aoKey * mlamps; ptL *= k; g_spec *= k; g_edge *= k; }
  if (u_lampK > 0.0 && behind) {                            // the lamps of the px's own layer: read at its layer px, so rigid
    vec4 lb = u_lampBand[cls];
    ivec2 lt = ivec2(lp - lb.xy);
    if (lt.x >= 0 && lt.y >= 0 && lt.y < int(lb.w) && lt.x < textureSize(u_lampTex, 0).x) {
      vec4 lm = texelFetch(u_lampTex, ivec2(lt.x, lt.y + int(lb.z)), 0);
      if (abs(z - lm.a) < CLS_TOL) ptL = lm.rgb * (u_lampK * aoKey * mlamps);   // (a: the depth of the layer they stand on)
    }
  }
  // receive: the share of the key, the bounce and the lamps a material takes on top of its fill
  if (mrow.x != 1.0) { L = Lfill + (L - Lfill) * mrow.x; ptL *= mrow.x; }

  // Non-emissive light stays under litClamp; with env.warmCap, warm light (r/g in the ratio range) stops at the warm
  // clamp through a shoulder (identity below the knee), so what it lights keeps its material and form
  vec3 lit = albedo * (L + ptL);
  float m = max(max(lit.r, lit.g), lit.b);
  float warm = u_warm.z < u_warm.w ? smoothstep(u_warm.z, u_warm.w, lit.r / max(lit.g, 1e-4)) : 0.0;
  float cap = mix(u_far.y, min(u_far.y, u_warm.x), warm);
  float knee = cap * mix(1.0, u_warm.y, warm);
  if (m > knee) lit *= (cap - knee > 1.0e-4 ? knee + (cap - knee) * (1.0 - exp(-(m - knee) / (cap - knee))) : cap) / m;
  // A px that keeps to its ramp (material.js): the light moves its tone, by as much as it moves the MIDDLE of the ramp, times the
  // contrast. So all px of a material move alike under one light: its marks keep their distance in deep shade, and the edge of a
  // pool runs clean through them. No cap and no toe: the ramp has its own ends. What follows (glow, gloss, rim, haze, veils) lies over
  // the tone, and the grade shows the step nearest to it in lightness, on the ramp the colour of the light asks for: which, 0 … 2.
  float which = 0.0;
  if (mheld > 0) lit = onRamp(albedo, L + ptL, mheld, which);
  // toe: nothing lit sinks under env.toe (see the header)
  if (u_toe.a > 0.5 && mheld == 0) {
    float tl = max(max(u_toe.r, u_toe.g), u_toe.b), ml = max(max(lit.r, lit.g), lit.b);
    // u_toe.a = 1: soft maximum (the darks all land ON the toe). u_toe.a = 1 + K (K ≥ 1.5): the lift fades as
    // e^(−l / (K·toe)) — slope 1 − 1/K at black, so tones darker than the toe keep most of their separation.
    // toeAlbedo: the lift is scaled by the albedo, its shape is not
    float tk = u_toe2.x > 0.0 ? 1.0 + u_toe2.x * clamp(luma(albedo) * u_toe2.y - 1.0, u_toe2.w, 1.0) : 1.0;
    lit += u_toe.rgb * (tk * (u_toe.a > 1.5 ? exp(-ml / ((u_toe.a - 1.0) * max(tl, 1.0e-5))) : (sqrt(ml * ml + tl * tl) - ml) / max(tl, 1.0e-5)));
  }
  lit += albedo * (aux.g * 4.0 * u_light.y);
  // transl: light through the px (the key its front does not get; the area glow of its own layer position)
  if (mrow.z > 0.0) {
    vec3 thr = sunK * clamp(1.0 - sunN, 0.0, 1.0);
    if (u_areaCount > 0) thr += areaGlow(lp, cls, vec3(1.0), zb);
    lit += albedo * thr * mrow.z;
  }
  // the edge of a body before a lamp: light that comes round it, whatever its paint (a dark outline shows it too)
  lit += g_edge * 0.12;
  // gloss: the light's own colour in flat levels, under the bloom threshold
  if (mrow.y > 0.0) {
    vec3 sp = g_spec + sunK * glossLevel(n, vec3(toSun, 1.0));
    if (max(max(sp.r, sp.g), sp.b) > 0.0) {
      vec3 v = lit + sp * mrow.y;
      if (u_matK.w > 0.0) { float cp = max(u_matK.w, luma(lit)), mv = luma(v); if (mv > cp) v *= cp / mv; }
      lit = v;
    }
  }
  // env.rim: light from behind on the silhouette edge that faces it (play plane and foreground only)
  vec3 rimL = vec3(0.0);
  if (u_rimCol.a > 0.5 && !behind && !munlit && mrim) { rimL = rimLight(px, z); lit = rimAdd(lit, albedo, rimL); }
  // unlit: the albedo is the final tone (the grade undone); nothing above reaches it
  if (munlit) lit = unlitTone(alb.rgb);
  // the line is never dithered (a seam between two palette entries would dot it)
  bool rimLine = u_rimK.z > 0.5 && max(max(rimL.r, rimL.g), rimL.b) > 0.0;

  // ---- depth fog (never on the play plane)
  float d = clamp((z - u_fog.y) / max(1.0 - u_fog.y, 1e-3), 0.0, 1.0);
  float f = behind ? 1.0 - exp(-2.0 * u_fog.x * d * d) : 0.0;
  // a background band's own fog (env.fog.layers): its density on the same curve, or its share outright
  bool fogBand = behind && z > Z_BG_START;
  if (fogBand && u_fogLK[li].x > 0.5) f = u_fogLK[li].x > 1.5 ? u_fogLK[li].y : 1.0 - exp(-2.0 * u_fogLK[li].y * d * d);
  // height: at the pixel's home world y when rigid (the world row it sits behind when it crosses the centre)
  if (u_fog.z != 0.0) f *= exp(-u_fog.z * max((u_fog2.x - (rigid ? hv.y + homeCam.y : world.y)) * u_fog2.y, 0.0));
  if (u_fog.w > 0.0 && f > 0.0) {
    // the pixel's own layer space: mist bands move with the layer they fog, not with the play plane
    vec2 wp = rigid ? floor(lp * 0.5) : floor(((gl_FragCoord.xy - 1.5) + floor(u_camera * parallaxOf(z))) * 0.5);   // 2×2 layer blocks
    // (it stands still: a drifting quantised field re-forms its bands. Mist that moves is a thing of the scene: lobes/lie.js)
    float mn = 0.65 * vnoise(wp * (2.0 * u_fog2.z)) + 0.35 * vnoise(wp * (5.4 * u_fog2.z) + 17.0);
    mn = floor(mn * 6.0 + 0.5) / 6.0;                       // quantised → flat pixel-art bands
    f = clamp(f * (1.0 + u_fog.w * (mn * 2.0 - 1.0) * 2.0), 0.0, 1.0);
  }
  if (u_toe2.z > 0.0 && behind) f *= 1.0 - clamp(aux.g * 4.0 * u_toe2.z, 0.0, 1.0);   // a far emitter's own glow reaches through the haze
  // fog.keepShade: a px in baked key shade takes less of the haze (the dark end of a far plane survives a day haze)
  if (u_misc.w > 0.0 && shade > 0.0) f *= 1.0 - u_misc.w * shade;
  vec3 fogCol = mix(u_fogNear, u_fogFar, d);
  if (fogBand && u_fogL[li].a > 0.5) fogCol = u_fogL[li].rgb;
  // fog.hue: the haze takes on the material's own hue (its luma unchanged), so a warm far mass in bright daylight stays
  // warm and lighter instead of going to the fog's grey
  if (u_far2.w > 0.0 && f > 0.0) fogCol *= mix(vec3(1.0), clamp(albedo / max(luma(albedo), 1.0e-3), vec3(0.0), vec3(2.5)), u_far2.w);
  vec3 c = mix(lit, fogCol, f);
  // fog.form: the fog veils the body but keeps this share of the key's modelling (lit ledges, shaded flanks) — a
  // function of the pixel's own normal and depth, so it stays rigid
  if (u_far.w > 0.0 && f > 0.0 && !munlit) c = max(c + albedo * sunMod * (f * u_far.w), vec3(0.0));

  // ---- shafts live between zNear..zFar: the play plane occludes them, far layers are washed
  float shW = smoothstep(u_shaft.x, u_shaft.y, z);
  if (u_barA.x > 0.5) shW = z > u_barD.x ? 1.0 : 0.0;       // bars: one plane; what is behind it receives the whole level
  // sun.farShadowAir: shafts and sun pools do not undo a baked shade
  float through = u_misc.z < 1.0 && shade > 0.0 ? mix(1.0, u_misc.z, shade) : 1.0;
  vec3 air = hazeOver(c, shafts * (shW * through));
  if (u_areaCount > 0 && z >= Z_AIR) air += areaGlow(lp, cls, min(albedo * 4.0, vec3(2.0)), zb) * through;
  c += air;
  c += airOver(c); air += g_airT.x > 0.0 ? airOver(vec3(0.0)) : g_air;   // (the beams stand in front of the layer, shade and all)

  if (u_mode == 1) c = fogCol * f;
  else if (u_mode == 2) c = L + ptL + rimL;
  else if (u_mode == 3) c = air;
  // a = 1 where a point light lights the surface: the grade pass does not dither there
  vec3 lampL = max(ptL, g_air);
  o = vec4(c, rimLine || g_airT.x > 0.0 || max(max(lampL.r, lampL.g), lampL.b) > 0.02 ? 1.0 : 0.0);
  if (munlit) o.a = 2.0;                                    // a fixed tone: the grade adds no bloom and no dither
  else if (mheld > 0) o.a += 4.0 + 2.0 * which;             // it keeps to its ramp: that one (lut.glsl.js SURF)
  o.a = flagOut(o.a);
}
`;
      LAMP_MAP_FS = /* glsl */
      `${HEADER}
${BAYER}
${NOISE}
${LAMPS}
uniform ivec4 u_at;
uniform float u_scale;      // the map holds the light × this
out vec4 o;
void main() {
  ivec2 t = ivec2(gl_FragCoord.xy) - u_at.xy, lp = t + u_at.zw;
  vec4 aux = texelFetch(u_aux, t, 0);
  g_dith = bayer4(lp);
  if (u_ptW.x > 0.0) { vec2 wq = vec2(lp) * u_ptW.w; g_wob = 0.62 * vnoise(wq) + 0.38 * vnoise(wq * 2.3 + 31.7) - 0.5; }
  o = vec4(pointLight(vec2(t) + 0.5, (aux.ba * 255.0 - 128.0) / 127.0, texelFetch(u_scene, t, 0).a >= 0.5, false, floor(aux.r * 255.0 + 0.5), true, 0.0) * u_scale, 0.0);
}
`;
    }
  });

  // engine/gfx/passes/composite.js
  var COMPOSITE_MODE, LIGHT_KIND, LIGHT_NAMES, COOKIES, TURN, HALF_TURN, AIR_END, createLightShape, NONE3;
  var init_composite = __esm({
    "engine/gfx/passes/composite.js"() {
      init_air();
      init_gl();
      init_composite_glsl();
      init_common_glsl();
      init_gbuffer();
      init_material();
      init_depth();
      init_extract();
      COMPOSITE_MODE = Object.freeze({ normal: 0, fog: 1, light: 2, haze: 3 });
      LIGHT_KIND = Object.freeze({ plain: 0, point: 1, spark: 2, glow: 3, spot: 4, tube: 5, pane: 6 });
      LIGHT_NAMES = Object.freeze(["plain", "point", "spark", "glow", "spot", "tube", "pane"]);
      COOKIES = /** @type {Readonly<Record<string, readonly [number, number, number]>>} */
      Object.freeze({
        bars: [1, 6, 0.5],
        grid: [2, 4, 0.8],
        rings: [3, 6, 0.5],
        leaves: [4, 7, 0.6],
        slots: [5, 7, 0.4]
      });
      TURN = 2 * Math.PI;
      HALF_TURN = 2 * 90;
      AIR_END = Math.log(AIR_STEPS.power / AIR_LAST[1]);
      createLightShape = () => ({
        on: 0,
        z: 0,
        land: true,
        scatter: 0,
        front: 0,
        back: 0,
        lift: 0,
        dx: 0,
        dy: 1,
        share: 0,
        ca: 1,
        cookie: 0,
        detail: 0,
        hx: 0,
        hy: 0,
        mx: 0,
        my: 0,
        mask: (
          /** @type {CookieMask | null} */
          null
        ),
        lit: 1,
        from: 0,
        to: 0,
        far: 0,
        ux: 0,
        uy: 0,
        vx: 0,
        vy: 0,
        b0: 0,
        bu: 0,
        bv: 0,
        side: 0,
        row: 0
      });
      NONE3 = Object.freeze([0, 0, 0]);
    }
  });

  // engine/gfx/shaders/fx.glsl.js
  var PART_MAX, TONE_SETS, TONES, FX_FS;
  var init_fx_glsl = __esm({
    "engine/gfx/shaders/fx.glsl.js"() {
      init_common_glsl();
      PART_MAX = 24;
      TONE_SETS = 16;
      TONES = 4;
      FX_FS = /* glsl */
      `${HEADER}
${SRGB}
${THIN_LINE}
${BAYER}
${ORDERED8}
${NOISE}
#ifdef FX_HELD
flat in ivec4 v_held;
#endif
flat in vec4 v_g0;
flat in vec4 v_g1;
flat in vec4 v_g2;
flat in vec4 v_g3;
flat in vec4 v_g4;
flat in vec4 v_g5;
flat in vec4 v_color;
flat in ivec4 v_flags;
uniform sampler2D u_aux;
uniform sampler2D u_mat;      // gMat: r = material id
uniform sampler2D u_matTab;   // the material table (a = reflect)
uniform sampler2D u_sun;
uniform sampler2D u_giTex;
uniform vec2 u_invBuf;
uniform vec3 u_ambient;
uniform vec3 u_sunColor;
uniform vec4 u_gi;          // x = GI intensity
uniform float u_giRange;    // > 0: u_giTex is RGBA8 sqrt-encoded (rgb·rgb·range)
uniform sampler2D u_darkMap; // the composite's darkness map (world space; see composite.glsl.js DARKNESS)
uniform vec4 u_darkRect;    // xy = world px of the map's top-left, zw = 1 / map size in px
uniform vec4 u_dark;        // x = env.dark, y = darkAmbient, w = 1 when a map is on
uniform vec3 u_farNear;     // the light behind the play plane (constant per depth, renderer E.far*): ambient near …
uniform vec3 u_farFar;      // … and far,
uniform vec4 u_farBand[3];  // ambient.bg1 / bg2 / bg3, a = 1 when set,
uniform vec3 u_farKey;      // the key on a flat px,
uniform vec4 u_farGi;       // the constant GI, a = how fast it falls off behind the wall
uniform vec2 u_origin;      // world px of buffer px (0, 0) (shared with the vertex shader)
uniform vec2 u_camF;        // the frame's float camera (layer anchoring: floor(camF · parallax), as the G-buffer does)
uniform float u_floorZ;     // env.lights.floor: depth byte of the floor
uniform vec4 u_tones[${TONE_SETS * TONES}];   // veilStyle tones, a set after the other: sRGB, a = tones in the set
uniform int u_partN;        // FxBatch.part(): places the veils give way,
uniform vec4 u_part[${PART_MAX}];    // centre (buffer px) and 1 / radii,
uniform float u_partK[${PART_MAX}];  // how far each is open
uniform sampler2D u_scene;  // the frame before this pass (blend 'mix', shimmer, refract); a 1×1 stand-in when nothing reads it
#ifdef FX_HELD
layout(location = 0) out vec4 o;
layout(location = 1) out vec4 o_tag;   // the ramp tag (see the header)
uniform int u_cover;                   // 1 = a surface of the frame keeps to a ramp: say which px a mark covers
float g_share = -1.0;                  // what a mark that writes whole px (blend 'mix', SHIMMER, REFRACT) hides of one
#else
out vec4 o;
#endif
float g_cover = 1.0;        // the mark's own alpha at this px

// linear rgb ↔ Oklab (blend 'mix'). The matrices are Björn Ottosson's Oklab (published as public domain / MIT).
vec3 toOklab(vec3 c) {
  c = max(c, vec3(0.0));
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  l = pow(l, 1.0 / 3.0); m = pow(m, 1.0 / 3.0); s = pow(s, 1.0 / 3.0);
  return vec3(0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
              1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
              0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}
vec3 fromOklab(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return max(vec3(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
                  -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
                  -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s), vec3(0.0));
}
// caustic: F2 − F1 and F3 − F1 of a cellular field whose feature points circle (radius 0.3 cell) with phase; causticAt
// samples it at layer px lp (warped by a coarse noise so the net is organic)
vec2 causticF(vec2 u, float phase, int seed) {
  vec2 i = floor(u);
  float f1 = 9.0, f2 = 9.0, f3 = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 c = ivec2(i) + ivec2(x, y);
    float h1 = hash21(c + ivec2(seed * 31, 0)), h2 = hash21(c + ivec2(0, seed * 31 + 7919));
    float ang = 6.2831853 * (phase + h1);
    vec2 q = vec2(c) + 0.5 + 0.22 * vec2(h1 - 0.5, h2 - 0.5) + 0.3 * vec2(cos(ang), sin(ang + 6.2831853 * h2));
    float d = length(q - u);
    if (d < f1) { f3 = f2; f2 = f1; f1 = d; } else if (d < f2) { f3 = f2; f2 = d; } else if (d < f3) f3 = d;
  }
  return vec2(f2 - f1, f3 - f1);
}

// value noise whose lattice repeats every w cells in x and y (w = 0: no repeat) — a drift of w cells is seamless
float vnoiseW(vec2 p, float w) {
  vec2 i = floor(p), f = p - i, j = i + 1.0;
  f = f * f * (3.0 - 2.0 * f);
  if (w > 0.5) { i -= w * floor(i / w); j -= w * floor(j / w); }   // float mod: defined for negative cells too
  ivec2 i0 = ivec2(i), i1 = ivec2(j);
  float a = hash21(i0), b = hash21(ivec2(i1.x, i0.y)), c = hash21(ivec2(i0.x, i1.y)), d = hash21(i1);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
vec2 causticAt(vec2 lp, vec2 cell, float phase, int seed) {
  vec2 u = lp / cell;
  u += (vec2(vnoiseW(lp / (cell * 2.7), 0.0), vnoiseW(lp / (cell * 2.7) + 19.7, 0.0)) - 0.5) * 0.7;
  return causticF(u, phase, seed);
}
// the light of a lit mark at depth z behind the play plane
vec3 farLight(float z) {
  int li = z < Z_BG_SPLIT1 ? 0 : z < Z_BG_SPLIT2 ? 1 : 2;
  vec3 L = z > Z_BG_START && u_farBand[li].a > 0.5 ? u_farBand[li].rgb : mix(u_farNear, u_farFar, clamp((z - Z_FRONT) / (Z_FAR - Z_FRONT), 0.0, 1.0));
  return L + u_farKey + u_farGi.rgb * exp((Z_WALL - z) * u_farGi.a);
}
// world px of buffer px → the px of a layer with parallax par (the layer's own position: rigid under camera moves)
vec2 layerPx(vec2 p, float par) {
  vec2 w = u_origin + floor(p);
  return w - (u_origin + 1.0) + floor(u_camF * par);
}
// the hem: px it waves by (0 = none), shine, which edge (1 the lower), core
vec4 veilHem() {
  float h = abs(v_g5.y);
  if (h < 2.0) return vec4(0.0, 0.0, 1.0, v_g5.y);
  float core = mod(h, 2.0), code = (h - core) * 0.5, px = mod(code, 256.0);
  return vec4(px, (code - px) / 4096.0, sign(v_g5.y), core);
}
// g2.z = levels + 16 · (wrap + 1024 · tone set)
float veilWrap() { return mod(floor(v_g2.z / 16.0), 1024.0); }
// the style's grain and streaks (packed in g2.w)
float veilGrain() { return v_g2.w < 4.0 ? v_g2.w : mod(v_g2.w, 4.0); }
float veilStreaks() { return v_g2.w < 4.0 ? 0.0 : floor(v_g2.w / 4.0) / 63.0; }
float g_hem = 1.0e6;        // px from the hem line at the last px veilShape() was asked about (a curtain's own px only)
// how much of a curtain is left t px from its edge: the edge lifted by a slow noise, rays of uneven height above it.
// d = px of the sheet from the edge at rest, H = its height, x = the drifting layer px along it
float curtain(float d, float H, float x, float wavePx) {
  float w = veilWrap(), cx = max(v_g2.x, 1.0), k = w > 0.5 ? max(2.0, floor(w / 8.0 + 0.5)) : 0.0, u = x / (k > 0.0 ? w * cx / k : 8.0 * cx);
  float t = d - wavePx * (0.7 * vnoiseW(vec2(u, 3.5), k) + 0.3 * vnoiseW(vec2(u * 3.0, 7.5), k * 3.0));
  g_hem = t;
  if (t < 0.0) return 0.0;
  float fall = 1.0 - min(t / max(H * (0.45 + 0.55 * vnoiseW(vec2(u * 2.0, 11.5), k * 2.0)), 1.0), 1.0);
  // folds: the grain leaves stretches of the sheet, hem and all, faint or dark
  return fall * (0.4 + 0.6 * fall) * clamp((vnoiseW(vec2(u, 15.5), k) - 0.32 * veilGrain()) / 0.3 + 0.15, 0.0, 1.0);
}
// veil shape: 1 inside … 0 outside, edge (share of the radius) wide; fade = thinning along a plume (0 elsewhere)
float veilShape(vec2 p, vec2 lp, out float along) {
  along = 0.0;
  if (v_flags.x == 7 && v_g4.w >= 2048.0) return abs(p.x - v_g0.x) < v_g0.z ? 1.0 : 0.0;      // a piece of a ground line
  float e;
  vec4 hem = veilHem();
  if (hem.x > 0.0) {
    float d, H, side;
    if (v_flags.x == 9) {
      vec2 a = v_g0.xy, ax = v_g0.zw - a, nrm = vec2(-ax.y, ax.x);
      float l2 = max(dot(ax, ax), 1e-4), len = sqrt(l2);
      nrm /= len;
      vec2 q = p - a;
      float s = dot(q, ax) / l2, sc = clamp(s, 0.0, 1.0), r = max(mix(v_g4.x, v_g4.y, sc), 0.5);
      float n = (dot(q, nrm) - v_g4.z * sc * sc) * (nrm.y < 0.0 ? -1.0 : 1.0) * hem.z;
      d = r - n; H = 2.0 * r;
      side = min(s, 1.0 - s) * len / max(v_g3.x * r, 1e-3);
      along = sc * v_g4.w;
    } else {
      vec2 c = p - v_g0.xy;
      float hy = v_flags.x == 7 ? v_g0.w : v_g0.w * sqrt(max(1.0 - c.x * c.x / max(v_g0.z * v_g0.z, 1e-3), 0.0));
      d = hy - c.y * hem.z; H = 2.0 * hy;
      side = (v_g0.z - abs(c.x)) / max(v_g3.x * min(v_g0.z, v_g0.w), 1e-3);
    }
    if (side <= 0.0 || d < 0.0 || d > H) return 0.0;
    return min(side, 1.0) * curtain(d, H, lp.x + v_g1.z, hem.x);
  }
  if (v_flags.x == 9) {
    vec2 a = v_g0.xy, ax = v_g0.zw - a;
    float l2 = max(dot(ax, ax), 1e-4), len = sqrt(l2);
    vec2 q = p - a, nrm = vec2(-ax.y, ax.x) / len;
    float s = dot(q, ax) / l2, sc = clamp(s, 0.0, 1.0);
    float r = max(mix(v_g4.x, v_g4.y, sc), 0.5);
    float dp = abs(dot(q, nrm) - v_g4.z * sc * sc) / r;
    float da = s < 0.0 ? -s * len / max(v_g4.x, 0.5) : s > 1.0 ? (s - 1.0) * len / max(v_g4.y, 0.5) : 0.0;
    e = (1.0 - length(vec2(dp, da))) / max(v_g3.x, 1e-3);
    along = sc * v_g4.w;
  } else {
    if (v_flags.x == 7) {
      // box: a rim of the same thickness on every side (edge × the smaller half size), so a long bank fades only at
      // its ends, not across its whole length
      vec2 d = v_g0.zw - abs(p - v_g0.xy);
      e = min(d.x, d.y) / max(v_g3.x * min(v_g0.z, v_g0.w), 1e-3);
    } else {
      vec2 q = (p - v_g0.xy) / max(v_g0.zw, vec2(1e-3));
      e = (1.0 - length(q)) / max(v_g3.x, 1e-3);
    }
  }
  return clamp(e, 0.0, 1.0);
}
// a sheet that stands on a line, the piece over one run of columns: how dense it is at p, where its noise is read (px along the
// sheet, px up it), and how many px of the sheet one column covers
float pathShape(vec2 p, out vec2 at, out float run) {
  at = vec2(0.0); run = 1.0;
  float dx = v_g0.z - v_g0.x;
  if (p.x < min(v_g0.x, v_g0.z) || p.x >= max(v_g0.x, v_g0.z)) return 0.0;
  float f = clamp((p.x - v_g0.x) / dx, 0.0, 1.0), foot = mix(v_g0.y, v_g0.w, f), h = mix(v_g4.x, v_g4.y, f);
  float d = h < 0.0 ? p.y - foot : foot - p.y, H = abs(h);
  if (d < 0.0 || d > H) return 0.0;
  at = vec2(mix(v_g4.z, v_g4.w, f) + v_g1.z, v_g1.w - d);
  run = max(abs((v_g4.w - v_g4.z) / dx), 1e-3);
  float s = curtain(d, H, at.x, veilHem().x) * max(mix(v_g1.x, v_g3.z, f), 0.0), m = (v_g0.w - v_g0.y) / dx;
  if (v_g5.w > 0.5) { float b = floor(v_g5.w / 4096.0); s *= smoothstep(0.0, 1.0, mix(v_g5.w - b * 4096.0, b, f) / 4095.0); }   // toward a turn or an end
  if (v_g3.x > 0.0) s *= smoothstep(0.0, 1.0, g_hem / (v_g3.x * max(H, 1.0)));
  // the bright edge is as thick across a steep line as across a level one, and no longer than the line itself
  bool on = veilHem().y > 0.0 && (h < 0.0 ? p.y < max(v_g0.y, v_g0.w) + 2.0 : p.y > min(v_g0.y, v_g0.w) - 2.0);
  g_hem = on ? g_hem / sqrt(1.0 + m * m) : 1.0e6;
  return s;
}
// veil density at buffer px p / layer px lp — 0..1
float veilDensity(vec2 p, vec2 lp) {
  float along = 0.0, run = 0.0;
  bool path = v_flags.x == 14;
  vec2 at;
  float sh = path ? pathShape(p, at, run) : veilShape(p, lp, along);
  if (sh <= 0.0) return 0.0;
  if (v_flags.x != 9 && !path && v_g4.x > 0.0) {
    float keep = 1.0;
    for (int i = 0; i < ${PART_MAX}; i++) {
      if (i >= u_partN) break;
      vec2 q = (p - u_part[i].xy) * u_part[i].zw;
      float d = dot(q, q);
      if (d < 1.0) keep *= 1.0 - v_g4.x * u_partK[i] * smoothstep(0.0, 0.7, 1.0 - d);
    }
    sh = min(sh, 1.0) * keep;                          // (the noise below breaks the new rim like the veil's own)
    if (sh <= 0.0) return 0.0;
  }
  vec2 u = path ? at : lp + v_g1.zw;
  float w = veilWrap();
  if (v_g5.w != 0.0 && !path) { float cs = cos(v_g5.w), sn = sin(v_g5.w); u = vec2(cs * u.x - sn * u.y, sn * u.x + cs * u.y); w = 0.0; }
  u /= max(v_g2.xy, vec2(1.0));
  vec3 n3 = vec3(vnoiseW(u, w), vnoiseW(u * 2.0 + 17.3, w * 2.0), vnoiseW(u * 4.0 + 41.7, w * 4.0));
  float n;
  if (path) {                                        // an octave finer than two columns goes: it would flicker as the sheet turns
    vec3 px = max(v_g2.x, 1.0) / run * vec3(1.0, 0.5, 0.25);
    n = 0.5 + dot((n3 - 0.5) * smoothstep(vec3(0.8), vec3(2.0), px), vec3(0.55, 0.3, 0.15));
  } else n = n3.x * 0.55 + n3.y * 0.3 + n3.z * 0.15;
  n = smoothstep(0.22, 0.78, n);                     // full contrast: the noise really carves
  float g = veilGrain(), st = veilStreaks();
  if (st > 0.0) sh *= (1.0 - 0.88 * st * (1.0 - n)) * (1.0 + 0.3 * st);   // streaks: lighter and darker, never a hole
  // grain 0: the shape alone; 1: noise carves holes in the body and breaks the rim
  float dn = clamp(sh * (1.0 + 0.5 * g) - g * (1.0 - n) * 0.9 - along, 0.0, 1.0);
  // core: a solid body inside the rim (full where sh = 1); its border (sh ≈ 0.4–0.85) wobbles with the noise, never a
  // ruled inset line
  float core = veilHem().w;
  if (core > 0.0) dn = max(dn, core * clamp((sh - 0.62 + 0.45 * (n - 0.5)) / 0.12, 0.0, 1.0) * (1.0 - along));
  return dn;
}

// A VEIL THAT LIES ON THE GROUND (veilStyle low, ground: g4.w = low + 1024 · kind, g4.yz), at buffer px p / layer px lp.
// On a floor seen from above one looks DOWN through it: from the px at p, h px over its foot, up to the eye, past what stands
// over the floor in front of it, a row lower for every px of height and ever thinner. Three samples of that way, each a third
// of all there is. From the side the way is level, and what counts is the height over the mist's own ground
float lyingDensity(vec2 p, vec2 lp) {
  float low = mod(v_g4.w, 1024.0), h;
  if (v_g4.w >= 2048.0) {
    float f = (p.x - v_g0.x + v_g0.z) / (2.0 * v_g0.z);
    if (p.y > mix(v_g0.y, v_g0.w, f)) return 0.0;
    h = mix(v_g4.y, v_g4.z, f) - u_origin.y - p.y;
    return exp(-max(h, 0.0) / low) * veilDensity(p, lp);
  }
  float zb = floor(texelFetch(u_aux, ivec2(p), 0).r * 255.0 + 0.5);
  h = max(v_g4.w >= 1024.0 ? v_g4.y - v_g4.z * zb - u_origin.y - p.y : (v_g4.y > 0.5 ? v_g4.y : u_floorZ) - zb, 0.0);
  float left = exp(-h / low), sum = 0.0;
  if (left < 0.02) return 0.0;
  for (int i = 0; i < 3; i++) {
    vec2 d = vec2(0.0, h + low * (i == 0 ? 0.18 : i == 1 ? 0.69 : 1.79));
    sum += veilDensity(p + d, lp + d);
  }
  return left * sum / 3.0;
}

#ifdef FX_HELD
void shade() {
#else
void main() {
#endif
  vec2 p = gl_FragCoord.xy;
  int type = v_flags.x;
  float a = v_color.a, on = 1.0;
  if ((v_flags.z & 2) != 0) {
    // on material: only where the px's material reflects, by its reflect share
    int mid = int(texelFetch(u_mat, ivec2(p), 0).r * 255.0 + 0.5);
    on = mid > 0 ? texelFetch(u_matTab, ivec2(mid, 0), 0).a : 0.0;
    if (on <= 0.0) discard;
  }
  float shadeMul = 1.0;
  vec3 ink = v_color.rgb;
  if (type == 10) {
    // SHIMMER: whole-px sideways shift of the frame, rows anchored to the layer
    if (p.x < v_g0.x || p.y < v_g0.y || p.x >= v_g0.z || p.y >= v_g0.w) discard;
    vec2 lp = layerPx(p, v_g2.w);
    float rowH = max(v_g2.x, 1.0);
    int row = int(floor(lp.y / rowH)), sd = int(v_g1.w);
    float h0 = hash21(ivec2(row, sd + 3));
    float seg = v_g2.y > 0.5 ? floor((lp.x + h0 * v_g2.y) / v_g2.y) : 0.0;
    float h1 = hash21(ivec2(row, int(seg) * 13 + sd)), h2 = hash21(ivec2(int(seg) * 7 + sd, row + 911));
    float w = 0.65 * sin(6.2831853 * (v_g1.z + h1)) + 0.35 * sin(6.2831853 * (2.0 * v_g1.z + h2));
    vec2 hs = (v_g0.zw - v_g0.xy) * 0.5;
    vec2 dd = hs - abs(p - (v_g0.xy + hs));
    float rim = clamp(min(dd.x, dd.y) / max(v_g2.z * min(hs.x, hs.y), 1e-3), 0.0, 1.0);
    float dx = floor(v_g1.x * rim * w + 0.5);
    if (abs(dx) < 0.5) discard;
    ivec2 px = ivec2(p), src = px + ivec2(int(dx), 0);
    ivec2 bs = textureSize(u_scene, 0);
    if (src.x < 0 || src.x >= bs.x) discard;
    if (v_flags.w > 0) {
      float zb = floor(texelFetch(u_aux, px, 0).r * 255.0 + 0.5), zs = floor(texelFetch(u_aux, src, 0).r * 255.0 + 0.5);
      if ((zb > 0.5 && zb < float(v_flags.w) - 0.5) || (zs > 0.5 && zs < float(v_flags.w) - 0.5)) discard;
    }
    o = vec4(texelFetch(u_scene, src, 0).rgb, 1.0) * on;
#ifdef FX_HELD
    g_share = 0.0;
#endif
    return;
  }
  if (type == 13) {
    // REFRACT: the frame moved by whole px. Rows stay inside the rect (nothing above the waterline or under the floor is
    // pulled in); both px must lie on the play plane, no nearer than the style's z, and inside its receiver band
    if (p.x < v_g0.x || p.y < v_g0.y || p.x >= v_g0.z || p.y >= v_g0.w) discard;
    ivec2 px = ivec2(p), bs = textureSize(u_scene, 0);
    ivec2 src = ivec2(px.x - int(v_g1.x), clamp(px.y - int(v_g1.z), int(v_g0.y), int(v_g0.w) - 1));
    if (src.x < 0 || src.y < 0 || src.x >= bs.x || src.y >= bs.y) discard;
    vec2 zz = floor(vec2(texelFetch(u_aux, px, 0).r, texelFetch(u_aux, src, 0).r) * 255.0 + 0.5);
    float lo = max(PLAY_Z_MIN * 255.0, float(v_flags.w)) - 0.5, hi = Z_BEHIND * 255.0;
    if (v_g5.x > 0.5) {
      float zn = floor(v_g5.x / 256.0);
      lo = max(lo, zn - 0.5); hi = min(hi, v_g5.x - zn * 256.0 + 0.5);
    }
    if (min(zz.x, zz.y) < lo || max(zz.x, zz.y) > hi) discard;
    o = vec4(texelFetch(u_scene, src, 0).rgb, 1.0) * on;
#ifdef FX_HELD
    g_share = 0.0;
#endif
    return;
  }
  vec3 mirrorC = vec3(1.0);
  if (type == 12) {
    // MIRROR: the frame above the waterline, flipped into the band below it, broken into rows
    if (p.x < v_g0.x || p.y < v_g0.y || p.x >= v_g0.z || p.y >= v_g0.w) discard;
    // q = (along the line, across it): the line runs along x (axis y) or along y (axis x)
    bool ax = v_g3.z > 0.5;
    vec2 q = ax ? p.yx : p.xy;
    vec2 lo = ax ? v_g0.yx : v_g0.xy, hi2 = ax ? v_g0.wz : v_g0.zw;
    float wl = floor(v_g1.x + 0.5) - (ax ? u_origin.x : u_origin.y);   // the mirror line in buffer rows (columns)
    // the rect lies past the line (below a floor line, right of a pane's edge) or wholly before it: it shows the other
    // side. A rect that STRADDLES the line counts as past it (its rows before the line draw nothing)
    bool past = hi2.y > wl;
    float d = past ? floor(q.y) - wl : wl - 1.0 - floor(q.y);
    if (d < 0.0) discard;
    float rowH = max(v_g2.x, 1.0), row = floor(d / rowH);
    float t = clamp(d / max(v_g4.z > 0.5 ? v_g4.z : past ? hi2.y - max(lo.y, wl) : min(hi2.y, wl) - lo.y, 1.0), 0.0, 1.0);
    // which throw of the breaks this is: one for all (a whole phase), or (g5.w = n) for each break its own, 0 .. n round and round
    ivec2 key = ivec2(int(row), int(v_g1.w) + 5003);
    if (v_g5.w < 0.5) key.x += int(floor(v_g1.z)) * 7919;
    float runL = floor(v_g4.w);
    ivec2 brk = key;
    if (runL > 0.5) {                                                  // breaks in runs along the line, each row's of its own length and start
      float at = floor(q.x) + (ax ? u_origin.y : u_origin.x) - floor(fract(v_g4.w) * 4096.0 + 0.5);
      int cell = int(floor((at + hash21(key + ivec2(0, 6133)) * runL) / max(runL * (0.5 + hash21(key + ivec2(0, 3301))), 1.0)));
      brk = key + ivec2(cell * 131 + 17, 0);
    }
    if (v_g5.w > 0.5) brk.x += int(mod(floor(v_g1.z + hash21(brk + ivec2(0, 4111))), v_g5.w)) * 7919;
    float h1 = hash21(brk + ivec2(0, runL > 0.5 ? 2203 : 0)), h2 = hash21(brk + ivec2(0, runL > 0.5 ? 9311 : 9187));
    if (h1 < v_g2.z * t) discard;                                      // dropped rows show the surface as it is
    float dx = floor((h2 * 2.0 - 1.0) * v_g2.y * (0.3 + 0.7 * t) + 0.5) + v_g3.w;
    float al = floor(q.x) + dx;
    if (v_g4.y > 1.5) { float sm = max(floor(v_g4.y * t + 0.5), 1.0); al = floor(al / sm) * sm + floor(sm * 0.5); }
    float off = floor(d * max(v_g2.w, 0.05));
    float ac = past ? wl - 1.0 - off : wl + off;
    ivec2 src = ax ? ivec2(int(ac), int(al)) : ivec2(int(al), int(ac));
    a *= 1.0 - clamp(v_g4.x, 0.0, 1.0) * t;
    ivec2 bs = textureSize(u_scene, 0);
    if (src.x < 0 || src.y < 0 || src.x >= bs.x || src.y >= bs.y) discard;
    float zs = floor(texelFetch(u_aux, src, 0).r * 255.0 + 0.5);
    if (zs < 0.5) discard;                                             // nothing there to reflect
    if (v_g3.x > 0.5 || v_g3.y > 0.5) { if (zs < v_g3.x - 0.5 || zs > v_g3.y + 0.5) discard; }
    mirrorC = texelFetch(u_scene, src, 0).rgb;
  } else if (type == 0) {
    float d = length(p - v_g0.xy) / max(v_g0.z, 1e-3);
    if (d >= 1.0) discard;
    a *= pow(1.0 - d, v_g0.w);
  } else if (type == 1) {
    if (p.x < v_g0.x || p.y < v_g0.y || p.x >= v_g0.z || p.y >= v_g0.w) discard;
  } else if (type == 2) {
    if (v_g1.x <= 0.0) {
      if (!thinLine(p, v_g0.xy, v_g0.zw, false)) discard;
    } else {
      vec2 pb = p + vec2(1.0 / 256.0, 1.0 / 512.0);
      vec2 ab = v_g0.zw - v_g0.xy, q = pb - v_g0.xy;
      float h = clamp(dot(q, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
      vec2 e = q - ab * h;
      if (dot(e, e) > v_g1.x * v_g1.x) discard;
    }
  } else if (type == 5) {
    vec2 q = p - v_g0.xy;
    q.y /= max(v_g1.z, 1e-3);
    float d2 = dot(q, q), ri = max(v_g0.z - v_g0.w, 0.0);
    if (d2 > v_g0.z * v_g0.z || (ri > 0.0 && d2 <= ri * ri)) discard;
  } else if (type == 3) {
    vec2 q = p - v_g0.xy;
    if (dot(q, q) > v_g0.z * v_g0.z) discard;
  } else if (type == 6 || type == 7 || type == 9 || type == 14) {
    vec2 lp = layerPx(p, v_g3.y);
    float levels = max(mod(v_g2.z, 16.0), 1.0);
    bool lies = type <= 7 && v_g4.w > 0.0;
    float dn = lies ? lyingDensity(p, lp) : veilDensity(p, lp);
    if (g_hem < 2.0) { dn = min(dn * 1.15, 1.0); shadeMul = 1.0 + veilHem().y; }   // (a curtain's bright edge)
    float th = bayer4(ivec2(lp)) - 0.5;
    float lv = clamp(floor(dn * levels + 0.5 + th * v_g3.w), 0.0, levels);
    if (lv < 0.5) discard;
    a *= lv / levels;
    int set = int(v_g2.z / 16384.0);
    if (set > 0) {                                                     // the tone of its own thickness, thin → dense
      float n = u_tones[(set - 1) * ${TONES}].a;
      ink = u_tones[(set - 1) * ${TONES} + int(floor((lv - 1.0) / max(levels - 1.0, 1.0) * (n - 1.0) + 0.5))].rgb;
    }
    if (v_g3.z != 0.0 && type != 14) {
      // lit side: the density falls toward the light → this px is on the edge that faces it
      vec2 L = vec2(cos(v_g1.x), sin(v_g1.x)) * max(2.0, min(v_g2.x, v_g2.y) * 0.35);
      float g = dn - (lies ? lyingDensity(p + L, lp + L) : veilDensity(p + L, lp + L));
      float side = clamp(floor(g * 4.0 + 0.5 + th * 0.6), -1.0, 1.0);
      shadeMul *= 1.0 + v_g3.z * side;
    }
  } else if (type == 8) {
    float rowH = max(floor(v_g2.w), 1.0), from = fract(v_g2.w) / 0.99;
    int sd = int(v_g1.x + 0.5);                          // 0 down, 1 right, 2 up, 3 left
    bool sideways = sd == 1 || sd == 3;
    float y = sd == 0 ? p.y - v_g0.y : sd == 2 ? v_g0.y - p.y : sd == 1 ? p.x - v_g0.x : v_g0.x - p.x;
    if (y < 0.0 || y >= v_g0.z) discard;
    float row = floor(y / rowH), t = (row * rowH) / max(v_g0.z, 1.0);   // 0 at the root … 1 at the tip
    ivec2 key = ivec2(int(row), int(v_g1.z));
    key.x += 7919 * int(v_g5.w > 0.5 ? mod(floor(v_g1.w + hash21(key + ivec2(0, 4111))), v_g5.w) : v_g1.w);
    float h1 = hash21(key), h2 = hash21(key + ivec2(0, 9187));
    if (h1 < mix(from, v_g2.x, t)) discard;                           // breaks: from the root's share to the tip's
    float hw = max(0.5, v_g0.w * (1.0 - v_g2.z * t) * (0.6 + 0.8 * h2));
    float cx = (sideways ? v_g0.y : v_g0.x) + (h2 - 0.5) * 2.0 * v_g2.y * (0.3 + t);
    if (abs(floor(sideways ? p.y : p.x) + 0.5 - cx) > hw) discard;
    a *= 1.0 - 0.6 * t;
  } else if (type == 11) {
    // CAUSTIC: net lines + knots, broken by grain, thinned (dithered) by the rim and the top → bottom fade
    if (p.x < v_g0.x || p.y < v_g0.y || p.x >= v_g0.z || p.y >= v_g0.w) discard;
    vec2 lp = layerPx(p, v_g3.z), cell = max(v_g2.xy, vec2(2.0));
    int sd = int(v_g1.w);
    // the field at this px and one px right / down: distance to a border in PX = value / gradient (any cell aspect)
    vec2 F = causticAt(lp, cell, v_g1.z, sd);
    vec2 Fx = causticAt(lp + vec2(1.0, 0.0), cell, v_g1.z, sd) - F, Fy = causticAt(lp + vec2(0.0, 1.0), cell, v_g1.z, sd) - F;
    float dl = F.x / max(length(vec2(Fx.x, Fy.x)), 1e-4), dk = F.y / max(length(vec2(Fx.y, Fy.y)), 1e-4);
    float wl = v_g1.x * 0.5;
    bool knot = dk < wl * 2.2;
    if (dl >= wl && !knot) discard;
    if (!knot && vnoiseW(lp / (cell * 1.3) + vec2(float(sd) * 3.1, 5.0), 0.0) < v_g2.z) discard;
    vec2 hs = (v_g0.zw - v_g0.xy) * 0.5;
    vec2 dd = hs - abs(p - (v_g0.xy + hs));
    float rim = clamp(min(dd.x, dd.y) / max(v_g2.w * min(hs.x, hs.y), 1e-3), 0.0, 1.0);
    float ty = clamp((p.y - v_g0.y) / max(v_g0.w - v_g0.y, 1.0), 0.0, 1.0);
    float keep = rim * mix(v_g3.x, v_g3.y, ty);
    if (keep < 0.999 && keep <= vnoiseW(lp / (cell * 0.6) + 31.7, 0.0)) discard;   // whole stretches drop out
    a *= knot ? 1.0 : 0.55;
  }
  ivec2 px = ivec2(p);
  if (v_flags.w > 0 || v_g5.x > 0.5) {
    float zb = floor(texelFetch(u_aux, px, 0).r * 255.0 + 0.5);
    // hidden behind anything nearer in the G-buffer
    if (v_flags.w > 0 && zb > 0.5 && zb < float(v_flags.w) - 0.5) discard;
    // receiver band: only on px of that depth band (empty px never match)
    if (v_g5.x > 0.5) {
      float zn = floor(v_g5.x / 256.0), zf = v_g5.x - zn * 256.0;
      if (zb < 0.5 || zb < zn - 0.5 || zb > zf + 0.5) discard;
    }
  }
  a *= on;
  g_cover = a;
  vec3 c = srgbToLinear(ink) * v_g1.y * shadeMul * mirrorC;
  float z = float(v_flags.w) / 255.0;
  if ((v_flags.z & 1) != 0 && z > Z_BEHIND) c *= farLight(z);
  else if ((v_flags.z & 1) != 0) {
    vec2 uv = p * u_invBuf;
    vec3 gi = textureLod(u_giTex, uv, 0.0).rgb;
    if (u_giRange > 0.0) gi = gi * gi * u_giRange;
    // the darkness of the PLACE dims the fill (darkAmbient share) and the key, as on the play plane
    float dk = u_dark.w > 0.5 ? u_dark.x * textureLod(u_darkMap, (u_origin + p - u_darkRect.xy) * u_darkRect.zw, 0.0).r : 0.0;
    c *= u_ambient * (1.0 - u_dark.y * dk) + u_sunColor * textureLod(u_sun, uv, 0.0).r * (1.0 - dk) + gi * u_gi.x;
  }
  if (v_flags.y == 2) {
    // 'mix': the hue-safe air mix over the frame copy (paint/air.js mixAir: the same numbers)
    vec3 B = toOklab(texelFetch(u_scene, px, 0).rgb), V = toOklab(c);
    float t = clamp(a, 0.0, 1.0), cb = length(B.yz), cv = length(V.yz);
    float cosd = cb > 0.02 && cv > 0.02 ? dot(B.yz, V.yz) / (cb * cv) : 1.0;
    float k = clamp(0.5 - cosd, 0.0, 1.0);
    vec2 ab = mix(mix(B.yz, V.yz, t), V.yz * (0.35 + 0.65 * t), k);
    o = vec4(fromOklab(vec3(mix(B.x, V.x, t), ab)), 1.0);
#ifdef FX_HELD
    g_share = t;
#endif
    return;
  }
  o = vec4(c * a, v_flags.y != 0 ? 0.0 : a * (1.0 - v_g5.z));
}
#ifdef FX_HELD
void main() {
  // a thinned area: px drop out in the shared 8 × 8 order, in px of the mark's own layer
  if (v_held.y > 0 && ordered8(ivec2(gl_FragCoord.xy) + ivec2(v_held.z & 7, v_held.z >> 3)) < v_held.y) discard;
  shade();
  if (v_held.x > 0) {
    if (g_cover < 1.0 / 64.0) discard;                         // the vanishing rim of a glow: no light, so no ramp either
    int behind = v_held.w >> 4, cls = v_held.w & 15;
    o_tag = vec4(float(v_held.x | (behind << 6)) / 255.0, float((v_held.z & 3) | (((v_held.z >> 3) & 3) << 2) | (cls << 4)) / 255.0, 0.0, 1.0);
  } else {
    bool over = (u_cover > 0 && g_share >= 0.0 ? g_share : o.a) >= 0.5;
    o_tag = vec4(0.0, over && u_cover > 0 ? 1.0 : 0.0, 0.0, over ? 1.0 : 0.0);
  }
}
#endif
`;
    }
  });

  // engine/gfx/passes/fx.js
  var FX_POINT_STRIDE, LENS_KINDS, GIVEN, WORDS3, STRIDE2, AREA, NO_TAG, STYLE2, MIRROR, SHIMMER, CAUSTIC, STREAK, VEIL;
  var init_fx = __esm({
    "engine/gfx/passes/fx.js"() {
      init_options();
      init_gl();
      init_depth();
      init_palette();
      init_common_glsl();
      init_lut_glsl();
      init_fx_glsl();
      init_fx_glsl();
      FX_POINT_STRIDE = 6;
      LENS_KINDS = Object.freeze(["ring", "disc", "wave", "swirl", "heat"]);
      GIVEN = new Float64Array(7);
      WORDS3 = 26;
      STRIDE2 = WORDS3 * 4;
      AREA = 1 << 24;
      NO_TAG = new Float32Array(4);
      STYLE2 = often(takes("r.fx.style", "z blend:add|alpha|mix lit gain air on absorb onMat ramp thin mark parallax", "_m _zb _occ _emis _shade _outline _egi _mat _n"));
      MIRROR = often(takes("fx.mirrorStyle", "row jitter gap stretch src seed axis:x|y dx fade smear depth run from roll"));
      SHIMMER = often(takes("fx.shimmerStyle", "row cell edge parallax seed"));
      CAUSTIC = often(takes("fx.causticStyle", "cell width grain edge fade parallax seed"));
      STREAK = often(takes("fx.streakStyle", "gap from jitter taper row dir:left|down|up|right roll"));
      VEIL = often(takes("fx.veilStyle", "levels cell grain edge dither shade light parallax wrap seed streaks core turn:axis hem soft part low ground:floor tones"));
    }
  });

  // engine/gfx/shaders/ui.glsl.js
  var UI_FS;
  var init_ui_glsl = __esm({
    "engine/gfx/shaders/ui.glsl.js"() {
      init_common_glsl();
      UI_FS = /* glsl */
      `${HEADER}
flat in vec4 v_rect;
flat in vec4 v_src;
flat in vec4 v_clip;
flat in vec4 v_color;
uniform sampler2D u_atlas;   // R8, texel > 0 = set
out vec4 o;
void main() {
  vec2 p = gl_FragCoord.xy;
  if (p.x < v_clip.x || p.y < v_clip.y || p.x >= v_clip.z || p.y >= v_clip.w) discard;
  if (v_src.z > 0.0) {
    ivec2 t = ivec2(floor((p - v_rect.xy) / v_src.z)) + ivec2(v_src.xy);
    if (texelFetch(u_atlas, t, 0).r < 0.5) discard;
  }
  o = vec4(v_color.rgb * v_color.a, v_color.a);
}
`;
    }
  });

  // engine/gfx/passes/uipass.js
  var WORDS4, STRIDE3;
  var init_uipass = __esm({
    "engine/gfx/passes/uipass.js"() {
      init_gl();
      init_ui_glsl();
      WORDS4 = 13;
      STRIDE3 = WORDS4 * 4;
    }
  });

  // engine/gfx/passes/present.js
  var PRESENT_FS;
  var init_present = __esm({
    "engine/gfx/passes/present.js"() {
      init_gl();
      init_common_glsl();
      init_gbuffer();
      PRESENT_FS = /* glsl */
      `${HEADER}
#define MAX_CLS ${MAX_CLS}
uniform sampler2D u_final;     // BUF, RGBA8, LINEAR; a = scroll class / 255
uniform sampler2D u_ui;        // VIEW, RGBA8 premultiplied, LINEAR
uniform vec4 u_view;           // x, y of the view's top-left (device px, y down), scale, flip height (0 = no flip)
uniform vec2 u_bufSize;
uniform vec2 u_viewSize;
uniform vec2 u_frac[MAX_CLS];
uniform vec2 u_shake;          // displacement of the world image, view px
uniform vec3 u_zoom;           // punch-in: xy = view px of the window's top-left, z = whole factor (1 = off)
uniform int u_clsCount;
uniform int u_clsWorld;
out vec4 o;

#ifdef SCAN
${LUT_ENTRY}
uniform vec4 u_scan;           // light left on a scan line, share of palette B, palettes set (0 none, 1 A, 2 A + B), 1 = every row
uniform sampler3D u_lutA;
uniform sampler2D u_palA;
uniform sampler3D u_lutB;
uniform sampler2D u_palB;
uniform sampler2D u_dimA;      // what every entry of palette A becomes (lut.js scanEntries)
// a finished colour with less light, still a palette entry: the entry's own (a step of its ramp), or, for a colour between
// two palettes, the nearest in each
vec3 dimmed(vec3 c) {
  if (u_scan.z > 0.5) {
    int i = lutEntry(u_lutA, c, 1.0, 0.0);
    if (all(lessThan(abs(texelFetch(u_palA, ivec2(i, 0), 0).rgb - c), vec3(4.5 / 255.0)))) return texelFetch(u_dimA, ivec2(i, 0), 0).rgb;
  }
  c *= u_scan.x;
  if (u_scan.z < 0.5) return c;
  vec3 a = texelFetch(u_palA, ivec2(lutEntry(u_lutA, c, 1.0, 0.0), 0), 0).rgb;
  return u_scan.z > 1.5 ? mix(a, texelFetch(u_palB, ivec2(lutEntry(u_lutB, c, 1.0, 0.0), 0), 0).rgb, u_scan.y) : a;
}
#endif

vec2 sharp(vec2 t, float s) {
  vec2 seam = floor(t + 0.5);
  return seam + clamp((t - seam) * s, -0.5, 0.5);
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  if (u_view.w > 0.0) fc.y = u_view.w - fc.y;
  vec2 v = (fc - u_view.xy) / u_view.z;            // continuous view px, (0,0) = top-left
  // Where the world image is sampled. Device pixels the shake pulls in from outside the view show
  // what the view's outermost device pixel shows (the edge repeats; the pad row is not used for
  // this: at a scene boundary it lies outside the baked layers).
  float zs = u_view.z * u_zoom.z;                  // device px per px of the world image
  vec2 edge = vec2(0.5 / zs);
  vec2 vw = clamp(u_zoom.xy + (v - u_shake) / u_zoom.z, edge, u_viewSize - edge);
  ivec2 hi = ivec2(u_bufSize) - 1;
  // nearest class whose own shifted sample really is of that class
  vec2 hitTs = vec2(0.0), weakTs = vec2(0.0), worldTs = vec2(0.0);
  bool found = false, weak = false;
  for (int i = 0; i < MAX_CLS; i++) {
    if (i >= u_clsCount) break;
    vec2 ts = sharp(vw + u_frac[i], zs);
    int c = int(texelFetch(u_final, clamp(ivec2(floor(ts)) + 1, ivec2(0), hi), 0).a * 255.0 + 0.5);
    if (i == u_clsWorld) worldTs = ts;
    if (c == i) { hitTs = ts; found = true; break; }
    if (c > i) { weakTs = ts; weak = true; }              // class i is absent here: something farther shows
  }
  // Disocclusion (a farther layer's own sample is hidden behind a nearer one in the buffer):
  // show what lies beside the occluder's edge in the occluder's own frame — the sample of the
  // FARTHEST class that still saw through to something farther — instead of smearing the occluder.
  vec2 ts = found ? hitTs : weak ? weakTs : worldTs;
  vec3 col = textureLod(u_final, (ts + 1.0) / u_bufSize, 0.0).rgb;
  vec4 ui = textureLod(u_ui, sharp(v, u_view.z) / u_viewSize, 0.0);
#ifdef SCAN
  if (u_scan.w > 0.5 || int(floor(fc.y - u_view.y)) % int(u_view.z) == int(u_view.z) - 1) { col = dimmed(col); ui.rgb *= u_scan.x; }
#endif
  o = vec4(col * (1.0 - ui.a) + ui.rgb, 1.0);
}
`;
    }
  });

  // engine/gfx/passes/sun.js
  var objZByte, OBJ_ZB, FORM_LO, FORM_HI, holeQ, COVER_LO, NO_CAST_GLSL, EMPTY;
  var init_sun = __esm({
    "engine/gfx/passes/sun.js"() {
      init_gl();
      init_depth();
      init_lightenv();
      init_period();
      init_scale();
      init_pixelbuf();
      init_material();
      init_common_glsl();
      init_gbuffer_glsl();
      init_gbuffer();
      objZByte = (D2) => Math.round(D2.Z.SURFACE * 255) + 1;
      OBJ_ZB = objZByte(DEPTH);
      FORM_LO = (OCC_CAST - 24) / 255;
      FORM_HI = (OCC_CAST + 24) / 255;
      holeQ = new Int32Array(4096);
      COVER_LO = (OCC_CAST + OCC_COVER) / 2 / 255;
      NO_CAST_GLSL = /* glsl */
      `
uniform sampler2D u_gMat;     // r = material id
uniform ivec2 u_noCast;
${MATERIAL_OFF_GLSL}bool noCast(ivec2 q) { return u_noCast != ivec2(0) && materialOff(u_noCast, int(texelFetch(u_gMat, q, 0).r * 255.0 + 0.5)); }
`;
      EMPTY = Object.freeze({});
    }
  });

  // engine/gfx/passes/gi-glsl.js
  var SKY_MAP_GLSL, HALF_UP_FS, PROBE_GLSL, LINK_FS, CASCADE_FS, FINAL_FS, LOW_MAX_LIGHTS, LOW_LIGHT_FS, EMIT_MARK_GLSL, EMIT_MARK_VS, EMIT_MARK_FS;
  var init_gi_glsl = __esm({
    "engine/gfx/passes/gi-glsl.js"() {
      SKY_MAP_GLSL = /* glsl */
      `
uniform sampler2D u_skyMap;
uniform vec4 u_skyCol;        // rgb = env.gi.sky x scale (linear radiance); a > 0.5: the map is in use
uniform ivec2 u_skyOff;       // buffer px -> map texel
// add the baked sky light to a pixel's fluence Fo and to its first moment M (luminance-weighted direction)
void addSky(inout vec3 Fo, inout vec2 M) {
  if (u_skyCol.a < 0.5) return;
  ivec2 q = clamp(ivec2(gl_FragCoord.xy) + u_skyOff, ivec2(0), textureSize(u_skyMap, 0) - 1);
  vec4 sm = texelFetch(u_skyMap, q, 0);
  vec3 S = u_skyCol.rgb * (sm.r * sm.r);
  Fo += S;
  M += (sm.gb * 255.0 - 128.0) * (luma(S) / 127.0);
}
`;
      HALF_UP_FS = /* glsl */
      `
uniform sampler2D u_c0;       // half-res fluence, LINEAR
#ifdef DIR
uniform sampler2D u_c0dir;    // half-res direction, LINEAR
layout(location = 1) out vec4 o_dir;
#endif
uniform vec2 u_par;
uniform vec2 u_c0Inv;         // 1 / half-res size
${SKY_MAP_GLSL}
layout(location = 0) out vec4 o_fluence;
void main() {
  vec2 uv = (gl_FragCoord.xy + u_par) * 0.5 * u_c0Inv;
  vec4 c = textureLod(u_c0, uv, 0.0);
  vec2 d = vec2(0.0);
#ifdef DIR
  d = textureLod(u_c0dir, uv, 0.0).rg;
#endif
  if (u_skyCol.a > 0.5) {
    vec3 Fo = decOut(c.rgb);
    vec2 M = d * luma(Fo);
    addSky(Fo, M);
    c.rgb = encOut(Fo);
    d = M / (luma(Fo) + 1e-5);
    float l = length(d);
    if (l > 1.0) d /= l;
  }
  o_fluence = vec4(c.rgb, 1.0);
#ifdef DIR
  o_dir = vec4(d, 0.0, 1.0);
#endif
}
`;
      PROBE_GLSL = /* glsl */
      `
uniform sampler2D u_field;
uniform vec2 u_size;
uniform vec2 u_invSize;
bool probePos(ivec2 pi, float s, vec2 poff, float maxReloc, out vec2 X, out vec2 dd) {
  vec2 xn = (vec2(pi) + 0.5) * s + poff;
  ivec2 px = clamp(ivec2(floor(xn)), ivec2(0), ivec2(u_size) - 1);
  vec4 f = texelFetch(u_field, px, 0);
  X = vec2(px) + 0.5;
  dd = f.rg * DMAX;
  if (f.g > 0.0) return true;
  if (f.b + f.a == 0.0) return false;
  vec2 off = floor(f.ba * 255.0 + 0.5) - 128.0;
  if (dot(off, off) > maxReloc * maxReloc) return false;
  px += ivec2(off);
  X = vec2(px) + 0.5;
  dd = texelFetch(u_field, px, 0).rg * DMAX;
  return true;
}
`;
      LINK_FS = /* glsl */
      `
${PROBE_GLSL}
uniform float u_s;         // this cascade: probe spacing, lattice offset, relocation reach
uniform vec2 u_poff;
uniform float u_maxReloc;
uniform ivec2 u_NUi;       // probes per axis, upper cascade
uniform float u_sU;
uniform vec2 u_poffU;
uniform float u_maxRelocU;
uniform float u_visTest;
out vec4 o_link;

bool visible(vec2 a, vec2 b) {
  vec2 dv = b - a;
  float len = length(dv);
  if (len < 0.75) return true;
  vec2 dir = dv / len;
  float t = 0.0;
  for (int i = 0; i < 20; i++) {
    float d = textureLod(u_field, (a + dir * t) * u_invSize, 0.0).g * DMAX;
    if (d < 0.75) return false;
    t += max(d - 0.5, 1.0);
    if (t >= len) return true;
  }
  return false;
}

void main() {
  ivec2 pi = ivec2(gl_FragCoord.xy);
  vec2 X, dd;
  if (!probePos(pi, u_s, u_poff, u_maxReloc, X, dd)) { o_link = vec4(0.0); return; }
  vec2 u = (X - u_poffU) / u_sU - 0.5;
  vec2 fl = floor(u);
  vec2 f = u - fl;
  ivec2 i0 = ivec2(fl);
  float w[4];
  for (int k = 0; k < 4; k++) {
    ivec2 o = ivec2(k & 1, k >> 1);
    ivec2 ip = i0 + o;
    float bw = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y);
    w[k] = 0.0;
    if (bw <= 0.0 || ip.x < 0 || ip.y < 0 || ip.x >= u_NUi.x || ip.y >= u_NUi.y) continue;
    vec2 P, d2;
    if (!probePos(ip, u_sU, u_poffU, u_maxRelocU, P, d2)) continue;
    if (u_visTest > 0.5 && !visible(X, P)) continue;
    w[k] = bw;
  }
  float r0 = w[0] + w[1];
  float r1 = w[2] + w[3];
  float tot = r0 + r1;
  o_link = vec4(r0 > 0.0 ? w[1] / r0 : 0.0, r1 > 0.0 ? w[3] / r1 : 0.0,
                tot > 0.0 ? r1 / tot : 0.0, tot > 0.0 ? 1.0 : 0.5);
}
`;
      CASCADE_FS = /* glsl */
      `
${PROBE_GLSL}
uniform sampler2D u_vol;
uniform sampler2D u_surf;
uniform ivec2 u_N;           // probes per axis
uniform ivec2 u_fcOff;       // texel offset of probe (0,0): cascade 0 sits in a padded texture
uniform int u_T;             // direction tiles per axis (2^c)
uniform float u_s;           // probe spacing (px)
uniform vec2 u_poff;         // lattice offset (world anchoring)
uniform float u_maxReloc;
uniform float u_t0;          // interval start
uniform float u_t1;          // interval end incl. overlap (1e9 on the top cascade)
uniform vec2 u_winA;         // (start, 1/width) of the fade-in ramp  (hand-over from cascade c-1)
uniform vec2 u_winB;         // (start, 1/width) of the fade-out ramp (hand-over to cascade c+1)
uniform float u_angStep;     // TAU / rays
uniform float u_minStep;
uniform float u_hit;         // 0.5 + minStep/4: a 1 px wall is then thicker than any step across it
uniform int u_maxSteps;
uniform vec3 u_sky;
uniform float u_skyBelow;
uniform float u_sigma;       // absorption per px (distance falloff)
uniform vec2 u_absorb;       // absorbing fraction of an emitter pixel: x = play plane, y = emit-only
#ifndef TOP
uniform sampler2D u_upper;
#ifdef UDIR
uniform sampler2D u_upperDir; // first angular moment per stored direction of the upper cascade
#endif
uniform sampler2D u_link;
uniform vec2 u_NU;           // probes per axis of the upper cascade
uniform int u_TU;            // its tiles per axis
uniform vec2 u_invTexU;
uniform float u_sU;
uniform vec2 u_poffU;
uniform float u_maxRelocU;
uniform float u_tB;          // nominal end of this interval = start of the upper one
uniform vec2 u_upShift;      // probe-index offset into the upper cascade's texture when that one was
                             // rendered on an earlier frame with another lattice base (cadence)
#endif
#ifdef EMIT
uniform vec2 u_emitFade;     // (start, 1/width) of the ramp over which this light ends, cells from the probe
#endif
layout(location = 0) out vec4 o_rad;
#ifdef DIR
layout(location = 1) out vec4 o_dir;
#endif

const int MEDIUM_STEPS = 64;
float g_taps;
vec2 g_P[4];                 // lattice positions of the 4 parent probes
float g_pw[4];               // their normalised merge weights (all 0: nobody above)

float ramp(float t, vec2 w) {
  float x = clamp((t - w.x) * w.y, 0.0, 1.0);
  return x * x * (3.0 - 2.0 * x);
}

// Share of the emissive medium at p that the parent cascade will deliver to this probe: each
// parent fades in with ITS distance to p, so the hand-over sums to exactly one.
float fadeOut(vec2 p) {
#if defined(TOP) || defined(BFIX)
  return 0.0;
#else
  float u = 0.0;
  for (int i = 0; i < 4; i++) u += g_pw[i] * ramp(distance(p, g_P[i]), u_winB);
  return u;
#endif
}

vec3 sky(vec2 dir) { return u_sky * mix(u_skyBelow, 1.0, clamp(0.5 - dir.y, 0.0, 1.0)); }

// March O + dir·[tStart, tMax]. Solids terminate the ray (surface radiance, T = 0); the emissive
// medium emits/absorbs with the interval windows; leaving the buffer returns the sky (T = 0).
// tBase = distance of O from the probe (windows and absorption are measured from the probe).
vec4 march(vec2 O, vec2 dir, float tStart, float tMax, float tBase) {
  vec2 tb = (mix(vec2(0.0), u_size, step(vec2(0.0), dir)) - O) / dir;
  float tExit = min(tb.x, tb.y);
  float tEnd = min(tMax, tExit);
  float t = tStart;
  vec3 LA = vec3(0.0), LB = vec3(0.0);
  float TA = 1.0, TB = 1.0;          // transmittance for everything behind (absorption only)
  float EA = 1.0, EB = 1.0;          // self-occlusion INSIDE the emitter the ray is crossing (its emission
                                     // saturates at its radiance); reset when the ray leaves it
  bool done = t >= tEnd;
  if (!done) {
    // u_maxSteps bounds the steps through EMPTY space (a ray that needs more is skimming a wall).
    // Steps inside an emitter are 1 px by construction and do not count: a ray may cross a
    // 30 px sign and go on (up to MEDIUM_STEPS such steps), instead of dying inside it.
    int budget = u_maxSteps;
    for (int i = 0; i < u_maxSteps + MEDIUM_STEPS; i++) {
      vec2 p = O + dir * t;
      vec2 d = textureLod(u_field, p * u_invSize, 0.0).rg * DMAX;
      g_taps += 1.0;
      if (d.y < u_hit) {
#ifdef EMIT
        return vec4(LA, 0.0);
#endif
        vec4 s = textureLod(u_surf, (p + dir * 0.75) * u_invSize, 0.0);
        g_taps += 1.0;
        return vec4(LA + dec(s.rgb / max(s.a, 0.25)) * (TA * exp(-u_sigma * (t + tBase))), 0.0);
      }
      float st = max(min(d.x - 1.0, d.y - 0.5), u_minStep);
      bool inside = false;
      if (d.x < 2.0) {
        st = min(st, 1.0);
        if (d.x < 1.25) {
          vec4 v = textureLod(u_vol, p * u_invSize, 0.0);
          g_taps += 1.0;
#ifdef EMIT
          inside = true;
          float te = t + tBase;
          float we = ramp(te, u_winA) * (1.0 - ramp(te, u_emitFade)) * exp(-u_sigma * te) * min(st, tEnd - t);
          LA += v.rgb * we;
          LB += v.rgb * (we * (1.0 - fadeOut(p)));
#else
          float va = abs(v.a);
          if (va > 0.001) {
            inside = true;
            // An emitter pixel EMITS like a surface of opacity va (a ray through one emitter
            // saturates at its radiance) but ABSORBS light from behind — other emitters
            // included — only with the fraction u_absorb.x (play plane) / u_absorb.y (emit-only
            // background emitters, v.a < 0).
            float tt = t + tBase;
            vec3 S = dec(v.rgb) * (exp(-u_sigma * tt) / va);
            float a = min(va * min(st, tEnd - t), 1.0);    // the last step is clipped to the interval
            float f = v.a > 0.0 ? u_absorb.x : u_absorb.y;
            float wA = ramp(tt, u_winA);
            float aA = a * wA;
            float aB = aA * (1.0 - fadeOut(p));
            float kA = 1.0 - aA * f, kB = 1.0 - aB * f;
            LA += S * (TA * EA * aA); TA *= kA; EA *= (1.0 - aA) / max(kA, 1e-4);
            LB += S * (TB * EB * aB); TB *= kB; EB *= (1.0 - aB) / max(kB, 1e-4);
            if (TB < 0.01) return vec4(LB, 0.0);
          }
#endif
        }
      }
      t += st;
      if (t >= tEnd) { done = true; break; }
      if (!inside) {
        EA = 1.0; EB = 1.0;
        if (--budget <= 0) break;
      }
    }
    if (!done) return vec4(LA, 0.0);        // out of steps (skimming a wall): treat as blocked
  }
  if (tExit <= tMax) return vec4(LA + sky(dir) * TA, 0.0);
  return vec4(LB, TB);
}

void main() {
  ivec2 fc = ivec2(gl_FragCoord.xy) - u_fcOff;
  ivec2 tile = fc / u_N;
  ivec2 pi = fc - tile * u_N;
  int bin = tile.y * u_T + tile.x;
  vec2 X, dd;
  g_taps = 1.0;
  if (!probePos(pi, u_s, u_poff, u_maxReloc, X, dd)) {
#ifdef C0
    o_rad = vec4(0.0);
#else
    o_rad = vec4(0.0, 0.0, 0.0, encTaps(g_taps));
#endif
#ifdef DIR
    o_dir = vec4(0.0, 0.0, g_taps, 0.0);
#endif
    return;
  }
  float safe = min(dd.x - 1.0, dd.y - 0.5);    // radius around the probe known to be empty

#ifndef TOP
  vec4 lk = texelFetch(u_link, pi, 0);
  g_taps += 1.0;
  bool hasUp = lk.a > 0.75;
  vec2 ui = floor((X - u_poffU) / u_sU - 0.5);
  float hu = hasUp ? 1.0 : 0.0;
  g_pw[0] = hu * (1.0 - lk.b) * (1.0 - lk.r); g_pw[1] = hu * (1.0 - lk.b) * lk.r;
  g_pw[2] = hu * lk.b * (1.0 - lk.g);         g_pw[3] = hu * lk.b * lk.g;
  for (int k = 0; k < 4; k++) g_P[k] = (ui + vec2(float(k & 1), float(k >> 1)) + 0.5) * u_sU + u_poffU;
#ifdef BFIX
  for (int k = 0; k < 4; k++) {
    if (g_pw[k] > 0.0) {
      vec2 d2;
      probePos(ivec2(ui) + ivec2(k & 1, k >> 1), u_sU, u_poffU, u_maxRelocU, g_P[k], d2);
      g_taps += 1.0;
    }
  }
#else
  vec2 tapA = clamp(ui + vec2(lk.r, 0.0) + 0.5 + u_upShift, vec2(0.5), u_NU - 0.5);
  vec2 tapB = clamp(ui + vec2(lk.g, 1.0) + 0.5 + u_upShift, vec2(0.5), u_NU - 0.5);
#endif
#endif

  vec3 sum = vec3(0.0);
  vec2 dsum = vec2(0.0);
  for (int k = 0; k < 4; k++) {
    int r = bin * 4 + k;
    float ang = (float(r) + 0.5) * u_angStep;
    vec2 dir = vec2(cos(ang), sin(ang));
    vec3 rad;
    vec2 mom;                                   // luminance-weighted direction of this ray's light
#ifdef TOP
    rad = march(X, dir, max(u_t0, safe), u_t1, 0.0).rgb;
    mom = dir * luma(rad);
#else
    vec2 org = vec2(float(r % u_TU), float(r / u_TU)) * u_NU;
#ifdef BFIX
    if (hasUp) {
      rad = vec3(0.0);
      mom = vec2(0.0);
      vec2 a = X + dir * u_t0;
      for (int j = 0; j < 4; j++) {
        if (g_pw[j] <= 0.0) continue;
        vec2 seg = g_P[j] + dir * u_tB - a;
        float len = max(length(seg), 1e-3);
        vec4 m = march(a, seg / len, max(0.0, safe - u_t0), len, u_t0);
        vec2 mm = dir * luma(m.rgb);
        if (m.a > 0.0) {
          vec2 tuv = (org + clamp(ui + vec2(float(j & 1), float(j >> 1)) + u_upShift, vec2(0.0), u_NU - 1.0) + 0.5) * u_invTexU;
          vec3 up = m.a * dec(textureLod(u_upper, tuv, 0.0).rgb);
          g_taps += 1.0;
#ifdef UDIR
          mm += m.a * textureLod(u_upperDir, tuv, 0.0).rg;
          g_taps += 1.0;
#else
          mm += dir * luma(up);
#endif
          m.rgb += up;
        }
        rad += m.rgb * g_pw[j];
        mom += mm * g_pw[j];
      }
    } else {
      rad = march(X, dir, max(u_t0, safe), u_t1, 0.0).rgb;
      mom = dir * luma(rad);
    }
#else
    vec4 m = march(X, dir, max(u_t0, safe), u_t1, 0.0);
    mom = dir * luma(m.rgb);
    if (m.a > 0.0 && hasUp) {
      vec3 up = m.a * dec(mix(textureLod(u_upper, (org + tapA) * u_invTexU, 0.0).rgb,
                              textureLod(u_upper, (org + tapB) * u_invTexU, 0.0).rgb, lk.b));
      g_taps += 2.0;
#ifdef UDIR
      mom += m.a * mix(textureLod(u_upperDir, (org + tapA) * u_invTexU, 0.0).rg,
                       textureLod(u_upperDir, (org + tapB) * u_invTexU, 0.0).rg, lk.b);
      g_taps += 2.0;
#else
      mom += dir * luma(up);
#endif
      m.rgb += up;
    }
    rad = m.rgb;
#endif
#endif
    sum += rad;
    dsum += mom;
  }
#ifdef C0
  o_rad = vec4(enc(sum * 0.25), 1.0);          // a = valid probe (mip chain → fill of solid pixels)
#else
  o_rad = vec4(enc(sum * 0.25), encTaps(g_taps));
#endif
#ifdef DIR
  o_dir = vec4(dsum * 0.25, g_taps, 1.0);
#endif
}
`;
      FINAL_FS = /* glsl */
      `
${PROBE_GLSL}
uniform sampler2D u_c0;      // LINEAR_MIPMAP_LINEAR
#ifdef DIR
uniform sampler2D u_c0dir;   // LINEAR_MIPMAP_LINEAR
layout(location = 1) out vec4 o_dir;
#endif
uniform float u_solidDepth;
uniform float u_s;
uniform vec2 u_poff;
uniform float u_maxReloc;
uniform ivec2 u_N;
uniform ivec2 u_c0Off;       // texel of probe (0,0) in the padded cascade-0 texture (keeps its
uniform vec2 u_c0Inv;        // mip chain aligned to the world: no crawl in the fill when panning)
uniform vec2 u_guard;        // output (buffer) px -> scene px
${SKY_MAP_GLSL}
layout(location = 0) out vec4 o_fluence;

void fetchProbe(vec2 pos, out vec3 F, out vec2 V) {
#ifdef HALF
  vec2 u = (pos - u_poff) / u_s - 0.5;
  vec2 fl = floor(u);
  vec2 f = u - fl;
  vec3 accF = vec3(0.0); vec2 accV = vec2(0.0); float wsum = 0.0;
  vec3 anyF = vec3(0.0); vec2 anyV = vec2(0.0); float anyW = 0.0;
  for (int k = 0; k < 4; k++) {
    ivec2 o = ivec2(k & 1, k >> 1);
    ivec2 ip = ivec2(fl) + o;
    float bw = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y);
    if (ip.x < 0 || ip.y < 0 || ip.x >= u_N.x || ip.y >= u_N.y) continue;
    vec2 P, dd;
    if (!probePos(ip, u_s, u_poff, u_maxReloc, P, dd)) continue;
    vec3 c = dec(texelFetch(u_c0, ip + u_c0Off, 0).rgb);
    vec2 v = vec2(0.0);
#ifdef DIR
    v = texelFetch(u_c0dir, ip + u_c0Off, 0).rg;
#endif
    float aw = bw + 1e-4;
    anyF += c * aw; anyV += v * aw; anyW += aw;
    if (textureLod(u_field, mix(pos, P, 0.333) * u_invSize, 0.0).g * DMAX < 0.75) continue;   // wall between
    if (textureLod(u_field, mix(pos, P, 0.667) * u_invSize, 0.0).g * DMAX < 0.75) continue;
    accF += c * bw; accV += v * bw; wsum += bw;
  }
  if (wsum > 1e-4) { F = accF / wsum; V = accV / wsum; }
  else if (anyW > 0.0) { F = anyF / anyW; V = anyV / anyW; }
  else { F = vec3(0.0); V = vec2(0.0); }
#else
  ivec2 ip = ivec2(pos - u_guard) + u_c0Off;
  F = dec(texelFetch(u_c0, ip, 0).rgb);
  V = vec2(0.0);
#ifdef DIR
  V = texelFetch(u_c0dir, ip, 0).rg;
#endif
#endif
}

void main() {
  vec2 fc = gl_FragCoord.xy + u_guard;                               // scene px
  ivec2 px = ivec2(fc);
  vec4 f = texelFetch(u_field, px, 0);
  vec3 F = vec3(0.0); vec2 V = vec2(0.0);
  float att = 1.0;
  if (f.g > 0.0) {
    fetchProbe(fc, F, V);
  } else if (f.b + f.a > 0.0) {
    float depth = length(floor(f.ba * 255.0 + 0.5) - 128.0);        // px to the nearest free pixel
    att = exp(-max(depth - 1.0, 0.0) / u_solidDepth);
    if (att > 0.003) {
      vec2 uv = ((fc - u_poff) / u_s + vec2(u_c0Off)) * u_c0Inv;   // this pixel in cascade-0 texture space
      // lod = log2(3·depth): the coarser of the two blended levels then always reaches a free
      // pixel. Capped at 32 px blocks: that is how far the mip chain is aligned to the world.
      float cap = 5.0 - log2(u_s);
      float lod = log2(3.0 * depth / u_s);
      vec4 c = textureLod(u_c0, uv, min(lod, cap));
      if (c.a > 1e-4) {
        F = dec(c.rgb / c.a);
#ifdef DIR
        V = textureLod(u_c0dir, uv, min(lod, cap)).rg / c.a;
#endif
        if (lod > cap) att *= min(c.a * 8.0, 1.0);  // deeper than the cap: fade out with coverage
      }
    }
  }
  // what the cascades found (attenuated inside solids) plus the scene's baked sky light; the direction is the
  // luminance-weighted mean of both (without the map this is V / luma(F))
  vec3 Fo = F * att;
  vec2 M = V * att;
  addSky(Fo, M);
  o_fluence = vec4(encOut(Fo), 1.0);
#ifdef DIR
  M /= luma(Fo) + 1e-5 * max(att, 1e-3);
  float l = length(M);
  o_dir = vec4(l > 1.0 ? M / l : M, 0.0, 1.0);
#endif
}
`;
      LOW_MAX_LIGHTS = 32;
      LOW_LIGHT_FS = /* glsl */
      `
uniform sampler2D u_fieldL;   // half-res field (g = distance to solid in cells / DMAX)
uniform vec2 u_par;
uniform vec2 u_invLow;
uniform int u_n;
uniform vec4 u_lpos[${LOW_MAX_LIGHTS}];     // x, y (buffer px), radius, intensity · lightGain
uniform vec3 u_lcol[${LOW_MAX_LIGHTS}];
uniform vec4 u_lext[${LOW_MAX_LIGHTS}];     // xy = half segment of a tube (px), z = radius px of a soft disc (0 = the disc below), w = 1 for a tube
uniform vec3 u_sky;
uniform float u_sigma;
uniform float u_shadows;
uniform sampler2D u_emit;     // half-res emission (LOW_EMIT), LINEAR_MIPMAP_LINEAR, same padded layout as this target
uniform vec2 u_emitInv;
uniform float u_pool;         // gain of the emissive glow pool (0 = off)
layout(location = 0) out vec4 o_rad;        // rgb = enc(fluence), a = 1 valid cell
#ifdef DIR
layout(location = 1) out vec4 o_dir;
#endif

uniform vec2 u_fcOff;         // texel offset of cell (0,0) in the padded light texture
uniform vec2 u_size;

float solidDist(vec2 pos) { return textureLod(u_fieldL, (pos + u_par) * 0.5 * u_invLow, 0.0).g * (DMAX * 2.0); }

void main() {
  vec2 fc = gl_FragCoord.xy - u_fcOff;
  vec2 pos = fc * 2.0 - u_par;                    // cell centre in buffer px
  float ds = texelFetch(u_fieldL, ivec2(fc), 0).g * (DMAX * 2.0);
  if (ds == 0.0 || pos.x < 0.0 || pos.y < 0.0 || pos.x > u_size.x || pos.y > u_size.y) {
    o_rad = vec4(0.0);
#ifdef DIR
    o_dir = vec4(0.0);
#endif
    return;
  }
  vec3 F = u_sky * (0.6 * (0.35 + 0.65 * smoothstep(0.0, 28.0, ds)));   // crude openness
  vec2 V = vec2(0.0);
  if (u_pool > 0.0) {
    // Emissive pixels (glowing caps, light fittings, signs): no cascades here, so their light is the emission blurred over
    // 4 / 8 / 16 / 32 px blocks. A small emitter of radiance R and width w gives a block of size b the mean
    // R·w²/b²; weights proportional to b make the sum fall off as 1/d like the 2D light of the cascade tiers
    // (R·w / (2π·d) for w of 2-3 px). Unshadowed: a pool, not a light.
    vec2 uv = gl_FragCoord.xy * u_emitInv;
    vec3 pool = dec(textureLod(u_emit, uv, 1.0).rgb) * 0.127 + dec(textureLod(u_emit, uv, 2.0).rgb) * 0.25
              + dec(textureLod(u_emit, uv, 3.0).rgb) * 0.51 + dec(textureLod(u_emit, uv, 4.0).rgb) * 1.0;
    F += pool * u_pool;
  }
  for (int i = 0; i < u_n; i++) {
    vec4 L = u_lpos[i], X = u_lext[i];
    vec2 dv = L.xy - pos;
    float a = X.z > 0.0 ? X.z : clamp(L.z * 0.04, 1.5, 4.0);    // the disc extract.js splats
    float line = 1.0;
    if (X.w > 0.5) {
      // a tube: ∫ 1 / r along it ÷ that sum at radius / 9 off its middle (extract.js tubeShare), marched to its nearest
      // point; × 1 / d below makes the point light's falloff of it
      float h = length(X.xy), t = dot(-dv, X.xy) / h, dp = max(length(dv + X.xy * (t / h)), a), d0 = L.z / 9.0;
      dv += X.xy * (clamp(t, -h, h) / h);
      line = (asinh((h - t) / dp) + asinh((h + t) / dp)) * max(length(dv), a) / (2.0 * asinh(h / d0) * d0);
    }
    float d = length(dv);
    float reach = L.z * 4.0;
    if (d >= reach) continue;
    float fall = L.w * L.z / (3.14159265 * max(d, a)) * exp(-u_sigma * d);
    fall *= line;
    if (X.z > 0.0 && d < a) {                                    // inside a soft disc its own radiance shows, 3 (1 − ρ²)²
      float q = 1.0 - d * d / (a * a);
      fall += L.w * L.z * 3.0 * q * q / a;
    }
    fall *= smoothstep(reach, reach * 0.5, d);
    float sh = 1.0;
    vec2 dir = dv / max(d, 1e-3);
    if (u_shadows > 0.5 && d > 6.0) {
      // sphere-traced soft shadow (closest-approach estimate, light radius 3 px); the last
      // 3 px before the light are not tested so that lights resting on the ground still shine
      float t = 1.0, ph = 1e9, k = d / 3.0;
      bool reached = false;
      for (int j = 0; j < 24; j++) {
        float h = solidDist(pos + dir * t) - 1.5;
        if (h <= 0.0) { sh = 0.0; reached = true; break; }
        float y = h * h / (2.0 * ph);
        // closest approach between this sample and the previous one; when the nearest surface
        // is the one the ray is leaving (y ~ h) fall back to the plain h / t estimate
        if (y < 0.9 * h && y < t - 0.5) sh = min(sh, k * sqrt(h * h - y * y) / (t - y));
        else sh = min(sh, k * h / t);
        ph = h;
        t += max(h, 2.0);
        if (t >= d - 3.0) { reached = true; break; }
      }
      if (!reached) sh = 0.0;
      sh = clamp(sh, 0.0, 1.0);
      sh = sh * sh * (3.0 - 2.0 * sh);
    }
    vec3 c = u_lcol[i] * (fall * sh);
    F += c;
    V += dir * luma(c);
  }
  o_rad = vec4(enc(F), 1.0);
#ifdef DIR
  o_dir = vec4(V, 0.0, 1.0);
#endif
}
`;
      EMIT_MARK_GLSL = /* glsl */
      `
uniform sampler2D u_scene;
uniform ivec2 u_emitPx;
bool wall(ivec2 c) {
#ifdef WALLS
  ivec2 b = c * 2 + u_emitPx, m = textureSize(u_scene, 0);
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    ivec2 q = b + ivec2(i, j);
    if (q.x >= 0 && q.y >= 0 && q.x < m.x && q.y < m.y && texelFetch(u_scene, q, 0).a >= 0.5) return true;
  }
#endif
  return false;
}
float spline(float x) { x = abs(x); return x < 1.0 ? 2.0 / 3.0 - x * x * (1.0 - 0.5 * x) : x < 2.0 ? (2.0 - x) * (2.0 - x) * (2.0 - x) / 6.0 : 0.0; }
float weight(ivec2 c, vec3 at) { return spline((float(c.x) + 0.5 - at.x) / at.z) * spline((float(c.y) + 0.5 - at.y) / at.z); }
`;
      EMIT_MARK_VS = /* glsl */
      `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
layout(location = 0) in vec3 a_at;     // x, y in cells, the spline's unit in cells
layout(location = 1) in vec3 a_rgb;    // radiance x cells²
uniform vec2 u_emitInv;                // 1 / size in cells
flat out vec3 v_at;
flat out vec3 v_rgb;
EMIT_MARK_GLSL
void main() {
  vec2 c = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) * 2.0 - 1.0;
  float share = 1.0;
#ifdef WALLS
  // the part of the mark that stands free (a mark on the floor shines as bright as one in the air)
  int R = int(min(ceil(2.0 * a_at.z), 6.0));
  ivec2 m = ivec2(floor(a_at.xy));
  float all = 0.0, free = 0.0;
  for (int j = -R; j <= R; j++) for (int i = -R; i <= R; i++) {
    ivec2 q = m + ivec2(i, j);
    float w = weight(q, a_at);
    if (w <= 0.0) continue;
    all += w;
    if (!wall(q)) free += w;
  }
  share = free > 0.0 ? max(free / all, 0.25) : 1.0;
#endif
  v_at = a_at;
  v_rgb = a_rgb / (a_at.z * a_at.z * share);
  gl_Position = vec4((a_at.xy + c * (2.0 * a_at.z + 0.5)) * u_emitInv * 2.0 - 1.0, 0.0, 1.0);
}
`.replace("EMIT_MARK_GLSL", EMIT_MARK_GLSL);
      EMIT_MARK_FS = /* glsl */
      `
flat in vec3 v_at;
flat in vec3 v_rgb;
${EMIT_MARK_GLSL}
#ifdef WALLS
layout(location = 0) out vec4 o_surf;     // (black: added to EMIT_WALLS' first output in the same target)
layout(location = 1) out vec4 o_vol;
#else
layout(location = 0) out vec4 o_vol;
#endif
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  float w = weight(c, v_at);
  if (w <= 0.0 || wall(c)) discard;
#ifdef WALLS
  // the way from the mark to this cell is free: the glow of a mark does not reach through a thin wall
  vec2 d = gl_FragCoord.xy - v_at.xy;
  int n = int(min(ceil(max(abs(d.x), abs(d.y))), 12.0));
  for (int k = 1; k < n; k++) if (wall(ivec2(floor(v_at.xy + d * (float(k) / float(n)))))) discard;
  o_surf = vec4(0.0);
#endif
  o_vol = vec4(v_rgb * w, w);
}
`;
    }
  });

  // engine/gfx/passes/gi.js
  var EMPTY2, ZERO4, OPTIONS7;
  var init_gi = __esm({
    "engine/gfx/passes/gi.js"() {
      init_gl();
      init_scale();
      init_options();
      init_palette();
      init_gi_glsl();
      init_extract();
      EMPTY2 = Object.freeze({});
      ZERO4 = new Float32Array(4);
      OPTIONS7 = takes("createGIPass", "tiers quality:high|med|low cellPx marks");
    }
  });

  // engine/gfx/passes/gi-sky.js
  var HEAD, ADD_FS, RESOLVE_FS;
  var init_gi_sky = __esm({
    "engine/gfx/passes/gi-sky.js"() {
      init_gl();
      HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`;
      ADD_FS = /* glsl */
      `${HEAD}
uniform sampler2D u_tex;      // bakeSky fluence (r = openness), buffer size
uniform sampler2D u_dir;      // bakeSky direction (rg)
uniform ivec2 u_org;          // map texel of view px (0, 0)
uniform vec2 u_view;          // view size in px
uniform vec2 u_ramp;          // 1 / ramp width per axis (px)
uniform int u_pad;            // buffer px of view px 0
out vec4 o;
void main() {
  ivec2 v = ivec2(gl_FragCoord.xy) - u_org;
  vec2 c = vec2(v) + 0.5;
  vec2 e = min(c, u_view - c) * u_ramp;                       // 0 at the edge of the view, 1 inside the ramp
  float w = clamp(e.x, 0.0, 1.0) * clamp(e.y, 0.0, 1.0);
  float op = max(texelFetch(u_tex, v + u_pad, 0).r, 0.0);
  vec2 d = texelFetch(u_dir, v + u_pad, 0).rg;
  o = vec4(op, op * d.x, op * d.y, 1.0) * w;
}
`;
      RESOLVE_FS = /* glsl */
      `${HEAD}
uniform sampler2D u_acc;
out vec4 o;
void main() {
  vec4 a = texelFetch(u_acc, ivec2(gl_FragCoord.xy), 0);
  if (a.a <= 1.0e-6) { o = vec4(0.0, 128.0 / 255.0, 128.0 / 255.0, 0.0); return; }
  float op = a.r / a.a;
  vec2 d = a.r > 1.0e-7 ? a.gb / a.r : vec2(0.0);
  float l = length(d);
  if (l > 1.0) d /= l;
  o = vec4(sqrt(clamp(op, 0.0, 1.0)), (d * 127.0 + 128.0) / 255.0, 1.0);
}
`;
    }
  });

  // engine/gfx/passes/shafts.js
  var MASK_FS;
  var init_shafts = __esm({
    "engine/gfx/passes/shafts.js"() {
      init_gl();
      init_lightenv();
      init_period();
      init_scale();
      init_material();
      MASK_FS = /* glsl */
      `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D u_gAux;
uniform sampler2D u_gAlbedo;
uniform ivec2 u_anchor;      // world-anchoring offset (0/1 per axis)
uniform vec4  u_z;           // x zNear, y zFar, z zFrame, w farGain
uniform vec4  u_glow;        // xy centre (buffer px), z 1/radius x (px), w glow weight
uniform vec4  u_glowB;       // x 1/radius y (px), y weight of source 2 (0 = none), zw centre of source 2 (buffer px)
uniform vec2  u_glowC;       // source 2: 1/radius x, 1/radius y
uniform vec4  u_glowD;       // source 3 (a third sky gap): x weight (0 = none), yz centre (buffer px)
uniform vec2  u_glowE;       // source 3: 1/radius x, 1/radius y
uniform float u_glowPow;     // exponent on d²: 1 = gaussian, 2 = flat-topped with steeper sides
uniform vec4  u_k;           // x kOcc, y kSky, z skyLum, w 1/KMAX
uniform float u_midOcc;      // extinction scale of layers inside the volume
uniform sampler2D u_gMat;    // r = material id
uniform ivec2 u_open;        // the ids of materials with shafts: false, 32 to a word: such px are not there for the light (0, 0: none)
out vec4 o_color;
${MATERIAL_OFF_GLSL}
void main() {
  ivec2 size = textureSize(u_gAux, 0);
  ivec2 base = ivec2(gl_FragCoord.xy) * 2 - u_anchor;
  float S = 0.0, K = 0.0;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    ivec2 p = clamp(base + ivec2(i, j), ivec2(0), size - 1);
    if (u_open != ivec2(0) && materialOff(u_open, int(texelFetch(u_gMat, p, 0).r * 255.0 + 0.5))) continue;
    float z = texelFetch(u_gAux, p, 0).r;
    if (z < 0.002) z = 1.0;                                   // empty = sky
    vec2 d = (vec2(p) + 0.5 - u_glow.xy) * vec2(u_glow.z, u_glowB.x);
    float gs = exp(-pow(dot(d, d), u_glowPow));
    if (u_glowB.y > 0.0) { vec2 d2 = (vec2(p) + 0.5 - u_glowB.zw) * u_glowC; gs = min(gs + u_glowB.y * exp(-dot(d2, d2)), 1.0); }
    if (u_glowD.x > 0.0) { vec2 d3 = (vec2(p) + 0.5 - u_glowD.yz) * u_glowE; gs = min(gs + u_glowD.x * exp(-dot(d3, d3)), 1.0); }
    float g = mix(1.0, gs, u_glow.w);
    if (u_k.z > 0.0) {
      vec3 a = texelFetch(u_gAlbedo, p, 0).rgb;
      g *= mix(1.0, dot(a * a, vec3(0.2126, 0.7152, 0.0722)), u_k.z);
    }
    if (z >= u_z.y) { S += g; K += u_k.y; }
    else if (z > u_z.x) {
      float r = (z - u_z.x) / (u_z.y - u_z.x);
      S += g * u_z.w * r * r; K += u_k.x * u_midOcc * (1.0 - r) * (1.0 - r);
    } else if (z >= u_z.z) { K += u_k.x; }
  }
  o_color = vec4(S * 0.25, sqrt(K * 0.25 * u_k.w), 0.0, 1.0);
}`;
    }
  });

  // engine/gfx/passes/bloom.js
  var HEAD2, EXTRACT_FS2, DOWN_FS, DOWNBLUR_FS, COMBINE_FS, GLOW_LIGHTS, GLOW_FS, GLOW_AT, RESOLVE_FS2, QUANT_FS, EMPTY3;
  var init_bloom = __esm({
    "engine/gfx/passes/bloom.js"() {
      init_gl();
      init_common_glsl();
      init_gbuffer();
      init_depth();
      init_scale();
      HEAD2 = /* glsl */
      `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
      EXTRACT_FS2 = HEAD2 + /* glsl */
      `${HDR_FLAG}
uniform sampler2D u_hdr;
uniform sampler2D u_gAux;
uniform ivec2 u_anchor;      // world-anchoring offset 0..7
uniform vec4  u_p;           // x threshold, y 1/knee, z emissive weight, w sky weight
uniform float u_max;
out vec4 o_color;
void main() {
  ivec2 size = textureSize(u_gAux, 0);
  ivec2 base = ivec2(gl_FragCoord.xy) * 2 - u_anchor;
  vec3 acc = vec3(0.0);
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    ivec2 p = base + ivec2(i, j);
    if (p.x < 0 || p.y < 0 || p.x >= size.x || p.y >= size.y) continue;
    vec4 h = textureLod(u_hdr, (vec2(p) + 0.5) / vec2(size), 0.0);
    vec3 c = h.rgb;
    vec2 ze = texelFetch(u_gAux, p, 0).rg;
    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    // (a = 2: an unlit px, 4 and more: one that keeps to its ramp. Its value is a tone, not light: only its emissive byte blooms)
    float k = flagIn(h.a) > 1.5 ? 0.0 : clamp((lum - u_p.x) * u_p.y, 0.0, 1.0);
    float w = max(k * k * (3.0 - 2.0 * k), clamp(ze.g * u_p.z, 0.0, 1.0));
    if (ze.r > 0.985 || ze.r < 0.002) w *= u_p.w;
    acc += min(max(c, vec3(0.0)), vec3(u_max)) * w;
  }
  o_color = vec4(acc * 0.25, 1.0);
}`;
      DOWN_FS = HEAD2 + /* glsl */
      `
uniform sampler2D u_src;
uniform vec2 u_srcTexel;
out vec4 o_color;
void main() {
  vec2 uv = gl_FragCoord.xy * 2.0 * u_srcTexel;
  vec3 c = textureLod(u_src, uv, 0.0).rgb * 4.0;
  c += textureLod(u_src, uv + vec2(-1.0, -1.0) * u_srcTexel, 0.0).rgb;
  c += textureLod(u_src, uv + vec2( 1.0, -1.0) * u_srcTexel, 0.0).rgb;
  c += textureLod(u_src, uv + vec2(-1.0,  1.0) * u_srcTexel, 0.0).rgb;
  c += textureLod(u_src, uv + vec2( 1.0,  1.0) * u_srcTexel, 0.0).rgb;
  o_color = vec4(c * 0.125, 1.0);
}`;
      DOWNBLUR_FS = HEAD2 + /* glsl */
      `
uniform sampler2D u_src;     // L2
uniform vec2 u_srcTexel;
uniform float u_spread;      // kernel scale (1 = σ ≈ 2.8 source texels ≈ 11 px)
out vec4 o_color;
const float WGT[5] = float[5](1.0, 0.775, 0.361, 0.101, 0.017);   // exp(-k² · 0.255)
void main() {
  vec2 uv = gl_FragCoord.xy * 2.0 * u_srcTexel, d = u_srcTexel * 2.0 * u_spread;
  vec3 c = vec3(0.0); float ws = 0.0;
  for (int j = -4; j <= 4; j++) for (int i = -4; i <= 4; i++) {
    float w = WGT[abs(i)] * WGT[abs(j)];
    c += textureLod(u_src, uv + vec2(float(i), float(j)) * d, 0.0).rgb * w; ws += w;
  }
  o_color = vec4(c / ws, 1.0);
}`;
      COMBINE_FS = HEAD2 + /* glsl */
      `
uniform sampler2D u_l1;
uniform sampler2D u_l2;
uniform sampler2D u_l3;
uniform vec2 u_t1;           // texel sizes of the three levels
uniform vec2 u_t2;
uniform vec2 u_t3;
uniform vec3 u_w;            // weights: tight L1, tight L2, halo L3 (intensity folded in)
out vec4 o_color;
vec3 tap4(sampler2D s, vec2 uv, vec2 h) {   // 4 bilinear taps at ±half a texel = 3×3 tent
  return 0.25 * (textureLod(s, uv + vec2(-h.x, -h.y), 0.0).rgb + textureLod(s, uv + vec2(h.x, -h.y), 0.0).rgb
               + textureLod(s, uv + vec2(-h.x, h.y), 0.0).rgb + textureLod(s, uv + vec2(h.x, h.y), 0.0).rgb);
}
void main() {
  vec2 uv = gl_FragCoord.xy * u_t1;
  vec3 c = tap4(u_l1, uv, u_t1 * 0.5) * u_w.x + tap4(u_l2, uv, u_t2 * 0.5) * u_w.y + tap4(u_l3, uv, u_t3 * 0.5) * u_w.z;
  o_color = vec4(c, 1.0);
}`;
      GLOW_LIGHTS = 6;
      GLOW_FS = HEAD2 + `#define GLOW_LIGHTS ${GLOW_LIGHTS}

uniform sampler2D u_src;     // L2
uniform vec2 u_srcTexel;
uniform float u_spread;
uniform vec2 u_thr;          // soft threshold on the luminance of L2: x = start, y = 1 / width
uniform vec4 u_vsize;        // xy = virtual full-res size (px), zw = anchoring offset (buffer px = uv · size − anchor)
uniform int u_winN;          // > 0: only the source inside a window round one of these lights; 0 = everywhere
uniform vec4 u_win[GLOW_LIGHTS];   // xy = buffer px of a point light, z = window radius px, w = weight
out vec4 o_color;
const float WGT[5] = float[5](1.0, 0.775, 0.361, 0.101, 0.017);
void main() {
  vec2 uv = gl_FragCoord.xy * u_srcTexel, d = u_srcTexel * u_spread;   // same resolution as L2: a blur, not a downsample
  vec3 c = vec3(0.0); float ws = 0.0;
  for (int j = -4; j <= 4; j++) for (int i = -4; i <= 4; i++) {
    float w = WGT[abs(i)] * WGT[abs(j)];
    vec2 tuv = uv + vec2(float(i), float(j)) * d;
    vec3 t = textureLod(u_src, tuv, 0.0).rgb;
    float k = clamp((dot(t, vec3(0.2126, 0.7152, 0.0722)) - u_thr.x) * u_thr.y, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    if (u_winN > 0) {
      vec2 p = tuv * u_vsize.xy - u_vsize.zw;
      float m = 0.0;
      for (int q = 0; q < GLOW_LIGHTS; q++) {
        if (q >= u_winN) break;
        m = max(m, u_win[q].w * (1.0 - smoothstep(0.6 * u_win[q].z, u_win[q].z, distance(p, u_win[q].xy))));
      }
      k *= m;
    }
    c += t * (k * w); ws += w;
  }
  o_color = vec4(c / ws, 1.0);
}`;
      GLOW_AT = /* glsl */
      `
uniform sampler2D u_glow;    // wide glow, quarter res (world-anchored like the pyramid)
uniform vec4 u_glowP;        // xy = 1 / virtual full-res size, z = gain (0 = off)
uniform vec2 u_glowAnchor;
vec3 glowAt() {
  if (u_glowP.z <= 0.0) return vec3(0.0);
  vec2 uv = (gl_FragCoord.xy + u_glowAnchor) * u_glowP.xy, h = u_glowP.xy * 2.0;
  return 0.25 * u_glowP.z * (textureLod(u_glow, uv + vec2(-h.x, -h.y), 0.0).rgb + textureLod(u_glow, uv + vec2(h.x, -h.y), 0.0).rgb
                           + textureLod(u_glow, uv + vec2(-h.x, h.y), 0.0).rgb + textureLod(u_glow, uv + vec2(h.x, h.y), 0.0).rgb);
}`;
      RESOLVE_FS2 = HEAD2 + /* glsl */
      `
uniform sampler2D u_src;
uniform vec2 u_srcTexel;
uniform vec2 u_anchor;
uniform float u_addGlow;     // 1: no quantise pass follows — the smooth glow is added here
${GLOW_AT}
out vec4 o_color;
void main() {
  vec3 c = textureLod(u_src, (gl_FragCoord.xy + u_anchor) * 0.5 * u_srcTexel, 0.0).rgb;
  if (u_addGlow > 0.5) c += glowAt();
  o_color = vec4(c, 1.0);
}`;
      QUANT_FS = HEAD2 + /* glsl */
      `
${BAYER}
${SCROLL_CLASS}
uniform sampler2D u_src;     // smooth glow, BUF size
uniform sampler2D u_prev;    // r = level chosen last frame (0, 1, 2 → 0, 85, 170 / 255)
uniform sampler2D u_gAux;    // r = z byte: which layer the pixel belongs to
uniform ivec2 u_clsAnchor[MAX_CLS];   // per scroll class: dither anchor (the grade pass's)
uniform ivec2 u_shift;       // previous buffer px = this px + shift (camera travel); x > 9000: no history
uniform vec3 u_q;            // x quantum (linear), y hysteresis (share of a level), z = 1: a half level below the first
uniform vec4 u_dw;           // dither width of a level edge (share of a level): x behind the play plane, y on it;
                             // z = step of the smooth glow behind the play plane (linear; 0 = smooth); w = z byte above which a pixel is behind
uniform float u_gsd;         // dither between two steps of the point lights' glow (0 = flat steps, 1 = a full ordered gradient)
${GLOW_AT}
layout(location = 0) out vec4 o_color;
layout(location = 1) out vec4 o_level;
// states 0..3 = levels 0, ½ (only with u_q.z), 1, 2 quanta; a state holds x in [LO, HI)
const float LVL[4] = float[4](0.0, 0.5, 1.0, 2.0);
void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy), size = textureSize(u_src, 0);
  vec3 b = texelFetch(u_src, ip, 0).rgb;
  float bl = max(max(b.r, b.g), b.b), x = bl / u_q.x;
  // the pixel's own layer: its Bayer threshold moves the level edges (a dithered seam on the layer, not a ring)
  float zb = floor(texelFetch(u_gAux, ip, 0).r * 255.0 + 0.5);
  bool far = zb > u_dw.w;
  float thr = bayer4(ip + u_clsAnchor[scrollClass(zb)]);
  x += (thr - 0.5) * (far ? u_dw.x : u_dw.y);
  bool hf = u_q.z > 0.5;
  float t0 = hf ? 0.25 : 0.5, t1 = hf ? 0.75 : 0.5;         // without the half level state 1 is empty
  int st = x < t0 ? 0 : x < t1 ? 1 : x < 1.5 ? 2 : 3;
  ivec2 pp = ip + u_shift;
  if (u_shift.x < 9000 && pp.x >= 0 && pp.y >= 0 && pp.x < size.x && pp.y < size.y) {
    int prev = int(floor(texelFetch(u_prev, pp, 0).r * 3.0 + 0.5));
    if (prev != 1 || hf) {
      // the remembered state holds while x stays within its range widened by the hysteresis
      float lo = prev == 0 ? -1.0 : prev == 1 ? t0 : prev == 2 ? t1 : 1.5;
      float hi = prev == 0 ? t0 : prev == 1 ? t1 : prev == 2 ? 1.5 : 1.0e9;
      float mlo = u_q.y * (prev == 3 ? 1.0 : hf ? 0.5 : 1.0), mhi = u_q.y * (prev == 2 ? 1.0 : hf ? 0.5 : 1.0);
      if (x >= lo - mlo && x < hi + mhi) st = prev;
    }
  }
  float lvl = LVL[st];
  vec3 gw = glowAt();
  if (far && u_dw.z > 0.0) {                                 // the lights' glow over a far layer: ordered steps, layer-anchored
    float gm = max(max(gw.r, gw.g), gw.b);
    gw *= gm > 1.0e-5 ? floor(gm / u_dw.z + 0.5 + (thr - 0.5) * u_gsd) * u_dw.z / gm : 0.0;
  }
  o_color = vec4((bl > 1.0e-5 ? b * (lvl * u_q.x / bl) : vec3(0.0)) + gw, 1.0);
  o_level = vec4(float(st) / 3.0, 0.0, 0.0, 1.0);
}`;
      EMPTY3 = Object.freeze({});
    }
  });

  // engine/gfx/renderer.js
  var PLAY_FAR, DEBUG_VIEW_NAMES, LIGHT_PASS_SLOTS, EMPTY4, AREA_GREY, WHITE3, RIM_PLANE, OPTIONS8, PRELOAD_OPTIONS, CALIBRATE_OPTIONS, BENCH_OPTIONS, AUTO_QUALITY_OPTIONS, FILL_AIR_OPTIONS, LENS_OPTIONS, DARK_MAP_OPTIONS, LIVE_LAYER_OPTIONS, LAYERS_OPTIONS, SPREAD_OPTIONS;
  var init_renderer = __esm({
    "engine/gfx/renderer.js"() {
      init_gl();
      init_air();
      init_batch();
      init_palette();
      init_governor();
      init_depth();
      init_gbuffer();
      init_material();
      init_pixelbuf();
      init_extract();
      init_composite();
      init_composite_glsl();
      init_fx();
      init_lut();
      init_lightenv();
      init_scale();
      init_options();
      init_uipass();
      init_present();
      init_sun();
      init_gi();
      init_gi_sky();
      init_shafts();
      init_bloom();
      init_lightenv();
      PLAY_FAR = 1 << 29;
      DEBUG_VIEW_NAMES = Object.freeze([
        "final",
        "prelut",
        "albedo",
        "depth",
        "normal",
        "emissive",
        "occluder",
        "scene",
        "sun",
        "gi",
        "shafts",
        "fog",
        "light",
        // the light × 0.5 (light 2 = white); above 2 a diagonal hatch whose density is the stop (2–4, 4–8, 8+)
        "lightstops",
        // the light in stops: every doubling one equal step of grey, never clips (light 1 ≈ 67 %, 8 = white)
        "hdr",
        "bloom",
        "ramp",
        // the px an fx mark holds to a ramp (fx.style({ ramp })): every ramp its own flat hue, the rest dark grey
        "scan",
        // capture() only: every px as env.screen.scan's lines show it ('final' without scan lines)
        "haze",
        // the air light AS COMPOSITED (frozen shafts × depth weight + area glow); 'shafts' is the pass's texture —
        // in a scrolling scene the frozen atlas of per-layer bands, not a screen image
        "material",
        // the material id of every px (gfx/material.js): 0 dark grey, every other id its own flat hue
        "occlusion",
        // the baked ao byte: white = open, darker = deeper in contact / crevice occlusion
        "shadow"
        // the key's SHADOW TERM alone (depth and cast shadows; 'sun' is shadow × the cloud cookie, so a drifting
        // cookie darkens it with no caster at all): what "does anything cast?" is read from
      ]);
      LIGHT_PASS_SLOTS = Object.freeze(
        /** @type {const} */
        ["sun", "gi", "shafts", "bloom"]
      );
      EMPTY4 = Object.freeze({});
      AREA_GREY = Object.freeze([0.2, 0.2, 0.2]);
      WHITE3 = Object.freeze([1, 1, 1]);
      RIM_PLANE = Object.freeze({ width: 2, minThick: 10, solid: 0.3 });
      OPTIONS8 = takes(
        "createRenderer",
        "width height depth passes nopasses quality:high|med|low scale autoResize subpixel profile gpuTiming debugGL guard skyMap shaftMarch letterbox",
        "",
        { passes: "sun gi shafts bloom" }
      );
      PRELOAD_OPTIONS = takes("r.preloadPalette", "async sliceMs");
      CALIBRATE_OPTIONS = takes("r.calibrate", "budgetMs frames gapMs tiers:high|med|low apply auto measure");
      BENCH_OPTIONS = takes("r.bench", "frames rounds");
      AUTO_QUALITY_OPTIONS = takes("r.setAutoQuality", "floor:high|med|low ceil:high|med|low slowMs windowFrames windowMs downWindows upAfterMs");
      FILL_AIR_OPTIONS = often(takes("r.fillAir", "show reach grain rough hue"));
      LENS_OPTIONS = often(takes("r.lens", "z parallax seed edge cell squash up"));
      DARK_MAP_OPTIONS = often(takes("r.setDarkMap", "x y tile"));
      LIVE_LAYER_OPTIONS = takes("r.addLiveLayer", "x y w h z parallax draw glows casts shade keep depth mats");
      LAYERS_OPTIONS = takes("r.setLayers", "keep casters");
      SPREAD_OPTIONS = often(takes("r.setEnvironmentSpread", "cell phase window"));
    }
  });

  // src/soft.js
  var LIN = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const c = i / 255;
    LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }
  var BITS = 6;
  var SIDE = 1 << BITS;
  var TO = new Uint8Array(4097);
  for (let i = 0; i <= 4096; i++) {
    const c = i / 4096;
    TO[i] = Math.round((c <= 31308e-7 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * (SIDE - 1));
  }
  var abgr = (c) => (4278190080 | (c & 255) << 16 | c & 65280 | c >> 16 & 255) >>> 0;
  var lab = (r, g, b) => {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  var RECT = 0;
  var TRI = 1;
  var RING = 3;
  var GLOW = 4;
  var LINE = 5;
  var REC = 12;
  function createSoft(canvas, W3, H2, top = 0) {
    const g2 = canvas.getContext("2d", { alpha: false }), img2 = g2.createImageData(W3, H2), out4 = new Uint32Array(img2.data.buffer), N2 = W3 * H2;
    const col = new Uint32Array(N2), zb = new Uint8Array(N2), bgC = new Uint32Array(N2), bgZ = new Uint8Array(N2);
    const lr = new Float32Array(N2), lg = new Float32Array(N2), lb = new Float32Array(N2), hit = new Uint8Array(N2), touched = new Int32Array(N2);
    let nt = 0;
    let layers = [], bgKey = "", ox = 0;
    const oy = -top;
    let pal3 = [], palLab = new Float32Array(0), exact = /* @__PURE__ */ new Map();
    const lut2 = new Uint32Array(SIDE ** 3);
    const nearest2 = (r, g, b) => {
      const [L, A2, B2] = lab(r, g, b);
      let best = 0, d = 1e9;
      for (let i = 0; i < pal3.length; i++) {
        const x = L - palLab[i * 3], y = A2 - palLab[i * 3 + 1], z = B2 - palLab[i * 3 + 2], e = x * x + y * y + z * z;
        if (e < d) {
          d = e;
          best = i;
        }
      }
      return pal3[best];
    };
    const snap = (c) => {
      let v = exact.get(c);
      if (v === void 0) exact.set(c, v = nearest2(LIN[c >> 16 & 255], LIN[c >> 8 & 255], LIN[c & 255]));
      return v;
    };
    const mixed = (i) => {
      let v = lut2[i];
      if (!v) {
        const k = 255 / (SIDE - 1);
        v = lut2[i] = nearest2(LIN[Math.round((i >> 2 * BITS) * k)], LIN[Math.round((i >> BITS & SIDE - 1) * k)], LIN[Math.round((i & SIDE - 1) * k)]);
      }
      return v;
    };
    let Z2 = 0, style = null;
    const span2 = (y, x0, x1, c) => {
      if (y < 0 || y >= H2) return;
      if (x0 < 0) x0 = 0;
      if (x1 > W3) x1 = W3;
      for (let i = y * W3 + x0, e = y * W3 + x1; i < e; i++) if (Z2 <= zb[i]) {
        zb[i] = Z2;
        col[i] = c;
      }
    };
    const P = new Float64Array(64);
    const fill = (n, fn, c) => {
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i < n; i++) {
        const y = P[i * 2 + 1];
        if (y < lo) lo = y;
        if (y > hi) hi = y;
      }
      const y0 = Math.max(0, Math.ceil(lo - 0.502)), y1 = Math.min(H2 - 1, Math.floor(hi - 0.501));
      for (let y = y0; y <= y1; y++) {
        const yc = y + 0.5 + 1 / 512;
        let a = 1e9, b = -1e9;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const ya = P[j * 2 + 1], yb = P[i * 2 + 1];
          if (ya <= yc === yb <= yc) continue;
          const x = P[j * 2] + (yc - ya) / (yb - ya) * (P[i * 2] - P[j * 2]);
          if (x < a) a = x;
          if (x > b) b = x;
        }
        if (b > a) fn(y, Math.ceil(a - 0.5 - 1 / 256), Math.ceil(b - 0.5 - 1 / 256), c);
      }
    };
    const batch = {
      /** 미리 팔레트에 맞춘 색으로 된 그림을 통째로 찍습니다 (0은 투명). stamp는 팔레트가 바뀌었는지 보는 표 */
      color: (c) => snap(c),
      stamp: () => exact,
      image(p, w, h, x, y) {
        x = Math.round(x - ox);
        y -= oy;
        const a = Math.max(0, -x), b = Math.min(w, W3 - x);
        for (let j = Math.max(0, -y); j < h && y + j < H2; j++) for (let i = a, q = j * w + a, k = (y + j) * W3 + x + a; i < b; i++, q++, k++) if (p[q] && Z2 <= zb[k]) {
          zb[k] = Z2;
          col[k] = p[q];
        }
        return batch;
      },
      style(s) {
        if (s !== style) {
          style = s;
          Z2 = s._zb;
        }
        return batch;
      },
      rect(x, y, w, h, c) {
        if (w < 0) {
          x += w;
          w = -w;
        }
        if (h < 0) {
          y += h;
          h = -h;
        }
        x -= ox;
        y -= oy;
        const x0 = Math.ceil(x - 0.5), x1 = Math.ceil(x + w - 0.5), y1 = Math.ceil(y + h - 0.5), k = snap(c);
        for (let j = Math.ceil(y - 0.5); j < y1; j++) span2(j, x0, x1, k);
        return batch;
      },
      tri(ax, ay, bx, by, cx, cy, c) {
        P[0] = ax - ox;
        P[1] = ay - oy;
        P[2] = bx - ox;
        P[3] = by - oy;
        P[4] = cx - ox;
        P[5] = cy - oy;
        fill(3, span2, snap(c));
        return batch;
      },
      poly(p, c) {
        const n = p.length >> 1;
        for (let i = 0; i < n; i++) {
          P[i * 2] = p[i * 2] - ox;
          P[i * 2 + 1] = p[i * 2 + 1] - oy;
        }
        fill(n, span2, snap(c));
        return batch;
      },
      ellipse(x, y, rx, ry, rot, c) {
        rx = Math.max(0.5, rx);
        ry = Math.max(0.5, ry);
        x -= ox;
        y -= oy;
        const k = snap(c), y1 = Math.floor(y + ry - 0.5);
        for (let j = Math.ceil(y - ry - 0.5); j <= y1; j++) {
          const v = (j + 0.5 - y) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
          span2(j, Math.ceil(x - h - 0.5), Math.floor(x + h - 0.5) + 1, k);
        }
        return batch;
      }
    };
    let rec = new Float64Array(REC * 2048), nr = 0, fz = 0, fadd = 0;
    const put = (t, a, b, c, d, e, f, color, al) => {
      if (!(al > 0)) return fx;
      b -= oy;
      if (t === RECT || t === LINE || t === TRI) d -= oy;
      if (t === TRI) f -= oy;
      if ((nr + 1) * REC > rec.length) {
        const n = new Float64Array(rec.length * 2);
        n.set(rec);
        rec = n;
      }
      const i = nr++ * REC;
      rec[i] = t;
      rec[i + 1] = a;
      rec[i + 2] = b;
      rec[i + 3] = c;
      rec[i + 4] = d;
      rec[i + 5] = e;
      rec[i + 6] = f;
      rec[i + 7] = color;
      rec[i + 8] = al;
      rec[i + 9] = fz;
      rec[i + 10] = fadd;
      return fx;
    };
    const fx = {
      style(s) {
        fz = Math.max(1, Math.round(s.z * 255));
        fadd = s.blend === "add" ? 1 : 0;
        return fx;
      },
      rect(x, y, w, h, c, a = 1) {
        return w > 0 && h > 0 ? put(RECT, x - ox, y, x - ox + w, y + h, 0, 0, c, a) : fx;
      },
      tri(ax, ay, bx, by, cx, cy, c, a = 1) {
        return put(TRI, ax - ox, ay, bx - ox, by, cx - ox, cy, c, a);
      },
      poly(p, c, a = 1) {
        for (let k = 1; k + 1 < p.length >> 1; k++) fx.tri(p[0], p[1], p[k * 2], p[k * 2 + 1], p[k * 2 + 2], p[k * 2 + 3], c, a);
        return fx;
      },
      band(x0, y0, x1, y1, w0, w1, c, a = 1) {
        const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
        if (l < 1e-6) return fx;
        const nx = -dy / l / 2, ny = dx / l / 2;
        fx.tri(x0 + nx * w0, y0 + ny * w0, x1 + nx * w1, y1 + ny * w1, x1 - nx * w1, y1 - ny * w1, c, a);
        return fx.tri(x0 + nx * w0, y0 + ny * w0, x1 - nx * w1, y1 - ny * w1, x0 - nx * w0, y0 - ny * w0, c, a);
      },
      circle(x, y, r, c, a = 1) {
        return r < 0.75 ? fx.rect(Math.floor(x), Math.floor(y), 1, 1, c, a) : put(RING, x - ox, y, r, r, 1, 0, c, a);
      },
      ring(x, y, r, w, c, a = 1, q = 1) {
        return r > 0 && w > 0 ? put(RING, x - ox, y, r, w, q > 0 ? q : 1, 0, c, a) : fx;
      },
      ellipse(x, y, rx, ry, c, a = 1) {
        return rx > 0 && ry > 0 ? fx.ring(x, y, rx, rx, c, a, ry / rx) : fx;
      },
      glow(x, y, r, c, a = 1) {
        return r > 0 ? put(GLOW, x - ox, y, r, 0, 0, 0, c, a) : fx;
      },
      line(x0, y0, x1, y1, w, c, a = 1) {
        return put(LINE, x0 - ox, y0, x1 - ox, y1, 0, 0, c, a);
      },
      star(x, y, r, c, a = 1) {
        x = Math.floor(x);
        y = Math.floor(y);
        const R6 = Math.max(0, Math.round(r));
        fx.rect(x, y, 1, 1, c, a);
        if (R6) {
          const n = Math.ceil(R6 / 2), m = R6 - n, h = a / 2;
          fx.rect(x - n, y, n, 1, c, a).rect(x + 1, y, n, 1, c, a).rect(x, y - n, 1, n, c, a).rect(x, y + 1, 1, n, c, a);
          if (m) fx.rect(x - R6, y, m, 1, c, h).rect(x + 1 + n, y, m, 1, c, h).rect(x, y - R6, 1, m, c, h).rect(x, y + 1 + n, 1, m, c, h);
        }
        return fx;
      }
    };
    let cr = 0, cg = 0, cb = 0, ca = 0, keep2 = 0, cz = 0;
    const dot = (i, k) => {
      if (zb[i] < cz) return;
      if (!hit[i]) {
        hit[i] = 1;
        touched[nt++] = i;
        const c = col[i];
        lr[i] = LIN[c & 255];
        lg[i] = LIN[c >> 8 & 255];
        lb[i] = LIN[c >> 16 & 255];
      }
      const m = keep2 ? 1 : 1 - ca * k;
      lr[i] = lr[i] * m + cr * k;
      lg[i] = lg[i] * m + cg * k;
      lb[i] = lb[i] * m + cb * k;
    };
    const soft = (y, x0, x1) => {
      if (y < 0 || y >= H2) return;
      if (x0 < 0) x0 = 0;
      if (x1 > W3) x1 = W3;
      for (let i = y * W3 + x0, e = y * W3 + x1; i < e; i++) dot(i, 1);
    };
    function flush() {
      for (let q = 0; q < nr; q++) {
        const i = q * REC, t = rec[i], a = rec[i + 1], b = rec[i + 2], c = rec[i + 3], d = rec[i + 4], e = rec[i + 5], f = rec[i + 6], k = rec[i + 7];
        ca = rec[i + 8];
        cz = rec[i + 9];
        keep2 = rec[i + 10];
        cr = LIN[k >> 16 & 255] * ca;
        cg = LIN[k >> 8 & 255] * ca;
        cb = LIN[k & 255] * ca;
        if (t === RECT) {
          const x0 = Math.ceil(a - 0.5), x1 = Math.ceil(c - 0.5), y1 = Math.ceil(d - 0.5);
          for (let y = Math.ceil(b - 0.5); y < y1; y++) soft(y, x0, x1);
        } else if (t === TRI) {
          P[0] = a;
          P[1] = b;
          P[2] = c;
          P[3] = d;
          P[4] = e;
          P[5] = f;
          fill(3, soft);
        } else if (t === RING) {
          const ry = c * e, ri = c - d, y1 = Math.floor(b + ry - 0.5);
          for (let y = Math.ceil(b - ry - 0.5); y <= y1; y++) {
            const v = (y + 0.5 - b) / e, h = Math.sqrt(Math.max(0, c * c - v * v)), x0 = Math.ceil(a - h - 0.5), x1 = Math.floor(a + h - 0.5) + 1;
            if (ri > 0 && Math.abs(v) <= ri) {
              const n = Math.sqrt(ri * ri - v * v);
              soft(y, x0, Math.ceil(a - n - 0.5));
              soft(y, Math.max(x0, Math.floor(a + n - 0.5) + 1), x1);
            } else soft(y, x0, x1);
          }
        } else if (t === GLOW) {
          const y1 = Math.min(H2 - 1, Math.floor(b + c)), xa = Math.max(0, Math.ceil(a - c - 0.5)), xb = Math.min(W3 - 1, Math.floor(a + c - 0.5));
          for (let y = Math.max(0, Math.ceil(b - c - 0.5)); y <= y1; y++) {
            const dy = y + 0.5 - b, q2 = dy * dy;
            for (let x = xa; x <= xb; x++) {
              const dx = x + 0.5 - a, e2 = dx * dx + q2;
              if (e2 < c * c) {
                const r = 1 - Math.sqrt(e2) / c;
                dot(y * W3 + x, r * r);
              }
            }
          }
        } else {
          const n = Math.max(1, Math.round(Math.max(Math.abs(c - a), Math.abs(d - b))));
          for (let j = 0; j < n; j++) {
            const u = (j + 0.5) / n, x = Math.floor(a + (c - a) * u), y = Math.floor(b + (d - b) * u);
            if (x >= 0 && x < W3 && y >= 0 && y < H2) dot(y * W3 + x, 1);
          }
        }
      }
      const S4 = (v) => TO[v >= 1 ? 4096 : v * 4096 | 0];
      for (let q = 0; q < nt; q++) {
        const i = touched[q];
        hit[i] = 0;
        col[i] = mixed(S4(lr[i]) << 2 * BITS | S4(lg[i]) << BITS | S4(lb[i]));
      }
      nt = 0;
      nr = 0;
    }
    const over2 = (i, c, a) => {
      if (a >= 1) {
        out4[i] = abgr(c);
        return;
      }
      const o = out4[i], r = o & 255, g = o >> 8 & 255, b = o >> 16 & 255;
      out4[i] = (4278190080 | b + ((c & 255) - b) * a << 16 | g + ((c >> 8 & 255) - g) * a << 8 | r + ((c >> 16 & 255) - r) * a) >>> 0;
    };
    const ui = {
      width: W3,
      height: H2,
      rect(x, y, w, h, c, a = 1) {
        const x0 = Math.max(0, Math.round(x)), x1 = Math.min(W3, Math.round(x) + Math.round(w)), y1 = Math.min(H2, Math.round(y) + Math.round(h));
        for (let j = Math.max(0, Math.round(y)); j < y1; j++) for (let i = x0; i < x1; i++) over2(j * W3 + i, c, a);
        return ui;
      },
      bitmap(bits2, w, h, x, y, c, a = 1) {
        x = Math.round(x);
        y = Math.round(y);
        for (let j = 0; j < h; j++) if (y + j >= 0 && y + j < H2) {
          for (let i = 0; i < w; i++) if (bits2[j * w + i] && x + i >= 0 && x + i < W3) over2((y + j) * W3 + x + i, c, a);
        }
        return ui;
      }
    };
    function background(cam2) {
      const at = layers.map((l) => Math.max(0, Math.min(l.w - W3, Math.floor(cam2 * l.par)))), key = at.join();
      if (key === bgKey) return;
      bgKey = key;
      bgC.fill(4278190080);
      bgZ.fill(255);
      layers.forEach((l, q) => {
        const s = at[q], all = l.solid;
        for (let y = 0; y < Math.min(H2, l.h - oy); y++) {
          const v = y + oy, a = (v < 0 ? -v & 1 : v) * l.w + s, b = y * W3;
          if (all) {
            bgC.set(l.c.subarray(a, a + W3), b);
            bgZ.set(l.z.subarray(a, a + W3), b);
          } else for (let x = 0; x < W3; x++) {
            const c = l.c[a + x];
            if (c) {
              bgC[b + x] = c;
              bgZ[b + x] = l.z[a + x];
            }
          }
        }
      });
    }
    return {
      width: W3,
      height: H2,
      top,
      batch,
      fx,
      ui,
      /** 배경과 그 팔레트: 층마다 색을 미리 팔레트에 맞춰 둡니다 (뒤에서 앞으로) */
      setScene(baked, colors) {
        pal3 = [...new Set(colors)].map(abgr);
        palLab = new Float32Array(pal3.length * 3);
        pal3.forEach((c, i) => palLab.set(lab(LIN[c & 255], LIN[c >> 8 & 255], LIN[c >> 16 & 255]), i * 3));
        exact = /* @__PURE__ */ new Map();
        lut2.fill(0);
        bgKey = "";
        layers = [...baked].sort((a, b) => b.z - a.z).map((l) => {
          const n = l.width * l.height, c = new Uint32Array(n), z = new Uint8Array(n);
          let solid = true;
          for (let i = 0; i < n; i++) {
            if (l.albedo[i * 4 + 3] < 128 && !l.aux[i * 4]) {
              solid = false;
              continue;
            }
            c[i] = snap(l.albedo[i * 4] << 16 | l.albedo[i * 4 + 1] << 8 | l.albedo[i * 4 + 2]);
            z[i] = l.aux[i * 4] || Math.round(l.z * 255);
          }
          return { w: l.width, h: l.height, par: Array.isArray(l.parallax) ? l.parallax[0] : l.parallax, c, z, solid };
        });
      },
      begin(cam2) {
        ox = Math.floor(cam2);
        background(cam2);
        col.set(bgC);
        zb.set(bgZ);
        style = null;
      },
      /** 반투명 붓을 풀고, 흔들어서, 글자를 얹어 올립니다 */
      end(sx, sy, drawUi2) {
        flush();
        if (sx || sy) for (let y = 0; y < H2; y++) {
          const r = Math.max(0, Math.min(H2 - 1, y - sy)) * W3;
          for (let x = 0; x < W3; x++) out4[y * W3 + x] = col[r + Math.max(0, Math.min(W3 - 1, x - sx))];
        }
        else out4.set(col);
        drawUi2(ui);
        g2.putImageData(img2, 0, 0);
      }
    };
  }

  // engine/core/loop.js
  init_options();
  var STEP = 1 / 60;
  var MAX_CATCHUP_STEPS = 5;
  var OPTIONS = takes("createLoop", "update render frozenUpdate step maxSteps raf caf now");
  function createLoop(opts) {
    OPTIONS(opts);
    const step3 = opts.step ?? STEP;
    const stepMs = step3 * 1e3;
    const maxSteps = opts.maxSteps ?? MAX_CATCHUP_STEPS;
    const update2 = opts.update;
    const render2 = opts.render ?? (() => {
    });
    const frozenUpdate = opts.frozenUpdate ?? null;
    const now2 = opts.now ?? (() => globalThis.performance.now());
    const g = (
      /** @type {any} */
      globalThis
    );
    const raf = opts.raf ?? (typeof g.requestAnimationFrame === "function" ? (cb) => g.requestAnimationFrame(cb) : (cb) => setTimeout(() => cb(now2()), 16));
    const caf = opts.caf ?? (typeof g.cancelAnimationFrame === "function" ? (h) => g.cancelAnimationFrame(h) : (h) => clearTimeout(h));
    let acc = 0;
    let slowLeft = 0;
    let dropBacklog = false;
    let last2 = -1;
    let handle = null;
    function tickOnce() {
      loop.tick++;
      if (loop.hitstopLeft > 0) {
        loop.hitstopLeft--;
        if (frozenUpdate) frozenUpdate(step3);
        return;
      }
      update2(step3);
      loop.frame++;
      loop.time = loop.frame * step3;
      if (slowLeft > 0 && --slowLeft === 0) loop.timeScale = 1;
    }
    function onFrame(t) {
      if (!loop.running) return;
      handle = raf(onFrame);
      const elapsed = last2 < 0 ? stepMs : t - last2;
      last2 = t;
      loop.advance(elapsed);
    }
    const loop = {
      running: false,
      paused: false,
      frame: 0,
      tick: 0,
      time: 0,
      alpha: 0,
      timeScale: 1,
      hitstopLeft: 0,
      stats: { stepsLastFrame: 0, droppedMs: 0, frames: 0 },
      start() {
        if (loop.running) return;
        loop.running = true;
        last2 = -1;
        handle = raf(onFrame);
      },
      stop() {
        loop.running = false;
        if (handle !== null) caf(handle);
        handle = null;
      },
      pause(flag = true) {
        loop.paused = flag;
        if (!flag) acc = 0;
      },
      resume() {
        loop.pause(false);
      },
      step(n = 1) {
        for (let i = 0; i < n; i++) tickOnce();
        acc = 0;
        loop.alpha = 0;
        render2(0);
      },
      hitstop(frames) {
        if (frames > loop.hitstopLeft) loop.hitstopLeft = frames | 0;
      },
      slowMo(scale, ticks) {
        loop.timeScale = scale > 0 ? scale : 1;
        slowLeft = Math.max(0, ticks | 0);
        if (slowLeft === 0) loop.timeScale = 1;
      },
      resetAccumulator() {
        acc = 0;
        last2 = -1;
        dropBacklog = true;
      },
      advance(ms) {
        let steps = 0;
        if (!loop.paused) {
          let dt = ms < 0 ? 0 : ms > 250 ? 250 : ms;
          if (Math.abs(dt - stepMs) < 1.5) dt = stepMs;
          else if (Math.abs(dt - stepMs * 0.5) < 1) dt = stepMs * 0.5;
          else if (Math.abs(dt - stepMs * 2) < 2) dt = stepMs * 2;
          acc += dt * loop.timeScale;
          dropBacklog = false;
          while (acc >= stepMs - 1e-6 && steps < maxSteps) {
            tickOnce();
            steps++;
            if (dropBacklog) {
              acc = 0;
              break;
            }
            acc -= stepMs;
          }
          dropBacklog = false;
          if (acc < 0) acc = 0;
          if (acc >= stepMs) {
            loop.stats.droppedMs += acc - acc % stepMs;
            acc %= stepMs;
          }
          loop.alpha = acc / stepMs;
        }
        loop.stats.stepsLastFrame = steps;
        loop.stats.frames++;
        render2(loop.paused ? 0 : loop.alpha);
        return steps;
      }
    };
    return loop;
  }

  // engine/core/plugs.js
  init_options();
  var PATH_OF_OPTIONS = takes("pathOf", "u i dx dy");
  var PLACES_OF_OPTIONS = takes("placesOf", "n i stride");
  var GROUND_OF_OPTIONS = takes("groundOf", "x0 reach");
  var LEVEL_OF_OPTIONS = takes("levelOf", "from to i");
  var LOOK_OF_OPTIONS = takes("lookOf", "px");

  // engine/pixelcore.js
  init_scale();

  // engine/core/rng.js
  function makeRng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    return Object.assign(next, {
      /** float in [lo,hi) */
      range: (lo, hi) => lo + (hi - lo) * next(),
      /** int in [lo,hi] inclusive */
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      /** true with probability p */
      chance: (p) => next() < p,
      /** random element */
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      /** signed float in [-1,1) */
      signed: () => next() * 2 - 1,
      /** derive an independent child generator */
      fork: (salt = 0) => makeRng(Math.imul(a ^ 2654435769, 2246822507) + salt * 3266489909 >>> 0)
    });
  }
  function hash2(x, y, seed = 0) {
    let h = (Math.imul(x | 0, 668265261) ^ Math.imul(y | 0, 374761393) ^ Math.imul(seed | 0, 2654435761)) >>> 0;
    h = Math.imul(h ^ h >>> 15, 739982445) >>> 0;
    h = Math.imul(h ^ h >>> 12, 695872825) >>> 0;
    return ((h ^ h >>> 15) >>> 0) / 4294967296;
  }
  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function valueNoise(x, y, seed = 0) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let xf = x - xi, yf = y - yi;
    xf = xf * xf * (3 - 2 * xf);
    yf = yf * yf * (3 - 2 * yf);
    const hs = Math.imul(seed | 0, 2654435761);
    const hx0 = Math.imul(xi | 0, 668265261), hx1 = Math.imul(xi + 1 | 0, 668265261);
    const hy0 = Math.imul(yi | 0, 374761393), hy1 = Math.imul(yi + 1 | 0, 374761393);
    let h = (hx0 ^ hy0 ^ hs) >>> 0;
    h = Math.imul(h ^ h >>> 15, 739982445) >>> 0;
    h = Math.imul(h ^ h >>> 12, 695872825) >>> 0;
    const a = ((h ^ h >>> 15) >>> 0) / 4294967296;
    h = (hx1 ^ hy0 ^ hs) >>> 0;
    h = Math.imul(h ^ h >>> 15, 739982445) >>> 0;
    h = Math.imul(h ^ h >>> 12, 695872825) >>> 0;
    const b = ((h ^ h >>> 15) >>> 0) / 4294967296;
    h = (hx0 ^ hy1 ^ hs) >>> 0;
    h = Math.imul(h ^ h >>> 15, 739982445) >>> 0;
    h = Math.imul(h ^ h >>> 12, 695872825) >>> 0;
    const c = ((h ^ h >>> 15) >>> 0) / 4294967296;
    h = (hx1 ^ hy1 ^ hs) >>> 0;
    h = Math.imul(h ^ h >>> 15, 739982445) >>> 0;
    h = Math.imul(h ^ h >>> 12, 695872825) >>> 0;
    const d = ((h ^ h >>> 15) >>> 0) / 4294967296;
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  }
  var createCellSample = () => ({ f1: 9, f2: 9, id: 0, dx: 0, dy: 0 });

  // engine/core/style.js
  init_options();
  var NONE = Object.freeze({ seed: 0, outline: (
    /** @type {'none' | 'ink' | 'own' | null} */
    null
  ), ink: 1315354 });
  var NOW = NONE;
  var OPTIONS2 = takes("setStyle", "seed outline ink");
  function seedOf(own, usual) {
    if (own !== void 0) return own;
    if (!NOW.seed) return usual;
    let h = Math.imul(NOW.seed ^ Math.imul(usual + 1, 2654435761), 2246822507);
    h ^= h >>> 13;
    h = Math.imul(h, 3266489909);
    return ((h ^ h >>> 16) >>> 0) % 99991;
  }
  function rowOf(own, table, seed, who = "a look", any = Object.keys(table), salt = 0) {
    const name = own ?? any[Math.floor(hash2(seed * 13 + 5, 41 + salt, 7) * any.length)], row = typeof name === "string" ? table[name] : name;
    if (!row) throw new Error(`${who}: there is no '${name}' (${Object.keys(table).join(", ")}, or a row like those)`);
    return row;
  }

  // engine/pixelcore.js
  init_period();

  // engine/live/core.js
  init_scale();
  init_period();
  init_options();

  // engine/phys/verlet.js
  init_scale();
  init_options();
  init_batch();
  var CORNERS = 16;
  var LINE_FLOATS = 8 + CORNERS * 3;
  var Q2 = new Float64Array(4);
  var OUT = new Float64Array(2);
  var HIT = new Int32Array(2);
  var W = new Float64Array(6);
  var DX = Int8Array.of(0, 0, -1, 1, -1, 1, -1, 1);
  var DY = Int8Array.of(-1, 1, 0, 0, -1, -1, 1, 1);
  var SKIN = 1 / 128;
  var VERLET_OPTIONS = takes("createVerlet", "gravity gravityX damping iterations windResponse friction capacity");
  var COUPLE_OPTIONS = takes("verlet.couple", "ox oy mass");
  var STICK_OPTIONS = often(takes("verlet.addStick", "length stiffness mode:both|pull|push tear collide"));
  var POINT_OPTIONS = often(takes("verlet.addPoint", "pinned mass collide"));
  var MAKE_ROPE_OPTIONS = takes("makeRope", "sim slack length pinA pinB stiffness collide wrap tear mass tipMass gravity damping iterations windResponse friction");
  var MAKE_CLOTH_OPTIONS = takes("makeCloth", "sim x y spacing pinTop pinCorners shear stiffness tear collide wrap gravity damping iterations windResponse");
  var MAKE_BLOB_OPTIONS = takes("makeBlob", "sim pressure stiffness spokes collide mass gravity damping iterations windResponse friction");
  var DOME = makeStyle({ shade: "round" });
  var FLAT = makeStyle({ shade: "flat" });
  var WIND_FIELD_OPTIONS = takes("createWindField", "x y gust scale speed seed shelter");

  // engine/live/shelter.js
  init_scale();
  init_options();
  var BAKE_SHELTER_OPTIONS = takes("bakeShelter", "collider box dir lee cell");

  // engine/live/field.js
  init_scale();
  init_period();
  init_options();
  var TAU2 = Math.PI * 2;
  var FIELD_KINDS = Object.freeze(["wind", "wave", "ripple", "noise", "pulse", "disturb", "vortex", "curl", "orbit", "home", "front"]);
  var IN = new Float64Array(2);
  var OV = new Float32Array(2);
  var DH = 1 / 120;
  var PL = new Float64Array(2);
  var KIND_OPTIONS = Object.fromEntries(Object.entries({
    wind: "amp lift wind",
    wave: "amp length speed dir axis:x|y|xy ragged",
    ripple: "x w y cell amp swell tension damping spread",
    noise: "amp cell speed dir",
    pulse: "x y speed width decay amp every t0",
    disturb: "reach gain",
    vortex: "x y r period core squash tilt",
    orbit: "x y r period squash tilt",
    home: "x y every r swirl ease spread out squash tilt",
    curl: "amp cell period",
    front: "every speed rise fall amp gust ragged dir x y t0 from reach wind"
  }).map(([kind, own]) => [kind, takes(`createField('${kind}')`, `${own} hz seed unit`)]));
  var FIELD_OF_OPTIONS = takes("fieldOf", "hz");
  var DRIVER_OPTIONS = takes("createDriver", "motion to hz channels");

  // engine/live/core.js
  init_depth();
  init_batch();
  var TAU3 = Math.PI * 2;
  function presetTable(rows) {
    for (const v of Object.values(rows)) if (v !== null && typeof v === "object") presetTable(v);
    return Object.freeze(rows);
  }
  var WIND_OPTIONS = takes("createWind", "x y gust scale speed seed loop shelter fields");
  var PLANE_OPTIONS = takes("createPlane", "parallax z scale layer name x y px py ox oy");
  var NO_STYLE = makeStyle({});

  // engine/core/stitch.js
  init_scale();
  init_options();
  init_lut();
  var STITCH_OPTIONS = takes("createStitch", "T blend warm every cell turn");

  // engine/core/math.js
  var TAU4 = Math.PI * 2;
  var clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  var lerp = (a, b, t) => a + (b - a) * t;
  var rgbToHex = (r, g, b) => (r & 255) << 16 | (g & 255) << 8 | b & 255;
  var srgbToLinear2 = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  var linearToSrgb = (v) => {
    const c = v <= 31308e-7 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
    return Math.round(clamp01(c) * 255);
  };
  function rgbToOklab(r, g, b) {
    const lr = srgbToLinear2(r), lg = srgbToLinear2(g), lb = srgbToLinear2(b);
    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ];
  }
  function oklabToRgb(L, a, b) {
    const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
    return [
      linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
    ];
  }
  var hexToOklab2 = (hex2) => rgbToOklab(hex2 >> 16 & 255, hex2 >> 8 & 255, hex2 & 255);
  function oklabToHex2(L, a, b) {
    const c = oklabToRgb(L, a, b);
    return rgbToHex(c[0], c[1], c[2]);
  }
  var hexToLinear2 = (hex2, scale = 1) => [
    srgbToLinear2(hex2 >> 16 & 255) * scale,
    srgbToLinear2(hex2 >> 8 & 255) * scale,
    srgbToLinear2(hex2 & 255) * scale
  ];
  var linearToHex = (rgb) => rgbToHex(linearToSrgb(rgb[0]), linearToSrgb(rgb[1]), linearToSrgb(rgb[2]));

  // engine/core/input.js
  init_options();
  var BASE_ACTIONS = Object.freeze(["left", "right", "up", "down", "confirm", "cancel", "pause"]);
  var DIR_KEYS = {
    ArrowLeft: ["left"],
    KeyA: ["left"],
    ArrowRight: ["right"],
    KeyD: ["right"],
    ArrowUp: ["up"],
    KeyW: ["up"],
    ArrowDown: ["down"],
    KeyS: ["down"]
  };
  var DIR_PAD = { 12: ["up"], 13: ["down"], 14: ["left"], 15: ["right"] };
  var INPUT_PRESETS = Object.freeze({
    /** Side-view platformer: jump / attack / dash / interact. Z,Space jump · X attack · C dash · E interact. */
    platformer: Object.freeze({
      actions: Object.freeze([...BASE_ACTIONS, "jump", "attack", "dash", "interact"]),
      keys: Object.freeze({
        ...DIR_KEYS,
        KeyZ: ["jump", "confirm"],
        Space: ["jump", "confirm"],
        KeyK: ["jump", "confirm"],
        KeyX: ["attack", "cancel"],
        KeyJ: ["attack"],
        KeyC: ["dash"],
        ShiftLeft: ["dash"],
        KeyL: ["dash"],
        KeyE: ["interact"],
        Enter: ["confirm", "interact"],
        NumpadEnter: ["confirm", "interact"],
        Escape: ["pause", "cancel"],
        Backspace: ["cancel"],
        KeyP: ["pause"]
      }),
      padButtons: Object.freeze({
        ...DIR_PAD,
        0: ["jump", "confirm"],
        // A / cross
        1: ["dash", "cancel"],
        // B / circle
        2: ["attack"],
        // X / square
        3: ["interact"],
        // Y / triangle
        5: ["dash"],
        // RB
        9: ["pause"]
        // start
      })
    }),
    /** Menus, UI pieces, stills with a few toggles. */
    menu: Object.freeze({
      actions: BASE_ACTIONS,
      keys: Object.freeze({
        ...DIR_KEYS,
        Enter: ["confirm"],
        NumpadEnter: ["confirm"],
        Space: ["confirm"],
        KeyZ: ["confirm"],
        Escape: ["cancel", "pause"],
        Backspace: ["cancel"],
        KeyX: ["cancel"]
      }),
      padButtons: Object.freeze({ ...DIR_PAD, 0: ["confirm"], 1: ["cancel"], 9: ["pause"] })
    }),
    /** Top-down: 8-way movement, a primary and a secondary action, interact. */
    topdown: Object.freeze({
      actions: Object.freeze([...BASE_ACTIONS, "primary", "secondary", "interact"]),
      keys: Object.freeze({
        ...DIR_KEYS,
        Space: ["primary", "confirm"],
        KeyZ: ["primary", "confirm"],
        KeyJ: ["primary"],
        KeyX: ["secondary", "cancel"],
        KeyK: ["secondary"],
        ShiftLeft: ["secondary"],
        KeyE: ["interact"],
        Enter: ["confirm", "interact"],
        NumpadEnter: ["confirm", "interact"],
        Escape: ["pause", "cancel"],
        Backspace: ["cancel"]
      }),
      padButtons: Object.freeze({ ...DIR_PAD, 0: ["primary", "confirm"], 1: ["cancel"], 2: ["secondary"], 3: ["interact"], 9: ["pause"] })
    })
  });
  var ACTIONS = INPUT_PRESETS.platformer.actions;
  var DEFAULT_KEYS = INPUT_PRESETS.platformer.keys;
  var DEFAULT_PAD_BUTTONS = INPUT_PRESETS.platformer.padButtons;
  var OPTIONS6 = takes("createInput", "source getGamepads preset actions keys padButtons extraKeys extraActions deadzoneX deadzoneY");

  // engine/pixelcore.js
  init_renderer();
  init_depth();
  init_palette();
  init_pixelbuf();
  init_batch();
  init_governor();
  init_gl();

  // engine/gfx/arealight.js
  init_scale();
  init_options();
  init_depth();
  init_lightenv();
  init_palette();
  init_composite_glsl();
  init_lightenv();

  // engine/gfx/shade.js
  init_air();
  init_depth();
  init_material();
  init_scale();
  init_options();
  init_palette();
  init_renderer();
  init_composite();
  var S2L = new Float64Array(256);
  for (let i = 0; i < 256; i++) S2L[i] = toLin(i / 255);
  function toLin(c) {
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  var DARK3 = Object.freeze([0, 0, 0]);
  var LIGHT_MODEL_OPTIONS = takes("lightModel", "depth layers width height gi");
  var EMPTY5 = 0;
  var createLit = () => ({
    kind: EMPTY5,
    flag: 0,
    emis: 0,
    fog: 0,
    hue: 0,
    warm: -1,
    own: (
      /** @type {Own | null} */
      null
    ),
    L: new Float64Array(3),
    thr: new Float64Array(3),
    spec: new Float64Array(3),
    glint: false,
    rim: new Float64Array(3),
    rimOn: false,
    fogCol: new Float64Array(3),
    form: new Float64Array(3),
    air: new Float64Array(3),
    beam: createLitAir()
  });
  var KEY = new Float64Array(3);
  var LK = createLit();
  var OUT2 = new Float64Array(3);
  var WHERE_OPTIONS = often(takes("where", "layer z facing sun shade ao emis mat receive gloss transl unlit key lamps gi lamp air beam dark rim x y"));
  var TRY = new Float64Array(3);
  var GOAL = new Float64Array(3);
  var GOAL2 = new Float64Array(3);
  var ALB = new Float64Array(3);
  var ALB2 = new Float64Array(3);
  var WANT = new Float64Array(3);
  var WANT2 = new Float64Array(3);
  var NO_FLOOR = Object.freeze({ x: 0, y: 0, rise: 0, flat: 1, tall: 0 });
  var PANE = createLightShape();
  var TONES2 = new Float64Array(6);
  var TINT = new Float64Array(2);
  var WHITE32 = Object.freeze([1, 1, 1]);
  var DEG2 = Math.PI / (2 * 90);
  var SHADE_BUFFER_OPTIONS = takes("shadeBuffer", "scale x y w h bg model depth lamps");

  // engine/gfx/arealight.js
  var TAU5 = Math.PI * 2;
  var POS = new Float32Array(128);
  var AREA_OPTIONS = often(takes("addAreaLight", "shape:disc|rect x y r ry arc angle w h edges samples offset color intensity radius kind weights soft gi important name floor through from:left|top|back|front|right gap fall sunlight blur bodies"));
  var PANE2 = {
    kind: "pane",
    x: 0,
    y: 0,
    across: new Float64Array(2),
    up: new Float64Array(2),
    rows: (
      /** @type {string[] | null} */
      null
    ),
    blur: new Float64Array(3),
    below: NaN,
    above: NaN,
    dir: 0,
    color: (
      /** @type {ArrayLike<number> | undefined} */
      void 0
    ),
    intensity: 1,
    gi: 0.2,
    on: (
      /** @type {ArrayLike<number> | null} */
      null
    ),
    important: false,
    name: ""
  };
  var FELL = new Float64Array(2);
  var ON = new Float64Array(2);
  var GROUND = (DEPTH.Z.PROP + DEPTH.Z.WALL) / 2 - 0.03;
  var EMITTER_SWITCH_OPTIONS = takes("createEmitterSwitch", "steps off start");
  var SPREAD_STOPS_OPTIONS = takes("spreadStops", "count frames swap fps every loop light palette");
  var AREAS_FROM_EMITTERS_OPTIONS = takes("areasFromEmitters", "max minPx gain shape:pool|column join spread minEmis parallax view falloff onMaterial unit");
  var FLASH_POOLS_OPTIONS = takes("createFlashPools", "cell max minPower radius hold gain kind on name unit");

  // engine/gfx/reflect.js
  init_period();
  init_scale();
  init_options();
  init_material();
  var BAYER4 = Uint8Array.of(0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  var BAKE_REFLECTION_OPTIONS = takes("bakeReflection", "axis:x|y line x y w h shift tone gap jitter row run still stretch smear fade strength emis field t keep onMat mode:put|tint side:past|before seed");
  var REFLECTION_OPTIONS = takes(
    "createReflection",
    "axis:x|y line x y w h on onMat src tint alpha field hz roll streaks plane gap jitter row run still stretch fade smear seed z lift streak unit",
    "",
    { streak: "gain len alpha glint roll" }
  );

  // engine/pixelcore.js
  init_lightenv();
  init_composite();
  init_fx();
  init_uipass();
  init_sun();
  init_gi();
  init_shafts();
  init_bloom();

  // engine/world/grid.js
  init_options();
  var TILE_SIZE = 8;
  var TILE = Object.freeze({
    EMPTY: 0,
    SOLID: 1,
    ONEWAY: 2,
    // solid from above only (thin ledge), drop-through allowed
    LADDER: 3,
    SLOPE_R: 4,
    // 45° floor rising toward +x (low on the left, high on the right)
    SLOPE_L: 5,
    // 45° floor rising toward -x
    HAZARD: 6,
    // damaging tile (the hurt area is the part nearest the surface it grows from)
    WATER: 7,
    // water body
    WATER_SURFACE: 8,
    // top row of a water body
    CRUMBLE: 9,
    // solid until stood on, then gives way (respawns)
    BREAKABLE: 10
    // solid until struck enough times
  });
  var DEFAULT_LEGEND = Object.freeze({
    ".": (
      /** @type {LegendEntry} */
      [TILE.EMPTY, 0]
    ),
    " ": (
      /** @type {LegendEntry} */
      [TILE.EMPTY, 0]
    ),
    "#": (
      /** @type {LegendEntry} */
      [TILE.SOLID, 1]
    ),
    "-": (
      /** @type {LegendEntry} */
      [TILE.ONEWAY, 1]
    ),
    "H": (
      /** @type {LegendEntry} */
      [TILE.LADDER, 0]
    )
  });
  var OPTIONS9 = takes("parseGrid", "seed exits useDefault");
  var isSolidKind = (k) => k === TILE.SOLID || k === TILE.CRUMBLE || k === TILE.BREAKABLE;

  // engine/world/bake.js
  init_pixelbuf();
  init_scale();
  init_options();
  init_depth();

  // engine/paint/quiet.js
  init_scale();
  init_options();
  var keepShare = (q) => q > 0 ? 1 - 0.3 * Math.min(3, q) : 1;
  var dirOf = (k) => {
    if (!k) return null;
    const v = typeof k.azimuth === "number" ? [Math.cos(k.azimuth * Math.PI / 180), -Math.sin(k.azimuth * Math.PI / 180)] : [k[0], k[1]], l = Math.hypot(v[0], v[1]);
    if (!(l > 0)) throw new Error("quiet: key is the direction toward the light, [dx, dy] in the picture (y down) or { azimuth } as keyLight takes it");
    return [v[0] / l, v[1] / l];
  };
  var NAMES2 = ["round", "near", "far", "most", "box", "shape", "level", "lamps", "key", "at"];
  var OPTIONS10 = takes("quietField", "unit toX toY");
  function quietField(spec, o = {}) {
    OPTIONS10(o);
    if (spec === null || spec === void 0 || spec === false || spec === 0) return null;
    const S4 = scaleOf(o.unit), toX = o.toX ?? ((x) => x), toY = o.toY ?? ((y) => y);
    const parts = [];
    let key = null;
    const placed = (b) => b.length === 3 ? [toX(b[0]), toY(b[1]), b[2]] : [toX(b[0] + b[2] / 2) - b[2] / 2, toY(b[1] + b[3] / 2) - b[3] / 2, b[2], b[3]];
    for (
      const s of
      /** @type {any[]} */
      Array.isArray(spec) ? spec : [spec]
    ) {
      if (typeof s === "number") {
        if (s > 0) parts.push(() => s);
        continue;
      }
      if (typeof s === "function") {
        parts.push(s);
        continue;
      }
      if (!s) continue;
      if (typeof s.at === "function") {
        parts.push(s.at);
        key = s.key ?? key;
        continue;
      }
      const odd = Object.keys(s).filter((k) => !NAMES2.includes(k));
      if (odd.length) throw new Error(`quiet: no option "${odd.join('", "')}" (${NAMES2.slice(0, -1).join(", ")}; by layer: the layer's name)`);
      if (s.key) key = dirOf(s.key);
      if (s.round) {
        const boxes = (typeof s.round[0] === "number" ? [s.round] : Array.from(s.round)).map(placed), near = s.near ?? S4.px(24), far = Math.max(near + 1, s.far ?? S4.px(150)), most = Math.min(3, s.most ?? 2);
        parts.push((x, y) => {
          let d = Infinity;
          for (const b of boxes) {
            const dx = b.length === 3 ? 0 : x < b[0] ? b[0] - x : x > b[0] + b[2] ? x - b[0] - b[2] : 0, dy = b.length === 3 ? 0 : y < b[1] ? b[1] - y : y > b[1] + b[3] ? y - b[1] - b[3] : 0;
            const e = b.length === 3 ? Math.hypot(x - b[0], y - b[1]) - b[2] : Math.sqrt(dx * dx + dy * dy);
            if (e < d) d = e;
          }
          return d <= near ? 0 : d >= far ? most : most * (d - near) / (far - near);
        });
      }
      const level = Math.min(3, s.level ?? 2);
      if (s.shape) {
        const { x: x0, y: y0, w, h, m } = s.shape;
        parts.push((x, y) => {
          const i = Math.floor(x) - x0, j = Math.floor(y) - y0;
          return i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] ? level : 0;
        });
      }
      if (s.box) {
        const b = placed(s.box);
        parts.push((x, y) => x >= b[0] && y >= b[1] && x < b[0] + b[2] && y < b[1] + b[3] ? level : 0);
      }
      if (s.lamps && s.lamps.length) {
        const lamps = s.lamps.map((l) => [toX(l.x), toY(l.y), l.radius]);
        parts.push((x, y) => {
          let t = Infinity;
          for (const l of lamps) {
            const e = Math.hypot(x - l[0], y - l[1]) / l[2];
            if (e < t) t = e;
          }
          return t < 0.12 ? 1 : t < 0.25 ? (0.25 - t) / 0.13 : t < 0.7 ? 0 : t < 1.1 ? (t - 0.7) / 0.2 : 2;
        });
      }
      if (s.level !== void 0 && !s.shape && !s.box) parts.push(() => level);
    }
    if (!parts.length) return key ? { at: () => 0, key } : null;
    const at = parts.length === 1 ? parts[0] : (x, y) => {
      let q = 0;
      for (let i = 0; i < parts.length; i++) {
        const v = parts[i](x, y);
        if (v > q) q = v;
      }
      return q;
    };
    return { at, key };
  }
  var quietByLayer = (spec, layers) => !!spec && typeof spec === "object" && !Array.isArray(spec) && typeof spec.at !== "function" && Object.keys(spec).some((k) => layers.includes(k));

  // engine/world/bake.js
  var zByte = (z) => z >= SKY_SNAP_Z ? 255 : zToByte(z);
  var BEHIND_Z = DEPTH.behind;
  var now = () => typeof performance !== "undefined" ? performance.now() : Date.now();
  function layerSize(sceneW, sceneH, px2, py, viewW, viewH) {
    return [
      Math.ceil(Math.max(0, sceneW - viewW) * px2) + viewW,
      Math.ceil(Math.max(0, sceneH - viewH) * py) + viewH
    ];
  }
  var worldToLayer1 = (p, X, viewSize) => X * p + viewSize / 2 * (1 - p);
  var seenIn = (p, X, viewSize, sceneSize) => {
    const cam2 = Math.max(0, Math.min(sceneSize - viewSize, X - viewSize / 2));
    return X - cam2 + cam2 * p;
  };
  var BAKE_SCENE_STEPS_OPTIONS = takes("bakeSceneSteps", "seed view grid size layers stages data budgetMs quiet keepEmpty");
  function* bakeSceneSteps(opts) {
    BAKE_SCENE_STEPS_OPTIONS(opts);
    const t0 = now();
    const amb = frameScale();
    const view = opts.view ?? [amb.w, amb.h];
    const grid2 = opts.grid ?? null;
    const W3 = grid2 ? grid2.pxW : (opts.size ?? view)[0];
    const H2 = grid2 ? grid2.pxH : (opts.size ?? view)[1];
    const seed = (opts.seed ?? (grid2 ? grid2.seed : 1)) >>> 0;
    const root = makeRng(seed);
    const budget = opts.budgetMs ?? 0;
    let sliceStart = now();
    const warnings = [];
    const lights = [], dynamic = [];
    const keepMask = new Uint8Array(W3 * H2);
    const layers = {};
    const defs = {};
    for (const L of opts.layers) {
      if (layers[L.name]) throw new Error(`bakeScene: duplicate layer "${L.name}"`);
      const px2 = Array.isArray(L.parallax) ? L.parallax[0] : L.parallax;
      const py = Array.isArray(L.parallax) ? L.parallax[1] : L.parallax;
      const [lw, lh] = L.size ?? (px2 === 1 && py === 1 ? [W3, H2] : layerSize(W3, H2, px2, py, view[0], view[1]));
      const pb = new PixelBuf(lw, lh);
      pb.view = view;
      const b = L.brush ?? {};
      pb.brush({ z: b.z ?? L.z, occ: b.occ ?? (px2 === 1 && L.z <= BEHIND_Z ? 255 : 0), emis: b.emis ?? 0, nx: b.nx ?? 0, ny: b.ny ?? 0 });
      layers[L.name] = pb;
      defs[L.name] = { ...L, px: px2, py, zb: zByte(L.z) };
      if (L.z >= SKY_SNAP_Z && L.z < 1) warnings.push(`layer "${L.name}" at z ${L.z} is SKY (z ≥ ${SKY_SNAP_Z} → byte 255: unlit, unfogged); a lit, fogged far layer needs z < ${SKY_SNAP_Z}`);
    }
    for (let i = 1; i < opts.layers.length; i++) {
      for (let j = 0; j < i; j++) {
        if (Math.abs(opts.layers[i].z - opts.layers[j].z) < 0.045) warnings.push(`layers "${opts.layers[j].name}" and "${opts.layers[i].name}" have z closer than 0.045: the renderer may merge their scroll classes`);
      }
    }
    if (opts.quiet) {
      const names = Object.keys(layers), own = quietByLayer(opts.quiet, names) ? (
        /** @type {Record<string, any>} */
        opts.quiet
      ) : null;
      if (own) {
        for (const k of Object.keys(own)) if (!layers[k]) throw new Error(`bakeScene: quiet names no layer "${k}" (${names.join(", ")})`);
      }
      for (const k of names) {
        const d = defs[k];
        layers[k].quiet = quietField(own ? own[k] : (
          /** @type {any} */
          opts.quiet
        ), { unit: view, toX: (x) => seenIn(d.px, x, view[0], W3), toY: (y) => seenIn(d.py, y, view[1], H2) });
      }
    }
    const def = (name) => {
      const d = defs[name];
      if (!d) throw new Error(`bakeScene: no layer "${name}"`);
      return d;
    };
    const warned = /* @__PURE__ */ new Set();
    const ctx = {
      seed,
      stage: "",
      rng: root,
      fork: (salt) => root.fork(typeof salt === "string" ? hashString(salt) : salt),
      view,
      width: W3,
      height: H2,
      grid: grid2,
      surface: null,
      layers,
      defs,
      toLayerX: (name, wx) => worldToLayer1(def(name).px, wx, view[0]),
      toLayerY: (name, wy) => worldToLayer1(def(name).py, wy, view[1]),
      toLayer: (name, wx, wy) => [ctx.toLayerX(name, wx), ctx.toLayerY(name, wy)],
      fromLayer: (name, lx, ly) => {
        const d = def(name);
        return [(lx - view[0] / 2 * (1 - d.px)) / d.px, (ly - view[1] / 2 * (1 - d.py)) / d.py];
      },
      keep: (x, y) => {
        x |= 0;
        y |= 0;
        if (x >= 0 && y >= 0 && x < W3 && y < H2) keepMask[y * W3 + x] = 1;
      },
      addLight: (l) => {
        lights.push(l);
      },
      addDynamic: (inst) => {
        dynamic.push(inst);
      },
      due: () => budget > 0 && now() - sliceStart >= budget,
      warn: (msg) => {
        if (!warned.has(msg)) {
          warned.add(msg);
          warnings.push(msg);
        }
      },
      data: opts.data ?? {}
    };
    const ms = {};
    function* run(label, fn) {
      let t = now();
      let acc = 0;
      let r = fn();
      if (r && typeof r.next === "function") {
        for (; ; ) {
          const s = r.next();
          if (s.done) {
            r = s.value;
            break;
          }
          acc += now() - t;
          const resumed = yield;
          if (resumed !== false) sliceStart = now();
          t = now();
        }
      }
      acc += now() - t;
      ms[label] = (ms[label] ?? 0) + acc;
      return r;
    }
    if (grid2) ctx.surface = /** @type {Surface} */
    yield* run("surface", () => buildSurfaceSteps(grid2, ctx.due));
    const hidden = {};
    const rejectedNow = () => {
      let n = 0;
      for (const k in layers) n += layers[k].rejected;
      return n;
    };
    for (const st of opts.stages) {
      ctx.stage = st.name;
      ctx.rng = root.fork(hashString(st.name));
      const rng = ctx.rng;
      ctx.fork = (salt) => rng.fork(typeof salt === "string" ? hashString(salt) : salt);
      const r0 = rejectedNow();
      yield* run(st.name, () => st.paint(ctx));
      const nh = rejectedNow() - r0;
      if (nh > 0) hidden[st.name] = (hidden[st.name] ?? 0) + nh;
      yield st.name;
    }
    ctx.stage = "finish";
    let joined = 0, bevelPx = 0, normalsJoined = 0, orphans = 0;
    const tF = now();
    for (const L of opts.layers) {
      if (!L.finish) continue;
      const f = L.finish === true ? {} : L.finish;
      const pb = layers[L.name];
      const sameAsPlay = pb.w === W3 && pb.h === H2;
      const keep2 = sameAsPlay ? keepMask : null;
      if (f.join !== false) {
        joined += joinDabs(pb, keep2);
        joined += joinDabs(pb, keep2);
      }
      if (f.despeckle && grid2 && ctx.surface && sameAsPlay) {
        const d = typeof f.despeckle === "object" ? f.despeckle : {};
        orphans += despeckle(pb, ctx.surface.solid, keep2, d.zMin ?? 1, d.zMax ?? 255).orphans;
      }
      if (f.normals !== false) bevelPx += bevelNormals(pb, f.bevelRadius ?? 2, f.bevelDepthGap ?? 10, 0, pb.h, f.thinFlat !== false);
      if (f.normals !== false && f.joinNormals !== false) normalsJoined += joinNormals(pb);
      if (ctx.due()) {
        yield;
        sliceStart = now();
      }
    }
    ms.finish = now() - tF;
    const out4 = [];
    const layerStats = {};
    const dropped = [];
    for (const L of opts.layers) {
      const pb = layers[L.name];
      const filled = filledCount(pb);
      layerStats[L.name] = { w: pb.w, h: pb.h, filled };
      if (filled === 0 && !opts.keepEmpty && !L.keep) {
        dropped.push(L.name);
        continue;
      }
      const d = defs[L.name];
      out4.push(pb.toLayer(L.name, L.z, [d.px, d.py]));
    }
    const wallOcc = {};
    for (const L of opts.layers) {
      const d = defs[L.name];
      if (d.px !== 1 || d.py !== 1) continue;
      const share2 = backWallOccShare(layers[L.name]);
      if (share2 > 0) wallOcc[L.name] = share2;
      if (share2 >= WALL_OCC_WARN) {
        const msg = `layer "${L.name}": ${Math.round(share2 * 100)} % of its px are back-wall depth (z ≥ ${BACK_WALL_Z.toFixed(2)}) with occ 255 — an occluder the size of a wall. Lights in front of it show hard star-shaped cores and the wall stays dark. Back walls, panels and fixtures behind the actors take occ 0: brush({ z: Z.WALL, occ: 0 }) (a parallax-1 layer starts at occ 255).`;
        warnings.push(msg);
        if (typeof console !== "undefined") console.warn(`[bake] ${msg}`);
      }
    }
    let total = 0;
    for (const k in ms) total += ms[k];
    ms.total = total;
    const screens = W3 * H2 / (view[0] * view[1]);
    void t0;
    return {
      layers: out4,
      buffers: layers,
      surface: ctx.surface,
      lights,
      dynamic,
      ctx,
      stats: { ms, screens, msPerScreen: total / Math.max(1e-6, screens), joined, bevelPx, normalsJoined, orphans, layers: layerStats, dropped, warnings, hidden, wallOcc }
    };
  }
  var BACK_WALL_Z = DEPTH.Z.WALL - 0.04;
  var WALL_OCC_WARN = 0.08;
  function backWallOccShare(pb) {
    const lo = zToByte(BACK_WALL_Z), hi = zToByte(DEPTH.playMax + 0.02), a = pb.albedo, x = pb.aux, n = pb.w * pb.h;
    let c = 0;
    for (let i = 0; i < n; i++) {
      const zb = x[i * 4];
      if (zb >= lo && zb <= hi && a[i * 4 + 3] >= 128) c++;
    }
    return n > 0 ? c / n : 0;
  }
  function bakeScene(opts) {
    const it = bakeSceneSteps({ ...opts, budgetMs: 0 });
    for (; ; ) {
      const r = it.next();
      if (r.done) return r.value;
    }
  }
  var BAKE_SCENE_ASYNC_OPTIONS = takes("bakeSceneAsync", "seed view grid size layers stages data budgetMs quiet keepEmpty yieldFn");
  var LAYERS_FROM_DEPTH_OPTIONS = takes("layersFromDepth", "play");
  function layersFromDepth(depth, names, o = {}) {
    LAYERS_FROM_DEPTH_OPTIONS(o);
    const play = o.play ?? "SURFACE";
    const want = names ?? depth.bands.filter((b) => b.parallax !== 1 && b.z < 0.97 || b.name === play).map((b) => b.name);
    const out4 = [];
    for (const n of want) {
      const b = depth.bands.find((x) => x.name === n);
      if (!b) throw new Error(`layersFromDepth: no band ${n}`);
      out4.push({ name: n.toLowerCase(), z: b.z, parallax: b.parallax, finish: n === play });
    }
    return out4.sort((a, b) => b.z - a.z);
  }
  var PAINT_BLOCKOUT_OPTIONS = takes("paintBlockout", "z backZ");
  var EDGE_SOLID = Object.freeze({ top: true, bottom: true, left: true, right: true });
  function* pixelFieldSteps(solid, W3, H2, due, edge) {
    const N2 = W3 * H2;
    const up = new Uint8Array(N2), dn = new Uint8Array(N2);
    if (due()) yield;
    const lf = new Uint8Array(N2), rt = new Uint8Array(N2);
    if (due()) yield;
    const colStep = H2 > 512 ? 31 : 63;
    for (let x = 0; x < W3; x++) {
      let run = edge.top ? 200 : 0;
      for (let y = 0, i = x; y < H2; y++, i += W3) {
        run = solid[i] ? run < 255 ? run + 1 : 255 : 0;
        up[i] = run;
      }
      run = edge.bottom ? 200 : 0;
      for (let y = H2 - 1, i = (H2 - 1) * W3 + x; y >= 0; y--, i -= W3) {
        run = solid[i] ? run < 255 ? run + 1 : 255 : 0;
        dn[i] = run;
      }
      if ((x & colStep) === colStep && due()) yield;
    }
    for (let y = 0; y < H2; y++) {
      let run = edge.left ? 200 : 0;
      for (let x = 0, i = y * W3; x < W3; x++, i++) {
        run = solid[i] ? run < 255 ? run + 1 : 255 : 0;
        lf[i] = run;
      }
      run = edge.right ? 200 : 0;
      for (let x = W3 - 1, i = y * W3 + W3 - 1; x >= 0; x--, i--) {
        run = solid[i] ? run < 255 ? run + 1 : 255 : 0;
        rt[i] = run;
      }
      if ((y & 31) === 31 && due()) yield;
    }
    if (due()) yield;
    const PW3 = W3 + 2, PH2 = H2 + 2;
    const d = new Uint16Array(PW3 * PH2);
    const chamfer = function* () {
      for (let y = 1; y <= H2; y++) {
        if ((y & 31) === 0 && due()) yield;
        for (let x = 1, i = y * PW3 + 1; x <= W3; x++, i++) {
          let v = d[i];
          if (v === 0) continue;
          let n = d[i - 1] + 3;
          if (n < v) v = n;
          n = d[i - PW3] + 3;
          if (n < v) v = n;
          n = d[i - PW3 - 1] + 4;
          if (n < v) v = n;
          n = d[i - PW3 + 1] + 4;
          if (n < v) v = n;
          d[i] = v;
        }
      }
      for (let y = H2; y >= 1; y--) {
        if ((y & 31) === 0 && due()) yield;
        for (let x = W3, i = y * PW3 + W3; x >= 1; x--, i--) {
          let v = d[i];
          if (v === 0) continue;
          let n = d[i + 1] + 3;
          if (n < v) v = n;
          n = d[i + PW3] + 3;
          if (n < v) v = n;
          n = d[i + PW3 + 1] + 4;
          if (n < v) v = n;
          n = d[i + PW3 - 1] + 4;
          if (n < v) v = n;
          d[i] = v;
        }
      }
    };
    const dist = new Uint8Array(N2), distOut = new Uint8Array(N2);
    if (due()) yield;
    d.fill(6e4);
    if (!edge.top) d.fill(0, 0, PW3);
    if (!edge.bottom) d.fill(0, (PH2 - 1) * PW3, PH2 * PW3);
    for (let y = 0; y < PH2; y++) {
      if (!edge.left) d[y * PW3] = 0;
      if (!edge.right) d[y * PW3 + PW3 - 1] = 0;
    }
    for (let y = 0; y < H2; y++) {
      for (let x = 0, i = y * W3, j = (y + 1) * PW3 + 1; x < W3; x++, i++, j++) d[j] = solid[i] ? 6e4 : 0;
      if ((y & 127) === 127 && due()) yield;
    }
    if (due()) yield;
    yield* chamfer();
    if (due()) yield;
    for (let y = 0; y < H2; y++) {
      for (let x = 0, i = y * W3, j = (y + 1) * PW3 + 1; x < W3; x++, i++, j++) {
        const v = (d[j] + 1) / 3 | 0;
        dist[i] = v > 255 ? 255 : v;
      }
      if ((y & 127) === 127 && due()) yield;
    }
    if (due()) yield;
    d.fill(6e4);
    for (let y = 0; y < H2; y++) {
      for (let x = 0, i = y * W3, j = (y + 1) * PW3 + 1; x < W3; x++, i++, j++) d[j] = solid[i] ? 0 : 6e4;
      if ((y & 127) === 127 && due()) yield;
    }
    if (due()) yield;
    yield* chamfer();
    if (due()) yield;
    for (let y = 0; y < H2; y++) {
      for (let x = 0, i = y * W3, j = (y + 1) * PW3 + 1; x < W3; x++, i++, j++) {
        const v = (d[j] + 1) / 3 | 0;
        distOut[i] = v > 255 ? 255 : v;
      }
      if ((y & 127) === 127 && due()) yield;
    }
    if (due()) yield;
    return { up, dn, lf, rt, dist, distOut };
  }
  function* buildSurfaceSteps(grid2, due) {
    const T = TILE_SIZE, tw = grid2.w, th = grid2.h, W3 = grid2.pxW, H2 = grid2.pxH, N2 = W3 * H2;
    const kinds = grid2.kinds, mats = grid2.mats;
    const solid = new Uint8Array(N2), back = new Uint8Array(N2);
    const backTile = new Uint8Array(tw * th);
    for (let i = 0; i < tw * th; i++) if (kinds[i] === TILE.EMPTY && mats[i]) backTile[i] = mats[i];
    const gone = (k) => k === TILE.BREAKABLE || k === TILE.CRUMBLE;
    const thin = (k) => k === TILE.ONEWAY || k === TILE.LADDER || k === TILE.HAZARD || gone(k);
    for (let ty = 0; ty < th; ty++) {
      for (let tx = 0; tx < tw; tx++) {
        if (!thin(kinds[ty * tw + tx])) continue;
        let a = tx - 1, b = tx + 1;
        while (a >= 0 && thin(kinds[ty * tw + a])) a--;
        while (b < tw && thin(kinds[ty * tw + b])) b++;
        const ml = a >= 0 && kinds[ty * tw + a] === TILE.EMPTY ? mats[ty * tw + a] : 0;
        const mr = b < tw && kinds[ty * tw + b] === TILE.EMPTY ? mats[ty * tw + b] : 0;
        if (ml && ml === mr) {
          backTile[ty * tw + tx] = ml;
          continue;
        }
        a = ty - 1;
        b = ty + 1;
        while (a >= 0 && thin(kinds[a * tw + tx])) a--;
        while (b < th && thin(kinds[b * tw + tx])) b++;
        const mu = a >= 0 && kinds[a * tw + tx] === TILE.EMPTY ? mats[a * tw + tx] : 0;
        const md = b < th && kinds[b * tw + tx] === TILE.EMPTY ? mats[b * tw + tx] : 0;
        if (mu && mu === md) backTile[ty * tw + tx] = mu;
        else if (ml && mu && ml === mu || ml && md && ml === md) backTile[ty * tw + tx] = ml;
        else if (mr && mu && mr === mu || mr && md && mr === md) backTile[ty * tw + tx] = mr;
        else if (kinds[ty * tw + tx] === TILE.BREAKABLE) backTile[ty * tw + tx] = ml || mr || mu || md;
      }
    }
    if (due()) yield;
    for (let ty = 0; ty < th; ty++) {
      if ((ty & 7) === 7 && due()) yield;
      for (let tx = 0; tx < tw; tx++) {
        const k = kinds[ty * tw + tx], m = mats[ty * tw + tx];
        const bm = backTile[ty * tw + tx];
        if (bm) for (let ly = 0; ly < T; ly++) back.fill(bm, (ty * T + ly) * W3 + tx * T, (ty * T + ly) * W3 + tx * T + T);
        if (k === TILE.EMPTY) continue;
        const mm = m || 1;
        if (isSolidKind(k)) {
          for (let ly = 0; ly < T; ly++) solid.fill(mm, (ty * T + ly) * W3 + tx * T, (ty * T + ly) * W3 + tx * T + T);
        } else if (k === TILE.SLOPE_R || k === TILE.SLOPE_L) {
          for (let ly = 0; ly < T; ly++) {
            for (let lx = 0; lx < T; lx++) {
              const h = k === TILE.SLOPE_R ? lx : T - 1 - lx;
              if (ly >= T - 1 - h) solid[(ty * T + ly) * W3 + tx * T + lx] = mm;
            }
          }
        }
      }
    }
    if (due()) yield;
    const { up, dn, lf, rt, dist, distOut } = yield* pixelFieldSteps(solid, W3, H2, due, EDGE_SOLID);
    const K = (tx, ty) => tx < 0 || ty < 0 || tx >= tw || ty >= th ? TILE.SOLID : kinds[ty * tw + tx];
    const M = (tx, ty) => tx < 0 || ty < 0 || tx >= tw || ty >= th ? 0 : mats[ty * tw + tx] || 1;
    const sol = (tx, ty) => isSolidKind(K(tx, ty));
    const isSlope = (k) => k === TILE.SLOPE_R || k === TILE.SLOPE_L;
    const skyTile = new Float32Array(tw * th), roofTile = new Uint8Array(tw * th);
    const REACH = 18;
    for (let ty = 0; ty < th; ty++) {
      for (let tx = 0; tx < tw; tx++) {
        let sum = 0, roof2 = 0;
        for (let r = -1; r <= 1; r++) {
          let open2 = 1;
          for (let t = 1; ; t++) {
            const yy = ty - t;
            if (yy < 0) break;
            const xx = tx + Math.round(r * t * 0.5);
            if (xx < 0 || xx >= tw) {
              roof2++;
              if (t <= REACH) open2 = (t - 1) / REACH;
              break;
            }
            const k = kinds[yy * tw + xx];
            if (isSolidKind(k) || isSlope(k)) {
              roof2++;
              if (t <= REACH) open2 = (t - 1) / REACH;
              break;
            }
          }
          sum += open2;
        }
        skyTile[ty * tw + tx] = sum / 3;
        roofTile[ty * tw + tx] = roof2;
      }
      if ((ty & 7) === 7 && due()) yield;
    }
    const skyOfTile = (tx, ty) => {
      tx = tx < 0 ? 0 : tx >= tw ? tw - 1 : tx;
      ty = ty < 0 ? 0 : ty >= th ? th - 1 : ty;
      while (ty > 0 && (isSolidKind(kinds[ty * tw + tx]) || isSlope(kinds[ty * tw + tx]))) ty--;
      return skyTile[ty * tw + tx];
    };
    if (due()) yield;
    const tops = [];
    const undersides = [];
    const walls = [];
    const slopes = [];
    const ladders = [];
    for (let ty = 0; ty < th; ty++) {
      let top = null;
      let und = null;
      for (let tx = 0; tx <= tw; tx++) {
        const k = tx < tw ? kinds[ty * tw + tx] : -1, m = tx < tw ? M(tx, ty) : -1;
        const ka = K(tx, ty - 1);
        const isTop = tx < tw && (isSolidKind(k) || k === TILE.ONEWAY) && !isSolidKind(ka) && !isSlope(ka);
        if (top && (!isTop || top.mat !== m || top.kind !== k)) {
          top.sky /= top.len / T;
          tops.push(top);
          top = null;
        }
        if (isTop) {
          if (!top) top = { tx, ty, x: tx * T, y: ty * T, len: 0, mat: m, kind: k, sky: 0 };
          top.len += T;
          top.sky += skyOfTile(tx, ty - 1);
        }
        const isUnd = tx < tw && (isSolidKind(k) || isSlope(k)) && !sol(tx, ty + 1);
        if (und && (!isUnd || und.mat !== m)) {
          undersides.push(und);
          und = null;
        }
        if (isUnd) {
          if (!und) und = { tx, ty, x: tx * T, y: (ty + 1) * T, len: 0, mat: m, kind: k };
          und.len += T;
        }
      }
      if ((ty & 31) === 31 && due()) yield;
    }
    if (due()) yield;
    for (let tx = 0; tx < tw; tx++) {
      if ((tx & 31) === 31 && due()) yield;
      for (const side of [-1, 1]) {
        let run = null;
        for (let ty = 0; ty <= th; ty++) {
          const k = ty < th ? kinds[ty * tw + tx] : -1, m = ty < th ? M(tx, ty) : -1;
          const kn = K(tx + side, ty);
          const covered = isSolidKind(kn) || (side < 0 ? kn === TILE.SLOPE_R : kn === TILE.SLOPE_L);
          const isWall = ty < th && isSolidKind(k) && !covered;
          if (run && (!isWall || run.mat !== m)) {
            walls.push(run);
            run = null;
          }
          if (isWall) {
            if (!run) run = { tx, ty, x: side < 0 ? tx * T : (tx + 1) * T, y: ty * T, len: 0, mat: m, kind: k, side };
            run.len += T;
          }
        }
      }
      let lad = null;
      for (let ty = 0; ty <= th; ty++) {
        const isLad = ty < th && kinds[ty * tw + tx] === TILE.LADDER;
        if (lad && !isLad) {
          ladders.push(lad);
          lad = null;
        }
        if (isLad) {
          if (!lad) lad = { tx, ty, x: tx * T, y: ty * T, len: 0, mat: mats[ty * tw + tx], kind: TILE.LADDER };
          lad.len += T;
        }
      }
    }
    if (due()) yield;
    for (let ty = 0; ty < th; ty++) {
      for (let tx = 0; tx < tw; tx++) {
        const k = kinds[ty * tw + tx];
        if (!isSlope(k)) continue;
        const dir = k === TILE.SLOPE_R ? 1 : -1, m = M(tx, ty);
        const lx = tx - dir, ly = ty + 1;
        if (lx >= 0 && lx < tw && ly < th && kinds[ly * tw + lx] === k && M(lx, ly) === m) continue;
        let n = 0, sky = 0;
        while (true) {
          const xx = tx + dir * n, yy = ty - n;
          if (xx < 0 || xx >= tw || yy < 0 || kinds[yy * tw + xx] !== k || M(xx, yy) !== m) break;
          sky += skyOfTile(xx, yy - 1);
          n++;
        }
        slopes.push({ tx, ty, x: dir > 0 ? tx * T : (tx + 1) * T, y: (ty + 1) * T, len: n * T, mat: m, kind: k, dir, sky: sky / n });
      }
    }
    const corners = [];
    if (due()) yield;
    for (let vy = 1; vy < th; vy++) {
      for (let vx = 1; vx < tw; vx++) {
        const a = sol(vx - 1, vy - 1), b = sol(vx, vy - 1), c = sol(vx - 1, vy), e = sol(vx, vy);
        const n = (a ? 1 : 0) + (b ? 1 : 0) + (c ? 1 : 0) + (e ? 1 : 0);
        if (n !== 1 && n !== 3) continue;
        const convex = n === 1;
        const ox = (convex ? a || c : !a || !c) ? -1 : 1;
        const oy = (convex ? a || b : !a || !b) ? -1 : 1;
        const sx = convex ? -ox : ox, sy = convex ? -oy : oy;
        const mx = convex ? vx + (ox < 0 ? -1 : 0) : vx + (ox < 0 ? 0 : -1);
        const my = convex ? vy + (oy < 0 ? -1 : 0) : vy + (oy < 0 ? 0 : -1);
        corners.push({ x: vx * T, y: vy * T, convex, sx, sy, mat: M(mx, my) });
      }
    }
    return {
      w: W3,
      h: H2,
      tw,
      th,
      solid,
      back,
      backTile,
      dist,
      distOut,
      up,
      dn,
      lf,
      rt,
      skyTile,
      roofTile,
      roofed: (x, y) => {
        const tx = x >> 3, ty = y >> 3;
        return tx < 0 || ty < 0 || tx >= tw || ty >= th ? 0 : roofTile[ty * tw + tx] / 3;
      },
      tops,
      undersides,
      walls,
      slopes,
      ladders,
      corners,
      sky: (x, y) => skyOfTile(x >> 3, y >> 3),
      solidAt: (x, y) => x < 0 || y < 0 || x >= W3 || y >= H2 ? 255 : solid[y * W3 + x],
      distAt: (x, y) => x < 0 || y < 0 || x >= W3 || y >= H2 ? 255 : dist[y * W3 + x]
    };
  }
  var MASK_SURFACE_OPTIONS = takes("maskSurface", "cell edgeSolid", "", { edgeSolid: "top bottom left right" });
  var LAYER_MASK_OPTIONS = takes("layerMask", "zMin zMax colors value");
  function despeckle(pb, solid, keep2, zMin = 1, zMax = 255, yFrom = 1, yTo = pb.h - 1) {
    const W3 = pb.w, H2 = pb.h, a = pb.albedo, u = pb.aux, W4 = W3 * 4;
    let orphans = 0, tested = 0;
    if (yFrom < 1) yFrom = 1;
    if (yTo > H2 - 1) yTo = H2 - 1;
    for (let y = yFrom; y < yTo; y++) {
      for (let x = 1, p = y * W3 + 1; x < W3 - 1; x++, p++) {
        if (solid && !solid[p] || keep2 && keep2[p]) continue;
        const i = p * 4, z = u[i];
        if (z === 0 || z < zMin || z > zMax || u[i + 1] !== 0) continue;
        const l = i - 4, r = i + 4, t = i - W4, b = i + W4;
        if (u[l] === 0 || u[r] === 0 || u[t] === 0 || u[b] === 0) continue;
        if ((u[l] === z ? 1 : 0) + (u[r] === z ? 1 : 0) + (u[t] === z ? 1 : 0) + (u[b] === z ? 1 : 0) < 3) continue;
        tested++;
        const c = a[i] << 16 | a[i + 1] << 8 | a[i + 2];
        const cl = a[l] << 16 | a[l + 1] << 8 | a[l + 2];
        if (cl === c) continue;
        const cr = a[r] << 16 | a[r + 1] << 8 | a[r + 2];
        if (cr === c) continue;
        const ct = a[t] << 16 | a[t + 1] << 8 | a[t + 2];
        if (ct === c) continue;
        const cb = a[b] << 16 | a[b + 1] << 8 | a[b + 2];
        if (cb === c) continue;
        const nw = t - 4, ne = t + 4, sw = b - 4, se = b + 4;
        if ((a[nw] << 16 | a[nw + 1] << 8 | a[nw + 2]) === c && (a[se] << 16 | a[se + 1] << 8 | a[se + 2]) === c) continue;
        if ((a[ne] << 16 | a[ne + 1] << 8 | a[ne + 2]) === c && (a[sw] << 16 | a[sw + 1] << 8 | a[sw + 2]) === c) continue;
        orphans++;
        let m = cl;
        if (cl === cr || cl === ct || cl === cb) m = cl;
        else if (cr === ct || cr === cb) m = cr;
        else if (ct === cb) m = ct;
        a[i] = m >> 16 & 255;
        a[i + 1] = m >> 8 & 255;
        a[i + 2] = m & 255;
      }
    }
    return { orphans, tested };
  }
  var JOIN_VMIN = 4;
  var JOIN_LINE = 6;
  var JOIN_ZGAP = 12;
  function joinDabs(pb, keep2, yFrom = 1, yTo = pb.h - 1) {
    const W3 = pb.w, H2 = pb.h, a = pb.albedo, u = pb.aux, W4 = W3 * 4;
    let joined = 0;
    if (yFrom < 1) yFrom = 1;
    if (yTo > H2 - 1) yTo = H2 - 1;
    for (let y = yFrom; y < yTo; y++) {
      for (let x = 1, p = y * W3 + 1; x < W3 - 1; x++, p++) {
        const i = p * 4, z = u[i];
        if (z === 0 || u[i + 1] !== 0 || keep2 && keep2[p]) continue;
        const c0 = a[i], c1 = a[i + 1], c2 = a[i + 2];
        const l = i - 4, r = i + 4, t = i - W4, b = i + W4;
        if (u[l] !== 0 && a[l] === c0 && a[l + 1] === c1 && a[l + 2] === c2 || u[r] !== 0 && a[r] === c0 && a[r + 1] === c1 && a[r + 2] === c2) continue;
        const et = u[t] !== 0 && a[t] === c0 && a[t + 1] === c1 && a[t + 2] === c2;
        const eb = u[b] !== 0 && a[b] === c0 && a[b + 1] === c1 && a[b + 2] === c2;
        if (et || eb) {
          let n = 1;
          if (et) for (let j = t, yy = y - 1; n < JOIN_VMIN && yy >= 0 && u[j] !== 0 && a[j] === c0 && a[j + 1] === c1 && a[j + 2] === c2; j -= W4, yy--) n++;
          if (eb) for (let j = b, yy = y + 1; n < JOIN_VMIN && yy < H2 && u[j] !== 0 && a[j] === c0 && a[j + 1] === c1 && a[j + 2] === c2; j += W4, yy++) n++;
          if (n >= JOIN_VMIN) continue;
        } else {
          const nw = t - 4, ne = t + 4, sw = b - 4, se = b + 4;
          if (u[nw] !== 0 && u[se] !== 0 && a[nw] === c0 && a[nw + 1] === c1 && a[nw + 2] === c2 && a[se] === c0 && a[se + 1] === c1 && a[se + 2] === c2) continue;
          if (u[ne] !== 0 && u[sw] !== 0 && a[ne] === c0 && a[ne + 1] === c1 && a[ne + 2] === c2 && a[sw] === c0 && a[sw + 1] === c1 && a[sw + 2] === c2) continue;
        }
        let rows = 1;
        for (let dir = -1; dir <= 1; dir += 2) for (let xx = x, yy = y + dir, lean = 0; rows < JOIN_LINE && yy >= 0 && yy < H2; yy += dir) {
          let to = -9;
          for (let k = 0; k < 3 && to === -9; k++) {
            const dx = k === 0 ? lean : k === 1 ? lean ? 0 : -1 : lean ? -lean : 1, q = xx + dx, j = (yy * W3 + q) * 4;
            if (q >= 0 && q < W3 && u[j] !== 0 && a[j] === c0 && a[j + 1] === c1 && a[j + 2] === c2) to = dx;
          }
          if (to === -9) break;
          xx += to;
          if (to) lean = to;
          rows++;
        }
        if (rows >= JOIN_LINE) continue;
        const okL = u[l] !== 0 && u[l + 1] === 0 && (u[l] > z ? u[l] - z : z - u[l]) <= JOIN_ZGAP;
        const okR = u[r] !== 0 && u[r + 1] === 0 && (u[r] > z ? u[r] - z : z - u[r]) <= JOIN_ZGAP;
        const okT = !et && u[t] !== 0 && u[t + 1] === 0 && (u[t] > z ? u[t] - z : z - u[t]) <= JOIN_ZGAP;
        const okB = !eb && u[b] !== 0 && u[b + 1] === 0 && (u[b] > z ? u[b] - z : z - u[b]) <= JOIN_ZGAP;
        const kl = okL ? a[l] << 16 | a[l + 1] << 8 | a[l + 2] : -1, kr = okR ? a[r] << 16 | a[r + 1] << 8 | a[r + 2] : -2;
        const kt = okT ? a[t] << 16 | a[t + 1] << 8 | a[t + 2] : -3, kb = okB ? a[b] << 16 | a[b + 1] << 8 | a[b + 2] : -4;
        let d = -1;
        if (okL && (kl === kr || kl === kt || kl === kb)) d = l;
        else if (okR && (kr === kt || kr === kb)) d = r;
        else if (okT && kt === kb) d = t;
        else if (okL && okR) d = (x ^ y) & 1 ? l : r;
        else d = okL ? l : okR ? r : okT ? t : okB ? b : -1;
        if (d < 0) continue;
        a[i] = a[d];
        a[i + 1] = a[d + 1];
        a[i + 2] = a[d + 2];
        u[i] = u[d];
        u[i + 2] = u[d + 2];
        u[i + 3] = u[d + 3];
        joined++;
      }
    }
    return joined;
  }
  function bevelNormals(pb, radius = 2, depthGap = 10, yFrom = 0, yTo = pb.h, thinFlat = true) {
    const W3 = pb.w, H2 = pb.h, u = pb.aux, W4 = W3 * 4;
    let count2 = 0;
    if (yFrom < 0) yFrom = 0;
    if (yTo > H2) yTo = H2;
    for (let y = yFrom; y < yTo; y++) {
      const yIn = y >= radius && y < H2 - radius;
      for (let x = 0, k = y * W4; x < W3; x++, k += 4) {
        const z = u[k];
        if (z === 0) continue;
        const zg = z + depthGap;
        if (yIn && x >= radius && x < W3 - radius) {
          let n = u[k - 4];
          if (n !== 0 && n <= zg) {
            n = u[k + 4];
            if (n !== 0 && n <= zg) {
              n = u[k - W4];
              if (n !== 0 && n <= zg) {
                n = u[k + W4];
                if (n !== 0 && n <= zg) {
                  n = u[k - radius * 4];
                  if (n !== 0 && n <= zg) {
                    n = u[k + radius * 4];
                    if (n !== 0 && n <= zg) {
                      n = u[k - radius * W4];
                      if (n !== 0 && n <= zg) {
                        n = u[k + radius * W4];
                        if (n !== 0 && n <= zg) {
                          n = u[k - W4 - 4];
                          if (n !== 0 && n <= zg) {
                            n = u[k - W4 + 4];
                            if (n !== 0 && n <= zg) {
                              n = u[k + W4 - 4];
                              if (n !== 0 && n <= zg) {
                                n = u[k + W4 + 4];
                                if (n !== 0 && n <= zg) continue;
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
        if (thinFlat && yIn && x >= radius && x < W3 - radius) {
          let n = u[k - 4], run = 1;
          if (n !== 0 && n <= zg) {
            run++;
            n = u[k - 8];
            if (n !== 0 && n <= zg) run++;
          }
          n = u[k + 4];
          if (n !== 0 && n <= zg) {
            run++;
            n = u[k + 8];
            if (n !== 0 && n <= zg) run++;
          }
          if (run <= 2) continue;
          n = u[k - W4];
          run = 1;
          if (n !== 0 && n <= zg) {
            run++;
            n = u[k - 2 * W4];
            if (n !== 0 && n <= zg) run++;
          }
          n = u[k + W4];
          if (n !== 0 && n <= zg) {
            run++;
            n = u[k + 2 * W4];
            if (n !== 0 && n <= zg) run++;
          }
          if (run <= 2) continue;
        }
        let sx = 0, sy = 0;
        for (let dy = -radius; dy <= radius; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= H2) continue;
          for (let dx = -radius; dx <= radius; dx++) {
            if (dx === 0 && dy === 0) continue;
            const xx = x + dx;
            if (xx < 0 || xx >= W3) continue;
            const nz = u[(yy * W3 + xx) * 4];
            if (nz === 0 || nz > zg) {
              const inv = 1 / (dx * dx + dy * dy);
              sx += dx * inv;
              sy += dy * inv;
            }
          }
        }
        const len = Math.sqrt(sx * sx + sy * sy);
        if (len > 1e-4) {
          const s = Math.min(1, len / radius) / len;
          u[k + 2] = Math.round(sx * s * 127 + 128);
          u[k + 3] = Math.round(sy * s * 127 + 128);
          count2++;
        }
      }
    }
    return count2;
  }
  function joinNormals(pb, yFrom = 1, yTo = pb.h - 1) {
    const W3 = pb.w, H2 = pb.h, a = pb.albedo, u = pb.aux, W4 = W3 * 4;
    let joined = 0;
    if (yFrom < 1) yFrom = 1;
    if (yTo > H2 - 1) yTo = H2 - 1;
    for (let y = yFrom; y < yTo; y++) {
      for (let x = 1, i = (y * W3 + 1) * 4; x < W3 - 1; x++, i += 4) {
        const z = u[i];
        if (z === 0) continue;
        const c0 = a[i], c1 = a[i + 1], c2 = a[i + 2], nx = u[i + 2], ny = u[i + 3];
        const l = i - 4, r = i + 4, t = i - W4, b = i + W4;
        let zz = u[l];
        const ml = zz !== 0 && a[l] === c0 && a[l + 1] === c1 && a[l + 2] === c2 && (zz > z ? zz - z : z - zz) <= JOIN_ZGAP;
        if (ml && u[l + 2] === nx && u[l + 3] === ny) continue;
        zz = u[r];
        const mr = zz !== 0 && a[r] === c0 && a[r + 1] === c1 && a[r + 2] === c2 && (zz > z ? zz - z : z - zz) <= JOIN_ZGAP;
        if (mr && u[r + 2] === nx && u[r + 3] === ny) continue;
        zz = u[t];
        const mt = zz !== 0 && a[t] === c0 && a[t + 1] === c1 && a[t + 2] === c2 && (zz > z ? zz - z : z - zz) <= JOIN_ZGAP;
        if (mt && u[t + 2] === nx && u[t + 3] === ny) continue;
        zz = u[b];
        const mb = zz !== 0 && a[b] === c0 && a[b + 1] === c1 && a[b + 2] === c2 && (zz > z ? zz - z : z - zz) <= JOIN_ZGAP;
        if (mb && u[b + 2] === nx && u[b + 3] === ny) continue;
        if (!ml && !mr && !mt && !mb) continue;
        const kl = ml ? u[l + 2] << 8 | u[l + 3] : -1, kr = mr ? u[r + 2] << 8 | u[r + 3] : -2;
        const kt = mt ? u[t + 2] << 8 | u[t + 3] : -3, kb = mb ? u[b + 2] << 8 | u[b + 3] : -4;
        let d;
        if (ml && (kl === kr || kl === kt || kl === kb)) d = l;
        else if (mr && (kr === kt || kr === kb)) d = r;
        else if (mt && kt === kb) d = t;
        else if (ml && mr) d = (x ^ y) & 1 ? l : r;
        else d = ml ? l : mr ? r : mt ? t : b;
        u[i + 2] = u[d + 2];
        u[i + 3] = u[d + 3];
        joined++;
      }
    }
    return joined;
  }
  function filledCount(pb) {
    const u = pb.aux;
    let n = 0;
    for (let i = 0; i < u.length; i += 4) if (u[i] !== 0) n++;
    return n;
  }

  // engine/world/lightquery.js
  init_renderer();
  init_depth();
  init_lightenv();
  init_composite();
  init_extract();
  init_composite_glsl();
  init_scale();
  init_options();
  var NONE4 = Object.freeze({});
  var OPTIONS11 = takes("createLightQuery", "env solid dark sun z cap view");

  // engine/world/camera.js
  init_scale();
  init_options();
  var CAMERA_LENGTHS = Object.freeze([
    "FOCUS_OFFSET_Y",
    "LOOKAHEAD_X",
    "LOOKAHEAD_SPEED",
    "LOOKAHEAD_EASE_PX",
    "DEADZONE_X",
    "LOOKAHEAD_Y",
    "DEADZONE_Y",
    "AIR_BAND_Y",
    "FALL_TRACK_SPEED",
    "FALL_LOOK_Y",
    "LOOK_PAN_Y",
    "LOOK_PAN_SPEED",
    "FRAME_BOTTOM",
    "FRAME_TOP",
    "FRAME_SIDE",
    "ARRIVE_LOOK_Y",
    "ARRIVE_EASE",
    "LOCK_PAN_SPEED",
    "SHAKE_MAX_X",
    "SHAKE_MAX_Y"
  ]);
  var CAMERA_OPTIONS = takes("createCamera", "viewW viewH mode seed tuning unit");
  var SNAP_OPTIONS = often(takes("camera.snap", "dirX dirY"));
  var CLEAR_LOCK_OPTIONS = often(takes("camera.clearLock", "blend"));
  var LOCK_OPTIONS = often(takes("camera.setLock", "y0 y1 blend"));
  var LOOP_PAN_OPTIONS = takes("loopPan", "T dx dy x0 y0 parallax snap");

  // engine/world/registry.js
  function createRegistry(name) {
    const map = /* @__PURE__ */ new Map();
    return {
      name,
      register(type, value) {
        map.set(type, value);
      },
      get(type) {
        return map.get(type);
      },
      has(type) {
        return map.has(type);
      },
      types() {
        return [...map.keys()];
      },
      unregister(type) {
        return map.delete(type);
      },
      clear() {
        map.clear();
      },
      create(type, ...args) {
        const v = (
          /** @type {any} */
          map.get(type)
        );
        if (v === void 0) throw new Error(`${name} registry: unknown type "${type}" (registered: ${[...map.keys()].join(", ") || "none"})`);
        if (typeof v === "function") return v(...args);
        if (v && typeof v.create === "function") return v.create(...args);
        throw new Error(`${name} registry: "${type}" has no factory`);
      }
    };
  }
  var entities = createRegistry("entity");

  // engine/world/stack.js
  init_depth();
  init_gbuffer();
  init_options();

  // engine/paint/tone.js
  init_options();
  var HAZE_AMOUNT_OPTIONS = takes("hazeAmount", "start rate max");
  function compressTone(c, haze, t) {
    if (t <= 0) return c;
    if (t >= 1) return haze;
    const key = c * 4096 + Math.round(t * 4095), hk = haze;
    let m = TONE_CACHE.get(hk);
    if (!m) {
      m = /* @__PURE__ */ new Map();
      TONE_CACHE.set(hk, m);
    }
    let v = m.get(key);
    if (v === void 0) {
      const a = hexToOklab2(c), b = hexToOklab2(haze);
      v = oklabToHex2(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
      m.set(key, v);
    }
    return v;
  }
  var TONE_CACHE = /* @__PURE__ */ new Map();
  var COMPRESS_TONES_OPTIONS = takes("compressTones", "minDL");

  // engine/world/stack.js
  var STACK_MIN_DZ = 0.05;
  var STACK_MAX_PLANES = 7;
  var Z_LO = 0.64;
  var Z_HI = 0.94;
  var PIX = 0.03;
  var EPS = 1e-9;
  var PLAY_BANDS = ["FRONT", "HERO", "ACTOR", "SURFACE", "PROP", "WALL"];
  var NEAR_DEFAULT = [{ name: "fore", z: 0.14, parallax: 1.1 }, { name: "near", z: 0.06, parallax: 1.25 }];
  var r4 = (v) => Math.round(v * 1e4) / 1e4;
  var lin = (c) => typeof c === "number" ? hexToLinear2(c).map(r4) : [r4(c[0]), r4(c[1]), r4(c[2])];
  var mix3 = (a, b, t) => [r4(a[0] + (b[0] - a[0]) * t), r4(a[1] + (b[1] - a[1]) * t), r4(a[2] + (b[2] - a[2]) * t)];
  var luma3 = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  var s2l = (v) => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  var l2s = (v) => v <= 31308e-7 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  var HAZE_DAY = Object.freeze({ floor: Object.freeze({ near: 0.1, far: 0.42 }), hue: 0.5, form: 0.5, keepShade: 0.5, light: "day", daylight: true });
  var HAZE_PRESETS = Object.freeze({ day: (
    /** @type {HazeDef} */
    HAZE_DAY
  ) });
  var HAZE_DARK_LIMIT = Object.freeze({ near: 0.14, far: 0.5 });
  var DAYLIGHT_SKY = 0.18;
  var LIGHT_DAY = Object.freeze({
    sun: Object.freeze({
      shadowStrength: 1,
      shadowLength: 120,
      farShadowAir: 0.35,
      cast: Object.freeze({ enabled: true, dist: 160 }),
      cookie: Object.freeze({ kind: "cloud", contrast: 0.34, scale: 240, coverage: 0.6, softness: 0.5, speed: 6, wind: Object.freeze([1, 0.2]), fps: 6, far: 0, aspect: 1.5, farAspect: 3 })
    }),
    shafts: Object.freeze({ enabled: true, intensity: 0.6, levels: 3, sky: 0.15, streak: Object.freeze({ contrast: 0.3 }) })
  });
  var OPTIONS12 = takes("layerStack", "planes play near sky haze light fog ambient quiet", "", { haze: "preset color near from to floor limit daylight hue form keepShade light" });
  function layerStack(o = {}) {
    OPTIONS12(o);
    const src = typeof o.planes === "number" || o.planes == null ? Array.from({ length: (
      /** @type {number} */
      o.planes ?? 3
    ) }, () => (
      /** @type {PlaneDef} */
      {}
    )) : o.planes;
    const n = src.length;
    if (n < 1 || n > STACK_MAX_PLANES) throw new Error(`layerStack: 1 to ${STACK_MAX_PLANES} background planes (got ${n})`);
    const lo = n <= 5 ? 0.68 : n === 6 ? 0.66 : Z_LO, hi = n <= 6 ? 0.92 : Z_HI;
    const warnings = [];
    const floorAsk = /* @__PURE__ */ new Map();
    const planes = src.map((p, i) => {
      const z = r4(typeof p.z === "number" ? p.z : typeof p.depth === "number" ? Z_LO + (Z_HI - Z_LO) * p.depth : n === 1 ? 0.8 : lo + (hi - lo) * i / (n - 1));
      const name = String(p.name ?? `bg${i + 1}`);
      if (!(z >= Z_LO - EPS && z <= Z_HI + EPS)) throw new Error(`layerStack: plane "${name}" z ${z} is outside ${Z_LO} … ${Z_HI}`);
      const pl = {
        name: name.toLowerCase(),
        band: name.toUpperCase(),
        z,
        parallax: p.parallax ?? NaN,
        haze: p.haze ?? NaN,
        color: p.color != null ? lin(p.color) : [],
        hex: 0,
        slot: "bg1",
        detail: p.detail ?? NaN,
        floor: 0,
        dark: 0,
        light: 16777215
      };
      if (typeof p.floor === "number") floorAsk.set(pl, p.floor);
      return pl;
    }).sort((a, b) => a.z - b.z);
    for (let i = 0; i < n; i++) {
      const p = planes[i], prev = planes[i - 1];
      if (prev && p.z - prev.z < STACK_MIN_DZ - EPS) throw new Error(`layerStack: planes "${prev.name}" (z ${prev.z}) and "${p.name}" (z ${p.z}) are closer than ${STACK_MIN_DZ}`);
      if (Number.isNaN(p.parallax)) {
        p.parallax = Math.min(15, Math.max(1, Math.round((0.75 - (p.z - 0.68) * (0.5 / 0.24)) * 16))) / 16;
        if (prev && p.parallax >= prev.parallax) p.parallax = Math.max(1 / 32, prev.parallax - 1 / 16);
      }
      if (!(p.parallax >= 0 && p.parallax < 1)) throw new Error(`layerStack: plane "${p.name}" parallax must be 0 (it stands still) or more, and under 1`);
      p.slot = i === 0 ? "bg1" : i === 1 ? "bg2" : "bg3";
      if (Number.isNaN(p.detail)) p.detail = r4(1 - 0.6 * (n > 1 ? i / (n - 1) : 0.5));
    }
    const near = typeof o.near === "number" || o.near == null ? NEAR_DEFAULT.slice(0, Math.max(0, Math.min(2, o.near ?? 1))) : o.near;
    const play = String(o.play ?? "SURFACE").toUpperCase();
    if (!PLAY_BANDS.includes(play)) throw new Error(`layerStack: play must be one of ${PLAY_BANDS.join(", ")}`);
    const bands = {};
    for (const k of PLAY_BANDS) bands[k] = DEFAULT_BANDS[k];
    const add3 = (name, z, parallax) => {
      const k = name.toUpperCase();
      if (k in bands || k === "SKY") throw new Error(`layerStack: layer name "${name}" is taken`);
      bands[k] = { z, parallax };
      return k;
    };
    const names = [];
    for (const f of near) {
      if (!(f.z > 0 && f.z < DEFAULT_BANDS.FRONT.z - STACK_MIN_DZ + EPS && f.parallax > 1)) throw new Error(`layerStack: near plane "${f.name}" needs z < 0.25 and parallax > 1`);
      names.push(add3(f.name, f.z, f.parallax));
    }
    for (const p of planes) names.push(add3(p.name, p.z, p.parallax));
    names.push(play);
    bands.SKY = { z: 1, parallax: (typeof o.sky === "object" ? o.sky.parallax : void 0) ?? DEFAULT_BANDS.SKY.parallax };
    if (o.sky) names.push("SKY");
    const depth = createDepthModel(bands);
    const layers = layersFromDepth(depth, names, { play });
    for (let i = 1; i < layers.length; i++) {
      if (layers[i - 1].z - layers[i].z < STACK_MIN_DZ - EPS) throw new Error(`layerStack: layers "${layers[i - 1].name}" and "${layers[i].name}" are closer than ${STACK_MIN_DZ} in z`);
    }
    const moving = layers.length - 1;
    if (1 + moving > MAX_CLS) warnings.push(`layerStack: ${moving} parallax layers, the renderer scrolls ${MAX_CLS - 1} on their own (MAX_CLS ${MAX_CLS}): the farthest will move with the play plane`);
    const ask = typeof o.haze === "string" ? { preset: o.haze } : o.haze || {};
    if (ask.preset != null && !Object.hasOwn(HAZE_PRESETS, ask.preset)) {
      throw new Error(`layerStack: haze preset "${ask.preset}" (known: ${Object.keys(HAZE_PRESETS).map((k) => `'${k}'`).join(", ")}; a row of your own works too: { ...HAZE_DAY, color })`);
    }
    const hz = ask.preset != null ? { ...HAZE_PRESETS[ask.preset] } : {};
    for (const k in ask) if (ask[k] != null) hz[k] = ask[k];
    for (
      const k of
      /** @type {const} */
      ["color", "near"]
    ) {
      const v = hz[k];
      if (typeof v === "number" && !Number.isInteger(v)) warnings.push(`layerStack: haze.${k} is a COLOUR (0xRRGGBB or linear [r, g, b]); ${v} reads as black. Shares are haze.from / haze.to`);
    }
    const far = lin(hz.color ?? [0.52, 0.52, 0.52]);
    const nearCol = hz.near != null ? lin(hz.near) : mix3([0, 0, 0], far, 0.4);
    const z0 = planes[0].z, z1 = planes[n - 1].z;
    const startOf = (from2, to2) => {
      let st = 0.46;
      if (n > 1 && from2 < to2) {
        const r = Math.sqrt(Math.log(1 - from2) / Math.log(1 - to2));
        st = Math.min(z0 - 0.02, Math.max(0, (z0 - r * z1) / (1 - r)));
      }
      return r4(st);
    };
    const dAt = (z, st) => Math.min(1, Math.max(0, (z - st) / (1 - st)));
    const shareOf = (v, l) => Math.min(0.97, Math.max(5e-3, s2l(Math.min(1, Math.max(0, v))) / Math.max(l, 1e-4)));
    const flIn = hz.floor ?? null;
    const fl2 = flIn == null ? null : typeof flIn === "number" ? { near: flIn, far: flIn } : { near: flIn.near ?? HAZE_DAY.floor.near, far: flIn.far ?? HAZE_DAY.floor.far };
    let to = Math.min(0.97, Math.max(0.01, hz.to ?? 0.7)), from = Math.min(to, Math.max(5e-3, hz.from ?? to * 0.34));
    if (fl2) {
      let l0 = luma3(far), l1 = l0;
      for (let k = 0; k < 4; k++) {
        if (hz.to == null) to = Math.max(0.01, shareOf(fl2.far, l1));
        if (hz.from == null) from = Math.min(to, shareOf(n > 1 ? fl2.near : fl2.far, l0));
        const st = startOf(from, to);
        l0 = luma3(mix3(nearCol, far, dAt(z0, st)));
        l1 = luma3(mix3(nearCol, far, dAt(z1, st)));
      }
    }
    const start = startOf(from, to);
    const dOf = (z) => dAt(z, start);
    const density = r4(-Math.log(1 - to) / (2 * dOf(z1) * dOf(z1)));
    const kOf = (h, z) => r4(-Math.log(1 - h) / (2 * dOf(z) * dOf(z)));
    const fogLayers = {};
    for (let i = 0; i < n; i++) {
      const p = planes[i], d = dOf(p.z), own = i < 2 || n === 3;
      let ownFloor = floorAsk.get(p) ?? NaN;
      const asked = !Number.isNaN(p.haze) || p.color.length > 0 || !Number.isNaN(ownFloor);
      if (asked && !own) {
        warnings.push(`layerStack: plane "${p.name}" shares the bg3 haze slot with the planes behind bg2: its own haze / color is ignored`);
        p.haze = NaN;
        p.color = [];
        ownFloor = NaN;
      }
      if (!p.color.length) p.color = mix3(nearCol, far, d);
      p.haze = r4(!Number.isNaN(p.haze) ? Math.min(0.97, Math.max(0, p.haze)) : !Number.isNaN(ownFloor) ? shareOf(ownFloor, luma3(p.color)) : 1 - Math.exp(-2 * density * d * d));
      p.hex = linearToHex(p.color);
      p.floor = r4(l2s(p.haze * luma3(p.color)));
      p.dark = linearToHex(p.color.map((c) => c * p.haze));
      p.light = linearToHex(p.color.map((c) => 1 + (c - 1) * p.haze));
      if (own) fogLayers[p.slot] = { density: kOf(p.haze, p.z), color: p.color };
    }
    const env2 = {};
    if (o.fog !== false) {
      const kept = {};
      for (
        const k of
        /** @type {const} */
        ["hue", "form", "keepShade"]
      ) {
        const v = hz[k];
        if (typeof v === "number") kept[k] = Math.min(1, Math.max(0, v));
      }
      env2.fog = { ...kept, ...o.fog || {}, density, start, near: nearCol, far, layers: fogLayers };
    }
    if (o.ambient) {
      const a = lin(o.ambient.from), b = lin(o.ambient.to), t = (i) => n > 1 ? i / (n - 1) : 1;
      env2.ambient = { bg1: mix3(a, b, t(0)) };
      if (n > 1) env2.ambient.bg2 = mix3(a, b, t(1));
      if (n > 2) env2.ambient.bg3 = mix3(a, b, (t(2) + 1) / 2);
    }
    const edge = (name) => {
      const k = String(name).toUpperCase(), z = depth.Z[k];
      if (typeof z !== "number") throw new Error(`layerStack: no layer "${name}"`);
      return PLAY_BANDS.includes(k) ? [depth.playMin, depth.behind] : [z - PIX, Math.min(1, z + PIX)];
    };
    const between = (a, b) => {
      const ea = edge(a), eb = edge(b), nearE = ea[1] <= eb[1] ? ea : eb, farE = nearE === ea ? eb : ea;
      const mid = (nearE[1] + farE[0]) / 2, wide = farE[0] - nearE[1] >= 0.01;
      return { zNear: r4(wide ? nearE[1] : mid - 5e-3), zFar: r4(wide ? farE[0] : mid + 5e-3) };
    };
    const lightIn = o.light ?? hz.light ?? false;
    if (typeof lightIn === "string" && lightIn !== "day") throw new Error(`layerStack: light preset "${lightIn}" (known: 'day')`);
    if (lightIn) {
      const lt = typeof lightIn === "object" ? lightIn : {};
      const sun = {};
      if (lt.shadows !== false) {
        const sh = (
          /** @type {Record<string, any>} */
          { ...LIGHT_DAY.sun, ...lt.shadows || {} }
        );
        for (const k in sh) if (k !== "cookie" && k !== "cast") sun[k] = sh[k];
        sun.cast = { ...LIGHT_DAY.sun.cast, ...lt.shadows && lt.shadows.cast || {} };
      }
      if (lt.cookie !== false) {
        sun.cookie = { ...LIGHT_DAY.sun.cookie, ...lt.cookie || {} };
        sun.cookie.wind = [sun.cookie.wind[0], sun.cookie.wind[1]];
        if (sun.cookie.far > 0 && sun.cookie.kind !== "cloud") {
          warnings.push(`layerStack: light.cookie.far ${sun.cookie.far} with a dapple cookie would boil over the planes behind the play plane (not rigid): held at 0. kind: 'cloud' lies in each plane's own px and may`);
          sun.cookie.far = 0;
        }
      }
      if (Object.keys(sun).length) env2.sun = sun;
      if (lt.shafts !== false) {
        const sf = { ...LIGHT_DAY.shafts, ...lt.shafts || {} };
        sf.streak = { ...LIGHT_DAY.shafts.streak, ...lt.shafts && lt.shafts.streak || {} };
        const bt = n > 1 ? between(planes[0].name, planes[Math.min(2, n - 1)].name) : between(play, planes[0].name);
        if (sf.zNear == null) sf.zNear = bt.zNear;
        if (sf.zFar == null) sf.zFar = bt.zFar;
        env2.shafts = sf;
      }
    }
    const limIn = hz.limit, lim = limIn === false ? null : typeof limIn === "number" ? { near: limIn, far: limIn } : { near: (limIn && limIn.near) ?? HAZE_DARK_LIMIT.near, far: (limIn && limIn.far) ?? HAZE_DARK_LIMIT.far };
    let floorChecked = false;
    const floorCheck = (why) => {
      if (floorChecked || !lim || o.fog === false) return "";
      floorChecked = true;
      const over2 = [];
      for (let i = 0; i < n; i++) {
        const p = planes[i], li = n > 1 ? lim.near + (lim.far - lim.near) * i / (n - 1) : lim.far;
        if (p.floor > li + 5e-3) over2.push(`${p.name} ${p.floor.toFixed(2)} (limit ${li.toFixed(2)}, haze ${Math.round(p.haze * 100)} %)`);
      }
      if (!over2.length) return "";
      const w = `layerStack: ${why}: the haze lifts black to ${over2.join(", ")} (sRGB 0..1). Nothing on those planes shows darker, so the picture loses its dark end and reads washed out. Fit the shares to a floor (haze: { preset: 'day', color } or haze.floor: { near, far }), lower haze.from / haze.to, give a plane its own floor, or darken haze.near; haze.limit / haze.daylight: false silence this`;
      warnings.push(w);
      return w;
    };
    if (hz.daylight === true) floorCheck("daylight haze");
    if (!o.quiet) for (const w of warnings) console.warn(w);
    return {
      layers,
      depth,
      env: env2,
      planes,
      warnings,
      /**
       * A bake colour pulled toward the plane's haze: compressTone(color, the plane's haze colour, its share × strength).
       * The renderer's fog adds on top (the two add up), so the default bakes half. Layers that are not background
       * planes return the colour unchanged. Build time only.
       */
      tone(name, color, strength = 0.5) {
        const p = planes.find((q) => q.name === String(name).toLowerCase());
        if (!p) {
          edge(name);
          return color;
        }
        return compressTone(color, p.hex, Math.min(1, p.haze * strength));
      },
      /**
       * env.shafts { zNear, zFar } for a shaft volume BETWEEN two layers: the nearer one's pixels get none of the haze,
       * the farther one's all of it (the composite adds shafts × smoothstep(zNear, zFar, z)). Either order. A play-band
       * layer counts up to depth.behind.
       */
      between,
      /**
       * Merge the patch into a LightEnv. The haze is the stack's (its fog / ambient fields win; the env's others are
       * kept). With `light` the stack's sun / shafts fields are DEFAULTS laid UNDER the env's own (sun.cookie, sun.cast
       * and shafts.streak field by field): a field the env sets explicitly is kept, and where the two differ ONE warning
       * names every such field with both values (returned in `warnings`, on the console unless quiet) — the stack never
       * silently replaces a number you wrote. To take the stack's value, drop the field from the env; to change the
       * stack's, pass it to layerStack({ light: { shadows, cookie, shafts } }).
       * A bright sky in the env (DAYLIGHT_SKY) makes it check the planes' value floors once (see the header).
       */
      apply(target) {
        const t = (
          /** @type {any} */
          target
        );
        if (env2.fog) t.fog = { ...t.fog || {}, ...env2.fog };
        if (env2.ambient) t.ambient = { ...t.ambient || {}, ...env2.ambient };
        const kept = [];
        const show = (v) => typeof v === "object" && v !== null ? JSON.stringify(v) : String(v);
        const under = (mine, own, path, nested = []) => {
          const src2 = own && typeof own === "object" ? own : {};
          const out4 = { ...mine, ...src2 };
          for (const k in mine) {
            if (nested.includes(k)) {
              out4[k] = mine[k] && typeof mine[k] === "object" ? under(mine[k], src2[k], `${path}.${k}`) : src2[k] ?? mine[k];
              continue;
            }
            if (src2[k] !== void 0 && show(src2[k]) !== show(mine[k])) kept.push(`${path}.${k} ${show(src2[k])} (stack: ${show(mine[k])})`);
          }
          return out4;
        };
        if (env2.sun) t.sun = under(env2.sun, t.sun, "sun", ["cookie", "cast"]);
        if (env2.shafts) t.shafts = under(env2.shafts, t.shafts, "shafts", ["streak"]);
        if (kept.length) {
          const w = `layerStack.apply: the env's own values are kept where it sets them: ${kept.join(", ")}. The stack's light preset does not replace an explicit field; drop it from the env to take the stack's, or pass it to layerStack({ light }) to say it once`;
          if (!warnings.includes(w)) {
            warnings.push(w);
            if (!o.quiet) console.warn(w);
          }
        }
        const sky = t.sky;
        if (hz.daylight !== false && sky && sky.top && sky.bottom && sky.top.length >= 3 && sky.bottom.length >= 3) {
          const sl = 0.5 * (luma3(sky.top) + luma3(sky.bottom)) * (typeof sky.gain === "number" ? sky.gain : 1);
          if (sl >= DAYLIGHT_SKY) {
            const w = floorCheck(`a daylight env (sky luma ${sl.toFixed(2)})`);
            if (w && !o.quiet) console.warn(w);
          }
        }
        return target;
      }
    };
  }

  // engine/world/lanes.js
  init_options();
  init_depth();
  var LANE_SCALES = Object.freeze([1, 0.75, 0.5]);
  var P2 = new Float32Array(2);
  var OPTIONS13 = takes("createLane", "z parallax scale layer");

  // engine/world/blockout.js
  init_scale();
  init_options();
  init_lightenv();
  init_palette();
  init_pixelbuf();
  var PLAN_FORMS = Object.freeze(["flat", "plane", "round", "relief"]);
  var PLAN_ROUND = Object.freeze(["sphere", "dome", "cylinder", "cylinderX", "cone"]);
  var PLAN_PATTERNS = Object.freeze(["courses", "boards", "panels", "tiles", "scales", "weave", "clumps", "streaks", "cells", "grain", "marks", "none"]);
  var PLAN_OPS = Object.freeze(["move", "turn", "warp", "flow", "cycle", "flicker"]);
  var PLAN_FIELDS = Object.freeze(["wind", "wave", "ripple", "noise", "pulse", "disturb", "vortex", "curl", "orbit", "home", "front"]);
  var PLAN_ROLES = Object.freeze(["mass", "opening", "accent", "light"]);
  var PLAN_EDGES = Object.freeze(["wobble", "chip", "scallop", "step"]);
  var BLOCKOUT_SCENE_OPTIONS = takes("blockoutScene", "view seed figures spare quiet paint");
  var PLAN_GRID_OPTIONS = takes("planGrid", "ends slopes gaps");

  // engine/world/gen.js
  init_options();
  init_depth();

  // engine/phys/tilemap.js
  init_options();
  var { EMPTY: EMPTY6, SOLID, ONEWAY, LADDER, SLOPE_R, SLOPE_L, HAZARD, WATER, WATER_SURFACE, CRUMBLE, BREAKABLE } = TILE;
  var OPTIONS14 = takes("createTilemap", "openExits walls pit inset exitOpen crumbleDelay crumbleRespawn breakHits hazardDepth solid");

  // engine/phys/mover.js
  init_scale();
  init_options();

  // engine/phys/heightfield.js
  init_options();
  var OPTIONS15 = takes("createHeightfield", "width x0 bottom material");

  // engine/phys/triggers.js
  init_options();
  var TRIGGERS_OPTIONS = takes("createTriggers", "spawn");
  var JUMP_ARC_OPTIONS = takes("jumpArc", "vx dir hold:rise maxTicks");

  // engine/phys/mover.js
  var SOLID_OPTIONS = takes("Solid", "oneWay material");
  var PLATFORMER_FEEL = Object.freeze({
    /** Collision box. 1×2 tiles so the body fits 1-tile gaps; the drawn figure can be a few px taller. */
    BODY_W: 8,
    BODY_H: 16,
    /** px the body keeps from a CLOSED end of the world (the grid's outer side wall; not where a side exit is open): the
     *  root rests BODY_W / 2 + this from the world's end, so a figure drawn up to BODY_W + 2 × this wide is never cut
     *  by the frame when the camera rests on that end. A wider figure: raise it, or createTilemap(grid, { inset }).
     *  0 = the body goes up to the wall. */
    END_MARGIN: 4,
    /** Top run speed (15 tiles/s; a 640 px screen in 5.3 s). */
    RUN_MAX: 120,
    /** Ground acceleration toward the held direction: full speed in 6 ticks. */
    RUN_ACCEL: 1200,
    /** Ground braking with no input: stops in ~6 ticks after a ~4 px slide. */
    RUN_DECEL: 1400,
    /** Braking while input opposes velocity (turn-around skid of ~4–5 ticks). */
    RUN_TURN: 1800,
    /** How fast speed ABOVE RUN_MAX bleeds off while still holding forward (carried momentum feels good). */
    RUN_REDUCE: 400,
    /** Multiplier on all horizontal rates while airborne (air control). */
    AIR_MULT: 0.65,
    /** Gravity. */
    GRAVITY: 900,
    /** While |vy| < this and jump is held, gravity is halved: a floaty, steerable apex. */
    HALF_GRAV_THRESHOLD: 40,
    /** Terminal fall speed (a 360 px screen in ~1.4 s). */
    MAX_FALL: 300,
    /** Terminal fall speed while holding down. */
    FAST_FALL_MAX: 400,
    /** Initial jump speed: apex ≈ 43 px (5.4 tiles) after ≈ 0.35 s; a running jump covers ≈ 84 px on flat ground. */
    JUMP_SPEED: 285,
    /** Upward speed × this when jump is released early (once per jump): a 1-tick tap hops ≈ 12 px; height grows
     *  monotonically with hold time up to the full 43 px. */
    JUMP_CUT_MULT: 0.45,
    /** Grace after walking off a ledge during which a jump still counts as a ground jump (6 ticks). */
    COYOTE_TIME: 0.1,
    /** How long a press is remembered before it can be used (6 ticks). Test it tick by tick: a press on the
     *  touchdown tick must still fire. */
    INPUT_BUFFER: 0.1,
    /** px the body slides sideways to slip past a ceiling corner while rising (1–4 px overlap rises, 5 bonks). */
    CORNER_CORRECTION: 4,
    /** px the body is popped up onto a ledge it clips while airborne (the "almost made it" assist). */
    LEDGE_POP: 4,
    /** Seconds one-way platforms are ignored after down + jump. */
    ONEWAY_DROP_TIME: 0.15,
    /** Ladder climb speeds and the snap toward the ladder's centre line. */
    LADDER_UP: 60,
    LADDER_DOWN: 90,
    LADDER_SNAP: 120,
    /** A fall from at least this many px is a hard landing (heavier sound, camera kick). */
    HARD_LANDING_PX: 48,
    // ---- options of phys/platformer.js (read every tick, so a feel swap turns them on and off) -------------------
    /** px a run climbs per px of travel: 1 walks 45° (tile slopes), 2 ≈ 63° (steep heightfield slopes); steeper is a wall. */
    STEP_UP: 1,
    /** Slide: ground steeper than this many degrees makes the body slide downhill and input cannot climb it (0 = off;
     *  try 38). Works on tile slopes (45°) and heightfields (any angle). */
    SLIDE_ANGLE: 0,
    /** Slide acceleration along the slope (px/s²) and its top speed (px/s). */
    SLIDE_ACCEL: 700,
    SLIDE_MAX: 240,
    /** Wall slide: airborne, falling and pressing into a wall, the fall speed is capped at this (0 = off; try 70). */
    WALL_SLIDE_MAX: 0,
    /** Wall jump: jump pressed in the air within WALL_REACH px of a wall kicks away at WALL_JUMP_X / up at WALL_JUMP_Y
     *  (0 = off; try 170 / 270). */
    WALL_JUMP_X: 0,
    WALL_JUMP_Y: 270,
    /** Seconds after a wall jump during which input toward that wall is ignored (no instant re-grab). */
    WALL_JUMP_LOCK: 0.14,
    /** px from a wall that still counts for a wall jump / slide, and seconds of grace after leaving it. */
    WALL_REACH: 2,
    WALL_COYOTE: 0.08,
    /** Swim: 0 = water does not change motion (the controller still emits 'water' {on} and sets anim.inWater, so the game
     *  can splash, hurt or respawn); 1 = swim in water deeper than SWIM_DEPTH px at the feet. */
    SWIM: 0,
    /** px of water at the feet before swimming starts (shallower is wading: normal walking). */
    SWIM_DEPTH: 8,
    /** Where the body floats with no input: feet this share of BODY_H under the surface (.75 = head and shoulders out). */
    SWIM_FLOAT: 0.75,
    /** Swim top speed (px/s) and the share of the run accelerations used in water. */
    SWIM_RUN_MAX: 60,
    SWIM_DRAG: 0.5,
    /** Vertical: how fast vy approaches its target (px/s²), the rise / sink speeds (px/s, up held / down held). */
    SWIM_ACCEL: 500,
    SWIM_RISE: 50,
    SWIM_SINK: 70,
    /** Jump under water = a stroke up at this speed; jump near the surface = a jump out at SWIM_JUMP. */
    SWIM_STROKE: 120,
    SWIM_JUMP: 240
  });
  var FEEL_LENGTHS = Object.freeze([
    "BODY_W",
    "BODY_H",
    "END_MARGIN",
    "RUN_MAX",
    "RUN_ACCEL",
    "RUN_DECEL",
    "RUN_TURN",
    "RUN_REDUCE",
    "GRAVITY",
    "HALF_GRAV_THRESHOLD",
    "MAX_FALL",
    "FAST_FALL_MAX",
    "JUMP_SPEED",
    "CORNER_CORRECTION",
    "LEDGE_POP",
    "LADDER_UP",
    "LADDER_DOWN",
    "LADDER_SNAP",
    "HARD_LANDING_PX",
    "SLIDE_ACCEL",
    "SLIDE_MAX",
    "WALL_SLIDE_MAX",
    "WALL_JUMP_X",
    "WALL_JUMP_Y",
    "WALL_REACH",
    "SWIM_DEPTH",
    "SWIM_RUN_MAX",
    "SWIM_ACCEL",
    "SWIM_RISE",
    "SWIM_SINK",
    "SWIM_STROKE",
    "SWIM_JUMP"
  ]);

  // engine/phys/platformer.js
  init_options();

  // engine/phys/ride.js
  init_scale();
  init_options();
  var OPTIONS16 = takes("createRide", "path w h oneWay material speed wait stops mode:pingpong|loop|once start:board|auto ease bob rock dip lip onEvent");

  // engine/phys/pilot.js
  init_options();
  var OPTIONS17 = takes("createPilot", "actions probe gapDepth stuckAfter minTravel jumpLog onEvent");

  // engine/phys/platformer.js
  var PLATFORMER_OPTIONS = takes("createPlatformer", "feel jumpAction onEvent");

  // engine/paint/hang.js
  init_scale();
  init_options();
  var STRAND_OPTIONS = takes("strand", "solid w sway seed");
  var DRIP_OPTIONS = takes("drip", "solid w");
  var CABLE_OPTIONS = takes("cable", "sag color solid thick");
  var ROOTS_OPTIONS = takes("roots", "len w0 forks spread color tip seed dir solid w unit");
  var HANG_UNDER_OPTIONS = takes("hangUnder", "colors density min max scale lock seed x0 x1 y0 y1 from unit");

  // engine/paint/surface.js
  init_scale();
  init_options();

  // engine/paint/form-shape.js
  init_scale();
  init_options();
  var SHAPE_BAR_OPTIONS = takes("shapeBar", "ends wobble seed");
  var SHAPE_CURVE_POINTS_OPTIONS = takes("shapeCurvePoints", "closed tension");
  var SHAPE_CURVE_OPTIONS = takes("shapeCurve", "closed width tension");
  var SHAPE_PROFILE_OPTIONS = takes("shapeProfile", "axis:x|y lean");
  var SHAPE_BLOB_OPTIONS = takes("shapeBlob", "amp lobes seed flat");
  var SHAPE_LOBES_OPTIONS = takes("shapeLobes", "n r seed core top");
  var SHAPE_OF_LAYER_OPTIONS = takes("shapeOfLayer", "zMin zMax colors x y w h");
  var SHAPE_OF_PLATE_OPTIONS = takes("shapeOfPlate", "min max x y");
  var SHAPE_EDGE_OPTIONS = takes("shapeEdge", "kind amp cell seed share sides:left|top|right|all|bottom unit");
  var SHAPE_OF_OPTIONS = takes("shapeOf", "short seed masks");

  // engine/paint/form-frame.js
  init_scale();
  init_options();
  init_pixelbuf();

  // engine/paint/cliff.js
  init_scale();
  init_options();

  // engine/paint/form-material.js
  init_scale();
  init_options();
  init_pixelbuf();

  // engine/paint/pattern.js
  init_scale();
  init_options();
  var freeze = (t) => {
    for (const r of Object.values(t)) {
      for (const v of Object.values(r)) if (typeof v === "object") Object.freeze(v);
      Object.freeze(r);
    }
    return Object.freeze(t);
  };
  var BONDS = freeze({
    ashlar: { courses: [8, 7, 9, 8, 7, 9], joint: 18, jitter: 5, tall: 0.27 },
    coursed: { courses: [8, 9, 8], joint: 21, jitter: 6, tall: 0 },
    running: { courses: [5], joint: 12, jitter: 0, tall: 0, shift: 0.5, chamfer: false },
    english: { courses: [5], joint: 12, jitter: 0, tall: 0, shift: 0.25, short: 0.5, by: "course", chamfer: false },
    flemish: { courses: [5], joint: 12, jitter: 0, tall: 0, shift: 0.5, short: 0.5, by: "block", chamfer: false },
    slabs: { courses: [14, 11, 13], joint: 38, jitter: 11, tall: 0.06 },
    drystone: { courses: [4, 3, 5, 3, 6], joint: 15, jitter: 6, tall: 0.1 },
    rubble: { courses: [9], joint: 13, loose: 1 },
    cyclops: { courses: [19], joint: 27, loose: 1 },
    stack: { courses: [8], joint: 16, jitter: 0, tall: 0, shift: 0, chamfer: false }
  });
  var STONE_TONES = freeze({
    plain: { each: 0.05 },
    drift: { patch: 0.4, size: 3 },
    mixed: { each: 0.5 },
    banded: { course: 4, each: 0.05 },
    repaired: { patch: 0.12, size: 6, each: 0.08 },
    stained: { stain: 0.29, each: 0.06 }
  });
  var LEVEL = Object.freeze(["ashlar", "coursed", "running", "english", "flemish", "slabs", "drystone"]);
  var BOND_OF_OPTIONS = takes("bondOf", "bond tones courses joint jitter tall");
  var MASONRY_OPTIONS = takes("createMasonry", "bond tones courses joint jitter tall shift short by:block|course loose chamfer seed mortar quiet unit");
  var PLANKS_OPTIONS = takes("createPlanks", "width length jitter gap nails seed quiet unit");
  var PANELS_OPTIONS = takes("createPanels", "w h offset jitter seam bevel rivet seed quiet unit");
  var PATCH_STEP_OPTIONS = often(takes("patchStep", "up down freq aspect"));
  var BLOCK_NORMAL_OPTIONS = often(takes("blockNormal", "tilt bevel axis:x|y|xy swap"));

  // engine/paint/noise.js
  init_scale();
  init_options();
  var CLUSTER_GATE_OPTIONS = often(takes("clusterGate", "fx fy quiet unit"));
  var CLUMP = createCellSample();
  var CLUMP_TONE_OPTIONS = often(takes("clumpTone", "cell aspect gap paleShare darkShare lightY unit"));
  var DEFAULT_BOUNDS = Object.freeze([4, 10, 19]);
  var STRATA_OPTIONS = often(takes("strata", "fx fy amount unit"));
  var TS_NONE = Object.freeze({});
  var TEXTURE_STEP_OPTIONS = often(takes("textureStep", "big bigFreq mid cell gap quiet small grain align:none|rows|cols|facets course run block aspect facet unit", "", { facet: "size shear" }));

  // engine/paint/form-material.js
  var PATTERN_CELLS = Object.freeze({
    courses: Object.freeze([18, 8]),
    boards: Object.freeze([34, 5]),
    panels: Object.freeze([24, 16]),
    tiles: Object.freeze([12, 12]),
    scales: Object.freeze([10, 8]),
    weave: Object.freeze([6, 6]),
    clumps: Object.freeze([11, 8]),
    streaks: Object.freeze([70, 5]),
    ripples: Object.freeze([46, 6]),
    cells: Object.freeze([17, 28]),
    grain: Object.freeze([38, 10])
  });
  var PATTERN_OF_OPTIONS = takes("patternOf", "cell joint jitter seed step relief tall bond tones along:u|v stagger bevel nails gap lightV amount dir wander light cracks shear align:none|rows|cols|facets small unit");
  var WEAR_O = Object.freeze({});
  var MATERIAL_OF_OPTIONS = takes("materialOf", "short seed detail");

  // engine/paint/form-surface.js
  init_options();
  init_depth();

  // engine/paint/prop.js
  init_pixelbuf();
  init_depth();
  init_options();

  // engine/paint/compose-recipe.js
  init_scale();
  init_options();
  init_pixelbuf();

  // engine/paint/scatter.js
  init_options();
  var SIZES = Object.freeze([Object.freeze([1.6, 0.12]), Object.freeze([1, 0.33]), Object.freeze([0.6, 0.55])]);
  var hushed = (mask, quiet) => quiet ? (x, y) => (mask ? mask(x, y) : 1) * keepShare(quiet.at(x, y)) : mask;
  function clumpsOn(d, c, w, h, seed) {
    const a = c ?? d * 3.6, b = Math.max(a, Math.min(d * 14, Math.max(w, h) / 4)), e = a * 0.47;
    return (x, y) => valueNoise(x / b + 2.7, y / b + 8.3, seed + 403) * 0.42 + valueNoise(x / a, y / a, seed + 401) * 0.4 + valueNoise(x / e + 5.1, y / e + 1.7, seed + 402) * 0.18;
  }
  function clumps(values, empty, area) {
    const n = values.length, order = Array.from({ length: n }, (_, i) => i).sort((a, b) => values[a] - values[b] || a - b), up = new Float64Array(n + 1);
    order.forEach((i, r) => {
      up[r + 1] = up[r] + (area ? area[i] : 1);
    });
    const q = (f) => {
      let r = 0;
      while (r < n - 1 && up[r + 1] <= f * up[n]) r++;
      return n ? values[order[r]] : 0;
    };
    const thr = q(empty), off = q(empty * 0.7), full = q(empty + (1 - empty) * 0.35);
    return (c) => empty <= 0 ? 1 : c >= full ? 1 : c >= thr ? 0.55 + 0.45 * (c - thr) / Math.max(1e-9, full - thr) : c >= off ? 0.07 : 0;
  }
  var share = (e) => Math.min(0.9, Math.max(0, e ?? 0.5));
  function pack(W3, H2, d, tries, seed) {
    const cs = d / Math.SQRT2, gw = Math.max(1, Math.ceil(W3 / cs)), gh = Math.max(1, Math.ceil(H2 / cs)), d2 = d * d;
    const cw = Math.min(cs, W3), ch = Math.min(cs, H2);
    const grid2 = new Int32Array(gw * gh).fill(-1);
    const at = [], h = [];
    for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) for (let t = 0; t < tries; t++) {
      const px2 = (gx + hash2(gx * 3 + t, gy, seed + 11)) * cw, py = (gy + hash2(gx, gy * 3 + t, seed + 13)) * ch;
      if (px2 >= W3 || py >= H2) continue;
      const cx = px2 / cs | 0, cy = py / cs | 0;
      let ok = grid2[cy * gw + cx] < 0;
      for (let j = Math.max(0, cy - 2); ok && j <= Math.min(gh - 1, cy + 2); j++) for (let i = Math.max(0, cx - 2); i <= Math.min(gw - 1, cx + 2); i++) {
        const q = grid2[j * gw + i];
        if (q < 0) continue;
        const ddx = at[q] - px2, ddy = at[q + 1] - py;
        if (ddx * ddx + ddy * ddy < d2) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      grid2[cy * gw + cx] = at.length;
      at.push(px2, py);
      h.push(hash2(gx + t * 7919, gy, seed + 17));
    }
    return { at, h };
  }
  var SCATTER_OPTIONS = takes("scatter", "x y w h minDist density empty even seed clump mask max tries quiet");
  function scatter(o) {
    SCATTER_OPTIONS(o);
    return alike(o);
  }
  function alike(o, area) {
    const x0 = o.x ?? 0, y0 = o.y ?? 0, d = Math.max(1, o.minDist), seed = seedOf(o.seed, 0), dens = o.density ?? 1, mask = hushed(o.mask, o.quiet), max = Math.max(0, o.max ?? Infinity), clumpAt = clumpsOn(d, o.clump, o.w, o.h, seed);
    const P = pack(o.w, o.h, d, o.tries ?? 2, seed), n = P.h.length;
    const out4 = [];
    if (o.even) {
      for (let i = 0; i < n && out4.length / 2 < max; i++) {
        const wx = x0 + P.at[i * 2], wy = y0 + P.at[i * 2 + 1], p = dens * (mask ? mask(wx, wy) : 1);
        if (p > 0 && P.h[i] < p) out4.push(wx, wy);
      }
      return Float32Array.from(out4);
    }
    const m = new Float64Array(n), c = new Float64Array(n);
    const there = [], size = [];
    for (let i = 0; i < n; i++) {
      const wx = x0 + P.at[i * 2], wy = y0 + P.at[i * 2 + 1];
      m[i] = dens * (mask ? mask(wx, wy) : 1);
      c[i] = clumpAt(wx, wy);
      if (m[i] > 0) {
        there.push(c[i]);
        if (area) size.push(area(wx, wy));
      }
    }
    const at = clumps(there, share(o.empty), area && size);
    let kept = [];
    for (let i = 0; i < n; i++) if (m[i] > 0 && P.h[i] < m[i] * at(c[i])) kept.push(i);
    if (kept.length > max) kept = kept.sort((a, b) => c[b] - c[a] || a - b).slice(0, max).sort((a, b) => a - b);
    for (const i of kept) out4.push(x0 + P.at[i * 2], y0 + P.at[i * 2 + 1]);
    return Float32Array.from(out4);
  }
  var SOW_OPTIONS = takes("sow", "x y w h minDist density empty even seed sizes mask area max clump quiet tries");
  var CLUSTER_MASK_OPTIONS = takes("clusterMask", "scale share");
  var SCATTER_RUNS_OPTIONS = takes("scatterRuns", "minDist density empty even seed margin clump mask quiet");
  var VARY_SET_OPTIONS = takes("varySet", "seed tries window even sizes");
  var SS_OUT = new Float32Array(3);
  var SCATTER_SURFACE_OPTIONS = takes("scatterSurface", "minDist density empty even sizes seed max minK mask quiet");

  // engine/paint/form-likeness.js
  init_options();
  var REGION_SIGN_OPTIONS = takes("regionSign", "grid zMin zMax bg");
  var SIGN_LIKENESS_OPTIONS = takes("signLikeness", "flip");
  var REGION_LIKENESS_OPTIONS = takes("regionLikeness", "grid zMin zMax bg flip");
  var LIKENESS_TABLE_OPTIONS = takes("likenessTable", "flip twin");

  // engine/paint/compose-recipe.js
  var RECIPE_KNOBS = Object.freeze({ wide: [0.84, 1.2], tall: [0.84, 1.2], lean: [-1, 1], sag: [0, 1], wear: [0, 1], tone: [-1, 1, "int"] });
  var RECIPE_OPTIONS = takes("createRecipe", "size lean sag");
  var RECIPE_VARY_OPTIONS = takes("recipeVary", "seed window tries");
  var NEUTRAL = Object.freeze({ wide: 1, tall: 1, lean: 0, sag: 0, wear: 0.5, tone: 0 });
  var PAINT_RECIPE_OPTIONS = takes("paintRecipe", "z detail contrast seed ztest unit line");
  var MAT_OPTIONS = takes("recipe: mat", "fixed");
  var PLACE_OPTIONS = takes("paintRecipe: the place", "x y k w h");
  var STAMP_SET_OPTIONS = takes("stampSet", "seed window detail contrast z distinct retries twin ztest unit each");
  var OBJECT_SPREAD_OPTIONS = takes("objectSpread", "window");

  // engine/paint/compose-field.js
  init_scale();
  init_options();
  init_pixelbuf();
  var FACING_PATTERN_OPTIONS = takes("facingPattern", "light lit shade hi lo");
  var MASS_RECIPE_OPTIONS = takes("massRecipe", "ramp body edge:soft|hard size shade lit light lobes tones pattern wear vary cast props flat cell lean sag frontal tilt");
  var FIELD_ON_OPTIONS = takes("fieldOn", "minDist density seed max minK bands size contrast detail thin z depth window distinct empty even sizes mask unit");
  var THIN = Object.freeze([0.5, 1]);
  var SOFT_TILT = Object.freeze([0.6, -0.3]);
  var MASS_FIELD_OPTIONS = takes("massField", "ramp edge:soft|hard ground body shade lit light size lobes tilt props pitch seed bands minDist scale contrast thin density empty even sizes z unit recipe");
  var CREST_ROWS_OPTIONS = takes("crestRows", "color tone:rim|spark minGap count len thick");

  // engine/paint/prop.js
  var SPRITE_OPTIONS = takes("createSprite", "z occ");
  var STAMP_SPRITE_OPTIONS = takes("stampSprite", "x y layer ax ay z flip normals haze pull");
  var PROP_OUTLINE_OPTIONS = takes("propOutline", "mode:outer|inner sides:all|bottom|shadow lightX lightY corners");
  var OUTLINE_SHAPE_OPTIONS = takes("outlineShape", "outline ramp z");
  var PROP_RIM_OPTIONS = takes("propRim", "lightX lightY steps shade depthGap");
  var WEATHER_STAINS_OPTIONS = takes("weatherStains", "amount fx fy cluster lo hi fade z only");
  var WEATHER_RUNS_OPTIONS = takes("weatherRuns", "max density tail");
  var BANDED_CYLINDER_OPTIONS = takes("bandedCylinder", "vertical body lightX");

  // engine/paint/form-surface.js
  var MATERIAL_OPTIONS = takes("paintSurface: the material", "ramp body pattern wear vary emis occ light detail seed unit quiet", "", { wear: "amount step run cluster" });
  var ROW_OPTIONS = takes("paintSurfaces: a surface", "shape form material z clip part shade", "of face");
  var PAINT_SURFACE_OPTIONS = takes("paintSurface", "z clip part ztest origin shade line", "", { shade: "light steps" });
  var SHADE_L = Object.freeze([-0.5, -1]);
  var PAINT_SURFACES_OPTIONS = takes("paintSurfaces", "z dz ztest origin line");

  // engine/paint/cliff.js
  var FC_SIZE = Object.freeze([17, 28]);
  var FC_NONE = Object.freeze({});
  var FACET_CELL_OPTIONS = often(takes("facetCell", "size shear jitter"));
  var FACE = Object.freeze([-0.55, -0.6, 0, -0.8, 0.55, -0.6, -0.8, -0.15, 0.8, -0.15, 0, 0, -0.45, -0.2, 0.2, 0.4]);
  var CLIFF_FACE_OPTIONS = takes("cliffFace", "ramp body size shear tilt up vary crack crackStep runs ledge ledgeRun ledgeShare flank flankStep flankRamp lightX cap deep zMin zMax mask seed unit surface round wear detail props");

  // engine/paint/form-frame.js
  var D2R = Math.PI / 180;
  var BN_LIGHT = Object.freeze([-0.5, -1]);
  var FORM_FLAT_OPTIONS = takes("formFlat", "origin");
  var FORM_PLANE_OPTIONS = takes("formPlane", "origin pitch yaw roll horizon vanish tilt depth span unit axes normal");
  var FORM_ROUND_OPTIONS = takes("formRound", "of box bands light cut tilt frontal depth");
  var FORM_SWEEP_OPTIONS = takes("formSweep", "width closed tension flat bands tilt depth reach");
  var C3 = Object.freeze([0.3, 0.72]);
  var C4 = Object.freeze([0.2, 0.47, 0.76]);
  var C5 = Object.freeze([0.14, 0.34, 0.57, 0.8]);
  var C6 = Object.freeze([0.11, 0.27, 0.45, 0.64, 0.83]);
  var FORM_RELIEF_OPTIONS = takes("formRelief", "shape surface x y round bulge bumps facets tilt grain ledges seed depth unit");
  var FORM_BEVEL_OPTIONS = takes("formBevel", "width profile tilt facets depth base");
  var FORM_HEIGHT_OPTIONS = takes("formHeight", "height gain facets tilt depth");
  var HT = Object.freeze([0.4, 0.75]);
  var FORM_RIDGED_OPTIONS = takes("formRidged", "along:u|v period profile depth tilt jitter seed unit");
  var FACE2 = Object.freeze([-0.55, -0.6, 0, -0.8, 0.55, -0.6, -0.8, -0.15, 0.8, -0.15, 0, 0, -0.45, -0.2, 0.2, 0.4]);
  var FORM_FACET_OPTIONS = takes("formFacet", "cell seed tilt shear unit");
  var FORM_OF_OPTIONS = takes("formOf", "shape short seed light");

  // engine/paint/surface.js
  var ERODE_EDGE_OPTIONS = often(takes("erodeEdge", "under side top scale"));
  var EDGE_STEP_OPTIONS = often(takes("edgeStep", "topRows topSteps underRows underSteps wallCols wallSteps"));
  var DEPTH_FALLOFF_OPTIONS = often(takes("depthFalloff", "near mid steps warp"));
  var RELIEF_Z_OPTIONS = often(takes("reliefZ", "lip lipRows deep deepAt"));
  var CORNER_CHIPS_OPTIONS = takes("cornerChips", "r share");
  var LN = 6;
  var CS = 16;
  var cX = new Int32Array(CS).fill(2147483647);
  var cY = new Int32Array(CS);
  var cSeed = new Int32Array(CS);
  var cK = new Float32Array(CS);
  var cN = new Uint8Array(CS);
  var cMax = new Float32Array(CS);
  var cH = new Int8Array(CS);
  var cT = new Float32Array(CS * LN);
  var cI = new Float32Array(CS * LN);
  var cR = new Float32Array(CS * LN);
  var CAP_COLUMN_OPTIONS = often(takes("capColumn", "scale bald swell maxDepth"));
  var RH = new Float32Array(0);
  var RH2 = new Float32Array(0);
  var RID = new Int16Array(0);
  var RID2 = new Int16Array(0);
  var RELIEF_BUMPS = Object.freeze([[0.02, 3.5], [0.065, 1.2]]);
  var RELIEF_NORMALS_OPTIONS = takes(
    "reliefNormals",
    "seed round bulge bumps grain facets tilt strength smooth mat zMin zMax x0 y0 x1 y1 ox oy unit ledges",
    "",
    { ledges: "every lip shade gaps wobble phase" }
  );
  var SHADE_NORMALS_OPTIONS = takes("shadeNormals", "dir reach tilt ox oy unit");
  var PAINT_KEY_SHADE_OPTIONS = takes("paintKeyShade", "levels x y w h zMin zMax");
  var CAST_KEY_SHADE_OPTIONS = takes("castKeyShade", "dir reach body spread soft levels ox oy unit");
  var SN_TILT = Object.freeze([0.4, 0.75]);
  var SN_ROUND = Object.freeze([0.35, 0.75]);
  var BAND_TILT = Object.freeze([
    Object.freeze([0.75, 0.15, -0.55]),
    Object.freeze([0.8, 0.4, -0.1, -0.6]),
    Object.freeze([0.8, 0.5, 0.2, -0.25, -0.65]),
    Object.freeze([0.82, 0.58, 0.32, 0.08, -0.3, -0.68])
  ]);
  var BAND_CUT = Object.freeze([
    Object.freeze([0.3, 0.72]),
    Object.freeze([0.2, 0.47, 0.76]),
    Object.freeze([0.14, 0.34, 0.57, 0.8]),
    Object.freeze([0.11, 0.27, 0.45, 0.64, 0.83])
  ]);
  var BN_LIGHT2 = Object.freeze([-0.5, -1]);
  var BAND_NORMAL_OPTIONS = often(takes("bandNormal", "light depth steps tilt add"));
  var SHAPE_NORMAL_OPTIONS = often(takes("shapeNormal", "facets tilt bevel w h bands light depth"));
  var SHAPE_NORMALS_OPTIONS = takes("shapeNormals", "facets tilt bevel zMin zMax bands light depth");

  // engine/world/gen.js
  var GEN_CHARS = Object.freeze({ rock: "#", open: ".", ledge: "-", ladder: "H", up: "/", down: "\\", door: "D", spawn: "S", exit: "E" });
  var GEN_LEGEND = Object.freeze({ "/": (
    /** @type {[number, number]} */
    [TILE.SLOPE_R, 1]
  ), "\\": (
    /** @type {[number, number]} */
    [TILE.SLOPE_L, 1]
  ) });
  var GEN_CAVE_OPTIONS = takes("genCave", "w h seed fill steps birth survive keep:join|largest view:top|side rim room climb ladders tries legend", "", { legend: "down up rock open ledge ladder door spawn exit" });
  var GEN_ROOMS_OPTIONS = takes("genRooms", "w h seed view:top|side rooms size tall loops hall furnish tries legend", "", { legend: "down up rock open ledge ladder door spawn exit" });
  var WFC_OPTIONS = takes("wfc", "sample w h n seed tries back pin flip edges legend");
  var DT = 1 / 60;
  var PROVE_GRID_OPTIONS = takes("proveGrid", "from to body map avoid tries");
  var PROVE_FLOOR_OPTIONS = takes("proveFloor", "from to body avoid");
  var GEN_PROVEN_OPTIONS = takes("genProven", "seed tries legend traps");
  var GRID_STAGE_OPTIONS = takes("gridStage", "ramp body pattern form edge deep soft ragged back wood ledge ladder behind cap hang view:top|side face rise tops layer name seed", "", { cap: "ramp amount" });

  // engine/paint/plate.js
  init_scale();
  init_options();
  var POLY_XS = new Float64Array(256);
  function checkTones(d, tones) {
    let max = 0, used1 = false;
    for (let i = 0; i < d.length; i++) {
      const v = d[i];
      if (v > max) max = v;
      if (v === 1) used1 = true;
    }
    if (max === 0) return "";
    const n = tones.length;
    if (max > n) return `the plate uses tone ${max} but the list has ${n} colour(s): tone k paints tones[k − 1], so tones ${n + 1}…${max} paint black. Give one colour per tone, darkest first as you indexed them.`;
    if (used1 && n > max && !tones[0]) return `tone 1 paints tones[0], which is ${tones[0] === 0 ? "black (0)" : String(tones[0])}, and the list has ${n} entries for tones 1…${max}. Tone k paints tones[k − 1]; index 0 of the PLATE is empty, not of the list: drop the placeholder at tones[0].`;
    return "";
  }
  var FLUSH_OPTIONS = takes("plate.flush", "x y despeckle");
  var Plate = class {
    /** @param {number} w @param {number} h */
    constructor(w, h) {
      this.w = w | 0;
      this.h = h | 0;
      this.d = new Uint8Array(this.w * this.h);
    }
    /** @param {number} v */
    fill(v) {
      this.d.fill(v);
      return this;
    }
    /** @param {number} x @param {number} y */
    get(x, y) {
      return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0;
    }
    /** @param {number} x @param {number} y @param {number} v */
    put(x, y, v) {
      x = Math.round(x);
      y = Math.round(y);
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = v;
    }
    /** inclusive horizontal run @param {number} x0 @param {number} x1 @param {number} y @param {number} v */
    hspan(x0, x1, y, v) {
      y = Math.round(y);
      if (y < 0 || y >= this.h) return;
      x0 = Math.max(0, Math.round(x0));
      x1 = Math.min(this.w - 1, Math.round(x1));
      if (x1 >= x0) this.d.fill(v, y * this.w + x0, y * this.w + x1 + 1);
    }
    /** like hspan, only where the plate already holds something (recolour) */
    tspan(x0, x1, y, v) {
      y = Math.round(y);
      if (y < 0 || y >= this.h) return;
      x0 = Math.max(0, Math.round(x0));
      x1 = Math.min(this.w - 1, Math.round(x1));
      for (let i = y * this.w + x0, e = y * this.w + x1; i <= e; i++) if (this.d[i]) this.d[i] = v;
    }
    /** vertical run from y0 to y1 inclusive */
    vspan(x, y0, y1, v) {
      for (let y = Math.max(0, Math.round(y0)); y <= Math.min(this.h - 1, Math.round(y1)); y++) this.put(x, y, v);
    }
    /** filled ellipse; tintOnly recolours existing px only */
    ellipse(cx, cy, rx, ry, v, tintOnly = false) {
      if (rx <= 0 || ry <= 0) return;
      for (let y = Math.max(0, Math.ceil(cy - ry)); y <= Math.min(this.h - 1, Math.floor(cy + ry)); y++) {
        const q = (y - cy) / ry, dx = rx * Math.sqrt(Math.max(0, 1 - q * q));
        if (tintOnly) this.tspan(cx - dx, cx + dx, y, v);
        else this.hspan(cx - dx, cx + dx, y, v);
      }
    }
    disc(cx, cy, r, v) {
      this.ellipse(cx, cy, r, r, v);
    }
    /**
     * Filled ellipse rotated by `angle` radians, inverse-mapped (no hole lattice); tintOnly recolours existing px only.
     * @param {number} cx @param {number} cy @param {number} rx @param {number} ry @param {number} angle @param {number} v
     * @param {boolean} [tintOnly]
     */
    ellipseRot(cx, cy, rx, ry, angle, v, tintOnly = false) {
      if (rx <= 0 || ry <= 0) return;
      const c = Math.cos(angle), s = Math.sin(angle);
      const ex = Math.sqrt(rx * rx * c * c + ry * ry * s * s), ey = Math.sqrt(rx * rx * s * s + ry * ry * c * c);
      for (let y = Math.max(0, Math.floor(cy - ey)); y <= Math.min(this.h - 1, Math.ceil(cy + ey)); y++) {
        for (let x = Math.max(0, Math.floor(cx - ex)); x <= Math.min(this.w - 1, Math.ceil(cx + ex)); x++) {
          const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (-dx * s + dy * c) / ry;
          if (u * u + w * w > 1) continue;
          const i = y * this.w + x;
          if (!tintOnly || this.d[i]) this.d[i] = v;
        }
      }
    }
    /**
     * Filled polygon from flat points [x0, y0, x1, y1, …] (even-odd, px centres on integer coordinates like the rest of
     * the plate). Any simple polygon; rotate a shape by rotating its points (inverse-mapped fill, no holes).
     * @param {ArrayLike<number>} pts @param {number} v @param {number} [n] point count
     */
    poly(pts, v, n = pts.length >> 1) {
      if (n < 3) return;
      let minY = Infinity, maxY = -Infinity;
      for (let i = 0; i < n; i++) {
        const y = pts[i * 2 + 1];
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      const xs = POLY_XS;
      for (let y = Math.max(0, Math.ceil(minY)); y <= Math.min(this.h - 1, Math.floor(maxY)); y++) {
        let m = 0;
        for (let i = 0, j = n - 1; i < n && m < xs.length; j = i++) {
          const ay = pts[i * 2 + 1], by = pts[j * 2 + 1];
          if (ay <= y && by > y || by <= y && ay > y) xs[m++] = pts[i * 2] + (y - ay) / (by - ay) * (pts[j * 2] - pts[i * 2]);
        }
        for (let a = 1; a < m; a++) {
          const t = xs[a];
          let b = a - 1;
          while (b >= 0 && xs[b] > t) {
            xs[b + 1] = xs[b];
            b--;
          }
          xs[b + 1] = t;
        }
        for (let k = 0; k + 1 < m; k += 2) this.hspan(Math.ceil(xs[k]), Math.floor(xs[k + 1]), y, v);
      }
    }
    /** filled axis-aligned rect */
    rect(x, y, w, h, v) {
      for (let j = 0; j < h; j++) this.hspan(x, x + w - 1, y + j, v);
    }
    /**
     * Disc whose far side (along sx, sy) takes a second tone: a FORM with a lit and a shaded half, without a ruled band.
     * @param {number} cx @param {number} cy @param {number} r @param {number} v @param {number} sv shade tone (0 = none)
     * @param {number} sx @param {number} sy shade direction @param {number} cut −1..1 where the shade starts across r
     */
    blob(cx, cy, r, v, sv, sx, sy, cut) {
      const W3 = this.w;
      for (let y = Math.max(0, Math.ceil(cy - r)); y <= Math.min(this.h - 1, Math.floor(cy + r)); y++) {
        const dx = Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)));
        const x0 = Math.max(0, Math.ceil(cx - dx)), x1 = Math.min(W3 - 1, Math.floor(cx + dx));
        for (let x = x0; x <= x1; x++) this.d[y * W3 + x] = sv && (x - cx) * sx + (y - cy) * sy > cut * r ? sv : v;
      }
    }
    /**
     * Thick limb along a polyline (trunk, branch, pipe, tentacle, arch): union of discs, radius rad(t) for t 0..1 along it.
     * @param {Array<[number, number]>} pts @param {(t: number) => number} rad @param {number} v
     */
    limb(pts, rad, v) {
      let total = 0;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        cum.push(total);
      }
      if (total < 1) {
        if (pts.length) this.disc(pts[0][0], pts[0][1], rad(0), v);
        return;
      }
      for (let i = 0; i + 1 < pts.length; i++) {
        const sl = cum[i + 1] - cum[i], n = Math.max(1, Math.ceil(sl));
        for (let k = 0; k <= n; k++) {
          const f = k / n, r = rad((cum[i] + sl * f) / total);
          if (r >= 0.5) this.disc(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, r, v);
        }
      }
    }
    /**
     * Thin polyline 1–3 px. A 1 px line steps through an EDGE, never a corner (every px keeps a 4-neighbour of its tone).
     * @param {Array<[number, number]>} pts @param {number} width @param {number} v
     */
    strip(pts, width, v) {
      for (let i = 0; i + 1 < pts.length; i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        let qx = Math.round(ax), qy = Math.round(ay);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
          if (width <= 1) {
            if (x !== qx && y !== qy) this.put(qx, y, v);
            this.put(x, y, v);
            qx = x;
            qy = y;
          } else if (width <= 2) {
            this.put(x, y, v);
            this.put(x + 1, y, v);
            this.put(x, y + 1, v);
          } else {
            this.hspan(x - 1, x + 1, y, v);
            this.put(x, y - 1, v);
            this.put(x, y + 1, v);
          }
        }
      }
    }
    /** pointed spike hanging from (x, y) — the stalactite / icicle / beard unit; curve = px of sideways lean at the tip */
    spike(x, y, len, baseW, v, curve = 0) {
      for (let j = 0; j < len; j++) {
        const u = j / len, hw = baseW / 2 * Math.pow(1 - u, 0.85), cx = x + curve * u * u;
        this.hspan(cx - hw, cx + hw, Math.round(y + j), v);
      }
    }
    /** pointed spike standing UP from (x, y) (spires, grass blades, crystals, flames) */
    spire(x, y, len, baseW, v, curve = 0) {
      for (let j = 0; j < len; j++) {
        const u = j / len, hw = baseW / 2 * Math.pow(1 - u, 0.85), cx = x + curve * u * u;
        this.hspan(cx - hw, cx + hw, Math.round(y - j), v);
      }
    }
    /**
     * A px that has none of its own tone among its 8 neighbours is a SPECK (noise at this resolution, never a shape):
     * it takes the surrounding tone (or goes, in open air). 1 px diagonal strands keep their diagonal neighbour and stay.
     * flush() runs it first.
     */
    despeckle() {
      const W3 = this.w, H2 = this.h, d = this.d;
      for (let y = 1; y < H2 - 1; y++) {
        for (let x = 1, i = y * W3 + 1; x < W3 - 1; x++, i++) {
          const c = d[i];
          if (!c) continue;
          const l = d[i - 1], r = d[i + 1], u = d[i - W3], n = d[i + W3];
          if (l === c || r === c || u === c || n === c) continue;
          if (d[i - W3 - 1] === c || d[i - W3 + 1] === c || d[i + W3 - 1] === c || d[i + W3 + 1] === c) continue;
          d[i] = l === r || l === u || l === n ? l : r === u || r === n ? r : u;
        }
      }
      return this;
    }
    /**
     * Copy to a PixelBuf with its current brush: tone k → tones[k − 1] (index 0 = empty, so tones[0] is the colour of
     * TONE 1 — never put a placeholder for "empty" at tones[0]). Despeckles first (despeckle = false to skip).
     * Warns when the plate uses a tone the list does not have (those px would paint black), or when tone 1 would paint a
     * black / empty tones[0] while the list is longer than the tones used — a list written as if tone k read tones[k].
     * @param {import('../gfx/pixelbuf.js').PixelBuf} pb @param {ArrayLike<number>} tones
     * @param {{ x?: number, y?: number, despeckle?: boolean }} [o] offset of the plate in the buffer
     */
    flush(pb, tones, o = {}) {
      FLUSH_OPTIONS(o);
      if (o.despeckle !== false) this.despeckle();
      const W3 = this.w, d = this.d, ox = o.x ?? 0, oy = o.y ?? 0;
      const why = checkTones(d, tones);
      if (why) console.warn(`[plate] flush: ${why}`);
      for (let y = 0; y < this.h; y++) for (let x = 0, i = y * W3; x < W3; x++, i++) if (d[i]) pb.put(x + ox, y + oy, tones[d[i] - 1]);
    }
    /** Top-most filled row of column x within [y0, y1], or −1. */
    topAt(x, y0 = 0, y1 = this.h - 1) {
      if (x < 0 || x >= this.w) return -1;
      for (let y = Math.max(0, y0); y <= Math.min(this.h - 1, y1); y++) if (this.d[y * this.w + x]) return y;
      return -1;
    }
  };
  var OPENING_OPTIONS = takes("carveOpening", "x w top bottom lean flare lobes seed v");
  var BEARDS_OPTIONS = takes("beards", "density max min scale from x0 x1 y0 y1 unit");
  var PLATE_TEXTURE_OPTIONS = takes("plateTexture", "amount fx fy gate x0 y0 x1 y1 unit");
  var FORM_A = new Uint16Array(0);
  var FORM_B = new Uint16Array(0);
  var FORM_L = new Int32Array(0);
  var FORM_W = new Float32Array(0);
  var FORM_SHADE_OPTIONS = takes("formShade", "x0 y0 x1 y1 strand rim rimW deepAt foot");

  // engine/paint/backdrop.js
  init_scale();
  init_options();
  var PLANE_TONES_OPTIONS = takes("planeTones", "strength minDL from to");
  var CRESTS = Object.freeze({
    rolling: Object.freeze({ every: 150, up: 0.34, down: 0.42, flat: 10, round: 26, rough: 0.02, low: 0.27 }),
    downs: Object.freeze({ every: 270, up: 0.13, down: 0.17, flat: 70, round: 34, rough: 0.015, low: 0.36 }),
    alps: Object.freeze({ every: 64, up: 1.15, down: 1.5, flat: 0, round: 0, rough: 0.13, low: 0.28 }),
    scarps: Object.freeze({ every: 118, up: 0.36, down: 2.8, flat: 8, round: 1, rough: 0.05, low: 0.24 }),
    mesas: Object.freeze({ every: 190, up: 2.4, down: 3, flat: 84, round: 0, step: 0.45, rough: 0.02, low: 0.27 }),
    towers: Object.freeze({ every: 46, up: 3.4, down: 4.2, flat: 15, round: 5, rough: 0.05, low: 0.27 }),
    dunes: Object.freeze({ every: 128, up: 0.27, down: 0.6, flat: 0, round: 3, rough: 0, low: 0.25 }),
    domes: Object.freeze({ every: 96, up: 1.5, down: 1.7, flat: 18, round: 22, rough: 0.02, low: 0.27 })
  });
  var RIDGELINE_OPTIONS = takes("ridgeline", "base amp tone seed crest freq ridge slope lit dark litW lightX x0 x1 detail period unit");
  var SKYLINE_OPTIONS = takes("skyline", "base tone seed minW maxW minH maxH gap setback roof spire edge x0 x1 detail even unit");
  var CROWN_BAND_OPTIONS = takes("crownBand", "edge depth tones seed up size gaps x0 x1 lightX unit");
  var COLUMN_OPTIONS = takes("column", "x w top bottom tone seed seam drum base capital broken lean");

  // engine/paint/dither.js
  init_options();
  var BAYER42 = Object.freeze([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  var BAYER8 = (() => {
    const m2 = [0, 2, 3, 1], out4 = new Float32Array(64);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) out4[y * 8 + x] = (4 * BAYER42[(y & 3) * 4 + (x & 3)] + m2[(y >> 2) * 2 + (x >> 2)] + 0.5) / 64;
    return out4;
  })();
  function ditherThreshold(x, y, kind = "bayer4") {
    if (kind === "ign") {
      const v = 52.9829189 * ((0.06711056 * x + 583715e-8 * y) % 1);
      return (((v - Math.floor(v)) * 255 | 0) + 0.5) / 256;
    }
    if (kind === "bayer8") return BAYER8[(y & 7) * 8 + (x & 7)];
    return (BAYER42[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  var DITHER_PICK_OPTIONS = often(takes("ditherPick", "at width kind:bayer4|bayer8|ign"));
  var DITHER_STEP_OPTIONS = often(takes("ditherStep", "width kind:bayer4|bayer8|ign"));
  function ditherStep(x, y, v, o = {}) {
    DITHER_STEP_OPTIONS(o);
    const i = Math.floor(v), f = v - i, w = o.width ?? 0.3;
    if (w <= 0) return f < 0.5 ? i : i + 1;
    const u = (f - 0.5) / w + 0.5;
    if (u <= 0) return i;
    if (u >= 1) return i + 1;
    return u > ditherThreshold(x, y, o.kind) ? i + 1 : i;
  }
  var DITHER_BANDS_OPTIONS = takes("ditherBands", "seam horizontal kind:bayer4|bayer8|ign");

  // engine/paint/emissive.js
  init_scale();
  init_options();
  init_batch();
  var WINDOW_GRID_OPTIONS = takes("windowGrid", "colors dark seed pw ph gx gy margin lit dim emis emisGI mullion even unit");
  var GLOW_SIGN_OPTIONS = takes("glowSign", "face ink frame emis inkEmis emisGI pitch seed dead unit");
  var EMBERS_OPTIONS = takes("embers", "colors count seed mask emis plus");

  // engine/paint/shape.js
  init_scale();
  init_options();
  var BLADE_FAN_OPTIONS = takes("bladeFan", "n len width spread dir droop ramp body lightX midline seed unit");
  var SCALLOP_LINE_OPTIONS = takes("scallopLine", "base tone seed amp rMin rMax gap lit litW lightX x0 x1 unit");
  var MARK_MASS_OPTIONS = takes("markMass", "x y w h ramp body gapStep mark minDist density seed cell unit");
  var BLOCK_BREAK_OPTIONS = often(takes("blockBreak", "cell coverage seed bond scale jitter"));

  // engine/paint/air.js
  init_scale();
  init_air();
  init_options();
  var SC = (pb, o) => scaleOf(o && o.unit !== void 0 && o.unit !== null ? o.unit : pb);
  var lightness = (c) => {
    const l = hexToLinear2(c);
    return Math.cbrt(0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]);
  };
  function glowDir(tones, toward2 = "bright") {
    if (toward2 === "end") return 1;
    if (toward2 === "start") return -1;
    const n = tones.length;
    if (n < 2) return 1;
    const endBrighter = lightness(tones[n - 1]) >= lightness(tones[0]);
    return (toward2 === "dark" ? !endBrighter : endBrighter) ? 1 : -1;
  }
  var SKY_GRADIENT_OPTIONS = takes("skyGradient", "seam warp warpFreq curve seed glow kind:bayer4|bayer8|ign unit", "", { glow: "x y r ry steps toward:bright|dark|end|start" });
  function skyGradient(pb, x, y, w, h, tones, o = {}) {
    SKY_GRADIENT_OPTIONS(o);
    const n = tones.length;
    if (!n) return;
    const S_ = SC(pb, o);
    const seed = o.seed ?? 1, warp = o.warp ?? S_.px(6), f = o.warpFreq ?? 6e-3 / S_.k, curve = o.curve ?? 1;
    const bandH = h / Math.max(1, n - 1), width = Math.min(1, (o.seam ?? S_.px(5, 2)) / bandH), g = o.glow;
    const gry = g ? g.ry ?? g.r : 1, gst = g ? (g.steps ?? 2) * glowDir(tones, g.toward) : 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = x + i, Y = y + j;
      const wy = j + warp * (valueNoise(X * f, 0.5, seed) * 2 - 1 + 0.5 * (valueNoise(X * f * 2.7, Y * 4e-3 + 3, seed + 1) * 2 - 1));
      let v = Math.pow(Math.min(1, Math.max(0, wy / Math.max(1, h - 1))), curve) * (n - 1);
      if (g) {
        const dx = (X - g.x) / g.r, dy = (Y - g.y) / gry, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 1) v = Math.max(0, Math.min(n - 1, v + gst * (1 - d) * (1 - d)));
      }
      const s = ditherStep(X, Y, v, { width, kind: o.kind });
      pb.put(X, Y, tones[s < 0 ? 0 : s >= n ? n - 1 : s]);
    }
  }
  var STAR_SKIES = Object.freeze({
    few: Object.freeze({ density: 5, empty: 0.4, bright: 0.2, fade: 0.95 }),
    clear: Object.freeze({ density: 13, empty: 0.5, bright: 0.07, fade: 0.7 }),
    deep: Object.freeze({ density: 22, empty: 0.4, bright: 0.04, fade: 0.35 }),
    river: Object.freeze({ density: 24, empty: 0.55, bright: 0.04, fade: 0.3, river: 0.68 })
  });
  var STAR_FIELD_OPTIONS = takes("starField", "sky density bright emis seed mask fade empty clump river unit");
  function starField(pb, x, y, w, h, colors, o = {}) {
    STAR_FIELD_OPTIONS(o);
    const seed = seedOf(o.seed, 3), row = rowOf(o.sky ?? (o.density === void 0 ? null : "clear"), STAR_SKIES, seed, "starField: the sky");
    const q = { ...row, ...o }, dens = (q.density ?? 14) / 1e4, bright2 = q.bright ?? 0.06, fade = q.fade ?? 0.7, river = q.river ?? 0, nc = colors.length, S4 = SC(pb, o);
    const mask = o.mask, many = Math.round(dens * w * h);
    const turn = (0.26 + 0.8 * hash2(seed, 72, 5)) * (hash2(seed, 73, 5) < 0.5 ? -1 : 1), ox = x + w * (0.3 + 0.4 * hash2(seed, 74, 5)), oy = y + h * (0.3 + 0.3 * hash2(seed, 75, 5)), wide = Math.min(w, h) * 0.13;
    const inRiver = (X, Y) => {
      const d = ((X - ox) * Math.sin(turn) - (Y - oy) * Math.cos(turn)) / (wide * (0.6 + 0.9 * valueNoise(X / (wide * 1.7), Y / (wide * 1.7), seed + 76)));
      return Math.exp(-d * d);
    };
    const all = [];
    const add3 = (p, n, weight, s, dim) => {
      const c = [];
      for (let i = 0; i < p.length; i += 2) {
        const X = Math.floor(p[i]), Y = Math.floor(p[i + 1]);
        if (mask && !mask(X, Y)) continue;
        const v = weight(X, Y);
        if (v > 0) c.push([X, Y, Math.log(1e-9 + hash2(X, Y, s)) / v, dim]);
      }
      c.sort((a, b) => b[2] - a[2]);
      all.push(...c.slice(0, n));
    };
    const down = (Y) => 1 - fade * (2 * (Y - y) / Math.max(1, h) - 1), field = { x, y, w, h, seed };
    add3(scatter({ ...field, minDist: 5, clump: q.clump ?? S4.px(60), empty: q.empty ?? 0.5 }), Math.round(many * (1 - river)), (_, Y) => Math.max(0.02, down(Y)), seed + 3, 0);
    if (river > 0) add3(scatter({ ...field, minDist: 3, clump: S4.px(26), empty: 0.35, seed: seed + 77 }), Math.round(many * river), (X, Y) => {
      const v = inRiver(X, Y);
      return v > 0.12 ? v : 0;
    }, seed + 78, 1);
    const order = all.map((_, i) => i).sort((a, b) => all[a][3] - all[b][3] || hash2(all[a][0], all[a][1], seed + 4) - hash2(all[b][0], all[b][1], seed + 4)), apart = S4.px(34) ** 2, half = colors[Math.max(0, nc - 2)];
    const out4 = [], emis0 = pb.emis;
    let left = Math.round(all.length * bright2), clear = Math.round(all.length * 0.24);
    for (const i of order) {
      const [X, Y, , dim] = all[i];
      let far = left > 0 && !dim;
      for (let k = 0; far && k < out4.length; k += 2) far = (out4[k] - X) ** 2 + (out4[k + 1] - Y) ** 2 >= apart;
      if (far) {
        left--;
        pb.brush({ emis: o.emis ?? 90 });
        if (hash2(X, Y, seed + 5) < 0.5) pb.rect(X, Y, 2, 2, colors[nc - 1]);
        else {
          pb.put(X, Y, colors[nc - 1]);
          pb.brush({ emis: 0 });
          pb.put(X - 1, Y, half);
          pb.put(X + 1, Y, half);
          pb.put(X, Y - 1, half);
          pb.put(X, Y + 1, half);
        }
        pb.brush({ emis: emis0 });
        out4.push(X, Y);
      } else if (!dim && clear-- > 0) pb.put(X, Y, half);
      else pb.put(X, Y, colors[Math.floor(hash2(X, Y, seed + 6) * Math.max(1, nc - 2))]);
    }
    return out4;
  }
  var LIGHT_CURTAIN_OPTIONS = takes("lightCurtain", "x0 x1 y len tones seed amp freq dir streak gaps slant emis unit");
  var DISC_PHASES = Object.freeze({ full: 0, gibbous: 0.22, half: 0.5, crescent: 0.72, thin: 0.88 });
  var DISC_FACES = Object.freeze({
    plain: Object.freeze({}),
    seas: Object.freeze({ seas: 0.36 }),
    cratered: Object.freeze({ seas: 0.14, craters: 9 }),
    spotted: Object.freeze({ spots: 5 }),
    banded: Object.freeze({ bands: 6 }),
    ringed: Object.freeze({ bands: 5, ring: Object.freeze([1.35, 2, 0.28]) })
  });
  var DISC_ANY = Object.freeze(["full", "gibbous", "half", "crescent", "thin"]);
  var FACE_ANY = Object.freeze(["seas", "cratered", "plain", "seas", "spotted"]);
  var DISC_BODY_OPTIONS = takes("discBody", "light tilt phase face ash squash spots seed from seam haze hazeTo markings");
  var AIR_GLOW_OPTIONS = takes("airGlow", "color strength disc ry air seed keep unit");

  // engine/paint/water.js
  init_options();
  var REFLECT_BAND_OPTIONS = takes("reflectBand", "x y w h srcY srcX tone gap jitter row run still stretch emis seed keep");
  var TILE_LAYER_OPTIONS = takes("tileLayer", "y");

  // engine/paint/calm.js
  init_scale();
  init_options();
  var SOFT_FIELD_OPTIONS = takes("softField", "from to amp cell seam warp curve seed kind:bayer4|bayer8|ign mask unit");
  var STREAK_FIELD_OPTIONS = takes("streakField", "gap len density persp thick focus runs seed mask unit", "", { focus: "x w boost" });

  // engine/paint/clock.js
  init_period();
  init_options();
  var BAYER43 = Object.freeze([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  var TONE_CLOCK_OPTIONS = takes("createToneClock", "x y sweep dir:left|down|up|right");
  var FLICKER_IN_OPTIONS = often(takes("flickerIn", "low fps"));
  var STAGGER_ON_OPTIONS = often(takes("staggerOn", "dark start jitter flick seed"));
  var SWAY_TABLE_OPTIONS = takes("swayTable", "T amp hz margin hold");

  // engine/paint/frame.js
  init_scale();
  init_options();
  var UNLIT = Object.freeze({ unlit: true });
  var FRAME_ROCK_OPTIONS = takes("frameRock", "x y w h from:left|top|right|bottom n lean tilt chip crease ramp body vary seed unlit");
  var FRAME_MEMBER_OPTIONS = takes("frameMember", "ramp body lip tilt joints bolts vary seed unlit");
  var FRAME_RAIL_OPTIONS = takes("frameRail", "x0 x1 y h ramp body gap post rail mid spacing broken seed unlit unit");
  var FRAME_LEAVES_OPTIONS = takes("frameLeaves", "x y dir reach droop clusters leaf leaves ramp body tilt stem seed unlit unit");

  // engine/paint/tree.js
  init_scale();
  init_options();
  var RING_TILT = Object.freeze([0.45, 0.8]);
  var TREE_TRUNK_OPTIONS = takes("treeTrunk", "x y h w ramp top lean bend flare flareH knees limbs reach body furrow seed surface detail wear props unit");
  var CROWN_MASS_OPTIONS = takes("crownMass", "x y rx ry ramp body clumps gaps droop flat marks seed leafy surface shade lit light props detail unit scatter contrast sink leaf clump");

  // engine/paint/room.js
  init_options();
  var SURF = Object.freeze({ NONE: 0, BACK: 1, FLOOR: 2, CEIL: 3, LEFT: 4, RIGHT: 5 });
  var ROOM_OPTIONS = takes("createRoom", "view back vp focal zBack zNear slant floor ceiling left right backWall");
  var ROOM_FORM_OPTIONS = takes("room.form", "pitch yaw unit");
  var PAINT_ROOM_OPTIONS = takes("paintRoom", "x y w h occ emis dz");
  var SHAFT_FAN_OPTIONS = takes("shaftFan", "along:h|v|diag spread fill");

  // engine/paint/build.js
  init_scale();
  init_options();
  var WALL_OPENINGS_OPTIONS = takes("wallOpenings", "doors windows lit shuttered door window leaf color emis seed unit");
  var BUILD_WALL_OPTIONS = takes("buildWall", "ramp body courses:none|plank|board|block pitch vary side sideOn:left|right skew tilt sideStep face plinth trim seed shadow eave deep keyShade openings surface unit wear detail props turn");
  var BUILD_ROOF_OPTIONS = takes("buildRoof", "x y w h ramp body kind:hip|slope|pitched top ridge flat split side rows:none|plank|shingle pitch tab vary worn tilt sideTilt face eave cap lift seed deep keyShade surface unit angle turn detail props");
  var BUILD_DECK_OPTIONS = takes("buildDeck", "ramp body top pitch fpitch joist vary tilt seed surface unit wear detail props");
  var BUILD_TRUSS_OPTIONS = takes("buildTruss", "ramp body w1 bay pattern posts chord web webStep nodes tilt face");
  var BUILD_HULL_OPTIONS = takes("buildHull", "x y w h ramp body flip bow stern bowRise sternRise sheer strakes wale keel vary tilt seed unit");
  var ZERO2 = Object.freeze([0, 0]);
  var CANVAS_TILT = Object.freeze([0.35, 0.75]);
  var PATCH_SIZE = Object.freeze([0.06, 0.11]);
  var ENV_TILT = Object.freeze([
    Object.freeze([0.75, 0.1, -0.6]),
    Object.freeze([0.8, 0.4, -0.1, -0.6]),
    Object.freeze([0.8, 0.5, 0.15, -0.4, -0.7]),
    Object.freeze([0.82, 0.58, 0.3, 0.05, -0.4, -0.7])
  ]);
  var BUILD_CANVAS_OPTIONS = takes("buildCanvas", "ramp body shape equator neck taper under gores rows top bottom sag scallop scallopW belly bellyY slope seams:x|y pitch irregular vary ramp2 patches patchRamp bands net hem tilt facets seed shade:bands|facets steps seam seamStep seamRamp patchSize ragged crown unit", "", { net: "color every from to" });
  var BEAM_ROWS = (
    /** @type {Record<string, Readonly<Record<string, any>>>} */
    Object.freeze({
      timber: Object.freeze({ ends: "split", edge: 1, wobble: 0.5, grain: 0.55, run: 2.6, cracks: 0.6, wear: 0.3 }),
      sawn: Object.freeze({ ends: "square", edge: 1, wobble: 0, grain: 0.35, run: 4, cracks: 0.15, wear: 0.1 }),
      log: Object.freeze({ ends: "square", edge: 0, wobble: 0.6, round: true, grain: 0.5, run: 2, cracks: 0.5, wear: 0.3 }),
      iron: Object.freeze({ ends: "square", edge: 1, wobble: 0, grain: 0, cracks: 0, flange: 2, studs: 8, wear: 0.35 }),
      stone: Object.freeze({ ends: "square", edge: 1, wobble: 0.4, grain: 0.5, run: 0.55, lane: 0.3, cracks: 0.15, joints: 2.4, wear: 0.4 }),
      pipe: Object.freeze({ ends: "square", edge: 0, wobble: 0, round: true, grain: 0, cracks: 0, joints: 6, wear: 0.15 })
    })
  );
  var BUILD_BEAM_OPTIONS = takes("buildBeam", "ramp of body z occ light seed ends edge wobble round grain run lane cracks joints flange studs wear detail pattern unit");

  // engine/paint/grow.js
  init_scale();
  init_options();
  init_depth();
  init_material();
  init_palette();
  init_batch();

  // engine/paint/mass-light.js
  init_scale();
  var BALL = 0.6;
  var AIR = (1 - BALL) * 2;

  // engine/paint/grow.js
  var TAU6 = Math.PI * 2;
  var D16 = TAU6 / 16;
  var frozen = (o) => {
    for (const v of Object.values(o)) if (v && typeof v === "object") frozen(v);
    return Object.freeze(o);
  };
  var GROW_PRESETS = frozen({
    fern: {
      kind: "lsys",
      axiom: "[A][+A][-A][++A][--A][+++B][---B]",
      rules: { A: ["FFFFFFFFFFFFFFF", "FFFFFFFFFFFFFFFFFF", "FFFFFFFFFFFFF"], B: ["FFFFFFFFFFF", "FFFFFFFFF"] },
      angle: 19,
      iterations: 1,
      len: 2.2,
      pull: -0.055,
      maxWidth: 1,
      leaf: { every: 2, size: [3, 5], shape: "blade", spread: 58, droop: 0, pair: true, taper: 18, lag: 2, open: 8 }
    },
    sprig: { kind: "lsys", axiom: "X", rules: { X: ["F[+X][-X]FX", "F[+X]F[-X]X"], F: "FF" }, angle: 27, iterations: 4, len: 2.2, leaf: { size: [3, 4], every: 4 } },
    weed: { kind: "lsys", axiom: "F", rules: { F: ["F[+F]F[-F]F", "F[+F]F", "F[-F]F"] }, angle: 25, iterations: 3, len: 3, leaf: { shape: "lance", size: [3, 5], every: 5 } }
  });
  var OPTIONS18 = takes("growPlant", "unit preset kind rules leaf flower stems period root seed dir cling envelope kill maxNodes inTurn reach length spray strands pull wander along step influence ragged attractors density angle jitter len iterations axiom maxWidth girth");
  var LEAF_SHAPES = frozen({
    oval: { ratio: 0.62, hw: (s) => Math.sqrt(Math.max(0, 1 - (2 * Math.pow(s, 0.85) - 1) ** 2)) },
    heart: { ratio: 0.95, hw: (s) => s < 0.2 ? 0.7 + 1.5 * s : Math.pow(Math.max(0, 1 - (s - 0.2) / 0.8), 0.75) },
    lobed: { ratio: 0.5, hw: (s) => Math.sin(Math.PI * Math.pow(s, 0.6)), lobes: true },
    lance: { ratio: 0.36, hw: (s) => Math.sin(Math.PI * Math.pow(s, 0.7)) },
    round: { ratio: 0.95, hw: (s) => Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 2)) },
    blade: { ratio: 0.05, min: 1, hw: () => 1 }
  });
  var packN = (nx, ny) => Math.round(nx * 127) + 128 | Math.round(ny * 127) + 128 << 8;
  var FLAT2 = packN(0, 0);
  var LEAF_TILT = Object.freeze([0.42, 0.74]);
  var PLANT_AT = new Float64Array(5);
  var REST = new Int32Array(2);

  // engine/paint/stack.js
  init_options();
  init_pixelbuf();
  init_depth();
  var DEG3 = Math.PI / 180;
  var DIRS = (() => {
    const a = [];
    for (let z = -1; z <= 1; z++) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      if (!x && !y && !z) continue;
      const l = Math.sqrt(x * x + y * y + z * z);
      a.push(x / l, y / l, z / l);
    }
    return Float64Array.from(a);
  })();
  var OPTIONS19 = takes("bakeStack", "w d h at height tone ramp steps pitch pivot round emis z occ mat");

  // engine/paint/trees.js
  init_scale();
  init_options();
  var frozen2 = (t) => {
    for (const r of Object.values(t)) {
      for (const v of Object.values(r)) if (typeof v === "object") Object.freeze(v);
      Object.freeze(r);
    }
    return Object.freeze(t);
  };
  var TREE_KINDS = frozen2({
    spruce: { thick: 0.035, bare: 0.04, lean: 0.02, boughs: { tiers: 15, wide: 0.19, taper: 0.9, droop: 26, curl: 0.45, deep: 1.25, ragged: 0.8, miss: 0.04 } },
    fir: { thick: 0.045, bare: 0.09, lean: 0.01, boughs: { tiers: 10, wide: 0.21, taper: 1.05, droop: 4, curl: 0.5, deep: 0.85, ragged: 0.35, miss: 0 } },
    larch: { thick: 0.03, bare: 0.12, lean: 0.05, boughs: { tiers: 13, wide: 0.2, taper: 0.75, droop: 12, curl: 0.6, deep: 0.5, ragged: 0.9, miss: 0.2 } },
    pine: { thick: 0.04, bare: 0.42, lean: 0.1, bow: 0.06, forks: 6, masses: { n: 8, wide: 0.26, high: 0.3, flat: 0.86, gaps: 0.24, leaf: 2, loose: 1 } },
    juniper: { thick: 0.03, bare: 0.05, lean: 0.03, masses: { n: 3, wide: 0.085, high: 0.5, flat: 0, gaps: 0.02, leaf: 1, loose: 0.1 } },
    poplar: { thick: 0.035, bare: 0.12, lean: 0.03, forks: 3, masses: { n: 6, wide: 0.13, high: 0.44, flat: 0, gaps: 0.16, leaf: 2, loose: 0.35 } },
    oak: { thick: 0.095, bare: 0.24, lean: 0.05, bow: 0.04, forks: 5, masses: { n: 8, wide: 0.5, high: 0.34, flat: 0.2, gaps: 0.2, leaf: 2, loose: 0.45 } },
    birch: { thick: 0.028, bare: 0.3, lean: 0.07, bow: 0.05, forks: 5, masses: { n: 8, wide: 0.22, high: 0.36, flat: 0, gaps: 0.5, leaf: 2, loose: 0.6, hang: 0.08 } },
    willow: { thick: 0.08, bare: 0.3, lean: 0.08, bow: 0.05, forks: 5, masses: { n: 6, wide: 0.44, high: 0.26, flat: 0.15, gaps: 0.25, leaf: 2, loose: 0.4, hang: 0.42 } },
    umbrella: { thick: 0.045, bare: 0.62, lean: 0.12, bow: 0.05, forks: 6, masses: { n: 6, wide: 0.42, high: 0.09, flat: 0.8, gaps: 0.12, leaf: 2, loose: 0.6 } },
    palm: { thick: 0.03, bare: 0.86, lean: 0.2, bow: 0.12, fronds: { n: 11, long: 0.36, droop: 0.9 } },
    snag: { thick: 0.06, bare: 0.3, lean: 0.12, bow: 0.05, forks: 6, twigs: 3 }
  });
  var TREE_STANDS = Object.freeze({
    north: Object.freeze(["spruce", "spruce", "spruce", "fir", "larch", "snag"]),
    slope: Object.freeze(["fir", "fir", "pine", "larch"]),
    heath: Object.freeze(["pine", "pine", "birch", "birch", "snag"]),
    park: Object.freeze(["oak", "oak", "birch", "poplar"]),
    river: Object.freeze(["willow", "poplar", "poplar", "birch"]),
    south: Object.freeze(["juniper", "juniper", "umbrella", "oak"]),
    coast: Object.freeze(["palm", "palm", "umbrella"])
  });
  var RING3 = Object.freeze([0.45, 0.8]);
  var PAINT_TREE_OPTIONS = takes("paintTree", "x y h ramp bark kind stand seed snow snowy light body detail lean unit");
  var COOL = Object.freeze(["north", "slope", "heath", "park", "river"]);
  var PAINT_WOOD_OPTIONS = takes("paintWood", "ramp h x y w places stand kind minDist empty density even sizes max bark seed snow snowy light body detail unit lean");

  // engine/paint/close.js
  init_scale();
  init_options();
  var CLOSE_WAYS = Object.freeze({
    side: Object.freeze({ from: "side", deep: 0.2, long: 1, lean: 0.35, rough: 5, cell: 26 }),
    over: Object.freeze({ from: "top", deep: 0.24, long: 0.62, lean: 0.8, rough: 6, cell: 15 }),
    foot: Object.freeze({ from: "foot", deep: 0.2, long: 0.74, lean: 1, rough: 3, cell: 22 }),
    lead: Object.freeze({ from: "corner", deep: 0.3, narrow: 0.07 }),
    veil: Object.freeze({ from: "foot", deep: 0.15, long: 1, lean: 0.45, lobes: 1, cell: 44, holes: 0.3 }),
    cast: Object.freeze({ from: "foot", deep: 0.46, long: 0.7, lean: 0.4, bars: 5 })
  });
  var CLOSE_SHAPE_OPTIONS = takes("closeShape", "w h x y on:left|right size to seed unit");

  // engine/paint/hues.js
  init_options();
  init_palette();
  var HUE_PAIRS = Object.freeze({
    "lime-rose": Object.freeze({ a: 128, b: 8, c: 62, light: 100, chroma: [0.08, 0.09, 0.05] }),
    "yellow-magenta": Object.freeze({ a: 96, b: 332, c: 25, light: 85, chroma: [0.08, 0.08, 0.05] }),
    "mint-red": Object.freeze({ a: 172, b: 33, c: 105, light: 150, chroma: [0.07, 0.1, 0.04] }),
    "violet-yellow": Object.freeze({ a: 308, b: 116, c: 30, light: 340, chroma: [0.08, 0.07, 0.04] }),
    "yellow-violet": Object.freeze({ a: 107, b: 300, c: 345, light: 105, chroma: [0.12, 0.09, 0.05] }),
    "rose-green": Object.freeze({ a: 14, b: 158, c: 295, light: 35, chroma: [0.1, 0.06, 0.05] }),
    "ochre-mint": Object.freeze({ a: 80, b: 165, c: 125, light: 95, chroma: [0.05, 0.07, 0.04] }),
    "grey-red": Object.freeze({ a: 70, b: 18, c: 350, light: 60, chroma: [0.018, 0.13, 0.03] }),
    "cyan-lime": Object.freeze({ a: 200, b: 128, c: 165, light: 118, chroma: [0.07, 0.12, 0.05] }),
    "orange-green": Object.freeze({ a: 48, b: 145, c: 95, light: 70, chroma: [0.08, 0.07, 0.05] }),
    "indigo-rose": Object.freeze({ a: 282, b: 352, c: 318, light: 5, chroma: [0.1, 0.12, 0.06] }),
    "blue-ochre": Object.freeze({ a: 250, b: 84, c: 150, light: 90, chroma: [0.03, 0.12, 0.03] }),
    "rose-lime": Object.freeze({ a: 2, b: 140, c: 55, light: 75, chroma: [0.1, 0.04, 0.04] }),
    "sky-ochre": Object.freeze({ a: 228, b: 82, c: 140, light: 100, chroma: [0.07, 0.08, 0.04] }),
    "magenta-ochre": Object.freeze({ a: 322, b: 78, c: 15, light: 65, chroma: [0.06, 0.1, 0.05] }),
    "orange-blue": Object.freeze({ a: 55, b: 255, c: 300, light: 65, chroma: [0.11, 0.08, 0.05] })
  });
  var HUE_KEYS = Object.freeze({
    high: Object.freeze({ ramp: [0.36, 0.7, 0.95], sky: [0.76, 0.95], fill: [0.62, 0.78], sun: 0.85 }),
    mid: Object.freeze({ ramp: [0.2, 0.55, 0.88], sky: [0.48, 0.82], fill: [0.42, 0.56], sun: 1 }),
    low: Object.freeze({ ramp: [0.12, 0.38, 0.74], sky: [0.17, 0.42], fill: [0.26, 0.34], sun: 0.7 })
  });
  var OPTIONS20 = takes("hueScheme", "key:high|low|mid steps chroma");
  var PAIR_OPTIONS = takes("hueScheme: the pair", "a b c accent light chroma");

  // engine/paint/slant.js
  init_options();
  init_depth();
  var D2R2 = Math.PI / 180;
  var OPTIONS21 = takes("createSlantView", "turn slant snap scale a b x y z");
  var BUILD_OPTIONS = takes("slant.build", "materials at h turn edge");

  // engine/paint/ink.js
  init_scale();
  init_options();
  var UNLIT2 = Object.freeze({ unlit: true });
  var INK_ROPE_OPTIONS = takes("inkRope", "inks emis seed sag turn light fray unlit");
  var INK_COIL_OPTIONS = takes("inkCoil", "inks emis seed turns round light lay unlit unit");
  var INK_POST_OPTIONS = takes("inkPost", "inks emis seed cap over bands rope light taper unlit unit");
  var INK_CHAIN_OPTIONS = takes("inkChain", "inks emis link width sag light unlit unit");
  var INK_LEAVES_OPTIONS = takes("inkLeaves", "inks emis seed x y rx ry leaf count root light lit unlit unit");
  var INK_FORM_OPTIONS = takes("inkForm", "inks emis seed light inset width dash gap glint zMin zMax any unlit unit");

  // engine/paint/rimbake.js
  init_scale();
  init_options();
  var EDGE_TOWARD_LIGHT_OPTIONS = takes("edgeTowardLight", "dir reach gap edge zMin zMax x y w h out");
  var EDGE_FACING_LIGHT_OPTIONS = takes("edgeFacingLight", "dir width flank minThick gap edge zMin zMax x y w h out unit");
  var BAKE_RIM_OPTIONS = takes("bakeRim", "dir color width flank steps amount flankAmount mode:both|albedo|emissive emis flankEmis normal plane minThick gap edge zMin zMax x y w h ragged seed keepEmissive only");
  var BAKE_LIGHT_STATS_OPTIONS = takes("bakeLightStats", "darkAt zMin zMax");
  var OCC_DX = Int8Array.of(1, -1, 0, 0, 1, 1, -1, -1);
  var OCC_DY = Int8Array.of(0, 0, 1, -1, 1, -1, 1, -1);
  var BAKE_OCCLUSION_OPTIONS = takes("bakeOcclusion", "reach gap contact crevice levels from ox oy thin relief floor x y w h zMin zMax unit");
  var BAKE_CAST_OPTIONS = takes("bakeCast", "dir length perByte gap spread soft levels strength to:ao|shade|tone tone from ox oy sweep x y w h zMin zMax unit");

  // engine/paint/letters.js
  init_options();

  // engine/paint/letter-ink.js
  var D2R3 = Math.PI / 180;

  // engine/paint/letter-forms.js
  var RING4 = "M .5 0 180 v 0 .5 h .5 1 v 1 .5 h .5 0 Z";
  var S = "M .97 .2 -100 .48 h .5 0 v 0 .27 a .5 .5 24 * 1 v 1 .73 h .5 1 a .03 .8 -80 .52";
  var V = [[0.5, 0, 1]];
  var LETTER_FORMS = {
    A: { w: 0.9, s: 2, d: ["M .5 0 L 0 1", "M .5 0 L 1 1", "t M .16 .68 L .84 .68"], gap: [[0.5, 0, 1]] },
    B: { w: 0.76, s: 2, d: ["M 0 0 L 0 1", "M 0 0 L .42 0 v .93 .24 h .42 .48 L 0 .48", "M 0 .48 L .46 .48 v 1 .74 h .46 1 L 0 1"], gap: [[0.42, 0, 1]] },
    C: { w: 0.8, s: 2, d: ["M 1 .23 -98 h .52 0 v 0 .5 h .52 1 a 1 .77 -82"], gap: V },
    D: { w: 0.82, s: 2, d: ["M 0 0 L 0 1", "M 0 0 L .38 0 v 1 .5 h .38 1 L 0 1"], gap: [[0.42, 0, 1]] },
    E: { w: 0.66, s: 1, d: ["M 0 0 L 0 1", "M 0 0 L 1 0", "M 0 .48 L .88 .48", "M 0 1 L 1 1"] },
    F: { w: 0.62, s: 1, d: ["M 0 0 L 0 1", "M 0 0 L 1 0", "M 0 .5 L .86 .5"] },
    G: { w: 0.85, s: 2, d: ["M .98 .22 -100 .5 h .52 0 v 0 .5 h .52 1 v 1 .74 L 1 .56", "M .56 .56 L 1 .56"], gap: V },
    H: { w: 0.84, s: 2, d: ["M 0 0 L 0 1", "M 1 0 L 1 1", "M 0 .48 L 1 .48"] },
    I: { w: 0.16, s: 1, d: ["M .5 0 L .5 1"] },
    J: { w: 0.58, s: 1.7, d: ["M 1 0 L 1 .66 h .46 1 a 0 .74 -88"] },
    K: { w: 0.84, s: 2, d: ["M 0 0 L 0 1", ">0 t M 1 0 L -.15 .72", "k M .328 .421 L 1 1"] },
    L: { w: 0.62, s: 1, d: ["M 0 0 L 0 1 L 1 1"] },
    M: { w: 1.04, s: 2.7, d: ["t M 0 0 L 0 1", "k M 0 0 L .5 .78", "t M 1 0 L .5 .78", "M 1 0 L 1 1"] },
    N: { w: 0.85, s: 2.3, d: ["t M 0 0 L 0 1", "k M 0 0 L 1 1", "t M 1 0 L 1 1"] },
    O: { w: 0.88, s: 2, d: [RING4], gap: V },
    P: { w: 0.74, s: 2, d: ["M 0 0 L 0 1", "M 0 0 L .42 0 v 1 .28 h .42 .56 L 0 .56"], gap: [[0.44, 0, 0.6]] },
    Q: { w: 0.88, s: 2, d: [RING4, "k M .58 .7 L 1.02 1.1"], gap: V },
    R: { w: 0.8, s: 2, d: ["M 0 0 L 0 1", "M 0 0 L .42 0 v .95 .27 h .42 .54 L 0 .54", "k M .42 .54 L 1 1"], gap: [[0.44, 0, 0.58]] },
    S: { w: 0.72, s: 2, d: [S], gap: V },
    T: { w: 0.76, s: 1, d: ["M 0 0 L 1 0", "M .5 0 L .5 1"] },
    U: { w: 0.83, s: 2, d: ["M 0 0 L 0 .6 h .5 1 v 1 .6 L 1 0"], gap: [[0.5, 0.7, 1]] },
    V: { w: 0.88, s: 2, d: ["M 0 0 L .5 1", "M 1 0 L .5 1"] },
    W: { w: 1.28, s: 3.2, d: ["M 0 0 L .27 1", "M .5 0 L .27 1", "M .5 0 L .73 1", "M 1 0 L .73 1"] },
    X: { w: 0.86, s: 2, d: ["M 0 0 L 1 1", "M 1 0 L 0 1"] },
    Y: { w: 0.86, s: 2, d: ["<.5 M 0 0 L .62 .72", ">.5 M 1 0 L .38 .72", "M .5 .5 L .5 1"] },
    Z: { w: 0.74, s: 1, d: ["M 0 0 L 1 0", "k M 1 0 L 0 1", "M 0 1 L 1 1"] },
    a: { zone: "x", w: 0.6, s: 2, d: ["M .06 .2 -80 .44 h .5 0 v 1 .36 L 1 1", "M 1 .44 L .46 .44 v 0 .72 h .44 1 v 1 .68"] },
    b: { zone: "x", w: 0.66, s: 2, d: ["M 0 -1 L 0 1", "M 0 .5 -90 h .52 0 v 1 .5 h .52 1 v 0 .5"], gap: V },
    c: { zone: "x", w: 0.6, s: 2, d: ["M 1 .27 -100 h .52 0 v 0 .5 h .52 1 a 1 .73 -80"] },
    d: { zone: "x", w: 0.66, s: 2, d: ["M 1 .5 -90 h .48 0 v 0 .5 h .48 1 v 1 .5", "M 1 -1 L 1 1"], gap: V },
    e: { zone: "x", w: 0.64, s: 2, d: ["t M 0 .5 L 1 .5", "M 1 .5 -90 h .5 0 v 0 .5 h .52 1 a .97 .8 -80 .5"], gap: V },
    f: { zone: "x", w: 0.44, s: 1, d: ["^ M 1 -1 L .74 -1 v .28 -.5 L .28 1", "M 0 0 L 1 0"] },
    g: { zone: "x", w: 0.66, s: 2, d: ["M 1 .5 -90 h .48 0 v 0 .5 h .48 1 v 1 .5", "M 1 0 L 1 1.36 h .48 2 a .02 1.72 -90 1"], gap: [[0.5, 0, 1]] },
    h: { zone: "x", w: 0.64, s: 2, d: ["M 0 -1 L 0 1", "M 0 .5 -90 * 0 h .54 0 v 1 .44 L 1 1"] },
    i: { zone: "x", w: 0.16, s: 1, d: ["M .5 0 L .5 1", ". .5 -.62"] },
    j: { zone: "x", w: 0.34, s: 1, d: ["M 1 0 L 1 1.4 h .1 2 L 0 2", ". 1 -.62"] },
    k: { zone: "x", w: 0.64, s: 2, d: ["M 0 -1 L 0 1", ">0 t M .96 0 L -.2 .78", "k M .31 .437 L 1 1"] },
    l: { zone: "x", w: 0.16, s: 1, d: ["M .5 -1 L .5 1"] },
    m: { zone: "x", w: 1, s: 3, d: ["M 0 0 L 0 1", "M 0 .5 -90 * 0 h .27 0 v .5 .44 L .5 1", "M .5 .5 -90 * 0 h .77 0 v 1 .44 L 1 1"] },
    n: { zone: "x", w: 0.64, s: 2, d: ["M 0 0 L 0 1", "M 0 .5 -90 * 0 h .54 0 v 1 .44 L 1 1"] },
    o: { zone: "x", w: 0.66, s: 2, d: [RING4], gap: V },
    p: { zone: "x", w: 0.66, s: 2, d: ["M 0 0 L 0 2", "M 0 .5 -90 h .52 0 v 1 .5 h .52 1 v 0 .5"], gap: [[0.5, 0, 1]] },
    q: { zone: "x", w: 0.66, s: 2, d: ["M 1 .5 -90 h .48 0 v 0 .5 h .48 1 v 1 .5", "M 1 0 L 1 2"], gap: [[0.5, 0, 1]] },
    r: { zone: "x", w: 0.42, s: 1, d: ["M 0 0 L 0 1", "M 0 .5 -90 * 0 h .8 0 L 1 0"] },
    s: { zone: "x", w: 0.56, s: 2, d: ["M .97 .22 -100 .48 h .5 0 v 0 .28 a .5 .5 22 * 1 v 1 .72 h .5 1 a .03 .78 -80 .52"] },
    t: { zone: "x", w: 0.42, s: 1, d: ["M .3 -.76 L .3 .6 h .8 1 L 1 1", "M 0 0 L 1 0"] },
    u: { zone: "x", w: 0.64, s: 2, d: ["M 0 0 L 0 .56 h .46 1 v 1 .5 * 0", "M 1 0 L 1 1"] },
    v: { zone: "x", w: 0.64, s: 2, d: ["M 0 0 L .5 1", "M 1 0 L .5 1"] },
    w: { zone: "x", w: 0.96, s: 3.2, d: ["M 0 0 L .27 1", "M .5 0 L .27 1", "M .5 0 L .73 1", "M 1 0 L .73 1"] },
    x: { zone: "x", w: 0.64, s: 2, d: ["M 0 0 L 1 1", "M 1 0 L 0 1"] },
    y: { zone: "x", w: 0.66, s: 2, d: ["M 0 0 L .497 .786", "M 1 0 L .12 2"] },
    z: { zone: "x", w: 0.56, s: 1, d: ["M 0 0 L 1 0", "k M 1 0 L 0 1", "M 0 1 L 1 1"] },
    0: { w: 0.72, s: 2, d: [RING4], gap: V },
    1: { w: 0.42, s: 1, d: ["_ M .7 0 L 0 .27", "^ M .7 0 L .7 1"] },
    2: { w: 0.68, s: 2, d: ["M .02 .27 -88 h .5 0 v 1 .28 s .72 .58 L 0 1 L 1 1"] },
    3: { w: 0.68, s: 2, d: ["M .03 .19 -80 .48 h .48 0 v .94 .25 h .46 .48", "^ M .32 .48 L .46 .48 v 1 .74 h .48 1 a 0 .79 -100 .48"] },
    4: { w: 0.78, s: 2, d: ["t M .78 0 L 0 .7", "_ M 0 .7 L 1 .7", "^ M .78 0 L .78 1"], gap: [[0.54, 0.4, 1]] },
    5: { w: 0.67, s: 2, d: ["_ M .06 0 L .94 0", "M .06 0 L .06 .46", "M .06 .5 -40 * .4 h .5 .37 v 1 .68 h .48 1 a 0 .83 -100 .5"] },
    6: { w: 0.7, s: 2, d: ["M .96 .16 -100 .39 h .54 0 v 0 .5 L 0 .69 h .5 1 v 1 .69 h .5 .39 v 0 .69"], gap: [[0.5, 0.3, 1]] },
    7: { w: 0.66, s: 1.4, d: ["M 0 0 L 1 0", "k M 1 0 L .26 1"] },
    8: { w: 0.7, s: 2, d: ["M .5 0 180 v .06 .24 h .5 .48 v .94 .24 h .5 0 Z", "M .5 .48 180 v 0 .74 h .5 1 v 1 .74 h .5 .48 Z"], gap: V },
    9: { w: 0.7, s: 2, d: ["M 1 .31 90 h .5 .61 v 0 .31 h .5 0 v 1 .31 L 1 .5 h .46 1 a .04 .84 -80 .61"], gap: [[0.5, 0, 0.7]] },
    ".": { w: 0.16, s: 1, d: [". .5 1"] },
    ",": { w: 0.16, s: 1, d: [", .5 1"] },
    ":": { w: 0.16, s: 1, d: [". .5 .42", ". .5 1"] },
    ";": { w: 0.16, s: 1, d: [". .5 .42", ", .5 1"] },
    "!": { w: 0.16, s: 1, d: ["M .5 0 L .5 .66", ". .5 1"] },
    "¡": { w: 0.16, s: 1, d: [". .5 0", "M .5 .34 L .5 1"] },
    "?": { w: 0.62, s: 2, d: ["M .02 .26 -88 h .5 0 v 1 .26 s .74 .45 v .5 .68", ". .5 1"] },
    "¿": { w: 0.62, s: 2, d: [". .5 0", "M .5 .32 90 s .26 .55 v 0 .74 h .5 1 v .98 .74"] },
    "'": { w: 0.14, s: 1, d: ["M .5 0 L .5 .26"] },
    '"': { w: 0.46, s: 2, d: ["M 0 0 L 0 .26", "M 1 0 L 1 .26"] },
    "’": { w: 0.16, s: 1, d: [", .5 .12"] },
    "‘": { w: 0.16, s: 1, d: ["` .5 .12"] },
    "”": { w: 0.44, s: 2, d: [", 0 .12", ", 1 .12"] },
    "“": { w: 0.44, s: 2, d: ["` 0 .12", "` 1 .12"] },
    "„": { w: 0.44, s: 2, d: [", 0 1", ", 1 1"] },
    "‚": { w: 0.16, s: 1, d: [", .5 1"] },
    "-": { w: 0.36, s: 0, d: ["M 0 .56 L 1 .56"] },
    "–": { w: 0.56, s: 0, d: ["M 0 .56 L 1 .56"] },
    "—": { w: 0.9, s: 0, d: ["M 0 .56 L 1 .56"] },
    _: { w: 0.6, s: 0, d: ["M 0 1 L 1 1"] },
    "+": { w: 0.6, s: 1, d: ["M 0 .54 L 1 .54", "M .5 .24 L .5 .84"] },
    "=": { w: 0.6, s: 0, d: ["M 0 .38 L 1 .38", "M 0 .7 L 1 .7"] },
    "×": { w: 0.56, s: 2, light: 0.8, d: ["M 0 .28 L 1 .84", "M 1 .28 L 0 .84"] },
    "*": { w: 0.46, s: 1, light: 0.6, d: ["M .5 0 L .5 .44", "M 0 .1 L 1 .34", "M 1 .1 L 0 .34"] },
    "/": { w: 0.5, s: 1, d: ["M 1 0 L 0 1"] },
    "(": { w: 0.32, s: 1, d: ["M 1 0 162 v 0 .5 a 1 1 18"] },
    ")": { w: 0.32, s: 1, d: ["M 0 0 18 v 1 .5 a 0 1 162"] },
    "[": { w: 0.32, s: 1, d: ["M 1 0 L 0 0 L 0 1 L 1 1"] },
    "]": { w: 0.32, s: 1, d: ["M 0 0 L 1 0 L 1 1 L 0 1"] },
    "#": { w: 0.84, s: 2, light: 0.7, d: ["M .24 0 L .24 1", "M .76 0 L .76 1", "M 0 .3 L 1 .3", "M 0 .7 L 1 .7"] },
    "%": { w: 1.02, s: 3, light: 0.62, d: ["M .2 0 180 v 0 .22 h .2 .44 v .42 .22 h .2 0 Z", "M .84 0 L .18 1", "M .78 .56 180 v .58 .78 h .78 1 v 1 .78 h .78 .56 Z"] },
    "&": { w: 1, s: 2.4, light: 0.66, d: ["k M 1 1 L .2 .32 v .12 .18 h .38 0 v .66 .19 s .56 .36 L .14 .55 v 0 .74 h .38 1 v .9 .56"] },
    "…": { w: 0.84, s: 3, d: [". 0 1", ". .5 1", ". 1 1"] },
    "·": { w: 0.16, s: 1, d: [". .5 .56"] },
    "«": { w: 0.56, s: 1.4, light: 0.62, d: ["M .46 .3 L 0 .58 L .46 .86", "M 1 .3 L .54 .58 L 1 .86"] },
    "»": { w: 0.56, s: 1.4, light: 0.62, d: ["M 0 .3 L .46 .58 L 0 .86", "M .54 .3 L 1 .58 L .54 .86"] },
    "‹": { w: 0.32, s: 1, light: 0.62, d: ["M 1 .3 L 0 .58 L 1 .86"] },
    "›": { w: 0.32, s: 1, light: 0.62, d: ["M 0 .3 L 1 .58 L 0 .86"] },
    "Æ": { w: 1.18, s: 2, d: ["M .52 0 L 0 1", "M .52 0 L .52 1", "M .52 0 L 1 0", "M .52 .48 L .94 .48", "M .52 1 L 1 1", "t M .18 .68 L .52 .68"] },
    "Œ": { w: 1.2, s: 2, d: ["M .52 0 L .36 0 v 0 .5 h .36 1 L .52 1", "M .52 0 L .52 1", "M .52 0 L 1 0", "M .52 .48 L .94 .48", "M .52 1 L 1 1"] },
    "Ø": { w: 0.88, s: 2, d: [RING4, "f M .96 -.08 L .04 1.08"] },
    "Ð": { w: 0.88, s: 2, d: ["M .1 0 L .1 1", "M .1 0 L .44 0 v 1 .5 h .44 1 L .1 1", "M 0 .48 L .46 .48"] },
    "Ł": { w: 0.66, s: 1, d: ["M .1 0 L .1 1 L 1 1", "f M .56 .32 L 0 .64"] },
    "Þ": { w: 0.72, s: 2, d: ["M 0 0 L 0 1", "M 0 .22 L .42 .22 v 1 .49 h .42 .76 L 0 .76"], gap: [[0.44, 0.1, 0.9]] },
    "ẞ": { w: 0.82, s: 2, d: ["M 0 1 L 0 .34 h .5 0 L .94 0 L .56 .4 v 1 .72 h .56 1 L .36 1"] },
    "æ": { zone: "x", w: 1.02, s: 3, light: 0.8, d: ["M .04 .2 -72 h .27 0 v .5 .36 L .5 .7", "M .5 .44 L .26 .44 v 0 .72 h .25 1 v .5 .68", "t M .5 .5 L 1 .5", "M 1 .5 -90 h .75 0 v .5 .5 h .76 1 a .98 .8 -52"] },
    "œ": { zone: "x", w: 1.08, s: 3, light: 0.8, d: ["M .27 0 180 v 0 .5 h .27 1 v .5 .5 h .27 0 Z", "t M .5 .5 L 1 .5", "M 1 .5 -90 h .75 0 v .5 .5 h .76 1 a .98 .8 -52"] },
    "ø": { zone: "x", w: 0.66, s: 2, d: [RING4, "f M .98 -.12 L .02 1.12"] },
    "ð": { zone: "x", w: 0.66, s: 2, d: [RING4, "M .22 -.92 20 * .6 v 1 .5", "f M .24 -.42 L .84 -.76"] },
    "þ": { zone: "x", w: 0.66, s: 2, d: ["M 0 -1 L 0 2", "M 0 .5 -90 h .52 0 v 1 .5 h .52 1 v 0 .5"], gap: [[0.5, 0, 1]] },
    "ß": { zone: "x", w: 0.68, s: 2, d: ["M 0 1 L 0 -.5 h .46 -1 v .9 -.54 h .5 -.1", "M .34 -.1 L .5 -.1 v 1 .44 h .52 1 L .36 1"] },
    "ł": { zone: "x", w: 0.36, s: 1, d: ["M .5 -1 L .5 1", "f M 1 -.26 L 0 .26"] },
    "đ": { zone: "x", w: 0.66, s: 2, d: ["M 1 .5 -90 h .48 0 v 0 .5 h .48 1 v 1 .5", "M 1 -1 L 1 1", "f M .52 -.6 L 1.2 -.6"], gap: V },
    "Ħ": { w: 0.84, s: 2, d: ["M 0 0 L 0 1", "M 1 0 L 1 1", "M 0 .52 L 1 .52", "f M -.14 .22 L 1.14 .22"] },
    "ħ": { zone: "x", w: 0.64, s: 2, d: ["M 0 -1 L 0 1", "M 0 .5 -90 * 0 h .54 0 v 1 .44 L 1 1", "f M -.24 -.6 L .5 -.6"] },
    "ı": { zone: "x", w: 0.16, s: 1, d: ["M .5 0 L .5 1"] },
    "ȷ": { zone: "x", w: 0.34, s: 1, d: ["M 1 0 L 1 1.4 h .1 2 L 0 2"] }
  };
  for (
    const [n, all] of
    /** @type {[number, string][]} */
    [[1, "ADOPQRabdegopq0469#ÐÞðþÆđĦ"], [2, "B8&%Øøæœ"]]
  ) for (const c of all) LETTER_FORMS[c].holes = n;
  for (const c of `AHIMOTUVWXYilovwx08.:!-_+=*"'–—×·…ı`) LETTER_FORMS[c].mirror = true;
  for (const c of `'"-–—_+=×*/()[]#%«»‹›`) LETTER_FORMS[c].plain = true;
  var LETTER_SCRIPT = (() => {
    const OUT4 = "a 1 .7 -56", FOOT = "h .8 1 " + OUT4, BOWL = "M .66 .5 -90 h .38 0 v .05 .5 h .38 1 v .66 .5", DOWN = "L .66 1.4 h .32 2 v .02 1.68 a 1 .7 -46", ARCH = "h .46 0 v .66 .42 L .66 .7 " + FOOT;
    const loop = (x, w) => `M 0 .7 -46 v ${x + w} -.6 h ${x + w * 0.52} -1 v ${x} -.5`;
    const rows = [
      ["a", 0.56, "lr", BOWL, "M .66 0 L .66 .7 " + FOOT],
      ["b", 0.54, "l", loop(0.18, 0.42) + " L .18 .6 h .5 1 v .94 .52 h .56 .04 a .24 .4 128"],
      ["c", 0.48, "lr", "M .8 .2 -110 h .5 0 v .05 .5 h .48 1 " + OUT4],
      ["d", 0.56, "lr", BOWL, "M .66 -1 L .66 .7 " + FOOT],
      ["e", 0.5, "lr", "M 0 .7 -10 v .78 .28 h .44 0 v .07 .5 h .48 1 " + OUT4],
      ["f", 0.46, "l", loop(0.34, 0.44) + " L .34 1.4 h .14 2 a -.12 1.76 -100", "M .04 .04 L .84 .04"],
      ["g", 0.56, "lr", BOWL, "M .66 0 " + DOWN],
      ["h", 0.6, "lr", loop(0.16, 0.36) + " L .16 1", "M .16 .5 -80 " + ARCH],
      ["i", 0.36, "lr", "M 0 .7 L .3 0 L .3 .7 h .56 1 " + OUT4, ". .3 -.58"],
      ["j", 0.36, "lr", "M 0 .7 L .46 0 L .46 1.4 h .06 2 v -.34 1.7 a 1 .7 -42", ". .46 -.58"],
      ["k", 0.58, "lr", loop(0.16, 0.36) + " L .16 1", "M .66 .04 L .16 .6", "M .34 .4 42 " + FOOT],
      ["l", 0.4, "lr", loop(0.24, 0.52) + " L .24 .7 h .5 1 " + OUT4],
      ["m", 0.88, "lr", "M 0 .7 L .11 0 L .11 1", "M .11 .5 -80 h .29 0 v .44 .42 L .44 1", "M .44 .5 -80 h .62 0 v .77 .42 L .77 .7 h .86 1 " + OUT4],
      ["n", 0.6, "lr", "M 0 .7 L .16 0 L .16 1", "M .16 .5 -80 " + ARCH],
      ["o", 0.54, "lr", "M .46 0 180 v .05 .5 h .44 1 v .82 .5 h .46 0 Z", "M .6 .1 70 h .84 .4 a 1 .3 -40"],
      ["p", 0.56, "l", "M 0 .7 L .18 0 L .18 2", "M .18 .5 -80 h .56 0 v .96 .5 h .56 1 a .18 .78 -140"],
      ["q", 0.54, "l", BOWL, "M .66 0 L .66 2"],
      ["r", 0.46, "l", "M 0 .7 L .2 0 L .2 1", "M .2 .46 -80 h .72 0 a 1 .14 56"],
      ["s", 0.46, "lr", "M 0 .7 L .46 .02 s .52 .24 v .78 .7 h .42 1 a .06 .8 -120", "M .46 1 0 " + OUT4],
      ["t", 0.42, "lr", "M 0 .7 L .32 .02", "M .32 -.7 L .32 .7 h .58 1 " + OUT4, "M .04 0 L .76 0"],
      ["u", 0.6, "lr", "M 0 .7 L .16 0 L .16 .6 h .4 1 v .66 .5 L .66 0", "M .66 0 L .66 .7 " + FOOT],
      ["v", 0.52, "l", "M 0 .7 L .17 0 L .17 .5 h .44 1 v .86 .4 a .7 .04 -130"],
      ["w", 0.82, "l", "M 0 .7 L .12 0 L .12 .6 h .3 1 v .51 .5 L .51 .06", "M .51 .5 90 h .7 1 v .93 .4 a .82 .04 -130"],
      ["x", 0.62, "lr", "M 0 .7 -58 h .27 0 v .5 .5 h .76 1 " + OUT4, "M .94 0 L .2 1"],
      ["y", 0.6, "lr", "M 0 .7 L .16 0 L .16 .6 h .4 1 v .66 .5 L .66 0", "M .66 0 " + DOWN],
      ["z", 0.6, "lr", "M 0 .7 -58 h .3 0 L .86 0 L .3 1 L .7 1 " + OUT4]
    ];
    const out4 = {};
    for (const [ch, w, join, ...d] of rows) out4[ch] = { zone: "x", w, s: ch === "m" || ch === "w" ? 3 : "fijlt".includes(ch) ? 1 : 2, join, d };
    return out4;
  })();
  var LETTER_ALIKE = Object.freeze({ "Đ": "Ð", "−": "–", "`": "‘", " ": " " });
  var LETTER_MARKS = {
    "̀": { at: "over", w: 0.24, h: 0.2, d: ["M 0 0 L 1 1"] },
    "́": { at: "over", w: 0.24, h: 0.2, d: ["M 1 0 L 0 1"] },
    "̂": { at: "over", w: 0.44, h: 0.19, s: 1, d: ["M .5 0 L 0 1", "M .5 0 L 1 1"] },
    "̌": { at: "over", w: 0.44, h: 0.19, s: 1, d: ["M 0 0 L .5 1", "M 1 0 L .5 1"] },
    "̃": { at: "over", w: 0.48, h: 0.15, s: 0, d: ["M 0 1 -80 h .28 0 a .5 .5 30 h .72 1 v 1 0"] },
    "̈": { at: "over", w: 0.44, h: 0.13, s: 1, d: [". 0 .5", ". 1 .5"] },
    "̇": { at: "over", w: 0.16, h: 0.13, s: 1, d: [". .5 .5"] },
    "̊": { at: "over", w: 0.28, h: 0.24, s: 1, d: ["t " + RING4] },
    "̄": { at: "over", w: 0.42, h: 0.1, s: 0, d: ["M 0 .5 L 1 .5"] },
    "̆": { at: "over", w: 0.42, h: 0.17, s: 1, d: ["t M 0 0 90 h .5 1 v 1 0"] },
    "̋": { at: "over", w: 0.46, h: 0.2, s: 1, d: ["M .46 0 L 0 1", "M 1 0 L .54 1"] },
    "̧": { at: "under", w: 0.24, h: 0.24, s: 1, d: ["t M .5 0 L .5 .3 v 1 .66 h .5 1 L 0 1"] },
    "̨": { at: "under", w: 0.24, h: 0.24, s: 1, d: ["t M .7 0 130 v 0 .6 h .66 1 L 1 1"] },
    "̦": { at: "under", w: 0.16, h: 0.22, s: 1, d: [", .5 .5"] },
    "̕": { at: "after", w: 0.16, h: 0.26, s: 1, d: [", .5 .5"] }
  };
  for (const c of "̂̌̈̇̊̄̆") LETTER_MARKS[c].mirror = true;

  // engine/paint/letters.js
  var LETTERS_OPTIONS = takes(
    "createLetters",
    "h x y align style track lead fit bend slots each forms seed",
    "",
    { style: "weight contrast angle width slant corner ends square gap wobble x space seed forms", fit: "w by", bend: "arc arch wave period phase swell depth side:left|right eye" }
  );
  var EDGE_OPTIONS = takes("letters.edge", "smooth");
  var PROFILE_OPTIONS = takes("letters.form", "profile width tilt depth facets");
  var PAIRS_OPTIONS = takes("letters.pairs", "step");
  var ART_OPTIONS = takes("letters.art", "pad z occ");
  var SHAPE_ROWS_OPTIONS = takes("shapeRows", "w h cell least sign");
  var SHAPE_SIDE_OPTIONS = takes("shapeSide", "facets tilt");

  // engine/paint/form-land.js
  init_scale();
  init_options();
  var RAD = Math.PI / 180;
  var FORM_LAND_OPTIONS = takes("formLand", "w h x view crests ground blend swell flood from to sun front relief bands vary shadow lip drape seed unit", "", { view: "horizon eye mid lens" });
  var WALK_OPTIONS = takes("land.walk", "even");

  // engine/paint/soft-traits.js
  init_options();
  init_scale();
  var SOFT_EDGES = Object.freeze({
    round: { tear: 0, cell: [20, 6], side: 0 },
    torn: { tear: 12, cell: [38, 4], side: 0.08 },
    frayed: { tear: 6, cell: [18, 13], side: 1 },
    opens: { tear: 3, cell: [9, 7], side: 1, open: 0.9, hole: [11, 8] },
    strands: { tear: 5, cell: [22, 5], side: 0.6, open: 0.8, hole: [22, 5] }
  });
  var SOFT_INSIDES = Object.freeze({
    whole: { drawn: 1, shade: 0.4, steps: 4, deep: 0.35 },
    third: { drawn: 0.42, shade: 0.26, steps: 3, deep: 0.55 },
    rims: { drawn: 0.24, shade: 0.4, steps: 2, deep: 0.6 },
    pale: { drawn: 1, shade: 0.24, steps: 3, deep: 0.25 },
    calm: { drawn: 0.55, shade: 0.12, steps: 2, deep: 0.35 },
    flat: { drawn: 1, shade: 0, steps: 3, deep: 0 }
  });
  var SOFT_FEET = Object.freeze({
    none: { high: 0, ahead: 0, cell: [20, 3], run: 0, bits: 0, comb: 0 },
    skirt: { high: 16, ahead: 46, cell: [46, 4], run: 1.4, bits: 0.5, comb: 1 },
    spray: { high: 17, ahead: 18, cell: [12, 7], run: 0.8, bits: 0.35, comb: 0 },
    free: { high: 10, ahead: 0, cell: [20, 3], run: 0, bits: 0, comb: 0, free: 1 }
  });
  var clamp2 = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  var smooth = (a, b, v) => {
    const k = clamp2((v - a) / (b - a));
    return k * k * (3 - 2 * k);
  };
  function softRow(rows, v, what) {
    const row = typeof v === "string" ? rows[v] : { ...Object.values(rows)[0], ...v };
    if (!row) throw new Error(`${what} '${v}': one of ${Object.keys(rows).join(", ")}, or numbers of your own`);
    return row;
  }
  var ACROSS = 64;
  function latticeOf(tiles, seed) {
    const A2 = new Float32Array(tiles * ACROSS);
    for (let v = 0; v < ACROSS; v++) for (let u = 0; u < tiles; u++) A2[v * tiles + u] = hash2(u, v, seed);
    return A2;
  }
  var UV = new Float64Array(3);
  function noise(A2, tiles) {
    const u = UV[0], v = UV[1];
    const a = Math.floor(u), b = Math.floor(v);
    let f = u - a, g = v - b;
    f = f * f * (3 - 2 * f);
    g = g * g * (3 - 2 * g);
    const i = (a % tiles + tiles) % tiles, j = i + 1 === tiles ? 0 : i + 1, r = (b & ACROSS - 1) * tiles, s = (b + 1 & ACROSS - 1) * tiles, p = A2[r + i] + (A2[r + j] - A2[r + i]) * f, q = A2[s + i] + (A2[s + j] - A2[s + i]) * f;
    UV[2] = p + (q - p) * g;
  }
  var FINISH = takes("createSoftFinish", "edge inside foot wind every seed unit");
  var LOBES = takes("createSoftLobes", "edge inside foot wind every seed unit toward crease even bodies");
  function createSoftFinish(w, h, o = {}) {
    FINISH(o);
    return finishOf(w, h, o);
  }
  function finishOf(w, h, o) {
    const S4 = scaleOf(o.unit), E2 = softRow(SOFT_EDGES, o.edge ?? "round", "edge"), I = softRow(SOFT_INSIDES, o.inside ?? "whole", "inside"), G2 = softRow(SOFT_FEET, o.foot ?? "none", "foot");
    const wind = o.wind ?? [40, -9], speed = Math.hypot(wind[0], wind[1]), wx = speed > 0 ? wind[0] / speed : 1, wy = speed > 0 ? wind[1] / speed : 0, every = o.every ?? 8, seed = o.seed ?? 1, N2 = w * h;
    const blown2 = (cell, px2, salt) => {
      const long = Math.max(1, S4.len(cell[0])), tiles = Math.max(4, Math.round(px2 * every / long) || 4);
      return { A: latticeOf(tiles, seed + salt), tiles, long, thin: Math.max(1, S4.len(cell[1])), shift: px2 > 0 ? tiles : 0 };
    };
    const tear = E2.tear > 0 ? S4.len(E2.tear) : 0, cap = Math.ceil(tear) + 2, gust = blown2([E2.cell[0] * 2.4, E2.cell[1] * 9], speed, 10), wide = blown2(E2.cell, speed, 11), fine = blown2([E2.cell[0] * 0.42, Math.max(1.6, E2.cell[1] * 0.5)], speed * 1.3, 12);
    const high = G2.high > 0 ? S4.len(G2.high) : 0, ahead = Math.max(1, Math.round(S4.len(G2.ahead))), low = blown2(G2.cell, speed * G2.run, 13), bits2 = blown2([G2.cell[0] * 0.5, Math.max(1, G2.cell[1] * 0.34)], speed * G2.run * 1.6, 14);
    const OPEN = E2.open ?? 0, holes = OPEN > 0 ? blown2(E2.hole ?? E2.cell, speed, 15) : null;
    const D2 = new Float32Array(N2), was = new Uint8Array(N2), cover = new Float32Array(w), sum = new Float32Array(w + 1);
    let marks = null;
    const NONE8 = [];
    const near = (m, i, j, by) => {
      if (m[j] !== m[i]) {
        if (D2[i] > by * 0.5) D2[i] = by * 0.5;
      } else if (D2[j] + by < D2[i]) D2[i] = D2[j] + by;
    };
    const far = (m) => {
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
        D2[i] = cap + 1;
        if (x) near(m, i, i - 1, 1);
        if (y) {
          near(m, i, i - w, 1);
          if (x) near(m, i, i - w - 1, 1.4);
          if (x < w - 1) near(m, i, i - w + 1, 1.4);
        }
      }
    };
    const back = (m) => {
      for (let y = h - 1, i = N2 - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--, i--) {
        if (x < w - 1) near(m, i, i + 1, 1);
        if (y < h - 1) {
          near(m, i, i + w, 1);
          if (x < w - 1) near(m, i, i + w + 1, 1.4);
          if (x) near(m, i, i + w - 1, 1.4);
        }
      }
      for (let i = 0; i < N2; i++) if (m[i] === 0) D2[i] = -D2[i];
    };
    const ROUND2 = new Float64Array(1);
    function open2(mask, thin) {
      const H2 = (
        /** @type {NonNullable<typeof holes>} */
        holes
      ), s = ROUND2[0] * H2.shift;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (mask[i] && thin[i] > 0.02) {
        UV[0] = (x * wx + y * wy) / H2.long - s;
        UV[1] = (y * wx - x * wy) / H2.thin;
        noise(H2.A, H2.tiles);
        if (UV[2] < thin[i] * OPEN) mask[i] = 0;
      }
    }
    function rows(y0, y1, mask, carry, thin) {
      const v = ROUND2[0], dg = v * gust.shift, du = v * wide.shift, df = v * fine.shift;
      for (let y = y0, i = y0 * w; y < y1; y++) for (let x = 0; x < w; x++, i++) {
        const d = D2[i];
        if (d > cap || d < -cap) continue;
        const l = x > 1 ? i - 2 : i, r = x < w - 2 ? i + 2 : i, t = y > 1 ? i - 2 * w : i, b = y < h - 2 ? i + 2 * w : i, gx = D2[l] - D2[r], gy = D2[t] - D2[b], m = Math.sqrt(gx * gx + gy * gy) || 1;
        const lee = gx * wx + gy * wy, turned = (Math.max(-gy, lee) + 0.8 * Math.min(0, lee)) / m, a = x * wx + y * wy, c = y * wx - x * wy;
        let j = i;
        if (d < 0) {
          const e = 2 - d, X = clamp2(Math.round(x - gx / m * e), 0, w - 1), Y = clamp2(Math.round(y - gy / m * e), 0, h - 1);
          j = Y * w + X;
          for (let q = 0; q < cap && was[j] === 0 && j + w < N2; q++) j += w;
        }
        UV[0] = a / gust.long - dg;
        UV[1] = c / gust.thin;
        noise(gust.A, gust.tiles);
        const k = tear * (thin ? was[j] ? thin[j] : 0 : 1) * (E2.side + (1 - E2.side) * smooth(-0.1, 0.7, turned)) * (0.3 + 1.5 * smooth(0.35, 0.8, UV[2]));
        UV[0] = a / wide.long - du;
        UV[1] = c / wide.thin;
        noise(wide.A, wide.tiles);
        const broad = UV[2];
        UV[0] = a / fine.long - df;
        UV[1] = c / fine.thin;
        noise(fine.A, fine.tiles);
        const n = 0.68 * broad + 0.32 * UV[2];
        const on = d + k * ((n > 0.5 ? 3 : 1.3) * (n - 0.5) - 0.12) > 0 ? 1 : 0;
        if (on === was[i]) continue;
        mask[i] = on;
        if (on === 1) for (let f = 0; f < carry.length; f++) carry[f][i] = carry[f][j];
      }
    }
    function measure3(mask, light, calm2) {
      const at = (f, shares, on) => {
        const H2 = new Uint32Array(512);
        let n = 0;
        for (let i = 0; i < N2; i++) if (mask[i] && on(i)) {
          H2[clamp2(f[i], 0, 0.999) * 512 | 0]++;
          n++;
        }
        return shares.map((s) => {
          let q = 0, k = 0;
          while (k < 511 && q + H2[k] < s * n) q += H2[k++];
          return (k + 0.5) / 512;
        });
      };
      const [cut] = I.drawn < 1 ? at(calm2, [1 - I.drawn], () => true) : [-1], [deep] = I.drawn < 1 ? at(calm2, [I.deep], (i) => calm2[i] < cut) : [-1];
      return Float64Array.from([cut, deep, ...at(light, [I.shade * I.deep, ...Array.from({ length: I.steps }, (_, k) => I.shade + (1 - I.shade) * (k / I.steps) ** 0.8)], (i) => calm2[i] >= cut)]);
    }
    return {
      /** tones it gives: 0 deep shade, 1 shade, then the lit ones */
      tones: I.steps + 2,
      rows: { edge: E2, inside: I, foot: G2 },
      /**
       * Tear the outline of a mass. @param {Uint8Array} mask 1 mass, 0 air: altered @param {number} u @param {(Float32Array | Uint8Array)[]} [carry] fields the px it adds take from the mass beside them
       * @param {Float32Array} [thin] 0 … 1, how near each px is to being gone: there it opens, and tears most (none: it tears everywhere and does not open)
       */
      edge(mask, u, carry = NONE8, thin) {
        ROUND2[0] = u - Math.floor(u);
        if (holes && thin) open2(mask, thin);
        if (tear === 0) return;
        far(mask);
        back(mask);
        was.set(mask);
        rows(0, h, mask, carry, thin);
      },
      /** … in four parts of about the same work: `yield*` it in a picture of createFlipbook @param {Uint8Array} mask @param {number} u @param {(Float32Array | Uint8Array)[]} [carry] @param {Float32Array} [thin] */
      *edgeParts(mask, u, carry = NONE8, thin) {
        const v = u - Math.floor(u);
        ROUND2[0] = v;
        if (holes && thin) open2(mask, thin);
        if (tear === 0) return;
        far(mask);
        yield;
        back(mask);
        yield;
        was.set(mask);
        ROUND2[0] = v;
        rows(0, h >> 1, mask, carry, thin);
        yield;
        ROUND2[0] = v;
        rows(h >> 1, h, mask, carry, thin);
      },
      /**
       * Which tone every px takes. @param {Uint8Array} mask @param {Float32Array} light 0 … 1 with every bump @param {Float32Array} calm 0 … 1 without them @param {Int8Array} tone
       */
      inside(mask, light, calm2, tone3) {
        if (marks === null) marks = measure3(mask, light, calm2);
        const cut = marks[0], deep = marks[1], ends = marks.length - 2;
        for (let i = 0; i < N2; i++) {
          if (mask[i] === 0) {
            tone3[i] = -1;
            continue;
          }
          if (cut >= 0 && calm2[i] + 0.12 * (light[i] - calm2[i]) < cut) {
            tone3[i] = calm2[i] < deep ? 0 : 1;
            continue;
          }
          let k = 0;
          while (k < ends && light[i] > marks[k + 2]) k++;
          tone3[i] = k;
        }
      },
      /**
       * What runs along the ground in front of it. @param {Uint8Array} mask @param {Int8Array} tone altered @param {(x: number) => number} ground row of the ground in every column @param {number} u
       */
      foot(mask, tone3, ground, u) {
        if (high === 0 || G2.free) return;
        const v = u - Math.floor(u), dl = v * low.shift, db = v * bits2.shift;
        for (let x = 0; x < w; x++) {
          const g = Math.min(h - 1, Math.round(ground(x)));
          let n = 0;
          for (let e = 2; e <= 10; e += 2) {
            const y = g - Math.round(e * high / 6);
            if (y >= 0 && y < h && mask[y * w + x]) n++;
          }
          cover[x] = n / 5;
        }
        for (let pass = 0; pass < 2; pass++) {
          sum[0] = 0;
          for (let x = 0; x < w; x++) sum[x + 1] = sum[x] + cover[x];
          const r = Math.max(1, ahead >> 1);
          for (let x = 0; x < w; x++) {
            const a = Math.max(0, x - r), b = Math.min(w, x + r + 1);
            cover[x] = (sum[b] - sum[a]) / (b - a);
          }
        }
        const dir = wx < 0 ? -1 : 1, top = I.steps > 2 ? 3 : 2;
        for (let x = 0; x < w; x++) {
          const k = smooth(0.02, 0.6, cover[x]);
          if (k === 0) continue;
          const g = Math.round(ground(x)), a = x * dir / low.long - dl;
          UV[0] = a * 0.5;
          UV[1] = 3.5;
          noise(low.A, low.tiles);
          const crest = high * k * (0.1 + 1.3 * UV[2]);
          for (let y = Math.max(0, Math.floor(g - high * 2.2)); y <= g && y < h; y++) {
            const e = g - y, i = y * w + x;
            UV[0] = a;
            UV[1] = y / low.thin;
            noise(low.A, low.tiles);
            const n = UV[2];
            if (e + (n - 0.5) * high * 1.5 < crest || e < 2 && k > 0.2) tone3[i] = (1 - G2.comb) * (e / crest + 0.1) + G2.comb * (n + 0.3 * e / high) < 0.62 ? 2 : top;
            else if (G2.bits > 0) {
              UV[0] = x * dir / bits2.long - db;
              UV[1] = y / bits2.thin;
              noise(bits2.A, bits2.tiles);
              if (UV[2] > 1 - 0.3 * G2.bits * k * (1 - e / (high * 2.3))) tone3[i] = top;
              else continue;
            } else continue;
            mask[i] = 1;
          }
        }
      }
    };
  }

  // engine/phys/topdown.js
  init_options();
  init_depth();
  var STEP8 = Math.PI / 4;
  var TOPDOWN_FEEL = Object.freeze({
    BODY_W: 8,
    BODY_H: 6,
    END_MARGIN: 4,
    RUN_MAX: 90,
    RUN_ACCEL: 900,
    RUN_DECEL: 1200,
    RUN_TURN: 1800,
    CORNER_CORRECTION: 6,
    DIAG: "normalize",
    FACE_HOLD: 0.07,
    TURN_RATE: 24,
    SLANT: 1
  });
  var TOPDOWN_OPTIONS = takes("createTopdown", "body feel facing8 onEvent lint", "", { body: "x y w h" });
  var YSORT_OPTIONS = takes("createYSort", "rise");
  var SIDE_ONLY = (
    /** @type {Array<[number, string, string]>} */
    [
      [TILE.ONEWAY, "ONEWAY", "a ledge solid from above only: from the top it blocks nothing. Use SOLID for a low wall, EMPTY with a material for a mark on the floor"],
      [TILE.LADDER, "LADDER", "climbed in a side view: from the top it is plain floor. Use EMPTY with a material"],
      [TILE.SLOPE_R, "SLOPE_R", "a floor that rises in a side view: from the top it blocks as half a wall, cut from corner to corner. Use SOLID or EMPTY"],
      [TILE.SLOPE_L, "SLOPE_L", "a floor that rises in a side view: from the top it blocks as half a wall, cut from corner to corner. Use SOLID or EMPTY"],
      [TILE.CRUMBLE, "CRUMBLE", "gives way when something stands on it: from the top nothing does, and it stays a wall. Use BREAKABLE"]
    ]
  );

  // engine/phys/shots.js
  init_scale();
  init_options();
  init_batch();
  init_depth();
  var TAU7 = Math.PI * 2;
  var NONE5 = Object.freeze({});
  var SG = new Float64Array(4);
  var HT2 = new Float64Array(5);
  var FL = new Float64Array(8);
  var createSolidHit = () => ({ hit: false, x: 0, y: 0, px: 0, py: 0, nx: 0, ny: 0, t: 1, dist: 0 });
  var SHARED = createSolidHit();
  var GLOW_Z = 0.235;
  var glow = (emis) => makeStyle({ z: GLOW_Z, occ: 0, emis, emisGI: 0, outline: null, shade: "flat", mat: 0 });
  var S_TAIL = glow(42);
  var S_BODY = glow(84);
  var S_CORE = glow(124);
  var S_LIT = makeStyle({ z: Z.HERO, occ: 0, emis: 0, emisGI: null, outline: null, shade: "flat", mat: 0 });
  var S_BALL = makeStyle({ z: Z.HERO, occ: 0, emis: 0, emisGI: null, outline: null, shade: "round", mat: 0 });
  var Q3 = new Float64Array(10);
  var PX = new Float32Array(12);
  var PY = new Float32Array(12);
  var PW = new Float32Array(12);
  var LB = new Float32Array(LINE_STRIDE * 8);
  var HEAD_MARKS = new Float32Array([0, 0, 2, 2, 0, 0, 0, 2, 0, 1, 0, 0, 1.58, 0, 2]);
  var CORE_MARKS = new Float32Array([0.2, -0.6, 0.95, 0, 3, 0.3, 0.3, 0.72, 0, 4]);
  var EMBER_MARKS = new Float32Array([0, 0, 1.3, 0, 3, 0, 0, 0.6, 0, 4]);
  var OPTIONS22 = takes("createShots", "cap collider entities targets events ramps sides lights area schedule unit");
  var SHOT = "look r life team ramp flame gravity damage pierce stick water light reach";
  var PLACE = "at x y vx vy";
  var FIRE_OPTIONS = often(takes("shots.fire", SHOT, PLACE));
  var ROW_OPTIONS2 = takes("shots.plan", SHOT, PLACE);

  // engine/live/life.js
  init_scale();
  init_options();
  init_depth();

  // engine/live/cue.js
  init_scale();
  init_options();
  var TAU8 = Math.PI * 2;
  var HEED = { look: 1, halt: 0.7, busy: 0.7, secs: [0.8, 1.7], acts: [{ w: 2, turn: 1, come: 0.01 }, { w: 2, arm: "point" }, { w: 1, dip: 1, come: 0.01 }, { w: 1, arm: "hips" }] };
  var START = { look: 1, halt: 0.9, busy: 1, secs: [0.5, 1.2], acts: [{ w: 3, arm: "cover", go: true, come: 0.2 }, { w: 2, side: 0.3 }, { w: 1, dip: 1, come: 0.01 }] };
  var CUE_KINDS = presetTable({
    thud: { air: 0.35, ground: 1, light: -0.35, ear: 0.8, speed: 560, reach: 520, settle: 2.4, nudge: [0, 2], mood: START, sound: [{ play: "land_heavy", pitch: 0.7, gain: 0.9 }, { play: "crumble", at: 0.12, pitch: 1.6, gain: 0.14 }] },
    tap: { air: 0.1, ground: 0.45, light: -0.15, ear: 0.5, speed: 420, reach: 190, settle: 1.6, mood: HEED, sound: [{ play: "land", pitch: 1.25, gain: 0.5 }] },
    call: { air: 0.08, ground: 0.35, light: 0, ear: 1, speed: 480, settle: 3, mood: HEED, sound: [{ note: "bell", n: "G3", len: 3, gain: 0.7 }] },
    gust: { front: true, air: 1, ground: 0, light: -0.2, ear: 0.4, speed: 270, settle: 2.3, mood: HEED, sound: [{ play: "gust", gain: 0.6 }] },
    blast: { air: 1, ground: 1, light: 0.9, ear: 1, speed: 640, settle: 2.8, nudge: [1, 4], mood: START, sound: [{ play: "boom", gain: 1 }, { play: "thunder", at: 0.25, gain: 0.4 }] },
    flare: { air: 0, ground: 0, light: 0.7, ear: 0.6, speed: 900, build: 0.35, settle: 2.2, mood: HEED, sound: [{ play: "ignite", gain: 0.6 }] },
    dip: { air: 0, ground: 0, light: -0.8, ear: 0.6, speed: 900, build: 0.2, settle: 2.4, mood: HEED, sound: [{ play: "whoosh", pitch: 0.55, gain: 0.35 }] }
  });
  var FEEL = new Float64Array(12);
  var OPTIONS23 = takes("createCue", "kind at every x y w on air ground light ear build settle speed reach late front dir nudge mood sound dust shed floor z name seed loop audio events unit view");
  var CUES_OPTIONS = takes("cue.cues", "gain answers");
  var SWING_OPTIONS = often(takes("cue.swing", "by:air|ground|light|ear late period decay"));
  var FELT_OPTIONS = often(takes("cue.felt", "by:air|ground|light|ear late rise hold fall"));

  // engine/live/life.js
  var FX_RESET = Object.freeze({ blend: "alpha", lit: false, gain: 1, z: 0, air: false, on: null, absorb: 1 });
  var OPTIONS24 = takes("createLife", "wind particles events collider emit view seed loop updateMargin drawMargin lightMargin maxLights maxAreas disturbers layers floor pan unit");
  var ADD_OPTIONS = takes("life.add", "plane x y foot");

  // engine/live/bridge.js
  init_scale();
  var AT2 = new Float64Array(3);

  // engine/live/growth.js
  init_scale();
  init_options();
  init_batch();
  init_depth();
  init_pixelbuf();
  var TAU9 = Math.PI * 2;
  var GROWTH_OPTIONS = takes("createGrowth", "unit ramp leafRamp petals dry round relief mass core emis petalEmis leafEmis stemEmis gi mat leafMat petalMat marks loop plane layer renderer z lift casts front sway windGain flutter name fall lie ground start goal rate");

  // engine/live/lamps.js
  init_scale();
  init_palette();
  init_period();
  init_options();

  // engine/anim/rig.js
  init_options();

  // engine/anim/spring.js
  var TAU10 = Math.PI * 2;
  var SPRING = Object.freeze({
    /** squash & stretch: one visible overshoot */
    squash: Object.freeze({ f: 7, z: 0.35 }),
    /** body lean into acceleration */
    lean: Object.freeze({ f: 5, z: 0.9 }),
    /** head / eye look */
    look: Object.freeze({ f: 4, z: 0.8 }),
    /** dangling tips, antennae, ear / hat tips: slow, loose, 2–3 rings */
    tip: Object.freeze({ f: 3, z: 0.3 }),
    /** cloth hems and tails following a pose */
    cloth: Object.freeze({ f: 4.5, z: 0.45 }),
    /** pose-to-pose blends that must not overshoot */
    pose: Object.freeze({ f: 6, z: 1 }),
    /** quick pose blends (attack wind-up, dash) */
    snap: Object.freeze({ f: 14, z: 1 }),
    /** quick with a small overshoot (limbs, weapons) */
    whip: Object.freeze({ f: 11, z: 0.55 }),
    /** slow drifts (breathing, idle sway) */
    drift: Object.freeze({ f: 1.2, z: 1 }),
    /** turret / eye stalks snapping to a target with a visible overshoot */
    aim: Object.freeze({ f: 6, z: 0.5 }),
    /** heavy bodies settling */
    heavy: Object.freeze({ f: 2.5, z: 0.7 })
  });
  var OUT3 = new Float64Array(2);

  // engine/anim/rig.js
  var createAffine = () => new Float64Array([1, 0, 0, 0, -1, 0]);
  function poseAffine(M, p) {
    const sx = (p.sx ?? 1) * (p.turn ?? 1), sy = p.sy ?? 1, sh = p.shear ?? 0, r = p.rot ?? 0;
    const c = Math.cos(r), s = Math.sin(r);
    const a = sx, b = sx * sh, cc = 0, d = -sy;
    M[0] = c * a - s * cc;
    M[1] = c * b - s * d;
    M[2] = p.px;
    M[3] = s * a + c * cc;
    M[4] = s * b + c * d;
    M[5] = p.py;
    return M;
  }
  function affineApply(M, u, v, out4) {
    out4[0] = M[0] * u + M[1] * v + M[2];
    out4[1] = M[3] * u + M[4] * v + M[5];
    return out4;
  }
  function affineInverse(M, Mi) {
    const det = M[0] * M[4] - M[1] * M[3];
    if (Math.abs(det) < 1e-9) return false;
    const k = 1 / det;
    Mi[0] = M[4] * k;
    Mi[1] = -M[1] * k;
    Mi[3] = -M[3] * k;
    Mi[4] = M[0] * k;
    Mi[2] = -(Mi[0] * M[2] + Mi[1] * M[5]);
    Mi[5] = -(Mi[3] * M[2] + Mi[4] * M[5]);
    return true;
  }
  var LIGHT_FOLLOWER_OPTIONS = takes("createLightFollower", "rise fall ease");
  var SCULPT_GRID_OPTIONS = takes("createSculptGrid", "ox oy maxRects");
  var CLASSIFY_OPTIONS = often(takes("classify", "limbMax outline rim mid limbTone tone"));
  function createSculptGrid(w, h, o = {}) {
    SCULPT_GRID_OPTIONS(o);
    const N2 = w * h, MAXR = o.maxRects ?? 256;
    const part2 = new Uint8Array(N2), tone3 = new Uint8Array(N2);
    const bb = new Int32Array([w, h, -1, -1]);
    const XS = new Float64Array(256);
    const list = { rx: new Int16Array(MAXR), ry: new Int16Array(MAXR), rw: new Int16Array(MAXR), rh: new Int16Array(MAXR), key: new Uint8Array(MAXR), n: 0, nSil: 0, dropped: 0 };
    const RUN = 64, kx0 = new Int16Array(256), ky0 = new Int16Array(256), kx1 = new Int16Array(256), ky1 = new Int16Array(256);
    const openX0 = new Int16Array(RUN), openX1 = new Int16Array(RUN), openY = new Int16Array(RUN);
    const curX0 = new Int16Array(RUN), curX1 = new Int16Array(RUN), curUsed = new Uint8Array(RUN);
    const ox = o.ox ?? w >> 1, oy = o.oy ?? h - 2;
    function put(x, y, p) {
      if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return;
      part2[y * w + x] = p;
      if (x < bb[0]) bb[0] = x;
      if (x > bb[2]) bb[2] = x;
      if (y < bb[1]) bb[1] = y;
      if (y > bb[3]) bb[3] = y;
    }
    function pushRect(x, y, ww, hh, k) {
      const n = list.n;
      if (n >= MAXR) {
        list.dropped++;
        return;
      }
      list.rx[n] = x - ox;
      list.ry[n] = y - oy;
      list.rw[n] = ww;
      list.rh[n] = hh;
      list.key[n] = k;
      list.n = n + 1;
    }
    function emitRange(src, lo, hi, key, x0, y0, x1, y1) {
      let nOpen = 0;
      for (let y = y0; y <= y1 + 1; y++) {
        let nCur = 0;
        if (y <= y1) {
          const row = y * w;
          let x = x0;
          while (x <= x1) {
            const v = src[row + x];
            if (v < lo || v > hi) {
              x++;
              continue;
            }
            const xs = x;
            x++;
            while (x <= x1) {
              const q = src[row + x];
              if (q < lo || q > hi) break;
              x++;
            }
            if (nCur < RUN) {
              curX0[nCur] = xs;
              curX1[nCur] = x;
              curUsed[nCur] = 0;
              nCur++;
            }
          }
        }
        let k = 0;
        for (let a = 0; a < nOpen; a++) {
          let cont = false;
          for (let c = 0; c < nCur; c++) if (!curUsed[c] && curX0[c] === openX0[a] && curX1[c] === openX1[a]) {
            curUsed[c] = 1;
            cont = true;
            break;
          }
          if (cont) {
            openX0[k] = openX0[a];
            openX1[k] = openX1[a];
            openY[k] = openY[a];
            k++;
          } else pushRect(openX0[a], openY[a], openX1[a] - openX0[a], y - openY[a], key);
        }
        nOpen = k;
        for (let c = 0; c < nCur; c++) if (!curUsed[c] && nOpen < RUN) {
          openX0[nOpen] = curX0[c];
          openX1[nOpen] = curX1[c];
          openY[nOpen] = y;
          nOpen++;
        }
      }
    }
    const G2 = {
      w,
      h,
      ox,
      oy,
      part: part2,
      tone: tone3,
      bb,
      list,
      reduced: false,
      clear() {
        if (bb[2] >= bb[0]) {
          for (let y = bb[1]; y <= bb[3]; y++) {
            const row = y * w;
            part2.fill(0, row + bb[0], row + bb[2] + 1);
            tone3.fill(0, row + bb[0], row + bb[2] + 1);
          }
        }
        bb[0] = w;
        bb[1] = h;
        bb[2] = -1;
        bb[3] = -1;
        list.n = 0;
        list.nSil = 0;
        list.dropped = 0;
      },
      put,
      /** tapered capsule tested at cell centres (radii in cells) */
      capsule(x0, y0, x1, y1, r0, r1, p) {
        const rm = r0 > r1 ? r0 : r1;
        const xa = Math.floor((x0 < x1 ? x0 : x1) - rm), xb = Math.ceil((x0 > x1 ? x0 : x1) + rm);
        const ya = Math.floor((y0 < y1 ? y0 : y1) - rm), yb = Math.ceil((y0 > y1 ? y0 : y1) + rm);
        const dx = x1 - x0, dy = y1 - y0, dd = dx * dx + dy * dy;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const qx = x + 0.5 - x0, qy = y + 0.5 - y0;
            let t = dd > 1e-6 ? (qx * dx + qy * dy) / dd : 0;
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const ex = qx - dx * t, ey = qy - dy * t, rr = r0 + (r1 - r0) * t;
            if (ex * ex + ey * ey <= rr * rr) put(x, y, p);
          }
        }
      },
      /** even-odd scanline fill of any simple polygon at cell centres (≤ 256 crossings per row: a comb of 128 teeth) */
      polyFill(xs, ys, n, p) {
        let y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i < n; i++) {
          if (ys[i] < y0) y0 = ys[i];
          if (ys[i] > y1) y1 = ys[i];
        }
        let ya = Math.ceil(y0 - 0.5), yb = Math.ceil(y1 - 0.5) - 1;
        if (ya < 1) ya = 1;
        if (yb > h - 2) yb = h - 2;
        for (let y = ya; y <= yb; y++) {
          const cy = y + 0.5;
          let m = 0;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const a = ys[j], b = ys[i];
            if (a <= cy !== b <= cy && m < 256) XS[m++] = xs[j] + (cy - a) * (xs[i] - xs[j]) / (b - a);
          }
          for (let i = 1; i < m; i++) {
            const v = XS[i];
            let j = i - 1;
            while (j >= 0 && XS[j] > v) {
              XS[j + 1] = XS[j];
              j--;
            }
            XS[j + 1] = v;
          }
          for (let i = 0; i + 1 < m; i += 2) {
            const xa = Math.ceil(XS[i] - 0.5), xb = Math.ceil(XS[i + 1] - 0.5) - 1;
            for (let x = xa; x <= xb; x++) put(x, y, p);
          }
        }
      },
      /** 1 px Bresenham line between the cells containing the two points; onlyEmpty (default true) = limbs show outside the body */
      line(x0, y0, x1, y1, p, onlyEmpty = true) {
        let ax = Math.floor(x0), ay = Math.floor(y0);
        const bx = Math.floor(x1), by = Math.floor(y1);
        const dx = Math.abs(bx - ax), dy = -Math.abs(by - ay);
        const sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1;
        let err = dx + dy;
        for (let guard = 0; guard < w + h; guard++) {
          if (!onlyEmpty || ax > 0 && ay > 0 && ax < w - 1 && ay < h - 1 && part2[ay * w + ax] === 0) put(ax, ay, p);
          if (ax === bx && ay === by) break;
          const e2 = 2 * err;
          if (e2 >= dy) {
            err += dy;
            ax += sx;
          }
          if (e2 <= dx) {
            err += dx;
            ay += sy;
          }
        }
      },
      classify(c) {
        CLASSIFY_OPTIONS(c);
        if (bb[2] < bb[0]) return;
        const LM = c.limbMax ?? 0, OUT4 = c.outline, MID = c.mid, RIM = c.rim ?? -1;
        for (let y = bb[1]; y <= bb[3]; y++) {
          const row = y * w;
          for (let x = bb[0]; x <= bb[2]; x++) {
            const i = row + x, p = part2[i];
            if (p === 0) continue;
            if (p <= LM) {
              tone3[i] = c.limbTone ? c.limbTone(p) : OUT4;
              continue;
            }
            if (part2[i - 1] <= LM || part2[i + 1] <= LM || part2[i - w] <= LM || part2[i + w] <= LM) {
              tone3[i] = OUT4;
              continue;
            }
            const isRim = RIM >= 0 && i - 2 * w >= 0 && part2[i - 2 * w] <= LM;
            let t = c.tone ? c.tone(x, y, p, isRim) : -1;
            if (t < 0) t = isRim ? RIM : MID;
            tone3[i] = t;
          }
        }
      },
      emit(silKey, order) {
        list.n = 0;
        list.dropped = 0;
        emitRange(tone3, 1, 255, silKey, bb[0], bb[1], bb[2], bb[3]);
        list.nSil = list.n;
        kx1.fill(-1);
        for (let y = bb[1]; y <= bb[3]; y++) for (let x = bb[0], i = y * w + x; x <= bb[2]; x++, i++) {
          const t = tone3[i];
          if (t === 0) continue;
          if (kx1[t] < 0) {
            kx0[t] = kx1[t] = x;
            ky0[t] = ky1[t] = y;
            continue;
          }
          if (x < kx0[t]) kx0[t] = x;
          else if (x > kx1[t]) kx1[t] = x;
          ky1[t] = y;
        }
        for (let k = 0; k < order.length; k++) {
          const t = order[k];
          if (t !== silKey && kx1[t] >= 0) emitRange(tone3, t, t, t, kx0[t], ky0[t], kx1[t], ky1[t]);
        }
        return list.n;
      },
      emitBudget(silKey, full, reduced, budget, hysteresis = 8) {
        if (!G2.reduced) {
          const n = G2.emit(silKey, full);
          if (n <= budget) return n;
          G2.reduced = true;
        } else {
          const n = G2.emit(silKey, full);
          if (n <= budget - hysteresis) {
            G2.reduced = false;
            return n;
          }
        }
        return G2.emit(silKey, reduced);
      }
    };
    return G2;
  }
  function drawDisplayList(batch, list, x, y, colors, from = 0, to = list.n) {
    for (let i = from; i < to; i++) batch.rect(x + list.rx[i], y + list.ry[i], list.rw[i], list.rh[i], colors[list.key[i]]);
  }

  // engine/live/lamps.js
  init_batch();
  init_depth();
  var FLICKER = presetTable({
    steady: { base: 1, breath: 6e-3, breathS: 5.2, share: 0, wave: "none", hz: 0, amp: 0, reach: 1, duty: 1 },
    flame: { base: 1, breath: 6e-3, breathS: 5.2, share: 0.3, wave: "step", hz: 6, amp: 0.1, reach: 0.45, duty: 1, flame: true },
    gutter: { base: 0.4, breath: 0, breathS: 5.2, share: 0.6, wave: "drop", hz: 5, amp: 0.5, reach: 0.7, duty: 0.6, flame: true },
    pulse: { base: 0.4, breath: 0, breathS: 5.2, share: 0.6, wave: "sine", hz: 1 / 2.4, amp: 0, reach: 1, duty: 1 },
    neon: { base: 0.65, breath: 0, breathS: 5.2, share: 0.35, wave: "drop", hz: 12, amp: 0.25, reach: 1, duty: 0.94 },
    strobe: { base: 0, breath: 0, breathS: 5.2, share: 1, wave: "square", hz: 2, amp: 0, reach: 1, duty: 0.5 }
  });
  var LAMP_PRESETS = presetTable({
    wall: { model: "flame", radius: 80 },
    hanging: { model: "flame", radius: 64 },
    beacon: { model: "pulse", radius: 110, important: true },
    timed: { model: "flame", lit: false, timer: { duration: 8, gutter: 1.5, rearm: 2 } },
    remote: { model: "steady", lit: false, timer: { delay: 0.2, travel: 240 } },
    day: { model: "flame", radius: 80, daylight: true, cap: 0.3 }
  });
  var DAYLIGHT = Object.freeze({ intensity: 0.4, radius: 0.6, spill: 0.5, spillGain: 0.45, gi: 0.5, glass: 0.65, warm: 0.5, cap: 0.3 });
  var FIXTURES = presetTable({
    bracket: { w: 5, h: 7, arm: 5, post: 0 },
    post: { w: 5, h: 7, arm: 0, post: 22 },
    lantern: { w: 6, h: 8, arm: 0, post: 0 }
  });
  var TAU11 = Math.PI * 2;
  var OPTIONS25 = takes(
    "createLamp",
    "x y color radius intensity kind model lit preset igniteOn douseOn when proximity follow timer switch spill gi soft important name id seed fade flame colors z front lift scatter on aspect land events fixture daylight cap warm palette plane view unit",
    "",
    { proximity: "radius hold", timer: "delay travel duration rearm gutter", switch: "layer rects off steps", spill: "w h shape:pool|column gain dx dy color falloff onMaterial on", fixture: "preset w h arm post side colors glass emissive" }
  );

  // engine/live/movers.js
  init_batch();
  init_depth();
  init_scale();
  init_options();

  // engine/live/painted.js
  init_pixelbuf();
  init_depth();
  init_period();
  init_scale();
  init_options();

  // engine/live/part-stage.js
  var SH = 5;
  var BS = 1 << SH;
  var BM = BS - 1;
  var BN = BS * BS;

  // engine/live/painted.js
  var TAU12 = Math.PI * 2;
  var LIFT_ART_OPTIONS = takes("liftArt", "z where keep");
  var PAINTED_OPTIONS = takes("createPainted", "layer name art state x y anchor mode:z|over|under z tilt flip follow dx dy pad plane");
  var ROW_DRIFT_OPTIONS = takes("createRowDrift", "layer name x w tile:mirror|repeat field gain rows plane unit");
  var DEG4 = Math.PI / 180;
  var O2 = new Float32Array(2);
  var TS = { n: 0, m: new Uint8Array(0), d: new Uint8Array(0), use: new Uint8Array(0), on: 0, src: new Int32Array(0), u: new Float32Array(0), v: new Float32Array(0), om: new Uint8Array(0), od: new Uint8Array(0) };
  var TURN_ART_OPTIONS = takes("turnArt", "rim clean");
  var LOOP_ANGLES_OPTIONS = takes("loopAngles", "fps turns near min max");
  var PART_OPTIONS = takes("createPart", "layer name art state x y pivot parent at angles angle inherit tip mode:z|over|under z tilt react pad turn plane unit", "", { turn: "rim clean" });
  var FOLLOW_OPTIONS = takes("part.follow", "f z gain drag channel");
  var WARP_OPTIONS = takes("createWarp", "layer name x y w h art z pieces field axis pin amp gain heal bend hz phase cell drift stretch volume bulge react unit plane", "", { react: "reach gain f z" });

  // engine/live/gear.js
  init_options();
  init_batch();
  init_depth();
  var TAU13 = Math.PI * 2;
  var FLAT3 = 128 | 128 << 8;
  var BAKE_WHEEL_OPTIONS = takes(
    "bakeWheel",
    "r rim blades th spokeTone spokeTrim cogs disc hub hubTone hubTrim pin pinSize arm weight light squash steps seed colors trim",
    "",
    { cogs: "n out in w skew tone trim knob" }
  );
  var ROD_OPTIONS = takes("createRod", "pins len guide swing w boss head colors z front plane");

  // engine/live/movers.js
  var TAU14 = Math.PI * 2;
  var V0 = new Float64Array(8);
  var ROTOR_PRESETS = presetTable({
    sail: { look: "panel", blades: 4, width: 0.3, inner: 0.25, speed: 0.5, windGain: 0.9, hub: 1 },
    prop: { look: "blade", blades: 2, width: 0.3, inner: 0, speed: 9, windGain: 0, hub: 1 },
    wheel: { look: "rim", blades: 8, width: 0, inner: 0, speed: 0.8, windGain: 0, hub: 1 },
    mill: { look: "heavy", r: 48, speed: 0.4, blades: 8, th: 0.09, rim: [{ w: 0.17, boards: 16 }], cogs: { n: 24, out: 0.16, in: 0.05, w: 0.06, tone: 0.6 }, hub: 0.15, hubTone: 0.6 },
    buckets: {
      look: "heavy",
      r: 48,
      speed: 0.4,
      blades: 8,
      th: 0.08,
      rim: [{ w: 0.07, boards: 16, tone: 0.6 }, { w: 0.13, open: true }, { w: 0.07, boards: 8 }],
      cogs: { n: 24, out: 0, in: 0.24, w: 0.045, skew: 9, tone: 0.8 },
      hub: 0.15,
      hubTone: 0.6
    },
    cart: { look: "heavy", r: 14, blades: 10, th: [0.15, 0.1], rim: [{ w: 1, trim: true, tone: 0.4 }, { w: 0.18, boards: 5, tone: 0.6 }], hub: 0.24 },
    driver: { look: "heavy", r: 16, blades: 14, th: 0.06, rim: [{ w: 0.08, trim: true, tone: 0.75 }, { w: 0.1, tone: 0.5 }], hub: 0.18, pin: 0.42, arm: 0.2, weight: 0.24, spokeTone: 0.5 },
    helm: { look: "heavy", r: 16, speed: 0, blades: 8, th: 0.12, rim: [{ w: 0.2, boards: 8, form: "round", tone: 0.6 }], cogs: { n: 8, out: 0.36, w: 0.13, tone: 0.75 }, hub: 0.24, hubTrim: true },
    bicycle: { look: "heavy", r: 16, blades: 12, th: 1, spokeTone: 0.7, rim: [{ w: 0.1, trim: true, tone: 0.2, form: "round" }, { w: 1, tone: 0.9 }], hub: 2 },
    tyre: { look: "heavy", r: 11, blades: 5, th: [0.24, 0.3], rim: [{ w: 0.3, trim: true, tone: 0.3, form: "round" }, { w: 1, tone: 0.9 }], disc: 0.1, hub: 0.18, spokeTone: 0.8 },
    disc: { look: "heavy", r: 6, blades: 4, th: 0.5, disc: 0.1, rim: [{ w: 1, trim: true, tone: 0.7 }, { w: 0.14, tone: 0.5 }], hub: 0.3, spokeTone: 0.4 },
    cog: { look: "heavy", r: 16, blades: 5, th: 0.16, rim: [{ w: 0.2 }], cogs: { n: 15, out: 0.16, in: 0.1, w: 0.18, tone: 0.5 }, hub: 0.24 },
    crank: { look: "heavy", r: 12, blades: 0, rim: 0, pin: 0.99, arm: 0.2, hub: 0.24 }
  });
  var ROTOR_OPTIONS = takes("createRotor", "seed z front colors plane preset look x y r blades speed windGain inertia phase squash steps width inner hub th pin rim spokeTone spokeTrim cogs disc hubTone hubTrim pinSize arm weight light trim unit", "", { cogs: "n out in w skew tone trim knob" });
  var BODY_SHAPES = presetTable({
    none: [],
    crate: [[0, 0, 1, 1, 0.5], [0, 0, 1, 0.15, 0.7], [0, 0.85, 1, 0.15, 0.25]],
    hull: [[0, 0, 1, 0.2, 0.7], [0.04, 0.2, 0.92, 0.3, 0.45], [0.1, 0.5, 0.8, 0.28, 0.3], [0.2, 0.78, 0.6, 0.22, 0.15]],
    pod: [
      [0.22, 0, 0.56, 0.1, 0.85],
      [0.08, 0.1, 0.84, 0.14, 0.75],
      [0, 0.24, 1, 0.2, 0.6],
      [0.08, 0.44, 0.84, 0.14, 0.45],
      [0.22, 0.58, 0.56, 0.1, 0.3],
      [0.44, 0.68, 0.12, 0.12, 0.15],
      [0.34, 0.8, 0.32, 0.2, 0.35]
    ],
    buoy: [[0.4, 0, 0.2, 0.3, 0.85], [0.2, 0.3, 0.6, 0.4, 0.55], [0, 0.7, 1, 0.3, 0.3]]
  });
  var DRIFTER_OPTIONS = takes("createDrifter", "seed z front colors plane path x y dx dy speed mode:wrap|ping phase flip w h pad shape preset shade outline art bob draw unit", "", { bob: "amp period" });
  var BOBBER_OPTIONS = takes(
    "createBobber",
    "seed z front colors plane x y w h pad shape preset shade art outline bob sway lean windGain stiff damp pull press moor draw unit",
    "",
    { bob: "amp period", sway: "amp period" }
  );

  // engine/live/vehicle.js
  init_scale();
  init_options();
  init_depth();

  // engine/anim/shadow.js
  init_scale();
  init_options();
  init_lightenv();
  init_depth();
  var ROW = new Uint8Array(512);
  var FALL = new Float64Array(3);
  var SHADE_OPTIONS = often(takes("shadow", "flat skew alpha color lamp on"));
  var NOTHING = Object.freeze({});
  var SOIL = new Float64Array(2);
  var SEEN = new Float64Array(5);

  // engine/live/vehicle.js
  var TAU15 = Math.PI * 2;
  var V02 = new Float64Array(8);
  var ROUGH_ROAD_OPTIONS = takes("roughRoad", "high every seed period");
  var VEHICLE_OPTIONS = takes("createVehicle", "z front colors plane art shape draw w h x y rise face flip speed every behind gap span accel brake wheels wheel hitch ground joints lean tilt spring pad shade outline shadow unit", "", { joints: "every at kick", spring: "f z" });

  // engine/live/flipbook.js
  init_period();
  init_options();
  init_pixelbuf();
  var FLIPBOOK_OPTIONS = takes("createFlipbook", "layer name x y w h paint every hz solid plane loop kind");

  // engine/pixelcore.js
  init_air();

  // engine/live/stack.js
  init_options();
  var OPTIONS26 = takes("createStackProp", "stack state layer name x y yaw z tilt tip parent at inherit mode:z|over|under react pad plane unit");

  // engine/live/rides.js
  init_scale();
  init_options();
  var DECK_OPTIONS = takes("createDeck", "w h x y oneWay material lip tilt unit");
  var FLOW = new Float32Array(2);
  var FLOATER_OPTIONS = takes("createFloater", "z front colors plane water x w h draft stiff damp sink heel recoil speed accel drag stroke glide pitch tilt maxTilt ripple wake thud range drift row pad shape shade outline art draw unit");
  var SAFE_SPOT_OPTIONS = takes("createSafeSpot", "margin drop decks:ride|shore x y unit");

  // engine/fxkit/collide.js
  init_scale();
  init_options();
  var OPTIONS27 = takes("createCollider", "tilemap heightfields rects water mask spare reach");

  // engine/fxkit/matter.js
  init_scale();
  init_options();
  init_depth();
  init_pixelbuf();
  init_material();
  init_gl();
  var MATTER = Object.freeze({ EMPTY: 0, STONE: 1, SAND: 2, WATER: 3, OIL: 4, LAVA: 5, STEAM: 6, FIRE: 7, ICE: 8, WOOD: 9, ASH: 10, ACID: 11, GUNPOWDER: 12, PLANT: 13, SMOKE: 14, GRAVEL: 15, WALL: 31 });
  var MATTER_MAX = 1 << 21;
  var { EMPTY: EMPTY7, WALL } = MATTER;
  var BODY2 = 30;
  var DIR = 1 << 24;
  var DULL = 1 << 25;
  var OWN = 1 << 26;
  var LIT = 1 << 27;
  var FELL2 = 1 << 28;
  var LAID = 1 << 29;
  var MILD = 32;
  var EMPTY_CELL = MILD << 8;
  var WALL_CELL = WALL | MILD << 8;
  var BODY_CELL = BODY2 | MILD << 8;
  var RINGS = 16;
  var BEATS = Uint8Array.from({ length: 64 }, (_, n) => [2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64].reduce((a, b) => Math.abs(Math.log(b / Math.max(1, n))) < Math.abs(Math.log(a / Math.max(1, n))) ? b : a));
  var DRY = Object.freeze({ blend: (
    /** @type {'alpha'} */
    "alpha"
  ), lit: false, gain: 1, z: 0, air: false, on: null, absorb: 1, ramp: null });
  var frozen3 = (q) => {
    for (const v of Object.values(
      /** @type {any} */
      q
    )) if (v && typeof v === "object") frozen3(v);
    return Object.freeze(q);
  };
  var MATTER_PRESETS = frozen3(
    /** @type {Record<string, Stuff>} */
    {
      stone: { kind: "solid", heat: 0.16, glows: "lava", tough: 0.5, breaks: "gravel", opaque: true, grain: [7, 4], shades: [1, 6] },
      gravel: { kind: "grains", weight: 26, pace: 8, slide: 0.55, roll: 0.5, heat: 0.12, glows: "lava", tints: "stone", hot: [190, "around"], soaks: true },
      sand: { kind: "grains", weight: 26, pace: 8, slide: 0.75, roll: 0.8, heat: 0.12, glows: "lava", hot: [200, "around"], soaks: true },
      ash: { kind: "grains", weight: 11, pace: 3, fall: 0.6, slide: 0.7, roll: 0.9, heat: 0.06, hot: [200, "smoke"], soaks: true },
      gunpowder: { kind: "grains", weight: 17, pace: 8, slide: 0.7, roll: 0.7, heat: 0.1, hot: [110, "burning"], burn: { ticks: [6, 6], flame: 0.3, catches: 0.5, bang: true } },
      water: { kind: "liquid", weight: 10, pace: 8, heat: 0.38, hot: [150, "steam"], cold: [12, "ice"], grain: [14, 3], shades: [7, 5, 3, 2] },
      oil: { kind: "liquid", weight: 8, pace: 8, flow: 0.9, heat: 0.19, hot: [145, "burning"], burn: { ticks: [90, 0], flame: 0.16, catches: 0.5 }, grain: [6, 2], shades: [6, 4, 3, 2], creep: 0.6, carry: 3 },
      acid: { kind: "liquid", weight: 12, pace: 7, heat: 0.3, hot: [180, "smoke"], harms: true, grain: [3, 3], shades: [7, 5, 4, 3], shine: 60 },
      lava: { kind: "liquid", weight: 27, pace: 5, fall: 0.92, flow: 0.5, heat: 0.5, temp: 250, keeps: 250, cold: [110, "stone"], harms: true, look: "melt", crust: 170, lights: 1, shine: 150, grain: [9, 5], veins: true, shades: [6, 5, 4, 3], carry: 3 },
      steam: { kind: "gas", temp: 120, fall: 0.92, flow: 0.5, life: [100, 126], then: ["empty", "water", 0.27] },
      smoke: { kind: "gas", fall: 0.8, flow: 0.5, life: [60, 126], then: ["empty", "empty", 0] },
      fire: { kind: "gas", heat: 0.47, temp: 220, fall: 0.95, flow: 0.3, life: [12, 30], then: ["empty", "smoke", 0.16], harms: true, kindles: true, look: "blaze", lights: 1, shine: 200, tints: "lava" },
      ice: { kind: "solid", heat: 0.3, temp: 4, hot: [44, "water"], tough: 0.2, breaks: null, grain: [7, 3], shades: [2, 5], cap: 2 },
      wood: { kind: "solid", heat: 0.1, hot: [118, "burning"], burn: { ticks: [170, 160], flame: 0.13, catches: 0.03, leaves: "ash", share: 0.35 }, tough: 0.35, breaks: "ash", grain: [11, 1], shades: [1, 6] },
      plant: { kind: "solid", heat: 0.1, hot: [100, "burning"], burn: { ticks: [16, 30], flame: 0.22, catches: 0.6, leaves: "ash", share: 0.12 }, tough: 0.1, breaks: null, crowd: 3, grain: [3, 2], shades: [1, 4], cap: 2 }
    }
  );
  var MATTER_REACTIONS = frozen3(
    /** @type {[string, string, string, string, number][]} */
    [
      ["lava", "water", "gravel", "steam", 0.43],
      ["lava", "acid", "gravel", "smoke", 0.43],
      ["lava", "ice", "lava", "water", 0.25],
      ["lava", "oil", "lava", "burning", 0.35],
      ["lava", "wood", "lava", "burning", 0.1],
      ["lava", "plant", "lava", "burning", 0.3],
      ["lava", "gunpowder", "lava", "burning", 0.8],
      ["fire", "oil", "fire", "burning", 0.8],
      ["fire", "wood", "fire", "burning", 0.08],
      ["fire", "plant", "fire", "burning", 0.5],
      ["fire", "gunpowder", "fire", "burning", 0.9],
      ["fire", "water", "smoke", "water", 0.47],
      ["fire", "ice", "empty", "water", 0.15],
      ["steam", "ice", "water", "ice", 0.1],
      ["water", "plant", "plant", "plant", 0.06],
      ["acid", "water", "water", "water", 0.02],
      ["acid", "stone", "smoke", "empty", 0.012],
      ["acid", "gravel", "smoke", "empty", 0.03],
      ["acid", "sand", "smoke", "empty", 0.03],
      ["acid", "ash", "smoke", "empty", 0.2],
      ["acid", "wood", "smoke", "empty", 0.05],
      ["acid", "plant", "smoke", "empty", 0.2],
      ["acid", "ice", "water", "empty", 0.1],
      ["acid", "gunpowder", "smoke", "empty", 0.1]
    ]
  );
  var SLAB_OPTIONS = often(takes("slabAt", "front back inset", "round"));
  var SLAB_DEPTH = 0.03;
  var MATTER_OPTIONS = takes(
    "createMatter",
    "x y w h cell layer name as renderer colors materials reactions z cut glow casts drift onBlast sleep seed unit above plane",
    "",
    { cut: "rim ramps behind shade", glow: "power radius color max", above: "front back inset round" }
  );
  var DRAIN_OPTIONS = takes("matter.drain", "x y w h only rate");
  var SOURCE_OPTIONS = takes("matter.source", "x y w h put rate only vx vy spread on remove");
  var MATTER_FS = (
    /* glsl */
    `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
uniform usampler2D u_cells;   // what each cell shows
uniform usampler2D u_looks;   // 256 x 2: class, material, shade, glow; of what material it is, whatever it shows
uniform usampler2D u_forms;   // 32 x 3: shades by place; the material's light props, its occluder byte, its kind; the rows where a liquid's shades change, px it simmers + 16 when the rows are its own + 32 when it is seen through
uniform sampler2D u_pal;      // 8 x 32: shade 0 dark .. 7 light, material
uniform usampler2D u_ponds;   // of each column: the level of the pond in it + 1 (0: none), the row under it, twice the columns to its nearer end (+ 1: the right one), how far it reaches toward the viewer (4096: all the way)
uniform usampler2D u_falls;   // a row for 16 cells: how much liquid falls through each column, 128 = a cell a tick
uniform ivec2 u_run;          // how far the marks in it have come down; after how many cells they come round
uniform ivec3 u_size;         // cells across and down, px a cell
uniform vec2 u_z;             // depth; that of what is in the air: right in front of the back wall, so that a grain drags no shadow
uniform ivec4 u_above;        // a slab seen from above: px its front face is lower, its far edge higher, its sides come in, its heaps are round
uniform ivec4 u_rings[${RINGS}];   // where something fell into a liquid: cell, ticks since then (0: none), how far its ring gets
uniform int u_extras;         // 1 more than one liquid is there, 2 one that is on fire, 4 a ring, 8 a pond
uniform int u_beat;           // sixths of a tick, and the share of a turn that what simmers has done
uniform float u_turn;
layout(location = 0) out vec4 o_albedo;
layout(location = 1) out vec4 o_aux;
layout(location = 2) out vec4 o_mat;
const uint LAYER = 1u, LOOSE = 2u, RUNS = 3u, MELT = 4u, CLOUD = 5u, BLAZE = 6u, MASS = 7u, HOT = 8u, EMBER = 9u;
const ivec2 NEAR[13] = ivec2[13](ivec2(0), ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1), ivec2(1, 1), ivec2(-1, 1), ivec2(1, -1), ivec2(-1, -1), ivec2(2, 0), ivec2(-2, 0), ivec2(0, 2), ivec2(0, -2));
uvec4 at(ivec2 p) { return texelFetch(u_looks, ivec2(int(texelFetch(u_cells, clamp(p, ivec2(0), u_size.xy - 1), 0).r), 0), 0); }
ivec4 form(uint m, int row) { return ivec4(texelFetch(u_forms, ivec2(int(m), row), 0)); }
bool gap(uint k) { return k == 0u || k == CLOUD || k == BLAZE; }
/** the tone 0 .. 3 of a cell of a liquid that is not falling, else -1 */
int tone(uvec4 c) { return c.r == RUNS && c.b < 4u ? int(c.b) : c.r == MELT && c.b > 1u && c.b < 6u ? int(c.b) - 2 : -1; }
/** a liquid on its way down */
bool falls(uvec4 c) { return (c.r == RUNS || c.r == MELT) && tone(c) < 0 && !(c.r == MELT && c.b < 2u); }
/** how much comes down at p: it changes evenly from one row to the next, and is the most of three columns */
float pours(ivec2 p) {
  float y = (float(p.y) + 0.5) / 16.0 - 0.5, n = 0.0;
  int a = int(floor(y)), hi = textureSize(u_falls, 0).y - 1;
  for (int i = -1; i < 2; i++) {
    int x = clamp(p.x + i, 0, u_size.x - 1);
    n = max(n, mix(float(texelFetch(u_falls, ivec2(x, clamp(a, 0, hi)), 0).r), float(texelFetch(u_falls, ivec2(x, clamp(a + 1, 0, hi)), 0).r), y - float(a)));
  }
  return n;
}
uint chance(int a, int b) { uint h = uint(a) * 0x27D4EB2Du ^ uint(b) * 0x165667B1u; h = (h ^ (h >> 15)) * 0x2C1B3C6Du; return h ^ (h >> 12); }
bool same(uvec4 q, uvec4 c) { return q.r == c.r && q.g == c.g; }
float firm(ivec2 p) { uint k = at(p).r; return k == LAYER || k >= MASS ? 1.0 : 0.0; }
float rnd(ivec3 v) {
  uint h = uint(v.x) * 0x27D4EB2Du ^ uint(v.y) * 0x165667B1u ^ uint(v.z) * 0x9E3779B1u;
  h = (h ^ (h >> 15)) * 0x2C1B3C6Du; h = (h ^ (h >> 12)) * 0x297A2D39u;
  return float((h ^ (h >> 15)) & 4095u) / 4096.0;
}
/** soft patches, 0 .. 1 */
float soft(vec2 p, int s) {
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(rnd(ivec3(i, s)), rnd(ivec3(i + ivec2(1, 0), s)), f.x), mix(rnd(ivec3(i + ivec2(0, 1), s)), rnd(ivec3(i + 1, s)), f.x), f.y);
}
/** where the pattern of a liquid that simmers is read: each place goes round in a small circle, with a phase of its own */
ivec2 wander(ivec2 p, uint m) {
  int a = form(m, 2).a & 15;
  if (a == 0) return p;
  float w = 6.2831853 * (u_turn + 0.5 * soft(vec2(p) * 0.03, 7 + int(m)));   // (more of a turn from place to place would tear it into hairs)
  return p + ivec2(round(vec2(cos(w), 0.7 * sin(w)) * float(a)));
}
/** the tone that shows in cell p, when it is of the same liquid as c, else -1: what simmers is read a little way off */
int seen(ivec2 p, uvec4 c) {
  uvec4 q = at(p), o = at(wander(p, c.g));
  return q.g != c.g ? -1 : o.g == c.g && tone(o) >= 0 ? tone(o) : tone(q);
}
/** How far the border under a depth of \`gap\` rows strays from its row in column x: a slow wave that drifts, up to two thirds of that depth and
 *  six cells at most. A border of one row holds still: that is the line of light at the surface */
int stray(int x, int gap, int s) {
  float w = 6.2831853 * u_turn, a = min(6.0, 0.7 * float(gap - 1));
  if (a <= 0.0) return 0;
  vec2 o = 0.7 * vec2(cos(w), sin(w));
  float n = 3.0 * soft(vec2(float(x) * 0.04, 0.0) + o, s) + 1.4 * soft(vec2(float(x) * 0.14, 0.0) - o, s + 40) - 2.2;
  return int(floor(a * clamp(n, -1.0, 1.0) + 0.5));
}
/** 0 nothing that stands (air, gas, what is in flight) · 1 a liquid · 2 a solid, a heap · 3 the scene's own rock */
int stands(uvec4 c) { return c.r == LAYER ? 3 : gap(c.r) || c.r == LOOSE || falls(c) ? 0 : c.r == RUNS || c.r == MELT || c.r == EMBER ? 1 : 2; }
/** what cell p shows, by its number */
uint code(ivec2 p) { return texelFetch(u_cells, clamp(p, ivec2(0), u_size.xy - 1), 0).r; }
/** Of what a cell of a liquid is, on fire or not: the material, the first of its eight codes, its code on fire (one of the eight: it
 *  does not burn). kin(): is cell p of that liquid? */
uvec4 who(ivec2 p) { return texelFetch(u_looks, ivec2(int(code(p)), 1), 0); }
bool kin(ivec2 p, uvec4 me) { uint c = code(p); return c - me.g < 8u || c == me.b; }
/** What stands in cell p, which shows c: as stands(), but a cell of a liquid that has just come down and lies on something is part
 *  of what lies there, unless a fall comes down on it */
int lies(ivec2 p, uvec4 c) { int n = stands(c); return n == 0 && falls(c) && stands(at(p + ivec2(0, 1))) > 0 && pours(p) < 3.0 ? 1 : n; }
/** A film is a liquid nine cells deep at most that lies flat on something, another liquid or a floor. How many columns are there
 *  from cell p to its edge, on the left and on the right? 99: none within \`far\`, a bank, a ledge, or it is no film */
ivec2 rims(ivec2 p, int far) {
  ivec2 r = ivec2(99);
  uvec4 me = who(p);
  int n = 1;
  while (n < 10 && kin(p + ivec2(0, n), me)) n++;
  if (n > 9) return r;
  for (int e = -1; e < 2; e += 2) {
    ivec2 q = p;
    for (int i = 1, miss = 0; i <= far; i++) {
      q.x += e;
      // (it follows the film up and down)
      int o = kin(q, me) ? 0 : kin(q - ivec2(0, 1), me) ? -1 : kin(q + ivec2(0, 1), me) ? 1 : kin(q - ivec2(0, 2), me) ? -2 : kin(q + ivec2(0, 2), me) ? 2 : 9;
      if (o < 9) { q.y += o; miss = 0; continue; }
      if (stands(at(q)) > 1 || (stands(at(q + ivec2(0, 1))) == 0 && stands(at(q + ivec2(0, n))) == 0 && stands(at(q + ivec2(0, n + 1))) == 0)) break;
      if (++miss < 4) continue;
      // (it lies level out to there; the shallow end of a pool on a sloping bank is no edge)
      ivec2 z = q - ivec2(4 * e, 0);
      int c = 0;
      while (c < 12 && kin(z + ivec2(0, c), me)) c++;
      if (abs(z.y + c - p.y - n) < 3) { if (e < 0) r.x = i - 3; else r.y = i - 3; }
      break;
    }
  }
  return r;
}
/** Does a ring run over the surface here, \`back\` cells behind the middle? 0 no, 1 one that fades, 2 a fresh one, -1 the hollow
 *  inside one */
int ringed(ivec2 p, float back) {
  int n = 0;
  if ((u_extras & 4) != 0) for (int i = 0; i < ${RINGS}; i++) {
    ivec4 g = u_rings[i];
    if (g.z == 0 || abs(g.y - 1 - p.y) > 4) continue;
    vec2 v = vec2(float(p.x - g.x + 1), back);
    float old = float(g.z) * 0.4 / float(g.w), wide = 0.55 * (abs(v.x) + 2.2 * abs(v.y)) / max(length(v), 0.1), d = length(v) - float(g.z) * 0.4;
    // (whole when it is fresh, then arcs of an eighth of a turn, fewer and fewer)
    if (d > wide || d < -3.0 * wide || rnd(ivec3(int(floor(atan(v.y, v.x) * 1.2732 + 8.0)), i, g.x)) < old * 1.1 - 0.35) continue;
    if (d > -wide) n = max(n, old < 0.55 ? 2 : 1); else if (n == 0) n = -1;
  }
  return n;
}
/** A liquid in cell p, which shows c, \`more\` rows deeper than that, where so much comes down: its shade; 1 at its surface, 2 in
 *  the air. A fall: lanes two or three cells wide, in each marks 14 long that come down with it, a step lighter or darker than
 *  the body, a few two; its border is lighter, and a lane goes on into the pool to a depth of its own. A body: its surface, what
 *  is just under it, the middle, the deep part, streaked by the tone of its cells. Holes that come up through a fall are no surface */
ivec2 liquid(ivec2 p, uvec4 c, int more, float pour) {
  ivec4 f = form(c.g, 0), rows = form(c.g, 2);
  int s = int(c.b), melt = c.r == MELT ? 1 : 0, air = form(c.g, 1).a - 1;   // (the shade it has in the air, -1: none of its own)
  int lane = p.x * 2 / 5;
  if (pour > 3.0 + float(chance(lane, 3) % 20u)) {
    int y = p.y - u_run.x + int(chance(lane, 7) % 97u), h = int(chance(lane, (y - u_run.y * int(floor(float(y) / float(u_run.y)))) / 14 + 11) % 16u);
    bool side = pours(p - ivec2(3, 0)) < 2.0 || pours(p + ivec2(3, 0)) < 2.0;
    return ivec2((air < 0 ? f.z + melt : air) + (h < 5 ? -1 : h < 9 ? 0 : h < 15 ? 1 : 2) + (side && h > 8 && h < 15 ? 1 : 0), 2);
  }
  // (rows of its own: their edges waver with the tone, so the count goes on by as much as a tone may take off)
  bool own = (rows.a & 16) != 0;
  int over = 0, under = 0, open = pour > 4.0 ? 4 : 0, last = rows.z + 6 + (own ? 3 * rows.z / 14 : 0);
  for (int i = 1, miss = 0; i <= last; i++) { if (same(at(p - ivec2(0, i)), c)) { over = i; miss = 0; } else if (++miss > open) break; }
  for (int i = 1, miss = 0; i < 4; i++) { if (same(at(p + ivec2(0, i)), c)) { under = i; miss = 0; } else if (++miss > open / 2) break; }
  if (falls(c) && over + under == 0) return ivec2((air < 0 ? f.y : air) + (c.b == 7u ? 1 : c.b == 4u ? -1 : 0), 2);   // a drop
  over += more;
  if ((rows.a & 32) != 0 && over > 0) return ivec2(-1, 0);          // (seen through: drawFx tints what shows here)
  // a tone that stands alone gives way to those round it: marks are two cells at least
  int t = tone(c), kin = 0, sum = 0, all = 0;
  if (t >= 0) {
    t = seen(p, c);
    for (int i = 1; i < 5; i++) { int u = seen(p + NEAR[i], c); if (u >= 0) { all++; sum += u; if (u == t) kin++; } }
    if (all > 1 && kin < 2) t = (sum + all / 2) / all;
  } else if (falls(c)) t = melt == 1 ? s - 5 : s - 4;                 // (it came down in this tick, and is in the body)
  int deep = own && over > 0 && t >= 0 ? max(1, over + (3 - 2 * t) * rows.z / 14) : over;
  int border = int(c.g) * 3 + 50;
  int base = deep < rows.x + stray(p.x, rows.x, border) ? f.x : deep < rows.y + stray(p.x, rows.y - rows.x, border + 1) ? f.y : deep < rows.z + stray(p.x, rows.z - rows.y, border + 2) ? f.z : f.w;
  if (melt == 1) s = s < 2 ? 1 + s : over < 2 ? base : t == 3 ? (own ? min(7, base + 2) : 6) : t == 2 ? (own ? min(7, base + 1) : 5) : base - (t == 0 ? 1 : 0);
  else if (over + under < 3) s = over > 0 ? f.z + (t == 3 ? 1 : 0) : t == 3 ? f.x : f.y;   // a film has glints, not a line of light
  else s = base + (over > 0 && t == 3 ? 1 : 0);
  return ivec2(s, over == 0 ? 1 : 0);
}
/** how bright a melt of shade s is itself */
float heat(int s) { return s > 4 ? 1.0 : s == 4 ? 115.0 / 150.0 : s == 3 ? 95.0 / 150.0 : 0.4; }
/** Flames and clouds at p: a cell is as wide as it is young, five px, then two, then one, and what is close together is one shape.
 *  Material, shade, 1 for flames, glow; shade -1: none here */
ivec4 gases(ivec2 p, out vec2 n) {
  float fire = 0.0, thick = 0.0; vec2 g = vec2(0.0); uvec4 near = uvec4(0u); uint m = 0u, c = at(p).r;
  n = vec2(0.0);
  for (int i = 0; i < 13; i++) {
    uvec4 q = at(p + NEAR[i]);
    float a = i == 0 ? 3.0 : i < 5 ? 2.0 : 1.0;
    if (q.r == BLAZE) { fire += a * (0.4 + 0.2 * float(q.b)); if (near.r == 0u) near = q; }
    else if (q.r == CLOUD && (q.b > 1u || i == 0 || (q.b == 1u && (i == 1 || i == 3 || i == 5)))) { thick += a; g -= vec2(NEAR[i]) * a; if (m == 0u) m = q.g; }
  }
  if (c == BLAZE || fire > 1.9) return ivec4(near.g, fire < 1.5 ? 3 : fire < 3.0 ? 4 : fire < 5.0 ? 5 : fire < 8.0 ? 6 : 7, 1, near.a);   // (the flame nearest to it says in which colours)
  if (thick <= 0.9) return ivec4(0, -1, 0, 0);
  if (dot(g, g) > 4.0) n = normalize(g) * 0.55;
  return ivec4(m, thick < 3.5 ? 0 : thick < 9.0 ? 4 : 7, 0, at(p).r == CLOUD ? int(at(p).a) : 0);
}
void put(uint m, int s, float z, float emis, float occ, vec2 n) {
  if (emis > 0.0 && occ < 0.5) occ = 1.0 / 255.0;                  // (occluder byte 1: it glows, but gives the global light none)
  o_albedo = vec4(texelFetch(u_pal, ivec2(clamp(s, 0, 7), int(m)), 0).rgb, occ);
  o_aux = vec4(z, emis, (n * 127.0 + 128.0) / 255.0);
  o_mat = vec4(float(form(m, 1).r) / 255.0, 0.0, 0.0, 0.0);
}
/** the section itself, cell by cell; false: nothing is there */
bool section(ivec2 p) {
  uvec4 c = at(p);
  if (c.r == LAYER) return false;
  float pour = pours(p);
  if (gap(c.r) && pour > 1.0) {
    // the cells of a fall have gaps between them: they are closed
    uvec4 a = c, b = c;
    int i = 1, j = 1;
    for (; i < 8; i++) { a = at(p - ivec2(0, i)); if (!gap(a.r)) break; }
    if (a.r == RUNS || a.r == MELT) {
      for (; j < 8; j++) { b = at(p + ivec2(0, j)); if (!gap(b.r)) break; }
      if (same(a, b) && i + j < 9) c = a;
    }
  }
  uint k = c.r, m = c.g;
  int s = int(c.b);
  float emis = float(c.a) / 255.0, occ = 0.0;
  vec2 n = vec2(0.0);
  bool air = false;
  if (k == RUNS || k == MELT) {
    ivec2 l = liquid(p, c, 0, pour);
    if (l.x < 0) return false;
    s = l.x; air = l.y == 2 && falls(c) || (form(m, 2).a & 32) != 0;   // (a surface that is seen through drags no shadow either)
    if (l.y == 1 && k == RUNS) { ivec2 e = rims(p, 6); if (min(e.x, e.y) < 3) s = 7; }
    if (k == MELT) emis *= heat(s);
    if (l.y == 1) n = vec2(0.0, -0.8);
  } else if (gap(k)) {
    uvec4 u = at(p + ivec2(0, 1));
    if (u.r == RUNS && !falls(u) && pour < 3.0 && ringed(p + ivec2(0, 1), 0.0) > 0) { put(u.g, form(u.g, 0).x, u_z.x, float(u.a) / 255.0, 0.0, vec2(0.0, -0.8)); return true; }
    ivec4 g = gases(p, n);
    if (g.y < 0) return false;
    m = uint(g.x); s = g.y; emis = float(g.a) / 255.0; air = true;
  } else {
    // grains, rock, ice, wood: the side of a mass that faces out, one of eight directions
    float a = firm(p + ivec2(-1, -1)), b = firm(p + ivec2(0, -1)), d = firm(p + ivec2(1, -1)), e = firm(p + ivec2(-1, 0)), f = firm(p + ivec2(1, 0)),
          g = firm(p + ivec2(-1, 1)), h = firm(p + ivec2(0, 1)), l = firm(p + ivec2(1, 1));
    vec2 q = vec2((d + 2.0 * f + l) - (a + 2.0 * e + g), (g + 2.0 * h + l) - (a + 2.0 * b + d));
    if (k >= MASS && dot(q, q) > 1.0) { vec2 u = abs(q); n = -normalize(vec2(u.x > u.y * 0.42 ? sign(q.x) : 0.0, u.y > u.x * 0.42 ? sign(q.y) : 0.0)) * 0.72; }
    if (k == MASS && b < 0.5) s += form(m, 0).r;
    if (k == HOT) occ = 1.0; else if (k == MASS) occ = float(form(m, 1).g) / 255.0;
  }
  put(m, s, air || k == LOOSE ? u_z.y : u_z.x, emis, occ, n);
  return true;
}

// ---- the slab seen from above
/** A lump of grains on its way down, through the air or a liquid: it is thin, there is a gap under it, and it is narrow or the
 *  gap is large. (A heap that sinks has a gap under it too, a small one, and it is wide) */
bool aloft(ivec2 p) {
  int i = 1;
  while (i < 13 && stands(at(p + ivec2(0, i))) > 1) i++;
  if (i == 13) return false;
  bool l = false, r = false, all = true;
  for (int n = 1; n < 9; n++) { if (stands(at(p - ivec2(n, 0))) < 2) l = true; if (stands(at(p + ivec2(n, 0))) < 2) r = true; }
  for (int n = 1; n < 10; n++) if (stands(at(p + ivec2(0, i + n))) > 1) all = false;
  return all || (l && r);
}
/** the nearest cell of a film that lies on the liquid in cell p, up to three columns away on side e; p: there is none */
ivec2 beside(ivec2 p, uvec4 me, int e) {
  for (int i = 1; i < 4; i++) for (int j = -2; j < 2; j++) {
    ivec2 q = p + ivec2(e * i, j);
    uint c = code(q);
    if (c == 0u || c - me.g < 8u || c == me.b || lies(q, at(q)) != 1) continue;
    uvec4 it = who(q);
    int n = 1;
    while (n < 10 && kin(q + ivec2(0, n), it)) n++;
    if (kin(q + ivec2(0, n), me)) return q;
  }
  return p;
}
/** does the liquid in cell p lie on another one, less than ten cells deep? */
bool afloat(ivec2 p, uvec4 me) {
  if ((u_extras & 1) == 0) return false;
  int n = 1;
  while (n < 10 && kin(p + ivec2(0, n), me)) n++;
  return n < 10 && stands(at(p + ivec2(0, n))) == 1;
}
/** 1 where the surface in cell p is a cell higher than one within six columns: rain leaves its top row half full, and the pattern
 *  on a surface goes by the row under it. It shifts with a wave, not with every drop */
int loose(ivec2 p, bool melt) {
  uint first = who(p).g, calm = melt ? 6u : 4u;                       // (its first codes: those of a cell that does not fall)
  for (int i = 1; i < 7; i++) {
    ivec2 l = p - ivec2(i, 0), r = p + ivec2(i, 0);
    if ((code(l) - first >= calm && lies(l, at(l)) == 0) || (code(r) - first >= calm && lies(r, at(r)) == 0)) return 1;
  }
  return 0;
}
/** as many columns from its edge a film fills the depth of the slab */
int reaches() { return min(80, int(1.2 * float(u_above.x + u_above.y) / float(u_size.z)) + 1); }
/** How far inside the edge of a film is a place k px deep in the slab, in px; less than 0: the film does not get there. While it is
 *  small it is an oval, as deep as it is wide; its edge is uneven */
float inside(ivec2 r, int x, int k) {
  if (r.x > 90 && r.y > 90) return 99.0;
  int F = u_above.x, B = max(1, u_above.y);
  int far = reaches();
  float mid = 0.5 * float(F + B), a = 0.5 * float(min(r.x, far) + min(r.y, far)), u = 1.0 - float(min(r.x, r.y)) / a, v = k < F ? float(F - k) / float(F) : float(k - F) / float(B);
  return (min(1.1, 0.42 * a * float(u_size.z) / mid) * sqrt(1.0 - u * u) + 0.18 * (soft(vec2(x, k) * vec2(0.13, 0.12), 5) - 0.5) - v) * mid;
}
/** how far from the middle depth k is, 1: at the front, at the back · px by which a heap is lower there than in the middle */
float off(int k) { return k < u_above.x ? 1.0 - float(k) / float(u_above.x) : float(k - u_above.x) / float(max(u_above.y, 1)); }
int lower(int k) { float d = off(k); return int(float(u_above.w) * d * d + 0.5); }
/** How far from the middle a liquid reaches, px of depth: a pool all the way, a thread that runs down a slope is a thread */
int reach(ivec2 p) { int n = 0; for (int i = 0; i < 13; i++) if (stands(at(p + NEAR[i])) == 1) n++; return n < 6 ? 2 : n < 8 ? 6 : 99; }
/** a mark on a heap: two cells beside each other that are both dark, or both light */
int speck(ivec2 p, uint m) { ivec2 e = ivec2(p.x & ~1, p.y); uvec4 a = at(e), b = at(e + ivec2(1, 0)); return a.g != m || b.g != m || a.r != MASS || b.r != MASS ? 0 : a.b < 3u && b.b < 3u ? -1 : a.b > 5u && b.b > 5u ? 1 : 0; }
/** the row of the ground in column x, near row y */
int ground(int x, int y) { int v = y - 6; while (v < y + 7 && stands(at(ivec2(x, v))) < 2) v++; return v; }
/** flames of the row of them at depth k */
bool flames(ivec2 q, int k, int shift) {
  ivec2 p = ivec2(q.x + shift, q.y - u_above.x + k); vec2 n;
  if (p.y < 0 || p.x < 0 || p.x >= u_size.x * u_size.z || p.y >= u_size.y * u_size.z) return false;
  ivec4 g = gases(p / u_size.z, n);
  if (g.y < 0 || g.z == 0) return false;
  put(uint(g.x), g.y, u_z.x + ${SLAB_DEPTH} * float(k) / float(u_above.x + u_above.y), float(g.a) / 255.0, 0.0, n);
  return true;
}
/** How far inside the edge of a pond is a place k px deep in the slab, px; less than 0: there stands the heap */
float pond(ivec4 w, int x, int k) { return (float(w.w) / 4096.0 + 0.18 * (soft(vec2(x, k) * vec2(0.13, 0.12), 5) - 0.5) - off(k)) * 0.5 * float(u_above.x + u_above.y); }
/** the same for the liquid in cell p; 99: it is no pond */
float pondAt(ivec2 p, int x, int k) {
  if ((u_extras & 8) == 0) return 99.0;
  ivec4 w = ivec4(texelFetch(u_ponds, ivec2(p.x, 0), 0));
  return w.x > 0 && p.y > w.x - 20 && p.y < w.y ? pond(w, x, k) : 99.0;
}
/** Before and behind a pond the heap looks as it does beside it, in the mirror, down to the bed: the cell to show for cell p */
ivec2 beyond(ivec2 p, ivec4 w) {
  int d = w.z / 2, e = (w.z & 1) == 0 ? -1 : 1; ivec2 o = p + ivec2(e * (2 * d - 1), 0);
  for (int i = 0; i < 6 && stands(at(o)) != 2; i++) o = p + ivec2(e * d, i);
  return o;
}
/** Does a heap glow at cell p, k px deep? 1 as far toward the viewer as the liquid beside it that heats it, 0 farther, 2: there is no liquid */
int glows(ivec2 p, int x, int k) {
  int g = 2;
  for (int i = 0; i < 13; i++) { ivec2 t = p + NEAR[i]; if (stands(at(t)) == 1) { g = 0; if (pondAt(t, x, k) >= 0.0 && abs(k - u_above.x) <= reach(t) * u_size.z) return 1; } }
  return g;
}
void slab(ivec2 q) {
  int F = u_above.x, D = F + u_above.y, W = u_size.x * u_size.z, H = u_size.y * u_size.z, hit = D + 1, what = 0, more = 0;
  bool through = false; uint film = 0u; ivec2 ends = ivec2(99); float edge = 99.0, pit = 99.0; int wall = 0; bool heap = false, crest = false;   // (heap: what stands round a pond; crest: its edge toward the viewer)
  uvec4 c = uvec4(0u); ivec2 r = ivec2(0);
  for (int k = 0; k <= D; k++) {
    int side = u_above.z * k / D, y = q.y - F + k;
    if (q.x < side || q.x > W - 1 - side) break;
    if (y < 0) continue;
    if (y >= H) { hit = k; what = 3; break; }
    ivec2 p = ivec2(q.x, y) / u_size.z; uvec4 a = at(p); int b = lies(p, a); more = 0;
    if (b == 0 || (b == 2 && form(a.g, 1).b == 1 && aloft(p))) continue;
    if (b == 1 || (b == 2 && (u_extras & 8) != 0)) {
      float e0 = pondAt(p, q.x, k); ivec4 w = e0 < 0.0 ? ivec4(texelFetch(u_ponds, ivec2(p.x, 0), 0)) : ivec4(0);
      if (b == 1) pit = e0;
      if (e0 < 0.0 && (b == 1 || (w.z > 0 && p.y >= w.x))) {
        // round a pond stands the heap: at the shore as high as the pond is, from there it falls toward the front and the back
        float far = -e0 / (0.5 * float(u_above.x + u_above.y)), t = far / max(0.05, 1.0 - off(k) + far);
        int rim = (w.x - 1) * u_size.z + int(float(u_above.w) * t * t + 0.5);
        if (y < rim) continue;
        ivec2 o = beyond(p, w);
        if (stands(at(o)) == 2) { hit = k; what = 2; c = at(o); r = o; heap = true; crest = y == rim; break; }
      }
    }
    if (b == 2 && u_above.w > 0) {                                 // a heap is round: here it is what the middle is so much higher up
      int l = lower(k); ivec2 o = ivec2(q.x, max(0, y - l)) / u_size.z; uvec4 e = at(o); int g = stands(e);
      if (g == 0) continue;
      if ((u_extras & 8) != 0 && g < 3 && pondAt(o, q.x, k) < 0.0) {   // (under a pond that does not come so far; a stream just ends)
        ivec4 w = ivec4(texelFetch(u_ponds, ivec2(o.x, 0), 0));
        if (w.z == 0 && g == 1) continue;
        if (w.z > 0 && (g == 1 || o.y >= w.x)) { ivec2 t = beyond(o, w); if (stands(at(t)) != 2) t = p; hit = k; what = 2; c = at(t); r = t; heap = true; break; }
      }
      if (g == 1) { more = l / u_size.z; b = 1; }
      if (g < 3) { a = e; p = o; }
    }
    if (b == 1) {
      uvec4 me = who(p);
      if (abs(k - F) > 2 && !afloat(p, me) && abs(k - F) > reach(p) * u_size.z) continue;
      // (a slit in a film, a few columns in which none of it lies just now, is film too)
      if ((u_extras & 1) != 0 && lies(p - ivec2(0, 1), at(p - ivec2(0, 1))) == 0) {
        ivec2 l = beside(p, me, -1), o = l.x == p.x ? p : beside(p, me, 1);
        if (o.x != p.x && o.x - l.x < 5 && who(l).r == who(o).r) {
          ivec2 e = rims(l, reaches());
          int up = k - (p.y - l.y) * u_size.z;
          if (up >= 0 && inside(e, q.x, up) >= 0.0) { k = up; p = l; a = at(p); me = who(p); film = me.r; ends = e; }
        }
      }
      if (me.r != film) { film = me.r; ends = rims(p, reaches()); wall = 0; }
      edge = min(pit, inside(ends, q.x, k));
      if (edge < 0.0) { wall++; continue; }
    }
    if (b == 1 && k == 0 && more == 0 && (form(a.g, 2).a & 32) != 0 && same(at(p - ivec2(0, 1)), a)) through = true;
    if (b == 1 && through) continue;                               // (what stands in it shows, drawFx tints it)
    hit = k; what = b; c = a; r = p;
    break;
  }
  int warm = what == 2 && c.r == HOT && abs(hit - F) > 2 ? heap ? 0 : glows(r, q.x, hit) : 1;
  if (warm != 1) for (int i = 2; i < 10 && c.r == HOT; i++) for (int j = -1; j < 2; j++) {                  // (as it looks beside the glow; a block of metal glows all through)
    uvec4 e = at(r + ivec2(j * i, j == 0 ? i : 0));
    if (stands(e) == 2 && e.r != HOT && (warm == 0 || form(e.g, 1).b == 1)) { c = e; break; }
  }
  // what burns stands in three rows: before the middle, in it, behind it
  if (hit > F * 2 / 5 && F > 0 && flames(q, F * 2 / 5, 9)) return;
  int y = q.y;
  if (hit > F && y >= 0 && y < H) {
    ivec2 p = ivec2(q.x, y) / u_size.z; uvec4 a = at(p);
    if ((lies(p, a) == 0 || (form(a.g, 1).b == 1 && aloft(p))) && section(p)) return;
  }
  if (hit > F + u_above.y / 2 && flames(q, F + u_above.y / 2, -8)) return;
  if (what == 0 || what == 3) return;
  // On a liquid the fire is patches, some ten px wide, brighter inside: the more of the cells round here burn, the more of them.
  // They run over its edge and hang down its front face
  float fire = 0.0;
  uvec4 fuel = who(r);
  if (what == 1 && (u_extras & 2) != 0 && (c.r == EMBER || c.r == RUNS) && fuel.b != fuel.g) {
    ivec2 t = r; int over = 0; float n = 0.0;
    if (hit == 0) while (over < 8 && lies(t - ivec2(0, 1), at(t - ivec2(0, 1))) == 1) { t.y--; over++; }
    if (over < 8) for (int i = -8; i <= 8; i++) for (int j = -1; j < 2; j++) if (code(t + ivec2(i, j)) == fuel.b) { n += 1.0 - abs(float(i)) / 9.0; break; }
    vec2 z = vec2(float(q.x), float((hit + t.y - over) * 2)), o = vec2(float(u_beat) * 0.02, 0.0);
    fire = n / 9.0 * 0.92 - 0.8 * soft(z * vec2(0.1, 0.13) + o, 21) - 0.4 * soft(z * vec2(0.23, 0.31) - o, 22) - 0.1 * float(over);
    if (n > 0.0 && fire > 0.0) c = texelFetch(u_looks, ivec2(int(fuel.b), 0), 0); else if (c.r == EMBER) c = texelFetch(u_looks, ivec2(int(fuel.g) + 2, 0), 0);
  }

  uint k = c.r, m = c.g;
  int s = int(c.b);
  float emis = float(c.a) / 255.0, occ = 0.0, far = float(hit) / float(D);
  vec2 n = vec2(0.0, hit == 0 ? 0.0 : -0.66);
  if (k == EMBER && fire > 0.0) {
    fire += 0.12 * (rnd(ivec3((q.x + hit) >> 2, (q.y + r.y) >> 1, u_beat / 2)) - 0.5);
    s = fire > 0.5 ? 6 : fire > 0.36 ? 5 : fire > 0.23 ? 4 : fire > 0.11 ? 3 : 2;
    emis *= min(1.0, 0.3 + 1.2 * max(0.0, fire));
    n.y = -0.3;
  } else if (k == EMBER) {
    // on fire: streaks of light that run over a dark skin, the brightest along its front edge
    float v = soft(vec2(q.x + u_beat / 2, hit * 2 + r.y * 2) * vec2(0.10 + 0.05 * far, 0.42), 9) + 0.25 * (rnd(ivec3((q.x + u_beat / 3) >> 2, hit / 2, u_beat / 2)) - 0.5);
    s = (v > 0.74 ? 5 : v > 0.62 ? 3 : v > 0.46 ? 1 : 0) + (hit < 2 ? 3 : 0);
    n.y = -0.3;
  }
  else if (what == 1 && hit == 0) { ivec2 l = liquid(r, c, more, 0.0); s = l.x; if (k == MELT) emis *= heat(s); if (l.y == 1) n.y = -0.8; }
  else if (what == 1) {
    // its surface: long low lenses, finer toward the back; they shift where it is raised. A melt: plates and cracks
    ivec4 f = form(m, 0);
    int even = hit + loose(r, k == MELT);
    ivec2 w = wander(ivec2(q.x, even * 4 - hit * 2 + r.y * 2), m);
    if (k == MELT) {
      float v = abs(soft(vec2(w) * vec2(0.10, 0.19), int(m)) - 0.5);
      s = c.b < 2u ? 1 + int(c.b) : f.x + (v < 0.035 ? 3 : v < 0.09 ? 1 : soft(vec2(w) * vec2(0.23, 0.4), 3) > 0.62 ? 1 : 0);
      emis *= heat(s);
    } else {
      float v = soft(vec2(w) * vec2(0.07 + 0.05 * float(even) / float(D), 0.36), int(m)), rim = rnd(ivec3((q.x + r.y * 5) >> 3, hit == 1 ? 1 : 2, int(m)));
      s = f.y + (v > 0.86 ? 2 : v > 0.75 ? 1 : v < 0.3 ? -1 : 0);
      if (hit == 1 && rim > 0.3) s = f.x; else if (hit == D && rim > 0.45) s = f.x - 1;
      if (wall > 1) s = f.z; else if (edge < 1.4) s = hit < F && rnd(ivec3((q.x + r.y) >> 2, int(m), 3)) > 0.35 ? 7 : f.x;
      int g = ringed(r, float(even - F) * 2.2 / float(u_size.z));
      if (g != 0) s = g < 0 ? f.y - 1 : g > 1 ? 7 : f.x;
    }
  } else if (k == MASS) {
    int up = heap ? (crest ? 0 : 2) : stands(at(r - ivec2(0, 1)));
    if (up == 1 && pondAt(r - ivec2(0, 1), q.x, hit) < 0.0) up = 2;  // (the pond over it does not come so far)
    int grains = form(m, 1).b == 1 ? 1 : 0;
    if (hit == 0) {
      s = grains == 1 ? (up == 2 ? 3 + speck(r, m) : 5) : s + (up == 2 ? 0 : form(m, 0).r);
      if (up != 2) n.y = -0.7;
      occ = float(form(m, 1).g) / 255.0;
    } else {
      // (how steeply it climbs from the front to its middle: there it looks at the viewer more than up)
      float slope = heap ? 0.0 : float(ground(r.x + 3, r.y) - ground(r.x - 3, r.y)) / 6.0,
            climb = 2.0 * float(u_above.w) * (hit < F ? (1.0 - float(hit) / float(F)) / float(F) : -float(hit - F) / float(max(1, u_above.y * u_above.y)));
      ivec2 under = ivec2(r.x + hit * 6, r.y + 1 + hit % 3);
      ivec4 f = form(m, 0);
      // (a solid: tufts and lumps between its darkest and its lightest shade)
      s = grains == 1 ? 5 + speck(under, m) : f.r + int(round(mix(float(f.g), float(f.b), clamp(1.5 * soft(vec2(q.x, hit * 2) * vec2(0.3, 0.27), int(m)) - 0.25, 0.0, 1.0)))) - (rnd(ivec3(q.x >> 1, hit, 5)) > 0.8 ? 1 : 0);
      n = vec2(clamp(slope * 0.9, -0.75, 0.75), clamp(-0.66 + 0.4 * climb, -0.75, 0.0));
    }
  }
  if (k == HOT && hit == 0) occ = 1.0;
  put(m, s, u_z.x + ${SLAB_DEPTH} * far, emis, occ, n);
}
void main() {
  o_albedo = vec4(0.0); o_aux = vec4(0.0); o_mat = vec4(0.0);
  ivec2 q = ivec2(gl_FragCoord.xy);
  if (u_above.x + u_above.y > 0) slab(q - ivec2(0, u_above.y)); else section(q / u_size.z);
}`
  );

  // engine/fxkit/fracture.js
  init_scale();
  init_options();
  init_depth();
  init_batch();
  init_pixelbuf();
  init_gl();

  // engine/particles.js
  init_options();
  init_scale();
  init_depth();
  init_fx();

  // engine/marks/shared.js
  var TAU16 = Math.PI * 2;
  var DEG5 = Math.PI / 180;
  var AIR_AT = new Float64Array(3);
  var AIR_V = new Float32Array(2);
  var LOOK = 1 / 8;
  var FX_OFF = Object.freeze({ blend: (
    /** @type {'alpha'} */
    "alpha"
  ), lit: false, gain: 1, z: 0, air: false, on: null, absorb: 1, ramp: null, thin: 0, parallax: null });
  var STYLE3 = "blend gain z on ramp lit air absorb thin".split(" ");
  var LIT2 = new Float64Array(2);
  var SPLASH_MARKS = Object.freeze(
    /** @type {Record<string, number>} */
    { crown: 4, ring: 6, froth: 9 }
  );
  var LAND = new Float64Array(1);

  // engine/particles.js
  var OPTIONS28 = takes("createParticles", "capacity seed types unit warm");
  var FIELDS = "burst rate angle spread speed area inherit life gravity drag wander wind push size colors smooth alpha emissive blend:add|alpha|solid level glow collide:none|die|bounce|stick bounce friction dieInWater dieInAir report steady";
  var TYPE_OPTIONS = takes("particles.define", `row ${FIELDS}`, "", { row: FIELDS });
  var DEG6 = Math.PI / 180;
  var NO_STYLES = Object.freeze({});
  var PBUF_N = 256;
  var pbuf = new Float32Array(PBUF_N * FX_POINT_STRIDE);
  var ebuf = new Float32Array(PBUF_N * FX_POINT_STRIDE);
  var sbuf = new Float32Array(PBUF_N * FX_POINT_STRIDE);
  var STYLES_OPTIONS = often(takes("particles.drawInto", "solid alpha add byType alphaTypes alphaOf alphaOut emit emitGain flash"));
  var LANDING = Object.freeze({ burst: 3, angle: -90, spread: 110, speed: Object.freeze([24, 70]), life: Object.freeze([0.18, 0.4]), gravity: 380, drag: 1, size: Object.freeze([1.6, 1]), alpha: Object.freeze([0.8, 0.6, 0]) });
  var WARM_OUT = new Float32Array(1);

  // engine/fxkit/fracture.js
  var { BREAKABLE: BREAKABLE2, SOLID: SOLID2, CRUMBLE: CRUMBLE2, SLOPE_L: SLOPE_L2, SLOPE_R: SLOPE_R2 } = TILE;
  var IDS2 = 32767;
  var CRACK = 32768;
  var DEEP = 3;
  var DUST = makeStyle({ z: (Z.ACTOR + Z.SURFACE) / 2, occ: 0, emis: 0, emisGI: null, shade: "flat", outline: null, mat: 0 });
  var FRACTURE_OPTIONS = takes("createFracture", "layer name tilemap renderer x y w h support collider size pieces crack gravity bounce tough front keep hang overhang under occupied material dust ps fluid behind onCrack onBreak onLand seed unit");
  var PIECE_FS = (
    /* glsl */
    `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
uniform sampler2D u_albedo, u_aux, u_mat;   // the wall as it was painted
uniform usampler2D u_ids;                   // which piece each of its px went with; bit 15: a crack
uniform vec3 u_crack;
uniform bool u_hasMat;
flat in ivec4 v_at;
flat in ivec4 v_is;
layout(location = 0) out vec4 o_albedo;
layout(location = 1) out vec4 o_aux;
layout(location = 2) out vec4 o_mat;
void main() {
  ivec2 d = ivec2(gl_FragCoord.xy) - v_at.xy, e = v_is.xy - 1;
  int q = v_is.z & 3;
  ivec2 s = v_at.zw + (q == 0 ? d : q == 1 ? ivec2(d.y, e.y - d.x) : q == 2 ? e - d : ivec2(e.x - d.y, d.x));
  uint m = texelFetch(u_ids, s, 0).r;
  if (int(m & ${IDS2}u) != v_is.w) discard;
  vec4 a = texelFetch(u_albedo, s, 0), x = texelFetch(u_aux, s, 0);
  if ((m & ${CRACK}u) != 0u) { a.rgb = u_crack; x.r = min(x.r + ${DEEP}.0 / 255.0, 254.0 / 255.0); x.g = 0.0; }
  x.r -= float(v_is.z >> 2) / 255.0;
  ivec2 n = ivec2(floor(x.ba * 255.0 + 0.5)) - 128;
  if (q != 0 && n != ivec2(0)) {
    n = q == 1 ? ivec2(-n.y, n.x) : q == 2 ? -n : ivec2(n.y, -n.x);
    x.ba = vec2(clamp(n + 128, 1, 255)) / 255.0;
  }
  if (a.a >= 0.5) a.a = ${OCC_CAST}.0 / 255.0;
  gl_FragDepth = x.r;
  o_albedo = a; o_aux = x;
  o_mat = u_hasMat ? vec4(texelFetch(u_mat, s, 0).rg, 0.0, 1.0) : vec4(0.0);
}`
  );

  // engine/fxkit/lightning.js
  init_scale();
  init_options();
  init_depth();
  var LEAD = 6;
  var HOLD = 2;
  var HZ = 60;
  var LEAD_S = LEAD / HZ;
  var LEN = 16;
  var CHANNEL = Uint8Array.from([8, 8, 8, 8, 8, 4, 7, 7, 5, 4, 3, 3, 2, 2, 1, 1, 8, 8, 8, 8, 8, 5, 3, 7, 6, 4, 3, 3, 2, 2, 1, 1, 8, 8, 8, 8, 8, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1]);
  var FORKS = CHANNEL.slice();
  for (let i = 1; i < FORKS.length; i++) if (i % LEN) FORKS[i] = Math.min(FORKS[i - 1], FORKS[i]);
  var FRAME2 = CHANNEL.map((c) => c > 7 ? 8 : c > 4 ? 5 : c > 2 ? 2 : 0);
  var SHOWN = LEAD + LEN * HOLD;
  var PX2 = new Float64Array(65);
  var PY2 = new Float64Array(65);
  var D = new Float64Array(16);
  var FX_OFF2 = Object.freeze({ blend: (
    /** @type {'alpha' | 'add'} */
    "alpha"
  ), lit: false, gain: 1, z: 0, air: false, on: null, absorb: 1, ramp: (
    /** @type {string | null} */
    null
  ), thin: 0 });
  var OPTIONS29 = takes("createLightning", "loop from to lean every at seed sheet colors width taper reach branches jag halo edge ramp land z env flash light cloud on key distance audio sound claps name kick size unit plane", "", { light: "radius intensity color", cloud: "w h gain after on", key: "reach gain", kick: "amp speed width decay" });
  var CUES_OPTIONS2 = takes("lightning.cues", "seconds gain");
  var STRIKE_OPTIONS = takes("lightning.strike", "from to hold arc");

  // engine/anim/ik.js
  function createTwoBone() {
    return { jx: 0, jy: 0, ex: 0, ey: 0, a0: 0, a1: 0, stretch: 0 };
  }
  function solveTwoBone(out4, ax, ay, tx, ty, l1, l2, bend = 1, maxReach = 0.999) {
    let dx = tx - ax, dy = ty - ay;
    let d = Math.sqrt(dx * dx + dy * dy);
    const full = l1 + l2;
    out4.stretch = full > 0 ? d / full : 0;
    if (d < 1e-6) {
      dx = 0;
      dy = 1;
      d = 1e-6;
    }
    const lo = Math.abs(l1 - l2) + 1e-4, hi = full * maxReach;
    const dc = d < lo ? lo : d > hi ? hi : d;
    const ux = dx / d, uy = dy / d;
    const a = (l1 * l1 - l2 * l2 + dc * dc) / (2 * dc);
    const h2 = l1 * l1 - a * a;
    const h = h2 > 0 ? Math.sqrt(h2) : 0;
    const s = bend >= 0 ? 1 : -1;
    out4.jx = ax + ux * a + uy * h * s;
    out4.jy = ay + uy * a - ux * h * s;
    out4.ex = ax + ux * dc;
    out4.ey = ay + uy * dc;
    out4.a0 = Math.atan2(out4.jy - ay, out4.jx - ax);
    out4.a1 = Math.atan2(out4.ey - out4.jy, out4.ex - out4.jx);
    return out4;
  }

  // engine/anim/chain.js
  init_scale();
  init_options();
  var WIND = new Float32Array(2);
  var OPTIONS30 = takes("createChain", "gravity gravityX drag wind iterations maxStretch pose poseTip radius bounce");

  // engine/anim/gait.js
  init_scale();
  init_options();
  var GAITS = Object.freeze({
    /** left, right */
    biped: Object.freeze([0, 0.5]),
    /** hop: both feet together */
    hop: Object.freeze([0, 0]),
    /** quadruped walk, three feet down: a hind foot, then the fore foot of the OTHER side (kept as older pages draw it; animals walk `lateral`) */
    walk: Object.freeze([0, 0.5, 0.75, 0.25]),
    /** quadruped trot: diagonal pairs */
    trot: Object.freeze([0, 0.5, 0.5, 0]),
    /** quadruped rotary gallop: LF, RF, LH, RH — fronts then hinds, with a gathered flight phase */
    gallop: Object.freeze([0, 0.1, 0.6, 0.5]),
    /** four-legged walk as animals do it: LH, LF, RH, RF, a hind foot and then the fore foot of the same side */
    lateral: Object.freeze([0.75, 0.25, 0, 0.5]),
    /** pace: the two legs of a side together (camels, giraffes, a tired dog) */
    pace: Object.freeze([0, 0.5, 0, 0.5]),
    /** transverse gallop: LH, RH, LF, RF, then all four gathered in the air (horses, cattle) */
    transverse: Object.freeze([0.68, 0.56, 0, 0.88]),
    /** quadruped bound: fronts together, hinds together */
    bound: Object.freeze([0, 0, 0.5, 0.5]),
    /** hexapod alternating tripod: L1, R1, L2, R2, L3, R3 */
    tripod: Object.freeze([0, 0.5, 0.5, 0, 0, 0.5]),
    /** hexapod wave / ripple (slow, always five feet down) */
    ripple: Object.freeze([0, 0.5, 1 / 3, 5 / 6, 2 / 3, 1 / 6]),
    /** eight legs, alternating tetrapods: L1, R1, L2, R2, L3, R3, L4, R4 */
    tetrapod: Object.freeze([0, 0.5, 0.5, 0, 0, 0.5, 0.5, 0])
  });
  function createFootSample() {
    return { x: 0, y: 0, planted: true, swing: 0, stanceT: 0 };
  }
  var GAIT_OPTIONS = takes("createGait", "table stepDist stepTime lift lookahead overshoot probeUp maxDrop group panic unit");
  var CYCLE_OPTIONS = takes("createCycle", "pattern stride rate stance halfStride lift kick waves sides across signed unit");

  // engine/anim/creature.js
  init_scale();
  init_options();
  var TAU17 = Math.PI * 2;
  var STRAND_BANK_OPTIONS = takes("createStrandBank", "zeta fHz gravity maxAngle unit");
  var TENTACLE_OPTIONS = takes("createTentacle", "f z");
  var SAMPLES = 48;
  var SX = new Float64Array(SAMPLES + 1);
  var SY = new Float64Array(SAMPLES + 1);
  var SL = new Float64Array(SAMPLES + 1);

  // engine/anim/figure.js
  init_options();
  var MAXP = 32;
  var MAXV = 256;
  var SAID = { points: 0 };
  function pointsNotice(n, name) {
    SAID.points = 1;
    if (typeof console !== "undefined") console.warn(`[figure] fig.poly: ${n} points in part '${name}', ${MAXV} drawn (every ${(n / MAXV).toFixed(1)}th): take fewer steps along the curve, or draw it as two shapes.`);
  }
  function noPart(call, id, names) {
    throw new Error(`createFigure: fig.${call}: ${id} is no part of this figure. The last number is one of fig.part: ${names.join(", ")}`);
  }
  var OPTIONS31 = takes("createFigure", "size parts outline light ownLine selout edge root maxRects march");
  var POSE_OPTIONS = often(takes("fig.begin", "sy sx shear rot turn dx dy yaw"));
  function createFigure(o) {
    OPTIONS31(o);
    const [W3, H2] = o.size;
    const names = Object.keys(o.parts), nParts = names.length;
    if (names.length < 1 || names.length > MAXP - 1) throw new Error(`createFigure: 1–${MAXP - 1} parts`);
    const ox = o.root ? o.root[0] : W3 >> 1, oy = o.root ? o.root[1] : H2 - 4;
    const G2 = createSculptGrid(W3, H2, { ox, oy, maxRects: o.maxRects ?? Math.max(512, W3 * H2 >> 3) });
    const M = createAffine(), Mi = createAffine(), MPi = createAffine(), MP = createAffine();
    let lx = o.light ? o.light[0] : -0.6, ly = o.light ? o.light[1] : -0.8;
    {
      const l = Math.hypot(lx, ly) || 1;
      lx /= l;
      ly /= l;
    }
    let selout = false;
    const MARCH = o.march ?? 24;
    const bare = o.outline === null || o.outline === void 0, ownLine = !bare && !!o.ownLine;
    const colors = [0, o.outline ?? 0];
    const key0 = new Uint8Array(MAXP), nSteps = new Uint8Array(MAXP), base = new Uint8Array(MAXP), dim = new Uint8Array(MAXP);
    const flat2 = new Uint8Array(MAXP), seam = new Uint8Array(MAXP), group = new Uint8Array(MAXP), fin = new Uint8Array(MAXP), noLine = new Uint8Array(MAXP);
    const pattern = new Array(MAXP).fill(null);
    const cellsOf = new Array(MAXP).fill(null);
    const part2 = /* @__PURE__ */ Object.create(null);
    names.forEach((name, i) => {
      const id = i + 1, p = o.parts[name], n = p.ramp.length;
      if (n < 1 || n > 12) throw new Error(`createFigure: part ${name} needs 1–12 ramp colours`);
      part2[name] = id;
      key0[id] = colors.length;
      nSteps[id] = n;
      base[id] = Math.min(n - 1, p.base ?? (n <= 4 ? 1 : 2));
      dim[id] = p.dim ?? 0;
      flat2[id] = p.flat ? 1 : 0;
      seam[id] = p.seam === false ? 0 : 1;
      noLine[id] = bare || p.outline === false ? 1 : 0;
      fin[id] = p.finish === "metal" ? 1 : p.finish === "gloss" ? 2 : 0;
      pattern[id] = p.pattern ?? null;
      cellsOf[id] = p.cells ?? null;
      group[id] = id;
      if (p.join !== void 0) {
        const j = part2[p.join];
        if (j === void 0) throw new Error(`createFigure: part ${name} joins '${p.join}', which is not declared before it`);
        group[id] = group[j];
      }
      for (let k = 0; k < n; k++) colors.push(p.ramp[k]);
    });
    const edges = o.edge === void 0 || o.edge === null ? [] : typeof o.edge === "number" ? [{ color: o.edge }] : Array.from(o.edge), nE = edges.length;
    const edgeIn = Uint8Array.from(edges, (e) => (
      /** @type {any} */
      e.inside ? 1 : 0
    )), nIn = edgeIn.reduce((a, b) => a + b, 0), nOn = nE - nIn;
    const edgeKey = Uint8Array.from(edges, (e) => {
      if (typeof e.color !== "number") throw new Error("createFigure: edge is a colour, or a list of { color, light: [x, y] }");
      return colors.push(e.color) - 1;
    }), EL = new Float64Array(nE * 2);
    if (colors.length > 255) throw new Error("createFigure: more than 254 colours");
    const order = new Uint8Array(colors.length - 1);
    for (let k = 1; k < colors.length; k++) order[k - 1] = k;
    const A2 = new Float64Array(2), B2 = new Float64Array(2), XS = new Float64Array(MAXV), YS = new Float64Array(MAXV);
    const US = new Float64Array(MAXV), VS = new Float64Array(MAXV);
    const IK = createTwoBone();
    const joint = { ju: 0, jv: 0, eu: 0, ev: 0 };
    const FR = { px: ox, py: oy, sx: 1, sy: 1, shear: 0, rot: 0, turn: 1 };
    const NX = [-1, 0, 1, -1, 1, -1, 0, 1], NY = [-1, -1, -1, 0, 0, 1, 1, 1];
    const FAR_X = [-1, 0, 1, -2, 2, -1, 0, 1], FAR_Y = [-1, -2, -1, 0, 0, 1, 2, 1];
    const MX = new Int8Array(MARCH + 1), MY = new Int8Array(MARCH + 1);
    const setLight = () => {
      for (let k = 0; k <= MARCH; k++) {
        MX[k] = Math.round(lx * k);
        MY[k] = Math.round(ly * k);
      }
    };
    setLight();
    const ST3 = new Float64Array(5);
    const squeezed = new Uint8Array(MAXP), fixT = new Uint8Array(W3 * H2);
    const marked = new Uint8Array(W3 * H2);
    const noteSqueeze = (id, wide) => {
      if (ST3[SK] > 0 || ST3[Z_] === 0 || wide < 4) return;
      const t = FR.turn < 0 ? -FR.turn : FR.turn;
      if (t < 0.34) squeezed[id] = 1;
    };
    const Z_ = 0, PX0 = 1, SK = 2, FRONT = 3, SLIDE = 4;
    const TMP = 255, NF = 64, FN = 20;
    const own = new Uint8Array(W3 * H2), OF = new Float64Array(NF * FN), ownId = new Uint8Array(NF), OI = new Float64Array(3), MO = new Float64Array(6), MOi = new Float64Array(6);
    let nOwn = 0;
    function ownFrame(id) {
      const z = OI[0];
      if (z === 0) return 0;
      const t = FR.turn, a = t < 0 ? -t : t, px2 = FR.px;
      FR.px = ST3[PX0] + z * ST3[SLIDE];
      if (a < TMIN) FR.turn = t < 0 ? -TMIN : TMIN;
      poseAffine(MO, FR);
      affineInverse(MO, MOi);
      FR.turn = t;
      FR.px = px2;
      let f = 0;
      for (let e = nOwn; e >= 1 && f === 0; e--) {
        const o3 = e * FN;
        if (ownId[e] === id && OF[o3] === MOi[0] && OF[o3 + 1] === MOi[1] && OF[o3 + 2] === MOi[2] && OF[o3 + 3] === MOi[3] && OF[o3 + 4] === MOi[4] && OF[o3 + 5] === MOi[5]) f = e;
      }
      if (f === 0) {
        if (nOwn >= NF - 1) return 0;
        f = ++nOwn;
        ownId[f] = id;
        const o3 = f * FN;
        for (let k = 0; k < 6; k++) OF[o3 + k] = MOi[k];
        OF[o3 + 8] = OI[1];
        OF[o3 + 9] = OI[2];
        OF[o3 + 10] = a;
        OF[o3 + 11] = ST3[FRONT];
        OF[o3 + 12] = ST3[SK];
        OF[o3 + 13] = z;
        const tk = a < TMIN ? a / TMIN : 1;
        OF[o3 + 14] = MO[2];
        OF[o3 + 15] = MO[5];
        OF[o3 + 16] = MO[0] * tk;
        OF[o3 + 17] = MO[3] * tk;
        return f;
      }
      const o2 = f * FN;
      if (OI[1] < OF[o2 + 8]) OF[o2 + 8] = OI[1];
      if (OI[2] > OF[o2 + 9]) OF[o2 + 9] = OI[2];
      if (ST3[SK] > OF[o2 + 12]) OF[o2 + 12] = ST3[SK];
      return f;
    }
    function retag(x0, y0, x1, y1, id, f) {
      const xa = x0 < 1 ? 1 : x0, xb = x1 > W3 - 2 ? W3 - 2 : x1, ya = y0 < 1 ? 1 : y0, yb = y1 > H2 - 2 ? H2 - 2 : y1, pa = G2.part;
      for (let y = ya; y <= yb; y++) {
        const row = y * W3;
        for (let x = xa; x <= xb; x++) if (pa[row + x] === TMP) {
          pa[row + x] = id;
          own[row + x] = f;
        }
      }
    }
    ST3[PX0] = ox + 0.5;
    const TMIN = 0.02;
    const solidScale = () => {
      if (ST3[SK] <= 0) return 1;
      const t = FR.turn < 0 ? -FR.turn : FR.turn, a = t > TMIN ? t : TMIN;
      return Math.sqrt(t * t + ST3[SK] * ST3[SK] * ST3[FRONT] * ST3[FRONT]) / a;
    };
    function refresh() {
      const t = FR.turn, a = t < 0 ? -t : t;
      ST3[SLIDE] = -(t < 0 ? -1 : 1) * ST3[FRONT];
      FR.px = ST3[PX0] + ST3[Z_] * ST3[SLIDE];
      if (a < TMIN) FR.turn = t < 0 ? -TMIN : TMIN;
      poseAffine(M, FR);
      affineInverse(M, Mi);
      FR.turn = t;
    }
    const F = {
      part: Object.freeze(part2),
      colors,
      G: G2,
      M,
      Mi,
      facing: 1,
      turn: 1,
      rot: 0,
      front: 0,
      joint,
      info: { key0, steps: nSteps, flat: flat2, dim, base },
      squeezed,
      rig: null,
      dry: false,
      lit: new Float64Array([lx, ly, NaN]),
      begin(p) {
        POSE_OPTIONS(p);
        FR.sx = p?.sx ?? 1;
        FR.sy = p?.sy ?? 1;
        FR.shear = p?.shear ?? 0;
        FR.rot = p?.rot ?? 0;
        const yaw = p?.yaw;
        if (yaw !== void 0 && yaw === yaw) {
          const c = Math.cos(yaw), sn = Math.sin(yaw);
          FR.turn = Math.abs(c) < 1e-9 ? 0 : c;
          ST3[FRONT] = Math.abs(sn) < 1e-9 ? 0 : sn;
        } else {
          FR.turn = p?.turn ?? 1;
          const a = FR.turn < 0 ? -FR.turn : FR.turn;
          ST3[FRONT] = a < 1 ? Math.sqrt(1 - a * a) : 0;
        }
        F.facing = FR.turn < 0 ? -1 : 1;
        F.turn = FR.turn;
        F.rot = FR.rot;
        F.front = ST3[FRONT];
        FR.px = ox + 0.5 + (p?.dx ?? 0);
        FR.py = oy + 1 + (p?.dy ?? 0);
        ST3[Z_] = 0;
        ST3[PX0] = FR.px;
        ST3[SK] = 0;
        refresh();
        G2.clear();
        squeezed.fill(0);
        if (nOwn) {
          own.fill(0);
          nOwn = 0;
        }
      },
      reframe(p) {
        POSE_OPTIONS(p);
        if (p.sx !== void 0) FR.sx = p.sx;
        if (p.sy !== void 0) FR.sy = p.sy;
        if (p.shear !== void 0) FR.shear = p.shear;
        if (p.rot !== void 0) FR.rot = p.rot;
        if (p.yaw !== void 0 && p.yaw === p.yaw) {
          const c = Math.cos(p.yaw), sn = Math.sin(p.yaw);
          FR.turn = Math.abs(c) < 1e-9 ? 0 : c;
          ST3[FRONT] = Math.abs(sn) < 1e-9 ? 0 : sn;
        } else if (p.turn !== void 0) {
          FR.turn = p.turn;
          const a = FR.turn < 0 ? -FR.turn : FR.turn, b = a < 1 ? Math.sqrt(1 - a * a) : 0;
          ST3[FRONT] = ST3[FRONT] < 0 ? -b : b;
        }
        F.turn = FR.turn;
        F.rot = FR.rot;
        F.front = ST3[FRONT];
        refresh();
      },
      z(z) {
        ST3[Z_] = z;
        refresh();
      },
      solid(k) {
        ST3[SK] = k < 0 ? 0 : k > 4 ? 4 : k;
      },
      light(x, y, z) {
        const l = Math.sqrt(x * x + y * y);
        if (!(l > 1e-6)) return;
        const nx = x / l, ny = y / l;
        F.lit[0] = nx;
        F.lit[1] = ny;
        F.lit[2] = z === void 0 ? NaN : z / l;
        if (nx === lx && ny === ly) return;
        lx = nx;
        ly = ny;
        setLight();
      },
      depth(u, z) {
        const t = FR.turn < 0 ? -FR.turn : FR.turn;
        return u * ST3[FRONT] + z * t;
      },
      bounds(x, y, out4) {
        if (bb[2] < bb[0]) {
          out4[0] = x;
          out4[1] = y;
          out4[2] = 0;
          out4[3] = 0;
          return out4;
        }
        out4[0] = x + bb[0] - ox;
        out4[1] = y + bb[1] - oy;
        out4[2] = bb[2] - bb[0] + 1;
        out4[3] = bb[3] - bb[1] + 1;
        return out4;
      },
      capsule(u0, v0, u1, v1, r0, r1, id) {
        if (F.dry) return;
        if (!(id > 0 && id <= nParts)) noPart("capsule", id, names);
        affineApply(M, u0, v0, A2);
        affineApply(M, u1, v1, B2);
        if (pattern[id] === null || ST3[Z_] === 0 && nOwn === 0) {
          G2.capsule(A2[0], A2[1], B2[0], B2[1], r0, r1, id);
          return;
        }
        const rm = r0 > r1 ? r0 : r1;
        OI[0] = ST3[Z_];
        OI[1] = (u0 < u1 ? u0 : u1) - rm;
        OI[2] = (u0 > u1 ? u0 : u1) + rm;
        const f = ownFrame(id);
        G2.capsule(A2[0], A2[1], B2[0], B2[1], r0, r1, TMP);
        retag(Math.floor((A2[0] < B2[0] ? A2[0] : B2[0]) - rm), Math.floor((A2[1] < B2[1] ? A2[1] : B2[1]) - rm), Math.ceil((A2[0] > B2[0] ? A2[0] : B2[0]) + rm), Math.ceil((A2[1] > B2[1] ? A2[1] : B2[1]) + rm), id, f);
      },
      ellipse(u, v, ru, rv, id, tilt = 0) {
        if (F.dry) return;
        if (!(id > 0 && id <= nParts)) noPart("ellipse", id, names);
        const sc = solidScale(), isc = 1 / sc;
        noteSqueeze(id, 2 * ru);
        let f = -1;
        if (pattern[id] !== null && (ST3[Z_] !== 0 || nOwn > 0)) {
          OI[0] = ST3[Z_];
          OI[1] = u - ru;
          OI[2] = u + ru;
          f = ownFrame(id);
        }
        const c = Math.cos(tilt), s = Math.sin(tilt);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let k = 0; k < 4; k++) {
          const a = k < 2 ? k ? -ru : ru : 0, b = k < 2 ? 0 : k === 2 ? rv : -rv;
          affineApply(M, u + (a * c - b * s) * sc, v + a * s + b * c, A2);
          const e = Math.max(ru, rv);
          if (A2[0] - e < x0) x0 = A2[0] - e;
          if (A2[0] + e > x1) x1 = A2[0] + e;
          if (A2[1] - e < y0) y0 = A2[1] - e;
          if (A2[1] + e > y1) y1 = A2[1] + e;
        }
        const xa = Math.max(1, Math.floor(x0)), xb = Math.min(W3 - 2, Math.ceil(x1));
        const ya = Math.max(1, Math.floor(y0)), yb = Math.min(H2 - 2, Math.ceil(y1));
        const iu = 1 / Math.max(0.25, ru), iv = 1 / Math.max(0.25, rv);
        const m0 = Mi[0], m1 = Mi[1], m2 = Mi[2], m3 = Mi[3], m4 = Mi[4], m5 = Mi[5];
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const px2 = x + 0.5, py = y + 0.5, du = (m0 * px2 + m1 * py + m2 - u) * isc, dv = m3 * px2 + m4 * py + m5 - v;
            const a = (du * c + dv * s) * iu, b = (-du * s + dv * c) * iv;
            if (a * a + b * b <= 1) {
              G2.put(x, y, id);
              if (f >= 0) own[y * W3 + x] = f;
            }
          }
        }
      },
      poly(us, vs, n, id) {
        if (F.dry) return;
        if (typeof vs === "number") {
          const two = typeof us[0] !== "number", all = two ? us.length : us.length >> 1, m = all < MAXV ? all : MAXV;
          id = vs;
          n = m;
          for (let i = 0; i < m; i++) {
            const q = Math.floor(i * all / m);
            US[i] = two ? us[q][0] : us[q * 2];
            VS[i] = two ? us[q][1] : us[q * 2 + 1];
          }
          if (all > MAXV && !SAID.points) pointsNotice(all, names[id - 1]);
          us = US;
          vs = VS;
        }
        if (!(id > 0 && id <= nParts)) noPart("poly", id, names);
        if (n > MAXV) {
          if (!SAID.points) pointsNotice(n, names[id - 1]);
          for (let i = 0; i < MAXV; i++) {
            const q = Math.floor(i * n / MAXV);
            US[i] = us[q];
            VS[i] = vs[q];
          }
          us = US;
          vs = VS;
          n = MAXV;
        }
        const k = n, sc = solidScale();
        let cu = 0;
        if (sc !== 1) {
          for (let i = 0; i < k; i++) cu += us[i];
          cu /= k;
        } else if (ST3[Z_] !== 0 && ST3[SK] <= 0) {
          let lo2 = Infinity, hi2 = -Infinity;
          for (let i = 0; i < k; i++) {
            if (us[i] < lo2) lo2 = us[i];
            if (us[i] > hi2) hi2 = us[i];
          }
          noteSqueeze(id, hi2 - lo2);
        }
        for (let i = 0; i < k; i++) {
          affineApply(M, cu + (us[i] - cu) * sc, vs[i], A2);
          XS[i] = A2[0];
          YS[i] = A2[1];
        }
        if (pattern[id] === null || ST3[Z_] === 0 && nOwn === 0) {
          G2.polyFill(XS, YS, k, id);
          return;
        }
        let lo = Infinity, hi = -Infinity, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i < k; i++) {
          if (us[i] < lo) lo = us[i];
          if (us[i] > hi) hi = us[i];
          if (XS[i] < x0) x0 = XS[i];
          if (XS[i] > x1) x1 = XS[i];
          if (YS[i] < y0) y0 = YS[i];
          if (YS[i] > y1) y1 = YS[i];
        }
        OI[0] = ST3[Z_];
        OI[1] = lo;
        OI[2] = hi;
        const f = ownFrame(id);
        G2.polyFill(XS, YS, k, TMP);
        retag(Math.floor(x0) - 1, Math.floor(y0) - 1, Math.ceil(x1) + 1, Math.ceil(y1) + 1, id, f);
      },
      line(u0, v0, u1, v1, id, onlyEmpty = false) {
        if (F.dry) return;
        if (!(id > 0 && id <= nParts)) noPart("line", id, names);
        affineApply(M, u0, v0, A2);
        affineApply(M, u1, v1, B2);
        if (pattern[id] === null || ST3[Z_] === 0 && nOwn === 0) {
          G2.line(A2[0], A2[1], B2[0], B2[1], id, onlyEmpty);
          return;
        }
        OI[0] = ST3[Z_];
        OI[1] = u0 < u1 ? u0 : u1;
        OI[2] = u0 > u1 ? u0 : u1;
        const f = ownFrame(id);
        G2.line(A2[0], A2[1], B2[0], B2[1], TMP, onlyEmpty);
        retag(Math.floor(A2[0] < B2[0] ? A2[0] : B2[0]), Math.floor(A2[1] < B2[1] ? A2[1] : B2[1]), Math.floor(A2[0] > B2[0] ? A2[0] : B2[0]), Math.floor(A2[1] > B2[1] ? A2[1] : B2[1]), id, f);
      },
      limb(u0, v0, tu, tv, l1, l2, bend, r0, r1, r2, id) {
        solveTwoBone(IK, u0, -v0, tu, -tv, l1, l2, bend);
        joint.ju = IK.jx;
        joint.jv = -IK.jy;
        joint.eu = IK.ex;
        joint.ev = -IK.ey;
        F.capsule(u0, v0, joint.ju, joint.jv, r0, r1, id);
        F.capsule(joint.ju, joint.jv, joint.eu, joint.ev, r1, r2, id);
      },
      capsuleZ(u0, v0, z0, u1, v1, z1, r0, r1, id) {
        if (F.dry) return;
        if (!(id > 0 && id <= nParts)) noPart("capsuleZ", id, names);
        affineApply(M, u0, v0, A2);
        affineApply(M, u1, v1, B2);
        const ax = A2[0] + (z0 - ST3[Z_]) * ST3[SLIDE], bx = B2[0] + (z1 - ST3[Z_]) * ST3[SLIDE];
        const zc = (z0 + z1) * 0.5;
        if (pattern[id] === null || zc === 0 && nOwn === 0) {
          G2.capsule(ax, A2[1], bx, B2[1], r0, r1, id);
          return;
        }
        const rm = r0 > r1 ? r0 : r1;
        OI[0] = zc;
        OI[1] = (u0 < u1 ? u0 : u1) - rm;
        OI[2] = (u0 > u1 ? u0 : u1) + rm;
        const f = ownFrame(id);
        G2.capsule(ax, A2[1], bx, B2[1], r0, r1, TMP);
        retag(Math.floor((ax < bx ? ax : bx) - rm), Math.floor((A2[1] < B2[1] ? A2[1] : B2[1]) - rm), Math.ceil((ax > bx ? ax : bx) + rm), Math.ceil((A2[1] > B2[1] ? A2[1] : B2[1]) + rm), id, f);
      },
      limbZ(u0, v0, z0, tu, tv, tz, l1, l2, bend, r0, r1, r2, id) {
        const dz = tz - z0, L = l1 + l2, k = Math.sqrt(Math.max(0.09, 1 - dz * dz / (L * L)));
        solveTwoBone(IK, u0, -v0, tu, -tv, l1 * k, l2 * k, bend);
        joint.ju = IK.jx;
        joint.jv = -IK.jy;
        joint.eu = IK.ex;
        joint.ev = -IK.ey;
        const zj = z0 + dz * 0.6;
        F.capsuleZ(u0, v0, z0, joint.ju, joint.jv, zj, r0, r1, id);
        F.capsuleZ(joint.ju, joint.jv, zj, joint.eu, joint.ev, tz, r1, r2, id);
      },
      toRest(x, y, out4) {
        return affineApply(Mi, x + ox, y + oy, out4);
      },
      at(u, v, out4) {
        affineApply(M, u, v, out4);
        out4[0] -= ox;
        out4[1] -= oy;
        return out4;
      },
      finish() {
        selout = o.selout ?? (bb[2] >= bb[0] && bb[3] - bb[1] + 1 >= 32);
        const t = FR.turn, a = t < 0 ? -t : t, px2 = FR.px;
        FR.turn = (t < 0 ? -1 : 1) * (a > 0.7 ? a : 0.7);
        FR.px = ST3[PX0];
        poseAffine(MP, FR);
        affineInverse(MP, MPi);
        FR.turn = t;
        FR.px = px2;
        for (let e = 1; e <= nOwn; e++) {
          const o2 = e * FN, ea = OF[o2 + 10], ef = OF[o2 + 11], ek = OF[o2 + 12];
          const wide = ek > 0 ? Math.sqrt(ea * ea + ek * ek * ef * ef) : ea, per = wide > 0.7 ? wide : 0.7;
          const flip = OF[o2 + 13] < 0 && ea < 0.7 ? 2 * ea / 0.7 - 1 : 1;
          const uc = (OF[o2 + 8] + OF[o2 + 9]) * 0.5;
          OF[o2 + 6] = uc;
          OF[o2 + 7] = (ea > TMIN ? ea : TMIN) / per * flip;
          OF[o2 + 18] = OF[o2 + 14] + OF[o2 + 16] * uc;
          OF[o2 + 19] = OF[o2 + 15] + OF[o2 + 17] * uc;
        }
        classify();
        return G2.emit(1, order);
      },
      /** Colour the lit edges of a grid that something else has toned (before G.emit); finish() does it by itself. */
      edges() {
        if (nE === 0 || bb[2] < bb[0]) return;
        aim();
        for (let y = bb[1]; y <= bb[3]; y++) for (let x = bb[0], i = y * W3 + x; x <= bb[2]; x++, i++) {
          if (partA[i] === 0) continue;
          const within2 = partA[i - 1] !== 0 && partA[i + 1] !== 0 && partA[i - W3] !== 0 && partA[i + W3] !== 0;
          if (within2 ? nIn === 0 : nOn === 0) continue;
          const k = edgeAt(i, within2 ? 1 : 0);
          if (k !== 0) tone3[i] = k;
        }
      },
      draw(batch, x, y) {
        drawDisplayList(batch, G2.list, x, y, colors);
      },
      stats(out4) {
        const r = out4 ?? { w: 0, h: 0, colors: 0, tones: 0, rects: 0, dropped: 0 };
        seen.fill(0);
        if (bb[2] >= bb[0]) for (let y = bb[1]; y <= bb[3]; y++) for (let x = bb[0]; x <= bb[2]; x++) seen[G2.tone[y * W3 + x]] = 1;
        let c = 0, most = 0;
        for (let k = 1; k < colors.length; k++) if (seen[k]) cols[c++] = colors[k];
        cols.subarray(0, c).sort();
        let u = c ? 1 : 0;
        for (let i = 1; i < c; i++) if (cols[i] !== cols[i - 1]) u++;
        c = u;
        for (let id = 1; id <= names.length; id++) {
          let m = 0;
          for (let k = key0[id]; k < key0[id] + nSteps[id]; k++) m += seen[k];
          if (m > most) most = m;
        }
        r.w = bb[2] < bb[0] ? 0 : bb[2] - bb[0] + 1;
        r.h = bb[2] < bb[0] ? 0 : bb[3] - bb[1] + 1;
        r.colors = c;
        r.tones = most;
        r.rects = G2.list.n;
        r.dropped = G2.list.dropped;
        return r;
      }
    };
    const seen = new Uint8Array(256), cols = new Int32Array(256);
    const partA = G2.part, tone3 = G2.tone, bb = G2.bb;
    const N4 = new Int32Array([-1, 1, -W3, W3]);
    function patternAt(pf, i, x, y) {
      const f = nOwn ? own[i] : 0;
      if (f === 0) {
        affineApply(MPi, x + 0.5, y + 0.5, A2);
        return pf(A2[0], A2[1]);
      }
      const o2 = f * FN, dx = x + 0.5 - OF[o2 + 18], dy = y + 0.5 - OF[o2 + 19];
      return pf(OF[o2 + 6] + (OF[o2] * dx + OF[o2 + 1] * dy) * OF[o2 + 7], OF[o2 + 3] * dx + OF[o2 + 4] * dy);
    }
    function aim() {
      for (let q = 0; q < nE; q++) {
        const l = (
          /** @type {any} */
          edges[q].light
        ), ex = l ? +l[0] : lx, ey = l ? +l[1] : ly, len = Math.sqrt(ex * ex + ey * ey) || 1;
        EL[q * 2] = ex / len;
        EL[q * 2 + 1] = ey / len;
      }
    }
    function edgeAt(i, inside) {
      const DX2 = inside ? FAR_X : NX, DY2 = inside ? FAR_Y : NY;
      let fx = 0, fy = 0, k = 0;
      for (let d = 0; d < 8; d++) if (partA[i + DY2[d] * W3 + DX2[d]] === 0) {
        fx += DX2[d];
        fy += DY2[d];
      }
      let best = 0.45 * Math.sqrt(fx * fx + fy * fy);
      for (let q = 0; q < nE; q++) {
        if (edgeIn[q] !== inside) continue;
        const f = fx * EL[q * 2] + fy * EL[q * 2 + 1];
        if (f > best) {
          best = f;
          k = edgeKey[q];
        }
      }
      return k;
    }
    function classify() {
      if (bb[2] < bb[0]) return;
      const x0 = bb[0], x1 = bb[2], y0 = bb[1], y1 = bb[3];
      aim();
      for (let y = y0; y <= y1; y++) {
        const row = y * W3;
        for (let x = x0; x <= x1; x++) {
          const i = row + x, p = partA[i];
          if (p === 0) continue;
          marked[i] = 0;
          const line = noLine[p] === 0, on = (!bare || nE > 0) && (partA[i - 1] === 0 || partA[i + 1] === 0 || partA[i - W3] === 0 || partA[i + W3] === 0);
          if (nIn > 0 && !on) {
            const k = edgeAt(i, 1);
            if (k !== 0) {
              tone3[i] = k;
              continue;
            }
          }
          if (on) {
            let k = !line ? 0 : ownLine ? key0[p] : 1;
            if (nOn > 0) k = edgeAt(i, 0) || k;
            else if (selout && line && nE === 0) {
              let fx = 0, fy = 0;
              for (let d = 0; d < 8; d++) if (partA[i + NY[d] * W3 + NX[d]] === 0) {
                fx += NX[d];
                fy += NY[d];
              }
              const fl2 = Math.sqrt(fx * fx + fy * fy);
              if (fl2 > 0 && (fx * lx + fy * ly) / fl2 > 0.45) k = key0[p];
            }
            if (k !== 0) {
              tone3[i] = k;
              continue;
            }
          }
          const n = nSteps[p], gp = group[p];
          let s = base[p] - dim[p];
          if (!flat2[p]) {
            let seamHere = false;
            if (seam[p]) {
              const a = partA[i - 1], b = partA[i + 1], c = partA[i - W3], d = partA[i + W3];
              seamHere = a > p && group[a] !== gp || b > p && group[b] !== gp || c > p && group[c] !== gp || d > p && group[d] !== gp;
            }
            if (seamHere) s = 0;
            else {
              let dL = MARCH, dD = MARCH, hitL = 0;
              for (let k = 1; k <= MARCH; k++) {
                const xx = x + MX[k], yy = y + MY[k];
                const q = xx < 0 || yy < 0 || xx >= W3 || yy >= H2 ? 0 : partA[yy * W3 + xx];
                if (q === 0 || group[q] !== gp) {
                  dL = k;
                  hitL = q;
                  break;
                }
              }
              for (let k = 1; k <= MARCH; k++) {
                const xx = x - MX[k], yy = y - MY[k];
                const q = xx < 0 || yy < 0 || xx >= W3 || yy >= H2 ? 0 : partA[yy * W3 + xx];
                if (q === 0 || group[q] !== gp) {
                  dD = k;
                  break;
                }
              }
              const span2 = dL + dD - 1, t = (dL - 0.5) / span2;
              let st = 0;
              if (fin[p] === 1) {
                if (span2 <= 2) st = t < 0.5 ? 2 : -1;
                else st = t < 0.14 ? 2 : t < 0.3 ? 1 : t < 0.46 ? -2 : t < 0.7 ? 0 : t < 0.88 ? -1 : 1;
                if (dL === 2 && hitL === 0) st = 2;
              } else if (span2 <= 2) st = t < 0.5 ? 1 : 0;
              else if (span2 >= 10) {
                st = t < 0.1 ? 2 : t < 0.3 ? 1 : t > 0.86 ? -2 : t > 0.64 ? -1 : 0;
                if (dL === 2 && hitL === 0) st = 2;
              } else {
                if (t < 0.26) st = 1;
                else if (t > 0.7) st = -1;
                if (span2 >= 7 && t > 0.88) st = -2;
                if (dL === (line ? 2 : 1) && hitL === 0 && span2 >= 4) st = 2;
              }
              if (fin[p] === 2 && span2 >= 4 && t < 0.12) st = 2;
              if (hitL > p && dL <= 2) st = st > 0 ? 0 : st - 1;
              s += st;
            }
            if (!seamHere) {
              const pf = pattern[p];
              if (pf) {
                const ps = patternAt(pf, i, x, y);
                if (ps !== 0) {
                  s += ps;
                  marked[i] = 1;
                }
              }
            }
          } else {
            const pf = pattern[p], ce = cellsOf[p];
            if (pf) s += patternAt(pf, i, x, y);
            if (ce !== null) s += ce.cells[i];
          }
          tone3[i] = key0[p] + (s < 0 ? 0 : s > n - 1 ? n - 1 : s);
        }
      }
      for (let sweep = 0; sweep < 2; sweep++) {
        let lone = 0;
        for (let y = y0; y <= y1; y++) {
          const row = y * W3;
          for (let x = x0; x <= x1; x++) {
            const i = row + x, p = partA[i];
            fixT[i] = 0;
            if (p === 0 || flat2[p]) continue;
            if (partA[i - 1] === 0 || partA[i + 1] === 0 || partA[i - W3] === 0 || partA[i + W3] === 0) continue;
            const c = colors[tone3[i]];
            let same2 = false;
            for (let d = 0; d < 8; d++) if (colors[tone3[i + NY[d] * W3 + NX[d]]] === c) {
              same2 = true;
              break;
            }
            if (same2) continue;
            const lo = key0[p], hi = lo + nSteps[p], mk = marked[i];
            let best = 0, bestN = 0;
            for (let k = 0; k < 4; k++) {
              const q = tone3[i + N4[k]];
              if (partA[i + N4[k]] !== p || q < lo || q >= hi || marked[i + N4[k]] !== mk) continue;
              let m = 0;
              for (let e = 0; e < 4; e++) if (partA[i + N4[e]] === p && tone3[i + N4[e]] === q && marked[i + N4[e]] === mk) m++;
              if (m > bestN || m === bestN && q < best) {
                bestN = m;
                best = q;
              }
            }
            if (bestN > 0) {
              fixT[i] = best;
              lone++;
            }
          }
        }
        if (!lone) break;
        for (let y = y0; y <= y1; y++) {
          const row = y * W3;
          for (let x = x0; x <= x1; x++) {
            const i = row + x, q = fixT[i];
            if (q === 0 || q < tone3[i]) continue;
            for (let k = 0; k < 4; k++) {
              const j = i + N4[k];
              if (fixT[j] !== 0 && tone3[j] === q && partA[j] === partA[i] && marked[j] === marked[i]) {
                fixT[i] = 0;
                break;
              }
            }
          }
        }
        for (let y = y0; y <= y1; y++) {
          const row = y * W3;
          for (let x = x0; x <= x1; x++) if (fixT[row + x]) tone3[row + x] = fixT[row + x];
        }
      }
    }
    return F;
  }

  // engine/anim/actors.js
  init_scale();
  init_options();
  var TAU18 = Math.PI * 2;
  var OPTIONS32 = takes("createWalk", "legs table halfStride stance lift bob kick unit");
  var FS = createFootSample();

  // engine/anim/flight.js
  init_scale();
  init_options();

  // engine/path/shared.js
  var linePoint = () => ({ x: 0, y: 0, tx: 1, ty: 0, curv: 0 });
  var HERE = new Float64Array(6);
  var PT = linePoint();
  var P22 = new Float64Array(2);

  // engine/anim/flight.js
  var TAU19 = Math.PI * 2;
  var WING_OPTIONS = takes("createWing", "arm hand chord primaries primLen lean sweep lagHand lagTip scallops unit");
  var PS = linePoint();
  var LOOP_FLIGHT_OPTIONS = takes("loopFlight", "t0 t1 accel decel flapHz climbHz glideSlope flareTime");

  // engine/anim/gloss.js
  init_options();
  var NS = new Float64Array(3);
  var OPTIONS33 = takes("rampUnderLight", "fill litClamp minStep");

  // engine/anim/sheet.js
  init_options();
  var POSE_SHEET_OPTIONS = takes("createPoseSheet", "cols rows view pad label floor");
  var SHEET_ENV_OPTIONS = takes("sheetEnv", "key ambient intensity warm");
  var VIEWS = Object.freeze({
    front: Math.PI / 2,
    threeQuarter: Math.PI / 4,
    side: 0,
    threeQuarterBack: -Math.PI / 4,
    back: -Math.PI / 2,
    sideLeft: Math.PI,
    threeQuarterLeft: 3 * Math.PI / 4,
    threeQuarterBackLeft: -3 * Math.PI / 4
  });
  var SETS = (
    /** @type {Record<number, Array<[string, number]>>} */
    {
      1: [["side", 0]],
      2: [["front", Math.PI / 2], ["side", 0]],
      3: [["front", Math.PI / 2], ["side", 0], ["back", -Math.PI / 2]],
      4: [["front", Math.PI / 2], ["3/4", Math.PI / 4], ["side", 0], ["back", -Math.PI / 2]],
      5: [["front", Math.PI / 2], ["3/4", Math.PI / 4], ["side", 0], ["3/4 back", -Math.PI / 4], ["back", -Math.PI / 2]],
      8: [
        ["front", Math.PI / 2],
        ["3/4", Math.PI / 4],
        ["side", 0],
        ["3/4 back", -Math.PI / 4],
        ["back", -Math.PI / 2],
        ["3/4 back L", -3 * Math.PI / 4],
        ["side L", Math.PI],
        ["3/4 L", 3 * Math.PI / 4]
      ]
    }
  );
  var BB = new Float64Array(4);

  // engine/anim/readable.js
  init_scale();
  init_options();
  var FIGURE_MIN_H = Object.freeze({ hero: 24, actor: 14, subject: 40, crowd: 10, tiny: 6, closeup: 80 });
  var FACE_WORDS = Object.freeze(["face", "snout", "muzzle", "beak", "bill", "nose", "mouth", "jaw", "eye", "eyes", "brow"]);
  var FIGURE_CHECK_OPTIONS = takes("figureCheck", "role:hero|actor|subject|crowd|tiny|closeup minH head bg scale marks skin hair pairs");
  var FIGURE_VIEWS_OPTIONS = takes("figureViews", "pairs");
  var FIGURE_CHECK_LIT_OPTIONS = takes("figureCheckLit", "mask face over eyes ring role features headShare minMark parts minPart partRing");
  var PART_GROUPS = Object.freeze({
    head: Object.freeze(["head", "face", "hair", "hat", "hood", "ear", "ears", "beak", "snout", "jaw", "horn", "horns", "brow", "eye", "eyes"]),
    legs: Object.freeze(["leg", "legs", "shoe", "shoes", "foot", "feet", "boot", "boots", "thigh", "shin", "knee", "paw", "paws", "hoof", "hooves"])
  });
  var RIBBON_CHECK_LIT_OPTIONS = takes("ribbonCheckLit", "ox oy w from min share");
  var OCCLUSION_OVER_CLIP_OPTIONS = takes("occlusionOverClip", "expected under fps maxShare maxRun");
  var OCCLUSION_METER_OPTIONS = takes("createOcclusionMeter", "frames expected under fps maxShare maxRun");
  var FACE_PARTS = Object.freeze(["head", "face"]);
  var OVER_WORDS = Object.freeze(["hair", "hat", "hood", "cap", "helm", "helmet"]);
  var NO_BITS = new Uint8Array(0);
  var CHECK_ACTORS_LIT_OPTIONS = takes("checkActorsLit", "camX camY names roles parts");

  // engine/anim/plan.js
  init_batch();
  init_depth();
  init_options();
  var TAU20 = Math.PI * 2;

  // engine/anim/keys.js
  init_options();
  var OPTIONS34 = takes("createKeyLoop", "tension wrap");
  var SLOT = new Float64Array(2);

  // engine/anim/cloth.js
  init_options();
  var TAU21 = Math.PI * 2;
  var NONE6 = Object.freeze({});
  var WAVE_CLOTH_OPTIONS = takes("createWaveCloth", "cols rows w h pin:left|top");
  var WAVE_CLOTH_AT_OPTIONS = often(takes("waveClothAt", "amp waves diag sag ripple flutter belly swing swingPhase"));
  var WAVE_CLOTH_DRAW_OPTIONS = often(takes("waveClothDraw", "dir light base contrast edge pattern"));
  var WAVE_STRANDS_OPTIONS = takes("createWaveStrands", "n len vary w roots nodes seed");
  var WAVE_STRANDS_AT_OPTIONS = often(takes("waveStrandsAt", "from to bend spread sway waves across order"));
  var WAVE_STRANDS_DRAW_OPTIONS = often(takes("waveStrandsDraw", "base fade th first every"));
  var RIBBON_DRAW_OPTIONS = often(takes("ribbonDraw", "twist cyc light base min"));

  // engine/anim/tiny.js
  init_options();
  var NONE7 = Object.freeze({});
  var OPTIONS35 = often(takes(
    "drawTiny",
    "phase facing walk light pose:walk|run|skate|sit arm:down|point|hold|fold|wave|up|clap|hips|wide|cover|lift view:back|side|front seat dip lift wag aim rise stance hand kid kidArm:down|point|wave|up|clap|wide kidRise",
    "i state beat heading frame load wind head breath shift"
  ));
  var SPRITE_OPTIONS2 = takes("tinySprite", "keys colors right down diag dirs loads hold step pace halts anchor:foot|centre", "", { halts: "every secs turn loop net row" });

  // engine/anim/states.js
  init_scale();
  init_options();
  init_batch();
  init_depth();
  var TAU22 = Math.PI * 2;
  var POSE_STATES = Object.freeze(["idle", "run", "anticipate", "rise", "apex", "fall", "land", "climb"]);
  var G_OF = new Uint8Array([0, 1, 2, 3, 3, 3, 4, 5]);
  var STATES = takes("createStates", "runSpeed moveMin half stance lift kick anticipate release land hardVy apex climbStep blend breath blinkEvery squash");
  var TAIL = takes("createClothTail", "ramp color against joint:neck|head|chest|hip|shoulder|hand|body|back|tail side du dv n seg w0 w1 gravity drag wind breeze carry rise flutter twist min z knot knotZ unit");
  var HERO = takes("createHero", "body states cloth ground plan machine:body|biped");
  var BODY_STATES = Object.freeze(["idle", "travel", "air", "land", "slide", "wall", "climb", "sit", "swim"]);
  var BS2 = Object.freeze({ PHASE: 0, CLIMB: 1, AIRK: 2, LANDK: 3, SPEEDK: 4, TIME: 5, SWIM: 9, K: 10, STRIDE: 11, TURN: 12 });
  var BLENDS = takes("createStateBlend", "blend");
  var PLAN = takes("createBodyStates", "poses size stride climbStep swimStroke speed moveMin apex hardVy land blend unit", "apply");
  var BIPED = takes("bipedPlan", "runSpeed moveMin half stance lift kick anticipate release land hardVy apex climbStep blend breath blinkEvery squash poses");

  // engine/anim/bodyplan.js
  init_options();
  init_scale();
  var TAU23 = Math.PI * 2;
  var Q_PITCH = 8;
  var Q_LIFT = 9;
  var Q_SY = 10;
  var Q_TAIL = 11;
  var Q_HEAD = 12;
  var Q_EAR = 13;
  var Q_SIZE = 14;
  var QUAD_POSE = Object.freeze({ FEET: 0, PITCH: Q_PITCH, LIFT: Q_LIFT, SY: Q_SY, TAIL: Q_TAIL, HEAD: Q_HEAD, EAR: Q_EAR, SIZE: Q_SIZE });
  var OPTIONS36 = takes("quadrupedPlan", "speed walk run wallAt poses unit");

  // engine/anim/motion.js
  init_period();
  init_options();
  var TAU24 = Math.PI * 2;
  var MOTION_EASES = Object.freeze(["sine", "linear", "hold", "bounce", "in", "out"]);
  var MOTION_OPTIONS = takes("motionOf", "period amp bias phase lag skew ease parts steps keys once tension wrap", "fit");
  var OPTIONS37 = takes("motionFromSamples", "fps dt");

  // engine/ui/font.js
  var font_exports = {};
  __export(font_exports, {
    FONT_BOLD: () => FONT_BOLD,
    FONT_TINY: () => FONT_TINY,
    FONT_UI: () => FONT_UI,
    SYM: () => SYM,
    countLines: () => countLines,
    createTypewriter: () => createTypewriter,
    draw: () => draw,
    glyphPop: () => glyphPop,
    glyphRamp: () => glyphRamp,
    glyphShake: () => glyphShake,
    glyphWave: () => glyphWave,
    makeFont: () => makeFont,
    measure: () => measure,
    measureRange: () => measureRange,
    missingGlyphs: () => missingGlyphs,
    scaleFont: () => scaleFont,
    stampText: () => stampText,
    textHeight: () => textHeight,
    wrap: () => wrap
  });
  init_period();
  init_options();
  var SYM = Object.freeze({
    left: "◀",
    right: "▶",
    up: "▲",
    down: "▼",
    arrowL: "←",
    arrowR: "→",
    arrowU: "↑",
    arrowD: "↓",
    heart: "♥",
    bolt: "⚡",
    diamond: "◆",
    dot: "•",
    ellipsis: "…",
    times: "×",
    check: "✓",
    cursor: ""
  });
  var DEFAULT_COLOR = 15132390;
  var UI_ART = {
    A: ".###./#...#/#...#/#####/#...#/#...#/#...#",
    B: "####./#...#/#...#/####./#...#/#...#/####.",
    C: ".####/#..../#..../#..../#..../#..../.####",
    D: "####./#...#/#...#/#...#/#...#/#...#/####.",
    E: "#####/#..../#..../####./#..../#..../#####",
    F: "#####/#..../#..../####./#..../#..../#....",
    G: ".####/#..../#..../#.###/#...#/#...#/.####",
    H: "#...#/#...#/#...#/#####/#...#/#...#/#...#",
    I: "###/.#./.#./.#./.#./.#./###",
    J: "..###/...#./...#./...#./...#./#..#./.##..",
    K: "#...#/#..#./#.#../##.../#.#../#..#./#...#",
    L: "#..../#..../#..../#..../#..../#..../#####",
    M: "#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#",
    N: "#...#/##..#/##..#/#.#.#/#..##/#..##/#...#",
    O: ".###./#...#/#...#/#...#/#...#/#...#/.###.",
    P: "####./#...#/#...#/####./#..../#..../#....",
    Q: ".###./#...#/#...#/#...#/#.#.#/#..#./.##.#",
    R: "####./#...#/#...#/####./#.#../#..#./#...#",
    S: ".####/#..../#..../.###./....#/....#/####.",
    T: "#####/..#../..#../..#../..#../..#../..#..",
    U: "#...#/#...#/#...#/#...#/#...#/#...#/.###.",
    V: "#...#/#...#/#...#/#...#/.#.#./.#.#./..#..",
    W: "#...#/#...#/#...#/#.#.#/#.#.#/#.#.#/.#.#.",
    X: "#...#/#...#/.#.#./..#../.#.#./#...#/#...#",
    Y: "#...#/#...#/.#.#./..#../..#../..#../..#..",
    Z: "#####/....#/...#./..#../.#.../#..../#####",
    0: ".###./#...#/#..##/#.#.#/##..#/#...#/.###.",
    1: ".#./##./.#./.#./.#./.#./###",
    2: ".###./#...#/....#/...#./..#../.#.../#####",
    3: "####./....#/....#/.###./....#/....#/####.",
    4: "...#./..##./.#.#./#..#./#####/...#./...#.",
    5: "#####/#..../####./....#/....#/#...#/.###.",
    6: ".###./#..../#..../####./#...#/#...#/.###.",
    7: "#####/....#/...#./...#./..#../..#../..#..",
    8: ".###./#...#/#...#/.###./#...#/#...#/.###.",
    9: ".###./#...#/#...#/.####/....#/....#/.###.",
    ".": "./././././#/#",
    ",": "./././././#/#/#",
    ":": "./#/#/././#/#",
    ";": "./#/#/././#/#/#",
    "!": "#/#/#/#/#/./#",
    "?": ".###./#...#/....#/..##./..#../...../..#..",
    "'": "#/#",
    '"': "#.#/#.#",
    "-": "..../..../..../####",
    "+": "...../..#../..#../#####/..#../..#..",
    "/": "....#/....#/...#./..#../.#.../#..../#....",
    "\\": "#..../#..../.#.../..#../...#./....#/....#",
    "(": ".#/#./#./#./#./#./.#",
    ")": "#./.#/.#/.#/.#/.#/#.",
    "[": "##/#./#./#./#./#./##",
    "]": "##/.#/.#/.#/.#/.#/##",
    "%": "##..#/##.#./...#./..#../.#.../.#.##/#..##",
    "#": ".#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.",
    "*": "...../#.#.#/.###./#####/.###./#.#.#",
    "=": "..../..../####/..../####",
    "<": "...#/..#./.#../#.../.#../..#./...#",
    ">": "#.../.#../..#./...#/..#./.#../#...",
    "_": "...../...../...../...../...../...../#####",
    "`": "#./.#",
    "{": ".##/.#./.#./#../.#./.#./.##",
    "}": "##./.#./.#./..#/.#./.#./##.",
    "&": ".##../#..#./#..#./.##../#.#.#/#..#./.##.#",
    "@": ".###./#...#/#.###/#.#.#/#.###/#..../.####",
    "$": "..#../.####/#.#../.###./..#.#/####./..#..",
    "~": "...../...../.#..#/#.##.",
    "^": ".#./#.#",
    "|": "#/#/#/#/#/#/#",
    "◀": "...#/..##/.###/####/.###/..##/...#",
    "▶": "#.../##../###./####/###./##../#...",
    "▲": "......./...#.../..###../.#####./#######",
    "▼": "......./......./#######/.#####./..###../...#...",
    "←": "...../..#../.#.../#####/.#.../..#..",
    "→": "...../..#../...#./#####/...#./..#..",
    "↑": "..#../.###./#.#.#/..#../..#../..#../..#..",
    "↓": "..#../..#../..#../..#../#.#.#/.###./..#..",
    "♥": "......./.##.##./#######/#######/.#####./..###../...#...",
    "⚡": "...##/..##./.##../#####/..##./.##../##...",
    "": "#..../##.../###../####./###../##.../#....",
    "◆": "...../..#../.###./#####/.###./..#..",
    "•": ".../.../.#./###/.#.",
    "…": "...../...../...../...../...../...../#.#.#",
    "×": ".../.../#.#/.#./#.#",
    "✓": "...../....#/...#./#.#../.#...",
    // typographic punctuation: dashes, curly quotes, degree, middle dot, minus, divide, plus-minus
    "–": "...../...../...../#####",
    "—": "......./......./......./#######",
    "‘": ".#/##",
    "’": "##/#.",
    "“": ".#.#/####",
    "”": "####/#.#.",
    "°": ".#./#.#/.#.",
    "·": "./././#",
    "−": "..../..../..../####",
    "÷": "...../..#../...../#####/...../..#..",
    "±": "...../..#../..#../#####/..#../..#../#####"
  };
  var UI_SMALL_ART = {
    a: ".##./#..#/####/#..#/#..#",
    b: "###./#..#/###./#..#/###.",
    c: ".###/#.../#.../#.../.###",
    d: "###./#..#/#..#/#..#/###.",
    e: "####/#.../###./#.../####",
    f: "####/#.../###./#.../#...",
    g: ".###/#.../#.##/#..#/.###",
    h: "#..#/#..#/####/#..#/#..#",
    i: "#/#/#/#/#",
    j: "..#/..#/..#/#.#/.#.",
    k: "#..#/#.#./##../#.#./#..#",
    l: "#../#../#../#../###",
    m: "#...#/##.##/#.#.#/#...#/#...#",
    n: "#..#/##.#/#.##/#..#/#..#",
    o: ".##./#..#/#..#/#..#/.##.",
    p: "###./#..#/###./#.../#...",
    q: ".##./#..#/#..#/#.#./.#.#",
    r: "###./#..#/###./#.#./#..#",
    s: ".###/#.../.##./...#/###.",
    t: "###/.#./.#./.#./.#.",
    u: "#..#/#..#/#..#/#..#/.##.",
    v: "#...#/#...#/.#.#./.#.#./..#..",
    w: "#...#/#...#/#.#.#/#.#.#/.#.#.",
    x: "#..#/#..#/.##./#..#/#..#",
    y: "#.#/#.#/.#./.#./.#.",
    z: "####/...#/.##./#.../####"
  };
  var BOLD_ART = {
    M: "##...##/###.###/#######/##.#.##/##...##/##...##/##...##",
    N: "##..##/###.##/###.##/######/##.###/##.###/##..##",
    W: "##...##/##...##/##...##/##.#.##/##.#.##/#######/.##.##.",
    X: "##..##/##..##/.####./..##../.####./##..##/##..##",
    K: "##..##/##.##./####../###.../####../##.##./##..##",
    V: "##..##/##..##/##..##/##..##/.####./.####./..##..",
    Y: "##..##/##..##/.####./..##../..##../..##../..##..",
    Z: "######/...###/...##./..##../.##.../###.../######",
    0: ".####./##..##/##.###/######/###.##/##..##/.####.",
    2: ".####./##..##/....##/...##./..##../.##.../######",
    4: "...##./..###./.####./##.##./######/...##./...##.",
    7: "######/....##/...##./...##./..##../..##../..##..",
    "%": "##..##/##.##./...##./..##../.##.../.##.##/##..##",
    "#": ".##.##./.##.##./#######/.##.##./#######/.##.##./.##.##.",
    "*": "....../#.##.#/.####./######/.####./#.##.#",
    "/": "....##/....##/...##./..##../.##.../##..../##....",
    "?": ".####./##..##/....##/...##./..##../....../..##..",
    "&": ".###../##.##./##.##./.###../##.###/##.##./.###.#",
    "@": ".####./##..##/##.###/##.#.#/##.###/##..../.#####",
    "♥": "......./.##.##./#######/#######/.#####./..###../...#...",
    "⚡": "...###/..###./.###../######/..###./.###../###...",
    "◀": "...#/..##/.###/####/.###/..##/...#",
    "▶": "#.../##../###./####/###./##../#...",
    "▲": "......./...#.../..###../.#####./#######",
    "▼": "......./......./#######/.#####./..###../...#...",
    "": "#..../##.../###../####./###../##.../#....",
    "◆": "...../..#../.###./#####/.###./..#..",
    "✓": "....../....##/...##./##.##./.###../..#...",
    "…": "......../......../......../......../......../##.##.##/##.##.##",
    "°": ".##./#..#/#..#/.##."
  };
  var TINY_ART = {
    A: ".#./#.#/###/#.#/#.#",
    B: "##./#.#/##./#.#/##.",
    C: ".##/#../#../#../.##",
    D: "##./#.#/#.#/#.#/##.",
    E: "###/#../##./#../###",
    F: "###/#../##./#../#..",
    G: ".##/#../#.#/#.#/.##",
    H: "#.#/#.#/###/#.#/#.#",
    I: "#/#/#/#/#",
    J: "..#/..#/..#/#.#/.#.",
    K: "#.#/#.#/##./#.#/#.#",
    L: "#../#../#../#../###",
    M: "#...#/##.##/#.#.#/#...#/#...#",
    N: "#..#/##.#/#.##/#..#/#..#",
    O: ".#./#.#/#.#/#.#/.#.",
    P: "##./#.#/##./#../#..",
    Q: ".#./#.#/#.#/#.#/.##",
    R: "##./#.#/##./#.#/#.#",
    S: ".##/#../.#./..#/##.",
    T: "###/.#./.#./.#./.#.",
    U: "#.#/#.#/#.#/#.#/###",
    V: "#.#/#.#/#.#/#.#/.#.",
    W: "#...#/#...#/#.#.#/#.#.#/.#.#.",
    X: "#.#/#.#/.#./#.#/#.#",
    Y: "#.#/#.#/.#./.#./.#.",
    Z: "###/..#/.#./#../###",
    0: "###/#.#/#.#/#.#/###",
    1: ".#/##/.#/.#/.#",
    2: "##./..#/.#./#../###",
    3: "##./..#/.#./..#/##.",
    4: "#.#/#.#/###/..#/..#",
    5: "###/#../##./..#/##.",
    6: ".##/#../###/#.#/###",
    7: "###/..#/.#./.#./.#.",
    8: "###/#.#/###/#.#/###",
    9: "###/#.#/###/..#/##.",
    ".": "./././#",
    ",": "./././#/#",
    ":": "./#/./#",
    "!": "#/#/#/./#",
    "?": "##./..#/.#./.../.#.",
    "-": ".../.../###",
    "+": ".../.#./###/.#.",
    "/": "..#/..#/.#./#../#..",
    "(": ".#/#./#./#./.#",
    ")": "#./.#/.#/.#/#.",
    "'": "#/#",
    "%": "#.#/..#/.#./#../#.#",
    "=": ".../###/.../###",
    "<": "..#/.#./#../.#./..#",
    ">": "#../.#./..#/.#./#..",
    "[": "##/#./#./#./##",
    "]": "##/.#/.#/.#/##",
    "_": ".../.../.../.../###",
    "*": ".../#.#/.#./#.#",
    "◀": "..#/.##/###/.##/..#",
    "▶": "#../##./###/##./#..",
    "▲": "...../..#../.###./#####",
    "▼": "...../#####/.###./..#..",
    "♥": "#.#/###/###/.#.",
    "⚡": "..#/.#./###/.#./#..",
    "◆": ".../.#./###/.#.",
    "•": ".../.../#",
    "×": ".../#.#/.#./#.#",
    "✓": ".../..#/#.#/.#.",
    "": "#../##./###/##./#..",
    '"': "#.#/#.#",
    "#": "#.#/###/#.#/###/#.#",
    "$": ".##/##./.#./.##/##.",
    "&": ".#./#.#/.#./#.#/.##",
    ";": "./#/./#/#",
    "@": ".##./#..#/#.##/#.../.###",
    "\\": "#../#../.#./..#/..#",
    "^": ".#./#.#",
    "`": "#./.#",
    "{": ".#/.#/#./.#/.#",
    "|": "#/#/#/#/#",
    "}": "#./#./.#/#./#.",
    "~": "..../..../.#.#/#.#.",
    "←": "..#../.#.../#####/.#.../..#..",
    "→": "..#../...#./#####/...#./..#..",
    "↑": "..#../.###./#.#.#/..#../..#..",
    "↓": "..#../..#../#.#.#/.###./..#..",
    "…": "...../...../...../...../#.#.#",
    "–": "..../..../####",
    "—": "....../....../######",
    "‘": ".#/##",
    "’": "##/#.",
    "“": ".#.#/####",
    "”": "####/#.#.",
    "°": ".#./#.#/.#.",
    "·": "././#",
    "−": ".../.../###",
    "÷": ".#./.../###/.../.#.",
    "±": ".#./###/.#./.../###"
  };
  var STAND_IN = {
    "‚": ",",
    "„": '"',
    "′": "'",
    "″": '"',
    "‐": "-",
    "‑": "-",
    "‒": "-",
    "―": "—",
    "‹": "<",
    "›": ">",
    "«": "<",
    "»": ">",
    "✕": "×",
    "✖": "×",
    "∙": "·",
    "´": "'",
    "ʼ": "’"
  };
  function parseGlyph(art, yo = 0, gap = 1) {
    const rows = art.split("/");
    let w = 0;
    for (const r of rows) if (r.length > w) w = r.length;
    let first = 0;
    while (first < rows.length - 1 && !rows[first].includes("#")) first++;
    const h = rows.length - first;
    const bits2 = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const r = rows[first + j];
      for (let i = 0; i < r.length; i++) if (r.charCodeAt(i) === 35) bits2[j * w + i] = 1;
    }
    return { bits: bits2, w, h, adv: w + gap, yo: yo + first };
  }
  function embolden(g) {
    const w = g.w + 1, h = g.h;
    const src = (
      /** @type {Uint8Array} */
      g.bits
    );
    const bits2 = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < g.w; i++) {
        if (src[j * g.w + i]) {
          bits2[j * w + i] = 1;
          bits2[j * w + i + 1] = 1;
        }
      }
    }
    return { bits: bits2, w, h, adv: g.adv + 1, yo: g.yo };
  }
  var MAKE_FONT_OPTIONS = takes("font.makeFont", "art base name height lineHeight space gap kern caps bold missing");
  function makeFont(o) {
    MAKE_FONT_OPTIONS(o);
    const { base, art = {} } = o;
    if (base && base.scale !== 1) throw new Error(`makeFont: the base "${base.name}" is a scaled copy; start from the font itself and scale the result`);
    const glyphs = /* @__PURE__ */ new Map();
    const gap = o.gap ?? base?.gap ?? 1, wider = gap - (base?.gap ?? 1);
    let caps = o.caps;
    if (base) for (const [code, g] of base.glyphs) {
      const ch = String.fromCharCode(code), lender = (STAND_IN[ch] ?? ch.normalize("NFD")).charCodeAt(0);
      if (!g.bits || g === base.missing || lender !== code && base.glyphs.get(lender) === g) continue;
      if (ch.toUpperCase() !== ch && base.glyphs.get(ch.toUpperCase().charCodeAt(0)) === g) {
        caps ??= true;
        continue;
      }
      const own = o.bold ? embolden(g) : g;
      glyphs.set(code, wider ? { ...own, adv: own.adv + wider } : own);
    }
    for (const [ch, a] of Object.entries(art)) {
      if (ch.length !== 1) throw new Error(`makeFont: "${ch}" is ${ch.length} UTF-16 code units and a letter is one: give its art to a private character ('\\uE100') and write that in the text`);
      glyphs.set(ch.charCodeAt(0), typeof a === "string" ? parseGlyph(a, 0, gap) : parseGlyph(a[0], a[1], gap));
    }
    if (caps) for (const [code, g] of [...glyphs]) {
      const small = String.fromCharCode(code).toLowerCase();
      if (small.length === 1 && small.charCodeAt(0) !== code && !(small in art)) glyphs.set(small.charCodeAt(0), g);
    }
    const height = o.height ?? (base ? base.height : [...glyphs.values()].reduce((a, g) => Math.max(a, g.yo + g.h), 1));
    const space = o.space ?? (base ? base.space : Math.ceil(height / 2));
    const kern = new Map(base ? base.kern : []);
    for (const low of caps ? [true, false] : [false]) for (const [pairs, dx] of Object.entries(o.kern ?? {})) {
      for (const p of (low ? pairs.toLowerCase() : pairs).split(" ")) kern.set(p.charCodeAt(0) << 16 | p.charCodeAt(1), dx);
    }
    glyphs.set(160, { bits: null, w: 0, h: 0, adv: space, yo: 0 });
    for (const [ch, to] of Object.entries(STAND_IN)) {
      const g = glyphs.get(to.charCodeAt(0));
      if (g && !glyphs.has(ch.charCodeAt(0))) glyphs.set(ch.charCodeAt(0), g);
    }
    const wide = Math.max(3, Math.round(height * 0.6)), side = `/#${".".repeat(wide - 2)}#`;
    const missing = o.missing || !base ? parseGlyph(o.missing ?? "#".repeat(wide) + side.repeat(Math.max(0, height - 2)) + "/" + "#".repeat(wide)) : base.missing;
    return { name: o.name ?? base?.name ?? "font", height, lineHeight: o.lineHeight ?? height + (base ? base.lineHeight - base.height : 3), space, gap, glyphs, kern, missing, scale: 1 };
  }
  var KERN_CAPS = "LT LV LY TA AT AV VA AY YA TJ FA PA FJ PJ VJ YJ WA AW T. T, Y. Y, V. V, P. P, F. F, W. W, 7. 7, L' A' 'A /A A\\ T- -T Y- -Y";
  var KERN_SMALL = "lt lv ly ta at av va ay ya tj fa pa fj pj Ta Tc Td Te Tg To Tq Ts Va Ya Fa Pa Ty Tu Tr Tm Tn t. t, y. y, v. v, p. p, f. f, r. r,";
  var FONT_UI = makeFont({
    name: "ui",
    height: 7,
    kern: { [KERN_CAPS]: -1, [KERN_SMALL]: -1, "L'": -2 },
    art: { ...UI_ART, ...Object.fromEntries(Object.entries(UI_SMALL_ART).map(([ch, rows]) => [ch, [rows, 2]])) }
  });
  var FONT_BOLD = makeFont({
    name: "bold",
    base: { ...FONT_UI, kern: /* @__PURE__ */ new Map() },
    bold: true,
    caps: true,
    lineHeight: 11,
    space: 5,
    art: BOLD_ART,
    kern: { [KERN_CAPS]: -1 },
    missing: "#####/#...#/#...#/#...#/#...#/#...#/#####"
  });
  var FONT_TINY = makeFont({ name: "tiny", height: 5, lineHeight: 7, caps: true, art: TINY_ART, kern: { "LT LY LV TA AT TJ": -1 } });
  var scaledCache = /* @__PURE__ */ new WeakMap();
  function scaleFont(font, n) {
    n = Math.max(1, Math.round(n));
    if (n === 1) return font;
    let copies = scaledCache.get(font);
    if (!copies) scaledCache.set(font, copies = /* @__PURE__ */ new Map());
    const hit = copies.get(n);
    if (hit) return hit;
    const done = /* @__PURE__ */ new Map();
    const up = (g) => {
      let o = done.get(g);
      if (o) return o;
      if (!g.bits) {
        o = { bits: null, w: 0, h: 0, adv: g.adv * n, yo: 0 };
        done.set(g, o);
        return o;
      }
      const src = g.bits;
      const w = g.w * n, h = g.h * n;
      const bits2 = new Uint8Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) bits2[j * w + i] = src[(j / n | 0) * g.w + (i / n | 0)];
      o = { bits: bits2, w, h, adv: g.adv * n, yo: g.yo * n };
      done.set(g, o);
      return o;
    };
    const glyphs = /* @__PURE__ */ new Map();
    for (const [code, g] of font.glyphs) glyphs.set(code, up(g));
    const kern = /* @__PURE__ */ new Map();
    for (const [k, v] of font.kern) kern.set(k, v * n);
    const f = {
      name: `${font.name}@${n}`,
      height: font.height * n,
      lineHeight: font.lineHeight * n,
      space: font.space * n,
      gap: gapOf(font) * n,
      glyphs,
      kern,
      missing: up(font.missing),
      scale: n
    };
    copies.set(n, f);
    return f;
  }
  var MISSING = /* @__PURE__ */ new Set();
  function glyphOf(font, c) {
    const g = font.glyphs.get(c);
    if (g) return g;
    const ch = String.fromCharCode(c), base = ch.normalize("NFD").charCodeAt(0);
    let r = base !== c ? font.glyphs.get(base) : void 0;
    if (!r) {
      r = font.missing;
      if (!MISSING.has(ch)) {
        MISSING.add(ch);
        console.warn(`ui font: no glyph for "${ch}" (U+${c.toString(16).toUpperCase().padStart(4, "0")}) in font ${font.name}: it draws as a box. Write it in ASCII, or give the font a letter for it: font.makeFont({ base, art: { '${ch}': rows } })`);
      }
    }
    font.glyphs.set(c, r);
    return r;
  }
  function missingGlyphs() {
    return [...MISSING];
  }
  var _lineW = 0;
  var _nextStart = 0;
  var gapOf = (font) => font.gap ?? font.scale;
  function advance(font, prev, c) {
    if (c === 32) return font.space;
    const g = glyphOf(font, c);
    let a = g.adv;
    if (prev) {
      const k = font.kern.get(prev << 16 | c);
      if (k) a += k;
    }
    return a;
  }
  function measureRange(font, text, i0, i1) {
    let w = 0, prev = 0, last2 = 0;
    for (let i = i0; i < i1; i++) {
      const c = text.charCodeAt(i);
      w += advance(font, prev, c);
      prev = c;
      last2 = c;
    }
    if (last2 && last2 !== 32) w -= gapOf(font);
    return w < 0 ? 0 : w;
  }
  function lineEnd(font, text, start, maxWidth) {
    const n = text.length;
    let w = 0, prev = 0;
    let breakAt = -1, breakW = 0;
    let i = start;
    for (; i < n; i++) {
      const c = text.charCodeAt(i);
      if (c === 10) {
        _lineW = trimW(font, w, prev);
        _nextStart = i + 1;
        return i;
      }
      if (c === 32) {
        breakAt = i;
        breakW = trimW(font, w, prev);
      }
      const a = advance(font, prev, c);
      if (maxWidth > 0 && c !== 32 && w + a - gapOf(font) > maxWidth && breakAt >= 0) {
        _lineW = breakW;
        let ns = breakAt;
        while (ns < n && text.charCodeAt(ns) === 32) ns++;
        _nextStart = ns;
        return breakAt;
      }
      w += a;
      prev = c;
    }
    _lineW = trimW(font, w, prev);
    _nextStart = n;
    return n;
  }
  function trimW(font, w, prev) {
    return prev && prev !== 32 ? w - gapOf(font) : w;
  }
  function measure(text, font = FONT_UI) {
    let best = 0, i = 0;
    const n = text.length;
    if (n === 0) return 0;
    do {
      lineEnd(font, text, i, 0);
      if (_lineW > best) best = _lineW;
      i = _nextStart;
    } while (i < n);
    return best;
  }
  function countLines(text, maxWidth = 0, font = FONT_UI) {
    let lines = 0, i = 0;
    const n = text.length;
    if (n === 0) return 0;
    do {
      lineEnd(font, text, i, maxWidth);
      i = _nextStart;
      lines++;
    } while (i < n);
    if (text.charCodeAt(n - 1) === 10) lines++;
    return lines;
  }
  var TEXT_HEIGHT_OPTIONS = takes("font.textHeight", "font maxWidth lineHeight");
  function textHeight(text, opts = {}) {
    TEXT_HEIGHT_OPTIONS(opts);
    const font = opts.font || FONT_UI;
    const lh = opts.lineHeight || font.lineHeight;
    const lines = countLines(text, opts.maxWidth || 0, font);
    return lines <= 0 ? 0 : (lines - 1) * lh + font.height;
  }
  function wrap(text, maxWidth, font = FONT_UI) {
    const out4 = [];
    let i = 0;
    const n = text.length;
    while (i < n) {
      const e = lineEnd(font, text, i, maxWidth);
      out4.push(text.slice(i, e));
      i = _nextStart;
    }
    return out4;
  }
  var GLYPH_OUT = new Float32Array(4);
  var letters = new Float32Array(4 * 64);
  function askLetters(fx, t, end, n, scale) {
    if (letters.length < end * 4) letters = new Float32Array(end * 8);
    for (let i = 0, k = 0; i < end; i++, k += 4) {
      GLYPH_OUT[0] = GLYPH_OUT[1] = 0;
      GLYPH_OUT[2] = -1;
      GLYPH_OUT[3] = 1;
      fx(i, t, GLYPH_OUT, n);
      letters[k] = Math.round(GLYPH_OUT[0]) * scale;
      letters[k + 1] = Math.round(GLYPH_OUT[1]) * scale;
      letters[k + 2] = GLYPH_OUT[2];
      letters[k + 3] = GLYPH_OUT[3];
    }
    return letters;
  }
  var PASSES = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [1, 1, 1], [0, 2, 2], [0, 0, 3]];
  function drawRange(ui, font, text, i0, i1, x, y, color, alpha, moved, own) {
    let prev = 0;
    for (let i = i0; i < i1; i++) {
      const c = text.charCodeAt(i);
      if (c === 32) {
        x += font.space;
        prev = c;
        continue;
      }
      const g = glyphOf(font, c);
      if (prev) {
        const k = font.kern.get(prev << 16 | c);
        if (k) x += k;
      }
      if (g.bits) {
        if (moved === null) ui.bitmap(g.bits, g.w, g.h, x, y + g.yo, color, alpha);
        else if (moved[i * 4 + 3] > 0) {
          const k = i * 4;
          ui.bitmap(g.bits, g.w, g.h, x + moved[k], y + g.yo + moved[k + 1], own && moved[k + 2] >= 0 ? moved[k + 2] : color, alpha);
        }
      }
      x += g.adv;
      prev = c;
    }
    return x;
  }
  var DRAW_OPTIONS = often(takes("font.draw", "font color alpha shadow outline align:left|right|center maxWidth lineHeight maxChars glyph t"));
  function draw(ui, text, x, y, opts) {
    DRAW_OPTIONS(opts);
    const font = opts && opts.font || FONT_UI;
    const color = opts && opts.color !== void 0 ? opts.color : DEFAULT_COLOR;
    const alpha = opts && opts.alpha !== void 0 ? opts.alpha : 1;
    const shadow = opts ? opts.shadow : void 0;
    const outline = opts ? opts.outline : void 0;
    const align = opts && opts.align || "left";
    const maxWidth = opts && opts.maxWidth || 0;
    const lh = opts && opts.lineHeight || font.lineHeight;
    const maxChars = opts && opts.maxChars !== void 0 ? opts.maxChars : Infinity;
    const n = text.length;
    const s = font.scale;
    x = Math.round(x);
    y = Math.round(y);
    if (alpha <= 0) return y;
    const moved = opts && opts.glyph ? askLetters(opts.glyph, opts.t || 0, Math.min(n, Math.ceil(maxChars)), n, s) : null;
    let ly = y;
    for (let turn = 0; turn < (moved ? PASSES.length : 1); turn++) {
      let i = 0;
      ly = y;
      while (i < n) {
        let e = lineEnd(font, text, i, maxWidth);
        const next = _nextStart;
        if (i >= maxChars) break;
        if (e > maxChars) e = maxChars;
        const lx = align === "center" ? x - (_lineW >> 1) : align === "right" ? x - _lineW : x;
        for (let k = moved ? turn : 0; k < (moved ? turn + 1 : PASSES.length); k++) {
          const p = PASSES[k], what = p[2];
          const c = what === 0 ? outline : what === 1 ? shadow : what === 3 ? color : outline !== void 0 && outline !== null ? shadow : null;
          if (c !== void 0 && c !== null) drawRange(ui, font, text, i, e, lx + p[0] * s, ly + p[1] * s, c, alpha, moved, what === 3);
        }
        ly += lh;
        i = next;
      }
    }
    return ly;
  }
  function poses(o) {
    const T = o.loop && o.loop > 0 ? o.loop : 0, want = o.hz === 0 ? 60 : Math.min(60, o.hz ?? 7.5);
    const hz = stepRate(want, T), N2 = T > 0 ? Math.max(1, Math.round(T * hz)) : 0;
    const pose = (t) => Math.floor(loopT(t, T) * hz + 1e-6);
    return { T, N: N2, hz, pose, at: (t) => pose(t) / hz };
  }
  var GLYPH_WAVE_OPTIONS = takes("font.glyphWave", "amp period spread hz loop");
  function glyphWave(o = {}) {
    GLYPH_WAVE_OPTIONS(o);
    const c = poses(o), amp = o.amp ?? 2, spread = o.spread ?? 0.12, P = snapPeriod(o.period ?? 1.2, c.T);
    return (i, t, out4) => {
      out4[1] += amp * Math.sin(Math.PI * 2 * (c.at(t) / P - i * spread));
    };
  }
  var GLYPH_SHAKE_OPTIONS = takes("font.glyphShake", "amp seed hz loop");
  function glyphShake(o = {}) {
    GLYPH_SHAKE_OPTIONS(o);
    const c = poses(o), amp = o.amp ?? 1, seed = o.seed ?? 1;
    return (i, t, out4) => {
      const k = c.pose(t) * 2;
      out4[0] += (hash2(i, k, seed) * 2 - 1) * amp;
      out4[1] += (hash2(i, k + 1, seed) * 2 - 1) * amp;
    };
  }
  var GLYPH_RAMP_OPTIONS = takes("font.glyphRamp", "ramp period spread hz loop");
  function glyphRamp(o) {
    GLYPH_RAMP_OPTIONS(o);
    if (!o || !o.ramp || !o.ramp.length) throw new Error("glyphRamp: needs a ramp (the colours the letters go through)");
    const c = poses(o), C2 = o.ramp, n = C2.length, spread = o.spread ?? 0.06, P = snapPeriod(o.period ?? 1.6, c.T);
    return (i, t, out4) => {
      const u = c.at(t) / P - i * spread;
      out4[2] = C2[Math.min(n - 1, Math.floor((u - Math.floor(u)) * n))];
    };
  }
  var GLYPH_POP_OPTIONS = takes("font.glyphPop", "at every dur rise off hz loop");
  function glyphPop(o = {}) {
    GLYPH_POP_OPTIONS(o);
    const c = poses({ hz: o.hz ?? 30, loop: o.loop }), rise = o.rise ?? 4;
    const first = Math.round((o.at ?? 0) * c.hz), step3 = Math.round((o.every ?? 0.05) * c.hz - 1e-6), settle = Math.max(1, Math.round((o.dur ?? 0.25) * c.hz));
    const stay = o.off === void 0 ? Infinity : Math.round((o.off - (o.at ?? 0)) * c.hz);
    return (i, t, out4) => {
      let a = c.pose(t) - first - i * step3;
      if (c.N) a = (a % c.N + c.N) % c.N;
      if (a < 0 || a >= stay) {
        out4[3] = 0;
        return;
      }
      const u = Math.min(1, a / settle);
      out4[1] += rise * (1 - u) * (1 - u) * Math.cos(Math.PI * 1.5 * u);
    };
  }
  var STAMP = {
    /** @type {{ put: (x: number, y: number, c: number) => any } | null} */
    pb: null,
    mirror: false,
    ax: 0,
    aw: 0,
    /** @param {Uint8Array} bits @param {number} w @param {number} h @param {number} x @param {number} y @param {number} color */
    bitmap(bits2, w, h, x, y, color) {
      const pb = (
        /** @type {{ put: (x: number, y: number, c: number) => any }} */
        this.pb
      );
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!bits2[j * w + i]) continue;
        const px2 = x + i;
        pb.put(this.mirror ? 2 * this.ax + this.aw - 1 - px2 : px2, y + j, color);
      }
    }
  };
  var STAMP_TEXT_OPTIONS = takes("stampText", "color font align:left|right|center mirror outline shadow lineHeight maxWidth glyph t");
  function stampText(pb, text, x, y, o) {
    STAMP_TEXT_OPTIONS(o);
    const font = o.font || FONT_UI, w = measure(text, font), al = o.align || "left";
    STAMP.pb = pb;
    STAMP.mirror = !!o.mirror;
    STAMP.aw = w;
    STAMP.ax = Math.round(al === "center" ? x - (w >> 1) : al === "right" ? x - w : x);
    draw(
      /** @type {any} */
      STAMP,
      text,
      x,
      y,
      { font, color: o.color, align: al, outline: o.outline, shadow: o.shadow, lineHeight: o.lineHeight, maxWidth: o.maxWidth, glyph: o.glyph, t: o.t }
    );
    STAMP.pb = null;
    return w;
  }
  var TYPEWRITER_OPTIONS = takes("createTypewriter", "cps onChar pauses");
  function createTypewriter(opts = {}) {
    TYPEWRITER_OPTIONS(opts);
    const cps = opts.cps || 42;
    const pauses = opts.pauses !== false;
    let wait = 0;
    const tw = {
      text: "",
      count: 0,
      done: true,
      set(text) {
        tw.text = text;
        tw.count = 0;
        tw.done = text.length === 0;
        wait = 0;
      },
      update(dt, fast2 = false) {
        if (tw.done) return 0;
        wait -= dt * (fast2 ? 4 : 1);
        let shown2 = 0;
        const n = tw.text.length;
        while (wait <= 0 && tw.count < n) {
          const c = tw.text.charCodeAt(tw.count);
          tw.count++;
          shown2++;
          let d = 1 / cps;
          if (pauses && tw.count < n) {
            if (c === 46 || c === 33 || c === 63 || c === 8230) d += 0.22;
            else if (c === 44 || c === 59 || c === 58) d += 0.1;
            else if (c === 10) d += 0.12;
          }
          wait += d;
          if (c !== 32 && c !== 10 && opts.onChar) opts.onChar(c, tw.count - 1);
        }
        if (tw.count >= n) tw.done = true;
        return shown2;
      },
      skip() {
        tw.count = tw.text.length;
        tw.done = true;
        wait = 0;
      }
    };
    return tw;
  }

  // engine/ui/ui.js
  init_scale();
  init_options();
  var DEFAULT_UI_COLORS = Object.freeze({
    ink: 789518,
    fill: 1842208,
    fillAlpha: 0.94,
    cell: 2500139,
    frame: 9211028,
    frameLo: 5921378,
    inner: 1118484,
    text: 14606050,
    textHi: 16777215,
    textDim: 10132130,
    textOff: 6052964,
    accent: 13684952,
    barFrom: 6974066,
    barTo: 11842748,
    ghost: 15790320,
    keyCap: 12895436,
    keyLip: 8026754,
    keyLegend: 1842208
  });
  var UI_THEME_OPTIONS = takes("createUiTheme", "ink fill fillAlpha cell frame frameLo inner text textHi textDim textOff accent barFrom barTo ghost keyCap keyLip keyLegend font fontBold fontTiny shadow keyLabels actions cursor panels", "", { actions: "up down left right confirm cancel", panels: "window tag cell strip" });
  function createUiTheme(o = {}) {
    UI_THEME_OPTIONS(o);
    const c = { ...DEFAULT_UI_COLORS, ...o };
    const panels = {
      window: { fill: c.fill, fillAlpha: c.fillAlpha, frame: c.frame, frameLo: c.frameLo, inner: c.inner, cut: 1, ornament: true, accent: c.accent },
      tag: { fill: c.fill, fillAlpha: c.fillAlpha, frame: c.frame, frameLo: c.frameLo, inner: null, cut: 1 },
      cell: { fill: c.cell, frame: c.frameLo, inner: null, cut: 1 },
      strip: { fill: c.fill, fillAlpha: Math.min(c.fillAlpha, 0.86), frame: c.frame, frameLo: c.frame, inner: null, cut: 0 },
      ...o.panels ?? {}
    };
    return {
      ...c,
      font: o.font ?? FONT_UI,
      fontBold: o.fontBold ?? FONT_BOLD,
      fontTiny: o.fontTiny ?? FONT_TINY,
      shadow: o.shadow === void 0 ? c.ink : o.shadow,
      panels,
      keyLabels: { left: "←", right: "→", up: "↑", down: "↓", confirm: "Z", cancel: "X", pause: "ESC", ...o.keyLabels ?? {} },
      actions: { up: "up", down: "down", left: "left", right: "right", confirm: "confirm", cancel: "cancel", ...o.actions ?? {} },
      cursor: o.cursor ?? ""
    };
  }
  var DEFAULT_UI_THEME = createUiTheme();
  var PANEL_STYLE_OPTIONS = often(takes("panel: its style", "fill fillAlpha frame side frameLo inner innerFlat cut notch ornament accent"));
  var STAMP_PANEL_OPTIONS = takes("stampPanel", "z frame face border bevel recess tilt lip");
  function makeIcon(art, colors = {}) {
    const rows = art.split("/");
    const h = rows.length;
    let w = 0;
    for (const r of rows) if (r.length > w) w = r.length;
    const byChar = /* @__PURE__ */ new Map();
    for (let j = 0; j < h; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === "." || ch === " ") continue;
        let bits2 = byChar.get(ch);
        if (!bits2) {
          bits2 = new Uint8Array(w * h);
          byChar.set(ch, bits2);
        }
        bits2[j * w + i] = 1;
      }
    }
    const layers = [];
    for (const [ch, bits2] of byChar) {
      const color = colors[ch] !== void 0 ? colors[ch] : colors["#"] !== void 0 ? colors["#"] : DEFAULT_UI_COLORS.text;
      layers.push({ bits: bits2, color });
    }
    return { w, h, layers };
  }
  var ICONS = Object.freeze({
    /** 7×6 heart */
    heart: makeIcon(".##.##./#######/#######/.#####./..###../...#..."),
    /** 5×5 diamond */
    diamond: makeIcon("..#../.###./#####/.###./..#.."),
    /** 5×3 down chevron ("more" marker of dialogue boxes) */
    more: makeIcon("#####/.###./..#.."),
    /** 4×7 menu cursor (right-pointing wedge) */
    cursor: makeIcon("#.../##../###./####/###./##../#..."),
    /** 5×5 marker dot */
    marker: makeIcon(".###./#####/##.##/#####/.###.")
  });
  var PROGRESS_BAR_OPTIONS = often(takes("progressBar", "from to track steps segments gapColor ghost ghostColor tip gloss alpha"));
  var BAR_OPTIONS = often(takes("bar", "ghost segments alpha"));
  var UI_TEXT_OPTIONS = often(takes("uiText", "align:left|right|center color alpha font maxWidth maxChars"));
  var MENU_OPTIONS = takes("createMenu", "index wrap theme");
  var MENU_DRAW_OPTIONS = often(takes("menu.draw", "align:left|center lineHeight width font alpha disabledColor shadow outline"));
  var DIALOGUE_BOX_OPTIONS = takes("createDialogueBox", "theme cps onChar");
  var TOASTS_OPTIONS = takes("createToasts", "theme max seconds");
  var UI_HITS_OPTIONS = takes("createUiHits", "theme keys unit");

  // engine/ui/uimock.js
  init_scale();
  init_options();
  var OPTIONS38 = takes("createUiMock", "width height");

  // engine/audio/audio.js
  init_options();

  // engine/audio/synth.js
  init_options();

  // engine/audio/mix.js
  var open = /* @__PURE__ */ new WeakMap();
  function isOfflineContext(ctx) {
    return !!ctx && typeof /** @type {any} */
    ctx.startRendering === "function";
  }
  function plug(src, dest) {
    const ctx = dest.context;
    if (!isOfflineContext(ctx)) {
      src.connect(dest);
      return;
    }
    const end = open.get(dest);
    if (!end) {
      open.set(dest, dest);
      src.connect(dest);
      return;
    }
    const a = ctx.createGain();
    a.connect(end);
    src.connect(a);
    open.set(dest, a);
  }

  // engine/audio/synth.js
  var noiseCache = /* @__PURE__ */ new WeakMap();
  function noiseBuffer(ctx) {
    let b = noiseCache.get(ctx);
    if (b) return b;
    const n = Math.floor(ctx.sampleRate);
    b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    const rng = makeRng(24301);
    for (let i = 0; i < n; i++) d[i] = rng() * 2 - 1;
    noiseCache.set(ctx, b);
    return b;
  }
  function synthTone(ctx, out4, type, t, f0, f1, dur, peak, attack = 4e-3) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(1, f0), t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(8e-4, t + dur);
    plug(o, g);
    plug(g, out4);
    o.start(t);
    o.stop(t + dur + 0.02);
    return o;
  }
  function synthNoise(ctx, out4, ftype, t, f0, f1, q, dur, peak, attack = 3e-3, offset = 0) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuffer(ctx);
    s.loop = true;
    f.type = ftype;
    f.Q.value = q;
    f.frequency.setValueAtTime(Math.max(10, f0), t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(8e-4, t + dur);
    plug(s, f);
    plug(f, g);
    plug(g, out4);
    s.start(t, offset % 0.9);
    s.stop(t + dur + 0.02);
  }
  function synthEnv(ctx, out4, t, a, peak, len, rel) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (len > a) g.gain.setValueAtTime(peak, t + len);
    g.gain.setTargetAtTime(0, Math.max(t + a, t + len), rel / 4);
    plug(g, out4);
    return g;
  }
  function synthOsc(ctx, out4, type, f, t, stop, detune = 0, level = 1) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(1, f), t);
    if (detune) o.detune.setValueAtTime(detune, t);
    if (level === 1) plug(o, out4);
    else {
      const g = ctx.createGain();
      g.gain.value = level;
      plug(o, g);
      plug(g, out4);
    }
    o.start(t);
    if (stop < Infinity) o.stop(stop);
    return o;
  }
  function synthLfo(ctx, param, hz, depth, t, stop, full = 0, wait = 0) {
    const l = ctx.createOscillator(), lg = ctx.createGain();
    l.frequency.value = hz;
    if (full > 0) {
      lg.gain.setValueAtTime(0, t);
      if (wait > 0) lg.gain.setValueAtTime(0, t + wait);
      lg.gain.linearRampToValueAtTime(depth, t + full);
    } else lg.gain.value = depth;
    plug(l, lg);
    for (const p of Array.isArray(param) ? param : [param]) lg.connect(p);
    l.start(t);
    if (stop < Infinity) l.stop(stop);
    return l;
  }
  var tone2 = synthTone;
  var noise2 = synthNoise;
  var env = synthEnv;
  var osc = synthOsc;
  var R = {
    // short rising blip
    jump(ctx, out4, t, p, g) {
      tone2(ctx, out4, "square", t, 250 * p, 540 * p, 0.1, 0.1 * g);
      tone2(ctx, out4, "triangle", t, 500 * p, 1080 * p, 0.08, 0.1 * g);
      return 0.12;
    },
    // soft thud: sine drop + dull noise tick
    land(ctx, out4, t, p, g) {
      tone2(ctx, out4, "sine", t, 130 * p, 48 * p, 0.14, 0.5 * g, 2e-3);
      noise2(ctx, out4, "lowpass", t, 900, 220, 0.7, 0.07, 0.22 * g);
      return 0.16;
    },
    land_hard(ctx, out4, t, p, g) {
      tone2(ctx, out4, "sine", t, 110 * p, 36 * p, 0.24, 0.7 * g, 2e-3);
      noise2(ctx, out4, "lowpass", t, 1600, 180, 0.7, 0.16, 0.4 * g);
      return 0.26;
    },
    // air swish: band-passed noise sweeping up
    whoosh(ctx, out4, t, p, g) {
      noise2(ctx, out4, "bandpass", t, 700 * p, 3200 * p, 1.4, 0.17, 0.5 * g, 0.03, 0.31);
      return 0.19;
    },
    // crunchy impact
    hit(ctx, out4, t, p, g) {
      noise2(ctx, out4, "highpass", t, 900, 2400, 0.7, 0.07, 0.42 * g, 1e-3, 0.12);
      tone2(ctx, out4, "square", t, 210 * p, 80 * p, 0.09, 0.22 * g, 1e-3);
      tone2(ctx, out4, "sine", t, 95 * p, 50 * p, 0.12, 0.4 * g, 1e-3);
      return 0.13;
    },
    // falling buzz with a wobble
    hurt(ctx, out4, t, p, g) {
      const o = tone2(ctx, out4, "sawtooth", t, 330 * p, 110 * p, 0.28, 0.2 * g, 4e-3);
      synthLfo(ctx, o.frequency, 28, 26, t, t + 0.3);
      noise2(ctx, out4, "bandpass", t, 1200, 400, 1, 0.16, 0.22 * g, 2e-3, 0.5);
      return 0.3;
    },
    // two-note chime
    pickup(ctx, out4, t, p, g) {
      tone2(ctx, out4, "sine", t, 1175 * p, 1175 * p, 0.22, 0.2 * g, 2e-3);
      tone2(ctx, out4, "sine", t + 0.06, 1760 * p, 1760 * p, 0.32, 0.2 * g, 2e-3);
      tone2(ctx, out4, "triangle", t + 0.06, 3520 * p, 3520 * p, 0.14, 0.05 * g, 2e-3);
      return 0.4;
    },
    // ignition: rising noise + warm swell + a small chime on top (something lights up / powers on)
    ignite(ctx, out4, t, p, g) {
      noise2(ctx, out4, "bandpass", t, 240, 2600, 0.9, 0.55, 0.45 * g, 0.12, 0.2);
      tone2(ctx, out4, "sine", t, 196 * p, 392 * p, 0.7, 0.22 * g, 0.15);
      tone2(ctx, out4, "sine", t + 0.22, 784 * p, 784 * p, 0.5, 0.12 * g, 0.01);
      tone2(ctx, out4, "sine", t + 0.3, 1175 * p, 1175 * p, 0.5, 0.1 * g, 0.01);
      return 0.85;
    },
    ui_move(ctx, out4, t, p, g) {
      tone2(ctx, out4, "triangle", t, 700 * p, 700 * p, 0.045, 0.22 * g, 2e-3);
      return 0.06;
    },
    ui_select(ctx, out4, t, p, g) {
      tone2(ctx, out4, "triangle", t, 660 * p, 660 * p, 0.06, 0.22 * g, 2e-3);
      tone2(ctx, out4, "triangle", t + 0.055, 990 * p, 990 * p, 0.12, 0.22 * g, 2e-3);
      return 0.19;
    },
    ui_back(ctx, out4, t, p, g) {
      tone2(ctx, out4, "triangle", t, 560 * p, 560 * p, 0.06, 0.2 * g, 2e-3);
      tone2(ctx, out4, "triangle", t + 0.055, 392 * p, 392 * p, 0.12, 0.2 * g, 2e-3);
      return 0.19;
    },
    dash(ctx, out4, t, p, g) {
      noise2(ctx, out4, "bandpass", t, 500, 2600, 0.8, 0.2, 0.5 * g, 0.012, 0.66);
      tone2(ctx, out4, "sawtooth", t, 420 * p, 140 * p, 0.16, 0.08 * g, 4e-3);
      return 0.22;
    },
    step(ctx, out4, t, p, g) {
      noise2(ctx, out4, "lowpass", t, 1400 * p, 500 * p, 0.8, 0.045, 0.22 * g, 1e-3, 0.4);
      return 0.05;
    },
    blip(ctx, out4, t, p, g) {
      tone2(ctx, out4, "square", t, 440 * p, 420 * p, 0.04, 0.09 * g, 2e-3);
      return 0.05;
    },
    error(ctx, out4, t, p, g) {
      tone2(ctx, out4, "square", t, 150 * p, 140 * p, 0.07, 0.14 * g, 2e-3);
      tone2(ctx, out4, "square", t + 0.1, 120 * p, 110 * p, 0.1, 0.14 * g, 2e-3);
      return 0.22;
    },
    death(ctx, out4, t, p, g) {
      tone2(ctx, out4, "sawtooth", t, 420 * p, 55 * p, 0.9, 0.2 * g, 6e-3);
      tone2(ctx, out4, "sine", t, 210 * p, 40 * p, 0.9, 0.3 * g, 6e-3);
      noise2(ctx, out4, "lowpass", t, 3e3, 200, 0.7, 0.7, 0.25 * g, 0.01, 0.05);
      return 0.95;
    },
    splash(ctx, out4, t, p, g) {
      noise2(ctx, out4, "lowpass", t, 3800 * p, 500 * p, 0.6, 0.36, 0.45 * g, 6e-3, 0.77);
      tone2(ctx, out4, "sine", t, 300 * p, 90 * p, 0.12, 0.2 * g, 2e-3);
      return 0.4;
    },
    growl(ctx, out4, t, p, g) {
      const o = tone2(ctx, out4, "sawtooth", t, 90 * p, 60 * p, 0.6, 0.3 * g, 0.05);
      synthLfo(ctx, o.frequency, 17, 14, t, t + 0.62);
      noise2(ctx, out4, "lowpass", t, 500, 260, 1, 0.5, 0.2 * g, 0.05, 0.6);
      return 0.62;
    },
    // boom: low noise burst with a long lowpass tail + a sub sine drop + a bright crack on top
    explosion(ctx, out4, t, p, g) {
      noise2(ctx, out4, "lowpass", t, 2400 * p, 120 * p, 0.8, 0.9, 0.7 * g, 4e-3, 0.1);
      tone2(ctx, out4, "sine", t, 90 * p, 30 * p, 0.7, 0.8 * g, 3e-3);
      noise2(ctx, out4, "highpass", t, 2500, 1200, 0.7, 0.08, 0.3 * g, 1e-3, 0.45);
      return 0.95;
    },
    generic(ctx, out4, t, p, g) {
      tone2(ctx, out4, "sine", t, 520 * p, 480 * p, 0.08, 0.2 * g, 3e-3);
      return 0.1;
    }
  };
  var SYNTH_RECIPES = Object.keys(R);
  var DEFINE_SOUND_OPTIONS = takes("defineSound", "words");
  var PLAY_SYNTH_OPTIONS = takes("playSynth", "gain pitch when");
  var LOOPS = {
    hum: { filter: "lowpass", hz: 260, q: 1.2, level: 0.14, tone: 55 },
    machine: { filter: "lowpass", hz: 320, q: 1.5, level: 0.18, tone: 48, lfo: 3.3, depth: 80 },
    rain: { filter: "highpass", hz: 2400, q: 0.5, level: 0.12 },
    wind: { filter: "bandpass", hz: 520, q: 0.8, level: 0.16, lfo: 0.13, depth: 320 },
    water: { filter: "lowpass", hz: 900, q: 0.7, level: 0.12, lfo: 0.4, depth: 260 },
    fire: { filter: "bandpass", hz: 1300, q: 0.6, level: 0.1, lfo: 7, depth: 500 },
    default: { filter: "lowpass", hz: 800, q: 0.6, level: 0.1 }
  };
  var SYNTH_LOOPS = Object.keys(LOOPS).filter((k) => k !== "default");
  var BED_OPTIONS = takes("defineBed", "level filter:allpass|bandpass|highpass|highshelf|lowpass|lowshelf|notch|peaking hz q lfo depth tone wave:custom|sawtooth|sine|square|triangle toneLevel play");
  var START_SYNTH_LOOP_OPTIONS = takes("startSynthLoop", "gain pitch");
  var V2 = {
    // plucked string: bright attack, a low-pass that closes as it decays
    pluck: { len: 0.3, play(ctx, out4, t, f, len, g) {
      const rel = 0.18, end = t + len + rel;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.Q.value = 2;
      lp.frequency.setValueAtTime(Math.min(16e3, f * 8), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(80, f * 1.5), t + len + rel);
      plug(lp, env(ctx, out4, t, 4e-3, 0.16 * g, 0.02, len + rel));
      osc(ctx, lp, "sawtooth", f, t, end + 0.05);
      osc(ctx, lp, "triangle", f * 2, t, end + 0.05);
      return len + rel;
    } },
    // round bass: saw under a low low-pass, plus a sine an octave down
    bass: { len: 0.28, play(ctx, out4, t, f, len, g) {
      const rel = 0.08, end = t + len + rel;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.Q.value = 4;
      lp.frequency.setValueAtTime(Math.min(4e3, f * 6), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(60, f * 2), t + Math.min(0.2, len));
      const e = env(ctx, out4, t, 6e-3, 0.22 * g, len, rel);
      plug(lp, e);
      osc(ctx, lp, "sawtooth", f, t, end + 0.05);
      osc(ctx, e, "sine", f / 2, t, end + 0.05);
      return len + rel;
    } },
    // square lead with a slow vibrato
    lead: { len: 0.25, play(ctx, out4, t, f, len, g) {
      const rel = 0.06, end = t + len + rel;
      const o = osc(ctx, env(ctx, out4, t, 0.01, 0.09 * g, len, rel), "square", f, t, end + 0.05);
      synthLfo(ctx, o.frequency, 5.5, f * 0.012, t, end + 0.05, Math.min(0.3, len));
      return len + rel;
    } },
    // saw: three detuned saws under an open low-pass, a hard attack: the chords and hooks of dance music
    saw: { len: 0.2, play(ctx, out4, t, f, len, g) {
      const rel = 0.12, end = t + len + rel;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.Q.value = 1;
      lp.frequency.setValueAtTime(Math.min(14e3, f * 14), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(200, f * 4), end);
      plug(lp, env(ctx, out4, t, 4e-3, 0.06 * g, len, rel));
      for (const d of [-12, 0, 12]) osc(ctx, lp, "sawtooth", f, t, end + 0.05, d);
      return len + rel;
    } },
    // soft pad: two detuned saws, slow attack and release
    pad: { len: 1.2, play(ctx, out4, t, f, len, g) {
      const rel = 0.6, end = t + len + rel;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.Q.value = 0.7;
      lp.frequency.value = Math.min(6e3, f * 3);
      plug(lp, env(ctx, out4, t, Math.min(0.35, len * 0.4), 0.07 * g, len, rel));
      osc(ctx, lp, "sawtooth", f, t, end + 0.05, -7);
      osc(ctx, lp, "sawtooth", f, t, end + 0.05, 7);
      return len + rel;
    } },
    // bell: a sine plus an inharmonic partial, long decay
    bell: { len: 0.1, play(ctx, out4, t, f, len, g) {
      const dec = 1.4 + len, end = t + dec;
      const e1 = env(ctx, out4, t, 2e-3, 0.14 * g, 2e-3, dec), e2 = env(ctx, out4, t, 2e-3, 0.06 * g, 2e-3, dec * 0.4);
      osc(ctx, e1, "sine", f, t, end + 0.05);
      osc(ctx, e2, "sine", f * 2.76, t, end + 0.05);
      return dec;
    } },
    // organ: octave-stacked sines, flat sustain
    organ: { len: 0.4, play(ctx, out4, t, f, len, g) {
      const rel = 0.05, end = t + len + rel;
      const e = env(ctx, out4, t, 0.01, 0.08 * g, len, rel);
      osc(ctx, e, "sine", f, t, end + 0.05);
      osc(ctx, e, "sine", f * 2, t, end + 0.05);
      osc(ctx, e, "triangle", f / 2, t, end + 0.05);
      return len + rel;
    } },
    // bowed string: a saw through a body resonance, slow bow attack, delayed vibrato, a little bow noise
    bowed: { len: 0.6, play(ctx, out4, t, f, len, g) {
      const rel = 0.16, end = t + len + rel;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.Q.value = 1.2;
      lp.frequency.value = Math.min(9e3, f * 5);
      const body = ctx.createBiquadFilter();
      body.type = "peaking";
      body.frequency.value = 900;
      body.Q.value = 1.4;
      body.gain.value = 5;
      const e = env(ctx, out4, t, Math.min(0.09, len * 0.3), 0.1 * g, len, rel);
      plug(lp, body);
      plug(body, e);
      const o = osc(ctx, lp, "sawtooth", f, t, end + 0.05), o2 = osc(ctx, lp, "sawtooth", f, t, end + 0.05, 4);
      synthLfo(ctx, [o.frequency, o2.frequency], 5.2, f * 9e-3, t, end + 0.05, Math.min(0.4, len), Math.min(0.15, len * 0.5));
      noise2(ctx, e, "bandpass", t, f * 3, f * 3, 1.5, len + rel * 0.5, 0.05, Math.min(0.08, len * 0.3));
      return len + rel;
    } },
    // drums, and noises that behave like them: freq (if > 0) tunes the body
    kick: { len: 0.25, drum: true, play(ctx, out4, t, f, len, g) {
      const f0 = f > 0 ? f : 140;
      tone2(ctx, out4, "sine", t, f0, f0 * 0.32, len, 0.75 * g, 2e-3);
      noise2(ctx, out4, "lowpass", t, 2400, 300, 0.7, 0.03, 0.2 * g, 1e-3);
      return len;
    } },
    snare: { len: 0.16, drum: true, play(ctx, out4, t, f, len, g) {
      noise2(ctx, out4, "bandpass", t, 2600, 1400, 0.8, len, 0.45 * g, 1e-3, 0.4);
      tone2(ctx, out4, "triangle", t, f > 0 ? f : 200, (f > 0 ? f : 200) * 0.7, len * 0.6, 0.25 * g, 1e-3);
      return len;
    } },
    // hand clap: three quick noise bursts a few ms apart, then a short room tail
    clap: { len: 0.14, drum: true, play(ctx, out4, t, f, len, g) {
      const fc = f > 0 ? f : 1500;
      for (let k = 0; k < 3; k++) noise2(ctx, out4, "bandpass", t + k * 0.011, fc, fc, 1.1, 0.02, 0.38 * g, 1e-3, 0.13 * k);
      noise2(ctx, out4, "bandpass", t + 0.03, fc, fc * 0.7, 0.9, len, 0.2 * g, 2e-3, 0.5);
      return len + 0.03;
    } },
    hat: { len: 0.05, drum: true, play(ctx, out4, t, f, len, g) {
      noise2(ctx, out4, "highpass", t, f > 0 ? f : 7e3, f > 0 ? f : 7e3, 0.9, len, 0.22 * g, 1e-3, 0.7);
      return len;
    } },
    // crash cymbal: a splash of noise over a ring of squares that share no harmonic, and a long fall
    crash: { len: 1.8, drum: true, play(ctx, out4, t, f, len, g) {
      const f0 = f > 0 ? f : 5e3;
      noise2(ctx, out4, "highpass", t, f0, f0 * 0.8, 0.6, len, 0.3 * g, 1e-3, 0.3);
      noise2(ctx, out4, "bandpass", t, f0 * 0.7, f0 * 0.5, 0.8, len * 0.4, 0.22 * g, 1e-3, 0.6);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = f0;
      hp.Q.value = 0.7;
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.035 * g, t);
      e.gain.exponentialRampToValueAtTime(8e-4, t + len * 0.7);
      plug(hp, e);
      plug(e, out4);
      for (const k of [0.41, 0.57, 0.83]) osc(ctx, hp, "square", f0 * k, t, t + len * 0.7 + 0.02);
      return len;
    } },
    // riser: noise that opens and swells for `len` s and stops dead: the beat after it falls. With a pitch, a saw climbs an
    // octave inside it
    riser: { len: 2, drum: true, play(ctx, out4, t, f, len, g) {
      const end = t + len, stop = end + 0.03;
      const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), e = ctx.createGain();
      s.buffer = noiseBuffer(ctx);
      s.loop = true;
      bp.type = "bandpass";
      bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(320, t);
      bp.frequency.exponentialRampToValueAtTime(7200, end);
      e.gain.setValueAtTime(4e-3 * g, t);
      e.gain.exponentialRampToValueAtTime(Math.max(8e-4, 0.34 * g), end);
      e.gain.linearRampToValueAtTime(0, stop);
      plug(s, bp);
      plug(bp, e);
      plug(e, out4);
      s.start(t, 0.2);
      s.stop(stop);
      if (f > 0) {
        const lp = ctx.createBiquadFilter(), v = ctx.createGain();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(f * 3, t);
        lp.frequency.exponentialRampToValueAtTime(Math.min(12e3, f * 24), end);
        v.gain.setValueAtTime(2e-3 * g, t);
        v.gain.exponentialRampToValueAtTime(Math.max(8e-4, 0.09 * g), end);
        v.gain.linearRampToValueAtTime(0, stop);
        plug(lp, v);
        plug(v, out4);
        for (const d of [-9, 9]) osc(ctx, lp, "sawtooth", f, t, stop, d).frequency.exponentialRampToValueAtTime(f * 2, end);
      }
      return len;
    } }
  };
  var SYNTH_VOICES = Object.keys(V2);
  var SYNTH_DRUMS = SYNTH_VOICES.filter((k) => V2[k].drum);
  var VOICE_OPTIONS = takes("defineVoice", "play len drum");
  var SYNTH = Object.freeze({ sounds: R, beds: LOOPS, voices: V2 });
  var PLAY_VOICE_OPTIONS = takes("playVoice", "len gain when");

  // engine/audio/looper.js
  init_options();
  var HALF_PI = Math.PI / 2;
  var LOOP_WINDOW_OPTIONS = takes("loopWindow", "xfade loopStart loopEnd");
  var LOOPER_OPTIONS = takes("createLooper", "loop xfade duration rate loopStart loopEnd");

  // engine/audio/stream.js
  init_options();
  var OPTIONS39 = takes("createStreamLooper", "loop xfade duration loopStart loopEnd timeout onBlocked");

  // engine/audio/reverb.js
  init_options();
  var REVERB_ROOMS = Object.freeze({
    room: Object.freeze({ len: 0.5, predelay: 6e-3, early: 0.5, spread: 0.03, bright: 7e3, dark: 2600 }),
    hall: Object.freeze({ len: 1.9, predelay: 0.026, early: 0.25, spread: 0.07, bright: 6500, dark: 1800 }),
    cave: Object.freeze({ len: 2.8, predelay: 0.045, early: 0.3, spread: 0.16, bright: 4200, dark: 700 }),
    canyon: Object.freeze({ len: 3.2, predelay: 0.16, early: 0.65, spread: 0.9, bright: 3800, dark: 900 })
  });
  var SENDS = Object.freeze({ sfx: 0.3, music: 0.15, ambience: 0, ui: 0 });
  var OPTIONS40 = takes("reverb", "room len predelay early spread bright dark sends gain seed");

  // engine/audio/offline.js
  init_options();
  var RENDER_AUDIO_TRACE_OPTIONS = takes("renderAudioTrace", "seconds from sampleRate channels manifest manifestUrl volumes seed reverb tickEvery");
  var RENDER_SCORE_OPTIONS = takes("renderScore", "seconds from pre xfade sampleRate manifest manifestUrl volumes seed reverb");

  // engine/audio/score.js
  init_options();
  var TICK = 1 / 60;
  var OPTIONS41 = takes("createScore", "loop beds cues parts");

  // engine/audio/sequencer.js
  init_options();
  var TICK2 = 1 / 60;
  var OPTIONS42 = takes("createSequencer", "bpm stepsPerBeat swing start tracks");

  // engine/audio/scoremotion.js
  init_period();
  init_options();
  var SCORE_MOTION_OPTIONS = takes("scoreMotion", "hz seconds");

  // engine/audio/audio.js
  var BUSES = Object.freeze(["master", "music", "ambience", "sfx", "ui"]);
  var DEFAULT_VOLUMES = Object.freeze({ master: 1, music: 0.8, ambience: 0.8, sfx: 1, ui: 0.9 });
  var LOWPASS_MODES = Object.freeze({ off: { hz: 2e4, q: 0.7 }, pause: { hz: 900, q: 0.7 }, underwater: { hz: 520, q: 1.6 } });
  var MAX_DECODED = Object.freeze({ music: 2, ambience: 2 });
  var DEFAULT_CORE = Object.freeze(["jump", "land", "land_*", "step*", "hit", "hit_*", "hurt", "pickup", "ui_*"]);
  var NOOP_LOOP = Object.freeze({ id: "", playing: false, pending: false, stop() {
  }, setPosition() {
  }, setGain() {
  } });
  var TRACE_KEYS = Object.freeze(["x", "y", "gain", "pitch", "pan", "delay", "bus", "fadeIn", "fade", "duck", "len"]);
  var OPTIONS43 = takes("createAudio", "manifestUrl manifest context storageKey pauseWhenHidden preloadSfx voiceBudgets muted stream sfxCapMB seed reverb trace");
  var LOWPASS_OPTIONS = often(takes("audio.setLowpass", "hz q"));
  var NOTE_OPTIONS = often(takes("audio.note", "len gain delay"));
  var STINGER_OPTIONS = takes("audio.stinger", "duck gain");
  var FADE_OPTIONS = often(takes("audio.playMusic, playAmbience, setScene", "fade"));
  var SFX_LOOP_OPTIONS = often(takes("audio.sfxLoop", "id key on x y gain pitch fade"));
  var LOOP_OPTIONS = often(takes("audio.loop", "x y gain pitch pan bus:sfx|ui fadeIn"));
  var PLAY_OPTIONS = often(takes("audio.play", "x y gain pitch pan delay bus:sfx|ui"));

  // engine/app/app.js
  init_scale();
  init_options();

  // engine/app/debug.js
  init_options();
  var WAV_CHUNK = 1 << 20;
  var INSTALL_PAGE_CONTRACT_OPTIONS = takes("installPageContract", "name target");
  var DBG = new Float32Array(2);
  var DEBUG_FIELD_OPTIONS = often(takes("debugField", "step gain color alpha"));
  var DEBUG_PARTS_OPTIONS = often(takes("debugParts", "color alpha ox oy"));

  // engine/app/headless.js
  init_scale();
  init_lightenv();

  // engine/app/app.js
  var OPTIONS44 = takes("createApp", "canvas width height unit style uiUnit:frame scenes initial initialData seed audio input renderer rendererOptions params pageContract pointer onTick clock", "", { clock: "now raf caf" });
  var SWITCH_OPTIONS = takes("app.switchTo", "out hold in color");

  // engine/app/store.js
  init_options();
  var OPTIONS45 = takes("createStore", "key version defaults migrate sanitize storage");

  // engine/app/feel.js
  init_options();
  var OPTIONS46 = takes("createFeel", "table events audio camera loop burst enabled");

  // engine/pixelcore.js
  init_depth();

  // engine/lobes.js
  init_options();
  init_scale();
  init_palette();

  // engine/lobes/shared.js
  init_batch();
  init_depth();
  var TAU25 = Math.PI * 2;
  var clamp3 = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  var same = (a, b) => Object.keys(b).every((k) => typeof b[k] === "object" ? Array.from(b[k]).every((v, i) => a[k]?.[i] === v) : a[k] === b[k]);
  function traitsOf(q, usual = {}) {
    const edge = softRow(SOFT_EDGES, q.edge ?? usual.edge ?? "round", "edge"), inside = softRow(SOFT_INSIDES, q.inside ?? usual.inside ?? "whole", "inside"), foot = softRow(SOFT_FEET, q.foot ?? usual.foot ?? "none", "foot");
    return { edge, inside, foot, torn: edge.tear > 0 || (edge.open ?? 0) > 0, shared: !same(inside, SOFT_INSIDES.whole), stands: foot.high > 0 };
  }

  // engine/lobes.js
  var OPTIONS47 = takes("createLobes", "moves row look colors edge inside foot sun wind push z front plane seed unit");
  var PAINTS = takes("paintLobes", "laid row box colors sun edge inside foot seed unit depth");
  var given = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== void 0));
  function paintLobes(target, o) {
    const { paint: paint2, ...own } = given(o.laid);
    if (!paint2) throw new Error("paintLobes: how is it laid? laid: heaped({ cover }), sheeted({ from }) or mottled({ cell }), each from its own file in lobes/");
    const row = o.row ?? {}, q = (
      /** @type {any} */
      { ...row, ...given(o) }
    );
    PAINTS(q);
    if (!q.colors || !q.colors.length) throw new Error("paintLobes: needs `colors`, thin → dense");
    const S4 = scaleOf(o.unit ?? target), b = q.box;
    if (b && !(b[2] > 0)) q.box = [b[0], b[1], target.w - Math.max(0, b[0]), b[3]];
    return paint2(target, { ...scaleTable(row.laid ?? {}, paint2.lengths ?? [], S4, paint2.whole), ...own }, { ...q, S: S4 });
  }

  // engine/lobes/mottled.js
  init_options();
  var OPTIONS48 = takes("mottled", "cell cover soft fade belly slant patch at");
  var fbm3 = (x, y, seed) => {
    const n = valueNoise(x, y, seed) * 0.55 + valueNoise(x * 2.03 + 7.1, y * 2.03 + 3.3, seed + 1) * 0.3 + valueNoise(x * 4.1 + 1.7, y * 4.1 + 9.2, seed + 2) * 0.15;
    const t = Math.min(1, Math.max(0, (n - 0.22) / 0.56));
    return t * t * (3 - 2 * t);
  };
  function bySeed(seed) {
    const h = (n) => hash2(seed * 13 + 5, 41 + n, 7), flat2 = h(0), wide = 20 + 260 * h(1) ** 1.4, swept = h(2) > 0.7;
    return { cell: [wide, Math.max(8, wide * (0.05 + 0.42 * (1 - flat2) ** 2))], cover: 0.32 + 0.4 * h(3) ** 1.6, soft: 0.2 + 0.6 * h(4), fade: 0.14, belly: 1 + 7 * (1 - flat2), slant: swept ? 1 + 4 * h(5) : 0, patch: 0.5 * h(6) };
  }
  var mottled = (o = {}) => ({ ...o, paint });
  paint.whole = ["cell", "belly"];
  function paint(pb, o, q) {
    OPTIONS48(o);
    const S_ = q.S, seed = seedOf(q.seed, 9), R6 = Object.keys(o).every((k2) => o[k2] === void 0) ? bySeed(seed) : null, C2 = q.colors, n = C2.length, box2 = q.box;
    if (!box2) throw new Error("paintLobes: mottled() needs a box [x, y, w, h]");
    const cover = o.cover ?? R6?.cover ?? 0.45, cx = o.cell ? o.cell[0] : S_.px(R6?.cell[0] ?? 90), cy = o.cell ? o.cell[1] : S_.px(R6?.cell[1] ?? 22), slant = o.slant ?? R6?.slant ?? 0, patch = o.patch ?? R6?.patch ?? 0;
    const x0 = Math.max(0, box2[0]), x1 = Math.min(pb.w, box2[2] === void 0 ? pb.w : box2[0] + box2[2]), top = Math.max(0, box2[1]), bot = Math.min(pb.h, box2[1] + box2[3]);
    const sun = q.sun ?? [1, 0.5], stood = sun.length >= 2 ? null : sun.at ?? null, d = stood ? [0, 0] : sun.dir ?? sun, L = [-d[0], -d[1]], k = Math.max(2, Math.min(cx, cy) * 0.18), px2 = stood ? stood.x ?? stood[0] : 0, py = stood ? stood.y ?? stood[1] : 0;
    let ll = stood ? 1 : Math.hypot(L[0], L[1]) || 1, lx = stood ? 0 : L[0] / ll * k, ly = stood ? 0 : L[1] / ll * k;
    const soft = o.soft ?? R6?.soft ?? 0.6, fade = o.fade ?? R6?.fade ?? 0, belly = o.belly ?? S_.px(R6?.belly ?? 4), thr = 1 - cover, band = Math.max(1, bot - top), at = o.at;
    const RIM = n > 3 ? 0 : -1, LIT3 = n > 3 ? 1 : 0, BODY4 = Math.min(n - 1, LIT3 + 1), SHADE = n - 1;
    const dens = (X, Y) => {
      const v = (Y - top) / band;
      if (v <= 0 || v >= 1) return 0;
      const prof = Math.min(1, v / 0.55) * Math.min(1, (1 - v) / 0.12);
      const open2 = fade > 0 ? Math.min(1, v / fade) : 1;
      const lean = slant ? slant * (bot - Y) : 0, near = patch ? patch * (valueNoise((X + lean) / S_.len(170), Y / S_.len(70), seed + 7) * 1.6 - 0.95) : 0;
      return fbm3((X + lean) / cx, Y / cy, seed) * (1 - soft + soft * prof) * open2 + near + (at ? at(X, Y) : 0);
    };
    const T = traitsOf(q), W3 = Math.max(1, Math.ceil(x1 - x0)), H2 = Math.max(1, Math.ceil(bot - top)), N2 = W3 * H2, plain = !(T.torn || T.shared || T.stands);
    const tone3 = new Int8Array(plain ? 0 : N2).fill(-1), mask = new Uint8Array(tone3.length), light = new Float32Array(tone3.length), calm2 = new Float32Array(tone3.length), thin = new Float32Array(tone3.length), was = new Float32Array(tone3.length);
    let count2 = 0;
    for (let Y = top, i = 0; Y < bot; Y++) for (let X = x0; X < x1; X++, i++) {
      const d2 = dens(X, Y);
      if (d2 <= thr) {
        if (!plain) thin[i] = 1;
        continue;
      }
      if (stood) {
        ll = Math.hypot(px2 - X, py - Y) || 1;
        lx = (px2 - X) / ll * k;
        ly = (py - Y) / ll * k;
      }
      const toward2 = dens(X + lx, Y + ly), away = dens(X - lx, Y - ly);
      let t = BODY4;
      if (toward2 < d2 - 0.035) t = LIT3;
      else if (away < d2 - 0.05 || dens(X, Y + belly) <= thr) t = SHADE;
      if (RIM === 0 && t === LIT3 && dens(X + lx * 0.4, Y + ly * 0.4) <= thr) t = RIM;
      count2++;
      if (plain) {
        pb.put(X, Y, C2[t]);
        continue;
      }
      mask[i] = 1;
      was[i] = t;
      light[i] = clamp3(0.5 + (d2 - toward2) * 4);
      calm2[i] = clamp3(0.5 + (d2 - toward2) * 1.6 + 0.3 * (0.5 - (Y - top) / band));
      thin[i] = clamp3(1 - (d2 - thr) * 5);
    }
    if (plain) return { count: count2 };
    const F = createSoftFinish(W3, H2, { edge: T.edge, inside: T.inside, foot: T.foot, wind: [Math.sign(slant) * -40 || 40, 0], seed, unit: S_ });
    F.edge(mask, 0, [was, light, calm2], thin);
    if (T.shared) F.inside(mask, light, calm2, tone3);
    else for (let i = 0; i < N2; i++) tone3[i] = mask[i] ? 3 - Math.round(was[i] + (n > 3 ? 0 : 1)) : -1;
    if (T.stands) F.foot(mask, tone3, () => H2 - 1, 0);
    const most = T.shared ? F.tones - 1 : 3;
    count2 = 0;
    for (let y = 0, i = 0; y < H2; y++) for (let x = 0; x < W3; x++, i++) if (tone3[i] >= 0) {
      count2++;
      pb.put(x0 + x, top + y, C2[clamp3(Math.round((most - tone3[i]) / most * (n - 1)), 0, n - 1)]);
    }
    return { count: count2 };
  }

  // src/px.js
  init_depth();

  // src/data.js
  var data_exports = {};
  __export(data_exports, {
    AIM_SPEED: () => AIM_SPEED,
    BRANCHES: () => BRANCHES,
    BUILDINGS: () => BUILDINGS,
    GUARDS: () => GUARDS,
    HOLE_AT: () => HOLE_AT,
    LEFT: () => LEFT,
    MINES: () => MINES,
    MIX: () => MIX,
    MIX_COST: () => MIX_COST,
    MON: () => MON,
    MONSTERS: () => MONSTERS,
    NODE: () => NODE,
    NODES: () => NODES,
    ODDS: () => ODDS,
    ORE_PER_INGOT: () => ORE_PER_INGOT,
    PLUS: () => PLUS,
    QUALITY: () => QUALITY,
    RANKS: () => RANKS,
    REFUND: () => REFUND,
    REGIONS: () => REGIONS,
    RISK: () => RISK,
    SET_POWER: () => SET_POWER,
    SLOTS: () => SLOTS,
    SPIN_GAP: () => SPIN_GAP,
    TOP_MUL: () => TOP_MUL,
    TOWER_TOP: () => TOWER_TOP,
    bankPour: () => bankPour,
    canBuild: () => canBuild,
    canClimb: () => canClimb,
    canCraft: () => canCraft,
    canUnlock: () => canUnlock,
    craftTime: () => craftTime,
    crust: () => crust,
    diceFor: () => diceFor,
    divinity: () => divinity,
    dwarfCount: () => dwarfCount,
    dwarfEvery: () => dwarfEvery,
    dwarfForce: () => dwarfForce,
    dwarfRate: () => dwarfRate,
    dwarfReach: () => dwarfReach,
    errand: () => errand,
    failRisk: () => failRisk,
    floorMon: () => floorMon,
    floorNeed: () => floorNeed,
    floorStone: () => floorStone,
    fmt: () => fmt,
    forgeTick: () => forgeTick,
    fresh: () => fresh,
    fullName: () => fullName,
    furnaceCap: () => furnaceCap,
    gearPower: () => gearPower,
    goal: () => goal,
    hardOf: () => hardOf,
    hitsOf: () => hitsOf,
    holeLevel: () => holeLevel,
    itemName: () => itemName,
    itemPower: () => itemPower,
    lowSlot: () => lowSlot,
    monHp: () => monHp,
    monOf: () => monOf,
    newJob: () => newJob,
    nextBuilding: () => nextBuilding,
    nextLoad: () => nextLoad,
    oreAt: () => oreAt,
    oreOdds: () => oreOdds,
    people: () => people,
    pieceLoot: () => pieceLoot,
    pileSum: () => pileSum,
    placeName: () => placeName,
    plan: () => plan,
    plusNow: () => plusNow,
    poured: () => poured,
    power: () => power,
    rankOf: () => rankOf,
    reach: () => reach,
    reachable: () => reachable,
    recipe: () => recipe,
    restore: () => restore,
    rollSlot: () => rollSlot,
    smeltTime: () => smeltTime,
    spin: () => spin,
    spinDue: () => spinDue,
    stats: () => stats,
    strikeEvery: () => strikeEvery,
    takeGift: () => takeGift,
    veins: () => veins,
    wheel0: () => wheel0,
    wheelMean: () => wheelMean,
    worth: () => worth
  });

  // src/mix.js
  var MIX_COST = 10;
  var MIX = {
    slime: { name: "끈적이는", color: 8294888, desc: "부산물을 하나 더 얻을 확률 +12%", fx: { luck: 0.12 } },
    rabbit: { name: "날쌘", color: 14534637, desc: "용사의 속도 +6%", fx: { tempo: 0.06 } },
    goblin: { name: "욕심쟁이", color: 16762954, desc: "탑에서 얻는 신성석 +10%", fx: { bounty: 0.1 } },
    spider: { name: "예리한", color: 15954037, desc: "치명타 확률 +5%", fx: { crit: 0.05 } },
    bat: { name: "밤을 나는", color: 9075416, desc: "사냥터를 오가는 걸음 +30%", fx: { travel: 0.3 } },
    skeleton: { name: "저주받은", color: 11559136, desc: "탑의 파수꾼과 마왕에게 주는 데미지 +15%", fx: { bane: 0.15 } },
    hound: { name: "불타는", color: 16742954, desc: "맞은 적이 불타 데미지의 20%를 더 입음", fx: { burn: 0.2 } },
    golem: { name: "용암의", color: 16730672, desc: "치명타 데미지 +0.3배", fx: { critMul: 0.3 } },
    wisp: { name: "얼어붙은", color: 8380671, desc: "맞은 적이 얼어 느려지고 데미지를 12% 더 입음", fx: { chill: 0.12 } },
    yeti: { name: "설산의", color: 14217471, desc: "용사의 전투력 +4%", fx: { might: 0.04 } },
    knight: { name: "어둠의", color: 10115792, desc: "용사의 전투력 +7%", fx: { might: 0.07 } },
    wyvern: { name: "천둥의", color: 16770666, desc: "때릴 때 8% 확률로 벼락이 떨어짐", fx: { bolt: 0.08 } }
  };
  var wornMix = (gear) => {
    const o = {};
    for (const g of Object.values(gear ?? {})) for (const [k, v] of Object.entries(MIX[g?.mix]?.fx ?? {})) o[k] = (o[k] ?? 0) + v;
    return o;
  };

  // src/village.js
  var BUILDINGS = [
    { id: "well", name: "우물", people: 5, metal: 0, ingot: 10, desc: "신성석을 10% 더 얻습니다", fx: { stone: 0.1 } },
    { id: "cabin", name: "통나무집", people: 12, metal: 0, ingot: 25, desc: "광석을 10% 더 얻습니다", fx: { ore: 0.1 } },
    { id: "farm", name: "밀밭", people: 20, metal: 1, ingot: 25, desc: "사냥터를 오가는 걸음이 30% 빨라집니다", fx: { travel: 0.3 } },
    { id: "smithy", name: "마을 대장간", people: 30, metal: 1, ingot: 45, desc: "주괴를 10% 더 얻습니다", fx: { yield: 0.1 } },
    { id: "house", name: "이층집", people: 40, metal: 2, ingot: 45, desc: "광석을 15% 더 얻습니다", fx: { ore: 0.15 } },
    { id: "market", name: "시장", people: 52, metal: 2, ingot: 70, desc: "탑에서 얻는 신성석이 20% 늘어납니다", fx: { bounty: 0.2 } },
    { id: "chapel", name: "기도당", people: 66, metal: 3, ingot: 90, desc: "신성석을 20% 더 얻습니다", fx: { stone: 0.2 } },
    { id: "watch", name: "망루", people: 74, metal: 4, ingot: 110, desc: "용사의 전투력이 10% 오릅니다", fx: { might: 0.1 } },
    { id: "wall", name: "성벽", people: 84, metal: 4, ingot: 150, desc: "용사의 전투력이 15% 오릅니다", fx: { might: 0.15 } },
    { id: "castle", name: "왕성", people: 95, metal: 5, ingot: 220, desc: "천벌의 위력이 2배가 됩니다", fx: { dmg: 2 } }
  ];
  var people = (S4) => S4.tower + 5 * Math.floor(S4.tower / 10);
  var nextBuilding = (S4) => BUILDINGS[S4.built];
  var canBuild = (S4) => {
    const b = nextBuilding(S4);
    return !!b && people(S4) >= b.people && S4.ingot[b.metal] >= b.ingot;
  };
  var placeName = (S4) => S4.built > 9 ? "용사의 왕국" : S4.built > 6 ? "번성한 마을" : S4.built > 3 ? "용사의 마을" : S4.built > 1 ? "작은 마을" : "용사의 야영지";

  // src/skills.js
  var BRANCHES = [
    { id: "mine", name: "천벌", color: "#7fd0ff" },
    { id: "smelt", name: "재련", color: "#ff9a52" },
    { id: "craft", name: "제작", color: "#d9a7ff" },
    { id: "hero", name: "용사", color: "#ffd45c" }
  ];
  var mineCost = (k, m) => 13 * Math.pow(5.4, k) * m;
  var depthCost = (d) => 10 * Math.pow(5.4, d * 0.54);
  var round = (n) => {
    const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1));
    return Math.round(n / p) * p;
  };
  var NODES = (
    /** @type {any[]} */
    []
  );
  var add = (branch, id, x, y, from, cost, icon2, name, desc, fx) => NODES.push({ branch, id, x, y, from: from ? from.split(" ") : [], cost: round(cost), icon: icon2, name, desc, fx });
  var RANKS = ["허접한 신", "견습 신", "그럴듯한 신", "쓸 만한 신", "이름난 신", "위대한 신", "창조의 신", "창세신"];
  var EDGE = [["집중하기", "숨 고르기"], ["또렷한 분노", "굳은 의지"], ["신성한 말", "매서운 눈"], ["하늘의 손길", "별의 숨결"], ["대지의 진노", "하늘의 뜻"], ["태초의 불", "태초의 말씀"]];
  var SIDE2 = [
    [
      ["reach1", "burst", "굵은 손가락", "천벌이 닿는 범위가 넓어집니다", { reach: 0.8 }],
      ["bolt1", "bolt", "날벼락", "천벌이 번개가 됩니다. 가까운 광맥으로 한 번 더 튑니다", { bolt: 1 }],
      ["eye1", "eye", "꿰뚫는 눈", "땅속에 숨은 광맥이 훨씬 멀리까지 보입니다", { eye: 14 }],
      ["quick1", "hourglass", "급한 성미", "천벌이 20% 빨라집니다", { quick: 0.2 }]
    ],
    [
      ["reach2", "burst", "묵직한 꾸지람", "천벌이 닿는 범위가 더 넓어집니다", { reach: 1 }],
      ["bolt2", "bolt", "번지는 벼락", "번개가 2번 더 튑니다", { bolt: 2 }],
      ["rich1", "ore", "살찐 땅", "땅에 묻힌 광맥이 40% 늘어납니다", { vein: 0.4 }],
      ["dwarf1", "dwarf", "드워프 광부", "드워프가 찾아와 스스로 광맥을 팝니다", { dwarf: 1 }]
    ],
    [
      ["pillar1", "pillar", "빛기둥", "천벌이 떨어진 자리를 빛기둥이 위아래로 꿰뚫습니다", { pillar: 1 }],
      ["reach3", "burst", "큰 꾸짖음", "천벌이 닿는 범위가 크게 넓어집니다", { reach: 1.6 }],
      ["ore1", "ore", "알찬 광석", "광석을 30% 더 얻습니다", { ore: 0.3 }],
      ["dwarf2", "dwarf", "드워프 형제", "드워프가 한 명 더 옵니다", { dwarf: 1 }]
    ],
    [
      ["meteor1", "meteor", "별똥별", "천벌을 8번 내릴 때마다 운석이 떨어집니다", { meteor: 1 }],
      ["bolt3", "bolt", "벼락 폭풍", "번개가 3번 더 튑니다", { bolt: 3 }],
      ["gold1", "nugget", "황금의 기적", "광맥 중 10%가 보상이 5배인 황금 광맥이 됩니다", { gold: 0.1 }],
      ["dwarf3", "dwarf", "드워프 가족", "드워프가 2명 더 옵니다", { dwarf: 2 }]
    ],
    [
      ["pillar2", "pillar", "심판의 기둥", "빛기둥이 3배 넘게 굵어집니다", { pillar: 1 }],
      ["meteor2", "meteor", "쏟아지는 별", "4번마다 운석이 떨어집니다", { meteor: 1 }],
      ["dwarf4", "pick", "신이 벼린 곡괭이", "드워프가 2배 빨리, 더 넓게 팝니다", { dig: 1 }],
      ["ore2", "ore", "풍요의 광석", "광석을 60% 더 얻습니다", { ore: 0.6 }]
    ],
    [
      ["meteor3", "meteor", "유성우", "2번마다 운석이 떨어집니다", { meteor: 1 }],
      ["reach4", "burst", "하늘이 무너지듯", "천벌이 닿는 범위가 아주 크게 넓어집니다", { reach: 2.6 }],
      ["gold2", "nugget", "황금의 땅", "광맥 중 25%가 황금 광맥이 됩니다", { gold: 0.15 }],
      ["dwarf5", "dwarf", "드워프 왕국", "드워프가 4명 더 옵니다", { dwarf: 4 }]
    ]
  ];
  var BLADE = [1.4, 1.7, 2.2, 3, 4, 5];
  var PICK = [2, 2.5, 3.5, 5, 7, 10];
  for (let k = 0; k < 6; k++) {
    const y = -(2 * k + 1), root = k ? `pick${k}` : "", [a, b, c, d] = SIDE2[k];
    add("mine", `edge${k}`, -1, y, root, mineCost(k, 1), ["faith", 0], EDGE[k][0], `천벌의 위력이 ${BLADE[k]}배가 됩니다`, { dmg: BLADE[k] });
    add("mine", `heft${k}`, 1, y, root, mineCost(k, 1.4), ["faith", 0], EDGE[k][1], `천벌의 위력이 ${BLADE[k]}배가 됩니다`, { dmg: BLADE[k] });
    add("mine", `pick${k + 1}`, 0, y - 1, `edge${k} heft${k}`, mineCost(k, 3), ["orb", k + 1], RANKS[k + 1], `신의 격이 오릅니다. 천벌의 위력이 ${PICK[k]}배가 됩니다`, { dmg: PICK[k], pick: 1 });
    for (const [n, x, from, m] of [[a, -2, `edge${k}`, 1.8], [b, -3, a[0], 3], [c, 2, `heft${k}`, 1.8], [d, 3, c[0], 3]]) add("mine", n[0], x, y, from, mineCost(k, m), [n[1], n[1] === "ore" ? k : 0], n[2], n[3], n[4]);
  }
  [["철", 1], ["은", 1.6], ["미스릴", 2], ["아다만트", 2], ["오리하르콘", 1.2]].forEach(([ore, m], i) => {
    const k = i + 1;
    const r = k < 5 ? k : 6;
    add("mine", `vein${k}`, -1, -2 * r, `pick${r}${i ? ` vein${i}` : ""}`, mineCost(k, m), ["ore", k], `${ore} 광맥`, `새로운 땅에 ${ore} 광맥이 묻힙니다. 땅도 그만큼 단단해집니다`, { open: 1 });
  });
  add("mine", "quick2", 4, -1, "quick1", mineCost(0, 2.4), ["hourglass", 0], "불같은 성미", "천벌이 15% 더 빨라집니다", { quick: 0.15 });
  add("mine", "stone1", 4, -3, "quick2", mineCost(1, 2.4), ["stone", 0], "신성석 감별", "신성석을 40% 더 얻습니다", { stone: 0.4 });
  add("mine", "self1", 4, -5, "stone1", mineCost(2, 2.4), ["eye", 0], "스스로 겨누는 천벌", "손을 놓고 있으면 천벌이 스스로 광맥을 찾아갑니다", { self: 1 });
  add("mine", "quick3", 4, -7, "self1", mineCost(3, 2.4), ["hourglass", 0], "찰나의 심판", "천벌이 20% 더 빨라집니다", { quick: 0.2 });
  add("mine", "genesis", 0, -13, "pick6 reach4", mineCost(6, 1.1), ["orb", 6], "천지개벽", "천벌을 내릴 때마다 운석이 쏟아지고, 광석을 2배로 얻습니다", { dmg: 20, doom: 1, ore: 1, pick: 1 });
  var REFUND = Object.fromEntries(Object.entries({ eye2: [0, 3], combo1: [0, 1.8], calm1: [0, 3], twin1: [1, 1.8], twin2: [1, 3], crush1: [2, 1.8], crush2: [2, 3], triple: [3, 1.8], combo2: [3, 3], keep: [3, 3], quake1: [4, 1.8], quake2: [4, 3], smash1: [5, 1.8], smash2: [5, 3], short1: [0, 2.4], short2: [1, 2.4], short3: [2, 2.4], short4: [3, 2.4], fspirit: [4, 3], hand1: [0, 1.8], hand2: [0, 3], chop1: [1, 1], fgain1: [0, 3], flen1: [1, 1.8], fpow1: [1, 3], fgain2: [2, 2], fore: [2, 3], flen2: [3, 2], fpow2: [3, 3], fleft: [3, 2.4], fgain3: [4, 2], fgold: [4, 3], grip1: [0, 1.8], grip2: [0, 3], room1: [0, 1.8], chain1: [1, 1.8], chop2: [1, 3], many1: [1, 1.8], pull1: [2, 1.8], pull2: [2, 3], spirit1: [2, 1.8], spirit2: [2, 3], chop3: [3, 1.8], room2: [3, 1.8], many2: [3, 3], pull3: [4, 1.8], press: [4, 3], spirit3: [4, 1.8], pull4: [5, 1.8], many3: [5, 3], spirit4: [5, 3] }).map(([id, [k, m]]) => [id, round(mineCost(k, m))]));
  var melt = (n) => ({ melt: n });
  var fast = (n) => `광석을 녹이는 속도가 ${Math.round(n * 100)}% 오릅니다`;
  add("smelt", "bel1", -1, 0, "", depthCost(0), ["bellows", 0], "손에 익은 풀무", fast(0.5), melt(0.5));
  add("smelt", "bel2", -2, 0, "bel1", depthCost(1.2), ["bellows", 0], "큰 풀무", fast(0.5), melt(0.5));
  add("smelt", "cap1", -2, 1, "bel2", depthCost(1.5), ["furnace", 0], "넓은 용광로", "한 번에 녹이는 주괴가 10개 늘어납니다", { room: 10 });
  add("smelt", "cap2", -3, 1, "cap1", depthCost(3), ["furnace", 0], "깊은 용광로", "한 번에 녹이는 주괴가 20개 늘어납니다", { room: 20 });
  add("smelt", "bel3", -3, 0, "bel2", depthCost(2.6), ["bellows", 0], "쌍둥이 풀무", fast(1), melt(1));
  add("smelt", "pour", -4, 0, "bel3", depthCost(3.8), ["mold", 0], "넉넉한 거푸집", fast(1), melt(1));
  add("smelt", "ember", -4, 1, "pour", depthCost(4), ["flame", 0], "꺼지지 않는 불씨", fast(1), melt(1));
  add("smelt", "sift", -5, 1, "pour", depthCost(4), ["ore", 1], "알뜰한 수레", "흘린 광석까지 긁어모아 주괴를 15% 더 얻습니다", { yield: 0.15 });
  add("smelt", "bel4", -5, 0, "pour", depthCost(4.6), ["bellows", 0], "강철 풀무", fast(1), melt(1));
  add("smelt", "loader", -6, 0, "bel4", depthCost(5.4), ["cart", 0], "달아오른 수레", fast(2), melt(2));
  add("smelt", "cap3", -6, 1, "loader", depthCost(5.8), ["furnace", 0], "거인의 용광로", "한 번에 녹이는 주괴가 80개 늘어납니다", { room: 80 });
  add("smelt", "bel5", -7, 0, "loader", depthCost(6.2), ["bellows", 0], "바람의 풀무", fast(2), melt(2));
  add("smelt", "yield1", -7, -1, "bel5", depthCost(6.6), ["ingot", 3], "순도 높은 쇳물", "주괴를 30% 더 얻습니다", { yield: 0.3 });
  add("smelt", "bel6", -8, 0, "bel5", depthCost(7), ["bellows", 0], "폭풍의 풀무", fast(3), melt(3));
  add("smelt", "auto1", -9, 0, "bel6", depthCost(7.8), ["dwarf", 0], "풀무 드워프", "드워프가 풀무를 맡아 녹이는 속도가 400% 오릅니다", { melt: 4, helper: 1 });
  add("smelt", "yield2", -9, 1, "auto1", depthCost(8.6), ["ingot", 5], "연금술", "주괴를 70% 더 얻습니다", { yield: 0.7 });
  add("smelt", "auto2", -10, 0, "auto1", depthCost(9.2), ["furnace", 0], "영원의 용광로", fast(10), melt(10));
  add("craft", "ham1", 1, 0, "", depthCost(0.6), ["hammer", 0], "무거운 망치", "장비를 만드는 시간이 15초에서 11.5초로 줄어듭니다", { hammer: 1 });
  add("craft", "sense1", 2, 0, "ham1", depthCost(1.8), ["eye", 0], "장인의 감각", "좋은 품질이 나올 확률이 오릅니다", { tol: 0.35 });
  add("craft", "offer", 2, 1, "sense1", depthCost(2.2), ["dice", 0], "행운을 부르는 모루", "용사가 장비를 받아 갈 때 주사위를 1개 더 얻습니다", { dice: 1 });
  add("craft", "ham2", 3, 0, "sense1", depthCost(3.2), ["hammer", 0], "거인의 망치", "장비를 만드는 시간이 8.5초로 줄어듭니다", { hammer: 1 });
  add("craft", "save1", 4, 0, "ham2", depthCost(4.4), ["ingot", 1], "알뜰한 벼리기", "제작에 드는 주괴가 20% 줄어듭니다", { save: 0.2 });
  add("craft", "save2", 4, 1, "save1", depthCost(5), ["skeleton", 0], "남김없이 쓰기", "제작에 드는 부산물이 20% 줄어듭니다", { savePart: 0.2 });
  add("craft", "soul1", 5, 0, "save1", depthCost(5.6), ["sword", 2], "장인의 혼", "25% 확률로 품질이 한 단계 오릅니다", { soul: 0.25 });
  add("craft", "ham3", 6, 0, "soul1", depthCost(6.8), ["hammer", 0], "번개 망치", "장비를 만드는 시간이 6초로 줄어듭니다", { hammer: 1 });
  add("craft", "sense2", 6, 1, "ham3", depthCost(7.2), ["eye", 0], "신의 감각", "좋은 품질이 나올 확률이 크게 오릅니다", { tol: 0.9 });
  add("craft", "soul2", 7, 0, "ham3", depthCost(8), ["sword", 5], "명장의 혼", "품질이 오를 확률이 60%가 됩니다", { soul: 0.35 });
  add("craft", "ham4", 8, 0, "soul2", depthCost(9), ["hammer", 0], "창세의 망치", "장비를 만드는 시간이 4초로 줄어듭니다", { hammer: 1 });
  add("hero", "pow1", 0, 1, "", depthCost(0.2), ["sword", 0], "검의 축복", "검이 주는 전투력이 20% 오릅니다", { b_sword: 0.2 });
  add("hero", "tempo1", 0, 2, "pow1", depthCost(1.4), ["boot", 0], "바람의 발", "용사가 15% 빨라집니다", { tempo: 0.15 });
  add("hero", "luck1", -1, 2, "pow1", depthCost(1.3), ["bag", 0], "전리품 주머니", "부산물을 하나 더 얻을 확률이 40%가 됩니다", { luck: 0.25 });
  add("hero", "train1", 1, 2, "pow1", depthCost(1.6), ["boot", 0], "가벼운 짐", "사냥터를 오가는 걸음이 50% 빨라집니다", { travel: 0.5 });
  add("hero", "pow2", 0, 3, "tempo1", depthCost(2.8), ["armor", 1], "방어구의 축복", "투구와 갑옷이 주는 전투력이 25% 오릅니다", { b_helm: 0.25, b_armor: 0.25 });
  add("hero", "smite1", 0, 4, "pow2", depthCost(3.8), ["bolt", 0], "천벌", "8초마다 하늘에서 벼락이 떨어져 모든 적을 때립니다", { smite: 1 });
  add("hero", "crit1", -1, 4, "pow2", depthCost(4), ["target", 0], "급소 찌르기", "치명타 확률이 20%에서 35%로 오릅니다", { crit: 0.15 });
  add("hero", "crit2", -2, 4, "crit1", depthCost(5.2), ["target", 0], "일섬", "치명타 데미지가 2배에서 3배로 오릅니다", { critMul: 1 });
  add("hero", "xp1", 1, 4, "pow2", depthCost(4), ["bag", 0], "몰이사냥", "몬스터가 한 번에 세 마리 대신 네 마리씩 나옵니다", { mob: 1 });
  add("hero", "road1", 2, 4, "xp1", depthCost(5), ["boot", 0], "지름길", "사냥터를 오가는 걸음이 100% 더 빨라집니다", { travel: 1 });
  add("hero", "pow3", 0, 5, "smite1", depthCost(5), ["charm", 3], "부적의 축복", "부적이 주는 전투력이 60% 오릅니다", { b_charm: 0.6 });
  add("hero", "tempo2", 0, 6, "pow3", depthCost(6), ["boot", 0], "질풍", "용사가 25% 더 빨라집니다", { tempo: 0.25 });
  add("hero", "luck2", -1, 6, "pow3", depthCost(6.2), ["bag", 0], "바닥 없는 주머니", "토벌할 때마다 부산물을 하나 더 얻습니다", { loot: 1 });
  add("hero", "wave", 0, 7, "tempo2", depthCost(7), ["twin", 0], "여명의 검기", "베기가 검기가 되어 모든 적을 함께 벱니다", { wave: 1 });
  add("hero", "pow4", 0, 8, "wave", depthCost(8), ["sword", 5], "여명의 가호", "모든 장비가 주는 전투력이 25% 오릅니다", { b_all: 0.25 });
  add("hero", "smite2", 0, 9, "pow4", depthCost(9), ["bolt", 0], "신의 심판", "벼락이 3초마다 떨어지고 두 배로 세집니다", { smite: 1 });
  var NODE = Object.fromEntries(NODES.map((n) => [n.id, n]));
  var MUL = { dmg: 1 };
  var ZERO = Object.fromEntries(NODES.flatMap((n) => Object.keys(n.fx).map((k) => [k, k in MUL ? 1 : 0])));
  for (const k of ["bounty", "bane", "burn", "chill", "might", "bolt"]) ZERO[k] = 0;
  var memo = (
    /** @type {any} */
    { tree: null, n: -1, key: "", v: null }
  );
  function stats(S4) {
    const ids = Object.keys(S4.tree), g = S4.gear, key = `${g.sword?.mix},${g.helm?.mix},${g.armor?.mix},${g.charm?.mix},${S4.built}`;
    if (memo.tree === S4.tree && memo.n === ids.length && memo.key === key) return memo.v;
    const v = (
      /** @type {any} */
      { ...ZERO }
    );
    for (const id of ids) for (const [k, x] of Object.entries(NODE[id]?.fx ?? {})) if (k in MUL) v[k] *= x;
    else v[k] += x;
    for (const [k, x] of Object.entries(wornMix(g))) v[k] += x;
    for (const o of BUILDINGS.slice(0, S4.built ?? 0)) for (const [k, x] of Object.entries(o.fx)) if (k in MUL) v[k] *= x;
    else v[k] += x;
    memo = { tree: S4.tree, n: ids.length, key, v };
    return v;
  }
  var reachable = (S4, n) => !S4.tree[n.id] && n.from.every((id) => S4.tree[id]);
  var canUnlock = (S4, n) => reachable(S4, n) && S4.stone >= n.cost;

  // src/smith.js
  var wheel0 = () => [1, 1.5, 1, 2, 1, 1, 1.5, 1, 2, 1, 1.5, 1];
  var ODDS = [[1, 0.3], [1.5, 0.28], [2, 0.22], [3, 0.12], [4, 0.055], [5, 0.025]];
  var TOP_MUL = 5;
  var SPIN_GAP = 20;
  var wheelMean = (S4) => S4.wheel.reduce((a, b) => a + b, 0) / S4.wheel.length;
  var pileSum = (S4) => S4.pile.ore.reduce((a, b) => a + b, 0);
  var spinDue = (S4) => S4.play - S4.spun >= SPIN_GAP && pileSum(S4) > 0;
  function spin(S4, rnd = Math.random) {
    bankPour(S4);
    const { ore, stone } = S4.pile, sum = pileSum(S4), n = Math.max(10, Math.min(44, Math.round(9 * Math.log10(sum + 1)))), balls = (
      /** @type {any[]} */
      []
    ), out4 = ore.map(() => 0);
    let all = 0;
    ore.forEach((v, m) => {
      if (!v) return;
      const k = Math.max(1, Math.round(n * v / sum));
      let got = 0;
      for (let i = 0; i < k; i++) {
        const slot = Math.floor(rnd() * S4.wheel.length), mul2 = S4.wheel[slot];
        balls.push({ m, slot, mul: mul2 });
        got += mul2;
        all += mul2;
      }
      out4[m] = Math.round(v * got / k);
    });
    for (let i = balls.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [balls[i], balls[j]] = [balls[j], balls[i]];
    }
    const mul = balls.length ? all / balls.length : 1;
    S4.pour = { ore: out4, stone: Math.round(stone * mul) };
    S4.pile = { ore: [0, 0, 0, 0, 0, 0], stone: 0 };
    S4.spun = S4.play;
    S4.spins++;
    return { balls, from: ore, fromStone: stone, ore: out4, stone: S4.pour.stone, mul, wheel: [...S4.wheel] };
  }
  function bankPour(S4) {
    const p = S4.pour;
    if (!p) return;
    S4.pour = null;
    p.ore.forEach((n, i) => {
      S4.ore[i] += n;
    });
    S4.stone += p.stone;
  }
  function rollSlot(S4, i, rnd = Math.random) {
    if (S4.dice < 1 || !(S4.wheel[i] < TOP_MUL)) return 0;
    S4.dice--;
    let x = rnd(), v = ODDS[0][0];
    for (const [m, p] of ODDS) {
      v = m;
      if ((x -= p) < 0) break;
    }
    if (v > S4.wheel[i]) S4.wheel[i] = v;
    return v;
  }
  var lowSlot = (S4) => S4.wheel.indexOf(Math.min(...S4.wheel));
  var diceFor = (S4, g) => (S4.gear[g.slot]?.tier === g.tier ? 1 : g.tier < 3 ? 1 : 2) + stats(S4).dice;
  var furnaceCap = (S4) => 6 + stats(S4).room;
  var smeltTime = (S4) => 8 / (1 + stats(S4).melt);
  var poured = (S4, n, rnd = Math.random) => {
    const x = n * (1 + stats(S4).yield);
    return Math.floor(x) + (rnd() < x % 1 ? 1 : 0);
  };
  function nextLoad(S4) {
    const cap = furnaceCap(S4), can = (m) => Math.min(cap, Math.floor(S4.ore[m] / ORE_PER_INGOT)), p = plan(S4);
    if (p) {
      const r = recipe(S4, p.slot, p.tier);
      if (S4.ingot[r.metal] < r.ingot && can(r.metal)) return { m: r.metal, n: can(r.metal) };
    }
    let b = null;
    for (let m = 5; m >= 0; m--) {
      const n = can(m);
      if (n && (!b || n > b.n * 2)) b = { m, n };
    }
    return b;
  }
  var craftTime = (S4, tier) => [15, 11.5, 8.5, 6, 4][stats(S4).hammer] * (tier === 6 ? 2 : 1);
  var AGAIN = 4;
  var partsOf = (S4, slot, tier) => Object.entries(recipe(S4, slot, tier).parts).map(([k, n]) => [monOf(Math.min(tier, 6), k), n]);
  var have = (S4, id) => S4.parts[id] ?? 0;
  var stuck = (S4, slot, tier) => {
    const r = recipe(S4, slot, tier), p = power(S4);
    return r.metal >= S4.mineOpen || partsOf(S4, slot, tier).some(([m, n]) => have(S4, m.id) < n && p < m.need);
  };
  function goal(S4) {
    let b = null;
    for (const s of SLOTS) {
      const t = (S4.gear[s.id]?.tier ?? -1) + 1;
      if (t < 6 && (!b || t < b.tier)) b = { slot: s.id, tier: t };
    }
    return b ?? (S4.gear.sword.tier < 6 ? { slot: "sword", tier: 6 } : null);
  }
  function weakest(S4) {
    let b = null, low = 1e9;
    for (const s of SLOTS) {
      const g = S4.gear[s.id];
      if (!g || g.q >= 4 && (g.plus ?? 0) >= 10) continue;
      const v = g.tier * 100 + g.q * 12 + (g.plus ?? 0);
      if (v < low) {
        low = v;
        b = { slot: s.id, tier: g.tier, again: true };
      }
    }
    return b;
  }
  function plan(S4) {
    const g = goal(S4);
    if (g && !stuck(S4, g.slot, g.tier)) return g;
    const w = weakest(S4);
    return w && !stuck(S4, w.slot, w.tier) ? w : null;
  }
  var spare = (S4, metal) => {
    const b = nextBuilding(S4);
    return b && b.metal === metal && people(S4) >= b.people ? b.ingot : 0;
  };
  var canCraft = (S4, p) => {
    const r = recipe(S4, p.slot, p.tier);
    return S4.ingot[r.metal] >= r.ingot + (p.again ? spare(S4, r.metal) : 0) && partsOf(S4, p.slot, p.tier).every(([m, n]) => have(S4, m.id) >= n);
  };
  function errand(S4) {
    if (S4.forging || S4.gift) return null;
    const p = plan(S4);
    if (!p || !p.tier) return null;
    const w = power(S4);
    for (const [i, [m, n]] of partsOf(S4, p.slot, p.tier).entries()) {
      const lack = n + (i ? 0 : MIX_COST) - have(S4, m.id);
      if (lack > 0 && w >= m.need) return { id: m.id, want: lack };
    }
    return null;
  }
  var quality = (S4, rnd) => {
    const r = rnd() ** (1 / (1 + stats(S4).tol));
    let q = r < 0.25 ? 0 : r < 0.6 ? 1 : r < 0.87 ? 2 : r < 0.97 ? 3 : 4;
    if (q < 4 && rnd() < stats(S4).soul) q++;
    return q;
  };
  function newJob(S4, slot, tier, rnd = Math.random) {
    let q = quality(S4, rnd), plus = 0;
    while (plus < 10 && rnd() >= failRisk(plus)) plus++;
    const old = S4.gear[slot];
    if (old?.tier === tier) {
      if (old.q < 4) {
        q = Math.max(q, old.q + 1);
        plus = Math.max(plus, old.plus ?? 0);
      } else {
        q = 4;
        plus = Math.min(10, Math.max(plus, (old.plus ?? 0) + 1));
      }
    }
    const mat = MONSTERS.filter((m) => MIX[m.id] && have(S4, m.id) >= MIX_COST).pop();
    if (mat) S4.parts[mat.id] -= MIX_COST;
    return { slot, tier, t: 0, dur: craftTime(S4, tier) * (old?.tier === tier ? AGAIN : 1), q, plus, mix: mat?.id ?? null };
  }
  var plusNow = (J) => {
    const u = J.t / J.dur;
    return u < 0.55 ? 0 : Math.min(J.plus, Math.floor((u - 0.55) / 0.36 * (J.plus + 1)));
  };
  function forgeTick(S4, dt, on, rnd = Math.random) {
    const F = S4.furnace;
    if (F.n) {
      F.heat += dt / smeltTime(S4);
      if (F.heat >= 1) {
        const n = poured(S4, F.n, rnd);
        S4.ingot[F.metal] += n;
        S4.furnace = { metal: F.metal, n: 0, heat: 0 };
        on("pour", { m: F.metal, n });
      }
    } else {
      const l = nextLoad(S4);
      if (l) {
        S4.ore[l.m] -= l.n * ORE_PER_INGOT;
        S4.furnace = { metal: l.m, n: l.n, heat: 0 };
        on("load", l);
      }
    }
    const J = S4.forging;
    if (J) {
      const was = plusNow(J);
      J.t += dt;
      const now2 = plusNow(J);
      if (now2 > was) on("plus", { n: now2 });
      if (J.t >= J.dur) {
        S4.forging = null;
        S4.gift = { slot: J.slot, tier: J.tier, q: J.q, plus: J.plus, mix: J.mix };
        S4.crafted++;
        on("done", S4.gift);
      }
    } else if (!S4.gift) {
      const p = plan(S4);
      if (p && canCraft(S4, p)) {
        const r = recipe(S4, p.slot, p.tier);
        S4.ingot[r.metal] -= r.ingot;
        for (const [m, n] of partsOf(S4, p.slot, p.tier)) S4.parts[m.id] -= n;
        S4.forging = newJob(S4, p.slot, p.tier, rnd);
        on("start", S4.forging);
      }
    }
  }
  function takeGift(S4) {
    const g = S4.gift;
    if (!g) return 0;
    const n = diceFor(S4, g);
    S4.gift = null;
    if (worth(S4, g.slot, g) > worth(S4, g.slot, S4.gear[g.slot])) S4.gear[g.slot] = { tier: g.tier, q: g.q, plus: g.plus ?? 0, mix: g.mix ?? null };
    S4.dice += n;
    return n;
  }

  // src/data.js
  var MINES = [
    { ore: "구리", place: "얕은 구리 광산" },
    { ore: "철", place: "붉은 철 광산" },
    { ore: "은", place: "달빛 은 광산" },
    { ore: "미스릴", place: "푸른 미스릴 갱도" },
    { ore: "아다만트", place: "심층 아다만트 갱도" },
    { ore: "오리하르콘", place: "별의 오리하르콘 광맥" }
  ];
  var SET_POWER = [40, 320, 3200, 45e3, 9e5, 25e6, 1e9];
  var SLOTS = [
    { id: "sword", name: "검", share: 0.4, ingot: 11, parts: (n) => ({ b: 5 + 7 * n }) },
    { id: "helm", name: "투구", share: 0.2, ingot: 10, parts: (n) => ({ a: 6 + 7 * n }) },
    { id: "armor", name: "갑옷", share: 0.25, ingot: 15, parts: (n) => ({ a: 5 + 7 * n, b: 4 + 5 * n }) },
    { id: "charm", name: "부적", share: 0.15, ingot: 8, parts: (n) => ({ a: 4 + 5 * n, b: 4 + 5 * n }) }
  ];
  var QUALITY = [
    { name: "일반", mul: 1, from: 0 },
    { name: "고급", mul: 1.15, from: 0.5 },
    { name: "희귀", mul: 1.35, from: 0.72 },
    { name: "걸작", mul: 1.6, from: 0.88 },
    { name: "신화", mul: 2, from: 0.97 }
  ];
  var REGIONS = [
    { name: "바람 초원" },
    { name: "속삭이는 숲" },
    { name: "잊힌 묘지" },
    { name: "용암 협곡" },
    { name: "서리 봉우리" },
    { name: "마왕성 외곽" },
    { name: "마왕의 옥좌" }
  ];
  var MONSTERS = [
    { id: "slime", name: "슬라임", region: 1, side: "a", need: 0, part: "슬라임 점액" },
    { id: "rabbit", name: "뿔토끼", region: 1, side: "b", need: 22, part: "토끼 가죽" },
    { id: "goblin", name: "고블린", region: 2, side: "a", need: 190, part: "고블린 귀걸이" },
    { id: "spider", name: "숲거미", region: 2, side: "b", need: 310, part: "거미 비단" },
    { id: "bat", name: "묘지박쥐", region: 3, side: "a", need: 2300, part: "박쥐 날개막" },
    { id: "skeleton", name: "해골 병사", region: 3, side: "b", need: 3800, part: "저주받은 뼈" },
    { id: "hound", name: "지옥견", region: 4, side: "a", need: 33e3, part: "불타는 송곳니" },
    { id: "golem", name: "용암 골렘", region: 4, side: "b", need: 55e3, part: "용암 핵" },
    { id: "wisp", name: "서리 정령", region: 5, side: "a", need: 7e5, part: "얼음 결정" },
    { id: "yeti", name: "설인", region: 5, side: "b", need: 1e6, part: "설인 털가죽" },
    { id: "knight", name: "흑기사", region: 6, side: "a", need: 2e7, part: "어둠의 갑주 조각" },
    { id: "wyvern", name: "와이번", region: 6, side: "b", need: 35e6, part: "와이번 역린" },
    { id: "demon", name: "마왕", region: 7, side: "boss", need: 9e8, part: "마왕의 뿔" }
  ];
  var GUARDS = [
    { id: "n1", base: "slime", hue: 44, aura: 16762954 },
    { id: "n2", base: "goblin", hue: 2, aura: 16734780 },
    { id: "n3", base: "skeleton", hue: 276, aura: 11559136 },
    { id: "n4", base: "golem", hue: 205, aura: 4892927 },
    { id: "n5", base: "yeti", hue: 345, aura: 16734844 },
    { id: "n6", base: "wyvern", hue: 0, aura: 16724016 }
  ].map((g, i) => ({ ...g, region: i + 1, side: "guard" }));
  var MON = Object.fromEntries([...MONSTERS, ...GUARDS].map((m) => [m.id, m]));
  var monOf = (region, side) => MONSTERS.find((m) => m.region === region && m.side === side);
  var TOWER_TOP = 100;
  var floorNeed = (n) => 8 * Math.pow(1.2045, n - 1);
  function floorMon(n) {
    const region = 1 + Math.floor(Math.floor((n - 1) / 10) * 0.6), boss = n % 10 === 0, m = boss ? GUARDS[region - 1] : monOf(region, n % 2 ? "a" : "b");
    return { ...m, name: boss ? `${n}층의 파수꾼` : m.name, need: floorNeed(n), floor: n };
  }
  var floorStone = (S4, n) => Math.round(0.35 * Math.pow(1.135, n - 1) * (n % 10 ? 1 : 6) * (1 + stats(S4).stone) * (1 + stats(S4).bounty));
  var canClimb = (S4) => S4.tower < TOWER_TOP && power(S4) >= floorNeed(S4.tower + 1);
  var ORE_PER_INGOT = 20;
  var LEFT = 0.32;
  var crust = (S4) => [0.3, 0.45, 0.6, 0.8][S4.layer - 1] ?? 1;
  var rankOf = (S4) => stats(S4).pick;
  var divinity = (S4) => Math.round(5 * stats(S4).dmg);
  var ORES = [[16, 0.42, 0.018], [110, 0.45, 0.026], [2e3, 0.6, 0.038], [28e4, 0.6, 0.012], [3e7, 0.55, 0.048], [8e10, 0.55, 0.025]];
  var hardOf = (S4, k) => {
    const t = (k & 15) - 3;
    return t >= 0 ? ORES[t][0] * 0.55 : ORES[S4.mineOpen - 1][0] * (k === 1 ? 0.25 : 0.7);
  };
  var hitsOf = (S4, k) => Math.max(1, Math.ceil(hardOf(S4, k) / divinity(S4)));
  var reach = (S4) => (2.6 + stats(S4).reach) * (1 + 0.06 * Math.min(9, Math.max(0, Math.log2(divinity(S4) / hardOf(S4, 1)))));
  var AIM_SPEED = 95;
  var strikeEvery = (S4) => 0.42 * (1 - stats(S4).quick);
  var oreAt = (S4, rnd = Math.random) => {
    const o = oreOdds(S4.mineOpen);
    let x = rnd();
    for (let i = o.length - 1; i > 0; i--) if ((x -= o[i]) < 0) return i;
    return 0;
  };
  var dwarfCount = (S4) => stats(S4).dwarf;
  var dwarfEvery = (S4) => stats(S4).dig ? 0.32 : 0.65;
  var dwarfReach = (S4) => 3.2 + stats(S4).dig * 1.8 + reach(S4) * 0.12;
  var dwarfForce = () => 0.7;
  var dwarfRate = (S4) => dwarfCount(S4) * 1.2 * (stats(S4).dig ? 3 : 1) * Math.min(1, divinity(S4) * 0.7 / hardOf(S4, 1));
  var HOLE_AT = [3, 10, 25, 50, 90, 150, 250, 400, 600, 800];
  var holeLevel = (S4) => HOLE_AT.filter((n) => S4.layer > n).length;
  function pieceLoot(S4, t, gold, rnd = Math.random, n = 1) {
    const s = stats(S4), k = (gold ? 5 : 1) * n * (1 + 0.1 * holeLevel(S4)), a = ORES[t][1] * (1 + 0.8 * Math.max(0, S4.mineOpen - 1 - t)) * (1 + s.ore) * k, g = ORES[t][2] * (1 + s.stone) * k;
    return { ore: Math.floor(a) + (rnd() < a % 1 ? 1 : 0), stone: Math.floor(g) + (rnd() < g % 1 ? 1 : 0) };
  }
  var veins = (S4) => {
    let n = 1;
    while (S4.tree[`vein${n}`]) n++;
    return n;
  };
  function oreOdds(open2) {
    const top = open2 - 1;
    if (!top) return [1, 0, 0, 0, 0, 0];
    const best = 0.6, low = 0.06 * Math.max(0, top - 1);
    return MINES.map((_, i) => i > top ? 0 : i === top ? best : i === top - 1 ? 1 - best - low : 0.06);
  }
  var recipe = (S4, slot, tier) => {
    const s = SLOTS.find((x) => x.id === slot), t = stats(S4), cut = (o) => Object.fromEntries(Object.entries(o).map(([k, n]) => [k, Math.ceil(n * (1 - t.savePart))])), ing = (n) => Math.ceil(n * (1 - t.save));
    if (tier === 6) return { ingot: ing(12e3), metal: 5, parts: cut({ a: 100, b: 100 }) };
    return { ingot: ing(Math.round(s.ingot * (1 + 2.4 * tier + 3.4 * tier * tier * Math.max(1, 2 ** (tier - 2))))), metal: tier, parts: tier ? cut(s.parts(tier)) : {} };
  };
  var ITEM_NAMES = { sword: "검", helm: "투구", armor: "갑옷", charm: "부적" };
  var itemName = (slot, tier) => tier === 6 ? "여명의 성검" : `${MINES[tier].ore} ${ITEM_NAMES[slot]}`;
  var itemPower = (slot, tier, q) => SET_POWER[tier] * SLOTS.find((x) => x.id === slot).share * QUALITY[q].mul;
  var RISK = [0, 0.05, 0.12, 0.21, 0.32, 0.44, 0.56, 0.67, 0.77, 0.85];
  var PLUS = 0.1;
  var failRisk = (plus) => RISK[plus] ?? 1;
  var fullName = (g) => `${g.mix ? `${MIX[g.mix].name} ` : ""}${itemName(g.slot, g.tier)}${g.plus ? ` +${g.plus}` : ""}`;
  var gearPower = (S4, slot, tier, q, plus = 0) => {
    const t = stats(S4);
    return itemPower(slot, tier, q) * (1 + PLUS * plus) * (1 + t[`b_${slot}`]) * (1 + t.b_all);
  };
  var worth = (S4, slot, g) => g ? gearPower(S4, slot, g.tier, g.q, g.plus) : 0;
  var power = (S4) => {
    let p = 10;
    for (const s of SLOTS) {
      const g = S4.gear[s.id];
      p += worth(S4, s.id, g);
    }
    return p * (1 + stats(S4).might);
  };
  var monHp = (m) => Math.max(12, m.need) * (m.side === "boss" ? 60 : m.side === "guard" ? 38 : 11);
  var fresh = () => ({
    v: 1,
    tree: {},
    layer: 1,
    mineOpen: 1,
    stone: 0,
    fine: 2,
    tower: 0,
    built: 0,
    ore: [0, 0, 0, 0, 0, 0],
    ingot: [0, 0, 0, 0, 0, 0],
    parts: {},
    gear: { sword: null, helm: null, armor: null, charm: null },
    gift: null,
    furnace: { metal: 0, n: 0, heat: 0 },
    pile: { ore: [0, 0, 0, 0, 0, 0], stone: 0 },
    pour: null,
    wheel: wheel0(),
    dice: 0,
    spun: -99,
    spins: 0,
    forging: null,
    tab: "mine",
    ended: false,
    hunt: null,
    asks: [],
    kills: {},
    total: 0,
    won: false,
    crafted: 0,
    play: 0,
    seen: 0,
    sound: true,
    at: 0
  });
  function restore(o) {
    const S4 = fresh(), { load: load2, autoLoad, fever, tossed, mine, named, up, pick: pick2, dead, mlv, mxp, target, faith, lv, xp, ...rest2 } = o;
    void load2, autoLoad, mlv, mxp, fever, tossed, mine, named, dead, target, lv, xp;
    Object.assign(S4, rest2, { gear: { ...S4.gear, ...o.gear }, tree: Object.fromEntries(Object.entries(o.tree ?? {}).map(([id, v]) => [{ faith1: "train1", faith2: "road1" }[id] ?? id, v]).filter(([id]) => NODES.some((n) => n.id === id))) });
    if (o.tree?.fmore) S4.stone += 49e3;
    let back = 0;
    for (const id of Object.keys(o.tree ?? {})) back += REFUND[id] ?? 0;
    if (back) {
      S4.stone += back;
      S4.refund = { stone: back, make: true };
    }
    if ((o.fine ?? 0) < 2) {
      const k = o.fine ? 4 : 10;
      S4.ore = S4.ore.map((n) => n * k);
      S4.fine = 2;
    }
    if (S4.tree.loader) S4.tree.sift = 1;
    const open2 = Math.max(o.mineOpen ?? 1, [1, 6, 11, 16, 21, 26].filter((x) => (o.mlv ?? 1) >= x).length);
    for (let k = 1; k < open2; k++) S4.tree[`vein${k}`] = 1;
    S4.mineOpen = veins(S4);
    let st = 0, fa = faith ?? 0;
    if (up || pick2) {
      const OLD = { eye: [6, 1.9], calm: [8, 2], spirit: [30, 2.3], furnace: [10, 1.9], bellows: [18, 2.1], loader: [60, 1], pour: [90, 1], hammer: [40, 3], sense: [24, 2.2], grace: [14, 2], luck: [20, 2.2] };
      for (let l = 1; l < (pick2 ?? 1); l++) st += Math.ceil(6 * Math.pow(1.285, l - 1));
      for (const [k, n] of Object.entries(up ?? {})) for (let l = 0; l < n; l++) fa += Math.ceil(OLD[k][0] * Math.pow(OLD[k][1], l));
      S4.furnace = { ...S4.furnace, heat: 0 };
    }
    if (st || fa) {
      const sum = Math.round(st + fa * (1 + S4.mineOpen));
      S4.stone += sum;
      S4.refund = { stone: sum, old: !!(up || pick2) };
    }
    if (S4.pour) {
      const p = S4.pour;
      S4.pour = null;
      p.ore.forEach((n, i) => {
        S4.ore[i] += n;
      });
      S4.stone += p.stone;
    }
    if (S4.tab === "smelt" || S4.tab === "craft") S4.tab = "forge";
    if (!o.wheel && (o.crafted || o.at)) {
      S4.dice = Math.min(40, o.crafted ?? 0);
      S4.news = S4.dice;
    }
    if (S4.forging && !S4.forging.dur) S4.forging = newJob(S4, S4.forging.slot, S4.forging.tier);
    if (S4.furnace.heat > 1) S4.furnace.heat = 0;
    const gone = (h) => !MON[h.id] || MON[h.id].side === "guard";
    S4.asks = S4.asks.filter((h) => !gone(h));
    if (S4.hunt && gone(S4.hunt)) S4.hunt = null;
    return S4;
  }
  var fmt = (n) => {
    if (n < 1e4) return Math.floor(n).toLocaleString("ko-KR");
    if (n < 1e8) return `${(n / 1e4).toFixed(n < 1e5 ? 1 : 0)}만`;
    if (n < 1e12) return `${(n / 1e8).toFixed(n < 1e10 ? 1 : 0)}억`;
    return `${(n / 1e12).toFixed(n < 1e14 ? 1 : 0)}조`;
  };

  // src/world.js
  var world_exports = {};
  __export(world_exports, {
    BIOMES: () => BIOMES,
    BLOOD: () => BLOOD,
    BRICK: () => BRICK,
    CAVE: () => CAVE,
    COMMON: () => COMMON,
    FIRE: () => FIRE,
    FY0: () => FY0,
    GOLD: () => GOLD,
    GY: () => GY,
    HOLY: () => HOLY,
    INK: () => INK,
    IRON: () => IRON,
    METAL: () => METAL,
    NIGHT: () => NIGHT,
    ROCK: () => ROCK,
    ROOMS: () => ROOMS,
    SHOW: () => SHOW,
    STONE: () => STONE,
    TOP: () => TOP,
    VH: () => VH,
    VW: () => VW,
    WOOD: () => WOOD,
    WW: () => WW,
    biomeColors: () => biomeColors,
    inRoom: () => inRoom,
    roomX: () => roomX,
    stages: () => stages,
    zOf: () => zOf
  });
  var VW = 240;
  var VH = 420;
  var SHOW = 232;
  var ROOMS = 2;
  var WW = VW * ROOMS;
  var GY = 96;
  var TOP = 114;
  var FY0 = 214;
  var roomX = (i) => i * VW;
  var INK = 1773606;
  var R4 = (...a) => rampFrom(a, a.length);
  var ROCK = R4(3813196, 5589094, 7693956, 10128548, 12892360);
  var CAVE = R4(2366262, 3089733, 3878998, 4931434);
  var BRICK = R4(7091270, 10244180, 13137e3, 15508616);
  var STONE = R4(6051960, 8946852, 11973071, 14867946, 16316154);
  var WOOD = R4(6043192, 9066052, 12090452, 14724212);
  var IRON = R4(3946584, 6315136, 9210540, 11973071, 14867946, 16316154);
  var FIRE = R4(12074040, 15494204, 16557132, 16702592, 16774860);
  var HOLY = R4(9209012, 12367064, 15262450, 16775396);
  var GOLD = R4(10247220, 13668412, 16038992, 16702592, 16774860);
  var BLOOD = R4(8135744, 12074064, 14703712, 16293e3);
  var METAL = [
    R4(8142904, 11561032, 14455908, 16565392, 16771268),
    R4(4737120, 6843528, 9476272, 12371156, 15265010),
    R4(6845596, 9741512, 12636392, 15134970, 16777215),
    R4(2649236, 3972280, 6868172, 11071712, 15269878),
    R4(7355540, 10508480, 13664476, 16037104, 16770300),
    R4(11559984, 14981176, 16565328, 16771208, 16775892),
    R4(9210044, 12631268, 15658236, 16775388, 16777215)
  ];
  var NIGHT = [1314086, 1774386];
  var COMMON = [[INK], ROCK, CAVE, BRICK, STONE, WOOD, IRON, FIRE, HOLY, GOLD, BLOOD, ...METAL];
  var R2 = (a, n) => rampFrom(a, n);
  var BIOMES = [
    { sky: R2([4161488, 7320040, 11132146, 15136484], 7), cloud: [13888756, 16777215, 12180462, 9749220], far: [8828632, 10274781, 11851997], mid: [6266778, 7976853, 10014098], near: [4161368, 5939029, 8634201], ground: R2([2233626, 4861222, 8015412, 11040583, 13870950], 6), top: R2([1522220, 2845237, 5020220, 9227083, 14217340], 6), kind: "meadow", light: 1 },
    { sky: R2([1919575, 3111538, 6859649, 13098389], 7), cloud: [6135686, 8371084, 5016701, 4160626], far: [3832946, 4885880, 6004093], mid: [2382159, 3107669, 4095320], near: [1457206, 2051389, 2974019], ground: R2([1314580, 3219999, 5454636, 8019005, 11045464], 6), top: R2([1059103, 1919532, 3502138, 6527557, 11192926], 6), kind: "forest", light: 0.9 },
    { sky: R2([1512494, 2893392, 5719160, 10121105], 7), cloud: [5917312, 7297680, 4733804, 3813472], far: [4208234, 5063032, 6049157], mid: [2761801, 3485016, 4405864], near: [1775412, 2433092, 3287892], ground: R2([1183772, 2565176, 4407125, 6775418, 9801635], 6), top: R2([1581096, 2898496, 4939352, 7900275, 11254163], 6), kind: "grave", light: 0.8 },
    { sky: R2([2756382, 6167076, 11024415, 15764020], 7), cloud: [8268328, 10238506, 6037286, 4724772], far: [7021097, 8596779, 10501421], mid: [4527647, 5905700, 7612968], near: [2756120, 3871773, 5512483], ground: R2([1182482, 2758428, 4860458, 7357498, 10513488], 6), top: R2([2363156, 5578780, 10500638, 15235624, 16762970], 6), kind: "volcano", light: 0.9 },
    { sky: R2([3956638, 7314636, 11523048, 16053486], 7), cloud: [13624047, 16777215, 11849700, 10206425], far: [10206168, 11849699, 13952750], mid: [7180472, 9416911, 12769768], near: [4482447, 6719664, 11192286], ground: R2([1843768, 3819366, 6256022, 9151936, 12571616], 6), top: R2([5929380, 9416912, 12836074, 15398650, 16777215], 6), kind: "snow", light: 1 },
    { sky: R2([1182240, 2822712, 6036812, 11680342], 7), cloud: [4725320, 6038612, 3544124, 2625328], far: [3937854, 4922697, 6169939], mid: [2493996, 3347512, 4529222], near: [1509408, 2166058, 3150904], ground: R2([985620, 2365996, 4141126, 6376548, 9401736], 6), top: R2([2100514, 4396608, 8005206, 12600424, 15764100], 6), kind: "castle", light: 0.8 },
    { sky: R2([656658, 1837600, 4001830, 8264748], 7), cloud: [3083554, 4198950, 2230812, 1574678], far: [2755616, 3805220, 5117482], mid: [1837080, 2624286, 3673892], near: [1115410, 1706008, 2624544], ground: R2([854032, 2102818, 3680312, 5784150, 8810626], 6), top: R2([2754578, 6033440, 10231344, 14697540, 16751216], 6), kind: "throne", light: 0.8 }
  ];
  var HALL = [[4867172, 6051192, 7432846], [3428428, 4416346, 5930092], [3353426, 4274022, 5654910], [4859440, 6370106, 8276040], [4612490, 6060964, 8363972], [2889268, 4005444, 5778522]];
  var RUG = [[2890316, 4403322, 6968496, 10520796], [1326128, 2056264, 3969128, 8702096], [2758224, 4991616, 8407224, 12617956], [5903384, 9708576, 13652016, 16031824], [1850488, 2908844, 5806296, 11065588], [4983840, 8787500, 13119552, 16021600]];
  HALL.forEach((wall, i) => BIOMES.push(
    /** @type {any} */
    { ...BIOMES[i], wall, kind: "tower", ground: R2([1511967, 2893368, 4669528, 6972032, 9735339], 6), top: R2(RUG[i], 6) }
  ));
  var biomeColors = (b) => [b.sky, b.cloud, b.far, b.mid, b.near, b.ground, b.top];
  var noise1 = (x, seed, s) => {
    const i = Math.floor(x / s), f = x / s - i, k = f * f * (3 - 2 * f);
    return hash2(i, seed, 1) * (1 - k) + hash2(i + 1, seed, 1) * k;
  };
  var inRoom = (x, y) => y >= TOP && y < FY0 && x >= 14 && x < 226;
  var zOf = { bg1: 0.68, bg2: 0.8, bg3: 0.92 };
  function stages(biome, mineTier, seed = 3) {
    const b = BIOMES[biome], flat2 = { unlit: true }, k = b.kind, tones = (L, z) => L.brush({ z, mat: flat2, occ: 0, emis: 0 });
    const sky = { name: "sky", paint(ctx) {
      const S4 = ctx.layers.sky;
      tones(S4, 1);
      skyGradient(S4, 0, 0, S4.w, GY + 14, b.sky, { seam: 2, warp: 4, glow: { x: 160, y: 84, r: 110, ry: 54, steps: 1.4 }, seed: seed + biome });
      if (k === "tower") {
        const P3 = new Plate(S4.w, S4.h);
        paintLobes(P3, { laid: mottled({ cover: 0.5, cell: [40, 12] }), box: [0, 34, S4.w, 74], colors: [4, 3, 2, 1], sun: [-0.7, 0.8], seed: seed + biome });
        P3.flush(S4, b.cloud);
        return;
      }
      if (biome === 2 || biome >= 5) starField(S4, 0, 0, S4.w, 54, [b.sky[3], b.sky[4], 16774876], { density: 6, seed });
      const [sx, sy, r, c, e] = [[150, 24, 9, 16776160, 16774064], [150, 28, 8, 15332800, 13098389], [152, 26, 11, 16050904, 14207168], [160, 62, 16, 16765040, 16097340], [140, 24, 8, 16777215, 16053486], [152, 28, 13, 15759992, 12600424], [120, 36, 18, 14697540, 10231344]][biome];
      S4.disc(sx, sy, r + 1.5, e);
      S4.disc(sx, sy, r, c);
      if (biome === 6) S4.disc(sx, sy, r - 4, 1837600);
      if (biome === 2) {
        S4.disc(sx - 3, sy + 3, 3, e);
        S4.disc(sx + 4, sy - 3, 2, e);
      }
      const P = new Plate(S4.w, S4.h);
      paintLobes(P, { laid: mottled({ cover: biome === 1 ? 0.28 : 0.38, cell: [54, 13] }), box: [0, 6, S4.w, 52], colors: [4, 3, 2, 1], sun: [-0.7, 0.8], seed: seed + 11 + biome });
      P.flush(S4, b.cloud);
    } };
    const far = { name: "far", paint(ctx) {
      const H2 = GY + 20, [F, M, N2] = [ctx.layers.bg3, ctx.layers.bg2, ctx.layers.bg1], sharp = k === "snow" || k === "volcano" || k === "castle" || k === "throne";
      if (k === "tower") {
        tones(N2, zOf.bg1);
        const [d, m, l] = b.wall, gap = 78, arch = (u, y, g) => Math.abs(u) < 13 + g && y < 68 + g && (y > 34 || u * u + (y - 34) ** 2 < (13 + g) ** 2);
        for (let y = 0; y < H2; y++) for (let x = 0; x < N2.w; x++) {
          const u = (x + 20) % gap - gap / 2 + 0.5, a = Math.abs(u);
          if (arch(u, y, 0)) {
            if (a < 1) N2.put(x, y, INK);
            continue;
          }
          if (arch(u, y, 1)) {
            N2.put(x, y, INK);
            continue;
          }
          if (arch(u, y, 4)) {
            N2.put(x, y, (Math.floor(Math.atan2(y - 34, u) * 5) + (y >> 3)) % 2 ? l : m);
            continue;
          }
          if (a > gap / 2 - 7) {
            const e = a > gap / 2 - 1;
            N2.put(x, y, a < gap / 2 - 6 ? INK : y % 24 === 0 ? d : u > 0 ? e ? m : l : e ? m : d);
            continue;
          }
          if (y > 82) {
            N2.put(x, y, y === 83 ? INK : y < 86 ? l : m);
            continue;
          }
          const row = Math.floor(y / 8), q = x + (row & 1) * 9, h = hash2(Math.floor(q / 18), row, seed + biome);
          N2.put(x, y, y % 8 === 7 || q % 18 === 0 ? d : h < 0.18 ? l : h < 0.5 ? m : y % 8 === 0 ? m : d);
        }
        for (let x = gap - 20; x < N2.w; x += gap) {
          N2.rect(x - 3, 50, 6, 3, INK);
          N2.rect(x - 1, 53, 2, 8, INK);
          N2.rect(x - 2, 51, 4, 1, GOLD[2]);
          N2.poly([[x - 4, 50], [x, 38], [x + 4, 50]], FIRE[1]);
          N2.poly([[x - 2, 50], [x, 43], [x + 2, 50]], FIRE[3]);
        }
        return;
      }
      const land2 = (L, z, base, amp, t, sd, freq) => {
        tones(L, z);
        const top = [];
        for (let x = 0; x < L.w; x++) {
          let h = noise1(x, sd, freq) * 0.7 + noise1(x, sd + 9, freq * 0.4) * 0.3;
          if (sharp) h = Math.abs((x / freq + hash2(Math.floor(x / freq), sd, 2) * 0.4) % 1 - 0.5) * 1.4 * (0.6 + 0.6 * hash2(Math.floor(x / freq), sd, 4)) + h * 0.3;
          top[x] = Math.round(base - amp * h);
        }
        for (let x = 0; x < L.w; x++) {
          const slope = top[Math.min(L.w - 1, x + 3)] - top[Math.max(0, x - 3)];
          for (let y = top[x]; y < H2; y++) {
            const d = y - top[x];
            L.put(x, y, d < 2 || sharp && slope > 0 && d < 12 + noise1(x, sd, 5) * 6 ? t[2] : d < 16 + noise1(x, sd + 2, 9) * 7 ? t[1] : t[0]);
          }
        }
        return top;
      };
      const tf = land2(F, zOf.bg3, 74, 34, b.far, seed + biome * 31, 46), tm = land2(M, zOf.bg2, 84, 22, b.mid, seed + 3 + biome * 31, 34), tn = land2(N2, zOf.bg1, 93, 12, b.near, seed + 6 + biome * 31, 42);
      const each = (L, gap, sd, fn) => {
        for (let x = 4, i = 0; x < L.w - 4; i++) {
          fn(Math.round(x), hash2(i, sd, 3));
          x += gap * (0.55 + hash2(i, sd, 1));
        }
      };
      const pine = (L, x, y, h, t) => {
        L.rect(x, y - 3, 2, 5, t[0]);
        for (let j = 0; j < h; j++) {
          const w = Math.round(j % 6 * 0.6 + j * 0.26);
          L.hline(x - w, x + w + 1, y - 3 - h + j, t[0]);
          if (w > 1) L.hline(x - w + 1, x, y - 3 - h + j, t[j % 6 < 3 ? 2 : 1]);
        }
      };
      const puff = (L, x, y, r, t) => {
        L.rect(x, y - 5, 3, 8, t[0]);
        L.disc(x + 1, y - r - 3, r + 1, t[0]);
        L.disc(x + 0.5, y - r - 3.5, r, t[1]);
        L.disc(x - r * 0.3, y - r * 1.3 - 4, r * 0.55, t[2]);
      };
      if (k === "meadow") {
        each(M, 30, 1, (x, h) => puff(M, x, tm[x] + 1, 4 + h * 3, b.mid));
        each(N2, 52, 2, (x, h) => puff(N2, x, tn[x] + 1, 7 + h * 4, b.near));
      }
      if (k === "forest") {
        each(F, 13, 4, (x, h) => pine(F, x, tf[x] + 4, 14 + h * 12, b.far));
        each(M, 18, 5, (x, h) => pine(M, x, tm[x] + 4, 24 + h * 16, b.mid));
        each(N2, 40, 6, (x, h) => {
          const w = 6 + (h * 4 | 0);
          N2.rect(x, 8, w, 96, b.near[0]);
          N2.rect(x + 1, 8, 2, 96, b.near[1]);
          N2.ellipse(x + 3, 8 + h * 6, 20, 9, b.near[0]);
          N2.ellipse(x, 5 + h * 6, 15, 6, b.near[1]);
        });
      }
      if (k === "grave") {
        each(M, 58, 7, (x, h) => {
          const y = tm[x] + 4, w = 9, g = 20 + (h * 14 | 0);
          M.rect(x, y - g, w, g, b.mid[0]);
          M.rect(x + 1, y - g + 1, 2, g, b.mid[2]);
          M.tri(x - 2, y - g, x + w + 2, y - g, x + w / 2, y - g - 10, b.mid[0]);
          M.rect(x + 4, y - g + 6, 2, 4, 16050904);
        });
        each(N2, 24, 8, (x, h) => {
          const y = tn[x] + 2;
          if (h < 0.4) {
            N2.rect(x + 3, y - 13, 3, 13, b.near[2]);
            N2.rect(x, y - 10, 9, 3, b.near[2]);
          } else {
            N2.rect(x, y - 8, 9, 9, b.near[1]);
            N2.ellipse(x + 4.5, y - 8, 4.5, 4, b.near[1]);
            N2.rect(x, y - 8, 2, 8, b.near[2]);
          }
        });
        each(N2, 130, 9, (x) => {
          const y = tn[x] + 2, c = b.near[0];
          N2.line(x, y, x - 2, y - 26, c, 4);
          N2.line(x - 2, y - 24, x + 11, y - 42, c, 2);
          N2.line(x - 2, y - 18, x - 14, y - 34, c, 2);
          N2.line(x + 5, y - 33, x + 3, y - 44, c, 2);
        });
      }
      if (k === "volcano") {
        const v = 84;
        for (let y = 24; y < 100; y++) {
          const w = 8 + (y - 24) * 0.86;
          F.hline(v - w, v + w, y, b.far[0]);
          F.hline(v - w, v - w * 0.4, y, b.far[1]);
        }
        for (let y = 24; y < 74; y++) {
          const x = v + Math.round(Math.sin(y * 0.2) * 3 + (y - 24) * 0.1);
          F.hline(x - 1, x + 2, y, 15764020);
          F.put(x, y, 16762970);
        }
        F.rect(v - 7, 23, 15, 2, 16762970);
        each(N2, 40, 8, (x, h) => {
          N2.poly([[x, tn[x] + 5], [x + 5, tn[x] - 12 - h * 16], [x + 12, tn[x] + 5]], b.near[0]);
          N2.poly([[x + 1, tn[x] + 5], [x + 5, tn[x] - 9 - h * 16], [x + 6, tn[x] + 5]], b.near[2]);
        });
      }
      if (k === "snow") {
        each(M, 24, 3, (x, h) => pine(M, x, tm[x] + 3, 13 + h * 9, b.mid));
        each(N2, 50, 6, (x, h) => pine(N2, x, tn[x] + 3, 22 + h * 12, b.near));
      }
      if (k === "castle" || k === "throne") {
        const tower = (L, x, y, w, h, t) => {
          L.rect(x, y - h, w, h + 12, t[0]);
          L.rect(x + 1, y - h, 2, h + 10, t[2]);
          L.tri(x - 3, y - h, x + w + 3, y - h, x + w / 2, y - h - 4 - w * 1.3, t[1]);
          L.rect(x + (w >> 1), y - h + 5, 2, 4, 15764100);
          if (h > 36) L.rect(x + (w >> 1), y - h + 16, 2, 4, 12600424);
        };
        const c = Math.round(F.w * 0.4);
        F.rect(c - 32, 58, 74, 40, b.far[0]);
        for (const [dx, w, h] of [[-34, 10, 32], [-20, 11, 46], [-1, 15, 58], [20, 11, 42], [36, 9, 28]]) tower(F, c + dx, 80, w, h, b.far);
        each(M, 70, 5, (x, h) => tower(M, x, tm[x] + 6, 10, 20 + (h * 20 | 0), b.mid));
        each(N2, 42, 7, (x, h) => {
          N2.poly([[x, 102], [x + 4, 80 - h * 16], [x + 10, 102]], b.near[0]);
          N2.poly([[x + 1, 102], [x + 4, 83 - h * 16], [x + 5, 102]], b.near[2]);
        });
      }
    } };
    const ore = METAL[mineTier], G2 = b.ground;
    const under = { name: "under", paint(ctx) {
      const P = ctx.layers.surface, solid = (x, y) => y >= GY && !inRoom(x, y), soil = (x) => GY + 9 + Math.round(noise1(x, 41, 17) * 5);
      tones(P, Z.SURFACE);
      const stone = (x, y, cw, ch, sd) => {
        const cx = Math.floor(x / cw), cy = Math.floor(y / ch);
        let d1 = 1e9, d2 = 1e9, id = 0, vx = 0, vy = 0;
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
          const a = cx + i, c = cy + j, px2 = (a + 0.2 + hash2(a, c, sd) * 0.6 + (c & 1) * 0.3) * cw, py = (c + 0.25 + hash2(a, c, sd + 1) * 0.5) * ch, dx = (x - px2) / cw, dy = (y - py) / ch, d = Math.hypot(dx, dy);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            id = hash2(a, c, sd + 2);
            vx = dx;
            vy = dy;
          } else if (d < d2) d2 = d;
        }
        return [d2 - d1, id, vx, vy];
      };
      for (let y = GY; y < VH; y++) for (let x = 0; x < WW; x++) {
        if (!solid(x, y)) continue;
        const top = soil(x);
        if (y < top) {
          const r = Math.floor((y - GY) / 4), br = (y - GY) % 4 === 3 || (x + r * 7) % 14 === 0;
          P.put(x, y, br ? G2[1] : hash2(Math.floor((x + r * 7) / 14), r, seed) < 0.25 ? G2[3] : G2[2]);
          continue;
        }
        if (y === top) {
          P.put(x, y, INK);
          continue;
        }
        const [e, id, vx, vy] = stone(x, y, 16, 11, seed);
        P.put(x, y, e < 0.13 ? ROCK[0] : vx + vy < -0.34 ? ROCK[id > 0.6 ? 3 : 2] : id > 0.72 ? ROCK[2] : ROCK[1]);
      }
      for (let x = 0; x < WW; x++) {
        const h = k === "tower" ? 4 : 3 + Math.round(noise1(x, 77, 3) * 3);
        P.brush({ z: Z.SURFACE - 0.01 });
        for (let y = 0; y < h; y++) P.put(x, GY + y, b.top[y === 0 ? 4 : y < h - 1 ? 3 : 2]);
        P.put(x, GY + h, INK);
      }
      for (let i = 0; i < 74; i++) {
        const x = Math.round(hash2(i, seed, 8) * 228 + 6), y = i < 30 ? Math.round(GY + 22 + hash2(i, seed, 9) * 80) : Math.round(FY0 + 10 + hash2(i, seed, 9) * 180);
        if (!solid(x - 4, y) || !solid(x + 4, y) || !solid(x, y - 4) || y > VH - 5 || Math.abs(x - 120) < 40 && Math.abs(y - FY0 - 11) < 22) continue;
        P.poly([[x - 3, y + 0.5], [x + 0.5, y - 3], [x + 4, y + 0.5], [x + 0.5, y + 4]], INK);
        P.poly([[x - 2, y + 0.5], [x + 0.5, y - 2], [x + 3, y + 0.5], [x + 0.5, y + 3]], ore[2]);
        P.put(x, y - 1, ore[4]);
        P.put(x - 1, y, ore[3]);
      }
      tones(P, Z.WALL);
      for (let y = TOP - 6; y <= FY0; y++) for (let x = 0; x < WW; x++) {
        if (!inRoom(x, y)) {
          if (inRoom(x - 1, y) || inRoom(x + 1, y) || inRoom(x, y + 1) || inRoom(x, y - 1)) {
            P.brush({ z: Z.SURFACE - 0.01 });
            P.put(x, y, INK);
            P.brush({ z: Z.WALL });
          }
          continue;
        }
        const n = noise1(x + y * 0.6, 91, 23) + noise1(y * 1.4 - x * 0.3, 17, 11) * 0.6, h = hash2(x, y, seed + 9);
        let c = n < 0.62 ? NIGHT[0] : n < 1 ? NIGHT[1] : CAVE[0];
        if (h < 4e-3) c = HOLY[0];
        else if (h < 0.014) c = CAVE[2];
        if (!inRoom(x, y - 3) || !inRoom(x - 3, y) || !inRoom(x + 3, y)) c = NIGHT[0];
        P.put(x, y, c);
      }
    } };
    return [sky, far, under];
  }

  // src/art.js
  var pal = (o) => ({ k: INK, ...o });
  var DUMMY = { pal: pal({ a: 13406323, b: 4532783, c: 11614782, d: 7904355, e: 15515282, f: 7817796, g: 11038298, h: 9657423, i: 14987654, j: 12276298, l: 12486500, m: 5386805, n: 9466206, o: 14263159 }), rows: [
    ".............kkkkkkk............",
    ".............kaaaagk............",
    "............kfgggghmk...........",
    "............kfgggghmk...........",
    "..........kkkkmmmmbkkkk.........",
    "..........koieeeeeeealk.........",
    "..........kkieeeeeeeakk.........",
    "...........keeneeekelk..........",
    "...........keeneeekelk..........",
    "...........keeneeekelk..........",
    "...........keeeeeeeilk..........",
    "..kkkk..kkkkkoioioilkkkkk..kkkk.",
    ".kiiikkkkeekkkmgggkkkkeekkkkiiik",
    ".kiiimiibeegeeeeeeeeoheebiibiiik",
    ".kgggmhhboooeeccccceeloobhhmgggk",
    ".kgggkkkklloecceeeccelllkkkkgggk",
    "..kkkk..kkkocceeceecjlkkk..kkkk.",
    "..........kojcecccecjlk.........",
    "..........koiceeceecilk.........",
    "..........koecceeeccelk.........",
    "..........kkoecccccelkk.........",
    "...........koeeeeeeolk..........",
    "...........klllllllllk..........",
    "............klllllllk...........",
    "............kkkkkkkkk...........",
    "..............khhk..............",
    "..............khhk..............",
    "..............kahk..............",
    "..............kahk..............",
    "..............kahk..............",
    "..............klhkk.............",
    ".......dd...kkkmmkkk...dd.......",
    ".......dd.kkklllllgkkkkdd.......",
    "......ddddkggbhhhhhbggkd.d......",
    "......dddkfggbhhhhhbggkkdd......",
    ".......ddkhhhkkkkkkkhhhkd.......",
    ".........kkkkk.....kkkkk........"
  ] };
  var CAMP_ART = { pal: pal({ a: 14262647, b: 3219758, c: 16645372, d: 6123429, e: 9328718, g: 16472637, h: 13089724, i: 8691552, j: 16566862, l: 4152148, m: 11783786, n: 10062994, o: 7890294, p: 11234906, q: 5189172, r: 16575698, s: 7506626, t: 6591078, u: 4937348, v: 14988940, y: 7230300, z: 3027781, A: 5205330, C: 7094850, D: 13607828, E: 4602175, F: 13678718, G: 12419430, H: 16044475, I: 9546850 }), rows: [
    ".............................................................................",
    ".................................kkk........................kkkkk............",
    ".................................kakk......................kkmmmmkk..........",
    ".................................keks...................kkkmmmmmmmmkk........",
    ".................................keks..................kmmmmmmmmmmmItk.......",
    ".................................keks..................kmmmmmmmmmmmmtkkkk....",
    ".................................keks.................kkmmmmmmmmmmmtttkkk....",
    ".................................kekk................kkktmmmmmmmmmittttAk....",
    ".................................kek................kAmmmtmmmmtmmmtttttAkk...",
    "................................kkbk...............kmmmmmtttttttttttttllllk..",
    "...............................kErDDEk.............kmmmmmtlttttttttttlllllk..",
    "...............................krrDHDk............kkmmmmmtAtttttlltlllllllk..",
    "..............kkkk............krrrDHHHkk........kktttmmmtttttmmtllllltttlllk.",
    ".............kaaakkkkkk......kkrrDrDHHHokk.....kkttttttttttmmmmmttltttttlllk.",
    ".............kGGGCaaaakk....kDrrrDrDHHHHHk.....kkttltttttttmmmmmtttttttlllllk",
    ".............keeeCppbebk...khrrrrDrhDvHHHEkk...kkAAlttttttttmmmttttttttlllllk",
    "..............keekkkykkk..kkrrrrHDrrDDHHHHkk...kklllltttltttmmmttttltttlllllk",
    "..............kpek.kok...kbrrrrrDrrrrDHHHHHkk...kkllllllllttttttttlllllllllkk",
    ".............kkpk.kbEEk.krrrrrrHDrrrrrDHHHHHHkk..kzzlllllllllllttllllllllllk.",
    ".............kppkkCCCCCkHrrrrrHkkyrrrrrDHHHHHHk..kkkblklllllkllllllllllllkkk.",
    ".............kppk.kjjjkHrrrrrHHkrkrrrrrHDHHHHHHkk...kkkklllkklllllkllllllkk..",
    ".............kpek.kjcjkrrHHrrHkkrkkrrrrrHDHHHHHHnkk....kkkkkkkkkllkklllkk....",
    ".............kpek.kjcjbrrHrrrHkkrkkbrrrrrDDHHHHHHHkkk...kkk.kCCkkkkkkzzk.....",
    ".............kpek.keeekrrrrrHkkHnkDkHrrrrrDHHHHHHHCCk......kCCCCCkk.kkk......",
    ".............kpek..kkkrrrrrHkoDHkkDDkkrrrrrDHHHHHHHHkkkk...kCeCCqk...........",
    ".............kpek..bHrrrrrbkkvHHkkkDDkkrrrrrDHHHHHHHHHHkk..kepCkkk...........",
    "..........kkkkpek.kkrrrrrrkDDHHkkkkHDDDkkrrrrDHkHHHDDDkCCk.kppCkk............",
    "..........kGGGpekkkrrrrrrkDDHHHkkkkkHHDDEkrrrDDkHHDDDkGkekkCpeCkk..kkk.......",
    ".......kkkkqqqkkkkrrrrrokDDHHHkkkkkkHHHDDDkrrrDkkDDDkkkkkkkkpeCkk..kaak......",
    ".....kkEGGGGGGGGGkkkkpkkkDHHHbkkkkkkEHHHDDkkkkkGkDDkkepppppekqqkkkkkppk......",
    ".....kaaaaaaaaaaCk..kGkekHHHHkkkkkkkkHHHHDkekDkvkDDkpGeeeeeakaaaaaaCppk.kkk..",
    ".....kGGGGGGGGGCqk..bkkGkHHHDkkkkkkkkHHHHHkGkDbGvkDkCpaaaaaeqCpppppCppkkkakk.",
    ".....kCCqqCCCCCqCk.kakkGkHHHkkkkkkkkkkHHHHkGkDDkvkEkyCyyyyyEEkkkkkkkppbGkpbk.",
    ".....kGGqGGGCGGqCkkbGkkGkHHykkkkkkkkkknHHHkGkDDkevkkppaaaaaeCkkiiiikppkpCpbk.",
    "...l.kGGqGGGCGGqqkCakikGkHHkkkkkkkkkkkkHHHkGkDDDkvakCpaaaaaeEliiiiikeekkCekk.",
    "..EmkkGGqCCCCGGqCkekkikEkkkkkkkkkkkkkiikkkkekkkkkkvkCCyyyyyEqtkkkiikeekikebk.",
    ".AImikpqkkGGCGGqCkbkiiiiiiiikkkkkkkkkiiiiikkkiiiikEakkaaaakkkkksskikeektkekk.",
    ".AmmmkkkmkkpCGGqkkkbFFvFvFmkqkkkkkkkkkkkFvIiiiiiiikvCkyyCbssssudddkmiiIItkkiA",
    "..mmmmimmIkkkkkkiiimvvvvkkkkqkkkkkkkgbnkkvvvvvvvmmIkkkppksssdsszudkmmmmmmmmt.",
    "..tmmmmkttkmmmmmmFFFvvvvkhhhbkkkqkkkbbhhkkvvvvvvvFFmmkkkksdddddzudkmmmiImmmt.",
    "..ImmmmmmmiiimmImvvvvvvDynhnEbbbqkbbbnhhokvvvvvvFmmkkAmmkssszddzdukmimmmmii..",
    "...ImmImmkhhhkmmmvvvvvvDyooobhhhbbhhhboookvvvvvEkmkmmkmmmkbbkbbkkkmmImmIi....",
    "....IImmknhhhnbmmmFFmmvvbookonhhokohookkkvvvmmmkmkmmkkEmmmmmmmmmmmmmmiii.....",
    ".....ImmknnnookImimmmvvvbkkkoooookooEkkvvvvvvmmmAItmAIkmmmmmmmmmmmmi.........",
    "......IImmnnoimmmmmmmmvvvvvkkooobkkkavvvvvvvFmmmmmmmmmmmmmmmmmmiiii..........",
    "........IIiImmmmmmmmmImvvvvvvkkkkvvvvvvvvvIIImmmmmmmmmmmmmmmiiii.............",
    "............IIIIImmmIIIvvmmmFvvvvvvvFmmmvvFmmmmmmmmimmmmiiii.................",
    "................IiII...IIIImmFvvvvvFmmIIvvmmmmmmmmIIiiii.....................",
    "...........................IIIImmmmIII..iiiiiiiiiii.........................."
  ] };
  var FLAG = { pal: pal({ s: 7506626, z: 3027781 }), rows: [
    "k.........",
    "skkkk.....",
    "sssskkkkk.",
    "ssssssssk.",
    "sssssszkk.",
    "ksssskk...",
    ".kkkk....."
  ] };
  var FIRE_ART = { pal: pal({ f: 16641946, g: 16472637, j: 16566862, w: 13518907, x: 16556627, B: 16546368 }), rows: [
    ".....g...",
    "....wg...",
    "....ggg..",
    "....gjg..",
    "...ggjggg",
    "..ggxfxBg",
    "..ggfffjg",
    "..gjfffjg",
    "..gjj.jjw",
    "......w.."
  ] };
  var DEMON = { pal: pal({ a: 3877191, b: 16641256, c: 9931154, d: 10892370, f: 6241648, g: 14069141, i: 8004935, j: 15123660, l: 11361902, m: 12621703, n: 7097696, o: 9334379, p: 5324381, r: 12364462, s: 8012683, t: 3351613, v: 4529200, x: 9337216, y: 4863314, z: 15783641, A: 9382988, C: 7217732, D: 10506594, E: 7690355 }), rows: [
    "..................kkk............................kkk...................",
    "..................kak............................ksk...................",
    ".................kkak.........kkkk.kkk...........kfkk..................",
    ".................ksak.........kkkkkkkkk.........kkffk..................",
    "...............kkssak.....kkkkpppppppkkk.......kkssskkk................",
    ".............kkksffkk.....kkpppptttppppkkk.....kksssskk................",
    "...........kkfffsffk....kkkppppttttttpppkkkk..kkkfssskk................",
    "..........kkkfffffkk.kkkkpppppttypppatppkkkk..kkfffffkkkk..............",
    "..........kfsssfffk..kypppppppttpppppppppppkk.kkfffsssssk..............",
    ".........kkfsssffkk..kpppppppyppppppppppapppkkkkkffssssskk.............",
    ".........kfssffffkkkkkpppttpptppptpppppptpppktffkkfffffssk.............",
    ".........kffffffsfpkkpppptppptpppptpppppptppkaffkkkffffssk.............",
    ".........kyfffffffkkppptttpppttpppttpppptttkkaffffkkkffffk.............",
    ".........kyyypffkkkpppattppptttpppptypppaaakkaaffffykpffpk.............",
    ".........kkyyattkkppppttpppptttppppttypppppkkaaffppykkyyyk.............",
    ".........kkayatkkppptppkpppppttpppppttppppppkttafaaaakpyyk.............",
    "..........kkyatkkppptppkppppptttpppppkapppppktaaaaaaakkkk..............",
    "...........kkkkkpptttpakEEEppttttpppppkkkppppkktataaak.................",
    ".............kappyttaptkEEEEEttttattpppykkpppykkkatkkk.................",
    ".............kkkkkkkpptkfppEEttkkkykapppkkkkktppkkkkk..................",
    ".............kkkkkpppptkkppppttkkyypkkkkppppytypkkk....................",
    "................kkpptppkkppppptkjkkppptttyppytttttkk...................",
    "..............kkkkpptppkkkpppptkjkkyypaaatpppkttttkk...................",
    "..............kkypptkppkjkpppptkzrkktpppppkppakkttkkk..................",
    "................kkpkkppkbkkppptkbbbkkpppppkkppykkkk....................",
    ".................kpkkppakkkkpppkbkkkkkkkpppkkpak.......................",
    ".................kykkpkkzEkkkpykbbkkkzzkpppkkkptk......................",
    ".................kk.kpkkbkkzkkkkbbkkkbbkpypzkkkkkk.....................",
    ".................kk.kkkkbkkbbxkkbbkkkbbktkbbkk.........................",
    ".....................kkkbkkzbbbbbbkkkbbkkbbbkkkkkkkkk..................",
    "...................kkCikbbbbbbbbbbbbbbbkbbbkkkvdddddkkk................",
    ".................kkkddikkEbbbbbbbbbbbkkkkkkkkkddddkkkkk................",
    ".................kkdddiCCkkkkkkkkkkkkktfffdddddddkkkk..................",
    "...................kCddCiCCkkkkkjjkkkkfffffdddddkkk......kk............",
    "...................kkdddiikkkkyyyyaakkffffddddkkk........kkk...........",
    "....................kkkddikkyyygyypatpfykkkkkkk..........kfk...........",
    "..................kkkkkkddCkypygypykppkkkgkaakkk........kkfkk..........",
    "....kkkkk...kk....kkkkgkkkikkygAgokkpkkkgdgktaakk.......kffkkk.........",
    ".....kkkkkkktk...kkkkgdgkmkkggddigggmkkgddlgkyppkk....kkkffffkkk.......",
    "......kkkbkkbkkk.kaakgDokgkkkgldDmkkgkkkgdgkappptkkkkkkffffffffk.......",
    "......kkjbkbbkkkkmmyakgkgtkpttgigvkkgttkkgkaakkkkfkkkkffffffafffk......",
    "......kkjbkbbbkgkmmmaakygkkpptkgkkkkggaakkffffffffkkkkffffaaafffk......",
    "......kkjjbbbbkgkkkggpagkkyppaagatkkkgaaaattffffftkkaaafffaaaffffk.....",
    "......kkkjbbbbkgakkkkgggkkypppaayyakkggtapyyykkkkkkkaaaaaaaaayfffk.....",
    ".......kkkkkkkkgakatkkkkkkkkkamkkkykkygyaggggnntktttkkaaaaaaaaafffkk...",
    "........kkkkkkkgtkaakkkkkkkkktgkkkypkkgggkkkkggaapppkkaaaaaaaaafffkk...",
    ".....kk...kkkgggkkaakkCCkknnnpgpEEEnkkkkkkttkkkgaaaakkaaaaaaaaaafffkk..",
    "....kkk...kkkgkkkkkkkCCCkkymkkokyyyyykkkkkyyykkkggpyykkaaaaaiiiaaafkk..",
    "....kak....kkkkkCCCkkCCkkgygkkkknEEkkkkkkknnnkkkkkmyytkaaaaaiiiiaafkk..",
    "...kkakk..kkkkkCCCCCCCCkkgggkkgppnEntkkkkgggggkkkkgpytkiiaaaiiiiiaaak..",
    "...kaaakkkkakkCCCCCCCCkkggkkkkggppappykkkkkkkkkkkkggyyykiiCaiiiiiaaak..",
    "..kkaaaaaaaakkCCCCCCkkkppakkkkkgpppappakkannnnpkkkkgppykiiiiiiiiiiCakk.",
    "..kaaaaaaaaadACCCCCkkkkppgkkkkkggppatapykyEEnppkkkkgggpkkviiikkkkiiaak.",
    ".kaaaaaaaaCddACCCCCkkkkpggkkkkkkgpppatypkbbbkaEkCCkkggyykvikkk...kkiyk.",
    ".kaaaaiiaCdddACCCCkkkkppggkkkkkkgpppptyykkbbbEEkCCCkggyykvik......kkikk",
    "kkaaaaiiaiddddCCiCkkkkppgykaaakkogppppppkkbbbckkCCCkgggykkkk.......kCyk",
    "kaiaiiiiiiddddddiCiikppggykaaakkogggppataykkkkvCCCCkgggpykk........kkCk",
    "kaiCkkkviidkkkkdiiiCkpEgkkaattkkkgggpppatyakkkAiCCCCkkggpkk.........kik",
    "kaikkkkkiikk..kdCiCkkpggkkkkkkktkkkggppggynkkkAAACCCkkggpkkk........kCk",
    "kaCkk..kkik...kkiCkkkggkkgggkkaaaakggggkkggmnkkAACCCCkkgpppk........kkk",
    "kkkk....kk.....kkCkskkkkppygggkaaakkkkaykkkkkkkAACCkkkkggppkk.......kk.",
    ".kkk.............kkfkkkkpyygggkaaakkkannnkkkkkkkkCCk..kkgfffk..........",
    ".kkk.............kksskkknnnpkkkaaakkkpnpppkk....kkkk..kkgfffk..........",
    ".kkk.............kkskkkkkyyakkkkaakkkkkppykk.....kk....kgxffk..........",
    ".kkk.............kskk..kkyyakk.kkkk.kkkppykkk..........kkofk...........",
    ".................kfkk.kknnnpkk.kkkk.kkynnnnkk..........kkEkk...........",
    "................kkk..kkppppykk......kkppppptk..........kkfkk...........",
    "................kk...kfffppykk.......kppffffkk..........kk.............",
    ".....................kkkkkkkkk.......kkkkkkkkk........................."
  ] };
  var DEMON_FLAME = { pal: pal({ e: 13600733, h: 9454240, q: 15050732, s: 8012683, u: 16568827, w: 11307698, B: 10117796 }), rows: [
    "........kk.....",
    "........kk.....",
    ".......kkk.....",
    "......kkk......",
    "......kkk......",
    "......kkhkkk...",
    ".....kkkhhkk...",
    "...kkkkhhhkk...",
    "..kkkkhhhkkkk..",
    ".kkkhhhhhkhkkk.",
    "kkkkhhhhhshkkk.",
    "kkhhhheehhhhhkk",
    "kkhhqqeeeehhhkk",
    "kkhhqqeeeehhkk.",
    ".kkhqquueekkkk.",
    ".kkkkquueekkk..",
    "..kkkBwwskkkk.."
  ] };
  var MOBS = {
    slime: { pal: pal({ a: 4736360, b: 16711422, c: 8294888, d: 12109821, e: 5990567, f: 15001853, g: 9480952, h: 4212097, i: 8031459 }), rows: [
      "..............kkk..",
      ".............kafgk.",
      ".............kffgk.",
      ".......kkkk...kkk..",
      "....kkkddddkk......",
      "....kdddddddkkk....",
      "...kbbbddddddckk...",
      "..kdbbbddddddgcek..",
      ".kkdbbddddddddcck..",
      ".kddddddddddddcchk.",
      "kkdddddddddddddcik.",
      "kddddkddddkddddcckk",
      "kddddkddddkddddccck",
      "kddddkddddkddddiick",
      "kcddddddddddddiiick",
      "kkcddddddddddiiiikk",
      ".kccciiicciiiiiikk.",
      "..kkiiiiiiiiiikkk..",
      "...kkkkkkkkkkkk...."
    ] },
    rabbit: { pal: pal({ a: 12488661, b: 2760769, c: 16709884, d: 8545131, e: 9267376, f: 14534637, g: 6376289, h: 10131109, i: 4860232, j: 13678563, l: 15457010, m: 10582206 }), rows: [
      "....kk...............",
      "...kakk......kk......",
      "...kaak.....keek.....",
      "..kaaak....kbmekk....",
      "..kallfk..kkffeek....",
      ".kjfccck..kccceek....",
      ".kjfccck..kcccfjk....",
      ".kifccck.kccccfbk....",
      "..kjccck.kccccfk.....",
      "..kkcckkkkccckk......",
      ".kgkklcccccclkdk.....",
      "kkdkkcccccckkbdk.....",
      "kddkccccccckdddk.....",
      "kkkcccccccckggkk.....",
      ".kcccccccccckkk......",
      ".kcccccccccccfk......",
      ".kcbbcccbbccccbk.....",
      "kcciiccciiccccckkkk..",
      ".kcccccccccclfkkccbk.",
      ".kkccccccccfbkklccchk",
      "...kkkkkkfffffgklccck",
      ".....kfffffffffkkjjjk",
      ".....kfffcccffffkjjkk",
      ".....kffkccckfffkjkk.",
      "....kffkbcckkkffkkk..",
      "....kkkkkkkkkkkkk...."
    ] },
    goblin: { pal: pal({ a: 11123587, b: 3680061, c: 8937056, d: 8557423, e: 5070162, f: 6781538, g: 5389652, h: 6638949, i: 9874295, j: 3949124, l: 7439461, m: 9593954, n: 6055769 }), rows: [
      "............kkk...........",
      "............kaakk.........",
      ".........kkkaaaaak........",
      ".........kaaaaaaadkk..kkkk",
      "........kaaaaaaaaddkkkaaak",
      "..kkk...kaaaaaaaaajkaaafkk",
      "kkmmk.kkaaaaaaaaaakaaafek.",
      "kmmmk.kaaaaaaaaaaaaanffk..",
      "kmmmbk.kaakaaaakaaalllfk..",
      ".kmmmk.kaakaaaakaaallkkk..",
      "..kmmk.kaakaaaakaadkk.....",
      "..kgmbkkaaaaaaaaaank......",
      "...kmck.klaaaaaaakkk......",
      "...kcgkkkkkkkkkkkfiik.....",
      "....kfakkflkllllllaaak....",
      "....kaallfkkaaaaalkiaak...",
      "....kkiikk.kaaaaifklaak...",
      ".....kkkk..kggggggklajk...",
      ".......kkkkakhhhhgkkkk....",
      "........kkaakkhhhkaak.....",
      ".........kaaakkhkkaak.....",
      ".........kaaak.kkkaaik....",
      ".........kkkkk...kkkkk...."
    ] },
    spider: { pal: pal({ a: 8414603, b: 2891839, c: 16550768, d: 5587817, e: 4272726, f: 6967930, g: 15954037, h: 3549516, i: 6244977, j: 5061729, l: 7954310, m: 16480120 }), rows: [
      "...............kkkk.....",
      ".......kkk...kkkaakk....",
      "......kikek.kkddaajkk...",
      "....kkbk.kk.kejjjfjjk...",
      "....kkkk.kkkkfffbbflk...",
      "...kkijk.kkkkiiidbfijk..",
      "..kikidhkkkkkkdddbjkek..",
      "..kk.kdkkaaaikkdjbkkkk..",
      ".kk..kkifaaaiikkekkkk...",
      ".kkkkkkffiiiiiikkkkalkk.",
      ".kifkkkiiiiiiiikkefaaak.",
      "kklfiikgiiiimikkkkdbllk.",
      "kllkdjkgimmimikllkhkjlfk",
      "kffkkkkiicciidkllkkkejjk",
      "kfk..kdkiiiiekkklkkkkfjk",
      "kjk..kekkkkkkjkkdk..kjjk",
      "kjk..kk......kkkdk..kek.",
      ".kk............kjk...kk.",
      "...............kkk...kk.",
      "...............kk......."
    ] },
    bat: { pal: pal({ a: 6967941, b: 16217723, c: 4535907, d: 13726339, e: 8673409, f: 4995950, g: 14904959, h: 6310015, i: 7360651, j: 7951488 }), rows: [
      "......kk..........kk.......",
      "....kkak..........kakk.....",
      "..kkkiak..........kaiikk...",
      "..kiiikkkk........kkiiikk..",
      ".kiiiik.kkk....kk..kiiiikk.",
      ".kiiiik.kak..kkak..kiiiiik.",
      "kiiiiik.kakkkkhak..kiiiiik.",
      "kiiiiikkaaaaaaaak.kkiiiiiik",
      "kiiiihhkkaaaaaaakkkaiiiiiik",
      "kkkiihhhkaaaaaaakkaiiiiiiik",
      "...khhhhkjkaaakakkaaiiikkik",
      "...kckkhkbkaagkafhaaakk..kk",
      "...kk.kkkdkaaekaffkkkk.....",
      ".......kkkaaaaafck..kk.....",
      "........kkkkffffck.........",
      "...........kkkkfck.........",
      "............k..kk.........."
    ] },
    skeleton: { pal: pal({ a: 16575722, b: 2498108, c: 9534868, d: 15574623, e: 13613760, f: 6768205, g: 5061459, h: 11706543, i: 8679294, j: 14929615, l: 8674653, m: 12038093, n: 5720419, o: 7230564 }), rows: [
      "........kkkkkk.......",
      "......kkaaaaakk......",
      ".....kkaaaaaaekk.....",
      ".....kaaaaaaaaekk....",
      "....kaaaaaaaaaeek....",
      "....kaaaaaaaaaeek....",
      "....kakaaakaaeeek....",
      "....kakaaakaaeeek....",
      "....kakaaakaahhk.....",
      "kk...kaaaaaaekkk.....",
      "kak..kkanaaekkhk.k...",
      "kamk..kkkkkkkkhhkhk..",
      "kamkk.kckbecckkkkkkk.",
      ".kmmk.kkkejjkhhhhhcck",
      ".kmmkkhhkbekkhcichfck",
      "..kklghhkkookhffchfck",
      "..kddkckkheckhfhhhhck",
      "..kkllkkkkeekhffihfck",
      "....kkkaaikbkbhffffkk",
      "......kgkkbgkkghffck.",
      "......kjk.kkjjkkcck..",
      ".....kkhkk.kbjhkkk...",
      ".....keek...keek.....",
      ".....kkkk...kkkk....."
    ] },
    hound: { pal: pal({ a: 10969205, b: 2497851, c: 16754009, d: 6179439, e: 15558252, f: 9261162, g: 4337743, h: 12090473, i: 12738160, j: 6836598 }), rows: [
      "....k.....k........k....",
      "...kk....kak.......kk...",
      "..kkk...kkekk......kkk..",
      "..kfdk.kkeekk......kfkk.",
      "..kfkkkkjeeek......kkek.",
      "..kkjjjjjeebkkkk....kekk",
      "..kjjjjjjjekkkik...kkeek",
      ".kjjjjjjjjjjkdik..kkjedk",
      ".kjjjjjjjjjjkdeekkkjeddk",
      ".kejjjeijjjkkdeekdkkfdk.",
      "kjejjjchjjdkddegddddkk..",
      "kjjjjjjjjkkdjefddddddk..",
      ".kkdgjjjkkdddedddddddk..",
      "..kkkkkkdddeiddddkjjdk..",
      "......kkgeeedddddkjddkk.",
      "......kgkeekdddkdkddddk.",
      "......kddkgkdddkkkkdddkk",
      ".....kdddkkkddjkkkkkkjjk",
      ".....kddkk.kdddkkk..kafk",
      "....kbdkk..kddkkkk..kekk",
      "....kedk...keakk....kkk.",
      "....kkkk...kkkk........."
    ] },
    golem: { pal: pal({ a: 16619341, b: 2760251, c: 7033718, d: 12411975, e: 16701778, f: 5587556, g: 14055774, h: 4140620, i: 6573680, j: 16286028, l: 9658996, m: 5061468 }), rows: [
      "........kkkkkk............",
      "......kkaaaaakk...........",
      "......klaccccck...........",
      ".....kcaccccccik..........",
      ".....klcccccccckkkk.......",
      ".....klccccchcckjckkk.....",
      "....kkkhicchhkkklciik.....",
      "...kkakahhheeakkccckkk....",
      "..kccakhejjeekkkiikkcck...",
      "..kcaakkkbbbkkkkkhkccikk..",
      ".kcccakkbbbbkkffkkccccck..",
      ".kiifaaabfmmfiiffkcccaak..",
      ".kkkkkkfaiiiiiiaakaaaiik..",
      ".kccckkfaaciiaaamkkahkkkk.",
      "kccccckkmgaaaiiijdkkkccckk",
      "kcccccikmmaiiimmjdkkccccik",
      "kcccciikkmjmmmmmkkkcccccik",
      "kffimfmbhkmmmmkkkmkcccciik",
      "kfmmmkkbmmkmmmkmiikiiiiik.",
      ".kkmmkkammkkkkfiiikaaaikk.",
      "..kkkkaifk...kmfaakkffgk..",
      ".kiiaaiffk...kjjccckfffk..",
      ".kiiiiimkk...kkccccmkkkk..",
      ".kmiiiihk.....kicccifk....",
      "..kkiiik......khccccmk....",
      "...kkkk........kkkkkkk...."
    ] },
    wisp: { pal: pal({ a: 10664188, b: 2763372, c: 15461630, e: 7773691, f: 13490173, g: 8430844, i: 12175869 }), rows: [
      ".............a..",
      ".........gg.....",
      ".........gig....",
      "..ie...egiig....",
      ".ee...giiie...g.",
      "eie..egffie..gcg",
      "ii.eeffcciee..g.",
      "..efccccfiie....",
      ".eicccccccfigef.",
      ".eccccccccfieig.",
      "ecccccccccciiiie",
      "eccbccccbccciiie",
      "eccbccccbccciie.",
      ".ecbccccbccaeec.",
      ".agccccccfeee...",
      "...eeeeeeefe....",
      "...geeffffffe...",
      "..geccccccecce..",
      "..eccecccceecee.",
      ".ecccecccccecce.",
      ".eeceeccccceee..",
      "..ee.eiccce.e...",
      ".cf..egccce...eg",
      "ggfg..eeccg..gfe",
      ".gge...eceg..ee.",
      "..e....ece......",
      ".......ege......",
      "........ee......"
    ] },
    yeti: { pal: pal({ a: 15658750, b: 2498115, c: 7173314, d: 11646191, e: 4474242, f: 7631765, g: 3749218, h: 9409497, i: 13224695, j: 5922473 }), rows: [
      ".......kk....kk...kk.......",
      ".......kkk.kkafk..kek......",
      "......kkkkkkaaikkkkck......",
      ".....kkckkaaaaaaakkckk.....",
      ".....kcceaaaaaaaecccck.....",
      ".....kjjfaaaaaaaecccck.....",
      ".....kkkaaaaaaaaakjjk......",
      "......kaaaaaaaaaaakkk......",
      "....kkhaabaaaakaaadidkk....",
      "....kiaaakaaaakaaaaaiibk...",
      "...kgaaaakaaaabaaaaaaiik...",
      "...kkdaadaaaaaaidaaaadkk...",
      "....kdaaiddaidaiiaaddddk...",
      "...kddjaaaddddaaaaaddddbk..",
      "..kdddhaaaadaaaaaajddaaakk.",
      ".kkaaddaaaaaaaaaaajdaaaaak.",
      ".kaaadkaaaaaaaaaadhgaaaaabk",
      "kfaaaakikaaaaaddahhgaaaaaak",
      "kaaaaadkkdadaaddhhhaaaaaaak",
      "kadaaidkkdddiidddhbaaaaaaak",
      "kddaaidkaidddddddhkaahaaddk",
      "kedddeeaaaadcdddhdkcckddddk",
      ".kcjjkkaaaadcdddddkkjkcjjk.",
      "..kjjkkiiddddkkkdddkkkjjkk.",
      "...kkk.kddddkk.kbddddkkkk..",
      ".......kiaddk...kdaaddk....",
      ".......kkkkkk...kkkkkkk...."
    ] }
  };
  function stamp(b, art, x, y, o = {}) {
    const { rows, pal: P } = art, w = rows[0].length, k = o.k ?? 1;
    if (k !== 1) {
      const W3 = Math.round(w * k), H2 = Math.round(rows.length * k);
      for (let j = 0; j < H2; j++) for (let i = 0; i < W3; i++) {
        const c = P[rows[Math.floor(j / k)][Math.floor(i / k)]];
        if (c !== void 0) b.rect(x + (o.flip ? W3 - 1 - i : i) + (o.dx?.(j / k) ?? 0), y + j, 1, 1, c);
      }
      return;
    }
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j], dx = o.dx?.(j) ?? 0;
      for (let i = 0; i < w; ) {
        const ch = r[i];
        if (ch === ".") {
          i++;
          continue;
        }
        let n = i + 1;
        const d = o.dy?.(i, j) ?? 0;
        if (o.keep) {
          if (!o.keep(i, j)) {
            i++;
            continue;
          }
        } else while (n < w && r[n] === ch && (o.dy?.(n, j) ?? 0) === d) n++;
        b.rect(x + dx + (o.flip ? w - n : i), y + j + d, n - i, 1, P[ch]);
        i = n;
      }
    }
  }

  // src/gear-art.js
  var pal2 = (o) => ({ k: INK, ...o });
  var SM = pal2({ a: 14536912, b: 16637127, c: 9526357, d: 13550278, e: 8615306, f: 12825273, g: 16643567, h: 7555404, i: 10917283, j: 5584702, l: 16434795, m: 6438726, n: 5655652, o: 16570227, p: 16577731, q: 15903067, r: 16700767, s: 4336439, t: 16237999, u: 12101296, v: 15917523, w: 15254457, x: 8278866, y: 9734299, z: 6839666, A: 13796703, B: 15047783, C: 11364949, D: 16709843, E: 16371645, F: 16051174, G: 14062184 });
  var SMITH_ART = { pal: SM, rest: [
    ".........kkkkkk.....",
    ".........kaaakk.....",
    ".....kkkkaaaaakk....",
    "..kkkkaaaaaaaadkkk..",
    ".kkookkakkkaaaaaakk.",
    ".klprqkkoolkaaafkk..",
    ".krrrshhoDoqkffffk..",
    ".kkqqkkrrrqkkkffffkk",
    ".kkkkttkqqqkhhkdfuuk",
    "kddbbbbbkkkusxmkuuuk",
    "kkivkbbbbbEdusmkikkk",
    ".kkvkbbbkbbduukkik..",
    "..kvbabbkbbwubbkkk..",
    "..kdaaaabbfffbEk....",
    "..kkaaaaddfdkkkk....",
    "...kkaadffkkkkk.....",
    "..kFkkkfkkkFggFkk...",
    ".kFgjvakamjggggkk...",
    "kkmmxjjjjxjggggmk...",
    "kcckxjjjhxjakmcckk..",
    "kchkmloommmkkcccck..",
    "kchkkljohxmkccccck..",
    ".kkkxlllkkkkccchkk..",
    "...kxhhhmcmmkkkkk...",
    "...kkkccccmmkkkk....",
    ".....kkkkkkkkjkk....",
    "....kkhxxmkkjjkk....",
    "....kccchhkkjkk.....",
    "....kccchhkkkk......",
    ".....kkkkkk........."
  ], up: [
    "...kkkk..................",
    ".kkddakk.................",
    "kkdddeiikk...............",
    "kddddeeeikk...kkkkk......",
    "kdddeeeeeykkkkkaaakkk....",
    "kzzzeeeekkkaaaaaaaaak....",
    ".kznneekkorkaaaaaaadkk...",
    "..kkksnkrprlkakaaaadfkkk.",
    "...kAskkrrrqkkokkaaaaaak.",
    "...kBCkkqqqsxrpDqkaadikk.",
    "..kkCkkukkkkkrrrqkdffffkk",
    ".kcckkiuzEEEkqqqqkkfffffk",
    "kcccckkzzbbbbkkkkmxkkfffk",
    "kccmchkkvkbbbbbbfshmkfikk",
    "kkchjkkkvkbbbkbbfukkkyik.",
    "kAkkjjEkdbabbkbbfubbkkkk.",
    "kCkkEEEkaaaaabbffubbkk...",
    ".kkkkEakkaaaaadffkkkk....",
    "....kkavkkaafffkkkkk.....",
    ".....kkaskkkukkkFggkk....",
    "......kkhaaakhsgggggkk...",
    ".......kxmjjjxcsvgmmmk...",
    ".......khmmmjxsjakccckk..",
    "......kkxoolomhmkccccck..",
    "......kckljjlxmmkccccck..",
    "......kchllllkkhkkccxkk..",
    "......kkcchhhcxmmkkkkk...",
    ".......kkkkcxcckkkmk.....",
    ".....kkkhhkkxxkkmmmk.....",
    ".....kcccchmkkkmmmkk.....",
    ".....kcccchkk.kkkkk......",
    "......kkkkkk............."
  ], down: [
    "...kkiek...........",
    ".kkiieek...........",
    ".kaieeeek..........",
    "kkddeeeenkkk.......",
    "kkdddeenskkkuik....",
    ".kdddannsACkkkkkk..",
    ".kkddzzkkBCkkckkEEa",
    "..kddzk..kkchchjEEa",
    "...kkkk...kccmjsEEk",
    "..........kccchkkk.",
    "..........kkcckkk..",
    "...........kkkGCk..",
    "..............kk..."
  ] };
  var DWARF_ART = { pal: pal2({ a: 12294553, b: 10314333, c: 16706784, d: 16219477, e: 9470360, f: 16037993, g: 9662587, h: 7679026, i: 8540755, j: 16303220, l: 13287114, m: 11300197, n: 16355181, o: 16437696, p: 13675943, q: 16441555, r: 12864837, s: 15296332, t: 5779771, u: 16571031, v: 14665146, w: 16568454, x: 6569283 }), body: [
    "...........kkkkkk...",
    "........kkkaaaaak...",
    ".......kkkaakkaaak..",
    "......kjcfkkcfkggak.",
    "......kfffkjffkkggk.",
    "......kkkkdkkkkbkggk",
    "......kmmdhhnmkbbkgk",
    "......kkokcckopqkkk.",
    "......kdckcckcrqkkk.",
    "......ddhddddhskkbbk",
    "...kbkkdddhddddkkbbk",
    "...kbkkkdhddhdkqcktk",
    "...kbkakjkddkukqkkkk",
    "...bbbaddkdkkhkkvvvk",
    "...kbkkdkkwwkdkkvttk",
    "....kbkkkixfbkgkbbbk",
    "....kkkakkkkaaggbbk.",
    "......kkkkkkkkkkkk..",
    "......kiii..kiiik...",
    "......kkkk..kkkkk..."
  ], ham: [[
    "..kkkkk",
    ".klleek",
    "kleeeek",
    "keeeekk",
    "keekkk.",
    "kkkk..."
  ], [
    "..kkkkk",
    ".klleek",
    "kleeeek",
    "keeeekk",
    "keekkk.",
    "kkkkbk.",
    "...kbk.",
    "...kbk."
  ], [
    ".kkk...",
    "klleek.",
    "keeeekk",
    "keeeebb",
    "keeeekk",
    "keeek..",
    ".kkk..."
  ]], at: [[0, 5], [0, 2], [-4, 8]] };
  var FORGE_ART = { pal: pal2({ a: 14519904, b: 6123712, c: 12174939, d: 14502217, e: 16643048, f: 10850717, g: 14141384, h: 4081813, i: 5388096, j: 16642213, l: 16569479, m: 7627638, n: 7440728, o: 8868170, p: 13270364, q: 10640458, r: 11561043, s: 9929876, t: 4205625, u: 12693686, v: 15261143, w: 3092839, x: 16572313, y: 8808301, z: 6966348, A: 6707306, B: 10040378, C: 4997202, D: 16695597, E: 15903083, F: 5071180, G: 5786466, H: 3554683, I: 16643533, J: 16475950, K: 16077867, L: 16497523, M: 6387286, N: 4543141, O: 6042925, P: 2762837, Q: 16030046, R: 12742733, S: 16501311, T: 16297510, U: 14062452, V: 11705769, W: 7684916, X: 13189688, Y: 12073520, Z: 16612397, "0": 16551978, "1": 8149599, "2": 4411970, "3": 10992216, "4": 8361822, "5": 9873759 }), rows: [
    "........................................................kkkkkkkkkkkkkkkkk.........................................................",
    "........................................................kkkkkkkkkkkkkkkkkk........................................................",
    "........................................................kkllllllllllllllkk...................kkvvvvvvvvvvgggggkk..................",
    "........................................................kkllllllllllllllkk...................kkggggggggggfffffkk..................",
    "........................................................kkaaaEEEEEEEaaaakk...................kkggggggggggfffffkk..................",
    "....................................................kkkkkkaaaaEEEEEEaaaakkkkk................kkkgGGGGGGGGGGVfkkk..................",
    "....................................................kkkkkkaaaaaaaaaaaaaakkkkkk................kkkAGGGGGGGGGGGkkk..................",
    "....................................................kbbbkkaaaaaaaaaaaaakkbbbkk.................kkfVVmVVVVsssskk...................",
    "..............................................kkkkkkkbbbbkkkkaaaaaaaakkkkbbbkkkkkkk............kkgggfggggsssskk...................",
    "..............................................kkkkkkkhhhhhHkkaaaaaaaakHHhhhhhkkkkkk............kkgggssgggsssskk...................",
    "..............................................kkbbbbbbbhhhHkkkkkkkkkkkHHhhbbbbbbbbk............kkssssssssmmmmkk...................",
    "......................................kkkkkkkkkkbbbbbbhhhhkkkkkkkkkkkkkkhhhbbbbbbbkkkkkkkkkk...kkggggggsuffffkk...................",
    "......................................kkkkkkkkkbbbbbbbhhhkkkkkkqrqqkkkkkkhhhbbbbbbbkkkkkkkkk...kkggggggsuffffkk...................",
    "................kkkkkkkk......kkkkkkkkkbbbbbwwbbbbbbbhhhkkkzzkkRRRRkzzzkkhhhhbbbbbbbwwbbbbbkkkkkkggggggsuffffkkkkkkkk.............",
    "................kkbbbbbkkkkkkkkkkkkkkkNbbbbbwwbbbbbbhhhkkkzWokkaRppkoWWzkkhhhhbbbbbbwwbbbbbkkkkkkssssssssmmmfkkbbbbkk.............",
    "................kkbbbbbkkkkkkkkbbbbbbbhNhwwwwwhhhhbhhhkkkzWookkaaaakooWzzkkkhhbbhhhhwwwwwNNNbbbkkssssssssmmmmkbbbbbbkk............",
    "...............kkkbbbbbbbbbbbbhbbbbbbbhhwwbbbbbbbhhhhkkkkkkkokkaaaakiokkkkkkkhhhhbbbbbbbPPhhbbbkkuggsggguVmsskbbbbbbkk............",
    "..............kkkbhhhhhbbbbbbbhbbbbbbbhwwbbbbbbbbhhhkkLLLlXkkkkaaaakkkkdLEEkkHhhhbbbbbbbbPwhbbbkkgggsgggufmsVkhhhhhhkkkk..........",
    "..............kkbbbbbbhhhhhhhhhhhhhhhhwwbbbbbbbbhhhkkkQaaldkkkkaaaakkkddLaakkkkhhhbbbbbbbwwwHHhkkkkkkkkkkkkkkkHbbbbbbbkk..........",
    ".............kkbbbbbbHhbbbbhhhbbbbbbhhwbbbbbbbbhhhkkkkkkOadddkkkkkkkkdddakkkkkkkhhhbbbbbbbbwhbbbbbbbhhhhhhhhhhhbbbbbbbkk..........",
    ".............kbbbbbbbHhbbbbbbhbbbbbbbwwhhhhhbbhhhkkkokkkkQddddddddddddddakkkzokkkhhhbbhhhhwwwbbbbbbbHbbbbbbbbbhHbbbbbbkk..........",
    "...........kkkbbbbbbHbbbbbbbHbbbbbbbwwbhhhhhhhhhkkkooookkQddddddddddddddEkoooookkkhhhhhhhhhbwwbbbbbbHHbbbbbbbbbhbbbbbbbkkk........",
    "...........kkbbbbbbhbbbbbbbHbbbbbbbHHbbbbbbhhhhkkkoqqqkkkQddddxddddxddddQkkoqqqokkkhhhhbbbbbbwwbbbbbbHHbbbbbbbbbHHbbbbbbbkk.......",
    "..kkkkkk...kkhhhhhhhbbbbbbbhbbbbbbwwbbbbbbbhhhkkkoqqqkkkkQdddxxxddxxddddQkkkqqqqqkkkhhhbbbbbbbwPHHhhhHHbbbbbbbbbHHbbbbbbbkk.......",
    ".kkEEEkkkkkkkhhhhhhhhhhhhhhhhhhhhPPbbbbbbbhhhkkkoqqqkkkkkEddxxxxddxxxdddQkkkkqqqqokkkhhhbbbbbbbPPbbbbbhhhhhhhhhhHHhhhhhhhkkkkkk...",
    "kkkEEEEkkkkkkkkkkkkkbbbbbhhbbbbbbPPhhhhhhhhhkkkoqqqkkkkkkEddxxxxddxxxxddQkkkkkqqqookkkhhhhhhhhhPPbbbbbbHHbbbbbbbbbHbbbbbbbkkkkk...",
    "kEEaaaaoEEEEEEEEEEkkbbbbbhhbbbbbbbPhhhhhhhhkkkkkkkkkkkkkkQdddxdxxxxdjdddQkkkkkkkkkkkkkkhhhhhhhhPPbbbbbbbHbbbbbbbbbHHbbbbbbbbbbk...",
    "kaaaaaaoaaaaaaaaaakkbbbbbHbbbbbbbNPkkkkkkkkkaaLrEEEEEEEkkQdddddxxxddddddQkaELLLLLrrEaakkkkkkkkkPhhbbbbbbHHbbbbbbbbbHbbbbbbbbbbk...",
    "kkkaaaazaaaaaaaaaakkkkkkkkkkkkkkkkkkkkkkkkaaaaaqaaaaaaakkQdddddxxxxdddddQkaaaaaaaqqaaaaakkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk...",
    "kkkaaakkkkkkkkiikkkkkkkkkkkkkkkkkkkkkkkkkkaaaaaqaaaaaaakkQddddxxddxxddddQkaaaaaaaqqaaaaakkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk...",
    "..kkttkkkkkkkkiikkkaaaaaaaaaaaaaapppppppkkaaaaakkkkkkkkkkQdddxxddddxddddQkkkkkkkkkkaaaaakkpRRpppppaaaaaaaaaaaaaaaaaaaaaaaaaakk....",
    "...kqqk......krqkkaaaaaaaaaaaaaaaappppppkkkkaaakkkkkkkkkkQEEddddddddddQQQkkkkkkkkkkaaakkkkpRppppppaaaaaaaaaaaaaaaaaaaaaaaaaakk....",
    ".kkkzzkkkkkkkkzzkkkaaaaaaaaaaaaaaaaaappppkkkaaakookoooWkkkQQQddddddddQQQkkkWoookokkaaakkkkppRpaaaaaaaaaaaaaaaaaaaaaaaaaaaaaakk....",
    "kkkkzzkkkkkkkkzzkkkkkkkkkkkkkkkkkkkkkkkkkkCkkkkkqqtqqqkkkkkUQQddddddQQkkkkkkqqqtqqkkkkkikkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk....",
    "kkpppppppppppaappppkkkkkkkkkkkkkkkkkkkkkkACkkkrqqqtrrkkkkkkkkQQQddQQQkkkkkkkkqqtqqrkkkkiikkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.....",
    "kppRoooooooooooooppkkrrrkkrrrrrkkkkkkkkkkzCCkkRRRRiqkkkkkkkkkQQQQQQQkkkkkkkkkkotRRRkkkCCCkkkkkkkkkkkkkkkkkkkkkkqqqrrkkrrrrkk......",
    "kppooooooooooooooopkkRRRkppppkkkkkkkktkkyyy1kkppRRkkkttkkfffkkkQQQQkkkffkkktkkkkpRpkkkyy11kkktkkkkkttkkkkkkkkkkkRRpRRkRRRRkk......",
    "kppooeeeeeeeeeeeoopkkpRRaaaakkkkkktttkkyyyy11kkaaakktkkkGfffffkkQQkkffffsAkkkkkkaaak1zyy11GkktkkkkkttkkkkkkkkkkkkaaaaqRRpRkk......",
    "kppooeeeeeeeeeeeoopkkaaaoaakkkkktkkkkkkzzzzzzkkaaaktkkfffAffffAkkkkAffffAffkktkkaaakkzzzzzzkiikLLkkiikLLkkkkttkkkkaaaqaaaakk......",
    "kppoooeeeeeeeeoooopkkaaaoakkkkktkkQaRRkkDSSTTkUaaaktkffffAffffAssfAAfffAAfffkkkkaaakkDDSSTkkiikqqkkiikqrkkkkittkkkkaaqaaaakk......",
    "kppoooooeeeeeooooopkkaaaqUkkkkktkooooWkkDIIDDkUaaakkkfffffGfffAkkkkAfffGfffffkkkaaakkDIIIDkkikkkpkkkkkppkkkktkttkkkkaoaaaakk......",
    "kppooooeeeeeeeoooopkkaaaqkktikkkkqoooWkkDIIIDkUaaakkGfffffGAkkkkkkkkkkGGfffffAkkaaakkDIIIDkkkkkvpvkkkkeRvkkkkkkkkkkkkoaaaakk......",
    "kppooooeeeeeeeoooopkkaaakkkiikkkkaEEaqkkTDDDDkUaaakkGAffffkkkBBBBBBBBkkkfffAAAkkaaakkTDDDTkkkkeevvvkkeevvvkkkVkkVVkkkkaaaakk......",
    "kpppoooooooooooooppkkaaakkkkkkkkkRaaRqkkkkkkkkWaaakfffAAfkkBBBBBBBBBBBBkkfAAffkkaaakkkkkkkkkikkuffkkkkuufkkkkukkfVkikkaaaakk......",
    "kkkpppppppppppppppkkkaaakkkkkkkkkkkqozzkkkkkkkaaaakffffAkkBBBBXXJJXXBBBBkkfffffkaaakkkkkkkkiiikeeukiikeuukitkVVVVkktkkaaaakk......",
    ".kkkkkkkkkkkkkkkkkkkaaaakkkkeeeegVkittttkkkkkkaaaakffffkkBBBBXXJJJJXXBBBBkfffffkaaakkiiiiiiiiikeeukiikeuukiikkffVkkikkaaaakk......",
    "..kkkkkkkkkkkkkkkkkaaaaakkkkggggVVkkkktkkapkkkaaaakffffkBBBBXXJJJJJJXXBBBkkffffkaaakkiiiiiiiiikeeukiikeuukikkffkffkikkaaaakk......",
    ".................kkaaaaakkkktCCCttkkkkkkqoWkkkaaaakGfffkBYYYXJJJTTJJJXYXBBkfffAkaaakkiiiiiiiiikeeukiikeuukikkfkkffkikkaaaakk......",
    ".................kkaaaaakkgeeegtteeeegkkQQprkkaaaakGGAkkYYYKKZZDDDDJJZKXYBkkGGAkaaakkkkkkkkkkkkeeukiikeuukikkfkkffkikkaaaakk......",
    ".................kkaaaaakkggggVkgggggVkkRRqqkkaaaakfffkXXYKKZZDDDDDDZZKKYYkkffskaaakkkvvvvvvgkkkeukiikeekkikkkkkffkikkaaaakk......",
    ".................kkaaaaakkkiCCCkkCCCCCkktttkkkaaaakfffkYYXJJZDDDjjDDDZKJYYkkfffkaaakkggffffffkkkkkiiiikkkkkkkkkkkkkikkaaaakk......",
    ".........kkkkkkkkkkaaaaakaaaaaaaaaaaaaaaaQQaEkaaaakfffkYYKZ00DSjjjjDDZ0JKYkkfffkaaakkggffffffkiikiiiiikkkkkvvvvvkkkikkaaaakk......",
    "........kkkkkkkkkkkaaaaakaaaaaaaaaaaaaaaaaaaakUaaakfffkYKK00DDjjjjjDDD0ZKKkkAffkaaakkkgVfffffkkkikkiiiikkvvvvuuvvvkkkkaaaakk......",
    ".......kkQQQQQppqqkaaaaakkkkkkkkkkkkkkkkkkkkkkUaaakGAAkKKK00DjjjjjjjDD00KKkkAAAkaaakkkkkRikkkkkkkkkkiiikkvvuuuuuuuukkkaaaakk......",
    "......kkkzCzzziittkaaaaakkkkkkkkkkkkkkkkkkkkkkqaaakfffkJJkkkkkkkkkkkkkkkkJkkfffkaaakktikapkkkkEEEEEkiikkvvuuuuuuuuukkkaaaakk......",
    "......kkzzCzzziittkaaaaakkkqqkkkktttkkkkkkkkkkqaaakfffkBkkkkkkkkkkkkkkkkkkkkfffkaaakkkkkapkkkkkkkkkkkikkvuuukkkkuuukkkaaaakk......",
    "......kkEEpEEaapprkaaaaakkkqqkkkkkkkkppQQppqkkqaaakfffkkkevvvvvvvvvvvvvvvkkkfffkaaakkkkkttkkkkkkkkkkkkkkvuuukkkkkVuukkaaaakk......",
    "......kEEEpEEEapprkaaaaakkkiikkkkkkkkpRQQppqqkaaaakkkkkkkfffffffffffffffskkkkkkkaaakkaaEEEaaaEEaEEEaakkkvuukkLLkkVVVkkaaaakk......",
    "......k11yzyy1zziCkaaaaakkaaEEEEEEakkAAyyAACCkUaaakkkkkkkkffffffffffffffkkkkkkkkaaakkaaaaaaaaaaaaaaaakkkkkkkkEakkkkkkkaaaakk......",
    "......kUaraaaarqqkkkkkkkkkaaaaaaaaakkrraarrCkkkkkkkkVffffkkkffffffffsskkkfffffkkkkkkkkkttkkkkkkkkttkkkLEEEEEoaaoEEEEEkkkkkkkkk....",
    ".....kkaaraaaarqkkvvvvvvvkkozooozzqkkrraarrkkvvvvvvkkmmmmmkkkkffffffkkkmmmmmmkkvvvvvvkkqqkkkkkkkkqqqkkaaaaapoaaooaaaakkvgggvkk....",
    "...222kQaUaaaarokkvvvvvvgkkporraooakkrraarrkkggvvvgkkmmmmmmmkksffsffkkmmmmmmmkkvggvggkkRrkkkkkkkkppRkkaaaaaooaaooaaapkkgggggkk....",
    "..2233kaaaqaaarokkVVVVVVVkkpooaaooakkrraarrkkffVVVVkkmmmmmmkksssfsssskkmmmmmmkkffVVffkkRRkkkkkkkkpppkkkkkkkkkaakkkkkkkkfffffkk2F..",
    "..2333kmmmz11AGCkkVVVVVVVkkpoppRooakkAAmmGGkkffVVVVkkmmmmkkkksssssssskkkkmmmmkkffffffkkRRtRRRRRRipppkkkpqrkkkaakkkqqqkffffffkkFF..",
    "FF2333kkm1z11GGCkkVVVVVVVkkpWooooWakkqqapqqkkffVVVVkkmmkkEQkkkkkkkkkkkUakkkmmkkffffffkkRRtRRRRRRipppkkkappkkkaakkkpppkkfffffkk3FFF",
    "FF3333kkkpqparrokkVVVVVVVkkrrppprrRkkqqppqqkkfffVVVkkkkkkLLLLLLLLLLLLELLEkkkkkkffffffkkRRkkkkkkkkpppkkaaakkkkaakkkkaaakffffkk333FF",
    "F333333kkpqappkkkkkkVVVVVkkrrpppqqpkkkkkkkkkkffffVVkkkkkkprrLLLLLLLLLarrrkkkkkkffffffkkkkkkkkkkkkpppkkaaakkkkaakkkkaapkkkkkk3333FF",
    "F33333cckkkkkkkgggvkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkcckkprraarraaaaarrrrkkcckkkkkkkkkkkkkkccccckkkkkkUapkkkkaakkkkaaakkkkkk333FFF",
    "FF33cccccccckkggggggkkkkkkccccccccccccccccckkkkkkkkkccckkprraarraaaaarrrrkkccckkkkkkkkkk3cccccccccccckkkkkcckkkkkckkkkkccccccc3FF.",
    ".FFFMFcccccckVVgggVfkkcccccccccccccccccccckgvvgkccccccckkprraarraaaaarrrrkkccccccckggggkkcccccccccccccccccccccccccccccccccccccMM..",
    "....MMMMMccckfffffsskkccccccccccccccccccckVgggvfkcccccckkkkkaaqqaaaaarkkkkkcccccckuggggVVkccccccccccccccccccccccccccccccMMMMMMM...",
    ".....MMMMcccc44444543cccccccccccccccccccckVVffffkcccccccccckkkkkkkkkkkkcccccccccckVVVVfffkcccccccccccccccccccnnnnnnMMMMMMMMMMM....",
    ".........MMMMnnnnnnnncccccnnnnnnnnnnnnccc3nnnnnncccccccccccckkkkkkkkkkccccccccccc3nnnnnnnncccnnnnnnnnnnncccccMMnnnnMMMMMM.........",
    "....................nnnnnnn..........nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.........nMMnMMM...................."
  ] };
  var GP = pal2({ a: 16711422, b: 14737378, c: 16697176, d: 3758272, e: 13097714, f: 16707241, g: 11841472, h: 16774607, i: 16239526, j: 8578555, l: 14916990, m: 12612702, n: 13289168, o: 13002234, p: 10787506, q: 16638340, r: 16298247, s: 14416637, t: 7391741, u: 15647741, v: 16560697, w: 15373875, x: 4806311, y: 11716585, z: 1711214, A: 8023959, B: 10676735, C: 14518010, D: 9059007, E: 9262415, F: 11296595, G: 5524079, H: 9875423, I: 6846915, J: 11160051, K: 5320048, L: 9456794, M: 5647937, N: 13727781, O: 12449531, P: 16640872, Q: 2109614, R: 13994093, S: 3227803, T: 4750572, U: 10834647, V: 3746895, W: 4627198, X: 7487559, Y: 11293471, Z: 16038287, "0": 9274276, "1": 6383783, "2": 3816828, "3": 8228556, "4": 6531834, "5": 3760608, "6": 6957732, "7": 15906673, "8": 13403037, "9": 5335241, "!": 6300809, "$": 15053776, "%": 11299246, "&": 12543282, "(": 380154, ")": 3269373, "*": 95700, "+": 16375805, ",": 4136750, "-": 15112282, "/": 7232368, ":": 14192081, ";": 5029886, "<": 16438979, "=": 15444398, ">": 15508473, "?": 12085199, "@": 9470340, "[": 9591935, "]": 9581538, "^": 5389852, "_": 13468736, "{": 13202052 });
  var GEAR_ART = { pal: GP, sword: [[
    "....................kkkkkk",
    "...................kkiiiZk",
    "..................kk<<<imk",
    ".................kk<<<<mmk",
    "................kk<iiimmmk",
    "...............kkiiiimmmmk",
    "..............kkiiiimmmmkk",
    ".............kkhiiiRmmmkk.",
    "............kk<iiimmmmkk..",
    "...........kk<iiimmmmkk...",
    "..........kk<iiimmmmkk....",
    "....kkkk.kkiiiimmmmkk.....",
    "...kkZZkkkZZZimmmmkk......",
    "...kZlRkii<iimmmmkk.......",
    "...kZZFii99iZFmmkk........",
    "...kkRi99<9dlFmkk.........",
    "....kki9<<<xlXkk..........",
    ".....ki99<xxlkk...........",
    ".....kii9<xxlkkk..........",
    "....kkEi9dZlEZRk..........",
    "...kkEMmmmkmllmk..........",
    ".kkkXXMkkkkkmmmk..........",
    "kk<iM,kk...kkkkk..........",
    "kZiZmkk...................",
    "kRZRmk....................",
    "kkFFkk....................",
    ".kkkk....................."
  ], [
    "....................kkkkkk",
    "...................kkb+bbk",
    "..................kkaa+bgk",
    ".................kkaaaaggk",
    "................kkba+agggk",
    "...............kkb+baggggk",
    "..............kkabbbggggkk",
    ".............kkabbbngggkk.",
    "............kkabbbgpggkk..",
    "...........kkabbbggggkk...",
    "..........kkabbbggggkk....",
    "....kkkk.kkbbbbggggkk.....",
    "...kkbbkkkbbbbggggkk......",
    "...kbbnk++a+bpgggkk.......",
    "...kbbpb999bbpggkk........",
    "...kknb99axxnpgkk.........",
    "....kkbxaaaxgAkk..........",
    ".....kbxxaxxgkk...........",
    ".....kbbxaxxgkkk..........",
    "....kk1bI1nnGbgk..........",
    "...kk12pppknnbpk..........",
    ".kkkxS2kkkkkgggk..........",
    "kabb22kk...kkkkk..........",
    "kbbbpkk...................",
    "knbg0k....................",
    "kk00kk....................",
    ".kkkk....................."
  ], [
    "....................kkkkkk",
    "...................kkaaaak",
    "..................kkaaaayk",
    ".................kkaaaayyk",
    "................kkaaaayyyk",
    "...............kkaaaayyyyk",
    "..............kkaaaaHyyykk",
    ".............kkaaaaeHyykk.",
    "............kkaaaaHHHykk..",
    "...........kkaaaaHHHHkk...",
    "..........kkaaaayeeykk....",
    "....kkkk.kkaaaaHyeskk.....",
    "...kkaakkkassaHHyekk......",
    "...kaaekaaaaaHHHykk.......",
    "...kae1s99xasIHykk........",
    "...kkea99axxeIHkk.........",
    "....kkaxaaaxexkk..........",
    ".....kaxxaSSekk...........",
    ".....kaexaSSekkk..........",
    "....kkHa9xssGaek..........",
    "...kk3xHH3kesayk..........",
    ".kkk3x2kkkkkaeek..........",
    "kkaa22kk...kkkk...........",
    "kaaaykk...................",
    "ksseHk....................",
    "kk33kk....................",
    ".kkkk....................."
  ], [
    "....................kkkkkk",
    "...................kkssssk",
    "..................kksOOstk",
    ".................kksOss4jk",
    "................kksOOs44jk",
    "...............kkaOBs444jk",
    "..............kkaaOBT44jkk",
    ".............kkaaas4T4jkk.",
    "............kkaaaa4T4jkk..",
    "...........kkaOssOTT4kk...",
    "..........kksOOsTTOtkk....",
    "....kkkk.kkssOO544Okk.....",
    "...kkaakkkOBjO55ttkk......",
    "...kasekaaaaa554tkk.......",
    "...ksHIs999as5Ttkk........",
    "...kksaddaxxe54kk.........",
    "....kkadaaaxxSkk..........",
    ".....kaxxaxSekk...........",
    ".....kaaxaSxekkk..........",
    "....kkIa99ssxaak..........",
    "...kk12HHHkkyayk..........",
    ".kkk122kkkkkeeek..........",
    "kkaa22kk...kkkkk..........",
    "ksaO4kk...................",
    "kBOt4k....................",
    "kk44kk....................",
    ".kkkk....................."
  ], [
    "....................kkkkkk",
    "...................kkaaauk",
    "..................kkauu+ok",
    ".................kk+uaaJok",
    "................kk++uaJJok",
    "...............kk+CCuJJJCk",
    "..............kk++CC6JJokk",
    ".............kk+>CoD6JCkk.",
    "............kkuC>>6!DCkk..",
    "...........kkCUo>!!!Jkk...",
    "..........kkoD6?KCCokk....",
    "....kkkk.kko66DV!C>kk.....",
    "...kkffkkkU!KLVV6Jkk......",
    "...kfL7kfffffVV!Dkk.......",
    "...kq8Kf999hZVV6kk........",
    "...kkcf99h99q!Dkk.........",
    "....kkf9hhhdc!kk..........",
    ".....kf99h9dckk...........",
    ".....kf$dfdxckkk..........",
    "....kkFfdxqqKf7k..........",
    "...kkEMw__kk8%ck..........",
    ".kkkXX,kkkkk777k..........",
    "kkaaVMkk...kkkkk..........",
    "k+auJkk...................",
    "kCC]Jk....................",
    "kkJJkk....................",
    ".kkkk....................."
  ], [
    "....................kkkkkk",
    "...................kkhhhfk",
    "..................kkahhhck",
    ".................kkaaaacck",
    "................kkaaaaccck",
    "...............kkahhacccck",
    "..............kkahhhfccckk",
    ".............kkahhfcwcckk.",
    "............kkhhhhNNvckk..",
    "...........kkfqfhwwwvkk...",
    "..........kkhqqfwccvkk....",
    "....kkkk.kkffffNwcckk.....",
    "...kkffkkkqccfwNwckk......",
    "...kfcvkhhhhh&wwwkk.......",
    "...kcf&f99dfqNwwkk........",
    "...kkcfd9hddcNwkk.........",
    "....kkfdhhhxcYkk..........",
    ".....kfddhxxvkk...........",
    ".....kffdfxxvkkk..........",
    "....kkFfdxqcYfck..........",
    "...kkFXww_kkcqvk..........",
    ".kkkEXMkkkkkcvvk..........",
    "kkhhMMkk...kkkkk..........",
    "khhqwkk...................",
    "kcqvwk....................",
    "kkwwkk....................",
    ".kkkk....................."
  ], [
    "....................kkkkkk",
    "...................kkaaaak",
    "..................kkaaaaOk",
    ".................kkaaraaOk",
    "................kkaarPPaOk",
    "................kaaaaraajk",
    "..............kkaaaraaajkk",
    ".............kkaaaraaajkk.",
    "............kkaaaraaajjk..",
    "...........kkaaaraajjjk...",
    "....kkk...kkaaaraaajjkk...",
    "...kqPkk..kaaaraaajkk.....",
    "...kvvqkkkaaaraajjkk......",
    "..kksaarkkaaraajjkk.......",
    "..kfayaaNPdPrajjjk........",
    "..kva++PPdhdPjjjk.........",
    "...kaayNQdhdQrkk.kkk......",
    "...kvvvNQhhhQvqqkkqk......",
    "....kkrPPQhQQvraffvk......",
    ".....kvNPQQQc+ayyykk......",
    "....kkdzkPPNyy+aavk.......",
    "..kkkdzzkrrkyayvvk........",
    ".kqPvzzk.kkkkvvkk.........",
    "kqqOPzk.....kkkk..........",
    "kvBa(vk...................",
    "kv()*rk...................",
    ".kvvvk....................",
    "..kkk....................."
  ]], helm: [[
    ".........kkkkkk.......",
    "......kkkiiiiikkk.....",
    ".....kkhhhiiiiiikk....",
    "...kk<<hhiiiddddZkk...",
    "..kkiihhhiidddhdSlkk..",
    "..klihhhhiixdhhdSllk..",
    ".kkliiiiZilShhhh2RRRk.",
    ".klliiiilllSShhS2RRRk.",
    ".kllllllllllSSSSllRRRk",
    ".kllllllZZZlRRRRmmmmRk",
    "kkRlllZlEkkkkkkkkkkmmk",
    "kllmRlRkkkkkkkkkkkkmmk",
    "kmFEFlRkk.......kkkmmk",
    "kkEEFllk.........kkmkk",
    ".kkXRllkk.......kkmmk.",
    "..kXRRllk.......kmmEk.",
    "..kXRRRlk.......kmmEk.",
    "..kkRRRlk.......kmmkk.",
    "...kkRRlk.......kkkk..",
    "....kkkkk.......kkk..."
  ], [
    "........kkkkkkk.......",
    "......kkkbbbbbkkk.....",
    ".....kkaaa+++bbbkk....",
    "...kkaaaa+++ddddbkk...",
    "...kbaaaa+bdddadxnkk..",
    "..kbbaaaabbxdaadxngk..",
    "..knbbbbnbnxaaaaSgggk.",
    ".knnbbbbnnnSxaaSSgggk.",
    ".knnnnnnnnnnxxxSgggggk",
    ".knnnnnnbbbbbnnnnnnggk",
    "kkgnnbbbpkkkkkkkkkkpgk",
    "knbggbbkkkkkkkkkkkkppk",
    "kppApbbkk.......kkkppk",
    "kkAApbbk.........kkgkk",
    ".kkAnbbkk.......kkppk.",
    "..kAnnbbk.......kgg0k.",
    "..kAnngbk.......kgg0k.",
    "..kknnnbk.......kggkk.",
    "...kknnbk.......kkkk..",
    ".....kkkk.......kkk..."
  ], [
    ".........kkkkkk.......",
    "......kkkaaaaakkk.....",
    ".....kkaaaaaaaaakk....",
    "....kaaaaaaa9dd9skk...",
    "...kaaaaaaadddaddskk..",
    "..keaaaaaasddaadSsek..",
    "..keaaaasasSaaaaSyyyk.",
    ".keeeaaaseeSxaaxSyyyk.",
    ".keeeeeeeeeexxxSyyyyek",
    ".keeeeeeaaaassseeeeeek",
    "kkeeeeaaykkkkkkkkkkyyk",
    "kssyeaakkkkkkkkkkkkyyk",
    "kHH3HHakk.......kkkeyk",
    "kk3IHaak.........kkekk",
    ".kkIyaakk.......kkeek.",
    "..kIyeaak.......kkeHk.",
    "..kIeeeak.......kkeHk.",
    "...kyeeak.......kkekk.",
    "...kkeeak.......kkkk..",
    ".....kkkk.......kkk..."
  ], [
    ".........kkkkkk.......",
    "......kkkssssskkk.....",
    ".....kksaasssssOkk....",
    "....kssaasssddddOkk...",
    "...ksaaaassdddaddBkk..",
    "..kBsaaaassddaadxBtk..",
    "..kBssaaajOSaaaaSBttk.",
    ".kkBssssBjjSSaaSStttk.",
    ".kBjjjjjjjjjSSSStttttk",
    ".kjjjjjjsOOOBBBjttt4tk",
    "kkjjjjOO4kkkkkkkkkk44k",
    "kBBtjBBkkkkkkkkkkkk4Wk",
    "k4W5TBBkk.......kkk4Wk",
    "kk95WBBkk........kk4kk",
    ".kk5tBBkk........kk4k.",
    "..kdttBBk.......kktTk.",
    "..kdtttBk.......kktTk.",
    "...ktttBk.......kk4kk.",
    "...kkttBk.......kk4k..",
    "....@kkkk.......kkk..."
  ], [
    ".........kkkkkk.......",
    "......kkkuuuuukkk.....",
    ".....kk+++uuuuu>kk....",
    "....k++++uuuddddCkk...",
    "..kku+aaauudddhdSokk..",
    "..kCuaaaau>xdhhdSook..",
    "..kCuuuuCooShhhhSUUUk.",
    ".koCououoooSShhS2UUUk.",
    ".kooooooooooSSSSUJUUUk",
    ".kooooooffqqcccccccc7k",
    "kkooooffwkkkkkkkkkkv7k",
    "kCCUDqPkkkkkkkkkkkkv{k",
    "kDD!!cckk.......kkkc8k",
    "kk6!6cckk........kkckk",
    ".kk!Ucckk.......kkkZk.",
    "..kKUUUPk.......kk7Dk.",
    "..kKUUUck.......kkcDk.",
    "..kkUUUck.......kkckk.",
    "...kkUUck.......kkck..",
    ".....kkkk.......kkk..."
  ], [
    "........kkkkkkk.......",
    "......kkkfffffkkk.....",
    "....Vkkhhhfffffqkk....",
    "...kkhhhhfffddddqkk...",
    "..kkfhhhhffddhddxckk..",
    "..kcffhhhfqddhhdScck..",
    "..kcffffhccxhhhhSvvvk.",
    ".kccfffcqccSxhhS2vvvk.",
    ".kccccccccccxxSSvvvvvk",
    ".kccccccqqqqqcccvvvvvk",
    "kkvcccqqwkkkkkkkkkkwvk",
    "kccwwqqkkkkkkkkkkkkvwk",
    "kww&NPPkk.......kkkvwk",
    "kkN&NPPk.........kkvkk",
    ".kk&vPPkk.......kkvvk.",
    "..k&vvvqk.......kvvwk.",
    "..kNvvvck.......kvvwk.",
    "..kkvvvck.......kvvkk.",
    "...kkvvck.......kkkk..",
    "....kkkkk.......kkk..."
  ]], armor: [[
    "....kkk.......kkk....",
    "..kkhZkkkkkkkkkhlkk..",
    ".kkh<RikkkkkkkZhmZmk.",
    "kkhhim<<kkkkk<<ZiZlkk",
    "kh<ZZRk<h<<<<iMiZZZmk",
    "k<ZZiFXllZZZRREEiRmmk",
    "kkiZFMiii9ddZZZXmZlkk",
    ".kkkkii999hdddZlkkkk.",
    "...kZii99hhhddZmmk...",
    "...k<iZ999hdddmmmk...",
    "...k<ZZZ99hddlmmmk...",
    "...kkZZZi99dmmmmkk...",
    "....kiZZZiZmmmmFk....",
    "...kkkkkkf77kkkkkk...",
    "...kFFEE,qX-,EEXXk...",
    "...kkRFEk77-kXXXkk...",
    ".....kkkkkkkkkkk....."
  ], [
    "....kkk.......kkk....",
    "..kkabkkkkkkkkkankk..",
    ".kaaapbkkkkkkknapbpk.",
    "kkaabpbbkkkkkbbbbbgkk",
    "ka+bbpVbabbbabVbbbbpk",
    "kbbbbAGgnnnngp/Abgppk",
    "kkbn0Gbbb999bbbVpnnkk",
    ".kkkkbb999adxxbgkkkk.",
    "...kbbbb9aaaxxbgpk...",
    "...k+bb999axxxgppk...",
    "...kbbbbb9axxnpppk...",
    "...kkbbbb9dxgpppkk...",
    "....kbbbbbb0ppppkk...",
    "...kkkkkkff7kkkkkk...",
    "...kFFEEkqE-,EEXXk...",
    "...kk@/Xk77-k///kk...",
    ".....kkkkkkkkkkk....."
  ], [
    "....kkk.......kkk....",
    "..kkaakkkkkkkkkaskk..",
    ".kaaaeakkkkkkksayaHk.",
    ".kaaaHaakkkkkaaaaaskk",
    "kaaaae2aaaaaaa2aaaaHk",
    "kaaaaH1esaaaee1HaeyHk",
    "kkaaHxaaa999aaa2yaskk",
    ".kkkkaa999adxxaskkkk.",
    "...kaaa9aaaaxxaeyk...",
    "...kaaa999axxxeyyk...",
    "...kaaaa9daxxsyyyk...",
    "...kkaaaad9xeyyykk...",
    "....kaaaaaaHyyyyk....",
    "...kkkkkkf77kkkkkk...",
    "...kFFEEkqX-kEXXXk...",
    "...kkp00kq7-kAAAkk...",
    ".....kkkkkkkkkkk....."
  ], [
    "....kkk.......kkk....",
    "..kkaOkkkkkkkkkaBkk..",
    ".ksaa;Bkkkkkkkta4OTk.",
    "kkaasTsskkkkkssBOOjkk",
    "kasBB;SsassssOSsBOOWk",
    "ksBBsTSttBBB44STstWWk",
    "kksjTSOOO99dBBBSWBjkk",
    ".kkkkOO99dadddBtkkkk.",
    "...kOOO99aaaddB;Tk...",
    "...ksOO999addxWWWk...",
    "...ksBBBO9adxjWWWk...",
    "...kkBBBBs9dWWWWkk...",
    "....ksBBBOsTWWWWkk...",
    "...kEkkkkfq7kkkkXk...",
    "...kFFEEkqX7kEXEXk...",
    "...kk3//kq7-k11xk....",
    ".....kkkkkkkkkkk....."
  ], [
    "....kkk.......kkk....",
    "..kkaukkkkkkkkkhCkk..",
    ".k+a+o:kkkkkkk:hJC6k.",
    "kkaauDfhkkkkkb$7CCJkk",
    "k+uCCJVbhffqhq!+CCCDk",
    "khCC+vKU?CCCUUK-+oDck",
    "kkfqvKCC>999CCCKcfckk",
    ".kkkkCC999hdxdCJkkkk.",
    "...kCCC99hhhxCCUDk...",
    "...kuCC999hxxxUDDk...",
    "...kuCCC9dhxxDDDDk...",
    "...kkCCCC9dxDDDDkk...",
    "....kuCCCU$6DDDUkk...",
    "...kkkkkkfqckkkkkk...",
    "...k7FEFkq/ckEEX-k...",
    "...kkq7-kqc-kcc-kk...",
    ".....kkkkkkkkkkk....."
  ], [
    "....kkkk....k.kkk....",
    "..kkhfkkkkkkkkkhqkk..",
    ".kaahcqkkkkkkkqhwqwk.",
    "kkaafwfhkkkkkhhqqqckk",
    "khhqqcYhhhhhhfYfqqqwk",
    "khqqfwYccqqqcvYNfvwwk",
    "kkhfwYfffdddqqqYwqPkk",
    ".kkkkqq999hdddqckkkk.",
    "...kqqqq9hhhhdqvwk...",
    "...kfqq99dhdddwwwk...",
    "...kfqqf99hddcwwwk...",
    "...kkqqqq99dwwwwkk...",
    "....kfqqqvqwwwwwkk...",
    "...kEkkkkfqckkkkXk...",
    "...kFFEE,qX-,EEXXk...",
    "...kkl_wkcc-kN__kk...",
    ".....kkkkkkkkkkk....."
  ]], charm: [[
    ".......kkkk......",
    "......kihiZk.....",
    "......klkRZk.....",
    "......klkiRk.....",
    ".....kkihiRkk....",
    "...kkhhiZRRiik...",
    "...k<ZZkkkRmllk..",
    "..k<ZZ,ddddmmllk.",
    ".kk<Z,ddhhddmllkk",
    "kk<ikdddhhdddZZZk",
    "kkRRkdhhhhhddFFFk",
    ".kkRkdddhhdddFFkk",
    "..kRZdddhhdddmFk.",
    "..kkZZddhhddZZkk.",
    "...klR,ddddlmmk..",
    "...kkRlZkklFFkk..",
    "....kklliRFkkk...",
    ".....kklZFkk.....",
    "......kkRFk......",
    ".......khkk......",
    "......khhZkk.....",
    "......khhFFk.....",
    "......kllFkk.....",
    ".......kFkk......",
    "........kk......."
  ], [
    "......kkkk......",
    ".....kbabbk.....",
    ".....kgkknk.....",
    ".....kgakgk.....",
    "....kkaabgkk....",
    "..kkaaabggbbk...",
    "..kabbbkkkppnk..",
    ".kbbbVddddVppgk.",
    "kkbbVddhhddVpgkk",
    "kabVdddhhddd,bbk",
    "kngVddhhhhddV0Ak",
    "kkgVdddhhdddV0kk",
    ".kgVdddhhdddV0k.",
    ".kkbbddhhddnnkk.",
    "..knnVddddn00k..",
    "..kknnbVVn00kk..",
    "...kknnbg0kkk...",
    ".....knbg0k.....",
    ".....kkg0k......",
    "......kkkk......",
    ".....kaankk.....",
    ".....kaanAk.....",
    ".....kkg0kk.....",
    "......k0kk......",
    ".......kk......."
  ], [
    ".......kkkk......",
    "......kaaask.....",
    "......kakysk.....",
    ".....kkekayk.....",
    ".....kkaaaskk....",
    "...kkaaaaesakk...",
    "...kaaaakVyyssk..",
    "..kassVddddVybbk.",
    ".kkassddaaddysskk",
    "kkaaVdddaaddVssak",
    "kkeeVdaaaahdVyyHk",
    ".kksVdddaaddVyykk",
    "..ksVdddaaddVyyk.",
    "..kkaaddahddsskk.",
    "...kssVddddsyyk..",
    "...kksssVVsHHkk..",
    "....kkssaeHkkk...",
    ".....kksseHk.....",
    "......kkeHk......",
    ".......kakk......",
    "......kaaskk.....",
    "......kaasHk.....",
    "......kssHkk.....",
    ".......kHkk......",
    "........kk......."
  ], [
    "......kkkk......",
    ".....ksasBk.....",
    ".....kskpBk.....",
    ".....ktkO;k.....",
    "....kksaOtkk....",
    "..kkaasO;tBOk...",
    "..kaOOskk;WWjk..",
    ".ksBOVddddVWWtk.",
    "kksBVddhhddWWtkk",
    "kaOVdddhhdddBBBk",
    "kt;VddhhhhdVVT5k",
    "kktVdddhhddVVWkk",
    ".ktVdddhhdddWWk.",
    ".kkBjddhhddttkk.",
    "..kjjVddddtWWk..",
    "..kkjjBVVtTTkk..",
    "...kkjjO;Tkkk...",
    "....kkjtTTk.....",
    ".....kk;Tk......",
    "......kskk......",
    ".....kssjkk.....",
    ".....ksaj5k.....",
    ".....kt;5kk.....",
    "......k5kk......",
    ".......kk......."
  ], [
    "......kkkk......",
    ".....k<ah$k.....",
    ".....k<kk$k.....",
    ".....k=aklk.....",
    "....kk+a>Ukk....",
    "..kkaa+>DJCCkk..",
    "..kauuwwwwDDok..",
    ".k+CCuddddvDDok.",
    "kk++vddhhddvDokk",
    "ka>vdddhhdddvCCk",
    "koDvddhhhhddv66k",
    "kkDvdddhhddvv6kk",
    ".kUvdddhhdddvDk.",
    ".kkCcddhhddUUkk.",
    "..koovxdddcDDk..",
    "..kkoo>vv?6Dkk..",
    "...kkCCuU66kk...",
    "....GkCoU6k.....",
    ".....kko6k......",
    "......kakk......",
    ".....ka+Ckk.....",
    ".....kaaCok.....",
    ".....kkCDkk.....",
    "......kDkk......",
    ".......kk......."
  ], [
    "......kkkk......",
    ".....kqhfPk.....",
    ".....kqk@ck.....",
    ".....kvkqwk.....",
    "....kkfhqckk....",
    "..kkhhfqvcfqk...",
    "..khqqqkkkwPqk..",
    ".kffq,ddddwwwck.",
    "kkfqPddhhddwcckk",
    "khqkdddhhdddkqqk",
    "kvvkddhhhhddwwNk",
    "kkvkdddhhdddwwkk",
    ".kvvdddhhdddwwk.",
    ".kkqqddhhddcckk.",
    "..kcc,ddddvwwk..",
    "..kkccqkkcwwkk..",
    "...kkccfvwwkk...",
    ".....kcvNwk.....",
    ".....kkvNkk.....",
    "......khkk......",
    ".....khhckk.....",
    ".....khhcck.....",
    ".....kkcNkk.....",
    "......kNNk......",
    ".......kk......."
  ]] };
  var WORN_ART = { pal: GP, sword: [[
    "............ZiZ.........................",
    "...........ZllZZ........................",
    "...........ZZRR.........................",
    "...........RiFi.........................",
    "...........ii9iii.Z.i..<.<hh<h.<....i...",
    "..........ii9999i<ZZiiiiiiiii<iii<<iii..",
    ".Z<<.....ii99<<<9diZZiiiiiiiiiiiii<<<<i.",
    "RZiiiXXEEEi99<<99iiiiiiiiiiiiiiii<i<<iiZ",
    "FlRZM,X,Mii9<<<<ddZFmmmmmmmmmmmmmmmmmmm.",
    "FFRm.....mm9=xxxxlFFmmmmmmmmmmmmmmmmmm..",
    "..........mmZxxxlXFmmmmmmmmmmmmmmmmmm...",
    "............Zlxl........................",
    "............mmE.........................",
    "............mllZ........................",
    "............mmlm........................",
    ".............mm........................."
  ], [
    "............bbb.........................",
    "...........bbbbb........................",
    "...........nbnn.........................",
    "...........nbpb.........................",
    "...........bbxb9+.b.b..a.a.aaa.b..a.b...",
    "..........bbx9999abbbbbababbbbb+aaaa+b..",
    ".bbb.....bbxxaaa99+bbbbbbbbbbbbbbaaa++b.",
    "nnbbbxS121bxxaaxxbbbbbbbbbbbbbbba+aaabbb",
    "0bgb22S22bbxaaaaxxbppggggggggppgggggggg.",
    ".0p0...2.ppIaxxxxnppgggggggggggggggggg..",
    "..........ppnxxxgApgggggggggggggggggg...",
    "............ngng........................",
    "............nnG/........................",
    "............nnbb........................",
    "............ggbp........................",
    ".............gp........................."
  ], [
    "............aaa.........................",
    "...........aaaaa........................",
    "...........eeee.........................",
    "...........eaIa.........................",
    "...........aa9s9a.a.a..a.a.aaa.a..a.a...",
    "..........aax9999aasaaaaaaaaaaaaaaaaaa..",
    ".aaa.....aaxxaaaxxassaaaaaaaaaaaaaaaaaa.",
    "saaaa3x3HHexxaaxxaaaaaaaaaaaaaaaaaaaaaaa",
    "3seay2x2xaaxaaaaxxsIHHHHyyeHHHHHyyyyyyy.",
    ".3eH.2.2.HHxaSSSxeIIHHHyyseHHHHyyyyyyy..",
    "..........HssSSSexIHHyyyeseyHHyyyyyyy...",
    "............ssSe........................",
    "............esxa........................",
    "............eaaa........................",
    "............eeay........................",
    ".............ey........................."
  ], [
    "............aaa.........................",
    "...........sssa.........................",
    "...........sHse.........................",
    "...........eaIs.........................",
    "...........aads9a.O.s..a.a.a.a.s..a.s...",
    "..........aaddd99aOBssOsOaaaaaOsOssOss..",
    ".saa.....aaxxaaa9aaBjOOOOsaaasBBsOsOOss.",
    "BBaaa1212IsxxaaxxaaaOOsOssaaOsOBasssOsss",
    "4OtO22222aaxaaaaxxs555554TBTTTTT44444tt.",
    "44t4...V.Hs9aSSxxe55T55t4OOTTT444444jj..",
    "..........HasxxSeS54tt4tBOOtTtjjjjjjj...",
    "............ssSe........................",
    "............yexa........................",
    "............yaaa........................",
    "............eeay........................",
    ".............eyy........................"
  ], [
    "............fff.........................",
    "...........qfLf.........................",
    "...........q8[7.........................",
    "...........cfKf.........................",
    "...........ff9f9f......C.u.+.+....a.a...",
    "..........ff99999fU6o6DCUCCCC+C++uauaa..",
    ".+aa.....ff99hhh9ff!K6D6UoC>CoCCuuauuaa.",
    "CCaaaEXEMF$99hh99hh<LLDL?J>>?oC++aaa++au",
    "JC]uVMXMMwf9hhhh9dZVVVVV!K!!6!66JJJJJoo.",
    ".J]J.....w_d<ddddq!VVVVV!CC!!!6JJJJJoo..",
    "..........__qxxdc!!DVD!6JCCo!JCCCCoCo...",
    ".............qxc........................",
    ".............7Kf........................",
    "............^8%f........................",
    "............77L7........................",
    ".............77........................."
  ], [
    "............ffh.........................",
    "...........cccf.........................",
    "...........7fvv.........................",
    "...........cf&f.........................",
    "...........ffdf9h.q.f..f.haaaa.aa.a.h...",
    "..........ffd9999hqcffqfqhhahhhaaaahhh..",
    ".fhh.....ffddhhhddhccffqqfhhhhhhaaahhhh.",
    "ccahhEXFXFfddhhddffhfffqffhhffhhaaaahhhf",
    "_qvqMMXMXwfdhhxhxxqN&wNNwwqwwNwwccccccc.",
    ".www...M.wwxfxxxxcNNwwNwwccwwvwccccccc..",
    "..........__qxxxvYNwwwwwcccvvvccccccc...",
    "............Zcxv........................",
    "............ccYf........................",
    "............cqqf........................",
    "............cqqv........................",
    ".............vw........................."
  ], [
    "...............qP...........................",
    "..............vvvP..........................",
    "...........vaasav...........................",
    "...........vaa+aqP..........................",
    "............++yarq..........................",
    "..........vay+yarP..........................",
    "..........vs+++Pr.....a.a.a.a.a.a.a.aaaaa...",
    "...........v+yNPPPPaaaaaaaaaaaaaaaaaaaaaaa..",
    "....P......rvNPQdQdPaaaaaaaaaaaaaaaaraaraaa.",
    ".vNqPP....vNPPQhdhdPrrrrrrrrrrrrrrraaPPaaaaa",
    "v&Bj(PSdddSNPddhhhdPraaaaaaaaaaaaaaaaPraaOO.",
    "v()a(PQzzzzNPQQhhhdPPaaaaaaaaaaaaaaaaaaaOO..",
    "vv**YP.z....PQhhQaQrjjjjjjjjjjjjjjjjjjjOO...",
    ".vvrv......rPQQQQQv.jjjjjjjjjjjjjjjjjjjj....",
    "...........rPPccvvv.........................",
    "............rNyNsNqrq.......................",
    ".............ry+yaarf.......................",
    ".............veay+y+ff......................",
    "..............aayyaysfvq....................",
    "..............vv.vevyvv.....................",
    ".................vvv........................"
  ]], helm: [[
    "........................",
    "........iiiiii..........",
    ".......iiiiiihh<........",
    ".....ZZiiiiii<hh<<......",
    "....lZdddddiiihhhhi.....",
    "....lSddhdddiihhhhil....",
    "...llShhhhhSiihhhhil....",
    "..RRR2SShSSSllliiiill...",
    "..RRRlSShxxlllllllllll..",
    ".RRmmmRRRRlllZZlllllll..",
    ".mmmmmRRRRRlZZZllllllR..",
    ".mm...........ElZlllRR..",
    ".mm.............RlRmmll.",
    ".mm.............llFEFF..",
    "..m.............llFEE...",
    "..mm............llRX....",
    "..Emm..........llRRX....",
    "...mm..........llRRR....",
    "...mm..........llRR.....",
    "...............llR......",
    "........................"
  ], [
    "........................",
    "........bbbbbb..........",
    ".......bbbb++aaa........",
    ".....bbbbb+++aaaab......",
    "....nbddd9db++aaaab.....",
    "....nxddadddbbaaaabb....",
    "...gnSaaaaaxbbaaaabb....",
    "..gggSSSaxxSnnnbbbbnn...",
    "..ggggSSaxxnnnnnnnnnnn..",
    ".gggnnnnxnbbbbbnnnnnnn..",
    ".gggnggnnnbbbbbbbnnnng..",
    ".pp...........pbbbnngn..",
    ".pp.............bbpgbbn.",
    ".pp.............bbpAAp..",
    "..g.............bbpAA...",
    "..pp............bbnA....",
    "..00g..........bbnnA....",
    "...0g..........bbnnA....",
    "...gg..........bnng.....",
    "...............nbn......",
    "........................"
  ], [
    "........................",
    "........aaaaaa..........",
    ".......aaaaaaaaa........",
    ".....saaaaaaaaaaaa......",
    "....ssd9dddaaaaaaaa.....",
    "...esdddadddaaaaaaae....",
    "...esSaaaaaxsaaaaaae....",
    "..yyySSxaxxSeesaaaaee...",
    "..yyyyxSaxxeeeeeeeeeee..",
    ".eeeeeessssaaaaeeeeeee..",
    ".yyeeeesssaaaaaaaeeeee..",
    ".yy...........yaaeeees..",
    ".yy.............aaHysss.",
    ".ye.............aaH3HH..",
    "..e.............aaHI3...",
    "..ee............aayI....",
    "..Hee..........aaeyI....",
    "..HHe..........aeeeI....",
    "...ee..........aeey.....",
    "...............ase......",
    "........................"
  ], [
    "........................",
    "........Osssss..........",
    ".......Osssssaas........",
    ".....OOOssssssaass......",
    "....BOdddddsssaaaas.....",
    "....BdddadddssaaaasB....",
    "...tBSaaaaadOsaaaasB....",
    "..tttSSxaxSSjjBssssBB...",
    "..ttttSSaxSjjjjjjjjjjB..",
    ".ttttttjBBBOOOsjjjjjjB..",
    ".t444tjjBBOOOOsOOjjjjj..",
    ".W4...........4OOjjjjj..",
    ".W4.............BB4tBBB.",
    ".W4.............BBT5W4..",
    "..4.............BBW59...",
    "..44...........BBBt5....",
    "..TTt..........BBttd....",
    "...T4..........BBttd....",
    "...44..........BBtt.....",
    "...............BBt......",
    "........................"
  ], [
    "........................",
    "........>uuuuu..........",
    ".......>uuuuu+++........",
    ".....C>dduuuu+++++......",
    "....oCddddduuua+++u.....",
    "...ooSddhddduuaaa+uC....",
    "...ooShhhhhS>uaaa+uC....",
    "..UUUSSShSSSooCuuuuCC...",
    "..UJUUSShSS?oooooooooo..",
    ".UUccccccccqffoooooooo..",
    ".7vccvccccqqffffoooooo..",
    ".{v...........wffooooC..",
    ".{v.............PPDUCCC.",
    ".8c.............cc!!DD..",
    "..c.............cc6!!...",
    "..Z7...........qq7U!....",
    "..D77..........PUUUK....",
    "...6c..........cUUUK....",
    "...cc..........cUUU.....",
    "...............cUU......",
    "........................"
  ], [
    "........................",
    "........ffffff..........",
    ".......qfffffhhh........",
    ".....qqqdffffhhhhf......",
    "....cqdddddfffhhhhf.....",
    "....cSxdhdddffhhhhfc....",
    "...vcShhhhhdqfhhhhfc....",
    "..vvv2SShxSSccqffffcc...",
    "..vvvvvShxxccccccccccc..",
    ".vvvvvccSqqqqqqccccccc..",
    ".vvvvvcccPqqqqqqqccccc..",
    ".wv............qqcccvc..",
    ".wv.............qqwwccc.",
    ".wv.............PPN&ww..",
    "..v.............PPN&N...",
    "..vv............qPv&....",
    "..wwv..........qPvvN....",
    "..wNv..........ccvvN....",
    "...vv..........ccvv.....",
    "...............ccv......",
    "........................"
  ]], armor: [[
    "...............",
    "...hi.....hl...",
    "..hi<<...<<iZl.",
    ".<ZZR<<i<iMZZm.",
    ".iZmii9ddZEmZm.",
    "....i99hddZ....",
    "...ii9hhddmm...",
    "...<ZZ9hdlmm...",
    "....ZZZZmmm....",
    "......f77......",
    "...FEEqX-EXX...",
    "..............."
  ], [
    "...............",
    "...ab.....an...",
    "..abpb...bbbbg.",
    ".abbVbabbbbbbp.",
    ".bb0bb999bVpnp.",
    "....b99adxb....",
    "...bb9aaaxgp...",
    "...bbb9axnpp...",
    "....bbbdppp....",
    "......ff7......",
    "...FFEqE-E/X...",
    "..............."
  ], [
    "...............",
    "...aa.....as...",
    ".aaaaa...aaaas.",
    ".aaaeaaaaaaaaH.",
    ".aaHaaa9daaysH.",
    "....a99adxa....",
    "...aa9aaxxay...",
    "...aaa9axsyy...",
    "....aaaasyy....",
    "......f77......",
    "...FEEqX-EXX...",
    "..............."
  ], [
    "...............",
    "...aB.....a4...",
    ".aasss...ssOOj.",
    ".sBBSsassOSBOW.",
    ".sjTSO99dBSWBW.",
    "....O9daddBt...",
    "...OO99adxWW...",
    "...sBO9axjWW...",
    "....BBB9WWW....",
    "......f77......",
    "...FFEqX71XX...",
    "..............."
  ], [
    "...............",
    "...au.....hC...",
    ".aaufh...b$CCJ.",
    ".uCCVbffqq!CCC.",
    ".hqvCC99dCCcfc.",
    "....C99hdxC....",
    "...CC99hxxUD...",
    "...uCC9hxDDD...",
    "....CCCdDDD....",
    "......fqc......",
    "...77Fq/cEF-...",
    "..............."
  ], [
    "...............",
    "...hf.....hq...",
    "..afwh...hhqqc.",
    ".hqqYhhhhffqqw.",
    ".hqwfffddqqwqw.",
    "...qq99hddcw...",
    "...qq9hhddww...",
    "...fqf9hdcww...",
    "....qqqqwww....",
    "......fqc......",
    "...FEEqX-EXX...",
    "..............."
  ]] };

  // src/gear.js
  var GEMS = [[11823176, 15771768], [7630984, 12894416], [8425664, 14740735], [3832544, 8708351], [8008888, 14189820], [14190624, 16766052], [3835592, 10149119]];
  var GN = 28;
  var lum = (c) => ((c >> 16) * 0.3 + (c >> 8 & 255) * 0.59 + (c & 255) * 0.11) / 255;
  var pick = (list, t) => list[Math.max(0, Math.min(list.length - 1, t))];
  var cache = /* @__PURE__ */ new Map();
  function gearDots(slot, tier, ramp = null) {
    const key = `${slot}${tier}${ramp ? ramp.join() : ""}`, old = cache.get(key);
    if (old) return old;
    const rows = pick(GEAR_ART[slot], tier), P = GEAR_ART.pal, w = rows[0].length, h = rows.length, X = GN - w >> 1, Y = GN - h >> 1, o = new Int32Array(GN * GN).fill(-1);
    rows.forEach((r, j) => {
      for (let i = 0; i < w; i++) {
        const c = P[r[i]];
        if (c === void 0) continue;
        o[(Y + j) * GN + X + i] = ramp && c !== INK ? ramp[Math.max(0, Math.min(ramp.length - 1, Math.round((lum(c) - 0.2) / 0.7 * (ramp.length - 1))))] : c;
      }
    });
    cache.set(key, o);
    return o;
  }
  var worn = (list, t, x, y) => {
    const rows = pick(list, t), P = WORN_ART.pal, w = rows[0].length, h = rows.length, px2 = new Int32Array(w * h).fill(-1);
    rows.forEach((r, j) => {
      for (let i = 0; i < w; i++) px2[j * w + i] = P[r[i]] ?? -1;
    });
    return { x, y, w, h, px: px2 };
  };
  function wornHelm(t) {
    const s = worn(WORN_ART.helm, t, 6, 3), { w, h, px: px2 } = s, W3 = w + 2, q = new Int32Array(W3 * h).fill(-1);
    for (let j = 0; j < h; j++) {
      const row = px2.subarray(j * w, j * w + w);
      let l = -1, r = w;
      if (j > 10) {
        for (let i = 0; i < 9; i++) if (row[i] >= 0) l = i;
        for (let i = w - 1; i > 8; i--) if (row[i] >= 0) r = i;
      }
      const dl = l > 2 ? 2 - l : 0, dr = r < w ? Math.max(0, 17 - r) : 0;
      for (let i = 0; i < w; i++) {
        const x = i + (j > 10 ? i < 9 ? dl : dr : 0);
        if (row[i] >= 0 && x >= 0 && x < W3) q[j * W3 + x] = row[i];
      }
    }
    return { ...s, w: W3, px: q };
  }
  function wornArmor(t, BOOT2) {
    const m = METAL[t], G2 = GEMS[t], K = { W: m[3], w: m[2], v: m[1] }, put = (x, y, w, h, at) => {
      const px2 = new Int32Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px2[j * w + i] = at(i, j);
      return { x, y, w, h, px: px2 };
    };
    const cape = t < 3 ? null : put(19, 23, 18, 14, (i, j) => i > 5 + j * 0.92 || i < j * 0.12 ? -1 : j === 13 || i > 4 + j * 0.92 || j > 11 && i % 3 === 0 ? m[4] : i % 3 === 2 ? G2[0] : G2[1]);
    return { plate: worn(WORN_ART.armor, t, 9, 22), boot: put(BOOT2.x, BOOT2.y, BOOT2.w, BOOT2.h, (i, j) => K[BOOT2.rows[j][i]] ?? -1), cape };
  }
  function wornSword(t) {
    const s = worn(WORN_ART.sword, t, 0, 0), len = 14.5 + t * 0.6, GRIP = t > 5 ? 9 : 7, F = (s.w - GRIP) / len;
    return { len, reach: 6, at(l, k) {
      const i = Math.floor(l * F + GRIP), j = Math.floor(s.h / 2 - k * F);
      return i < 0 || j < 0 || i >= s.w || j >= s.h ? -1 : s.px[j * s.w + i];
    } };
  }
  var ribbonOf = (t) => ({ B: GEMS[t][1], D: GEMS[t][0] });

  // src/hero.js
  var HC = { K: INK, H: 16703146, h: 16438428, m: 15185552, b: 12421495, F: 16639971, W: 15987191, w: 14867946, v: 11973071, B: 6453452, D: 4413608, P: 5065855 };
  var HERO_RAMPS = [[HC.b, HC.m, HC.h, HC.H], [HC.F], [HC.v, HC.w, HC.W], [HC.P, HC.D, HC.B]];
  var OX = 18.5;
  var OY = 37;
  var S2 = (x, y, rows) => ({ x, y, w: Math.max(...rows.map((r) => r.length)), h: rows.length, rows });
  var HEAD3 = S2(6, 5, [
    "        HHHHHHHH",
    "      HHHHHHHHHHH",
    "     HHHHHHHHHHHH",
    "    HHHHHHHHHHHHHH",
    "    HHHHHHHHHHHHHHH",
    "  HHHHHHHHHHHHHHHHHH",
    "  HHHHHHHHHHHHHHHHHHH",
    " HHHHHHHHHHHHHHHHHHHHH",
    " HHHHHHHHHHHHmHHHHHHHH",
    " HHHHHmHHHHHHmHHHHHHHh",
    "hHHHHHbmHHHHbmHhHHbhhh",
    "HHbHHHmmHHHHbFmhHHbhhm",
    "   HHbKKFmmmFKKbHHbbb",
    "   HHFKKFFFFFKKFHHmFb",
    "   hhFKKFFFFFKKFHHmF",
    "   hhFKKFFFFFKKFHh",
    "    h FFFFFFFFFF"
  ]);
  var PONY = S2(20, 3, [
    "  HHHh",
    " hHHHHHh",
    "  hHHhHHH",
    "       hHH",
    "       HHH",
    "       hHH",
    "       hhhh",
    "       HHHh",
    "        HHHHH",
    "        HHH",
    "       bmH",
    "       bHH",
    "      bbHHH",
    "     bbHHHH",
    "    bbbHHHHH",
    "    bbbmHHHHm",
    "    bbbbHHHbHHH",
    "    bbbbhhHhh",
    "    bbbbmmhhh",
    "    bbbbbbbhhh",
    "         bbbhhm",
    "          bbhbb",
    "            mb",
    "            b"
  ]);
  var RIBBON = S2(23, 7, ["BBBD", "BBBD", "   D", "   DBB", "    BB"]);
  var BODY3 = S2(13, 23, [" DDDDD ", "wWDDDWw", "wWFFWWw", "vWFWWWv", " vPPPPv", "PbHHPPP", " vWWWv ", "BvWWwWW", " WWWvWW", " WWWvWw"]);
  var PAULDRON_F = S2(20, 23, ["WW", "Ww", "wv"]);
  var PAULDRON = S2(11, 23, [" vW", "vwW", "wWw", " vv"]);
  var BOOT = S2(13, 34, [" WW ", "vvvw", "WWvv"]);
  var CLOTH = S2(29, 31, ["   B", "  BBB", "  BBBB", " BBBBB", "BBBBBB", " BBBB"]);
  var SHIELD = S2(22, 23, ["    HHH", "  hHBBhh", "hhhBBBBBhh", "HBBBBHhBBH", "hBBBBHhBBh", "hBBHHHHHBh", "hBBBBHhBBh", " hBBBHhBBh", " hhBBHhBhh", "  hHBHhBh", "   hHHHh", "    hhh"]);
  var W2 = 96;
  var H = 92;
  var RX = 48;
  var RY = 70;
  var sin = Math.sin;
  var cos = Math.cos;
  var mix = (a, b, k) => a + (b - a) * k;
  var out = (k) => 1 - (1 - k) ** 3;
  var TAU26 = Math.PI * 2;
  function grid() {
    const px2 = new Int32Array(W2 * H).fill(-1), own = new Uint8Array(W2 * H);
    let M = [1, 0, 0, 1, 0, 0], bb = [W2, H, 0, 0];
    const mark = (x0, y0, x1, y1, at) => {
      x0 = Math.max(1, Math.floor(x0) - 1);
      y0 = Math.max(1, Math.floor(y0) - 1);
      x1 = Math.min(W2 - 2, Math.ceil(x1) + 1);
      y1 = Math.min(H - 2, Math.ceil(y1) + 1);
      const D2 = M[0] * M[3] - M[1] * M[2], ia = M[3] / D2, ib = -M[1] / D2, ic = -M[2] / D2, id = M[0] / D2;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - M[4], dy = y + 0.5 - M[5], c = at(dx * ia + dy * ic, dx * ib + dy * id);
        own[y * W2 + x] = c < 0 ? 0 : 1;
        if (c >= 0) px2[y * W2 + x] = c;
      }
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * W2 + x;
        if (!own[i] && own[i - 1] | own[i + 1] | own[i - W2] | own[i + W2]) px2[i] = INK;
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) own.fill(0, y * W2 + x0 - 1, y * W2 + x1 + 2);
      bb = [Math.min(bb[0], x0), Math.min(bb[1], y0), Math.max(bb[2], x1), Math.max(bb[3], y1)];
    };
    const box2 = (pts) => {
      let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (const [u, v] of pts) {
        const x = M[0] * u + M[2] * v + M[4], y = M[1] * u + M[3] * v + M[5];
        a = Math.min(a, x);
        c = Math.max(c, x);
        b = Math.min(b, y);
        d = Math.max(d, y);
      }
      return [a, b, c, d];
    };
    return {
      begin(p) {
        px2.fill(-1);
        bb = [W2, H, 0, 0];
        const c = cos(p.rot), s = sin(p.rot), t = p.turn;
        M = [t * p.sx * c, -p.sx * s, t * (p.shear * c - p.sy * s), -(p.shear * s + p.sy * c), RX, RY];
      },
      /** 옮겨 적은 도트. du, dv 옮김, a 회전(축 pu, pv), wave 흔들림 */
      sprite(s, du = 0, dv = 0, a = 0, pu = 0, pv = 0, wave = null) {
        const u0 = OX - s.x - s.w, u1 = OX - s.x, v1 = OY - s.y, v0 = v1 - s.h, c = cos(a), n = sin(a), m = wave ? s.px ? 3 : 7 : 0;
        const fw = (u, v) => [pu + (u - pu) * c - (v - pv) * n + du, pv + (u - pu) * n + (v - pv) * c + dv];
        const [x0, y0, x1, y1] = box2([fw(u0 - m, v0 - m), fw(u1 + m, v0 - m), fw(u0 - m, v1 + m), fw(u1 + m, v1 + m)]);
        mark(x0, y0, x1, y1, (u, v) => {
          const p = u - du - pu, q = v - dv - pv;
          let lu = pu + p * c + q * n, lv = pv - p * n + q * c;
          if (wave) {
            const w = wave(lu, lv);
            lu += w[0];
            lv += w[1];
          }
          const x = Math.floor(OX - lu - s.x + 1e-6), y = Math.floor(OY - lv - s.y + 1e-6);
          if (s.px) return x < 0 || y < 0 || x >= s.w || y >= s.h ? -1 : s.px[y * s.w + x];
          const ch = s.rows[y]?.[x];
          return ch && ch !== " " ? s.pal?.[ch] ?? HC[ch] : -1;
        });
      },
      /** 넓적한 검 */
      blade(u, v, a, len, half, c) {
        const cu = cos(a), sv = sin(a), [x0, y0, x1, y1] = box2([[u - 7, v - 7], [u + 7, v + 7], [u + cu * len - 5, v + sv * len - 5], [u + cu * len + 5, v + sv * len + 5]]);
        mark(x0, y0, x1, y1, (p, q) => {
          const l = (p - u) * cu + (q - v) * sv, k = -(p - u) * sv + (q - v) * cu;
          if (l < 1.6 || l > len) return -1;
          const h = half * (l > len - 4 ? 0.35 + 0.65 * (len - l) / 4 : l < 4 ? 0.8 : 1);
          return Math.abs(k) > h ? -1 : k > half * 0.35 ? c[2] : k > -half * 0.3 ? c[1] : c[0];
        });
        mark(x0, y0, x1, y1, (p, q) => {
          const l = (p - u) * cu + (q - v) * sv, k = -(p - u) * sv + (q - v) * cu;
          return l > 0.4 && l < 2.2 && Math.abs(k) < half + 1.3 ? HC.m : -1;
        });
      },
      /** 하사받은 검: 도안 그대로 */
      sword(u, v, a, w) {
        const cu = cos(a), sv = sin(a), r = w.reach, L = w.len + 1, [x0, y0, x1, y1] = box2([[u - r, v - r], [u + r, v + r], [u + cu * L - r, v + sv * L - r], [u + cu * L + r, v + sv * L + r]]);
        mark(x0, y0, x1, y1, (p, q) => w.at((p - u) * cu + (q - v) * sv, -(p - u) * sv + (q - v) * cu));
      },
      dot(u, v, r, c) {
        const [x0, y0, x1, y1] = box2([[u - r, v - r], [u + r, v + r]]);
        mark(x0, y0, x1, y1, (p, q) => (p - u) ** 2 + (q - v) ** 2 <= r * r ? c : -1);
      },
      at(u, v) {
        return [M[0] * u + M[2] * v, M[1] * u + M[3] * v];
      },
      draw(b, x, y) {
        for (let j = bb[1]; j <= bb[3]; j++) for (let i = bb[0]; i <= bb[2]; ) {
          const c = px2[j * W2 + i];
          if (c < 0) {
            i++;
            continue;
          }
          let n = i + 1;
          while (n <= bb[2] && px2[j * W2 + n] === c) n++;
          b.rect(x + i - RX, y + j - RY, n - i, 1, c);
          i = n;
        }
      }
    };
  }
  function createHeroFig(gear) {
    const f = grid(), own = (k) => gear[k] ? gear[k].tier : -1, edge = gear.sword ? wornSword(own("sword")) : null, hat = gear.helm ? wornHelm(own("helm")) : null, suit = gear.armor ? wornArmor(own("armor"), BOOT) : null, ribbon = gear.charm ? { ...RIBBON, pal: ribbonOf(own("charm")) } : RIBBON;
    const boot2 = suit?.boot ?? BOOT, plain = [HC.v, HC.w, HC.W], blade = (u, v, a) => edge ? f.sword(u, v, a, edge) : f.blade(u, v, a, 12.5, 2, plain);
    const pose = { sy: 1, sx: 1, shear: 0, rot: 0, turn: 1 };
    function build(h, time, sq, trail) {
      const k = h.k ?? 0, a = h.act;
      let sy = 1 + sq, lean = 0, rot = 0, arm = -1.2, bl = -0.64, bob = 0, nu = 0, nv = 0, fu = 0, fv = 0, turn = h.face, hu = 0, hv = 0, su = 0, sv = 0, sa = 0;
      if (a === "run" || a === "drop") {
        const c = h.dist * 0.055 * TAU26 / 1.7;
        nu = sin(c) * 4;
        nv = Math.max(0, cos(c)) * 3.4;
        fu = -nu;
        fv = Math.max(0, -cos(c)) * 3.4;
        bob = Math.abs(cos(c)) * 2;
        hv = Math.abs(cos(c - 0.6)) * 1.2;
        lean = 0.12;
        arm = -2.2 + sin(c) * 0.4;
        bl = 2.8;
        su = sin(c) * 1.4;
      } else if (a === "crouch") {
        sy *= 0.74;
        nu = 2;
        fu = -2;
        arm = -2.6;
        bl = 2.9;
        lean = 0.18;
        hv = -1.5;
      } else if (a === "dash" || a === "blink") {
        sy *= 0.86;
        lean = 0.42;
        nu = 4;
        nv = 1;
        fu = -6;
        fv = 2;
        const q = out(Math.min(1, k * 1.6));
        arm = mix(-2.7, 0.1, q);
        bl = mix(3, 0.02, q);
        hu = 1.5;
        su = -3;
        sv = -1;
        sa = 0.25;
      } else if (a === "slash0") {
        const q = out(k);
        arm = mix(2.2, -0.7, q);
        bl = mix(2.7, -0.8, q);
        lean = 0.16;
        nu = 4;
        fu = -2;
        sy *= mix(1.1, 0.92, q);
        su = -2 * q;
      } else if (a === "slash1") {
        const q = out(k);
        arm = mix(-1.3, 1.4, q);
        bl = mix(-1.5, 1.9, q);
        nu = 3;
        fu = -3;
        sy *= mix(0.88, 1.12, q);
        su = 2 * q;
      } else if (a === "slash2") {
        const q = out(k);
        arm = mix(2.6, -0.2, q);
        bl = mix(3.3, -0.35, q);
        lean = 0.26;
        nu = 5;
        fu = -4;
        sy *= 0.93;
        hu = 1;
        su = -3 * q;
      } else if (a === "rise") {
        const q = out(k);
        arm = mix(-1.2, 1.6, q);
        bl = mix(-1.3, 1.75, q);
        sy *= 1.14;
        nu = 1;
        nv = 2;
        fu = -1;
        fv = -1;
        hv = 1;
        sv = -2;
      } else if (a === "hang") {
        arm = 2;
        bl = 2.6;
        nu = 1;
        nv = 3;
        fu = -1;
        fv = 2;
        sy *= 0.93;
        sv = 2;
      } else if (a === "slam") {
        arm = mix(2, -0.6, k);
        bl = mix(2.4, -1.1, k);
        sy *= 1.16;
        nv = 2;
        fu = -2;
        fv = 4;
        lean = 0.14;
        sv = 3;
      } else if (a === "land") {
        sy *= mix(0.6, 1, out(k));
        nu = 3;
        fu = -3;
        arm = -0.5;
        bl = -0.7;
        lean = 0.1;
        su = -2;
      } else if (a === "spin") {
        turn = h.face * (cos(k * TAU26 * 1.5) || 0.05);
        arm = 0.05;
        bl = 0;
        nu = 2;
        fu = -2;
        sy *= 0.94;
        su = 2;
      } else if (a === "pose") {
        const q = out(Math.min(1, h.t * 5));
        arm = mix(-0.8, 1.4, q);
        bl = mix(-0.6, 1.57, q);
        sy *= 1 + 0.1 * sin(Math.min(1, h.t * 4) * Math.PI);
      } else if (a === "sit") {
        const s = sin(time * 1.8);
        sy = 0.8;
        nu = 6;
        fu = 2;
        nv = 1;
        hv = -1.5 + (s > 0.3 ? 0.6 : 0);
        arm = -1.35;
        bl = -2.9;
        su = -2;
        sv = -2;
      } else {
        const s = sin(time * 5);
        hv = s > 0 ? 0.6 : 0;
      }
      const drop = Math.max(0, Math.min(6, Math.round((1 - sy) * 24)));
      bob -= drop;
      sv += drop * 0.6;
      sy = Math.max(1, Math.min(1.07, sy));
      if (sy < 1.03) sy = 1;
      if (drop > 2) {
        nu += 1;
        fu -= 1;
      }
      pose.sy = sy;
      pose.sx = 1 / Math.sqrt(sy);
      pose.shear = lean;
      pose.rot = rot;
      pose.turn = Math.abs(turn) < 0.16 ? 0.16 * (turn < 0 ? -1 : 1) : turn;
      f.begin(pose);
      const T = trail, w = time * 9, near = (r) => Math.max(0, r) * 0.16;
      if (!suit?.cape) f.sprite(CLOTH, -T * 3, bob + drop + T * 3, -T * 0.9, -9, 8, (u, v) => [sin(w - v * 0.5) * 0.8, 0]);
      if (suit?.cape) f.sprite(suit.cape, -T * 2, bob + T * 2, -T * 0.75, -3, 13, (u, v) => [sin(w * 0.9 - v * 0.45) * near(13 - v) * 0.9, 0]);
      f.sprite(PONY, hu, bob + hv, -T * 0.95, -6, 30, (u, v) => {
        const r = near(30 - v);
        return [sin(w * 0.8 + v * 0.3) * r * (0.5 + T), sin(w * 0.6 + u * 0.4) * r * 0.3];
      });
      f.sprite(boot2, fu - 7.5, fv);
      f.sprite(boot2, nu, nv);
      if (!suit) f.sprite(PAULDRON_F, 0, bob);
      f.sprite(BODY3, 0, bob);
      if (suit) f.sprite(suit.plate, 0, bob);
      const up = Math.max(0, sin(arm)), L = 4.5 + up * 9, au = 6 + cos(arm) * L + up * 4, av = 12 + bob + sin(arm) * L, swing2 = arm > 0.2 || Math.abs(arm) < 0.6;
      if (!swing2) {
        blade(au, av, bl);
        if (!suit) f.sprite(PAULDRON, 0, bob);
        f.dot(au, av, 1.6, HC.w);
      }
      f.sprite(HEAD3, hu, bob + hv);
      if (hat) f.sprite(hat, hu, bob + hv);
      if (!hat || gear.helm.tier < 2) f.sprite(ribbon, hu, bob + hv);
      if (swing2) {
        if (!suit) f.sprite(PAULDRON, 1, bob);
        blade(au + 1.5, av, bl);
        f.dot(au + 1.5, av, 1.7, HC.w);
      }
      f.sprite(SHIELD, su, bob + sv, sa, -8, 8);
    }
    return { fig: f, build };
  }

  // src/actors.js
  var TAU27 = Math.PI * 2;
  var mix2 = (a, b, k) => a + (b - a) * k;
  var out2 = (k) => 1 - (1 - k) ** 3;
  var sin2 = Math.sin;
  var cos2 = Math.cos;
  var R42 = (...a) => rampFrom(a, a.length);
  var C = {
    slime: R42(3116920, 6079628, 10021028, 15138770),
    fur: R42(11569812, 14730432, 16313574, 16777215),
    pink: R42(13134464, 16032940, 16766672),
    gob: R42(5012540, 8171600, 11589740, 14873764),
    rag: R42(7095862, 10251340, 13147244),
    web: R42(5257336, 8150188, 11308248, 14469368),
    bat: R42(4996228, 7626932, 10784988, 14208250),
    bone: R42(10259608, 13616320, 15920352, 16777215),
    hound: R42(6038584, 9190472, 12607576, 15506556),
    magma: R42(4996172, 7890032, 11048088, 13944e3),
    ice: R42(6067416, 9750768, 13167866, 16777215),
    yeti: R42(9217228, 12374248, 15134968, 16777215),
    dark: R42(3156556, 5261434, 8156328, 11841748),
    wyv: R42(2912364, 5022852, 8966300, 13693112),
    wing: R42(8663116, 12604516, 15502468),
    demon: R42(4861786, 8012683, 10117796, 13600733),
    eye: [16774848],
    glow: [16756800]
  };
  var MON_RAMPS = { slime: [R42(5990567, 8294888, 12109821, 16711422)], rabbit: [R42(9267376, 12488661, 14534637, 16709884)], goblin: [R42(5070162, 7439461, 9874295, 12899992), R42(5389652, 8937056, 11041908)], spider: [R42(4272726, 6244977, 8414603, 11836608), R42(12738160, 15954037, 16550768)], bat: [R42(4535907, 6310015, 8673409, 12095672), R42(12738160, 14904959, 16217723)], skeleton: [R42(9534868, 11706543, 14929615, 16575722), C.rag], hound: [R42(6179439, 12738160, 15558252, 16754009)], golem: [R42(5587556, 12411975, 16619341, 16701778)], wisp: [R42(7773691, 10664188, 13490173, 16777215)], yeti: [R42(7173314, 11646191, 13224695, 16777215), C.ice], knight: [C.dark, C.wing], wyvern: [C.wyv, C.wing], demon: [C.demon, C.wing] };
  var flat = (ramp, base, o = {}) => ({ ramp, flat: true, base, ...o });
  var EYES = { ink: flat([INK], 0, { outline: false }), eye: flat(C.eye, 0, { outline: false }), glow: flat(C.glow, 0, { outline: false }), red: flat(BLOOD, 3, { outline: false }), blush: flat(C.pink, 1, { outline: false }) };
  var bright = (parts) => Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, p.flat || p.base !== void 0 || p.ramp.length !== 4 ? p : { ...p, base: 2 }]));
  var make = (size, parts, root) => createFigure({ size, root, outline: INK, light: [-0.6, -0.8], parts: bright(parts) });
  var bars = (f, P, u, v, gap = 7, h = 4, p = P.ink) => {
    f.poly([[u - 1, v], [u + 1, v], [u + 1, v + h], [u - 1, v + h]], p);
    f.poly([[u + gap - 1, v], [u + gap + 1, v], [u + gap + 1, v + h], [u + gap - 1, v + h]], p);
  };
  function chibi(f, P, t, o, w, h, body, head, weapon, tilt = 0.9) {
    const c = t * 8, step3 = sin2(c) * 2.6 * o.walk, bob = Math.abs(cos2(c)) * 1.2 * o.walk, sh = h + 3 + bob;
    const A2 = o.wind ? 2.1 : o.lunge ? mix2(2.1, -0.6, out2(o.lunge)) : -0.8 + sin2(t * 3) * 0.12, L = w * 0.55 + 2 + Math.max(0, sin2(A2)) * 6;
    f.capsule(-w * 0.9, sh - 2, -w * 1.15 - cos2(c) * o.walk, sh - 6, 2.2, 2.4, P.far);
    f.ellipse(-w * 0.45 - step3, 2 + Math.max(0, -cos2(c)) * 1.6 * o.walk, 3.4, 2.4, P.far);
    f.ellipse(w * 0.5 + step3, 2 + Math.max(0, cos2(c)) * 1.6 * o.walk, 3.6, 2.5, P.near);
    body(sh, bob);
    head(sh, bob);
    const hx = w * 0.75 + cos2(A2) * L, hy = sh - 3 + sin2(A2) * L;
    weapon?.(hx, hy, A2 + tilt);
    f.capsule(w * 0.75, sh - 3, hx, hy, 2.2, 2.7, P.near);
  }
  var DEF = {
    knight() {
      const f = make([108, 84], { cape: { ramp: C.wing }, far: { ramp: C.dark, dim: 1 }, body: { ramp: C.dark }, gold: flat(GOLD, 3, { outline: false }), near: { ramp: C.dark }, plume: { ramp: C.wing }, horn: { ramp: C.dark, dim: 1 }, head: { ramp: C.dark }, slit: flat([INK], 0, { outline: false }), blade: { ramp: C.dark, base: 2 }, edge: flat(BLOOD, 3, { outline: false }), ...EYES }), P = f.part;
      return { f, r: 16, draw(t, o) {
        const w = sin2(t * 3) * 2;
        f.poly([[4, 17], [-9, 17], [-17 + w, 2], [-4, 3]], P.cape);
        chibi(f, P, t, o, 8, 11, (sh) => {
          f.poly([[-8, sh + 1], [10, sh + 1], [8, 4], [-7, 4]], P.body);
          f.line(-6, 8, 8, 8, P.gold);
          f.ellipse(-8, sh, 4.4, 3.8, P.body);
        }, (sh) => {
          f.capsule(-2, sh + 19, -14, sh + 20 + w, 3.4, 1.4, P.plume);
          f.capsule(-9, sh + 14, -15, sh + 19, 2.4, 1, P.horn);
          f.poly([[-10, sh + 3], [-12, sh + 13], [-5, sh + 20], [8, sh + 20], [14, sh + 13], [13, sh + 4], [8, sh], [-6, sh]], P.head);
          f.poly([[-1, sh + 6], [13, sh + 6], [13, sh + 11], [-1, sh + 11]], P.slit);
          bars(f, P, 4, sh + 7, 6, 3, P.red);
          f.line(6, sh + 13, 6, sh + 18, P.gold);
        }, (x, y, a) => {
          const c = cos2(a), s = sin2(a);
          f.capsule(x - c * 3, y - s * 3, x + c * 21, y + s * 21, 3, 2.2, P.blade);
          f.line(x + c * 6, y + s * 6, x + c * 20, y + s * 20, P.edge);
          f.capsule(x + c * 4 - s * 5, y + s * 4 + c * 5, x + c * 4 + s * 5, y + s * 4 - c * 5, 1.3, 1.3, P.blade);
        }, 0.7);
      } };
    },
    wyvern() {
      const f = make([116, 92], { wf: { ramp: C.wing, dim: 1 }, tail: { ramp: C.wyv }, far: { ramp: C.wyv, dim: 1 }, body: { ramp: C.wyv }, belly: flat(GOLD, 4, { outline: false }), near: { ramp: C.wyv }, horn: { ramp: C.bone, dim: 1 }, head: { ramp: C.wyv }, wn: { ramp: C.wing }, fang: flat(C.bone, 3), ...EYES }), P = f.part;
      return { f, r: 19, fly: 9, draw(t, o) {
        const b = sin2(t * 7) * 12, w = (p, d) => f.poly([[-4, 20], [-12 + d, 34 + b * 0.6], [-32 + d, 35 + b], [-28 + d, 26 + b * 0.7], [-21 + d, 25 + b * 0.5], [-18 + d, 17 + b * 0.3], [-9, 13]], p);
        w(P.wf, 9);
        for (let i = 0; i < 4; i++) f.capsule(-8 - i * 5, 10 - i + sin2(t * 4 - i * 0.7) * i, -13 - i * 5, 9 - i + sin2(t * 4 - (i + 1) * 0.7) * (i + 1), 4.2 - i * 0.8, 3.4 - i * 0.8, P.tail);
        f.ellipse(-5, 3 + sin2(t * 4), 3, 3.4, P.far);
        const n = o.wind ? -3 : o.lunge ? 6 * out2(o.lunge) : 0;
        f.capsule(1, 14, 5 + n * 0.8, 26, 6, 5.4, P.body);
        f.ellipse(-1, 12, 10.5, 9, P.body);
        f.ellipse(4, 11, 4.4, 5.4, P.belly);
        f.ellipse(4, 3 + sin2(t * 4 + 1), 3.2, 3.6, P.near);
        f.capsule(2 + n, 36, -4 + n, 43, 2.4, 1, P.horn);
        f.capsule(11 + n, 37, 12 + n, 44, 2.2, 1, P.horn);
        f.ellipse(6 + n, 28, 11.5, 9.6, P.head);
        f.ellipse(14 + n, 24, 7, 5, P.head);
        const j = o.wind || o.lunge ? 1.5 : 0;
        f.capsule(12 + n, 19, 12 + n, 18 - j, 0.9, 0.7, P.fang);
        f.capsule(18 + n, 19, 18 + n, 18 - j, 0.9, 0.7, P.fang);
        bars(f, P, 6 + n, 26, 7, 5);
        f.line(19 + n, 26, 19 + n, 26, P.ink);
        w(P.wn, -1);
      } };
    }
  };
  function createDemon() {
    let s = (
      /** @type {any} */
      null
    );
    const CX2 = 33, H2 = DEMON.rows.length, w = DEMON.rows[0].length, fw = DEMON_FLAME.rows[0].length;
    const draw2 = (b, x, y) => {
      const { t, f, sq } = s, flip = f.face > 0, dir = flip ? 1 : -1, X = x - (flip ? w - 1 - CX2 : CX2), Y = y - H2 + 1;
      if (s.portrait) {
        stamp(b, DEMON, X, Y, { flip, keep: (i, j) => j < 36 && i > 7 && i < 58 && !(i < 15 && j > 18) });
        return;
      }
      const wind = f.act === "wind" ? out2(Math.min(1, f.t / 0.3)) : 0, lunge = f.act === "lunge" ? out2(Math.min(1, f.t / 0.2)) : 0, lean = (lunge * 8 - wind * 4) * dir;
      const breath = Math.max(0, Math.min(3, Math.round(0.5 + sin2(t * 2.4) * 0.5 + Math.max(0, -sq) * 8 + wind * 1.5))), dx = (j) => Math.round(lean * (1 - j / H2) ** 1.3);
      const wing = (i, j) => {
        const d = i < 17 && j > 41 ? 17 - i : i > 53 && j > 33 ? i - 53 : 0;
        return Math.round(sin2(t * 3.2 - d * 0.22) * d * 0.13 - wind * d * 0.25 + lunge * d * 0.15);
      };
      const keep2 = f.act === "die" ? (i, j) => noise3(i, j) > f.gone * 1.1 : void 0, part2 = (a, c, v) => stamp(b, { pal: DEMON.pal, rows: DEMON.rows.slice(a, c) }, X, Y + a + v, { flip, dx: (j) => dx(j + a), dy: (i, j) => wing(i, j + a), keep: keep2 && ((i, j) => keep2(i, j + a)) });
      part2(46, H2, 0);
      part2(0, 47, breath);
      if (f.act === "die") return;
      const k = 1 + wind * 0.55, fly = lunge * 34, W3 = Math.round(fw * k), fx = x + dir * (CX2 - 7 + fly) - (W3 >> 1) + dx(28), fy = Y + 36 - Math.round(DEMON_FLAME.rows.length * k) + breath + Math.round(sin2(t * 3) * 1.4) + Math.round(lunge * 14);
      if (lunge < 0.96) stamp(b, DEMON_FLAME, fx, fy, { flip, k: k > 1.04 ? k : 1, dx: (j) => Math.round(sin2(t * 10 + j * 0.6) * (1 - j / 17) * 1.6) });
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.55 + i / 5) % 1, q = i * 2.4;
        b.rect(Math.round(x + dir * (CX2 - 6 + sin2(q + t) * 9)), Math.round(Y + 38 - u * 34), u < 0.5 ? 2 : 1, u < 0.7 ? 2 : 1, u < 0.5 ? 9454240 : 8012683);
      }
    };
    return { fig: { draw: draw2 }, r: 30, fly: 3, hop: 0, aura: true, build(f, t, sq) {
      s = { f, t: t + f.seed, sq, portrait: f.portrait };
    }, lift: (f, t) => 2 + Math.round(sin2((t + f.seed) * 2) * 1.5) };
  }
  var noise3 = (i, j) => {
    const v = sin2(i * 12.99 + j * 78.23) * 43758.5;
    return v - Math.floor(v);
  };
  var step = (s, p) => s.walk && sin2(s.t * 9 + p) > 0.2 ? -1 : 0;
  var swing = (s) => Math.round(-s.wind * 4 + (s.lunge || s.wind ? 0 : sin2(s.t * 3) * 0.5 - 0.5));
  var ACT = {
    slime: { r: 11, hop: 1, cut: 0, jelly: [10, 14], move: (i, j, s) => i > 12 && j < 4 ? Math.round(sin2(s.t * 4) * 1.4) : 0 },
    rabbit: { r: 11, hop: 1.6, cut: 20, sway: (j, s) => j < 7 ? sin2(s.t * 4) * (7 - j) * 0.17 : 0, move: () => 0 },
    goblin: { r: 11, cut: 17, move: (i, j, s) => j > 17 ? step(s, i < 14 ? 0 : Math.PI) : i < 7 && j < 18 ? swing(s) : 0 },
    spider: { r: 12, cut: 9, move: (i, j, s) => j > 9 && (i < 4 || i > 19) ? step(s, i < 4 ? 0 : 2) : j > 13 && i > 13 ? step(s, 3.6) : 0 },
    bat: { r: 11, fly: 16, cut: 0, stiff: 1, move: (i, j, s) => {
      const d = i < 8 ? 8 - i : i > 17 ? i - 17 : 0;
      return Math.round((sin2(s.t * 14) * 0.55 - s.wind * 0.5) * d);
    } },
    skeleton: { r: 11, cut: 18, move: (i, j, s) => j > 19 ? step(s, i < 11 ? 0 : Math.PI) : i < 5 && j > 8 ? Math.max(-2, swing(s)) : 0 },
    hound: { r: 12, cut: 13, move: (i, j, s) => j > 15 ? step(s, i < 9 ? 0 : i < 15 ? Math.PI : i < 19 ? 0.8 : Math.PI + 0.8) : i > 17 && j < 9 ? Math.round(sin2(s.t * 6) * (i - 17) * 0.2) : 0 },
    golem: { r: 14, cut: 19, slow: 0.6, move: (i, j, s) => j > 18 ? step(s, i < 13 ? 0 : Math.PI) : 0 },
    wisp: { r: 10, fly: 5, cut: 0, sway: (j, s) => j > 19 ? sin2(s.t * 4 - j * 0.5) * (j - 19) * 0.22 : 0, move: (i, j, s) => i < 5 && j > 2 && j < 7 || i > 12 && j < 8 || j > 19 && (i < 5 || i > 11) ? Math.round(sin2(s.t * 3 + i * 0.1 + (j > 12 ? 2 : 0) + (i > 8 ? 1 : 0)) * 1.5 - s.wind * 2) : 0 },
    yeti: { r: 14, cut: 22, slow: 0.7, move: (i, j, s) => j > 23 ? step(s, i < 14 ? 0 : Math.PI) : 0 }
  };
  function createMob(id) {
    const art = MOBS[id], A2 = ACT[id], H2 = art.rows.length, w = art.rows[0].length, s = { t: 0, walk: 0, wind: 0, lunge: 0 };
    let f = (
      /** @type {any} */
      null
    ), sq = 0;
    const draw2 = (b, x, y) => {
      const flip = f.face > 0, dir = flip ? 1 : -1, X = x - (w >> 1), Y = y - H2 + 1;
      if (f.portrait) {
        stamp(b, art, X, Y, { flip });
        return;
      }
      let rows = art.rows, at = rows.map((_, j) => j);
      if (A2.jelly) {
        const n = Math.max(-2, Math.min(2, Math.round((s.walk ? sin2(s.t * 7) * 1.3 : 0) + sq * 6 - s.wind * 2 + s.lunge)));
        if (n) at = at.flatMap((j) => A2.jelly.slice(0, Math.abs(n)).includes(j) ? n > 0 ? [j, j] : [] : [j]);
        rows = at.map((j) => art.rows[j]);
      }
      const T = y - rows.length + 1, lean = (s.lunge * 6 - s.wind * 3) * dir, dx = (j) => Math.round(lean * (A2.stiff ? 0.6 : 1 - j / H2) + (A2.sway ? A2.sway(j, s) : 0)), v = A2.cut ? (sin2(s.t * (s.walk ? 9 : 4)) > 0.3 ? 1 : 0) + Math.round(s.wind + Math.max(0, -sq) * 5) : 0;
      const keep2 = f.act === "die" ? (i, j) => noise3(i, j) > f.gone * 1.1 : void 0, part2 = (a, c, d) => stamp(b, { pal: art.pal, rows: rows.slice(a, c) }, X, T + a + d, { flip, dx: (j) => dx(at[j + a]), dy: (i, j) => A2.move(i, at[j + a], s), keep: keep2 && ((i, j) => keep2(i, j + a)) });
      if (A2.cut) {
        part2(A2.cut, H2, 0);
        part2(0, A2.cut, Math.min(2, v));
      } else part2(0, rows.length, 0);
    };
    return {
      fig: { draw: draw2 },
      r: A2.r,
      fly: A2.fly ?? 0,
      hop: A2.hop ?? 0,
      build(g, t, q) {
        f = g;
        sq = q;
        s.t = (t + g.seed) * (A2.slow ?? 1);
        s.walk = g.act === "idle" || g.act === "enter" ? 1 : 0;
        s.wind = g.act === "wind" ? out2(Math.min(1, g.t / 0.3)) : 0;
        s.lunge = g.act === "lunge" ? out2(Math.min(1, g.t / 0.16)) : 0;
      },
      lift: (g, t) => (A2.fly ? A2.fly + sin2((t + g.seed) * 4) * 2.5 : 0) + (A2.hop && (g.act === "idle" || g.act === "enter") ? Math.max(0, sin2((t + g.seed) * 7 - 0.7)) * 7 * A2.hop : 0)
    };
  }
  var tints = /* @__PURE__ */ new Map();
  function tint(c, hue) {
    const key = c * 400 + hue;
    let v = tints.get(key);
    if (v !== void 0) return v;
    const r = c >> 16, g = c >> 8 & 255, b = c & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510, s0 = mx === mn ? 0 : (mx - mn) / (255 * (1 - Math.abs(2 * l - 1)) || 1);
    if (l < 0.17 || l > 0.96) v = c;
    else {
      const s = Math.min(1, Math.max(0.42, s0 * 1.25)), a = s * Math.min(l, 1 - l), f = (n) => {
        const k = (n + hue / 30) % 12;
        return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
      };
      v = f(0) << 16 | f(8) << 8 | f(4);
    }
    tints.set(key, v);
    return v;
  }
  var baseColors = (id) => MOBS[id] ? Object.values(MOBS[id].pal) : MON_RAMPS[id].flat();
  var guardColors = (m) => m ? baseColors(m.base).map((c) => tint(c, m.hue)) : [];
  var CROWN = ["k...k...k", "yk.kyk.ky", "kykyyykyk", "kyyyryyyk", "koooooook", ".kkkkkkk."];
  var CP = { k: INK, y: GOLD[3] ?? GOLD[2], o: GOLD[1], r: 16737412 };
  function createGuard(m) {
    const M = createMonster(m.base), src = M.fig, [ox, oy] = { slime: [-4, 4], wyvern: [0, 7] }[m.base] ?? [0, 0];
    let face = -1;
    const fig = { draw(b, x, y) {
      let top = 1e9, sum = 0, n = 0;
      const all = (
        /** @type {number[][]} */
        []
      );
      src.draw({ rect: (X, Y, w, h, c) => {
        all.push([X, Y, w, h, tint(c, m.hue)]);
        if (Y < top) top = Y;
      } }, x, y);
      for (const [X, Y, w, h, c] of all) {
        b.rect(X, Y, w, h, c);
        if (Y < top + 6) {
          sum += (X + w / 2) * w;
          n += w;
        }
      }
      if (!n) return;
      const cx = Math.round(sum / n - ox * face) - 4, cy = top - 4 + oy;
      CROWN.forEach((row, j) => {
        for (let i = 0; i < 9; i++) if (row[i] !== ".") b.rect(cx + i, cy + j, 1, 1, CP[row[i]]);
      });
    } };
    return { ...M, fig, build(f, t, sq) {
      face = f.face;
      M.build(f, t, sq);
    } };
  }
  function createMonster(id) {
    if (MON[id]?.base) return createGuard(MON[id]);
    if (id === "demon") return createDemon();
    if (MOBS[id]) return createMob(id);
    const d = DEF[id](), pose = { sy: 1, sx: 1, shear: 0, rot: 0, turn: -1 }, o = { walk: 0, wind: false, lunge: 0 };
    return {
      fig: d.f,
      r: d.r,
      fly: d.fly ?? 0,
      hop: d.hop ?? 0,
      build(f, t, sq) {
        o.walk = f.act === "idle" || f.act === "enter" ? 1 : 0;
        o.wind = f.act === "wind";
        o.lunge = f.act === "lunge" ? Math.min(1, f.t / 0.16) : 0;
        let sy = 1 + sq, shear = 0;
        if (o.wind) {
          const w = out2(Math.min(1, f.t / 0.3));
          sy *= 1 - 0.2 * w;
          shear = -0.2 * w;
        } else if (o.lunge) {
          shear = 0.32;
          sy *= 1.06;
        }
        if (d.hop && o.walk) {
          const h = sin2((t + f.seed) * 7);
          sy *= 1 + 0.13 * h;
        }
        const z = f.act === "die" ? 1 - f.gone * 0.75 : 1;
        pose.sy = sy * z;
        pose.sx = z / Math.sqrt(Math.max(0.3, sy));
        pose.shear = shear;
        pose.turn = f.face;
        pose.rot = f.act === "die" ? -f.gone * 1.2 : 0;
        d.f.begin(pose);
        d.draw(t + f.seed, o);
        d.f.finish();
      },
      /** 떠 있거나 뛰는 높이 */
      lift(f, t) {
        return (d.fly ? d.fly + sin2((t + f.seed) * 4) * 3 : 0) + (d.hop && (f.act === "idle" || f.act === "enter") ? Math.max(0, sin2((t + f.seed) * 7 - 0.7)) * 7 * d.hop : 0);
      }
    };
  }

  // src/battle.js
  var clamp4 = (v, a, b) => v < a ? a : v > b ? b : v;
  var HOME = 58;
  var CAMP = { left: 8, fire: 39, seat: 72, dummy: 176 };
  var COUNTER = 240 + 50;
  var SAFE = { dash: 1, blink: 1, rise: 1, slam: 1 };
  var DMG = 0.62;
  function createBattle(S4, on, rnd = Math.random) {
    const hero = { x: HOME, y: 0, face: 1, act: "run", k: 0, t: 0, hurt: 0, swing: 0, from: 0, dist: 0 };
    let foes = [];
    let queue = [];
    let state = "home", clock = 0, mon = MON[S4.hunt?.id ?? "slime"], mood = "rest", moodT = 3, cur = null, entered = false, smite = 0;
    let climb = (
      /** @type {any} */
      null
    ), over2 = 1;
    const rush = () => climb && over2 > 1 ? Math.min(4, Math.sqrt(over2)) : 1;
    const big = () => mon.side === "boss" || mon.side === "guard", alive = () => foes.filter((f) => f.hp > 0);
    function march() {
      state = "march";
      clock = 0;
      queue = [];
      cur = null;
      foes = [];
      hero.act = "run";
      hero.y = 0;
      hero.face = 1;
      entered = hero.x < HOME - 1;
    }
    function spawn() {
      const n = big() ? 1 : 3 + stats(S4).mob;
      foes = Array.from({ length: n }, (_, i) => {
        const hp = monHp(mon);
        return { id: i, x: 252 + i * 34, home: n === 1 ? 160 : (n > 3 ? 104 : 116) + i * (n > 3 ? 33 : 38), y: 0, vy: 0, vx: 0, face: -1, hp, max: hp, act: "enter", t: 0, cd: 0.8 + i * 0.45 + rnd() * 0.3, flash: 0, burn: 0, cold: 0, squash: 0, gone: 0, seed: rnd() * 10 };
      });
      state = "fight";
      clock = 0;
      if (climb) over2 = power(S4) / mon.need;
      on("wave", { mon });
    }
    function hit(f, mul, o = {}) {
      if (!f || f.hp <= 0) return;
      const st = stats(S4), crit = rnd() < 0.2 + st.crit, d = power(S4) * DMG * mul * (0.86 + rnd() * 0.28) * (crit ? 2 + st.critMul : 1) * (big() ? 1 + st.bane : 1) * (f.cold > 0 ? 1 + st.chill : 1);
      f.hp -= d;
      if (climb && over2 < 1) f.hp = Math.max(f.hp, f.max * 0.06);
      f.flash = 1;
      if (st.burn) f.burn += d * st.burn;
      if (st.chill) f.cold = 1.5;
      f.squash = o.up ? -1 : 1;
      const heavy = mon.side === "boss" ? 0.15 : mon.side === "guard" ? 0.3 : 1;
      f.vx += 0.72 * (o.push ?? 50) * hero.face * heavy;
      if (o.up && heavy === 1) f.vy = o.up;
      on("hit", { x: f.x, y: f.y, d, crit, foe: f, kind: o.kind ?? "slash", face: hero.face });
      if (f.hp > 0 && st.bolt && o.kind !== "bolt" && rnd() < st.bolt) {
        on("smite", { x: f.x });
        hit(f, 2.5, { push: 10, kind: "bolt" });
        return;
      }
      if (f.hp <= 0) kill(f);
      if (climb && over2 >= 3 && !o.all) {
        for (const g of alive()) if (g !== f) hit(g, mul, { ...o, all: 1 });
      }
    }
    function kill(f) {
      f.hp = 0;
      f.act = "die";
      f.t = 0;
      f.vy = Math.max(f.vy, 130);
      f.vx = hero.face * 86;
      S4.total++;
      if (climb) {
        on("kill", { x: f.x, y: f.y, mon, n: 0 });
        return;
      }
      S4.kills[mon.id] = (S4.kills[mon.id] ?? 0) + 1;
      const st = stats(S4), n = (rnd() < 0.6 ? 1 : 0) + st.loot + (rnd() < 0.15 + st.luck ? 1 : 0);
      if (S4.hunt) S4.hunt.got += n;
      on("kill", { x: f.x, y: f.y, mon, n });
      if (mon.side === "boss") {
        S4.won = true;
        on("won");
      }
    }
    function home() {
      state = "home";
      climb = null;
      clock = 0;
      queue = [];
      cur = null;
      foes = [];
      hero.y = 0;
      hero.act = "idle";
      hero.t = 0;
      mood = "rest";
      moodT = 5;
    }
    function practice(i, mul) {
      let done = false;
      return { name: `slash${i % 3}`, dur: 0.15, begin() {
        hero.face = 1;
        hero.swing++;
        on("swing", { x: hero.x, y: 0, i, face: 1 });
      }, tick(k) {
        if (!done && k > 0.3) {
          done = true;
          on("train", { x: CAMP.dummy, big: mul > 1 });
        }
      } };
    }
    function drill() {
      const r = rnd();
      queue.push(pause("idle", 0.5 + rnd() * 0.5));
      if (r < 0.35) queue.push(practice(0, 1), pause("idle", 0.25), practice(1, 1));
      else if (r < 0.75) queue.push(practice(0, 1), practice(1, 1), practice(2, 2));
      else {
        let down = false;
        queue.push(pause("crouch", 0.12), { name: "rise", dur: 0.24, begin() {
          hero.swing++;
          on("swing", { x: hero.x, y: 0, i: 3, face: 1 });
        }, tick(k) {
          hero.y = 30 * (1 - (1 - k) ** 2);
        } }, pause("hang", 0.08), { name: "slam", dur: 0.1, begin() {
        }, tick(k) {
          hero.y = 30 * (1 - k * k);
          if (!down && k > 0.85) {
            down = true;
            hero.y = 0;
            on("train", { x: CAMP.dummy, big: true });
          }
        } }, pause("land", 0.16, () => {
          hero.y = 0;
        }));
      }
    }
    function walk(x, v, dt) {
      const d = x - hero.x;
      if (Math.abs(d) <= v * dt) {
        hero.x = x;
        return true;
      }
      hero.face = d > 0 ? 1 : -1;
      hero.x += hero.face * v * dt;
      hero.dist += v * dt;
      hero.act = "run";
      return false;
    }
    function run(dt) {
      let left = dt;
      while (left > 0) {
        if (!cur) {
          cur = queue.shift() ?? null;
          if (cur?.lazy) cur = cur.lazy();
          if (!cur) {
            if (queue.length) continue;
            break;
          }
          cur.t = 0;
          hero.act = cur.name;
          hero.t = 0;
          cur.begin();
        }
        const step3 = Math.min(left, cur.dur - cur.t);
        cur.t += step3;
        left -= step3;
        hero.k = Math.min(1, cur.t / cur.dur);
        cur.tick(hero.k, step3);
        if (cur.t >= cur.dur - 1e-9 || step3 <= 0) cur = null;
        if (!cur && !queue.length) break;
      }
    }
    const goal2 = (f, side) => clamp4(f.x + side * 25, 22, 206);
    function dash(f, name = "dash", dur = 0.1, mul = 1.3) {
      const side = f.x >= hero.x ? 1 : -1;
      let done = false;
      return {
        name,
        dur,
        begin() {
          hero.from = hero.x;
          hero.to = goal2(f, side);
          hero.face = side;
          hero.swing++;
          on("dash", { x: hero.x, to: hero.to });
        },
        tick(k) {
          const e = 1 - (1 - k) ** 2;
          hero.x = hero.from + (hero.to - hero.from) * e;
          if (!done && k > 0.5) {
            done = true;
            hit(f, mul, { push: 70, kind: "dash" });
          }
        }
      };
    }
    const pause = (name, dur, begin) => ({ name, dur, begin: begin ?? (() => {
    }), tick() {
    } });
    function slash(f, i, mul = 1) {
      let done = false;
      return {
        name: `slash${i % 3}`,
        dur: 0.13,
        begin() {
          if (f.hp > 0) hero.face = f.x >= hero.x ? 1 : -1;
          hero.swing++;
          on("swing", { x: hero.x, y: hero.y, i, face: hero.face });
        },
        tick(k, dt) {
          hero.x = clamp4(hero.x + hero.face * 32 * dt, 22, 206);
          if (!done && k > 0.3) {
            done = true;
            hit(f, mul, { push: i === 2 ? 90 : 34 });
            if (stats(S4).wave) {
              on("wavecut", { x: hero.x, y: hero.y, face: hero.face });
              for (const g of alive()) if (g !== f) hit(g, mul * 0.6, { push: 16 });
            }
          }
        }
      };
    }
    function plan2() {
      const live = alive();
      if (!live.length) return;
      const f = live.reduce((a, b) => Math.abs(a.x - hero.x) < Math.abs(b.x - hero.x) ? a : b), far = Math.abs(f.x - hero.x) > 38;
      if (far) {
        queue.push(pause("crouch", 0.08), dash(f));
        return;
      }
      const r = rnd();
      if (r < 0.4) queue.push(slash(f, 0), slash(f, 1), slash(f, 2, 1.3), pause("rest", 0.12));
      else if (r < 0.6) {
        let up = false, down = false;
        queue.push(
          pause("crouch", 0.06),
          {
            name: "rise",
            dur: 0.22,
            begin() {
              hero.face = f.x >= hero.x ? 1 : -1;
              hero.swing++;
              on("swing", { x: hero.x, y: 0, i: 3, face: hero.face });
            },
            tick(k) {
              hero.y = 34 * (1 - (1 - k) ** 2);
              if (!up && k > 0.25) {
                up = true;
                hit(f, 1.1, { up: 165, push: 10 });
              }
            }
          },
          pause("hang", 0.07),
          { name: "slam", dur: 0.09, begin() {
          }, tick(k) {
            hero.y = 34 * (1 - k * k);
            if (!down && k > 0.85) {
              down = true;
              hero.y = 0;
              on("slam", { x: hero.x + hero.face * 12 });
              for (const g of alive()) if (Math.abs(g.x - hero.x) < 48) hit(g, 1.2, { up: 110, push: 60, kind: "slam" });
            }
          } },
          pause("land", 0.14, () => {
            hero.y = 0;
          })
        );
      } else if (r < 0.8) {
        queue.push(pause("crouch", 0.07));
        for (let i = 0; i < 4; i++) queue.push({ lazy: () => {
          const l = alive();
          return l.length ? dash(l[Math.floor(rnd() * l.length)], "blink", 0.065, 0.95) : null;
        } });
        queue.push(pause("rest", 0.12));
      } else {
        let n = 0;
        queue.push({
          name: "spin",
          dur: 0.34,
          begin() {
            hero.swing++;
            on("swing", { x: hero.x, y: 0, i: 4, face: hero.face });
          },
          tick(k) {
            if (k * 3 > n) {
              n++;
              for (const g of alive()) if (Math.abs(g.x - hero.x) < 44) hit(g, 0.85, { push: 24 });
            }
          }
        }, pause("rest", 0.1));
      }
    }
    function strike(f) {
      if (state !== "fight") return;
      if (SAFE[hero.act]) {
        on("dodge", { x: hero.x, y: hero.y });
        return;
      }
      hero.hurt = 1;
      hero.x = clamp4(hero.x + f.face * 4, 18, 222);
      on("hurt", { x: hero.x, y: hero.y });
    }
    if (S4.hunt) {
      hero.x = -24;
      march();
      entered = true;
    } else {
      home();
      hero.x = CAMP.seat;
    }
    const B2 = {
      hero,
      get foes() {
        return foes;
      },
      get state() {
        return state;
      },
      get mon() {
        return mon;
      },
      /** 탑을 오르는 중 */
      get climb() {
        return climb;
      },
      /** 지금 싸우는 곳: 지역 1~7, 탑은 11~16 */
      get place() {
        return mon.region + (climb ? 10 : 0);
      },
      get clock() {
        return clock;
      },
      get mood() {
        return mood;
      },
      get away() {
        return state === "march" || state === "fight" || state === "clear" || state === "wall" || state === "back";
      },
      /** 새 부탁을 바로 들을 수 있는지 */
      get free() {
        return state === "home" && hero.act !== "pose" && !S4.gift;
      },
      /** 야영지가 보이는지 */
      /** 대장간에 다녀오는 중 */
      get errand() {
        return state === "fetch" || state === "take" || state === "stroll";
      },
      get camp() {
        return state === "home" || state === "fetch" || state === "take" || state === "stroll" || state === "answer" || state === "leave" || state === "return" || state === "wait" && !!S4.hunt && S4.hunt.got < S4.hunt.want;
      },
      /** S.hunt를 정한 뒤 부르면 대답하고 떠납니다 */
      go() {
        if (state !== "home") return;
        mon = MON[S4.hunt.id];
        state = "answer";
        clock = 0;
        queue = [];
        cur = null;
        hero.y = 0;
        hero.act = "pose";
        hero.t = 0;
        hero.face = 1;
      },
      /** 탑으로. 막힐 때까지, 또는 다른 부탁이 올 때까지 오릅니다 */
      climbUp() {
        if (state !== "home" || S4.tower >= TOWER_TOP) return;
        climb = { from: S4.tower };
        mon = floorMon(S4.tower + 1);
        over2 = 1;
        state = "answer";
        clock = 0;
        queue = [];
        cur = null;
        hero.y = 0;
        hero.act = "pose";
        hero.t = 0;
        hero.face = 1;
      },
      /** 지금 층만 끝내고 내려옵니다 */
      comeDown() {
        if (climb) climb.stop = true;
      },
      /** 화면이 새 장소로 바뀐 뒤: 사냥터에 들어서거나 야영지로 돌아옵니다 */
      arrive(home2) {
        if (home2) {
          state = "return";
          hero.x = -24;
          hero.face = 1;
        } else {
          hero.x = -24;
          march();
          entered = true;
        }
        clock = 0;
        foes = [];
      },
      tick(dt) {
        const fast2 = (1 + stats(S4).tempo) * rush();
        clock += dt;
        hero.t += dt * fast2;
        hero.hurt = Math.max(0, hero.hurt - dt * 6);
        for (const f of foes) {
          f.t += dt;
          f.flash = Math.max(0, f.flash - dt * 13);
          f.x += f.vx * dt;
          f.vx *= Math.exp(-7 * dt);
          if (f.y > 0 || f.vy > 0) {
            f.y += f.vy * dt;
            f.vy -= 720 * dt;
            if (f.y <= 0) {
              f.y = 0;
              f.vy = 0;
              f.squash = 1;
            }
          }
          if (f.act !== "enter") {
            f.x += (f.x > 158 ? 158 - f.x : f.x < 64 ? 64 - f.x : 0) * 4 * dt;
            if (f.hp > 0) {
              for (const g of foes) if (g !== f && g.hp > 0 && Math.abs(g.x - f.x) < 31) f.x += (f.x > g.x || f.x === g.x && f.id > g.id ? 1 : -1) * 95 * dt;
            }
            f.x = clamp4(f.x, 24, 216);
          }
          if (f.act === "die") {
            f.gone = Math.min(1, f.t / 0.42);
            continue;
          }
          if (f.act === "enter") {
            f.x += (f.home - f.x) * (1 - Math.exp(-7 * dt));
            if (Math.abs(f.x - f.home) < 3) {
              f.act = "idle";
              f.t = 0;
            }
            continue;
          }
          if (f.cold > 0) f.cold -= dt;
          if (f.burn > 0) {
            const b = Math.min(f.burn, Math.max(f.burn * 2.2, f.max * 2e-3) * dt);
            f.burn -= b;
            f.hp -= b;
            if (climb && over2 < 1) f.hp = Math.max(f.hp, f.max * 0.06);
            if (b > 0 && rnd() < dt * 14) on("burn", { x: f.x, y: f.y });
            if (f.hp <= 0) {
              kill(f);
              continue;
            }
          }
          if (state !== "fight") {
            f.act = "idle";
            continue;
          }
          const d = hero.x - f.x, reach2 = mon.side === "boss" ? 52 : mon.side === "guard" ? 38 : 32, slow = f.cold > 0 ? 0.5 : 1;
          if (f.act === "idle") {
            f.face = d < 0 ? -1 : 1;
            f.cd -= dt * slow;
            if (Math.abs(d) > reach2 && f.y === 0) f.x += f.face * (big() ? 28 : 24) * slow * dt;
            if (f.cd <= 0 && f.y === 0 && Math.abs(d) < reach2 + 28) {
              f.act = "wind";
              f.t = 0;
            }
          } else if (f.act === "wind" && f.t > 0.36) {
            f.act = "lunge";
            f.t = 0;
            f.did = false;
          } else if (f.act === "lunge") {
            if (!f.did && f.t > 0.07) {
              f.did = true;
              if (Math.abs(d) < reach2 + 32) strike(f);
              on("lunge", { x: f.x, face: f.face, mon });
            }
            if (f.t > 0.26) {
              f.act = "idle";
              f.t = 0;
              f.cd = (mon.side === "boss" ? 1.25 : 1.35) + rnd() * 0.5;
            }
          }
        }
        const v = 180 * dt * fast2 * (1 + stats(S4).travel);
        if (state === "home" && S4.gift && !cur && !queue.length && hero.act !== "pose") {
          state = "fetch";
          clock = 0;
          hero.y = 0;
          on("fetch");
        }
        if (state === "fetch") {
          if (walk(COUNTER, v * 0.75 / dt, dt)) {
            state = "take";
            clock = 0;
            hero.act = "idle";
            hero.t = 0;
            hero.face = 1;
            on("take", { x: hero.x });
          }
        } else if (state === "take") {
          if (clock > 0.75 && hero.act !== "pose") {
            hero.act = "pose";
            hero.t = 0;
            const gift = S4.gift;
            on("wear", { x: hero.x, gift, dice: takeGift(S4) });
          }
          if (clock > 1.5) {
            state = "stroll";
            clock = 0;
          }
        } else if (state === "stroll") {
          if (walk(CAMP.seat + 30, v * 0.75 / dt, dt)) home();
        } else if (state === "home") {
          if ((moodT -= dt) <= 0 && !cur && !queue.length) {
            mood = mood === "rest" ? "train" : "rest";
            moodT = mood === "rest" ? 7 + rnd() * 4 : 13 + rnd() * 5;
          }
          if (mood === "train") {
            if (cur || queue.length || walk(CAMP.dummy - 27, 62, dt)) {
              hero.face = 1;
              if (!cur && !queue.length) drill();
              run(dt);
            }
          } else if (cur || queue.length) run(dt);
          else if (walk(CAMP.seat, 62, dt)) {
            hero.act = "sit";
            hero.face = -1;
          }
        } else if (state === "answer") {
          if (clock > 1) {
            state = "leave";
            hero.act = "run";
          }
        } else if (state === "leave" || state === "back") {
          const out4 = state === "leave";
          hero.face = -1;
          hero.act = "run";
          hero.dist += v;
          hero.x += hero.face * v;
          if (hero.x < -24) {
            state = "wait";
            on("travel", { home: !out4 });
          }
        } else if (state === "return") {
          hero.act = "run";
          hero.face = 1;
          hero.dist += v;
          hero.x += v;
          if (hero.x >= 100) {
            const h = S4.hunt, up = climb;
            S4.hunt = null;
            if (h) {
              S4.parts[h.id] = (S4.parts[h.id] ?? 0) + h.got;
            }
            home();
            hero.act = "pose";
            queue.push(pause("pose", 0.9));
            on("deliver", { x: hero.x, hunt: h, climb: up });
          }
        } else if (state === "march") {
          hero.dist += v;
          hero.act = "run";
          hero.face = 1;
          hero.x += v;
          if (!entered && hero.x > 262) {
            entered = true;
            hero.x = -24;
            on("enter");
          } else if (entered && hero.x >= HOME) {
            hero.x = HOME;
            spawn();
          }
        } else if (state === "fight") {
          const sm = stats(S4).smite;
          if (sm && (smite += dt) >= (sm > 1 ? 3 : 8)) {
            const l = alive().filter((f) => f.act !== "enter");
            if (l.length) {
              smite = 0;
              for (const f of l) {
                on("smite", { x: f.x });
                hit(f, sm > 1 ? 7 : 3.5, { up: 120, push: 10, kind: "slam" });
              }
            }
          }
          let left = dt * fast2;
          while (left > 0) {
            const d = Math.min(left, 1 / 60);
            left -= d;
            if (!cur && !queue.length) plan2();
            run(d);
          }
          if (climb && over2 < 1 && clock > 5) {
            state = "wall";
            clock = 0;
            queue = [];
            cur = null;
            hero.y = 0;
            hero.act = "crouch";
            hero.t = 0;
            hero.hurt = 1;
            on("wall", { floor: mon.floor, from: climb.from, need: mon.need });
            return;
          }
          if (!alive().length) {
            if (climb) {
              const n = mon.floor, stone = floorStone(S4, n);
              S4.tower = n;
              S4.stone += stone;
              on("floor", { n, stone, x: hero.x, from: climb.from, boss: mon.side === "guard" });
            }
            state = "clear";
            clock = 0;
            hero.act = "pose";
            hero.t = 0;
            hero.y = 0;
            queue = [];
            cur = null;
            on("clear", { mon });
          }
        } else if (state === "wall") {
          if (clock > 1.5) {
            state = "back";
            clock = 0;
          }
        } else if (state === "clear" && climb) {
          if (clock > (mon.side === "guard" ? 1 : 0.5) / rush()) {
            if (S4.asks.length || climb.stop || S4.tower >= TOWER_TOP) {
              state = "back";
              clock = 0;
            } else {
              const was = mon.region;
              mon = floorMon(S4.tower + 1);
              if (mon.region !== was) {
                state = "wait";
                on("travel", { home: false });
              } else march();
            }
          }
        } else if (state === "clear") {
          if (clock > (mon.side === "boss" ? 3 : 0.55)) {
            if (S4.hunt && S4.hunt.got < S4.hunt.want) march();
            else {
              state = "back";
              clock = 0;
            }
          }
        }
      }
    };
    return B2;
  }

  // src/icons.js
  var A = {
    ore: ["....###....", "..##233##..", ".#2234432#.", "#122344322#", "#112#4##21#", "#11#343#21#", "#12#232#11#", "#122#2#111#", ".#1122111#.", "..#######.."],
    ingot: ["...........", "...#######.", "..#4444433#", ".#444443322", "#3333332211", "#222222211#", "#22222221#.", "#1111111#..", ".#######..."],
    stone: [".....#.....", "....#4#....", "...#443#...", "..#44332#..", ".#4433322#.", "#443332221#", ".#3322211#.", "..#32211#..", "...#211#...", "....#1#....", ".....#....."],
    dice: [".#########.", "#444444443#", "#4##444443#", "#4##444443#", "#444444443#", "#4444##443#", "#4444##443#", "#444444443#", "#444444443#", "#333333332#", ".#########."],
    faith: [".....4.....", ".....4.....", "..#..4..#..", "...4343....", "....333....", "44433333444", "....333....", "...4343....", "..#..4..#..", ".....4.....", ".....4....."],
    orb: ["...#####...", "..#44433#..", ".#4443332#.", "#444333322#", "#443333222#", "#433332221#", "#333322211#", ".#3222111#.", "..#22111#..", "...#####..."],
    pillar: ["..#444#....", "..#444#....", "..#444#....", "..#444#....", "..#444#....", "..#444#....", ".##444##...", "#2#444#2#..", "#33444332#.", ".#2333322#.", "..#######.."],
    meteor: [".......##.#", ".....##11#.", "...##112#..", "..#22221##.", ".#333322#1#", "#3444332##.", "#4##4432#..", "#4#3#432#..", "#44##43#...", ".#4443#....", "..####....."],
    pick: ["..#####....", ".#44433##..", "..###3332#.", ".....#322#.", "....#1#332#", "...#1#.#32#", "..#1#..#32#", ".#1#....#2#", "#1#.....#2#", "#1#......#.", ".#........."],
    hammer: [".########..", "#44333222#.", "#43333221#.", "#43332221#.", ".###22###..", "...#22#....", "...#22#....", "...#22#....", "...#21#....", "....##....."],
    eye: ["...........", "...#####...", ".##44433##.", "#443###332#", "#43##4##32#", "#43#####32#", ".##3###22#.", "...#####..."],
    flame: [".....#.....", "....#3#....", "...#33#.#..", "..#334##3#.", ".#3344#33#.", ".#3444433#.", "#23444432#.", "#2344432#..", ".#22332#...", "..#####...."],
    hourglass: ["#########..", "#4333332#..", ".#44432#...", "..#443#....", "...#4#.....", "..#.4.#....", ".#..4..#...", "#..444..#..", "#4443332#..", "#########.."],
    twin: [".......##..", "......#4#.#", ".....#43##4", "....#43##43", "...#43##43#", "..#43##43#.", ".#43##43#..", "#43##43#...", "##.#43#....", "...##......"],
    narrow: ["#.........#", "4#.......#4", "4#.#...#.#4", "4##4#.#4##4", "4#444#444#4", "4##4#.#4##4", "4#.#...#.#4", "4#.......#4", "#.........#"],
    burst: [".....#.....", ".#..#4#..#.", ".4#.#4#.#4.", "..44#4#44..", "..#44444#..", "#444444444#", "..#44444#..", "..44#4#44..", ".4#.#4#.#4.", ".#..#4#..#.", ".....#....."],
    nugget: ["...........", "....####...", "..##4443#..", ".#4444332#.", "#444333322#", "#433443221#", "#33443221#.", ".#2222211#.", "..#######.."],
    bolt: [".....####..", "....#443#..", "...#443#...", "..#443#....", ".#44433##..", "#4444333#..", ".###433#...", "...#43#....", "..#43#.....", "..##......."],
    furnace: ["...####....", "...#32#....", ".########..", "#44333222#.", "#43333221#.", "#3######1#.", "#3#4444#1#.", "#3#4444#1#.", "#22222211#.", "##########."],
    bellows: [".###.......", "#444##.....", "#33344##...", "#2#2#344##.", "#2#2#2#3344", "#2#2#2#2##.", "#33344##...", "#222##.....", ".###......."],
    mold: ["..####.....", ".#4444#....", ".#444#.....", "..##4#.....", "....4......", "....4......", "#..444..##.", "#3#444#32#.", ".#33322#...", "..#####...."],
    cart: ["..#.#.#....", ".#4#4#4##..", "#443443432#", "###########", "#33332222#.", ".#333222#..", ".########..", ".#4#..#4#..", "..#....#..."],
    target: ["...#####...", ".##44444##.", ".#4#####4#.", "#4#.....#4#", "#4#.#4#.#4#", "#4#.....#4#", ".#4#####4#.", ".##44444##.", "...#####..."],
    boot: [".#####.....", ".#443#.....", ".#433#.....", ".#433#.....", ".#4333###..", ".#4333332#.", ".#33333322#", ".#########.", ".#1111111#.", "..#######.."],
    bag: ["...#..#....", "..#4##4#...", "...####....", "..#4332#...", ".#443332#..", "#44343322#.", "#43343222#.", "#33333222#.", ".#322221#..", "..######..."],
    star: [".....#.....", "....#4#....", "....#4#....", ".###444###.", "#444444433#", ".#4444433#.", "..#44433#..", "..#43#33#..", ".#4#...#3#.", ".##.....##."],
    slime: [".....#.....", "....#3#....", "....#3#....", "...#332#...", "..#43322#..", ".#4333221#.", ".#4332221#.", ".#3322211#.", "..#22211#..", "...#####..."],
    rabbit: [".##.....##.", "#43#...#32#", "#443###332#", ".#4433332#.", "..#43332#..", "..#43332#..", ".#4433322#.", "#443333322#", "#33#222#22#", ".##.###.##."],
    goblin: ["...###.....", "..#...#....", "..#...#....", "...#.#.....", "..#####....", ".#43332#...", "#43...22#..", "#33...21#..", "#32...21#..", ".#22211#...", "..#####...."],
    spider: ["..#######..", ".#4434343#.", "..#33232#..", "..#43343#..", "..#32323#..", "..#43434#..", "..#23232#..", ".#3432321#.", "..#######.."],
    bat: ["#.........#", "3#.......#3", "33##...##32", "#333#.#332#", ".#333#322#.", ".#3323222#.", "..#2#2#2#..", "..#.#.#.#.."],
    skeleton: [".##.....##.", "#44#...#43#", "#444###433#", ".#4433332#.", "..#######..", ".#4333322#.", "#433###322#", "#43#...#22#", ".##.....##."],
    hound: [".######....", "#432221#...", "#4332221#..", ".#433221#..", "..#43321#..", "...#4332#..", "....#432#..", ".....#43#..", "......#4#..", ".......#..."],
    golem: ["...#####...", "..#11211#..", ".#1233211#.", "#112344321#", "#123444321#", "#113443211#", ".#1233211#.", "..#11211#..", "...#####..."],
    wisp: [".....#.....", "....#4#....", ".#..#43#.#.", "#4#.#33##3#", "#43##32#32#", ".#33#32#2#.", ".#33332221#", "..#333221#.", "..#32221#..", "...#####..."],
    yeti: [".##.#.#.##.", "#4343434#3#", "#44334332#.", ".#4333322#.", "#43333232#.", ".#3323222#.", "#433222212#", ".#2#2#2#2#.", "..#.#.#.#.."],
    knight: ["#########..", "#4433222#..", "#4332222#..", "#4332#22#..", "#333#.#2#..", ".#332#.#...", ".#3322#....", "..#321#....", "...#2#.....", "....#......"],
    wyvern: ["....###....", "..##433##..", ".#4433322#.", "#443332221#", "#433332221#", "#433322211#", ".#3322211#.", "..#32211#..", "...#211#...", "....###...."],
    demon: ["........##.", ".......#4#.", "......#43#.", ".....#443#.", "....#443#..", "..##4332#..", ".#443322#..", "#4433221#..", "#3322211#..", "#222111#...", ".######...."]
  };
  var R5 = (r) => r.length >= 5 ? [0, 1, 2, 3, 4].map((i) => r[Math.round(i * (r.length - 1) / 4)]) : [0, 1, 2, 3, 4].map((i) => r[Math.min(r.length - 1, i)]);
  var NEW = { dice: [9209012, 12367064, 13156572, 15788276, 16777215], rabbit: WOOD, hammer: IRON, eye: HOLY, flame: FIRE, hourglass: GOLD, twin: HOLY, narrow: GOLD, burst: FIRE, pillar: GOLD, meteor: FIRE, pick: IRON, nugget: GOLD, bolt: GOLD, furnace: IRON, bellows: WOOD, mold: FIRE, cart: WOOD, target: FIRE, boot: WOOD, bag: WOOD, star: GOLD };
  var cache2 = /* @__PURE__ */ new Map();
  var hex = (c) => `#${c.toString(16).padStart(6, "0")}`;
  function rampOf(kind, tier) {
    if (NEW[kind]) return NEW[kind];
    if (kind === "stone") return HOLY;
    if (kind === "faith") return GOLD;
    if (kind === "demon") return MON_RAMPS.demon[0];
    if (kind === "goblin") return GOLD;
    if (kind === "golem") return FIRE;
    if (kind === "hound" || kind === "rabbit") return MON_RAMPS.skeleton[0];
    if (kind === "spider") return STONE;
    if (MON_RAMPS[kind]) return MON_RAMPS[kind][0];
    return tier === -1 ? kind === "sword" ? WOOD : IRON : METAL[tier ?? 0];
  }
  function icon(kind, tier, size = 22) {
    const worn2 = kind === "sword" || kind === "helm" || kind === "armor" || kind === "charm";
    if (worn2) size = size > 50 ? GN * 3 : size > 40 ? GN * 2 : size > 30 ? GN * 1.5 : GN;
    const key = `${kind}:${tier ?? ""}`;
    let url = cache2.get(key);
    if (!url && worn2) {
      const c = document.createElement("canvas");
      c.width = c.height = GN;
      const g = c.getContext("2d");
      gearDots(kind, tier, tier < 0 ? IRON : null).forEach((v, i) => {
        if (v >= 0) {
          g.fillStyle = hex(v);
          g.fillRect(i % GN, i / GN | 0, 1, 1);
        }
      });
      url = c.toDataURL();
      cache2.set(key, url);
    }
    if (!url && kind === "dwarf") {
      const c = document.createElement("canvas");
      c.width = c.height = 16;
      const g = c.getContext("2d");
      DWARF_ART.body.slice(0, 16).forEach((r, y) => {
        for (let x = 4; x < r.length; x++) {
          const v = DWARF_ART.pal[r[x]];
          if (v !== void 0) {
            g.fillStyle = hex(v);
            g.fillRect(x - 4, y, 1, 1);
          }
        }
      });
      url = c.toDataURL();
      cache2.set(key, url);
    }
    if (!url) {
      const m = A[kind], r = R5(rampOf(kind, tier)), c = document.createElement("canvas");
      c.width = 11;
      c.height = 11;
      const g = c.getContext("2d"), oy = Math.floor((11 - m.length) / 2);
      m.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch === "." || x > 10) return;
        g.fillStyle = ch === "#" ? hex(INK) : hex(r[+ch]);
        g.fillRect(x, y + oy, 1, 1);
      }));
      url = c.toDataURL();
      cache2.set(key, url);
    }
    return `<img class="ic" alt="" width="${size}" height="${size}" src="${url}">`;
  }

  // src/tree.js
  var $ = (s) => (
    /** @type {HTMLElement} */
    document.querySelector(s)
  );
  var U = 88;
  var HALF = 28;
  function createTree(G2, D2) {
    const S4 = G2.S, box2 = $("#tree"), map = $("#map"), world = $("#world"), card = $("#card"), els = /* @__PURE__ */ new Map(), lines = /* @__PURE__ */ new Map(), f = D2.fmt;
    const color = Object.fromEntries(D2.BRANCHES.map((b) => [b.id, b.color]));
    let x = 0, y = 0, k = 1, sel = (
      /** @type {any} */
      null
    ), open2 = false, seen = "", placed = false;
    const mid = (a, b) => a.x === b.x || a.y === b.y ? `M${a.x * U} ${a.y * U}L${b.x * U} ${b.y * U}` : `M${a.x * U} ${a.y * U}V${(a.y + b.y) / 2 * U}H${b.x * U}V${b.y * U}`;
    let svg = "";
    for (const n of D2.NODES) for (const p of n.from.length ? n.from.filter((p2) => !p2.startsWith("vein")) : ["root"]) svg += `<path data-l="${p}>${n.id}" d="${mid(p === "root" ? { x: 0, y: 0 } : D2.NODE[p], n)}" stroke="${color[n.branch]}"/>`;
    world.innerHTML = `<svg width="1" height="1" aria-hidden="true">${svg}</svg><div class="node root" style="left:${-HALF}px;top:${-HALF}px">${icon("faith", 0, 33)}</div>` + D2.NODES.map((n) => `<button class="node" data-act="node:${n.id}" data-key="node:${n.id}" style="left:${n.x * U - HALF}px;top:${n.y * U - HALF}px;--c:${color[n.branch]}"></button>`).join("");
    for (const e of world.querySelectorAll("button")) els.set(
      /** @type {any} */
      e.dataset.key.slice(5),
      e
    );
    for (const e of world.querySelectorAll("path")) lines.set(e.dataset.l, e);
    const have2 = (id) => id === "root" || !!S4.tree[id];
    const state = (n) => S4.tree[n.id] ? "own" : D2.reachable(S4, n) ? S4.stone >= n.cost ? "buy" : "next" : n.from.some((p) => have2(p) || D2.reachable(S4, D2.NODE[p])) ? "dark" : "off";
    const put = () => {
      const r = map.getBoundingClientRect(), b = [-10.6 * U, 8.6 * U, -13.6 * U, 9.6 * U];
      x = Math.max(-b[1] * k, Math.min(-b[0] * k, x));
      y = Math.max(-b[3] * k, Math.min(-b[2] * k, y));
      world.style.transform = `translate(${Math.round(r.width / 2 + x)}px,${Math.round(r.height / 2 + y)}px) scale(${k})`;
    };
    const look = (n) => {
      x = -n.x * U * k;
      y = -n.y * U * k;
      put();
    };
    const zoom = (v, cx = 0, cy = 0) => {
      const q = Math.max(0.45, Math.min(1.25, v));
      x = cx - (cx - x) * q / k;
      y = cy - (cy - y) * q / k;
      k = q;
      put();
    };
    const front = (id) => D2.NODES.filter((n) => n.branch === id && D2.reachable(S4, n)).sort((a, b) => a.cost - b.cost)[0] ?? D2.NODES.filter((n) => n.branch === id).pop();
    function draw2() {
      if (!open2) return;
      const sts = D2.NODES.map(state), sig = `${sts.join()}|${sel?.id}|${f(S4.stone)}`;
      if (sig === seen) return;
      seen = sig;
      D2.NODES.forEach((n2, i) => {
        const e = els.get(n2.id), st2 = sts[i], key = `${st2}${sel === n2}`;
        if (e.dataset.st !== key) {
          e.dataset.st = key;
          e.className = `node ${st2}${sel === n2 ? " sel" : ""}`;
          e.disabled = st2 === "off";
          e.setAttribute("aria-label", st2 === "dark" ? "아직 모르는 능력" : `${n2.name}, ${{ own: "해금함", buy: "해금 가능", next: "재화 부족" }[st2] ?? ""}`);
          e.innerHTML = st2 === "dark" ? "<b>?</b>" : `${icon(n2.icon[0], n2.icon[1], 33)}${st2 === "own" ? "" : `<span>${f(n2.cost)}</span>`}`;
        }
        for (const p of n2.from.length ? n2.from : ["root"]) lines.get(`${p}>${n2.id}`)?.setAttribute("class", st2 === "own" ? "on" : st2 === "off" ? "off" : have2(p) ? "half" : "dim");
      });
      $("#t-coins").innerHTML = `<span>${icon("stone", 0, 22)}<em>신성석</em> <b>${f(S4.stone)}</b></span>`;
      $("#t-jump").innerHTML = D2.BRANCHES.map((b) => {
        const l = D2.NODES.filter((n2) => n2.branch === b.id), can = l.some((n2) => D2.canUnlock(S4, n2));
        return `<button data-act="branch:${b.id}" data-key="branch:${b.id}" style="--c:${b.color}" class="${can ? "can" : ""}">${b.name}<small>${l.filter((n2) => S4.tree[n2.id]).length}/${l.length}</small></button>`;
      }).join("");
      if (!sel) {
        card.innerHTML = "<p>능력을 누르면 설명이 나옵니다. 앞 능력을 해금하면 다음 능력이 드러납니다.</p>";
        return;
      }
      const n = sel, st = state(n), focus = (
        /** @type {any} */
        document.activeElement?.dataset?.key === "unlock"
      );
      if (st === "dark" || st === "off") card.innerHTML = `<div class="grow"><h3>아직 모르는 능력</h3><p>먼저 ${n.from.filter((p) => !S4.tree[p]).map((p) => state(D2.NODE[p]) === "dark" ? "앞의 능력" : `'${D2.NODE[p].name}'`).join(", ")}을(를) 해금하세요.</p></div>`;
      else card.innerHTML = `<div class="grow"><h3>${n.name} <small>${D2.BRANCHES.find((b) => b.id === n.branch).name}</small></h3><p>${n.desc}</p></div>${st === "own" ? '<span class="ok">해금함</span>' : `<button data-act="unlock" data-key="unlock" class="btn gold"${st === "buy" ? "" : " disabled"}>해금 ${icon("stone", 0, 22)}${f(n.cost)}</button>`}`;
      if (focus) (card.querySelector("button") ?? els.get(n.id))?.focus({ preventScroll: true });
    }
    const pts = /* @__PURE__ */ new Map();
    let moved = 0, gap = 0;
    map.addEventListener("pointerdown", (e) => {
      if (!pts.size) moved = 0;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      gap = 0;
    });
    map.addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1];
      moved += Math.abs(dx) + Math.abs(dy);
      p[0] = e.clientX;
      p[1] = e.clientY;
      if (moved > 9 && !map.hasPointerCapture(e.pointerId)) map.setPointerCapture(e.pointerId);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], r = map.getBoundingClientRect(), g = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (gap) zoom(k * g / gap, (a[0] + b[0]) / 2 - r.left - r.width / 2, (a[1] + b[1]) / 2 - r.top - r.height / 2);
        gap = g;
      } else if (moved > 9) {
        x += dx;
        y += dy;
        put();
      }
    });
    for (const t of ["pointerup", "pointercancel", "pointerleave"]) map.addEventListener(t, (e) => {
      pts.delete(
        /** @type {any} */
        e.pointerId
      );
      gap = 0;
    });
    map.addEventListener("click", (e) => {
      if (moved > 9) {
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);
    map.addEventListener("wheel", (e) => {
      e.preventDefault();
      const r = map.getBoundingClientRect();
      zoom(k * (e.deltaY > 0 ? 0.88 : 1.14), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
    }, { passive: false });
    world.addEventListener("focusin", (e) => {
      const n = D2.NODE[
        /** @type {any} */
        e.target.dataset?.key?.slice(5)
      ];
      if (n && /** @type {any} */
      e.target.matches(":focus-visible")) look(n);
    });
    new ResizeObserver(() => {
      if (open2) put();
    }).observe(map);
    return {
      show(v) {
        if (v === open2) return;
        open2 = v;
        box2.hidden = !v;
        $("#app").classList.toggle("treeing", v);
        pts.clear();
        if (v) {
          seen = "";
          if (!placed) {
            placed = true;
            if (innerWidth < 640) k = 0.85;
          }
          put();
          draw2();
        }
      },
      draw: draw2,
      pick(id) {
        sel = sel?.id === id && !D2.canUnlock(S4, sel) ? null : D2.NODE[id];
        draw2();
      },
      /** 그 능력을 바로 보여 줍니다 */
      reveal(id) {
        sel = D2.NODE[id];
        look(sel);
        draw2();
      },
      jump(id) {
        sel = front(id);
        look(sel);
        draw2();
      },
      zoom: (d) => zoom(k * (d > 0 ? 1.25 : 0.8)),
      unlock() {
        if (!sel || !G2.unlock(sel.id)) return;
        const e = els.get(sel.id);
        draw2();
        e.classList.add("pop1");
        setTimeout(() => e.classList.remove("pop1"), 450);
      }
    };
  }

  // src/village-art.js
  var BLUE = [4937348, 6123429, 7506626];
  var BY = GY - 6;
  var GRASS = BIOMES[0].near;
  var box = (b, x, y, w, h, r, m = 2) => {
    b.rect(x - 1, y - 1, w + 2, h + 2, INK);
    b.rect(x, y, w, h, r[m]);
    b.rect(x, y, w, 1, r[m + 1]);
    b.rect(x + w - 2, y + 1, 2, h - 1, r[m - 1]);
  };
  var roof = (b, x, y, w, h, r, over2 = 2) => {
    const c = x + w / 2, W3 = w / 2 + over2;
    for (let j = 0; j < h; j++) {
      const u = Math.max(1, Math.round(W3 * (j + 1) / h));
      b.rect(Math.round(c - u) - 1, y - h + j, u * 2 + 2, 1, INK);
      b.rect(Math.round(c - u), y - h + j, u * 2, 1, j % 3 === 2 ? r[0] : r[1]);
      b.rect(Math.round(c - u), y - h + j, Math.max(1, u >> 1), 1, j % 3 === 2 ? r[1] : r[2]);
    }
    b.rect(Math.round(c) - 1, y - h - 1, 2, 1, INK);
    b.rect(Math.round(c - W3) - 1, y, Math.round(W3 * 2) + 2, 1, INK);
  };
  var pane = (b, x, y, w = 3, h = 4) => {
    b.rect(x - 1, y - 1, w + 2, h + 2, INK);
    b.rect(x, y, w, h, FIRE[3]);
    b.rect(x, y + h - 1, w, 1, FIRE[2]);
  };
  var door = (b, x, y, w = 5, h = 8) => {
    b.rect(x - 1, y - h - 1, w + 2, h + 1, INK);
    b.rect(x, y - h, w, h, WOOD[1]);
    b.rect(x, y - h, 1, h, WOOD[2]);
    b.rect(x + w - 2, y - 4, 1, 1, GOLD[3]);
  };
  var keep = (b, x, top, w, base, r) => {
    box(b, x, top, w, base - top, STONE, 2);
    for (let i = 0; i < w; i += 4) {
      b.rect(x + i - 1, top - 4, 4, 4, INK);
      b.rect(x + i, top - 3, 2, 3, STONE[3]);
    }
    if (r) roof(b, x, top - 3, w, r, BLUE);
  };
  var ART = {
    castle(b) {
      const y = GY - 18;
      keep(b, 108, 44, 74, y, 0);
      for (const [x, t, w, r] of [[102, 34, 11, 11], [177, 34, 11, 11], [124, 28, 12, 13], [154, 28, 12, 13]]) keep(b, x, t, w, y, r);
      keep(b, 137, 20, 16, y, 14);
      for (const [x, z] of [[106, 42], [181, 42], [129, 38], [159, 38], [143, 30], [143, 42], [118, 54], [170, 54]]) pane(b, x, z, 3, 5);
      b.rect(144, 0, 1, 7, INK);
      b.rect(145, 0, 7, 4, BLOOD[1]);
      b.rect(145, 1, 5, 2, BLOOD[2]);
    },
    wall(b) {
      const y = GY - 24;
      box(b, 88, y, 152, 20, STONE, 1);
      for (let x = 88; x < 240; x += 8) {
        b.rect(x - 1, y - 5, 6, 5, INK);
        b.rect(x, y - 4, 4, 4, STONE[2]);
        b.rect(x, y - 4, 4, 1, STONE[3]);
      }
      for (let j = 0; j < 4; j++) for (let x = 90 + (j & 1) * 5; x < 238; x += 10) b.rect(x, y + 3 + j * 4, 7, 1, STONE[0]);
    },
    watch(b) {
      const x = 222, y = BY - 34;
      box(b, x, y, 10, 34, WOOD, 2);
      for (let j = 0; j < 4; j++) b.rect(x, y + 6 + j * 7, 10, 1, WOOD[0]);
      box(b, x - 3, y - 8, 16, 8, WOOD, 2);
      b.rect(x - 1, y - 6, 12, 4, INK);
      b.rect(x + 3, y - 5, 4, 3, FIRE[3]);
      roof(b, x - 3, y - 8, 16, 7, [BRICK[0], BRICK[1], BRICK[2]], 1);
      door(b, x + 3, BY, 4, 7);
    },
    chapel(b) {
      const x = 153;
      box(b, x, BY - 21, 19, 21, STONE, 3);
      roof(b, x, BY - 21, 19, 10, BLUE);
      box(b, x + 6, BY - 39, 7, 14, STONE, 3);
      roof(b, x + 6, BY - 39, 7, 9, BLUE, 1);
      b.rect(x + 9, BY - 53, 1, 5, GOLD[2]);
      b.rect(x + 8, BY - 52, 3, 1, GOLD[3]);
      b.rect(x + 8, BY - 36, 3, 4, INK);
      b.rect(x + 8, BY - 35, 3, 2, GOLD[2]);
      pane(b, x + 8, BY - 18, 3, 5);
      door(b, x + 7, BY, 5, 8);
    },
    house(b) {
      const x = 128;
      box(b, x, BY - 25, 21, 25, HOLY, 2);
      b.rect(x, BY - 14, 21, 2, WOOD[1]);
      b.rect(x + 10, BY - 25, 1, 12, WOOD[1]);
      b.rect(x + 13, BY - 38, 5, 9, INK);
      b.rect(x + 14, BY - 37, 3, 8, BRICK[2]);
      roof(b, x, BY - 25, 21, 11, [BRICK[0], BRICK[1], BRICK[2]]);
      pane(b, x + 3, BY - 21);
      pane(b, x + 14, BY - 21);
      pane(b, x + 14, BY - 9);
      door(b, x + 4, BY);
    },
    cabin(b) {
      const x = 91;
      box(b, x, BY - 15, 20, 15, WOOD, 2);
      for (let j = 1; j < 4; j++) b.rect(x, BY - 15 + j * 4, 20, 1, WOOD[1]);
      b.rect(x + 2, BY - 25, 5, 9, INK);
      b.rect(x + 3, BY - 24, 3, 8, STONE[1]);
      roof(b, x, BY - 15, 20, 9, [GOLD[0], GOLD[1], GOLD[2]]);
      pane(b, x + 13, BY - 10);
      door(b, x + 4, BY);
    },
    market(b) {
      const x = 176;
      b.rect(x, BY - 13, 2, 13, INK);
      b.rect(x + 18, BY - 13, 2, 13, INK);
      box(b, x + 1, BY - 6, 18, 6, WOOD, 2);
      for (let i = 0; i < 6; i++) {
        b.rect(x - 2 + i * 4, BY - 18, 4, 6, INK);
        b.rect(x - 2 + i * 4, BY - 17, 4, 4, i & 1 ? HOLY[2] : BLOOD[2]);
      }
      b.rect(x - 3, BY - 18, 1, 5, INK);
      b.rect(x + 22, BY - 18, 1, 5, INK);
      for (const [i, c] of [[2, BLOOD[2]], [6, GOLD[2]], [10, GRASS[2]], [14, FIRE[1]]]) {
        b.rect(x + i, BY - 9, 3, 2, c);
      }
    },
    smithy(b) {
      const x = 198;
      box(b, x, BY - 14, 20, 14, STONE, 1);
      b.rect(x + 13, BY - 30, 6, 13, INK);
      b.rect(x + 14, BY - 29, 4, 12, BRICK[1]);
      b.rect(x + 14, BY - 29, 2, 12, BRICK[2]);
      roof(b, x, BY - 14, 20, 8, [IRON[0], IRON[1], IRON[2]]);
      b.rect(x + 2, BY - 9, 9, 9, INK);
      b.rect(x + 3, BY - 8, 7, 8, FIRE[0]);
      b.rect(x + 4, BY - 5, 5, 5, FIRE[2]);
      b.rect(x + 5, BY - 3, 3, 3, FIRE[3]);
      pane(b, x + 14, BY - 9, 3, 3);
    },
    well(b) {
      const x = 115;
      b.rect(x, BY - 14, 1, 9, INK);
      b.rect(x + 9, BY - 14, 1, 9, INK);
      roof(b, x, BY - 13, 10, 5, [WOOD[0], WOOD[1], WOOD[2]], 1);
      b.rect(x + 5, BY - 12, 1, 4, INK);
      b.rect(x + 4, BY - 9, 3, 2, WOOD[2]);
      box(b, x, BY - 6, 10, 6, STONE, 2);
      b.rect(x + 1, BY - 5, 8, 1, METAL[3][1]);
    },
    farm(b) {
      for (let j = 0; j < 2; j++) for (let x = 200 + j * 2; x < 240; x += 4) {
        b.rect(x, GY - 7 + j * 3, 1, 5, GOLD[1]);
        b.rect(x - 1, GY - 9 + j * 3, 3, 3, GOLD[2]);
        b.rect(x, GY - 9 + j * 3, 1, 2, GOLD[3]);
      }
    }
  };
  var BACK = ["castle", "mound", "wall", "watch", "chapel", "house", "cabin", "market", "smithy", "well", "farm"];
  var mound = (b) => {
    for (let j = 0; j < 7; j++) {
      const x = 84 + Math.round((6 - j) ** 1.5 * 0.7);
      b.rect(x, GY - 7 + j, 240 - x, 1, j ? GRASS[j > 3 ? 0 : 1] : GRASS[2]);
    }
  };
  function paintVillage(b, built, skip = "") {
    if (!built) return;
    const on = new Set(BUILDINGS.slice(0, built).map((x) => x.id));
    for (const id of BACK) if (id === "mound") mound(b);
    else if (on.has(id) && id !== skip) ART[id](b);
  }
  function paintRise(b, id, k) {
    let top = GY;
    ART[id]({ rect: (x, y) => {
      top = Math.min(top, y);
    } });
    const cut = GY - Math.round((GY - top) * k);
    ART[id]({ rect: (x, y, w, h, c) => {
      const y0 = Math.max(y, cut);
      if (y0 < y + h) b.rect(x, y0, w, y + h - y0, c);
    } });
  }
  function boundsOf(id) {
    let x0 = 999, y0 = 999, x1 = 0, y1 = 0;
    ART[id]({ rect: (x, y, w, h) => {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + w);
      y1 = Math.max(y1, y + h);
    } });
    return [x0, y0, x1, y1];
  }
  var SMOKE = { cabin: [95, BY - 27], house: [144, BY - 40], smithy: [216, BY - 32] };
  var COATS = [BLOOD, METAL[3], GOLD, METAL[4], BRICK, METAL[2], WOOD];
  var HAIR = [WOOD[0], GOLD[1], BRICK[0], IRON[1], WOOD[1]];
  function paintLife(b, built, n, t, cheer) {
    if (!built) return;
    const on = new Set(BUILDINGS.slice(0, built).map((x) => x.id));
    for (const [id, [x, y]] of Object.entries(SMOKE)) if (on.has(id)) for (let i = 0; i < 3; i++) {
      const u = (t * 0.35 + i / 3 + x * 0.1) % 1, s = u < 0.35 ? 2 : u < 0.75 ? 3 : 2;
      b.rect(Math.round(x + Math.sin(u * 5 + x) * 2 + u * 4), Math.round(y - u * 13), s, s, u < 0.5 ? HOLY[2] : HOLY[1]);
    }
    for (let i = 0; i < n; i++) {
      const sp = 0.13 + i * 7 % 5 * 0.03, a = t * sp + i * 2.4, mid = 94 + i * 53 % 136, x = Math.round(Math.max(90, Math.min(234, mid + Math.sin(a) * 16))), v = Math.cos(a), go = Math.abs(v) > 0.3 && !cheer, up = cheer ? Math.max(0, Math.round(Math.sin(t * 11 + i * 1.7) * 3 * cheer)) : 0, y = GY - 2 - i % 3 - up, c = COATS[i % 7], leg = go && Math.sin(t * 9 + i) > 0 ? 1 : 0;
      b.rect(x - 1, y - 9, 5, 9, INK);
      b.rect(x, y - 10, 3, 1, INK);
      b.rect(x, y - 9, 3, 1, HAIR[i % 5]);
      b.rect(v > 0 ? x : x + 2, y - 8, 1, 2, HAIR[i % 5]);
      b.rect(v > 0 ? x + 1 : x, y - 8, 2, 2, 16044475);
      b.rect(x, y - 6, 3, 4, c[2]);
      b.rect(x, y - 6, 1, 4, c[3] ?? c[2]);
      b.rect(x + leg, y - 2, 1, 2, WOOD[1]);
      b.rect(x + 2 - leg, y - 2, 1, 2, WOOD[1]);
      if (cheer) {
        b.rect(x - 2, y - 10, 1, 4, INK);
        b.rect(x + 4, y - 10, 1, 4, INK);
        b.rect(x - 2, y - 11, 1, 2, 16044475);
        b.rect(x + 4, y - 11, 1, 2, 16044475);
      }
    }
  }

  // src/ui.js
  var $2 = (s) => (
    /** @type {HTMLElement} */
    document.querySelector(s)
  );
  function createUi(G2, D2) {
    const S4 = G2.S, f = D2.fmt, TABS = [["mine", "채굴"], ["forge", "대장간"], ["hero", "용사"], ["bless", "능력"]];
    let rolled = (
      /** @type {any} */
      null
    ), down = false, last2 = "", lastTab = "", acc = 0;
    const faces = /* @__PURE__ */ new Map();
    const FY = 214, calm2 = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const face = (id) => {
      let u = faces.get(id);
      if (!u) {
        const m = createMonster(id);
        m.build({ act: "idle", t: 0, x: 0, y: 0, face: 1, seed: 0.55, gone: 0, portrait: true }, 0, 0);
        let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
        m.fig.draw({ rect: (x, y, w, h) => {
          a = Math.min(a, x);
          b = Math.min(b, y);
          c = Math.max(c, x + w);
          d = Math.max(d, y + h);
        } }, 0, 0);
        const s = Math.max(c - a, d - b), v = document.createElement("canvas");
        v.width = v.height = s;
        const g = v.getContext("2d");
        m.fig.draw({ rect: (x, y, w, h, col) => {
          g.fillStyle = `#${col.toString(16).padStart(6, "0")}`;
          g.fillRect(x - a + (s - (c - a) >> 1), y - b + (s - (d - b)), w, h);
        } }, 0, 0);
        u = v.toDataURL();
        faces.set(id, u);
      }
      return `<img class="face" alt="" src="${u}">`;
    };
    const setup = (sure = false) => ui.modal(sure ? `<h1>처음부터 다시 할까요?</h1><p>장비, 능력, 광맥, 탑, 마을까지 지금까지의 기록이 모두 지워집니다. 되돌릴 수 없습니다.</p><div class="two"><button ${esc("setup", false)}>취소</button><button ${esc("wipe", false, "red")}>모두 지우기</button></div>` : `<h1>설정</h1><div class="opts"><div><span>소리</span><button ${esc("sound", false, S4.sound ? "gold" : "")} aria-pressed="${S4.sound}">${S4.sound ? "켬" : "끔"}</button></div><div><span>게임 초기화<small>모든 기록을 지우고 처음부터</small></span><button ${esc("reset", false, "red")}>초기화</button></div></div><button ${esc("close", false)}>닫기</button>`);
    const homes = /* @__PURE__ */ new Map(), home = (id) => {
      let u = homes.get(id);
      if (!u) {
        const [a, y, c, d] = boundsOf(id), w = Math.min(c - a, 46), v = document.createElement("canvas");
        v.width = w;
        v.height = d - y;
        const g = v.getContext("2d"), x0 = a + Math.round((c - a - w) / 2);
        paintRise({ rect: (x, z, i, j, k) => {
          g.fillStyle = `#${k.toString(16).padStart(6, "0")}`;
          g.fillRect(x - x0, z - y, i, j);
        } }, id, 1);
        homes.set(id, u = `<span class="bld"><img src="${v.toDataURL()}" width="${w}" height="${d - y}" alt=""></span>`);
      }
      return u;
    };
    let bodyKey = "", bodyUrl = "";
    const wearing = () => {
      const k = JSON.stringify(S4.gear);
      if (k !== bodyKey) {
        bodyKey = k;
        const h = createHeroFig(S4.gear), v = document.createElement("canvas");
        v.width = 52;
        v.height = 46;
        const g = v.getContext("2d");
        h.build({ act: "idle", face: 1, t: 0, k: 0, x: 0, y: 0, dist: 0 }, 0.1, 0, 0);
        h.fig.draw({ rect: (x, y, w, hh, c) => {
          g.fillStyle = `#${c.toString(16).padStart(6, "0")}`;
          g.fillRect(x + 25, y + 44, w, hh);
        } }, 0, 0);
        bodyUrl = v.toDataURL();
      }
      return `<img class="wearing" alt="장비를 입은 용사" width="156" height="138" src="${bodyUrl}">`;
    };
    const esc = (k, dis, cls = "") => `data-act="${k}" data-key="${k}" class="btn ${cls}"${dis ? " disabled" : ""}`;
    const need = (kind, tier, name, have2, n) => `<span class="need ${have2 >= n ? "ok" : "no"}">${icon(kind, tier, 22)}<span>${name} <b>${f(have2)}/${n}</b></span></span>`;
    const clock = (t) => `${Math.floor(t / 60)}:${String(Math.ceil(t % 60) % 60).padStart(2, "0")}`;
    const mixTag = (g) => g?.mix ? `<em class="mix" style="color:#${D2.MIX[g.mix].color.toString(16).padStart(6, "0")}">${D2.MIX[g.mix].name}</em>` : "";
    const PAGES = {
      mine: () => "",
      forge() {
        const p = S4.forging || S4.gift ? null : D2.plan(S4), top = Math.max(...S4.wheel), mean = D2.wheelMean(S4);
        const next = p ? (() => {
          const r = D2.recipe(S4, p.slot, p.tier);
          return `<section class="item"><div class="row0">${icon(p.slot, p.tier, 44)}<div class="grow"><h3>다음: ${D2.itemName(p.slot, p.tier)}${p.again ? " <small>더 좋게 다시</small>" : ""}</h3><div class="needs">${need("ingot", r.metal, "주괴", S4.ingot[r.metal], r.ingot)}${Object.entries(r.parts).map(([k, n]) => {
            const m = D2.monOf(Math.min(p.tier, 6), k);
            return need(m.id, 0, m.part, S4.parts[m.id] ?? 0, n);
          }).join("")}</div></div></div></section>`;
        })() : "";
        return `${next}<h2>광물 룰렛 <small>평균 x${mean.toFixed(2)}</small></h2><section class="item"><div class="row0">${icon("dice", 0, 33)}<div class="grow"><h3>주사위 ${f(S4.dice)}개</h3><p>칸을 누르면 하나를 써서 1~5배로 다시 굴립니다. 지금보다 높을 때만 바뀝니다.</p></div><button ${esc("rollLow", !S4.dice || Math.min(...S4.wheel) >= D2.TOP_MUL, "gold")}>낮은 칸<br>굴리기</button></div><div class="slots">${S4.wheel.map((v, i) => `<button data-act="roll:${i}" data-key="roll:${i}" class="m${String(v).replace(".", "_")}${rolled?.i === i ? rolled.up ? " up" : " miss" : ""}"${S4.dice && v < D2.TOP_MUL ? "" : " disabled"} aria-label="${i + 1}번 칸 ${v}배">x${v}${rolled?.i === i && !rolled.up ? `<small>x${rolled.v}</small>` : ""}</button>`).join("")}</div>${S4.dice || top >= 3 ? "" : '<p class="log">용사가 새 장비를 받아 갈 때마다 주사위를 얻습니다.</p>'}</section>
      <h2>창고 <small>광석 ${D2.ORE_PER_INGOT}개로 주괴 1개</small></h2><div class="mines">${D2.MINES.slice(0, S4.mineOpen).map((m, i) => `<div class="mine">${icon("ingot", i, 33)}<span>${m.ore}<b>${f(S4.ingot[i])}</b><small class="dim">광석 ${f(S4.ore[i])}</small></span></div>`).reverse().join("")}</div>`;
      },
      hero() {
        const P = D2.power(S4);
        return `<section class="dress">${wearing()}<div class="gear">${D2.SLOTS.map((s) => {
          const g = S4.gear[s.id];
          return `<div class="slot">${g ? icon(s.id, g.tier, 44) : `<span class="empty">${icon(s.id, -1, 44)}</span>`}${mixTag(g)}<span>${g ? D2.itemName(s.id, g.tier) : `${s.name} 없음`}</span>${g ? `<i class="q${g.q}">${D2.QUALITY[g.q].name}${g.plus ? ` +${g.plus}` : ""}</i>` : ""}</div>`;
        }).join("")}</div></section>
      ${(() => {
          const n = S4.tower + 1, end = S4.tower >= D2.TOWER_TOP, need2 = D2.floorNeed(n), on = !!G2.B.climb, st = G2.towerState();
          return `<section class="row mlv ${on ? "on" : ""}"><div class="grow"><h3>마왕의 탑 <small>${S4.tower}/${D2.TOWER_TOP}층</small></h3><div class="xp tw"><i style="width:${S4.tower}%"></i></div><p>${end ? "꼭대기까지 올랐습니다" : `${n}층 필요 전투력 <b class="${P >= need2 ? "ok" : "no"}">${f(need2)}</b> · 보상 ${icon("stone", 0, 22)}${f(D2.floorStone(S4, n))}`}</p>${end ? "" : `<p>${on ? "오르고 있습니다" : P >= need2 ? "지금 들어가면 오를 수 있습니다" : "더 강한 장비가 필요합니다"}</p>`}</div>${end ? "" : `<button ${esc("tower", st === "down", st === "idle" ? "gold" : "")}>${{ idle: "입장", wait: "취소", up: "내려오기", down: "내려오는 중" }[st]}</button>`}</section>`;
        })()}
      ${(() => {
          const o = D2.nextBuilding(S4), n = D2.people(S4), m = o && D2.MINES[o.metal].ore;
          return `<h2>마을 재건 <small>주민 ${n}명 · ${S4.built}/${D2.BUILDINGS.length}채</small></h2>${o ? `<section class="row">${n >= o.people ? home(o.id) : `<span class="dark">${home(o.id)}</span>`}<div class="grow"><h3>${o.name}</h3><p>${o.desc}</p><p><span class="${n >= o.people ? "ok" : "no"}">주민 ${n}/${o.people}</span> · <span class="${S4.ingot[o.metal] >= o.ingot ? "ok" : "no"}">${m} 주괴 ${f(S4.ingot[o.metal])}/${o.ingot}</span></p></div><button ${esc("build", !D2.canBuild(S4), "gold")}>짓기</button></section>` : ""}${S4.built ? `<div class="town">${D2.BUILDINGS.slice(0, S4.built).reverse().map((x) => `<div>${home(x.id)}<span>${x.name}<small>${x.desc}</small></span></div>`).join("")}</div>` : `<p class="log">용사가 탑에서 구한 사람들이 야영지에 모여 마을을 짓습니다.</p>`}`;
        })()}
      ${(() => {
          const m = D2.MON.demon, on = S4.hunt?.id === "demon" || S4.asks.some((a) => a.id === "demon");
          return `<section class="row mon ${on ? "on" : ""}">${P >= m.need ? face("demon") : `<span class="dark">${face("demon")}</span>`}<div class="grow"><h3>마왕 토벌</h3><p class="${P >= m.need ? "ok" : "no"}">필요 전투력 ${f(m.need)}</p></div><button ${esc("ask:demon", on, "red")}>${on ? "토벌 중" : "부탁"}</button></section>`;
        })()}
      <h2>몬스터 도감 <small>재료는 대장장이가 부탁하면 용사가 구해 옵니다</small></h2>${D2.MONSTERS.filter((m) => m.side !== "boss" && (m.region <= S4.mineOpen + 1 || P >= m.need)).map((m) => {
          const ok = P >= m.need;
          return `<section class="row mon ${S4.hunt?.id === m.id ? "on" : ""}">${ok || S4.kills[m.id] ? face(m.id) : `<span class="dark">${face(m.id)}</span>`}<div class="grow"><h3>${m.name} <small>${D2.REGIONS[m.region - 1].name}</small></h3><p>${icon(m.id, 0, 22)}${m.part} ${f(S4.parts[m.id] ?? 0)}</p><p class="${ok ? "ok" : "no"}">필요 전투력 ${f(m.need)}</p></div></section>`;
        }).join("")}
      <h2>기록</h2><p class="log">토벌 ${f(S4.total)}마리 · 제작 ${f(S4.crafted)}개 · 함께한 시간 ${Math.floor(S4.play / 60)}분</p>`;
      },
      bless: () => ""
    };
    const info = () => {
      const odds = D2.oreOdds(S4.mineOpen), pc = (v) => {
        const n = v * 100;
        return n > 0 && n < 1 ? "1% 미만" : `${Math.round(n)}%`;
      }, rank = D2.rankOf(S4), st = D2.stats(S4), new_ = D2.MINES[S4.mineOpen - 1].ore, hit = (k) => {
        const n = D2.hitsOf(S4, k);
        return `<b class="${n < 3 ? "ok" : n > 9 ? "no" : ""}">${n > 999 ? "999+" : n}번</b>`;
      };
      ui.modal(`<div class="left"><section class="row">${icon(st.bolt ? "bolt" : "burst", 0, 33)}<div class="grow"><h3>${D2.RANKS[Math.min(7, rank)]}의 천벌 <small>위력 ${f(D2.divinity(S4))}</small></h3><p>흙 ${hit(1)} · 돌 ${hit(2)} · ${new_} ${hit(2 + S4.mineOpen)}</p>${st.dwarf ? `<p>드워프 ${D2.dwarfCount(S4)}명이 함께 팝니다</p>` : ""}</div></section>
      <section class="row"><div class="grow"><h3>블랙홀 ${D2.holeLevel(S4) + 1}단계 <small>광석과 신성석 +${D2.holeLevel(S4) * 10}%</small></h3><p>${D2.HOLE_AT[D2.holeLevel(S4)] ? `지층 ${D2.HOLE_AT[D2.holeLevel(S4)]}개를 삼키면 더 자랍니다 (지금 ${S4.layer - 1}개)` : "끝까지 자랐습니다"}</p></div></section>
      <h2>묻힌 광석</h2><div class="mines">${D2.MINES.map((m, i) => i < S4.mineOpen ? `<div class="mine">${icon("ore", i, 33)}<span>${m.ore} <small>${pc(odds[i])}</small></span></div>` : `<div class="mine off">${icon("ore", i, 33)}<span>${i === S4.mineOpen ? m.ore : "???"}<small>${i === S4.mineOpen ? "능력 창에서 열기" : ""}</small></span></div>`).join("")}</div></div><button class="btn gold" data-act="close">닫기</button>`);
    };
    const tree = createTree(G2, D2), roll = (i) => {
      const r = G2.roll(i);
      if (!r) return;
      rolled = r;
      clearTimeout(roll.t);
      roll.t = setTimeout(() => {
        rolled = null;
      }, 900);
    };
    roll.t = 0;
    const ACT2 = { info, vein: () => {
      const n = D2.NODE[`vein${S4.mineOpen}`];
      if (!n) return info();
      G2.setTab("bless");
      const at = !S4.tree[n.from[0]] ? D2.NODES.filter((q) => D2.reachable(S4, q) && D2.NODE[n.from[0]].from.concat(n.from[0]).includes(q.id))[0] : null;
      tree.reveal((at ?? n).id);
    }, unlock: tree.unlock, zin: () => tree.zoom(1), zout: () => tree.zoom(-1), rollLow: () => roll(D2.lowSlot(S4)), build: G2.build, tower: G2.tower, setup: () => setup(), reset: () => setup(true), wipe: G2.wipe, sound: () => {
      G2.setSound(!S4.sound);
      setup();
    }, close: () => {
      $2("#modal").hidden = true;
    } };
    const ACT1 = { roll: (v) => roll(+v), ask: (v) => {
      const [id, n] = v.split("/");
      G2.request(id, +(n ?? 1));
    }, node: tree.pick, branch: tree.jump, tab: (v) => {
      G2.setTab(v);
    } };
    document.addEventListener("click", (e) => {
      const b = (
        /** @type {HTMLElement} */
        e.target.closest?.("[data-act]")
      );
      if (!b || /** @type {any} */
      b.disabled) return;
      G2.touch();
      const [a, v] = b.dataset.act.split(":");
      if (v !== void 0) ACT1[a]?.(v);
      else ACT2[a]?.();
      down = false;
      draw2(true);
    });
    document.addEventListener("pointerdown", (e) => {
      if (
        /** @type {HTMLElement} */
        e.target.closest?.("#panel")
      ) down = true;
    });
    for (const t of ["pointerup", "pointercancel"]) document.addEventListener(t, () => setTimeout(() => {
      down = false;
    }, 60));
    const F = G2.field, view = $2("#view"), stick = $2("#stick"), knob = (
      /** @type {HTMLElement} */
      stick.firstElementChild
    );
    let finger = (
      /** @type {any} */
      null
    ), thumb = (
      /** @type {any} */
      null
    );
    const cell = (e) => {
      const b = view.getBoundingClientRect(), k = b.width / G2.viewW;
      return [(e.clientX - b.left) / k + (240 - G2.viewW) / 2 - 14, (e.clientY - b.top) / k - G2.sky - 114];
    }, inside = ([x, y]) => x > -6 && x < 218 && y > -6 && y < 118;
    const tilt = (e) => {
      const b = stick.getBoundingClientRect(), R6 = b.width / 2, x = (e.clientX - b.left - R6) / R6, y = (e.clientY - b.top - R6) / R6, l = Math.hypot(x, y), q = l > 1 ? 1 / l : 1, v = l < 0.12 ? 0 : 1;
      knob.style.transform = `translate(${x * q * R6 * 0.62}px, ${y * q * R6 * 0.62}px)`;
      F.push(x * q * v, y * q * v);
    };
    const rest2 = () => {
      thumb = null;
      knob.style.transform = "";
      stick.classList.remove("on");
      F.push(0, 0);
    };
    stick.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      G2.touch();
      thumb = e.pointerId;
      stick.classList.add("on");
      tilt(e);
    });
    $2("#stage").addEventListener("pointerdown", (e) => {
      if (
        /** @type {HTMLElement} */
        e.target.closest("button")
      ) return;
      G2.touch();
      if (G2.wheel.on) {
        G2.wheel.hurry();
        return;
      }
      if (S4.tab !== "mine") return;
      e.preventDefault();
      const c = cell(e);
      if (!inside(c)) return;
      finger = e.pointerId;
      F.move(...c);
    });
    addEventListener("pointermove", (e) => {
      if (e.pointerId === thumb) {
        tilt(e);
        return;
      }
      if (S4.tab !== "mine" || !$2("#modal").hidden) return;
      const c = cell(e);
      if (e.pointerId === finger || e.pointerType === "mouse" && inside(c)) F.move(...c);
    });
    for (const n of ["pointerup", "pointercancel"]) addEventListener(n, (e) => {
      const id = (
        /** @type {PointerEvent} */
        e.pointerId
      );
      if (id === finger) finger = null;
      if (id === thumb) rest2();
    });
    const DIR2 = { KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1] }, keys = /* @__PURE__ */ new Set(), steer = () => {
      let x = 0, y = 0;
      for (const k of keys) {
        x += DIR2[k][0];
        y += DIR2[k][1];
      }
      const l = Math.hypot(x, y) || 1;
      F.push(x / l, y / l);
    };
    addEventListener("blur", () => {
      finger = null;
      keys.clear();
      rest2();
    });
    document.addEventListener("keyup", (e) => {
      if (keys.delete(e.code)) steer();
    });
    if (matchMedia("(any-pointer: coarse)").matches) $2("#app").classList.add("touch");
    addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") $2("#app").classList.add("touch");
    }, true);
    document.addEventListener("keydown", (e) => {
      if (e.code === "Escape" && !$2("#modal").hidden) {
        $2("#modal").hidden = true;
        return;
      }
      if (e.repeat || !$2("#modal").hidden) return;
      if (S4.tab === "bless" && !/^Digit/.test(e.code)) return;
      const t = (
        /** @type {HTMLElement} */
        e.target
      ), ctl = t.closest?.("button");
      if (DIR2[e.code] && S4.tab === "mine" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        G2.touch();
        keys.add(e.code);
        steer();
        return;
      }
      if ((e.code === "Space" || e.code === "Enter") && !ctl) {
        e.preventDefault();
        G2.touch();
        G2.wheel.hurry();
      } else if (/^Digit[1-4]$/.test(e.code)) {
        ACT1.tab(TABS[+e.code[5] - 1][0]);
        draw2(true);
      }
    });
    $2("#tabs").innerHTML = TABS.map(([k, n]) => `<button data-act="tab:${k}" data-tab="${k}"><span>${n}</span><i></i></button>`).join("");
    const set = (sel, t) => {
      const e = $2(sel);
      if (e.textContent !== t) e.textContent = t;
    }, html = (sel, t) => {
      const e = $2(sel);
      if (e.dataset.h !== t) {
        e.dataset.h = t;
        e.innerHTML = t;
      }
    }, show = (sel, v) => {
      const e = $2(sel);
      if (e.hidden === v) e.hidden = !v;
    };
    const warm = (keys2) => {
      if (keys2.length) setTimeout(() => {
        PAGES[keys2[0]]();
        warm(keys2.slice(1));
      }, 350);
    };
    function draw2(force) {
      tree.draw();
      const P = D2.power(S4), tab = S4.tab, J = S4.forging;
      html("#coins", `<span title="신성석">${icon("stone", 0, 22)}<em>신성석</em> <b>${f(S4.stone)}</b></span>`);
      set("#power", f(P));
      set("#stones", f(S4.stone));
      html("#h-stone", icon("stone", 0, 22));
      const m = G2.B.mon, hu = S4.hunt, bs = G2.B.state;
      set("#where", G2.B.climb && (G2.B.away || bs === "wait") ? `마왕의 탑 ${m.floor}층 · ${m.name}` : G2.B.away || bs === "wait" && hu ? `${D2.REGIONS[m.region - 1].name} · ${m.name}${hu && hu.id !== "demon" ? ` ${Math.min(hu.got, hu.want)}/${hu.want}` : ""}` : `${D2.placeName(S4)} · ${bs === "home" ? G2.B.mood === "train" ? "수련 중" : "쉬는 중" : bs === "return" ? "귀환" : "출발"}`);
      set("#hint", G2.advice());
      show("#a-forge", tab === "forge");
      show("#pile", tab === "mine");
      {
        const cell2 = (k, i, n, name) => `<span title="${name}"${n > 0 ? "" : ' class="none"'}>${icon(k, i, 22)}<b>${f(n)}</b></span>`, l = [cell2("stone", 0, S4.pile.stone, "신성석"), ...S4.pile.ore.slice(0, S4.mineOpen).map((n, i) => cell2("ore", i, n, D2.MINES[i].ore))];
        html("#pile", l.join(""));
        $2("#pile").style.setProperty("--n", `${Math.min(4, l.length)}`);
      }
      if (tab === "mine") {
        const done = F.done, vein = D2.NODE[`vein${S4.mineOpen}`], rank = vein && !S4.tree[vein.from[0]] ? D2.NODE[vein.from[0]] : null;
        set("#d-hint", S4.layer < 2 && S4.pile.ore[0] < 20 && S4.mineOpen < 2 ? `천벌은 저절로 떨어집니다. ${$2("#app").classList.contains("touch") ? "조이스틱으로" : "마우스나 WASD로"} 광맥을 겨누세요.` : G2.advice());
        set("#m-name", `지층 ${f(S4.layer)}`);
        set("#m-side", F.ending ? "무너집니다!" : `붕괴까지 ${100 - Math.floor(done * 100)}%`);
        $2("#m-bar").style.width = `${F.ending ? 100 : done * 100}%`;
        const can = vein && !rank && S4.stone >= vein.cost;
        set("#l-name", vein ? vein.name : "모든 광맥을 열었습니다");
        set("#l-side", !vein ? "" : rank ? `'${rank.name}' 다음에` : can ? "지금 열기" : `${$2("#app").classList.contains("compact") ? "" : "신성석 "}${f(S4.stone)}/${f(vein.cost)}`);
        $2("#l-bar").style.width = `${vein ? rank ? 0 : Math.min(100, S4.stone / vein.cost * 100) : 100}%`;
        $2(".gauge.lv").classList.toggle("can", !!can);
      }
      if (tab === "forge") {
        const g = S4.gift, F02 = S4.furnace, it = J ?? g;
        set("#f-name", it ? D2.fullName({ ...it, plus: J ? D2.plusNow(J) : it.plus }) : "모루가 비었습니다");
        set("#f-side", J ? J.t / J.dur < 0.55 ? "두드리는 중" : J.t / J.dur < 0.92 ? "강화하는 중" : "담금질하는 중" : g ? `${D2.QUALITY[g.q].name} · 용사를 기다립니다` : D2.plan(S4) ? "재료를 기다립니다" : "모두 만들었습니다");
        put("#f-heat", "width", `${J ? Math.min(100, J.t / J.dur * 100) : g ? 100 : 0}%`);
        set("#s-name", F02.n ? `${D2.MINES[F02.metal].ore} 주괴 ${F02.n}개` : "용광로가 비었습니다");
        set("#s-side", F02.n ? "녹이는 중" : "룰렛에서 떨어질 광석을 기다립니다");
      }
      const dot = { mine: false, forge: S4.dice > 0 && Math.min(...S4.wheel) < D2.TOP_MUL, hero: D2.canBuild(S4) || P >= D2.MON.demon.need && !S4.won || G2.B.free && !S4.hunt && D2.canClimb(S4), bless: D2.NODES.some((x) => D2.canUnlock(S4, x)) };
      for (const [k] of TABS) {
        const b = $2(`[data-tab=${k}]`);
        b.setAttribute("aria-pressed", String(k === tab));
        b.classList.toggle("dot", !!dot[k]);
      }
      if (down && !force) return;
      const h = PAGES[tab]();
      if (h === last2) return;
      last2 = h;
      const key = (
        /** @type {HTMLElement} */
        document.activeElement?.dataset?.key
      ), p = $2("#panel");
      p.innerHTML = h;
      if (tab !== lastTab) {
        $2("#scroll").scrollTop = 0;
        lastTab = tab;
      }
      if (key) p.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
    }
    const wrote = {};
    const put = (sel, k, v) => {
      const id = sel + k;
      if (wrote[id] !== v) {
        wrote[id] = v;
        $2(sel).style[k] = v;
      }
    };
    let sayT = 0, sayW = 0;
    function follow() {
      const c = $2("#view"), k = c.offsetWidth / G2.viewW, off = (240 - G2.viewW) / 2, x = c.offsetLeft + (G2.heroX() - off) * k, half = sayW / 2, X = Math.max(c.offsetLeft + half + 4, Math.min(c.offsetLeft + c.offsetWidth - half - 4, x));
      $2("#say").style.transform = `translate(${Math.round(X - half)}px, ${Math.round(Math.max(40, c.offsetTop + (50 + G2.sky) * k))}px) translateY(-100%)`;
      $2("#say").style.setProperty("--tail", `${Math.round(Math.max(10, Math.min(sayW - 10, half + x - X)))}px`);
    }
    function frame() {
      if (sayT > 0) {
        if (--sayT <= 0) $2("#say").hidden = true;
        else follow();
      }
      if (S4.tab === "forge") {
        const F1 = S4.furnace;
        put("#heat", "width", `${F1.n ? Math.min(100, F1.heat * 100) : 0}%`);
      }
      if (++acc % 9 === 0) draw2(false);
      if (acc % 60 === 5) fit();
      requestAnimationFrame(frame);
    }
    const CROP = { forge: [-4, 100], hero: [6, 104], bless: [6, 104] }, wide = () => innerWidth >= innerHeight;
    const room = () => {
      const a = $2("#app"), t = $2("#tabs"), h = a.clientHeight - parseFloat(getComputedStyle(a).paddingTop);
      return wide() ? [a.clientWidth - t.offsetWidth, h] : [a.clientWidth, h - t.offsetHeight];
    };
    const fit = () => {
      const a = $2("#app"), st = $2("#stage"), c = (
        /** @type {HTMLCanvasElement} */
        view
      ), d = devicePixelRatio || 1, mine = S4.tab === "mine", side = wide();
      a.classList.toggle("mining", mine);
      a.classList.toggle("wide", side);
      $2("#dock").hidden = !mine;
      $2("#where").hidden = !mine && S4.tab !== "hero";
      $2("#side").hidden = mine || S4.tab === "bless";
      G2.refit?.();
      const [w, rh] = room(), full = G2.viewH, y0 = mine ? 0 : CROP[S4.tab][0] + G2.sky, n = mine ? full : CROP[S4.tab][1] + G2.sky - y0, h = mine ? rh : rh * 0.34;
      if (w < 1 || h < 1) return;
      const m = Math.min(w * d / G2.viewW, h * d / n), k = m >= 1 ? Math.floor(m) : 1, css = m >= 1 ? k / d : m / d, cw = G2.viewW * css, ch = n * css;
      st.style.height = `${mine ? rh : Math.ceil(ch)}px`;
      if (c.width !== G2.viewW || c.height !== full) {
        c.width = G2.viewW;
        c.height = full;
      }
      c.style.width = `${cw}px`;
      c.style.height = `${full * css}px`;
      const x = Math.round((w - cw) / 2 * d) / d, y = mine ? Math.round(Math.max(0, h - ch) / 2 * d) / d : 0;
      c.style.left = `${x}px`;
      c.style.top = `${y - y0 * css}px`;
      st.style.setProperty("--bx", `${x}px`);
      st.style.setProperty("--by", `${y}px`);
      st.style.setProperty("--sky", `${y + (96 + G2.sky - y0) * css}px`);
      {
        const e = $2("#pile");
        const top = y + (FY + 24 + G2.sky) * css, end = side ? h : h - 108, low = mine && end - top < 54;
        e.style.left = `${x + cw / 2}px`;
        e.style.top = `${Math.round(top + (low ? 0 : 5))}px`;
        e.style.setProperty("--w", `${cw - 8}px`);
        e.classList.toggle("low", low);
        a.classList.toggle("tight", low && !side);
        const q = Math.min(css, (w - 20) / 196, (rh - 130) / 150), z = q * d >= 1 ? Math.floor(q * d) / d : q, v = $2("#w-view");
        v.style.width = `${196 * z}px`;
        v.style.height = `${150 * z}px`;
        $2("#w-sum").style.width = `${Math.min(w - 20, Math.max(280, 196 * z))}px`;
      }
      if (mine) {
        const low = h - y - (238 + G2.sky) * css;
        a.style.setProperty("--gap", `${x}px`);
        a.classList.toggle("compact", !side && low < 96);
      }
    };
    new ResizeObserver(() => fit()).observe($2("#app"));
    const ui = {
      fit,
      room,
      tree,
      /** 룰렛 창의 글: 붓기 전, 불어난 뒤, 신성석 */
      wheel(r, k) {
        if (k === "end") {
          $2("#wheel").hidden = true;
          return;
        }
        if (k === "pour") {
          $2("#wheel").hidden = false;
          fit();
        }
        const up = k !== "pour";
        $2("#w-sum").innerHTML = `${r.from.map((n, i) => n ? `<span>${icon("ore", i, 22)}${f(n)}${up ? ` <b>${f(r.ore[i])}</b>` : ""}</span>` : "").reverse().join("")}<span class="st2">${icon("stone", 0, 22)}${k === "coin" ? `<b class="coin">+${f(r.stone)}</b>` : up ? `<b>${f(r.stone)}</b>` : f(r.fromStone)}</span>`;
      },
      veil(v, sky) {
        const e = $2("#veil");
        e.classList.toggle("sky", !!sky);
        e.classList.toggle("on", v);
      },
      hush() {
        sayT = 0;
        $2("#say").hidden = true;
      },
      /** 용사의 말풍선. 용사를 따라다닙니다 */
      say(text) {
        if (S4.tab === "bless" || G2.heroX() < -20 || G2.heroX() > 260) return;
        const e = $2("#say");
        e.textContent = text;
        e.hidden = false;
        sayT = 2.6 * 60;
        e.classList.remove("in");
        void e.offsetWidth;
        e.classList.add("in");
        sayW = e.offsetWidth;
        follow();
      },
      pop(text, x, y, cls = "") {
        const box2 = $2("#pops");
        if (box2.children.length > 5) box2.firstElementChild.remove();
        for (const o of box2.children) if (
          /** @type {any} */
          o.dataset.y === String(y)
        ) o.remove();
        const e = document.createElement("div");
        e.className = `pop ${cls}`;
        e.dataset.y = String(y);
        e.textContent = text;
        e.style.top = `${y}%`;
        box2.append(e);
        setTimeout(() => e.remove(), calm2 ? 1500 : 1300);
        void x;
      },
      modal(h) {
        $2("#sheet").innerHTML = h;
        $2("#modal").hidden = false;
        $2("#sheet").querySelector("button")?.focus();
      },
      ending() {
        ui.modal(`${face("demon")}<h1>마왕을 토벌했습니다</h1><p>당신이 벼린 장비를 두른 용사가 마왕의 뿔을 바쳤습니다. 세상에 여명이 찾아옵니다.</p><p class="log">${Math.floor(S4.play / 60)}분 동안 몬스터 ${f(S4.total)}마리를 토벌하고 장비 ${f(S4.crafted)}개를 만들었습니다.</p><button class="btn gold" data-act="close">계속 다스리기</button>`);
      },
      /** 화면 위쪽의 알림: 빈 글이면 지웁니다. reload면 새로고침 단추를 답니다 */
      trouble(text, reload = false) {
        const d = $2("#trouble");
        d.textContent = text;
        d.hidden = !text;
        if (!text) return;
        const b = document.createElement("button");
        b.textContent = reload ? "새로고침" : "닫기";
        b.onclick = () => {
          if (reload) location.reload();
          else d.hidden = true;
        };
        d.append(b);
      },
      start() {
        $2("#loading").hidden = true;
        fit();
        draw2(true);
        frame();
        warm(Object.keys(PAGES));
        tree.show(S4.tab === "bless");
        if (S4.news !== void 0) {
          const n = S4.news;
          delete S4.news;
          if (!S4.refund) {
            ui.modal(`<h1>대장장이가 왔습니다</h1><p>이제 녹이고 벼리는 일은 지상의 대장장이가 알아서 합니다. 캔 광물은 블랙홀 옆에 쌓였다가, 지반이 무너지면 룰렛에서 불어나 대장간 굴뚝으로 떨어집니다.</p>${n ? `<p>지금까지 만든 장비만큼 주사위를 드립니다. 대장간에서 룰렛 칸을 굴리세요.</p><p class="haul">${icon("dice", 0, 33)} 주사위 +${n}</p>` : ""}<button class="btn gold" data-act="close">시작하기</button>`);
            return;
          }
        }
        if (S4.refund) {
          const b = S4.refund;
          delete S4.refund;
          ui.modal(b.make ? `<h1>천벌 채굴</h1><p>이제 땅을 직접 내리쳐 광석을 캡니다. 천벌은 저절로 떨어지니, 조이스틱이나 마우스로 광맥을 겨누세요. 사라진 능력에 쓰신 신성석은 돌려드립니다.</p><p class="haul">${icon("stone", 0, 33)} 신성석 +${f(b.stone)}</p><button class="btn gold" data-act="close">받기</button>` : `<h1>${b.old ? "능력 나무가 열렸습니다" : "재화가 하나가 되었습니다"}</h1><p>${b.old ? "예전 강화가 능력 나무로 바뀌었습니다. 쓰셨던 재화와 신앙을" : "이제 능력은 모두 신성석으로 해금합니다. 가지고 계시던 신앙을"} 신성석으로 바꿔 드립니다.</p><p class="haul">${icon("stone", 0, 33)} 신성석 +${f(b.stone)}</p><button class="btn gold" data-act="close">받기</button>`);
          return;
        }
        const a = G2.away;
        if (a) {
          G2.away = null;
          ui.modal(`<h1>용사가 기다렸습니다</h1><p>자리를 비운 ${a.sec >= 3600 ? `${Math.floor(a.sec / 3600)}시간 ` : ""}${Math.floor(a.sec % 3600 / 60)}분 동안의 수확입니다.</p><p class="haul">${a.got.map(([id, n]) => `${icon(id, 0, 33)} ${D2.MON[id].part} +${f(n)}<br>`).join("")}${a.ore.map(([i, n]) => `${icon("ore", i, 33)} ${D2.MINES[i].ore} 광석 +${f(n)}<br>`).join("")}</p>${a.ore.length ? "<p>드워프가 캔 광석은 블랙홀 옆에 쌓여 있습니다.</p>" : ""}<button class="btn gold" data-act="close">받기</button>`);
        }
      }
    };
    return ui;
  }

  // src/sfx.js
  var ac = null;
  var out3 = null;
  var noiseBuf = null;
  var last = {};
  var sfx = {
    on: true,
    wake() {
      if (ac || !this.on) {
        ac?.resume?.();
        return;
      }
      try {
        ac = new AudioContext();
        out3 = ac.createDynamicsCompressor();
        const g = ac.createGain();
        g.gain.value = 0.5;
        out3.connect(g).connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.6, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch {
        ac = null;
      }
    },
    set(v) {
      this.on = v;
      if (ac) v ? ac.resume() : ac.suspend();
      else if (v) this.wake();
    },
    tone(f0, f1, dur, type = "square", vol = 0.12, at = 0) {
      const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(8e-4, t + dur);
      o.connect(g).connect(out3);
      o.start(t);
      o.stop(t + dur);
    },
    hiss(freq, dur, vol = 0.12, q = 1, at = 0) {
      const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf;
      f.type = "bandpass";
      f.frequency.value = freq;
      f.Q.value = q;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(8e-4, t + dur);
      s.connect(f).connect(g).connect(out3);
      s.start(t, Math.random() * 0.2);
      s.stop(t + dur);
    },
    play(n, a = 0) {
      if (!ac || !this.on || ac.state !== "running") return;
      const now2 = ac.currentTime;
      if (now2 - (last[n] ?? -1) < 0.035) return;
      last[n] = now2;
      const T = this.tone.bind(this), H2 = this.hiss.bind(this), up = 2 ** (Math.min(12, a) / 12), v = 0.94 + Math.random() * 0.12;
      if (n === "mine") {
        T(520 * up, 190, 0.09, "triangle", 0.3);
        H2(2600, 0.07, 0.25, 2);
      } else if (n === "perfect") {
        T(880 * up, 440, 0.12, "square", 0.1);
        T(1760 * up, 1700, 0.22, "sine", 0.13, 0.02);
        H2(3400, 0.1, 0.25, 2);
      } else if (n === "crack") {
        H2(1900 * v, 0.06, 0.3, 1.2);
        T(230 * v, 80, 0.09, "triangle", 0.3);
      } else if (n === "shatter") {
        T(150, 45, 0.16, "triangle", 0.42);
        H2(5200, 0.16, 0.32, 0.8);
        H2(3100, 0.09, 0.3, 1.5);
        [2637, 3520, 4186, 3136].forEach((f, i) => T(f * v, f * 0.96, 0.13, "sine", 0.06, 0.03 + i * 0.035));
      } else if (n === "quench") {
        H2(5200, 0.9, 0.4, 0.5);
        H2(2600, 1.3, 0.25, 0.6, 0.08);
        T(220, 70, 0.2, "triangle", 0.2);
      } else if (n === "miss") {
        T(170, 90, 0.14, "sawtooth", 0.1);
      } else if (n === "break") {
        H2(700, 0.32, 0.45, 0.7);
        T(160, 50, 0.25, "triangle", 0.35);
        [0, 4, 7, 12].forEach((s, i) => T(660 * 2 ** (s / 12), 640 * 2 ** (s / 12), 0.12, "square", 0.05, 0.06 + i * 0.05));
      } else if (n === "store") {
        T(784 * up, 1175 * up, 0.09, "triangle", 0.16);
        T(1568 * up, 1568 * up, 0.12, "sine", 0.07, 0.04);
      } else if (n === "poke") {
        H2(1700 * v, 0.05, 0.3, 1.2);
        T(260 * v, 90, 0.07, "triangle", 0.26);
        T(1240 * up, 1100 * up, 0.08, "sine", 0.05);
      } else if (n === "zap") {
        H2(5200, 0.05, 0.3, 0.8);
        H2(1300 * v, 0.14, 0.24, 0.7, 0.02);
        T(900 * v, 60, 0.13, "sawtooth", 0.05);
        T(140, 45, 0.14, "triangle", 0.28, 0.02);
      } else if (n === "gem") {
        const p = [2093, 2349, 2637, 3136][Math.floor(Math.random() * 4)];
        T(p, p * 0.98, 0.14, "sine", 0.06, 0.02);
      } else if (n === "boom") {
        T(130 * v, 28, 0.42, "triangle", 0.5);
        H2(260, 0.4, 0.5, 0.6);
        H2(2400, 0.12, 0.2, 0.8);
      } else if (n === "rumble") {
        H2(180, 0.4, 0.4, 0.6);
        T(90, 40, 0.3, "triangle", 0.2);
      } else if (n === "crash") {
        H2(150, 1, 0.6, 0.5);
        H2(900, 0.7, 0.25, 0.5, 0.05);
        T(110, 30, 0.8, "triangle", 0.4);
        [0, 4, 7, 12, 16].forEach((q, i) => T(523 * 2 ** (q / 12), 523 * 2 ** (q / 12), 0.25, "sine", 0.08, 0.35 + i * 0.07));
      } else if (n === "clang") {
        const k = v * (0.9 + a * 0.02);
        [1180, 1870, 2790, 3960].forEach((q, i) => T(q * k, q * k * 0.985, 0.3 - i * 0.05, i ? "sine" : "triangle", 0.1 - i * 0.018));
        H2(6200, 0.05, 0.3, 0.7);
        H2(3400, 0.16, 0.08, 0.6, 0.03);
      } else if (n === "big") {
        T(180 * v, 32, 0.34, "triangle", 0.55);
        H2(420, 0.26, 0.5, 0.6);
        H2(3600, 0.09, 0.32, 0.8);
        T(1568, 1175, 0.16, "square", 0.05, 0.01);
      } else if (n === "jackpot") {
        H2(4200, 0.5, 0.3, 0.6);
        T(150, 40, 0.3, "triangle", 0.45);
        [0, 4, 7, 12, 16, 19, 24].forEach((q, i) => T(659 * 2 ** (q / 12), 659 * 2 ** (q / 12), 0.26, i % 2 ? "sine" : "triangle", 0.12, 0.04 + i * 0.055));
      } else if (n === "pick") T(1900 * v, 1500, 0.04, "triangle", 0.045);
      else if (n === "bellows") H2(420, 0.25, 0.3, 0.8);
      else if (n === "pour") {
        H2(1200, 0.6, 0.25, 0.5);
        T(300, 700, 0.5, "sine", 0.12);
      } else if (n === "hammer") {
        T(1400 * up, 900, 0.25, "triangle", 0.22);
        T(2210 * up, 2100, 0.3, "sine", 0.08);
        H2(3e3, 0.05, 0.3, 2);
      } else if (n === "slash") H2(2800 * v, 0.06, 0.05, 1.5);
      else if (n === "hit") {
        T(260 * v, 90, 0.06, "square", 0.045);
        H2(1500, 0.05, 0.07, 1);
      } else if (n === "crit") {
        T(420 * v, 90, 0.1, "square", 0.08);
        H2(2200, 0.09, 0.13, 1);
      } else if (n === "slam") {
        T(120, 40, 0.2, "triangle", 0.25);
        H2(300, 0.15, 0.2, 0.7);
      } else if (n === "kill") T(500 * v, 1100, 0.09, "square", 0.04);
      else if (n === "hurt") T(200, 110, 0.1, "sawtooth", 0.07);
      else if (n === "buy") {
        T(520, 520, 0.07, "square", 0.08);
        T(780, 780, 0.12, "square", 0.08, 0.07);
      } else if (n === "level") [0, 4, 7, 12].forEach((s, i) => T(440 * 2 ** (s / 12), 440 * 2 ** (s / 12), 0.16, "triangle", 0.13, i * 0.07));
      else if (n === "gift") [0, 7, 12, 16, 19].forEach((s, i) => T(392 * 2 ** (s / 12), 392 * 2 ** (s / 12), 0.3, "triangle", 0.14, i * 0.09));
    }
  };

  // src/dig.js
  var GW = 212;
  var GH = 100;
  var OX2 = 14;
  var OY2 = 114;
  var DIRT = 1;
  var STONE2 = 2;
  var ORE = 3;
  var GOLDEN = 16;
  var HOLE = { x: GW / 2, y: GH + 11, r: 10 };
  var GRAINS = 5e3;
  var N = GW * GH;
  var clamp5 = (v, a, b) => Math.max(a, Math.min(b, v));
  var isOre = (k) => (k & 15) >= ORE;
  function createGround(S4, on, rnd = Math.random) {
    const kind = new Uint8Array(N), tone3 = new Uint8Array(N), seen = new Uint8Array(N), hurt = new Float32Array(N), heat = new Float32Array(N), volt = new Float32Array(N), mark = new Uint8Array(N), queue = new Int32Array(N);
    let solid = 0, total = 1, ores0 = 1, left = 0, cd = 0, dirty = false, checkT = 0, end = 0, blows = 0;
    const gx = new Float32Array(GRAINS), gy = new Float32Array(GRAINS), gt = new Float32Array(GRAINS), vx = new Float32Array(GRAINS), vy = new Float32Array(GRAINS), gk = new Uint8Array(GRAINS);
    let gn = 0;
    const bank = new Float64Array(12);
    const F = {
      kind,
      tone: tone3,
      seen,
      hurt,
      /** 이 시각(clock)까지 달아올라 빛납니다 */
      heat,
      /** 전류가 지나가는 시각 */
      volt,
      clock: 0,
      haul: 0,
      /** 묻힌 원석 */
      gem: (
        /** @type {any} */
        null
      ),
      meteors: (
        /** @type {any[]} */
        []
      ),
      dwarves: (
        /** @type {any[]} */
        []
      ),
      hand: { x: GW / 2, y: GH - 30, vx: 0, vy: 0, idle: 0, goal: (
        /** @type {any} */
        null
      ) },
      gx,
      gy,
      gt,
      gk,
      /** 날아가는 알갱이 수 */
      get grains() {
        return gn;
      },
      age: 0,
      /** 이번 지층에서 부순 정도 0~1: 땅을 충분히 부수거나 광석을 거의 다 캐면 1 */
      get done() {
        return clamp5(Math.max((1 - solid / total) / (1 - LEFT), (1 - left / ores0) / 0.85) / crust(S4), 0, 1);
      },
      get ending() {
        return end > 0;
      },
      /** 새 지층을 만듭니다 */
      layer() {
        kind.fill(DIRT);
        gn = 0;
        seen.fill(0);
        hurt.fill(0);
        heat.fill(0);
        volt.fill(0);
        F.age = 0;
        F.haul = 0;
        F.gem = S4.layer === 2 || S4.layer > 2 && rnd() < 0.34 ? { x: 24 + rnd() * (GW - 48), y: 16 + rnd() * (GH - 46), r: 9, hp: 8, max: 8, t: 9 } : null;
        const a = rnd() * 9, b = rnd() * 9;
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) tone3[y * GW + x] = clamp5(Math.floor((Math.sin((y + Math.sin(x * 0.045 + a) * 5 + Math.sin(x * 0.11 + b) * 2) * 0.33) + 1) * 1.1 + rnd() * 1.6), 0, 3);
        const blob = (x, y, r, k) => {
          const p = rnd() * 6;
          for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) {
            const X = Math.round(x + i), Y = Math.round(y + j);
            if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue;
            const t = Math.atan2(j, i);
            if (Math.hypot(i, j) <= r * (0.86 + 0.18 * Math.sin(t * 3 + p) + 0.1 * Math.sin(t * 5 + p))) kind[Y * GW + X] = k;
          }
        };
        for (let i = 0; i < 17; i++) blob(rnd() * GW, rnd() * GH, 3 + Math.floor(rnd() * 6), STONE2);
        const goal2 = N * 0.085 * (1 + stats(S4).vein);
        let n = 0;
        for (let guard = 0; n < goal2 && guard < 200; guard++) {
          const m = oreAt(S4, rnd), k = ORE + m + (rnd() < stats(S4).gold ? GOLDEN : 0);
          let x = rnd() * GW, y = rnd() * GH, t = rnd() * 6.3;
          for (let q = 8 + rnd() * 20; q > 0; q--) {
            for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
              const X = Math.round(x) + i, Y = Math.round(y) + j;
              if (X < 0 || Y < 0 || X >= GW || Y >= GH || i && j && rnd() < 0.55) continue;
              const c = Y * GW + X;
              if (!isOre(kind[c])) n++;
              kind[c] = k;
            }
            t += (rnd() - 0.5) * 1.3;
            x += Math.cos(t) * 1.6;
            y += Math.sin(t) * 1.2;
          }
        }
        solid = N;
        left = 0;
        for (let i = 0; i < N; i++) if (isOre(kind[i])) left++;
        ores0 = Math.max(1, left);
        total = solid;
        end = 0;
        dirty = false;
        look(HOLE.x, GH - 1, 38 + stats(S4).eye);
        F.dwarves.forEach((d, i) => {
          d.x = post(i);
          d.y = GH - 6;
          d.goal = -1;
        });
        on("layer");
      },
      /** 가까운 곳을 때립니다. 힘은 지금 위력의 몇 배인지 */
      hit(cx, cy, r, force, glow2 = true) {
        const p = divinity(S4) * force;
        let n = 0, ores = 0;
        const y0 = Math.max(0, Math.ceil(cy - r)), y1 = Math.min(GH - 1, Math.floor(cy + r)), x0 = Math.max(0, Math.ceil(cx - r)), x1 = Math.min(GW - 1, Math.floor(cx + r));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * GW + x, k = kind[i];
          if (!k) continue;
          const d = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
          if (d > 1) continue;
          if (glow2) heat[i] = F.clock + 0.2;
          hurt[i] += p * (1 - 0.45 * d) / hardOf(S4, k);
          if (hurt[i] >= 1) {
            kick(x - cx, y - cy, r);
            crumble(i, k);
            jx = jy = 0;
            n++;
            if (isOre(k)) ores++;
          }
        }
        if (n && glow2) {
          const R6 = r + 1.7;
          for (let y = Math.max(0, Math.ceil(cy - R6)); y <= Math.min(GH - 1, cy + R6); y++) for (let x = Math.max(0, Math.ceil(cx - R6)); x <= Math.min(GW - 1, cx + R6); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= R6 * R6) heat[y * GW + x] = F.clock + 0.42 + rnd() * 0.25;
        }
        if (n) {
          dirty = true;
          look(cx, cy, r + 6 + stats(S4).eye);
        }
        return { n, ores };
      },
      /** 천벌 한 번. 능력에 따라 번개가 튀고, 빛기둥이 서고, 운석이 떨어집니다 */
      strike(x, y) {
        if (end > 0) return;
        const st = stats(S4);
        cd = strikeEvery(S4);
        blows++;
        const big = blows > 5 && rnd() < 0.1, r = reach(S4) * (big ? 1.7 : 1);
        let { n, ores } = F.hit(x, y, r, big ? 3 : 1);
        const pts = [[x, y]];
        for (let b = 0; b < st.bolt; b++) {
          const [px2, py] = pts[pts.length - 1], q = nearOre(px2, py, 52, pts);
          if (!q) break;
          pts.push(q);
          const h = F.hit(q[0], q[1], r * 0.75, 0.8);
          n += h.n;
          ores += h.ores;
        }
        if (st.pillar) {
          const w = st.pillar === 1 ? 1.5 : 5;
          for (let j = 0; j < GH; j += 2) {
            const h = F.hit(x, j, w + 0.6, 0.7);
            n += h.n;
            ores += h.ores;
          }
        }
        const every = st.doom ? 1 : [0, 8, 4, 2][st.meteor];
        if (every && blows % every === 0) for (let i = st.doom ? 2 : 1; i > 0; i--) F.meteors.push({ x: clamp5(x + (rnd() - 0.5) * (i > 1 ? 150 : 24), 8, GW - 8), y: clamp5(y + (rnd() - 0.5) * 20, 6, GH - 6), t: -0.08 * (i - 1), side: rnd() < 0.5 ? -1 : 1 });
        let amps = 0;
        for (const [a, b] of pts) amps += conduct(a, b, r + 3, big ? 260 : 110);
        on("strike", { pts, n, ores, r, big, amps });
        if (pts.some(([a, b]) => tap(a, b, r))) crack(big ? 3 : 1);
      },
      /** 점검용: 칸 하나를 놓습니다 */
      put(x, y, k, free = false) {
        const i = y * GW + x;
        if (kind[i]) solid--;
        if (isOre(kind[i])) left--;
        if (isOre(k) && !free) left++;
        kind[i] = free ? 0 : k;
        if (free) grain(i, k);
        else if (k) solid++;
      },
      /** 조준점: 바로 옮기거나, 조이스틱과 키보드로 밉니다(길이 0~1) */
      move(x, y) {
        const h = F.hand;
        h.x = clamp5(x, 0, GW - 1);
        h.y = clamp5(y, 0, GH - 1);
        h.idle = 0;
      },
      push(x, y) {
        F.hand.vx = x;
        F.hand.vy = y;
      },
      /** 스스로 고른 자리: 원석, 보이는 광석 가운데 가장 가까운 곳, 그다음은 숨은 광석, 없으면 블랙홀에서 가까운 땅의 가장자리 */
      aim(from = F.hand) {
        if (F.gem && from === F.hand) return [Math.round(F.gem.x), Math.round(F.gem.y)];
        let c = -1, low = 1e9;
        for (let i = 0; i < N; i++) if ((kind[i] & 15) >= ORE) {
          const s = (i % GW - from.x) ** 2 + ((i / GW | 0) - from.y) ** 2 + (seen[i] ? 0 : 1e6);
          if (s < low) {
            low = s;
            c = i;
          }
        }
        if (c >= 0) return [c % GW, Math.floor(c / GW)];
        let b = null, best = 1e9;
        for (let k = 0; k < 400; k++) {
          const i = Math.floor(rnd() * N);
          if (!kind[i]) continue;
          const x = i % GW, y = Math.floor(i / GW), d = Math.abs(x - HOLE.x) + (GH - y) * 0.6 + (open2(x, y) ? 0 : 150);
          if (d < best) {
            best = d;
            b = [x, y];
          }
        }
        return b ?? [HOLE.x, 10];
      },
      tick(dt) {
        const st = stats(S4);
        cd = Math.max(0, cd - dt);
        F.age += dt;
        F.clock += dt;
        if (F.gem) F.gem.t += dt;
        if (end > 0) {
          if ((end -= dt) <= 0) {
            for (let i = 0; i < gn; i++) if (isOre(gk[i])) keep2(gk[i]);
            pay();
            const was = holeLevel(S4), age = F.age, haul = F.haul;
            S4.layer++;
            F.layer();
            on("next", { n: S4.layer - 1, age, haul, grew: holeLevel(S4) > was });
            return;
          }
        } else {
          const h = F.hand;
          if (h.vx || h.vy) F.move(h.x + h.vx * AIM_SPEED * dt, h.y + h.vy * AIM_SPEED * dt);
          else if ((h.idle += dt) > 1 && st.self && h.goal) {
            const dx = h.goal[0] - h.x, dy = h.goal[1] - h.y, l = Math.hypot(dx, dy), v = Math.min(1, AIM_SPEED * 1.5 * dt / (l || 1));
            h.x += dx * v;
            h.y += dy * v;
          }
          if (cd <= 0) {
            F.strike(h.x, h.y);
            if (st.self) h.goal = F.aim();
          }
        }
        for (let i = F.meteors.length - 1; i >= 0; i--) {
          const m = F.meteors[i];
          if ((m.t += dt) >= 0.3) {
            F.meteors.splice(i, 1);
            const r = 11 + reach(S4) * 1.15, h = F.hit(m.x, m.y, r, 3);
            on("boom", { x: m.x, y: m.y, r, n: h.n });
            if (tap(m.x, m.y, r)) crack(2);
          }
        }
        while (F.dwarves.length < dwarfCount(S4)) F.dwarves.push({ id: F.dwarves.length, x: post(F.dwarves.length), y: GH - 6, goal: -1, cool: rnd(), swing: 9, face: 1, walk: 0 });
        if (F.dwarves.length > dwarfCount(S4)) F.dwarves.length = dwarfCount(S4);
        if (end <= 0) for (const d of F.dwarves) work(d, dt);
        if (dirty && (checkT += dt) > 0.22) {
          checkT = 0;
          dirty = false;
          settle();
        }
        pull(dt);
        pay();
        if (end <= 0 && F.done >= 1) finish();
      }
    };
    function finish() {
      if (end > 0) return;
      if (F.gem) crack(99);
      const q = F.age < 6 ? 0.6 : 1;
      end = 1.6 * q;
      for (let i = 0; i < N; i++) if (kind[i]) crumble(i, kind[i], Math.hypot(i % GW - HOLE.x, (i / GW | 0) - HOLE.y) / 210 * q);
      on("clear", { n: S4.layer, age: F.age });
    }
    const tap = (x, y, r) => F.gem && end <= 0 && Math.hypot(x - F.gem.x, y - F.gem.y) < r + F.gem.r;
    function crack(n) {
      const g = F.gem;
      if (!g) return;
      g.hp -= n;
      g.t = 0;
      if (g.hp > 0) {
        on("gem", { x: g.x, y: g.y, k: 1 - g.hp / g.max });
        return;
      }
      F.gem = null;
      const k = ORE + S4.mineOpen - 1 + GOLDEN;
      for (let i = 0; i < 140; i++) {
        const a = rnd() * 6.3, q = 30 + rnd() * 190;
        jx = Math.cos(a) * q;
        jy = Math.sin(a) * q;
        grain(clamp5(Math.round(g.y + Math.sin(a) * 4), 0, GH - 1) * GW + clamp5(Math.round(g.x + Math.cos(a) * 4), 0, GW - 1), k, 0.25);
      }
      jx = jy = 0;
      for (let i = 0; i < N; i++) if (kind[i] && Math.hypot(i % GW - g.x, (i / GW | 0) - g.y) < g.r + 3) crumble(i, kind[i]);
      dirty = true;
      on("gem", { x: g.x, y: g.y, k: 1, broke: true });
    }
    let jx = 0, jy = 0;
    const kick = (x, y, r) => {
      const l = Math.sqrt(x * x + y * y) || 1, q = 25 + rnd() * 60 + r * 4;
      jx = x / l * q;
      jy = y / l * q - 20;
    };
    const post = (i) => HOLE.x + (i % 2 ? 1 : -1) * (24 + (i >> 1) * 21);
    const open2 = (x, y) => x > 0 && !kind[y * GW + x - 1] || x < GW - 1 && !kind[y * GW + x + 1] || y > 0 && !kind[(y - 1) * GW + x] || y < GH - 1 && !kind[(y + 1) * GW + x];
    function look(cx, cy, r) {
      for (let y = Math.max(0, Math.ceil(cy - r)); y <= Math.min(GH - 1, cy + r); y++) for (let x = Math.max(0, Math.ceil(cx - r)); x <= Math.min(GW - 1, cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) seen[y * GW + x] = 1;
    }
    function crumble(i, k, wait = 0) {
      solid--;
      hurt[i] = 0;
      kind[i] = 0;
      if (isOre(k)) left--;
      if (isOre(k) || rnd() < 0.5) grain(i, k, wait);
    }
    function grain(i, k, wait = 0) {
      if (gn >= GRAINS) {
        if (isOre(k)) keep2(k);
        return;
      }
      if (!isOre(k) && gn > GRAINS * 0.7) return;
      gx[gn] = i % GW;
      gy[gn] = i / GW | 0;
      gt[gn] = -wait - (jx || jy ? 0.1 : 0) - rnd() * 0.12;
      vx[gn] = jx;
      vy[gn] = jy;
      gk[gn++] = k;
    }
    function pull(dt) {
      for (let i = gn - 1; i >= 0; i--) {
        const a = gt[i] += dt;
        if (vx[i] || vy[i]) {
          const s = Math.max(0, 1 - 5 * dt);
          gx[i] = clamp5(gx[i] + vx[i] * dt, 0, GW - 1);
          gy[i] = Math.max(0, gy[i] + vy[i] * dt);
          vx[i] *= s;
          vy[i] *= s;
          if (a > 0.5) vx[i] = vy[i] = 0;
        }
        if (a <= 0) continue;
        const dx = HOLE.x - gx[i], dy = HOLE.y - gy[i], l = Math.sqrt(dx * dx + dy * dy) || 1, v = (14 + 260 * a) * dt;
        if (l < 4 || v >= l) {
          if (isOre(gk[i])) keep2(gk[i]);
          gn--;
          gx[i] = gx[gn];
          gy[i] = gy[gn];
          gt[i] = gt[gn];
          vx[i] = vx[gn];
          vy[i] = vy[gn];
          gk[i] = gk[gn];
          continue;
        }
        const w = l < 30 ? 0.9 : dx > 0 ? 0.4 : -0.4;
        gx[i] += (dx + dy * w) / l * v;
        gy[i] += (dy - dx * w) / l * v;
      }
    }
    function conduct(x, y, r, max) {
      mark.fill(0);
      let n = 0, h = 0;
      const add3 = (i, at) => {
        if (n < max && !mark[i] && isOre(kind[i])) {
          mark[i] = 1;
          volt[i] = at;
          seen[i] = 1;
          queue[n++] = i;
        }
      };
      for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(GH - 1, y + r); j++) for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(GW - 1, x + r); i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r) add3(j * GW + i, F.clock + 0.01);
      while (h < n) {
        const i = queue[h++], a = i % GW, at = volt[i] + 7e-3;
        for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
          const X = a + u, Y = (i / GW | 0) + v;
          if (X >= 0 && Y >= 0 && X < GW && Y < GH) add3(Y * GW + X, at);
        }
      }
      return n;
    }
    function nearOre(x, y, r, not = []) {
      let b = -1, best = r * r;
      for (let i = 0; i < N; i++) {
        if ((kind[i] & 15) < ORE) continue;
        const dx = i % GW - x, dy = (i / GW | 0) - y, d = dx * dx + dy * dy;
        if (d >= best) continue;
        if (not.some(([a, c]) => (i % GW - a) ** 2 + ((i / GW | 0) - c) ** 2 < 64)) continue;
        best = d;
        b = i;
      }
      return b < 0 ? null : [b % GW, Math.floor(b / GW)];
    }
    function settle() {
      mark.fill(0);
      let n = 0, h = 0;
      const add3 = (i) => {
        if (kind[i] && !mark[i]) {
          mark[i] = 1;
          queue[n++] = i;
        }
      };
      for (let x = 0; x < GW; x++) add3(x);
      for (let y = 0; y < GH; y++) {
        add3(y * GW);
        add3(y * GW + GW - 1);
      }
      while (h < n) {
        const i = queue[h++], x = i % GW;
        if (x) add3(i - 1);
        if (x < GW - 1) add3(i + 1);
        if (i >= GW) add3(i - GW);
        if (i < N - GW) add3(i + GW);
      }
      let c = 0, sx = 0, sy = 0;
      for (let i = 0; i < N; i++) if (kind[i] && !mark[i]) {
        c++;
        sx += i % GW;
        sy += i / GW | 0;
        crumble(i, kind[i]);
      }
      if (c > 30) on("fall", { n: c, x: sx / c, y: sy / c });
    }
    const keep2 = (k) => {
      bank[(k & 15) - ORE + (k & GOLDEN ? 6 : 0)]++;
    };
    function pay() {
      let ore = 0, stone = 0, best = -1, gold = false, count2 = 0;
      for (let k = 0; k < 12; k++) {
        const n = bank[k];
        if (!n) continue;
        bank[k] = 0;
        const m = k % 6, l = pieceLoot(S4, m, k > 5, rnd, n);
        S4.pile.ore[m] += l.ore;
        ore += l.ore;
        stone += l.stone;
        count2 += n;
        if (m >= best) best = m;
        if (k > 5) gold = true;
      }
      if (!count2) return;
      S4.pile.stone += stone;
      F.haul += ore;
      on("store", { m: best, gold, ore, stone, count: count2 });
    }
    function work(d, dt) {
      d.cool -= dt;
      d.swing += dt;
      d.walk = 0;
      if (d.goal < 0 || !kind[d.goal]) {
        if (d.cool > 0) return;
        const q = nearOre(d.x, d.y, 400, F.dwarves.filter((o) => o !== d && o.goal >= 0).map((o) => [o.goal % GW, Math.floor(o.goal / GW)])) ?? F.aim(d);
        d.goal = q[1] * GW + q[0];
        if (!kind[d.goal]) {
          d.goal = -1;
          d.cool = 0.2;
          return;
        }
      }
      const gx2 = d.goal % GW, gy2 = Math.floor(d.goal / GW), dx = gx2 - d.x, dy = gy2 - d.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      if (Math.abs(dx) > 1) d.face = dx > 0 ? 1 : -1;
      let block = l < 6, at = Math.min(l, 5);
      for (let k = 2; k <= 6 && !block; k += 2) for (const o of [-3, 0, 3]) {
        const x = Math.round(d.x + ux * k - uy * o), y = Math.round(d.y + uy * k + ux * o);
        if (x >= 0 && y >= 0 && x < GW && y < GH && kind[y * GW + x]) {
          block = true;
          at = Math.min(at, k);
          break;
        }
      }
      if (!block) {
        const v = Math.min(l, 26 * dt);
        d.x += ux * v;
        d.y += uy * v;
        d.walk = 1;
      } else if (d.cool <= 0) {
        d.cool = dwarfEvery(S4);
        d.swing = 0;
        const k = at, h = F.hit(d.x + ux * k, d.y + uy * k, dwarfReach(S4), dwarfForce(S4), false);
        on("dwarf", { d, x: d.x + ux * k, y: d.y + uy * k, n: h.n });
      }
    }
    F.finish = finish;
    F.layer();
    return F;
  }

  // src/dig-art.js
  var SOIL2 = [[4860980, 6963256, 8278080, 9725002, 12093536], [4206650, 5915720, 7231060, 8744034, 11441278], [2896968, 4082272, 5135988, 6583946, 9216174], [2046532, 2904664, 3827818, 5144700, 8170144], [3548750, 4994668, 6310022, 7888544, 10783942], [4857388, 7089204, 8929340, 10902088, 13798502]];
  var VOLT = [4892927, 10217727, 16777215];
  var ROCKY = [3420234, 5262440, 6578304, 8157336, 11052224];
  var DEEP2 = GH + 26;
  var img = new Uint32Array(GW * DEEP2);
  var lutKey = -1;
  var lut = (
    /** @type {any} */
    null
  );
  function drawGround(b, F, X, soil, t) {
    if (lutKey !== soil || lut.stamp !== b.stamp()) {
      const c = (r) => r.map((v) => b.color(v));
      lutKey = soil;
      lut = { stamp: b.stamp(), ink: b.color(INK), white: b.color(16777215), dirt: c(SOIL2[soil]), stone: c(ROCKY), gold: c(GOLD), fire: c(FIRE), volt: c(VOLT), ore: METAL.map((m) => c(m)) };
    }
    const { kind, tone: tone3, seen, hurt, heat, volt, clock } = F, w = Math.floor(t * 40) % 420, at = (r, i) => r[Math.max(0, Math.min(r.length - 1, i))];
    for (let y = 0, i = 0; y < GH; y++) for (let x = 0; x < GW; x++, i++) {
      const k = kind[i];
      if (!k) {
        img[i] = 0;
        continue;
      }
      const m = (k & 15) - 3, shine = Math.abs(x + y - w) < 2, tw = tone3[i], hot2 = heat[i] - clock, amp = clock - volt[i];
      if (m >= 0 && amp >= 0 && amp < 0.26 && volt[i]) {
        img[i] = lut.volt[amp < 0.05 ? 2 : amp < 0.13 ? 1 + (x * 3 + y * 5 & 1) : (x * 7 + y * 3) % 5 < 3 ? 0 : 1];
        continue;
      }
      if (hot2 > 0) {
        img[i] = hot2 > 0.4 ? lut.white : lut.fire[hot2 > 0.26 ? 4 : hot2 > 0.14 ? 3 : 1];
        continue;
      }
      if (m >= 0 && seen[i]) {
        const r2 = k & 16 ? lut.gold : lut.ore[m];
        img[i] = shine && tw > 1 ? lut.white : at(r2, y && !kind[i - GW] ? 4 : tw > 2 ? 4 : tw > 0 ? 3 : 2);
        continue;
      }
      const r = k === 2 ? lut.stone : lut.dirt;
      if (m >= 0 && shine && (x * 7 + y * 13) % 11 === 0) {
        img[i] = at(lut.dirt, 4);
        continue;
      }
      const up = y && !kind[i - GW], dn = y < GH - 1 && !kind[i + GW], lf = x && !kind[i - 1], rt = x < GW - 1 && !kind[i + 1];
      img[i] = dn || rt ? lut.ink : up || lf ? r[4] : hurt[i] > 0.55 && (x * 5 + y * 3) % 4 < 2 ? r[0] : k === 2 ? x && kind[i - 1] !== 2 || y && kind[i - GW] !== 2 ? r[4] : x < GW - 1 && kind[i + 1] !== 2 || y < GH - 1 && kind[i + GW] !== 2 ? r[0] : r[1 + (tw > 1 ? 1 : 0)] : r[1 + (tw > 2 ? 2 : tw > 0 ? 1 : 0)];
    }
    img.fill(0, GW * GH);
    const many = F.grains > 1500;
    for (let i = 0; i < F.grains; i++) {
      const x = Math.round(F.gx[i]), y = Math.round(F.gy[i]), k = F.gk[i];
      if (x < 0 || y < 0 || x >= GW || y >= DEEP2) continue;
      const m = (k & 15) - 3;
      if (m >= 0 && F.gt[i] > 0.15) {
        const dx = x - HOLE.x, dy = y - HOLE.y, l = Math.sqrt(dx * dx + dy * dy) || 1, r = k & 16 ? lut.gold : lut.ore[m];
        for (let q = many ? 1 : k & 16 ? 4 : 2; q > 0; q--) {
          const X2 = Math.round(x + dx / l * q), Y2 = Math.round(y + dy / l * q);
          if (X2 >= 0 && X2 < GW && Y2 >= 0 && Y2 < DEEP2) img[Y2 * GW + X2] = at(r, q > 1 ? 1 : 2);
        }
      }
      img[y * GW + x] = m >= 0 ? at(k & 16 ? lut.gold : lut.ore[m], 3 + (i & 1)) : at(k === 2 ? lut.stone : lut.dirt, 3 + (i & 1));
    }
    b.image(img, GW, DEEP2, X + OX2, OY2);
  }
  var HW = 95;
  var HH = 47;
  var hole = new Uint32Array(HW * HH);
  var DISK = [METAL[4][1], METAL[4][2], METAL[4][3], GOLD[2], GOLD[3], GOLD[4], HOLY[3]];
  function drawHole(b, fx, X, t, puff, lv, skip) {
    const cx = X + OX2 + HOLE.x, cy = OY2 + HOLE.y, R6 = HOLE.r + lv * 0.5 + puff * 2, A2 = R6 * 2.6, B2 = R6 * 0.95, ink2 = b.color(INK), black = b.color(328458), c = DISK.map((v) => b.color(v)), far = (R6 + 3.6) ** 2;
    if (!skip) {
      hole.fill(0);
      for (let j = 0, i = 0; j < HH; j++) for (let k = 0; k < HW; k++, i++) {
        const x = k - 47, y = j - 23, dd = x * x + y * y, u = x / A2, v = (y - x * 0.12) / B2, qq = u * u + v * v;
        if (dd > far && qq > 1.26) continue;
        const d = Math.sqrt(dd), q = Math.sqrt(qq), front = y - x * 0.12 > 0;
        if (q > 0.5 && q <= 1 && (front || d > R6)) {
          const w = Math.sin(Math.atan2(y / B2, x / A2) * 3 + q * 13 + t * 7), h = Math.max(0, Math.min(6, Math.floor((1 - q) * 11 + w * 1.3 + 0.6)));
          hole[i] = c[h];
        } else if (d <= R6) hole[i] = black;
        else if (d <= R6 + 1.2) hole[i] = c[6];
        else if (d <= R6 + 2.4) hole[i] = c[y < 0 ? 4 : 3];
        else if (d <= R6 + 3.6 || q <= 1.12) hole[i] = ink2;
      }
    }
    b.image(hole, HW, HH, cx - 47, cy - 23);
    for (let i = 0; i < 3; i++) fx.ring(cx, cy, R6 * (3.4 - i * 0.6) + puff * 5, R6 * (2.2 - i * 0.6), 11044064, 0.06 + puff * 0.06, 0.62);
  }
  function drawGem(b, fx, X, g, m, t) {
    const j = g.t < 0.18 ? Math.round(Math.sin(g.t * 90) * 2) : 0, x = Math.round(X + OX2 + g.x) + j, y = Math.round(OY2 + g.y), c = METAL[m], hit = g.t < 0.07, P = (p, v) => b.poly(p.map((q, i) => q + (i & 1 ? y : x)), hit ? 16777215 : v), n = g.max - g.hp;
    b.poly([-10, -2, -5, -10, 6, -10, 11, -2, 6, 8, 0, 11, -6, 8].map((q, i) => q + (i & 1 ? y : x)), INK);
    P([-8, -2, -4, -8, 5, -8, 9, -2, 5, 6, 0, 9, -5, 6], c[2]);
    P([-8, -2, -4, -8, -2, -2, 0, 9, -5, 6], c[3]);
    P([-4, -8, 5, -8, 3, -2, -2, -2], c[4]);
    P([3, -2, 9, -2, 5, 6, 0, 9], c[1]);
    for (let i = 0; i < Math.min(7, n); i++) {
      const a = i * 2.4 + 0.6;
      let px2 = x + Math.cos(a) * 2, py = y + Math.sin(a) * 2;
      for (let q = 0; q < 6; q++) {
        b.rect(Math.round(px2), Math.round(py), 1, 1, INK);
        px2 += Math.cos(a + (q % 2 ? 0.8 : -0.8));
        py += Math.sin(a + (q % 2 ? 0.8 : -0.8));
      }
    }
    const s = t * 0.8 % 1;
    if (s < 0.35) drawStar(b, x - 3, y - 6, Math.sin(s / 0.35 * Math.PI) * 4, 16777215);
    fx.ring(x, y, 13 + Math.sin(t * 4) * 1.5, 2, c[4], 0.35);
    if (n) fx.ring(x, y, 17, 3, 16762954, 0.12 + n / g.max * 0.4);
  }
  var oreColor = (m, gold) => (gold ? GOLD : METAL[m])[3];
  function drawDwarf(b, x, y, face, id, walk, busy2, swing2, t) {
    const { pal: pal3, body, ham, at } = DWARF_ART, W3 = body[0].length, step3 = walk ? Math.floor(t * 9 + id) % 2 : -1, breath = !walk && Math.floor(t * 1.6 + id * 0.7) % 2 ? 1 : 0, flip = face > 0, X = Math.round(x) - (W3 >> 1), Y = Math.round(y) - body.length + (walk ? 0 : 1), q = swing2 < 0.13 ? 2 : busy2 && !walk ? 1 : 0, h = ham[q], hx = at[q][0];
    stamp(b, { pal: pal3, rows: body }, X, Y, { flip, dy: (i, j) => j < 17 ? breath : walk && i < 11 === (step3 === 0) ? 1 : 0 });
    stamp(b, { pal: pal3, rows: h }, flip ? X + W3 - hx - h[0].length : X + hx, Y + at[q][1] + breath, { flip });
  }
  function drawBolt(fx, x0, y0, x1, y1, seed, a, w = 1, lean = false, c = VOLT[0], c2 = 15005951) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
    let px2 = x0, py = y0;
    for (let i = 1; i <= n; i++) {
      const u = i / n, r = i < n ? Math.sin(seed * 9.7 + i * 12.9) * 6.5 : 0, x = x0 + (x1 - x0) * u + r, y = y0 + (y1 - y0) * u + r * 0.4;
      if (!lean) fx.band(px2, py, x, y, 5 * w, 5 * w, c, a * 0.45);
      fx.band(px2, py, x, y, 1.6 * w, 1.6 * w, c2, a);
      px2 = x;
      py = y;
    }
  }
  function drawMeteor(b, fx, x, y, r, side, t, lean) {
    for (let i = lean ? 3 : 6, n = i; i > 0; i--) {
      const q = i / n, w = r * (1 - q * 0.8);
      fx.circle(x + side * q * r * 3 + Math.sin(t * 40 + i) * 2, y - q * r * 5, w, i < 3 ? 16702592 : i < 6 ? 16557132 : 15494204, 0.35 * (1 - q * 0.6));
    }
    if (!lean) fx.glow(x, y, r * 2, 16756800, 0.6);
    b.ellipse(x, y, r + 1, r + 1, 0, INK);
    b.ellipse(x, y, r, r, 0, FIRE[1]);
    b.ellipse(x - side * r * 0.2, y + r * 0.2, r * 0.75, r * 0.75, 0, STONE[0]);
    b.ellipse(x - side * r * 0.3, y + r * 0.35, r * 0.4, r * 0.4, 0, FIRE[3]);
  }
  function drawStar(b, x, y, r, c) {
    x = Math.round(x);
    y = Math.round(y);
    r = Math.round(r);
    if (r < 1) {
      b.rect(x, y, 1, 1, c);
      return;
    }
    b.rect(x - r, y, r * 2 + 1, 1, c);
    b.rect(x, y - r, 1, r * 2 + 1, c);
    if (r > 2) b.rect(x - 1, y - 1, 3, 3, c);
  }

  // src/forge-art.js
  var PW2 = 240;
  var PT2 = 28;
  var PH = 150;
  var HOUSE = { x: 38, y: GY - 72 };
  var CHIM = { x: HOUSE.x + 102, y: HOUSE.y };
  var FIRE_AT = { x: HOUSE.x + 64, y: HOUSE.y + 55 };
  var ANVIL = FIRE_AT.x;
  var TOP2 = HOUSE.y + 56;
  var SMITH = ANVIL + 22;
  function makePlate(layers, x) {
    const p = new Int32Array(PW2 * PH).fill(-1), all = [...layers].sort((a, b) => b.z - a.z);
    for (const l of all) {
      const par = Array.isArray(l.parallax) ? l.parallax[0] : l.parallax, s = Math.max(0, Math.min(l.width - PW2, Math.floor(x * par)));
      for (let j = 0; j < PH; j++) {
        const v = j - PT2, row = (v < 0 ? -v & 1 : v) * l.width + s;
        for (let i = 0; i < PW2; i++) {
          const q = row + i;
          if (l.albedo[q * 4 + 3] >= 128 || l.aux[q * 4]) p[j * PW2 + i] = l.albedo[q * 4] << 16 | l.albedo[q * 4 + 1] << 8 | l.albedo[q * 4 + 2];
        }
      }
    }
    stamp({ rect(X, Y, w, h, c) {
      X = Math.round(X);
      Y = Math.round(Y) + PT2;
      for (let j = Math.max(0, Y); j < Math.min(PH, Y + Math.round(h)); j++) for (let i = Math.max(0, X); i < Math.min(PW2, X + Math.round(w)); i++) p[j * PW2 + i] = c;
    } }, FORGE_ART, HOUSE.x, HOUSE.y);
    return p;
  }
  function drawSmith(b, x, y, pose, bob = 0) {
    const { pal: pal3, rest: rest2, up, down } = SMITH_ART, X = Math.round(x) - 10, Y = Math.round(y) - 29, dy = (i, j) => j < 23 ? bob : 0;
    if (pose === 1) stamp(b, { pal: pal3, rows: up }, X - 4, Y - 2);
    else {
      stamp(b, { pal: pal3, rows: rest2 }, X, Y, { dy });
      if (pose === 2) stamp(b, { pal: pal3, rows: down }, X + 5 - down[0].length, Y + 11 + bob);
    }
  }
  function drawIngots(b, X, m, n) {
    const c = METAL[m];
    for (let i = 0; i < Math.min(9, n); i++) {
      const r = i < 4 ? 0 : i < 7 ? 1 : 2, k = r ? i - (r === 1 ? 4 : 7) : i, x = X + r * 4 + k * 8, y = GY + 2 - (r + 1) * 4;
      b.rect(x - 1, y - 1, 9, 5, INK);
      b.rect(x, y, 7, 3, c[2]);
      b.rect(x + 1, y, 5, 1, c[4]);
      b.rect(x + 5, y + 1, 2, 2, c[1]);
    }
  }
  function drawFire(b, X, on, t) {
    const { x: cx, y } = FIRE_AT;
    for (let i = 0; i < 5; i++) {
      const a = Math.max(2, (5 + Math.sin(t * 9 + i * 2.1) * 2.5 + i * 7 % 3) * on), x = X + cx - 6 + i * 3;
      b.tri(x - 3, y, x + 3, y, x + Math.sin(t * 7 + i) * 2, y - a * 1.2, FIRE[2]);
      b.tri(x - 2, y, x + 2, y, x, y - a * 0.75, FIRE[4]);
    }
  }
  function drawSmoke(b, X, on, t, puff = 0) {
    const n = 3 + Math.round(puff * 5);
    for (let i = 0; i < n; i++) {
      const u = (t * (0.3 + puff * 0.4) + i / n) % 1, s = Math.round((u < 0.2 ? 3 : u < 0.7 ? 5 : 3) + puff * 3), x = Math.round(X + CHIM.x + Math.sin(u * 5 + i) * 3 + u * 9), y = Math.round(CHIM.y - 2 - u * (22 + puff * 14));
      if (!on && !puff) continue;
      const h = s >> 1, c = u < 0.5 ? HOLY[3] : HOLY[2];
      b.rect(x - h, y - h + 1, s + 1, Math.max(1, s - 1), c);
      if (s > 2) b.rect(x - h + 1, y - h, s - 1, s + 1, c);
      b.rect(x - h + 1, y + h, Math.max(1, s - 1), 1, HOLY[1]);
    }
  }
  var SMITH_COLORS = [...Object.values(SMITH_ART.pal), ...Object.values(FORGE_ART.pal)];

  // src/wheel.js
  var WW2 = 196;
  var WH = 150;
  var CX = 98;
  var CY = 92;
  var R3 = 86;
  var R1 = 76;
  var R22 = 32;
  var GATE = 20;
  var FLAT4 = 0.54;
  var TILT = -0.11;
  var SIDE3 = 9;
  var HOLE2 = 17;
  var TAU28 = Math.PI * 2;
  var CUT = CHIM.x - CX;
  var AT3 = { pour: 0.3, stop: 2.35, mul: 2.45, open: 3.2, scroll: 3.95, fall: 4.15, coin: 4.85, end: 5.6 };
  var HUE = { 1: [3420234, 4999272, 7104652], 1.5: [2908232, 4164184, 8176756], 2: [2903946, 4225216, 8829164], 3: [6042768, 9065668, 12883180], 4: [9847324, 14184492, 16298080], 5: [11039768, 15775792, 16773280] };
  var CT2 = Math.cos(TILT);
  var ST = Math.sin(TILT);
  var spot = (d, a) => {
    const u = Math.cos(a) * d, v = Math.sin(a) * d * FLAT4;
    return [CX + u * CT2 - v * ST, CY + u * ST + v * CT2];
  };
  var abgr2 = (c) => (4278190080 | (c & 255) << 16 | c & 65280 | c >> 16 & 255) >>> 0;
  var clamp6 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  var ease2 = (u) => 1 - (1 - u) ** 3;
  function createWheel(canvas, sfx2) {
    canvas.width = WW2;
    canvas.height = WH;
    const g = canvas.getContext("2d", { alpha: false }), img2 = g.createImageData(WW2, WH), out4 = new Uint32Array(img2.data.buffer);
    let dy = 0;
    const rect = (x, y, w, h, c, a = 1) => {
      x = Math.round(x);
      y = Math.round(y) + dy;
      const x0 = Math.max(0, x), x1 = Math.min(WW2, x + Math.round(w)), y1 = Math.min(WH, y + Math.round(h)), k = abgr2(c);
      if (x1 <= x0) return;
      for (let j = Math.max(0, y); j < y1; j++) {
        const r = j * WW2;
        if (a >= 1) {
          for (let i = r + x0; i < r + x1; i++) out4[i] = k;
          continue;
        }
        for (let i = r + x0; i < r + x1; i++) {
          const o = out4[i], m = (s) => (o >> s & 255) + ((k >> s & 255) - (o >> s & 255)) * a & 255;
          out4[i] = (4278190080 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0;
        }
      }
    };
    const ui = { width: WW2, height: WH, rect: (...a) => {
      rect(...a);
      return ui;
    }, bitmap(bits2, w, h, x, y, c, a = 1) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bits2[j * w + i]) rect(Math.round(x) + i, Math.round(y) + j, 1, 1, c, a);
      return ui;
    } };
    const brush = { rect, tri(ax, ay, bx, by, cx, cy, c) {
      const top = Math.min(ay, cy), h = Math.max(1, Math.round(ay - top));
      for (let j = 0; j < h; j++) {
        const u = j / h, l = cx + (ax - cx) * u, r = cx + (bx - cx) * u;
        rect(l, top + j, Math.max(1, r - l), 1, c);
      }
    } };
    const dist = new Float32Array(WW2 * WH), ang = new Float32Array(WW2 * WH), side = new Uint8Array(WW2 * WH), flat2 = (x, y) => {
      const X = x - CX, Y = y - CY;
      return [X * CT2 + Y * ST, (Y * CT2 - X * ST) / FLAT4];
    };
    for (let y = 0, i = 0; y < WH; y++) for (let x = 0; x < WW2; x++, i++) {
      let [u, v] = flat2(x, y);
      dist[i] = Math.hypot(u, v);
      if (dist[i] > R3) for (let k = 1; k <= SIDE3 + 1; k++) {
        const [a, b] = flat2(x, y - k);
        if (Math.hypot(a, b) <= R3) {
          side[i] = k;
          u = a;
          v = b;
          break;
        }
      }
      ang[i] = (Math.atan2(v, u) + TAU28) % TAU28;
    }
    const K = abgr2(INK), VOID = abgr2(328458), G2 = abgr2(GOLD[2]), G3 = abgr2(GOLD[3]), W0 = abgr2(WOOD[0]), I2 = abgr2(IRON[2]), I3 = abgr2(IRON[3]), I5 = abgr2(IRON[5]), FIRED = [G3, abgr2(GOLD[1])], list = (
      /** @type {any[]} */
      []
    );
    for (let i = 0; i < WW2 * WH; i++) {
      const d = dist[i], q = side[i];
      let kind = 0, c = INK;
      if (d > R3) {
        if (!q) {
          if (i + WW2 * 2 >= WW2 * WH || dist[i + WW2 * 2] > R3) continue;
        } else if (q <= SIDE3) {
          c = q === 1 ? WOOD[3] : q > 6 ? WOOD[0] : WOOD[1];
          kind = q > 2 && q < 7 ? 1 : 0;
        }
      } else if (d > R1 + 1.6) {
        c = d > R3 - 1.8 ? WOOD[4] ?? WOOD[3] : d < R1 + 3.4 ? WOOD[0] : WOOD[2];
        kind = d <= R3 - 1.8 && d >= R1 + 3.4 ? 2 : 0;
      } else if (d > R1) c = INK;
      else if (d > R22) kind = 3;
      else if (d > GATE + 2) {
        c = d > R22 - 2 ? GOLD[2] : d < GATE + 4 ? INK : WOOD[d > (R22 + GATE) / 2 ? 2 : 1];
        kind = d <= R22 - 2 && d >= GATE + 4 ? 3 : 0;
      } else if (d <= GATE + 0.4) kind = 4;
      list.push([i, kind, abgr2(c), d, ang[i] / TAU28, (ang[i] + d * 0.07) / TAU28 * 6]);
    }
    const N2 = list.length, col = (T, k) => T.from(list, (e) => e[k]), PX3 = col(Int32Array, 0), KIND = col(Uint8Array, 1), BASE = col(Uint32Array, 2), DIST = col(Float32Array, 3), TURN2 = col(Float32Array, 4), SWIRL = col(Float32Array, 5);
    const tint2 = (wheel) => {
      const C2 = new Uint32Array(wheel.length * 3);
      wheel.forEach((v, s) => {
        const h = HUE[v];
        C2[s * 3] = abgr2(h[0]);
        C2[s * 3 + 1] = abgr2(v === 1 && s & 1 ? h[0] : h[1]);
        C2[s * 3 + 2] = abgr2(h[2]);
      });
      return C2;
    };
    const stars = Array.from({ length: 60 }, (_, i) => [i * 73 % WW2, i * 131 % WH, i % 7 ? CAVE[2] : HOLY[0]]);
    let run = (
      /** @type {any} */
      null
    ), last2 = -1;
    const turn = (t) => run.w0 + TAU28 * 1.9 * ease2(clamp6(t / AT3.stop)), ore = (x, y, m, k = 0) => {
      const c = METAL[m];
      rect(x - 3, y - 2, 6, 5, INK);
      rect(x - 2, y - 3, 4, 7, INK);
      rect(x - 2, y - 1, 4, 3, c[2]);
      rect(x - 1, y - 2, 2, 5, c[2]);
      rect(x - 1, y - 2, 2, 1, c[4]);
      rect(x - 2, y - 1, 1, 2, c[3]);
      if (k) rect(x, y, 1, 1, 16777215);
    };
    function board(t) {
      const w = turn(t), n = run.wheel.length, open2 = ease2(clamp6((t - AT3.open) / 0.35)), lit = t > AT3.mul && t < AT3.open + 0.2, blink = Math.floor(t * 12) & 1, k = TAU28 / n;
      const C2 = tint2(run.wheel), hot2 = lit && blink, hole2 = open2 * GATE, ring2 = FIRED[Math.floor(t * 14) & 1], w1 = 1 - w % TAU28 / TAU28, lift = dy * WW2, end = WH * WW2;
      for (let q = 0; q < N2; q++) {
        const at = PX3[q] + lift;
        if (at < 0 || at >= end) continue;
        const kind = KIND[q];
        if (!kind) {
          out4[at] = BASE[q];
          continue;
        }
        if (kind === 4) {
          const d = DIST[q];
          if (d < hole2) {
            out4[at] = d < hole2 - 2.6 ? VOID : ring2;
            continue;
          }
          let p = SWIRL[q] + open2 * 1.5 / TAU28 * 6;
          p -= Math.floor(p);
          out4[at] = p < 0.08 ? K : p < 0.2 ? I5 : p > 0.8 ? I2 : I3;
          continue;
        }
        let f = TURN2[q] + w1;
        if (f >= 1) f -= 1;
        if (kind === 3) {
          const a = f * n, s = a | 0, r2 = a - s, e = (r2 < 0.5 ? r2 : 1 - r2) * DIST[q] * k;
          out4[at] = DIST[q] <= R22 ? e < 1 ? W0 : BASE[q] : e < 1.1 ? G2 : C2[s * 3 + (hot2 && run.wheel[s] > 1 ? 2 : DIST[q] > R1 - 3.5 ? 0 : 1)];
          continue;
        }
        const r = f * 24;
        out4[at] = Math.abs(r - (r | 0) - 0.5) < (kind === 1 ? 0.16 : 0.14) ? kind === 1 ? G2 : G3 : BASE[q];
      }
    }
    function digits(t) {
      const w = turn(t), n = run.wheel.length, k = TAU28 / n, lit = t > AT3.mul && t < AT3.open + 0.2, blink = Math.floor(t * 12) & 1;
      for (let s = 0; s < n; s++) {
        const [px2, py] = spot(62, w + (s + 0.5) * k), v = run.wheel[s], hot2 = lit && v > 1;
        font_exports.draw(ui, String(v), Math.round(px2), Math.round(py) - 4 - (hot2 ? 1 : 0), { font: v > 1 ? FONT_BOLD : FONT_UI, color: hot2 && blink ? 16777215 : v > 1 ? 16774860 : 11973071, outline: INK, align: "center" });
      }
    }
    function place2(b, t) {
      const at = t - b.t0;
      if (at < 0) return null;
      const [lx, ly] = spot(b.r0, b.a0);
      if (at < FALL2) {
        const u2 = at / FALL2;
        return [CX + b.dx + (lx - CX - b.dx) * u2, ly, (ly - HOLE2) * (1 - u2 * u2)];
      }
      const w = turn(t), n = run.wheel.length;
      if (b.rel === void 0) {
        b.rel = b.a0 - turn(b.t0 + FALL2);
        b.go = (((b.slot + 0.5 + b.off) * TAU28 / n - b.rel) % TAU28 + TAU28) % TAU28 - TAU28;
      }
      const v = clamp6(at - FALL2), u = ease2(v), q = clamp6((t - AT3.open - 0.12 - b.wait) / 0.4);
      if (q >= 1) return null;
      const [x, y] = spot((b.r0 + (b.r - b.r0) * u) * (1 - q * q), w + b.rel + b.go * u + q * 1.6);
      return [x, y + q * q * 3, Math.abs(Math.sin(v * Math.PI * 3)) * 15 * (1 - v) ** 2];
    }
    const shade = (x, y) => rect(x - 2, y + 2, 5, 2, INK, 0.4);
    function mouth(t) {
      const k = ease2(clamp6(t / 0.3)) * (1 - clamp6((t - AT3.pour - 1.15) / 0.3)), rx = 38 * k, ry = 12 * k;
      if (rx < 2) return;
      for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) {
        const d = Math.hypot(x / rx, y / ry);
        if (d > 1) continue;
        const p = ((Math.atan2(y / ry, x / rx) + d * 5 - t * 9) / TAU28 * 3 % 1 + 1) % 1;
        rect(CX + x, HOLE2 + y, 1, 1, d < 0.56 ? 328458 : d < 0.66 ? GOLD[4] ?? GOLD[3] : d < 0.8 ? p < 0.5 ? GOLD[3] : METAL[4][4] : p < 0.6 ? METAL[4][3] : METAL[4][1]);
      }
    }
    function draw2(t) {
      const go = Math.round(WH * (1 - (1 - clamp6((t - AT3.scroll) / 0.45)) ** 2));
      out4.fill(abgr2(go < WH ? CAVE[0] : INK));
      if (go < WH) {
        dy = -go;
        for (const [x, y, c] of stars) rect(x, y, 1, 1, c);
        mouth(t);
        board(t);
        let sat = 0;
        const show = (
          /** @type {any[]} */
          []
        );
        for (const b of run.balls) {
          const p = place2(b, t);
          if (t > b.t0 + FALL2) sat++;
          if (p) show.push([p[0], p[1], p[2], b.m, 0]);
        }
        for (const c of run.more) {
          const p = place2(c.b, t);
          if (p && t > AT3.mul + c.d) {
            const u = ease2(clamp6((t - AT3.mul - c.d) / 0.22));
            show.push([p[0] + c.x * u, p[1] + c.y * u * 0.6, p[2] + Math.sin(u * Math.PI) * 9, c.b.m, u < 1 ? 1 : 0]);
          }
        }
        show.sort((a, b) => a[1] - b[1]);
        for (const q of show) if (q[2] < 40) shade(Math.round(q[0]), Math.round(q[1]));
        for (const q of show) if (q[2] < 26) ore(Math.round(q[0]), Math.round(q[1] - q[2]), q[3], q[4]);
        digits(t);
        for (const q of show) if (q[2] >= 26) ore(Math.round(q[0]), Math.round(q[1] - q[2]), q[3]);
        if (sat > run.sat) {
          run.sat = sat;
          sfx2.play("gem");
        }
      }
      if (go > 0) {
        dy = WH - go;
        for (let j = 0; j < WH - dy; j++) for (let i = 0; i < WW2; i++) {
          const c = i + CUT < PW2 ? run.plate[j * PW2 + i + CUT] : -1;
          if (c >= 0) out4[(j + dy) * WW2 + i] = abgr2(c);
        }
        dy += PT2;
        const X = -CUT, hot2 = clamp6((t - AT3.fall - 0.35) / 0.3);
        drawFire(brush, X, 0.6 + hot2 * 1.1, t);
        drawSmith(brush, X + SMITH, GY - 2, 1, 0);
        let n = 0;
        for (const b of run.drop) {
          const u = (t - AT3.fall - b.wait) / 0.42;
          if (u <= 0) continue;
          if (u >= 1) {
            n++;
            continue;
          }
          ore(Math.round(CX + b.x * (1 - u * 0.6)), Math.round(-PT2 - 8 + (CHIM.y + PT2 + 8) * u * u), b.m);
        }
        if (n > run.fell) {
          run.fell = n;
          if (n % 4 === 1) sfx2.play("store", Math.min(12, n / 5));
        }
        drawSmoke(brush, X, 1, t, hot2);
        if (t > AT3.coin - 0.25) for (let i = 0; i < 12; i++) {
          const u = (t - AT3.coin + 0.25) / 0.7 - i % 4 * 0.08, a = -Math.PI / 2 + (i - 5.5) * 0.24;
          if (u <= 0 || u >= 1) continue;
          const x = CX + Math.cos(a) * 66 * ease2(u), y = CHIM.y - 4 + Math.sin(a) * 40 * ease2(u) + u * u * 34;
          rect(x - 2, y, 5, 1, HOLY[2]);
          rect(x, y - 2, 1, 5, HOLY[2]);
          rect(x - 1, y - 1, 3, 3, HOLY[3]);
        }
      }
      dy = 0;
      g.putImageData(img2, 0, 0);
    }
    return {
      get on() {
        return !!run;
      },
      get t() {
        return run?.t ?? 0;
      },
      hurry() {
        if (run) run.speed = Math.max(run.speed, 3.2);
      },
      /** r은 spin()의 결과, plate는 대장간 그림. cue(이름)는 창의 글을 바꿀 때 */
      start(r, plate, speed, cue) {
        const n = r.balls.length;
        const balls = r.balls.map((b, i) => ({ ...b, id: i, t0: AT3.pour + i / n * 0.95, off: (Math.random() - 0.5) * 0.6, r: R22 + 7 + Math.random() * 14, r0: R22 + 6 + Math.random() * 34, a0: Math.random() * TAU28, dx: (Math.random() - 0.5) * 26, wait: Math.random() * 0.2 })), more = (
          /** @type {any[]} */
          []
        ), drop = (
          /** @type {any[]} */
          []
        );
        for (const b of balls) {
          const k = Math.floor(b.mul - 1 + (b.id & 1 ? 0.5 : 0));
          for (let i = 0; i < k; i++) {
            const a = Math.random() * TAU28;
            more.push({ b, d: Math.random() * 0.4, x: Math.cos(a) * (3 + i * 1.5), y: Math.sin(a) * (3 + i * 1.5) });
          }
        }
        for (const b of [...balls, ...more.map((c) => c.b)].slice(0, 90)) drop.push({ m: b.m, wait: Math.random() * 0.5, x: (Math.random() - 0.5) * 22 });
        run = { t: 0, speed, cue, balls, more, drop, wheel: r.wheel, plate, sat: 0, fell: 0, w0: Math.random() * TAU28 };
        last2 = -1;
        draw2(0);
        cue("pour");
      },
      tick(dt) {
        if (!run) return;
        const was = run.t, t = run.t += dt * run.speed, hit = (k) => was < AT3[k] && t >= AT3[k], cue = run.cue;
        if (hit("pour")) sfx2.play("rumble");
        if (hit("mul")) {
          sfx2.play(run.more.length > run.balls.length ? "jackpot" : "level");
          cue("mul");
        }
        if (hit("open")) sfx2.play("slam");
        if (hit("fall")) sfx2.play("pour");
        if (hit("coin")) {
          sfx2.play("gift");
          cue("coin");
        }
        if (t >= AT3.end) {
          run = null;
          cue("end");
          return;
        }
      },
      /** 화면을 그릴 때 한 번만 */
      draw() {
        if (run && run.t !== last2) {
          last2 = run.t;
          draw2(last2);
        }
      },
      stop() {
        if (run) {
          const c = run.cue;
          run = null;
          c("end");
        }
      }
    };
  }
  var FALL2 = 0.42;

  // src/main.js
  var { VW: VW2, VH: VH2, SHOW: SHOW2, GY: GY2, FY0: FY02, roomX: roomX2 } = world_exports;
  var KEY2 = "demonlord-save-1";
  var TAU29 = Math.PI * 2;
  var Q4 = new URLSearchParams(location.search);
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setFrame(VW2, VH2);
  function load() {
    try {
      const o = JSON.parse(localStorage.getItem(KEY2) ?? "null");
      if (o && o.v === 1) return restore(o);
    } catch {
    }
    return fresh();
  }
  var S3 = load();
  var wiped = false;
  function save() {
    if (wiped) return;
    S3.at = Date.now();
    try {
      localStorage.setItem(KEY2, JSON.stringify(S3));
    } catch {
    }
  }
  if (Q4.get("dev")) try {
    Object.assign(S3, restore(JSON.parse(Q4.get("dev"))));
  } catch {
  }
  var G = {
    S: S3,
    hold: false,
    viewW: VW2,
    viewH: SHOW2,
    sky: 0,
    hint: "",
    away: null,
    ui: (
      /** @type {any} */
      null
    ),
    tabs: ["mine", "forge", "hero", "bless"],
    room() {
      return S3.tab === "forge" ? 1 : 0;
    }
  };
  var part = (id) => S3.parts[id] ?? 0;
  var sound = (n, a = 0) => {
    if (S3.tab === "mine") sfx.play(n, a);
  };
  var inX = (x) => roomX2(0) + OX2 + x;
  var inY = (y) => OY2 + y;
  var F0 = createGround(S3, (type, e) => {
    if (type === "strike") {
      const [x, y] = e.pts[0], st = stats(S3);
      add2(strikes, { pts: e.pts, t: 0, r: e.r, seed: Math.random() * 9, big: e.big, amps: e.amps, pillar: st.pillar, bolt: st.bolt }, 3);
      if (e.n) sound(st.bolt ? "zap" : "poke", rankOf(S3));
      if (e.ores || e.amps) sound("clang", rankOf(S3));
      if (S3.tab !== "mine") return;
      for (const [i, p] of e.pts.entries()) if (i < 4) weld(inX(p[0]), inY(p[1]), (e.amps ? 11 : 3) * (e.big ? 2 : 1) / (i ? 2 : 1), e.big ? 330 : 240);
      if (e.big) {
        sound("big");
        shake(4);
        flash(0.2);
        freeze2(0.07);
        ring(inX(x), inY(y), e.r * 3.2, 16774860);
        ring(inX(x), inY(y), e.r * 2, VOLT[1]);
        burst(inX(x), inY(y), 16, [...FIRE.slice(2), 16777215], 210, { s: 2 });
      } else if (e.n) {
        shake(Math.min(2.6, 0.9 + e.n / 110));
        if (rings.length < 8) ring(inX(x), inY(y), e.r * 1.7 + 3, VOLT[1]);
      }
      for (const [i, p] of e.pts.entries()) if (i < 4) sparks(inX(p[0]), inY(p[1]), 2, VOLT);
      if (e.n) burst(inX(x), inY(y), Math.min(9, 2 + e.n / 12), SOIL2[S3.mineOpen - 1].slice(2), 80 + e.r * 6);
    } else if (type === "boom") {
      sound("boom");
      if (S3.tab === "mine") {
        shake(3.4);
        ring(inX(e.x), inY(e.y), e.r * 1.6, 16756800);
        if (rings.length < 6) ring(inX(e.x), inY(e.y), e.r * 2.4, 16774860);
        burst(inX(e.x), inY(e.y), 12, SOIL2[S3.mineOpen - 1].slice(2), 220);
        sparks(inX(e.x), inY(e.y), 14, FIRE);
      }
    } else if (type === "gem") {
      if (!e.broke) {
        sound("clang", e.k * 14);
        if (S3.tab === "mine") {
          shake(1.6);
          weld(inX(e.x), inY(e.y), 16, 300);
          sparks(inX(e.x), inY(e.y), 8, METAL[S3.mineOpen - 1]);
          ring(inX(e.x), inY(e.y), 20, 16777215);
        }
        return;
      }
      sound("jackpot");
      if (S3.tab !== "mine") return;
      shake(6);
      flash(0.4);
      freeze2(0.1);
      for (const [r, c] of [[34, 16777215], [58, 16768876], [90, METAL[S3.mineOpen - 1][3]]]) ring(inX(e.x), inY(e.y), r, c);
      burst(inX(e.x), inY(e.y), 30, [...GOLD.slice(1), ...METAL[S3.mineOpen - 1].slice(2)], 260, { s: 2 });
    } else if (type === "next") {
      if (spinDue(S3)) roulette();
      if (e.grew) {
        sfx.play("gift");
        if (S3.tab === "mine") {
          shake(5);
          flash(0.3);
        }
        G.ui.pop(`블랙홀이 자랐습니다! 광석과 신성석 +${holeLevel(S3) * 10}%`, 50, 46, "gold");
      }
      if (S3.tab === "mine") {
        V3.hole.v += 14;
        for (const r of e.grew ? [40, 80, 130] : [44, 80]) ring(inX(HOLE.x), inY(HOLE.y), r, 13150463);
      }
    } else if (type === "fall") {
      sound("rumble");
      if (S3.tab === "mine") {
        shake(1 + Math.min(3, e.n / 200));
        dust(inX(e.x), inY(e.y), 10);
      }
    } else if (type === "dwarf") {
      sound("pick");
      if (S3.tab === "mine" && e.n) burst(inX(e.x), inY(e.y), 2, SOIL2[S3.mineOpen - 1].slice(2), 60);
    } else if (type === "clear") {
      sfx.play(S3.tab === "mine" ? "crash" : "");
      if (S3.tab === "mine") {
        shake(e.age > 6 ? 5 : 2);
        for (let i = 0; i < 40; i++) bit(inX(rand(0, GW)), inY(rand(0, GH)), rand(-60, 60), rand(-90, 20), pick1(SOIL2[S3.mineOpen - 1].slice(2)), { life: rand(0.4, 0.8), s: 2 });
      }
    } else if (type === "store") {
      V3.hole.v += V3.hole.x > 0.3 ? 0.5 : e.gold ? 7 : 3;
      V3.run = V3.time - V3.runAt < 0.8 ? V3.run + 1 : 0;
      V3.runAt = V3.time;
      if (V3.run % 3 === 0) sound("store", V3.run / 3 % 13);
      if (S3.tab === "mine") sparks(inX(HOLE.x), inY(HOLE.y - 6), e.gold ? 3 : 1, e.gold ? GOLD : METAL[e.m]);
      V3.gain.ore += e.ore;
      V3.gain.stone += e.stone;
      V3.gain.c = oreColor(e.m, e.gold);
    }
  });
  G.field = F0;
  function deeper() {
    S3.mineOpen = veins(S3);
    const t = S3.mineOpen - 1, c = METAL[t], x = roomX2(0) + 120;
    G.setTab("mine");
    F0.finish();
    for (const n of [46, 84]) ring(x, FY02 - 20, n, c[4]);
    burst(x, FY02 - 18, 30, [16777215, ...c.slice(2)], 220);
    rebuild(() => G.ui.pop(`이제 ${josa(MINES[t].ore, "이", "가")} 묻혀 있습니다!`, 50, 54, "gold"));
  }
  G.unlock = (id) => {
    const n = NODE[id];
    if (!n || !canUnlock(S3, n)) return false;
    S3.stone -= n.cost;
    S3.tree[id] = 1;
    sfx.play("level");
    if (n.fx.open) deeper();
    save();
    return true;
  };
  function roulette() {
    const r = spin(S3);
    save();
    if (!r.balls.length) return;
    if (S3.tab !== "mine" || calm || !G.plate) {
      land(r);
      return;
    }
    G.ui.wheel(r, "pour");
    G.wheel.start(r, G.plate, S3.spins > 24 ? 1.5 : 1, (k) => {
      G.ui.wheel(r, k);
      if (k === "end") {
        bankPour(S3);
        save();
      }
    });
  }
  function land(r) {
    bankPour(S3);
    if (S3.tab !== "forge") return;
    V3.rain = r.balls.map((b, i) => ({ m: b.m, t: -i * 0.03, x: rand(-8, 8) }));
    if (r.stone) V3.later.push([0.8, () => {
      G.ui.pop(`신성석 +${fmt(r.stone)}`, 50, 14, "gold");
      sfx.play("gift");
    }]);
    sfx.play("pour");
  }
  G.roll = (i) => {
    const was = S3.wheel[i], v = rollSlot(S3, i);
    if (!v) return null;
    sfx.play(v > was ? v > 2 ? "jackpot" : "level" : "miss");
    save();
    return { i, v, up: v > was };
  };
  var forgeX = roomX2(1);
  var here = () => S3.tab === "forge";
  function smithy(type, e) {
    if (type === "pour") {
      V3.fire = 1;
      if (here()) {
        sfx.play("pour");
        sparks(forgeX + FIRE_AT.x, FIRE_AT.y - 4, 8, FIRE);
        G.ui.pop(`${MINES[e.m].ore} 주괴 +${fmt(e.n)}`, 50, 74, "good");
      }
    } else if (type === "load") V3.fire = Math.max(V3.fire, 0.5);
    else if (type === "plus") {
      V3.anvil.v -= 9;
      if (here()) {
        sfx.play("perfect", e.n);
        num(forgeX + ANVIL, TOP2 - 26, `+${e.n}`, 16768876, true);
        ring(forgeX + ANVIL, TOP2 - 6, 22, 16768876);
        weld(forgeX + ANVIL, TOP2 - 3, 14, 230);
      }
    } else if (type === "done") {
      V3.quench = 0.9;
      if (here()) {
        sfx.play("quench");
        const c = METAL[Math.min(5, e.tier)];
        ring(forgeX + ANVIL, 48, 40, c[4]);
        burst(forgeX + ANVIL, 48, 16, c.slice(2), 140);
        G.ui.pop(`${QUALITY[e.q].name} ${fullName(e)}`, 50, 16, e.q > 2 ? "gold" : "good");
      }
      save();
    }
  }
  G.save = () => save();
  G.build = () => {
    if (!canBuild(S3)) return;
    const o = nextBuilding(S3);
    S3.ingot[o.metal] -= o.ingot;
    S3.built++;
    V3.rise = { id: o.id, t: 0 };
    V3.cheer = 3.6;
    sfx.play("hammer");
    V3.later.push([0.35, () => sfx.play("hammer", 3)], [0.7, () => sfx.play("hammer", 6)], [1.05, () => sfx.play("gift")]);
    G.ui.pop(`${o.name} 완성!`, 50, 19, "gold");
    G.ui.pop(o.desc, 50, 27, "good");
    save();
  };
  G.request = (id, want = 1) => {
    const m = MON[id];
    if (S3.hunt?.id === id || S3.asks.some((a) => a.id === id)) return;
    if (power(S3) < m.need) {
      G.ui.say(id === "demon" ? "마왕은 아직 무리예요.. 더 강한 장비가 필요해요!" : "그 몬스터는 너무 강해요..");
      sfx.play("miss");
      return;
    }
    const ask = { id, want, got: 0 };
    if (S3.hunt || !B.free) {
      S3.asks.push(ask);
      G.ui.say("이것만 끝내고 바로 갈게요!");
      sfx.play("tap");
      save();
      return;
    }
    depart(ask);
  };
  function depart(ask, own = false) {
    S3.hunt = ask;
    G.ui.say(ask.id === "demon" ? "드디어 마왕이군요. 다녀올게요!" : own ? `${josa(MON[ask.id].part, "을", "를")} 구해 올게요!` : "지금 잡아올게요!");
    if (!own) sfx.play("buy");
    B.go();
    save();
  }
  G.tower = () => {
    if (B.climb) {
      if (!B.climb.stop) {
        B.comeDown();
        G.ui.say("이 층만 끝내고 내려갈게요!");
        sfx.play("tap");
      }
      return;
    }
    if (S3.tower >= TOWER_TOP) return;
    if (V3.enter) {
      V3.enter = false;
      sfx.play("tap");
      return;
    }
    if (S3.hunt || S3.asks.length || !B.free) {
      V3.enter = true;
      V3.climbT = 0;
      G.ui.say("이것만 끝내고 바로 갈게요!");
      sfx.play("tap");
      return;
    }
    startClimb();
  };
  G.towerState = () => B.climb ? B.climb.stop ? "down" : "up" : V3.enter ? "wait" : "idle";
  function startClimb() {
    V3.enter = false;
    V3.climbT = 0;
    G.ui.say(canClimb(S3) ? "탑에 다녀올게요!" : "한번 부딪쳐 볼게요!");
    sfx.play("buy");
    B.climbUp();
  }
  G.setTab = (t) => {
    if (S3.tab === t) return;
    G.wheel?.stop();
    S3.tab = t;
    cam.x = roomX2(G.room());
    eye.x = cam.x + OFF;
    F0.push(0, 0);
    G.ui.tree.show(t === "bless");
    G.ui.fit();
    sfx.play("tap");
  };
  G.setSound = (v) => {
    S3.sound = v;
    sfx.set(v);
    save();
  };
  G.wipe = () => {
    wiped = true;
    try {
      localStorage.removeItem(KEY2);
    } catch {
    }
    location.reload();
  };
  G.touch = () => sfx.wake();
  G.heroX = () => B.hero.x - cam.x;
  sfx.on = S3.sound;
  function offline(sec) {
    if (sec < 20) return;
    const st = stats(S3);
    for (let i = Math.min(900, sec); i > 0; i--) forgeTick(S3, 1, () => {
    });
    if (sec < 90) return;
    const t = Math.min(7200, sec), a = { sec: t, got: (
      /** @type {any[]} */
      []
    ), ore: (
      /** @type {any[]} */
      []
    ) };
    for (const h of [S3.hunt, ...S3.asks]) if (h && h.id !== "demon") {
      const n = Math.max(h.got, h.want);
      S3.parts[h.id] = part(h.id) + n;
      S3.total += h.want - h.got > 0 ? h.want - h.got : 0;
      S3.kills[h.id] = (S3.kills[h.id] ?? 0) + 1;
      a.got.push([h.id, n]);
    }
    S3.asks = S3.asks.filter((h) => h.id === "demon");
    if (S3.hunt && S3.hunt.id !== "demon") S3.hunt = null;
    if (st.dwarf) {
      const n = t * 0.5 * dwarfRate(S3);
      oreOdds(S3.mineOpen).forEach((p, i) => {
        const k = Math.floor(n * p), l = pieceLoot(S3, i, false, () => 0.5, k);
        if (!k) return;
        a.ore.push([i, l.ore]);
        S3.pile.ore[i] += l.ore;
        S3.pile.stone += l.stone;
      });
    }
    if (a.got.length || a.ore.length) G.away = a;
  }
  if (S3.at && !Q4.get("dev")) offline((Date.now() - S3.at) / 1e3);
  var josa = (w, a, b) => {
    const c = w.charCodeAt(w.length - 1) - 44032;
    return w + (c >= 0 && c < 11172 && c % 28 ? a : b);
  };
  G.advice = () => {
    const p = plan(S3), g = goal(S3);
    if (S3.spins < 1) return S3.pile.ore[0] < 1 ? "천벌로 광맥을 부수세요. 부서진 광물은 블랙홀 아래 상자에 담깁니다." : "지반이 무너지면 쌓인 광물이 룰렛으로 쏟아집니다.";
    if (S3.dice > 0) return `주사위가 ${S3.dice}개 있습니다. 대장간에서 룰렛 칸을 굴리세요.`;
    if (S3.gift) return `${josa(fullName(S3.gift), "이", "가")} 완성되어 용사를 기다립니다.`;
    if (power(S3) >= MON.demon.need && !S3.won) return "이제 마왕을 벨 수 있습니다. 용사 창에서 토벌을 부탁하세요.";
    if (B.free && !S3.hunt && S3.tower < TOWER_TOP - 2 && power(S3) >= floorNeed(S3.tower + 3)) return `용사가 탑 ${S3.tower + 1}층을 넘을 만큼 강해졌습니다. 용사 창에서 탑에 들여보내세요.`;
    if (g && g.tier < 6 && g.tier >= S3.mineOpen) {
      const k = `pick${S3.mineOpen < 5 ? S3.mineOpen : 6}`;
      return S3.tree[k] ? `신성석을 모아 능력 창에서 ${MINES[S3.mineOpen].ore} 광맥을 여세요.` : `능력 창에서 '${NODE[k].name}'까지 신의 격을 올리면 ${MINES[S3.mineOpen].ore} 광맥을 열 수 있습니다.`;
    }
    if (S3.forging) return `대장장이가 ${josa(itemName(S3.forging.slot, S3.forging.tier), "을", "를")} 벼리고 있습니다.`;
    if (!p) return "대장장이가 만들 수 있는 가장 좋은 장비를 모두 만들었습니다.";
    const r = recipe(S3, p.slot, p.tier), name = itemName(p.slot, p.tier);
    for (const [k, n] of Object.entries(r.parts)) {
      const m = monOf(Math.min(p.tier, 6), k);
      if (part(m.id) < n) return `${name}에 쓸 ${josa(m.part, "을", "를")} 용사가 구하러 갑니다.`;
    }
    return S3.ore[r.metal] >= ORE_PER_INGOT || S3.furnace.n ? `${name}에 쓸 주괴를 녹이고 있습니다.` : `${name}에 쓸 ${MINES[r.metal].ore} 광석이 모자랍니다. 땅을 무너뜨려 룰렛을 돌리세요.`;
  };
  var rand = (a, b) => a + Math.random() * (b - a);
  var spring = (k = 420, c = 15) => ({ x: 0, v: 0, k, c });
  var step2 = (s, dt) => {
    s.v += (-s.k * s.x - s.c * s.v) * dt;
    s.x += s.v * dt;
    s.x = Math.max(-0.42, Math.min(0.5, s.x));
  };
  var V3 = {
    enter: false,
    cheer: 0,
    rise: (
      /** @type {any} */
      null
    ),
    time: 0,
    stop: 0,
    shake: 0,
    flash: 0,
    flashAt: -9,
    later: (
      /** @type {any[]} */
      []
    ),
    hero: spring(520, 16),
    hole: spring(420, 11),
    run: 0,
    runAt: -9,
    gain: { ore: 0, stone: 0, c: 16777215, t: 0 },
    anvil: spring(600, 16),
    rain: (
      /** @type {any[]} */
      []
    ),
    quench: 0,
    blowT: 0,
    foe: /* @__PURE__ */ new Map(),
    fire: 0,
    gift: (
      /** @type {any} */
      null
    ),
    ghosts: (
      /** @type {any[]} */
      []
    ),
    trail: 0,
    monFig: (
      /** @type {any} */
      null
    ),
    monId: "",
    heroFig: createHeroFig(S3.gear),
    gearKey: JSON.stringify(S3.gear),
    warn: 0,
    dummy: spring(300, 9)
  };
  var cam = { x: roomX2(G.room()), y: 0, shakeX: 0, shakeY: 0 };
  var measure2 = () => {
    const [w, h] = G.ui.room(), d = devicePixelRatio || 1;
    let k = Math.floor(w * d / 213);
    while (k > 1 && SHOW2 * k > h * d) k--;
    k = Math.max(1, k);
    const v = Math.floor(w * d / k), tall = Math.max(SHOW2, Math.floor(h * d / k)), sky = Math.min(28, Math.max(0, Math.round((tall - SHOW2 - 56) * 0.3)));
    return [v >= 213 ? Math.min(VW2, v) : VW2, Math.min(VH2 + sky, tall), sky];
  };
  var setView = () => {
    const [v, h, sky] = measure2();
    OFF = Math.floor((VW2 - v) / 2);
    G.viewW = v;
    G.viewH = h;
    G.sky = sky;
    return createSoft(
      /** @type {any} */
      document.getElementById("view"),
      v,
      h,
      sky
    );
  };
  G.refit = () => {
    if (!app) return;
    const [v, h] = measure2();
    if (v === G.viewW && h === G.viewH) return;
    const c = (
      /** @type {HTMLCanvasElement} */
      document.getElementById("view")
    );
    app = setView();
    c.width = G.viewW;
    c.height = G.viewH;
    if (G.app) G.app.renderer = app;
    eye.x = cam.x + OFF;
    bakeNow();
  };
  var OFF = 0;
  var eye = { x: 0, y: 0, shakeX: 0, shakeY: 0 };
  var flash = (a) => {
    if (!calm && V3.time - V3.flashAt > 0.5) {
      V3.flashAt = V3.time;
      V3.flash = a;
    }
  };
  var freeze2 = (s) => {
    if (!calm) V3.stop = Math.max(V3.stop, s);
  };
  var shake = (n) => {
    if (!calm) V3.shake = Math.min(6, Math.max(V3.shake, n));
  };
  var bits = [];
  var arcs = [];
  var nums = [];
  var loots = [];
  var rings = [];
  var add2 = (a, o, max) => {
    if (a.length >= max) a.shift();
    a.push(o);
  };
  function bit(x, y, vx, vy, c, o = {}) {
    add2(bits, { x, y, vx, vy, c, t: 0, life: o.life ?? rand(0.3, 0.6), g: o.g ?? 420, s: o.s ?? (Math.random() < 0.4 ? 2 : 1), glow: o.glow ?? 0, scr: o.scr ?? 0, floor: o.floor ?? 0 }, calm ? 70 : 260);
  }
  var pick1 = (a) => a[Math.floor(Math.random() * a.length)];
  function burst(x, y, n, ramp, sp, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, 0.2), v = rand(0.3, 1) * sp;
      bit(x, y, Math.cos(a) * v, Math.sin(a) * v - 40, pick1(ramp), { ...o, s: Math.random() < 0.35 ? 3 : 2, life: rand(0.35, 0.75) });
    }
  }
  function sparks(x, y, n, ramp, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, 0), v = rand(60, 210);
      bit(x, y, Math.cos(a) * v, Math.sin(a) * v, pick1(ramp.slice(-3)), { life: rand(0.15, 0.42), glow: 1, ...o });
    }
  }
  function dust(x, y, n, scr = 0) {
    for (let i = 0; i < n; i++) bit(x + rand(-5, 5), y, rand(-50, 50), rand(-46, -8), 11904936, { life: rand(0.2, 0.45), g: 60, s: 2, scr });
  }
  var ring = (x, y, r, c, scr = 0) => add2(rings, { x, y, r, c, t: 0, scr }, 12);
  var dig = (n) => String(Math.floor(n));
  var num = (x, y, text, c, big, scr = 0) => add2(nums, { x, y, text, c, big, t: 0, vx: rand(-12, 12), scr }, 22);
  var strikes = (
    /** @type {any[]} */
    []
  );
  var welds = (
    /** @type {any[]} */
    []
  );
  var weld = (x, y, n, sp) => {
    for (let i = 0; i < (pace.half ? n / 2 : n); i++) {
      const a = rand(-Math.PI * 1.08, Math.PI * 0.08), v = rand(0.35, 1) * sp;
      add2(welds, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.25, 0.7) }, calm ? 30 : 130);
    }
  };
  var loot = (kind, tier, x, y, scr = 0) => add2(loots, { kind, tier, x, y, scr, vx: rand(-70, 70), vy: rand(-170, -110), t: 0, wait: rand(0.42, 0.6), x0: 0, y0: 0 }, 26);
  var hitFlash = () => {
    if (!calm) V3.stop = Math.max(V3.stop, 0.03);
  };
  var rig = (f) => {
    let s = V3.foe.get(f.id);
    if (!s) V3.foe.set(f.id, s = spring(480, 12));
    return s;
  };
  var mixRamp = (c) => {
    const m = (k, w) => [16, 8, 0].reduce((o, i) => o | Math.round((c >> i & 255) * (1 - k) + w * k) << i, 0);
    return [m(0.5, 20), m(0.2, 20), c, m(0.35, 255), m(0.75, 255)];
  };
  var MIXR = Object.fromEntries(Object.entries(MIX).map(([k, v]) => [k, mixRamp(v.color)]));
  var bladeRamp = () => MIXR[S3.gear.sword?.mix] ?? rampOf("sword", S3.gear.sword ? S3.gear.sword.tier : -1);
  var FAR = /* @__PURE__ */ new Set(["wave", "hit", "swing", "dash", "slam", "kill", "hurt", "dodge", "lunge", "wavecut", "burn", "smite", "train"]);
  var hitCount = 0;
  var hitClock = 0;
  var B = createBattle(S3, (type, e) => {
    const mr = V3.monFig?.r ?? 14;
    if (S3.tab === "forge" && FAR.has(type)) {
      if (type === "wave") V3.foe.clear();
      return;
    }
    if (type === "wear") {
      const g = e.gift;
      V3.gift = { t: 0, slot: g.slot, tier: g.tier };
      sfx.play("gift");
      V3.dice = e.dice;
      save();
    } else if (type === "fetch") {
      if (S3.tab === "hero") G.ui.say("장비를 받으러 가요!");
    } else if (type === "take") {
      if (here()) G.ui.say("와, 정말 고마워요!");
    } else if (type === "wave") {
      V3.foe.clear();
      if (e.mon.side === "boss") {
        V3.warn = 1.6;
        G.ui.pop("마왕 강림", 50, 18, "bad");
        shake(5);
      } else if (e.mon.side === "guard") {
        V3.warn = 1;
        G.ui.pop(e.mon.name, 50, 27, "gold");
        shake(4);
        sfx.play("slam");
      }
    } else if (type === "hit") {
      const y = GY2 - e.y - mr * 0.9 - (V3.monFig?.fly ?? 0) * 0.8;
      rig(e.foe).v += e.kind === "slam" ? 9 : -8;
      hitCount++;
      hitClock = 1.6;
      V3.combo = hitCount;
      num(e.x + rand(-8, 8), y - mr - 4 - hitCount % 4 * 8, dig(Math.max(1, e.d)), e.crit ? 16768876 : 16777215, e.crit, 1);
      sparks(e.x, y, e.crit ? 11 : 6, bladeRamp(), { scr: 1 });
      add2(arcs, { kind: "cut", x: e.x, y, a: rand(-0.9, 0.9) + (e.face < 0 ? Math.PI : 0), r: e.crit ? 24 : 16, t: 0, life: 0.11 }, 24);
      if (e.crit) {
        shake(2.4);
        V3.stop = calm ? 0 : 0.055;
      } else {
        shake(0.9);
        hitFlash();
      }
      sfx.play(e.crit ? "crit" : "hit");
    } else if (type === "swing") {
      V3.hero.v += 5;
      add2(arcs, { kind: "arc", i: e.i, x: e.x, y: GY2 - e.y - 14, f: e.face, t: 0, life: e.i === 4 ? 0.34 : 0.17 }, 24);
      sfx.play("slash");
    } else if (type === "dash") {
      add2(arcs, { kind: "dash", x: e.x, x1: e.to, y: GY2 - B.hero.y - 13, t: 0, life: 0.2 }, 24);
      V3.ghosts.push({ x: e.x, x1: e.to, t: 0 });
      if (V3.ghosts.length > 5) V3.ghosts.shift();
      V3.hero.v -= 6;
      dust(e.x, GY2 - 1, 4, 1);
      sfx.play("slash");
    } else if (type === "slam") {
      ring(e.x, GY2, 34, 16773288, 1);
      burst(e.x, GY2 - 2, 12, BIOMES[V3.biome].ground.slice(2), 150, { scr: 1 });
      shake(3.2);
      V3.hero.v -= 13;
      V3.stop = calm ? 0 : 0.05;
      sfx.play("slam");
    } else if (type === "kill") {
      const named = e.mon.side === "guard", c = named ? mixRamp(e.mon.aura) : MON_RAMPS[e.mon.id][0], y = GY2 - e.y - mr;
      burst(e.x, y, e.mon.side === "boss" ? 70 : named ? 46 : 14, c.slice(1), 170, { scr: 1 });
      ring(e.x, y, mr * 1.9, c[c.length - 2], 1);
      for (let i = 0; i < (named ? 9 : e.n); i++) loot(named ? "stone" : e.mon.id, 0, e.x, y, 1);
      if (named) {
        shake(5);
        ring(e.x, y, 60, e.mon.aura, 1);
      }
      sfx.play("kill");
    } else if (type === "hurt") {
      V3.hero.v -= 9;
      shake(1.2);
      sfx.play("hurt");
    } else if (type === "dodge") num(e.x, GY2 - 46, "DODGE", 10276084, false, 1);
    else if (type === "lunge" && e.mon.side === "boss") {
      shake(3.4);
      ring(e.x + e.face * 28, GY2, 30, 15755870, 1);
    } else if (type === "wavecut") {
      for (const o of [0, 26, 52]) add2(arcs, { kind: "arc", i: 0, x: e.x + e.face * (20 + o), y: GY2 - e.y - 14, f: e.face, t: -o / 900, life: 0.2 }, 24);
    } else if (type === "burn") bit(e.x + rand(-9, 9), GY2 - e.y - rand(2, mr * 1.6), rand(-6, 6), rand(-40, -16), pick1(FIRE.slice(2)), { g: 0, life: rand(0.2, 0.45), scr: 1, s: 2 });
    else if (type === "smite") {
      add2(arcs, { kind: "bolt", x: e.x, y: GY2, a: Math.random() * 9, t: 0, life: 0.26 }, 24);
      ring(e.x, GY2, 26, 16773288, 1);
      shake(3);
      sfx.play("slam");
    } else if (type === "train") {
      V3.dummy.v += e.big ? 11 : 6;
      sparks(e.x - 6, GY2 - 20, e.big ? 9 : 4, bladeRamp(), { scr: 1 });
      dust(e.x, GY2 - 1, 2, 1);
      if (e.big) shake(0.8);
      if (S3.tab === "hero") sfx.play("hit");
    } else if (type === "floor") {
      G.ui.pop(`${e.n}층 돌파!`, 50, 19, e.boss || e.n % 5 === 0 ? "gold floor" : "floor");
      for (let i = 0; i < (e.boss ? 9 : 2); i++) loot("stone", 0, e.x + rand(10, 50), GY2 - 16, 1);
      sfx.play("perfect", (e.n - e.from) % 13);
      if (e.boss) {
        shake(5);
        sfx.play("gift");
        G.ui.pop(`신성석 +${fmt(e.stone)}`, 50, 27, "gold");
        save();
      }
      if (e.n === TOWER_TOP) {
        G.ui.say("탑 꼭대기까지 올랐어요!");
        sfx.play("won");
      }
    } else if (type === "wall") {
      G.ui.say("여긴 아직 무리예요..");
      shake(4);
      V3.hero.v -= 14;
      sfx.play("miss");
      if (S3.tower > e.from) {
        G.ui.pop(`신기록! ${e.from}층 → ${S3.tower}층`, 50, 19, "gold");
        sfx.play("level");
      }
      save();
    } else if (type === "travel") {
      G.ui.hush();
      rebuild(() => {
        hitCount = 0;
        B.arrive(e.home);
      }, true, e.home);
    } else if (type === "deliver") {
      const h = e.hunt;
      if (h) {
        const m = MON[h.id];
        G.ui.say(h.id === "demon" ? "마왕을 쓰러뜨렸어요!" : `${m.part} ${h.got}개 가져왔어요!`);
        for (let i = 0; i < Math.min(8, h.got); i++) loot(h.id, 0, e.x, GY2 - 18, 1);
        sfx.play("gift");
      } else if (e.climb) {
        const n = people(S3) - people({ tower: e.climb.from });
        if (n > 0) {
          V3.cheer = 3.2;
          G.ui.say(`${n}명을 구해 왔어요!`);
          G.ui.pop(`주민 +${n}명`, 50, 27, "good");
          sfx.play("gift");
        }
      }
      save();
    } else if (type === "won") {
      shake(6);
      sfx.play("won");
      if (!S3.ended) {
        S3.ended = true;
        V3.later.push([2.4, () => G.ui.ending()]);
      }
      save();
    }
  });
  G.B = B;
  var app = (
    /** @type {any} */
    null
  );
  var busy = false;
  var stack = layerStack({ planes: 3, near: 0, sky: true, haze: { color: 10134704, to: 0.05 } });
  for (const p of stack.planes) if (p.name in zOf) zOf[p.name] = p.z;
  var place = S3.hunt ? MON[S3.hunt.id].region : 1;
  function bakeNow() {
    const tower = place > 10, region = tower ? place - 10 : place, deep = S3.mineOpen - 1;
    V3.biome = place > 10 ? 6 + region : region - 1;
    const b = BIOMES[V3.biome], mons = MONSTERS.filter((m) => m.region === region).flatMap((m) => MON_RAMPS[m.id]);
    const loose = [INK, 328458, ...VOLT, 16777215, 16774848, 16756800, 16776160, 16774064, 15332800, 16050904, 14207168, 16765040, 16097340, 16053486, 15759992, 14697540, 10231344, 1837600, 15764020, 16762970, 15764100, 12600424, ...SOIL2[S3.mineOpen - 1], 3420234, 5262440, 6578304, 8157336, 11052224, 16042144, ...NIGHT];
    const mobs = MONSTERS.filter((m) => m.region === region && MOBS[m.id]).flatMap((m) => Object.values(MOBS[m.id].pal));
    const own = region === 7 ? { ...DEMON.pal, ...DEMON_FLAME.pal } : region === 1 && !tower ? { ...CAMP_ART.pal, ...Object.fromEntries(Object.entries(DUMMY.pal).map(([k, v]) => [k + 2, v])), ...Object.fromEntries(Object.entries(FIRE_ART.pal).map(([k, v]) => [k + 3, v])), f: FLAG.pal.s } : {};
    const colors = buildPalette({ colors: [...loose, ...b.wall ?? [], ...Object.values(own), ...mobs, ...GEMS.flat(), ...Object.values(MIX).map((x) => x.color), ...guardColors(GUARDS.find((m) => m.region === region))], ramps: [...COMMON.slice(1), ...HERO_RAMPS, ...mons, ...biomeColors(b).filter((r) => r.length > 1)] });
    const baked = bakeScene({ layers: stack.layers, stages: stages(V3.biome, deep), size: [WW, VH2], view: [app.width, VH2], seed: 3 });
    if (!G.plate) G.plate = makePlate((V3.biome ? bakeScene({ layers: stack.layers, stages: stages(0, 0), size: [WW, VH2], view: [app.width, VH2], seed: 3 }) : baked).layers, VW2);
    app.setScene(baked.layers, [...colors, ...SMITH_COLORS, ...Object.values(DWARF_ART.pal), ...Object.values(GEAR_ART.pal), ...biomeColors(BIOMES[0]).flat()]);
  }
  function rebuild(then, sky = false, home = false) {
    if (busy) {
      V3.later.push([0.5, () => rebuild(then, sky, home)]);
      return;
    }
    busy = true;
    G.ui.veil(true, sky);
    setTimeout(() => {
      const to = sky ? home ? 1 : B.place : place;
      if (!sky || to !== place) {
        place = to;
        bakeNow();
      }
      then?.();
      G.ui.veil(false, sky);
      busy = false;
    }, 230);
  }
  function update(dt) {
    V3.time += dt;
    S3.play += dt;
    if (G.wheel.on) G.wheel.tick(dt);
    else F0.tick(V3.stop > 0 ? dt * 0.08 : dt);
    V3.flash = Math.max(0, V3.flash - dt * 2.6);
    for (let i = strikes.length - 1; i >= 0; i--) if ((strikes[i].t += dt) > 0.22) strikes.splice(i, 1);
    {
      const n = V3.gain;
      if ((n.t -= dt) <= 0 && (n.ore || n.stone)) {
        n.t = 0.28;
        if (n.ore) num(inX(HOLE.x), FY02 - 20, `+${dig(n.ore)}`, n.c, n.ore > 9);
        if (n.stone) num(inX(HOLE.x) + 32, FY02 - 10, `+${dig(n.stone)}`, 16774876, false);
        n.ore = n.stone = 0;
      }
    }
    for (let i = V3.later.length - 1; i >= 0; i--) {
      const l = V3.later[i];
      l[0] -= dt;
      if (l[0] <= 0) {
        V3.later.splice(i, 1);
        l[1]();
      }
    }
    forgeTick(S3, dt, smithy);
    if (S3.forging) {
      const every = Math.max(0.26, Math.min(0.62, S3.forging.dur / 14));
      if ((V3.blowT += dt) >= every) {
        V3.blowT = 0;
        V3.anvil.v -= 7;
        if (here()) {
          sfx.play("hammer", Math.floor(S3.forging.t / S3.forging.dur * 12));
          weld(forgeX + ANVIL, TOP2 - 3, 9, 190);
          sparks(forgeX + ANVIL, TOP2 - 3, 4, FIRE);
          shake(0.8);
        }
      }
      V3.blow = V3.blowT / every;
    } else V3.blow = -1;
    {
      const h = B.free && !S3.hunt && !S3.asks.length && !V3.gift && !V3.enter && B.hero.act !== "pose" ? errand(S3) : null;
      if (h && (V3.errandT = (V3.errandT ?? 0) + dt) > 0.8) {
        V3.errandT = 0;
        depart({ ...h, got: 0 }, true);
      }
    }
    for (let i = V3.rain.length - 1; i >= 0; i--) if ((V3.rain[i].t += dt) > 0.4) {
      V3.rain.splice(i, 1);
      V3.fire = 1;
      V3.puff = 1;
    }
    V3.puff = Math.max(0, (V3.puff ?? 0) - dt * 0.7);
    const key = JSON.stringify(S3.gear);
    if (key !== V3.gearKey && !V3.gift) {
      V3.gearKey = key;
      V3.heroFig = createHeroFig(S3.gear);
    }
    if (V3.monId !== B.mon.id && !B.foes.length) {
      V3.monId = B.mon.id;
      V3.monFig = createMonster(B.mon.id);
    } else if (V3.monId !== B.mon.id) {
      V3.monId = B.mon.id;
      V3.monFig = createMonster(B.mon.id);
    }
    let bt = dt;
    if (V3.stop > 0) {
      V3.stop -= dt;
      bt = dt * 0.08;
    }
    if (!busy) B.tick(bt);
    step2(V3.dummy, dt);
    if (B.free && !S3.hunt && S3.asks.length && !V3.gift && (V3.askT = (V3.askT ?? 0) + dt) > 1.6) {
      V3.askT = 0;
      depart(S3.asks.shift());
    }
    if (V3.enter && B.free && !S3.hunt && !S3.asks.length && !V3.gift && (V3.climbT = (V3.climbT ?? 0) + dt) > 1.2) startClimb();
    if ((hitClock -= dt) <= 0) hitCount = 0;
    for (const s of [V3.hero, V3.hole, V3.anvil]) step2(s, dt);
    for (const s of V3.foe.values()) step2(s, dt);
    V3.trail += ((/run|dash|blink|slash|spin/.test(B.hero.act) ? 0.75 : B.hero.act === "pray" ? 0 : 0.18) - V3.trail) * Math.min(1, dt * 12);
    V3.fire = Math.max(0, V3.fire - dt * 1.4);
    V3.quench = Math.max(0, V3.quench - dt);
    V3.warn = Math.max(0, V3.warn - dt);
    if (V3.cheer > 0) V3.cheer -= dt;
    if (V3.rise && (V3.rise.t += dt) > 1.1) {
      if (B.camp) {
        const [x0, y0, x1] = boundsOf(V3.rise.id);
        ring((x0 + x1) / 2, (y0 + GY2) / 2, 40, 16768876, 1);
        burst((x0 + x1) / 2, GY2 - 8, 16, [16777215, 16768876, 16038992], 130, { scr: 1 });
        shake(2);
      }
      V3.rise = null;
    } else if (V3.rise && B.camp && !calm) {
      const [x0, , x1] = boundsOf(V3.rise.id);
      if (Math.random() < 0.5) dust(rand(x0, x1), GY2 - 5, 2, 1);
    }
    if (V3.gift) {
      V3.gift.t += dt;
      if (V3.gift.t > 0.7) {
        V3.gift = null;
        if (V3.dice) {
          if (here()) {
            G.ui.pop(`주사위 +${V3.dice}`, 50, 30, "gold");
            for (let i = 0; i < Math.min(5, V3.dice); i++) loot("dice", 0, B.hero.x, GY2 - 30);
          }
          V3.dice = 0;
        }
        ring(B.hero.x, GY2 - 16, 36, 16774876, 1);
        V3.hero.v += 12;
        burst(B.hero.x, GY2 - 18, 14, [16777215, 16768876], 120, { scr: 1 });
        if (S3.tab !== "mine") G.ui.pop("용사가 장비를 입었습니다", 50, 16, "gold");
      }
    }
    for (const [a, fn] of [[bits, (b) => {
      b.vy += b.g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const fl2 = b.scr || b.x >= VW2 ? GY2 - (b.x >= VW2 ? 2 : 0) : FY02;
      if (b.y > fl2) {
        b.y = fl2;
        b.vy *= -0.45;
        b.vx *= 0.6;
      }
      return b.t < b.life;
    }], [arcs, (b) => b.t < b.life], [nums, (b) => b.t < 0.62], [welds, (b) => {
      b.vy += 520 * dt;
      b.vx *= 1 - 1.2 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y > FY02 && b.vy > 0) {
        b.y = FY02;
        b.vy *= -0.5;
        b.vx *= 0.7;
      }
      return b.t < b.life;
    }], [rings, (b) => b.t < 0.36], [V3.ghosts, (b) => b.t < 0.24]]) for (let i = a.length - 1; i >= 0; i--) {
      a[i].t += dt;
      if (!fn(a[i])) a.splice(i, 1);
    }
    for (let i = loots.length - 1; i >= 0; i--) {
      const l = loots[i], fl2 = GY2 - 5;
      l.t += dt;
      if (l.t < l.wait) {
        l.vy += 640 * dt;
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        if (l.y > fl2) {
          l.y = fl2;
          l.vy *= -0.5;
        }
        l.x0 = l.x - cam.x;
        l.y0 = l.y;
      } else if (l.t > l.wait + 0.42) loots.splice(i, 1);
    }
    const to = roomX2(G.room()), d = to - cam.x;
    cam.x = calm || Math.abs(d) < 0.6 ? to : cam.x + d * (1 - Math.exp(-9 * dt));
    V3.shake = Math.max(0, V3.shake - dt * 16);
    cam.shakeX = V3.shake > 0.3 ? Math.round(rand(-V3.shake, V3.shake)) : 0;
    cam.shakeY = V3.shake > 0.3 ? Math.round(rand(-V3.shake, V3.shake) * 0.7) : 0;
    eye.x = cam.x + OFF;
    eye.shakeX = cam.shakeX;
    eye.shakeY = cam.shakeY;
    if ((V3.saveT = (V3.saveT ?? 0) + dt) > 5) {
      V3.saveT = 0;
      save();
    }
  }
  var ST2 = { foe: makeStyle({ z: 0.37 }), hero: makeStyle({ z: Z.HERO }), prop: makeStyle({ z: 0.44 }), piece: makeStyle({ z: 0.42 }), town: makeStyle({ z: 0.45 }), tool: makeStyle({ z: 0.4 }), ore: makeStyle({ z: 0.39 }), bit: makeStyle({ z: 0.34 }), glow: makeStyle({ z: 0.33, emis: 110 }), fire: makeStyle({ z: 0.442, emis: 120 }), shadow: makeStyle({ z: 0.405 }), plate: makeStyle({ z: 0.3647 }), shop: makeStyle({ z: 0.3568 }), smith: makeStyle({ z: 0.353 }) };
  var FL2 = { add: { blend: "add", lit: false, z: 0.32, gain: 1 }, alpha: { blend: "alpha", lit: false, z: 0.33, gain: 1 }, back: { blend: "add", lit: false, z: 0.5, gain: 1 } };
  var stamp2 = (keep2 = 0) => {
    let a = (
      /** @type {number[]} */
      []
    );
    const rec = { rect: (x, y, w, h, c) => {
      a.push(x, y, w, h, c);
    } }, kept = /* @__PURE__ */ new Map();
    let last2 = (
      /** @type {any} */
      null
    );
    return { shape(key, fig, build) {
      if (key !== last2) {
        last2 = key;
        const old = keep2 ? kept.get(key) : null;
        if (old) a = old;
        else {
          build();
          if (keep2) {
            a = [];
            if (kept.size >= keep2) kept.delete(kept.keys().next().value);
            kept.set(key, a);
          } else a.length = 0;
          fig.draw(rec, 0, 0);
        }
      }
      return this;
    }, draw(b, x, y) {
      for (let i = 0; i < a.length; i += 5) b.rect(x + a[i], y + a[i + 1], a[i + 2], a[i + 3], a[i + 4]);
    } };
  };
  var ink = { town: stamp2(), hero: stamp2(), foe: /* @__PURE__ */ new Map() };
  var foeInk = (id) => {
    let m = ink.foe.get(id);
    if (!m) {
      if (ink.foe.size > 40) ink.foe.clear();
      ink.foe.set(id, m = stamp2());
    }
    return m;
  };
  var pace = { ms: 0, half: false, note(ms) {
    pace.ms += (ms - pace.ms) * 0.05;
    if (!pace.half && pace.ms > 8) pace.half = true;
    else if (pace.half && pace.ms < 3) pace.half = false;
  } };
  var beat = (n = 0) => pace.half ? Math.floor((V3.time * 60 + n + 0.5) / 2) : V3.time;
  var over = (r, c, a) => ({ rect: (x, y, w, h) => r.fx.rect(x, y, w, h, c, a) });
  var quant = (a, n = 5) => Math.ceil(a * n) / n;
  function crescent(fx, x, y, a0, a1, R6, th, f, k, c, al) {
    const n = 10;
    let px0 = 0, py0 = 0, qx0 = 0, qy0 = 0;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = a0 + (a1 - a0) * u, w = th * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - k * 0.8) * (0.35 + u), c1 = Math.cos(a) * f, s1 = -Math.sin(a), px2 = x + c1 * R6, py = y + s1 * R6, qx = x + c1 * (R6 - w), qy = y + s1 * (R6 - w);
      if (i) {
        fx.tri(px0, py0, px2, py, qx, qy, c, al);
        fx.tri(px0, py0, qx, qy, qx0, qy0, c, al);
      }
      px0 = px2;
      py0 = py;
      qx0 = qx;
      qy0 = qy;
    }
  }
  var smallIcon = (r, kind, tier, x, y, k = 1) => {
    const c = rampOf(kind, tier), n = c.length, s = Math.max(1, Math.round(3 * k));
    r.batch.poly([[x - s - 1, y], [x, y - s - 1], [x + s + 1, y], [x, y + s + 1]].flat(), INK);
    r.batch.poly([[x - s, y], [x, y - s], [x + s, y], [x, y + s]].flat(), c[Math.floor(n / 2)]);
    r.batch.rect(Math.round(x) - 1, Math.round(y) - 1, 1, 1, c[n - 1]);
  };
  function render(r) {
    const cx = cam.x, t = V3.time, vx = Math.round(cx), bx = 0, H2 = B.hero, blade = bladeRamp(), { batch, fx } = r;
    const seen = (i) => Math.abs(roomX2(i) - cx) < VW2, halo = (x, y, r0, c, a) => {
      fx.style(FL2.back);
      fx.circle(x, y, r0, c, a);
      fx.circle(x, y, r0 * 0.62, c, a);
    };
    if (seen(0)) {
      const X = roomX2(0), F = F0, st = stats(S3), gx = X + OX2;
      batch.style(ST2.piece);
      drawGround(batch, F, X, S3.mineOpen - 1, t);
      batch.style(ST2.piece);
      drawHole(batch, fx.style(FL2.add), X, t, quant(Math.max(0, Math.min(1.4, V3.hole.x + (F.ending ? 0.8 : 0))), 8), holeLevel(S3), pace.half && (V3.odd = !V3.odd));
      if (F.gem) {
        batch.style(ST2.piece);
        fx.style(FL2.add);
        drawGem(batch, fx, X, F.gem, S3.mineOpen - 1, t);
      }
      if (F.ending && F.grains) {
        fx.style(FL2.add);
        for (let i = 0; i < 2; i++) {
          const q = Math.floor((t * 17 + i * 0.37) % 1 * F.grains);
          drawBolt(fx, gx + F.gx[q], OY2 + F.gy[q], gx + HOLE.x, OY2 + HOLE.y - 6, Math.floor(t * 20) + i, 0.6, 0.7, pace.half, 11044064, 15259903);
        }
      }
      if (V3.flash > 0 && S3.tab === "mine") {
        fx.style(FL2.add);
        fx.rect(vx - 8, -40, VW2 + 16, VH2 + 80, 16773328, quant(V3.flash, 12));
      }
      batch.style(ST2.tool);
      for (const d of F.dwarves) drawDwarf(batch, gx + d.x, OY2 + d.y + 5, d.face, d.id, d.walk, d.goal >= 0, d.swing, t);
      if (S3.tab === "mine" && !F.ending) {
        const h = F.hand, R6 = Math.round(reach(S3) + 1.5), x = Math.floor(gx + h.x), y = Math.floor(OY2 + h.y), c = h.idle < 1 ? 16768876 : 16777215;
        batch.style(ST2.bit);
        for (const ink2 of [1, 0]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const L = 4 + Math.round(Math.sin(t * 6) * 0.6), u = Math.min(a * R6, a * (R6 + L)), v = Math.min(b * R6, b * (R6 + L));
          batch.rect(x + u - ink2, y + v - ink2, (a ? L : 1) + ink2 * 2, (b ? L : 1) + ink2 * 2, ink2 ? INK : c);
        }
        fx.style(FL2.add);
        fx.ring(x + 0.5, y + 0.5, R6, 1, 16774860, 0.4);
      }
      for (const q of strikes) {
        const k = 1 - q.t / 0.22, [x, y] = q.pts[0], a = quant(k, 8), px2 = gx + x, py = OY2 + y;
        fx.style(FL2.add);
        if (q.pillar) {
          const w = (q.pillar === 1 ? 5 : 14) * (0.4 + 0.6 * k);
          fx.rect(px2 - w / 2, -G.sky, w, FY02 + G.sky, 16769162, a * 0.4);
          fx.rect(px2 - w / 4, -G.sky, w / 2, FY02 + G.sky, 16776160, a * 0.8);
        }
        {
          const jig = q.seed + Math.floor(q.t * 30) * 1.7;
          drawBolt(fx, px2 + Math.sin(q.seed) * 26, -G.sky, px2, py, jig, a, 0.7 + q.bolt * 0.12 + (q.big ? 0.8 : 0));
          if (q.big || q.amps) for (let i = 0; i < (q.big ? 6 : 3); i++) {
            const u = q.seed * 5 + i * (q.big ? 1.05 : 2.1), l = (q.big ? 26 : 13) * (0.6 + 0.4 * Math.sin(i * 7 + jig));
            drawBolt(fx, px2, py, px2 + Math.cos(u) * l, py + Math.sin(u) * l, jig + i, a, 0.55, true);
          }
          for (let i = 1; i < q.pts.length; i++) drawBolt(fx, gx + q.pts[i - 1][0], OY2 + q.pts[i - 1][1], gx + q.pts[i][0], OY2 + q.pts[i][1], q.seed + i, a, 0.8, pace.half);
        }
        q.pts.forEach((p, i) => {
          if (!i && !pace.half) fx.glow(gx + p[0], OY2 + p[1], q.r * 1.5 + 7, 10217727, a * 0.7);
          else fx.circle(gx + p[0], OY2 + p[1], (q.r * 0.7 + 2) * k, 10217727, a * 0.4);
        });
        batch.style(ST2.bit);
        drawStar(batch, px2, py, (3 + q.r * 0.7) * k, HOLY[3]);
      }
      for (const m of F.meteors) if (m.t > 0) {
        const u = m.t / 0.3;
        fx.style(FL2.add);
        batch.style(ST2.bit);
        drawMeteor(batch, fx, gx + m.x + m.side * (1 - u) * 46, OY2 + m.y - (1 - u) * (m.y + OY2 + 14), 6 + reach(S3) * 0.25, m.side, t, pace.half);
      }
    }
    if (seen(1)) drawForge(r, t);
    if (B.camp) {
      if (S3.built) {
        const skip = V3.rise?.id ?? "", at = { rect: (x, y, w, h, c) => batch.rect(x + bx, y, w, h, c) };
        batch.style(ST2.town);
        ink.town.shape(`${S3.built}/${skip}`, { draw: (b) => paintVillage(b, S3.built, skip) }, () => {
        }).draw(batch, bx, 0);
        if (V3.rise) paintRise(at, V3.rise.id, Math.min(1, V3.rise.t));
        paintLife(at, S3.built, Math.min(14, 1 + Math.floor(people(S3) / 9)), calm ? 0 : t, Math.min(1, Math.max(0, V3.cheer)));
      }
      drawCamp(r, bx, t);
    }
    for (const f of B.foes) {
      if (f.act === "die" && f.gone >= 1) continue;
      const M = V3.monFig, s = rig(f), lift = M.lift(f, t), y = GY2 - f.y - lift;
      if (B.mon.side === "guard") {
        fx.style(FL2.back);
        const R6 = M.r + 14 + Math.round(Math.sin(t * 3) * 2);
        fx.glow(bx + f.x, y - M.r, R6 + 12, B.mon.aura, 0.55);
        if (!calm && Math.random() < 0.3) bit(f.x + rand(-M.r, M.r), y - rand(0, M.r * 2), 0, -26, B.mon.aura, { g: 0, life: rand(0.3, 0.7), scr: 1, s: 1 });
      }
      if (M.aura) {
        fx.style(FL2.back);
        fx.glow(bx + f.x, y - 32, 56 + Math.sin(t * 3) * 4, 10108104, 0.5);
        fx.glow(bx + f.x - f.face * -26, y - 42, 20, 11559136, 0.4);
      }
      const it = foeInk(f.id).shape(beat(f.id), M.fig, () => M.build(f, t, s.x));
      batch.style(ST2.shadow);
      batch.ellipse(bx + f.x, GY2 + 1, M.r * (1 - Math.min(0.5, (f.y + lift) / 90)), 1.6, 0, INK);
      batch.style(ST2.foe);
      it.draw(batch, bx + Math.round(f.x), Math.round(y));
      if (f.flash > 0.45) {
        fx.style(FL2.alpha);
        it.draw(over(r, 16777215, M.aura ? 0.25 : 0.55), bx + Math.round(f.x), Math.round(y));
      }
    }
    if (H2.x < 246 || B.errand) {
      const hy = H2.y, y = GY2 - Math.round(hy), x = bx + Math.round(H2.x);
      batch.style(ST2.shadow);
      batch.ellipse(x, GY2 + 1, 11 * (1 - Math.min(0.5, hy / 80)), 1.6, 0, INK);
      const him = ink.hero.shape(beat(), V3.heroFig.fig, () => V3.heroFig.build(H2, t, V3.hero.x, V3.trail));
      for (const g of V3.ghosts) {
        fx.style(FL2.alpha);
        const k = g.t / 0.24;
        for (let i = 0; i < 3; i++) {
          const u = (i + 0.4) / 3 * (0.6 + 0.4 * k);
          him.draw(over(r, i === 2 ? 10276084 : 4882388, quant((1 - k) * (0.2 + i * 0.14), 6)), Math.round(bx + g.x + (g.x1 - g.x) * u), y);
        }
      }
      batch.style(ST2.hero);
      him.draw(batch, x, y);
      if (H2.hurt > 0.3) {
        fx.style(FL2.alpha);
        him.draw(over(r, 15755870, 0.6), x, y);
      }
    }
    fx.style(FL2.add);
    for (const a of arcs) {
      if (a.t < 0) continue;
      const k = a.t / a.life, al = quant(1 - k * k, 4), edge = blade[Math.max(1, blade.length - 3)], core = 16777215, e = 1 - (1 - Math.min(1, k * 2.4)) ** 2;
      if (a.kind === "arc") {
        const A0 = [[2.3, -0.9], [-1.3, 1.9], [2.7, -0.6], [-1.2, 2], [0, 0]][a.i], x = bx + a.x + a.f * 6;
        if (a.i === 4) {
          fx.ellipse(bx + a.x, a.y + 3, 36 * e, 7 * (1 - k * 0.5), edge, al * 0.35);
          fx.ring(bx + a.x, a.y + 3, 34 * e, 3 * (1 - k) + 1, core, al * 0.8, 0.22);
        } else {
          const a1 = A0[0] + (A0[1] - A0[0]) * e, a0 = A0[0] + (A0[1] - A0[0]) * Math.max(0, k * 1.5 - 0.7);
          crescent(fx, x, a.y, a0, a1, 31, 13, a.f, k, edge, al * 0.75);
          crescent(fx, x, a.y, a0, a1, 29, 6, a.f, k, core, al * 0.9);
        }
      } else if (a.kind === "bolt") {
        let px2 = bx + a.x + Math.sin(a.a) * 22, py = -6;
        for (let i = 1; i <= 6; i++) {
          const nx = bx + a.x + (i === 6 ? 0 : Math.sin(a.a + i * 2.4) * 11), ny = -6 + (GY2 + 6) * i / 6;
          fx.band(px2, py, nx, ny, 9 * (1 - k), 9 * (1 - k), 16762970, al * 0.6);
          fx.band(px2, py, nx, ny, 3, 3, core, al);
          px2 = nx;
          py = ny;
        }
        fx.glow(bx + a.x, GY2 - 8, 30, 16773288, al * 0.7);
      } else if (a.kind === "dash") {
        const w = 1 - k;
        fx.band(bx + a.x, a.y, bx + a.x1, a.y, 1, 11 * w, edge, al * 0.5);
        fx.band(bx + a.x, a.y + 1, bx + a.x1, a.y + 1, 0.6, 4.5 * w, core, al * 0.9);
        for (let i = 0; i < 3; i++) fx.line(bx + a.x + (a.x1 - a.x) * k * 0.6, a.y - 9 + i * 8, bx + a.x1, a.y - 9 + i * 8, 1, core, al * 0.4);
      } else {
        const L = a.r * (0.5 + e * 0.6), c = Math.cos(a.a) * L, s = Math.sin(a.a) * L, n = 3.4 * (1 - k), nx = -Math.sin(a.a) * n, ny = Math.cos(a.a) * n;
        fx.poly([bx + a.x - c, a.y - s, bx + a.x + nx, a.y + ny, bx + a.x + c, a.y + s, bx + a.x - nx, a.y - ny], core, al);
        fx.star?.(bx + a.x, a.y, 9 * (1 - k), 16773288, al * 0.8);
      }
    }
    for (const q of rings) {
      const k = q.t / 0.36;
      fx.ring((q.scr ? bx : 0) + q.x, q.y, q.r * (1 - (1 - k) ** 3), 3.4 * (1 - k) + 0.6, q.c, quant(1 - k, 4), q.scr && q.y >= GY2 ? 0.3 : 1);
    }
    if (welds.length) {
      fx.style(FL2.add);
      for (const b of welds) {
        const k = b.t / b.life;
        fx.line(b.x, b.y, b.x - b.vx * 0.03, b.y - b.vy * 0.03, 1, k < 0.25 ? 16777215 : k < 0.55 ? 16769162 : k < 0.8 ? 16753212 : 14699560, quant(1 - k * 0.6, 6));
      }
    }
    for (const b of bits) {
      batch.style(b.glow ? ST2.glow : ST2.bit);
      const s = b.t > b.life * 0.7 ? 1 : b.s;
      batch.rect(Math.round((b.scr ? bx : 0) + b.x), Math.round(b.y), s, s, b.c);
    }
    batch.style(ST2.bit);
    for (const l of loots) {
      let x, y, k = 1;
      if (l.t < l.wait) {
        x = (l.scr ? bx : 0) + l.x;
        y = l.y;
      } else {
        const u = (l.t - l.wait) / 0.42, e = u * u * u;
        x = vx + l.x0 + ((l.kind === "stone" ? 40 : 200) - l.x0) * e;
        y = l.y0 + (VH2 + 6 - l.y0) * e - Math.sin(u * Math.PI) * 14;
        k = 1 + Math.sin(u * Math.PI) * 0.3;
      }
      smallIcon(r, l.kind, l.tier, Math.round(x), Math.round(y), k);
    }
    if (S3.gear.sword?.mix && !calm && Math.random() < (/slash|dash|spin|slam/.test(H2.act) ? 0.7 : 0.16)) bit(H2.x + H2.face * rand(6, 20), GY2 - H2.y - rand(3, 20), 0, rand(-26, -8), MIX[S3.gear.sword.mix].color, { g: 0, life: rand(0.25, 0.5), scr: 1, s: Math.random() < 0.3 ? 2 : 1 });
    if (S3.gear.charm && !calm && Math.random() < 0.05 + S3.gear.charm.tier * 0.012) bit(H2.x + rand(-13, 13), GY2 - H2.y - rand(4, 34), 0, -14, GEMS[Math.min(5, S3.gear.charm.tier)][1], { g: 0, life: rand(0.4, 0.8), scr: 1, s: 1 });
    if (V3.gift) {
      const u = Math.min(1, V3.gift.t / 0.7), e = u * u * (3 - 2 * u), x0 = forgeX + ANVIL, x = x0 + (H2.x - x0) * e, y = 48 + (GY2 - 20 - 48) * e - Math.sin(u * Math.PI) * 16, m = METAL[V3.gift.tier];
      fx.style(FL2.add);
      fx.glow(x, y, 24, m[3], 0.6);
      batch.style(ST2.bit);
      product(batch, V3.gift.slot, V3.gift.tier, x, y);
      if (Math.random() < 0.6) sparks(x, y, 1, m);
    }
    if (V3.warn > 0 && S3.tab !== "forge") {
      fx.style(FL2.alpha);
      const a = quant(Math.abs(Math.sin(V3.warn * 6)) * 0.3, 5);
      fx.rect(vx - 8, -40, VW2 + 16, GY2 + 40, 8001328, a);
    }
  }
  var shop = (
    /** @type {any} */
    null
  );
  function drawForge(r, t) {
    const { batch: b, fx } = r, X = forgeX, J = S3.forging, g = S3.gift, p = J ?? g, F = S3.furnace, on = F.n ? 0.9 + V3.fire * 0.5 : 0.35 + V3.fire * 0.4;
    if (!shop || shop.at !== b.stamp()) {
      const c = /* @__PURE__ */ new Map();
      shop = { at: b.stamp(), px: Uint32Array.from(G.plate, (v) => {
        if (v < 0) return 0;
        let k = c.get(v);
        if (k === void 0) c.set(v, k = b.color(v));
        return k;
      }) };
    }
    b.style(ST2.plate);
    b.image(shop.px, PW2, PH, X, -PT2);
    b.style(ST2.shop);
    fx.style({ ...FL2.add, z: 0.36 });
    drawFire(b, X, on, t);
    fx.circle(X + FIRE_AT.x, FIRE_AT.y - 8, 14 + Math.round(on * 4 + Math.sin(t * 9) * 1.5), 16742954, 0.05 + on * 0.04);
    fx.circle(X + FIRE_AT.x, FIRE_AT.y - 3, 11, 16757850, 0.05 + on * 0.05);
    drawSmoke(b, X, F.n ? 1 : 0, calm ? 0 : t, V3.puff ?? 0);
    if (F.n) {
      const m = METAL[F.metal], y = TOP2 - 4;
      b.rect(X + FIRE_AT.x - 8, y - 1, 16, 5, INK);
      b.rect(X + FIRE_AT.x - 7, y, 14, 3, m[1]);
      b.rect(X + FIRE_AT.x - 7, y, Math.max(1, Math.round(14 * Math.min(1, F.heat))), 2, FIRE[F.heat > 0.7 ? 4 : 3]);
    }
    {
      const q = plan(S3), m = q ? recipe(S3, q.slot, q.tier).metal : S3.mineOpen - 1, n = S3.ingot[m];
      if (n) drawIngots(b, X + 176, m, Math.ceil(Math.min(9, n / 6)));
    }
    for (const q of V3.rain) if (q.t > 0) {
      const u2 = q.t / 0.4, y = -PT2 + (CHIM.y + PT2) * u2 * u2;
      smallIcon(r, "ore", q.m, X + CHIM.x + q.x * (1 - u2 * 0.5), y, 0.8);
    }
    const u = V3.blow ?? -1, pose = g || u < 0 ? 0 : u < 0.22 || u > 0.94 ? 2 : 1;
    b.style(ST2.smith);
    drawSmith(b, X + SMITH, GY2 - 2, pose, u >= 0 ? 0 : Math.sin(t * 2.4) > 0.4 ? 1 : 0);
    if (J) {
      const k = Math.min(1, J.t / J.dur / 0.55);
      b.style(ST2.smith);
      product(b, J.slot, J.tier, X + ANVIL, TOP2 - 9 + Math.round(V3.anvil.x * 3), k, k < 1 || Math.sin(t * 9) > 0.6 ? FIRE : null);
    }
    if (g && p) {
      const y = 44 + Math.round(Math.sin(t * 3) * 2), m = METAL[Math.min(6, g.tier)], c = X + ANVIL;
      fx.style({ ...FL2.add, z: 0.36 });
      for (let i = 0; i < 8; i++) {
        const a = t * 0.5 + i * TAU29 / 8;
        fx.tri(c, y, c + Math.cos(a) * 40, y + Math.sin(a) * 40, c + Math.cos(a + 0.2) * 40, y + Math.sin(a + 0.2) * 40, m[3], 0.2);
      }
      b.style(ST2.smith);
      product(b, g.slot, g.tier, c, y);
    }
  }
  function drawCamp({ batch: b, fx }, bx, t) {
    const y = GY2, L = bx + CAMP.left, T = y - 45, fl2 = Math.sin(t * 9) * Math.sin(t * 5.3);
    b.style(ST2.prop);
    stamp(b, CAMP_ART, L, T);
    stamp(b, FLAG, L + 37, T + 2, { dy: (i) => Math.round(Math.sin(t * 5 - i * 0.7) * i * 0.13) });
    b.style(ST2.tool);
    stamp(b, FIRE_ART, L + 27, T + 31, { dx: (j) => Math.round(Math.sin(t * 9 - j * 0.8) * Math.max(0, 7 - j) * 0.24), dy: (i) => i > 1 && i < 7 ? Math.round(Math.sin(t * 11 + i * 1.9) * 0.8) : 0 });
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.7 + i / 3) % 1;
      b.rect(Math.round(L + 31 + Math.sin(i * 5 + t * 2) * 5), Math.round(T + 34 - u * 22), 1, 1, u < 0.5 ? 16566862 : 16472637);
    }
    fx.style(FL2.back);
    fx.circle(L + 31, T + 38, 19 + Math.round(fl2 * 1.5), 16751162, 0.09);
    fx.circle(L + 20, T + 21, 8, 16766058, 0.12);
    b.style(ST2.prop);
    const k = V3.dummy.x * 24;
    stamp(b, DUMMY, bx + CAMP.dummy - 16, y - 36, { dx: (j) => Math.round(k * Math.max(0, 31 - j) / 31) });
    if (B.state === "home" && B.hero.act === "sit") {
      const u = t * 0.45 % 1;
      b.style(ST2.bit);
      const x = Math.round(bx + CAMP.seat + 9 + u * 7), z = Math.round(y - 42 - u * 14), n = u > 0.5 ? 5 : 4;
      b.rect(x, z, n, 1, 16777215);
      b.rect(x + 1, z + 2, 2, 1, 16777215);
      b.rect(x + 2, z + 1, 2, 1, 16777215);
      b.rect(x, z + 3, n, 1, 16777215);
    }
  }
  var wrap3 = (
    /** @type {any} */
    null
  );
  var shifted = (u) => {
    if (wrap3?.u !== u) {
      wrap3 = Object.create(u);
      wrap3.u = u;
      wrap3.rect = (x, y, w, h, c, a) => u.rect(x - OFF, y + G.sky, w, h, c, a);
      wrap3.bitmap = (b, w, h, x, y, c, a) => u.bitmap(b, w, h, x - OFF, y + G.sky, c, a);
    }
    return wrap3;
  };
  function product(b, slot, tier, x, y, k = 1, ramp = null) {
    const d = gearDots(slot, tier, ramp), H2 = GN / 2, X = Math.round(x) - H2, Y = Math.round(y) - H2, R6 = 5 + k * 16;
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; ) {
      const c = d[j * GN + i], on = k >= 1 || (i - (H2 - 0.5)) ** 2 + (j - (H2 - 0.5)) ** 2 < R6 * R6;
      if (c < 0 || !on) {
        i++;
        continue;
      }
      let n = i + 1;
      while (n < GN && d[j * GN + n] === c && (k >= 1 || (n - (H2 - 0.5)) ** 2 + (j - (H2 - 0.5)) ** 2 < R6 * R6)) n++;
      b.rect(X + i, Y + j, n - i, 1, c);
      i = n;
    }
  }
  function drawUi(raw) {
    const ui = OFF || G.sky ? shifted(raw) : raw;
    const bar = (x, y, w, k, c, c2) => {
      ui.rect(x - 1, y - 1, w + 2, 5, INK);
      ui.rect(x, y, w, 3, 4537165);
      const n = Math.round(w * Math.max(0, k));
      if (n > 0) {
        ui.rect(x, y, n, 3, c);
        ui.rect(x, y, n, 1, c2);
      }
    };
    const bx = Math.round(cam.x), field = Math.abs(bx) < 120;
    if (field) for (const f of B.foes) {
      if (f.hp <= 0 || f.act === "enter") continue;
      const boss = B.mon.side === "boss" || B.mon.side === "guard", w = boss ? 88 : 20, y = boss ? 7 : GY2 + 5;
      bar(Math.round(boss ? 100 : f.x - 10) - bx, y, w, f.hp / f.max, 12725312, 15755870);
      if (f.act === "wind") {
        const h = Math.round(GY2 - V3.monFig.r * 2 - 18 - V3.monFig.fly - (boss ? 6 : 0));
        ui.rect(Math.round(f.x) - 2, h - 1, 4, 11, INK);
        ui.rect(Math.round(f.x) - 1, h, 2, 6, 16107596);
        ui.rect(Math.round(f.x) - 1, h + 7, 2, 2, 16107596);
      }
    }
    for (const n of nums) {
      const k = n.t / 0.62, e = 1 - (1 - k) ** 3;
      font_exports.draw(ui, n.text, Math.round(n.x - bx + n.vx * e), Math.round(n.y - 15 * e - (n.big ? Math.sin(Math.min(1, k * 5) * Math.PI) * 5 : 0)), { font: n.big ? FONT_BOLD : FONT_UI, color: n.c, outline: INK, align: "center", alpha: k > 0.7 ? 0.5 : 1 });
    }
    if (hitCount > 4 && field) font_exports.draw(ui, `${hitCount} HIT`, 5, 40, { font: FONT_BOLD, color: hitCount > 40 ? 16768876 : 16777215, outline: INK, align: "left" });
  }
  async function boot() {
    const canvas = (
      /** @type {HTMLCanvasElement} */
      document.getElementById("view")
    );
    G.wheel = createWheel(document.getElementById("w-view"), sfx);
    G.ui = createUi(G, data_exports);
    app = setView();
    G.ui.fit();
    let loop;
    try {
      canvas.width = G.viewW;
      canvas.height = G.viewH;
      eye.x = cam.x + OFF;
      bakeNow();
      loop = createLoop({ update, render() {
        if (G.wheel.on) {
          G.wheel.draw();
          if (eye.skip = !eye.skip) return;
        }
        app.begin(eye.x);
        render(app);
        app.end(eye.shakeX, eye.shakeY, drawUi);
      } });
      const go = loop.advance;
      loop.advance = (ms) => {
        const t = performance.now(), n = go(ms);
        pace.note(performance.now() - t);
        return n;
      };
      loop.step(0);
    } catch (e) {
      G.ui.trouble(`게임을 시작하지 못했습니다. ${String(e?.message ?? e).slice(0, 160)}`, true);
      throw e;
    }
    G.app = { loop, renderer: app };
    G.ui.start();
    if (!Q4.get("hold")) loop.start();
    if (Q4.get("dev")) {
      globalThis.G = G;
      globalThis.__px = { step: (n) => loop.step(n) };
    }
    let hid = 0;
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        hid = Date.now();
        save();
      } else if (hid) {
        offline((Date.now() - hid) / 1e3);
        hid = 0;
      }
    });
    addEventListener("pagehide", save);
  }
  var hot = (
    /** @type {any} */
    window.claude?.hot
  );
  hot?.snapshot?.(() => ({ save: { ...S3, at: Date.now() } }));
  if (hot?.ready) hot.ready((d) => {
    if (d?.save?.v === 1 && d.save.at > S3.at) {
      Object.assign(S3, restore(d.save));
    }
    boot();
  });
  else boot();
})();
