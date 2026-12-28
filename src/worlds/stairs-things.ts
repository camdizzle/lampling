/** What stands on the terraces of The Sea on the Stairs: the jetty that waits for a sea, the flights that cross, the lids of the wells, a scarecrow with a good coat, the last house, and the trees that open when the water comes. */
import * as THREE from 'three';
import { noise } from '../art';
import { level } from '../level';
import { CROWNS, FLIGHTS, H, LIDS, PIPE } from '../levels/stairs';
import { BARK, BRASS, Build, CLOTH, GLASS, LEAF, PLANK, PLASTER, TILES, WALL, stuff, type Glow } from './stairs-kit';
import { pane } from './stairs-land';
import { C } from './stairs-look';

const P = C.panes, WOOD = 0x8a6ab8, INK = 0x4a3080;
/** Everything that never moves. */
export function things(k: Build, g: Glow[]) {
  const J = H.jetty, L = H.landing;
  // The jetty, on legs that have never been wet since; a ladder that ends where the water used to be, and a crane for the boat.
  k.box(0xf4d8a8, 12.5, 0.24, 2.7, 5.25, J - 0.26, -0.2, PLANK, 0.04); k.box(0xe0b070, 12.7, 0.16, 0.2, 5.25, J - 0.2, 1.16, PLANK, 0.04); k.box(0xb88a5a, 2.2, 0.26, 2.3, 3.5, J - 0.5, -0.2, PLANK);
  for (const [x, y] of [[-0.4, L], [5.2, L], [10.9, 1.8]]) { k.beam(WOOD, [x, y, -1.4], [x, J + (x > 10 ? 0.9 : -0.2), -1.4], 0.17, 0.14, 8, BARK); for (const e of [-1, 1]) if (x + e * 1.5 > -1 && x + e * 1.5 < 11.6) k.beam(WOOD, [x, J - 2, -1.4], [x + e * 1.5, J - 0.3, -1.3], 0.09, 0.09, 6, BARK); k.turn(0xc89a60, [[0.2, 0], [0.24, 0.08], [0.2, 0.16]], x, J - 0.9, -1.4, 8); } k.ball(0xc89a60, 0.2, 10.9, J + 1, -1.4);
  for (const x of [7.5, 8.2]) k.beam(0xd8b478, [x, J, 1.02], [x, 9.55, 1.02], 0.055, 0.055, 6); for (let y = 9.75; y < J; y += 0.36) k.beam(0xf0d8a0, [7.5, y, 1.02], [8.2, y, 1.02], 0.05, 0.05, 6);
  // The flights that cross: light steps on slender piers, a small sea on each, and the landing where they meet.
  for (const [n, [a, b, y]] of FLIGHTS.entries()) { k.box(0xdccaff, b - a, 0.26, 2.7, (a + b) / 2, y - 0.26, -0.15, PLASTER, 0.05); k.box(C.stone[1], b - a - 0.3, 0.3, 2.2, (a + b) / 2, y - 0.55, -0.2, WALL); for (const x of b - a > 6 ? [a + 0.5, (a + b) / 2, b - 0.5] : [a + 0.5, b - 0.5]) k.box(C.stone[n % 3], 0.5, y - 5.3, 0.6, x, 4.8, -1.1, WALL); pane(k, a + 0.15, b - 0.15, y, () => 1.2, () => -1.4, P[[1, 0, 3, 0][n]], { h: 0.14, hem: 0.34, nz: 2 }); }
  k.box(0xdccaff, 8.2, 0.2, 2.9, 66, 7, -0.15, PLASTER, 0.05); k.box(C.stone[1], 7.8, 0.34, 2.5, 66, 6.66, -0.2, WALL); for (const x of [62.7, 69.3]) k.box(C.stone[2], 0.7, 1.9, 0.9, x, 4.8, -0.9, WALL);
  // The rims of the wells.
  for (const w of [PIPE.well, PIPE.last]) { const y = w === PIPE.well ? 4.8 : 0; for (const e of [w[0] - 0.12, w[1] + 0.12]) k.box(0xdccaff, 0.24, 0.16, 3.4, e, y - 0.06, -0.3, PLASTER, 0.06); }
  scarecrow(k, 39, 2.4, -2.1); house(k, g);
  // At the top: a stove outside the door with a kettle on it, a bench.
  k.box(0x5a4a90, 0.9, 0.7, 0.8, 104.9, 9.6, -2.2, 0, 0.02); k.box(0xff9a40, 0.44, 0.26, 0.03, 104.9, 9.82, -1.78, GLASS, 1.5); k.beam(INK, [104.7, 10.3, -2.4], [104.7, 11.6, -2.4], 0.1, 0.1, 7); g.push({ x: 104.9, y: 9.95, z: -1.5, s: 1.1, c: 0xff9a40, a: 0.4, live: 0.6 });
}
/** He is very tall, for crows: with the sea in, only his hat looks out. */
function scarecrow(k: Build, x: number, y: number, z: number) {
  const top = 10.05, sh = top - 1.25; k.beam(0x9a74b0, [x, y, z], [x, sh + 0.4, z], 0.13, 0.1, 7, BARK); k.beam(0x9a74b0, [x - 2, sh - 0.05, z], [x + 2, sh + 0.1, z], 0.09, 0.09, 6, BARK); for (const e of [-0.5, 0.5]) k.beam(0x6a4a90, [x + e * 0.6, sh - 4.2, z + 0.1], [x + e, y + 0.2, z + 0.1], 0.1, 0.08, 6, BARK); for (const e of [-0.5, 0.5]) k.ball(0x4a3080, 0.24, x + e + 0.1, y + 0.18, z + 0.2, 0, 0, 0.6, 9);
  // The coat, with its tails in the wind.
  k.sway = 0; k.turn(C.coat, [[0.62, -1.6], [0.66, -0.9], [0.68, -0.2], [0.42, 0.24], [0.16, 0.36]], x, sh, z, 14, CLOTH, 0.08, 0.62); k.sway = 0.07; k.skin((u, v) => { const A = -u * Math.PI * 2, r = 0.62 + 0.62 * v + 0.12 * v * Math.sin(A * 5 + 1); return [x + Math.sin(A) * r + 0.3 * v * v, sh - 1.6 - v * (2.9 + 0.25 * Math.sin(A * 3)), z + Math.cos(A) * r * 0.62]; }, 20, 4, C.coat, CLOTH, 0.08, true); k.sway = 0;
  for (const e of [-1, 1]) { k.rope(C.coat, [[x + e * 0.45, sh + 0.1, z], [x + e * 1.1, sh + 0.12, z], [x + e * 1.75, sh, z]], t => 0.3 + 0.12 * t, 3, 9, CLOTH, 0.08); k.ball(0xffe0a0, 0.2, x + e * 1.98, sh, z + 0.05, 0, 0.1, 1, 9); } for (let i = 0; i < 3; i++) k.ball(0xffc83a, 0.075, x + 0.12, sh - 0.3 - i * 0.55, z + 0.43, BRASS, 0.15, 1, 8);
  // A scarf, a face with its eyes shut, and the hat.
  k.turn(0xffd23a, [[0.3, 0], [0.38, 0.1], [0.3, 0.22]], x, sh + 0.26, z, 12, CLOTH, 0.1); k.sway = 0.05; k.rope(0xffd23a, [[x + 0.3, sh + 0.3, z + 0.2], [x + 0.8, sh + 0.05, z + 0.3], [x + 1.25, sh + 0.18, z + 0.2]], t => 0.12 + 0.03 * t, 5, 6, CLOTH, 0.1); k.sway = 0;
  k.ball(0xffe6b0, 0.44, x, sh + 0.78, z, CLOTH, 0.12, 0.95, 14); for (const e of [-1, 1]) k.rope(0x5a3060, [[x + e * 0.17 - 0.1, sh + 0.82, z + 0.4], [x + e * 0.17, sh + 0.76, z + 0.43], [x + e * 0.17 + 0.1, sh + 0.82, z + 0.4]], 0.02, 5, 5); k.ball(0xff8a6a, 0.075, x, sh + 0.68, z + 0.43, 0, 0.1, 1, 7); k.rope(0x5a3060, [[x - 0.12, sh + 0.55, z + 0.4], [x, sh + 0.51, z + 0.42], [x + 0.12, sh + 0.55, z + 0.4]], 0.018, 5, 5);
  k.turn(0x3a5ad0, [[0.02, -0.02], [1.05, 0], [1.1, 0.05], [1.02, 0.1], [0.46, 0.14], [0.42, 0.62], [0.3, 0.7], [0.001, 0.7]], x, top, z, 20, CLOTH, 0.06); k.turn(0xffd23a, [[0.47, 0.13], [0.48, 0.28], [0.45, 0.29]], x, top, z, 20, CLOTH, 0.1);
  // Two birds that were meant to be afraid of him, asleep on his arm.
  for (const [dx, s] of [[1.25, 1], [0.86, 0.85]]) { k.ball(0xfff6e0, 0.2 * s, x + dx, sh + 0.52, z + 0.05, 0, 0.12, 0.95, 10); k.ball(0xfff6e0, 0.13 * s, x + dx - 0.12, sh + 0.7 * s + 0.02, z + 0.1, 0, 0.12, 1, 8); k.turn(0xffa030, [[0.04, 0], [0.001, 0.12]], x + dx - 0.2, sh + 0.66, z + 0.18, 5); k.beam(0xc8d0f0, [x + dx + 0.12, sh + 0.52, z + 0.05], [x + dx + 0.42, sh + 0.44, z + 0.02], 0.08, 0.02, 5); }
}
/** The last house, where the way stops, and the stove outside it. */
export const HOUSE = { x: 107, y: 9.6 };
function house(k: Build, g: Glow[]) {
  const x0 = HOUSE.x, y = HOUSE.y, w = 11, top = 14.7, Z = 1.35; k.box(0xfff0d8, w, top - y, Z + 3.6, x0 + w / 2, y, (Z - 3.6) / 2, PLASTER, 0.05); k.box(C.stone[1], w + 0.3, 0.7, Z + 3.8, x0 + w / 2, y, (Z - 3.6) / 2 + 0.02, WALL); k.quad([[x0, y, -3.6], [x0, y, Z], [x0, top, Z], [x0, top, -3.6]], 0xe8d8e8, PLASTER, 0.04);
  k.quad([[x0 - 0.5, top - 0.2, Z + 0.5], [x0 + w, top - 0.2, Z + 0.5], [x0 + w, top + 2.6, -1.4], [x0 - 0.3, top + 2.6, -1.4]], C.roof, TILES, 0.04); k.quad([[x0 - 0.5, top - 0.32, Z + 0.5], [x0 + w, top - 0.32, Z + 0.5], [x0 + w, top - 0.18, Z + 0.5], [x0 - 0.5, top - 0.18, Z + 0.5]], 0xb03a2a); k.quad([[x0, top - 0.2, -3.6], [x0, top - 0.2, Z], [x0, top + 2.45, -1.36], [x0, top + 2.45, -1.36]], 0xe8d8e8, PLASTER, 0.04); k.box(0xfff0d8, 0.9, 2.2, 0.9, x0 + 5.6, top + 1.4, -1.6, PLASTER, 0.05); k.turn(C.roof, [[0.75, 0], [0.001, 0.7]], x0 + 5.6, top + 3.6, -1.6, 4, TILES, 0.04);
  // A door for him, a round window above it, and the one with the shutter.
  const x1 = x0 + 4.2, x2 = x0 - 2.7;
  k.cut(0xd8c4ff, [[x1 + 0.9, y + 0.6], [x1 + 2.5, y + 0.6], [x1 + 2.5, y + 2.6], [x1 + 2.2, y + 3.1], [x1 + 1.7, y + 3.3], [x1 + 1.2, y + 3.1], [x1 + 0.9, y + 2.6]], Z + 0.05, 0.05, PLASTER, 0.05); k.cut(0x2ab0a8, [[x1 + 1.05, y + 0.7], [x1 + 2.35, y + 0.7], [x1 + 2.35, y + 2.55], [x1 + 2.1, y + 3], [x1 + 1.7, y + 3.15], [x1 + 1.3, y + 3], [x1 + 1.05, y + 2.55]], Z + 0.09, 0.03, 0, 0.05); for (const d of [1.37, 1.7, 2.03]) k.box(0x157a7a, 0.035, d === 1.7 ? 2.35 : 2.2, 0.02, x1 + d, y + 0.72, Z + 0.09); for (const h of [1.05, 2.3]) k.box(0xe8b860, 0.95, 0.08, 0.03, x1 + 1.55, y + h, Z + 0.1, BRASS, 0.1); k.cut(0xfff0b0, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [x1 + 1.7 + 0.2 * Math.cos(i * 0.785), y + 2.55 + 0.2 * Math.sin(i * 0.785)]), Z + 0.12, 0, GLASS, 1); k.ball(0xffc83a, 0.07, x1 + 2.15, y + 1.8, Z + 0.14, BRASS, 0.2, 1, 8); k.box(0xdccaff, 2.2, 0.62, 0.9, x1 + 1.7, y, Z + 0.3, WALL);
  k.cut(0xfff8e8, [[x2 + 3.55, y + 1.75], [x2 + 5.65, y + 1.75], [x2 + 5.65, y + 3.55], [x2 + 3.55, y + 3.55]], Z + 0.05, 0.05); k.cut(C.lamp, [[x2 + 3.7, y + 1.9], [x2 + 5.5, y + 1.9], [x2 + 5.5, y + 3.4], [x2 + 3.7, y + 3.4]], Z + 0.07, 0, GLASS, 1); k.box(0xfff8e8, 2.5, 0.14, 0.34, x2 + 4.6, y + 1.62, Z + 0.15, 0, 0.05); g.push({ x: x2 + 4.6, y: y + 2.6, z: Z + 0.6, s: 2.2, c: 0xffd070, a: 0.22 });
  for (const [dx, c] of [[3.9, 0xff7a5a], [4.5, 0xffd23a], [5.2, 0xf080b0]]) { k.ball(C.grass, 0.17, x2 + dx, y + 1.86, Z + 0.26, LEAF, 0.05, 0.8, 7); k.ball(c, 0.1, x2 + dx, y + 2, Z + 0.32, 0, 0.2, 1, 6); }
}
/** A shutter, its hinge at 0; and the hand that pushes it open, on the inside. */
export function shutter() { const k = new Build(); k.behind = true; k.box(0x2ab0a8, 0.92, 1.56, 0.07, 0.46, 0, 0, PLANK, 0.05); k.box(0x1c8a88, 0.8, 0.12, 0.12, 0.46, 0.3, 0); k.box(0x1c8a88, 0.8, 0.12, 0.12, 0.46, 1.16, 0); return k; }
export function hand() { const k = new Build(); k.rope(0xfff0d8, [[-0.5, -0.5, -0.5], [-0.2, -0.16, -0.12], [0, 0, 0]], t => 0.15 - 0.02 * t, 5, 8, CLOTH, 0.1); k.ball(0xf6c4a0, 0.13, 0.06, 0.06, 0.02, 0, 0.1, 1, 9); for (let i = 0; i < 4; i++) k.beam(0xf6c4a0, [0.1, 0.02 + i * 0.05, 0.04], [0.28, 0.02 + i * 0.065, 0.02], 0.035, 0.03, 5, 0, 0.1); return k; }
/** A kettle, its spout to the left; its lid is loose. */
export function kettle() { const k = new Build(), c = 0xf05a48; k.turn(c, [[0.3, 0], [0.4, 0.08], [0.42, 0.24], [0.32, 0.42], [0.16, 0.48]], 0, 0, 0, 16, 0, 0.1); k.rope(c, [[-0.34, 0.16, 0], [-0.52, 0.26, 0], [-0.62, 0.46, 0]], t => 0.09 - 0.035 * t, 5, 8, 0, 0.1); k.rope(INK, [[-0.26, 0.4, 0], [-0.2, 0.78, 0], [0.2, 0.78, 0], [0.26, 0.4, 0]], 0.035, 10, 6); k.turn(0xffd23a, [[0.17, 0.47], [0.12, 0.54], [0.03, 0.56], [0.05, 0.63], [0.001, 0.66]], 0, 0, 0, 10, 0, 0.1); return k; }
/** The lid of a well: boards in a ring of brass, with a rope to lift it by. The middle of its top is at 0. */
export function lid(w: number) { const k = new Build(), r = w / 2; k.box(0xf07a4a, w - 0.1, 0.3, 2.6, 0, -0.34, -0.2, PLANK, 0.05); for (const x of [-r + 0.3, r - 0.3]) k.box(0xffd890, 0.22, 0.1, 2.5, x, -0.07, -0.2, PLASTER, 0.08); k.box(0x7a3a50, w - 0.3, 0.14, 2.2, 0, -0.44, -0.2); for (const x of [-r, r]) for (const z of [0.7, -1]) k.ball(0xffe8b0, 0.17, x * 0.99, -0.2, z, 0, 0.12, 1, 9); k.rope(0xfff0c8, [[-0.35, 0, 0.5], [-0.25, 0.22, 0.6], [0.25, 0.22, 0.6], [0.35, 0, 0.5]], 0.05, 10, 6, CLOTH, 0.12); return k; }
/** The rowing boat that has hung there dry. Its waterline is at 0. */
export function boat() { const k = new Build(), n = 14; const hull = (u: number, v: number, out: number) => { const t = u * 2 - 1, wide = (0.62 + out) * Math.pow(Math.max(0, 1 - Math.abs(t) ** 2.6), 0.6), A = (v - 0.5) * Math.PI; return [t * 1.55, 0.5 + 0.22 * t * t - (0.72 + 0.1 * t * t + out) * Math.cos(A), wide * Math.sin(A)]; };
  k.skin((u, v) => hull(u, 1 - v, 0), n, 8, 0xf6f0ff, PLANK, 0.06); k.skin((u, v) => hull(u, v, -0.06), n, 8, 0xb08ad8, PLANK, 0.05); for (const e of [-1, 1]) k.rope(C.coat, Array.from({ length: 9 }, (_, i) => { const q = hull(i / 8, 0.5 + e * 0.5, 0.02); return [q[0], q[1], q[2]]; }), 0.06, 12, 6, 0, 0.08); for (const x of [-0.6, 0.45]) k.box(0xc89a60, 0.3, 0.06, 1, x, 0.24, 0, PLANK); k.lamp(-1.3, 0.72, 0, C.lamp, 0.7, INK, 1.2); return k; }

/** Trees that sleep shut, slender and pointed, and open into broad crowns that can be walked on. All of them are one mesh; `open`: how far each one is. */
export function trees() {
  // Low ones are one cushion, tall ones two, one on the other.
  const one: [number, number][] = [[0, 0.04], [0.42, 0], [0.74, 0.05], [0.95, 0.2], [1.05, 0.42], [1.08, 0.6], [1.04, 0.78], [0.97, 0.92], [0.88, 1], [0.45, 1.01], [0, 1]], two: [number, number][] = [[0, 0.03], [0.6, 0], [0.94, 0.08], [1.06, 0.24], [0.98, 0.4], [0.76, 0.47], [0.95, 0.55], [1.08, 0.74], [1, 0.92], [0.88, 1], [0, 1]], shut: [number, number][] = [[0, 0.02], [0.11, 0.05], [0.19, 0.14], [0.26, 0.28], [0.29, 0.44], [0.27, 0.6], [0.22, 0.76], [0.15, 0.94], [0.09, 1.1], [0.05, 1.22], [0, 1.32]], N = 34, a = new Build(), b = new Build(), at: number[] = [];
  CROWNS.forEach(([x0, x1, y0, y1], i) => {
    const mx = (x0 + x1) / 2, w = (x1 - x0) / 2, h = y1 - y0, tall = y1 > 12, nest = y1 === H.nest, floor = Math.max(...level.solids.filter(o => o.kind === 'ground' && o.wake === undefined && mx > o.x && mx < o.x + o.w && o.y + o.h < y0 && o.h > 1).map(o => o.y + o.h)), green = tall ? 0x1c8a78 : nest ? 0x58b04a : 0x2aa884, light = tall ? 0x9cf09a : nest ? 0xf0f888 : 0xc0ffb0, high = Math.max(h, 2.4);
    for (const [k, prof, open] of [[a, tall ? two : one, true], [b, shut, false]] as const) {
      const g = new THREE.Color(green), l = new THREE.Color(light); k.skin((u, v) => { const j = Math.round(v * (prof.length - 1)), [r, y] = prof[j], A = u * Math.PI * 2, c = Math.cos(A), s = Math.sin(A), bump = open ? 1 + (0.09 * Math.abs(Math.sin(A * 4.5 + j * 1.9 + i)) - 0.04 + 0.12 * (noise(c * 2.2 + i * 7, s * 2.2, y * 2.4) - 0.5)) * (j > 7 ? 0.2 : 1) : 1, R = r * bump; return open ? [mx + Math.sign(s) * Math.abs(s) ** 0.8 * w * R, y0 + y * h, -0.15 + Math.sign(c) * Math.abs(c) ** 0.8 * Math.min(1.4, w) * R] : [mx + s * w * R, y0 - 0.3 + y * (high + 1.6), -2.1 + c * w * R]; }, N, prof.length - 1, (_x, y, _z, out) => { const t = open ? (y - y0) / h : 0.45; out.copy(g).lerp(l, Math.max(0, t) ** 2.2); }, LEAF, 0.04, true);
      // Blossom round the rim, which is only a few buds while it sleeps.
      for (let q = 0; q < (tall ? 13 : 10); q++) { const A = q * 2.4 + i, r = 0.62 + 0.36 * noise(q * 1.7, i * 2.1), c = q % 3 ? 0xfff4c0 : 0xff8a6a; k.ball(c, open ? 0.13 + 0.07 * noise(q, i) : 0.05, open ? mx + Math.sin(A) * w * r : mx + Math.sin(A) * w * 0.2, open ? y1 + 0.03 : y0 + (0.3 + 0.06 * q) * high, open ? -0.15 + Math.cos(A) * Math.min(1.3, w) * r : -2.1 + Math.cos(A) * w * 0.2, 0, 0.16, 0.7, 6); }
      // The trunk, a little behind the way, with a bow in it.
      const bow = 0.35 * Math.sin(i * 2.3); k.rope(0x8a5a98, [[mx - bow, floor, -2.3], [mx + bow, (floor + y0) / 2, -2.45], [mx, y0 + 0.3 * h, open ? -1.1 : -2.1]], t => (tall ? 0.24 : 0.17) * (1 - 0.45 * t), 8, 7, BARK);
      for (const e of [-1, 1]) k.rope(0x8a5a98, [[mx, y0 - 0.7, -2.2], [mx + (open ? e * w * 0.35 : 0), y0 - 0.2, open ? -1.4 : -2.15], [mx + (open ? e * w * 0.62 : 0), y0 + 0.2, open ? -0.6 : -2.1]], t => 0.11 * (1 - 0.5 * t), 4, 5, BARK);
    } while (at.length < a.p.length / 3) at.push(i);
  });
  const d = new Float32Array(a.p.length); for (let i = 0; i < d.length; i++) d[i] = b.p[i] - a.p[i]; const geo = a.geometry(); geo.setAttribute('aShut', new THREE.Float32BufferAttribute(d, 3)); geo.setAttribute('aTree', new THREE.Float32BufferAttribute(at, 1)); geo.computeBoundingSphere();
  const mat = stuff(), first = mat.onBeforeCompile, open = { value: new Array(CROWNS.length).fill(0) as number[] };
  mat.onBeforeCompile = (sh, r) => { first.call(mat, sh, r); sh.uniforms.uOpen = open; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aShut; attribute float aTree; uniform float uOpen[${CROWNS.length}];`).replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat opn = uOpen[int(aTree + 0.5)]; transformed += aShut * (1.0 - opn); transformed.x += 0.05 * sin(uTime * 0.9 + position.y * 0.4 + aTree * 2.0) * smoothstep(3.0, 11.0, position.y) * (1.0 - opn);'); };
  mat.customProgramCacheKey = () => 'stairs-trees'; const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; return { mesh, open: open.value };
}
void LIDS; void TILES;
