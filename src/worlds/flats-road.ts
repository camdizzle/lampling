/** The last stretch of The Still Flats: a bridge of lanterns whose arches grow, ring by ring, until the last ring stands round the bell; the boats that go there with it; the bell's own house, and the salt it all stands on. */
import * as THREE from 'three';
import { rng } from '../art';
import { K, P, clamp, h1, lerp, place, tint, type Carpenter, type P3 } from './flats-kit';
import { at, boat, chimney, door, float, halo, hull, lights, window, type Half } from './flats-house';

/** The bridge: middle and inner radius of every arch, and the thickness of its ring. */
const Z = -9, PIER = 1.3, ARCHES = [2.1, 2.8, 3.6, 4.5, 5.5].reduce<{ x: number; r: number; t: number }[]>((a, r) => { const p = a[a.length - 1]; a.push({ x: (p ? p.x + p.r : 151.2) + PIER + r, r, t: 0.42 + 0.08 * r }); return a; }, []);
const X0 = 150.4, X1 = ARCHES[4].x + ARCHES[4].r + PIER * 0.8;
/** Height of the road at x. It climbs all the way. */
function deck(x: number) {
  const k: [number, number][] = [[X0, 1.5], ...ARCHES.map(a => [a.x, a.r + a.t + 0.34] as [number, number]), [X1, ARCHES[4].r + ARCHES[4].t + 0.9]]; let i = 0; while (i < k.length - 2 && x > k[i + 1][0]) i++;
  const t = clamp((x - k[i][0]) / (k[i + 1][0] - k[i][0]), 0, 1); return lerp(k[i][1], k[i + 1][1], t);
}
/** By day the crowns of two arches have fallen in. 0 where the road is gone, 1 where it is whole. */
const kept = (x: number) => ARCHES.reduce((v, a, i) => (i % 2 ? Math.min(v, clamp((Math.abs(x - a.x) - a.r * 0.5) / (a.r * 0.45), 0, 1)) : v), 1);
/** One ring of cut stones, standing half out of the water. `gone` leaves stones out. */
function ringOf(h: Half, x: number, z: number, r: number, t: number, depth: number, n: number, gone: (i: number) => boolean) {
  for (let i = 0; i < n; i++) {
    if (gone(i)) continue; const a = ((i + 0.5) / n) * Math.PI, q = h1(i * 2.7 + x), c = at(h, x, place(x - Math.cos(a) * (r + t / 2), Math.sin(a) * (r + t / 2), z, 0, 0, Math.PI / 2 - a));
    c.as(h.whole ? K.brick : K.ruin, i).box(((r + t / 2) * Math.PI) / n - 0.05, t * (0.94 + 0.1 * q), depth, h.whole ? (i % 2 ? P.lilac : P.violet) : P.salt, 0, 0, 0, 0.05);
    if (h.whole) { c.as(K.lamp, i, 1.6).ball(0.05 + 0.055 * t, i % 2 ? P.cyan : P.pink, 0, -t / 2 - 0.04, depth / 2 + 0.05, 1, true); if (i % 3 === 0) halo(h, c.spot(0, -t / 2, depth / 2 + 0.2), 0.7 + t, P.cyan, 0.3); }
  }
}
/** The ring round the bell. Its left shoulder has slid into the water by day; the crown still holds. */
export const moonGate = (h: Half, x: number, z: number, r: number) => ringOf(h, x, z, r - 0.62, 1.25, 1.4, 26, i => !h.whole && (i > 2 && i < 6 || i === 21 || i === 23));

function bridge(h: Half) {
  const W = h.whole, z = Z, step = 0.56, paint = new THREE.Color(), brick = [P.sea, P.indigo, P.violet, P.lilac];
  for (const [i, a] of ARCHES.entries()) ringOf(h, a.x, z, a.r, a.t, 2.1, Math.round(a.r * 3.4) + 2, k => { const u = a.x - Math.cos(((k + 0.5) / (Math.round(a.r * 3.4) + 2)) * Math.PI) * a.r; return !W && i % 2 > 0 && kept(u) < 0.1 + 0.25 * h1(k * 3.1); });
  // the wall over the arches, and the piers
  for (let x = X0; x < X1; x += step) {
    const a = ARCHES.find(q => Math.abs(q.x - x) < q.r + q.t - 0.05), y0 = a ? Math.sqrt((a.r + a.t) ** 2 - (x - a.x) ** 2) - 0.12 : 0, k = W ? 1 : kept(x); if (k < 0.12) continue;
    const y1 = lerp(y0, deck(x), k > 0.95 ? 1 : k * (0.6 + 0.4 * h1(x * 3))) - (W ? 0 : 0.2 * h1(x * 1.7)); if (y1 - y0 < 0.1) continue; const u = ((x - X0) / (X1 - X0)) * 2.99, j = Math.floor(u); paint.copy(brick[j]).lerp(brick[j + 1], u - j);
    at(h, x).as(W ? K.brick : K.ruin, 9).box(step + 0.01, y1 - y0, 1.7, W ? paint : P.brick, x, (y0 + y1) / 2, z);
  }
  const piers = [X0 + 0.7, ...ARCHES.slice(0, 4).map(a => a.x + a.r + PIER / 2), X1 - 0.45];
  for (const [i, x] of piers.entries()) {
    const c = at(h, x), top = deck(x), s = 1 + i * 0.16; c.as(W ? K.brick : K.ruin, i).box(PIER * 1.25, 0.7, 2.9, W ? P.sand : P.salt, x, 0.3, z + 0.1, 0.06); c.box(PIER * 0.86, Math.min(top - 0.5, 1.4 + i * 0.5), 2.4, W ? P.sand : P.salt, x, Math.min(top - 0.5, 1.4 + i * 0.5) / 2, z + 0.1, 0.06);
    if (i > 1) window(h, c, x, 1.5 + i * 0.5, z + 1.32 - (i > 1 ? 0.36 : 0), 0.5, 0.8, i * 5 + 3, null);
    // a long pennant from the parapet
    if (i && (W || i % 2)) { const l = (0.9 + i * 0.42) * (W ? 1 : 0.4), w = 0.4 * s, rows: P3[][] = []; for (let r = 0; r <= 5; r++) rows.push([-0.5, -0.17, 0.17, 0.5].map(u => [x + u * w, top - 0.25 - (l * r) / 5 - (r === 5 ? -0.34 * (0.5 - Math.abs(u)) * 2 : 0), z + 1.32 + 0.05 * Math.sin(r * 1.3 + u * 4)] as P3)); c.as(K.cloth, i * 7).sheet(rows, [P.rose, P.cream, P.teal][i % 3], 0, r => (r / 5) * 0.12); }
  }
  // the road: a kerb, a rail, and lanterns that stand taller towards the bell
  for (let x = X0; x < X1 - 0.3; x += 0.9) {
    const b = Math.min(X1, x + 0.9), y = deck(x), y2 = deck(b), r = h1(x * 2.3), c = at(h, x); if (!W && (kept(x) < 0.9 || kept(b) < 0.9)) continue; const tilt = Math.atan2(y2 - y, b - x), xc = (x + b) / 2, yc = (y + y2) / 2;
    c.as(K.plain, x).box(b - x + 0.02, 0.16, 2.05, W ? P.cream : P.salt, xc, yc + 0.02, z, 0.03, 0, 0, tilt); if (!W && r < 0.5) continue;
    c.as(K.wood, x); c.box(b - x + 0.03, 0.07, 0.09, W ? P.cream : P.timberPale, xc, yc + 0.62, z + 0.92, 0.015, 0, 0, tilt + (W ? 0 : (r - 0.7) * 0.3)); for (const u of [0.02, 0.5]) c.box(0.06, 0.6, 0.06, W ? P.rose : P.timberPale, lerp(x, b, u), lerp(y, y2, u) + 0.34, z + 0.92);
  }
  let last: P3 | null = null;
  for (let x = X0 + 0.5, i = 0; x < X1; i++) {
    const u = (x - X0) / (X1 - X0), l = 1.1 + 1.5 * u, y = deck(x), c = at(h, x), t: P3 = [x, y + l, z + 0.75]; if (W || kept(x) > 0.9) {
      c.as(K.wood, i).beam([x, y, z + 0.75], W ? t : [x + (h1(i) - 0.5) * 0.5, y + l * (0.3 + 0.5 * h1(i + 5)), z + 0.75], 0.05 + 0.02 * u, W ? P.timberDark : P.salt, 5);
      if (W) { float(h, c, x, y + l + 0.02, z + 0.75, 0.14 + 0.12 * u, i % 4 === 2 ? P.cyan : P.lamp, 0); if (last) lights(h, at(h, x), [last[0], last[1] - 0.1, last[2]], [t[0], t[1] - 0.1, t[2]], 0.3 + 0.25 * u, 0.6, P.warm, 0.05); } } last = t; x += 2.1 + 1.0 * u;
  }
  // a keeper's hut over two of the piers, each with a boat for a roof
  for (const [x, s, seed] of [[piers[3], 0.95, 5], [piers[4], 1.15, 8]] as const) {
    const y = deck(x) + 0.08, c = at(h, x, place(x, y, z - 0.35, 0, 0, 0, s)), w = 1.9, t = 1.25; if (W) { c.as(K.plaster, seed).box(w, t, 1.3, seed > 6 ? P.rose : P.teal, 0, t / 2, 0, 0.03); c.as(K.wood, seed).box(w + 0.16, 0.1, 1.42, P.cream, 0, t, 0, 0.02); } else for (const q of [-1, 1]) c.as(K.wood, seed + q).box(0.14, t, 0.14, P.salt, q * w * 0.46, t / 2, 0.55, 0.02, 0, 0, q * 0.04);
    if (W) { window(h, c, 0.42, 0.7, 0.67, 0.5, 0.58, seed, P.indigo); door(h, c, -0.42, 0.04, 0.67, 0.5, 0.95, P.plum, seed); } hull(h, c, 0, t + 0.05, 0, 1.45, 0.95, 0.85, seed, { strakes: 5, runs: 9, ribs: 7, ports: 1, droop: 0.22 }); if (W) chimney(h, c, 0.5, t + 0.4, -0.3, 0.7, seed, 0.22);
  }
}
/** A boat with a mast of lanterns. */
export function lanternBoat(h: Half, x: number, z: number, s: number, seed: number, turn = 0.2) {
  boat(h, x, z, s, seed, turn); const c = at(h, x, place(x, 0, z, 0, turn, h.whole ? 0 : 0.2, s)), H = 2.1 + 0.5 * h1(seed * 1.3), t = h.whole ? H : H * (0.35 + 0.3 * h1(seed)); c.as(K.wood, seed, 0, h.whole ? 0.06 : 0).beam([-0.1, 0.1, 0], [-0.1 + (h.whole ? 0 : 0.2), t, 0], 0.045, h.whole ? P.timberDark : P.salt, 5); if (!h.whole) return;
  c.beam([-0.62, H * 0.74, 0], [0.42, H * 0.78, 0], 0.028, P.timberDark, 4); for (const [q, y, r, p] of [[-0.6, H * 0.74, 0.12, P.pink], [0.4, H * 0.78, 0.12, P.cyan]] as const) float(h, c, q, y - 0.34, 0, r, p, 0.2); float(h, c, -0.1, H + 0.05, 0, 0.17, P.lamp, 0);
  lights(h, c, [-0.1, H, 0], [1.2, 0.75, 0], 0.18, 0.34, P.warm, 0.042); lights(h, c, [-0.1, H, 0], [-1.25, 0.75, 0], 0.18, 0.34, P.warm, 0.042);
}
/** Section five, one half of it. */
export function road(h: Half) {
  bridge(h); moonGate(h, 205.2, -9.5, 8);
  // the boats go the same way, larger and closer the further they have come
  for (const [i, [x, z]] of ([[156.4, -6.6], [165.4, -5.9], [173.8, -5.2], [181.6, -4.6], [188.2, -4.1], [196.0, -3.7]] as const).entries()) lanternBoat(h, x, z, 0.85 + i * 0.13, 21 + i * 2, 0.12 + 0.3 * h1(i * 1.7));
}

/* ------------------------------------------------------------------ the bell's place */

/** One cube of salt as it grows by itself: sunk steps in its face. */
export function cube(c: Carpenter, s: number, paint: THREE.Color, x: number, y: number, z: number, seed: number, glow = 0.35, ry = 0, rx = 0, rz = 0) {
  const f = c.f; c.f = f.clone().multiply(place(x, y, z, rx, ry, rz)); c.as(K.crystal, seed, glow); const n = 3; c.box(s * 0.98, s * 0.98, s * 0.7, paint, 0, 0, -s * 0.14, s * 0.02);
  for (let k = 0; k < n; k++) { const a = s * (1 - k * 0.27), b = s * 0.115, z1 = s * (0.5 - k * 0.075); c.as(K.crystal, seed + k, glow * (0.6 + k * 0.8)); for (const q of [-1, 1]) { c.box(a, b, s * 0.12, tint(paint, k / n, 0.4), 0, q * (a - b) / 2, z1 - s * 0.05); c.box(b, a - b * 2, s * 0.12, tint(paint, k / n, 0.4), q * (a - b) / 2, 0, z1 - s * 0.05); } } c.f = f;
}
/** Cubes grown into one another over a face, no two alike: large and small, turned a little, some broken off. */
export function grown(h: Half, x0: number, x1: number, y0: number, y1: number, z: number, seed: number, paints: THREE.Color[], glow: number, big = 1.7) {
  const R = rng(seed * 31 + 7), fill = (a: number, b: number, c: number, d: number) => {
    const w = b - a, t = d - c, m = Math.max(w, t); if (m > big || m / Math.min(w, t) > 1.45) { const k = 0.38 + 0.24 * R(); if (w > t) { fill(a, a + w * k, c, d); fill(a + w * k, b, c, d); } else { fill(a, b, c, c + t * k); fill(a, b, c + t * k, d); } return; }
    const s = Math.min(w, t) * (0.98 + 0.1 * R()), q = R(), p = paints[Math.floor(R() * paints.length)], x = (a + b) / 2, y = (c + d) / 2, k = at(h, x); if (q < 0.13) { cube(k, s * 0.62, p, x - w * 0.12, c + s * 0.3, z - 0.06, seed + x, glow, R() - 0.5, 0.2, (R() - 0.5) * 0.7); return; } cube(k, s, p, x, y, z - s * 0.5 + (R() - 0.35) * 0.3, seed + x + y, glow * (0.7 + 0.6 * R()), (R() - 0.5) * 0.34);
  }; fill(x0, x1, y0, y1);
}
const paints = (h: Half) => (h.whole ? [P.violet, P.indigo, P.sea, P.lilac] : [P.salt, P.saltCool, P.salt, P.salt]);
/** A pile of cubes standing in the water, its top knocked crooked. */
function pile(h: Half, x: number, z: number, s: number, top: number, seed: number) {
  const R = rng(seed), g = h.whole ? 0.34 : 0.14, p = paints(h), c = at(h, x); let y = -0.25 * s; for (let i = 0; y < top - 0.1; i++) { const q = s * (1 - 0.08 * i) * (0.86 + 0.2 * R()), end = y + q >= top - 0.1; cube(c, q, p[Math.floor(R() * 4)], x + (R() - 0.5) * 0.3 * s, y + q * (end ? 0.42 : 0.5), z, seed + i, g, (R() - 0.5) * 0.8, end ? (R() - 0.5) * 0.4 : 0, end ? (R() - 0.5) * 0.7 : 0); y += q * 0.96; }
}
/** The last stone of the land, `top` high, and what the water has left of the rest: every heap lower than the one before it. */
export function lastStone(h: Half, x: number, top: number, seed: number) {
  const c = at(h, x + 1), g = h.whole ? 0.4 : 0.14, p = paints(h); c.as(K.crystal, seed, g).box(1.96, top - 0.1, 2.2, p[1], x + 1.02, (top - 0.1) / 2, -1.5, 0.06); grown(h, x, x + 2, 0, top * 0.5, 0.42, seed, p, g, 1.9); grown(h, x, x + 2, top * 0.5, top, 0.34, seed + 1, p, g, 1.5);
  cube(c, 0.95, p[0], x + 0.62, top + 0.3, -0.7, seed, g, 0.3, 0.1, 0.24); cube(c, 0.6, p[1], x + 1.55, top + 0.12, -0.5, seed + 3, g, -0.4, 0, -0.35);
  for (const [i, [d, z, s, t]] of ([[3.3, -2.2, 2.2, 5.4], [5.2, -3.4, 2.1, 3.5], [3.9, -6, 2.4, 4.2], [7.4, -2.6, 1.8, 2.1], [10, -5, 1.7, 1.3], [12.6, -3, 1.3, 0.8], [15.5, -7.5, 1.6, 0.9], [18, -4, 1, 0.5], [23, -9, 1.5, 0.7]] as const).entries()) pile(h, x + d, z, s, t, seed + 11 + i * 7);
  if (h.whole) { window(h, c, x + 0.9, 3.5, 0.45, 0.42, 0.56, seed, null); window(h, at(h, x + 5), x + 5.1, 1.6, -2.3, 0.4, 0.5, seed + 2, null); }
}
/** The island of the Night Bell: one broad step of grown salt, with crumbs of it in the shallows. */
export function island(h: Half, x0: number, x1: number, top: number, seed: number, edge: () => void) {
  const xc = (x0 + x1) / 2, R = rng(seed * 5 + 2), p = paints(h), c = at(h, xc); c.as(K.crystal, seed, 0.1).box(x1 - x0 - 0.1, top - 0.16, 5.2, P.saltCool, xc, (top - 0.16) / 2, -2.05, 0.05); edge(); grown(h, x0 + 0.02, x1, 0, top - 0.2, 0.96, seed, p, 0.16, 1.55);
  for (let i = 0; i < 15; i++) { const s = 0.2 + 0.55 * R() * R(), x = lerp(x0 + 0.5, x1 - 0.2, (i + R()) / 15); cube(at(h, x), s, p[i % 4], x, s * 0.2, 1.35 + R() * 1.5, i, 0.16, R() - 0.5, (R() - 0.5) * 0.6, (R() - 0.5) * 0.8); }
  pile(h, x0 + 0.9, -5.6, 1.5, 1.4, seed + 3); pile(h, x1 - 1.6, -6.4, 1.8, 2.6, seed + 6);
}
/** Over the house of the bell: the open loft where it used to hang, under a boat turned over, with its lights let down to the road. */
export function belfry(h: Half, x0: number, x1: number, top: number) {
  const xc = (x0 + x1) / 2, w = x1 - x0, c = at(h, xc), y = top + 2.3; for (const sx of [-1, 1]) for (const z of [0.2, -2.2]) c.as(K.wood, sx + z).box(0.24, 2.3, 0.24, P.cream, xc + sx * (w / 2 - 0.3), top + 1.15, z, 0.03); for (const sx of [-1, 1]) c.beam([xc + sx * (w / 2 - 0.3), top + 1.5, 0.2], [xc + sx * (w / 2 - 1.1), y, 0.2], 0.07, P.cream, 5);
  c.box(w + 0.2, 0.2, 3, P.timberDark, xc, y, -1, 0.03); c.beam([xc, y, -0.6], [xc, y - 0.75, -0.6], 0.03, P.timberDark, 4); float(h, c, xc, y - 1.05, -0.6, 0.3, P.lamp, 0); halo(h, [xc, y - 1, 0.2], 7, P.lamp, 0.35); hull(h, c, xc, y + 0.12, -1, w * 0.82, 1.9, 1.9, 3, { strakes: 7, runs: 12, ports: 2, droop: 0.5, paint: P.indigo }); chimney(h, c, xc + 1.1, y + 1.2, -1.6, 0.9, 6);
  // steps up to a wide door that stands open
  const zf = 0.52; for (let i = 0; i < 2; i++) c.as(K.brick, i).box(1.9 - i * 0.35, 0.17, 0.42 - i * 0.12, P.sand, xc, 0.085 + i * 0.17, zf + 0.2 - i * 0.05, 0.03); c.as(K.pane, 77, 1.9).quad([xc - 0.52, 0.34, zf + 0.27], [xc + 0.52, 0.34, zf + 0.27], [xc + 0.52, 2.05, zf + 0.27], [xc - 0.52, 2.05, zf + 0.27], P.warm); c.as(K.wood, 3); for (const s of [-1, 1]) c.box(0.14, 1.9, 0.2, P.cream, xc + s * 0.6, 1.2, zf + 0.2, 0.03); c.box(1.6, 0.16, 0.36, P.cream, xc, 2.16, zf + 0.16, 0.03);
  for (const s of [-1, 1]) float(h, c, xc + s * 0.95, 1.85, zf + 0.25, 0.13, P.lamp, 0.14); halo(h, [xc, 1.2, zf + 0.5], 3.4, P.lamp, 0.4);
  lights(h, c, [x0 + 0.1, top + 2, 0.2], [x0 - 5.4, 5.2, -4.2], 1.1, 0.7, P.warm, 0.06); lights(h, at(h, x1 + 2), [x1 - 0.1, top + 2, 0.2], [208.6, 8.4, -1], 1.0, 0.7, P.warm, 0.06);
}
