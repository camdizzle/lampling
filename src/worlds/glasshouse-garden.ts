/** Everything that grows, and what the gardeners left behind. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { level, type Solid } from '../level';
import { C, V, clamp, h1, leafBall, lerp, type Mesher } from '../scenery-kit';
import { vine, type Bags as LandBags } from '../scenery-land';
import { BACK, BRASS, IRON_D, at, bar, brassCol, fern, frond, ironBlock, ironCol, pipe, ring, stoneBlock, type Bags, type Face } from './glasshouse-kit';
import { BAY, NAVE, NEAR, basket, palm } from './glasshouse-house';

export const isWet = (x: number, y: number) => level.waters.some(w => x > w.x - 0.01 && x < w.x + w.w + 0.01 && y >= w.y - 0.01 && y < w.y + w.h);
const LEAF = { green: [0x3f9a4e, 0x5cb85a, 0x2f7f5a, 0x86cc58].map(C), coral: [0xff7f6a, 0xff9a78, 0xf2607a, 0xffb58a].map(C), gold: [0xffc65a, 0xffdc86, 0xf5a742, 0xfff0b8].map(C) };
const thin = (g: Solid) => g.h <= 1.45 || g.w <= 1.05;

export function floors(b: Bags) {
  level.solids.forEach((g, i) => { if (g.kind !== 'ground') return; const f: Face = { x0: g.x, x1: g.x + g.w, y0: g.y, y1: g.y + g.h }, wet = isWet(g.x + g.w / 2, g.y + g.h + 0.1); if (thin(g)) ironBlock(b, f, i, wet); else stoneBlock(b, f, i * 13, wet); });
}
/** Broad glossy leaves on short stalks. */
function hosta(m: Mesher, x: number, y: number, z: number, s: number, seed: number) {
  const a0 = C(0x2f8a62), a1 = C(0xa6dc7a), q = new THREE.Color();
  for (let i = 0; i < 9; i++) { const k = i / 8, a = (k - 0.5) * 2.7 + (h1(seed + i) - 0.5) * 0.4, L = s * (0.7 + 0.5 * h1(i * 3 + seed)), dz = 0.25 + h1(i + seed * 2) * 0.6, dir = V(Math.sin(a), Math.cos(a * 0.8) * 0.9, dz * 0.4).normalize(), side = V(-dir.y, dir.x, 0).normalize(), N = 4, W = L * 0.27;
    const P = (t: number, u: number) => V(x, y, z).addScaledVector(dir, L * t).addScaledVector(side, u * W * Math.pow(Math.sin(Math.PI * clamp(t * 0.92 - 0.12, 0, 1)), 0.7)).add(V(0, -0.55 * L * t * t * Math.abs(Math.sin(a)) + Math.abs(u) * W * 0.3, 0));
    for (let j = 0; j < N; j++) for (const u of [-1, 1]) { const t0 = 0.13 + (j / N) * 0.87, t1 = 0.13 + ((j + 1) / N) * 0.87, A = P(t0, 0), B = P(t1, 0), D = P(t1, u), E = P(t0, u); q.copy(a0).lerp(a1, 0.25 + 0.5 * h1(i * 7 + seed)); const hi = q.clone().lerp(C(0xe8f7b0), 0.5); for (const [v, c] of [[A, q], [B, q], [D, hi], [A, q], [D, hi], [E, hi]] as const) m.vert(v.x, v.y, v.z, u * side.x * 0.35, 0.8, 0.55, c, 0.03 * t1 * s); }
    const st = V(x, y, z), en = P(0.2, 0); bar(m, st, en, 0.018 * s, C(0x5a9a58), 3); }
}
function lily(m: Mesher, glow: Mesher, x: number, y: number, z: number, s: number, c: number, seed: number) { // an arum on a tall stem
  const H = s * (0.8 + h1(seed) * 0.5), lx = (h1(seed * 3) - 0.5) * 0.3 * s, sw = 0.05; pipe(m, [V(x, y, z), V(x + lx * 0.3, y + H * 0.55, z), V(x + lx, y + H, z)], 0.022 * s, C(0x4f9a50), 7, 4);
  const g = new THREE.ConeGeometry(0.2 * s, 0.4 * s, 11, 3, true), p = g.attributes.position; g.rotateX(Math.PI); for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = Math.pow(clamp(Y / (0.4 * s) + 0.5, 0, 1), 2); p.setXYZ(i, X * (1 + k * 0.35), Y + (Z < 0 ? k * 0.22 * s : 0), Z * (1 + k * 0.4)); } g.computeVertexNormals(); const col = C(c), hi = C(c).lerp(C(0xfff2d8), 0.55);
  m.add(g, (_X, Y, _z, o) => o.copy(col).lerp(hi, clamp((Y - y - H) / (0.4 * s), 0, 1)), at(x + lx, y + H + 0.16 * s, z, 1, 1, 1, 0.45, 0, -lx), sw); glow.add(new THREE.CylinderGeometry(0.022 * s, 0.03 * s, 0.3 * s, 6), 0xffc65a, at(x + lx, y + H + 0.22 * s, z + 0.08 * s, 1, 1, 1, 0.45), sw);
}
/** Ribbons of water-weed. */
function weed(m: Mesher, x: number, y: number, z: number, H: number, seed: number, pink: boolean) {
  const n = Math.max(5, Math.round(H * 2.2)), a = pink ? C(0x8a3a5c) : C(0x1c6a58), b = pink ? C(0xff8a8a) : C(0x7fd86a), q = new THREE.Color(), r = new THREE.Color(); for (let k = 0; k < 4; k++) { const L = H * (0.55 + 0.45 * h1(seed + k * 3)), ox = (k - 1.5) * 0.17, w = 0.085 + 0.05 * h1(k + seed * 2), P = (t: number) => V(x + ox + Math.sin(t * 5 + seed + k) * 0.13 * t + ox * t * 1.2, y + L * t, z + (h1(k + seed) - 0.5) * 0.3);
    for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, A = P(t0), B = P(t1), w0 = w * (1 - t0 * t0) * (1 + 0.3 * Math.sin(i * 2.1)), w1 = w * (1 - t1 * t1) * (1 + 0.3 * Math.sin((i + 1) * 2.1)); q.copy(a).lerp(b, t0); r.copy(a).lerp(b, t1); for (const [p, s, c, t] of [[A, -w0, q, t0], [A, w0, q, t0], [B, w1, r, t1], [A, -w0, q, t0], [B, w1, r, t1], [B, -w1, r, t1]] as const) m.vert(p.x + s, p.y, p.z, s * 2, 0.6, 0.75, c, 0.16 * t * t * Math.min(1.6, H * 0.5)); } }
}
function pot(b: Bags, x: number, y: number, z: number, s: number, seed: number, plant = true) {
  const m = b.stone.at(x), c = C(h1(seed) > 0.7 ? 0x4f9c94 : 0xc4704c).lerp(C(0xe6b48a), h1(seed * 5) * 0.35), g = new THREE.LatheGeometry([[0.001, 0], [0.19, 0], [0.27, 0.34], [0.32, 0.35], [0.33, 0.45], [0.27, 0.46], [0.25, 0.38], [0.001, 0.37]].map(([r, h]) => new THREE.Vector2(r * s, h * s)), 14); m.add(g, (_x, Y, _z, o) => o.copy(c).multiplyScalar(0.72 + 0.4 * clamp((Y - y) / (0.45 * s), 0, 1)), at(x, y, z));
  if (!plant) return; const f = b.flora.at(x), k = h1(seed * 7); if (k < 0.4) fern(f, x, y + 0.38 * s, z, s * 0.75, seed, 8, 9); else if (k < 0.72) hosta(f, x, y + 0.36 * s, z, s * 0.75, seed); else for (let i = 0; i < 3; i++) lily(f, b.glow.at(x), x + (i - 1) * 0.12 * s, y + 0.36 * s, z, s * 0.8, [0xfff0d8, 0xff8f78, 0xffc65a][i], seed + i);
}
function cloche(b: Bags, x: number, y: number, z: number, s: number, seed: number) { b.stone.at(x).add(new THREE.CylinderGeometry(0.3 * s, 0.33 * s, 0.07 * s, 16), brassCol, at(x, y + 0.035 * s, z)); b.stone.at(x).add(new THREE.SphereGeometry(0.05 * s, 8, 6), brassCol, at(x, y + 0.72 * s, z));
  for (let i = 0; i < 6; i++) { const a = i * 1.047, q: THREE.Vector3[] = []; for (let k = 0; k <= 5; k++) { const t = k / 5; q.push(V(x + Math.cos(a) * 0.28 * s * Math.cos(Math.pow(t, 1.6) * 1.5), y + (0.07 + t * 0.62) * s, z + Math.sin(a) * 0.28 * s * Math.cos(Math.pow(t, 1.6) * 1.5))); } pipe(b.stone.at(x), q, 0.012 * s, BRASS, 8, 3); }
  const g = b.glow.at(x); g.add(new THREE.IcosahedronGeometry(0.1 * s, 1), [0xffa04a, 0xff7a68, 0xffd070][Math.floor(h1(seed) * 3)], at(x, y + 0.36 * s, z)); fern(b.flora.at(x), x, y + 0.07 * s, z, 0.32 * s, seed, 5, 6); b.glows.add(x, y + 0.36 * s, z + 0.2, 1.3 * s, 0xffa860, 0.5); }
function bench(b: Bags, x: number, y: number, z: number, w: number, seed: number) {
  const m = b.iron.at(x), t = b.stone.at(x), H = 0.92; for (let i = 0; i < 4; i++) t.add(new THREE.BoxGeometry(w, 0.07, 0.2), (X, _y, Z, o) => o.set(0x9a7350).multiplyScalar(0.7 + 0.5 * noise(X * 2, Z * 9, seed)), at(x, y + H, z - 0.33 + i * 0.22)); t.add(new THREE.BoxGeometry(w * 0.9, 0.05, 0.6), C(0x7a5c44), at(x, y + 0.3, z));
  for (const s of [-1, 1]) { const X = x + s * (w / 2 - 0.15); for (const q of [-0.35, 0.35]) pipe(m, [V(X, y + H, z + q * 0.8), V(X + s * 0.05, y + 0.6, z + q), V(X - s * 0.04, y + 0.25, z + q * 0.85), V(X + s * 0.07, y, z + q * 1.1)], 0.04, ironCol, 9, 5); ring(m, X, y + 0.6, z + 0.36, 0.16, 0.03, ironCol, 14); }
  const n = Math.floor(w / 0.62); for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * 0.62, k = h1(seed + i * 3); if (k < 0.55) pot(b, X, y + H + 0.03, z, 0.75 + k * 0.4, seed + i * 7); else if (k < 0.8) cloche(b, X, y + H + 0.03, z, 0.85, seed + i); else can(b, X, y + H + 0.03, z, 0.8); } for (let i = 0; i < 3; i++) pot(b, x + (i - 1) * 0.5, y + 0.33, z, 0.62, seed + i * 5, false);
}
function can(b: Bags, x: number, y: number, z: number, s: number) { const m = b.iron.at(x), c = C(0x5fa89a); m.add(new THREE.CylinderGeometry(0.2 * s, 0.24 * s, 0.42 * s, 14), c, at(x, y + 0.21 * s, z)); m.add(new THREE.CylinderGeometry(0.21 * s, 0.21 * s, 0.04, 14), brassCol, at(x, y + 0.41 * s, z)); bar(m, V(x + 0.18 * s, y + 0.12 * s, z), V(x + 0.55 * s, y + 0.5 * s, z), 0.035 * s, c, 7); m.add(new THREE.ConeGeometry(0.11 * s, 0.13 * s, 10), brassCol, at(x + 0.6 * s, y + 0.55 * s, z, 1, 1, 1, 0, 0, 2.3)); m.add(new THREE.TorusGeometry(0.2 * s, 0.025 * s, 5, 14, 3.4), brassCol, at(x - 0.12 * s, y + 0.36 * s, z, 1, 1, 1, 0, 0, 0.6)); }

export function garden(b: Bags, n: Bags) {
  const R = rng(411), land = { flora: b.flora, glow: b.glow, glows: b.glows } as unknown as LandBags, greens = [C(0x5cb85a), C(0x8fd06a), C(0x2f8a62)];
  const blocked = (x: number, y: number) => level.solids.some(o => o.kind === 'ground' && x > o.x - 0.2 && x < o.x + o.w + 0.2 && y > o.y - 0.2 && y < o.y + o.h - 0.02);
  // Nothing grows in front of thorns: whatever would is set at the back of the floor instead.
  const bare = (x: number, y: number) => level.thorns.some(t => Math.abs(t.y - y) < 0.1 && x > t.x - 0.4 && x < t.x + t.w + 0.4);
  const roofOver = (x: number, y: number) => { let r = 99; for (const o of level.solids) if (o.kind === 'ground' && x > o.x - 0.3 && x < o.x + o.w + 0.3 && o.y > y) r = Math.min(r, o.y - y); return r; };
  // A floor may be dry at one end and flooded at the other: plant each stretch for itself.
  const beds = level.solids.filter(s => s.kind === 'ground').flatMap(s => { const X = [s.x, ...level.waters.flatMap(w => [w.x, w.x + w.w]).filter(x => x > s.x + 0.5 && x < s.x + s.w - 0.5 && isWet(x - 0.3, s.y + s.h + 0.1) !== isWet(x + 0.3, s.y + s.h + 0.1)), s.x + s.w].sort((a, e) => a - e); return X.slice(1).map((e, i) => ({ ...s, x: X[i], w: e - X[i] })); });
  beds.forEach((g, gi) => { const top = g.y + g.h, w = g.w, sm = thin(g); if (w < 1.3) return;
    const inX = (e = 0.35) => g.x + e + R() * (w - 2 * e), free = (x: number) => !blocked(x, top + 0.1);
    if (isWet(g.x + w / 2, top + 0.1)) {
      const p = level.waters.find(q => g.x + w / 2 > q.x && g.x + w / 2 < q.x + q.w && top >= q.y - 0.01)!, deep = p.y + p.h - top;
      for (let i = 0; i < w * 1.5; i++) { const x = inX(), z = lerp(BACK + 0.25, -1.1, R()); if (!free(x)) continue; const H = Math.min(roofOver(x, top) - 0.3, deep - 0.25, 0.9 + R() * 2.9); if (H > 0.3) weed(b.flora.at(x), x, top, z, H, R() * 99, R() < 0.3); }
      for (let i = 0; i < w * 0.5; i++) { const x = inX(), z0 = 1 + R() * 0.7, z = bare(x, top) ? -z0 - 0.6 : z0; if (free(x)) weed(b.flora.at(x), x, top, z, 0.25 + R() * 0.3, R() * 99, R() < 0.35); }
      for (let i = 0; i < w * 0.3; i++) { const x = inX(), z = lerp(BACK + 0.5, -1.2, R()); if (free(x)) { if (R() < 0.45) pot(b, x, top, z, 0.8 + R() * 0.4, i + gi * 9, false); else fern(b.flora.at(x), x, top, z, 0.55 + R() * 0.4, R() * 99, 7, 8); } }
      return;
    }
    const head = (x: number) => Math.min(4, roofOver(x, top));
    for (let i = 0; i < w * 0.75; i++) { const x = inX(), z = lerp(BACK + 0.2, -1.35, R()), s = Math.min(head(x) * 0.5, (sm ? 0.55 : 0.8) + R() * (z < -2.2 ? 1.25 : 0.4)); if (free(x)) fern(b.flora.at(x), x, top, z, s, R() * 99, s > 1.3 ? 11 : 9, s > 1.3 ? 14 : 9); }
    for (let i = 0; i < w * 0.55; i++) { const x = inX(), z = lerp(BACK + 0.4, -1.15, R()); if (free(x)) hosta(b.flora.at(x), x, top, z, 0.5 + R() * 0.5, R() * 99); }
    for (let i = 0; i < w * 0.5; i++) { const x = inX(), z = lerp(BACK + 0.4, -1.1, R()), c = [0xfff0d8, 0xff8f78, 0xffc65a, 0xf77f92][Math.floor(R() * 4)]; if (free(x) && head(x) > 1.6) for (let k = 0; k < 3; k++) lily(b.flora.at(x), b.glow.at(x), x + (R() - 0.5) * 0.7, top, z + (R() - 0.5) * 0.4, 0.75 + R() * 0.5, c, R() * 99); }
    for (let i = 0; i < w * 1.9; i++) { const x = inX(0.2), front = R() < 0.6, z0 = front ? 1 + R() * 0.75 : -1 - R(), z = bare(x, top) ? -1.4 - Math.abs(z0) * 0.6 : z0; if (!free(x)) continue; const f = b.flora.at(x); if (R() < 0.65) fern(f, x, top, z, 0.2 + R() * 0.16, R() * 99, 6, 5); else for (let k = 0; k < 4; k++) { const X = x + (R() - 0.5) * 0.3, H = 0.1 + R() * 0.1; f.add(new THREE.IcosahedronGeometry(0.035, 0), [0xfff0d8, 0xffa58a, 0xffd678][k % 3], at(X, top + H, z + (R() - 0.5) * 0.2), 0.01); bar(f, V(X, top, z), V(X, top + H, z), 0.008, C(0x5a9a58), 3); } }
    // Ivy spills over the coping.
    for (let i = 0; i < w * 0.8; i++) { const x = inX(0.3), L = Math.min(sm ? 1.5 : 2.6, 0.5 + R() * 2.4); vine(land, x, top - 0.05, 2.2, L, R, R() < 0.25 ? [...greens, C(0xff8f78)] : greens); }
    // Moss and creeping leaves hug the coping and break its line.
    for (let x = g.x + 0.2; x < g.x + w - 0.15; x += 0.42 + R() * 0.75) { const r = 0.16 + R() * 0.2, c = V(x, top - 0.13 - R() * 0.12, 2.02), bl = R() < 0.1; if (noise(x * 0.5, gi) > 0.36) leafBall(b.leaf.at(x), c, r, V(x, top - 0.5, 1.4), 9, 0.3, bl ? LEAF.coral : LEAF.green, R, 0.75, 0.3); }
    if (!sm && g.h > 5 && level.solids.every(o => (o.y === g.y && o.h === g.h) || o.kind !== 'ground' || o.x > g.x + w / 2 || o.x + o.w < g.x + w / 2 || o.y + o.h < g.y - 1.5 || o.y > g.y)) for (let x = g.x + 0.3; x < g.x + w - 0.2; x += 0.5 + R() * 0.6) leafBall(b.leaf.at(x), V(x, g.y + 0.05 + R() * 0.2, 2.0), 0.2 + R() * 0.2, V(x, g.y + 0.5, 1.4), 8, 0.32, R() < 0.16 ? LEAF.coral : LEAF.green, R, 0.8, 0);
    if (sm) for (let i = 0; i < w * 0.45; i++) { const x = inX(0.6); if (!isWet(x, g.y - 0.3)) for (let k = 0; k < 7; k++) frond(b.flora.at(x), V(x, g.y + 0.05, 1.5), (k / 6 - 0.5) * 4.6, 0.2, 0.55 + R() * 0.4, 0.16, R() * 99, 9, 1.4); }
  });
  // Benches, big pots and cloches where people once worked.
  for (const [x, y, w] of [[-6, 0, 3], [1.4, 0, 2.6], [21.2, 1.2, 2.2], [63, 1.8, 3], [74.6, 3.2, 2.4], [111, 8.7, 2.6], [128, 13.6, 3], [156.4, 9.6, 2.8], [177.6, 28.8, 2.6]] as const) bench(b, x, y, -2.3, w, x * 3.1 + 50);
  for (const [x, y] of [[-10, 0], [-2.6, 0], [7.6, 0], [24.4, 1.2], [58.6, 1.8], [108.8, 8.7], [140, 13.6], [152.6, 9.6], [174.4, 28.8], [206.8, 34.1]] as const) { pot(b, x, y, -2.2, 1.7, x + 40); }
  for (const [x, y] of [[-8.6, 0], [3.6, 0], [59.9, 1.8], [77.2, 3.2], [113.2, 8.7], [158.8, 9.6]] as const) cloche(b, x, y, -1.5, 1, x + 30);
  climbers(b, n, R);
  // The nave: palms standing in still water, and more ferneries on long chains.
  NAVE.forEach((s, i) => { for (let x = s.x0 + 3; x < s.x1 - 2; x += 4.6 + R() * 3.4) { const z = -8.2 - R() * 7.5, H = 3.2 + R() * 6.5; if (Math.abs(x - 169) > 12) palm(n, x, s.y, z, H, 2.3 + R() * 1.2, x * 1.7 + i); if (R() < 0.8) fern(n.flora.at(x), x + 2, s.y, -6.6 - R() * 3, 1.5 + R() * 1.4, x, 12, 14); }
    for (let x = s.x0 + 5; x < s.x1 - 3; x += 8 + R() * 6) { const y = s.y + 6.5 + R() * 4, z = -9 - R() * 5; bar(n.iron.at(x), V(x, y, z), V(x, s.y + 19, z), 0.03, IRON_D); basket(n, x, y, z, 1.05, x * 2.3); } });
  // Baskets inside the rain tower's sky and above the last basins.
  for (const [x, y, s] of [[186.6, 35.6, 0.9], [193.4, 37.4, 0.8], [200.2, 39, 0.95], [181.6, 36, 0.7]] as const) { bar(b.iron.at(x), V(x, y, -3), V(x, 44, -3), 0.025, IRON_D); basket(b, x, y, -3, s, x); }
}
/** Blossom winding up the columns and swagging along the gallery. */
function climbers(b: Bags, far: Bags, R: () => number) {
  NAVE.forEach((s, si) => { const n = Math.round((s.x1 - s.x0) / BAY), w = (s.x1 - s.x0) / n; for (let i = 0; i <= n; i++) { const x = s.x0 + i * w, m = far.leaf.at(x), cols = (i + si) % 3 === 0 ? LEAF.gold : LEAF.coral, H = 3.5 + R() * 5.5; if (R() < 0.18) continue;
    for (let y = 0; y < H; y += 0.62) { const a = y * 1.35 + i, r = 0.3 + 0.24 * R(), c = V(x + Math.cos(a) * 0.34, s.y + y + 0.2, NEAR + 0.12 + Math.sin(a) * 0.3), bl = y > H * 0.35 && R() < 0.62; leafBall(m, c, r * (bl ? 1.35 : 1.15), V(x, s.y + y, NEAR - 0.3), bl ? 15 : 12, 0.46, bl ? cols : LEAF.green, R, 0.9, 0); }
    if (R() < 0.75 && i < n) { const L = w * (0.35 + R() * 0.65); for (let k = 0; k < L / 0.5; k++) { const X = x + k * 0.5, d = Math.sin((k * 0.5 / L) * Math.PI), c = V(X, s.y + 9.25 - d * 0.5, NEAR + 0.3), bl = R() < 0.5; leafBall(m, c, 0.32 + d * 0.2, V(X, c.y - 0.2, NEAR), 13, 0.5, bl ? cols : LEAF.green, R, 0.9, 0); if (R() < 0.35) { const l = 0.5 + R() * 1.3; for (let q = 0; q < l / 0.2; q++) leafBall(m, V(X, c.y - 0.3 - q * 0.2, NEAR + 0.35), 0.13 * (1 - q * 0.2 / l) + 0.05, V(X, c.y, NEAR), 4, 0.24, cols, R, 1, 0); } } } } });
  for (const [x, y, L] of [[160.5, 29.4, 5], [94.6, 11, 3.4], [97.4, 11, 2.6], [44.6, 7.2, 3.4], [49.6, 7.2, 2.4], [122, 13.6, 3], [144.4, 13.6, 2.6], [179.4, 28.8, 5.5], [171.6, 28.8, 3.4], [66, 1.8, 4], [72.2, 3.2, 4], [127, 13.6, 4.6], [133.4, 13.6, 3.4], [139, 13.6, 5], [47.2, 7.2, 2]] as const) for (let k = 0; k < L / 0.42; k++) { const c = V(x + Math.sin(k * 1.3) * 0.3, y - 0.1 - k * 0.42, 2.05), bl = h1(k + x) < 0.5; leafBall(b.leaf.at(x), c, 0.42 * (1 - (k * 0.42) / L * 0.6), V(c.x, c.y, 1.4), 15, 0.46, bl ? LEAF.coral : LEAF.green, R, 0.95, 0); }
}
