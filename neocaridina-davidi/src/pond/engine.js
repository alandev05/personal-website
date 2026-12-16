/*
 * The pond: koi drawn in character cells over a pixel pond floor, seen through water ray traced per pixel in WebGL,
 * under the name drawn in the same cells.
 *
 * The koi and the title are adapted from pond.js in github.com/pursurer/ascii-koi, used under the MIT licence below
 * (changes: the dark pond palette, painted koi varieties, a slimmer body with no eyes or barbels, a floor hook,
 * fish food only). Technique informed by stackedlol/ascii-sharks (MIT) and daoho.dev.
 *
 * MIT License
 *
 * Copyright (c) 2026 pursurer
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

/* ── small maths ── */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const lerp = (a, b, e) => a + (b - a) * e;
/* a hash of two integers, 0 to 1 */
const h2 = (a, b) => { let x = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1); x = Math.imul(x ^ (x >>> 15), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
/* value noise, 0 to 1 */
const noise = (x, y, seed) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = sstep(0, 1, x - xi), v = sstep(0, 1, y - yi);
  const a = h2(xi + seed * 131, yi), b = h2(xi + 1 + seed * 131, yi), c = h2(xi + seed * 131, yi + 1), d = h2(xi + 1 + seed * 131, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
};
const rgb = (hex) => { const m = String(hex).trim().match(/^#?([0-9a-f]{6})$/i); const n = m ? parseInt(m[1], 16) : 0; return [n >> 16, (n >> 8) & 255, n & 255]; };
const mixC = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const pack = (c) => (clamp(c[0] | 0, 0, 255) << 16) | (clamp(c[1] | 0, 0, 255) << 8) | clamp(c[2] | 0, 0, 255);
const css = (n) => `rgb(${n >> 16},${(n >> 8) & 255},${n & 255})`;
const lineGlyph = (dx, dy) => { const d = Math.hypot(dx, dy) || 1; return Math.abs(dy) < 0.38 * d ? "-" : Math.abs(dx) < 0.38 * d ? "|" : dx * dy > 0 ? "\\" : "/"; };

/* Deterministic randomness, so the shoal swims the same way on every load. */
function seeded(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

/* ── koi body, as fractions of length: s runs from snout (0) to tail tip (1) ── */
const BODY_END = 0.76;
const halfW = (s) => 0.88 * (s < 0.1 ? 0.118 * Math.pow(Math.sin(s / 0.1 * Math.PI / 2), 0.6)
  : s < 0.3 ? 0.118 + 0.02 * sstep(0.1, 0.3, s)
  : 0.03 + 0.108 * (1 - sstep(0.3, BODY_END, s)));
const tailW = (s) => 0.028 + 0.165 * Math.pow(sstep(0.72, 1, s), 0.85);
const hit = { kind: 0, across: 0, rs: 1, ra: 0 };
/* fin: an ellipse leaning back from a root on the body's edge */
function fin(s, a, rootS, angle, reach, width) {
  const ra = halfW(rootS) * 0.85, ca = Math.cos(angle), sa = Math.sin(angle);
  const ds = s - rootS, da = a - ra;
  const along = ds * ca + da * sa - reach, perp = -ds * sa + da * ca;
  if ((along / reach) ** 2 + (perp / width) ** 2 > 1) return false;
  hit.kind = 2; hit.rs = ds; hit.ra = da;
  return true;
}
/* 1 body, 2 fin or tail, 4 the ridge along the back */
function classify(s, a, past, flare, ahead) {
  hit.kind = 0; hit.across = 1; hit.rs = 1; hit.ra = 0;
  if (ahead > 0) return false;
  const w = halfW(s);
  if (s <= BODY_END && a <= w) {
    hit.across = a / w;
    hit.kind = s > 0.3 && s < 0.6 && hit.across < 0.13 ? 4 : 1;
    return true;
  }
  if (s > 0.7 && past <= 0) {
    const tw = tailW(s) * flare;
    if (a <= tw && s <= 0.88 + 0.12 * (a / tw)) { hit.kind = 2; hit.rs = 1; hit.ra = (a / tw) * 0.8; return true; }
  }
  return fin(s, a, 0.2, 0.9 + 0.45 * (flare - 1), 0.07 * flare, 0.038) || fin(s, a, 0.47, 0.75, 0.038, 0.019);
}

/* the most one joint of a koi turns from the one in front of it, in radians */
const BEND = 0.42;
/* More koi in a bigger pond, by width or by area, up to `most`. */
const room = (w, h, most) => clamp(Math.max(w / 210, w * h / 85000), 3, most);
/* Fish food: how long a pellet floats before it sinks out of sight, and how long it takes to sink. */
const FLOAT = 16, SINKING = 2.5;
/* how long the ring of a gulp, and of a landing pellet, lasts */
const RING_LIFE = 1.2, TINY_LIFE = 0.7;

/*
 * The koi: each is a chain of spine nodes that trails its head, plus a travelling body wave. Every character cell
 * is sampled against the nearest point on the spine (with sub-samples for soft edges), classified as body or fin,
 * coloured by the fish's painter, and shaded by a light from the upper left: light skin gets sparse glyphs,
 * shadowed skin dense ones. Koi cast a shadow on the pond floor and leave a short wake; fish food draws them up.
 *
 * opts: { canvas, palette: { water, dot }, mono, most, dpr(), reduce, floor(ctx, o), dress(fish, i) }
 */
function createPond(opts) {
  const canvas = opts.canvas, ctx = canvas.getContext("2d"), reduce = !!opts.reduce, MONO = opts.mono, MOST = opts.most;
  const N = 10, RAMP = " .:-=+*#%@", SUB = [0.25, 0.25, 0.75, 0.25, 0.25, 0.75, 0.75, 0.75];
  let vw = 0, vh = 0, dpr = 1, cw = 10, ch = 13, cols = 0, rows = 0, K = 1.85;
  let t = 0;
  let P = null;
  let tileRGB, tileA, glyphRGB, glyphA, glyphCode, shade, wake, wakeTmp;
  const touched = [];
  let fish = [];
  const rings = [], food = [], bubbles = [];
  /* Caustics: two drifting noise fields; where they meet, light gathers in a thin moving net, as on a pool floor. */
  const caus = (x, y) => 1 - Math.min(1, Math.abs(noise(x / 46 + t * 0.21, y / 46 - t * 0.13, 7) - noise(x / 39 - t * 0.17, y / 52 + t * 0.19, 11)) * 5.5);

  function makeFish() {
    fish = Array.from({ length: MOST }, (_, i) => {
      const r = seeded("koi" + i);
      const right = i % 2 === 0, a = right ? (r() - 0.5) * 0.3 : Math.PI + (r() - 0.5) * 0.3;
      const L0 = 128 + r() * 52, seg = L0 / (N - 1);
      const nodes = new Float32Array(N * 2);
      for (let j = 0; j < N; j++) { nodes[j * 2] = -Math.cos(a) * seg * j; nodes[j * 2 + 1] = -Math.sin(a) * seg * j; }
      const seed = i * 97 + 13;
      return {
        seen: 1, seed, a, nodes, seg, L0,
        cruise: 24 + r() * 12, nx: (i * 0.38 + 0.15) % 1, ny: 0.22 + r() * 0.56, depth: 0.35 + r() * 0.65, phase: r() * 6.28,
        beat: 0.5, turn: 0,
        /* feeding: how keen, when it may eat again, how close to the surface, the burst after a gulp, the pellet it is after */
        appetite: h2(seed, 5), fullUntil: 0, rise: 0, kick: 0, meal: null,
      };
    });
    fish.forEach((f, i) => opts.dress(f, i));
  }

  function size(w, h) {
    dpr = opts.dpr();
    vw = w; vh = h;
    cw = clamp(Math.round(vw / 150), 7, 10); ch = cw + 3; K = 1.85 * clamp(vw / 1000, 0.62, 1);
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    cols = Math.ceil(vw / cw); rows = Math.ceil(vh / ch);
    const n = cols * rows;
    tileRGB = new Uint32Array(n); tileA = new Float32Array(n); glyphRGB = new Uint32Array(n); glyphA = new Float32Array(n);
    glyphCode = new Uint16Array(n); shade = new Float32Array(n); wake = new Float32Array(n); wakeTmp = new Float32Array(n);
    touched.length = 0;
  }
  const count = () => Math.round(room(vw, vh, MOST));
  const headX = (f) => f.nx * vw, headY = (f) => f.ny * vh;

  function stamp(x, y, rad, amt) {
    const c = Math.floor(x / cw), r = Math.floor(y / ch);
    for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) {
      const cc = c + dc, rr = r + dr, d = Math.hypot(dc, dr * ch / cw);
      if (cc < 0 || rr < 0 || cc >= cols || rr >= rows || d > rad) continue;
      wake[rr * cols + cc] = Math.min(1, wake[rr * cols + cc] + amt * (1 - d / (rad + 1)));
    }
  }

  /* The nearest pellet this koi can see; pellets other koi already chose count as farther, so the shoal spreads out over the food. */
  function mealFor(f, list, hx, hy) {
    if (f.appetite < 0.18 || t < f.fullUntil) return null;
    let best = null, bd = (240 + 320 * f.appetite) * K;
    for (const p of list) {
      const d = Math.hypot(p.x - hx, p.y - hy) + p.claim * 60 * K;
      if (d < bd) { bd = d; best = p; }
    }
    if (best) best.claim++;
    return best;
  }

  function eat(p, f) {
    p.eaten = t;
    f.fullUntil = t + 0.3 + 0.5 * h2(f.seed, Math.round(t * 10));
    f.kick = 1;
    rings.push({ x: p.x, y: p.y, born: t, k: K * 0.7, tiny: false });
    stamp(p.x, p.y, 1, 0.6);
    for (let j = 0; j < 3; j++) bubbles.push({ x: p.x + (h2(p.seed, j) - 0.5) * 14 * K, y: p.y + (h2(p.seed, j + 9) - 0.5) * 10 * K, born: t + j * 0.09 });
  }

  function step(dt) {
    const zw = Math.max(1, vw), zh = Math.max(1, vh), k = K;
    const maxTilt = 1.0, yLo = 0.14, yHi = 1 - yLo;
    const menu = food.filter((p) => p.eaten < 0 && t > p.land - 0.25 && t - p.land < FLOAT);
    for (const p of menu) p.claim = 0;
    const n = count();
    fish.forEach((f, i) => {
      /* A koi that comes or goes as the window is resized fades over half a second. */
      const want = i < n ? 1 : 0;
      f.seen = clamp(f.seen + Math.sign(want - f.seen) * dt * 2, Math.min(f.seen, want), Math.max(f.seen, want));
      const right = Math.cos(f.a) > 0, base = right ? 0 : Math.PI;
      f.beat = 0.5 + 0.5 * Math.sin(t * 0.45 + f.seed);
      let turn = Math.sin(t * 0.29 + f.seed) * 0.32 + Math.sin(t * 0.11 + f.seed * 1.7) * 0.22;
      if (f.ny < yLo) turn += right ? 0.7 : -0.7;
      if (f.ny > yHi) turn += right ? -0.7 : 0.7;
      const tilt = Math.atan2(Math.sin(f.a - base), Math.cos(f.a - base));
      if (Math.abs(tilt) > maxTilt) turn -= Math.sign(tilt) * 1.4;
      f.turn = lerp(f.turn, turn, Math.min(1, dt * 2));
      const hx = headX(f), hy = headY(f);
      /* Food: rise and race to it. */
      let hurry = 1;
      f.meal = menu.length ? mealFor(f, menu, hx, hy) : null;
      if (f.meal) {
        const p = f.meal, dist = Math.hypot(p.x - hx, p.y - hy);
        const d = Math.atan2(Math.sin(Math.atan2(p.y - hy, p.x - hx) - f.a), Math.cos(Math.atan2(p.y - hy, p.x - hx) - f.a));
        f.turn = lerp(f.turn, clamp(d * 3.6, -3.4, 3.4), Math.min(1, dt * 7));
        /* fast from afar, slower close in so it can turn onto the pellet */
        hurry = 1.2 + 1.3 * clamp(dist / (150 * k), 0, 1) * (Math.abs(d) < 1.1 ? 1 : 0.45);
        f.rise = Math.min(1, f.rise + dt * 1.6);
      } else f.rise = Math.max(0, f.rise - dt * 0.3);
      hurry *= 1 + 0.9 * f.kick;
      f.kick *= Math.exp(-3.5 * dt);
      f.a += f.turn * dt;
      const speed = f.cruise * (0.65 + 0.7 * f.beat) * hurry;
      const dx = Math.cos(f.a) * speed * dt, dy = Math.sin(f.a) * speed * dt;
      f.nx += dx * k / zw;
      f.ny += dy * k / zh;
      /*
       * The head stays at the origin; the rest of the chain trails it. No joint
       * bends further than BEND, so a turning koi curls into a C and the tail
       * swings round after the head instead of folding the body over itself.
       */
      const nd = f.nodes;
      for (let j = 1; j < N; j++) { nd[j * 2] -= dx; nd[j * 2 + 1] -= dy; }
      let bx = -Math.cos(f.a), by = -Math.sin(f.a);
      for (let j = 1; j < N; j++) {
        const px = nd[(j - 1) * 2], py = nd[(j - 1) * 2 + 1];
        let vx = nd[j * 2] - px, vy = nd[j * 2 + 1] - py;
        const d = Math.hypot(vx, vy) || 1; vx /= d; vy /= d;
        const bend = Math.atan2(bx * vy - by * vx, bx * vx + by * vy);
        if (Math.abs(bend) > BEND) { const r = Math.sign(bend) * BEND, c = Math.cos(r), s = Math.sin(r); vx = bx * c - by * s; vy = bx * s + by * c; }
        nd[j * 2] = px + vx * f.seg; nd[j * 2 + 1] = py + vy * f.seg;
        bx = vx; by = vy;
      }
      f.phase += dt * (2.6 + 5 * f.beat) * (1 + 0.6 * f.kick);
      const m = (f.L0 * k * 1.45) / zw;
      if (f.nx > 1 + m) f.nx = -m;
      if (f.nx < -m) f.nx = 1 + m;
      /* the mouth reaches the pellet: one gulp */
      if (f.meal && Math.hypot(f.meal.x - headX(f), f.meal.y - headY(f)) < 14 * k) eat(f.meal, f);
      /* wake from the tail */
      if (f.seen > 0) {
        const tc = Math.floor((headX(f) + nd[(N - 1) * 2] * k) / cw), tr = Math.floor((headY(f) + nd[(N - 1) * 2 + 1] * k) / ch);
        if (tc >= 0 && tr >= 0 && tc < cols && tr < rows) wake[tr * cols + tc] = Math.min(1, wake[tr * cols + tc] + 0.18 * f.beat * dt * 30);
      }
    });
    /* wake: spreads a little and fades, the edge cells too: a neighbour beyond the edge counts as the cell
       itself, so a wake left by a koi passing the edge fades like any other instead of piling up there */
    const fade = Math.exp(-dt * 1.4);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, w = wake[i];
      const n = (c > 0 ? wake[i - 1] : w) + (c < cols - 1 ? wake[i + 1] : w) + (r > 0 ? wake[i - cols] : w) + (r < rows - 1 ? wake[i + cols] : w);
      wakeTmp[i] = (w * 0.84 + n * 0.04) * fade;
    }
    [wake, wakeTmp] = [wakeTmp, wake];
  }

  /* ── rasterising one koi into the cell buffers ── */
  const spine = new Float32Array(N * 2), arc = new Float32Array(N);
  let arcTotal = 1, S = 0, V = 0, D = 0, TX = 1, TY = 0, SEG = 0;
  function sample(px, py, L, flareL, flareR, from = 0, to = N - 2) {
    let best = Infinity, bs = 0, sign = 1, past = 0, ahead = 0;
    for (let n = from; n <= to; n++) {
      const ax = spine[n * 2], ay = spine[n * 2 + 1], sx = spine[n * 2 + 2] - ax, sy = spine[n * 2 + 3] - ay;
      const len2 = sx * sx + sy * sy || 1, raw = ((px - ax) * sx + (py - ay) * sy) / len2, u = clamp(raw, 0, 1);
      const d2 = (px - ax - sx * u) ** 2 + (py - ay - sy * u) ** 2;
      if (d2 < best) {
        const len = Math.sqrt(len2), cross = sx * (py - ay) - sy * (px - ax);
        best = d2; bs = (arc[n] + u * len) / arcTotal; sign = cross >= 0 ? 1 : -1;
        past = n === N - 2 ? Math.max(0, raw - 1) * len : 0;
        ahead = n === 0 ? Math.max(0, -raw) * len : 0;
        TX = sx / len; TY = sy / len; SEG = n;
      }
    }
    D = Math.sqrt(best); S = bs; V = D * sign;
    return classify(bs, D / L, past / L, sign > 0 ? flareL : flareR, ahead / L);
  }

  function rasterize(f) {
    const k = K, hx = headX(f), hy = headY(f), L = f.L0 * k;
    const swim = 0.25 + 0.9 * f.beat;
    for (let n = 0; n < N; n++) {
      const s = n / (N - 1), a = Math.max(0, n - 1), b = Math.min(N - 1, n + 1);
      let tx = f.nodes[a * 2] - f.nodes[b * 2], ty = f.nodes[a * 2 + 1] - f.nodes[b * 2 + 1];
      const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const off = L * 0.045 * (0.05 + 0.95 * Math.pow(s, 2.2)) * swim * Math.sin(f.phase - s * 4.6);
      spine[n * 2] = hx + f.nodes[n * 2] * k - ty * off;
      spine[n * 2 + 1] = hy + f.nodes[n * 2 + 1] * k + tx * off;
    }
    arc[0] = 0;
    for (let n = 1; n < N; n++) arc[n] = arc[n - 1] + Math.hypot(spine[n * 2] - spine[n * 2 - 2], spine[n * 2 + 1] - spine[n * 2 - 1]);
    arcTotal = arc[N - 1] || 1;
    const bank = clamp(f.turn * 0.5, -0.3, 0.3), scull = 0.15 * (1 - f.beat) * Math.sin(f.phase * 0.5);
    const flareL = 1 + scull - bank, flareR = 1 - scull + bank;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let n = 0; n < N; n++) { x0 = Math.min(x0, spine[n * 2]); x1 = Math.max(x1, spine[n * 2]); y0 = Math.min(y0, spine[n * 2 + 1]); y1 = Math.max(y1, spine[n * 2 + 1]); }
    const reach = L * 0.27;
    const c0 = Math.max(0, Math.floor(Math.max(x0 - reach, 0) / cw)), c1 = Math.min(cols - 1, Math.floor(Math.min(x1 + reach, vw) / cw));
    const r0 = Math.max(0, Math.floor(Math.max(y0 - reach, 0) / ch)), r1 = Math.min(rows - 1, Math.floor(Math.min(y1 + reach, vh) / ch));
    if (c0 > c1 || r0 > r1) return;
    const diag = Math.hypot(cw, ch);
    /* A koi rising for food comes up toward the surface: brighter, its shadow further below it. */
    const depth = lerp(f.depth, 1, f.rise * 0.85);
    const alphaBase = 0.82 * (0.55 + 0.45 * depth) * f.seen;
    const sdc = 1 + Math.round(depth * 2), sdr = 1 + Math.round(depth);
    const lx = -0.6, ly = -0.8;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const x = c * cw, y = r * ch;
        const got = sample(x + cw / 2, y + ch / 2, L, flareL, flareR);
        if (!got && D > L * (S > 0.4 && S < 0.62 ? 0.15 : 0.26) + diag) { c += Math.max(0, Math.floor((D - L * 0.26 - diag) / cw)); continue; }
        let kind = hit.kind, across = hit.across, rs = hit.rs, ra = hit.ra, s = S, v = V, tx = TX, ty = TY;
        const from = Math.max(0, SEG - 2), to = Math.min(N - 2, SEG + 2);
        let hits = got ? 1 : 0;
        const deep = got && kind === 1 && s > 0.05 && s < 0.7 && halfW(s) * L - D > diag * 0.4;
        if (deep) hits = 5;
        for (let q = 0; !deep && q < SUB.length; q += 2) {
          if (!sample(x + SUB[q] * cw, y + SUB[q + 1] * ch, L, flareL, flareR, from, to)) continue;
          if (hits === 0) { kind = hit.kind; across = hit.across; rs = hit.rs; ra = hit.ra; s = S; v = V; tx = TX; ty = TY; }
          hits++;
        }
        if (!hits) continue;
        const cover = hits / 5, i = r * cols + c;
        const side = v >= 0 ? 1 : -1;
        let tile, tA, g, gC, gA;
        if (kind === 2) {
          /* Fins and tail: see-through tiles with a ray glyph */
          const nx = -ty * side, ny = tx * side;
          g = lineGlyph(rs * tx + ra * nx, rs * ty + ra * ny);
          tile = f.fin; tA = 0.26 * cover * alphaBase;
          gC = mul(f.fin, 1.1); gA = 0.55 * alphaBase;
        } else {
          const nz = Math.sqrt(Math.max(0, 1 - across * across));
          const nxs = -ty * side * across, nys = tx * side * across;
          /* where the caustic net crosses a koi's back, its scales glint */
          const gl = sstep(0.62, 0.96, caus(x + cw / 2, y + ch / 2)) * nz;
          const lit = clamp(0.76 + 0.26 * nz + 0.2 * (nxs * lx + nys * ly) + 0.3 * gl, 0.62, 1.34);
          const base = f.paint(s, v / L, across, nz, c, r);
          const pale = base[0] * 0.3 + base[1] * 0.59 + base[2] * 0.11 > 150;
          tile = mul(base, lit); tA = (cover >= 0.6 ? 1 : cover * 1.4) * alphaBase;
          const idx = clamp(1 + Math.round((1.08 - lit) / 0.46 * 6) + (kind === 4 ? 2 : 0), 1, RAMP.length - 1);
          g = RAMP[idx]; gC = mul(base, pale ? 0.55 : 1.35); gA = 0.62 * alphaBase;
          if (gl > 0.5 && kind !== 4) { g = "*"; gC = mixC(base, [255, 255, 255], 0.75); gA = (0.45 + 0.4 * gl) * alphaBase; }
          if (cover >= 0.6) {
            const si = (r + sdr) * cols + (c + sdc);
            if (r + sdr < rows && c + sdc < cols) shade[si] = Math.max(shade[si], 0.55 * (0.5 + 0.5 * depth) * f.seen);
          }
        }
        if (!tileA[i] && !glyphA[i]) touched.push(i);
        tileRGB[i] = pack(tile); tileA[i] = tA;
        glyphRGB[i] = pack(gC); glyphA[i] = gA; glyphCode[i] = g.charCodeAt(0);
      }
    }
  }

  /* A ring spreading from a gulp, or a tiny one from a landing pellet, at this cell centre: its glyph and alpha, or null. */
  function ringAt(px, py) {
    let best = null;
    for (const g of rings) {
      const age = t - g.born, life = 1 - age / (g.tiny ? TINY_LIFE : RING_LIFE);
      if (life <= 0 || age <= 0) continue;
      const dx = px - g.x, dy = py - g.y, d = Math.hypot(dx, dy);
      const R = (age * 34 + 4) * g.k;
      if (Math.abs(d - R) > cw * 0.62) continue;
      const a = life ** 1.5 * (g.tiny ? 0.28 : 0.45);
      if (!best || a > best.a) best = { a, g: g.tiny ? "·" : lineGlyph(-dy, dx) };
    }
    return best;
  }

  /* ── fish food ── */
  /* A handful tossed at (x, y): ten or so pellets spray out from the hand and land around it. */
  function feed(x, y) {
    if (reduce || x < 0 || x > vw || y < 0 || y > vh) return false;
    const k = K, seed = (Math.round(t * 1000) * 7919) ^ (Math.round(x) * 31 + Math.round(y) * 17);
    const n = 10 + Math.floor(h2(seed, 1) * 5);
    for (let j = 0; j < n; j++) {
      const a = h2(seed, j * 3 + 2) * Math.PI * 2, d = (12 + 46 * Math.sqrt(h2(seed, j * 3 + 3))) * k;
      const tx = clamp(x + Math.cos(a) * d, 6, vw - 6), ty = clamp(y + Math.sin(a) * d * 0.8, 6, vh - 6);
      const born = t + j * 0.012, dur = 0.28 + 0.2 * h2(seed, j * 3 + 4);
      food.push({ x0: x, y0: y, x: tx, y: ty, born, land: born + dur, seed: seed + j * 131, landed: false, eaten: -1, claim: 0 });
    }
    while (food.length > 90) food.shift();
    return true;
  }
  function stepFood(dt) {
    for (const p of food) {
      if (!p.landed && t >= p.land) { p.landed = true; rings.push({ x: p.x, y: p.y, born: t, k: K * 0.45, tiny: true }); stamp(p.x, p.y, 1, 0.25); }
      /* a floating pellet drifts a little on the surface */
      if (p.landed && p.eaten < 0) { p.x += Math.sin(t * 0.6 + p.seed) * 2.4 * K * dt; p.y += Math.cos(t * 0.45 + p.seed * 1.3) * 1.6 * K * dt; }
    }
    for (let j = food.length - 1; j >= 0; j--) {
      const p = food[j];
      if ((p.eaten >= 0 && t - p.eaten > 0.05) || (p.landed && t - p.land > FLOAT + SINKING)) food.splice(j, 1);
    }
    for (let j = bubbles.length - 1; j >= 0; j--) if (t - bubbles[j].born > 0.75) bubbles.splice(j, 1);
    for (let j = rings.length - 1; j >= 0; j--) if (t - rings[j].born >= (rings[j].tiny ? TINY_LIFE : RING_LIFE)) rings.splice(j, 1);
  }
  /* A pellet is a small warm-brown block with a lighter top edge and a shadow on the water. In the air it is bigger and its shadow lags behind. */
  function drawFood() {
    if (!food.length && !bubbles.length) return;
    const px = (v) => Math.round(v * dpr) / dpr;
    const body = css(pack(P.food)), top = css(pack(mixC(P.food, [255, 236, 200], 0.35)));
    const pw = cw * 0.62, ph = ch * 0.48;
    for (const p of food) {
      if (t < p.born || p.eaten >= 0) continue;
      let x = p.x, y = p.y, hh = 0, a = 1, big = 1;
      if (!p.landed) { const u = clamp((t - p.born) / (p.land - p.born), 0, 1); x = lerp(p.x0, p.x, u); y = lerp(p.y0, p.y, u); hh = 4 * u * (1 - u); big = 1 + 0.9 * (1 - u); }
      else {
        const age = t - p.land;
        a = 1 - clamp((age - FLOAT) / SINKING, 0, 1);
        /* bobs as it lands */
        hh = age < 0.3 ? 0.25 * Math.sin(age / 0.3 * Math.PI) : 0;
      }
      const w = pw * big, h = ph * big, X = px(x - w / 2), Y = px(y - h / 2);
      ctx.globalAlpha = a * 0.55;
      ctx.fillStyle = "#000";
      ctx.fillRect(px(X + pw * (0.7 + hh * 5)), px(Y + ph * (0.8 + hh * 4)), px(w), px(h));
      ctx.globalAlpha = a * (p.landed && t - p.land > FLOAT * 0.6 ? 0.85 : 1);
      ctx.fillStyle = body;
      ctx.fillRect(X, Y, px(w), px(h));
      ctx.fillStyle = top;
      ctx.fillRect(X, Y, px(w), px(Math.max(1, h * 0.34)));
    }
    /* a gulp leaves bubbles: o, then °, then a dot */
    if (bubbles.length) {
      ctx.font = `600 ${Math.round(ch * 0.74)}px ${MONO}`;
      ctx.fillStyle = css(pack(P.dot));
      for (const b of bubbles) {
        const u = (t - b.born) / 0.75;
        if (u < 0 || u >= 1) continue;
        ctx.globalAlpha = 0.85 * (1 - u * u);
        ctx.fillText(u < 0.35 ? "o" : u < 0.7 ? "°" : "·", b.x, b.y - u * ch * 0.8);
      }
    }
    ctx.globalAlpha = 1;
  }

  function advance(dt) {
    t += dt;
    step(dt);
    stepFood(dt);
  }

  function colors() {
    P = { water: rgb(opts.palette.water), dot: rgb(opts.palette.dot), food: [206, 142, 74] };
  }

  function render() {
    for (const i of touched) { tileA[i] = 0; glyphA[i] = 0; }
    touched.length = 0;
    shade.fill(0);
    const order = fish.filter((f) => f.seen > 0).sort((a, b) => a.depth - b.depth);
    for (const f of order) rasterize(f);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = css(pack(P.water));
    ctx.fillRect(0, 0, vw, vh);
    opts.floor(ctx, { cw, ch, vw, vh, dpr });
    ctx.font = `600 ${Math.round(ch * 0.74)}px ${MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const dot = css(pack(P.dot));
    /* cell edges land on whole device pixels, so tiles stay crisp at any zoom */
    const snap = (v) => Math.round(v * dpr) / dpr, gap = cw * 0.05, spark = 0.022;
    /*
     * Every rectangle first, then every glyph. Each glyph stays inside its own cell, so the picture is the
     * same as drawing cell by cell, but the GPU gets a few long runs of one kind instead of thousands of switches.
     */
    ctx.fillStyle = "#000";
    for (let i = 0; i < shade.length; i++) {
      if (!(shade[i] > 0)) continue;
      const x = (i % cols) * cw, y = ((i / cols) | 0) * ch;
      ctx.globalAlpha = shade[i]; ctx.fillRect(snap(x), snap(y), snap(x + cw) - snap(x), snap(y + ch) - snap(y));
    }
    let fill = -1;
    for (const i of touched) {
      if (!(tileA[i] > 0)) continue;
      const x = (i % cols) * cw, y = ((i / cols) | 0) * ch, x0 = snap(x + gap), y0 = snap(y + gap);
      if (tileRGB[i] !== fill) { fill = tileRGB[i]; ctx.fillStyle = css(fill); }
      ctx.globalAlpha = tileA[i]; ctx.fillRect(x0, y0, snap(x + cw - gap) - x0, snap(y + ch - gap) - y0);
    }
    ctx.fillStyle = dot;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c, x = c * cw + cw / 2, y = r * ch + ch / 2;
        if (tileA[i] > 0 || glyphA[i] > 0) continue;
        if (rings.length) { const g = ringAt(x, y); if (g) { ctx.globalAlpha = g.a; ctx.fillText(g.g, x, y); continue; } }
        const w = wake[i];
        if (w > 0.03) { ctx.globalAlpha = Math.min(0.5, w * 1.2); ctx.fillText(w > 0.25 ? ":" : "·", x, y); continue; }
        /* the caustic net on open water, as faint strokes that drift and fold */
        const cl = caus(x, y);
        if (cl > 0.8) { ctx.globalAlpha = (cl - 0.8) * 1.3; ctx.fillText(cl > 0.94 ? "~" : cl > 0.87 ? "-" : "·", x, y); continue; }
        const h = h2(c, r);
        if (h < spark) { ctx.globalAlpha = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t * 0.9 + h * 900)); ctx.fillText("·", x, y); }
      }
    }
    fill = -1;
    for (const i of touched) {
      if (!(glyphA[i] > 0) || glyphCode[i] === 32) continue;
      if (glyphRGB[i] !== fill) { fill = glyphRGB[i]; ctx.fillStyle = css(fill); }
      ctx.globalAlpha = glyphA[i]; ctx.fillText(String.fromCharCode(glyphCode[i]), (i % cols) * cw + cw / 2, ((i / cols) | 0) * ch + ch / 2);
    }
    drawFood();
    ctx.globalAlpha = 1;
  }

  /* From scratch: the shoal, then a few seconds of swimming so it starts in natural curves. */
  function reset() {
    makeFish();
    rings.length = food.length = bubbles.length = 0;
    wake.fill(0); wakeTmp.fill(0);
    t = 0;
    const n = count();
    fish.forEach((f, i) => { f.seen = i < n ? 1 : 0; });
    for (let j = 0; j < 90; j++) { t += 1 / 30; step(1 / 30); }
  }

  /*
   * One animation frame. The pond moves at the display's rate and draws a frame at most every 12 ms:
   * a 60 Hz screen gets every frame, a 120 Hz screen every other one.
   */
  let last = 0, drawn = 0, running = false, dirty = true;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!reduce && dt > 0) advance(dt);
    if (reduce && !dirty) return;
    if (now - drawn < 12 && !dirty) return;
    dirty = false;
    drawn = now;
    render();
  }

  return {
    size(w, h) { size(w, h); colors(); dirty = true; },
    colors() { colors(); dirty = true; },
    start() {
      reset();
      running = true;
      requestAnimationFrame((now) => { last = now; frame(now); });
    },
    stop() { running = false; },
    feed,
  };
}

/*
 * A word drawn in character cells like the koi. The letters are sampled from the real font outline. A cell the
 * outline crosses gets a stroke along it (| / - \, from the coverage gradient), moved a little toward the ink, so
 * the contour reads as one clean line; a cell inside a stroke is a tile with a glyph pressed into it in the water's
 * colour. New cells flicker through random glyphs and settle into the word.
 *
 * spec() returns { text, font, cw, ch, maxW }. The colours are read from CSS on the canvas:
 * --title-from, --title-to (left to right) and --pond.
 */
function AsciiMark(canvas, spec, mono) {
  const ctx = canvas.getContext("2d");
  const NOISE = "/\\|=+*%#@", EDGE = " |/-\\";
  let cols = 0, rows = 0, cw = 6, ch = 8, cov = null, born = null, edge = null, ex = null, ey = null;
  let ready = false, dpr = 1;
  /* the glyphs of one frame, drawn after the tiles */
  const Q = { g: [], x: [], y: [], a: [], f: [] };
  async function build(now) {
    const o = spec();
    cw = o.cw; ch = o.ch;
    try { await document.fonts.load(o.font, o.text); } catch { /* draw with the fallback font */ }
    const m = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    m.font = o.font;
    const met = m.measureText(o.text);
    const asc = Math.ceil(met.actualBoundingBoxAscent), desc = Math.ceil(met.actualBoundingBoxDescent);
    const left = Math.ceil(met.actualBoundingBoxLeft), tw = Math.ceil(met.actualBoundingBoxLeft + met.actualBoundingBoxRight);
    const pad = Math.ceil(asc * 0.05), mw = Math.max(1, tw + pad * 2), mh = Math.max(1, asc + desc + pad * 2);
    m.canvas.width = mw; m.canvas.height = mh;
    m.font = o.font; m.fillStyle = "#000";
    m.fillText(o.text, pad + left, pad + asc);
    const data = m.getImageData(0, 0, mw, mh).data;
    const s = Math.min(1, o.maxW / mw);
    const nc = Math.ceil(mw * s / cw), nr = Math.ceil(mh * s / ch);
    /* a window with no width yet (a hidden or prerendered tab): nothing to draw until it is resized */
    if (!nc || !nr) { ready = false; return; }
    const next = new Float32Array(nc * nr);
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
      let a = 0;
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const px = Math.min(mw - 1, ((c + (i + 0.5) / 3) * cw / s) | 0), py = Math.min(mh - 1, ((r + (j + 0.5) / 3) * ch / s) | 0);
        a += data[(py * mw + px) * 4 + 3];
      }
      next[r * nc + c] = a / (9 * 255);
    }
    /* the same grid: only cells that changed settle again */
    if (cov && nc === cols && nr === rows) for (let i = 0; i < next.length; i++) { if (Math.abs(next[i] - cov[i]) > 0.08) born[i] = now; }
    else born = new Float32Array(nc * nr).fill(now);
    cols = nc; rows = nr; cov = next;
    /* the outline: a stroke by the direction of the coverage gradient; thin serif hairlines keep theirs down to 6 % coverage */
    edge = new Uint8Array(cols * rows); ex = new Float32Array(cols * rows); ey = new Float32Array(cols * rows);
    const at = (c, r) => (c < 0 || r < 0 || c >= cols || r >= rows ? 0 : cov[r * cols + c]);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, v = cov[i];
      if (v < 0.06 || v >= 0.62) continue;
      const gx = (at(c + 1, r - 1) + 2 * at(c + 1, r) + at(c + 1, r + 1) - at(c - 1, r - 1) - 2 * at(c - 1, r) - at(c - 1, r + 1)) / cw;
      const gy = (at(c - 1, r + 1) + 2 * at(c, r + 1) + at(c + 1, r + 1) - at(c - 1, r - 1) - 2 * at(c, r - 1) - at(c + 1, r - 1)) / ch;
      const n = Math.hypot(gx, gy);
      if (n * Math.min(cw, ch) < 0.4) continue;
      let a = Math.atan2(gy, gx) * 180 / Math.PI;
      if (a < 0) a += 180;
      edge[i] = a < 22.5 || a >= 157.5 ? 1 : a < 67.5 ? 2 : a < 112.5 ? 3 : 4;
      const k = (0.5 - v) * 0.7;
      ex[i] = gx / n * k * cw; ey[i] = gy / n * k * ch;
    }
    dpr = Math.min(4, window.devicePixelRatio || 1);
    canvas.width = Math.round(cols * cw * dpr); canvas.height = Math.round(rows * ch * dpr);
    canvas.style.width = cols * cw + "px"; canvas.style.height = rows * ch + "px";
    ready = true;
  }
  function draw(now) {
    if (!ready) return;
    const cs = getComputedStyle(canvas);
    const from = rgb(cs.getPropertyValue("--title-from")), to = rgb(cs.getPropertyValue("--title-to")), water = cs.getPropertyValue("--pond").trim();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cols * cw, rows * ch);
    ctx.font = `700 ${(ch * 0.95).toFixed(1)}px ${mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const snap = (v) => Math.round(v * dpr) / dpr, gap = cw * 0.06, tick = Math.floor(now * 24);
    /* the tiles are drawn as they come and the glyphs queued, then drawn in one run (as in the pond) */
    let n = 0;
    const glyph = (g, x, y, a, fill) => { Q.g[n] = g; Q.x[n] = x; Q.y[n] = y; Q.a[n] = a; Q.f[n] = fill; n++; };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, v = cov[i], e = edge[i];
      if (v < (e ? 0.06 : 0.12)) continue;
      const h = h2(c + 7, r + 3), x = c / cols, age = now - born[i], settle = 0.15 + h * 0.95;
      if (age < 0) continue;
      const fill = css(pack(mixC(from, to, x)));
      if (age < settle) {
        glyph(NOISE[(h2(i, tick) * NOISE.length) | 0], c * cw + cw / 2, r * ch + ch / 2, 0.25 + 0.5 * (age / settle), fill);
        continue;
      }
      if (e) glyph(EDGE[e], c * cw + cw / 2 + ex[i], r * ch + ch / 2 + ey[i], Math.min(1, 0.5 + v), fill);
      else if (v >= 0.62) {
        /* inside a stroke: a tile like the koi's, with a glyph pressed into it in the water's colour */
        ctx.globalAlpha = 0.68 + 0.27 * Math.min(1, (v - 0.62) / 0.3);
        ctx.fillStyle = fill;
        const x0 = snap(c * cw + gap), y0 = snap(r * ch + gap);
        ctx.fillRect(x0, y0, snap((c + 1) * cw - gap) - x0, snap((r + 1) * ch - gap) - y0);
        glyph(v > 0.9 ? (h < 0.5 ? "#" : "@") : "%", c * cw + cw / 2, r * ch + ch / 2, 0.24, water);
      } else glyph(v > 0.32 ? "+" : ":", c * cw + cw / 2, r * ch + ch / 2, 0.85, fill);
    }
    let fill = "";
    for (let j = 0; j < n; j++) {
      if (Q.f[j] !== fill) { fill = Q.f[j]; ctx.fillStyle = fill; }
      ctx.globalAlpha = Q.a[j]; ctx.fillText(Q.g[j], Q.x[j], Q.y[j]);
    }
    ctx.globalAlpha = 1;
  }
  return { build, draw };
}

/* ── The pond floor, in the koi's own cells: flat, posterised colour, deep green-black water with a large sunlit shallow toward the lower right ── */
/* bands from deep to shallow */
const BANDS = [[8, 30, 30], [11, 40, 38], [15, 52, 48], [22, 72, 64], [36, 110, 96], [62, 156, 136], [92, 188, 160], [122, 208, 176]];
const fbm = (x, y, sd) => noise(x, y, sd) * 0.55 + noise(x * 2.1, y * 2.1, sd + 1) * 0.3 + noise(x * 4.3, y * 4.3, sd + 2) * 0.15;
function paintFloor(cv, vw, vh, cw, ch, dpr) {
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, vw, vh);
  const cols = Math.ceil(vw / cw), rows = Math.ceil(vh / ch), D = Math.hypot(vw, vh);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw + cw / 2, y = r * ch + ch / 2;
    /* how shallow: highest around a sunlit point low and to the right, its edge broken up by noise */
    let f = 1 - Math.hypot((x - vw * 0.7) / 1.15, (y - vh * 0.78)) / (D * 0.42) + (fbm(x / 260, y / 220, 11) - 0.5) * 0.75;
    /* dark shapes on the shallow floor: stones and shadow */
    const rock = fbm(x / 70, y / 60, 31);
    if (f > 0.42 && rock < 0.36) f -= 0.3 * Math.min(1, (0.36 - rock) * 6);
    /* murk in the deep water */
    const murk = fbm(x / 120, y / 110, 47);
    if (f < 0.3 && murk < 0.38) f -= 0.12;
    const k = Math.max(0, Math.min(BANDS.length - 1, Math.floor((f + 0.15) * 7.5)));
    g.fillStyle = "rgb(" + BANDS[k].join(",") + ")"; g.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
  }
}

/* ── Koi varieties: each koi gets one, drawn by layering a few pattern rules in body space ── */
const KC = {
  W: [246, 240, 228], R: [226, 66, 32], O: [240, 128, 40], Y: [236, 186, 66], M: [204, 168, 78], Br: [146, 94, 58], BrD: [92, 58, 36],
  G: [150, 160, 166], GD: [86, 96, 108], P: [228, 232, 234], Gd: [234, 186, 82], GdD: [150, 110, 50], K: [26, 24, 26], B: [118, 150, 182],
  N: [56, 76, 108], LB: [200, 216, 228], I: [66, 78, 140], Pu: [118, 62, 96], Gr: [170, 186, 96], GrD: [110, 128, 60],
};
const VBASE = {
  'Kohaku': { b: 'W', hi: 'R' }, 'Sanke': { b: 'W', hi: 'R', sumi: 1 }, 'Showa': { b: 'W', hi: 'R', big: 0.55, men: 1, fin: 'K' },
  'Shiro Utsuri': { b: 'W', big: 0.5, men: 1, fin: 'K' }, 'Hi Utsuri': { b: 'R', big: 0.52, men: 1, fin: 'K' }, 'Ki Utsuri': { b: 'Y', big: 0.52, men: 1, fin: 'K' },
  'Benigoi': { b: 'R' }, 'Kigoi': { b: 'Y' }, 'Karashigoi': { b: 'M' }, 'Shiro Muji': { b: 'W' },
  'Chagoi': { b: 'Br', net: 'BrD' }, 'Soragoi': { b: 'G', net: 'GD' }, 'Ochiba': { b: 'G', net: 'GD', hi: 'O' },
  'Platinum Ogon': { b: 'P', metal: 1 }, 'Yamabuki Ogon': { b: 'Y', metal: 1 }, 'Orenji Ogon': { b: 'O', metal: 1 }, 'Mukashi Ogon': { b: 'Gd', metal: 1, net: 'GdD' },
  'Gin Matsuba': { b: 'P', metal: 1, net: 'K' }, 'Aka Matsuba': { b: 'R', net: 'K' }, 'Ki Matsuba': { b: 'Y', net: 'K' }, 'Kin Matsuba': { b: 'Gd', metal: 1, net: 'K' },
  'Mizuho Ogon': { b: 'O', metal: 1, dorsal: 'K' }, 'Kin Kabuto': { b: 'Br', metal: 1, net: 'K', cap: 'K' }, 'Gin Kabuto': { b: 'G', metal: 1, net: 'K', cap: 'K' },
  'Shiro Bekko': { b: 'W', sumi: 1 }, 'Aka Bekko': { b: 'R', sumi: 1 }, 'Ki Bekko': { b: 'Y', sumi: 1 },
  'Shusui': { b: 'B', dorsal: 'N', sides: 'R', fin: 'O', doitsu: 1 }, 'Asagi': { b: 'B', net: 'N', sides: 'R', fin: 'O' },
  'Ai Goromo': { b: 'W', hi: 'R', goromo: 'I' }, 'Budo Goromo': { b: 'W', hi: 'Pu', goromo: 'K' },
  'Goshiki': { b: 'G', net: 'N', hi: 'R' }, 'Goshiki Sanke': { b: 'G', net: 'N', hi: 'R', sumi: 1 }, 'Goshiki Showa': { b: 'G', net: 'N', hi: 'R', big: 0.55, men: 1, fin: 'K' },
  'Ginga': { b: 'GD', metal: 1, net: 'K' }, 'Beni Ginga': { b: 'R', metal: 1, net: 'K', big: 0.58 },
  'Kumonryu': { b: 'W', swirl: 'K', doitsu: 1, fin: 'K' }, 'Beni Kumonryu': { b: 'W', swirl: 'K', hi: 'R', doitsu: 1, fin: 'K' },
  'Kikokuryu': { b: 'P', metal: 1, swirl: 'K', doitsu: 1 }, 'Beni Kikokuryu': { b: 'P', metal: 1, swirl: 'K', hi: 'O', doitsu: 1 }, 'Kin Kikokuryu': { b: 'Gd', metal: 1, swirl: 'K', doitsu: 1 },
  'Kujaku': { b: 'P', metal: 1, net: 'BrD', hi: 'O' }, 'Hariwake': { b: 'P', metal: 1, hi: 'Gd' }, 'Kikusui': { b: 'P', metal: 1, hi: 'O', doitsu: 1 },
  'Tancho Kohaku': { b: 'W', tancho: 'R' }, 'Tancho Sanke': { b: 'W', tancho: 'R', sumi: 1 }, 'Tancho Showa': { b: 'W', tancho: 'R', big: 0.55, fin: 'K' },
  'Tancho Goshiki': { b: 'G', net: 'N', tancho: 'R' }, 'Tancho Kujaku': { b: 'P', metal: 1, net: 'BrD', tancho: 'R' }, 'Tancho Budo Goromo': { b: 'W', tancho: 'Pu', goromo: 'K' },
  'Tancho Sakura Ogon': { b: 'P', metal: 1, tancho: 'R' },
  'Matsukawabake': { b: 'W', big: 0.5, swirl: 'K', fin: 'K' }, 'Beni Matsukawabake': { b: 'W', big: 0.52, swirl: 'K', hi: 'R', fin: 'K' },
  'Hajiro': { b: 'K', fin: 'W' }, 'Hageshiro': { b: 'K', cap: 'W', fin: 'W' }, 'Karasugoi': { b: 'K' },
  'Sakura Ogon': { b: 'P', metal: 1, kanoko: 'R' }, 'Yamatonishiki': { b: 'P', metal: 1, hi: 'R', sumi: 1 },
  'Ki Asagi': { b: 'Y', net: 'GD', sides: 'O', fin: 'O' }, 'Yuki Asagi': { b: 'LB', net: 'B' },
  'Kanoko Kohaku': { b: 'W', kanoko: 'R' }, 'Kanoko Sanke': { b: 'W', kanoko: 'R', sumi: 1 }, 'Kanoko Showa': { b: 'W', kanoko: 'R', big: 0.55, men: 1, fin: 'K' },
  'Midorigoi': { b: 'Gr', doitsu: 1, dorsal: 'GrD' }, 'Ayo Wakaba': { b: 'Gr', doitsu: 1, dorsal: 'Y' },
  'Kage Hi Utsuri': { b: 'R', big: 0.56, kage: 1, fin: 'K' }, 'Kage Ki Utsuri': { b: 'Y', big: 0.56, kage: 1, fin: 'K' }, 'Kage Shiro Utsuri': { b: 'W', big: 0.56, kage: 1, fin: 'K' },
  'Kage Showa': { b: 'W', hi: 'R', big: 0.58, kage: 1, fin: 'K' }, 'Goromo Sanke': { b: 'W', hi: 'R', goromo: 'I', sumi: 1 }, 'Goromo Showa': { b: 'W', hi: 'R', goromo: 'I', big: 0.56, fin: 'K' },
  'Cha Utsuri': { b: 'Br', big: 0.52, fin: 'K' }, 'Ochiba Utsuri': { b: 'G', net: 'GD', big: 0.55 }, 'Kijiro': { b: 'Y', cap: 'W' },
};
/* the named varieties, then their Ginrin, Doitsu, Kin, Gin, Pearl Scale and Kage forms: 123 in all */
const VARIETIES = Object.values(VBASE);
const derive = (names, add) => names.forEach((n) => VARIETIES.push({ ...VBASE[n], ...add }));
derive(['Kohaku', 'Sanke', 'Showa', 'Shiro Utsuri', 'Benigoi', 'Karashigoi', 'Chagoi', 'Soragoi', 'Ochiba', 'Yamabuki Ogon', 'Aka Matsuba', 'Ki Matsuba', 'Ai Goromo', 'Budo Goromo', 'Goshiki', 'Kujaku', 'Tancho Kohaku', 'Tancho Showa'], { gin: 1 });
derive(['Kohaku', 'Sanke', 'Showa', 'Shiro Utsuri', 'Hi Utsuri', 'Ki Utsuri', 'Kigoi', 'Karashigoi', 'Chagoi', 'Ochiba', 'Platinum Ogon', 'Orenji Ogon', 'Gin Matsuba', 'Aka Matsuba', 'Shiro Bekko', 'Ai Goromo', 'Budo Goromo', 'Goshiki', 'Kujaku', 'Hariwake', 'Tancho Showa', 'Tancho Kujaku', 'Midorigoi', 'Cha Utsuri'], { doitsu: 1 });
derive(['Showa', 'Ki Utsuri', 'Shiro Utsuri'], { metal: 1 });
derive(['Kohaku', 'Sanke', 'Benigoi'], { pearl: 1 });
derive(['Shiro Utsuri'], { kage: 1, metal: 1 });

/* red saddles: a crown, then two or three patches stepping side to side */
const saddles = (sd) => {
  const r = (j) => h2(sd, j * 7 + 3), out = [];
  if (r(1) < 0.85) out.push({ s: 0.09, v: (r(2) - 0.5) * 0.03, rs: 0.05 + r(3) * 0.03, rv: 0.1 });
  const n = r(4) < 0.3 ? 3 : 2, w = [], GAP = 0.05;
  for (let j = 0; j < n; j++) w.push(0.5 + r(30 + j));
  const unit = (0.45 - GAP * (n - 1)) / w.reduce((a, b) => a + b);
  let at = 0.23;
  for (let j = 0; j < n; j++) { const rs = unit * w[j] / 2; out.push({ s: at + rs, v: (j % 2 ? 1 : -1) * (0.022 + r(20 + j) * 0.018), rs: rs * 0.95, rv: 0.065 + rs * 0.3 + r(40 + j) * 0.02 }); at += rs * 2 + GAP; }
  return out;
};
const spots = (sd) => Array.from({ length: 4 + Math.floor(h2(sd, 50) * 3) }, (_, j) => ({ s: 0.25 + h2(sd, 60 + j) * 0.42, v: (h2(sd, 70 + j) - 0.5) * 0.15, rs: 0.024, rv: 0.028 }));
const inBlob = (m, s, v, wob) => ((s - m.s) / m.rs) ** 2 + ((v - m.v) / m.rv) ** 2 < 1 + wob;
/* a painter for one koi: (s along the body from the snout, v across it, across 0..1 to the edge, nz how much it faces up, cell c, r) → colour */
const painter = (V, sd) => {
  const base = KC[V.b], HI = KC[V.hi || V.kanoko || 'R'], sad = saddles(sd), sp = spots(sd);
  return (s, v, a, nz, c, r) => {
    const wob = (noise(s * 13 + sd, v * 28, sd) - 0.5) * 0.65;
    let col = base;
    /* scales: a net on each scale's edge (not on the scaleless doitsu) */
    if (V.net && !V.doitsu && a < 0.88) {
      const su = s / 0.06, sv = v / 0.045 + (Math.floor(su) % 2 ? 0.5 : 0), fu = su - Math.floor(su), fv = sv - Math.floor(sv);
      if (Math.min(fu, 1 - fu, fv, 1 - fv) < 0.2) col = mixC(base, KC[V.net], 0.55);
    }
    if (V.sides && a > 0.62 && s > 0.12) col = KC[V.sides];
    if (V.swirl && noise(s * 7 + sd, v * 20, sd + 11) > 0.5) col = KC[V.swirl];
    if (V.big && (noise(s * 9 + sd, v * 22, sd + 3) > V.big || (V.men && s < 0.16 && noise(s * 25, v * 50, sd + 7) > 0.5))) col = V.kage && h2(c, r) < 0.5 ? mixC(base, KC.K, 0.45) : KC.K;
    if (V.hi && sad.some((m) => inBlob(m, s, v, wob))) {
      col = HI;
      if (V.goromo) { const su = s / 0.06, sv = v / 0.045, fu = su - Math.floor(su), fv = sv - Math.floor(sv); if (Math.min(fu, 1 - fu, fv, 1 - fv) < 0.2) col = mixC(HI, KC[V.goromo], 0.5); }
      if (V.big && noise(s * 9 + sd, v * 22, sd + 3) > V.big + 0.08) col = KC.K;
    }
    if (V.kanoko && !V.hi && sad.some((m) => inBlob(m, s, v, wob)) && h2(Math.floor(s / 0.06) + sd, Math.floor(v / 0.05) + 40) < 0.55) col = HI;
    if (V.tancho && ((s - 0.1) / 0.045) ** 2 + (v / 0.05) ** 2 < 1 + wob * 0.3) col = KC[V.tancho];
    if (V.sumi && sp.some((m) => inBlob(m, s, v, wob * 0.5))) col = KC.K;
    if (V.cap && s < 0.15) col = KC[V.cap];
    if (V.dorsal && Math.abs(v) < 0.03 && s > 0.14 && s < 0.7 && Math.floor(s / 0.055) % 2 === 0) col = KC[V.dorsal];
    else if (V.doitsu && !V.dorsal && Math.abs(v) < 0.03 && s > 0.14 && s < 0.7 && Math.floor(s / 0.055) % 2 === 0) col = mixC(col, KC.K, 0.4);
    if (V.kage && col === base && h2(c * 3, r * 5) < 0.35) col = mixC(base, KC.K, 0.35);
    /* metallic skin: a sheen along the back and the odd bright scale; gin rin and pearl scales sparkle */
    if (V.metal) { col = col.map((x) => x * (0.82 + 0.42 * nz)); if (h2(c * 13 + sd, r * 7) < 0.07) col = mixC(col, [255, 255, 255], 0.7); }
    if (V.gin && a < 0.85 && h2(c * 5 + sd, r * 11) < 0.14) col = mixC(col, [255, 255, 255], 0.55);
    if (V.pearl && a < 0.85 && h2(c * 5 + sd, r * 11) < 0.3) col = mixC(col, [255, 255, 255], 0.35);
    return col;
  };
};
const POND_W = [15, 53, 51];

/* ── The water, traced per pixel ── */
const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
/*
 * After "Ray Tracing in One Weekend" (raytracing.github.io): a pinhole camera above the pond; each ray meets the
 * rippled surface, which is a dielectric (ior 1.333). Snell's law refracts it down to a ray-plane hit on the pond
 * floor, where the koi swim; Schlick's approximation says how much of the sky the same surface reflects instead.
 * The surface is traced once per koi cell, and the shading is done in linear light and gamma-corrected (gamma 2)
 * at the end, as in the book. Beyond the book: water absorbs red first along the ray's path (Beer-Lambert), and
 * light gathers under ripple crests as caustics.
 */
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uScene; uniform sampler2D uWave;
uniform vec2 uRes; uniform vec2 uWaveUV; uniform vec2 uCell; uniform float uT; uniform float uDepth; uniform float uRefl;
const float IOR = 1.333;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
/* the book's sky (white to blue by height), seen up through a ring of overhanging leaves */
vec3 sky(vec3 d) {
  vec2 p = d.xy / max(d.z, 0.08);
  vec3 c = mix(vec3(0.42, 0.72, 0.66), vec3(0.18, 0.44, 0.42), clamp(d.z * 1.3 - 0.2, 0.0, 1.0));
  c = mix(c, vec3(0.7, 0.9, 0.84), smoothstep(0.62, 0.85, fbm(p * 2.4 + vec2(uT * 0.01, 0.0))) * 0.3);
  float leaves = smoothstep(0.5, 0.8, length(p) * 0.55 + fbm(p * 1.3 + 3.0) * 0.6);
  vec3 leaf = mix(vec3(0.03, 0.1, 0.08), vec3(0.3, 0.42, 0.2), smoothstep(0.6, 0.85, fbm(p * 4.0 + 7.0)));
  return mix(c, leaf, leaves);
}
/* Schlick's approximation for reflectance */
float schlick(float cosine, float ior) { float r0 = (1.0 - ior) / (1.0 + ior); r0 = r0 * r0; return r0 + (1.0 - r0) * pow(1.0 - cosine, 5.0); }
vec3 lin(vec2 frag) {
  vec3 c = texture2D(uScene, vec2(frag.x / uRes.x, 1.0 - frag.y / uRes.y)).rgb;
  return c * c;
}
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = vec2(frag.x / uRes.x, 1.0 - frag.y / uRes.y);
  /* Pixel water: the surface is traced once per cell, at the cell's centre (cells count from the top left, as the koi's do) */
  vec2 top = vec2(frag.x, uRes.y - frag.y);
  vec2 cellTop = (floor(top / uCell) + 0.5) * uCell;
  vec2 cf = vec2(cellTop.x, uRes.y - cellTop.y);
  vec2 cuv = vec2(cf.x / uRes.x, 1.0 - cf.y / uRes.y);
  vec4 w = texture2D(uWave, (cuv * (uWaveUV - 2.0) + 1.0) / uWaveUV);
  vec2 g = (w.xy - 0.5) * 2.0;
  g /= max(1.0, length(g) / 0.35);
  vec3 n = normalize(vec3(g.x * 3.2, -g.y * 3.2, 1.0));
  /* camera ray: a pinhole above the middle of the pond */
  vec3 I = normalize(vec3((cf - 0.5 * uRes) / uRes.y * 0.7, -1.0));
  vec3 R = refract(I, n, 1.0 / IOR);
  vec3 R0 = refract(I, vec3(0.0, 0.0, 1.0), 1.0 / IOR);
  /* ray-plane hit on the floor, relative to where calm water would put it, moved in whole cells */
  float h = (w.z - 0.5) * 0.25 * uDepth;
  vec2 hit = R.xy * ((uDepth + h) / -R.z) - R0.xy * (uDepth / -R0.z);
  hit = floor(hit / uCell + 0.5) * uCell;
  float path = (uDepth + h) / -R.z;
  vec3 under = lin(frag + hit);
  under *= exp(-vec3(0.0015, 0.0007, 0.0006) * path);
  /* sun dapples on the floor: where two drifting noise nets cross, light gathers; one value per floor cell */
  vec2 fp = floor((top - vec2(hit.x, -hit.y)) / uCell) * uCell;
  float cn = 1.0 - min(1.0, abs(noise(fp / 46.0 + vec2(uT * 0.21, -uT * 0.13)) - noise(fp / vec2(39.0, 52.0) + vec2(-uT * 0.17 + 9.0, uT * 0.19 + 4.0))) * 5.5);
  float pool = clamp(1.3 - length((uv - vec2(0.7, 0.78)) * vec2(0.85, 1.0)) * 1.6, 0.0, 1.0);
  under += under * vec3(1.0, 1.08, 0.78) * floor(pow(cn, 3.0) * 3.0 + 0.5) / 3.0 * (0.1 + 1.0 * pool);
  /* the same surface reflects the sky */
  vec3 Rf = reflect(I, n);
  float F = clamp(schlick(dot(-I, n), IOR) * uRefl, 0.0, 0.3);
  vec3 col = mix(under, sky(Rf) * sky(Rf), F);
  /* ripple slopes that face the bright sky catch it as arcs of light, those facing away go dark: in a few flat steps */
  float slope = floor(smoothstep(0.03, 0.28, length(g)) * 3.0 + 0.5) / 3.0;
  float face = dot(Rf, normalize(vec3(-0.45, 0.5, 0.74)));
  col += vec3(0.6, 0.95, 0.85) * floor(pow(max(face, 0.0), 16.0) * slope * 4.0 + 0.4) / 4.0 * 0.6;
  col *= 1.0 - 0.3 * slope * step(face, 0.62);
  /* how much a cell stands above its neighbours: the crest line of each ring, not the whole mound */
  float crest = (w.a - 0.5) * 2.0;
  col += vec3(0.35, 0.8, 0.7) * (0.08 * step(0.1, crest) + 0.12 * step(0.28, crest)) * (0.35 + 0.65 * pool + 0.4 * dot(col, vec3(0.33)));
  col *= 1.0 - 0.12 * step(crest, -0.1) - 0.1 * step(crest, -0.28);
  col *= mix(0.8, 1.0, smoothstep(1.2, 0.3, length(uv - 0.5)));
  /* more radiant: a vibrance lift */
  float lum = dot(col, vec3(0.3, 0.59, 0.11));
  col = max(mix(vec3(lum), col, 1.18), 0.0);
  gl_FragColor = vec4(sqrt(col), 1.0);
}`;

const PALETTE = { water: '#0f3533', dot: '#a8dcc4' };
/* how many koi at most, how deep the water lies under the surface (px) and how strongly the surface reflects the sky */
const KOI = 9, DEPTH = 150, REFLECTION = 2;

/*
 * The whole pond on three canvases: koi and floor on pondCanvas (2D), the water over them on glCanvas (WebGL, which
 * reads pondCanvas as a texture; if WebGL is missing the 2D pond shows through), and the name on titleCanvas.
 * nameFamily and monoFamily are the font families as next/font names them.
 */
export function createScene({ pondCanvas, glCanvas, titleCanvas, nameFamily, monoFamily }) {
  const mono = `${monoFamily}, ui-monospace, Menlo, monospace`;
  const host = { W: 0, H: 0, floorDraw: null };
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const dprOf = () => Math.min(window.devicePixelRatio || 1, 1.5);

  /* the floor is painted once per size into a cache, then copied under the koi every frame; the host draws on it after */
  const floor = { key: '', cache: document.createElement('canvas') };
  const drawFloor = (ctx, o) => {
    const key = [o.vw, o.vh, o.cw, o.dpr].join();
    if (floor.key !== key) { floor.key = key; paintFloor(floor.cache, o.vw, o.vh, o.cw, o.ch, o.dpr); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(floor.cache, 0, 0); ctx.restore();
    if (host.floorDraw) host.floorDraw(ctx, o);
  };

  /* each koi takes a variety at random, all equally likely; a new pond every visit */
  const order = VARIETIES.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const dress = (f, i) => {
    const V = order[i % order.length], sd = f.seed + Math.floor(Math.random() * 997);
    f.paint = painter(V, sd);
    const fin = V.fin ? KC[V.fin] : V.metal ? KC[V.b] : (V.b === 'K' ? KC.W : KC[V.b] === KC.W ? KC.W : mixC(KC[V.b], KC.W, 0.4));
    f.fin = mixC(V.fin === 'K' ? mixC(KC.K, KC.W, 0.35) : fin, POND_W, 0.25);
  };

  const pond = createPond({ canvas: pondCanvas, palette: PALETTE, mono, most: KOI, dpr: dprOf, reduce, floor: drawFloor, dress });

  /* ── Water: a wave simulation on a coarse grid ── */
  const WV = { CELL: 6, sw: 0, sh: 0, a: null, b: null, enc: null, acc: 0, last: 0 };
  WV.resize = (w, h) => { WV.sw = Math.ceil(w / WV.CELL) + 2; WV.sh = Math.ceil(h / WV.CELL) + 2; WV.a = new Float32Array(WV.sw * WV.sh); WV.b = new Float32Array(WV.sw * WV.sh); WV.enc = new Uint8Array(WV.sw * WV.sh * 4); };
  WV.drop = (x, y, amt, rad) => {
    if (!WV.a || reduce) return;
    const cx = x / WV.CELL + 1, cy = y / WV.CELL + 1;
    for (let j = Math.floor(cy - rad); j <= Math.ceil(cy + rad); j++) for (let i = Math.floor(cx - rad); i <= Math.ceil(cx + rad); i++) {
      if (i < 1 || j < 1 || i >= WV.sw - 1 || j >= WV.sh - 1) continue;
      const d = Math.hypot(i - cx, j - cy); if (d > rad) continue;
      WV.a[j * WV.sw + i] -= amt * 0.5 * (Math.cos(d / rad * Math.PI) + 1);
    }
  };
  WV.step = () => {
    const { sw, sh } = WV, a = WV.a, b = WV.b;
    for (let j = 1; j < sh - 1; j++) for (let i = 1; i < sw - 1; i++) {
      const k = j * sw + i;
      b[k] = ((a[k - 1] + a[k + 1] + a[k - sw] + a[k + sw]) * 0.5 - b[k]) * 0.986;
    }
    WV.a = b; WV.b = a;
  };
  /* per cell: slope in x and y, height, and how much it stands above its neighbours, as bytes for the shader */
  WV.encode = () => {
    const { sw, sh, a, enc } = WV, q = (v) => (v < -1 ? 0 : v > 1 ? 255 : (v * 127.5 + 127.5) | 0);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
      const k = j * sw + i, l = i > 0 ? a[k - 1] : a[k], r = i < sw - 1 ? a[k + 1] : a[k], u = j > 0 ? a[k - sw] : a[k], d = j < sh - 1 ? a[k + sw] : a[k];
      enc[k * 4] = q((l - r) * 1.4); enc[k * 4 + 1] = q((u - d) * 1.4); enc[k * 4 + 2] = q(a[k] * 0.5); enc[k * 4 + 3] = q(-(l + r + u + d - 4 * a[k]) * 1.6);
    }
  };

  /* ── Water: the ray traced per pixel through its surface ── */
  const gl = glCanvas.getContext('webgl', { premultipliedAlpha: false, antialias: false }) || glCanvas.getContext('experimental-webgl');
  let G = null;
  if (gl) {
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    const prog = vs && fs && gl.createProgram();
    if (prog) { gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog); }
    if (prog && gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const tex = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
      G = { scene: tex(0), wave: tex(1), u: (n) => gl.getUniformLocation(prog, n) };
      gl.uniform1i(G.u('uScene'), 0); gl.uniform1i(G.u('uWave'), 1);
    }
  }
  const renderWater = (now) => {
    if (!G || !WV.a) return;
    const dpr = dprOf(), w = Math.round(host.W * dpr), h = Math.round(host.H * dpr);
    if (glCanvas.width !== w || glCanvas.height !== h) { glCanvas.width = w; glCanvas.height = h; }
    if (!reduce) {
      /* the waves move in fixed 60 Hz steps, so ripples travel at the same speed on any display */
      WV.acc = Math.min(WV.acc + (WV.last ? now - WV.last : 16.7), 70);
      while (WV.acc >= 16.6) { WV.acc -= 16.6; WV.step(); if (Math.random() < 0.012) WV.drop(Math.random() * host.W, Math.random() * host.H, 0.5, 2); }
    }
    WV.last = now;
    WV.encode();
    gl.viewport(0, 0, w, h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.scene);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pondCanvas);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.wave);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, WV.sw, WV.sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, WV.enc);
    gl.uniform2f(G.u('uRes'), w, h); gl.uniform2f(G.u('uWaveUV'), WV.sw, WV.sh);
    { const cw = Math.max(7, Math.min(10, Math.round(host.W / 150))); gl.uniform2f(G.u('uCell'), cw * dpr, (cw + 3) * dpr); }
    gl.uniform1f(G.u('uT'), now / 1000); gl.uniform1f(G.u('uDepth'), DEPTH * dpr);
    gl.uniform1f(G.u('uRefl'), REFLECTION);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  /* ── The name ── */
  const title = AsciiMark(titleCanvas, () => {
    const narrow = host.W < 720;
    return { text: 'Alan Nguyen', font: 'italic 800 ' + Math.round(170 * (narrow ? 0.65 : 1)) + 'px ' + nameFamily + ', Georgia, serif', cw: narrow ? 3 : 4, ch: narrow ? 4 : 5.5, maxW: Math.min(host.W * (narrow ? 0.8 : 0.34), 470) };
  }, mono);
  host.rebuildTitle = () => { if (host.W) title.build(performance.now() / 1000); };

  /* the koi run their own animation frames once started; this loop follows the size and draws the water and the name */
  let built = false, lastDraw = 0, raf = 0;
  const loop = (now) => {
    const w = pondCanvas.clientWidth, h = pondCanvas.clientHeight;
    if (w && h && (w !== host.W || h !== host.H)) {
      host.W = w; host.H = h; pond.size(w, h); WV.resize(w, h);
      if (!built) { built = true; pond.start(); }
      title.build(now / 1000);
    }
    if (built) renderWater(now);
    if (built && now - lastDraw > 66) { lastDraw = now; title.draw(now / 1000); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  host.drop = (x, y, amt, rad) => WV.drop(x, y, amt, rad);
  host.feed = (x, y) => pond.feed(x, y);
  host.destroy = () => { cancelAnimationFrame(raf); pond.stop(); };
  if (document.fonts && document.fonts.load) document.fonts.load('600 12px ' + monoFamily).then(() => pond.colors()).catch(() => {});
  return host;
}
