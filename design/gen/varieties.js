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
    const VARIETIES = Object.entries(VBASE).map(([name, v]) => ({ name, ...v }));
    const derive = (pre, names, add) => names.forEach((n) => VARIETIES.push({ ...VBASE[n], ...add, name: pre + n }));
    derive('Ginrin ', ['Kohaku', 'Sanke', 'Showa', 'Shiro Utsuri', 'Benigoi', 'Karashigoi', 'Chagoi', 'Soragoi', 'Ochiba', 'Yamabuki Ogon', 'Aka Matsuba', 'Ki Matsuba', 'Ai Goromo', 'Budo Goromo', 'Goshiki', 'Kujaku', 'Tancho Kohaku', 'Tancho Showa'], { gin: 1 });
    derive('Doitsu ', ['Kohaku', 'Sanke', 'Showa', 'Shiro Utsuri', 'Hi Utsuri', 'Ki Utsuri', 'Kigoi', 'Karashigoi', 'Chagoi', 'Ochiba', 'Platinum Ogon', 'Orenji Ogon', 'Gin Matsuba', 'Aka Matsuba', 'Shiro Bekko', 'Ai Goromo', 'Budo Goromo', 'Goshiki', 'Kujaku', 'Hariwake', 'Tancho Showa', 'Tancho Kujaku', 'Midorigoi', 'Cha Utsuri'], { doitsu: 1 });
    derive('Kin ', ['Showa', 'Ki Utsuri'], { metal: 1 });
    derive('Gin ', ['Shiro Utsuri'], { metal: 1 });
    derive('Pearl Scale ', ['Kohaku', 'Sanke', 'Benigoi'], { pearl: 1 });
    derive('Kage ', ['Gin Shiro Utsuri'.slice(4)], { kage: 1, metal: 1 });
    VARIETIES[VARIETIES.length - 1].name = 'Kage Gin Shiro Utsuri';

    const kmix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    /* red saddles as the engine lays them: a crown, then two or three patches stepping side to side */
    const saddles = (sd) => {
      const r = (j) => fh(sd, j * 7 + 3), out = [];
      if (r(1) < 0.85) out.push({ s: 0.09, v: (r(2) - 0.5) * 0.03, rs: 0.05 + r(3) * 0.03, rv: 0.1 });
      const n = r(4) < 0.3 ? 3 : 2, w = [], GAP = 0.05;
      for (let j = 0; j < n; j++) w.push(0.5 + r(30 + j));
      const unit = (0.45 - GAP * (n - 1)) / w.reduce((a, b) => a + b);
      let at = 0.23;
      for (let j = 0; j < n; j++) { const rs = unit * w[j] / 2; out.push({ s: at + rs, v: (j % 2 ? 1 : -1) * (0.022 + r(20 + j) * 0.018), rs: rs * 0.95, rv: 0.065 + rs * 0.3 + r(40 + j) * 0.02 }); at += rs * 2 + GAP; }
      return out;
    };
    const spots = (sd) => Array.from({ length: 4 + Math.floor(fh(sd, 50) * 3) }, (_, j) => ({ s: 0.25 + fh(sd, 60 + j) * 0.42, v: (fh(sd, 70 + j) - 0.5) * 0.15, rs: 0.024, rv: 0.028 }));
    const inBlob = (m, s, v, wob) => ((s - m.s) / m.rs) ** 2 + ((v - m.v) / m.rv) ** 2 < 1 + wob;
    /* a painter for one koi: (s along the body from the snout, v across it, across 0..1 to the edge, nz how much it faces up, cell c, r) → colour */
    const painter = (V, sd) => {
      const base = KC[V.b], HI = KC[V.hi || V.kanoko || 'R'], sad = saddles(sd), sp = spots(sd);
      return (s, v, a, nz, c, r) => {
        const wob = (fnoise(s * 13 + sd, v * 28, sd) - 0.5) * 0.65;
        let col = base;
        /* scales: a net on each scale's edge (not on the scaleless doitsu) */
        if (V.net && !V.doitsu && a < 0.88) {
          const su = s / 0.06, sv = v / 0.045 + (Math.floor(su) % 2 ? 0.5 : 0), fu = su - Math.floor(su), fv = sv - Math.floor(sv);
          if (Math.min(fu, 1 - fu, fv, 1 - fv) < 0.2) col = kmix(base, KC[V.net], 0.55);
        }
        if (V.sides && a > 0.62 && s > 0.12) col = KC[V.sides];
        if (V.swirl && fnoise(s * 7 + sd, v * 20, sd + 11) > 0.5) col = KC[V.swirl];
        if (V.big && (fnoise(s * 9 + sd, v * 22, sd + 3) > V.big || (V.men && s < 0.16 && fnoise(s * 25, v * 50, sd + 7) > 0.5))) col = V.kage && fh(c, r) < 0.5 ? kmix(base, KC.K, 0.45) : KC.K;
        if (V.hi && sad.some((m) => inBlob(m, s, v, wob))) {
          col = HI;
          if (V.goromo) { const su = s / 0.06, sv = v / 0.045, fu = su - Math.floor(su), fv = sv - Math.floor(sv); if (Math.min(fu, 1 - fu, fv, 1 - fv) < 0.2) col = kmix(HI, KC[V.goromo], 0.5); }
          if (V.big && fnoise(s * 9 + sd, v * 22, sd + 3) > V.big + 0.08) col = KC.K;
        }
        if (V.kanoko && !V.hi && sad.some((m) => inBlob(m, s, v, wob)) && fh(Math.floor(s / 0.06) + sd, Math.floor(v / 0.05) + 40) < 0.55) col = HI;
        if (V.tancho && ((s - 0.1) / 0.045) ** 2 + (v / 0.05) ** 2 < 1 + wob * 0.3) col = KC[V.tancho];
        if (V.sumi && sp.some((m) => inBlob(m, s, v, wob * 0.5))) col = KC.K;
        if (V.cap && s < 0.15) col = KC[V.cap];
        if (V.dorsal && Math.abs(v) < 0.03 && s > 0.14 && s < 0.7 && Math.floor(s / 0.055) % 2 === 0) col = KC[V.dorsal];
        else if (V.doitsu && !V.dorsal && Math.abs(v) < 0.03 && s > 0.14 && s < 0.7 && Math.floor(s / 0.055) % 2 === 0) col = kmix(col, KC.K, 0.4);
        if (V.kage && col === base && fh(c * 3, r * 5) < 0.35) col = kmix(base, KC.K, 0.35);
        /* metallic skin: a sheen along the back and the odd bright scale; gin rin and pearl scales sparkle */
        if (V.metal) { col = col.map((x) => x * (0.82 + 0.42 * nz)); if (fh(c * 13 + sd, r * 7) < 0.07) col = kmix(col, [255, 255, 255], 0.7); }
        if (V.gin && a < 0.85 && fh(c * 5 + sd, r * 11) < 0.14) col = kmix(col, [255, 255, 255], 0.55);
        if (V.pearl && a < 0.85 && fh(c * 5 + sd, r * 11) < 0.3) col = kmix(col, [255, 255, 255], 0.35);
        return col;
      };
    };
    const POND_W = [15, 53, 51];
    /* each koi takes a variety at random, all equally likely; a new pond every visit */
    const order = VARIETIES.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const dress = (f, i) => {
      const V = order[i % order.length], sd = f.seed + Math.floor(Math.random() * 997);
      f.variety = V.name; f.paint = painter(V, sd);
      const fin = V.fin ? KC[V.fin] : V.metal ? KC[V.b] : (V.b === 'K' ? KC.W : KC[V.b] === KC.W ? KC.W : kmix(KC[V.b], KC.W, 0.4));
      f.fin = kmix(V.fin === 'K' ? kmix(KC.K, KC.W, 0.35) : fin, POND_W, 0.25);
    };
    this.varietyCount = VARIETIES.length;
