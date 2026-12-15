import json
from fontlist import FONTS, LINK, js_map
src = open('koi-src/pond.js').read()
lic = open('koi-src/LICENSE').read().strip()
# palette hook: let the host choose the caustic/ring colour
src = src.replace("      ctx.fillStyle = css(pack(P.water));\n      ctx.fillRect(0, 0, vw, vh);\n", "      ctx.fillStyle = css(pack(P.water));\n      ctx.fillRect(0, 0, vw, vh);\n      if (opts.floor) opts.floor(ctx, { cw, ch, vw, vh, dpr, t });\n")
assert "opts.floor(ctx" in src
src = src.replace("marks: markings(variety, seed),", "marks: markings(opts.spots === false && variety === \"sanke\" ? \"kohaku\" : variety, seed),")
src = src.replace('vermilion: scheme([214, 58, 36], [246, 242, 234], [24, 22, 20]),', 'vermilion: c.koi ? scheme(rgb(c.koi[0]), rgb(c.koi[1]), [24, 22, 20]) : scheme([214, 58, 36], [246, 242, 234], [24, 22, 20]),')
src = src.replace('gold: scheme([230, 164, 52], [222, 228, 232], [98, 74, 42]),', 'gold: c.koi ? scheme(rgb(c.koi[2]), rgb(c.koi[1]), [98, 74, 42]) : scheme([230, 164, 52], [222, 228, 232], [98, 74, 42]),')
src = src.replace('sakura: scheme([238, 132, 128], [250, 240, 228], [66, 60, 70])', 'sakura: c.koi ? scheme(rgb(c.koi[3]), rgb(c.koi[1]), [66, 60, 70]) : scheme([238, 132, 128], [250, 240, 228], [66, 60, 70])')
assert src.count("c.koi ?") == 3 and "opts.spots === false" in src
src = src.replace("          if (cl > 0.8) {", "          if (!opts.noCaustics && cl > 0.8) {")
src = src.replace("          if (h < spark) {", "          if (!opts.noCaustics && h < spark) {")
src = src.replace("const gl = sstep(0.62, 0.96, caus(x + cw / 2, y + ch / 2)) * nz;", "const gl = opts.noCaustics ? 0 : sstep(0.62, 0.96, caus(x + cw / 2, y + ch / 2)) * nz;")
assert src.count("opts.noCaustics") == 3
src = src.replace("      });\n    }\n\n    function size(w, h) {", "      });\n      if (opts.dress) fish.forEach((f, i) => opts.dress(f, i));\n    }\n\n    function size(w, h) {")
src = src.replace("            const sk = kind === 3 ? null : skin(f, s, v / L, across);\n            const base = kind === 3 ? P.eye : sk === 1 ? Kc.red : sk === 2 ? Kc.black : Kc.white;",
  "            let sk = kind === 3 || f.paint ? 0 : skin(f, s, v / L, across);\n            const base = kind === 3 ? P.eye : f.paint ? f.paint(s, v / L, across, nz, c, r) : sk === 1 ? Kc.red : sk === 2 ? Kc.black : Kc.white;\n            if (f.paint && kind !== 3) sk = base[0] * 0.3 + base[1] * 0.59 + base[2] * 0.11 > 150 ? 0 : 1;")
src = src.replace("            tile = Kc.fin; tA = (P.dark ? 0.26 : 0.42) * cover * alphaBase;\n            gC = mul(Kc.fin, P.dark ? 1.1 : 0.8);", "            tile = f.fin || Kc.fin; tA = (P.dark ? 0.26 : 0.42) * cover * alphaBase;\n            gC = mul(f.fin || Kc.fin, P.dark ? 1.1 : 0.8);")
assert "opts.dress(f, i)" in src and "f.paint(s, v / L" in src and "f.fin || Kc.fin;" in src
assert src.count("  const halfW = s => s < 0.1") == 1
src = src.replace("  const halfW = s => s < 0.1", "  const halfW = s => 0.88 * halfW0(s); /* a touch slimmer */\n  const halfW0 = s => s < 0.1")
src = src.replace("dot: dark ? light : ink,", "dot: c.dot ? rgb(c.dot) : dark ? light : ink,")
old_b = """    if (ahead > 0) {
      if (ahead < 0.05 && Math.abs(lateral - (0.042 + ahead * 0.75)) < 0.015) { hit.kind = 5; return true; }
      return false;
    }"""
assert old_b in src
src = src.replace(old_b, "    if (ahead > 0) return false; /* no barbels */")
old_e = "hit.kind = s > 0.056 && s < 0.084 && hit.across > 0.5 && hit.across < 0.78 ? 3 : s > 0.3 && s < 0.6 && hit.across < 0.13 ? 4 : 1;"
assert old_e in src
src = src.replace(old_e, "hit.kind = s > 0.3 && s < 0.6 && hit.across < 0.13 ? 4 : 1; /* no eyes */")
assert "c.dot ? rgb(c.dot)" in src
engine = "/* Koi engine: pond.js from github.com/pursurer/ascii-koi, used under the MIT licence below (changes: palette.dot and palette.koi colours, opts.spots; no eyes or barbels; a floor hook in render; opts.noCaustics; opts.dress for painted varieties; a slimmer body).\n" + "\n".join(" * " + l for l in lic.splitlines()) + "\n */\n" + src.replace("(typeof window !== \"undefined\" ? window : globalThis)", "(HOST)")
engine = "\n".join("    " + l for l in engine.splitlines())

PADS = "[[0.6, 0.2, 0], [0.77, 0.14, 1], [0.9, 0.3, 2], [0.69, 0.42, 3], [0.86, 0.56, 4], [0.62, 0.68, 5], [0.79, 0.8, 6]]"

html = r'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>/*@TITLE*/</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="''' + LINK + r'''" rel="stylesheet">
<style>
html,body{margin:0;background:#173a3c;overflow:hidden}
a{color:inherit;text-decoration:none}
.ttl{--title-from:#f3ece0;--title-to:#f3ece0;--title-glow:0;--pond:#0f3533;filter:drop-shadow(0 2px 10px rgba(4,20,20,.7))}
.nb{background:rgba(10,30,34,.5);border:0;min-height:40px;padding:0 12px;font:inherit;letter-spacing:inherit;color:#f3ece0;cursor:pointer}.nb:hover{color:#f3e8d4}
.pr{display:block;width:100%;text-align:left;padding:16px 0;background:none;border:0;border-bottom:1px dashed rgba(216,205,184,.2);color:#f3e8d4;font:inherit;cursor:pointer}.pr:hover{color:#f2c27a}
.lk{color:#d8cdb8;border-bottom:1px solid rgba(216,205,184,.3)}.lk:hover{color:#f3e8d4;border-color:#e3a65a}
.x{width:44px;height:44px;border:0;background:none;font:inherit;font-size:22px;color:#d8cdb8;cursor:pointer}.x:hover{color:#fff}
.sb{min-height:40px;padding:0 12px;background:none;border:1px solid rgba(216,205,184,.3);font:inherit;font-size:11px;letter-spacing:.14em;color:#d8cdb8;cursor:pointer}.sb:hover{border-color:#e3a65a;color:#f3e8d4}
/*@CSS*/
</style>
</helmet>
<main ref="{{setMain}}" onMouseDown="{{onWater}}" onMouseMove="{{onRipple}}" style="position: relative; height: 100vh; min-height: 560px; overflow: hidden; background: #173a3c; color: #f3e8d4; font-family: 'Geist Mono', ui-monospace, monospace; user-select: none">
  <canvas ref="{{setPond}}" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; display: block; visibility: {{sceneVis}}"></canvas>
  <canvas ref="{{setGL}}" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none"></canvas>

  <h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap">Alan Nguyen</h1>
  <div style="position: absolute; left: clamp(24px, 5vw, 72px); bottom: clamp(28px, 6vh, 56px); pointer-events: none; opacity: {{heroOp}}; transition: opacity .6s">
    <canvas class="ttl" ref="{{setTitle}}" aria-hidden="true" style="display: block"></canvas>
    <p style="margin: 12px 0 0; font-size: 15px; font-weight: 500; letter-spacing: 0.22em; color: #f3ece0; text-shadow: 0 2px 10px rgba(4,20,20,.7)">SOFTWARE ENGINEER · BOSTON</p>
  </div>

<!--@OVERLAY--></main>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{/*@PROPS*/"nameFont":{"editor":"enum","default":"Fraunces","options":''' + json.dumps([f[0] for f in FONTS]) + r''',"section":"Name"},"koiCount":{"editor":"int","default":9,"min":3,"max":14,"section":"Pond"},"depth":{"editor":"range","default":150,"min":0,"max":260,"step":5,"unit":"px","section":"Water"},"reflection":{"editor":"range","default":2,"min":0,"max":30,"step":0.5,"section":"Water"},"$preview":{"width":1440,"height":900}}'>
class Component extends DCLogic {
  state = { panel: null, proj: 0 };
  setPond = (el) => { this.pc = el; };
  setTitle = (el) => { this.tc = el; };
  setGL = (el) => { this.gc = el; };
  setMain = (el) => { this.mainEl = el; };
/*@CLS*/
  onRipple = (e) => {
    const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, p = this.lastM;
    this.lastM = { x, y };
    if (this.water && p) this.water.drop(x, y, Math.min(0.5, 0.08 + Math.hypot(x - p.x, y - p.y) * 0.015), 3);
  };
  stop = (e) => { e.stopPropagation(); };
  onWater = (e) => {
    if (!this.pond || e.button !== 0) return;
    if (this.onClickWater && this.onClickWater(e)) return;
    const r = e.currentTarget.getBoundingClientRect(), now = performance.now();
    if (this.fedAt && now - this.fedAt < 400) return;
    this.fedAt = now; this.pond.feed(e.clientX - r.left, e.clientY - r.top); if (this.water) this.water.drop(e.clientX - r.left, e.clientY - r.top, 1.6, 5);
  };
  feedRandom = () => { if (this.pond && this.W) this.pond.feed(this.W * (0.2 + Math.random() * 0.4), this.H * (0.25 + Math.random() * 0.5)); };
  componentDidMount() {
    const HOST = { get devicePixelRatio() { return window.devicePixelRatio || 1; } };
''' + engine + r'''
    const AK = HOST.AsciiKoi;
    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const palette = () => ({ water: '#0f3533', ink: '#f3e8d4', accent: '#ec6a24', koiLight: '#f4ead0', koiDark: '#141210', dot: '#a8dcc4', dark: true, koi: ['#ee6420', '#f5ecd4', '#f28a2e', '#e8552a'] });
''' + open('gen/floor.js').read() + r'''''' + open('gen/varieties.js').read() + r'''    const pond = AK.createPond({ canvas: this.pc, palette, reduce, floor: drawFloor, spots: false, dress, dpr: () => Math.min(window.devicePixelRatio || 1, 1.5), most: Math.max(3, Math.min(14, this.props.koiCount ?? 9)) });
    this.pond = pond;

    /* ── Water: a wave simulation on a coarse grid, and a ray traced per pixel through its surface ── */
    const WV = { CELL: 6, sw: 0, sh: 0, a: null, b: null, enc: null };
    this.water = WV;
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
      const { sw, sh } = WV; let a = WV.a, b = WV.b;
      for (let j = 1; j < sh - 1; j++) for (let i = 1; i < sw - 1; i++) {
        const k = j * sw + i;
        b[k] = ((a[k - 1] + a[k + 1] + a[k - sw] + a[k + sw]) * 0.5 - b[k]) * 0.986;
      }
      WV.a = b; WV.b = a;
    };
    WV.encode = () => {
      const { sw, sh, a, enc } = WV, q = (v) => (v < -1 ? 0 : v > 1 ? 255 : (v * 127.5 + 127.5) | 0);
      for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
        const k = j * sw + i, l = i > 0 ? a[k - 1] : a[k], r = i < sw - 1 ? a[k + 1] : a[k], u = j > 0 ? a[k - sw] : a[k], d = j < sh - 1 ? a[k + sw] : a[k];
        enc[k * 4] = q((l - r) * 1.4); enc[k * 4 + 1] = q((u - d) * 1.4); enc[k * 4 + 2] = q(a[k] * 0.5); enc[k * 4 + 3] = q(-(l + r + u + d - 4 * a[k]) * 1.6);
      }
    };
    const gc = this.gc, gl = gc && (gc.getContext('webgl', { premultipliedAlpha: false, antialias: false }) || gc.getContext('experimental-webgl'));
    let G = null;
    if (gl) {
      const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
      /*
       * The water, traced per pixel after "Ray Tracing in One Weekend" (raytracing.github.io):
       * a pinhole camera above the pond; each ray meets the rippled surface, which is a
       * dielectric (ior 1.333). Snell's law refracts it down to a ray-plane hit on the pond
       * floor, where the koi swim; Schlick's approximation says how much of the sky the same
       * surface reflects instead. Four samples per pixel antialias the floor, and the shading
       * is done in linear light and gamma-corrected (gamma 2) at the end, as in the book.
       * Beyond the book: water absorbs red first along the ray's path (Beer-Lambert), and
       * light gathers under ripple crests as caustics.
       */
      const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uScene; uniform sampler2D uWave;
uniform sampler2D uAlb; uniform sampler2D uDep; uniform vec2 uMap;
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
  /* more radiant: a vibrance lift, about halfway to the reference */
  float lum = dot(col, vec3(0.3, 0.59, 0.11));
  col = max(mix(vec3(lum), col, 1.18), 0.0);
  gl_FragColor = vec4(sqrt(col), 1.0);
}`;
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
        G = { prog, scene: tex(0), wave: tex(1), alb: tex(2), dep: tex(3), u: (n) => gl.getUniformLocation(prog, n) };
        for (const t of [G.alb, G.dep]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
        gl.uniform1i(G.u('uScene'), 0); gl.uniform1i(G.u('uWave'), 1); gl.uniform1i(G.u('uAlb'), 2); gl.uniform1i(G.u('uDep'), 3);
      }
    }
    this.glOK = !!G; this.forceUpdate();
    const renderWater = (now) => {
      if (!G || !WV.a) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5), w = Math.round(this.W * dpr), h = Math.round(this.H * dpr);
      if (gc.width !== w || gc.height !== h) { gc.width = w; gc.height = h; }
      if (!reduce) {
        /* the waves move in fixed 60 Hz steps, so ripples travel at the same speed on any display */
        WV.acc = Math.min((WV.acc || 0) + (WV.last ? now - WV.last : 16.7), 70);
        while (WV.acc >= 16.6) { WV.acc -= 16.6; WV.step(); if (Math.random() < 0.012) WV.drop(Math.random() * this.W, Math.random() * this.H, 0.5, 2); }
      }
      WV.last = now;
      WV.encode();
      gl.viewport(0, 0, w, h);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.scene);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.pc);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.wave);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, WV.sw, WV.sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, WV.enc);
      if (FL.mapsDirty && FL.alb) {
        FL.mapsDirty = false;
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, G.alb); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, FL.alb);
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, G.dep); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, FL.dep);
      }
      if (FL.alb) gl.uniform2f(G.u('uMap'), FL.alb.width, FL.alb.height);
      gl.uniform2f(G.u('uRes'), w, h); gl.uniform2f(G.u('uWaveUV'), WV.sw, WV.sh);
      { const cw = Math.max(7, Math.min(10, Math.round(this.W / 150))); gl.uniform2f(G.u('uCell'), cw * dpr, (cw + 3) * dpr); }
      gl.uniform1f(G.u('uT'), now / 1000); gl.uniform1f(G.u('uDepth'), Math.max(0, this.props.depth ?? 150) * dpr);
      gl.uniform1f(G.u('uRefl'), Math.max(0, Math.min(30, this.props.reflection ?? 2)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const NAMEFONTS = ''' + js_map() + r''';
    const title = AK.AsciiMark(this.tc, () => {
      const narrow = this.W < 720;
      const nf = NAMEFONTS[this.props.nameFont] || NAMEFONTS.Fraunces;
      return { text: 'Alan Nguyen', font: nf[0] + Math.round(nf[2] * (narrow ? 0.65 : 1)) + 'px' + nf[1] + ', Georgia, serif', cw: narrow ? 3 : 4, ch: narrow ? 4 : 5.5, maxW: Math.min(this.W * (narrow ? 0.8 : 0.34), 470), edge: true, glow: 0 };
    }, {});
    const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    let built = false, lastDraw = 0;
    const loop = (now) => {
      const c = this.pc;
      if (c) {
        const w = c.clientWidth, h = c.clientHeight;
        if (w && h && (w !== this.W || h !== this.H)) {
          this.W = w; this.H = h; pond.size(w, h); WV.resize(w, h);
          if (!built) { built = true; pond.start(); }
          title.build(now / 1000); this.fontKey = this.props.nameFont;
        }
        if (built && this.fontKey !== this.props.nameFont) { this.fontKey = this.props.nameFont; title.build(now / 1000); }
        if (built) renderWater(now);
        if (built) {
/*@FRAME*/
        }
        if (built && now - lastDraw > 66) { lastDraw = now; title.draw(now / 1000); }
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
/*@MOUNT*/
    if (document.fonts && document.fonts.load) document.fonts.load('600 12px "Geist Mono"').then(() => pond.colors()).catch(() => {});
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); if (this.pond) this.pond.stop(); }
  renderVals() {
    const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).toUpperCase();
    const PR = [
      ['Lattice', 'Grammarly for your reasoning', 'A Chrome extension that catches math and logic mistakes as you write in Google Docs, Overleaf and any text field. It treats a document like a program, tracing each claim’s dependencies so it can flag an error, everything built on it, and walk you back to the root cause with hints instead of answers.', 'WINNER', 'College Hack #3 — DS+X Hackathon 2026', 'https://github.com/alandev05/Lattice'],
      ['Remora', 'The solution to technical debt', 'Turns any GitHub repository into a structured, interactive curriculum: learning modules and quiz cards generated from the real source code, tailored to how you learn.', '1ST PLACE', 'Google DeepMind × Breakthrough Ventures Hackathon at MIT', 'https://remoralabs.io/'],
      ['discer.io', 'Scratch, but for AI agents', 'An interactive platform that teaches agentic AI through guided, hands-on lessons and a creative multiplayer game.', 'BEST USE OF DEDALUS', 'YC × HackPrinceton Challenge — HackPrinceton Fall 2025', 'https://www.discerio.tech/'],
      ['capitalX', 'AI-powered credit card optimization', 'A mobile app that maximizes credit card rewards by picking the best card for every purchase.', 'BEST USE OF EXPO · BEST USE OF LLMS', 'HackPrinceton Spring 2025', 'https://github.com/alandev05/capitalX'],
      ['Donor Uplift', 'Donor management and engagement', 'A platform for nonprofits to manage and engage their donors.', '1ST PLACE — HIGHEST OPERATING SURPLUS', 'SAS Hackathon 2025', ''],
      ['FeelCast', 'Intelligent employee wellness', 'A wellness platform that changes how healthcare organizations monitor their staff’s wellbeing.', 'FINALIST', 'Dream AI Hackathon by Founder Institute', ''],
      ['pparent', 'AI-powered parenting planner', 'An app that helps parents with their personalized journeys.', 'SIDE PROJECT', '', ''],
    ];
    const s = this.state || {}, panel = s.panel, pi = s.proj || 0;
    const openProj = (i) => this.setState({ panel: 'proj', proj: (i + PR.length) % PR.length });
    const p = PR[pi];
    const exp = [
      { org: 'Amazon', role: 'SDE Intern', place: 'Seattle, WA', when: 'JUN 2026 – NOW', note: 'An LLM agent that reproduces Fire Tablet launcher regressions on-device, root-causes them from Perfetto traces and cross-repo diffs, and validates its own fixes. Shipped: warm-start latency −55%.' },
      { org: 'Ceed CRM', role: 'Co-Founder', place: 'Cambridge, MA', when: 'SEP 2025 – NOW', note: 'An AI-native, agentic CRM for nonprofits: 60% less manual work, 2.5× donor retention.' },
      { org: 'Peer Global', role: 'Software Developer Intern', place: 'Newport Beach, CA', when: 'JUN – AUG 2025', note: 'Agentic chat workflows and a real-time, multi-persona conversation engine for a consumer app with 1.2M+ users.' },
      { org: 'Northeastern', role: 'B.S. Computer Science', place: 'Boston, MA', when: '2023 – 2027', note: 'Where most of these projects started, as weekend hackathons.' },
    ];
    /* every section as one list of items, for the content concepts */
    const ITEMS = {
      projs: PR.map((q) => ({ kicker: q[3], title: q[0], sub: q[1], body: q[2], meta: q[4], links: q[5] ? [{ label: 'VISIT ↗', href: q[5] }] : [] })),
      exp: exp.map((e) => ({ kicker: e.when, title: e.org, sub: e.role + ' · ' + e.place, body: e.note, meta: '', links: [] })),
      about: [{ kicker: 'ABOUT', title: 'Hi, I’m Alan.', sub: 'CS at Northeastern, class of 2027 · Boston', body: 'I build software that runs on its own: an agent that debugs Android performance at Amazon, a CRM for nonprofits I’m co-founding at Ceed, and a lot of weekend hackathon projects.', meta: '', links: [{ label: 'EMAIL ↗', href: 'mailto:nguyen.ala@northeastern.edu' }, { label: 'GITHUB ↗', href: 'https://github.com/alandev05' }, { label: 'LINKEDIN ↗', href: 'https://www.linkedin.com/in/alandoannguyen/' }] }],
    };
    this.D = { PR, exp, ITEMS };
    const open = !!panel, tog = (k) => () => this.setState({ panel: panel === k ? null : k });
    return {
      setPond: this.setPond, setGL: this.setGL, onRipple: this.onRipple, setTitle: this.setTitle, stop: this.stop, onWater: this.onWater, feedRandom: this.feedRandom,
      time, exp,
      projList: PR.map((q, i) => ({ name: q[0], tag: q[1], award: q[3], open: () => openProj(i) })),
      proj: { name: p[0], tag: p[1], desc: p[2], award: p[3], event: p[4], href: p[5] || '#', hasLink: !!p[5] },
      isAbout: panel === 'about', isExp: panel === 'exp', isProj: panel === 'proj', isProjs: panel === 'projs', cProj: panel === 'projs' || panel === 'proj' ? '#f2c27a' : '#f3ece0',
      openProjs: () => this.setState({ panel: 'projs' }), openProjsNav: () => this.setState({ panel: panel === 'projs' || panel === 'proj' ? null : 'projs' }),
      cAbout: panel === 'about' ? '#f2c27a' : '#f3ece0', cExp: panel === 'exp' ? '#f2c27a' : '#f3ece0', sceneVis: this.glOK === false ? 'visible' : 'hidden',
      openAbout: tog('about'), openExp: tog('exp'), close: () => this.setState({ panel: null }),
      prev: () => openProj(pi - 1), next: () => openProj(pi + 1),
      drawerX: open ? 'translateX(0)' : 'translateX(105%)', drawerVis: open ? 'visible' : 'hidden',
      setMain: this.setMain, heroOp: 1,
      panelLabel: panel === 'about' ? 'ABOUT' : panel === 'exp' ? 'EXPERIENCE — 04' : panel === 'projs' ? 'PROJECTS — 07' : panel === 'proj' ? 'PROJECT ' + String(pi + 1).padStart(2, '0') + ' / 07' : 'DETAILS',
/*@VALS*/
    };
  }
}
</script>
</body>
</html>
'''
OVERLAY = '  <section aria-label="{{panelLabel}}" onMouseDown="{{stop}}" style="position: absolute; top: 0; right: 0; bottom: 0; width: min(440px, 100%); box-sizing: border-box; background: rgba(15,24,21,.97); border-left: 1px solid rgba(227,166,90,.25); transform: {{drawerX}}; visibility: {{drawerVis}}; transition: transform .45s cubic-bezier(.2,.7,.2,1), visibility .45s; display: flex; flex-direction: column">\n    <div style="display: flex; justify-content: space-between; align-items: center; padding: 80px 20px 8px 28px">\n      <span style="font-size: 11px; letter-spacing: .24em; color: #a99d88">{{panelLabel}}</span>\n      <button type="button" class="x" aria-label="Close" onClick="{{close}}">×</button>\n    </div>\n    <div style="flex: 1; overflow-y: auto; padding: 0 28px 28px; color: #f3e8d4">\n      <sc-if value="{{isAbout}}" hint-placeholder-val="{{ false }}">\n        <h2 style="margin: 0 0 16px; font-family: Fraunces, serif; font-style: italic; font-weight: 800; font-size: 46px; line-height: 1">Hi, I’m Alan.</h2>\n        <p style="margin: 0 0 14px; font-size: 13px; line-height: 1.75">I build software that runs on its own: an agent that debugs Android performance at Amazon, a CRM for nonprofits I’m co-founding at Ceed, and a lot of weekend hackathon projects.</p>\n        <p style="margin: 0 0 22px; font-size: 13px; line-height: 1.75; color: #a99d88">CS at Northeastern, class of 2027. Based in Boston.</p>\n        <p style="margin: 0; display: flex; gap: 18px; font-size: 11px; letter-spacing: .14em"><a class="lk" href="mailto:nguyen.ala@northeastern.edu">EMAIL ↗</a><a class="lk" href="https://github.com/alandev05">GITHUB ↗</a><a class="lk" href="https://www.linkedin.com/in/alandoannguyen/">LINKEDIN ↗</a></p>\n      </sc-if>\n      <sc-if value="{{isExp}}" hint-placeholder-val="{{ false }}">\n        <sc-for list="{{exp}}" as="e" hint-placeholder-count="4">\n          <div style="padding: 16px 0; border-bottom: 1px dashed rgba(216,205,184,.2)">\n            <div style="display: flex; justify-content: space-between; gap: 12px; align-items: baseline"><span style="font-family: Fraunces, serif; font-style: italic; font-size: 28px; font-weight: 700; line-height: 1.1">{{e.org}}</span><span style="font-size: 11px; color: #a99d88; white-space: nowrap">{{e.when}}</span></div>\n            <div style="margin: 6px 0; font-size: 12px">{{e.role}} · <span style="color: #a99d88">{{e.place}}</span></div>\n            <div style="font-size: 12px; line-height: 1.7; color: #d8cdb8">{{e.note}}</div>\n          </div>\n        </sc-for>\n      </sc-if>\n      <sc-if value="{{isProjs}}" hint-placeholder-val="{{ false }}">\n        <sc-for list="{{projList}}" as="q" hint-placeholder-count="7">\n          <button type="button" class="pr" onClick="{{q.open}}"><span style="font-family: Fraunces, serif; font-style: italic; font-size: 26px; font-weight: 700; line-height: 1.15">{{q.name}}</span><span style="display: block; margin-top: 4px; font-size: 11px; letter-spacing: .12em; color: #a99d88">{{q.award}} · {{q.tag}}</span></button>\n        </sc-for>\n      </sc-if>\n      <sc-if value="{{isProj}}" hint-placeholder-val="{{ false }}">\n        <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: .2em; color: #e3a65a">{{proj.award}}</p>\n        <h2 style="margin: 0 0 6px; font-family: Fraunces, serif; font-style: italic; font-weight: 800; font-size: 52px; line-height: 1">{{proj.name}}</h2>\n        <p style="margin: 0 0 18px; font-size: 13px; color: #a99d88">{{proj.tag}}</p>\n        <p style="margin: 0 0 18px; font-size: 13px; line-height: 1.75">{{proj.desc}}</p>\n        <p style="margin: 0 0 28px; font-size: 11px; letter-spacing: .1em; color: #a99d88">{{proj.event}}</p>\n        <sc-if value="{{proj.hasLink}}" hint-placeholder-val="{{ true }}"><p style="margin: 0 0 28px"><a class="lk" href="{{proj.href}}" style="font-size: 11px; letter-spacing: .14em">VISIT ↗</a></p></sc-if>\n        <div style="display: flex; gap: 8px"><button type="button" class="sb" onClick="{{prev}}">← PREV</button><button type="button" class="sb" onClick="{{openProjs}}">ALL</button><button type="button" class="sb" onClick="{{next}}">NEXT →</button></div>\n      </sc-if>\n    </div>\n  </section>\n\n  <nav aria-label="Primary" onMouseDown="{{stop}}" style="position: absolute; top: 24px; right: clamp(14px, 5vw, 62px); display: flex; gap: 4px; font-size: 12px; font-weight: 500; letter-spacing: 0.2em">\n    <button type="button" class="nb" aria-expanded="{{isAbout}}" onClick="{{openAbout}}" style="color: {{cAbout}}">ABOUT</button>\n    <button type="button" class="nb" aria-expanded="{{isProjs}}" onClick="{{openProjsNav}}" style="color: {{cProj}}">PROJECTS</button>\n    <button type="button" class="nb" aria-expanded="{{isExp}}" onClick="{{openExp}}" style="color: {{cExp}}">EXPERIENCE</button>\n  </nav>\n'

def build(path, title, overlay, css='', cls='', mount='', frame='', vals='', state='{ panel: null, proj: 0 }', props=''):
    h = html
    for k, v in [('<!--@OVERLAY-->', overlay), ('/*@CSS*/', css), ('/*@CLS*/', cls), ('/*@MOUNT*/', mount), ('/*@FRAME*/', frame), ('/*@VALS*/', vals), ('/*@TITLE*/', title), ('/*@PROPS*/', props)]:
        assert h.count(k) == 1, k
        h = h.replace(k, v)
    h = h.replace('state = { panel: null, proj: 0 };', 'state = ' + state + ';', 1)
    open(path, 'w').write(h)
    return len(h)

if __name__ == '__main__':
    print(build('canvas/project/Life.dc.html', 'Koi pond — homepage', OVERLAY))
