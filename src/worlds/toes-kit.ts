/** What the garden is made of: clipped leaves, raked gravel, dressed stone, mown lawn, white paint. One material knows them all: two flat tones and a hard edge by day, garnet and pale roses by night. */
import * as THREE from 'three';
import { U, enliven } from '../art';
import { Heap, TAU, clamp, type Dab, type P3 } from './reef-kit';
import { HORIZON, NOISE } from './noon-kit';

export { C, Heap, Reef, TAU, clamp, lerp, seat, smooth, type Dab, type P3 } from './reef-kit';
/** Patterns, kept in `Dab.grain`. */
export const K = { leaf: 0, gravel: 1, stone: 2, lawn: 3, paint: 4, wall: 5 };
const c = (h: number) => new THREE.Color(h);
export const HUE = { white: c(0xfffdf8), sage: c(0x6fa564), pale: c(0xa3cc7e), deep: c(0x4f8a5c), stone: c(0xf0b48c), lawn: c(0xaed65e), cobalt: c(0x3346b8), rose: c(0xe2486b), worn: c(0x5f7288), garnet: c(0x3b0f1e), cream: c(0xfff0dc) };

/** In the sunken garden the noon hardly arrives. Shared by everything that is drawn down there. */
export const DIM = /* glsl */ `float dimAt(vec3 w){ return smoothstep(-0.5, -3.2, w.y) * smoothstep(167.6, 171.6, w.x) * smoothstep(188.4, 184.4, w.x) * smoothstep(1.6, 0.4, w.z); }`;
/** Petals of a rose seen from the front, `q` from its middle, `open` 0..1. Returns how bright, and which ring. */
export const ROSE = /* glsl */ `vec2 rose(vec2 q, float r, float open, float turn){ float d = length(q) / max(0.001, r * (0.25 + 0.75 * open)), a = atan(q.y, q.x) + turn; float p = 1.0 + 0.13 * cos(a * 5.0), in1 = 0.60 + 0.08 * cos(a * 5.0 + 3.1), in2 = 0.28 + 0.03 * cos(a * 4.0);
  float body = smoothstep(p, p - 0.14, d), lip = 0.62 + 0.38 * smoothstep(in1, in1 + 0.30, d); lip = d < in1 ? 0.60 + 0.40 * smoothstep(in2, in1, d) : lip; lip = d < in2 ? 0.85 : lip; return vec2(body * open, lip); }`;
export interface ClipOpts { /** air between us and it, 0..1, by depth from z -6 to -70 */ air?: number; side?: THREE.Side; /** moves its vertices: GLSL run on `transformed` */ place?: string; head?: string; key?: string; /** how large its roses are */ rose?: number }
export function clipMat(o: ClipOpts = {}) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, shadowSide: THREE.DoubleSide, side: o.side ?? THREE.FrontSide }), { rim: 0 }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uHor = HORIZON;
    sh.vertexShader = sh.vertexShader.replace('uniform vec3 uHero;', `uniform vec3 uHero;\nattribute vec3 aLit; varying vec4 vLit; varying vec3 vRaw, vUp; ${o.head ?? ''}`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvUp = objectNormal;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n{ float g = floor(aLit.z / 16.0), s = aLit.z - g * 16.0; vLit = vec4(aLit.xy, s, g); vRaw = transformed; ${o.place ?? ''} if (s > 0.0) { float a = position.x * 0.5 + position.z * 0.7; transformed += s * vec3(sin(uTime * 1.1 + a) + 0.4 * sin(uTime * 2.7 + a * 2.0), 0.0, 0.5 * cos(uTime * 0.9 + a)); } }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying vec4 vLit; varying vec3 vRaw, vUp; uniform float uTime; uniform vec3 uHor, uHero; vec3 gPaint, gGlow, gShade; float gHigh, gInk, gNiche = 0.0, vLitN = 0.0;
#define SUNKEN (step(167.2, vWP.x) * step(vWP.x, 188.8))
 ${NOISE} ${ROSE} ${DIM}
      // One leaf of clipped box: how high it stands, and which one it is.
      vec2 leafy(vec2 p){ vec2 i = floor(p), f = fract(p); float best = 9.0, id = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); float h = h21(i + g), k = h21(i + g + 5.7), a = h * 6.2832; vec2 d = g + vec2(0.2 + 0.6 * h, 0.2 + 0.6 * k) - f; d = vec2(d.x * cos(a) - d.y * sin(a), (d.x * sin(a) + d.y * cos(a)) * 1.45); float q = dot(d, d) * (0.8 + 0.5 * k); if (q < best) { best = q; id = h; } } return vec2(1.0 - sqrt(best), id); }`)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `float kind = floor(vLit.w + 0.5); vec3 an = abs(vUp); vec2 p2 = an.y > max(an.x, an.z) ? vRaw.xz : an.z > an.x ? vRaw.xy : vRaw.zy + 3.7; float fw = length(fwidth(p2)), deep = clamp(-gEdge * 0.24, 0.0, 1.0);
        gPaint = vColor.rgb; gInk = vLit.y; gHigh = 0.0; gGlow = vec3(0.0); float tone = 1.0; vec3 night = vec3(0.060, 0.012, 0.026);
        if (kind < 0.5) { // leaves
          float near = 1.0 - smoothstep(0.045, 0.13, fw), mid = 1.0 - smoothstep(0.10, 0.34, fw); vec2 a = near > 0.01 ? leafy(p2 * 6.6) : vec2(0.6, 0.5); float big = vn(p2 * 0.55 + 2.0), tuft = vn(p2 * 2.6 + 4.0);
          tone = 1.0 + near * ((a.y - 0.5) * 0.17 + (a.x - 0.62) * 0.20) + mid * (tuft - 0.5) * 0.13 + (big - 0.5) * 0.12; gHigh = near * a.x * 0.009 + mid * tuft * 0.035; gInk = clamp(gInk + near * smoothstep(0.36, 0.14, a.x) * 0.45, 0.0, 1.0);
          night = mix(vec3(0.046, 0.007, 0.018), vec3(0.150, 0.020, 0.046), near * a.y * 0.7 + 0.3 * big) * (0.55 + 0.9 * tone * tone);
          if (gLife > 0.01 && vLit.x > 0.01) { for (int k = 0; k < 2; k++) { float s = (k == 0 ? 1.55 : 2.9) / ${(o.rose ?? 1).toFixed(2)}; vec2 g = p2 * s + float(k) * 7.7, i = floor(g); float h = h21(i + 0.7), h2 = h21(i + 8.3); if (h < (k == 0 ? 0.62 : 0.45) * vLit.x) { vec2 q = fract(g) - 0.5 - 0.42 * (vec2(h21(i + 3.0), h2) - 0.5); float open = smoothstep(0.08 + 0.55 * h2, 0.40 + 0.55 * h2, deep * 1.35) * (0.94 + 0.06 * sin(uTime * (0.7 + h) + h * 60.0)); vec2 f = rose(q, 0.23 + 0.10 * h2, open, h * 9.0 + 0.15 * sin(uTime * 0.6 + h * 30.0)); f.x *= smoothstep(0.30, 0.06, fw * s * 0.5);
              vec3 hue = mix(vec3(1.0, 0.70, 0.62), mix(vec3(1.0, 0.18, 0.34), vec3(1.0, 0.86, 0.74), step(0.62, h2)), step(0.33, h2)); gGlow = mix(gGlow, hue * f.y * f.y * (0.85 + 0.4 * h2), f.x); night *= 1.0 - f.x; night += hue * 0.10 * open * smoothstep(0.65, 0.1, length(q)) * vLit.x; } } } }
        else if (kind < 1.5) { // raked gravel
          float swirl = vRaw.z + 0.10 * sin(vRaw.x * 0.55) + 0.05 * sin(vRaw.x * 1.31 + 2.0), w = fwidth(swirl) * 17.0, rake = smoothstep(0.35, 1.0, 0.5 + 0.5 * sin(swirl * 34.0)) * (1.0 - smoothstep(0.35, 1.4, w * 2.0)), near = 1.0 - smoothstep(0.03, 0.10, fw); vec2 a = near > 0.01 ? leafy(p2 * vec2(13.0, 13.0)) : vec2(0.6, 0.5);
          tone = 1.0 - 0.10 * rake + near * (a.y - 0.5) * 0.12 + 0.05 * (fbm(p2 * 0.4) - 0.5); gHigh = near * a.x * 0.010 - rake * 0.02; gInk = max(gInk, rake * 0.13 + near * 0.18 * smoothstep(0.35, 0.1, a.x)); night = vec3(0.085, 0.030, 0.062) * (0.7 + 0.5 * tone) + vec3(0.09, 0.022, 0.040) * rake;
          gGlow = vec3(1.0, 0.62, 0.66) * step(0.965, a.y) * near * (0.35 + 0.35 * sin(uTime * 1.6 + a.y * 900.0)) * 0.8; }
        else if (kind < 2.5 || kind > 4.5) { // dressed stone, in courses
          float row = floor(vRaw.y / 0.62), al = (an.z > an.x ? vRaw.x : vRaw.z) / 1.7 + 0.5 * mod(row, 2.0), jx = abs(fract(al) - 0.5) * 1.7, jy = abs(fract(vRaw.y / 0.62) - 0.5) * 0.62, f1 = max(fwidth(al * 1.7), fwidth(vRaw.y)), j = max(smoothstep(0.822 - f1, 0.838 + f1 * 0.3, jx), smoothstep(0.283 - f1, 0.298 + f1 * 0.3, jy)) * (1.0 - smoothstep(0.03, 0.16, f1)) * step(4.5, kind) * (1.0 - step(0.6, an.y));
          float n = vn(p2 * 2.3 + 7.0), h = h21(vec2(floor(al), row)); tone = 0.98 + 0.06 * (n - 0.5) + (kind > 4.5 ? 0.05 * (h - 0.5) : 0.0); gInk = max(gInk, j * 0.42); gHigh = -j * 0.012;
          if (kind > 4.5 && an.z > 0.5) { // a row of niches: the sun reaches only their lower right side
            float cx = (floor(vRaw.x / 6.4) + 0.5) * 6.4, top = 0.0; vec2 q = vec2(vRaw.x - cx, vRaw.y + 3.35); float arch = q.y > 0.0 ? length(q) - 1.12 : max(abs(q.x) - 1.12, -q.y - 2.1), e = max(fw, 0.012), in1 = smoothstep(e, -e, arch), ring = smoothstep(0.24 + e, 0.24 - e, q.y > 0.0 ? arch : abs(q.x) - 1.12) * (1.0 - in1) * step(-2.25, q.y); vec2 s2 = q - vec2(0.62, -0.62); float sunny = smoothstep(e * 2.0, -e * 2.0, s2.y > 0.0 ? length(s2) - 1.12 : abs(s2.x) - 1.12) * in1, bow = q.x / 1.12;
            if (vRaw.y < -0.8 && SUNKEN < 0.5) { gInk = mix(gInk, 0.0, max(in1, ring)); gInk = max(gInk, ring * 0.12 + (smoothstep(e * 1.6, 0.0, abs(arch)) + smoothstep(e * 1.6, 0.0, abs(arch - 0.24)) * step(-2.25, q.y)) * 0.42); gNiche = in1 * (1.0 - sunny) * (0.86 + 0.14 * bow); tone *= 1.0 - 0.12 * in1 * (1.0 - bow) ; vLitN = in1; } }
          night = vec3(0.075, 0.030, 0.070) * (0.8 + 0.5 * n + 0.3 * h); gGlow = vec3(0.95, 0.30, 0.42) * vLit.x * (0.5 + 0.5 * n); }
        else if (kind < 3.5) { // mown in stripes
          float s = vRaw.x * 0.36 + vRaw.z * 0.36, w = fwidth(s), band = smoothstep(-w, w, sin(s * 3.14159)) , near = 1.0 - smoothstep(0.05, 0.22, fw), g = vn(p2 * vec2(9.0, 15.0)); tone = mix(0.93, 1.06, band) + near * (g - 0.5) * 0.14 + 0.05 * (vn(p2 * 0.2) - 0.5); night = mix(vec3(0.050, 0.012, 0.034), vec3(0.082, 0.018, 0.044), band) * (0.75 + 0.5 * g);
          vec2 q0 = p2 * 1.15, i = floor(q0); float h = h21(i + 2.1), h2 = h21(i + 6.1); if (h < 0.5) { vec2 q = fract(q0) - 0.5 - 0.5 * (vec2(h21(i + 3.0), h2) - 0.5); q.y *= 0.75; float open = smoothstep(0.2 + 0.4 * h2, 0.5 + 0.4 * h2, deep * 1.3); vec2 f = rose(q, 0.13 + 0.05 * h2, open, h * 9.0); f.x *= smoothstep(0.42, 0.10, fw); gGlow = mix(vec3(1.0, 0.80, 0.74), vec3(1.0, 0.34, 0.46), step(0.7, h2)) * f.x * f.y * 0.8; } }
        else { float n = vn(vRaw.xy * 6.0 + vRaw.z * 5.0); tone = 0.98 + 0.04 * n; night = vColor.rgb * vec3(0.16, 0.050, 0.085); gGlow = vColor.rgb * vLit.x; }
        { float dm = dimAt(vWP); vec3 day = gPaint * tone; gShade = mix(day * vec3(0.47, 0.57, 0.93), vec3(0.135, 0.185, 0.56), 0.36); day = mix(day, day * vec3(0.36, 0.46, 0.86), gInk); gShade = mix(gShade, gShade * vec3(0.52, 0.56, 0.84), gInk); day = mix(day, day * vec3(0.30, 0.42, 0.62) + vec3(0.0, 0.012, 0.035), dm); gShade = mix(gShade, gShade * vec3(0.38, 0.46, 0.62), dm); night *= 1.0 - 0.6 * gInk; day = mix(day, gShade * 1.02, gNiche); night *= 1.0 - 0.55 * vLitN; diffuseColor.rgb = mix(day, night, gLife); }
        #include <roughnessmap_fragment>`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, normal), b = cross(normal, sx); float det = dot(sx, a); vec3 g = sign(det) * (dFdx(gHigh) * a + dFdy(gHigh) * b); normal = normalize(abs(det) * normal - g); }`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { totalEmissiveRadiance += gGlow * gLife * 1.05 + vec3(0.30, 0.055, 0.105) * gLife * 0.22 * max(0.0, normal.y) * (kind < 0.5 ? 1.0 : 0.6);
          // His lantern warms what he stands beside in the dark.
          vec3 L = uHero + vec3(0.0, 0.7, 0.5) - vWP; float q = dot(L, L); totalEmissiveRadiance += (0.25 + gPaint * 0.75) * vec3(1.0, 0.44, 0.18) * 0.42 * gLife * (0.25 + 0.75 * max(0.0, dot(normal, mat3(viewMatrix) * (L / sqrt(q + 0.01))))) / (1.0 + q * 0.45); }`)
      // Two tones by day. What the sun does not reach is cobalt, up to a hard edge.
      .replace('#include <opaque_fragment>', /* glsl */ `{ const vec3 W = vec3(0.3, 0.59, 0.11); float sun = dot(reflectedLight.directDiffuse, W) / max(0.02, dot(diffuseColor.rgb, W)), lit = smoothstep(0.16, 0.30, sun), full = smoothstep(0.30, 1.05, sun);
          vec3 day = mix(gShade * (0.94 + 0.16 * normal.y), diffuseColor.rgb * mix(vec3(0.84, 0.875, 0.96), vec3(1.10, 1.075, 1.03), full), lit) + rimGlow(gEdge) * 0.7; outgoingLight = mix(day * 1.10, outgoingLight * 1.02, gLife); }
        #include <opaque_fragment>`)
      .replace('float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);', /* glsl */ `float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
        { float air = ${(o.air ?? 0).toFixed(2)} * smoothstep(-5.0, -64.0, vWP.z); fogFactor = max(fogFactor, air); }`)
      .replace('mix(fogColor, uInk, gLife)', 'mix(fogColor, vec3(0.050, 0.013, 0.050), gLife)');
  };
  const key = 'toes' + JSON.stringify([o.air, o.side, o.key, o.rose]); m.customProgramCacheKey = () => key; return m;
}

// ---------------------------------------------------------------- shapes
export interface Pen { c?: THREE.Color; k?: number; glow?: number; ink?: number | ((p: THREE.Vector3) => number); sway?: number }
export const pen = (o: Pen = {}) => (_u: number, _v: number, p: THREE.Vector3, d: Dab) => { d.c.copy(o.c ?? HUE.sage); d.grain = o.k ?? K.leaf; d.glow = o.glow ?? (d.grain ? 0 : 1); d.tip = typeof o.ink === 'function' ? o.ink(p) : o.ink ?? 0; d.sway = o.sway ?? 0; };
/** A box with its edges cut round, from corner to corner. `cut`: which faces are left out, of l r b t f k (left right bottom top front back). `n`: length of one cell. */
export function box(h: Heap, a: P3, b: P3, o: Pen = {}, r = 0.12, cut = 'bk', n = 2, bend?: (p: THREE.Vector3) => void) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b, d = pen(o), rr = Math.min(r, (x1 - x0) / 2.01, (y1 - y0) / 2.01, (z1 - z0) / 2.01);
  const face = (nu: number, nv: number, at: (u: number, v: number, p: THREE.Vector3) => void) => h.sheet(nu, nv, (u, v, p) => { at(u, v, p); bend?.(p); }, d), N = (l: number) => Math.max(1, Math.ceil(l / n));
  if (!cut.includes('f')) face(N(x1 - x0), N(y1 - y0), (u, v, p) => p.set(x0 + rr + u * (x1 - x0 - 2 * rr), y0 + (cut.includes('b') ? 0 : rr) + v * (y1 - y0 - rr - (cut.includes('b') ? 0 : rr)), z1));
  if (!cut.includes('k')) face(N(x1 - x0), N(y1 - y0), (u, v, p) => p.set(x1 - rr - u * (x1 - x0 - 2 * rr), y0 + v * (y1 - y0 - rr), z0));
  if (!cut.includes('t')) face(N(x1 - x0), N(z1 - z0), (u, v, p) => p.set(x0 + rr + u * (x1 - x0 - 2 * rr), y1, z1 - rr - v * (z1 - z0 - 2 * rr)));
  if (!cut.includes('b')) face(N(x1 - x0), 1, (u, v, p) => p.set(x0 + rr + u * (x1 - x0 - 2 * rr), y0, z0 + rr + v * (z1 - z0 - 2 * rr)));
  if (!cut.includes('r')) face(N(z1 - z0), N(y1 - y0), (u, v, p) => p.set(x1, y0 + v * (y1 - y0 - rr), z1 - rr - u * (z1 - z0 - 2 * rr)));
  if (!cut.includes('l')) face(N(z1 - z0), N(y1 - y0), (u, v, p) => p.set(x0, y0 + v * (y1 - y0 - rr), z0 + rr + u * (z1 - z0 - 2 * rr)));
  // Edges: a quarter round between two faces.
  const q = (t: number) => t * Math.PI / 2, s = Math.sin, k = Math.cos, e = 2;
  if (!cut.includes('t')) { if (!cut.includes('f')) face(N(x1 - x0), e, (u, v, p) => p.set(x0 + rr + u * (x1 - x0 - 2 * rr), y1 - rr + rr * s(q(v)), z1 - rr + rr * k(q(v)))); if (!cut.includes('r')) face(N(z1 - z0), e, (u, v, p) => p.set(x1 - rr + rr * k(q(v)), y1 - rr + rr * s(q(v)), z1 - rr - u * (z1 - z0 - 2 * rr))); if (!cut.includes('l')) face(N(z1 - z0), e, (u, v, p) => p.set(x0 + rr - rr * k(q(v)), y1 - rr + rr * s(q(v)), z0 + rr + u * (z1 - z0 - 2 * rr)));
    if (!cut.includes('f')) for (const [x, w] of [[x0 + rr, -1], [x1 - rr, 1]]) face(e, e, (u, v, p) => { const g = w > 0 ? q(u) : q(1 - u); p.set(x + w * rr * s(g) * k(q(v)), y1 - rr + rr * s(q(v)), z1 - rr + rr * k(g) * k(q(v))); }); }
  if (!cut.includes('f')) for (const [x, w] of [[x0 + rr, -1], [x1 - rr, 1]]) if (!cut.includes(w < 0 ? 'l' : 'r')) face(e, N(y1 - y0), (u, v, p) => { const g = w > 0 ? q(u) : q(1 - u); p.set(x + w * rr * s(g), y0 + v * (y1 - y0 - rr), z1 - rr + rr * k(g)); });
  if (!cut.includes('b') && !cut.includes('f')) face(N(x1 - x0), e, (u, v, p) => p.set(x0 + rr + u * (x1 - x0 - 2 * rr), y0 + rr - rr * k(q(v)), z1 - rr + rr * s(q(v))));
  return h;
}
/** A ball, squashed as you like. */
export const ball = (h: Heap, x: number, y: number, z: number, r: number | P3, o: Pen = {}, n = 18, bend?: (p: THREE.Vector3) => void) => { const [a, b, e] = typeof r === 'number' ? [r, r, r] : r, m = Math.max(5, Math.round(n * 0.6)); return h.sheet(n, m, (u, v, p) => { const t = (v - 0.5) * Math.PI * 0.998, f = u * TAU; p.set(x + Math.sin(f) * Math.cos(t) * a, y + Math.sin(t) * b, z + Math.cos(f) * Math.cos(t) * e); bend?.(p); }, pen(o), true); };
/** Something turned on a wheel. `prof`: [radius, height] from the bottom up. */
export const turned = (h: Heap, x: number, y: number, z: number, prof: [number, number][], o: Pen = {}, n = 16, bend?: (p: THREE.Vector3, u: number, v: number) => void) => { const m = prof.length - 1; return h.sheet(n, m, (u, v, p) => { const q = prof[Math.round(v * m)], a = u * TAU; p.set(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]); bend?.(p, u, v); p.x += x; p.y += y; p.z += z; }, pen(o), true); };
/** A limb along points, thick as `r` says. */
export const limb = (h: Heap, pts: P3[], r: (v: number) => number, o: Pen = {}, seg = 14, rad = 10) => h.limb(pts, r, seg, rad, pen(o));
/** A clipped shape: an outline in x and y, `deep` through, its edges cut round by `r`. Points run anticlockwise; it must be star-shaped seen from (cx, cy). */
export function slab(h: Heap, out: [number, number][], cx: number, cy: number, z: number, deep: number, o: Pen = {}, r = 0.16, close = 1) {
  const pts: [number, number][] = []; const n = out.length; // smooth outline
  for (let i = 0; i < n; i++) for (let j = 0; j < close; j++) { const t = j / close, a = out[(i + n - 1) % n], b = out[i], e = out[(i + 1) % n], d = out[(i + 2) % n], f = (k: 0 | 1) => close === 1 ? b[k] : 0.5 * (2 * b[k] + (e[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * e[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * e[k] + d[k]) * t * t * t); pts.push([f(0), f(1)]); }
  const m = pts.length, rows: [number, number][] = [[0, 1], [0.5, 1], [1, 1], [1, 0.86], [1, 0.5], [1, 0]]; // share of the way out, share of the half depth
  const R = rows.map(([s, d], i) => i < 2 ? { s, inset: r, d } : i === 2 ? { s: 1, inset: r, d } : i === 3 ? { s: 1, inset: r * 0.3, d: 1 - (r * 0.3) / (deep / 2) } : i === 4 ? { s: 1, inset: 0, d: 1 - r / (deep / 2) } : { s: 1, inset: 0, d: -1 });
  return h.sheet(m, R.length - 1, (u, v, p) => { const q = pts[Math.round(u * m) % m], w = R[Math.round((1 - v) * (R.length - 1))], dx = q[0] - cx, dy = q[1] - cy, l = Math.hypot(dx, dy) || 1, k = w.s * Math.max(0, l - w.inset) / l; p.set(cx + dx * k, cy + dy * k, z + (w.d * deep) / 2); }, pen(o), true);
}
export const uniforms = U;
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
