/** Building blocks of the post house: lacquered wood, envelopes, and walls of pigeonholes you can look into. */
import * as THREE from 'three';
import { U, enliven, noise, once, rng } from '../art';
import { C, Chunks, Glows, HAZE, Mesher, V, h1, sceneMat } from '../scenery-kit';
import { Bag, at, box, cyl, lathe, type Soup } from './nest-kit';

export { at, box, cyl, lathe };
export const TAU = Math.PI * 2;
/** Which way the grain of a piece of wood runs; goes where other pieces keep their sway. */
export const GX = 1, GY = 2, GZ = 3;
export const OAK = [0xc4874a, 0xb47842, 0xd49a58, 0xa56a3c, 0xc99050].map(C), DARK = [0x6b4038, 0x7a4a3c, 0x5c3634].map(C), GREEN = [0x1f6f66, 0x2a7d6e, 0x1a5f60, 0x35806a].map(C), GOLD = [0xd9a24a, 0xc08836, 0xe4b45c].map(C), WAX = C(0xd0343e), PLUM = C(0x5a3656);
export const PAPER = [0xf7e8c8, 0xf3d9b0, 0xf0b9ae, 0xbcd8de, 0xf9efd8, 0xd6e2bd, 0xf2cf9a, 0xe7e0ee].map(C);
export const pick = <T>(a: readonly T[], n: number) => a[Math.floor(Math.abs(n) * a.length) % a.length];

const VN = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }`;
const AIR = (k: number) => `{ vec3 hz = mix(mix(vec3(0.045, 0.062, 0.150), vec3(0.082, 0.062, 0.098), gLife), uHaze * vec3(0.78, 0.62, 0.58), uDawn); gl_FragColor.rgb = mix(gl_FragColor.rgb, hz, ${k.toFixed(3)} * (1.0 - 0.75 * clamp(glo, 0.0, 1.0))); }`;
export interface WoodOpts { /** air between us and it, 0..1 */ haze?: number; rim?: number; /** things one plays with never lose all their colour */ keep?: number; /** outside, far away */ far?: boolean }
/** Vertex-coloured, with grain; `k` below 0 is polished metal, above 0 lamplight that comes on as the place wakes. */
export function woodMat(o: WoodOpts = {}, p: THREE.MeshStandardMaterialParameters = {}) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, ...p }), { rim: o.rim ?? 0.24 }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uHaze = HAZE;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute vec2 aK; varying vec2 vK;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = aK; if (aK.x < 0.9) { float ph = position.x * 0.6 + position.z * 0.5; transformed += aK.x * vec3(sin(uTime * 1.1 + ph) + 0.4 * sin(uTime * 2.7 + ph * 2.3), 0.0, 0.4 * cos(uTime + ph)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vK; uniform vec3 uHaze; ${VN}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vK.x > 0.9) { float al = vK.x < 1.5 ? vWP.x : vK.x < 2.5 ? vWP.y : vWP.z; vec2 ac = vK.x < 1.5 ? vWP.yz : vK.x < 2.5 ? vWP.xz : vWP.xy;
          diffuseColor.rgb *= 0.78 + 0.28 * vn(vec2(al * 0.5, dot(ac, vec2(8.0, 9.7)))) + 0.16 * vn(vec2(al * 1.6 + 7.0, dot(ac, vec2(29.0, 33.0)))); }`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n{ float mt = clamp(-vK.y, 0.0, 1.0) * mix(0.35, 1.0, gLife); metalnessFactor = mix(metalnessFactor, 0.85, mt); roughnessFactor = mix(roughnessFactor, 0.36, mt); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nfloat glo = max(vK.y, 0.0); totalEmissiveRadiance += vColor.rgb * glo * mix(${o.far ? '0.6' : '0.03'}, 1.0, gLife);`);
    if (o.keep) sh.fragmentShader = sh.fragmentShader.replace('gLife = lifeAt(vWP.xy);', `gLife = max(${o.keep.toFixed(2)}, lifeAt(vWP.xy));`);
    if (o.haze) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + AIR(o.haze));
    if (o.far) sh.fragmentShader = sh.fragmentShader.replace('gLife = lifeAt(vWP.xy);', 'gLife = max(0.5, lifeAt(vWP.xy));').replace('#include <opaque_fragment>', `#include <opaque_fragment>
      { float a = 0.22 + 0.62 * smoothstep(26.0, 120.0, vViewPosition.z); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(mix(vec3(0.085, 0.175, 0.235), mix(vec3(0.340, 0.180, 0.190), vec3(0.115, 0.115, 0.185), smoothstep(-0.03, 0.11, (vWP.y - cameraPosition.y) / vViewPosition.z)), smoothstep(36.0, 100.0, vViewPosition.z)), mix(vec3(0.42, 0.40, 0.21), uHaze * vec3(0.88, 0.66, 0.60), smoothstep(34.0, 84.0, vViewPosition.z)), uDawn), a * (1.0 - 0.8 * clamp(glo, 0.0, 1.0))); }`);
  };
  const key = 'wood' + JSON.stringify(o); m.customProgramCacheKey = () => key; return m;
}

// ---------------------------------------------------------------- pigeonholes
/** Flat panels that look like cabinets of open boxes: the shader follows the line of sight into each one and finds the letters inside. */
export class Holes {
  m = new Map<number, { p: number[]; n: number[]; a: number[]; b: number[]; u: number[] }>();
  /** From corner (u0, y0) to (u1, y1). `U` is the way u runs: x for a front, z or -z for a side. `lit`: share of boxes with a lamp. tone: 0 green, 1 oak, 2 plum, 3 blue. */
  add(O: THREE.Vector3, U: THREE.Vector3, w: number, h: number, cw: number, ch: number, seed: number, o: { lit?: number; tone?: number; deep?: number; /** in shade, 0..1 */ dim?: number } = {}) {
    if (w <= 0.05 || h <= 0.05) return; const k = Math.floor(O.x / 48); let q = this.m.get(k); if (!q) this.m.set(k, (q = { p: [], n: [], a: [], b: [], u: [] }));
    const nx = Math.max(1, Math.round(w / cw)), ny = Math.max(1, Math.round(h / ch)), N = V(-U.z, 0, U.x), u0 = O.dot(U);
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { q.p.push(O.x + U.x * w * i, O.y + h * j, O.z + U.z * w * i); q.n.push(N.x, 0, N.z); q.a.push(u0, O.y, w / nx, h / ny); q.b.push(seed % 97, o.deep ?? 0.5, o.lit ?? 0.1, o.tone ?? 0); q.u.push(U.x, o.dim ?? 0, U.z); }
  }
  build(mat: THREE.Material, into: THREE.Object3D) {
    for (const q of this.m.values()) { const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', q.p, 3); f('normal', q.n, 3); f('aA', q.a, 4); f('aB', q.b, 4); f('aU', q.u, 3);
      const o = new THREE.Mesh(g, mat); o.receiveShadow = true; o.matrixAutoUpdate = false; into.add(o); }
  }
}
export function holeMat(haze = 0) {
  const m = enliven(new THREE.MeshStandardMaterial({ roughness: 0.8 }), { rim: 0.05 }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uHaze = HAZE;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute vec4 aA, aB; attribute vec3 aU; flat varying vec4 vA, vB; flat varying vec3 vUx; flat varying float vDim;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aA; vB = aB; vUx = vec3(aU.x, 0.0, aU.z); vDim = aU.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nflat varying vec4 vA, vB; flat varying vec3 vUx; flat varying float vDim; uniform vec3 uHaze; float pLit, pOn; ${VN}
      vec3 paper(float h){ return h < 0.46 ? vec3(0.86, 0.72, 0.49) : h < 0.78 ? vec3(0.92, 0.82, 0.62) : h < 0.86 ? vec3(0.84, 0.52, 0.42) : h < 0.94 ? vec3(0.50, 0.66, 0.68) : vec3(0.70, 0.46, 0.22); }
      /* an envelope seen from the front: p in its own frame, half sizes 1 */
      vec3 cover(vec2 p, float h){ vec3 c = paper(h); float v = p.y - (abs(p.x) * 1.05 - 0.25); c *= p.y > 0.0 && v > 0.0 ? 1.0 : 0.86; c *= 1.0 - 0.42 * smoothstep(0.10, 0.0, abs(v)) * step(-0.25, p.y); c *= 1.0 - 0.35 * smoothstep(0.80, 1.0, max(abs(p.x), abs(p.y))); return mix(c, h > 0.6 ? vec3(0.66, 0.07, 0.09) : vec3(0.20, 0.32, 0.46), smoothstep(0.24, 0.17, length((p - vec2(0.0, -0.20)) * vec2(1.5, 1.0)))); }`)
      .replace('#include <map_fragment>', /* glsl */ `
        vec3 N0 = vec3(-vUx.z, 0.0, vUx.x), D = normalize(vWP - cameraPosition); vec2 d2 = vec2(dot(D, vUx), D.y) / max(0.05, -dot(D, N0)); d2 += vec2(d2.x < 0.0 ? -1e-4 : 1e-4, d2.y < 0.0 ? -1e-4 : 1e-4);
        vec2 W = vA.zw, qq = (vec2(dot(vWP, vUx), vWP.y) - vA.xy) / W, id = floor(qq), p = (qq - id) * W; float se = vB.x, s1 = h21(id + se), s2 = h21(id * 1.71 + se + 3.1), s3 = h21(id * 2.3 + se + 7.7), s4 = h21(id * 3.1 + se + 1.3);
        vec3 tone = vB.w < 0.5 ? vec3(0.030, 0.160, 0.135) : vB.w < 1.5 ? vec3(0.40, 0.205, 0.085) : vB.w < 2.5 ? vec3(0.200, 0.060, 0.090) : vec3(0.045, 0.120, 0.215);
        float fr = 0.055 * clamp(W.x * 1.5, 0.7, 1.35); vec2 lo = vec2(fr), hi = W - fr; pLit = 0.0; pOn = s4 < vB.z ? 0.15 + 0.6 * s3 : 9.0;
        vec2 e = min(p, W - p); vec3 col;
        if (min(e.x, e.y) < fr) {
          bool flat_ = e.y < fr && e.y <= e.x; float al = flat_ ? qq.x * W.x : qq.y * W.y, ac = flat_ ? p.y : p.x; float gr = 0.76 + 0.34 * vn(vec2(al * 0.9 + id.y, ac * 40.0 + id.x)); float up = flat_ ? (p.y < fr ? p.y / fr : 1.0 - (W.y - p.y) / fr) : 0.5;
          col = mix(tone * 1.5, vec3(0.56, 0.31, 0.13), 0.55) * gr * (0.62 + 0.62 * up); if (!flat_) col *= 0.86;
          if (pOn < 2.0) pLit = 0.10;
        } else {
          vec2 tw = (vec2(d2.x > 0.0 ? hi.x : lo.x, d2.y > 0.0 ? hi.y : lo.y) - p) / d2; float tb = vB.y, t = min(tb, min(tw.x, tw.y)), dep = t / tb; vec2 h = p + d2 * t;
          col = tone * (t == tw.y ? (d2.y < 0.0 ? 1.5 : 0.7) : t == tw.x ? 1.05 : 0.8) * mix(0.95, 0.30, dep) * (0.75 + 0.5 * vn(h * vec2(6.0, 22.0) + id));
          float litk = pOn < 2.0 ? 1.0 : 0.0, near = length((h - W * vec2(0.5, 0.42)) / W) + dep * 0.12;
          pLit = litk * (exp(-near * 2.6) * 1.05 + smoothstep(0.17, 0.09, near) * 1.4);
          float full = s2 * 0.75 + 0.2; if (litk > 0.5) full *= 0.4;
          if (s1 > 0.13) for (int L = 1; L >= 0; L--) { float z = 0.05 + 0.13 * float(L) + 0.05 * s3; vec2 b = p + d2 * z; if (b.x < lo.x || b.x > hi.x || b.y < lo.y || b.y > hi.y) continue; float fl = float(L) * 5.3;
            if (s1 < 0.52) { float th = 0.034, rw = (b.y - lo.y) / th, r0 = floor(rw), hr = h21(vec2(r0 + fl, s1 * 71.0 + se)), top = floor((hi.y - lo.y) * full / th) * th; float xl = lo.x + 0.02 + 0.13 * W.x * h21(vec2(r0, s2 * 37.0 + fl)), xr = hi.x - 0.02 - 0.13 * W.x * h21(vec2(r0, s3 * 53.0 + fl));
              if (b.y - lo.y < top && b.x > xl && b.x < xr) { col = paper(hr) * (0.50 + 0.50 * smoothstep(0.0, 0.55, fract(rw))) * (L == 0 ? 1.0 : 0.6); pLit *= 0.30; if (hr > 0.82 && abs(b.x - mix(xl, xr, 0.3 + 0.4 * s3)) < 0.03) col = vec3(0.62, 0.06, 0.07); } }
            else if (s1 < 0.70) { float lean = (s3 - 0.35) * 0.5, bx = b.x + (b.y - lo.y) * lean, th = 0.030, cw = bx / th, c0 = floor(cw), hc = h21(vec2(c0 + fl, s1 * 91.0 + se)), tall = (hi.y - lo.y) * (0.50 + 0.36 * hc);
              if (b.y - lo.y < tall && bx > lo.x + 0.03 && bx < lo.x + (hi.x - lo.x) * (0.35 + 0.65 * full)) { col = paper(hc) * (0.46 + 0.54 * smoothstep(0.0, 0.45, fract(cw))) * (L == 0 ? 1.0 : 0.6) * (0.72 + 0.4 * (b.y - lo.y) / tall); pLit *= 0.30; } }
            else { vec2 sz = vec2(0.36, 0.25) * min(W.x, W.y * 1.35); float a = (h21(vec2(s2 * 31.0 + fl, se)) - 0.5) * 1.1; vec2 c = vec2(W.x * (0.42 + 0.16 * s3 + 0.10 * float(L)), lo.y + sz.y * (0.80 + 0.45 * float(L) + 0.3 * abs(a))), v = b - c; v = vec2(cos(a) * v.x + sin(a) * v.y, -sin(a) * v.x + cos(a) * v.y) / sz;
              if (max(abs(v.x), abs(v.y)) < 1.0) { col = cover(v, h21(vec2(s3 * 41.0 + fl, se + 2.0))) * (L == 0 ? 1.0 : 0.62); pLit *= 0.25; } }
          }
          col *= mix(0.55, 1.0, smoothstep(0.0, 0.16, W.y - fr - p.y));
        }
        diffuseColor.rgb = col * mix(vec3(1.0), vec3(0.34, 0.36, 0.44), vDim);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nfloat glo = pLit * smoothstep(pOn, pOn + 0.22, gLife + 0.02); totalEmissiveRadiance += mix(vec3(0.95, 0.30, 0.06), vec3(1.0, 0.62, 0.22), clamp(pLit, 0.0, 1.0)) * glo * 1.55;`);
    if (haze) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + AIR(haze));
  };
  m.customProgramCacheKey = () => 'holes' + haze; return m;
}

// ---------------------------------------------------------------- paper
/** One sheet with every kind of envelope. Cells: 0 to 3 backs with flap and seal, 4 to 7 fronts with a stamp, 8 postcard, 9 page, 10 parcel paper, 11 gift paper, 12 blank, 13 edges of a stack. */
export const letterMap = once(() => {
  const W = 256, H = 176, c = document.createElement('canvas'); c.width = W * 4; c.height = H * 4; const x = c.getContext('2d')!, r = rng(77);
  const cell = (n: number, f: () => void) => { x.save(); x.translate((n % 4) * W, Math.floor(n / 4) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip(); f(); x.restore(); };
  const base = (col: string) => { x.fillStyle = col; x.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(110,70,60,.06)'; x.fillRect(r() * W, r() * H, 3 + r() * 14, 1.5); } const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(90,50,70,.16)'); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  const rim = (a = 0.4) => { x.strokeStyle = `rgba(92,52,58,${a})`; x.lineWidth = 7; x.strokeRect(1, 1, W - 2, H - 2); };
  const seal = (sx: number, sy: number, col: string, R = 21) => { x.fillStyle = 'rgba(70,30,40,.28)'; x.beginPath(); x.arc(sx + 3, sy + 5, R, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU, q = R * (0.93 + 0.13 * r()); x.lineTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q); } x.fill(); x.fillStyle = 'rgba(255,220,200,.35)'; x.beginPath(); x.arc(sx - R * 0.25, sy - R * 0.3, R * 0.42, 0, 7); x.fill(); x.fillStyle = 'rgba(60,8,20,.45)'; x.beginPath(); x.moveTo(sx, sy - R * 0.6); x.bezierCurveTo(sx + R * 0.7, sy, sx + R * 0.4, sy + R * 0.55, sx, sy + R * 0.55); x.bezierCurveTo(sx - R * 0.4, sy + R * 0.55, sx - R * 0.7, sy, sx, sy - R * 0.6); x.fill(); };
  const back = (col: string, wax: string, deep: number) => () => { base(col); x.strokeStyle = 'rgba(96,52,58,.34)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, H); x.lineTo(W * 0.42, H * 0.48); x.moveTo(W, H); x.lineTo(W * 0.58, H * 0.48); x.stroke(); x.fillStyle = 'rgba(96,52,58,.22)'; x.beginPath(); x.moveTo(-4, 5); x.lineTo(W / 2, H * deep + 9); x.lineTo(W + 4, 5); x.fill(); x.fillStyle = col; x.beginPath(); x.moveTo(-4, -4); x.lineTo(W / 2, H * deep); x.lineTo(W + 4, -4); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; x.fill(); x.strokeStyle = 'rgba(96,52,58,.42)'; x.lineWidth = 3; x.stroke(); rim(); seal(W / 2, H * deep - 4, wax); };
  const scrawl = (x0: number, y0: number, n: number, w: number, gap: number) => { x.strokeStyle = 'rgba(66,44,84,.72)'; x.lineWidth = 3; x.lineCap = 'round'; for (let i = 0; i < n; i++) { let u = x0 + r() * 8; const y = y0 + i * gap, end = x0 + w * (0.6 + r() * 0.4); while (u < end) { const L = 16 + r() * 26; x.beginPath(); for (let k = 0; k <= L; k += 2) x.lineTo(u + k, y + Math.sin(k * 0.95 + r()) * 3 * (0.5 + 0.5 * Math.sin(k * 0.3))); x.stroke(); u += L + 9; } } };
  const front = (col: string, st: string, st2: string, edge = '') => () => { base(col); if (edge) for (let i = -2; i < 26; i++) { x.fillStyle = i % 2 ? '#d8574a' : '#2f8a86'; for (const y of [0, H - 11]) { x.beginPath(); x.moveTo(i * 13, y + 11); x.lineTo(i * 13 + 8, y); x.lineTo(i * 13 + 16, y); x.lineTo(i * 13 + 8, y + 11); x.fill(); } } rim(0.34); scrawl(46, 88, 3, 118, 25);
    const sx = W - 72, sy = 20; x.fillStyle = 'rgba(255,250,235,.95)'; x.fillRect(sx - 4, sy - 4, 56, 64); for (let i = 0; i < 8; i++) for (const [a, b] of [[sx - 4 + i * 8, sy - 4], [sx - 4 + i * 8, sy + 60]]) { x.fillStyle = 'rgba(120,80,80,.35)'; x.beginPath(); x.arc(a, b, 2.4, 0, 7); x.fill(); } x.fillStyle = st; x.fillRect(sx + 1, sy + 1, 46, 54); x.fillStyle = st2; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; x.beginPath(); x.ellipse(sx + 24 + Math.cos(a) * 10, sy + 25 + Math.sin(a) * 10, 8, 5, a, 0, 7); x.fill(); } x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(sx + 24, sy + 25, 6, 0, 7); x.fill();
    x.strokeStyle = 'rgba(70,50,110,.55)'; x.lineWidth = 3; x.beginPath(); x.arc(sx - 14, sy + 36, 21, 0, 7); x.stroke(); for (let k = 0; k < 4; k++) { x.beginPath(); for (let i = 0; i < 60; i += 3) x.lineTo(sx - 96 + i, sy + 22 + k * 9 + Math.sin(i * 0.21) * 3); x.stroke(); } };
  cell(0, back('#f6e4c0', '#c92f3a', 0.62)); cell(1, back('#efb4a8', '#7a3a8c', 0.56)); cell(2, back('#b9d6da', '#d98a2c', 0.66)); cell(3, back('#dfe3bb', '#c92f3a', 0.58));
  cell(4, front('#f8ead0', '#e06a5a', '#ffd6a0')); cell(5, front('#f4e6d6', '#2f8a86', '#f3b6b0', 'y')); cell(6, front('#e9c48e', '#6a4a9a', '#ffcf8a')); cell(7, front('#cfe0e2', '#c98a2e', '#fff0c8'));
  cell(8, () => { base('#f3dcc0'); const g = x.createLinearGradient(0, 14, 0, H - 14); g.addColorStop(0, '#3c4a86'); g.addColorStop(0.55, '#d86a72'); g.addColorStop(0.75, '#ffc27a'); x.fillStyle = g; x.fillRect(14, 14, W - 28, H - 28); x.fillStyle = '#fff0c8'; x.beginPath(); x.arc(176, 78, 17, 0, 7); x.fill(); x.fillStyle = '#4a3a6a'; x.beginPath(); x.moveTo(14, 132); x.quadraticCurveTo(80, 84, 150, 128); x.quadraticCurveTo(200, 106, W - 14, 126); x.lineTo(W - 14, H - 14); x.lineTo(14, H - 14); x.fill(); x.fillStyle = '#2c2c54'; x.fillRect(66, 78, 7, 42); x.beginPath(); x.arc(69, 68, 22, 0, 7); x.fill(); rim(0.3); });
  cell(9, () => { base('#fbf1da'); x.strokeStyle = 'rgba(96,52,58,.18)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); scrawl(24, 26, 6, 200, 25); rim(0.22); });
  cell(10, () => { base('#c99456'); for (let i = 0; i < 80; i++) { x.strokeStyle = `rgba(110,66,30,${0.05 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; const y = r() * H; x.beginPath(); x.moveTo(r() * W, y); x.lineTo(r() * W, y + (r() - 0.5) * 30); x.stroke(); } });
  cell(11, () => { base('#ffffff'); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { x.fillStyle = (i + j) % 2 ? 'rgba(120,60,90,.32)' : 'rgba(255,214,120,.95)'; x.beginPath(); x.arc(16 + i * 29 + (j % 2) * 14, 14 + j * 26, (i + j) % 2 ? 6 : 8, 0, 7); x.fill(); } });
  cell(12, () => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); });
  cell(13, () => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 22) { x.fillStyle = `rgba(110,60,60,${0.35 + r() * 0.2})`; x.fillRect(0, y, W, 5); x.fillStyle = `rgba(110,60,60,${r() * 0.16})`; x.fillRect(0, y + 5, W, 17); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
});
/** Texture corner of a cell: u, v of the lower left, just inside its edges. */
export const cellUV = (n: number): [number, number] => [(n % 4) / 4 + 0.004, 1 - (Math.floor(n / 4) + 1) / 4 + 0.005];
export const CU = 0.25 - 0.008, CV = 0.25 - 0.010;
export const paperMat = (keep = 0) => {
  const m = sceneMat({ map: letterMap(), side: THREE.DoubleSide, roughness: 0.92 }, { sway: true, rim: 0.14, through: 0.07 }); if (!keep) return m;
  const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('gLife = lifeAt(vWP.xy);', `gLife = max(${keep.toFixed(2)}, lifeAt(vWP.xy));`); }; m.customProgramCacheKey = () => 'paperkeep' + keep; return m;
};
const WHITE = C(0xffffff), ta = V(0, 0, 0), tb = V(0, 0, 0), tn = V(0, 0, 0);
/** Which envelope: mostly plain ones, a picture card now and then. */
export const kindOf = (h: number) => [0, 4, 0, 4, 1, 5, 2, 7, 3, 9, 6, 0, 4, 9, 1, 8][Math.floor(Math.abs(h) * 16) % 16];
/** One card: middle, half-width and half-height vectors. `lift` bends the far edge up. */
export function card(m: Mesher, x: number, y: number, z: number, U: THREE.Vector3, W: THREE.Vector3, cell: number, tint: THREE.Color = WHITE, sway: number | [number, number] = 0, n?: THREE.Vector3) {
  const [u0, v0] = cellUV(cell), N = n ?? tn.crossVectors(U, W).normalize(), [s0, s1] = typeof sway === 'number' ? [sway, sway] : sway;
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) m.vert(x + U.x * i + W.x * j, y + U.y * i + W.y * j, z + U.z * i + W.z * j, N.x, N.y, N.z, tint, j > 0 ? s1 : s0, u0 + (i * 0.5 + 0.5) * CU, v0 + (j * 0.5 + 0.5) * CV);
}
/** A letter lying on something: `t` tilts it, `ry` turns it. */
export function lying(m: Mesher, x: number, y: number, z: number, s: number, ry: number, tx: number, tz: number, cell: number, tint = WHITE) {
  const c = Math.cos(ry), q = Math.sin(ry); ta.set(c, tz, -q).multiplyScalar(0.36 * s); tb.set(-q, tx, -c).multiplyScalar(0.25 * s); card(m, x, y, z, ta, tb, cell, tint, 0, tn.set(-tz * 0.6, 1, tx * 0.6 + 0.25).normalize());
}
/** A letter standing up and leaning; the upper edge can stir. */
export function standing(m: Mesher, x: number, y: number, z: number, s: number, roll: number, back: number, cell: number, sway = 0, tint = WHITE) {
  const c = Math.cos(roll), q = Math.sin(roll); ta.set(c, q, 0).multiplyScalar(0.36 * s); tb.set(-q, c, -back).multiplyScalar(0.25 * s); card(m, x, y, z, ta, tb, cell, tint, [0, sway], tn.set(-q * 0.2, 0.3, 1).normalize());
}
/** A box with paper on every side we can see. */
export function paperBox(m: Mesher, M: THREE.Matrix4, w: number, h: number, d: number, cell: number, tint: THREE.Color, rep = 1) {
  const [u0, v0] = cellUV(cell), P = V(0, 0, 0), N = V(0, 0, 0), R = new THREE.Matrix3().getNormalMatrix(M), q = new THREE.Color();
  for (const [n, U, W, a, b, c, sh] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0], w, h, d, 1], [[0, 1, 0], [1, 0, 0], [0, 0, -1], w, d, h, 1.08], [[1, 0, 0], [0, 0, -1], [0, 1, 0], d, h, w, 0.92], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], d, h, w, 0.92], [[0, -1, 0], [1, 0, 0], [0, 0, 1], w, d, h, 0.5]] as [number[], number[], number[], number, number, number, number][]) {
    N.set(n[0], n[1], n[2]).applyMatrix3(R).normalize(); const cn = Math.max(1, Math.round(rep)), k = Math.min(1, 1);
    for (let gi = 0; gi < cn; gi++) for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const s = (gi + i) / cn - 0.5, t = j - 0.5; P.set(n[0] * c / 2 + U[0] * a * s + W[0] * b * t, n[1] * c / 2 + U[1] * a * s + W[1] * b * t, n[2] * c / 2 + U[2] * a * s + W[2] * b * t).applyMatrix4(M); q.copy(tint).multiplyScalar(sh * k * (0.86 + 0.16 * j)); m.vert(P.x, P.y, P.z, N.x, N.y, N.z, q, 0, u0 + i * CU, v0 + j * CV); }
  }
}

// ---------------------------------------------------------------- wood
/** One chamfered board. O is the middle of its face; U its long side, W its short side, U x W its outward normal. */
export function board(s: Soup, O: THREE.Vector3, U: THREE.Vector3, W: THREE.Vector3, hu: number, hw: number, bev: number, deep: number, c: THREE.Color, grain = 0, k = 0) {
  const N = V(0, 0, 0).crossVectors(U, W), P = (u: number, w: number, d: number) => [O.x + U.x * u + W.x * w - N.x * d, O.y + U.y * u + W.y * w - N.y * d, O.z + U.z * u + W.z * w - N.z * d];
  const quad = (a: number[], b: number[], e: number[], f: number[], nx: number, ny: number, nz: number, q: number) => { for (const v of [a, b, e, a, e, f]) s.vert(v[0], v[1], v[2], nx, ny, nz, c.r * q, c.g * q, c.b * q, k, grain); };
  const iu = hu - bev, iw = hw - bev, A = P(-iu, -iw, 0), B = P(iu, -iw, 0), D = P(iu, iw, 0), F = P(-iu, iw, 0), a = P(-hu, -hw, bev), b = P(hu, -hw, bev), d = P(hu, hw, bev), f = P(-hu, hw, bev), R = Math.SQRT1_2;
  quad(A, B, D, F, N.x, N.y, N.z, 1); const side = (p: number[], q: number[], e: number[], g: number[], X: THREE.Vector3, sg: number, sh: number) => quad(p, q, e, g, (N.x + X.x * sg) * R, (N.y + X.y * sg) * R, (N.z + X.z * sg) * R, sh);
  side(a, b, B, A, W, -1, 0.7); side(b, d, D, B, U, 1, 0.92); side(d, f, F, D, W, 1, 1.25); side(f, a, A, F, U, -1, 1.05);
  if (deep > bev) { const a2 = P(-hu, -hw, deep), b2 = P(hu, -hw, deep), d2 = P(hu, hw, deep), f2 = P(-hu, hw, deep), w = (p: number[], q: number[], e: number[], g: number[], X: THREE.Vector3, sg: number, sh: number) => quad(p, q, e, g, X.x * sg, X.y * sg, X.z * sg, sh); w(a2, b2, b, a, W, -1, 0.6); w(b2, d2, d, b, U, 1, 0.8); w(d2, f2, f, d, W, 1, 1.05); w(f2, a2, a, f, U, -1, 0.8); }
}
export const XX = V(1, 0, 0), YY = V(0, 1, 0), ZZ = V(0, 0, 1), NX = V(-1, 0, 0), NZ = V(0, 0, -1);
/** An upright box with worn edges, by its middle. */
export const slab = (s: Soup, x: number, y: number, z: number, w: number, h: number, d: number, c: THREE.Color, grain = GX, k = 0, bev = Math.min(0.045, w * 0.2, h * 0.2)) => board(s, V(x, y, z + d / 2), XX, YY, w / 2, h / 2, bev, d, c, grain, k);

/** Everything the rooms are put together from. */
export interface House { /** in front, casts shadows */ near: Bag; /** hanging things and flat fronts, which need cast no shadow */ air: Bag; /** cabinets behind, with some air before them */ mid: Bag; back: Bag; far: Bag; holes: Holes; deepHoles: Holes; backHoles: Holes; paper: Chunks; leaf: Chunks; glows: Glows; /** letters that may take wing: x, y, z of their perch */ perches: number[]; /** letters that travel: from, to, how many, size */ runs: { a: THREE.Vector3; b: THREE.Vector3; n: number; s: number; flat: boolean; v: number }[] }
export { Bag, Chunks, Glows, HAZE, Mesher, U, V, C, h1, noise, rng, type Soup };
