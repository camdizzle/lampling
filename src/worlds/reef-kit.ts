/** What the Bare Reef is made of: a mesh builder for grown things, and one material that knows sand, bone, coral and pearl. */
import * as THREE from 'three';
import { U, enliven } from '../art';
import { NIGHT_SKY, NOISE } from './noon-kit';

export const { lerp, clamp, smoothstep: smooth } = THREE.MathUtils;
export const TAU = Math.PI * 2;
export type P3 = [number, number, number];
export const C = (c: THREE.ColorRepresentation) => new THREE.Color(c);

/** Patterns the material draws, in relief and in light. */
export const GRAIN = { bone: 0, polyp: 1, maze: 2, earth: 3, pearl: 4 };
/** What a vertex carries besides place and colour: how strongly it shines at night, how near a growing tip it is (tips light first), how far it sways, and its pattern. */
export interface Dab { c: THREE.Color; glow: number; tip: number; sway: number; grain: number }
type At = (u: number, v: number, p: THREE.Vector3) => void;
type Paint = (u: number, v: number, p: THREE.Vector3, d: Dab) => void;

const N = 12, P = new THREE.Vector3(), D: Dab = { c: new THREE.Color(), glow: 0, tip: 0, sway: 0, grain: 0 };
const T1 = new THREE.Color(1, 1, 1), T2 = new THREE.Color(1, 1, 1), NM = new THREE.Matrix3();
/** Indexed triangles that grow as things are added. One is both the drawing board for a single coral and the bin a whole stretch of reef is merged into. */
export class Heap {
  /** Per vertex: position 3, normal 3, colour 3, then glow, tip, sway (the pattern is packed with sway). */
  /** How finely limbs and turned things are cut, 1 for full. */ static fine = 1;
  v = new Float32Array(N * 64); i = new Uint32Array(192); nv = 0; ni = 0;
  private room(nv: number, ni: number) {
    const a = (this.nv + nv) * N, b = this.ni + ni;
    if (a > this.v.length) { const o = this.v; this.v = new Float32Array(Math.max(a, o.length * 2)); this.v.set(o.subarray(0, this.nv * N)); }
    if (b > this.i.length) { const o = this.i; this.i = new Uint32Array(Math.max(b, o.length * 2)); this.i.set(o.subarray(0, this.ni)); }
  }
  /** A bent sheet of cols x rows cells. Its normals come from its own shape; `wrap` joins the last column to the first. The front is the side from which u runs right and v runs up. */
  sheet(cols: number, rows: number, at: At, dab: Paint, wrap = false) {
    const w = cols + 1, n0 = this.nv; this.room(w * (rows + 1), cols * rows * 6); const v = this.v;
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) { at(c / cols, r / rows, P); const k = (n0 + r * w + c) * N; v[k] = P.x; v[k + 1] = P.y; v[k + 2] = P.z; }
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const id = (cc: number, rr: number) => (n0 + rr * w + (wrap ? (cc + cols) % cols : clamp(cc, 0, cols))) * N, a = id(c - 1, r), b = id(c + 1, r), e = id(c, Math.max(0, r - 1)), f = id(c, Math.min(rows, r + 1)), k = (n0 + r * w + c) * N;
      const ax = v[b] - v[a], ay = v[b + 1] - v[a + 1], az = v[b + 2] - v[a + 2], bx = v[f] - v[e], by = v[f + 1] - v[e + 1], bz = v[f + 2] - v[e + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z); if (l > 1e-9) { v[k + 3] = x / l; v[k + 4] = y / l; v[k + 5] = z / l; } else { const o = r ? k - w * N : -1; v[k + 3] = o < 0 ? 0 : v[o + 3]; v[k + 4] = o < 0 ? 1 : v[o + 4]; v[k + 5] = o < 0 ? 0 : v[o + 5]; }
      P.set(v[k], v[k + 1], v[k + 2]); D.glow = D.tip = D.sway = D.grain = 0; dab(c / cols, r / rows, P, D);
      v[k + 6] = D.c.r; v[k + 7] = D.c.g; v[k + 8] = D.c.b; v[k + 9] = D.glow; v[k + 10] = D.tip; v[k + 11] = D.grain * 16 + clamp(D.sway, 0, 15);
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = n0 + r * w + c, b = a + w; this.i[this.ni++] = a; this.i[this.ni++] = a + 1; this.i[this.ni++] = b + 1; this.i[this.ni++] = a; this.i[this.ni++] = b + 1; this.i[this.ni++] = b; }
    this.nv += w * (rows + 1); return this;
  }
  /** A limb along a smooth curve through `pts`, with a round end. `dab` gets u round the limb and v along it. */
  limb(pts: P3[], r: (v: number) => number, seg: number, rad: number, dab: Paint, round = true) {
    seg = Math.max(Math.min(seg, 2), Math.round(seg * Heap.fine)); rad = Math.max(3, Math.round(rad * Heap.fine));
    const n = seg + 1 + (round ? (rad < 5 ? 1 : 2) : 0), c: THREE.Vector3[] = [], x: THREE.Vector3[] = [], y: THREE.Vector3[] = [], R: number[] = [];
    for (let i = 0; i <= seg; i++) { c.push(curve(pts, i / seg, new THREE.Vector3())); R.push(r(i / seg)); }
    const t = new THREE.Vector3(), up = new THREE.Vector3(0.31, 0.12, 0.94).normalize();
    for (let i = 0; i <= seg; i++) { t.subVectors(c[Math.min(seg, i + 1)], c[Math.max(0, i - 1)]).normalize(); const a = new THREE.Vector3().copy(i ? x[i - 1] : up); a.addScaledVector(t, -a.dot(t)); if (a.lengthSq() < 1e-6) a.set(t.y, -t.x, 0.01); a.normalize(); x.push(a); y.push(new THREE.Vector3().crossVectors(t, a)); }
    if (round) { const e = R[seg]; for (const [d, k] of rad < 5 ? [[0.7, 0.02]] : [[0.55, 0.74], [0.86, 0.02]]) { c.push(c[seg].clone().addScaledVector(t, d * e)); R.push(e * k); x.push(x[seg]); y.push(y[seg]); } }
    return this.sheet(rad, n - 1, (u, v, p) => { const i = Math.round(v * (n - 1)), a = u * TAU, s = Math.sin(a) * R[i], k = Math.cos(a) * R[i]; p.set(c[i].x + x[i].x * k + y[i].x * s, c[i].y + x[i].y * k + y[i].y * s, c[i].z + x[i].z * k + y[i].z * s); }, (u, v, p, d) => dab(u, Math.min(1, (v * (n - 1)) / seg), p, d), true);
  }
  /** A closed skin whose formula takes any u and v, so it can be cut coarser. */
  skin(cols: number, rows: number, at: At, dab: Paint, wrap = false) { return this.sheet(Math.max(6, Math.round(cols * Heap.fine)), Math.max(3, Math.round(rows * Heap.fine)), at, dab, wrap); }
  /** Something turned on a wheel: profile [radius, height] from the bottom up. */
  turned(prof: [number, number][], rad: number, dab: Paint, bend?: (p: THREE.Vector3, u: number, v: number) => void) {
    const m = prof.length - 1; return this.sheet(Math.max(5, Math.round(rad * Heap.fine)), m, (u, v, p) => { const q = prof[Math.round(v * m)], a = u * TAU; p.set(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]); bend?.(p, u, v); }, dab, true);
  }
  /** Copies another heap in, moved by `m`, its colours multiplied by a tint that may run from root to tip. */
  add(o: Heap, m: THREE.Matrix4, root?: THREE.Color, tip?: THREE.Color, glow = 1, sway = 1) {
    this.room(o.nv, o.ni); const e = m.elements, s = o.v, v = this.v, n = NM.getNormalMatrix(m).elements, a = root ?? T1, b = tip ?? root ?? T2, flip = m.determinant() < 0; let k = this.nv * N;
    for (let i = 0; i < o.nv * N; i += N, k += N) {
      const x = s[i], y = s[i + 1], z = s[i + 2], p = s[i + 3], q = s[i + 4], r = s[i + 5]; v[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; v[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; v[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = n[0] * p + n[3] * q + n[6] * r, ny = n[1] * p + n[4] * q + n[7] * r, nz = n[2] * p + n[5] * q + n[8] * r, l = Math.hypot(nx, ny, nz) || 1; v[k + 3] = nx / l; v[k + 4] = ny / l; v[k + 5] = nz / l;
      const t = s[i + 10], g = Math.floor(s[i + 11] / 16); v[k + 6] = s[i + 6] * (a.r + (b.r - a.r) * t); v[k + 7] = s[i + 7] * (a.g + (b.g - a.g) * t); v[k + 8] = s[i + 8] * (a.b + (b.b - a.b) * t); v[k + 9] = s[i + 9] * glow; v[k + 10] = t; v[k + 11] = g * 16 + (s[i + 11] - g * 16) * sway;
    }
    for (let i = 0; i < o.ni; i += 3) { this.i[this.ni++] = o.i[i] + this.nv; this.i[this.ni++] = o.i[i + (flip ? 2 : 1)] + this.nv; this.i[this.ni++] = o.i[i + (flip ? 1 : 2)] + this.nv; }
    this.nv += o.nv; return this;
  }
  /** Stretches the tip values so that they run exactly from 0 to 1. */
  tipped() { let m = 1e-6; for (let i = 10; i < this.nv * N; i += N) m = Math.max(m, this.v[i]); for (let i = 10; i < this.nv * N; i += N) this.v[i] /= m; return this; }
  geometry() {
    const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(this.v.slice(0, this.nv * N), N), f = (n: string, s: number, o: number) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, s, o)); f('position', 3, 0); f('normal', 3, 3); f('color', 3, 6); f('aLit', 3, 9);
    g.setIndex(new THREE.BufferAttribute(this.i.slice(0, this.ni), 1)); g.computeBoundingSphere(); return g;
  }
}
/** Uniform curve through all points, ends included. */
export function curve(p: P3[], u: number, out: THREE.Vector3) {
  const n = p.length - 1, x = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
  const f = (k: 0 | 1 | 2) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); return out.set(f(0), f(1), f(2));
}
/** One bin per stretch of reef, so that what is off screen is not drawn. */
export class Reef {
  bins = new Map<number, Heap>(); constructor(public size = 20) {}
  /** Things deep behind the path (z below -4.3) go in bins of their own, which throw no shadow. */
  at(x: number, z = 0) { const k = Math.floor(x / this.size) * 2 + (z < -4.3 ? 1 : 0); let h = this.bins.get(k); if (!h) this.bins.set(k, (h = new Heap())); return h; }
  build(mat: THREE.Material, into: THREE.Object3D, cast = true) { for (const [k, h] of this.bins) { if (!h.ni) continue; const m = new THREE.Mesh(h.geometry(), mat); m.castShadow = cast && k % 2 === 0; m.receiveShadow = true; m.matrixAutoUpdate = false; into.add(m); } this.bins.clear(); }
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E4 = new THREE.Euler(), A4 = new THREE.Vector3(), S4 = new THREE.Vector3();
/** Where a copy goes. The matrix is shared: use it at once. */
export const seat = (x: number, y: number, z: number, s: number | P3, ry = 0, rz = 0, rx = 0) => M4.compose(A4.set(x, y, z), Q4.setFromEuler(E4.set(rx, ry, rz, 'ZXY')), typeof s === 'number' ? S4.setScalar(s) : S4.set(...s));

/** The night behind everything. Past the edge there is no ground, so the stars go all the way down: under the horizon a second sky begins, a little turned, and the two melt into each other. `raw` is height over the horizon, negative below it. */
export const REEF_SKY = /* glsl */ `vec3 reefSky(float az, float raw, float t){ if (raw >= 0.0) return nightSky(az, raw, t); float e = -raw * 0.9, k = smoothstep(0.0, 0.16, e); vec3 c = nightSky(az + 1.7, e, t); return k < 1.0 ? mix(nightSky(az, e, t), c, k) : c; }`;
/** Below this the land dissolves into the white: low by the beach, high past the edge of the shelf. */
const SINK = /* glsl */ `float sinkAt(vec3 w){ float e = smoothstep(110.5, 116.0, w.x + w.z * 0.05), s = mix(-3.6, 11.0, e); return smoothstep(s, s - mix(5.0, 13.0, e), w.y); }`;
export interface ReefOpts { /** strength of the light at night */ glow?: number; /** how much of its own colour the noon leaves, 0..1 */ keep?: number; /** ink on edges seen side-on by day */ edge?: number; sway?: boolean; /** stands in the distance: extra haze by depth */ far?: boolean; /** bleached towards the sky by day, 0..1 */ haze?: number; /** extra vertex code, run on `transformed` and `objectNormal` */ vert?: { head: string; normal: string; place: string }; /** extra light and colour */ frag?: { head: string; colour?: string; light?: string }; key?: string }
/**
 * The reef's one material. By day: pale paper with inked edges and cobalt shade. At night: ink-dark, and everything grown shines from its tips
 * down, further down the deeper it lies inside a pool. Light from water that is no longer there ripples over the ground.
 */
export function reefMat(o: ReefOpts = {}, p: THREE.MeshStandardMaterialParameters = {}) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, shadowSide: THREE.DoubleSide, ...p }), { rim: 0.3 }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('uniform vec3 uHero;', `uniform vec3 uHero;\nattribute vec3 aLit; varying vec4 vLit; varying vec3 vRaw, vUp; ${o.vert?.head ?? ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.vert?.normal ?? ''}\nvUp = objectNormal;`)
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        { float g = floor(aLit.z / 16.0), s = aLit.z - g * 16.0; vLit = vec4(aLit.xy, s, g); ${o.vert?.place ?? ''} vRaw = transformed;
          ${o.sway === false ? '' : `if (s > 0.0) { float a = position.x * 0.42 + position.z * 0.6; transformed += s * vec3(sin(uTime * 0.9 + a) + 0.45 * sin(uTime * 2.1 + a * 2.3 + position.y * 0.6), -0.12 * abs(sin(uTime * 0.9 + a)), 0.5 * cos(uTime * 0.75 + a * 1.3)); }`} }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying vec4 vLit; varying vec3 vRaw, vUp; uniform float uTime; float gPat, gHigh, gCup; ${NOISE} ${o.far ? NIGHT_SKY + REEF_SKY : ''} ${SINK} ${o.frag?.head ?? ''}
      float h31(vec3 p){ p = fract(p * vec3(0.1031, 0.1130, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
      // Height of the surface in units, and in gPat how much of a bright spot this is.
      float relief(vec3 p, float grain, float wide){ gPat = 1.0; gCup = -1.0; float near = smoothstep(0.075, 0.018, wide);
        if (grain < 0.5) { float a = vn3(p * vec3(5.0, 1.3, 5.0)), b = vn3(p * 11.0); gPat = 0.75 + 0.25 * b; return (a * 0.05 + b * 0.012) * near; }
        if (grain < 1.5) { vec3 q = p * 6.0, i = floor(q); float k = h31(i + 5.3), d = length(fract(q) - 0.5 - 0.5 * (vec3(h31(i), h31(i + 7.1), h31(i + 3.7)) - 0.5)) / (0.45 + 0.65 * k); float cup = smoothstep(0.46, 0.2, d) - 0.8 * smoothstep(0.2, 0.06, d); gPat = mix(0.55, 0.34 + (0.35 + 0.9 * k) * smoothstep(0.34, 0.10, d), near); gCup = cup * 0.017 * near;
          // A cup only a few pixels wide is drawn as a soft spot of colour: its slope would break into square blocks.
          return cup * 0.017 * smoothstep(0.0165, 0.0095, wide) + vn3(p * vec3(3.0, 1.1, 3.0)) * 0.05; }
        if (grain < 2.5) { float v = vn3(p * 1.0) + 0.4 * vn3(p * 2.2 + 5.0), s = abs(sin(v * 11.0)), fine = near * smoothstep(0.9, 0.35, fwidth(v) * 11.0); gPat = mix(0.5, 1.25 * pow(1.0 - s, 2.0) + 0.1, fine); return s * s * (2.0 - s * s) * 0.075 * fine; }
        if (grain < 3.5) { float up = smoothstep(0.35, 0.7, vUp.y); vec2 q = vec2(p.x, p.z - p.y * 0.35); float w = vn(q * vec2(0.16, 0.30)) * 5.0 + vn(q * 0.9) * 1.1, a = q.y * 5.0 + q.x * 0.9 + w, c = 0.5 + 0.5 * sin(a + 0.55 * sin(a)), rip = pow(c, 1.6) * (0.4 + 0.6 * smoothstep(0.2, 0.6, vn(q * 0.35 + 9.0)));
          float l = p.y * 2.3 + 2.2 * vn3(p * vec3(0.22, 0.5, 0.22)) + 0.35 * vn3(p * vec3(1.3, 1.3, 1.3)), b = 0.5 + 0.5 * sin(l * 6.2832); float cut = smoothstep(0.0, 0.3, b) * 0.075 * smoothstep(0.35, 0.8, h21(vec2(floor(l + 0.25), 3.0))) + vn3(p * vec3(1.6, 3.4, 1.6)) * 0.10 + vn3(p * 6.0) * 0.035; return mix(cut * smoothstep(0.055, 0.022, wide), rip * 0.24 * smoothstep(0.15, 0.03, wide), up) + vn3(p * 21.0) * 0.006 * near; }
        float s = sin(vLit.y * 260.0 + 3.0 * vn(p.xy * 0.7)) * smoothstep(1.5, 0.5, fwidth(vLit.y) * 260.0); gPat = 0.7 + 0.3 * s; return s * 0.012 * near; }
      // Sunlight through waves, as it used to be.
      float ripples(vec2 p, float t){ vec2 q = p * 0.9 + 0.32 * vec2(sin(p.y * 1.7 + t), cos(p.x * 1.4 - t * 0.8)); float a = 1.0 - abs(vn(q + vec2(t * 0.16, 0.0)) * 2.0 - 1.0), b = 1.0 - abs(vn(q * 1.35 - vec2(0.0, t * 0.14) + 9.0) * 2.0 - 1.0); return pow(a, 9.0) * 0.75 + pow(b, 9.0) * 0.6 + pow(a * b, 4.0); }`)
      .replace('gLife = lifeAt(vWP.xy);', /* glsl */ `gLife = 0.0; { vec3 dx = dFdx(vRaw), dy = dFdy(vRaw); gHigh = relief(vRaw, vLit.w, max(length(dx), length(dy))) * (1.0 - smoothstep(0.08, 0.42, abs(vLit.w - floor(vLit.w + 0.5)))); // Flat where one pattern gives way to another: a step in height there would show as a broken line.
          diffuseColor.rgb *= vLit.w > 2.5 && vLit.w < 3.5 ? 0.74 + 2.0 * gHigh : vLit.w < 2.5 && vLit.w > 0.5 ? (gCup > -0.5 ? 0.90 + 8.0 * gCup : 0.82 + 4.0 * max(gHigh, -0.02)) : 0.92 + 1.6 * gHigh; ${o.frag?.colour ?? ''} } vec3 own = diffuseColor.rgb; float inky = smoothstep(0.075, 0.03, dot(vColor.rgb, vec3(0.3, 0.59, 0.11)));`)
      .replace('diffuseColor.rgb = mix(day,', `day = mix(day, own * vec3(0.92, 0.90, 1.0), ${(o.keep ?? 0).toFixed(3)}); day = mix(day, vec3(0.17, 0.15, 0.36), inky * ${(o.keep ?? 0) > 0.5 ? '0.0' : '0.85'}); diffuseColor.rgb = mix(day,`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, normal), b = cross(normal, sx); float det = dot(sx, a); vec3 g = sign(det) * (dFdx(gHigh) * a + dFdy(gHigh) * b); normal = normalize(abs(det) * normal - g); }`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { diffuseColor.rgb *= mix(vec3(1.0), vLit.w > 2.5 && vLit.w < 3.5 ? vec3(0.34, 0.62, 1.15) : vec3(0.62, 0.80, 1.08), gLife);
          float side = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.6), deep = clamp(-gEdge * 0.24, 0.0, 1.0), front = 1.12 - deep * 1.5, lit = smoothstep(front - 0.2, front + 0.22, vLit.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09, 0.13, 0.42), side * (1.0 - gLife) * ${(o.edge ?? 0.42).toFixed(3)});
          vec3 col = vColor.rgb * (0.45 + 0.9 * vColor.rgb); float g = vLit.x * ${(o.glow ?? 1).toFixed(3)} * gLife;
          if (vLit.w > 3.5) { float k = vLit.y * 5.0 + side * 1.6 + 0.35 * vn(vRaw.xy * 0.9 + uTime * 0.07) + dot(normal, vec3(0.5, 0.8, 0.0)) * 0.55; vec3 sheen = 0.5 + 0.5 * cos(6.2832 * (k + vec3(0.02, 0.36, 0.62))); totalEmissiveRadiance += mix(col, sheen * vec3(0.55, 0.62, 1.0), 0.72) * g * gPat * (0.35 + 0.65 * deep); diffuseColor.rgb *= mix(vec3(1.0), 0.86 + 0.22 * sheen, (1.0 - gLife) * clamp(vLit.x * 1.5, 0.0, 1.0)); }
          else totalEmissiveRadiance += col * g * gPat * mix(0.06, 1.0, lit) * (0.85 + 0.15 * sin(uTime * 1.3 + vRaw.x * 0.7 + vRaw.y * 0.9));
          if (gLife > 0.01 && vLit.w > 2.5 && vLit.w < 3.5) { float up = smoothstep(0.2, 0.8, vUp.y); totalEmissiveRadiance += gLife * (vec3(0.06, 0.42, 0.62) * ripples(vec2(vRaw.x, vRaw.z * 1.3 - vRaw.y * 0.5), uTime * 0.6) * up * 0.8 + vec3(0.10, 0.75, 0.80) * step(0.982, h31(floor(vRaw * 5.0))) * smoothstep(0.32, 0.08, length(fract(vRaw * 5.0) - 0.5)) * 1.6 * (0.3 + 0.7 * up) * (0.5 + 0.5 * sin(uTime * 1.7 + vRaw.x * 5.0 + vRaw.z * 7.0))); }
          ${o.frag?.light ?? ''} }`)
      // Noon shade is cobalt, and hard.
      .replace('#include <opaque_fragment>', /* glsl */ `{ float sun = dot(reflectedLight.directDiffuse, vec3(0.3333)) / max(0.02, dot(diffuseColor.rgb, vec3(0.3333))), shade = (1.0 - smoothstep(0.02, 0.62, sun)) * (1.0 - gLife); outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.60, 0.74, 1.20) + vec3(0.0, 0.006, 0.035), shade * 0.85); }
        #include <opaque_fragment>`)
      .replace('mix(fogColor, uInk, gLife)', 'mix(fogColor, fNight, gLife)').replace('float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);', `float fogFactor = max(${o.far ? '0.62 * smoothstep(6.0, 62.0, -vWP.z) + ' : ''}smoothstep(fogNear, fogFar, vFogDepth), sinkAt(vWP) * 0.985);${o.far ? ' fogFactor = max(fogFactor, gLife * 0.93 * smoothstep(20.0, 42.0, -vWP.z));' : ''}${o.haze ? ` fogFactor = max(fogFactor, ${o.haze.toFixed(3)} * (1.0 - gLife));` : ''} fogFactor = min(fogFactor, 1.0); vec3 fv = vWP - cameraPosition; float fe = abs(fv.y) / max(0.05, length(fv.xz)); vec3 fNight = (mix(vec3(0.030, 0.075, 0.20), vec3(0.006, 0.012, 0.065), smoothstep(0.0, 0.45, fe)) + vec3(0.02, 0.16, 0.20) * exp(-fe * 11.0)) * 0.9;${o.far ? `
        // At night the farthest things thin out into the sky behind them, stars and all; only a line of light along their sides stays.
        if (gLife > 0.01) fNight = mix(fNight, reefSky(atan(fv.x, -fv.z) + cameraPosition.x * 0.0009, fv.y / max(0.05, length(fv.xz)), uTime), smoothstep(20.0, 42.0, -vWP.z)) + vec3(0.05, 0.20, 0.34) * pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.0);` : ''}`);
  };
  const key = `reef${JSON.stringify([o.glow, o.keep, o.edge, o.sway, o.key, o.far, o.haze])}`; m.customProgramCacheKey = () => key; return m;
}
/** Shadows for a shape that is made in the vertex shader. */
export function reefDepth(head: string, place: string) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = sh => { sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime; ${head}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${place}`); }; m.customProgramCacheKey = () => 'reefdepth' + head.length; return m;
}

/** Colours of the coral once it is dark. Nothing here is orange: that belongs to the lantern. */
export const HUE = { rose: C(0xff3f8e), pink: C(0xff86c8), magenta: C(0xe04cff), violet: C(0x7d4dff), blue: C(0x3a86ff), cyan: C(0x1fe3ea), mint: C(0x44ffc0), pearl: C(0xd9d6ff), ink: C(0x2b2f86) };
