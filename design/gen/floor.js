    /* ── The pond floor, in the koi's own cells: silt and pebbles, river stones with moss, and swaying waterweed ── */
    const fh = (a, b) => { let x = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1); x = Math.imul(x ^ (x >>> 15), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
    const fnoise = (x, y, s) => {
      const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const a = fh(xi + s * 131, yi), b = fh(xi + 1 + s * 131, yi), c = fh(xi + s * 131, yi + 1), d = fh(xi + 1 + s * 131, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    const FRAMP = ' .:-=+*#%@', WATER = [29, 74, 68];
    /* floor colours sit under water: scaled by light, then pulled toward the water's colour */
    const tone = (c, k, w) => 'rgb(' + c.map((v, j) => Math.max(0, Math.min(255, v * k * (1 - w) + WATER[j] * w)) | 0).join(',') + ')';
    const dirGlyph = (dx, dy) => { const d = Math.hypot(dx, dy) || 1; return Math.abs(dy) < 0.38 * d ? '-' : Math.abs(dx) < 0.38 * d ? '|' : dx * dy > 0 ? '\\' : '/'; };
    const FL = { key: '', cache: null, rocks: [], plants: [] };
    const STONE = [[176, 152, 112], [150, 148, 138], [128, 136, 140], [190, 166, 120], [116, 110, 100]];
    const mkPlant = (x, y, rnd) => {
      const whorl = rnd() < 0.4, blades = [];
      if (whorl) { const m = 6 + Math.floor(rnd() * 4); for (let j = 0; j < m; j++) blades.push({ a: j / m * 6.283 + rnd() * 0.4, len: 3 + Math.floor(rnd() * 4), curl: (rnd() - 0.5) * 1.2, ph: rnd() * 6.28 }); }
      else { const m = 3 + Math.floor(rnd() * 3), dir = 0.35 + (rnd() - 0.5) * 0.8; for (let j = 0; j < m; j++) blades.push({ a: dir + (rnd() - 0.5) * 1.1, len: 9 + Math.floor(rnd() * 9), curl: (rnd() - 0.5) * 1.6, ph: rnd() * 6.28 }); }
      return { x, y, whorl, blades, hue: rnd() };
    };
    /* The floor, after the reference: flat, posterised colour, deep green-black water with a large sunlit shallow toward the lower right. No stones or weed. */
    const layout = () => { FL.rocks = []; FL.plants = []; };
    const rgbS = (c) => 'rgb(' + c.map((v) => Math.max(0, Math.min(255, v)) | 0).join(',') + ')';
    /* bands from deep to shallow, as the reference's palette */
    const BANDS = [[8, 30, 30], [11, 40, 38], [15, 52, 48], [22, 72, 64], [36, 110, 96], [62, 156, 136], [92, 188, 160], [122, 208, 176]];
    const buildFloor = (vw, vh, cw, ch, dpr) => {
      layout();
      const cv = FL.cache || document.createElement('canvas');
      cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, vw, vh);
      const cols = Math.ceil(vw / cw), rows = Math.ceil(vh / ch), D = Math.hypot(vw, vh);
      const fbm = (x, y, sd) => fnoise(x, y, sd) * 0.55 + fnoise(x * 2.1, y * 2.1, sd + 1) * 0.3 + fnoise(x * 4.3, y * 4.3, sd + 2) * 0.15;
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
        g.fillStyle = rgbS(BANDS[k]); g.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
      }
      FL.cache = cv;
    };
    /* the weed sways, so it is drawn every frame: each blade a chain of cells, darker at the root */
    const drawPlants = (ctx, cw, ch, t) => {
      const seen = new Set(), out = [];
      for (const p of FL.plants) for (const b of p.blades) {
        let x = p.x, y = p.y, a = b.a;
        const step = Math.min(cw, ch) * 0.95;
        const len = b.len * 2;
        for (let s = 0; s < len; s++) {
          const u = s / len;
          a += b.curl / len + Math.sin(t * 0.8 + b.ph + s * 0.25) * 0.03 * (0.2 + u);
          const dx = Math.cos(a), dy = Math.sin(a);
          x += dx * step; y += dy * step;
          const c = Math.floor(x / cw), r = Math.floor(y / ch), key = r * 4096 + c;
          if (seen.has(key)) continue;
          seen.add(key);
          out.push([c, r, u, dx, dy, p, s >= len - 2]);
        }
      }
      const gap = cw * 0.05;
      ctx.fillStyle = '#020807';
      for (const [c, r] of out) { ctx.globalAlpha = 0.22; ctx.fillRect((c + 2) * cw, (r + 2) * ch, cw, ch); }
      for (const [c, r, u, , , p] of out) {
        const root = p.whorl ? [40, 110, 60] : [26, 92, 58], tip = p.whorl ? [176, 206, 92] : [118, 190, 88];
        const k = Math.min(1, u * 1.1 + p.hue * 0.15), lit = 0.8 + 0.3 * fh(c, r);
        ctx.globalAlpha = 0.92 - 0.3 * u; ctx.fillStyle = tone(root.map((v, j) => v + (tip[j] - v) * k), lit, 0.1);
        ctx.fillRect(c * cw + gap, r * ch + gap, cw - 2 * gap, ch - 2 * gap);
      }
      ctx.font = '600 ' + Math.round(ch * 0.74) + 'px "Geist Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#10301c';
      for (const [c, r, u, dx, dy, p, end] of out) { ctx.globalAlpha = 0.6; ctx.fillText(p.whorl && end ? '*' : dirGlyph(dx, dy), c * cw + cw / 2, r * ch + ch / 2); }
      ctx.globalAlpha = 1;
    };
    /*
     * For the traced water the floor is not painted lit: it is given as two maps, one texel per cell,
     * what it is made of (sand, stone, silt) and how deep it lies (stepped, for the pixel look).
     * The shader lights it: sunlight through the depth of water, and caustics focused by the surface.
     */
    const buildMaps = (vw, vh, cw, ch) => {
      const cols = Math.ceil(vw / cw), rows = Math.ceil(vh / ch), D = Math.hypot(vw, vh);
      const fbm = (x, y, sd) => fnoise(x, y, sd) * 0.55 + fnoise(x * 2.1, y * 2.1, sd + 1) * 0.3 + fnoise(x * 4.3, y * 4.3, sd + 2) * 0.15;
      const mk = () => { const c = document.createElement('canvas'); c.width = cols; c.height = rows; return c; };
      const A = FL.alb || mk(), Z = FL.dep || mk();
      A.width = cols; A.height = rows; Z.width = cols; Z.height = rows;
      const ai = A.getContext('2d').createImageData(cols, rows), zi = Z.getContext('2d').createImageData(cols, rows);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = c * cw + cw / 2, y = r * ch + ch / 2, i = (r * cols + c) * 4;
        /* the same shallows as before, now as the floor rising toward a sandbar low and to the right */
        const f = 1 - Math.hypot((x - vw * 0.7) / 1.15, (y - vh * 0.78)) / (D * 0.42) + (fbm(x / 260, y / 220, 11) - 0.5) * 0.75;
        const rock = fbm(x / 70, y / 60, 31), stone = f > 0.3 && rock < 0.36;
        const shallow = Math.max(0, Math.min(1, (f + 0.15) / 1.07));
        /* depth in eight steps; stones stand a little proud of the sand */
        let depth = 1 - Math.floor(shallow * 8) / 8;
        if (stone) depth = Math.max(0, depth - 0.06);
        const n = 0.94 + 0.12 * fh(c * 3 + 1, r * 5 + 2);
        let al = [204, 192, 150];
        if (stone) al = [96, 102, 88];
        else if (shallow < 0.35) al = [150, 144, 116];
        if (!stone && fbm(x / 120, y / 110, 47) < 0.36) al = al.map((v) => v * 0.8);
        ai.data[i] = al[0] * n; ai.data[i + 1] = al[1] * n; ai.data[i + 2] = al[2] * n; ai.data[i + 3] = 255;
        zi.data[i] = zi.data[i + 1] = zi.data[i + 2] = Math.round(depth * 255); zi.data[i + 3] = 255;
      }
      A.getContext('2d').putImageData(ai, 0, 0); Z.getContext('2d').putImageData(zi, 0, 0);
      FL.alb = A; FL.dep = Z; FL.mapsDirty = true;
    };
    const drawFloor = (ctx, o) => {
      const key = [o.vw, o.vh, o.cw, o.dpr].join();
      if (FL.key !== key) { FL.key = key; buildFloor(o.vw, o.vh, o.cw, o.ch, o.dpr); }
      /* traced water: the scene carries only the koi, their shadows and wakes, over nothing; the shader brings the floor */
      if (FL.gl) { ctx.clearRect(0, 0, o.vw, o.vh); if (this.floorDraw) this.floorDraw(ctx, o); return; }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(FL.cache, 0, 0); ctx.restore();
      ctx.save(); drawPlants(ctx, o.cw, o.ch, reduce ? 0 : o.t); ctx.restore();
      if (this.floorDraw) this.floorDraw(ctx, o);
    };
