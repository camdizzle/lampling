/** Building blocks of Kite Harbor: chalk sea-stacks, crooked timber, sailcloth and wind-bent pines. */
import * as THREE from 'three';
import { noise, rng, once } from '../art';
import { C, Chunks, Glows, Mesher, V, clamp, h1, leafBall, lerp, limb, smoothstep, sceneMat, type ColFn, type SceneMatOpts } from '../scenery-kit';
import { WAKE } from './harbor-sky';

export interface Bags { rock: Chunks; turf: Chunks; wood: Chunks; flora: Chunks; cloth: Chunks; leaf: Chunks; glow: Chunks; glows: Glows }
export const HP = {
  chalk: C(0xf4e4d4), chalkCool: C(0xc9b6cb), chalkDeep: C(0x54467c), flint: C(0x6a6288), red: C(0xd8432f), saffron: C(0xf5a62e), sea: C(0x2aa58c), cream: C(0xfbeccb), indigo: C(0x43519a), rose: C(0xe8717a),
  timber: C(0x93644e), timberLight: C(0xc79a70), timberDark: C(0x5b3d49), rope: C(0xd9bb8c), straw: C(0xe0c763), grass: C(0x3d9c74), grassDark: C(0x17695f), pine: C(0x1f6f6a),
};
export const CLOTH = [HP.red, HP.saffron, HP.sea, HP.cream, HP.rose, HP.indigo];
export const turf: ColFn = (x, _y, z, o) => { const n = noise(x * 0.5, 0, z * 0.6), m = noise(x * 2.1, 4, z * 1.7); o.copy(HP.grassDark).lerp(HP.grass, clamp(n * 0.9 + m * 0.35, 0, 1)).lerp(HP.straw, clamp((m - 0.42) * 0.8, 0, 0.45) + 0.2 * Math.exp(-z * z * 1.4)); };

const E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
export const mat4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz));

/** Adds shapes to a mesher inside a movable frame, so whole houses can lean. */
export class Builder {
  constructor(public m: Mesher, public f = new THREE.Matrix4(), public sway = 0) {}
  put(g: THREE.BufferGeometry, c: THREE.Color | ColFn, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.m.add(g, c instanceof THREE.Color ? C(c) : c, mat4(x, y, z, rx, ry, rz, s).premultiply(this.f), this.sway); return this; }
  box(w: number, h: number, d: number, c: THREE.Color | ColFn, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) { return this.put(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); }
  /** A square-ish beam from a to b. */
  beam(a: [number, number, number], b: [number, number, number], r: number, c: THREE.Color, sides = 5) {
    const A = V(...a), D = V(...b).sub(A), l = D.length(), g = new THREE.CylinderGeometry(r * 0.88, r, l, sides); g.translate(0, l / 2, 0);
    g.applyQuaternion(Q.setFromUnitVectors(V(0, 1, 0), D.normalize())); g.translate(...a); this.m.add(g, C(c), this.f, this.sway); return this;
  }
}
export const tint = (c: THREE.Color, r: number, amt = 0.25) => C(c).multiplyScalar(1 - amt / 2 + r * amt);

// ---------------------------------------------------------------- chalk
interface Stack { x0: number; x1: number; top: number; bottom?: number; zF?: number; zB?: number; seed: number; step?: number; round?: number; /** bare rock stays inside the box on x down to here */ trueTo?: number; cap?: boolean }
/** Height of the turf above `top`: flat where the hero walks. */
export const roll = (x: number, z: number) => smoothstep(-z, 1.1, 3) * 0.3 * noise(x * 0.6, 7, z * 0.6);
export const frontZ = (x: number, seed: number) => 2 - 0.55 * noise(x * 0.4 + seed, 3);

/** A pillar of chalk: tall fluted slabs, thin lines of flint, a skirt that widens into the cloud. */
export function chalk(rock: Mesher, grass: Mesher, o: Stack) {
  const step = o.step ?? 0.4, zF = o.zF ?? 2, zB = o.zB ?? -5, bottom = o.bottom ?? -17, w = o.x1 - o.x0, R = Math.min(o.round ?? 1.1, w * 0.45, (zF - zB) * 0.45), near = o.zF === undefined, trueTo = o.trueTo ?? -9;
  const ring: { x: number; z: number; nx: number; nz: number; s: number }[] = []; let s = 0;
  const push = (x: number, z: number, nx: number, nz: number) => { const l = ring[ring.length - 1]; if (l) s += Math.hypot(x - l.x, z - l.z); ring.push({ x, z: near && nz > 0 ? z - (2 - frontZ(x, o.seed)) * nz : z, nx, nz, s }); };
  const side = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number, st: number) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / st)); for (let i = 0; i < n; i++) push(lerp(ax, bx, i / n), lerp(az, bz, i / n), nx, nz); };
  const corner = (cx: number, cz: number, a0: number) => { const n = Math.max(2, Math.round((R * 1.57) / step)); for (let i = 0; i < n; i++) { const a = a0 - (i / n) * Math.PI / 2; push(cx + Math.cos(a) * R, cz + Math.sin(a) * R, Math.cos(a), Math.sin(a)); } };
  side(o.x0 + R, zF, o.x1 - R, zF, 0, 1, step); corner(o.x1 - R, zF - R, Math.PI / 2); side(o.x1, zF - R, o.x1, zB + R, 1, 0, step); corner(o.x1 - R, zB + R, 0);
  side(o.x1 - R, zB, o.x0 + R, zB, 0, -1, step * 3); corner(o.x0 + R, zB + R, -Math.PI / 2); side(o.x0, zB + R, o.x0, zF - R, -1, 0, step); corner(o.x0 + R, zF - R, Math.PI);
  const N = ring.length, rows: THREE.Vector3[][] = [], info: { y: number; flint: boolean; course: number }[] = [];
  // Pillowy slabs: vertical cells that change from course to course, divided by thin seams of flint.
  const cell = (sv: number, course: number) => { const cw = 1.3 + h1(course * 3.1 + o.seed) * 1.1, k = sv / cw + h1(course * 7.7 + o.seed) * 5 + 0.3 * noise(sv * 0.5, course), i = Math.floor(k); return { id: h1(i * 5.3 + course * 11.9 + o.seed), e: Math.min(k - i, i + 1 - k) * cw }; };
  const row = (y: number, course: number, inset: number, flint = false) => { info.push({ y, flint, course });
    rows.push(ring.map((p, i) => { const c = cell(p.s, course), down = clamp((o.top - y) / 4, 0, 1), front = Math.abs(p.nx) < 0.4, skirt = Math.pow(clamp((trueTo + 2 - y) / 8, 0, 1), 1.6) * (1.6 + 1.4 * noise(p.s * 0.4, o.seed)), amp = front ? 1 : 0.14;
      const seam = Math.pow(1 - clamp(c.e / Math.max(0.34, step), 0, 1), 2) * 0.3, gully = 0.5 * Math.pow(noise(p.s * 0.33 + o.seed, y * 0.045), 2) * down, d = 0.04 - amp * (0.06 + 0.34 * c.id * (0.45 + down * 0.55) + seam + inset + gully + 0.07 * noise(p.s * 2.3, y * 2.1, o.seed)) + (front && near ? 0.4 * down * noise(p.x * 0.2, y * 0.16, o.seed) : 0) + skirt;
      const jx = front ? (h1(i * 3.7 + rows.length * 1.3) - 0.5) * step * 0.32 : 0; return V(p.x + p.nx * d + jx, y + (front ? (noise(p.x * 0.45 + o.seed, course * 1.7) - 0.5) * 0.5 * down : 0), p.z + p.nz * d); })); };
  let y = o.top - 0.1, course = 0;
  while (y > bottom + 0.4) { const t = (1.25 + h1(course * 2.9 + o.seed) * 1.5) * (near ? 1 : 1.6) * (1 + clamp((o.top - y - 8) / 14, 0, 1)), b = Math.max(bottom, y - t), n = near ? Math.max(3, Math.round(t / (0.5 + clamp((o.top - y - 7) / 12, 0, 1) * 0.7))) : 2;
    row(y - 0.05, course, 0.2, true); for (let k = 0; k <= n; k++) { const u = k / n; row(lerp(y - 0.16, b + 0.12, u), course, near ? (k === 0 || k === n ? 0.05 : 0) : 0); } row(b + 0.04, course, 0.2, true); y = b; course++; }
  const a = V(0, 0, 0), b = V(0, 0, 0), n = V(0, 0, 0), cen = V(0, 0, 0), q = C(0), warm = C(0xffeccf), rosy = C(0xe6bfc0);
  const tri = (A: THREE.Vector3, B: THREE.Vector3, D: THREE.Vector3, r: number, i: number) => {
    n.crossVectors(a.subVectors(B, A), b.subVectors(D, A)); if (n.lengthSq() < 1e-9) return; n.normalize(); cen.copy(A).add(B).add(D).divideScalar(3);
    const dn = o.top - cen.y, I = info[r], c = cell(ring[i].s + step * 0.5, I.course), seam = I.flint && info[Math.min(r + 1, info.length - 1)].flint;
    q.copy(HP.chalk).lerp(warm, near ? 0.6 * noise(cen.x * 0.4, cen.y * 0.3, o.seed) : 0.3).lerp(rosy, 0.55 * c.id * c.id).lerp(HP.chalkCool, near ? 0.4 * noise(cen.x * 0.9, cen.y * 0.8, o.seed + 5) : 0.2).multiplyScalar(0.88 + 0.09 * c.id + 0.07 * h1(cen.x * 9 + cen.y * 13));
    if (c.e < step * 0.6) q.multiplyScalar(0.86); if (I.flint) q.lerp(HP.flint, seam ? 0.95 : 0.35);
    const streak = near ? noise(cen.x * 1.1 + o.seed, cen.y * 0.1, cen.z) : 0; if (streak > 0.58) q.lerp(HP.sea, (streak - 0.58) * 1.5 * clamp(1.5 - dn / 5, 0, 1)); if (n.y > 0.45 && !seam) q.lerp(HP.grass, 0.6);
    if (near && dn < 1.1) q.multiplyScalar(0.55 + dn * 0.41); q.lerp(HP.chalkDeep, Math.pow(clamp((dn - 0.6) / (near ? 13 : 19), 0, 1), 0.8) * 0.86);
    for (const v of [A, B, D]) rock.vert(v.x, v.y, v.z, n.x, n.y, n.z, q); };
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (ring[i].nz < -0.7 && ring[j].nz < -0.7) continue; const A = rows[r][i], B = rows[r][j], D = rows[r + 1][i], F = rows[r + 1][j]; if ((r + i) % 2) { tri(A, D, F, r, i); tri(A, F, B, r, i); } else { tri(A, D, B, r, i); tri(B, D, F, r, i); } }
  if (o.cap === false) return;
  // Turf: exact top, a soft lip and a fringe combed downwind.
  const zc = (zF + zB) / 2, mar = Math.min(1.6, w * 0.4), caps: THREE.Vector3[][] = [], lip = ring.map(p => 0.16 + 0.3 * Math.pow(noise(p.s * 1.5, o.seed + 3), 1.5) + 0.12 * h1(Math.floor(p.s * 2.2) + o.seed));
  for (const t of [0, 0.35, 0.7, 1]) caps.push(ring.map(p => { const px = p.x - p.nx * 0.3, pz = p.z - p.nz * 0.3, X = lerp(clamp(p.x, o.x0 + mar, o.x1 - mar), px, t), Z = lerp(zc, pz, t); return V(X, o.top + roll(X, Z), Z); }));
  const edge = (d: number, f: (i: number) => number, back = false) => caps.push(ring.map((p, i) => { const e = back ? 0 : 1; return V(p.x + p.nx * d, o.top + f(i) + e * (p.nz < -0.5 ? 0 : 0), p.z + p.nz * d); }));
  edge(-0.08, () => -0.02); edge(0.06, () => -0.09); edge(0.1, i => -0.1 - lip[i] * 0.6); edge(0.02, i => -0.1 - lip[i]); edge(-0.25, i => -0.06 - lip[i]);
  const g = new THREE.BufferGeometry(), pos: number[] = [], ix: number[] = []; caps.forEach(c => c.forEach(v => pos.push(v.x, v.y, v.z)));
  for (let r = 0; r < caps.length - 1; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, A = r * N + i, B = r * N + j; ix.push(A, A + N, B + N, A, B + N, B); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  grass.add(g, (x, yy, z, c) => { turf(x, yy, z, c); const d = o.top - yy; if (d > 0.05) c.lerp(HP.straw, 0.3).multiplyScalar(clamp(1.1 - d * 1.1, 0.35, 1)); });
}

// ---------------------------------------------------------------- timber
/** Planks laid across: tops exactly at `top`. */
export function planks(m: Mesher, x0: number, x1: number, top: number, zF: number, zB: number, seed: number, thick = 0.14) {
  const n = Math.round((x1 - x0) / 0.42), pw = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const r = h1(i * 3.3 + seed), r2 = h1(i * 5.9 + seed), a = zF + (r - 0.5) * 0.35, b = zB + (r2 - 0.5) * 0.4, c = C(HP.timber).lerp(HP.timberLight, 0.25 + r * 0.55).lerp(HP.sea, r2 > 0.88 ? 0.35 : 0).multiplyScalar(0.85 + r2 * 0.25);
    const g = new THREE.BoxGeometry(pw - 0.035, thick, a - b); m.add(g, (_x, y, z, o) => { o.copy(c); if (y < top - thick * 0.6) o.multiplyScalar(0.55); else o.multiplyScalar(0.92 + 0.12 * Math.sin(z * 9 + i)); }, mat4(x0 + (i + 0.5) * pw, top - thick / 2, (a + b) / 2)); }
}
/** A jetty on crooked stilts. `foot(x, z)` is where each stilt ends. */
export function jetty(b: Bags, x0: number, x1: number, top: number, foot: (x: number, z: number) => number, seed: number, zF = 1.7, zB = -3.2, wall?: number, hub?: number) {
  const m = b.wood.at((x0 + x1) / 2), B = new Builder(m), n = Math.max(1, Math.round((x1 - x0) / 3.2)); planks(m, x0, x1, top, zF, zB, seed);
  for (const z of [zF - 0.25, (zF + zB) / 2, zB + 0.3]) B.box(x1 - x0 - 0.06, 0.3, 0.24, tint(HP.timberDark, h1(z + seed), 0.3), (x0 + x1) / 2, top - 0.3, z);
  B.box(x1 - x0 + 0.02, 0.2, 0.12, tint(HP.timber, 0.9), (x0 + x1) / 2, top - 0.2, zF + 0.1);
  if (wall !== undefined) { // held out from a wall by raking struts
    for (let i = 0; i <= n; i++) { const x = lerp(x0 + 0.4, x1 - 0.4, i / n), u = hub === undefined ? x : lerp(x, hub, 0.76); B.beam([u, top - 3.4, wall], [x, top - 0.35, zF - 0.35], 0.13, HP.timberDark, 7); B.beam([lerp(x, u, 0.8), top - 2.1, wall], [x, top - 0.35, zF - 2.3], 0.1, HP.timber, 6); B.box(0.2, 0.2, zF - wall, HP.timberDark, x, top - 0.5, (zF + wall) / 2 - 0.1); b.wood.at(x).add(new THREE.CylinderGeometry(0.2, 0.17, 0.42, 8), tint(HP.timber, 0.5), mat4(x, top - 0.42, zF - 0.2)); }
    return; }
  const F: [number, number, number][] = [], K: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) { const x = lerp(x0 + 0.35, x1 - 0.35, i / n);
    for (const z of [zF - 0.25, zB + 0.3]) { const lean = (h1(i * 7 + z + seed) - 0.5) * 0.7, y = foot(x, z), t: [number, number, number] = [x, top - 0.16, z], u: [number, number, number] = [x + lean, y, z + (z > 0 ? 0.15 : -0.15)]; B.beam(u, t, 0.17, tint(HP.timberDark, h1(i + z), 0.5), 7); (z > 0 ? F : K).push(u);
      for (const hy of [0.55, 0.72]) B.put(new THREE.TorusGeometry(0.19, 0.045, 5, 10), HP.rope, x + lean * (1 - 0.9), top - hy, z, Math.PI / 2);
      if (z > 0) { const c = new THREE.CylinderGeometry(0.2, 0.17, 0.5, 8); B.put(c, tint(HP.timber, 0.5), x, top - 0.45, z + 0.02); } } }
  for (let i = 0; i < n; i++) { const xa = lerp(x0 + 0.35, x1 - 0.35, i / n), xb = lerp(x0 + 0.35, x1 - 0.35, (i + 1) / n), low = Math.max(F[i][1], F[i + 1][1], top - 4.6); for (const z of [zB + 0.3, zF - 0.3]) { if (z > 0 && top - low < 3) continue; if (z > 0 && low > -3 && low > top - 8) continue; B.beam([xa, top - 0.7, z], [xb, low + 0.4, z], 0.07, HP.timber); B.beam([xb, top - 0.7, z], [xa, low + 0.4, z], 0.07, HP.timber); } }
}
/** Rope that sags between two points, with optional hanging pennants. */
export function rope(b: Bags, a: THREE.Vector3, e: THREE.Vector3, sag: number, r = 0.022, flags = 0, seed = 0, size = 0.42) {
  const n = Math.max(6, Math.round(a.distanceTo(e) / 0.8)), at = (t: number) => V(lerp(a.x, e.x, t) + sag * 0.18 * Math.sin(t * Math.PI), lerp(a.y, e.y, t) - sag * 4 * t * (1 - t), lerp(a.z, e.z, t)), pts: THREE.Vector3[] = []; for (let i = 0; i <= n; i++) pts.push(at(i / n));
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r, 4); b.flora.at((a.x + e.x) / 2).add(g, C(HP.rope).multiplyScalar(0.8)); if (!flags) return at;
  const m = b.cloth.at((a.x + e.x) / 2), q = C(0);
  for (let i = 0; i < flags; i++) { const t = (i + 0.6) / (flags + 0.2), p = at(t), p2 = at(t + 0.38 / flags * 0.9), L = size * (0.85 + h1(i + seed) * 0.4); q.copy(CLOTH[(i + Math.floor(seed)) % 5]).multiplyScalar(0.92);
    // Pennants blow downwind: root on the rope, tip up to the right.
    const tip = V((p.x + p2.x) / 2 + L * 0.45, p.y - L * 1.05, p.z + 0.12), mid = V(lerp(p2.x, tip.x, 0.5) + 0.03, lerp(p2.y, tip.y, 0.5), p.z + 0.14), mi2 = V(lerp(p.x, tip.x, 0.5), lerp(p.y, tip.y, 0.5), p.z + 0.02);
    const k = (v: THREE.Vector3, s: number, nz: number) => m.vert(v.x, v.y, v.z, 0.25 * nz, 0.25, 0.93, q, s); k(p, 0, 1); k(mi2, 0.05, 1); k(p2, 0, -1); k(p2, 0, -1); k(mi2, 0.05, 1); k(mid, 0.05, -1); k(mi2, 0.05, 1); k(tip, 0.13, 1); k(mid, 0.05, -1); }
  return at;
}
export function lamp(b: Bags, x: number, y: number, z: number, s = 1, c = 0xffb04a, power = 0.42) {
  const B = new Builder(b.wood.at(x)); B.put(new THREE.ConeGeometry(0.15 * s, 0.13 * s, 6), HP.timberDark, x, y + 0.2 * s, z); B.put(new THREE.CylinderGeometry(0.09 * s, 0.11 * s, 0.05 * s, 6), HP.timberDark, x, y - 0.16 * s, z);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; B.put(new THREE.CylinderGeometry(0.012 * s, 0.012 * s, 0.3 * s, 4), HP.timberDark, x + Math.cos(a) * 0.11 * s, y, z + Math.sin(a) * 0.11 * s); }
  b.glow.at(x).add(new THREE.SphereGeometry(0.1 * s, 10, 8), C(c).lerp(C(0xffe0a0), 0.25), mat4(x, y, z, 0, 0, 0, 1, 1.25, 1)); b.glows.add(x, y, z + 0.15, 1.35 * s, c, power, 0.12);
}
export function lampPost(b: Bags, x: number, y: number, z: number, h: number, dir = 1) {
  const m = b.wood.at(x); limb(m, [V(x, y - 0.1, z), V(x + 0.06 * dir, y + h * 0.6, z), V(x + 0.1 * dir, y + h, z), V(x + 0.45 * dir, y + h + 0.16, z + 0.05), V(x + 0.62 * dir, y + h - 0.02, z + 0.08)], 0.075, 0.035, 12, 6, (_x, yy, _z, o) => { o.copy(HP.timberDark).lerp(HP.red, Math.floor((yy - y) / 0.35) % 2 ? 0.55 : 0.05); }, 0.05, 1, 0.5);
  lamp(b, x + 0.62 * dir, y + h - 0.32, z + 0.08, 1.05);
}

export interface HouseOpts { w?: number; h?: number; d?: number; lean?: number; wall?: THREE.Color; roof?: THREE.Color; stilts?: number; floors?: number; simple?: boolean; sign?: boolean }
/** A crooked stilt house. Its foot is at (x, y, z), its front faces the camera. */
export function house(b: Bags, x: number, y: number, z: number, s: number, seed: number, o: HouseOpts = {}) {
  const R = rng(seed * 991 + 7), W = (o.w ?? 1.9 + R() * 0.7), D = o.d ?? 1.8, FL = o.floors ?? (R() < 0.45 ? 2 : 1), st = o.stilts ?? 0.55 + R() * 0.7, wall = o.wall ?? [HP.cream, HP.saffron, HP.sea, HP.rose, HP.cream, HP.red][Math.floor(R() * 6)], roof = o.roof ?? [HP.red, HP.indigo, HP.red, HP.sea][Math.floor(R() * 4)], lean = o.lean ?? (R() - 0.5) * 0.14, far = !!o.simple;
  const base = mat4(x, y, z, 0, (R() - 0.5) * 0.24, lean * 0.4, s), sh = new THREE.Matrix4().set(1, lean, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), f = base.clone().multiply(sh), B = new Builder(b.wood.at(x), f), G = new Builder(b.glow.at(x), f), wp = V(0, 0, 0);
  const glow = (X: number, Y: number, Z: number, size: number, p: number) => { wp.set(X, Y, Z).applyMatrix4(f); b.glows.add(wp.x, wp.y, wp.z, size * s, 0xff9438, p * 0.7, 0.2); };
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) if (sx || !far) B.beam([sx * W * 0.44 + (R() - 0.5) * 0.25, -0.35, sz * D * 0.4], [sx * W * 0.42, st + 0.05, sz * D * 0.38], 0.075, tint(HP.timberDark, R(), 0.4), far ? 4 : 6);
  if (!far) { B.beam([-W * 0.44, 0.05, D * 0.4], [0, st, D * 0.38], 0.045, HP.timber); B.beam([W * 0.44, 0.05, D * 0.4], [0, st, D * 0.38], 0.045, HP.timber); }
  B.box(W + 0.5, 0.13, D + 0.75, tint(HP.timber, R()), 0, st, 0.15);
  let yy = st + 0.06, ww = W; const fh = 1.18;
  const window = (X: number, Y: number, Z: number, w: number, h: number) => {
    G.box(w, h, 0.05, (_x, yv, _z, c) => { wp.set(0, Y, 0).applyMatrix4(f); c.set(0xff9a38).lerp(C(0xffd98a), clamp(0.6 - (yv - wp.y) / (h * s), 0, 1)); }, X, Y, Z + 0.02); glow(X, Y, Z + 0.25, 1.15 + h, 0.4);
    if (far) return; const c = HP.timberDark; B.box(w + 0.12, 0.06, 0.12, c, X, Y + h / 2 + 0.02, Z + 0.04); B.box(w + 0.18, 0.07, 0.17, HP.timberLight, X, Y - h / 2 - 0.03, Z + 0.06); for (const k of [-1, 1]) B.box(0.05, h, 0.1, c, X + k * (w / 2 + 0.02), Y, Z + 0.04); B.box(0.03, h, 0.03, c, X, Y, Z + 0.06); B.box(w, 0.03, 0.03, c, X, Y + h * 0.1, Z + 0.06);
    if (R() < 0.7) for (const k of [-1, 1]) B.box(w * 0.48, h + 0.06, 0.035, tint(roof, R(), 0.3), X + k * (w * 0.78 + 0.05), Y, Z + 0.05, 0, k * -0.35, 0); };
  for (let fl = 0; fl < FL; fl++) { const n = far ? 1 : Math.round(ww / 0.21), cw = ww / n, X = fl ? (R() - 0.5) * 0.25 : 0, col = fl && R() < 0.6 ? HP.cream : wall;
    if (far) B.box(ww, fh, D, tint(col, R(), 0.15), X, yy + fh / 2, 0); else { B.box(ww - 0.06, fh, D - 0.06, C(col).multiplyScalar(0.55), X, yy + fh / 2, 0); for (let i = 0; i < n; i++) { const r = R(); B.box(cw - 0.018, fh + 0.02, 0.05, tint(col, r, 0.3), X - ww / 2 + (i + 0.5) * cw, yy + fh / 2, D / 2 + r * 0.015); }
      for (const k of [-1, 1]) { const nd = Math.round(D / 0.3); for (let i = 0; i < nd; i++) B.box(0.05, fh, D / nd - 0.02, tint(col, R(), 0.3).multiplyScalar(0.9), X + (k * ww) / 2, yy + fh / 2, -D / 2 + ((i + 0.5) * D) / nd); B.box(0.1, fh + 0.04, 0.1, HP.timberDark, X + (k * ww) / 2, yy + fh / 2, D / 2); } }
    const door = fl === 0 && !far, dx = door ? (R() < 0.5 ? -1 : 1) * ww * 0.25 : 0; if (door) { B.box(0.5, 0.84, 0.07, tint(roof, 0.7), X + dx, yy + 0.42, D / 2 + 0.04); B.put(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 12, 1, false, 0, Math.PI), tint(roof, 0.7), X + dx, yy + 0.84, D / 2 + 0.04, Math.PI / 2, Math.PI / 2, 0); B.put(new THREE.SphereGeometry(0.03, 6, 5), HP.saffron, X + dx + 0.16, yy + 0.42, D / 2 + 0.1); wp.set(X + dx + 0.42, yy + 0.95, D / 2 + 0.2).applyMatrix4(f); lamp(b, wp.x, wp.y, wp.z, 0.7 * s, 0xffb04a, 0.4); }
    if (door) window(X - dx * 0.95, yy + 0.62, D / 2 + 0.03, 0.46, 0.5); else { const two = ww > 1.7; for (const k of two ? [-1, 1] : [0]) window(X + k * ww * 0.24, yy + 0.62, D / 2 + 0.03, 0.4, 0.5); }
    yy += fh; if (fl < FL - 1) { B.box(ww + 0.32, 0.1, D + 0.36, HP.timberDark, X, yy + 0.03, 0.05); yy += 0.08; ww *= 0.95 + R() * 0.16; } }
  // Roof: sagging courses of shingles with an upturned eave.
  const rh = 0.95 + R() * 0.6, ov = 0.34, rows = far ? 2 : 6, cols = far ? 1 : Math.round((ww + ov * 2) / 0.3), prof = (t: number) => [t * (D / 2 + ov), rh * (1 - Math.pow(t, 0.72)) - 0.02 + 0.09 * Math.pow(t, 5)] as const;
  B.put(new THREE.CylinderGeometry(D * 0.5, D * 0.5, ww - 0.04, 3, 1), tint(wall, 0.4), 0, yy + D * 0.17, 0, 0, 0, Math.PI / 2, 1);
  for (const k of [1, -1]) for (let r = 0; r < rows; r++) { const [z0, y0] = prof(r / rows), [z1, y1] = prof((r + 1.25) / rows > 1 ? 1 : (r + 1.25) / rows), len = Math.hypot(z1 - z0, y1 - y0), an = Math.atan2(y0 - y1, z1 - z0); if (k < 0 && !far && r > 2) continue;
    for (let i = 0; i < cols; i++) { const cw = (ww + ov * 2) / cols, q = R(); B.box(cw - (far ? 0 : 0.02), 0.06, len, tint(roof, q, 0.42), -(ww / 2 + ov) + (i + 0.5) * cw, yy + (y0 + y1) / 2 + 0.04 + (far ? 0 : q * 0.03), (k * (z0 + z1)) / 2, k * an, 0, 0); } }
  B.beam([-(ww / 2 + ov + 0.12), yy + rh + 0.04, 0], [ww / 2 + ov + 0.12, yy + rh + 0.1, 0], 0.07, HP.timberDark);
  const cx = (R() < 0.5 ? -1 : 1) * ww * 0.28; B.box(0.26, 0.8, 0.26, HP.chalkCool, cx, yy + rh * 0.85, -0.15); B.put(new THREE.CylinderGeometry(0.07, 0.09, 0.4, 7), HP.flint, cx, yy + rh * 0.85 + 0.55, -0.15, 0, 0, -0.5);
  wp.set(0, yy + rh, 0).applyMatrix4(f); return wp.clone();
}

/** A pine that has spent its life leaning away from the wind. */
export function pine(b: Bags, x: number, y: number, z: number, s: number, seed: number) {
  const R = rng(seed * 577 + 11), H = (2.5 + R() * 1.1) * s, L = (1.3 + R() * 0.8) * s, bark: ColFn = (X, Y, Z, o) => { o.copy(HP.timberDark).lerp(C(0xa8725c), noise(X * 5, Y * 2, Z * 5) * 0.9); }, m = b.wood.at(x);
  const cv = limb(m, [V(x, y - 0.15, z), V(x + 0.1 * L, y + H * 0.35, z), V(x + 0.32 * L, y + H * 0.68, z - 0.05), V(x + 0.85 * L, y + H * 0.92, z), V(x + 1.35 * L, y + H, z)], 0.2 * s, 0.05 * s, 14, 7, bark, 0.14, 1.5, 0.9), crown = V(x + L * 0.8, y + H * 0.7, z), cols = [HP.pine, C(0x2f8f7c), C(0x17585e), C(0x58ad84)];
  for (const [t, dx, dy, r] of [[0.52, 0.8, 0.12, 0.62], [0.66, -0.35, 0.3, 0.52], [0.74, 1.15, 0.02, 0.7], [0.86, 0.15, 0.36, 0.78], [1, 0.45, 0.16, 0.8], [1, -0.35, 0.42, 0.6]]) {
    const p = cv.getPoint(t), e = V(p.x + dx * L * 0.7, p.y + dy * s, p.z + (R() - 0.35) * 0.7 * s); limb(m, [p, V(lerp(p.x, e.x, 0.6), lerp(p.y, e.y, 0.25), lerp(p.z, e.z, 0.5)), e], 0.06 * s, 0.025 * s, 5, 5, bark);
    const core = new THREE.IcosahedronGeometry(r * s * 0.75, 1); m.add(core, C(0x174a55), mat4(e.x + 0.1 * s, e.y + 0.08 * s, e.z, 0, 0, 0.08, 1.35, 0.3, 0.9));
    for (const [ox, k] of [[-0.42, 0.72], [0.12, 1], [0.72, 0.66]]) leafBall(b.leaf.at(x), V(e.x + ox * r * s * 1.2, e.y + 0.1 * s + ox * 0.06, e.z), r * s * k * 0.82, crown, 34, 0.66 * s, cols, R, 0.36, 0.8); }
}
/** Needle tufts, swept to one side. */
export const needleMaps = once(() => {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 128; return c; }, a = mk(), b = mk(), x = a.getContext('2d')!, y = b.getContext('2d')!, r = rng(15);
  x.fillStyle = '#bdbdbd'; x.fillRect(0, 0, 128, 128); y.fillStyle = '#000'; y.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 74; i++) { const an = (i / 74) * 6.283 + r() * 0.2, L = 34 + r() * 28, w = 2.6 + r() * 1.6, s = 150 + Math.floor(r() * 105), cx = 58 + r() * 12, cy = 58 + r() * 12; for (const [q, mask] of [[x, false], [y, true]] as const) { q.strokeStyle = mask ? '#fff' : `rgb(${s},${s},${s})`; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(cx, cy); q.quadraticCurveTo(cx + Math.cos(an) * L * 0.6, cy + Math.sin(an) * L * 0.6, cx + Math.cos(an) * L + 5, cy + Math.sin(an) * L); q.stroke(); } }
  const map = new THREE.CanvasTexture(a), alphaMap = new THREE.CanvasTexture(b); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return { map, alphaMap };
});

/** Background material: sceneMat's haze, but deeper, so the path always stands clear of the town behind it. */
export function hazed(p: THREE.MeshStandardMaterialParameters, o: SceneMatOpts, near = 0.4, wake = 0.45) {
  const m = sceneMat(p, { ...o, far: true }), prev = m.onBeforeCompile, key = m.customProgramCacheKey() + `|${near}|${wake}`;
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.uniforms.uWake = WAKE; sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uHaze;', 'uniform vec3 uHaze; uniform float uWake;').replace('max(0.5, lifeAt(vWP.xy))', `max(${wake.toFixed(2)}, lifeAt(vWP.xy))`)
    .replace('uHaze * vec3(0.52, 0.42, 0.74), 0.20 + 0.36 * smoothstep(34.0, 115.0, vViewPosition.z)', `uHaze * mix(mix(vec3(0.46, 0.36, 0.74), vec3(0.62, 0.58, 0.74), uWake * 0.34), vec3(0.60, 0.62, 0.74), uDawn), (${near.toFixed(2)} + ${(0.86 - near).toFixed(2)} * smoothstep(30.0, 112.0, vViewPosition.z)) * (1.0 - 0.30 * uDawn)`); };
  m.customProgramCacheKey = () => key; return m;
}
