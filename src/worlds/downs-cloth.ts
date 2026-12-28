/** The cloth of The Snoring Downs: one material for quilts, blankets, felt and knitting, and a collector for everything sewn from it. */
import * as THREE from 'three';
import { C, HAZE, sceneMat, type ColFn, type SceneMatOpts } from '../scenery-kit';

/** How a piece of cloth is made. From `squares` to `hexes` they are quilts, each sewn after another pattern. */
export const K = { felt: 0, squares: 1, wheels: 2, cabin: 3, stars: 4, diamonds: 5, hexes: 6, blanket: 7, knit: 8, hem: 9, fluff: 10 };
export const HUE = {
  cream: C(0xfaf0da), linen: C(0xe9dcc8), butter: C(0xf7d98e), marigold: C(0xefab45), rust: C(0xd0573a), berry: C(0xb5304f), rose: C(0xe58a86), plum: C(0x5b2f5e), navy: C(0x2c3768), blue: C(0x4a6fb5), sky: C(0x9cc8dc), lilac: C(0x9a86c8),
  moss: C(0x3f8f63), leaf: C(0x86bd6c), pine: C(0x1f5a55), wood: C(0x8a5a48), woodDark: C(0x4d3040), woodLight: C(0xc58f63), brass: C(0xd6a04c),
};
/** Four baskets of scraps, seven colours each, from dark to light. */
const BASKETS = [
  [0x6a3366, 0xb8304f, 0xd2593a, 0xe58a86, 0xefab45, 0xf7d98e, 0xfaf0da], [0x2f3b72, 0x4a6fb5, 0x2f8c8c, 0x9a86c8, 0x8fc2dc, 0xc6e2cc, 0xf6efe2],
  [0x24594f, 0x4f9160, 0x3f9d92, 0xe5745a, 0xa9c86a, 0xf5dd92, 0xfaf0da], [0x2a2464, 0x4b3796, 0x3552ac, 0xcf6a9c, 0xf2b544, 0xfbe0a0, 0xfaf0da],
];
/** Colour of far air, and of the mist in the valley. The scenery moves both with the light. */
export const AIR = { value: new THREE.Color(0x7f7cc0) }, MIST = { value: new THREE.Color(0xa9a6d8) };

export const CLOTH_GLSL = /* glsl */ `
const vec3 SCRAP[28] = vec3[28](${BASKETS.flat().map(c => { const q = C(c); return `vec3(${q.r.toFixed(4)}, ${q.g.toFixed(4)}, ${q.b.toFixed(4)})`; }).join(', ')});
float qh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float qn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(qh(i), qh(i + vec2(1, 0)), f.x), mix(qh(i + vec2(0, 1)), qh(i + vec2(1, 1)), f.x), f.y); }
// One patch of a quilt: distance to the nearest seam, a number of its own, and -1 dark, 1 light or 0 any.
vec3 patchAt(vec2 p, int k, float S){
  if (k == 6) { vec2 r = vec2(1.0, 1.7320508), h = r * 0.5, g = p / S, a = mod(g, r) - h, b = mod(g - h, r) - h, c = dot(a, a) < dot(b, b) ? a : b; float id = qh(floor((g - c) * 2.0 + 0.5) + 0.5); c = abs(c); return vec3((0.5 - max(dot(c, h), c.x)) * S, id, 0.0); }
  float Z = k == 3 ? S * 2.2 : k == 4 ? S * 3.0 : k == 5 ? S * 1.6 : S; vec2 g = p / Z, i = floor(g), f = g - i - 0.5, a = abs(f); float m = max(a.x, a.y), n = min(a.x, a.y), e = 0.5 - m, id = qh(i + 0.5), tone = 0.0;
  if (k == 2) { float q = mod(i.x + i.y, 2.0) < 0.5 ? f.x - f.y : f.x + f.y; id = qh(i + (q > 0.0 ? 37.5 : 11.5)); tone = q > 0.0 ? 1.0 : -1.0; e = min(e, abs(q) * 0.7071); }
  else if (k == 3) { float r = floor(m * 7.0), w = fract(m * 7.0) / 7.0; bool sx = a.x > a.y; e = r < 0.5 ? 1.0 / 14.0 - m + 1.0 / 14.0 : min(min(w, 1.0 / 7.0 - w), 9.0); if (r > 0.5) { e = min(e, (m - n) * 0.7071); tone = (sx ? f.x : f.y) > 0.0 ? 1.0 : -1.0; id = qh(i * 9.0 + vec2(r * 2.0 + (sx ? 1.0 : 0.0), tone)); } else tone = 0.6; }
  else if (k == 4) { m *= 5.0; n *= 5.0; if (m > 2.0) { e = m - 2.0; tone = -0.7; } else if (m < 1.0) { float q = m + n - 1.0; e = min(1.0 - m, abs(q) * 0.7071); tone = q < 0.0 ? 0.6 : 0.8; id = qh(i + (q < 0.0 ? 3.5 : 5.5)); } else if (n > 1.0) { e = min(min(m - 1.0, n - 1.0), 2.0 - m); tone = -1.0; id = qh(i + 71.5); } else { float o = m - 1.0; e = min(min(o, 1.0 - o), abs(n - o) * 0.7071); if (n >= o) e = min(e, 1.0 - n); tone = n < o ? -1.0 : 0.8; id = qh(i + (n < o ? 71.5 : 5.5)); } e *= 0.2; if (tone < 0.0) id = 0.11 + (tone > -0.8 ? 0.0 : 0.06); }
  else if (k == 5) { float q = a.x + a.y - 0.5; e = min(e, abs(q) * 0.7071); if (q > 0.0) { id = qh(i + floor(f + 0.5) + 0.5 + 91.0); tone = -1.0; } else tone = 1.0; }
  return vec3(e * Z, id, tone); }
float puffOf(float d, vec2 p, float full){ return (0.075 + 0.045 * full) * (1.0 - exp(-d * 7.0)) + 0.018 * qn(p * 12.0) * exp(-d * 6.0); }
float band(float x, float w, float f){ return smoothstep(w + f, w - f, abs(x)) * min(1.0, w * 1.6 / f); }
/** Printed cotton, faded out before it can shimmer. q: units; h: a number of its own; c: ground colour; px: units in one pixel. */
vec3 printed(vec2 q, float h, vec3 c, float px){
  float l = dot(c, vec3(0.3, 0.59, 0.11)); vec3 ink = l > 0.42 ? mix(c * c, SCRAP[int(fract(h * 31.7) * 4.99)], 0.6) : mix(c, vec3(0.95, 0.86, 0.70), 0.62); float a = 0.0, see = smoothstep(0.075, 0.03, px); if (see <= 0.0) return c;
  float k = fract(h * 7.31) * 8.0; int t = int(k);
  if (t == 1) { vec2 g = q / 0.21; g.x += 0.5 * step(1.0, mod(g.y, 2.0)); a = smoothstep(0.27, 0.21, length(fract(g) - 0.5)); }
  else if (t == 2) { a = smoothstep(0.30, 0.24, abs(fract((h > 0.5 ? q.x : q.y) / 0.23) - 0.5)) * 0.85; }
  else if (t == 3) { vec2 g = step(0.5, fract(q / 0.26)); a = (g.x + g.y) * 0.38; }
  else if (t == 4) { vec2 g = q / 0.40; g.x += 0.5 * step(1.0, mod(g.y, 2.0)); vec2 f = fract(g) - 0.5; float r = length(f), w = atan(f.y, f.x); a = smoothstep(0.03, -0.03, r - 0.20 - 0.09 * cos(w * 5.0)) - 1.6 * smoothstep(0.10, 0.06, r); }
  else if (t == 5) { vec2 g = q / 0.30; g.x += 0.5 * step(1.0, mod(g.y, 2.0)); vec2 f = abs(fract(g) - 0.5); a = smoothstep(0.06, 0.03, min(f.x, f.y)) * step(max(f.x, f.y), 0.2); }
  return clamp(mix(c, ink, a * see * 0.8), 0.0, 1.0); }`;

const VERT_HEAD = /* glsl */ `attribute vec2 aQ; attribute vec4 aK; attribute vec3 aB; varying vec2 vQ; flat varying vec4 vK;
float breathe(vec3 b, float t){ return b.x * (0.5 - 0.5 * cos(t * 6.2832 / 9.0 + b.y)); }`;
/** Everything in the valley stands in the same air: paler with distance, sunk in mist below the road. */
export function air<T extends THREE.MeshStandardMaterial>(m: T, o: { rides?: boolean } = {}): T {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey() + 'air' + (o.rides ? 1 : 0);
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uAir = AIR; sh.uniforms.uMist = MIST; sh.uniforms.uFar = HAZE;
    if (o.rides) sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aB; float breathe(vec3 b, float t){ return b.x * (0.5 - 0.5 * cos(t * 6.2832 / 9.0 + b.y)); }`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += breathe(aB, uTime);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAir, uMist, uFar;')
      .replace('gLife = lifeAt(vWP.xy);', 'gLife = max(lifeAt(vWP.xy), 0.5 * smoothstep(-7.0, -15.0, vWP.z));')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      { float back = smoothstep(-5.6, -9.0, vWP.z), far = 0.36 * back + 0.48 * smoothstep(-9.0, -88.0, vWP.z); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11))), 0.20 * back * (1.0 - 0.6 * gLife)) * (1.0 - 0.22 * back * (1.0 - uDawn)); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uAir, uFar * 0.72, smoothstep(-16.0, -75.0, vWP.z)), far);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uMist, (0.92 * smoothstep(-3.0, -8.4, vWP.y)) * mix(1.0, 0.8, step(vWP.z, -6.0))); }`);
  };
  m.customProgramCacheKey = () => key; return m;
}
export const airy = (p: THREE.MeshStandardMaterialParameters, o: SceneMatOpts = {}, rides = false) => air(sceneMat(p, o), { rides });

/** Colour, seams, stitches and padding, written into any enlivened standard material. `hill`: it breathes and its seams can glow. */
export function sewn(m: THREE.MeshStandardMaterial, hill = false) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey() + 'sewn' + hill;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    if (!hill) sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERT_HEAD} attribute float aSway;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvQ = aQ; vK = aK; transformed.y += breathe(aB, uTime);
      { float ph = position.x * 0.6 + position.z * 0.5; transformed += aSway * vec3(0.35 * sin(uTime * 1.3 + ph), 0.12 * sin(uTime * 1.9 + ph * 1.7), sin(uTime * 1.2 + ph) + 0.45 * sin(uTime * 2.6 + ph * 2.3 + position.y * 1.4)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vQ; flat varying vec4 vK; vec3 gSeam; float gPx; ${hill ? 'uniform vec4 uGlow; uniform vec3 uPoke; varying float vUp;' : ''}\n${CLOTH_GLSL}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
      { int k = int(vK.x + 0.5); float S = vK.z; vec2 q = vQ; gPx = length(fwidth(q)) * 0.7; gSeam = vec3(9.0, 0.0, 0.0); vec3 tint = diffuseColor.rgb;
        if (k >= 1 && k <= 6) {
          vec3 P = patchAt(q, k, S); gSeam = P; float h = fract(P.y * 5.17 + vK.w * 0.37), at = P.z < -0.5 ? h * 3.0 : P.z > 0.9 ? 3.0 + h * 4.0 : P.z > 0.7 ? 5.0 + h * 2.0 : P.z > 0.0 ? 4.0 : h * 7.0; int b = int(vK.y + 0.5) * 7;
          vec3 c = SCRAP[b + int(min(at, 6.0))]; c *= 0.90 + 0.2 * fract(h * 91.0); c = printed(q + h * 3.0, fract(h * 3.3 + P.y), c, gPx);
          c *= 0.93 + 0.10 * qn(q * vec2(40.0, 9.0)) * step(gPx, 0.03);
          float edge = smoothstep(0.0, 0.055 + gPx, P.x); c *= mix(0.42, 1.0, edge);
          ${hill
    // The back swells up into evening shade behind him, so that he and the edge he walks on stay the brightest things.
    ? 'float ember = smoothstep(vUp - 0.10, vUp + 0.16, uGlow.x * 1.3) * min(1.0, uGlow.y); c *= mix(vec3(0.90, 0.88, 0.89), vec3(0.60, 0.53, 0.74), smoothstep(-0.25, -3.0, vWP.z)) * (1.0 - 0.34 * ember);'
    // Far quilts keep their colours and lose their contrast: what is near and what is far can be told at a glance.
    : 'c *= mix(1.0, pow(0.24 / max(0.04, dot(c, vec3(0.3, 0.59, 0.11))), 0.62), smoothstep(-6.5, -10.5, vWP.z));'}
          diffuseColor.rgb = c * tint;
        } else if (k == 7) { float w = fract(q.y), a = 0.0, f = min(0.2, fwidth(q.y)); a = band(w - 0.26, 0.035, f) + band(w - 0.40, 0.014, f) + band(w - 0.74, 0.035, f) + band(w - 0.60, 0.014, f); int b = int(vK.y + 0.5) * 7; diffuseColor.rgb = mix(tint, SCRAP[b + int(vK.w * 6.99)], min(1.0, a) * 0.72 * smoothstep(0.2, 0.05, gPx)); diffuseColor.rgb *= 0.86 + 0.22 * qn(q * vec2(26.0, 60.0)) * step(gPx, 0.05) + 0.03; }
        else if (k == 8) { vec2 g = q / vec2(0.20, 0.17) ; float x = fract(g.x) - 0.5, y = fract(g.y + abs(x) * 1.5), v = smoothstep(0.02, 0.25, y) * smoothstep(1.0, 0.72, y) * smoothstep(0.0, 0.10, abs(x)) * smoothstep(0.5, 0.40, abs(x)); diffuseColor.rgb = tint * mix(1.0, 0.62 + 0.5 * v, smoothstep(0.08, 0.02, gPx)); }
        else if (k == 10) { float a = qn(q * 7.0) * 0.6 + qn(q * 19.0 + 4.0) * 0.4; diffuseColor.rgb = tint * (0.80 + 0.34 * a); }
        else { diffuseColor.rgb = tint * (0.86 + 0.24 * qn(q * 5.0) * 0.6 + 0.12 * qn(q * vec2(23.0, 31.0)) * step(gPx, 0.05));
          if (k == 9) { float x = abs(fract(q.x / 0.34) - 0.5) * 0.34, a = step(x, 0.022) * step(0.02, q.y) * step(q.y, 0.21) + step(abs(q.y - 0.21), 0.02); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94, 0.84, 0.66), min(1.0, a) * 0.85 * smoothstep(0.09, 0.03, gPx)); } }
      }`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
      { int k = int(vK.x + 0.5); float full = ${hill ? 'uGlow.z' : '0.4'};
        if (k >= 1 && k <= 6 && gPx < 0.4) { float S = vK.z, e = max(0.012, gPx * 0.8), d0 = gSeam.x, h0 = puffOf(d0, vQ, full); vec2 ex = vec2(e, 0.0), ey = vec2(0.0, e), dg = vec2(patchAt(vQ + ex, k, S).x, patchAt(vQ + ey, k, S).x); vec2 g = vec2(puffOf(dg.x, vQ + ex, full) - h0, puffOf(dg.y, vQ + ey, full) - h0) / e * smoothstep(0.4, 0.08, gPx); dg = floor((dg - d0) / e * 4.0 + 0.5);
          ${hill ? 'g += (1.0 - full) * 0.62 * vec2(qn(vQ * vec2(2.6, 0.9) + 3.0) - 0.5, 0.5 * (qn(vQ * vec2(1.1, 2.2)) - 0.5)) * smoothstep(0.0, 1.2, vQ.y);' : ''}
          vec2 along = vec2(-dg.y, dg.x); float al = dot(vQ, along) / max(0.5, length(along)), sc = clamp(S * 0.9, 0.45, 1.0), th = smoothstep(0.013 * sc + gPx * 0.6, 0.006 * sc, abs(gSeam.x - 0.10 * sc)) * smoothstep(0.32, 0.26, abs(fract(al / (0.22 * sc)) - 0.5)) * smoothstep(0.045, 0.02, gPx);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.36, 0.42, 0.72), vec3(0.98, 0.90, 0.74), gLife), th * 0.9); gSeam.z = th;
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec2 hd = vec2(dot(g, dFdx(vQ)), dot(g, dFdy(vQ)));
          normal = normalize(abs(det) * normal - sign(det) * (hd.x * r1 + hd.y * r2)); } }`);
    // Lamps never burn white holes into pale patches.
    if (hill) sh.fragmentShader = sh.fragmentShader.replace('vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;', '$& { float m = max(totalDiffuse.r, max(totalDiffuse.g, totalDiffuse.b)); if (m > 0.62) totalDiffuse *= (0.62 + 0.30 * (1.0 - exp(-(m - 0.62) * 1.6))) / m; }');
    if (hill) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
      { float lit = smoothstep(vUp - 0.10, vUp + 0.16, uGlow.x * 1.3), d = max(0.0, gSeam.x), core = smoothstep(0.055 + gPx, 0.0, d), soft = exp(-d * 9.0);
        float ring = length(vQ - vec2(uPoke.x, -0.7)), wave = uPoke.z * exp(-pow((ring - uPoke.y * 7.0) * 1.6, 2.0)) * exp(-uPoke.y * 2.2);
        float g = (lit * uGlow.y + wave) * (int(vK.x + 0.5) == 3 ? 0.6 : 1.0); totalEmissiveRadiance += vec3(1.0, 0.40, 0.09) * g * (core * 0.66 + soft * 0.24 + gSeam.z * 0.26); }`);
  };
  m.customProgramCacheKey = () => key; return m;
}

export interface Style { k: number; pal?: number; s?: number; seed?: number }
type Fill = THREE.Color | ColFn;
type At = (u: number, v: number, p: THREE.Vector3) => void;
const A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), P0 = new THREE.Vector3(), Q = new THREE.Color();
/** Collects cloth, indexed. `lift` is how far, and when, the land under it breathes: [height, phase]. */
export class Cloth {
  p: number[] = []; n: number[] = []; c: number[] = []; q: number[] = []; k: number[] = []; b: number[] = []; s: number[] = []; ix: number[] = []; lift: [number, number] = [0, 0];
  vert(p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color, u: number, v: number, st: Style, sway = 0) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b); this.q.push(u, v); this.k.push(st.k, st.pal ?? 0, st.s ?? 1, st.seed ?? 0); this.b.push(this.lift[0], this.lift[1], 0); this.s.push(sway); return this.p.length / 3 - 1; }
  /** A sheet of nu by nv cells; `at` gives each place, `uv` the place on the cloth in units. */
  sheet(nu: number, nv: number, at: At, uv: (u: number, v: number, p: THREE.Vector3) => [number, number], c: Fill, st: Style, o: { sway?: (u: number, v: number) => number; round?: boolean } = {}) {
    const W = nu + 1, pts: THREE.Vector3[] = [], base = this.p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = new THREE.Vector3(); at(i / nu, j / nv, p); pts.push(p); }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const g = (a: number, b: number) => pts[Math.min(nv, Math.max(0, b)) * W + (o.round ? (a + nu) % nu : Math.min(nu, Math.max(0, a)))];
      A.subVectors(g(i + 1, j), g(i - 1, j)); B.subVectors(g(i, j + 1), g(i, j - 1)); N.crossVectors(A, B); if (N.lengthSq() < 1e-12) N.set(0, 1, 0); N.normalize(); const p = pts[j * W + i]; if (typeof c === 'function') c(p.x, p.y, p.z, Q); else Q.copy(c); const [u, v] = uv(i / nu, j / nv, p); this.vert(p, N, Q, u, v, st, o.sway?.(i / nu, j / nv) ?? 0); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * W + i, d = a + W; this.ix.push(a, a + 1, d, a + 1, d + 1, d); }
  }
  /** Any solid geometry, as felt or knitting. */
  add(g: THREE.BufferGeometry, c: Fill, m?: THREE.Matrix4, st: Style = { k: 0 }, sway = 0) {
    if (m) g.applyMatrix4(m); const P = g.attributes.position, G = g.attributes.normal, base = this.p.length / 3;
    for (let i = 0; i < P.count; i++) { P0.fromBufferAttribute(P, i); N.fromBufferAttribute(G, i); if (typeof c === 'function') c(P0.x, P0.y, P0.z, Q); else Q.copy(c); this.vert(P0, N, Q, P0.x + P0.z * 0.7, P0.y, st, sway); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.ix.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.ix.push(base + i); g.dispose();
  }
  build() { const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aQ', this.q, 2); f('aK', this.k, 4); f('aB', this.b, 3); f('aSway', this.s, 1); g.setIndex(this.ix); return g; }
}
export class Cloths {
  m = new Map<number, Cloth>();
  constructor(public size = 40) {}
  at(x: number) { const k = Math.floor(x / this.size); let v = this.m.get(k); if (!v) this.m.set(k, (v = new Cloth())); return v; }
  build(mat: THREE.Material, into: THREE.Object3D, cast = true, receive = true) { for (const v of this.m.values()) { if (!v.p.length) continue; const o = new THREE.Mesh(v.build(), mat); o.castShadow = cast; o.receiveShadow = receive; o.matrixAutoUpdate = false; into.add(o); } }
}
export const clothMat = () => sewn(airy({ side: THREE.DoubleSide, roughness: 0.92 }, { rim: 0.22 }));
export const mix3 = (a: THREE.Color, b: THREE.Color, t: number) => C(a).lerp(b, t);
export const wave = (t: number, phase: number) => 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 9 + phase);
