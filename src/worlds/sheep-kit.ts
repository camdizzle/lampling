/** What Four Million Sheep is made of: chalk and turf, wool in curls, white iron and brass. One material in several cuts, a builder for sheets, and the numbers everybody keeps scratching and painting. */
import * as THREE from 'three';
import { U, enliven, once } from '../art';
import { NOISE, base } from './noon-kit';

export const { lerp, clamp, smoothstep: smooth } = THREE.MathUtils;
export const TAU = Math.PI * 2;
export const C = (c: THREE.ColorRepresentation) => new THREE.Color(c);
/** By day: milk, powder blue, slate, and one accent. */
export const HUE = { milk: C(0xf4f7fc), chalk: C(0xe9eef6), powder: C(0xc3d3ea), blue: C(0x8fa9d6), slate: C(0x33426f), ink: C(0x1d2a58), turf: C(0x74bd82), brass: C(0xb47a1c), iron: C(0xf7f8fb), linen: C(0xffffff), wood: C(0x9fb0cf) };
/** The real camera: while shadows are drawn, `cameraPosition` is the sun's. */
export const EYE = { value: new THREE.Vector3() };
/** 1 once the bell has rung and everybody has lain down. */
export const REST = { value: 0 };

/* ------------------------------------------------------------------ numbers */

const DIGITS = ['M50 14 C18 14 18 126 50 126 C82 126 82 14 50 14 Z', 'M30 40 L54 14 L54 126', 'M22 42 C24 8 80 8 78 44 C76 74 30 92 20 124 L82 124', 'M24 26 C42 6 78 14 74 42 C72 60 56 66 44 66 C60 66 82 74 80 98 C76 130 34 134 20 110', 'M62 126 L62 14 L16 92 L84 92', 'M76 16 L32 16 L26 66 C46 50 82 58 80 92 C78 128 36 134 20 110', 'M70 16 C34 34 20 70 22 96 C24 134 78 134 80 96 C80 62 34 58 23 90', 'M20 16 L80 16 C60 48 46 84 42 126', 'M50 14 C20 14 20 62 50 66 C86 72 86 126 50 126 C14 126 14 72 50 66 C80 62 80 14 50 14 Z', 'M78 48 C76 84 32 82 22 50 C16 6 76 2 78 46 C80 80 66 112 34 126'];
/** The ten figures side by side, as somebody paints them with a broad brush. */
export const figures = once(() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 144; const x = c.getContext('2d')!; x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 144); x.strokeStyle = '#fff'; x.lineWidth = 19; x.lineCap = x.lineJoin = 'round';
  DIGITS.forEach((d, i) => { x.save(); x.translate(i * 102.4 + 5, 4); x.scale(0.92, 0.97); x.stroke(new Path2D(d)); x.restore(); });
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
});
/** figure(d, p): ink of the figure d in the unit square. sum(p, hi, lo, n): a whole number of n figures, hi * 1000 + lo, p in units of one figure's height, written round the middle. */
const FIGURES = /* glsl */ `uniform sampler2D uFigures;
float figure(float d, vec2 p){ vec2 q = clamp(p, 0.0, 1.0); float in01 = step(0.0, p.x) * step(p.x, 1.0) * step(0.0, p.y) * step(p.y, 1.0); return textureGrad(uFigures, vec2((d + q.x) * 0.1, q.y), dFdx(p) * vec2(0.1, 1.0), dFdy(p) * vec2(0.1, 1.0)).r * in01; }
float sum(vec2 p, float hi, float lo, float n){ float w = 0.64, x = p.x / w + n * 0.5, k = floor(x); vec2 q = vec2((x - k) * 1.04 - 0.02, p.y + 0.5); float r = n - 1.0 - k, d = r < 2.5 ? floor(mod(lo / pow(10.0, r) + 0.0005, 10.0)) : floor(mod(hi / pow(10.0, r - 3.0) + 0.0005, 10.0)); return figure(d, vec2((q.x - 0.5) * 0.94 + 0.5, q.y)) * step(0.0, k) * step(k, n - 0.5); }`;
/** Marks people scratch into chalk while they count: four strokes and one across. x goes along, y up; 0..1. */
const TALLY = /* glsl */ `
float stroke(vec2 p, vec2 a, vec2 b, float w){ vec2 q = p - a, d = b - a; float t = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return length(q - d * t) - w * (1.0 - 0.45 * t); }
float five(vec2 p, float h){ float d = 9.0; for (int i = 0; i < 4; i++) { float f = float(i), k = h21(vec2(h * 91.0, f)); d = min(d, stroke(p, vec2(0.10 + f * 0.115 + 0.02 * k, 0.10 + 0.07 * k), vec2(0.09 + f * 0.115 + 0.05 * (k - 0.5), 0.62 + 0.10 * fract(k * 7.0)), 0.013)); } return min(d, stroke(p, vec2(0.02, 0.20 + 0.1 * h), vec2(0.56, 0.52 + 0.08 * h), 0.012)); }
float tally(vec2 p, float w){ vec2 g = vec2(p.x / 0.68, p.y / 0.86), i = floor(g); float page = vn(vec2(i.x * 0.13 + 3.0, i.y * 0.31)), h = h21(i); if (page < 0.53 || h < 0.10) return 0.0; vec2 q = (g - i) * vec2(0.68, 0.86); float d = five(q, h); return smoothstep(w, -w, d); }`;

/* ------------------------------------------------------------------ sheets */

export interface Dab { c: THREE.Color; /** four numbers for the shader; what they mean depends on the cut */ a: number; b: number; d: number; e: number }
const P = new THREE.Vector3(), D: Dab = { c: new THREE.Color(), a: 0, b: 0, d: 0, e: 0 }, N = 13;
type At = (u: number, v: number, p: THREE.Vector3) => void; export type Paint = (u: number, v: number, p: THREE.Vector3, d: Dab) => void;
export const plain = (c: THREE.Color, a = 0, b = 0, d = 0, e = 0): Paint => (_u, _v, _p, o) => { o.c.copy(c); o.a = a; o.b = b; o.d = d; o.e = e; };
/** Indexed triangles that grow as sheets are added. */
export class Heap {
  v: number[] = []; i: number[] = [];
  /** cols x rows cells. The front is the side from which u runs right and v runs up. */
  sheet(cols: number, rows: number, at: At, dab: Paint, flip = false) {
    const w = cols + 1, { v } = this, n0 = v.length / N, s = flip ? -1 : 1, q: THREE.Vector3[] = []; for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) { at(c / cols, r / rows, P); q.push(P.clone()); }
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const a = q[r * w + Math.max(0, c - 1)], b = q[r * w + Math.min(cols, c + 1)], e = q[Math.max(0, r - 1) * w + c], f = q[Math.min(rows, r + 1) * w + c], ax = b.x - a.x, ay = b.y - a.y, az = b.z - a.z, bx = f.x - e.x, by = f.y - e.y, bz = f.z - e.z;
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) * s, ok = Math.abs(l) > 1e-10; P.copy(q[r * w + c]); D.a = D.b = D.d = D.e = 0; dab(c / cols, r / rows, P, D);
      v.push(P.x, P.y, P.z, ok ? x / l : 0, ok ? y / l : 1, ok ? z / l : 0, D.c.r, D.c.g, D.c.b, D.a, D.b, D.d, D.e);
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = n0 + r * w + c, b = a + 1, e = a + w, f = e + 1; this.i.push(...(flip ? [a, f, b, a, e, f] : [a, b, f, a, f, e])); } return this;
  }
  /** Something turned: profile [radius, height] from the bottom up, round (x, z). */
  turned(prof: [number, number][], rad: number, x: number, z: number, dab: Paint, y = 0, bend?: (p: THREE.Vector3, u: number, v: number) => void) {
    const m = prof.length - 1; return this.sheet(rad, m, (u, v, p) => { const q = prof[Math.round(v * m)], a = u * TAU; p.set(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]); bend?.(p, u, v); p.x += x; p.y += y; p.z += z; }, dab);
  }
  /** A round bar from one point to another, or along several. */
  bar(pts: [number, number, number][], r: number | ((v: number) => number), dab: Paint, seg = Math.max(1, (pts.length - 1) * 5), rad = 7) {
    const c = pts.length === 2 ? new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])) : new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), f = c.computeFrenetFrames(seg), at = Array.from({ length: seg + 1 }, (_, i) => c.getPointAt(i / seg));
    return this.sheet(rad, seg, (u, v, p) => { const i = Math.round(v * seg), a = -u * TAU, q = typeof r === 'number' ? r : r(v); p.copy(at[i]).addScaledVector(f.normals[i], Math.cos(a) * q).addScaledVector(f.binormals[i], Math.sin(a) * q); }, dab);
  }
  ball(x: number, y: number, z: number, r: number, dab: Paint, seg = 10, squash = 1) { return this.sheet(seg, 6, (u, v, p) => { const a = u * TAU, b = (v - 0.5) * Math.PI; p.set(x + Math.sin(a) * Math.cos(b) * r, y + Math.sin(b) * r * squash, z + Math.cos(a) * Math.cos(b) * r); }, dab); }
  /** A box with its corners taken off by nothing: six flat sides. */
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, dab: Paint) {
    const f = (o: number[], a: number[], b: number[]) => this.sheet(1, 1, (u, v, p) => p.set(o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v, o[2] + a[2] * u + b[2] * v), dab), w = x1 - x0, h = y1 - y0, d = z1 - z0;
    f([x0, y0, z1], [w, 0, 0], [0, h, 0]); f([x1, y0, z1], [0, 0, -d], [0, h, 0]); f([x0, y0, z0], [0, 0, d], [0, h, 0]); f([x0, y1, z1], [w, 0, 0], [0, 0, -d]); f([x0, y0, z0], [w, 0, 0], [0, 0, d]); f([x1, y0, z0], [-w, 0, 0], [0, h, 0]); return this;
  }
  /** Everything added since `from` (a value of `mark`) is moved. */
  get mark() { return this.v.length; }
  move(from: number, m: THREE.Matrix4) { const n = new THREE.Matrix3().getNormalMatrix(m); for (let i = from; i < this.v.length; i += N) { P.set(this.v[i], this.v[i + 1], this.v[i + 2]).applyMatrix4(m); this.v[i] = P.x; this.v[i + 1] = P.y; this.v[i + 2] = P.z; P.set(this.v[i + 3], this.v[i + 4], this.v[i + 5]).applyMatrix3(n).normalize(); this.v[i + 3] = P.x; this.v[i + 4] = P.y; this.v[i + 5] = P.z; } return this; }
  geometry() {
    const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(new Float32Array(this.v), N), f = (n: string, s: number, o: number) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, s, o)); f('position', 3, 0); f('normal', 3, 3); f('color', 3, 6); f('aMark', 4, 9);
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
  mesh(mat: THREE.Material, into: THREE.Object3D, cast = true, receive = true) { if (!this.i.length) return null; const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = cast; m.receiveShadow = receive; m.matrixAutoUpdate = false; into.add(m); return m; }
}
/** One heap per stretch of x, so that what is off the screen is skipped. */
export class Heaps {
  m = new Map<number, Heap>(); constructor(public size = 28) {}
  at(x: number) { const k = Math.floor(x / this.size); let h = this.m.get(k); if (!h) this.m.set(k, (h = new Heap())); return h; }
  build(mat: THREE.Material, into: THREE.Object3D, cast = true) { for (const h of this.m.values()) h.mesh(mat, into, cast); this.m.clear(); }
}

/* ------------------------------------------------------------------ the material */

/** The night over the wool: steel blue, a band of fleecy clouds with the moon behind them, and few, large stars. `raw` is height over the horizon. */
export const SHEEP_SKY = /* glsl */ `
float fleece(vec2 p, float t){ vec2 q = vec2(p.x * 13.0 + p.y * 5.0 + t * 0.012, p.y * 30.0); q += 0.55 * vec2(vn(q * 0.7), vn(q * 0.7 + 7.0)); vec2 i = floor(q); float d = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = i + vec2(float(x), float(y)); vec2 o = 0.5 + 0.34 * (vec2(h21(c), h21(c + 5.0)) - 0.5); d = min(d, length((q - c - o) * vec2(1.0, 1.25))); } return smoothstep(0.62, 0.18, d); }
vec3 sheepNight(float az, float raw, float t){ float e = max(0.0, raw); vec3 c = mix(vec3(0.012, 0.070, 0.150), vec3(0.003, 0.014, 0.050), smoothstep(0.0, 0.40, e)); c += vec3(0.020, 0.105, 0.170) * exp(-e * 9.0);
  vec2 m = vec2(az - 0.20, e - 0.150); float r = length(m), disc = smoothstep(0.036, 0.0348, r), sea = fbm(m * 34.0 + 3.0);
  for (int k = 0; k < 2; k++) { float fk = float(k); vec2 g = vec2(az, raw) * (20.0 + 30.0 * fk), i = floor(g), f = fract(g) - 0.5; float h = h21(i + fk * 17.0 + 4.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5; float d = length(f - o * 0.8), s = smoothstep(0.066 + 0.03 * fk, 0.0, d) * step(0.70 - 0.12 * fk, h); c += s * (1.0 - disc) * (0.65 + 0.35 * sin(t * (0.8 + h * 2.0) + h * 90.0)) * (2.2 - fk) * mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.86, 0.60), step(0.86, h21(i + 5.0))); }
  float band = smoothstep(0.03, 0.12, e) * smoothstep(0.62, 0.30, e + 0.10 * sin(az * 2.3 + 1.0)), wool = fleece(vec2(az, e), t) * band * smoothstep(0.25, 0.62, vn(vec2(az * 1.7 + 2.0, e * 4.0)));
  c += disc * vec3(1.25, 1.18, 1.0) * (0.86 + 0.20 * sea) + vec3(0.30, 0.42, 0.60) * exp(-r * 15.0) * 0.8; c = mix(c, vec3(0.020, 0.075, 0.150) + vec3(0.34, 0.46, 0.60) * (0.16 + 1.5 * exp(-r * 7.5)), wool * 0.72); return c; }`;

export interface Cut { /** names the shader */ name: string; /** GLSL before main in the vertex shader; must define `vec3 put(out vec3 n)` if `own` */ head?: string; own?: boolean; /** varyings, for both shaders */ carry?: string; /** fragment: sets `paint`, and may set gInk, gLum, gDark, gHigh */ frag: string; side?: THREE.Side; /** fades into the distance: [day from, day to, night from, night to] in depth */ air?: [number, number, number, number]; extra?: string; uniforms?: Record<string, THREE.IUniform>; /** colours and marks come from the geometry */ marks?: boolean; opts?: THREE.MeshStandardMaterialParameters }
const HEADER = /* glsl */ `uniform float uTime, uRest; uniform vec3 uHor, uHero; float gInk, gHigh, gSoft; vec3 gLum, gDark;`;
/** Paint by day, light in the dark. gInk: blue drawn over the paint. gLum: what shines at night. gDark: its colour in the dark. gSoft: how much light goes through it, for wool. */
export function sheepMat(o: Cut) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: o.marks !== false, roughness: 0.95, side: o.side ?? THREE.FrontSide, shadowSide: THREE.DoubleSide, envMapIntensity: 0.3, ...o.opts }), { rim: 0 }), first = m.onBeforeCompile, air = o.air ?? [30, 210, 16, 130];
  m.onBeforeCompile = (sh, r) => {
    first.call(m, sh, r); Object.assign(sh.uniforms, { uHor: base().uHor, uEye: EYE, uRest: REST, uFigures: { value: figures() }, ...o.uniforms });
    sh.vertexShader = sh.vertexShader.replace('uniform vec3 uHero;', `uniform vec3 uHero, uEye; uniform float uRest; varying vec3 vRaw, vUp; ${o.marks === false ? '' : 'attribute vec4 aMark; varying vec4 vMark;'} ${o.carry ?? ''} ${o.head ?? ''}`)
      .replace('#include <beginnormal_vertex>', o.own ? 'vec3 putN; vec3 putP = put(putN); vec3 objectNormal = putN; vUp = objectNormal;' : '#include <beginnormal_vertex>\nvUp = objectNormal;')
      .replace('#include <begin_vertex>', `${o.own ? 'vec3 transformed = putP;' : '#include <begin_vertex>'}\nvRaw = position; ${o.marks === false ? '' : 'vMark = aMark;'}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRaw, vUp; ${o.marks === false ? '' : 'varying vec4 vMark;'} ${o.carry ?? ''} ${HEADER} ${NOISE} ${FIGURES} ${TALLY} ${o.extra ?? ''}`)
      .replace('gLife = lifeAt(vWP.xy);', /* glsl */ `gLife = 0.0; gInk = 0.0; gHigh = 0.0; gSoft = 0.0; gLum = vec3(0.0); gDark = vec3(0.012, 0.045, 0.10); vec3 paint = vec3(0.9); ${o.frag} diffuseColor.rgb = paint;`)
      .replace(/vec3 day = mix\(vec3\(l\)[^;]+; day = mix\(day, vec3\(0\.96, 0\.88, 0\.78\)[^;]+;/, 'vec3 day = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.16, 0.26, 0.62) + vec3(0.010, 0.020, 0.10), clamp(gInk, 0.0, 1.0));')
      .replace('diffuseColor.rgb * vec3(0.13, 0.17, 0.44) + vec3(0.004, 0.006, 0.020)', 'gDark')
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, normal), b = cross(normal, sx); float det = dot(sx, a); vec3 g = sign(det) * (dFdx(gHigh) * a + dFdy(gHigh) * b); normal = normalize(abs(det) * normal - g + 1e-9); }`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { float inside = smoothstep(0.0, -0.9, gEdge); totalEmissiveRadiance += gLum * gLife * inside; vec3 nn = normalize(normal); float side = pow(1.0 - abs(dot(nn, normalize(vViewPosition))), 2.5); totalEmissiveRadiance += vec3(0.10, 0.20, 0.36) * side * gLife * (0.25 + 0.75 * smoothstep(-0.3, 0.8, nn.y)) * (0.35 + gSoft);
          // His own lantern warms whatever is beside him in the dark.
          vec3 L = uHero + vec3(0.0, 0.7, 0.6) - vWP; float q = dot(L, L); totalEmissiveRadiance += (gDark * 2.4 + 0.035) * vec3(1.0, 0.52, 0.20) * gLife * 2.0 * (0.3 + 0.7 * max(0.0, dot(nn, mat3(viewMatrix) * (L / sqrt(q + 0.01))))) / (1.0 + q * 0.34); }`)
      // Powder blue wherever the sun does not reach; wool lets some of it through.
      .replace('#include <opaque_fragment>', /* glsl */ `{ const vec3 Y = vec3(0.3, 0.59, 0.11); float sun = dot(reflectedLight.directDiffuse, Y) / max(0.02, dot(diffuseColor.rgb, Y)), lit = smoothstep(0.02, 0.50, sun);
        vec3 day = reflectedLight.directDiffuse * vec3(0.93, 0.95, 0.99) + reflectedLight.indirectDiffuse * mix(vec3(0.62, 0.84, 1.42), vec3(0.96, 0.99, 1.02), max(lit, gSoft * 0.35)) + totalEmissiveRadiance; day = min(day, vec3(1.08, 1.09, 1.11)); outgoingLight = mix(day, outgoingLight - totalSpecular * 0.9, gLife); outgoingLight = clamp(outgoingLight, vec3(0.0), vec3(5.0)); }
        #include <opaque_fragment>`)
      .replace(/float fogFactor = smoothstep[^;]+;/, /* glsl */ `vec3 fv = vWP - cameraPosition; float fr = fv.y / max(0.05, length(fv.xz)), deep = -vWP.z, fogFactor = 0.97 * smoothstep(${air[0].toFixed(1)}, ${air[1].toFixed(1)}, deep); vec3 dayFog = uHor, nightFog = vec3(0.0);
        if (gLife > 0.01) { fogFactor = mix(fogFactor, smoothstep(${air[2].toFixed(1)}, ${air[3].toFixed(1)}, deep) * 0.95, gLife); nightFog = mix(vec3(0.032, 0.175, 0.320), vec3(0.012, 0.070, 0.150), smoothstep(0.0, 0.25, fr)) * 0.75; }`)
      .replace('uNoon > 0.5 ? mix(fogColor, uInk, gLife) : fogColor', 'mix(dayFog, nightFog, gLife) + rimGlow(gEdge)');
  };
  m.customProgramCacheKey = () => 'sheep' + o.name; return m;
}
/** Shadows of what the vertex shader puts in its place. */
export function sheepDepth(name: string, head: string) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, { uEye: EYE, uRest: REST });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime, uRest; uniform vec3 uHero, uEye; ${head}`).replace('#include <begin_vertex>', 'vec3 putN; vec3 transformed = put(putN);'); }; m.customProgramCacheKey = () => 'sheepdepth' + name; return m;
}

/** Painted wood, iron, linen and brass. aMark: x light at night in its own colour, y blue drawn on by day, z grain (0 smooth, 1 wood, 2 linen stripes along b), w shade from things close by. */
export const thingMat = () => sheepMat({ name: 'thing', side: THREE.DoubleSide, frag: /* glsl */ `{ float fine = smoothstep(0.06, 0.015, length(fwidth(vRaw))), g = vn(vRaw.xy * vec2(6.0, 28.0) + vRaw.z * 9.0), f = vn(vRaw.xz * 3.0 + vRaw.y); paint = vColor.rgb; float wood = step(0.5, vMark.z) * step(vMark.z, 1.5);
  paint *= 1.0 + wood * (0.16 * (g - 0.5) * fine + 0.10 * (f - 0.5)); gInk = clamp(vMark.y + vMark.w * 0.6, 0.0, 1.0); if (vMark.z > 1.5) { float s = fract(vMark.z * 0.0 + vRaw.x * 3.2 + 0.25), w = fwidth(vRaw.x * 3.2), k = smoothstep(0.30 - w, 0.30 + w, abs(s - 0.5) * 2.0); paint = mix(paint, paint * vec3(0.62, 0.74, 0.95), (1.0 - k) * step(vMark.z, 2.5) * step(w, 0.8)); }
  gLum = vColor.rgb * vMark.x; gDark = vColor.rgb * vec3(0.085, 0.150, 0.270) * (1.0 - 0.6 * vMark.w); }` });
