/** The playable islands: rock, turf, grass, flowers, ferns, orchard trees. */
import * as THREE from 'three';
import { level, type Solid } from './level';
import { PAL, noise, rng } from './art';
import { C, Chunks, Glows, V, clamp, h1, island, leafBall, lerp, limb, roll, turfColor, type ColFn, type Mesher } from './scenery-kit';

export interface Bags { rock: Chunks; turf: Chunks; bark: Chunks; flora: Chunks; leaf: Chunks; glow: Chunks; glows: Glows }
export const LEAVES = {
  coral: [0xff7f5c, 0xf2694f, 0xff9a68, 0xe8587a].map(C), gold: [0xffc25a, 0xf5a742, 0xffd57e, 0xf08a4b].map(C),
  rose: [0xe8587a, 0xd2467a, 0xf77f92, 0xb8477f].map(C), teal: [0x2f9c92, 0x3fb59a, 0x1f7f86, 0x74cfa2].map(C),
};
export type Leafy = keyof typeof LEAVES;
export const barkCol: ColFn = (x, y, z, o) => { const n = noise(x * 5, y * 1.3, z * 5); o.set(0x4d2f42).lerp(BARK, n * 1.15).multiplyScalar(0.85 + 0.25 * noise(x * 2, y * 7, z * 2)); };
const BARK = C(0x98644f);
/** Ground of the level being built. */
let grounds: Solid[] = [];
export function readGrounds() { grounds = level.solids.filter(s => s.kind === 'ground'); }
const isTreeShelf = (s: Solid) => level.id === 'orchard' && s.h <= 1.3 && s.x >= 182 && s.y > 10;
const topOf = (x: number, min = -99) => { let t = -99; for (const g of grounds) if (g.h > 1.3 && x >= g.x && x <= g.x + g.w && g.y + g.h > min) t = Math.max(t, g.y + g.h); return t; };

export function land(b: Bags) {
  const shelfTurf: ColFn = (x, y, z, o) => { turfColor(x, y, z, o); o.lerp(C(0xd9b86a), 0.22 + 0.2 * noise(x * 2, z * 2)); };
  grounds.forEach((s, i) => {
    const x0 = s.x, x1 = s.x + s.w, top = s.y + s.h, joined = (x: number, side: number) => grounds.some(g => g !== s && Math.abs((side < 0 ? g.x + g.w : g.x) - x) < 0.01 && g.y < top && g.y + g.h > s.y);
    if (isTreeShelf(s)) { island(b.rock.at(x0), b.turf.at(x0), { x0, x1, top, h: s.h, under: 1.1, zF: 1.7, zB: -5.4, round: 1.6, style: 'bark', seed: i * 13, step: 0.24, turf: shelfTurf, drip: 0.5 }); return; }
    // Long islands are cut across chunks by vertex, not by body, so give each to the chunk of its middle.
    island(b.rock.at((x0 + x1) / 2), b.turf.at((x0 + x1) / 2), { x0, x1, top, h: s.h, under: s.h <= 1.3 ? 1.6 : clamp(s.w * 0.45, 2.2, 5.5), joinL: joined(x0, -1), joinR: joined(x1, 1), seed: i * 13 });
  });
}

/** Where plants can stand on an island. */
const frontZ = (x: number, seed: number) => 2 - 0.7 * noise(x * 0.32 + seed, 3), backZ = (x: number, seed: number) => -3.5 + 0.8 * noise(x * 0.3 + seed, 9);

export function grass(mat: THREE.Material, into: THREE.Object3D) {
  // One tuft: five bent blades, dark at the root and bright at the tip.
  const pos: number[] = [], nor: number[] = [], col: number[] = [], R = rng(3), lo = C(0x6f9a90), hi = C(0xf2ffd8);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + R(), d = R() * 0.13, cx = Math.cos(a * 2) * d, cz = Math.sin(a * 2) * d, w = 0.04 + R() * 0.018, H = 0.65 + R() * 0.45, bx = Math.cos(a) * w, bz = Math.sin(a) * w * 0.5, lx = (R() - 0.5) * 0.42, lz = (R() - 0.5) * 0.24;
    const p = [[-bx, 0, -bz, 0], [bx, 0, bz, 0], [bx * 0.8 + lx * 0.35, H * 0.55, bz * 0.8 + lz * 0.35, 0.55], [-bx * 0.8 + lx * 0.35, H * 0.55, -bz * 0.8 + lz * 0.35, 0.55], [lx, H, lz, 1]];
    for (const k of [0, 1, 2, 0, 2, 3, 3, 2, 4]) { const v = p[k], q = lo.clone().lerp(hi, v[3]); pos.push(v[0] + cx, v[1], v[2] + cz); nor.push(lx * 0.5, 0.95, 0.3); col.push(q.r, q.g, q.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.normalizeNormals();
  const spots = new Map<number, number[][]>();
  grounds.forEach((s, gi) => {
    const top = s.y + s.h, shelf = isTreeShelf(s), n = Math.round(s.w * (shelf ? 34 : 50));
    for (let i = 0; i < n; i++) {
      const x = s.x + 0.12 + R() * (s.w - 0.24), f = shelf ? 1.3 : frontZ(x, gi * 13) - 0.12, z = lerp(shelf ? -4 : backZ(x, gi * 13) + 0.15, f, Math.pow(R(), 0.85)), e = Math.min(x - s.x, s.x + s.w - x);
      if (e < 1 && (z > f - 1 + e || z < -2.6)) continue;
      const clump = noise(x * 0.8, 11, z * 0.8); if (clump < 0.28 && R() < 0.75) continue;
      const near = z > -0.75 && z < 0.8, sc = near ? 0.2 + R() * 0.12 : z >= 0.8 ? 0.26 + R() * 0.16 : lerp(0.36, 0.8, clamp((-z - 0.75) / 2, 0, 1)) * (0.65 + R() * 0.45 + clump * 0.35);
      if (near && R() < 0.35) continue;
      const k = Math.floor(x / 20); if (!spots.has(k)) spots.set(k, []); spots.get(k)!.push([x, top + roll(x, z) * (shelf ? 0.6 : 1) - 0.02, z, sc, R()]);
    }
  });
  const meshes: { m: THREE.InstancedMesh; n: number }[] = [], o = new THREE.Object3D(), q = C(0);
  for (const L of spots.values()) {
    for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    const m = new THREE.InstancedMesh(g, mat, L.length);
    L.forEach(([x, y, z, s, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r * 6.28, 0); o.scale.set(s * 1.25, s, s * 1.25); o.updateMatrix(); m.setMatrixAt(i, o.matrix); turfColor(x, y, z, q); q.multiplyScalar(0.92 + r * 0.25); if (r > 0.9) q.lerp(GOLDEN, 0.45); m.setColorAt(i, q); });
    m.receiveShadow = true; m.computeBoundingSphere(); m.matrixAutoUpdate = false; into.add(m); meshes.push({ m, n: L.length });
  }
  return meshes;
}
const GOLDEN = C(0xe9d67a);

const up = V(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(1, 1, 1);
const at = (x: number, y: number, z: number, s = 1, ry = 0, tilt = 0) => M.compose(V(x, y, z), Q.setFromEuler(new THREE.Euler(tilt, ry, 0, 'YXZ')), S.setScalar(s)).clone();
const PETALS = [0xfff0cf, 0xffa28a, 0xffd06a, 0xe87a9a, 0x9adfd0];
function flower(m: Mesher, x: number, y: number, z: number, s: number, c: number, r: number) {
  const H = 0.42 * s * (0.7 + r * 0.6), dx = (r - 0.5) * 0.16, sw = 0.05;
  const a = V(x, y, z), b = V(x + dx, y + H, z), g = C(0x3f8a68);
  for (const [p, q] of [[-0.014, 0.014]]) for (const [P, w, v] of [[a, p, 0], [a, q, 0], [b, q, 1], [a, p, 0], [b, q, 1], [b, p, 1]] as const) m.vert(P.x + w, P.y, P.z, 0, 0.8, 0.6, g, v * sw);
  const n = 5 + Math.floor(r * 3), col = C(c), dk = C(c).multiplyScalar(0.72), R = 0.105 * s;
  for (let i = 0; i < n; i++) { const t = (i / n) * 6.283 + r * 5, w = 2.7 / n, pt = (an: number, rr: number, zz: number) => [b.x + Math.cos(an) * rr, b.y + Math.sin(an) * rr * 0.75 + zz * 0.5, z + 0.03 + zz] as const, o = [b.x, b.y, z + 0.02] as const, l = pt(t - w, R * 0.75, 0.03), k = pt(t, R * 1.15, 0.045), e = pt(t + w, R * 0.75, 0.03);
    for (const [v, cc] of [[o, dk], [l, col], [k, col], [o, dk], [k, col], [e, col]] as const) m.vert(v[0], v[1], v[2], 0, 0.55, 0.83, cc, sw); }
  m.add(new THREE.IcosahedronGeometry(R * 0.34, 0), 0xffc25a, at(b.x, b.y + 0.01, z + 0.05), sw);
}
function fern(m: Mesher, x: number, y: number, z: number, s: number, R: () => number) {
  const n = 6 + Math.floor(R() * 3), a = C(0x2f7f6c), b = C(0x84cc8c), q = C(0);
  for (let i = 0; i < n; i++) { const t = (i / n) * 6.283 + R() * 0.6, L = s * (0.75 + R() * 0.4), dx = Math.cos(t), dz = Math.sin(t) * 0.7, P = (k: number) => V(x + dx * L * k * 0.85, y + L * (1.35 * k - 1.05 * k * k), z + dz * L * k * 0.85);
    for (let j = 1; j < 9; j++) { const k = j / 9, p = P(k), p2 = P(k + 0.1), w = L * 0.24 * Math.sin(Math.PI * Math.pow(k, 0.7)) + 0.015; q.copy(a).lerp(b, k * (0.6 + R() * 0.5));
      for (const sd of [-1, 1]) { const tip = V(p2.x - dz * w * sd, p2.y - w * 0.25, p2.z + dx * w * sd), e = P(k + 0.075); for (const v of [p, e, tip]) m.vert(v.x, v.y, v.z, dx * 0.2, 0.9, 0.35, q, 0.05 * k); } } }
}
function pebble(m: Mesher, x: number, y: number, z: number, s: number, R: () => number) {
  const g = new THREE.IcosahedronGeometry(s, s > 0.12 ? 1 : 0), p = g.attributes.position, sd = R() * 50; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 0.8 + 0.4 * noise(X / s * 1.3 + sd, Y / s * 1.3, Z / s * 1.3); p.setXYZ(i, X * k * 1.2, Y * k * 0.7, Z * k); }
  g.computeVertexNormals(); const c = C([0x9b8aa6, 0xb39aa2, 0x7d7f9c][Math.floor(R() * 3)]); m.add(g, (_x, Y, _z, o) => { o.copy(c).multiplyScalar(0.7 + 0.45 * clamp((Y - y) / s, 0, 1)); if (s > 0.2 && Y > y + s * 0.38) o.lerp(C(PAL.moss), 0.6); }, at(x, y + s * 0.2, z, 1, R() * 6));
}
/** A hanging vine with small leaves and, now and then, a glowing bud. */
export function vine(b: Bags, x: number, y: number, z: number, len: number, R: () => number, cols: THREE.Color[]) {
  const f = b.flora.at(x), n = Math.ceil(len / 0.13), st = C(0x35564f), q = C(0); let px = x, py = y;
  for (let i = 0; i < n; i++) { const k = (i + 1) / n, nx = x + Math.sin(i * 0.33 + x * 5) * 0.09, ny = y - k * len, s0 = (i / n) * 0.09, s1 = k * 0.09;
    for (const [X, Y, w, s] of [[px, py, -0.012, s0], [nx, ny, -0.012, s1], [nx, ny, 0.012, s1], [px, py, -0.012, s0], [nx, ny, 0.012, s1], [px, py, 0.012, s0]]) f.vert(X + w, Y, z, 0, 0.3, 0.95, st, s);
    const sd = i % 2 ? 1 : -1, L = 0.15 * (1.1 - k * 0.55), an = -0.5 - R() * 0.5; q.copy(cols[Math.floor(R() * cols.length)]).multiplyScalar(0.7 + R() * 0.4);
    const e = [nx + sd * Math.cos(an) * L, ny + Math.sin(an) * L], m1 = [nx + sd * L * 0.55, ny + 0.02], m2 = [nx + sd * L * 0.2, ny - L * 0.6];
    for (const v of [[nx, ny], m1, e, [nx, ny], e, m2]) f.vert(v[0], v[1], z + 0.03, sd * 0.2, 0.55, 0.8, q, s1); px = nx; py = ny; }
  if (R() < 0.35) { b.glow.at(x).add(new THREE.IcosahedronGeometry(0.06, 1), 0xffb04a, at(px, py - 0.04, z), 0.09); b.glows.add(px, py - 0.04, z + 0.1, 0.5, 0xffa040, 0.6); }
}

export function flora(b: Bags) {
  const R = rng(77);
  grounds.forEach((s, gi) => {
    const top = s.y + s.h, shelf = isTreeShelf(s), z0 = (x: number) => (shelf ? -4 : backZ(x, gi * 13) + 0.3), zf = (x: number) => (shelf ? 1.3 : frontZ(x, gi * 13) - 0.2), Y = (x: number, z: number) => top + roll(x, z) * (shelf ? 0.6 : 1);
    const inX = () => s.x + 0.5 + R() * (s.w - 1);
    for (let i = 0; i < s.w * 0.75; i++) { const cx = inX(), back = R() < 0.72, cz = back ? lerp(z0(cx), -1, R()) : lerp(0.95, zf(cx), R()), c = PETALS[Math.floor(R() * PETALS.length)], n = 2 + Math.floor(R() * 5);
      for (let j = 0; j < n; j++) { const x = clamp(cx + (R() - 0.5) * 1.1, s.x + 0.3, s.x + s.w - 0.3), z = clamp(cz + (R() - 0.5) * 0.6, z0(x), back ? -0.85 : zf(x)); flower(b.flora.at(x), x, Y(x, z), z, back ? 0.95 + R() * 0.7 : 0.55 + R() * 0.2, c, R()); } }
    for (let i = 0; i < s.w * 0.34; i++) { const x = inX(), z = lerp(z0(x) + 0.2, -1.3, R()); fern(b.flora.at(x), x, Y(x, z), z, 0.55 + R() * 0.5, R); }
    for (let i = 0; i < s.w * 0.8; i++) { const x = inX(), bk = R() < 0.55, z = bk ? lerp(z0(x), -0.9, R()) : lerp(0.75, zf(x), R()); pebble(b.flora.at(x), x, Y(x, z), z, bk ? 0.07 + R() * R() * 0.34 : 0.05 + R() * 0.09, R); }
    for (let i = 0; i < s.w * 0.3; i++) { const x = inX(); if (x - s.x < 1 || s.x + s.w - x < 1) continue; vine(b, x, top - 0.25, zf(x) + 0.36, (shelf ? 0.4 : 0.7) + R() * (shelf ? 0.8 : 1.9), R, [C(0x4fae86), C(0x8fd18a), C(0x2f8a78)]); }
  });
}

/** A lantern-fruit: a ribbed paper pod with a cap and a string. */
export function lantern(b: Bags, x: number, y: number, z: number, s: number, string: number, c = 0xffa53d) {
  const g = new THREE.SphereGeometry(0.17 * s, 10, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(Z, X), k = 1 - 0.09 * Math.pow(Math.abs(Math.sin(a * 2.5)), 6); p.setXYZ(i, X * k, Y * 1.18, Z * k); }
  g.computeVertexNormals(); const col = C(c), hot = C(0xffcf70), sw = 0.05 + string * 0.03;
  b.glow.at(x).add(g, (_X, Y, _Z, o) => o.copy(col).lerp(hot, clamp(0.55 - Math.abs(Y - y + 0.03 * s) / (0.2 * s), 0, 1)), at(x, y, z), sw);
  const f = b.flora.at(x); f.add(new THREE.CylinderGeometry(0.05 * s, 0.1 * s, 0.07 * s, 8), 0x5a3a3a, at(x, y + 0.2 * s, z), sw); f.add(new THREE.CylinderGeometry(0.05 * s, 0.02 * s, 0.06 * s, 6), 0x5a3a3a, at(x, y - 0.21 * s, z), sw);
  f.add(new THREE.CylinderGeometry(0.009, 0.009, string, 4), 0x4a3340, at(x, y + 0.22 * s + string / 2, z), (_X, Y) => sw * (1 - clamp((Y - y - 0.2 * s) / string, 0, 1)));
  b.glows.add(x, y, z + 0.12, 1.1 * s, c, 0.33);
}

export function tree(b: Bags, x: number, top: number, z: number, s: number, kind: Leafy, seed: number) {
  const R = rng(seed * 7919 + 3), m = b.bark.at(x), lean = (R() - 0.5) * 1.5 * s, bend = (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.3) * s, H = (2.9 + R() * 0.7) * s, y = top + roll(x, z) - 0.12, zc = z - 0.25 * s;
  limb(m, [V(x, y, z), V(x + bend, y + H * 0.33, z - 0.05), V(x + bend * 0.25 + lean * 0.5, y + H * 0.68, zc), V(x + lean, y + H, zc)], 0.3 * s, 0.15 * s, 16, 9, barkCol, 0.13, 1.6, 0.85);
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + R(), l = (0.55 + R() * 0.35) * s; limb(m, [V(x + Math.cos(a) * 0.16 * s, y + 0.34 * s, z + Math.sin(a) * 0.16 * s), V(x + Math.cos(a) * l * 0.6, y + 0.17 * s, z + Math.sin(a) * l * 0.5), V(x + Math.cos(a) * l * 1.15, y + 0.02, z + Math.sin(a) * l * 0.8)], 0.12 * s, 0.03 * s, 5, 6, barkCol); }
  const crown = V(x + lean, y + H + 0.85 * s, zc), balls: [THREE.Vector3, number][] = [[crown.clone(), 1.32 * s]];
  const n = 4 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + R() * 0.7; balls.push([crown.clone().add(V(Math.cos(a) * 1.42 * s, (-0.35 + R() * 0.75) * s, Math.sin(a) * 0.62 * s)), (0.82 + R() * 0.32) * s]); }
  balls.push([crown.clone().add(V((R() - 0.5) * 0.9 * s, 1.05 * s, 0)), 0.88 * s]);
  const cols = LEAVES[kind], alt = LEAVES[kind === 'gold' ? 'coral' : kind === 'coral' ? 'gold' : kind === 'rose' ? 'coral' : 'teal'], leaf = b.leaf.at(x), dark = C(0).copy(cols[1]).multiplyScalar(0.3).lerp(C(0x4a2f63), 0.35);
  balls.forEach(([c, r], i) => {
    limb(m, [V(x + lean * 0.85, y + H * 0.82, zc), V(lerp(x + lean, c.x, 0.55), lerp(y + H, c.y, 0.35), lerp(zc, c.z, 0.6)), c], 0.11 * s, 0.04 * s, 5, 6, barkCol);
    const core = new THREE.IcosahedronGeometry(r * 0.76, 1); core.scale(1, 0.82, 1); m.add(core, dark, at(c.x, c.y, c.z));
    leafBall(leaf, c, r, crown, Math.round(118 * r * r / (s * s) + 26), 0.62 * Math.sqrt(s), i % 4 === 3 ? [...cols, ...alt] : cols, R);
  });
  const nf = 3 + Math.floor(R() * 3); for (let i = 0; i < nf; i++) { const [c, r] = balls[1 + (i % n)], st = (0.35 + R() * 0.55) * s; lantern(b, c.x + (R() - 0.5) * r, c.y - r * 0.68 - st, Math.min(c.z + 0.35 * r, -1.05), (0.8 + R() * 0.35) * Math.sqrt(s), st + 0.35 * s, kind === 'teal' ? 0xffc04a : R() < 0.25 ? 0xff7a52 : 0xffa53d); }
}

const TREES: [number, number, number, Leafy][] = [
  [-12.4, -2.7, 1.15, 'gold'], [-8.2, -2.9, 0.95, 'coral'], [-4.4, -2.5, 1.12, 'rose'], [3.8, -2.9, 1.18, 'coral'], [10.4, -2.6, 1.05, 'gold'], [16.2, -2.9, 0.9, 'coral'], [20.3, -2.6, 1.05, 'rose'], [24.8, -2.8, 1.12, 'gold'], [29, -2.9, 0.75, 'coral'],
  [35.4, -2.9, 0.98, 'rose'], [40.6, -2.8, 1.2, 'coral'], [45, -3, 0.72, 'gold'], [54, -2.9, 1.15, 'gold'], [59.4, -2.6, 0.95, 'coral'], [63, -2.9, 0.7, 'teal'],
  [68.6, -2.7, 0.72, 'teal'], [87.4, -2.8, 0.85, 'teal'], [95, -2.8, 0.85, 'gold'], [98.9, -2.7, 0.68, 'teal'], [104.8, -2.8, 1.0, 'teal'], [108.4, -3, 0.8, 'gold'], [112.6, -2.8, 1.12, 'teal'], [122.4, -2.8, 0.95, 'rose'],
  [132.2, -2.8, 0.8, 'rose'], [135.2, -2.9, 0.62, 'coral'], [152.3, -2.9, 0.92, 'rose'], [157.2, -2.9, 0.66, 'coral'], [161.8, -2.9, 0.62, 'rose'], [170.6, -2.8, 0.85, 'coral'], [174.9, -2.9, 0.66, 'gold'], [180.4, -2.7, 0.8, 'gold'], [201.4, -2.7, 0.9, 'coral'],
];
export function orchard(b: Bags) {
  TREES.forEach(([x, z, s, k], i) => tree(b, x, topOf(x), z, s, k, i + 1)); tree(b, 160.4, 11, -2.7, 0.62, 'rose', 91);
  // Old fences and fruit baskets, only where the orchard was tended.
  const R = rng(13), wood: ColFn = (x, y, z, o) => { o.set(0xa07a66).multiplyScalar(0.65 + 0.5 * noise(x * 4, y * 9, z * 4)); };
  for (const [a, e] of [[-3, 2.4], [5.6, 9.2], [23, 27.6], [36.6, 39.6], [55.4, 58.4], [105.8, 108], [116, 120.6]]) { const t = topOf((a + e) / 2), n = Math.round((e - a) / 0.95), P: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) { const x = lerp(a, e, i / n), z = -1.75 - 0.25 * Math.sin(i * 0.8), y = t + roll(x, z), hh = 0.62 + R() * 0.14; P.push(V(x, y, z)); b.bark.at(x).add(new THREE.CylinderGeometry(0.05, 0.065, hh, 6), wood, at(x, y + hh / 2, z, 1, R(), (R() - 0.5) * 0.24)); }
    for (let i = 0; i < n; i++) for (const h of [0.24, 0.48]) { if (h1(a + i * 3 + h * 9) < 0.14) continue; limb(b.bark.at(a), [P[i].clone().add(V(-0.05, h + (R() - 0.5) * 0.07, 0.06)), P[i].clone().lerp(P[i + 1], 0.5).add(V(0, h - 0.03, 0.07)), P[i + 1].clone().add(V(0.05, h + (R() - 0.5) * 0.07, 0.06))], 0.035, 0.03, 3, 5, wood); } }
  for (const x of [-6.4, 11.9, 26.2, 38, 57, 107, 173]) { const z = -1.45, y = topOf(x) + roll(x, z), m = b.bark.at(x), pts = [[0.001, 0], [0.2, 0], [0.25, 0.08], [0.29, 0.2], [0.3, 0.27], [0.27, 0.28], [0.24, 0.2], [0.001, 0.19]].map(([r, h]) => new THREE.Vector2(r, h));
    m.add(new THREE.LatheGeometry(pts, 16), (X, Y, Z, o) => { const w = Math.sin(Math.atan2(Z - z, X - x) * 16 + (Math.floor((Y - y) / 0.05) % 2) * 3.14); o.set(0xb98a56).multiplyScalar(0.75 + 0.25 * w); }, at(x, y, z)); const hd = new THREE.TorusGeometry(0.26, 0.018, 5, 16, Math.PI); m.add(hd, 0x9a6b45, at(x, y + 0.26, z, 1, 0.5));
    for (let i = 0; i < 6; i++) { const a = i * 1.05, r = i ? 0.15 : 0; b.glow.at(x).add(new THREE.IcosahedronGeometry(0.085, 2), i % 3 ? 0xd9682c : 0xffa53d, at(x + Math.cos(a) * r, y + 0.27 + (i ? 0 : 0.07), z + Math.sin(a) * r)); } b.glows.add(x, y + 0.35, z + 0.2, 0.8, 0xff9a40, 0.4); }
  // Old briar arches loom behind the bramble paths.
  for (const [x, z, h] of [[117.6, -2.9, 3.4], [120.4, -2.6, 2.7], [134, -2.6, 2.2], [154.8, -3, 3], [159.6, -2.9, 2.6], [172.6, -2.7, 2.4]]) { const t = topOf(x), w = h * 0.55, dir = h1(x) < 0.5 ? -1 : 1, c: ColFn = (X, Y, Z, o) => { o.set(0x5a3566).lerp(C(0x8a4f78), noise(X * 4, Y * 4, Z * 4)); };
    const cv = limb(b.bark.at(x), [V(x, t - 0.1, z), V(x + dir * 0.1 * w, t + h * 0.55, z), V(x + dir * w * 0.6, t + h, z + 0.1), V(x + dir * w * 1.3, t + h * 0.72, z + 0.1), V(x + dir * w * 1.35, t + h * 0.4, z)], 0.15, 0.03, 18, 7, c, 0.16, 2);
    for (let i = 1; i < 13; i++) { const p = cv.getPointAt(i / 14), a = i * 2.2, d = V(Math.cos(a), Math.sin(a), 0.35).normalize(); b.bark.at(x).add(new THREE.ConeGeometry(0.045, 0.24, 5), 0xc77f8e, M.compose(p.clone().addScaledVector(d, 0.14), Q.setFromUnitVectors(up, d), S.setScalar(1)).clone()); } }
}
