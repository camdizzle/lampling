/** What the market is built of: the town's `Kit` for the shapes, and one material of its own which paints striped cloth, painted china, walls set with broken china, planks, plaster and lit windows, and which knows when he has landed. Everything in the street that is loose answers: `HOP` jumps, `SWAY` swings, `FLAP` is cloth, which also gives way under his feet. */
import * as THREE from 'three';
import { U } from '../art';
import { SEA } from '../sea';
import { Kit } from './town-kit';

/** Patterns. The numbers below 20 are the town's. CHINA: white with a blue rim and flowers, tomato ones with `glow` 1. BIGCHINA: the same for a cup as big as a house. STRIPE: cloth in its own colour and cream, one stripe to each unit of `u`. SHARDS: a wall set with broken china. STAGE: the back of a stall, dark below and lit from its lamp above, `u` and `v` 0 to 1. */
export const PLAIN = 0, WINDOW = 2, PLASTER = 3, PLANK = 6, QUILT = 11, FLAME = 14, METAL = 15, EARTH = 16, LEAVES = 17, CHINA = 20, STRIPE = 21, SHARDS = 22, STAGE = 23, GLASSY = 24, BIGCHINA = 25, GLAZED = 26;
/** How things move, for `Kit.moving`. SHUTTER as in the town. For FLAP the fraction says how loose this place in the cloth is. */
export const SHUTTER = 1, SWAY = 2, BREATH = 3, HOP = 5, FLAP = 6;

/** The last landings: where, when, how hard, and how far off they are heard. */
export const uThump = { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -99, 0, 1)) };
/** Where his feet are on a piece of cloth, and how deep it gives. */
export const uFoot = { value: new THREE.Vector4(0, -99, 0, 0) };
let next = 0;
export function thump(x: number, hard: number, near: number) { uThump.value[next++ % 4].set(x, U.uTime.value, hard, near); }
export function hushed() { uThump.value.forEach(q => q.set(0, -99, 0, 1)); uFoot.value.set(0, -99, 0, 0); }

/** In every vertex shader that answers him: how high something at `x` is just now (0 to 1), and how far it swings (-1 to 1). `s` sets things apart. */
export const ANSWER = /* glsl */ `uniform vec4 uThump[4];
  float hopAt(float x, float s){ float h = 0.0; for (int i = 0; i < 4; i++) { vec4 q = uThump[i]; float d = abs(x - q.x), t = uTime - q.y - 0.16 - d * 0.035 - s * 0.10; if (t > 0.0 && t < 1.05 && d < q.w) { float a = q.z * (1.0 - 0.75 * d / q.w), f = t < 0.5 ? t / 0.5 : t < 0.82 ? (t - 0.5) / 0.32 : (t - 0.82) / 0.23; h = max(h, a * (t < 0.5 ? 1.0 : t < 0.82 ? 0.4 : 0.13) * 4.0 * f * (1.0 - f)); } } return h; }
  float swingAt(float x, float s){ float h = 0.0; for (int i = 0; i < 4; i++) { vec4 q = uThump[i]; float d = abs(x - q.x), t = uTime - q.y - 0.08 - d * 0.03; if (t > 0.0 && t < 5.0 && d < q.w) h += q.z * (1.0 - 0.7 * d / q.w) * exp(-t * 1.1) * sin(t * (7.0 + 2.5 * s) + s * 3.0) * min(1.0, t * 6.0); } return clamp(h, -1.6, 1.6); }`;

let kept: THREE.MeshStandardMaterial | null = null;
export function wareMat() {
  if (kept) return kept; const m = (kept = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })); m.customProgramCacheKey = () => 'market';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uSea: SEA.uSea, uDay: SEA.uDay, uTime: U.uTime, uThump, uFoot });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aK, aM; varying vec4 vK; varying vec3 vWp; uniform vec4 uSea[11]; uniform vec4 uDay[8]; uniform vec4 uFoot; uniform float uTime; ${ANSWER}
      float dayAt(vec3 p){ float m = smoothstep(0.35, 0.95, uSea[10].x); for (int i = 0; i < 8; i++) { vec4 q = uDay[i]; if (q.z > 0.02) { vec3 v = p - vec3(q.xy, -0.6); v.z *= v.z < 0.0 ? 0.62 : 0.9; m = max(m, smoothstep(q.z, q.z * 0.7, length(v))); } } return m; }
      mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      float mvK = floor(aM.w + 0.001), mvS = fract(aM.w + 0.001); vec3 mvP = position - aM.xyz, mvAt = (modelMatrix * vec4(aM.xyz, 1.0)).xyz;
      if (mvK == 1.0) { float o = dayAt(mvAt) * 2.35 + 0.05 * sin(uTime * 0.9 + mvAt.x * 3.0); mat2 r = rot(mvS < 0.5 ? o : -o); mvP.xz = r * mvP.xz; objectNormal.xz = r * objectNormal.xz; }
      else if (mvK == 2.0) { float t = uTime * 1.1 + mvS * 40.0, g = swingAt(mvAt.x, mvS); mat2 r = rot(0.045 * (sin(t) + 0.4 * sin(t * 2.3 + 1.0)) + 0.34 * g), q = rot(0.036 * cos(t * 0.83) + 0.14 * g); mvP.xy = r * mvP.xy; mvP.zy = q * mvP.zy; objectNormal.xy = r * objectNormal.xy; }
      else if (mvK == 3.0) { float d = dayAt(mvAt), t = uTime * 1.15 + mvS * 40.0; mvP.y *= 1.0 + (0.10 + 0.05 * d) * sin(t) + 0.02 * sin(t * 2.0); mvP.x += d * 0.12 * sin(uTime * 0.31 + mvS * 9.0) * mvP.y; }
      else if (mvK == 5.0) { float h = hopAt(mvAt.x, mvS); mat2 r = rot(h * 0.5 * sin(mvS * 47.0)); mvP.xy = r * mvP.xy; objectNormal.xy = r * objectNormal.xy; mvP.y += h * (0.34 + 0.3 * mvS); }
      else if (mvK == 6.0) { float d = position.x - uFoot.x; mvP.y += mvS * (0.05 * sin(uTime * 1.3 + position.x * 1.7 + position.z) + 0.14 * swingAt(position.x, 0.3)) - uFoot.z * exp(-d * d * 0.9) * step(abs(position.y - uFoot.y), 0.75) * step(-1.9, position.z); }`)
      .replace('#include <begin_vertex>', 'vec3 transformed = mvK > 0.5 ? aM.xyz + mvP : position; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vK = aK;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vK; varying vec3 vWp; uniform float uTime; float tShine = 0.0, tMetal = 0.0; vec3 tLight = vec3(0.0);
      float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
      const vec3 cWhite = vec3(0.93, 0.965, 1.0), cBlue = vec3(0.017, 0.062, 0.68), cRed = vec3(0.76, 0.043, 0.026);
      /* a flower with petals, painted with a brush */ float flower(vec2 t, float n, float r){ float a = atan(t.y, t.x), l = length(t); return smoothstep(0.03, 0.0, l - r * (0.62 + 0.38 * cos(a * n))) * smoothstep(r * 0.16, r * 0.24, l); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float kd = floor(vK.x + 0.5); vec2 q = vK.zw; float away = smoothstep(26.0, 75.0, length(vViewPosition)); vec3 b = diffuseColor.rgb, g = b;
      if (kd == 3.0) { float s = vv(q * 1.3 + vWp.xz) * 0.6 + vv(q * 6.0) * 0.4, stroke = vv(vec2(q.x * 1.2, q.y * 9.0)); g = b * (0.82 + 0.28 * s + 0.08 * stroke); }
      else if (kd == 6.0) { float i = floor(q.y * 3.4), r = fract(q.y * 3.4), id = hh(vec2(i, 3.0 + floor(q.x * 0.11))), gr = vv(vec2(q.x * 1.4 + id * 9.0, q.y * 26.0)); g = b * (0.78 + 0.34 * id) * (0.84 + 0.30 * gr) * mix(mix(0.42, 1.0, smoothstep(0.0, 0.09, r)), 1.0, away); }
      else if (kd == 17.0) { float s = vv(vec2(vWp.x * 3.4 + vWp.z, vWp.y * 3.4)), t = vv(vec2(vWp.x * 9.0, vWp.y * 9.0 + vWp.z * 7.0)); g = b * (0.55 + 0.55 * s + 0.4 * t); }
      else if (kd == 11.0) { vec2 s = q * 2.7, t = fract(s), i = floor(s); float id = hh(i + floor(b.r * 40.0)); vec3 pal = id < 0.34 ? b : id < 0.6 ? mix(b, vec3(1.0, 0.93, 0.80), 0.82) : id < 0.8 ? b.gbr : b * 0.62; float st = max(smoothstep(0.07, 0.03, t.x), smoothstep(0.07, 0.03, t.y)); g = pal * (1.0 - 0.45 * st); }
      else if (kd == 15.0) { tMetal = 0.9; tShine = 0.75; }
      else if (kd == 16.0) { // plum earth full of old china
        float s = vv(q * 0.7) * 0.5 + vv(q * 2.6) * 0.3 + vv(q * 9.0) * 0.2; g = b * (0.55 + 0.8 * s); vec2 e = q * vec2(1.0, 1.25), c = floor(e); vec2 t = fract(e) - 0.5; float id = hh(c + 4.0), a = id * 40.0; t = mat2(cos(a), sin(a), -sin(a), cos(a)) * t; float sh = max(abs(t.x) * 1.1, abs(t.y + t.x * 0.4) * 1.7); g = mix(g, mix(cWhite, cBlue, step(0.5, fract(t.y * 7.0)) * step(id, 0.93)) * 0.62, step(0.80, id) * smoothstep(0.22, 0.19, sh)); }
      else if (kd == 21.0) { // striped cloth: its own colour and cream, with a seam and the weave
        float s = fract(q.x), e = fwidth(q.x) * 1.2 + 0.004, on = smoothstep(0.5 - e, 0.5, s) * smoothstep(1.0, 1.0 - e, s); g = mix(b, vec3(1.0, 0.905, 0.72), on); g *= 0.90 + 0.12 * vv(q * vec2(7.0, 5.0)) + 0.05 * sin(q.y * 9.0 + sin(q.x * 3.0)); }
      else if (kd == 20.0 || kd == 25.0) { // painted china; u is around it and v up it, both 0 to 1 (20), or in units for something very big (25)
        vec3 ink = vK.y > 0.9 ? cRed : cBlue; float u = q.x, v = q.y; g = cWhite * b;
        if (kd == 25.0) { // something very big: u counts flowers around it, v is up its side in units, glow is its radius there
          ink = cBlue; float W = vK.y * 0.6283; vec2 t = vec2((fract(u) - 0.5) * W, v - 2.0), t2 = vec2((fract(u + 0.5) - 0.5) * W, v - 2.0); float n = vv(vec2(u * 34.0, v * 5.0)) * 0.5 + vv(vec2(u * 9.0, v * 2.0)) * 0.5, wash = 0.0, line = 0.0, k = W / 3.6;
          { float a = atan(t.y, t.x) + 0.2618, l = length(t); a = mod(a, 1.0472) - 0.5236; vec2 pt = l * vec2(cos(a), sin(a)); float d = length((pt - vec2(0.66, 0.0)) / vec2(0.46, 0.30)); wash = max(wash, smoothstep(1.0, 0.94, d) * (0.42 + 0.58 * smoothstep(0.55, 1.0, d) + 0.3 * smoothstep(0.05, 0.0, abs(pt.y)) * step(pt.x, 0.95))); g = mix(g, cRed, smoothstep(0.21, 0.18, l)); g = mix(g, vec3(1.0, 0.62, 0.10), smoothstep(0.09, 0.07, l)); }
          { vec2 m = vec2(abs(t2.x), t2.y); line = max(line, smoothstep(0.045, 0.025, m.x) * smoothstep(1.05, 0.95, abs(t2.y))); for (int i = 0; i < 3; i++) { float fi = float(i); vec2 c = m - vec2(0.30 * k + 0.05, -0.62 + fi * 0.56); c = mat2(0.80, 0.60, -0.60, 0.80) * c; float d = length(c / vec2(0.36 * k + 0.02, 0.145)); wash = max(wash, smoothstep(1.0, 0.93, d) * (0.5 + 0.5 * smoothstep(0.5, 1.0, d))); } float d = length((t2 - vec2(0.0, 1.16)) / vec2(0.13, 0.22)); g = mix(g, cRed, smoothstep(1.0, 0.92, d)); }
          line = max(line, max(smoothstep(0.17, 0.15, abs(v - 0.42)), max(smoothstep(0.045, 0.03, abs(v - 0.72)), smoothstep(0.055, 0.04, abs(v - 3.72))))); vec2 z = vec2((fract(u * 6.0) - 0.5) * W / 6.0, v - 3.45); line = max(line, smoothstep(0.10, 0.08, abs(z.x) * 0.9 + abs(z.y) * 0.62)); line = max(line, step(v, -0.35)); line = max(line, step(4.0, v));
          g = mix(g, ink * (0.75 + 0.6 * n) + 0.015, clamp(max(wash * (0.72 + 0.4 * n), line), 0.0, 1.0)); float f = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))); tLight = g * (0.05 + 0.10 * f) + vec3(0.02, 0.05, 0.20) * f * f; }
        else { float band = smoothstep(0.86, 0.88, v) + smoothstep(0.02, 0.0, abs(v - 0.80) - 0.012); vec2 t = vec2(fract(u * 5.0) - 0.5, (v - 0.46) * 1.1); band += smoothstep(0.03, 0.0, length(t * vec2(1.0, 1.0)) - 0.17 - 0.06 * cos(atan(t.y, t.x) * 5.0)); g = mix(g, ink, clamp(band, 0.0, 1.0)); }
        tShine = 1.0; }
      else if (kd == 22.0) { // a wall set with broken china: each piece the nearest of its neighbours
        vec2 s = q * 1.55, i = floor(s), f = fract(s); float d1 = 9.0, d2 = 9.0; vec2 id = vec2(0.0); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 o = vec2(float(x), float(y)), c = i + o, p = o + 0.16 + 0.68 * vec2(hh(c), hh(c + 7.3)) - f; float d = abs(p.x) * 0.55 + abs(p.y) * 0.55 + 0.62 * length(p); if (d < d1) { d2 = d1; d1 = d; id = c; } else if (d < d2) d2 = d; }
        float k = hh(id + 2.1), m1 = hh(id + 5.7); vec3 p = k < 0.40 ? b * (0.75 + 0.55 * m1) : k < 0.60 ? b * 0.42 : k < 0.76 ? mix(cWhite * 0.62, b, 0.25) : k < 0.84 ? cRed * 0.62 : k < 0.91 ? vec3(0.75, 0.36, 0.03) * 0.8 : vec3(0.03, 0.40, 0.42) * 0.8; if (k < 0.76 && k > 0.60) { vec2 t = fract(q * 1.55 * mat2(cos(m1 * 9.0), sin(m1 * 9.0), -sin(m1 * 9.0), cos(m1 * 9.0)) * 1.6) - 0.5; p = mix(p, cBlue, smoothstep(0.10, 0.06, abs(t.y))); }
        float e = smoothstep(0.03, 0.12, d2 - d1); g = mix(b * 0.20 + vec3(0.012, 0.004, 0.02), p, mix(e, 0.8, away)); tShine = 0.75 * e; }
      else if (kd == 23.0) { // the back of a stall, lit by the lamp that hangs in it
        vec2 at = q - vec2(0.5 + 0.22 * sin(floor(vK.y + 0.5) * 2.3), 0.86); float l = exp(-dot(at * vec2(1.25, 0.95), at * vec2(1.25, 0.95)) * 1.5), pl = fract(q.x * 7.0); vec3 lo = vec3(0.16, 0.022, 0.07), hi = b; g = mix(lo, hi, l) * mix(0.80, 1.0, mix(smoothstep(0.0, 0.05, pl), 0.8, away)); tLight = g * (0.16 + 0.74 * l * l); }
      else if (kd == 24.0) { float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.0); g = b * (0.7 + 0.3 * f); tLight = b * (0.16 + 0.5 * f) * max(vK.y, 0.15); tShine = 1.0; }
      else if (kd == 26.0) { g = b * (0.94 + 0.06 * vv(q * 1.5)); tShine = 1.0; }
      else if (kd == 2.0) { // a window: bars, curtains drawn to the sides, the lamp somewhere behind them
        float seed = floor(q.x), u = fract(q.x), v = clamp(q.y, 0.0, 1.0), h1 = hh(vec2(seed, 5.0)), h2 = hh(vec2(seed, 11.0));
        float bars = max(smoothstep(0.035, 0.022, abs(u - 0.5)), smoothstep(0.026, 0.016, abs(v - 0.56))), fold = 0.5 + 0.5 * sin(u * 60.0 + h1 * 9.0), part = (0.10 + 0.16 * h1) + 0.16 * v * v * step(0.3, h2), cur = smoothstep(part + 0.02, part - 0.02, min(u, 1.0 - u));
        vec2 at = vec2(0.32 + 0.36 * h2, 0.30 + 0.35 * h1); float lampy = 0.55 + 0.75 * exp(-dot((vec2(u, v) - at) * vec2(1.0, 1.4), (vec2(u, v) - at) * vec2(1.0, 1.4)) * 5.0); vec3 room = b * lampy, cloth = mix(b, vec3(1.0, 0.45, 0.25), 0.35) * (0.45 + 0.3 * fold); vec3 l = mix(room, cloth, cur); l = mix(l, b * 0.05, mix(bars, bars * 0.5, away));
        float on = step(0.02, vK.y); tLight = l * vK.y; g = mix(mix(vec3(0.02, 0.04, 0.16), vec3(0.06, 0.12, 0.34), smoothstep(0.2, 0.9, v + u * 0.3)) * (1.0 - 0.6 * bars), b * 0.35 * (1.0 - bars), on); tShine = 0.8 * (1.0 - on); }
      if (kd == 14.0) tLight = b * mix(vec3(1.0), b, 0.4) * vK.y; else if ((kd < 1.0 || kd == 3.0 || kd == 6.0 || kd == 21.0 || kd == 17.0) && vK.y > 0.0) tLight = g * vK.y;
      diffuseColor.rgb = g; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.2, tShine);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = tMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += tLight;');
  };
  return m;
}

/** The town's shapes in the market's material. */
export class Ware extends Kit {
  build(cast = true, receive = true, everywhere = false) { const m = new THREE.Mesh(this.geometry(), wareMat()); m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = !everywhere; m.matrixAutoUpdate = false; return m; }
  /** Painted china in one piece, turned: `u` once around, `v` once up. `ink` 1: tomato. */
  china(prof: number[][], x: number, y: number, z: number, seg = 14, ink = 0, tint = 0xffffff) { this.painted(CHINA, ink, tint, prof.map(([r, h]) => Array.from({ length: seg + 1 }, (_, i) => { const A = (i / seg) * Math.PI * 2; return [x + Math.sin(A) * r, y + h, z + Math.cos(A) * r]; })), (i, j) => [i / seg, j / (prof.length - 1)]); }
  /** Rows of points whose pattern goes by `uv`, whatever their size; a third number there is their `glow`. */
  painted(kind: number, glow: number, tint: number, rows: number[][][], uv: (i: number, j: number) => number[]) { const from = this.k.length; this.grid(rows, tint, kind, glow); const N = rows[0].length - 1; let at = from; for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < N; i++) for (const [y, x] of [[j, i], [j, i + 1], [j + 1, i + 1], [j, i], [j + 1, i + 1], [j + 1, i]]) { const [u, v, g] = uv(x, y); if (g !== undefined) this.k[at + 1] = g; this.k[at + 2] = u; this.k[at + 3] = v; at += 4; } }
}
/** One Ware for each stretch of the way, so that what is out of the picture is not drawn. */
export class Rows {
  private all = new Map<number, Ware>(); constructor(public size = 30) {}
  at(x: number) { const i = Math.floor(x / this.size); let k = this.all.get(i); if (!k) this.all.set(i, (k = new Ware())); return k; }
  build(into: THREE.Object3D, cast = true, receive = true) { for (const k of this.all.values()) if (k.size) into.add(k.build(cast, receive)); }
}
