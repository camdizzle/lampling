/** What lies round the path of The Still Flats, section by section: salt pans, a stilt village, nets and veil trees, the great house, and the open way to the bell. */
import * as THREE from 'three';
import { rng } from '../art';
import type { Box } from '../level';
import { Carpenter, HULLS, K, P, Soup, WALLS, h1, lerp, place, tint, type P3 } from './flats-kit';
import { at, boat, chimney, door, float, halo, house, hull, lights, post, washing, window, type Half } from './flats-house';
import { cube, road } from './flats-road';

/** A heap of raked salt, with the rake's spiral still in it. */
function cone(h: Half, x: number, z: number, s: number, seed: number, seg = 14) {
  const c = at(h, x), n = 5, prof: [number, number][] = [[1.05, -0.05], [0.98, 0.06]]; for (let i = 0; i < n; i++) { const t = (i + 1) / (n + 0.6); prof.push([1.0 * (1 - t) + 0.05, 1.25 * t - 0.03], [0.93 * (1 - t) + 0.02, 1.25 * t + 0.02]); } prof.push([0, 1.3]);
  c.as(K.plain, seed).turn(prof.map(([r, y]) => [r * s, y * s]), (_x, y, _z, o) => { o.copy(P.salt).lerp(P.saltCool, 0.25 + 0.35 * h1(Math.floor((y / s) * 9) + seed)); }, x, 0, z, seg, true, 1, seed); if (seed % 3 === 0) { c.as(K.wood, seed).beam([x + 0.75 * s, 0, z + 0.4 * s], [x + 0.35 * s, 2.0 * s, z + 0.5 * s], 0.035, P.timberPale, 5); c.box(0.6 * s, 0.07, 0.07, P.timberPale, x + 0.35 * s, 2.0 * s, z + 0.5 * s, 0, 0, 0.4, 0.3); }
}
/** A veil tree: a leaning trunk, a crown of hoops, and long strings of beads. The day has only hoops and a few drops of salt; in the water it rises like a fountain. */
function veil(h: Half, x: number, z: number, s: number, seed: number, paint = P.cyan) {
  const R = rng(seed * 37 + 2), H = (4.1 + R() * 0.9) * s, lean = (R() - 0.5) * 1.2 * s, c = at(h, x), bark = h.whole ? P.plum : P.salt, top: P3 = [x + lean, H, z], line: P3[] = [[x, -0.05, z], [x + lean * 0.1, H * 0.25, z + 0.1], [x + lean * 0.65, H * 0.6, z - 0.08], top];
  c.as(K.wood, seed).pipe(line, [0.26 * s, 0.17 * s, 0.13 * s, 0.09 * s], bark, 7); for (let i = 0; i < 5; i++) { const a = i * 1.257 + R(); c.pipe([[x + Math.cos(a) * 0.62 * s, -0.04, z + Math.sin(a) * 0.5 * s], [x + Math.cos(a) * 0.24 * s, 0.22 * s, z + Math.sin(a) * 0.2 * s], [x, 0.75 * s, z]], [0.05 * s, 0.08 * s, 0.07 * s], bark, 5); }
  const N = 9; for (let i = 0; i < N; i++) {
    const a = (i / N) * 6.283 + R() * 0.4, l = (1.5 + R() * 0.9) * s, up = (0.75 + R() * 0.35) * s, limb: P3[] = []; for (let k = 0; k <= 6; k++) { const t = k / 6, d = l * Math.sin(t * 1.75) / Math.sin(1.75); limb.push([top[0] + Math.cos(a) * d, top[1] - 0.05 + up * Math.sin(t * 2.45), top[2] + Math.sin(a) * d * 0.75]); }
    c.as(K.wood, seed + i).pipe(limb, limb.map((_, k) => lerp(0.06, 0.014, k / 6) * s), bark, 5); const M = h.whole ? 9 : 4;
    for (let k = 1; k <= M; k++) { if (!h.whole && R() < 0.35) continue; const t = 0.24 + 0.76 * (k / M), q = t * 6, j = Math.min(5, Math.floor(q)), f = q - j, p = limb[j].map((v, m) => lerp(v, limb[j + 1][m], f)) as P3, len = (h.whole ? 0.9 + R() * 1.7 * (0.5 + t) : 0.2 + R() * 0.7) * s, w = 0.13 * s, n = Math.max(2, Math.round(len / 0.19 / s)), col = h.whole ? (R() < 0.24 ? P.pink : R() < 0.3 ? P.lilac : paint) : P.salt, m = 3, turn = R() * 0.8 - 0.4;
      c.as(K.beads, seed * 5 + i * 7 + k, h.whole ? 0.95 : 0.35); for (let g = 0; g < m; g++) { const y0 = p[1] - (len * g) / m, y1 = p[1] - (len * (g + 1)) / m, s0 = 0.16 * (g / m) ** 1.4, s1 = 0.16 * ((g + 1) / m) ** 1.4; c.quad([p[0] - w / 2, y0, p[2] - turn * w], [p[0] - w / 2, y1, p[2] - turn * w], [p[0] + w / 2, y1, p[2] + turn * w], [p[0] + w / 2, y0, p[2] + turn * w], col, [(n * g) / m, 0, (n * (g + 1)) / m, 0, (n * (g + 1)) / m, 1, (n * g) / m, 1], [s0, s1, s1, s0]); } }
  }
  if (h.whole) halo(h, [top[0], top[1] - 0.4 * s, z + 0.4], 5.5 * s, paint, 0.16);
}
/** A lift net: four bent arms over the water, a net that dips and rises. */
function liftNet(h: Half, x: number, z: number, s: number, seed: number, dir = 1) {
  const c = at(h, x, place(x, 0, z, 0, dir < 0 ? Math.PI : 0, 0, s)), wood = h.whole ? P.timber : P.salt, sw = 0.2, hub: P3 = [2.6, 4.4, 0]; c.as(K.wood, seed);
  for (const k of [-1, 1]) { c.beam([-0.4, -0.02, k * 0.55], [0.1, 2.2, k * 0.3], 0.07, wood); c.beam([0.6, -0.02, k * 0.5], [0.1, 2.2, k * 0.3], 0.07, wood); } c.beam([0.1, 2.1, -0.5], [0.1, 2.1, 0.5], 0.06, wood); c.pipe([[-2.2, 1.0, 0], [0.1, 2.2, 0], [1.6, 3.6, 0], hub], [0.11, 0.1, 0.07, 0.05], wood, 6); c.as(K.brick, seed).box(0.5, 0.6, 0.5, h.whole ? P.sand : P.salt, -2.1, 0.75, 0, 0.05);
  c.as(K.wood, seed, 0, sw); const tips: P3[] = []; for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const t: P3 = [hub[0] + i * 1.75, 2.35, k * 1.25]; tips.push(t); if (h.whole || i > 0 || k > 0) c.pipe([hub, [hub[0] + i * 0.8, 4.1, k * 0.55], [hub[0] + i * 1.5, 3.3, k * 1.05], t], [0.05, 0.045, 0.035, 0.03], wood, 5); }
  const G = 6, rows: P3[][] = []; for (let r = 0; r <= G; r++) rows.push(Array.from({ length: G + 1 }, (_, i) => { const u = i / G, v = r / G, bag = 16 * u * (1 - u) * v * (1 - v); return [lerp(tips[0][0], tips[1][0], u), 2.35 - 1.25 * Math.pow(bag, 0.7), lerp(tips[0][2], tips[2][2], v)] as P3; }));
  c.as(K.net, seed, h.whole ? 0.25 : 0, sw); if (h.whole) c.sheet(rows, P.cyan, 0, undefined, 4.5); else { c.sheet(rows.slice(0, 4).map(r => r.slice(2)), P.timber, 0, undefined, 4.5); }
  if (h.whole) { c.as(K.wood, 1).beam(hub, [hub[0], 3.3, 0], 0.012, P.timberDark, 3); float(h, c, hub[0], 3.2, 0, 0.17, P.lamp, 0.1); for (const t of tips) { c.as(K.lamp, 2, 1.4, sw).ball(0.075, P.pink, t[0], t[1], t[2]); } }
}
/** A leaning mooring pole with rings of paint, and its light. */
function pole(h: Half, x: number, z: number, top: number, seed: number, lamp = true) {
  const c = at(h, x), l = (h1(seed) - 0.5) * 0.16, t = h.whole ? top : top * (0.7 + 0.3 * h1(seed + 1)); c.as(K.wood, seed); const p = post(h, c, x, z, top, 0.08, l, seed); for (let i = 0; i < 3; i++) { const y = t * (0.72 + i * 0.07); c.as(K.plain, i).turn([[0.085, 0], [0.095, 0.02], [0.095, 0.14], [0.085, 0.16]], h.whole ? (i % 2 ? P.cream : P.rose) : i % 2 ? P.salt : P.indigo, x + l * y, y, z, 7); }
  if (lamp) { c.as(K.wood, 1).pipe([[p[0], p[1] - 0.15, z], [p[0] + 0.22, p[1] + 0.02, z], [p[0] + 0.42, p[1] - 0.06, z]], 0.026, P.timberDark, 4); if (h.whole) float(h, c, p[0] + 0.42, p[1] - 0.36, z, 0.13, h1(seed) > 0.5 ? P.lamp : P.cyan, 0.12); } return p;
}
/** A great ship turned over long ago. By night a whole street lives in it; the day has its ribs. */
function ark(h: Half, x: number, z: number, s: number) {
  const c = at(h, x, place(x, 0, z, 0, -0.12, 0, s), true), L = 11, W = 3, H = 6.2, y = 0.75, pt = hull(h, c, 0, y, 0, L, W, H, 12, { strakes: 9, runs: 18, ribs: 15, droop: 0.9, paint: P.indigo, lamps: false, ports: 0, kept: 0.1, back: !h.whole });
  c.as(K.wood, 5); if (h.whole) { c.as(K.plaster, 4).box(L * 1.55, y + 0.4, W * 1.5, P.plum, 0, (y + 0.4) / 2, 0); for (let i = 0; i < 13; i++) { const u = (i / 12) * 1.5 - 0.75; c.as(K.pane, i, 1.9).quad([u * L - 0.16, 0.18, W * 0.76], [u * L + 0.16, 0.18, W * 0.76], [u * L + 0.16, 0.6, W * 0.76], [u * L - 0.16, 0.6, W * 0.76], P.warm); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 15 - r * 2; i++) { const n = 15 - r * 2, u = ((i + 0.5 + 0.2 * (h1(i + r * 9) - 0.5)) / n) * (1.62 - r * 0.16) - (0.81 - r * 0.08), t = 0.16 + r * 0.19, p = pt(u, t, 1, 0.07), s1 = 0.13; if (h1(i * 3.3 + r * 7) < 0.16) continue; c.as(K.pane, i + r * 17, 1.9).quad([p[0] - s1, p[1] - s1 * 1.3, p[2]], [p[0] + s1, p[1] - s1 * 1.3, p[2]], [p[0] + s1, p[1] + s1 * 1.3, p[2] - 0.1 - r * 0.05], [p[0] - s1, p[1] + s1 * 1.3, p[2] - 0.1 - r * 0.05], P.warm); if (i % 3 === r % 3) halo(h, c.spot(p[0], p[1], p[2] + 0.4), 1.5 * s, P.lamp, 0.2); }
    for (const u of [-0.5, -0.1, 0.32, 0.55]) { const p = pt(u, 1, 1); chimney(h, c, p[0], p[1] - 0.2, 0, 0.8 + 0.5 * h1(u), u + 3, 0.3); }
  } else for (let i = 0; i < 12; i++) c.as(K.wood, i).beam([lerp(-9, 9, i / 11), -0.05, 2], [lerp(-9, 9, i / 11) + 0.2, 1.4 * h1(i) + 0.4, 2], 0.08, P.salt, 4);
}
/** Half a house each: by day a corner of it stands; by night all of it, with somebody's lights on in every room. */
function greatHouse(h: Half) {
  const x0 = 115.2, x1 = 131.6, zf = -3.3, zb = -7.4, T = 7.2, c = at(h, 122), n = 5, w = x1 - x0, wall = P.rose;
  if (h.whole) {
    for (const [a, b] of [[x0, 122.8], [122.8, x1]]) { const q = at(h, (a + b) / 2); for (let f = 0; f < 3; f++) { q.as(K.plaster, f + 2).box(b - a, 2.4, zf - zb, f === 1 ? P.sand : f ? P.violet : wall, (a + b) / 2, 1.2 + f * 2.4, (zf + zb) / 2); q.as(K.wood, f).box(b - a + 0.2, 0.2, 0.36, P.cream, (a + b) / 2, 2.4 + f * 2.4 - 0.05, zf + 0.12, 0.03); const m = Math.round((b - a) / 0.42); for (let i = 0; i <= m; i += 4) q.box(0.16, 2.2, 0.12, P.timberDark, lerp(a, b, i / m), 1.2 + f * 2.4, zf + 0.04, 0.02); } }
    for (let f = 0; f < 3; f++) for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) / n) * w, y = f * 2.4, q = at(h, x); if (f === 0 && (i === 1 || i === 3)) { door(h, q, x, 0.12, zf + 0.02, 0.9, 1.6, P.indigo, i); float(h, q, x + 0.75, 1.75, zf + 0.35, 0.15, P.lamp, 0.15); } else window(h, q, x, y + 1.3, zf + 0.02, f === 1 ? 1.15 : 0.85, 1.25, 61 + f * 7 + i, f === 2 ? P.rose : P.sea);
      if (f === 1 && i % 2 === 0) { q.as(K.wood, i).box(2.1, 0.1, 0.8, P.timberPale, x, 2.55, zf + 0.5, 0.02); for (let k = 0; k <= 7; k++) q.box(0.045, 0.6, 0.045, P.cream, x - 1 + k * 0.286, 2.9, zf + 0.86); q.box(2.1, 0.06, 0.07, P.cream, x, 3.2, zf + 0.86); washing(h, q, [x - 1, 4.55, zf + 0.7], [x + 1, 4.6, zf + 0.7], i + 3, 0.7); } }
    hull(h, c, (x0 + x1) / 2, T + 0.15, (zf + zb) / 2, w * 0.62, 2.9, 3.4, 8, { strakes: 9, runs: 18, droop: 1.0, paint: P.indigo, ports: 5 }); chimney(h, c, 118.6, 10, -5.8, 1.5, 3, 0.7); chimney(h, at(h, 128), 126.5, 10, -5.8, 1.2, 4, 0.6);
  } else {
    const q = at(h, 128); for (let i = 0; i < 40; i++) { const x = x1 - 0.21 - i * 0.41, k = i / 40, r = h1(i * 2.3), t = T * Math.min(1, Math.max(0.04, 1.25 - k * 1.7 + (r - 0.5) * 0.3)); if (r < 0.08) continue; at(h, x).as(K.wood, i).box(0.38, t, 0.1, tint(P.timberPale, r, 0.4), x, t / 2, zf, 0.015); }
    for (let i = 0; i <= 6; i++) { const x = lerp(x1, x0, i / 6), t = T * [1, 1, 1, 0.86, 0.62, 0.7, 0.3][i]; at(h, x).as(K.wood, i).box(0.3, t, 0.3, P.timber, x, t / 2, zf - 0.2, 0.03, 0, 0, i > 2 ? (h1(i) - 0.5) * 0.08 : 0); at(h, x).box(0.26, t * 0.9, 0.26, P.timber, x, t * 0.45, zb, 0.03); } for (let f = 1; f <= 3; f++) { const l = [11, 9, 6.4][f - 1]; q.as(K.wood, f).box(l, 0.26, 0.26, P.timber, x1 - l / 2, f * 2.4 - 0.1, zf + 0.06, 0.03, 0, 0, f === 1 ? 0.012 : 0); q.box(l * 0.8, 0.2, 0.2, P.timber, x1 - l * 0.4, f * 2.4 - 0.1, zb, 0.02); for (let i = 0; i < l * 1.2; i++) if (h1(i + f * 5) > 0.3) q.box(0.16, 0.12, zf - zb, P.timberPale, x1 - 0.4 - i * 0.8, f * 2.4 + 0.04, (zf + zb) / 2, 0.01); }
    for (const [i, f] of [[4, 0], [4, 1], [4, 2], [3, 0], [3, 1]]) window(h, q, x0 + ((i + 0.5) / n) * w, f * 2.4 + 1.3, zf + 0.06, 0.85, 1.25, 61 + f * 7 + i, i === 4 ? P.indigo : null);
    hull(h, c, (x0 + x1) / 2, T + 0.15, (zf + zb) / 2, w * 0.62, 2.9, 3.4, 8, { strakes: 9, runs: 18, ribs: 15, droop: 1.0, kept: 0.16 });
  }
}
/** Rows of far houses, no more than shapes and lights. */
function skyline(h: Half) {
  const R = rng(91); for (let i = 0; i < 21; i++) { const z = -28 - R() * 30, g = Math.floor(i / 3), x = -26 + g * 32 + (i % 3) * (5 + R() * 3); if (x > 78 && x < 128) continue; house(h, x, z, 1 + R() * 0.45, 200 + i, { far: true, floors: 1 + Math.floor(R() * 2.2), kept: 0.12 }); }
  for (let i = 0; i < 50; i++) { const z = -18 - R() * 46, x = -40 + R() * 290, t = 2.5 + R() * 4, c = at(h, x, undefined, true); c.as(K.wood, i).beam([x, 0, z], [x + (R() - 0.5) * 0.8, h.whole ? t : t * (0.5 + 0.5 * R()), z], 0.1, P.timber, 4); if (h.whole && i % 2) { c.as(K.lamp, i, 2).ball(0.17, i % 4 === 1 ? P.lamp : P.cyan, x, t, z, 1, true); halo(h, [x, t, z], 2, i % 4 === 1 ? P.lamp : P.cyan, 0.3); } }
  // tables of rock beyond everything, cut loose from the ground by the heat
  for (let i = 0; i < 15; i++) { const x = -90 + i * 30 + R() * 14, z = -120 - R() * 50, w = 12 + R() * 22, t = 5 + R() * 8, lift = h.whole ? 0 : 0.7 + R() * 0.8, c = at(h, x, undefined, true); c.as(K.ruin, i).turn([[w * 0.62, lift], [w * 0.56, lift + t * 0.25], [w * 0.43, lift + t * 0.5], [w * 0.40, lift + t], [w * 0.36, lift + t * 1.03], [0, lift + t * 1.05]], h.whole ? P.indigo : P.saltCool, x, 0, z, 11, true, 1.5, i); if (R() < 0.7) c.turn([[w * 0.2, lift + t], [w * 0.16, lift + t * 1.5], [0, lift + t * 1.52]], h.whole ? P.violet : P.saltCool, x + w * 0.2, 0, z, 8, true, 1.4, i); if (h.whole) for (let k = 0; k < 6; k++) { const lx = x + (R() - 0.5) * w * 1.2; c.as(K.lamp, k, 2).ball(0.3, P.lamp, lx, t * (0.3 + 0.5 * R()), z + w * 0.62, 1, true); } }
}

/** Everything that stands still, for one half. */
export function land(h: Half) {
  const R = rng(17);
  // 1. The salt pans: heaps in rows, a first house, much sky.
  house(h, 5.4, -6.4, 1.32, 3, { wall: P.rose, hull: P.indigo, turn: 0.1, floors: 1, stilts: 1.15 }); house(h, 20.4, -11.5, 1.35, 5, { wall: P.teal, hull: P.plum, turn: -0.18, floors: 1 }); house(h, -9.5, -13, 1.3, 9, { wall: P.sand, hull: P.sea, turn: 0.24, floors: 2 });
  for (const [x, z, s] of [[11.6, -3.6, 0.95], [14.2, -5.2, 1.1], [16.8, -3.4, 0.8], [-3.6, -4.2, 0.9], [27.6, -4.0, 1], [30.2, -5.6, 1.15], [25, -6.8, 1.05], [12.6, -8.6, 1.1], [32.4, -9, 1.2], [16.2, -9.2, 1.1], [35, -4.4, 0.85], [-1.2, 3.9, 0.5], [8.6, 4.4, 0.5], [21.6, 4.1, 0.55]]) cone(h, x, z, s, Math.round(x * 3 + 60));
  for (let i = 0; i < 40; i++) { const r = Math.floor(i / 10); cone(h, 2 + (i % 10) * 4.3 + r * 1.9, -15 - r * 5.5, 1.25, i + 70, 9); }
  boat(h, 0.6, -3.2, 1.15, 2, 0.35); boat(h, 24, -9.2, 1.1, 5, -0.4); pole(h, -1.4, -3.4, 4.4, 1); pole(h, 9.7, -4.4, 5.2, 2); pole(h, 18, -6.2, 4.8, 3); pole(h, 31.4, -3.2, 4.6, 4); veil(h, 28.3, -9.5, 1.15, 4, P.pink);
  { const a = pole(h, 11.8, -7, 4.6, 6, false), b = pole(h, 17.2, -7.4, 4.4, 8, false); washing(h, at(h, 14), [a[0], a[1] - 0.2, a[2]], [b[0], b[1] - 0.2, b[2]], 1, 1.1); }
  // 2. The village, each house higher than the last.
  house(h, 38, -6.6, 1.25, 11, { wall: P.teal, hull: P.plum, floors: 1, stilts: 0.8 }); house(h, 46.2, -7.6, 1.3, 13, { wall: P.sand, hull: P.sea, floors: 2, stilts: 1 }); house(h, 56.4, -8.0, 1.36, 16, { wall: P.violet, hull: P.teal, floors: 3, stilts: 1.1 }); house(h, 66, -7.6, 1.35, 19, { wall: P.rose, hull: P.indigo, floors: 3, stilts: 2.2 });
  for (const [x, z, k] of [[41.8, -14, 21], [51.4, -15.5, 22], [61.5, -16, 23], [35.4, -17, 24], [71.6, -15, 25]]) house(h, x, z, 1.45, k, { floors: 1 + (k % 3), far: true });
  washing(h, at(h, 42), [39.9, 4.5, -5.6], [44.2, 5.3, -6.2], 7, 1.15); washing(h, at(h, 51), [48.7, 5.6, -6.4], [54, 6.4, -6.8], 8, 1.15); lights(h, at(h, 61), [58.6, 6.9, -6.4], [63.8, 8, -6.2], 0.5, 0.6, P.warm, 0.07); boat(h, 42.4, -3.4, 1.2, 7, 0.2); boat(h, 57.2, -3.6, 1.1, 9, -0.3); boat(h, 61.4, -5.2, 1.2, 10, 0.5); pole(h, 48.6, -3.8, 4, 12); pole(h, 55, -3.2, 3.6, 13); pole(h, 62.8, -3.6, 5, 14);
  // 3. Past the room: nets over the pools, and veil trees standing in the water. The great ship lies behind.
  ark(h, 101, -40, 1.75); liftNet(h, 85.6, -5.4, 1.12, 1, 1); liftNet(h, 105.4, -6.2, 1.2, 2, -1); veil(h, 88, -10, 1.3, 1); veil(h, 95, -5.6, 1.12, 2, P.pink); veil(h, 104.4, -12, 1.35, 3); veil(h, 99.4, -9, 0.95, 5, P.lilac); house(h, 77, -11, 1.5, 31, { floors: 3, wall: P.plum, hull: P.sea }); house(h, 92, -15, 1.4, 34, { far: true, floors: 2 }); boat(h, 91.4, -3.8, 1.1, 14, 0.15); boat(h, 103.6, -3.7, 1.0, 15, -0.2); pole(h, 86.2, -3.2, 3.6, 21); pole(h, 97.2, -3.4, 4.6, 22);
  // 4. The great house.
  greatHouse(h); veil(h, 136.6, -6.8, 1.2, 7); house(h, 142, -8.6, 1.42, 41, { floors: 2, wall: P.teal, hull: P.plum }); house(h, 109.6, -10, 1.35, 43, { floors: 2, wall: P.sand, hull: P.sea }); boat(h, 118.4, -2.5, 1.1, 17, 0.12); boat(h, 139.6, -3.8, 1.25, 18, 0.3); pole(h, 135, -3.2, 5, 31); pole(h, 146, -4, 5.4, 32); washing(h, at(h, 134), [131.8, 6.4, -4.2], [136.2, 5.4, -4.6], 12, 1.2);
  // 5. Open water, and one road over it. Lit poles walk beside it, each taller and nearer than the last.
  { let last: P3 | null = null; for (let i = 0, x = 151.4; i < 12; i++) { const u = i / 11, z = -6.8 + 3.2 * u, p = pole(h, x, z, 2.7 + 3.4 * u, 50 + i), q: P3 = [p[0], (2.7 + 3.4 * u) * 0.94, z]; if (last) lights(h, at(h, x), last, q, 0.5 + 0.35 * u, 0.75, P.warm, 0.05 + 0.02 * u); last = q; x += 4.6 - 1.1 * u; } }
  road(h); veil(h, 160.6, -5.4, 0.9, 11); veil(h, 184.8, -6.2, 1.15, 12, P.pink);
  // cubes of salt, few at first and then everywhere
  for (let i = 0; i < 72; i++) { const x = lerp(8, 208, Math.pow(R(), 0.62)), front = R() < 0.2, z = front ? 2.6 + R() * 2.6 : -2.9 - R() * 12, s = (front ? 0.18 : 0.3) + R() * R() * (front ? 0.3 : 0.8); if (h1(i * 1.9) < 0.15 || (x > 70 && x < 84 && z < 0)) continue; cube(at(h, x), s, h.whole ? [P.violet, P.cyan, P.lilac, P.pink][i % 4] : i % 3 ? P.salt : P.saltCool, x, s * 0.32, z, i, 0.5, (R() - 0.5) * 0.9); }
  skyline(h);
}

/* ------------------------------------------------------------------ beadwort */

/** A clump of beadwort: jointed stems, fat as beads, that hold their own water. */
function clump(whole: boolean, seed: number) {
  const s = new Soup(), c = new Carpenter(s), R = rng(seed), stem = (p: P3, a: number, tilt: number, l: number, r: number, k: number) => {
    const n = Math.max(2, Math.round(l / 0.17)), pts: P3[] = [], rad: number[] = []; let [x, y, z] = p; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2), b = tilt * (1 - t * 0.7); pts.push([x, y, z]); rad.push((i % 2 ? 1 : 0.42) * r * (1 - t * 0.35)); const d = l / (n * 2); x += Math.cos(a) * Math.sin(b) * d; z += Math.sin(a) * Math.sin(b) * d; y += Math.cos(b) * d; } rad[n * 2] = 0.004;
    c.as(K.glass, k, 0.42); c.pipe(pts, rad, (_x, yy, _z, o) => { const u = Math.min(1, yy / 0.85); if (whole) o.copy(P.teal).lerp(P.pink, u * u).lerp(P.violet, 0.25 * h1(k)); else o.copy(P.saltDeep).lerp(P.salt, Math.min(1, 0.25 + u)); }, 4); return pts; };
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + R(), l = 0.55 + R() * 0.5, p = stem([(R() - 0.5) * 0.2, -0.03, (R() - 0.5) * 0.14], a, 0.25 + R() * 0.55, l, 0.05, i); for (const q of [0.55]) { if (R() < 0.4) continue; const m = p[Math.floor(p.length * q)]; stem(m, a + (R() - 0.5) * 2.6, 0.5 + R() * 0.4, l * 0.42, 0.036, i + 9); } }
  return s.build();
}
/** Beds of it along the path and in the shallows, never on the pools. */
export function beds(h: Half, mat: THREE.Material, gates: { x: number; w: number }[], thorns: Box[]) {
  const out: { m: THREE.InstancedMesh; n: number }[] = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), R = rng(h.whole ? 5 : 6), geo = [clump(h.whole, 1), clump(h.whole, 8)];
  for (let x0 = -16; x0 < 210; x0 += 46) for (const [k, g] of geo.entries()) {
    const spots: number[] = []; for (let i = 0; i < 13; i++) { const c = x0 + 46 * h1(Math.floor(i / 6) * 3.3 + x0 + k), x = c + (R() - 0.5) * 3.4, zz = h1(Math.floor(i / 6) * 1.7 + x0 + k * 5), z = (zz < 0.24 ? 2.5 + zz * 9 : -1.9 - zz * 6.5) + (R() - 0.5) * 1.1; if (gates.some(q => Math.abs(z) < 3.1 && x > q.x - 0.7 && x < q.x + q.w + 0.7) || Math.abs(z) < 1.45 || (x > 70.5 && x < 84 && z < 0 && z > -4)) continue; spots.push(x, z, (h.whole ? 1 : 0.86) * (0.7 + R() * 0.75) * (z > 0 ? 0.75 : 1.15), R() * 6.28); }
    // Bare salt round every patch of needles, so that nothing beside them looks like them.
    for (let i = spots.length - 4; i >= 0; i -= 4) if (thorns.some(t => (t.side ?? 0) === (h.whole ? 1 : 0) && spots[i] > t.x - 3 && spots[i] < t.x + t.w + 3)) spots.splice(i, 4);
    const n = spots.length / 4, m = new THREE.InstancedMesh(g, mat, n); for (let i = 0; i < n; i++) { const [x, z, s, a] = spots.slice(i * 4, i * 4 + 4); M.compose(new THREE.Vector3(x, 0, z), Q.setFromEuler(E.set((R() - 0.5) * 0.2, a, (R() - 0.5) * 0.2)), new THREE.Vector3(s, s, s)); m.setMatrixAt(i, M); } m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; out.push({ m, n });
  } return out;
}
export { WALLS, HULLS };
