/**
 * The trestles: great slow beasts that stand in every cut to catch the breeze, and fold down when the night comes to them.
 * Their backs are the road. One model for all twelve; stripes, ears, head and length of leg differ a little.
 */
import * as THREE from 'three';
import { NIGHT_GLSL, U, rng } from '../art';
import { level, type Solid } from '../level';
import { ROLL, standing } from '../sim';
import { NOISE } from './noon-kit';
import { C, Heap, TAU, clamp, lerp, type Dab, type P3 } from './reef-kit';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ramp = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Colours by day. At night the material turns them to ink and lights the stripes. */
export const HUE = { ivory: C(0xf3f1df), celery: C(0xd3dcb9), cool: C(0xaebfc6), slate: C(0x5b7396), cobalt: C(0x2c4a9c), ink: C(0x141d4a), jade: C(0x1fae8a), sea: C(0x5fd9c0), silver: C(0xdfeef2) };

/* ------------------------------------------------------------------ the hide */

/** What the shader draws on a part: coat with stripes across it, coat with rings down it, blanket, plain and shiny, pleated ear. */
export const K = { coat: 0, limb: 1, blanket: 2, plain: 3, ear: 4 };
export interface Hide { mat: THREE.MeshStandardMaterial; /** how many of the blanket's windows are lit, 0..1 */ lit: { value: number } }
export function hide(seed: number, width: number): Hide {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }), lit = { value: 0 }, uSeed = { value: seed }, uWide = { value: width };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uNoon: U.uNoon, uMirror: U.uMirror, uNights: U.uNights, uInk: U.uInk, uTime: U.uTime, uLit: lit, uSeed, uWide });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLit; varying vec4 vLit; varying vec3 vWP, vRaw;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float g = floor(aLit.z / 16.0); vLit = vec4(aLit.xy, aLit.z - g * 16.0, g); vRaw = position; }')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying vec4 vLit; varying vec3 vWP, vRaw; uniform float uTime, uLit, uSeed, uWide; float gN, gE; vec3 gGlow; ${NIGHT_GLSL} ${NOISE}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        gE = nightField(vWP); gN = night01(gE); gGlow = vec3(0.0);
        { vec3 own = diffuseColor.rgb, night = own * vec3(0.022, 0.054, 0.082) + vec3(0.002, 0.006, 0.013); float kind = floor(vLit.w + 0.5);
          if (kind < 1.5) { // Coat: hair lies backwards and down; the stripes end in it raggedly.
            float along = kind < 0.5 ? vRaw.x : vRaw.y, over = kind < 0.5 ? vRaw.y * 0.8 + vRaw.z * 0.35 : vRaw.x + vRaw.z, rough = 1.0 + min(vLit.y, 0.0), hair = mix(0.6, vn(vec2(along * 34.0 + over * 9.0, over * 5.0)), rough), soft = vn(vec2(along * 9.0 + over * 3.0, over * 2.0));
            float b = along * (kind < 0.5 ? 1.75 : 1.2) + (kind < 0.5 ? 0.55 * vRaw.y : 0.0) + 0.5 * vn(vec2(over * 1.3 + uSeed, along * 0.7)) + (hair - 0.5) * 0.22 + uSeed * 0.37, s = abs(fract(b) - 0.5) * 2.0, stripe = smoothstep(0.52, 0.64, s) * max(vLit.y, 0.0);
            own *= vec3(0.95, 0.985, 0.93) * (0.76 + 0.20 * hair + 0.06 * soft); own = mix(own, vec3(0.13, 0.29, 0.40) * (0.70 + 0.6 * hair), stripe * 0.86);
            night = mix(night * (0.7 + 0.6 * hair), vec3(0.010, 0.085, 0.078), stripe); gGlow += vec3(0.05, 0.52, 0.40) * stripe * (0.25 + 0.75 * hair) * 0.42 + vColor.rgb * vec3(0.42, 0.88, 0.86) * vLit.x * (0.6 + 0.6 * hair); }
          else if (kind < 2.5) { // Blanket. vLit.y is how far a thread is from the edge of the back, plus 4: more than 4 hangs down the side.
            float t = vLit.y - 4.0, x = vRaw.x * uWide + 1.30 + 0.05 * t * vRaw.x, P = 0.47, f = fract(x / P), i = floor(x / P), weft = 0.5 + 0.5 * sin(t * 150.0 + 2.0 * vn(vec2(vRaw.x * 30.0, t * 9.0))), warp = 0.5 + 0.5 * sin(vRaw.x * 160.0), hang = smoothstep(-0.05, 0.05, t), wav = 0.012 * sin(t * 23.0 + i * 2.0);
            // One pale stripe in each repeat, loosely woven, so that the lamplight comes through it; heavier threads break it into two or three.
            float q = f + wav, pale = smoothstep(0.07, 0.15, q) * smoothstep(0.55, 0.47, q), rnd = h21(vec2(i + uSeed * 7.0, 3.0)), row = (t + 0.02) / mix(0.21, 0.29, rnd); if (t < 0.0) row = -t / 0.5 + 0.12; float r = floor(row), g = fract(row), gap = smoothstep(0.0, 0.16, g) * smoothstep(1.0, 0.84, g), open = pale * gap * step(-1.7, t);
            float one = h21(vec2(i + uSeed * 7.0, r + (t < 0.0 ? 40.0 : 11.0))), on = smoothstep(one * 0.8, one * 0.8 + 0.2, uLit), edge = 1.0 - smoothstep(0.012, 0.03, min(abs(q - 0.03), abs(q - 0.59)));
            vec3 cloth = q > 0.64 && q < 0.95 ? vec3(0.055, 0.36, 0.33) : vec3(0.44, 0.60, 0.55); cloth = mix(cloth, vec3(0.06, 0.11, 0.36), max(edge, q > 0.77 && q < 0.81 ? 1.0 : 0.0)); cloth = mix(cloth, vec3(0.86, 0.885, 0.78), pale); cloth = mix(cloth, vec3(0.32, 0.48, 0.58), pale * (1.0 - gap) * hang * 0.8);
            own = cloth * (0.80 + 0.13 * weft + 0.10 * warp); night = cloth * vec3(0.026, 0.062, 0.090);
            vec3 lamp = mix(vec3(1.0, 0.36, 0.085), vec3(1.0, 0.52, 0.20), one) * (0.45 + 0.75 * sin(g * 3.1416) * sin(clamp((q - 0.07) / 0.48, 0.0, 1.0) * 3.1416)) * (0.88 + 0.12 * sin(uTime * (0.8 + one) + one * 40.0));
            gGlow += lamp * open * on * mix(0.42, 1.25, hang) * (0.70 + 0.30 * weft + 0.12 * warp) + vec3(0.03, 0.40, 0.31) * step(0.64, q) * step(q, 0.95) * (q > 0.77 && q < 0.81 ? 0.1 : 0.85) * (0.4 + 0.6 * uLit) * (0.6 + 0.4 * weft); night = mix(night, vec3(0.012, 0.035, 0.055), open); gGlow += vec3(0.01, 0.13, 0.11) * (1.0 - open) * step(q, 0.64) * hang * (0.5 + 0.5 * weft); }
          else if (kind < 3.5) { gGlow += vColor.rgb * mix(vec3(0.30, 0.95, 0.85), vec3(1.0), step(0.6, vLit.x)) * vLit.x + vec3(0.45, 0.90, 0.88) * vLit.y; night = own * vec3(0.09, 0.15, 0.20); }
          else { // Ear: one pleat dark, one pleat light, and a lit rim. vLit.y runs across the pleats, vLit.z out to the rim.
            float s = fract(vLit.y), rim = smoothstep(0.90, 0.93, vLit.z), dark = smoothstep(0.46, 0.54, s), fold = abs(fract(vLit.y * 2.0) - 0.5) * 2.0; own = mix(mix(vec3(0.89, 0.91, 0.80), vec3(0.16, 0.42, 0.42), dark * smoothstep(0.24, 0.42, vLit.z)), vec3(0.10, 0.17, 0.43), rim) * (0.80 + 0.22 * fold);
            night = own * vec3(0.05, 0.10, 0.14); gGlow += (vec3(0.04, 0.46, 0.36) * dark * 0.35 + vec3(0.40, 0.95, 0.80) * rim * 0.55 + mix(vec3(0.42, 0.86, 0.66), vec3(0.03, 0.40, 0.34), dark) * vLit.x) * (0.4 + 0.6 * fold); }
          diffuseColor.rgb = mix(own, night, gN); gGlow *= gN; }`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { float f = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.08, 0.13, 0.38), f * (1.0 - gN) * 0.62);
          totalEmissiveRadiance += gGlow + vec3(0.30, 0.86, 0.74) * f * gN * (0.25 + 0.75 * smoothstep(-0.5, 0.7, normal.y)) * 0.55 + rimGlow(gE) * 0.5; }`)
      // Noon shade is cobalt, and hard.
      .replace('#include <opaque_fragment>', /* glsl */ `{ float sun = dot(reflectedLight.directDiffuse, vec3(0.3333)) / max(0.02, dot(diffuseColor.rgb, vec3(0.3333))), shade = (1.0 - smoothstep(0.02, 0.46, sun)) * (1.0 - gN); outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.62, 0.78, 1.18) + vec3(0.0, 0.008, 0.035), shade * 0.85); outgoingLight = clamp(outgoingLight, vec3(0.0), vec3(5.0)); }
        #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', '#ifdef USE_FOG\n gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, uInk, gN), smoothstep(fogNear, fogFar, vFogDepth));\n#endif');
  };
  mat.customProgramCacheKey = () => 'trestle'; return { mat, lit };
}

/* ------------------------------------------------------------------ the body, once */

/** Model space: x forwards, y = 0 the top of the back, z towards the camera. The hero runs at z = 0; most of the beast lies behind him. */
const HALF = 1.767, ZC = -0.72, DEEP = 1.42, NECK: P3 = [1.2, -0.44, 0.18], LINK = 0.33, HEAD: P3 = [NECK[0] + LINK * 3, NECK[1], NECK[2]], THIGH = 3.75, SHIN = 3.5, HIP = -0.68, SOLE = 0.27;
/** Hips and shoulders: near fore, near hind, far fore, far hind. All stand behind the hero, who passes in front of them. */
const LEGS: [x: number, z: number][] = [[1.06, -0.52], [-1.16, -0.52], [0.86, -1.72], [-1.3, -1.72]];
const EAR: P3 = [0.03, 0.2, 0.25], EYE: P3 = [0.34, 0.18, 0.315], EYE_R = 0.155, JAW: P3 = [0.36, -0.18, 0], TAIL: P3 = [-1.66, -0.24, 0.1], TAILS = 3, TL = 0.42;
const B = { body: 0, hem: 1, neck: 2, head: 5, jaw: 6, ear: 7, ball: 9, lid: 11, tail: 13, lock: 16, leg: 17 }, BONES = B.leg + 12;
type Hold = number | ((p: THREE.Vector3) => [number, number, number]);

/** A heap whose vertices also know which bones carry them. */
export class Sewn extends Heap {
  si: number[] = []; sw: number[] = []; private p = V();
  /** A much plainer beast over the same points, for its shadow; only what is added while `solid` belongs to it. */
  low: number[] = []; solid = false;
  /** Everything added since the last call hangs on these bones. */
  hold(h: Hold) { for (let i = this.si.length / 4; i < this.nv; i++) { const k = i * 12; const [a, b, w] = typeof h === 'number' ? [h, 0, 0] : h(this.p.set(this.v[k], this.v[k + 1], this.v[k + 2])); this.si.push(a, b, 0, 0); this.sw.push(1 - w, w, 0, 0); } return this; }
  /** Every skin faces outwards, away from its own middle: shadows need to know which side is which. */
  sheet(cols: number, rows: number, at: (u: number, v: number, p: THREE.Vector3) => void, dab: (u: number, v: number, p: THREE.Vector3, d: Dab) => void, wrap = false) {
    const n0 = this.nv, i0 = this.ni; super.sheet(cols, rows, at, dab, wrap); const { v, i } = this, c = [0, 0, 0], n = this.nv - n0; let out = 0; for (let k = n0; k < this.nv; k++) for (let a = 0; a < 3; a++) c[a] += v[k * 12 + a] / n;
    for (let k = n0; k < this.nv; k++) for (let a = 0; a < 3; a++) out += (v[k * 12 + a] - c[a]) * v[k * 12 + 3 + a];
    if (out < 0) { for (let k = n0; k < this.nv; k++) for (let a = 3; a < 6; a++) v[k * 12 + a] *= -1; for (let k = i0; k < this.ni; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } }
    if (this.solid) { const some = (n: number, least: number) => { const m = Math.min(n, 14, Math.max(least, Math.round(n * 0.42))); return Array.from({ length: m + 1 }, (_, q) => Math.round((q * n) / m)); }, cs = some(cols, 5), rs = some(rows, 2), id = (r: number, q: number) => n0 + rs[r] * (cols + 1) + cs[q]; for (let r = 1; r < rs.length; r++) for (let q = 1; q < cs.length; q++) this.low.push(id(r - 1, q - 1), id(r - 1, q), id(r, q), id(r - 1, q - 1), id(r, q), id(r, q - 1)); }
    return this;
  }
  /** The index holds both, one after the other; the draw range says which. */
  build() { const g = this.geometry(), all = new Uint32Array(this.ni + this.low.length); all.set(this.i.subarray(0, this.ni)); all.set(this.low, this.ni); g.setIndex(new THREE.BufferAttribute(all, 1)); g.setDrawRange(0, this.ni); g.userData.full = this.ni; g.userData.low = this.low.length; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); return g; }
}
const pw = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
/** Height of the belly under the back, along the body from rump (-1) to chest (1). */
const belly = (s: number) => 0.9 + 0.15 * Math.exp(-Math.pow((s - 0.55) / 0.4, 2)) + 0.1 * Math.exp(-Math.pow((s + 0.78) / 0.3, 2)) - 0.05 * Math.exp(-Math.pow((s + 0.2) / 0.3, 2));
/** The skin of the trunk at s (-1..1 along) and angle a (0 towards us, a quarter turn up). */
function trunk(s: number, a: number, p: THREE.Vector3, out = 0) {
  const e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 13)), 0.46), c = Math.cos(a), n = Math.sin(a), low = belly(s) - 0.5, near = Math.max(0, c) * Math.max(0, 1 - Math.abs(n) * 0.6), limb = Math.exp(-Math.pow((s - 0.6) / 0.24, 2)) + Math.exp(-Math.pow((s + 0.66) / 0.26, 2));
  const ez = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 5.5)), 0.42);
  p.set(HALF * s + out * pw(s, 9), n > 0 ? Math.min(-0.03, -0.5 + (0.64 * e) * Math.pow(n, 0.5)) : -0.5 - (low * e + out) * Math.pow(-n, 0.82), ZC + (DEEP * ez * (0.985 - 0.03 * s * s) + out) * pw(c, 0.55) + 0.13 * near * limb * e);
}
function beast() {
  const h = new Sewn(), r = rng(12), paint = (c: THREE.Color, kind: number, tip = 0, glow = 0) => (_u: number, _v: number, _p: THREE.Vector3, d: { c: THREE.Color; glow: number; tip: number; grain: number }) => { d.c.copy(c); d.grain = kind; d.tip = tip; d.glow = glow; };
  const { ivory, celery, cool, slate, cobalt, ink, sea, silver } = HUE;
  /** One lock of hair. */
  const lock = (at: P3, to: P3, w: number, c = ivory, glow = 0.05, sag = 0.12) => { const m: P3 = [(at[0] + to[0]) / 2, (at[1] + to[1]) / 2 + sag * Math.hypot(to[0] - at[0], to[1] - at[1], to[2] - at[2]), (at[2] + to[2]) / 2 + 0.02]; h.limb([at, m, to], v => w * Math.sin(Math.PI * (0.22 + 0.75 * v)) + 0.003, 3, 3, (_u, v, _p, d) => { d.c.copy(c).lerp(cool, 0.35 * (1 - v)); d.grain = K.coat; d.glow = glow * v; }, false); };

  // Trunk: a long loaf, level on top.
  h.solid = true; h.sheet(26, 28, (u, v, p) => { const w = v * 2 - 1, s = Math.sign(w) * (1 - Math.pow(1 - Math.abs(w), 1.9)); trunk(s, -Math.PI / 2 + u * TAU, p); }, (_u, _v, p, d) => { const under = ramp(-0.62, -0.98, p.y); d.c.copy(ivory).lerp(celery, 0.35 + 0.5 * under).lerp(cool, 0.25 * under); d.tip = 1 - 0.85 * ramp(-0.66, -0.95, p.y); d.grain = K.coat; }, true).hold(B.body);
  h.solid = false;
  // A braid along the edge you run on: cobalt by day, a line of light by night.
  { const pts: P3[] = [], p = V(), side = (s: number, y: number) => { trunk(s, 0.55, p); pts.push([p.x, y, p.z - 0.01]); }; trunk(-0.985, 0, p); pts.push([p.x + 0.02, -0.62, p.z + 0.02]); side(-0.99, -0.3); for (const s of [-0.965, -0.9, -0.8, -0.6, -0.3, 0, 0.3, 0.6, 0.8, 0.9, 0.965]) side(s, Math.abs(s) > 0.95 ? -0.1 : -0.042); side(0.985, -0.3);
    h.limb(pts, v => (0.044 + 0.01 * Math.abs(Math.sin(v * 50))) * ramp(0, 0.05, v) + 0.004, 64, 5, (_u, v, _p, d) => { const k = Math.abs(Math.sin(v * 50)); d.c.copy(cobalt).lerp(sea, 0.16 * k); d.glow = 0.7 * k; d.grain = K.plain; }, false).hold(B.body); }

  // The blanket: over the back and down our side, a little proud of the coat. `t` is how far a thread has come from the edge.
  const X0 = -1.2, X1 = 0.84, TS = [-2.6, -2.0, -1.0, -0.3, -0.08, -0.02, 0.03, 0.1, 0.2, 0.31, 0.43, 0.55, 0.64, 0.7], hem = (x: number) => 0.60 + 0.40 * Math.pow(Math.sin(Math.PI * clamp((x - X0 + 0.12) / (X1 - X0 + 0.24), 0, 1)), 0.8);
  const cloth = (x: number, T: number, p: THREE.Vector3) => { const s = x / HALF; if (T < 0) { const k = -T; return p.set(x, k > 0.05 ? -0.012 : -0.022, 0.70 - k + 0.03 * Math.exp(-k * 20)); } const t = T * hem(x); trunk(s, -0.35 * T, p); return p.set(x, -0.03 - t, Math.max(p.z, 0.7) + 0.035 + 0.045 * Math.min(1, T * 5) + 0.06 * T + (0.045 * Math.sin(x * 7.3 + 0.6) + 0.02 * Math.sin(x * 15.0)) * T); };
  h.sheet(38, 13, (u, v, p) => { cloth(lerp(X0, X1, u), TS[Math.round(v * 13)], p); }, (_u, v, p, d) => { const T = TS[Math.round(v * 13)]; d.c.copy(ivory); d.grain = K.blanket; d.tip = (T < 0 ? T : T * hem(p.x)) + 4; });
  { const line: P3[] = [], p = V(); for (let i = 0; i <= 20; i++) { cloth(lerp(X0, X1, i / 20), 0.7, p); line.push([p.x, p.y, p.z]); } for (const x of [X0, X1]) { const up: P3[] = [0.02, 0.2, 0.45, 0.7].map(T => { cloth(x, T, p); return [p.x, p.y, p.z] as P3; }); h.limb(up, () => 0.02, 7, 4, paint(cobalt, K.plain), false); } h.limb(line, () => 0.024, 40, 4, paint(cobalt, K.plain), false);
    const N = 26; for (let i = 0; i < N; i++) { const x = lerp(X0 + 0.02, X1 - 0.02, i / (N - 1)); cloth(x, 0.7, p); const l = 0.09 + 0.03 * r(); h.limb([[p.x, p.y, p.z], [p.x - 0.012, p.y - l * 0.5, p.z + 0.01], [p.x - 0.03, p.y - l, p.z]], v => 0.017 + 0.012 * v, 2, 4, (_u, _v, _p, d) => { d.c.copy(i % 4 === 1 ? HUE.jade : ivory); d.grain = K.plain; d.glow = i % 4 === 1 ? 0.35 : 0.06; }, false); } }
  h.hold(p => { const k = p.z > 0.6 ? ramp(-0.02, -0.55, p.y) : 0; return [B.body, B.hem, k]; });

  // Hair: under the belly, over the shoulder and the haunch, and a ruff where the neck begins.
  for (let i = 0; i < 30; i++) { const s = lerp(-0.86, 0.9, (i + 0.5 * r()) / 30), p = V(); trunk(s, -0.62 - 0.3 * r(), p); lock([p.x, p.y + 0.03, p.z - 0.02], [p.x - 0.09 - 0.05 * r(), p.y - 0.13 - 0.07 * r(), p.z + 0.03], 0.05); }
  for (const [s0, n, back] of [[0.80, 26, 1], [-0.84, 24, 1]] as const) for (let i = 0; i < n; i++) { const s = clamp(s0 + (r() - 0.5) * 0.26, -0.985, 0.985), p = V(); trunk(s, 0.5 - 1.15 * r(), p); const l = 0.17 + 0.1 * r(); lock([p.x, p.y, p.z - 0.03], [p.x - l * 0.55 * back, p.y - l, p.z + 0.035], 0.05); }
  for (let i = 0; i < 12; i++) { const p = V(); trunk(-0.975 - 0.01 * r(), 0.7 - 1.7 * r(), p); lock([p.x + 0.03, p.y, p.z - 0.1], [p.x - 0.12, p.y - 0.17 - 0.1 * r(), p.z - 0.08], 0.05); }
  h.hold(B.body);

  // Neck: thick, low, one long curve into the back of the head.
  const neckAt = (v: number) => lerp(-0.34, LINK * 3 + 0.12, v);
  h.solid = true; h.sheet(14, 14, (u, v, p) => { const a = u * TAU, R = lerp(0.46, 0.30, ramp(0, 0.85, v)); p.set(NECK[0] + neckAt(v), NECK[1] + Math.sin(a) * R * 0.96 - 0.02, NECK[2] + Math.cos(a) * R * 0.86); }, (u, v, _p, d) => { d.c.copy(ivory).lerp(celery, 0.35 + 0.4 * ramp(0.2, -0.8, Math.sin(u * TAU))); d.grain = K.coat; d.tip = (0.35 + 0.65 * ramp(-0.5, 0.2, Math.sin(u * TAU))) * (1 - ramp(0.7, 0.95, v)); }, true);
  h.solid = false; for (let i = 0; i < 22; i++) { const v = 0.1 + 0.8 * (i / 22), a = 1.2 + (r() - 0.5) * 1.1, R = lerp(0.46, 0.30, ramp(0, 0.85, v)), x = NECK[0] + neckAt(v), y = NECK[1] + Math.sin(a) * R * 0.94, z = NECK[2] + Math.cos(a) * R * 0.84; lock([x, y, z], [x - 0.2 - 0.1 * r(), y + 0.075, z + 0.02], 0.055, i % 3 ? ivory : slate, 0.12); }
  h.hold(p => { const f = (p.x - NECK[0]) / LINK; if (f < 0.0) return [B.body, B.neck, ramp(-0.8, 0.05, f)]; const k = Math.min(3, Math.floor(f + 0.5)), q = f + 0.5 - k, j = (n: number) => B.neck + clamp(n, 0, 3); return k >= 3 ? [j(2), j(3), 0.5 + Math.min(0.5, q)] : [j(k - 1), j(k), ramp(0, 1, q)]; });

  // Head: narrow behind the eyes, and all its weight in the great soft muzzle.
  const at = (x: number, y: number, z: number): P3 => [HEAD[0] + x, HEAD[1] + y, HEAD[2] + z], keys: [v: number, x: number, y: number, up: number, down: number, wide: number][] = [[0, -0.15, 0, 0.02, 0.02, 0.02], [0.06, -0.12, 0, 0.19, 0.18, 0.19], [0.17, 0.0, 0.01, 0.29, 0.28, 0.30], [0.32, 0.20, 0.03, 0.31, 0.30, 0.36], [0.46, 0.40, 0.0, 0.26, 0.28, 0.37], [0.58, 0.55, -0.05, 0.25, 0.25, 0.44], [0.70, 0.70, -0.09, 0.29, 0.25, 0.56], [0.82, 0.86, -0.12, 0.30, 0.25, 0.60], [0.92, 0.99, -0.14, 0.24, 0.20, 0.55], [0.97, 1.04, -0.15, 0.15, 0.13, 0.44], [1, 1.065, -0.15, 0.01, 0.01, 0.2]];
  const key = (v: number, n: number) => { let i = 0; while (i < keys.length - 2 && keys[i + 1][0] < v) i++; const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], e = keys[Math.min(keys.length - 1, i + 2)], w = c[0] - b[0], t = clamp((v - b[0]) / w, 0, 1), m0 = i ? ((c[n] - a[n]) / (c[0] - a[0])) * w : (c[n] - b[n]), m1 = i < keys.length - 2 ? ((e[n] - b[n]) / (e[0] - b[0])) * w : (c[n] - b[n]); return (2 * t * t * t - 3 * t * t + 1) * b[n] + (t * t * t - 2 * t * t + t) * m0 + (3 * t * t - 2 * t * t * t) * c[n] + (t * t * t - t * t) * m1; };
  const skull = (v: number, a: number, p: THREE.Vector3, out = 0) => { const n = Math.sin(a), c = Math.cos(a); return p.set(...at(key(v, 1), key(v, 2) + pw(n, 0.86) * (key(v, n > 0 ? 3 : 4) + out), pw(c, 0.86) * (key(v, 5) + out))); };
  h.solid = true; h.sheet(22, 25, (u, v, p) => { skull(v, -Math.PI / 2 + u * TAU, p); }, (u, v, _p, d) => { const n = Math.sin(-Math.PI / 2 + u * TAU), soft = ramp(0.52, 0.68, v); d.c.copy(ivory).lerp(celery, 0.3 + 0.4 * ramp(0.1, -0.9, n)).lerp(cool, 0.35 * soft); d.grain = K.coat; d.tip = -soft; d.glow = 0.07 + 0.17 * soft; }, true);
  h.solid = false;
  // Nostrils, wide apart, and the line of a mouth that turns down.
  { const p = V(); for (const s of [1, -1]) { skull(0.93, Math.PI / 2 - s * 1.06, p); h.turned([[0.001, -0.05], [0.05, -0.035], [0.066, 0], [0.05, 0.035], [0.001, 0.05]], 9, paint(ink, K.plain), q => { q.set(p.x - 0.005 + q.x * 0.8, p.y + q.z * 0.62 + q.x * 0.3, p.z + q.y * 0.9 + s * q.z * 0.3); }); } }
  { const line: P3[] = [], p = V(); for (let i = 0; i <= 20; i++) { const k = i / 10 - 1; skull(0.955 - 0.25 * Math.pow(Math.abs(k), 2), -Math.PI / 2 + k * 1.22, p, 0.024); line.push([p.x, p.y + 0.01 - 0.045 * k * k, p.z]); } h.limb(line, v => 0.012 + 0.012 * Math.sin(v * Math.PI), 28, 4, paint(ink, K.plain, 0.12), false); }
  h.hold(B.head);
  // The lower lip, a full one, and the dark behind it that only a yawn shows.
  h.solid = true; h.sheet(16, 9, (u, v, p) => { const a = u * TAU, e = lerp(0.05, Math.PI, v), R = Math.sin(e); p.set(...at(0.70 + Math.cos(a) * R * 0.30, -0.33 - Math.cos(e) * (Math.cos(e) > 0 ? 0.13 : 0.05), Math.sin(a) * R * 0.45)); }, (_u, v, _p, d) => { d.c.copy(cool).lerp(ivory, 0.3); if (v > 0.62) d.c.copy(ink); d.grain = K.plain; d.glow = 0.03; }, true);
  h.solid = false; h.sheet(12, 6, (u, v, p) => { const a = u * TAU, R = Math.sin(v * Math.PI * 0.5), c = Math.cos(a); p.set(...at(0.72 + c * R * 0.235, -0.258 + 0.035 * (1 - R * R) - 0.02 * Math.exp(-Math.pow(Math.sin(a) * R * 4, 2)), Math.sin(a) * R * (0.31 - 0.05 * c))); }, (_u, v, _p, d) => { d.c.copy(slate).multiplyScalar(0.55).lerp(HUE.jade, 0.35 * (1 - v)).lerp(ink, ramp(0.6, 0.85, v)); d.grain = K.plain; d.glow = 0.05; }, true); h.hold(B.jaw);
  // Cheeks that stretch from the upper lip to the lower, and the dark behind them.
  for (const [k, c, from] of [[1, null, 1.05], [0.9, ink, 0.55]] as const) h.sheet(14, 5, (u, v, p) => { const a = lerp(from, 2 * Math.PI - from, u), w = lerp(1, 0.94 - 0.10 * Math.sin(v * Math.PI), Math.min(1, v * 3)); p.set(...at(0.68 + Math.cos(a) * 0.30 * k * w, lerp(-0.20, -0.36, v), Math.sin(a) * 0.45 * k * w)); }, (u, v, _p, d) => { d.c.copy(c ?? cool); if (!c) d.c.lerp(ink, 0.75 * ramp(0.10, 0.02, Math.min(u, 1 - u))); d.grain = K.plain; d.glow = c ? 0 : 0.05; }).hold(p => [B.head, B.jaw, ramp(HEAD[1] - 0.21, HEAD[1] - 0.35, p.y)]);
  // The roof of it.
  h.sheet(12, 4, (u, v, p) => { const a = u * TAU, R = v; p.set(...at(0.68 + Math.cos(a) * R * 0.30, -0.30 + 0.12 * (1 - R * R), Math.sin(a) * R * 0.45)); }, paint(ink, K.plain), true).hold(B.head);

  // Eyes. Each is made looking along z, then turned to its place.
  const M = new THREE.Matrix4(); for (const s of [1, -1]) {
    const i = s > 0 ? 0 : 1, put = (o: Heap, bone: number) => { h.add(o, M.copy(eyeSeat(s)).setPosition(...at(EYE[0], EYE[1], s * EYE[2]))); h.hold(bone); }, ball = (R: number, v0: number, v1: number, cols: number, rows: number, c: (v: number, d: { c: THREE.Color; glow: number }) => void, up = false) => { const o = new Sewn(); o.sheet(cols, rows, (u, v, p) => { const e = lerp(v0 + 0.03, v1, v), a = -u * TAU, k = Math.sin(e) * R, q = Math.cos(e) * R; if (up) p.set(Math.cos(a) * k, q, Math.sin(a) * k); else p.set(Math.cos(a) * k, Math.sin(a) * k, q); }, (_u, v, _p, d) => { d.grain = K.plain; c(v, d); }, true); return o; };
    put(ball(EYE_R, 0, 2, 12, 10, (v, d) => { const e = v * 2; d.c.copy(e < 0.36 ? ink : e < 0.68 ? HUE.jade : ivory); d.glow = e < 0.36 ? 0 : 0.16; }), B.ball + i);
    { const o = new Sewn(); o.turned([[0.001, -0.03], [0.026, 0], [0.001, 0.03]], 5, paint(silver, K.plain, 0, 0.8), p => p.add(V(-0.045 * s, 0.05, EYE_R * 0.87))); put(o, B.ball + i); }
    const lid = ball(EYE_R * 1.12, 0, Math.PI / 2 + 0.05, 14, 6, (v, d) => { d.c.copy(cool).lerp(slate, 0.20 + 0.4 * v); d.glow = 0.10 + 0.12 * v; if (v > 0.93) d.c.copy(ink); }, true);
    // A thick fringe of lashes: shut, they are what you see of the eye.
    for (let k = 0; k < 6; k++) { const a = Math.PI / 2 + (k - 2.5) * 0.36, c = Math.cos(a), n = Math.sin(a), R = EYE_R * 1.12; lid.limb([[c * R, 0, n * R], [c * R * 1.25, -0.03, n * R * 1.28], [c * R * 1.5, 0.0, n * R * 1.42]], v => 0.017 * (1 - 0.7 * v), 3, 4, paint(ink, K.plain, 1), false); }
    { const line: P3[] = []; for (let k = 0; k <= 10; k++) { const a = Math.PI * (0.02 + 0.96 * k / 10); line.push([Math.cos(a) * EYE_R * 1.13, 0, Math.sin(a) * EYE_R * 1.13]); } lid.limb(line, () => 0.018, 10, 4, paint(ink, K.plain, 1), false); } put(lid, B.lid + i);
    put(ball(EYE_R * 1.07, Math.PI * 0.66, Math.PI, 12, 4, (_v, d) => { d.c.copy(cool).lerp(slate, 0.2); }, true), B.head);
  }
  // A forelock, combed by the same wind as the grass.
  for (let i = 0; i < 13; i++) { const z = (i / 12 - 0.5) * 0.3, l = 0.3 + 0.22 * r(); lock(at(-0.02 + 0.05 * r(), 0.24, z), at(0.12 + l * 0.7, 0.25 + 0.07 * r(), z * 1.7), 0.045, i % 3 === 1 ? slate : ivory, 0.25, 0.3); } h.hold(B.lock);

  // Ears: pleated fans on a short stalk, wide open to the breeze, shut in sleep. Out along z, their face where the face looks.
  for (const s of [1, -1]) {
    const e = at(EAR[0], EAR[1], s * EAR[2]), F = 7; h.limb([[e[0], e[1] - 0.06, e[2] - s * 0.08], [e[0], e[1], e[2]], [e[0] - 0.01, e[1] + 0.02, e[2] + s * 0.16]], v => 0.075 - 0.03 * v, 4, 7, paint(ivory.clone().lerp(cool, 0.4), K.plain));
    h.solid = true; h.sheet(F * 6, 5, (u, v, p) => { const a = (u - 0.5) * 2.05, R = lerp(0.12, 0.86, v) * (1 - 0.09 * Math.pow(Math.abs(u - 0.5) * 2, 2)) * (1 + 0.035 * v * Math.cos(u * F * TAU)), f = Math.cos(u * F * TAU) * 0.055 * (0.25 + 0.75 * v); p.set(e[0] - Math.sin(a) * R, e[1] + 0.02 + f - 0.10 * v * v, e[2] + s * Math.cos(a) * R); }, (u, v, _p, d) => { d.c.copy(ivory); d.grain = K.ear; d.tip = u * F + 0.25; d.sway = v; }); h.solid = false; h.hold(B.ear + (s > 0 ? 0 : 1));
  }

  // Tail: a rope with a broom at the end.
  h.solid = true; h.limb([[TAIL[0] + 0.12, TAIL[1] + 0.02, TAIL[2] - 0.06], [TAIL[0], TAIL[1], TAIL[2]], [TAIL[0], TAIL[1] - TL * 1.5, TAIL[2]], [TAIL[0], TAIL[1] - TL * 2.7, TAIL[2]]], v => 0.085 - 0.045 * v, 14, 6, (_u, _v, _p, d) => { d.c.copy(ivory).lerp(cool, 0.2); d.grain = K.limb; d.tip = 0.9; }); h.solid = false;
  for (let i = 0; i < 12; i++) { const a = i * 2.4, k = 0.04 + 0.05 * r(), y = TAIL[1] - TL * 2.5; lock([TAIL[0], y, TAIL[2]], [TAIL[0] + Math.cos(a) * k * 2.2, y - 0.34 - 0.16 * r(), TAIL[2] + Math.sin(a) * k * 2.2], 0.06, i % 2 ? slate : ivory, 0.3, 0); }
  h.hold(p => { const f = clamp((TAIL[1] - p.y) / TL, 0, TAILS - 1.001), k = Math.floor(f); return [B.tail + k, B.tail + Math.min(TAILS - 1, k + 1), ramp(0.25, 1, f - k)]; });

  // Legs, hanging straight: thigh, shin, and a broad soft foot. Each joint is a knob, so a deep fold never shows a crease.
  LEGS.forEach(([x, z], i) => {
    const near = i < 2, hind = i % 2 === 1, b = B.leg + i * 3, k = HIP - THIGH, a = k - SHIN, cut = near ? 1 : 0.75, coat = (low: number) => (_u: number, v: number, _p: THREE.Vector3, d: { c: THREE.Color; tip: number; grain: number }) => { d.c.copy(ivory).lerp(celery, 0.45).lerp(cool, near ? 0.12 : 0.6).lerp(slate, low * 0.55 * ramp(0.35, 1, v)); d.grain = K.limb; d.tip = low ? 0 : 0.9 * (1 - ramp(0.45, 0.72, v)); }; Heap.fine = cut; h.solid = true;
    h.limb([[x, HIP + 0.02, z], [x, HIP - THIGH * 0.5, z], [x, k, z]], v => (hind ? 0.26 : 0.2) * Math.exp(-Math.pow(v / 0.15, 2)) + 0.17 - 0.06 * v + 0.03 * Math.exp(-Math.pow((v - 0.4) / 0.2, 2)), 16, 9, coat(0), false).hold(b);
    h.limb([[x, k, z], [x, k - SHIN * 0.5, z], [x, a, z]], v => 0.115 + 0.035 * Math.exp(-Math.pow((v - 0.22) / 0.16, 2)) - 0.022 * v, 12, 8, coat(1), false); h.solid = false; h.sheet(10, 6, (u, v, p) => { const e = lerp(0.05, Math.PI, v), t = u * TAU, R = Math.sin(e); p.set(x + Math.cos(t) * R * 0.17, k - Math.cos(e) * 0.2, z - Math.sin(t) * R * 0.17); }, (_u, _v, _p, d) => { d.c.copy(cool).lerp(slate, 0.25); d.grain = K.limb; }, true);
    for (let j = 0; j < (near ? 7 : 4); j++) { const t = 2.2 + (j / 6) * 2; lock([x + Math.cos(t) * 0.1, k - 0.05, z + Math.sin(t) * 0.1], [x + Math.cos(t) * 0.24, k - 0.3 - 0.1 * r(), z + Math.sin(t) * 0.18], 0.05); } h.hold(b + 1);
    h.solid = true; h.sheet(12, 7, (u, v, p) => { const t = u * TAU, q = [[0.001, 0.05], [0.13, 0.04], [0.18, -0.08], [0.27, -0.19], [0.30, -0.24], [0.27, -SOLE], [0.12, -SOLE], [0.001, -SOLE]][Math.round((1 - v) * 7)]; p.set(x + 0.08 * (q[1] < -0.1 ? 1 : 0.4) + Math.cos(t) * q[0] * 1.1, a + q[1], z - Math.sin(t) * q[0] * 0.95); }, (_u, _v, p, d) => { d.c.copy(slate).lerp(cool, 0.3 + 0.5 * ramp(a - 0.2, a, p.y)); d.grain = K.limb; }, true);
    h.solid = false; for (let j = 0; j < 3; j++) { const t = (j - 1) * 0.72; h.sheet(6, 4, (u, v, p) => { const e = lerp(0.08, Math.PI, v), q = u * TAU, R = Math.sin(e); p.set(x + 0.08 + Math.cos(t) * 0.30 + Math.cos(q) * R * 0.11, a - 0.18 - Math.cos(e) * 0.085, z + Math.sin(t) * 0.27 - Math.sin(q) * R * 0.09); }, paint(slate.clone().lerp(cobalt, 0.35), K.plain), true); }
    for (let j = 0; j < (near ? 9 : 5); j++) { const t = j * 0.72; lock([x + Math.cos(t) * 0.09, a + 0.14, z + Math.sin(t) * 0.09], [x + Math.cos(t) * 0.24, a - 0.13 - 0.05 * r(), z + Math.sin(t) * 0.22], 0.055, ivory, 0.08); } h.hold(b + 2); Heap.fine = 1;
  });
  return h.build();
}
/** An eye looks up, forwards and out to its side, so that it is seen whether the head hangs or lies. The line of its lid is given outright: from the inner corner outwards and down, which is tired and kind; the other way it would be cross. */
function eyeSeat(s: number) { const z = V(0.52, 0.56, s * 0.62).normalize(), x = V(0.34, -0.06, s); x.addScaledVector(z, -x.dot(z)).normalize().multiplyScalar(-s); return new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z); }

/* ------------------------------------------------------------------ acting */

/** A pose of neck and head: which way each link points, where the face looks and where its crown is. */
type Hold2 = readonly [P3, P3, P3, P3, P3];
const DOZE: Hold2 = [[0.84, 0.02, 0.5], [0.8, -0.34, 0.48], [0.6, -0.7, 0.44], [0.30, -0.90, 0.30], [0.62, 0.42, 0.66]];
const HARK: Hold2 = [[0.66, 0.6, 0.44], [0.42, 0.86, 0.3], [0.2, 0.95, 0.3], [-0.42, -0.06, 0.9], [0.06, 1, 0.08]];
const REST: Hold2 = [[0.34, -0.02, 0.94], [0.1, -0.05, 0.99], [-0.04, -0.20, 0.97], [-0.08, -0.36, 0.92], [0.02, 0.92, 0.36]];
const YAWN: Hold2 = [[0.72, 0.32, 0.6], [0.5, 0.56, 0.66], [0.3, 0.5, 0.8], [0.24, 0.42, 0.86], [-0.1, 0.9, -0.42]];
const X = V(1, 0, 0), D = V(), U0 = V(), F = V(), Y = V(), Z = V(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), G = V(), KNEE = V(), POLE = V(), E = new THREE.Euler();
/** Turns a bone so that its x axis points along `f` and its y axis as near to `u` as it can. */
const face = (b: THREE.Bone, f: THREE.Vector3, u: THREE.Vector3) => { F.copy(f).normalize(); Y.copy(u).addScaledVector(F, -u.dot(F)).normalize(); Z.crossVectors(F, Y); b.quaternion.setFromRotationMatrix(M4.makeBasis(F, Y, Z)); };
/** A limb bone hangs along its own -y; this points it along `d`. */
const hang = (b: THREE.Bone, d: THREE.Vector3) => { Y.copy(d).normalize().negate(); F.copy(X).addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(F, Y); b.quaternion.setFromRotationMatrix(M4.makeBasis(F, Y, Z)); };
const mixTo = (out: THREE.Vector3, i: number, w: readonly number[]) => { out.set(0, 0, 0); for (let k = 0; k < 4; k++) if (w[k]) { const p = [DOZE, HARK, REST, YAWN][k][i]; out.x += p[0] * w[k]; out.y += p[1] * w[k]; out.z += p[2] * w[k]; } return out; };

class Trestle {
  mesh: THREE.SkinnedMesh; private b: THREE.Bone[]; private hide: Hide; private mid: number; private top: number; private long: number; private wide: number; private bones: THREE.Skeleton; private w = [1, 0, 0, 0]; private eyeQ: THREE.Quaternion[]; /** how far apart from the others it is in time */ private own: number; private big: number; private ears: number; private droop: number;
  constructor(private o: Solid, readonly i: number, n: number, g: THREE.BufferGeometry) {
    const r = rng(n * 53 + 7); this.wide = o.w / (HALF * 2); this.hide = hide(n * 1.37 + r(), this.wide); this.mid = o.x + o.w / 2; this.top = o.y + o.h; this.own = r() * 40; this.big = 0.96 + 0.16 * r(); this.ears = 0.88 + 0.26 * r(); this.droop = (r() - 0.5) * 0.3;
    // Those that stand over deeper ground have longer legs.
    let floor = this.top - 2.6; for (const q of level.solids) if (q.kind === 'ground' && q.x <= this.mid && q.x + q.w >= this.mid) floor = q.y + q.h; this.long = (ROLL.rise + this.top - floor + HIP - SOLE) / 7.11; this.foot = floor - this.top + SOLE;
    const m = (this.mesh = new THREE.SkinnedMesh(g, this.hide.mat)), rest: [number, P3][] = []; rest[B.body] = [-1, [0, 0, 0]]; rest[B.hem] = [B.body, [0, -0.04, 0.72]]; for (let k = 0; k < 3; k++) rest[B.neck + k] = [-1, [NECK[0] + k * LINK, NECK[1], NECK[2]]]; rest[B.head] = [-1, HEAD]; const on = (p: P3, s = 1): [number, P3] => [B.head, [p[0], p[1], p[2] * s]];
    rest[B.jaw] = on(JAW); rest[B.lock] = on([0, 0.22, 0]); [1, -1].forEach((s, k) => { rest[B.ear + k] = on(EAR, s); rest[B.ball + k] = rest[B.lid + k] = on(EYE, s); }); for (let k = 0; k < TAILS; k++) rest[B.tail + k] = k ? [B.tail + k - 1, [0, -TL, 0]] : [-1, TAIL]; LEGS.forEach(([x, z], k) => { rest[B.leg + k * 3] = [-1, [x, HIP, z]]; rest[B.leg + k * 3 + 1] = [-1, [x, HIP - THIGH, z]]; rest[B.leg + k * 3 + 2] = [-1, [x, HIP - THIGH - SHIN, z]]; });
    this.b = Array.from({ length: BONES }, () => new THREE.Bone()); rest.forEach(([p, at], k) => { this.b[k].position.set(...at); (p < 0 ? m : this.b[p]).add(this.b[k]); }); m.updateMatrixWorld(true); this.bones = new THREE.Skeleton(this.b); m.bind(this.bones); this.eyeQ = [1, -1].map(s => new THREE.Quaternion().setFromRotationMatrix(eyeSeat(s)));
    m.boundingSphere = new THREE.Sphere(V(0.3, -3.4, -0.5), 5.6); m.castShadow = m.receiveShadow = true; m.position.set(this.mid, this.top, 0); const { full, low } = g.userData; m.onBeforeShadow = () => g.setDrawRange(full, low); m.onAfterShadow = () => g.setDrawRange(0, full);
  }
  private foot: number;
  /** `night`: where the middle of the rolling night is. `rider`: the hero's height, if he stands here. */
  update(night: number, t: number, hx: number, rider: number | null) {
    const { b, w } = this, m = this.mesh; m.visible = Math.abs(this.mid - hx) < 27; if (!m.visible) return;
    const d = night - this.mid, high = standing(this.o, night), T = t + this.own, up = high / ROLL.rise; m.position.y = rider ?? this.top + high;
    // How fast it is going down (1) or up (-1): cloth, ears and tail lag behind.
    const move = 4 * up * (1 - up) * (d < 0 ? 1 : -0.55), land = d > -6.6 && d < 0 ? Math.exp(-(d + 6.6) * 1.1) * Math.sin((d + 6.6) * 3.6) : 0, down = ramp(-9.6, -5.6, d) * (1 - ramp(6, 9.5, d)), hark = ramp(-17.5, -13.5, d) * (1 - ramp(-10.6, -7.6, d)), yawn = ramp(5.6, 8, d) * (1 - ramp(10.5, 13, d)), sleep = ramp(-6.6, -3.4, d) * (1 - ramp(5, 7.5, d)), air = Math.sin(T * 1.25), breath = 0.5 + 0.5 * air;
    // Dozing on its feet: the head sinks, sinks, and is caught again.
    const c = (T * 0.13) % 1, nod = c < 0.8 ? ramp(0.1, 0.8, c) : 1 - ramp(0.8, 0.9, c), idle = 1 - Math.max(hark, down, yawn);
    w[1] = hark; w[3] = yawn; w[2] = Math.max(0, down * (1 - yawn)); w[0] = Math.max(0, 1 - w[1] - w[2] - w[3]);
    b[B.body].scale.set(this.wide, 1 + (0.03 + 0.035 * sleep) * breath + 0.10 * land, 1 + (0.008 + 0.012 * sleep) * breath + 0.02 * land); b[B.hem].rotation.x = -0.04 - 0.75 * Math.max(0, move) + 0.10 * Math.min(0, move) - 0.5 * Math.max(0, land) - 0.05 * (1 + Math.sin(T * 1.1)) * (1 - down);
    // Neck and head.
    G.set(NECK[0] + (this.wide - 1) * HALF, NECK[1] + 0.02 * breath, NECK[2]); for (let k = 0; k < 3; k++) { mixTo(D, k, w); D.y += (0.05 * air - 0.10 * nod * k + this.droop * 0.3) * idle + 0.45 * move * (0.4 + 0.3 * k) + 0.05 * air * sleep; D.z += 0.07 * Math.sin(T * 0.37 + k) * idle; const j = b[B.neck + k]; j.position.copy(G); U0.set(-0.25 * w[0], 1, 0.12 * k * w[2]); face(j, D, U0); G.addScaledVector(F, LINK); }
    mixTo(D, 3, w); mixTo(U0, 4, w); D.y += -0.22 * nod * idle + 0.5 * move + 0.05 * air * sleep; D.x += 0.25 * Math.sin(T * 0.31) * idle + 0.06 * Math.sin(T * 9) * hark; D.z += 0.2 * idle * (1 - nod); const head = b[B.head]; head.position.copy(G); face(head, D, U0); head.scale.setScalar(this.big);
    b[B.jaw].rotation.z = -0.06 - 0.03 * breath - 0.12 * w[0] - 0.72 * yawn - 0.05 * sleep * breath - 0.25 * Math.max(0, move); b[B.lock].rotation.z = 0.35 * move + 0.08 * Math.sin(T * 1.7) * idle;
    // Ears fan slowly by day; they stand up to listen, stream up as it sinks, and fold shut over its cheeks in sleep.
    for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, e = b[B.ear + k], fan = Math.sin(T * 1.6 - k * 0.5), shut = clamp(0.92 * sleep + 0.5 * yawn, 0, 1); E.set(s * (0.30 * idle + 0.28 * fan * idle - 0.35 * hark - 0.95 * Math.max(0, move) + 0.95 * sleep + 0.25 * yawn), s * (0.75 * sleep + 0.35 * yawn), 1.15 * hark, 'YXZ'); e.quaternion.setFromEuler(E); e.scale.set(this.ears * lerp(1, 0.26, shut), lerp(1, 1.25, shut), this.ears * lerp(1, 0.96, shut)); }
    const wink = (T * 0.23) % 1 < 0.02 ? 1 : 0, lids = lerp(lerp(0.08 + 0.42 * nod + 0.5 * wink, -0.55, hark), 0.86, Math.max(sleep, yawn, 0.5 * down * (1 - sleep)));
    for (let k = 0; k < 2; k++) { const q = this.eyeQ[k], r = (bone: THREE.Bone, x: number, y: number) => { E.set(x, y, 0, 'XYZ'); bone.quaternion.copy(q).multiply(Q.setFromEuler(E)).multiply(Q.copy(q).invert()); }; r(b[B.lid + k], lids + (k ? 0.05 : -0.04), 0); r(b[B.ball + k], 0.12 * w[0] - 0.05 * hark, 0.2 * Math.sin(T * 0.5) * idle); }
    // Tail.
    b[B.tail].position.x = TAIL[0] * this.wide; for (let k = 0; k < TAILS; k++) b[B.tail + k].rotation.set(0.10 * Math.sin(T * 0.8 - k * 0.8), 0, (k ? -0.02 : -0.42) - (0.24 * Math.sin(T * 1.05 - k * 0.8) + 0.05) * (1 - 0.6 * down) - 0.75 * Math.max(0, move) + 0.25 * Math.min(0, move) - (k === 1 ? 0.35 : 0) * down);
    // Feet stay where they are; knees go back and away from us, so that a fold never hides the cut.
    const A = THIGH * this.long, S = SHIN * this.long; LEGS.forEach(([x, z], k) => {
      const hip = b[B.leg + k * 3], shin = b[B.leg + k * 3 + 1], foot = b[B.leg + k * 3 + 2], lead = k % 2 ? 0 : 1, stir = idle * 0.05 * Math.sin(T * 0.43 + k * 1.9); P.set(x + (this.wide - 1) * HALF * Math.sign(x), HIP, z); G.set(P.x + 0.10 + 0.25 * lead * (1 - up) + (k > 1 ? -0.22 : 0), this.foot - m.position.y + this.top, z - (k > 1 ? 0.25 : 0.02)); D.subVectors(G, P); const L = Math.min(D.length(), (A + S) * 0.9995); D.normalize();
      const q = (A * A - S * S + L * L) / (2 * L), off = Math.sqrt(Math.max(0, A * A - q * q)); POLE.set(k % 2 ? -0.2 : -0.6, 0, k % 2 ? -0.98 : k > 1 ? -0.85 : -0.8 + stir); POLE.addScaledVector(D, -POLE.dot(D)).normalize(); KNEE.copy(P).addScaledVector(D, q).addScaledVector(POLE, off);
      hip.position.copy(P); hang(hip, U0.subVectors(KNEE, P)); hip.scale.set(1, this.long, 1); shin.position.copy(KNEE); hang(shin, U0.subVectors(G, KNEE)); shin.scale.set(1, this.long, 1); foot.position.copy(G); foot.rotation.set(0, 0.25, 0);
    });
    this.hide.lit.value = ramp(-7.2, -2.4, d) * (1 - ramp(6.5, 9, d));
  }
  dispose() { this.bones.dispose(); }
}

/** All of them. `night` is where the middle of the rolling night is drawn this frame. */
export function createHerd() {
  const group = new THREE.Group(), g = beast(), all = level.solids.map((o, i) => ({ o, i })).filter(q => q.o.kind === 'trestle').map(({ o, i }, n) => new Trestle(o, i, n, g)); group.name = 'trestles';
  for (const a of all) group.add(a.mesh); g.addEventListener('dispose', () => { for (const a of all) a.dispose(); });
  return { group, update(night: number, t: number, hx: number, hy: number, ride: number) { for (const a of all) a.update(night, t, hx, a.i === ride ? hy : null); } };
}
