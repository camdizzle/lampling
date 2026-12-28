/** What the Late Ferry and her two places are built from: shapes gathered into one mesh, and one material that draws planks, soil, grass, rock, tiles and lamplight by itself. So a whole ship is one draw call. Worked out from the kit of the sheet of twelve (preview/sheet/kit.ts). */
import * as THREE from 'three';
import { U, noise } from '../art';

/** What a surface is made of. */
export const PLAIN = 0, TILES = 1, GLASS = 2, PLASTER = 3, GRASS = 4, SOIL = 5, PLANK = 6, BRASS = 7, STONE = 8, ROCK = 9, STRIPE = 10, CLOTH = 11, BARK = 12;
export type P3 = [number, number, number]; export type Tint = number | ((x: number, y: number, z: number, out: THREE.Color) => void);
const c = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), TAU = Math.PI * 2;
export const mixed = (p: number, q: number, k: number) => new THREE.Color(p).lerp(new THREE.Color(q), k).getHex();

export class Build {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = []; e: number[] = []; m = new THREE.Matrix4(); private s: THREE.Matrix4[] = [];
  /** For whatever is made next: in which order this lamp goes on (0 to 1, 0: it always burns), and how far it moves in the wind. */ order = 0; sway = 0;
  push(x = 0, y = 0, z = 0, ry = 0, s: number | P3 = 1, rx = 0, rz = 0) { this.s.push(this.m.clone()); const v = typeof s === 'number' ? [s, s, s] : s; this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(v[0], v[1], v[2]))); return this; }
  pop() { this.m = this.s.pop()!; return this; }
  private vert(v: THREE.Vector3, m: THREE.Vector3, col: Tint, kind: number, glow: number, u: number, w: number, dark = 1) { if (typeof col === 'function') col(v.x, v.y, v.z, c); else c.set(col); this.p.push(v.x, v.y, v.z); this.n.push(m.x, m.y, m.z); this.c.push(c.r * dark, c.g * dark, c.b * dark); this.k.push(kind, glow, u, w); this.e.push(this.order, this.sway); }
  /** Four corners against the clock, seen from outside. The pattern runs from the first to the second, and from the first to the fourth. */
  quad(q: number[][], col: Tint, kind = 0, glow = 0, dark = 1, off = [0, 0]) {
    const v = q.map(e => new THREE.Vector3(e[0], e[1], e[2]).applyMatrix4(this.m)); n.crossVectors(a.subVectors(v[1], v[0]), b.subVectors(v[2], v[0])); if (n.lengthSq() < 1e-9) n.crossVectors(a.subVectors(v[2], v[0]), b.subVectors(v[3], v[0])); n.normalize(); if (this.m.determinant() < 0) n.negate(); const m = n.clone();
    const w = v[0].distanceTo(v[1]), h = v[0].distanceTo(v[3]), w2 = v[3].distanceTo(v[2]), o = (w - w2) / 2, uv = [[0, 0], [w, 0], [w - o, h], [o, h]]; for (const i of [0, 1, 2, 0, 2, 3]) this.vert(v[i], m, col, kind, glow, uv[i][0] + off[0], uv[i][1] + off[1], dark);
  }
  /** One blade of grass; its tip leans by dx, dz, and moves. */
  blade(x: number, y: number, z: number, h: number, w: number, dx: number, dz: number, col: number, tip = col, ry = 0) {
    const C1 = Math.cos(ry) * w, S1 = Math.sin(ry) * w, v = [new THREE.Vector3(x - C1, y, z - S1), new THREE.Vector3(x + C1, y, z + S1), new THREE.Vector3(x + dx, y + h, z + dz)]; n.set(0, 0.8, 0.6).transformDirection(this.m); const m = n.clone(), keep = this.sway; v.forEach((q, i) => { q.applyMatrix4(this.m); this.sway = i === 2 ? 0.05 + Math.abs(h) * 0.1 : 0; this.vert(q, m, i === 2 ? tip : col, 0, i === 2 ? 0.06 : 0, 0, 0, i === 2 ? 1 : 0.72); }); this.sway = keep;
  }
  /** Any geometry of three.js. */
  geo(g: THREE.BufferGeometry, col: Tint, kind = 0, glow = 0) {
    const q = g.index ? g.toNonIndexed() : g; if (!q.attributes.normal) q.computeVertexNormals(); const P = q.attributes.position, N = q.attributes.normal, T = q.attributes.uv, v = new THREE.Vector3(), m = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(this.m);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(this.m); m.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.vert(v, m, col, kind, glow, T ? T.getX(i) : v.x, T ? T.getY(i) : v.y); } g.dispose(); return this;
  }
  /** x, y, z: middle of the foot. `top`: how much smaller above. */
  box(col: Tint, w: number, h: number, d: number, x: number, y: number, z: number, kind = 0, glow = 0, top = 1) {
    const X = w / 2, Z = d / 2, x1 = X * top, z1 = Z * top, B = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]], T = [[x - x1, y + h, z + z1], [x + x1, y + h, z + z1], [x + x1, y + h, z - z1], [x - x1, y + h, z - z1]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (i === 2 && !this.behind) continue; this.quad([B[i], B[j], T[j], T[i]], col, kind, glow); } this.quad(T, col, kind, glow); this.quad([B[3], B[2], B[1], B[0]], col, kind, glow);
  }
  /** Whether boxes have a back: nobody ever sees it. */ behind = false;
  /** A skin given by a function of 0..1, 0..1, with round shading. The pattern runs in units. `wrap`: its left and right edge are one. */
  skin(f: (u: number, v: number) => ArrayLike<number>, nu: number, nv: number, col: Tint, kind = 0, glow = 0, wrap = false) {
    const P: THREE.Vector3[] = [], N: THREE.Vector3[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(new THREE.Vector3(q[0], q[1], q[2]).applyMatrix4(this.m)); N.push(new THREE.Vector3()); }
    const W = nu + 1, flip = this.m.determinant() < 0; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * W + i; for (const [p, q, r] of [[o, o + 1, o + W + 1], [o, o + W + 1, o + W]]) { n.crossVectors(a.subVectors(P[q], P[p]), b.subVectors(P[r], P[p])); if (flip) n.negate(); N[p].add(n); N[q].add(n); N[r].add(n); } }
    if (wrap) for (let j = 0; j <= nv; j++) { const p = N[j * W], q = N[j * W + nu]; p.add(q); q.copy(p); } for (const m of N) if (m.lengthSq() < 1e-12) m.set(0, 1, 0); else m.normalize();
    const at = (o: number) => { this.vert(P[o], N[o], col, kind, glow, P[o].x + P[o].z * 0.7, P[o].y); }; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * W + i, tri = [o, o + 1, o + W + 1, o, o + W + 1, o + W]; if (flip) tri.reverse(); tri.forEach(at); }
  }
  /** Turned shape: radius and height pairs from below. */
  turn(col: Tint, prof: number[][], x = 0, y = 0, z = 0, seg = 16, kind = 0, glow = 0, sz = 1) { const L = prof.length - 1; this.skin((u, v) => { const j = Math.min(L - 1, Math.floor(v * L + 1e-6)), t = v * L - j, r = prof[j][0] + (prof[j + 1][0] - prof[j][0]) * t, h = prof[j][1] + (prof[j + 1][1] - prof[j][1]) * t, A = u * TAU; return [x + Math.sin(A) * r, y + h, z + Math.cos(A) * r * sz]; }, seg, L, col, kind, glow, true); }
  ball(col: Tint, r: number, x: number, y: number, z: number, kind = 0, glow = 0, sy = 1, /** a knob needs fewer sides than a head */ seg = r < 0.06 ? 7 : r < 0.13 ? 9 : 14, bumpy = 0) { const N = Math.max(5, Math.round(seg * 0.6)); this.skin((u, v) => { const t = (v - 0.5) * Math.PI, A = u * TAU, X = Math.sin(A) * Math.cos(t), Y = Math.sin(t), Z = Math.cos(A) * Math.cos(t), q = r * (1 + bumpy * (noise(X * 1.7 + x, Y * 1.7 + y, Z * 1.7) - 0.5)); return [x + X * q, y + Y * q * sy, z + Z * q]; }, seg, N, col, kind, glow, true); }
  /** A stick from one point to another. */
  beam(col: Tint, p: number[], q: number[], r0: number, r1 = r0, seg = 6, kind = 0, glow = 0) { this.rope(col, [p, q], t => r0 + (r1 - r0) * t, 1, seg, kind, glow); }
  /** A tube through points; its radius is a function of how far along. */
  rope(col: Tint, pts: number[][], r: number | ((t: number) => number), N = 12, seg = 6, kind = 0, glow = 0) {
    const cv = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))) : new THREE.LineCurve3(new THREE.Vector3(...(pts[0] as P3)), new THREE.Vector3(...(pts[1] as P3))), up = new THREE.Vector3(), t = new THREE.Vector3(), rows = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, o = cv.getPoint(u), e = new THREE.Vector3(); cv.getTangent(u, t); up.set(0.13, 0, 1).cross(t).normalize(); if (up.lengthSq() < 0.5) up.set(1, 0, 0); e.crossVectors(t, up); return { o, x: up.clone(), e, R: typeof r === 'number' ? r : r(u) }; });
    this.skin((u, v) => { const q = rows[Math.round(v * N)], A = -u * TAU, X = Math.cos(A) * q.R, E = Math.sin(A) * q.R; return [q.o.x + q.x.x * X + q.e.x * E, q.o.y + q.x.y * X + q.e.y * E, q.o.z + q.x.z * X + q.e.z * E]; }, seg, N, col, kind, glow, true);
  }
  /** A flat outline in the plane z, with a thickness behind it. Only for outlines without deep bays. */
  cut(col: Tint, pts: number[][], z: number, d = 0.2, kind = 0, glow = 0) { if (pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pts = [...pts].reverse(); const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; this.quad([[mx, my, z], [p[0], p[1], z], [q[0], q[1], z], [q[0], q[1], z]], col, kind, glow, 1, [p[0], p[1]]); if (d) this.quad([[p[0], p[1], z], [p[0], p[1], z - d], [q[0], q[1], z - d], [q[0], q[1], z]], col, kind, glow, 0.8); }); }
  /** A window, square or with a round head (`arch`): its frame, its light, its bars. */
  win(x: number, y: number, z: number, w: number, h: number, light: number, glow = 1, frame = 0xffe8c8, bars = 0x7a3a2a, arch = 0) {
    const W = w / 2, out = (g: number) => { const R = W + g, pts: number[][] = [[x - R, y - g], [x + R, y - g]]; if (!arch) pts.push([x + R, y + h + g], [x - R, y + h + g]); else for (let i = 0; i <= 8; i++) { const A = (i / 8) * Math.PI; pts.push([x + Math.cos(A) * R, y + h - W * arch + Math.sin(A) * R * arch]); } return pts; };
    const o = this.order; this.order = 0; this.cut(frame, out(0.09), z + 0.05, 0.07); this.order = o; this.cut(light, out(0), z + 0.06, 0, GLASS, glow); this.order = 0; if (bars >= 0) { this.box(bars, 0.045, h, 0.03, x, y, z + 0.075); this.box(bars, w, 0.045, 0.03, x, y + h * 0.52, z + 0.075); } this.order = o;
  }
  /** A lamp: a small cage with light in it. */
  lamp(x: number, y: number, z: number, light: number, s = 1, cap = 0x2a2030, glow = 2) { this.turn(light, [[0.05, 0], [0.17, 0.06], [0.2, 0.2], [0.17, 0.34], [0.06, 0.44]].map(q => q.map(v => v * s)), x, y, z, 10, GLASS, glow); this.turn(cap, [[0.24, 0.38], [0.2, 0.44], [0.05, 0.6], [0.001, 0.66]].map(q => q.map(v => v * s)), x, y, z, 10); }
  get many() { return this.p.length / 9; }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aK', this.k, 4], ['aE', this.e, 2]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); this.p = this.n = this.c = this.k = this.e = []; g.computeBoundingSphere(); return g; }
  /** The same, cut across x (and with `high` across y) into pieces about as wide as this: what is out of the picture, or out of the light, is not drawn. And of what is, only the sides somebody sees: see `sides`. `mute`: more of the same stuff that throws no shadow, taken along in the same pieces. */
  pieces(mat: THREE.Material, wide: number, cast = true, high = 1e6, mute?: Build) {
    const loud = this.p.length / 9; if (mute) { for (const k of ['p', 'n', 'c', 'k', 'e'] as const) { const to = this[k]; for (const v of mute[k]) to.push(v); mute[k] = []; } }
    const at = new Map<string, number[]>(), group = new THREE.Group(), n = this.p.length / 9, p = this.p, mid = (i: number, k: number) => (p[i * 9 + k] + p[i * 9 + 3 + k] + p[i * 9 + 6 + k]) / 3; for (let i = 0; i < n; i++) { const j = `${Math.floor(mid(i, 0) / wide)} ${Math.floor(mid(i, 1) / high)}`, l = at.get(j); if (l) l.push(i); else at.set(j, [i]); }
    const all = [['p', 3], ['n', 3], ['c', 3], ['k', 4], ['e', 2]] as const, still = mat.side === THREE.FrontSide; for (const l of at.values()) {
      const s = still ? sides(p, this.e, l, cast ? loud : 0) : { order: l, seen: [0, l.length], dark: [0, l.length] }; if (!s.order.length) continue;
      const b = new Build(); for (const [k, w] of all) { const from = this[k], to = b[k]; for (const i of s.order) for (let j = i * w * 3; j < (i + 1) * w * 3; j++) to.push(from[j]); } const m = b.mesh(mat, cast); m.matrixAutoUpdate = false; group.add(m);
      const g = m.geometry, show = ([from, to]: number[]) => g.setDrawRange(from * 3, (to - from) * 3); show(s.seen); if (cast) { m.onBeforeShadow = () => show(s.dark); m.onAfterShadow = () => show(s.seen); }
    }
    this.p = this.n = this.c = this.k = this.e = []; return group;
  }
  /** For something small of which there are many, all upright and seen from the front, that at most rock a little: `halved` then draws of it what `sides` says. */
  parted() {
    const n = this.p.length / 9, s = sides(this.p, this.e, Array.from({ length: n }, (_, i) => i), n, 0.06), b = new Build(); for (const [k, w] of [['p', 3], ['n', 3], ['c', 3], ['k', 4], ['e', 2]] as const) for (const i of s.order) for (let j = i * w * 3; j < (i + 1) * w * 3; j++) b[k].push(this[k][j]);
    this.p = this.n = this.c = this.k = this.e = []; const g = b.geometry(); g.setDrawRange(0, s.seen[1] * 3); g.userData.sides = s; return g;
  }
  mesh(mat: THREE.Material, cast = true, receive = true) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = cast; m.receiveShadow = receive; return m; }
}

/** Where the light that throws the shadows comes from (stage.ts): it stands still over every level. */
const KEY = [-11, 20, 17], /** further back than this its shadows are not drawn */ DEEP = -24;
/** Of something that stays where it is, a good half is never drawn by anybody: the picture is always taken from the front, so sides turned to the back are not seen in it, and a shadow is thrown by the sides turned away from the light and by them alone.
 * The triangles are put in this order: only seen, both, only for the shadow. So each of the two passes draws one run of them, and the picture stays the same to the pixel. Whatever moves in the wind is always seen. `loud`: only triangles before this one throw a shadow. */
export function sides(p: number[], e: number[], l: number[], loud: number, slack = 0) {
  const seen: number[] = [], both: number[] = [], dark: number[] = []; for (const i of l) {
    const o = i * 9, ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, r = Math.hypot(x, y, z); if (r < 1e-7) continue;
    const moves = e[i * 6 + 1] + e[i * 6 + 3] + e[i * 6 + 5] > 0, a = moves || z + 0.85 * Math.abs(x) + 0.5 * Math.abs(y) > -slack * r, b = i < loud && p[o + 2] > DEEP && (moves || x * KEY[0] + y * KEY[1] + z * KEY[2] <= slack * r * 28); if (a && b) both.push(i); else if (a) seen.push(i); else if (b) dark.push(i);
  }
  return { order: [...seen, ...both, ...dark], seen: [0, seen.length + both.length], dark: [seen.length, seen.length + both.length + dark.length] };
}

/** The triangles somebody in front sees of a thing that is turned by `yaw` about its upright axis and otherwise leans no more than a hand's breadth: an index for its geometry. */
export function facing(k: Build, yaw = 0) {
  const p = k.p, c = Math.cos(yaw), s = Math.sin(yaw), out: number[] = []; for (let o = 0; o < p.length; o += 9) {
    const ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, r = Math.hypot(x, y, z); if (r < 1e-7) continue;
    if (z * c - x * s + 0.85 * Math.abs(x * c + z * s) + 0.5 * Math.abs(y) > -0.12 * r) out.push(o / 3, o / 3 + 1, o / 3 + 2);
  }
  return new THREE.BufferAttribute(new Uint32Array(out), 1);
}

/** Makes a mesh of a `parted` geometry draw only what each of the two passes needs. */
export function halved<T extends THREE.Mesh>(m: T): T { const g = m.geometry, s = g.userData.sides as { seen: number[]; dark: number[] } | undefined, show = ([from, to]: number[]) => g.setDrawRange(from * 3, (to - from) * 3); if (s && m.castShadow) { m.onBeforeShadow = () => show(s.dark); m.onAfterShadow = () => show(s.seen); } return m; }

export type Stuff = THREE.MeshStandardMaterial & { /** lamps whose `order` lies below this burn */ lit: { value: number }; /** how brightly */ shine: { value: number }; /** nothing of it is drawn above this height in the world */ below: { value: number }; /** heights at which the sea has stood or will stand: it leaves a pale line of salt there on the rock */ salt: { value: THREE.Vector4 } };
/** One for each thing whose lamps go on and off by themselves; the program is shared. Works with instances, whose colour is a tint. */
export function stuff(o: THREE.MeshStandardMaterialParameters = {}): Stuff {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, ...o }) as Stuff; m.lit = { value: 1.01 }; m.shine = { value: 1 }; m.below = { value: 1e6 }; m.salt = { value: new THREE.Vector4(-99, -99, -99, -99) };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: U.uTime, uLit: m.lit, uShine: m.shine, uBelow: m.below, uSalt: m.salt });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aK; attribute vec2 aE; varying vec4 vK; varying float vOrd; varying vec3 vWq; varying float vUp; uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = aK; vOrd = aE.x; { vec4 q = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        q = instanceMatrix * q;
      #endif
      vWq = q.xyz;
      #ifdef USE_INSTANCING
        vWq = position;
        #ifdef USE_INSTANCING_COLOR
          vWq += instanceColor * 23.0;
        #endif
      #endif
      vUp = (modelMatrix * q).y; if (aE.y > 0.0) { vec4 w = modelMatrix * q; transformed += aE.y * vec3(sin(uTime * 1.4 + w.x * 0.6 + w.z * 0.5) + 0.4 * sin(uTime * 3.3 + w.x * 1.7), 0.15 * sin(uTime * 1.9 + w.x), 0.35 * cos(uTime * 1.1 + w.z)); } }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vK; varying float vOrd; varying vec3 vWq; varying float vUp; uniform vec4 uSalt; uniform float uTime, uLit, uShine, uBelow; float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (vUp > uBelow) discard; float kd = floor(vK.x + 0.5); vec2 q = vK.zw; float away = smoothstep(26.0, 80.0, vFogDepth), shiny = 0.0, metal = 0.0;
      if (kd == 1.0) { vec2 s = vec2(0.42, 0.34); float row = floor(q.y / s.y); vec2 t = vec2(fract(q.x / s.x + 0.5 * mod(row, 2.0)) - 0.5, fract(q.y / s.y)); float id = hh(vec2(floor(q.x / s.x + 0.5 * mod(row, 2.0)), row));
        float e = t.y - 0.42 * (1.0 - sqrt(max(0.0, 1.0 - 3.6 * t.x * t.x))); vec3 g = diffuseColor.rgb * (0.72 + 0.55 * id) * mix(0.45, 1.0, smoothstep(0.0, 0.16, e)) * (1.12 - 0.35 * t.y); diffuseColor.rgb = mix(g, diffuseColor.rgb * 0.95, away); shiny = 0.6; }
      else if (kd == 3.0) { float s = vv(vWq.xy * 1.6 + vWq.z) * 0.6 + vv(vWq.xy * 6.0) * 0.4; diffuseColor.rgb *= 0.82 + 0.3 * s; }
      else if (kd == 4.0) { vec2 g = vWq.xz + vWq.y * vec2(0.3, 0.6); float s = vv(g * 0.55) * 0.55 + vv(g * 2.3) * 0.3 + vv(g * vec2(9.0, 5.0)) * 0.15; diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.62, 0.72, 0.82), diffuseColor.rgb * vec3(1.32, 1.18, 0.88), smoothstep(0.28, 0.72, s)); }
      else if (kd == 5.0) { vec2 g = vWq.xy + vec2(vWq.z * 0.7, 0.0); float w = g.y + 0.55 * vv(g * 0.32) + 0.16 * vv(g * 1.3), lay = floor(w * 1.05), f = fract(w * 1.05), id = hh(vec2(lay, 3.0)); vec3 d = diffuseColor.rgb; d *= 0.62 + 0.62 * id; d = mix(d, d.rbg * 1.15, step(0.66, id) * 0.35); d *= mix(0.6, 1.0, smoothstep(0.0, 0.10, f)) * (0.88 + 0.24 * vv(g * 4.0));
        vec2 s = g * vec2(1.5, 1.9) + lay * 3.7, i = floor(s), t = fract(s) - 0.5; float h = hh(i + 11.0); vec2 o = vec2(hh(i + 3.0), hh(i + 5.0)) - 0.5; float r = length((t - o * 0.45) * vec2(1.0, 1.5)); d = mix(d, vec3(0.86, 0.56, 0.52) * (0.55 + 0.6 * h) * (0.75 + 0.5 * (0.5 - t.y)), step(0.80, h) * smoothstep(0.24, 0.20, r)); diffuseColor.rgb = mix(d, diffuseColor.rgb * 0.9, away); }
      else if (kd == 6.0) { float w = 0.34, r = q.y / w, row = floor(r), f = fract(r), cut = fract(q.x / 3.1 + hh(vec2(row, 1.0)) * 3.0); diffuseColor.rgb *= mix((0.80 + 0.34 * hh(vec2(row, floor(q.x / 3.1 + hh(vec2(row, 1.0)) * 3.0)))) * (0.94 + 0.12 * vv(q * vec2(1.4, 18.0))) * mix(0.52, 1.0, smoothstep(0.0, 0.09, min(f, 1.0 - f))) * mix(0.6, 1.0, smoothstep(0.0, 0.012, cut)), 1.0, away * 0.8); }
      else if (kd == 7.0) { metal = 0.75; shiny = 0.62; }
      else if (kd == 8.0) { vec2 s = vWq.xy * vec2(0.95, 1.9) + vec2(vWq.z * 0.5, 0.0); s.x += 0.5 * mod(floor(s.y), 2.0) + 0.25 * hh(vec2(floor(s.y), 9.0)); vec2 i = floor(s), t = fract(s); float e = min(min(t.x, 1.0 - t.x) / 0.95, min(t.y, 1.0 - t.y) / 1.9), id = hh(i); vec3 d = diffuseColor.rgb * (0.74 + 0.5 * id) * (0.86 + 0.28 * vv(vWq.xy * 3.0 + i)) * mix(0.5, 1.0, smoothstep(0.015, 0.07, e)); d = mix(d, vec3(0.30, 0.72, 0.42) * 0.8, smoothstep(0.60, 0.64, vv(vWq.xy * 1.1 + 4.0) * 0.8 + 0.2 * vv(vWq.xy * 9.0)) * 0.55); diffuseColor.rgb = mix(d, diffuseColor.rgb, away); }
      else if (kd == 9.0) { vec2 g = vWq.xy + vec2(vWq.z * 0.8, 0.0); float s = vv(vec2(g.x * 0.5 + 3.0 * vv(g * 0.3), g.y * 1.6)) * 0.6 + vv(g * vec2(1.7, 4.0)) * 0.4, lay = vv(vec2(g.x * 0.12, g.y * 2.2 + 2.0 * vv(g * 0.4))); diffuseColor.rgb *= (0.62 + 0.72 * s) * (0.78 + 0.36 * lay); vec4 w = abs(vec4(vUp + 0.3 * (vv(g * 0.8) - 0.5)) - uSalt); float line = max(max(smoothstep(0.16, 0.09, w.x), smoothstep(0.16, 0.09, w.y)), max(smoothstep(0.16, 0.09, w.z), smoothstep(0.16, 0.09, w.w))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 1.0, 0.90), line * (0.35 + 0.5 * vv(g * vec2(1.4, 5.0)))); }
      else if (kd == 10.0) { float r = fract(q.x * 1.1); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.90, 0.74), smoothstep(0.48, 0.52, r)); }
      else if (kd == 11.0) { float s = vv(q * 26.0); vec2 g = abs(fract(q * 1.9) - 0.5); diffuseColor.rgb *= (0.9 + 0.16 * s) * mix(0.8, 1.0, smoothstep(0.44, 0.40, max(g.x, g.y))) ; }
      else if (kd == 12.0) { diffuseColor.rgb *= 0.66 + 0.62 * vv(vec2(vWq.x * 5.0 + vWq.z * 4.0 + vv(vWq.xy * 1.2) * 3.0, vWq.y * 1.1)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.24, shiny);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = max(metalnessFactor, metal);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (vK.y > 0.0) { float on = vOrd <= 0.0 ? 1.0 : smoothstep(vOrd - 0.02, vOrd + 0.02, uLit); vec3 lamp = vColor.rgb * vK.y; if (kd == 2.0) lamp *= (0.72 + 0.4 * vv(q * 3.0 + vWq.xy)) * mix(0.05, 1.0, on) * uShine; if (kd == 2.0) diffuseColor.rgb *= mix(0.25, 1.0, on); totalEmissiveRadiance += lamp; }`);
  };
  m.customProgramCacheKey = () => 'ferry-stuff'; return m;
}

/** Whether something at x, z, about r wide, can be in this camera's picture: what comes in hundreds asks this before it is drawn. */
export const seenBy = (cam?: THREE.PerspectiveCamera) => (x: number, z: number, r: number) => !cam || Math.abs(x - cam.position.x) < (cam.position.z - z) * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect * 1.04 + r;
/** `n` puffs of steam or smoke: soft cards that turn to whoever looks, uneven at their edges, lit from below. Their matrices say where and how big. */
export function steam(n: number, color: number, below: number, opacity: number) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsLib.fog, uTime: U.uTime, uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(below) }, uO: { value: opacity } },
    vertexShader: 'varying vec2 vQ; varying float vN;\n#include <fog_pars_vertex>\nvoid main(){ vQ = position.xy; vN = float(gl_InstanceID) * 3.7; vec4 mvPosition = modelViewMatrix * (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)); mvPosition.xy += position.xy * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz)); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `varying vec2 vQ; varying float vN; uniform vec3 uA, uB; uniform float uO, uTime;\n#include <fog_pars_fragment>\nfloat h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec2 q = vQ + vN; float w = 0.65 * n(q * 1.9 + uTime * 0.15) + 0.35 * n(q * 4.3 - uTime * 0.2), a = smoothstep(1.08, 0.30, length(vQ) + 0.62 * (w - 0.42)); gl_FragColor = vec4(mix(uB, uA, clamp(0.55 + 0.45 * vQ.y + 0.5 * (w - 0.5), 0.0, 1.0)), a * uO);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` }), n); m.frustumCulled = false; return m;
}

/** Soft light in the air, laid over the picture, all in one call. `at`: x, y, z, size, colour, strength. */
export interface Glow { x: number; y: number; z: number; s: number; c: number; a?: number; /** it flickers and nods a little */ live?: number }
export function glows(at: Glow[], lit: { value: number } = { value: 1 }) {
  const g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(2, 2); g.index = P.index; g.setAttribute('position', P.attributes.position); const p: number[] = [], k: number[] = [], l: number[] = []; at.forEach((o, i) => { c.set(o.c); p.push(o.x, o.y, o.z, o.s); k.push(c.r, c.g, c.b, o.a ?? 0.4); l.push(o.live ?? 0, i); });
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(p), 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(k), 4)); g.setAttribute('aL', new THREE.InstancedBufferAttribute(new Float32Array(l), 2)); g.instanceCount = at.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, blending: THREE.AdditiveBlending, uniforms: { ...THREE.UniformsLib.fog, uTime: U.uTime, uLit: lit },
    vertexShader: `attribute vec4 aP, aC; attribute vec2 aL; varying vec2 vQ; varying vec4 vC; uniform float uTime, uLit;\n#include <fog_pars_vertex>\nvoid main(){ vQ = position.xy; vC = aC; vC.a *= uLit * (1.0 - aL.x * (0.3 + 0.3 * sin(uTime * 2.3 + aL.y * 1.9))); vec4 mvPosition = modelViewMatrix * vec4(aP.xyz, 1.0); mvPosition.xy += position.xy * aP.w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `varying vec2 vQ; varying vec4 vC;\n#include <fog_pars_fragment>\nvoid main(){ float a = max(0.0, 1.0 - length(vQ)); gl_FragColor = vec4(vC.rgb * a * a * vC.a, 1.0);\n#include <fog_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 6; return m;
}
