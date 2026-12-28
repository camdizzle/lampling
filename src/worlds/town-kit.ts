/** What a sleeping town by the homing sea is built of: for the town, the house of front doors, the gorge, the harbour and the board. docs/world3/sheet.md 4.1, plan.md 7.
 * Three files. This one: `Kit`, which gathers shapes into one mesh, and `townMat`, the one material that draws roof tiles, plaster, planks, wallpaper, windows and lamps by itself.
 * `town-kit-houses.ts`: roofs, closed houses with their two front doors, houses far away, rooms cut open. `town-kit-things.ts`: stoves, chimneys, jetties, lamps, beds, boats, trees, the bell tower.
 *
 *   const k = new Kit(); house(k, { x: 4, z: -6, w: 5, h: 7, sea: 6 }); lampPost(k, 9, 0, -3); group.add(k.build());
 *
 * Everything that has to know how high the sea lies knows it in the shader, so nothing has to be moved by hand, up or down: windows dim as it passes them, street lamps go out, jetty lamps come on, boats and glass floats leave the ground. Where First Morning is, shutters open.
 * Units are the game's. Corners run against the clock, seen from outside. */
import * as THREE from 'three';
import { U } from '../art';
import { SEA } from '../sea';
import { house, type HouseLook } from './town-kit-houses';

/** Patterns, by number. WINDOW: a pane with bars and curtains, its corners must be 0 and 1 (`win` does it). LAMP: a street lamp, which goes out in the sea. PORT: a lamp of an upstairs door, which comes on when the sea is at its jetty. FLAME: a light the sea does not touch. PAPER: wallpaper, three kinds, by the whole part of its `glow` (0, 1, 2). QUILT: patches. */
export const PLAIN = 0, TILES = 1, WINDOW = 2, PLASTER = 3, GRASS = 4, COBBLE = 5, PLANK = 6, BRICK = 7, GLAZE = 8, ROCK = 9, PAPER = 10, QUILT = 11, LAMP = 12, PORT = 13, FLAME = 14, METAL = 15, EARTH = 16, LEAVES = 17, CHECK = 18;
/** How things move, for `Kit.moving`. SHUTTER: turns on its hinge once it is day there. SWAY: hangs from its point. BREATH: a quilt over somebody asleep. AFLOAT: lies on the ground until the sea lifts it. */
export const STILL = 0, SHUTTER = 1, SWAY = 2, BREATH = 3, AFLOAT = 4;

type P = number[];
const TAU = Math.PI * 2, c = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), v0 = new THREE.Vector3();
/** A colour, or one for each place in a shape: `i` along, `j` up. */
export type Tint = number | ((i: number, j: number) => number);
const tint = (t: Tint, i: number, j: number) => (typeof t === 'function' ? t(i, j) : t);

export class Kit {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = []; mv: number[] = []; m = new THREE.Matrix4(); private s: THREE.Matrix4[] = []; private mvNow: number[] = [0, 0, 0, 0];
  /** From here on everything stands at this place, turned and sized like this, until `pop`. */
  push(x: number, y: number, z: number, ry = 0, s = 1) { this.s.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s))); return this; }
  tilt(rx: number, rz: number) { this.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz))); return this; }
  pop() { this.m = this.s.pop()!; return this; }
  /** From here on everything moves in this way round the point (x, y, z), until `still`. `by`, 0 to 0.98: SHUTTER below 0.5 turns to the left, above to the right; for the others it sets their time apart. */
  moving(kind: number, x: number, y: number, z: number, by = 0) { v0.set(x, y, z).applyMatrix4(this.m); this.mvNow = [v0.x, v0.y, v0.z, kind + Math.min(0.98, Math.max(0, by))]; return this; }
  still() { this.mvNow = [0, 0, 0, 0]; return this; }
  private vert(v: THREE.Vector3, q: THREE.Vector3, kind: number, glow: number, u: number, w: number) { this.p.push(v.x, v.y, v.z); this.n.push(q.x, q.y, q.z); this.c.push(c.r, c.g, c.b); this.k.push(kind, glow, u, w); this.mv.push(...this.mvNow); }
  /** Four corners. The pattern runs from the first to the second and from the first to the fourth, in units, and starts at `off`; with `unit` from 0 to 1. */
  quad(q: P[], col: number, kind = 0, glow = 0, dark = 1, off: P = [0, 0], unit = false) {
    const v = q.map(e => new THREE.Vector3(e[0], e[1], e[2]).applyMatrix4(this.m)); n.crossVectors(a.subVectors(v[1], v[0]), b.subVectors(v[2], v[0])); if (n.lengthSq() < 1e-9) n.crossVectors(a.subVectors(v[2], v[0]), b.subVectors(v[3], v[0])); if (n.lengthSq() < 1e-12) return; n.normalize(); c.set(col).multiplyScalar(dark);
    const w = unit ? 1 : v[0].distanceTo(v[1]), h = unit ? 1 : v[0].distanceTo(v[3]), o = unit ? 0 : (w - v[3].distanceTo(v[2])) / 2, uv = [[0, 0], [w, 0], [w - o, h], [o, h]];
    for (const i of [0, 1, 2, 0, 2, 3]) this.vert(v[i], n, kind, glow, uv[i][0] + off[0], uv[i][1] + off[1]);
  }
  /** x, y, z: the middle of its foot. `top`: how much smaller above. `sides`: which of front, right, back, left, top and bottom to draw. */
  box(col: number, w: number, h: number, d: number, x: number, y: number, z: number, kind = 0, glow = 0, top = 1, sides = 'frbltu') {
    const X = w / 2, Z = d / 2, x1 = X * top, z1 = Z * top, B = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]], T = [[x - x1, y + h, z + z1], [x + x1, y + h, z + z1], [x + x1, y + h, z - z1], [x - x1, y + h, z - z1]];
    for (let i = 0; i < 4; i++) if (sides.includes('frbl'[i])) { const j = (i + 1) % 4; this.quad([B[i], B[j], T[j], T[i]], col, kind, glow, 1, [i % 2 ? z * 1.7 : x - X, y]); } if (sides.includes('t')) this.quad(T, col, kind, glow, 1, [x - X, z]); if (sides.includes('u')) this.quad([B[3], B[2], B[1], B[0]], col, kind, glow, 0.8);
  }
  /** Rows of points, smooth all over. `round`: each row closes on itself. The pattern runs along the rows, in units. */
  grid(rows: P[][], col: Tint, kind = 0, glow = 0, round = false, off: P = [0, 0]) {
    const R = rows.length, N = rows[0].length, V = rows.map(r => r.map(e => new THREE.Vector3(e[0], e[1], e[2]).applyMatrix4(this.m))), M = V.map(r => r.map(() => new THREE.Vector3())), L = round ? N : N - 1;
    for (let j = 0; j + 1 < R; j++) for (let i = 0; i < L; i++) { const k = (i + 1) % N; n.crossVectors(a.subVectors(V[j][k], V[j][i]), b.subVectors(V[j + 1][i], V[j][i])); if (n.lengthSq() < 1e-12) n.crossVectors(a.subVectors(V[j + 1][k], V[j + 1][i]), b.subVectors(V[j + 1][i], V[j][k])); for (const [y, x] of [[j, i], [j, k], [j + 1, i], [j + 1, k]]) M[y][x].add(n); }
    for (const r of M) for (const q of r) if (q.lengthSq() > 0) q.normalize(); else q.set(0, 1, 0);
    const us = V.map(r => { let s = 0; return r.map((v, i) => (i ? (s += v.distanceTo(r[i - 1])) : 0)); }), end = V.map((r, j) => us[j][N - 1] + r[N - 1].distanceTo(r[0])), vs = V.map(() => 0); for (let j = 1; j < R; j++) { let s = 0; for (let i = 0; i < N; i++) s += V[j][i].distanceTo(V[j - 1][i]); vs[j] = vs[j - 1] + s / N; }
    for (let j = 0; j + 1 < R; j++) for (let i = 0; i < L; i++) { const k = (i + 1) % N, u = (y: number, x: number) => (round && x === 0 && k === 0 ? end[y] : us[y][x]) + off[0]; c.set(tint(col, i, j)); for (const [y, x] of [[j, i], [j, k], [j + 1, k], [j, i], [j + 1, k], [j + 1, i]]) this.vert(V[y][x], M[y][x], kind, glow, u(y, x), vs[y] + off[1]); }
  }
  /** As many sides as somebody can tell from where he stands: `r` its radius, `z` how far back. */
  private sides(r: number, z: number, seg: number) { const e = this.m.elements, R = (r * this.m.getMaxScaleOnAxis() * 22) / Math.max(14, 20 - (e[10] * z + e[14])); return Math.min(seg, R < 0.055 ? 5 : R < 0.12 ? 6 : R < 0.2 ? 8 : R < 0.36 ? 10 : R < 0.7 ? 12 : 24); }
  /** Turned shape: radius and height, pairs from below. `sz`: how deep, as a share of how wide. */
  turn(col: Tint, prof: P[], x: number, y: number, z: number, seg = 12, kind = 0, glow = 0, sz = 1) { seg = this.sides(Math.max(...prof.map(q => q[0])), z, seg); this.grid(prof.map(([r, h]) => Array.from({ length: seg }, (_, i) => { const A = (i / seg) * TAU; return [x + Math.sin(A) * r, y + h, z + Math.cos(A) * r * sz]; })), col, kind, glow, true); }
  ball(col: Tint, r: number, x: number, y: number, z: number, kind = 0, glow = 0, sy = 1, seg = 12, sz = 1) { seg = this.sides(r, z, seg); const N = Math.max(seg < 6 ? 3 : 4, Math.round(seg * 0.6)); this.turn(col, Array.from({ length: N + 1 }, (_, i) => { const t = (i / N - 0.5) * Math.PI; return [Math.max(0.001, Math.cos(t) * r), Math.sin(t) * r * sy]; }), x, y, z, seg, kind, glow, sz); }
  /** A tube through points; its radius may change with how far along, 0 to 1. */
  rope(col: Tint, pts: P[], r: number | ((t: number) => number), N = 12, seg = 6, kind = 0, glow = 0) {
    const cv = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))) : new THREE.LineCurve3(new THREE.Vector3(...(pts[0] as [number, number, number])), new THREE.Vector3(...(pts[1] as [number, number, number]))), up = new THREE.Vector3(), t = new THREE.Vector3(), o = new THREE.Vector3(), e = new THREE.Vector3();
    this.grid(Array.from({ length: N + 1 }, (_, i) => { const u = i / N, R = typeof r === 'number' ? r : r(u); cv.getPoint(u, o); cv.getTangent(u, t); up.set(0.13, 0, 1).cross(t).normalize(); if (up.lengthSq() < 0.5) up.set(1, 0, 0); e.crossVectors(t, up); return Array.from({ length: seg }, (_, j) => { const A = (j / seg) * TAU; return [o.x + (up.x * Math.cos(A) + e.x * Math.sin(A)) * R, o.y + (up.y * Math.cos(A) + e.y * Math.sin(A)) * R, o.z + (up.z * Math.cos(A) + e.z * Math.sin(A)) * R]; }); }), col, kind, glow, true);
  }
  /** A stick from one point to another. */
  beam(col: number, p: P, q: P, r0: number, r1 = r0, seg = 6, kind = 0, glow = 0) { this.rope(col, [p, q], t => r0 + (r1 - r0) * t, 1, seg, kind, glow); }
  /** A square timber from one point to another in a plane of equal z, `w` high and `d` deep. */
  timber(col: number, p: P, q: P, w = 0.14, d = w, kind = PLANK) { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, X = (-dy / L) * w / 2, Y = (dx / L) * w / 2, z = p[2] + d / 2, e = p[2] - d / 2, A = [[p[0] - X, p[1] - Y], [q[0] - X, q[1] - Y], [q[0] + X, q[1] + Y], [p[0] + X, p[1] + Y]]; this.quad(A.map(r => [r[0], r[1], z]), col, kind); for (let i = 0; i < 4; i++) { const r = A[i], s = A[(i + 1) % 4]; this.quad([[r[0], r[1], e], [s[0], s[1], e], [s[0], s[1], z], [r[0], r[1], z]], col, kind, 0, 0.85); } }
  /** A skin given by a function of 0..1 and 0..1; seen from both sides unless `one`. */
  skin(f: (u: number, v: number) => P, nu: number, nv: number, col: Tint, kind = 0, glow = 0, one = false) { const rows = Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => f(i / nu, j / nv))); this.grid(rows, col, kind, glow); if (!one) this.grid(rows.map(r => r.slice().reverse()), typeof col === 'function' ? (i, j) => col(nu - 1 - i, j) : col, kind, glow); }
  /** A flat outline in the plane z, with a thickness behind it. No deep bays. */
  cut(col: number, pts: P[], z: number, d = 0.2, kind = 0, glow = 0) { const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; this.quad([[mx, my, z], [p[0], p[1], z], [q[0], q[1], z], [q[0], q[1], z]], col, kind, glow); if (d) this.quad([[p[0], p[1], z], [p[0], p[1], z - d], [q[0], q[1], z - d], [q[0], q[1], z]], col, kind, glow, 0.8); }); }
  /** An arch: the wall between two pillars, from its spring at `y` up to `top`, open below. */
  arch(col: number, x0: number, x1: number, y: number, top: number, z: number, d: number, kind = 0, N = 14, rise = 0.5) {
    const m = (x0 + x1) / 2, r = (x1 - x0) / 2, f = (t: number) => [m - Math.cos(t * Math.PI) * r, y + Math.sin(t * Math.PI) * r * rise * 2]; for (let i = 0; i < N; i++) { const p = f(i / N), q = f((i + 1) / N); this.quad([[p[0], p[1], z], [q[0], q[1], z], [q[0], top, z], [p[0], top, z]], col, kind, 0, 1, [p[0], p[1]]); this.quad([[p[0], p[1], z - d], [q[0], q[1], z - d], [q[0], q[1], z], [p[0], p[1], z]], col, kind, 0, 0.7); }
  }
  /** The light of a window with its bars and curtains, painted by the material on two triangles. `lit` 0: nobody left a lamp on. `seed`: a whole number, which picks its curtains. */
  pane(x: number, y: number, z: number, w: number, h: number, light: number, lit = 1.4, seed = 0) { const W = w / 2; this.quad([[x - W, y, z], [x + W, y, z], [x + W, y + h, z], [x - W, y + h, z]], light, WINDOW, lit, 1, [seed % 64, 0], true); }
  /** A window near by: frame, sill, pane. */
  win(x: number, y: number, z: number, w: number, h: number, light: number, lit = 1.4, seed = 0, frame = 0xffe8c8) { this.box(frame, w + 0.2, h + 0.2, 0.09, x, y - 0.1, z + 0.045, 0, 0, 1, 'frlt'); this.box(frame, w + 0.36, 0.1, 0.26, x, y - 0.16, z + 0.13, 0, 0, 1, 'frltu'); this.pane(x, y, z + 0.1, w, h, light, lit, seed); }
  /** Whether anything is in it yet. */
  get size() { return this.p.length / 9; }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aK', this.k, 4], ['aM', this.mv, 4]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); this.p = []; this.n = []; this.c = []; this.k = []; this.mv = []; return g; }
  /** One mesh of all of it. What floats leaves its place, so give that a Kit of its own, with `cast` false and `everywhere` true. */
  build(cast = true, receive = true, everywhere = false) { const m = new THREE.Mesh(this.geometry(), townMat()); m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = !everywhere; m.matrixAutoUpdate = false; return m; }
  /** The same for `merge` and `glowMat` (props-kit.ts): colours and light, without patterns and without knowing the sea. */
  plain() { const g = new THREE.BufferGeometry(), glow = Array.from({ length: this.k.length / 4 }, (_, i) => (this.k[i * 4] === PAPER ? 0 : this.k[i * 4 + 1])); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(glow, 1)); return g; }
}
/** One Kit for each stretch of the way, so that what is out of the picture is not drawn. */
export class Stretches {
  private all = new Map<number, Kit>(); constructor(public size = 36) {}
  at(x: number) { const i = Math.floor(x / this.size); let k = this.all.get(i); if (!k) this.all.set(i, (k = new Kit())); return k; }
  build(into: THREE.Object3D, cast = true, receive = true) { for (const k of this.all.values()) if (k.size) into.add(k.build(cast, receive)); }
}

let kept: THREE.MeshStandardMaterial | null = null;
/** The one material of a town. sea.ts drenches it like any other. */
export function townMat() {
  if (kept) return kept; const m = (kept = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); m.customProgramCacheKey = () => 'town';
  m.onBeforeCompile = sh => {
    sh.uniforms.uSea = SEA.uSea; sh.uniforms.uDay = SEA.uDay; sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aK, aM; varying vec4 vK; varying vec3 vWp; uniform vec4 uSea[11]; uniform vec4 uDay[8]; uniform float uTime;
      float dayAt(vec3 p){ float m = smoothstep(0.35, 0.95, uSea[10].x); for (int i = 0; i < 8; i++) { vec4 q = uDay[i]; if (q.z > 0.02) { vec3 v = p - vec3(q.xy, -0.6); v.z *= v.z < 0.0 ? 0.62 : 0.9; m = max(m, smoothstep(q.z, q.z * 0.7, length(v))); } } return m; }
      mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      float mvK = floor(aM.w + 0.001), mvS = fract(aM.w + 0.001) ; vec3 mvP = position - aM.xyz, mvAt = (modelMatrix * vec4(aM.xyz, 1.0)).xyz; float mvIn = uSea[0].w * smoothstep(-0.2, 0.6, uSea[0].x - mvAt.y);
      if (mvK == 1.0) { float o = dayAt(mvAt) * 2.35 + 0.05 * sin(uTime * 0.9 + mvAt.x * 3.0); mat2 r = rot(mvS < 0.5 ? o : -o); mvP.xz = r * mvP.xz; objectNormal.xz = r * objectNormal.xz; }
      else if (mvK == 2.0) { float t = uTime * mix(1.1, 0.7, mvIn) + mvS * 40.0, w = mix(0.045, 0.13, mvIn); mat2 r = rot(w * (sin(t) + 0.4 * sin(t * 2.3 + 1.0))), q = rot(w * 0.8 * cos(t * 0.83)); mvP.xy = r * mvP.xy; mvP.zy = q * mvP.zy; objectNormal.xy = r * objectNormal.xy; }
      else if (mvK == 3.0) { float d = dayAt(mvAt), t = uTime * 1.15 + mvS * 40.0; mvP.y *= 1.0 + (0.10 + 0.05 * d) * sin(t) + 0.02 * sin(t * 2.0); mvP.x += d * 0.12 * sin(uTime * 0.31 + mvS * 9.0) * mvP.y; }
      else if (mvK == 4.0) { float up = (uSea[0].x - mvAt.y) * uSea[0].w, on = smoothstep(0.0, 0.35, up), t = uTime * 1.05 + mvS * 40.0; mat2 r = rot(mix((mvS - 0.5) * 0.5, 0.05 * sin(t), on)); mvP.xy = r * mvP.xy; objectNormal.xy = r * objectNormal.xy; mvP.y += max(0.0, up) + on * 0.07 * sin(t * 1.2 + 1.0); }`)
      .replace('#include <begin_vertex>', `vec3 transformed = mvK > 0.5 ? aM.xyz + mvP : position; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vK = aK;
      { float kd = floor(aK.x + 0.5), over = uSea[0].w > 0.5 ? uSea[0].x - vWp.y : -9.0, f = fract(vWp.x * 0.37 + vWp.z * 0.71);
        if (kd == 2.0) vK.y *= mix(1.0, 1.05, smoothstep(-0.2, 1.2, over)); else if (kd == 12.0) vK.y *= mix(1.0, 0.07, smoothstep(-0.7 + f * 0.4, 0.15 + f * 0.4, over)); else if (kd == 13.0) vK.y *= mix(0.05, 1.0, smoothstep(-3.4 - f, -2.3 - f * 0.6, over)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vK; varying vec3 vWp; float tShine = 0.0, tMetal = 0.0; vec3 tLight = vec3(0.0);
      float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float kd = floor(vK.x + 0.5); vec2 q = vK.zw; float away = smoothstep(26.0, 75.0, length(vViewPosition)); vec3 b = diffuseColor.rgb, g = b;
      if (kd == 1.0) { // round tiles, each a little different, here and there one of another colour
        vec2 s = vec2(0.44, 0.36); float row = floor(q.y / s.y), half_ = 0.5 * mod(row, 2.0); vec2 t = vec2(fract(q.x / s.x + half_) - 0.5, fract(q.y / s.y)); float id = hh(vec2(floor(q.x / s.x + half_), row) + 3.0);
        float e = t.y - 0.44 * (1.0 - sqrt(max(0.0, 1.0 - 3.7 * t.x * t.x))); g = b * (0.74 + 0.5 * id) * mix(0.36, 1.0, smoothstep(0.0, 0.14, e)) * (1.14 - 0.34 * t.y) * (0.9 + 0.2 * (1.0 - 4.0 * t.x * t.x)); g = mix(g, b.gbr * 1.05, step(0.955, id) * 0.55); g = mix(g, b * 0.94, away); tShine = 0.7; }
      else if (kd == 8.0) { // glazed tiles with a painted flower: whatever the sea reaches
        vec2 s = q / 0.52, t = fract(s) - 0.5; float id = hh(floor(s) + 1.7), edge = smoothstep(0.5, 0.46, max(abs(t.x), abs(t.y))), a = atan(t.y, t.x), r = length(t), fl = smoothstep(0.035, 0.0, abs(r - 0.27 - 0.07 * cos(a * 4.0))) + smoothstep(0.03, 0.0, abs(r - 0.10)), cor = smoothstep(0.17, 0.13, length(abs(t) - 0.5));
        vec3 pale = mix(vec3(0.98, 0.90, 0.74), b, 0.12); g = mix(b * (0.72 + 0.4 * id), pale, clamp(fl + cor * 0.8, 0.0, 1.0)); g = mix(g, mix(pale, b, 0.35), step(0.86, id)); g = mix(vec3(0.62, 0.50, 0.42), g, edge); g = mix(g, b * 0.9, away); tShine = 0.9; }
      else if (kd == 3.0) { float s = vv(q * 1.3 + vWp.xz) * 0.6 + vv(q * 6.0) * 0.4, stroke = vv(vec2(q.x * 1.2, q.y * 9.0)); g = b * (0.84 + 0.24 * s + 0.08 * stroke); g *= mix(vec3(0.86, 0.80, 0.84), vec3(1.0), smoothstep(0.0, 1.3, q.y)); }
      else if (kd == 4.0) { float s = vv(vWp.xz * 1.1) * 0.5 + vv(vWp.xz * vec2(9.0, 5.0) + vWp.y * 3.0) * 0.5; g = b * (0.62 + 0.76 * s); g += vec3(0.10, 0.09, 0.0) * smoothstep(0.62, 0.8, s); }
      else if (kd == 17.0) { float s = vv(vec2(vWp.x * 3.4 + vWp.z, vWp.y * 3.4)), t = vv(vec2(vWp.x * 9.0, vWp.y * 9.0 + vWp.z * 7.0)); g = b * (0.55 + 0.55 * s + 0.4 * t); }
      else if (kd == 5.0) { // round-headed cobbles
        vec2 s = q * vec2(1.75, 2.3); s.x += 0.5 * mod(floor(s.y), 2.0) + 0.2 * hh(vec2(floor(s.y), 2.0)); vec2 t = fract(s) - 0.5; float id = hh(floor(s)), r = smoothstep(0.52, 0.34, length(max(abs(t) - 0.22, 0.0)) + 0.22 + 0.05 * id); g = b * mix(0.46, (0.78 + 0.42 * id) * (1.05 - 0.3 * dot(t, t) * 3.0), mix(r, 0.82, away)); g = mix(g, g * vec3(1.05, 0.88, 1.12), step(0.7, id)); tShine = 0.35 * r; }
      else if (kd == 6.0) { float i = floor(q.y * 3.4), r = fract(q.y * 3.4), id = hh(vec2(i, 3.0)), gr = vv(vec2(q.x * 1.4 + id * 9.0, q.y * 26.0)); g = b * (0.80 + 0.30 * id) * (0.86 + 0.26 * gr) * mix(mix(0.42, 1.0, smoothstep(0.0, 0.09, r)), 1.0, away); }
      else if (kd == 7.0) { vec2 s = q / vec2(0.46, 0.22); s.x += 0.5 * mod(floor(s.y), 2.0); vec2 t = abs(fract(s) - 0.5); float id = hh(floor(s) + 9.0), e = smoothstep(0.5, 0.44, t.x) * smoothstep(0.5, 0.40, t.y); g = mix(b * 0.45, b * (0.72 + 0.5 * id), mix(e, 0.85, away)); }
      else if (kd == 9.0) { float s = vv(vec2(q.x * 0.5 + 3.0 * vv(q * 0.3), q.y * 1.6)) * 0.6 + vv(q * vec2(1.7, 4.0)) * 0.4, lay = vv(vec2(q.x * 0.12, q.y * 2.6 + 2.0 * vv(q * 0.4))); g = b * (0.6 + 0.75 * s) * (0.78 + 0.36 * lay); }
      else if (kd == 16.0) { float s = vv(q * 0.7) * 0.5 + vv(q * 2.6) * 0.3 + vv(q * 9.0) * 0.2, st = smoothstep(0.30, 0.26, length(fract(q * 0.55 + vv(floor(q * 0.55) * 3.1) * 0.4) - 0.5)) * step(0.72, hh(floor(q * 0.55) + 4.0)); g = b * (0.55 + 0.8 * s); g = mix(g, b * 1.9 + 0.03, st * 0.7); }
      else if (kd == 10.0) { // wallpaper: stripes, sprigs, diamonds
        float w = floor(vK.y + 0.01); vec3 hi = mix(b, vec3(1.0, 0.93, 0.80), 0.42); if (w < 0.5) { float s = fract(q.x * 1.25); g = mix(b, hi, smoothstep(0.0, 0.03, s - 0.5) * 0.7); g = mix(g, b * 0.72, smoothstep(0.035, 0.0, abs(s - 0.25)) * 0.6); }
        else if (w < 1.5) { vec2 s = q * 1.5; s.x += 0.5 * mod(floor(s.y), 2.0); vec2 t = fract(s) - 0.5; float a = atan(t.y, t.x), r = length(t); g = mix(b, hi, smoothstep(0.03, 0.0, r - 0.15 - 0.07 * cos(a * 5.0))); g = mix(g, b * 0.6, smoothstep(0.055, 0.03, r)); }
        else { vec2 t = abs(fract(q * vec2(1.1, 0.9)) - 0.5); float d = t.x + t.y; g = mix(b, hi, smoothstep(0.03, 0.0, abs(d - 0.5)) * 0.9 + smoothstep(0.13, 0.10, d)); }
        g *= 0.9 + 0.16 * vv(q * 2.0); g = mix(g, b, away); }
      else if (kd == 11.0) { vec2 s = q * 2.7, t = fract(s), i = floor(s); float id = hh(i + floor(b.r * 40.0)); vec3 pal = id < 0.34 ? b : id < 0.6 ? mix(b, vec3(1.0, 0.93, 0.80), 0.82) : id < 0.8 ? b.gbr : b * 0.62; float st = max(smoothstep(0.07, 0.03, t.x), smoothstep(0.07, 0.03, t.y)), dot_ = step(0.5, id) * smoothstep(0.16, 0.12, length(t - 0.52)); g = mix(pal, mix(b, vec3(1.0, 0.95, 0.85), 0.6), dot_ * 0.8); g *= 1.0 - 0.45 * st; }
      else if (kd == 18.0) { vec2 i = floor(q * 1.25); float ck = mod(i.x + i.y, 2.0); g = mix(b, vec3(1.0, 0.92, 0.80) * 0.92, ck * 0.75) * (0.9 + 0.16 * hh(i)); vec2 t = abs(fract(q * 1.25) - 0.5); g *= 1.0 - 0.4 * smoothstep(0.47, 0.49, max(t.x, t.y)); g = mix(g, b * 1.1, away); tShine = 0.6; }
      else if (kd == 15.0) { tMetal = 0.9; tShine = 0.75; }
      else if (kd == 2.0) { // a window: bars, curtains drawn to the sides, the lamp somewhere behind them
        float seed = floor(q.x), u = fract(q.x), v = clamp(q.y, 0.0, 1.0), h1 = hh(vec2(seed, 5.0)), h2 = hh(vec2(seed, 11.0));
        float bars = max(smoothstep(0.035, 0.022, abs(u - 0.5)), smoothstep(0.026, 0.016, abs(v - 0.56))), fold = 0.5 + 0.5 * sin(u * 60.0 + h1 * 9.0), part = (0.10 + 0.16 * h1) + 0.16 * v * v * step(0.3, h2), cur = smoothstep(part + 0.02, part - 0.02, min(u, 1.0 - u));
        vec2 at = vec2(0.32 + 0.36 * h2, 0.30 + 0.35 * h1); float lampy = 0.55 + 0.75 * exp(-dot((vec2(u, v) - at) * vec2(1.0, 1.4), (vec2(u, v) - at) * vec2(1.0, 1.4)) * 5.0); vec3 room = b * lampy, cloth = mix(b, vec3(1.0, 0.45, 0.25), 0.35) * (0.45 + 0.3 * fold); vec3 l = mix(room, cloth, cur); l = mix(l, b * 0.05, mix(bars, bars * 0.5, away));
        float on = step(0.02, vK.y); tLight = l * vK.y; g = mix(mix(vec3(0.05, 0.10, 0.14), vec3(0.16, 0.26, 0.30), smoothstep(0.2, 0.9, v + u * 0.3)) * (1.0 - 0.6 * bars) + cur * vec3(0.10, 0.07, 0.07), b * 0.35 * (1.0 - bars), on); tShine = 0.8 * (1.0 - on); }
      if (kd >= 12.0 && kd <= 14.0) tLight = b * mix(vec3(1.0), b, 0.4) * vK.y; else if (kd != 2.0 && kd != 10.0 && vK.y > 0.0) tLight = g * vK.y;
      diffuseColor.rgb = g; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.22, tShine);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = tMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += tLight;');
  };
  return m;
}

/** `w`, `h`, `d`: width, height to the ridge, depth. `sea`: how high over its foot the sea stands when it is in; there is a second front door with a jetty then. `lit`: the share of its windows that is lit. */
export interface House { w: number; h: number; d: number; tile: number; wall: number; sea?: number; lit?: number; seed?: number }
/** The pieces of one house, for `merge` and `glowMat`: its foot in the middle of the street at the origin, its front towards us. It has colours and light but no patterns; `house` with a Kit is the richer one. */
export function houseFront(o: House): THREE.BufferGeometry[] { const k = new Kit(), l: HouseLook = { x: 0, y: 0, z: o.d / 2, w: o.w, h: o.h - Math.min(o.d * 0.62, o.h * 0.4), rise: Math.min(o.d * 0.62, o.h * 0.4), d: o.d, tile: o.tile, wall: o.wall, sea: o.sea, lit: o.lit, seed: o.seed }; house(k, l); return [k.plain()]; }
