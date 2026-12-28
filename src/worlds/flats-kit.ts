/** Building blocks of The Still Flats: a compact triangle collector, one material for every craft, and a carpenter who works in either half of the mirror. */
import * as THREE from 'three';
import { enliven } from '../art';
import { NOISE } from './noon-kit';

export type P3 = [number, number, number];
export type ColFn = (x: number, y: number, z: number, out: THREE.Color) => void;
export type Ink = THREE.Color | ColFn;
export const C = (c: THREE.ColorRepresentation) => new THREE.Color(c);
export const { lerp, clamp, smoothstep } = THREE.MathUtils;
export const h1 = (n: number) => { const s = Math.sin(n * 91.345 + 17.13) * 47453.5453; return s - Math.floor(s); };

/** What a surface is made of. The material draws the detail. */
export const K = { plain: 0, wood: 1, brick: 2, crystal: 3, pane: 4, cloth: 5, plaster: 6, ruin: 7, beads: 8, lamp: 9, net: 10, glass: 11, /** a pane that stays dark until the bell has rung */ dark: 12, /** needles that hurt: the one paint the noon has not taken */ thorn: 13 } as const;
/** Paints. By night they are themselves; by day the sun has turned light ones to paper and dark ones to cobalt. */
export const P = {
  salt: C(0xf6ecdf), saltCool: C(0xc9c8e6), saltDeep: C(0x8f8fc8), timber: C(0xb07a62), timberDark: C(0x5c3a5e), timberPale: C(0xdcae86), ink: C(0x140f38),
  rose: C(0xe85f8e), teal: C(0x2ab0b0), violet: C(0x7f5be6), plum: C(0x9a3f8a), indigo: C(0x5a62d8), sand: C(0xeab98c), sea: C(0x2f9ad0), cream: C(0xfbe3c4), brick: C(0xe09a78), moss: C(0x39c79a),
  lamp: C(0xffa04a), warm: C(0xffc678), cyan: C(0x6fe9ff), pink: C(0xff7fc8), lilac: C(0xb79aff),
};
export const WALLS = [P.rose, P.teal, P.violet, P.sand, P.plum, P.indigo], HULLS = [P.plum, P.teal, P.violet, P.rose, P.sea];

/** Growing triangle soup in tight arrays: place, normal, colour, craft (kind, glow, sway, seed) and grain. */
export class Soup {
  n = 0; private cap = 6000; private p = new Float32Array(this.cap * 3); private u = new Float32Array(this.cap * 2); private no = new Int8Array(this.cap * 4); private c = new Uint8Array(this.cap * 4); private k = new Uint8Array(this.cap * 4);
  private grow() {
    this.cap *= 2; const g = <T extends Float32Array | Int8Array | Uint8Array>(a: T, size: number) => { const b = new (a.constructor as new (n: number) => T)(this.cap * size); b.set(a as never); return b; };
    this.p = g(this.p, 3); this.u = g(this.u, 2); this.no = g(this.no, 4); this.c = g(this.c, 4); this.k = g(this.k, 4);
  }
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, r: number, g: number, b: number, kind: number, glow: number, sway: number, seed: number, u: number, v: number) {
    if (this.n >= this.cap) this.grow(); const i = this.n++, j = i * 4;
    this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.u[i * 2] = u; this.u[i * 2 + 1] = v;
    this.no[j] = nx * 127; this.no[j + 1] = ny * 127; this.no[j + 2] = nz * 127; this.c[j] = Math.min(255, r * 255); this.c[j + 1] = Math.min(255, g * 255); this.c[j + 2] = Math.min(255, b * 255); this.c[j + 3] = 255;
    this.k[j] = kind; this.k[j + 1] = Math.min(255, glow * 64); this.k[j + 2] = Math.min(255, sway * 255); this.k[j + 3] = seed;
  }
  build() {
    const g = new THREE.BufferGeometry(), n = this.n, at = (k: string, a: THREE.TypedArray, size: number, norm = false) => g.setAttribute(k, new THREE.BufferAttribute(a.slice(0, n * size), size, norm));
    at('position', this.p, 3); at('normal', this.no, 4, true); at('color', this.c, 4, true); at('aK', this.k, 4); at('aU', this.u, 2); return g;
  }
}
/** One soup per stretch of x, so that stretches off the screen are not drawn. */
export class Stretches {
  m = new Map<number, Soup>(); constructor(public size = 34) {}
  at(x: number) { const k = Math.floor(x / this.size); let s = this.m.get(k); if (!s) this.m.set(k, (s = new Soup())); return s; }
  build(mat: THREE.Material, into: THREE.Object3D) { for (const s of this.m.values()) { const o = new THREE.Mesh(s.build(), mat); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; into.add(o); } this.m.clear(); }
}

/* ------------------------------------------------------------------ the material */

const VERT = /* glsl */ `
  attribute vec4 aK; attribute vec2 aU; varying vec4 vK; varying vec2 vU;`;
const SWAY = /* glsl */ `
  vK = aK; vU = aU;
  if (aK.z > 0.5) { float s = aK.z / 255.0, q = aK.w * 0.0246;
    if (aK.x > 4.5 && aK.x < 5.5 || aK.x > 7.5 && aK.x < 8.5) { float ph = position.x * 0.7 + position.z * 0.5; transformed += s * vec3(sin(uTime * 1.2 + ph) + 0.45 * sin(uTime * 2.7 + ph * 2.1 + position.y), 0.18 * sin(uTime * 1.9 + ph), 0.6 * cos(uTime * 1.05 + ph)); }
    else transformed += s * vec3(0.35 * sin(uTime * 0.6 + q), sin(uTime * 0.95 + q), 0.0); }`;
/** The mirrored half trembles a little, more the deeper it hangs. */
const TREMBLE = /* glsl */ `
  if (wp0.y < -0.01) { float k = min(1.0, -wp0.y * 0.5); wp0.x += k * (0.030 * sin(wp0.y * 2.6 + uTime * 1.5 + wp0.z * 0.5) + 0.016 * sin(wp0.y * 7.0 - uTime * 2.1)); }
  vWP = wp0.xyz;`;
const FRAG = /* glsl */ `
  varying vec4 vK; varying vec2 vU; uniform float uTime; float gBump, gWet; vec3 gGlow; ${NOISE}
  vec3 hollow(vec3 c, float k){ return mix(c, vec3(0.030, 0.024, 0.085), k); }`;
/** Runs on the plain paint, before the noon bleaches it. */
const CRAFT = /* glsl */ `
  { int kd = int(vK.x + 0.5); float sd = floor(vK.w + 0.5) * 0.37; vec3 q = diffuseColor.rgb; gBump = 0.0; gGlow = q * (vK.y / 64.0);
    if (kd == 1) { float g = vn(vec2(vU.x * 0.9 + sd, vU.y * 30.0 + sd * 3.0)), r = vn(vec2(vU.x * 0.4 + sd, vU.y * 6.0)), cr = smoothstep(0.07, 0.0, abs(vn(vec2(vU.x * 0.45 + sd, vU.y * 9.0 + sd)) - 0.5)); q *= 0.70 + 0.30 * g + 0.24 * r; q = hollow(q, cr * 0.5); gBump = g * 0.012 - cr * 0.02; }
    else if (kd == 2 || kd == 7 || kd == 6) {
      vec2 b = vU / vec2(0.92, 0.4); b += 0.05 * (vec2(vn(vU * 2.3 + sd), vn(vU * 2.1 - sd)) - 0.5); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 id = floor(b), f = fract(b); float h = h21(id + sd), ex = min(f.x, 1.0 - f.x) * 0.92, ey = min(f.y, 1.0 - f.y) * 0.4, joint = smoothstep(0.045, 0.012, min(ex, ey) + 0.012 * vn(vU * 13.0)), n = fbm(vU * 3.0 + sd);
      if (kd == 6) { float peel = smoothstep(0.60, 0.66, fbm(vU * 0.8 + sd * 1.7) + 0.05 * n); q *= 0.86 + 0.26 * n; q = mix(q, vec3(0.80, 0.66, 0.68) * (0.75 + 0.3 * h) * (1.0 - 0.6 * joint), peel); gBump = 0.018 * peel * (1.0 - joint) + 0.006 * n; }
      else { q *= 0.78 + 0.26 * h + 0.16 * n; q = hollow(q, joint * 0.62); gBump = (0.022 * (1.0 - joint) * (0.6 + 0.6 * h) + 0.010 * n);
        if (kd == 7) { float gone = step(0.91, h21(id * 1.7 + sd + 5.0)) * (1.0 - joint), lip = smoothstep(0.55, 0.80, f.y); q = hollow(q, gone * (0.50 + 0.42 * lip)); float run = smoothstep(0.60, 0.78, vn(vec2(vU.x * 1.7 + sd, vU.y * 0.22))) ; q = mix(q, vec3(0.93, 0.90, 0.98), run * 0.5 * (1.0 - joint)); } } }
    else if (kd == 3 || kd == 13) { float n = fbm(vU * 2.2 + sd), st = abs(fract(vU.y * 3.2 + 0.3 * n) - 0.5); q *= 0.80 + 0.35 * n; q = hollow(q, smoothstep(0.42, 0.5, st) * 0.22); gGlow *= 0.30 + 1.3 * n * n + 1.6 * pow(vn(vU * 11.0 + sd + uTime * 0.12), 6.0); gBump = 0.02 * n; }
    else if (kd == 4 || kd == 12) {
      // A lit room behind glass: curtain, a lamp somewhere, and things left on the sill.
      vec2 w = vU; float curtain = smoothstep(0.30, 0.38, abs(w.x - 0.5) + 0.06 * sin(w.y * 4.0 + sd)), pleat = 0.72 + 0.28 * sin(w.x * 46.0), lamp = exp(-dot((w - vec2(0.35 + 0.3 * h21(vec2(sd)), 0.60)) * vec2(1.5, 1.2), (w - vec2(0.35 + 0.3 * h21(vec2(sd)), 0.60)) * vec2(1.5, 1.2)) * 7.0);
      vec3 room = mix(vec3(0.62, 0.17, 0.06), vec3(1.0, 0.62, 0.24), 0.30 + 0.70 * lamp); room = mix(room, vec3(0.95, 0.36, 0.16) * pleat, curtain * 0.72);
      float jar = step(length((w - vec2(0.30 + 0.35 * h21(vec2(sd, 2.0)), 0.13)) * vec2(1.0, 0.8)), 0.11) + step(abs(w.x - 0.30 - 0.35 * h21(vec2(sd, 2.0))), 0.022) * step(w.y, 0.46) + step(length(w - vec2(0.30 + 0.35 * h21(vec2(sd, 2.0)), 0.46)), 0.055); room *= 1.0 - 0.82 * clamp(jar, 0.0, 1.0) * step(0.4, h21(vec2(sd, 7.0)));
      gGlow = room * (vK.y / 64.0) * (0.94 + 0.06 * sin(uTime * 1.3 + sd * 9.0)) * (kd == 12 ? smoothstep(0.35 + 0.4 * h21(vec2(sd, 11.0)), 0.5 + 0.5 * h21(vec2(sd, 11.0)), uDawn) : 1.0); q = vec3(0.05, 0.05, 0.16); }
    else if (kd == 5) { float wv = 0.5 + 0.5 * sin(vU.x * 60.0) * sin(vU.y * 60.0), hem = smoothstep(0.09, 0.06, min(vU.y, 1.0 - vU.y)), band = step(0.72, fract(vU.y * (2.0 + floor(h21(vec2(sd)) * 3.0)))) * step(0.45, h21(vec2(sd, 4.0))); q *= 0.86 + 0.14 * wv; q = mix(q, vec3(0.98, 0.90, 0.84), max(hem * 0.6, band * 0.75)); }
    else if (kd == 8) { vec2 w = vec2(fract(vU.x) - 0.5, vU.y - 0.5); float r = 0.20 + 0.26 * h21(vec2(floor(vU.x), sd)), d = length(w), thread = step(abs(w.y), 0.045); if (d > r && thread < 0.5) discard; float s = sqrt(max(0.0, 1.0 - d * d / (r * r))); q *= d < r ? 0.55 + 0.6 * s : 0.5; gGlow *= d < r ? 0.25 + s * s : 0.12; }
    else if (kd == 10) { vec2 w = abs(fract(vec2(vU.x + vU.y, vU.x - vU.y)) - 0.5); float e = 0.5 - max(w.x, w.y), aa = fwidth(vU.x) + fwidth(vU.y); if (e > 0.045 + aa * 0.6) discard; }
    { float ay = abs(vWP.y) + 0.09 * vn(vWP.xz * 2.7 + sd) - 0.05, near = step(vK.z, 0.5); gWet = smoothstep(0.30, 0.16, ay) * near; float rime = smoothstep(0.12, 0.0, abs(ay - 0.36)) * near, foot = step(abs(vWP.y), 0.025); gWet *= 1.0 - foot; q = mix(q, vec3(0.42, 0.42, 0.62), foot); q *= 1.0 - 0.42 * gWet; q = mix(q, vec3(0.95, 0.93, 0.98), rime * 0.55); }
    diffuseColor.rgb = q; }`;
/** Runs after the noon has bleached the paint: light paints are paper, dark ones cobalt ink. Far things sink into the air. */
const BLEACH = /* glsl */ `
  if (gLife < 0.999) { float l = dot(raw, vec3(0.3, 0.59, 0.11)); vec3 day = mix(vec3(0.115, 0.170, 0.430), vec3(0.93, 0.87, 0.79), smoothstep(0.012, 0.42, l)); day = mix(day, raw, vK.x > 6.5 && vK.x < 7.5 ? 0.42 : vK.x > 2.5 && vK.x < 3.5 ? 0.30 : 0.13); if (vK.x > 12.5) { float y = abs(vWP.y); day = mix(mix(vec3(0.16, 0.07, 0.36), vec3(0.98, 0.72, 0.74), smoothstep(0.03, 0.16, y)), vec3(0.86, 0.035, 0.20), smoothstep(0.14, 0.42, y)); } diffuseColor.rgb = mix(day, diffuseColor.rgb, gLife); }
  float air = 0.10 * smoothstep(3.0, 5.0, -vWP.z) + 0.90 * smoothstep(4.0, 40.0, -vWP.z);`;
const SHINE = /* glsl */ `
  totalEmissiveRadiance += (gGlow + raw * vec3(0.105, 0.075, 0.095)) * gLife * (1.0 - (abs(vK.x - 4.0) < 0.5 || abs(vK.x - 9.0) < 0.5 ? 0.2 : 0.6) * air);
  { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec2 dh = vec2(dFdx(gBump), dFdy(gBump)); dh *= min(1.0, 0.012 / (length(dh) + 1e-5)); float fade = smoothstep(46.0, 24.0, vViewPosition.z); normal = normalize(abs(det) * normal - fade * sign(det) * (dh.x * r1 + dh.y * r2)); }
  // Noon draws every plane apart: tops are paper, fronts are cooler, undersides cobalt.
  { vec3 wn = inverseTransformDirection(normal, viewMatrix); if (vWP.y < 0.0) wn.y = -wn.y; float t = smoothstep(-0.75, 0.70, wn.y - 0.30 * wn.x); diffuseColor.rgb *= mix(mix(vec3(0.36, 0.45, 0.84), vec3(1.10, 1.01, 0.88), t), vec3(1.0), gLife); }
  // The other half is lit as if it stood upright in its own land.
  if (vWP.y < 0.0) { vec3 upv = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz; normal -= 2.0 * dot(normal, upv) * upv; }`;

export function craftMat(p: THREE.MeshStandardMaterialParameters = {}, rim = 0.16) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, ...p }), { rim }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VERT).replace('#include <begin_vertex>', '#include <begin_vertex>' + SWAY).replace('vWP = wp0.xyz;', TREMBLE)
      .replace('#include <shadowmap_vertex>', '#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0\n if (vWP.y < -0.01) vDirectionalShadowCoord[0] = vec4(-9.0, -9.0, -9.0, 1.0);\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FRAG).replace('gLife = lifeAt(vWP.xy);', CRAFT + '\nvec3 raw = diffuseColor.rgb; gLife = 0.0;')
      .replace('#include <roughnessmap_fragment>', BLEACH + '\n#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.34, max(gWet, vK.x > 2.5 && vK.x < 3.5 ? 0.7 : 0.0));')
      .replace('#include <lights_physical_fragment>', SHINE + '\n#include <lights_physical_fragment>')
      .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, mix(vec3(0.60, 0.57, 0.66), vec3(0.022, 0.055, 0.165), gLife), air * mix(0.66, 0.80, gLife) * (abs(vK.x - 4.0) < 0.5 || abs(vK.x - 9.0) < 0.5 ? 0.3 : 1.0));\n#include <opaque_fragment>`);
  };
  const key = 'flats' + rim; m.customProgramCacheKey = () => key; return m;
}

/* ------------------------------------------------------------------ the carpenter */

/** Corners of a box with cut edges, as (corner, axis of the face it lies on), and of a plain box. */
const CUT: [number, number][] = [], FLAT: [number, number][] = [], CUTN: P3[] = [], FLATN: P3[] = [];
{
  const sg = (c: number, a: number) => ((c >> a) & 1 ? 1 : -1), at = ([c, a]: [number, number], k: number): P3 => [0, 1, 2].map(i => sg(c, i) * (i === a ? 1 : 1 - k)) as P3;
  const tri = (list: [number, number][], ns: P3[], t: [number, number][], n: P3, k: number) => { const [A, B, D] = t.map(v => at(v, k)), a = B.map((v, i) => v - A[i]), b = D.map((v, i) => v - A[i]), w = (a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2]; list.push(...(w > 0 ? t : [t[0], t[2], t[1]])); ns.push(n); };
  for (let a = 0; a < 3; a++) for (const s of [0, 1]) {
    const b = (a + 1) % 3, d = (a + 2) % 3, c = (i: number, j: number) => (s << a) | (i << b) | (j << d), n: P3 = [0, 0, 0]; n[a] = s ? 1 : -1;
    for (const [L, N, k] of [[CUT, CUTN, 0.3], [FLAT, FLATN, 0]] as const) { tri(L, N, [[c(0, 0), a], [c(1, 0), a], [c(1, 1), a]], n, k); tri(L, N, [[c(0, 0), a], [c(1, 1), a], [c(0, 1), a]], n, k); }
    // the cut edge between this face and the next axis' face
    for (const t of [0, 1]) { const e = (j: number) => (s << a) | (t << b) | (j << d), m: P3 = [0, 0, 0]; m[a] = (s ? 1 : -1) * 0.7071; m[b] = (t ? 1 : -1) * 0.7071; tri(CUT, CUTN, [[e(0), a], [e(1), a], [e(1), b]], m, 0.3); tri(CUT, CUTN, [[e(0), a], [e(1), b], [e(0), b]], m, 0.3); }
  }
  for (let c = 0; c < 8; c++) tri(CUT, CUTN, [[c, 0], [c, 1], [c, 2]], [sg(c, 0) * 0.577, sg(c, 1) * 0.577, sg(c, 2) * 0.577], 0.3);
}
/** The same without what faces away from the camera, which nobody ever sees. */
const shown = (list: [number, number][], ns: P3[]) => { const l: [number, number][] = [], n: P3[] = []; ns.forEach((v, i) => { if (v[2] > -0.3) { l.push(...list.slice(i * 3, i * 3 + 3)); n.push(v); } }); return [l, n] as const; };
const CUT_FRONT = shown(CUT, CUTN), FLAT_FRONT = shown(FLAT, FLATN), CUT_ALL = [CUT, CUTN] as const, FLAT_ALL = [FLAT, FLATN] as const;
const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), O = new THREE.Vector3(), col = new THREE.Color(), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), N = new THREE.Vector3(), T = new THREE.Vector3();
export const place = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));
export const tint = (c: THREE.Color, r: number, amt = 0.3) => c.clone().multiplyScalar(1 - amt / 2 + r * amt);
const BALL = new THREE.IcosahedronGeometry(1, 1), GEM = new THREE.OctahedronGeometry(1, 0); { const p = BALL.attributes.position, n = BALL.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i), p.getY(i), p.getZ(i)); }

/** Lays shapes into a soup inside a movable frame, so whole houses can lean. The brush (kind, glow, sway, seed) stays until changed. */
export class Carpenter {
  kind = 0; glow = 0; sway = 0; seed = 0;
  constructor(public m: Soup, public f = new THREE.Matrix4()) {}
  as(kind: number, seed = 0, glow = 0, sway = 0) { this.kind = kind; this.seed = Math.floor(Math.abs(seed) * 37) % 256; this.glow = glow; this.sway = sway; return this; }
  private put(p: THREE.Vector3, n: THREE.Vector3, c: Ink, u: number, v: number, sway = this.sway) { let q = col; if (typeof c === 'function') c(p.x, p.y, p.z, col); else q = c; this.m.vert(p.x, p.y, p.z, n.x, n.y, n.z, q.r, q.g, q.b, this.kind, this.glow, sway, this.seed, u, v); }
  /** A box; `cut` is the width of its cut edges. Bricks keep one bond over neighbouring boxes; other grain runs along the longest side. */
  box(w: number, h: number, d: number, c: Ink, x: number, y: number, z: number, cut = 0, rx = 0, ry = 0, rz = 0) {
    M.compose(O.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(1, 1, 1)).premultiply(this.f);
    const s = [w / 2, h / 2, d / 2], L = w >= h && w >= d ? 0 : h >= d ? 1 : 2, facing = M.elements[10] > 0.6 && Math.abs(M.elements[8]) < 0.4, [list, ns] = cut ? (facing ? CUT_FRONT : CUT_ALL) : facing ? FLAT_FRONT : FLAT_ALL, laid = this.kind === K.brick || this.kind === K.ruin || this.kind === K.plaster, v = [0, 0, 0], o = [x, y, z];
    for (let i = 0; i < list.length; i++) {
      const [cn, a] = list[i], n = ns[Math.floor(i / 3)]; for (let k = 0; k < 3; k++) v[k] = ((cn >> k) & 1 ? 1 : -1) * (k === a ? s[k] : s[k] - cut);
      const ax = Math.abs(n[0]) > 0.75 ? 0 : Math.abs(n[1]) > 0.75 ? 1 : 2; let u = 0, t = 0;
      if (laid) { u = ax === 0 ? v[2] + o[2] : v[0] + o[0]; t = ax === 1 ? v[2] + o[2] : v[1] + o[1]; } else { const g = ax === L ? (L + 1) % 3 : L, k = 3 - ax - g; u = v[g]; t = v[k] + ax * 0.7; }
      A.set(v[0], v[1], v[2]).applyMatrix4(M); N.set(n[0], n[1], n[2]).transformDirection(M); this.put(A, N, c, u, t);
    }
    return this;
  }
  /** A round beam between two points. */
  beam(a: P3, b: P3, r: number, c: Ink, sides = 6, r1 = r * 0.88) { return this.pipe([a, b], [r, r1], c, sides); }
  /** A tube through points, with a radius at each (or one for all). */
  pipe(pts: P3[], r: number | number[], c: Ink, sides = 6, close = false) {
    const n = pts.length, rows: THREE.Vector3[][] = [], ns: THREE.Vector3[][] = [], up = new THREE.Vector3(0.31, 0.2, 0.93), len: number[] = [0]; let last: THREE.Vector3 | null = null;
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (i) len.push(len[i - 1] + Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]));
      const X = (last ?? (Math.abs(T.dot(up)) > 0.95 ? new THREE.Vector3(1, 0, 0) : up)).clone().addScaledVector(T, -T.dot(last ?? up)).normalize(), Y = new THREE.Vector3().crossVectors(T, X); last = X; const k = typeof r === 'number' ? r : r[i], row: THREE.Vector3[] = [], nr: THREE.Vector3[] = [];
      for (let j = 0; j <= sides; j++) { const an = (j / sides) * Math.PI * 2, nn = X.clone().multiplyScalar(Math.cos(an)).addScaledVector(Y, Math.sin(an)); row.push(new THREE.Vector3(...p).addScaledVector(nn, k).applyMatrix4(this.f)); nr.push(nn.transformDirection(this.f)); } rows.push(row); ns.push(nr);
    }
    const v = (i: number, j: number) => this.put(rows[i][j], ns[i][j], c, len[i], (j / sides) * 1.3);
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { v(i, j); v(i + 1, j + 1); v(i + 1, j); v(i, j); v(i, j + 1); v(i + 1, j + 1); }
    if (close) for (const i of [0, n - 1]) for (let j = 1; j < sides - 1; j++) { N.copy(rows[i ? i : 0][0]).sub(rows[i ? i - 1 : 1][0]).normalize(); for (const k of i ? [0, j, j + 1] : [0, j + 1, j]) this.put(rows[i][k], N, c, 0, k); }
    return this;
  }
  /** A turned shape: radius and height pairs. */
  turn(prof: [number, number][], c: Ink, x: number, y: number, z: number, seg = 10, flat = false, sx = 1, rot = 0) {
    const at = (i: number, j: number, o: THREE.Vector3) => { const a = (j / seg) * Math.PI * 2 + rot; return o.set(x + Math.sin(a) * prof[i][0] * sx, y + prof[i][1], z + Math.cos(a) * prof[i][0]); }, L: number[] = [0]; for (let i = 1; i < prof.length; i++) L.push(L[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
    const v = (i: number, j: number, s: number) => { const a = ((flat ? Math.floor(j) + 0.0 : j) / seg) * Math.PI * 2 + rot, dr = prof[s + 1][0] - prof[s][0], dy = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dy) || 1; at(i, j, A).applyMatrix4(this.f); N.set((Math.sin(a) * dy) / l, -dr / l, (Math.cos(a) * dy) / l).transformDirection(this.f); return [A.clone(), N.clone(), L[i], (j / seg) * 4] as const; };
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < seg; j++) { const m = j + 0.5, e = (r: number, k: number) => { const [p, n, u, t] = v(r, k, i); if (flat) { const [, nm] = v(r, m, i); n.copy(nm); } this.put(p, n, c, u, t); }; if (prof[i][0] > 1e-4) { e(i, j); e(i, j + 1); e(i + 1, j + 1); } if (prof[i + 1][0] > 1e-4) { e(i, j); e(i + 1, j + 1); e(i + 1, j); } }
    return this;
  }
  ball(r: number, c: Ink, x: number, y: number, z: number, sy = 1, gem = false) {
    const g = gem ? GEM : BALL, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { A.set(x + p.getX(i) * r, y + p.getY(i) * r * sy, z + p.getZ(i) * r).applyMatrix4(this.f); N.set(n.getX(i), n.getY(i), n.getZ(i)).transformDirection(this.f); this.put(A, N, c, p.getX(i) * r, p.getY(i) * r); } return this;
  }
  /** Four corners in order round the edge, grain coordinates for each, and how much each sways. */
  quad(a: P3, b: P3, c2: P3, d: P3, c: Ink, uv: number[] = [0, 0, 1, 0, 1, 1, 0, 1], sw?: number[]) {
    const v = [a, b, c2, d].map(p => new THREE.Vector3(...p).applyMatrix4(this.f)); N.crossVectors(B.subVectors(v[2], v[0]), D.subVectors(v[3], v[1])).normalize(); const n = N.clone();
    for (const i of [0, 1, 2, 0, 2, 3]) this.put(v[i], n, c, uv[i * 2], uv[i * 2 + 1], sw ? sw[i] : this.sway); return this;
  }
  /** A smooth skin over rows of points; grain runs along each row. */
  sheet(rows: P3[][], c: Ink | ((r: number, i: number) => THREE.Color), v0 = 0, sw?: (r: number, i: number) => number, us = 1) {
    const R = rows.length, n = rows[0].length, W = rows.map(r => r.map(p => new THREE.Vector3(...p).applyMatrix4(this.f))), own = typeof c === 'function' && c.length === 2 ? (c as (r: number, i: number) => THREE.Color) : null, acr: number[] = [0], alo: number[][] = rows.map(() => [0]);
    for (let r = 1; r < R; r++) acr.push(acr[r - 1] + W[r][n >> 1].distanceTo(W[r - 1][n >> 1])); for (let r = 0; r < R; r++) for (let i = 1; i < n; i++) alo[r].push(alo[r][i - 1] + W[0][i].distanceTo(W[0][i - 1]));
    const ns = W.map((row, r) => row.map((_, i) => { const u = B.subVectors(row[Math.min(n - 1, i + 1)], row[Math.max(0, i - 1)]), v = D.subVectors(W[Math.min(R - 1, r + 1)][i], W[Math.max(0, r - 1)][i]); return new THREE.Vector3().crossVectors(u, v).normalize(); }));
    const e = (r: number, i: number) => this.put(W[r][i], ns[r][i], own ? own(r, i) : (c as Ink), alo[r][i] * us, v0 + acr[r] * us, sw ? sw(r, i) : this.sway);
    for (let r = 0; r < R - 1; r++) for (let i = 0; i < n - 1; i++) { e(r, i); e(r, i + 1); e(r + 1, i + 1); e(r, i); e(r + 1, i + 1); e(r + 1, i); } return this;
  }
  /** A place in the frame, in the world. */
  spot(x: number, y: number, z: number) { return new THREE.Vector3(x, y, z).applyMatrix4(this.f); }
}
