/** The post house itself: counters the hero walks on, towers of pigeonholes, and the glass roof with the evening in it. */
import * as THREE from 'three';
import { level } from '../level';
import { clamp, lerp } from '../scenery-kit';
import { C, DARK, GOLD, GREEN, GX, GY, GZ, NX, NZ, OAK, PAPER, PLUM, V, WAX, XX, YY, ZZ, at, board, box, card, cyl, h1, kindOf, lathe, lying, noise, pick, rng, slab, standing, type House, type Soup } from './sorting-kit';

export const FRONT = 1.95, BACK = -8.4;
const PATH: [number, number][] = [[-30, 0], [44, 0], [47, 2.6], [56, 3.4], [62, 1], [66, 4.4], [84, 4.4], [90, 3], [108, 3], [114, 5.4], [124, 6.6], [129, 9.6], [133, 10.3], [168, 10.3], [174, 14], [180, 16.1], [186, 13], [194, 5], [198, -1.3], [240, -1.3]];
/** About how high the hero is there; the room rises and falls with him. */
export function pathY(x: number) { for (let i = 1; i < PATH.length; i++) if (x < PATH[i][0]) { const [a, p] = PATH[i - 1], [b, q] = PATH[i]; return lerp(p, q, clamp((x - a) / (b - a), 0, 1)); } return -1.3; }
/** Nothing below this is ever in the picture. */
const low = (x: number) => (x < 63.5 ? -7.4 : x < 87.9 ? -6 : x < 101.55 ? -4.5 : x < 105.25 ? -9 : x < 142 ? -4.5 : x < 160 ? 2.9 : -8.6);
export function beam(s: Soup, A: THREE.Vector3, B: THREE.Vector3, w: number, d: number, c: THREE.Color, grain = 0, k = 0) { const L = A.distanceTo(B); s.add(box(L, w, d), c, new THREE.Matrix4().compose(V(0, 0, 0).addVectors(A, B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(XX, V(0, 0, 0).subVectors(B, A).normalize()), V(1, 1, 1)), { sway: grain, k }); }
const tint = (c: THREE.Color, n: number, lo = 0.84, hi = 1.16) => c.clone().multiplyScalar(lerp(lo, hi, h1(n)));

// ---------------------------------------------------------------- floors
/** Boards from front to back with a bright nosing: its upper face is the collision top. */
function deck(b: House, x0: number, x1: number, top: number, zF: number, zB: number, id: number, nose = 0.42) {
  const R = rng(id * 97 + 11), s = (x: number) => b.near.at(x); let x = x0;
  while (x < x1 - 0.01) { let w = 2.2 + R() * 1.6; if (x1 - x - w < 1) w = x1 - x; board(s(x), V(x + w / 2, top, zF - nose / 2), XX, NZ, w / 2 - 0.008, nose / 2, 0.05, 0.3, tint(OAK[2], x * 3.1 + id, 1.08, 1.3), GX); x += w; }
  s((x0 + x1) / 2).add(box(x1 - x0 - 0.04, 0.03, zF - zB - 0.1), DARK[2].clone().multiplyScalar(0.55), at((x0 + x1) / 2, top - 0.075, (zF + zB) / 2)); // what shows between the boards
  const zi = zF - nose, rows = Math.max(1, Math.round((zi - zB) / 0.46)), rw = (zi - zB) / rows;
  for (let r = 0; r < rows; r++) { const z = zi - (r + 0.5) * rw; let u = x0 - R() * 2; while (u < x1) { const w = 1.9 + R() * 2.4, a = Math.max(u, x0), e = Math.min(u + w, x1); u += w; if (e - a < 0.05) continue; board(s((a + e) / 2), V((a + e) / 2, top - (z < -2 ? R() * 0.02 : 0), z), XX, NZ, (e - a) / 2 - 0.01, rw / 2 - 0.012, 0.018, 0, tint(pick(OAK, R()), u, 0.66, 0.98), GX); } }
}
/** A drawer front with its cup handle and a card in a brass frame; `out` pulls it open. */
function drawer(b: House, x: number, y: number, w: number, h: number, z: number, c: THREE.Color, out: number, id: number) {
  const s = b.air.at(x); slab(s, x, y, z + 0.03 + out / 2, w - 0.05, h - 0.05, 0.06 + out, c, GX, 0, 0.035); const zz = z + 0.062 + out;
  if (w > 0.7) { s.add(box(0.34, 0.17, 0.02), GOLD[1], at(x, y + h * 0.14, zz + 0.005), { k: -0.8 }); card(b.paper.at(x), x, y + h * 0.14, zz + 0.02, V(0.14, 0, 0), V(0, 0.055, 0), 12, PAPER[4]); }
  s.add(new THREE.SphereGeometry(0.09, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), GOLD[0], at(x, y - h * 0.24, zz, [1.3, 0.75, 0.8]), { k: -0.9 });
  if (out > 0.12) for (let i = 0; i < 7; i++) standing(b.paper.at(x), x + (h1(id + i) - 0.5) * (w - 0.5), y + h * 0.45, z + 0.05 + h1(id * 2 + i) * out * 0.8, 0.75, (h1(id * 3 + i) - 0.5) * 0.7, 0.25, kindOf(h1(id * 5 + i)), 0.012);
}
/** The front of a counter, from its nosing down: a rail, drawers, pigeonholes, drawers and deeper pigeonholes. */
function front(b: House, x0: number, x1: number, top: number, bottom: number, z: number, id: number, tone = 0) {
  const R = rng(id * 131 + 7), w = x1 - x0, floor = Math.max(bottom, Math.min(low(x0 + 0.1), low((x0 + x1) / 2), low(x1 - 0.1))), n = Math.max(1, Math.round(w / 5.4)), bay = w / n, base = tone === 1 ? OAK[3] : tone === 2 ? PLUM : GREEN[0];
  if (top - 0.3 - floor < 0.1) return;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * bay, e = a + bay, cx = (a + e) / 2, s = b.air.at(cx); let y = top - 0.3; const rail = Math.min(0.26, y - floor); slab(s, cx, y - rail / 2, z - 0.05, bay, rail, 0.1, tint(base, i + id, 1.1, 1.35), GX); y -= rail;
    s.add(box(bay, 0.045, 0.05), GOLD[1], at(cx, top - 0.335, z + 0.02), { k: -0.12 }); if (y - floor < 0.2) continue;
    s.add(box(bay, y - floor, 0.02), base.clone().multiplyScalar(0.5), at(cx, (y + floor) / 2, z - 0.07));
    let row = 0; const seq = [0.62, 1.75, 0.62, 2.6, 0.7, 4]; while (y > floor + 0.15) {
      const h = Math.min(seq[row % 6], y - floor); if (row % 2) b.holes.add(V(a + 0.13, y - h, z - 0.05), XX, bay - 0.26, h, row === 1 ? 0.86 : 1.25, row === 1 ? 0.875 : 0.87, id * 13 + i * 5 + row, { lit: 0.13, tone, deep: 0.7 });
      else { const m = Math.max(1, Math.round(bay / 1.3)), dw = (bay - 0.26) / m; for (let k = 0; k < m; k++) drawer(b, a + 0.13 + (k + 0.5) * dw, y - h / 2, dw, h, z - 0.06, tint(pick(OAK, R()), k + i * 7 + id, 0.7, 0.92), h > 0.5 && R() < 0.14 ? 0.16 + R() * 0.2 : 0, id * 50 + i * 9 + k); }
      y -= h; row++; }
    for (const px of i ? [a] : [a, x1]) { const qx = px === x0 ? x0 + 0.13 : px === x1 ? x1 - 0.13 : px; slab(b.air.at(qx), qx, (top - 0.56 + floor) / 2, z, 0.26, top - 0.56 - floor, 0.12, tint(OAK[0], qx, 0.8, 0.95), GY); b.air.at(qx).add(box(0.3, 0.08, 0.16), GOLD[0], at(qx, top - 0.6, z), { k: -0.85 }); }
  }
}
/** The side of a step, facing left (-1) or right (1). */
function side(b: House, x: number, top: number, y0: number, dir: -1 | 1, zF: number, zB: number, id: number, tone = 0) {
  const U = dir < 0 ? ZZ : NZ, len = zF - zB, y = Math.max(y0, low(x)), h = top - 0.32 - y; if (h < 0.1) return; const O = V(x, y, dir < 0 ? zB : zF), s = b.near.at(x);
  board(s, V(x, top - 0.15, (zF + zB) / 2), U, YY, len / 2, 0.15, 0.04, 0.05, tint(OAK[2], id, 1, 1.2), GZ); board(s, V(x + dir * 0.03, y + h / 2, zF - 0.14), U, YY, 0.14, h / 2, 0.03, 0.06, tint(OAK[0], x, 0.8, 1), GY);
  b.holes.add(O.addScaledVector(U, dir < 0 ? 0 : 0.28), U, len - 0.28, h, 0.95, 0.85, id * 7 + 3, { lit: 0.14, tone });
}
/** A shelf 0.4 thick: nosing, a green edge with little brass frames, and a warm underside. */
export function shelf(b: House, x0: number, x1: number, top: number, zF: number, zB: number, id: number, openL = true, openR = true) {
  deck(b, x0, x1, top, zF, zB, id, 0.34); const w = x1 - x0, cx = (x0 + x1) / 2, n = Math.max(1, Math.round(w / 1.05));
  for (let i = 0; i < Math.ceil(w / 8); i++) { const a = x0 + (i * w) / Math.ceil(w / 8), e = x0 + ((i + 1) * w) / Math.ceil(w / 8); slab(b.near.at(a), (a + e) / 2, top - 0.3, zF - 0.04, e - a, 0.2, 0.08, tint(GREEN[1], id, 1.15, 1.35), GX); }
  b.near.at(cx).add(box(w, 0.06, zF - zB), OAK[3].clone().multiplyScalar(0.7), at(cx, top - 0.37, (zF + zB) / 2), { sway: GX }); b.near.at(cx).add(box(w, 0.035, 0.04), GOLD[1], at(cx, top - 0.185, zF + 0.012), { k: -0.12 });
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (w / n); b.near.at(x).add(box(0.3, 0.13, 0.03), GOLD[1], at(x, top - 0.3, zF + 0.01), { k: -0.8 }); card(b.paper.at(x), x, top - 0.3, zF + 0.03, V(0.125, 0, 0), V(0, 0.04, 0), 12, pick(PAPER, h1(x * 3))); }
  for (const [o, x, d] of [[openL, x0, -1], [openR, x1, 1]] as const) if (o) board(b.near.at(x), V(x, top - 0.2, (zF + zB) / 2), d < 0 ? ZZ : NZ, YY, (zF - zB) / 2, 0.2, 0.04, 0.04, tint(OAK[2], x, 1.05, 1.2), GZ);
}
const STONE = [0x6f6690, 0x7d6c94, 0x8a7494, 0x646892, 0x93809a].map(C), MOSS = C(0x4fa07a), MOSSL = C(0x9fd28a);
/** Street and yard: cobbles above, old masonry below. */
function street(b: House, x0: number, x1: number, top: number, bottom: number, id: number) {
  const R = rng(id * 71 + 3), zF = FRONT, zB = -9; let x = x0;
  while (x < x1 - 0.01) { let w = 0.8 + R() * 0.6; if (x1 - x - w < 0.5) w = x1 - x; board(b.near.at(x), V(x + w / 2, top, zF - 0.3), XX, NZ, w / 2 - 0.015, 0.3, 0.07, 0.42, tint(STONE[4], x * 5, 1.15, 1.4)); x += w; }
  b.near.at((x0 + x1) / 2).add(box(x1 - x0, 0.3, zF - zB - 0.7), MOSS.clone().multiplyScalar(0.55), at((x0 + x1) / 2, top - 0.24, (zF + zB) / 2 - 0.3));
  for (let r = 0; r < 17; r++) { const z = zF - 0.9 - r * 0.58; let u = x0 + (r % 2) * 0.25; while (u < x1 - 0.2) { const w = 0.62 + R() * 0.42; if (R() < 0.95 - r * 0.02) { const c = tint(pick(STONE, R()), u * 9 + r, 1.15, 1.45).lerp(C(0xb7a79c), 0.35).lerp(MOSS, R() < 0.16 ? 0.5 : 0.08); board(b.near.at(u), V(u + w / 2, top - R() * 0.03, z), XX, NZ, w / 2 - 0.035, 0.255, 0.08, 0.09, c); } u += w; } }
  let y = top - 0.42, row = 0; const lim = Math.max(bottom, low(x0) - 0.4); while (y > lim) { const h = 0.55 + h1(row * 3 + id) * 0.25; let u = x0 - (row % 2) * 0.6; while (u < x1) { const w = 1 + h1(u * 1.7 + row) * 0.7, a = Math.max(u, x0), e = Math.min(u + w, x1); u += w; if (e - a < 0.12) continue; const dn = clamp((top - y) / 5, 0, 1); board(b.air.at(a), V((a + e) / 2, y - h / 2, zF - 0.06 + h1(u * 7 + row) * 0.08), XX, YY, (e - a) / 2 - 0.02, h / 2 - 0.02, 0.07, 0.2, tint(pick(STONE, h1(u * 3 + row)), u, 0.75, 1.05).lerp(C(0x3a2f62), dn * 0.6).lerp(MOSS, h1(u * 5 + row * 3) < 0.12 ? 0.35 : 0)); } y -= h; row++; }
  b.air.at((x0 + x1) / 2).add(box(x1 - x0, top - lim, 0.1), 0x2b2350, at((x0 + x1) / 2, (top - 0.4 + lim) / 2, zF - 0.2));
  // Moss hanging over the stones, and tufts of grass.
  const drip = (gx: number) => { const k = gx * 1.35 + noise(gx * 0.6, id) * 1.6, i = Math.floor(k), f = k - i, L = h1(i * 2.3 + id); return 0.16 + (0.10 + L * L * 0.62) * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)); }, rowsM: [number, number][] = [[0, -0.34], [-0.012, 0], [-0.07, 0.09], [-0.5, 0.15], [-0.85, 0.12], [-1, 0.02]], nm: [number, number][] = [[1, 0.1], [0.9, 0.5], [0.45, 0.9], [0.1, 1], [-0.3, 0.9], [-0.8, 0.5]], mc = new THREE.Color();
  for (let gx = x0; gx < x1 - 0.01; gx += 0.14) { const q = b.near.at(gx), e = Math.min(x1, gx + 0.14), pt = (u: number, r: number): [number, number, number] => { const [k, z] = rowsM[r], L = drip(u); return [u, top + (r < 3 ? k : k * L - 0.05), zF + z + 0.04 * noise(u * 3, r)]; }; for (let r = 0; r < 5; r++) for (const [i, j] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const p = pt(i ? e : gx, r + j), n = nm[r + j], w = noise(p[0] * 0.8, 4), g = drip(p[0]) - 0.3; mc.copy(MOSS).lerp(MOSSL, clamp(0.25 + w * 0.6 - (r + j) * 0.09, 0, 1)).multiplyScalar(r + j > 3 ? 0.72 : 1); q.vert(p[0], p[1], p[2], -g * 0.4, n[0], n[1], mc.r, mc.g, mc.b); } }
  for (let i = 0; i < (x1 - x0) * 9; i++) { const gx = lerp(x0, x1, R()), z = R() < 0.25 ? 1.1 + R() * 0.7 : -1.6 - R() * 7, hh = 0.16 + R() * 0.3 * (z < -1.5 ? 1.6 : 0.8), l = (R() - 0.5) * 0.3, q = b.leaf.at(gx), c = MOSS.clone().lerp(MOSSL, R()), d = c.clone().multiplyScalar(0.5); for (const o of [-0.09, 0, 0.08]) { q.vert(gx + o - 0.035, top - 0.02, z, 0, 0.8, 0.6, d); q.vert(gx + o + 0.035, top - 0.02, z, 0, 0.8, 0.6, d); q.vert(gx + o * 2.4 + l, top + hh, z + 0.05, 0, 0.8, 0.6, c, 0.05); } }
}
/** A great brown-paper parcel one can stand on. */
function parcel(b: House, x0: number, x1: number, top: number, y0: number, zF: number, zB: number, paper: THREE.Color, cord: THREE.Color, id: number) {
  const w = x1 - x0, h = top - y0, cx = (x0 + x1) / 2, cy = (top + y0) / 2, s = b.near.at(cx), d = zF - zB; slab(s, cx, cy, (zF + zB) / 2, w, h, d, paper, 0, 0, 0.09);
  board(s, V(cx, top, (zF + zB) / 2), XX, NZ, w / 2, d / 2, 0.07, 0, paper.clone().multiplyScalar(1.22)); // the lid, so that its upper face is where feet stand
  for (const k of [-1, 1]) { const g: [number, number, number][] = [[0, 0, 0], [w * 0.2, 0, 0], [0, -h * 0.28, 0]]; for (const p of k > 0 ? g : [g[0], g[2], g[1]]) s.vert(x0 + (k < 0 ? 0.1 + p[0] : w - 0.1 - p[0]), top - 0.12 + p[1], zF + 0.006, 0, 0, 1, paper.r * 0.8, paper.g * 0.78, paper.b * 0.76); }
  const r = 0.055; for (const u of [0.5 - 0.5 / w, 0.5 + 0.5 / w]) { const x = x0 + w * u; s.add(cyl(r, r, h, 6), cord, at(x, cy, zF + 0.03)); s.add(cyl(r, r, d, 6), cord, at(x, top - 0.028, (zF + zB) / 2, 1, Math.PI / 2)); }
  s.add(cyl(r, r, w, 6), cord, at(cx, cy + h * 0.02, zF + 0.03, 1, 0, 0, Math.PI / 2)); s.add(lathe([[0.34, 0], [0.3, 0.05], [0.2, 0.08], [0.001, 0.09]], 18), WAX, at(cx, cy + h * 0.02, zF + 0.05, 1, Math.PI / 2)); s.add(new THREE.TorusGeometry(0.2, 0.026, 6, 22), WAX.clone().multiplyScalar(1.25), at(cx, cy + h * 0.02, zF + 0.125)); for (let i = 0; i < 6; i++) s.add(new THREE.SphereGeometry(0.05, 7, 5), WAX.clone().multiplyScalar(1.2), at(cx + Math.cos(i * 1.047) * 0.09, cy + h * 0.02 + Math.sin(i * 1.047) * 0.09, zF + 0.13, [1, 1, 0.5]));
  const [lx, ly] = [x0 + w * 0.22, y0 + h * 0.3]; card(b.paper.at(cx), lx, ly, zF + 0.02, V(0.62, 0.04, 0), V(-0.03, 0.42, 0), 4 + (id % 3)); standing(b.paper.at(cx), x1 - 0.8, ly - 0.1, zF + 0.02, 1.1, -0.12, 0, id % 4);
}

/** One tower of pigeonholes with a cornice, letters on top and now and then a lamp. */
export function tower(b: House, x: number, w: number, y0: number, y1: number, z: number, tone: number, id: number, far = false, scale = 1) {
  const bag = far ? b.back : b.mid, s = bag.at(x), col = tone === 0 ? GREEN[id % 4] : tone === 1 ? OAK[id % 5].clone().multiplyScalar(0.8) : tone === 2 ? PLUM : C(0x2c4a74), p = 0.24 * scale, d = 1.3 * scale, cw = (0.62 + h1(id) * 0.4) * scale, ch = (0.55 + h1(id * 3) * 0.28) * scale; y0 = Math.max(y0, low(x + w / 2) - 1);
  s.add(box(w - 0.02, y1 - y0, d - 0.1), col.clone().multiplyScalar(0.45), at(x + w / 2, (y0 + y1) / 2, z - d / 2 - 0.05));
  for (const px of [x + p / 2, x + w - p / 2]) slab(s, px, (y0 + y1) / 2, z - d / 2 + 0.09, p, y1 - y0, d, tint(col, px, 0.75, 1.0), GY);
  let y = y0; const step = (2.6 + h1(id * 7) * 1.4) * scale; while (y < y1 - 0.4) { const h = y1 - y < step * 1.5 ? y1 - y : step; (far ? b.backHoles : b.deepHoles).add(V(x + p, y, z), XX, w - 2 * p, h, cw, ch, id * 17 + y * 3, { lit: far ? 0.16 : 0.15, tone, deep: 0.55 * scale, dim: far ? 0.7 : 0.42 + 0.25 * h1(id * 23) }); slab(s, x + w / 2, y + 0.06, z + 0.02, w, 0.12 * scale, 0.28, tint(OAK[2], y, 0.55, 0.72), GX); y += h; }
  slab(s, x + w / 2, y1 + 0.1 * scale, z - 0.45 * scale, w + 0.22, 0.2 * scale, 1.25 * scale, tint(col, id, 0.95, 1.15), GX); slab(s, x + w / 2, y1 + 0.3 * scale, z - 0.35 * scale, w + 0.5, 0.2 * scale, 1.5 * scale, tint(OAK[2], id, 0.7, 0.9), GX); s.add(box(w + 0.3, 0.05, 0.05), GOLD[0], at(x + w / 2, y1 + 0.2 * scale, z + 0.3 * scale), { k: -0.8 });
  if (h1(id * 11) < 0.55) { const r = Math.min(w * 0.3, 1.5), g = cyl(r, r, 0.4, 20); s.add(g, tint(col, id * 2, 1.2, 1.4), at(x + w / 2, y1 + 0.35 * scale, z - 0.3, [1, 0.8, 1], Math.PI / 2)); s.add(new THREE.TorusGeometry(r, 0.07, 5, 22, Math.PI), GOLD[0], at(x + w / 2, y1 + 0.38 * scale, z - 0.08, [1, 0.8, 1]), { k: -0.8 }); s.add(new THREE.SphereGeometry(0.16, 8, 6), 0xffb458, at(x + w / 2, y1 + 0.4 * scale + r * 0.36, z - 0.06, [1, 1.2, 0.5]), { k: 1.6 }); b.glows.add(x + w / 2, y1 + 0.4 * scale + r * 0.36, z + 0.2, 1.6, 0xff9a40, 0.3); }
  if (!far) for (let i = 0; i < w * 2.2; i++) { const px = x + 0.3 + h1(id * 5 + i) * (w - 0.6); standing(b.paper.at(px), px, y1 + 0.4 + 0.14, z - 0.1 + h1(i + id) * 0.35, 1, (h1(id + i * 3) - 0.5) * 1.1, 0.3, kindOf(h1(id * 9 + i)), 0.02); if (i % 5 === 0) b.perches.push(px, y1 + 0.6, z + 0.4); }
}
/** The cabinets stand like the houses of a town, no two alike, with a second row behind them. */
export function town(b: House) {
  const R = rng(404); let x = 12.4, i = 0; const gaps: [number, number][] = [[63, 87.6], [174.4, 197.4]];
  while (x < 194) { const w = 3.6 + R() * 3.6, gap = gaps.find(g => x + w > g[0] && x < g[1]); if (gap) { const left = gap[0] - x; if (left > 2) tower(b, x, left - 0.2, -5, pathY(x) + 5.4 + R() * 1.6, -7.7, i % 3, i++); x = gap[1]; continue; }
    const cx = x + w / 2, h = cx > 100 && cx < 107 ? 5 : [5.4, 2.6, 6.2, 3.6, 1.7, 5.6, 3, 6.6, 2.2][i % 9] + R() * 0.8; tower(b, x, w, floorUnder(cx), pathY(cx) + h, -7.5 - R() * 0.8, [0, 1, 0, 2, 0, 3, 1][i % 7], i + 3); x += w + 0.1 + (R() < 0.3 ? 0.9 : 0); i++; }
  // Panelling behind them all, as high as the eye: between two cabinets one sees the evening, never the meadow where a floor should be.
  for (x = 12.3; x < 171; x += 1.5) { const c = x + 0.75, y0 = Math.min(floorUnder(c), floorUnder(Math.max(12.4, c - 5))) - 2, y1 = Math.round((pathY(c) + 2.2) * 2) / 2, s = b.mid.at(c); if (y1 - y0 < 1.5) continue; s.add(box(1.47, y1 - y0, 0.16), tint(GREEN[1], x, 0.5, 0.62), at(c, (y0 + y1) / 2, -10)); s.add(box(1.52, 0.2, 0.3), tint(OAK[2], x, 0.6, 0.75), at(c, y1, -9.95)); s.add(box(0.08, y1 - y0, 0.24), GREEN[0].clone().multiplyScalar(0.45), at(x, (y0 + y1) / 2, -9.95)); }
  for (x = 14, i = 0; x < 164; i++) { const w = 6 + R() * 5; tower(b, x, w, pathY(x) - 2, pathY(x + w / 2) + [4.6, 7.4, 3.2, 6.2, 8][i % 5] + R(), -15 - R() * 2, [2, 0, 3, 1][i % 4], i + 60, true, 1.7); x += w + 0.6; }
}
const floorUnder = (x: number) => (x < 63.6 ? 0 : x < 88 ? 1.5 : x < 101.6 ? 3 : x < 105.2 ? -8 : x < 130 ? 3 : 10.3) - 0.05;
/** Iron ribs and glazing bars. The sky itself does the rest. */
export function roof(b: House) {
  const iron = C(0x2c5a58), bar = C(0x3d7470);
  for (const [x0, x1, y] of [[12.2, 65, 8.2], [64, 90, 13.6], [88, 131, 12.6], [129, 172, 18.4]] as [number, number, number][]) { const n = Math.round((x1 - x0) / 5.2), dx = (x1 - x0) / n, P = (t: number) => [y + 6 * Math.sin(t * 1.35), lerp(-19, -1, t)];
    for (let i = 0; i <= n; i++) { const x = x0 + i * dx, s = b.back.at(x); for (let k = 0; k < 5; k++) { const [ya, za] = P(k / 5), [yb, zb] = P((k + 1) / 5); beam(s, V(x, ya, za), V(x, yb, zb), 0.34, 0.26, iron); if (i < n) for (const u of [0.25, 0.5, 0.75]) beam(s, V(x + u * dx, ya, za), V(x + u * dx, yb, zb), 0.07, 0.07, bar); } }
    for (let k = 0; k < 10; k++) { const [ya, za] = P(k / 10); for (let i = 0; i < n; i++) beam(b.back.at(x0 + i * dx), V(x0 + i * dx, ya, za), V(x0 + (i + 1) * dx, ya, za), k % 2 ? 0.07 : 0.17, 0.1, k % 2 ? bar : iron); } }
}

/** A wall of the house seen cut through: boards outside, cabinets inside, a door at the front. */
function wall(b: House, x0: number, x1: number, y0: number, y1: number, out: -1 | 1, id: number) {
  const s = b.near.at(x0), cx = (x0 + x1) / 2, w = x1 - x0, h = y1 - y0, zF = FRONT, foot = y0 - (out < 0 ? 3 : 2.6), xo = out < 0 ? x0 : x1, xi = out < 0 ? x1 : x0;
  slab(s, cx, y0 + h / 2, zF - 0.06, w - 0.5, h, 0.12, GREEN[0].clone().multiplyScalar(1.1), GY); for (const px of [x0 + 0.14, x1 - 0.14]) slab(s, px, y0 + h / 2, zF, 0.28, h, 0.24, tint(OAK[0], px, 0.95, 1.1), GY); for (let y = y0 + 0.16; y < y1; y += 2.3) slab(s, cx, y, zF + 0.02, w + 0.06, 0.3, 0.26, tint(OAK[2], y, 1, 1.2), GX);
  for (let y = y0 + 1.3; y < y1 - 1; y += 2.3) { b.holes.add(V(x0 + 0.28, y - 0.98, zF + 0.012), XX, w - 0.56, 1.96, 0.62, 0.65, id + y, { lit: 0.3, tone: 1, deep: 0.35 }); }
  s.add(box(w - 0.1, h, zF - BACK), PLUM.clone().multiplyScalar(0.6), at(cx, y0 + h / 2, (zF + BACK) / 2 - 0.15));
  // Outside: lapped boards. Behind the door opening they reach the ground.
  for (let y = foot, r = 0; y < y1; y += 0.46, r++) { const zf = y < y0 - 0.05 ? -1.5 : zF - 0.12, L = zf - BACK; board(s, V(xo + out * (0.05 + (r % 2) * 0.012), y + 0.23, (zf + BACK) / 2), out < 0 ? ZZ : NZ, YY, L / 2, 0.24, 0.05, 0.12, tint(r % 5 === 3 ? C(0xd98a6a) : C(0xc97a62), r * 3 + id, 0.86, 1.12), GZ); }
  const U = out < 0 ? NZ : ZZ, O = V(xi, y0, out < 0 ? zF - 0.2 : BACK); b.holes.add(O, U, zF - BACK - 0.2, h, 0.95, 0.85, id * 3, { lit: 0.12 }); b.holes.add(V(xi, foot, out < 0 ? -1.6 : BACK), U, -1.6 - BACK, y0 - foot, 0.95, 0.85, id * 5, { lit: 0.12 });
  // Door frame: jamb behind, a stone sill, a lamp above.
  slab(s, cx, (foot + y0) / 2, -1.5, w + 0.3, y0 - foot, 0.3, tint(OAK[2], id, 0.95, 1.1), GY); slab(s, cx, y0 + 0.14, zF + 0.1, w + 0.5, 0.36, 0.4, tint(OAK[2], id + 1, 1.15, 1.3), GX);
  s.add(new THREE.SphereGeometry(0.2, 12, 9), 0xffbe66, at(cx, y0 + 0.86, zF + 0.34, [1, 1.2, 1]), { k: 1.9 }); s.add(lathe([[0.3, 0], [0.24, 0.1], [0.08, 0.2], [0.05, 0.34]], 14), GOLD[0], at(cx, y0 + 1.02, zF + 0.34), { k: -0.9 }); beam(s, V(cx, y0 + 1.34, zF), V(cx, y0 + 1.34, zF + 0.4), 0.06, 0.06, GOLD[1], 0, -0.9); b.glows.add(cx, y0 + 0.86, zF + 0.6, 3, 0xff9a40, 0.5);
}
/** Two garden walls that say no further. */
function endWall(b: House, x0: number, x1: number, y0: number, top: number, id: number) {
  const s = b.near.at(x0), w = x1 - x0; let y = top - 0.35, r = 0; s.add(box(w - 0.1, top - y0, FRONT - BACK), 0x4a3f6c, at((x0 + x1) / 2, (top + y0) / 2 - 0.2, (FRONT + BACK) / 2 - 0.1)); const inner = id ? x0 : x1, dir = id ? -1 : 1;
  while (y > y0) { const h = 0.6; let u = x0; for (const q of r % 2 ? [w * 0.6, w * 0.4] : [w * 0.4, w * 0.6]) { board(s, V(u + q / 2, y - h / 2, FRONT), XX, YY, q / 2 - 0.02, h / 2 - 0.02, 0.07, 0.2, tint(pick(STONE, h1(r * 3 + u)), r + u, 0.85, 1.15)); u += q; } let z = FRONT - (r % 2) * 0.6; for (let k = 0; k < 9; k++) { const q = 1.2; board(s, V(inner, y - h / 2, z - q / 2), dir < 0 ? ZZ : NZ, YY, q / 2 - 0.02, h / 2 - 0.02, 0.07, 0.1, tint(pick(STONE, h1(r * 5 + k)), r * 7 + k, 0.8, 1.1)); z -= q; } y -= h; r++; }
  slab(s, (x0 + x1) / 2, top - 0.18, (FRONT + BACK) / 2 + 0.1, w + 0.4, 0.36, FRONT - BACK + 0.4, tint(STONE[4], id, 1.2, 1.3), 0, 0, 0.09);
}

export function floors(b: House) {
  // Outside, then the long hall in one run: its counters change dress every so often.
  street(b, -30, -14, 0, -9, 6); street(b, -14, 11, 0, -9, 1); endWall(b, -14, -12, 0, 11, 0); wall(b, 11, 12.2, 3, 11, -1, 5); deck(b, 11, 63.6, 0, FRONT, BACK, 3); for (const [a, e, t] of [[11, 27, 0], [27, 44, 1], [44, 63.6, 0]]) front(b, a, e, 0, -9, FRONT, a, t);
  // The trunk one has to jump.
  slab(b.near.at(35), 35.5, 0.52, 0.1, 3, 1.04, 2.9, PLUM.clone().multiplyScalar(1.5), GX); deck(b, 34, 37, 1.2, 1.6, -1.4, 9, 0.3); for (const x of [34.2, 35.5, 36.8]) slab(b.near.at(x), x, 0.52, 1.62, 0.2, 1.04, 0.14, GOLD[0], 0, -0.85); for (const y of [0.09, 0.93]) slab(b.near.at(35), 35.5, y, 1.6, 3, 0.12, 0.1, GOLD[1], 0, -0.85); slab(b.near.at(35), 35.5, 0.66, 1.68, 0.44, 0.4, 0.14, GOLD[2], 0, -0.9); card(b.paper.at(35), 34.85, 0.45, 1.585, V(0.32, 0.03, 0), V(-0.02, 0.22, 0), 5); card(b.paper.at(35), 36.2, 0.5, 1.585, V(0.3, -0.05, 0), V(0.04, 0.21, 0), 8);
  // Under the attic, the long counter, the only pit, and the machine's own floor.
  deck(b, 63.6, 88, 1.5, FRONT, BACK, 12); front(b, 63.6, 88, 1.5, -9, FRONT, 12, 1); side(b, 63.6, 1.5, 0, -1, FRONT, BACK, 12, 1);
  deck(b, 88, 101.6, 3, FRONT, BACK, 14); front(b, 88, 101.6, 3, -9, FRONT, 14, 0); side(b, 88, 3, 1.5, -1, FRONT, BACK, 14); side(b, 101.6, 3, -9, 1, FRONT, BACK, 15);
  deck(b, 105.2, 130, 3, FRONT, BACK, 16); front(b, 105.2, 130, 3, -9, FRONT, 16, 2); side(b, 105.2, 3, -9, -1, FRONT, BACK, 17, 2);
  // The crate behind the machine, and the high floor.
  slab(b.near.at(129), 129.1, 4.35, -0.2, 1.8, 2.7, 2.9, OAK[3], GY); deck(b, 128.2, 130, 5.9, 1.3, -1.7, 18, 0.3); for (const y of [3.3, 5.3]) slab(b.near.at(129), 129.1, y, 1.28, 1.8, 0.24, 0.1, OAK[2], GX); board(b.near.at(129), V(128.2, 4.4, -0.2), ZZ, YY, 1.4, 1.3, 0.04, 0.04, OAK[0], GY); card(b.paper.at(129), 129.1, 4.35, 1.27, V(0.4, 0.05, 0), V(-0.04, 0.28, 0), 6);
  for (const [a, e, y, zf, zb] of [[44, 57, 2.9, 1.1, -1.9], [47, 57, 5.8, 1.1, -1.9], [63.6, 70.4, 6.7, 1.6, -4.3], [75.6, 86, 6.7, 1.6, -4.3], [110, 126.4, 5.9, 1.1, -1.95], [113, 126.4, 8.8, 1.1, -1.95]]) shelf(b, a, e, y, zf, zb, a + y);
  deck(b, 130, 171, 10.3, FRONT, BACK, 20); for (const [a, e, t] of [[130, 146, 0], [146, 159, 1], [159, 174.6, 0]]) front(b, a, e, 10.3, -9, FRONT, a, t); side(b, 130, 10.3, 3, -1, FRONT, BACK, 20);
  // Two great parcels, and the cabinet they stand on.
  parcel(b, 171, 174.6, 13.2, 10.3, FRONT, -4, C(0xc48a4e), C(0x2f7f86), 1); front(b, 174.6, 183, 13.2, 4.1, FRONT, 23, 1); parcel(b, 174.6, 179, 16.1, 13.2, FRONT, -4, C(0x4d8f98), C(0xf2d9a0), 2); parcel(b, 179, 183, 16.1, 13.2, FRONT, -4, C(0xd98a72), C(0x5a3a72), 3); deck(b, 171, 197, 13.1, -4, BACK, 24, 0.2); slab(b.near.at(178), 178.8, 13.05, -1.2, 8.4, 0.3, FRONT + 1.2, OAK[2], GX);
  side(b, 183, 13.2, 4.1, 1, FRONT, -2, 25, 1); b.near.at(180).add(box(8.4, 0.1, 5.9), DARK[1], at(178.8, 4.13, -1));
  // The chute: five shelves in a tall shaft.
  for (const [a, e, y] of [[183, 186, 16.1], [188.4, 195, 16.1], [183, 192, 13.2], [186, 195, 10.3], [183, 192, 7.4], [186, 195, 4.5]]) shelf(b, a, e, y, 1.15, -2, a + y, a > 183, e < 195);
  deck(b, 179.4, 192, 1.6, FRONT, -2.4, 26); front(b, 174.6, 192, 1.6, -9, FRONT, 26, 0); side(b, 192, 1.6, -1.3, 1, FRONT, -2.4, 27); slab(b.near.at(177), 177, 2.85, FRONT - 0.1, 4.8, 2.5, 0.2, OAK[3], GX); b.holes.add(V(174.8, 1.65, FRONT + 0.012), XX, 4.4, 2.4, 0.88, 0.8, 91, { lit: 0.2, tone: 1 }); b.holes.add(V(179.4, 1.6, 1.8), NZ, 3.8, 2.5, 0.7, 0.62, 92, { lit: 0.25, tone: 1 }); slab(b.near.at(179), 179.3, 2.85, FRONT, 0.24, 2.5, 0.2, OAK[2], GY);
  b.holes.add(V(174.6, 1.6, -2.38), XX, 8.9, 2.55, 0.89, 0.64, 96, { lit: 0.16, tone: 0, deep: 0.8, dim: 0.4 }); b.holes.add(V(191, -1.3, -4.6), XX, 4, 3.6, 0.8, 0.72, 97, { lit: 0.24, tone: 0, deep: 0.8, dim: 0.3 }); deck(b, 192, 197.2, -1.3, FRONT, BACK, 28); front(b, 192, 197.2, -1.3, -9, FRONT, 28, 1); wall(b, 195, 197.2, 1.3, 26, 1, 8); b.holes.add(V(195, 1.3, -2), ZZ, 3.8, 24, 0.95, 0.83, 95, { lit: 0.14 });
  { // The white parcel over the yard, on two long cords.
    const o = level.solids.find(o => o.skin === 'white')!, x1 = o.x + o.w; parcel(b, o.x, x1, o.y + o.h, o.y, 1.45, -1.45, C(0xf2ead8), C(0xc8443c), 5); for (const x of [o.x + 0.5, x1 - 0.5]) for (const z of [1.3, -1.3]) b.near.at(x).add(cyl(0.035, 0.035, 16, 5), C(0xc8443c), at(x, o.y + o.h + 8, z)); }
  street(b, 197.2, 224, -1.3, -9, 2); street(b, 224, 240, -1.3, -9, 7); endWall(b, 222, 224, -1.3, 11, 1);
}
export { clamp, lerp, tint, STONE, MOSS, MOSSL, GX, GY, GZ, noise, lying, NX };
