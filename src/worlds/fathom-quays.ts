/** Nana Fathom: the pieces of the harbour that are pulled along. Each is a slab of old quay, carried by barrels, with whatever was standing on it when she left. Coordinates: x from the left end of the quay, y as in the level. The shapes are the town kit's; the levels' numbers are in levels/fathom.ts. */
import { rng } from '../art';
import { F, type Quay } from '../levels/fathom';
import { level } from '../level';
import { BRICK, COBBLE, FLAME, GLAZE, METAL, PLANK, PLASTER, ROCK, SWAY, TILES, WINDOW, Kit } from './town-kit';
import { AMBER, CREAM, DARK, PEARL, chimney, flowerBox, house, lantern, roof, slope } from './town-kit-houses';
import { GLASS, barrel, cat, crate, lampString, vane, washing } from './town-kit-things';
import { C } from './fathom-look';

type P = number[];
export const FRONT = 1.2, WALL = -1.1, BACK = -3.9, TIMBER = 0x7a4650, POST = 0x5a3458, BAND = 0xffe0b4;
const shade = (h: number, k: number) => { const f = (s: number) => Math.min(255, Math.round(((h >> s) & 255) * k)); return (f(16) << 16) | (f(8) << 8) | f(0); };
/** Boards laid across, from x0 to x1, with their ends to the front, a little uneven; on a rail that shows him the edge. `z1`: how far they reach. */
export function boards(k: Kit, x0: number, x1: number, y: number, z0: number, z1: number, r: () => number, col = C.quayTop) {
  k.quad([[x0, y, z0], [x0, y, z1 - 0.3], [x1, y, z1 - 0.3], [x1, y, z0]], col, PLANK, 0, 1, [0, 0]); const n = Math.round((x1 - x0) * 3.4), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const e = z1 + (r() - 0.5) * 0.12, a = x0 + i * w + 0.015, b = a + w - 0.03, c = shade(col, 0.86 + r() * 0.22), y0 = y - 0.17; k.quad([[a, y, z1 - 0.31], [a, y, e], [b, y, e], [b, y, z1 - 0.31]], c, PLANK, 0, 1, [0, i / 3.4 + 0.02]); k.quad([[a, y0, e], [b, y0, e], [b, y, e], [a, y, e]], shade(c, 0.9)); }
}
/** Mustard iron, as tall as his knee, with a turn of rope round it. */
export function bollard(k: Kit, x: number, y: number, z: number, s = 1, col = C.roofs[1]) { k.push(x, y, z, 0, s); k.turn(col, [[0.26, 0], [0.24, 0.06], [0.17, 0.12], [0.16, 0.36], [0.27, 0.46], [0.27, 0.54], [0.16, 0.62], [0.001, 0.64]], 0, 0, 0, 12, 0, 0.06); for (const h of [0.18, 0.27]) k.rope(C.rope, Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.785) * 0.2, h + 0.01 * i, Math.cos(i * 0.785) * 0.2]), 0.05, 12, 5); k.pop(); }
/** A ring of old rope that keeps the stone from knocking: it hangs over the edge. */
function fender(k: Kit, x: number, y: number, z: number) { k.moving(SWAY, x, y + 0.75, z, Math.abs(x * 0.37) % 0.9); k.beam(C.rope, [x, y + 0.75, z], [x, y + 0.3, z], 0.03, 0.03, 4); k.rope((_i, j) => (Math.floor(j / 2) % 3 ? 0x6a3a6a : BAND), Array.from({ length: 13 }, (_, i) => [x + Math.sin(i * 0.5236) * 0.27, y + Math.cos(i * 0.5236) * 0.27, z]), 0.115, 24, 7); k.still(); }
/** The quay itself: boards on a rail, stone set back under them so that whoever swims through can be seen, struts, and the barrels that carry it all. */
export function slab(k: Kit, w: number, y: number, r: () => number, o: { fenders?: number[]; back?: number; ends?: boolean } = {}) {
  const b = o.back ?? BACK, low = F.sea; boards(k, 0, w, y, b, FRONT, r); k.box(BAND, w - 0.1, 0.14, 0.16, w / 2, y - 0.32, FRONT - 0.22, PLANK); for (let i = 0, n = Math.max(2, Math.round(w / 2.4)); i < n; i++) { const x = 0.5 + (i / (n - 1)) * (w - 1); k.box(TIMBER, 0.2, 0.2, FRONT - WALL + 0.3, x, y - 0.42, (FRONT + WALL) / 2 - 0.3, PLANK); k.beam(TIMBER, [x, y - 0.4, FRONT - 0.34], [x, low - 0.25, WALL + 0.05], 0.085, 0.085, 6, PLANK); }
  // Stone, in blocks that hang down unevenly where the quay has torn loose.
  k.box(C.quay, w - 0.3, y - low + 0.35, WALL - b, w / 2, low - 0.6, (WALL + b) / 2, BRICK, 0, 1, 'frbl'); k.box(BAND, w - 0.16, 0.16, 0.14, w / 2, y - 0.38, WALL + 0.02, PLASTER, 0, 1, 'fu');
  for (let x = 0.2; x < w - 0.5;) { const q = Math.min(w - 0.2 - x, 0.9 + r() * 1.3), h = 0.7 + r() * 1.9; k.box(shade(C.quay, 0.8 + r() * 0.3), q - 0.06, h, (WALL - b) * 0.8, x + q / 2, low - 0.6 - h, (WALL + b) / 2, BRICK, 0, 0.95); x += q; }
  for (let i = 0, n = Math.round(w / 1.5); i < n; i++) { const x = 0.7 + (i / Math.max(1, n - 1)) * (w - 1.4), c = [0xc8703c, 0xa85a48, 0xd88a3c][i % 3]; k.push(x, low - 1.5 - (i % 2) * 0.3, WALL + 0.12, 0).tilt(0, Math.PI / 2); k.turn(c, [[0.36, -0.6], [0.47, -0.2], [0.47, 0.2], [0.36, 0.6]], 0, 0, 0, 12, PLANK); for (const h of [-0.42, 0.34]) k.turn(0xe0a040, [[0.42, h], [0.44, h + 0.09]], 0, 0, 0, 12, METAL); k.pop(); }
  k.rope(C.rope, Array.from({ length: 9 }, (_, i) => [0.3 + (i / 8) * (w - 0.6), low - 1.15 - (i % 2) * 0.55, WALL + 0.62]), 0.05, 24, 4);
  for (const x of o.fenders ?? [0.24 * w, 0.76 * w]) fender(k, x, low + 0.55 + (y > 0.8 ? 0.3 : 0), FRONT + 0.06); if (o.ends !== false) for (const x of [0.5, w - 0.5]) { bollard(k, x, y, 0.72); bollard(k, x, y, b + 0.6); }
}
/** A gallery along the front of a house, or the edge of its roof: boards on brackets. */
export function gallery(k: Kit, x0: number, x1: number, y: number, r: () => number, o: { tiles?: number; z?: number; rail?: boolean; lit?: boolean } = {}) {
  const z = o.z ?? 0.72; boards(k, x0, x1, y, WALL, z, r, 0xffdcae); k.box(BAND, x1 - x0, 0.1, 0.1, (x0 + x1) / 2, y - 0.27, z - 0.12, PLANK); for (let i = 0, n = Math.max(2, Math.round((x1 - x0) / 1.9)); i < n; i++) { const x = x0 + 0.3 + (i / (n - 1)) * (x1 - x0 - 0.6); k.box(TIMBER, 0.13, 0.13, z - WALL - 0.1, x, y - 0.32, (z + WALL) / 2, PLANK); k.beam(TIMBER, [x, y - 0.3, z - 0.3], [x, y - 1.15, WALL + 0.02], 0.055, 0.055, 5, PLANK); }
  // A skirt of tiles in front of it: he walks along the edge of a roof.
  if (o.tiles !== undefined) { const n = Math.round((x1 - x0) / 0.42), w = (x1 - x0) / n; k.quad([[x0 - 0.1, y - 0.62, z + 0.42], [x1 + 0.1, y - 0.62, z + 0.42], [x1, y - 0.16, z - 0.02], [x0, y - 0.16, z - 0.02]], o.tiles, TILES); for (let i = 0; i < n; i++) k.turn(shade(o.tiles, 0.92 + (i % 2) * 0.14), [[0.001, -0.12], [0.16, -0.06], [0.2, 0.04], [0.14, 0.1]], x0 + (i + 0.5) * w, y - 0.64, z + 0.4, 7, 0, 0.04, 0.4); }
  if (o.rail) { for (let x = x0 + 0.1; x <= x1; x += 0.62) k.beam(CREAM, [x, y, WALL + 0.16], [x, y + 0.72, WALL + 0.16], 0.03); k.beam(CREAM, [x0, y + 0.72, WALL + 0.16], [x1, y + 0.72, WALL + 0.16], 0.045); }
  if (o.lit) for (const x of [x0 + 0.35, x1 - 0.35]) { k.moving(SWAY, x, y - 0.3, z - 0.1, Math.abs(x * 0.23) % 0.9); lantern(k, x, y - 0.95, z - 0.1, 0.72, FLAME, 1.7); k.still(); }
}
/** What a harbour lamp hangs on: a post behind him, and an arm that reaches out over his way. */
export function gallows(k: Kit, x: number, y: number, hook: number) { const X = x - 1.25, z = -0.95, h = hook + 0.22; k.turn(POST, [[0.24, 0], [0.24, 0.16], [0.13, 0.3]], X, y, z, 8, METAL); k.beam(POST, [X, y, z], [X, h, z], 0.1, 0.075, 7, METAL); k.rope(POST, [[X, h - 0.05, z], [X + 0.25, h + 0.36, z + 0.2], [x - 0.35, h + 0.3, -0.2], [x, hook + 0.06, 0]], 0.06, 10, 6, METAL); k.beam(POST, [X, h - 0.75, z], [X + 0.62, h + 0.22, z + 0.42], 0.04, 0.04, 5, METAL); k.ball(0xffc860, 0.12, X, h + 0.08, z, METAL, 0.1, 1, 8); for (let i = 1; i < 6; i++) k.turn(i % 2 ? C.stripe : BAND, [[0.115, y + i * 0.42], [0.11, y + (i + 1) * 0.42]], X, 0, z, 8); }
/** A net, hung up to dry between two sticks, with its corks. */
export function net(k: Kit, x0: number, x1: number, y: number, z: number, h: number, col: number) {
  const f = (u: number, v: number): P => [x0 + (x1 - x0) * u, y + h - v * h * (0.72 + 0.2 * Math.sin(u * 9 + 1)) - 0.34 * Math.sin(Math.PI * u) * (1 - v * 0.6), z + 0.16 * Math.sin(u * 13) * v]; for (const x of [x0, x1]) k.beam(TIMBER, [x, y, z], [x, y + h + 0.12, z], 0.06, 0.05, 6, PLANK);
  const nu = Math.round((x1 - x0) / 0.3), nv = 5; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = i / nu, v = j / nv, a = f(u, v), b = f(u + 1 / nu, v + 1 / nv), c = f(u + 1 / nu, v), d = f(u, v + 1 / nv); for (const [p, q] of [[a, b], [c, d]]) { const w = 0.016; k.quad([[p[0], p[1] - w, p[2]], [q[0], q[1] - w, q[2]], [q[0], q[1] + w, q[2]], [p[0], p[1] + w, p[2]]].sort(() => 0), col, 0, 0.12); k.quad([[q[0], q[1] - w, q[2]], [p[0], p[1] - w, p[2]], [p[0], p[1] + w, p[2]], [q[0], q[1] + w, q[2]]], col, 0, 0.12); } }
  for (let i = 0; i <= nu; i += 2) { const p = f(i / nu, 0); k.ball(i % 4 ? 0xffa038 : 0xf05a3a, 0.085, p[0], p[1], p[2] + 0.02, 0, 0.12, 0.8, 7); }
}
/** Baskets in a row, for lobsters who are asleep too. */
function pots(k: Kit, x: number, y: number, z: number, n: number) { for (let i = 0; i < n; i++) { const X = x + i * 0.78, c = [0xd89a50, 0xb87440, 0xe0b060][i % 3]; k.push(X, y + 0.02, z, 0.2 * (i % 2)).tilt(0, 0); k.skin((u, v) => { const a = Math.PI * u; return [Math.cos(a) * 0.33, Math.sin(a) * 0.42, (v - 0.5) * 0.7]; }, 8, 4, (i2, j) => ((i2 + j) % 2 ? c : shade(c, 0.72)), 0, 0.02); k.pop(); } }
export function coil(k: Kit, x: number, y: number, z: number, s = 1) { for (let j = 0; j < 3; j++) k.rope(j % 2 ? C.rope : shade(C.rope, 0.86), Array.from({ length: 13 }, (_, i) => [x + Math.sin(i * 0.5236) * (0.42 - j * 0.05) * s, y + (0.06 + j * 0.11) * s, z + Math.cos(i * 0.5236) * (0.42 - j * 0.05) * s]), 0.065 * s, 20, 5); }
/** Glass floats in a net, slung from a stick or left in a corner. */
function floats(k: Kit, x: number, y: number, z: number, n: number, r: () => number) { for (let i = 0; i < n; i++) { const q = 0.17 + r() * 0.12; k.ball(GLASS[Math.floor(r() * 6)], q, x + (i % 3) * 0.36 + r() * 0.1, y + q + (i > 2 ? 0.34 : 0), z + r() * 0.3, 0, 0.75, 1, 9); } }
/** Steps of iron in the stone, for whoever climbs out of the sea. */
export function rungs(k: Kit, x: number, y0: number, y1: number, z: number) { for (const s of [-0.24, 0.24]) k.beam(C.roofs[1], [x + s, y0, z], [x + s, y1, z], 0.035, 0.035, 5, 0, 0.08); for (let y = y0 + 0.2; y < y1; y += 0.34) k.beam(C.roofs[1], [x - 0.24, y, z], [x + 0.24, y, z], 0.03, 0.03, 5, 0, 0.08); }

/** The church. Its nave, its aisle and its tower with the one bell that has gone along; it is rung by nobody but the rope. */
function church(k: Kit, w: number, r: () => number) {
  const W = 0xe4eef0, T = C.roofs[0], z = WALL, X0 = 0.5, X1 = w - 0.5; k.box(W, X1 - X0, 7.9, z - BACK, (X0 + X1) / 2, 0, (z + BACK) / 2, PLASTER, 0, 1, 'frl'); k.box(0x8a7a9a, X1 - X0 + 0.14, 0.5, z - BACK + 0.1, (X0 + X1) / 2, 0, (z + BACK) / 2, BRICK, 0, 1, 'frlt');
  roof(k, (X0 + 6.4) / 2, 7.95, z, 6.4 - X0, z - BACK, 3.6, T, W, { up: 0.22 }); k.push((X0 + 6.4) / 2, 11.5, (z + BACK) / 2); k.beam(0xffc860, [0, 0, 0], [0, 1.1, 0], 0.045, 0.03, 6, METAL, 0.2); k.beam(0xffc860, [-0.3, 0.75, 0], [0.3, 0.75, 0], 0.035, 0.035, 6, METAL, 0.2); k.pop();
  // Tall windows, each of three colours, alight.
  const glass = (x: number, y: number, ww: number, h: number, cols: number[]) => { k.box(PEARL, ww + 0.3, h + 0.2, 0.14, x, y - 0.1, z + 0.07, 0, 0, 1, 'frlt'); const n = 4, m = 2; for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = x - ww / 2 + (i * ww) / m + 0.03, b = a + ww / m - 0.06, c = y + (j * h) / n + 0.03, d = c + h / n - 0.06; k.quad([[a, c, z + 0.15], [b, c, z + 0.15], [b, d, z + 0.15], [a, d, z + 0.15]], cols[(i + j) % cols.length], FLAME, 0.95); } for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI, b = ((i + 1) / 8) * Math.PI, R = ww / 2; k.quad([[x, y + h, z + 0.15], [x + Math.cos(a) * R, y + h + Math.sin(a) * R, z + 0.15], [x + Math.cos(b) * R, y + h + Math.sin(b) * R, z + 0.15], [x, y + h, z + 0.15]], cols[i % cols.length], FLAME, 0.95); const Q = R + 0.15; k.quad([[x + Math.cos(a) * R, y + h + Math.sin(a) * R, z + 0.15], [x + Math.cos(a) * Q, y + h + Math.sin(a) * Q, z + 0.12], [x + Math.cos(b) * Q, y + h + Math.sin(b) * Q, z + 0.12], [x + Math.cos(b) * R, y + h + Math.sin(b) * R, z + 0.15]], PEARL); } };
  glass(3.4, 2.7, 0.9, 1.5, [0xff7a3a, 0xffc048, 0x3a8ae0]); glass(5.3, 1.6, 0.9, 1.9, [0x3a8ae0, 0xffc048, 0xf05a7a]); glass(1.3, 5.7, 0.8, 1, [0xffc048, 0xff7a3a]); glass(3.4, 5.9, 0.8, 0.9, [0x3a8ae0, 0xffc048]); glass(5.4, 5.7, 0.8, 1, [0xf05a7a, 0xffc048]);
  k.box(0xc02a5a, 1.2, 1.9, 0.12, 1.3, 0.05, z + 0.08, PLANK, 0, 1, 'frlt'); k.box(PEARL, 1.5, 2.05, 0.06, 1.3, 0, z + 0.03, 0, 0, 1, 'frlt');
  // The tower.
  const tx = 8, tw = 2.6, tz = z + 0.1, tb = BACK + 0.4; k.box(0xf4e4cc, tw, 12.6, tz - tb, tx, 0, (tz + tb) / 2, PLASTER, 0, 1, 'frl'); for (const y of [4.6, 7.4, 10]) k.box(T, tw + 0.16, 0.2, tz - tb + 0.16, tx, y, (tz + tb) / 2, 0, 0.04); for (const s of [-1, 1]) for (let i = 0; i < 15; i++) k.box(i % 2 ? PEARL : 0xd8b8c8, i % 2 ? 0.34 : 0.24, 0.8, 0.07, tx + s * (tw / 2 - 0.13), i * 0.84, tz + 0.03, 0, 0, 1, 'frlt');
  k.box(CREAM, 1.5, 0.12, 0.1, tx, 3.9, tz + 0.05); k.push(tx, 5.9, tz + 0.06).tilt(Math.PI / 2, 0); k.turn(0xe0a040, [[0.78, 0], [0.78, 0.08], [0.66, 0.1]], 0, 0, 0, 20, METAL); k.turn(CREAM, [[0.66, 0.08], [0.001, 0.09]], 0, 0, 0, 20, 0, 0.3); k.pop(); for (const [a, l] of [[0, 0.34], [2.1, 0.48]]) k.beam(DARK, [tx, 5.9, tz + 0.18], [tx + Math.sin(a) * l, 5.9 + Math.cos(a) * l, tz + 0.18], 0.03, 0.02, 4); k.win(tx, 1.5, tz, 0.6, 1.3, AMBER, 1.4, 4); k.win(tx, 8.4, tz, 0.55, 0.9, AMBER, 1.5, 9);
  // The bell chamber: open to the front, the bell in it swings by the rope.
  k.box(0x3a2440, 1.7, 1.7, 0.05, tx, 10.7, tz + 0.02, 0, 0, 1, 'f'); k.arch(PEARL, tx - 0.95, tx + 0.95, 11.6, 12.6, tz + 0.12, 0.1, 0, 10, 0.4); for (const s of [-1, 1]) k.box(PEARL, 0.14, 1.0, 0.12, tx + s * 0.92, 10.6, tz + 0.08); 
  k.turn(C.roofs[2], [[1.75, 0], [1.35, 0.25], [0.95, 1.2], [0.5, 2.8], [0.1, 4.6], [0.001, 4.8]], tx, 12.75, -2.6, 8, TILES); vane(k, tx, 17.3, -2.6, 0.8);
  gallery(k, 0, 2.6, 2.6, r, { tiles: C.roofs[2] }); gallery(k, 1.8, 5, 5.2, r, { rail: true }); gallery(k, 0.6, 10.2, 8, r, { tiles: T, lit: true }); gallery(k, 6.6, 9.4, 10.4, r, { z: 0.6 }); gallery(k, 6.6, 9.4, 12.8, r, { z: 0.6, tiles: C.roofs[1] }); rungs(k, 0.35, F.sea - 0.6, 0.1, FRONT + 0.05);
}
/** The church bell, for itself, because it swings when the quay is jerked. Its hook is at the origin. */
export function bell(k: Kit) { k.beam(DARK, [0, 0, 0], [0, -0.2, 0], 0.04); k.turn(0xffb030, [[0.5, -1.12], [0.54, -1.06], [0.4, -0.84], [0.32, -0.45], [0.2, -0.22], [0.001, -0.18]], 0, 0, 0, 16, METAL, 0.25); k.ball(0xc87020, 0.09, 0, -1.16, 0, METAL, 0.1, 1, 8); }
export const BELL = { x: 8, y: 12.35, z: WALL + 0.35 };

/** One of the last houses: galleries where he can stand, the topmost along its roof. */
function lastHouse(k: Kit, w: number, r: () => number, o: { floors: [number, number, number][]; tile: number; wall: number; seed: number; roofs: number; sign?: number; sh: number }) {
  const top = o.floors[o.floors.length - 1]; house(k, { x: w / 2, y: 0, z: WALL, w: w - 0.5, h: o.roofs - 0.1, d: WALL - BACK - 0.2, rise: 1.9 + (o.seed % 3) * 0.5, tile: o.tile, wall: o.wall, seed: o.seed, lit: 0.85, shutters: o.sh, sign: o.sign, chimneys: 1, light: C.lamp });
  for (const f of o.floors.slice(1)) gallery(k, f[0], f[1], f[2], r, f === top ? { tiles: o.tile, lit: true } : { rail: true }); rungs(k, 0.35, F.sea - 0.6, 0.1, FRONT + 0.05);
}

type Floors = [number, number, number][];
const floorsOf = (q: Quay): Floors => level.solids.flatMap(o => (o.kind === 'tow' && o.group === level.solids[q.i].group ? [[o.x - q.x, o.x - q.x + o.w, o.y + o.h] as [number, number, number]] : []));
/** What stands on each quay, in the order of the way. */
const PUT: ((k: Kit, w: number, r: () => number, f: Floors) => void)[] = [
  // 1. Nothing at all. Only a coil, and a rail at the back with the washing of somebody who was at it when it began.
  (k, w, r) => { slab(k, w, 0, r); coil(k, 1.6, 0, -2.4, 1.1); washing(k, [2.6, 2.5, -3], [6.9, 2.5, -3], 0.34, r); for (const x of [2.6, 6.9]) k.beam(TIMBER, [x, 0, -3], [x, 2.6, -3], 0.07, 0.055, 6, PLANK); },
  // 2. The first lamp.
  (k, w, r) => { slab(k, w, 0.9, r); gallows(k, 4.8, 0.9, 4.95); net(k, 5.6, 8.1, 0.9, -2.7, 1.7, 0x2aa8a0); barrel(k, 1.3, 0.9, -2.6, 1.1, 0xe07a3c); barrel(k, 2.3, 0.9, -3, 0.95, 0x2a9a90); cat(k, 1.3, 1.92, -2.6, 0xf0a050, 0.8); pots(k, 6, 0.9, -1.6, 2); },
  // 3. On two floors: the shed of the ferryman, who has gone ahead.
  (k, w, r) => { slab(k, w, 0.4, r); k.push(5.3, 0.4, 0); k.box(C.walls[1], 3.9, 2.2, 2.4, 0, 0, -2.45, PLANK, 0, 1, 'frl'); k.box(0x5a2a44, 1.5, 1.7, 0.05, -0.9, 0, -1.22, 0, 0, 1, 'f'); k.box(C.lamp, 0.16, 1.5, 0.04, -1.45, 0.1, -1.2, FLAME, 0.8, 1, 'f'); k.win(0.95, 0.8, -1.25, 0.9, 0.95, C.lamp, 1.5, 17); k.pop(); gallery(k, 3.2, 7.4, 2.7, r, { tiles: C.roofs[0], lit: true, z: 0.8 }); boards(k, 3.2, 7.4, 2.71, -3.7, -1, r, 0xffdcae); floats(k, 4, 2.7, -2.9, 5, r); crate(k, 6.4, 2.7, -2.7, 0.9, 0.3); k.rope(DARK, [[1.6, 0.4, -3], [1.6, 3.2, -3]], 0.04); coil(k, 1.8, 0.4, -2.6); k.push(6.9, 2.7, -3); k.beam(TIMBER, [0, 0, 0], [0, 2.2, 0], 0.05); k.cut(C.stripe, [[0.02, 1.5], [0.95, 1.75], [0.02, 2.1]], 0, 0.02, 0, 0.1); k.pop(); },
  // 4. The net loft.
  (k, w, r) => { slab(k, w, 0, r); const z = WALL; k.box(0xe8704a, 7.4, 5.1, z - BACK, 5.2, 0, (z + BACK) / 2, PLANK, 0, 1, 'frl'); roof(k, 5.2, 5.15, z, 7.4, z - BACK, 2.3, C.roofs[1], 0xe8704a, { up: 0.25 }); k.box(0x3a1c38, 2.6, 2, 0.05, 3.6, 0.05, z + 0.03, 0, 0, 1, 'f'); for (const s of [-1.34, 1.34]) k.box(PEARL, 0.12, 2.05, 0.1, 3.6 + s, 0, z + 0.06); k.box(PEARL, 2.8, 0.12, 0.1, 3.6, 2.02, z + 0.06); k.box(C.lamp, 0.05, 0.05, 0.05, 3.6, 1.6, z + 0.3, FLAME, 1.6); lantern(k, 3.6, 1.05, z + 0.25, 0.9, FLAME, 1.8); net(k, 2.55, 4.6, 0.05, z + 0.1, 1.8, 0xffc060); for (const x of [6.3, 7.8]) k.win(x, 0.6, z, 0.8, 1.05, C.lamp, 1.5, 11 + x); for (const x of [3.4, 5.2, 7]) k.win(x, 3.2, z, 0.8, 1.05, C.lamp, x === 5.2 ? 0 : 1.5, 5 + x); gallery(k, 2.4, 9, 2.6, r, { rail: false }); gallery(k, 3.4, 8.4, 5.2, r, { tiles: C.roofs[1], lit: true }); chimney(k, 7.4, 6.8, -2.8, 0.8, 0xe8704a, C.roofs[0]); net(k, 0.5, 2.1, 0, -2.6, 1.6, 0xf06a5a); k.moving(SWAY, 8.2, 2.3, 0.4, 0.2); floats(k, 7.9, 1.3, 0.2, 3, r); k.beam(C.rope, [8.2, 2.3, 0.4], [8.2, 1.7, 0.4], 0.02, 0.02, 4); k.still(); rungs(k, 0.35, F.sea - 0.6, 0.1, FRONT + 0.05); },
  // 5. Barrels, baskets, a boat upside down.
  (k, w, r) => { slab(k, w, 0.4, r); k.push(4.6, 0.95, -2.6).tilt(0, 0); const f = (u: number, v: number): P => { const t = u * 2 - 1, q = Math.pow(Math.max(0, 1 - Math.abs(t) ** 2.6), 0.7) * 0.7, a = (v - 0.5) * Math.PI; return [t * 1.9, Math.cos(a) * 0.62 - 0.3, Math.sin(a) * q]; }; k.skin((u, v) => f(u, v), 12, 8, (_i, j) => (j < 1 || j > 6 ? CREAM : C.roofs[2]), PLANK); k.pop(); for (const x of [3.5, 5.7]) k.box(TIMBER, 0.2, 0.5, 1.2, x, 0.4, -2.6, PLANK); barrel(k, 1.4, 0.4, -2.7, 1, 0xf0a040); pots(k, 1, 0.4, -1.7, 1); floats(k, 6, 0.4, -2, 3, r); },
  // 6. Two lamps and a long row of nets.
  (k, w, r) => { slab(k, w, 1.2, r, { fenders: [0.18 * w, 0.5 * w, 0.82 * w] }); gallows(k, 4, 1.2, 5.25); gallows(k, 6.1, 1.2, 5.25); net(k, 1.2, 3.8, 1.2, -3, 1.8, 0xf06a5a); net(k, 4.2, 7, 1.2, -3.2, 1.9, 0xffc060); net(k, 7.4, 9.4, 1.2, -3, 1.7, 0x2aa8a0); pots(k, 7.6, 1.2, -1.9, 2); },
  // 7. The church and the last four houses.
  (k, w, r) => { slab(k, w, 0, r, { fenders: [0.3 * w, 0.7 * w] }); church(k, w, r); },
  (k, w, r, f) => { slab(k, w, 0, r); lastHouse(k, w, r, { floors: f, tile: C.roofs[1], wall: C.walls[1], seed: 23, roofs: 6.8, sign: 2, sh: C.roofs[2] }); gallows(k, 3.6, 6.8, 10.85); },
  (k, w, r, f) => { slab(k, w, 0, r); lastHouse(k, w, r, { floors: f, tile: C.roofs[2], wall: C.walls[0], seed: 8, roofs: 5.2, sign: 1, sh: C.roofs[0] }); gallows(k, 3.6, 5.2, 9.25); },
  (k, w, r, f) => { slab(k, w, 0, r); lastHouse(k, w, r, { floors: f, tile: C.roofs[0], wall: C.walls[2], seed: 15, roofs: 4, sign: 5, sh: 0x138a78 }); gallows(k, 3.6, 4, 8.05); },
  (k, w, r, f) => { slab(k, w, 0, r); lastHouse(k, w, r, { floors: f, tile: C.roofs[3], wall: C.walls[1], seed: 31, roofs: 2.2, sh: C.roofs[1] }); flowerBox(k, 3.6, 0.5, WALL + 0.05, 1.2, r); },
];
export const QUAYS: Quay[] = F.rows.flat();
/** The mesh of quay `n`, with its left end at x 0. */
export function buildQuay(n: number) { const k = new Kit(), q = QUAYS[n]; PUT[n](k, q.end - q.x, rng(700 + n * 31), floorsOf(q)); const m = k.build(true, true); m.matrixAutoUpdate = true; m.name = `quay ${n + 1}`; return m; }
void [ROCK, COBBLE, GLAZE, WINDOW, slope, lampString];
