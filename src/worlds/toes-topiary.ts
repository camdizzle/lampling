/** Whatever a patient pair of shears can make of a bush. */
import * as THREE from 'three';
import { noise } from '../art';
import { HUE, Heap, K, TAU, ball, box, clamp, lerp, limb, pen, seat, slab, smooth, turned, type P3, type Pen } from './toes-kit';

type Out = [number, number][];
const { sage, pale, deep, stone, white } = HUE;
/** A clipped cone, ball on a cone, spiral, or a pile of balls; `y` is the ground. */
export function cone(h: Heap, x: number, y: number, z: number, r: number, tall: number, o: Pen = {}, n = 16) { turned(h, x, y, z, [[r * 0.92, 0], [r, 0.05 * tall], [r * 0.97, 0.10 * tall], [r * 0.72, 0.34 * tall], [r * 0.46, 0.6 * tall], [r * 0.2, 0.85 * tall], [r * 0.07, 0.965 * tall], [0.001, tall]], o, n); }
export function spiral(h: Heap, x: number, y: number, z: number, r: number, tall: number, turns = 4, o: Pen = {}, n = 18) {
  const m = turns * 9; h.sheet(n, m, (u, v, p) => { const a = u * TAU, t = v * turns + u, f = t - Math.floor(t), bulge = Math.pow(Math.sin(Math.PI * clamp(f, 0.02, 0.98)), 0.42), k = r * (1 - 0.88 * v) * (0.50 + 0.50 * bulge); p.set(x + Math.sin(a) * k * (v > 0.999 ? 0 : 1), y + v * tall, z + Math.cos(a) * k * (v > 0.999 ? 0 : 1)); }, (u, v, _p, d) => { const t = v * turns + u, f = t - Math.floor(t); d.c.copy(o.c ?? sage); d.grain = K.leaf; d.glow = o.glow ?? 1; d.tip = 0.75 * Math.pow(1 - Math.sin(Math.PI * f), 3); }, true);
}
export function pile(h: Heap, x: number, y: number, z: number, r: number, balls: number, o: Pen = {}, n = 16) { let at = y; for (let i = 0; i < balls; i++) { const q = r * (1 - 0.27 * i); if (i) limb(h, [[x, at - 0.2, z], [x, at + q * 0.4, z]], () => 0.09 + 0.05 * r, { c: deep, ink: 0.6 }, 1, 6); at += i ? q * 0.28 : 0; ball(h, x, at + q * 0.93, z, [q, q * 0.95, q], o, n); at += q * 1.86; } }
/** A square white box an orange tree would stand in. */
export function tub(h: Heap, x: number, y: number, z: number, w: number, tall: number) {
  box(h, [x - w / 2 + 0.05, y + 0.12, z - w / 2 + 0.05], [x + w / 2 - 0.05, y + tall, z + w / 2 - 0.05], { c: white, k: K.paint, glow: 0.06, ink: p => 0.35 * (1 - smooth(p.y, y + 0.1, y + 0.5)) }, 0.03, 'bk', 9);
  for (const a of [-1, 1]) { box(h, [x + a * w / 2 - 0.09, y, z + w / 2 - 0.09], [x + a * w / 2 + 0.09, y + tall + 0.08, z + w / 2 + 0.09], { c: white, k: K.paint, glow: 0.09 }, 0.03, 'k', 9); ball(h, x + a * w / 2, y + tall + 0.16, z + w / 2, 0.10, { c: white, k: K.paint, glow: 0.12 }, 8); }
  for (const b of [0.2, 0.86]) box(h, [x - w / 2, y + tall * b, z + w / 2 - 0.06], [x + w / 2, y + tall * b + 0.09, z + w / 2 + 0.03], { c: white, k: K.paint, glow: 0.09 }, 0.02, 'k', 9);
}
/** A low hedge from x0 to x1 right behind the path. `worn` 0..1 at a place: how dark the shadows have rubbed it. */
export function hedge(h: Heap, x0: number, x1: number, y: number, worn: (x: number) => number, z = -1.02, high = 1.12, thick = 0.78) {
  const n = Math.max(2, Math.ceil((x1 - x0) / 0.5)), q = 0.10, w = (x: number, y1: number) => worn(x) * (1 - smooth(y1, high - 0.20, high - 0.04)), put = (rows: [number, number][]) => h.sheet(n, rows.length - 1, (u, v, p) => { const r = rows[Math.round(v * (rows.length - 1))], x = lerp(x0, x1, u), b = 0.035 * (noise(x * 1.7, r[0] * 2.0, 3) - 0.5); p.set(x, y + r[0] + b * 0.6, z + r[1] + b); }, (_u, _v, p, d) => { const a = w(p.x, p.y - y); d.c.copy(sage).lerp(HUE.worn, a * 0.9); d.grain = K.leaf; d.glow = 0.95; d.tip = Math.max(0.55 * (1 - smooth(p.y - y, 0, 0.22)), a * 0.45); });
  put([[0, 0], [0.12, 0.01], [high - 0.34, 0.02], [high - q - 0.05, 0.02], [high - q * 0.4, -q * 0.35], [high, -q], [high, -thick + q], [high - q, -thick]]);
  for (const [x, s] of [[x0, -1], [x1, 1]]) h.sheet(3, 3, (u, v, p) => p.set(x, y + v * (high - 0.03), z + (s > 0 ? -u : u - 1) * thick), pen({ glow: 0.9 }));
}
/** Where a reach ends: a clipped post on a white foot, with a cap. */
export function post(h: Heap, x: number, y: number, z = -1.41) {
  box(h, [x - 0.34, y, z - 0.42], [x + 0.34, y + 0.22, z + 0.44], { c: stone, k: K.stone }, 0.04, 'bk', 9);
  turned(h, x, y + 0.2, z, [[0.30, 0], [0.33, 0.05], [0.33, 1.42], [0.30, 1.50], [0.16, 1.56], [0.15, 1.64]], { c: pale }, 14); ball(h, x, y + 2.14, z, 0.36, { c: pale }, 14);
}

const line = (pts: [number, number][]) => pts as Out;
/** Swan: belly flat at y = 0, about 4.6 wide and 5.2 high, looking left. */
function swan(h: Heap) {
  const b = (p: THREE.Vector3) => { p.y = Math.max(p.y, 0.02); }; ball(h, 0.30, 1.15, 0, [2.15, 1.42, 1.5], {}, 30, b);
  // Wings laid back over it, in three clipped steps.
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) slab(h, line([[-1.0 + i * 0.35, 1.0 + i * 0.10], [0.0 + i * 0.3, 0.55 + i * 0.22], [1.5 + i * 0.25, 1.05 + i * 0.35], [2.75 + i * 0.05, 2.05 + i * 0.42], [1.7 + i * 0.2, 2.1 + i * 0.36], [0.3 + i * 0.25, 2.0 + i * 0.26], [-0.7 + i * 0.3, 1.75 + i * 0.16]]), 0.7 + i * 0.25, 1.45 + i * 0.25, s * (1.30 - i * 0.16), 0.5, { c: i % 2 ? sage : pale }, 0.16, 4);
  turned(h, 0, 0, 0, [[0.55, 0], [0.42, 0.5], [0.2, 0.95], [0.001, 1.2]], {}, 12, p => { const y = p.y; p.set(2.2 + y * 0.75, 1.6 + p.x * 0.6 + y * 0.62, p.z); });
  limb(h, [[-1.25, 1.25, 0], [-1.95, 1.9, 0], [-1.95, 2.8, 0], [-1.35, 3.6, 0], [-1.35, 4.45, 0], [-1.95, 4.85, 0], [-2.45, 4.62, 0]], v => lerp(0.66, 0.27, smooth(v, 0, 0.45)) + 0.10 * smooth(v, 0.78, 0.92), {}, 26, 14);
  turned(h, 0, 0, 0, [[0.23, 0], [0.21, 0.12], [0.12, 0.5], [0.001, 0.66]], { c: HUE.worn, ink: 0.5 }, 10, p => { const y = p.y; p.set(-2.62 - y * 0.95, 4.60 - y * 0.32 + p.x * 0.7, p.z); });
}
/** A chair with a high back, 3 wide, 5.4 high. */
function chair(h: Heap) {
  for (const [x, z] of [[-1.25, 0.95], [1.25, 0.95], [-1.25, -0.95], [1.25, -0.95]]) turned(h, x, 0, z, [[0.20, 0], [0.26, 0.10], [0.17, 0.5], [0.24, 0.9], [0.31, 1.35], [0.28, 1.6]], {}, 10);
  box(h, [-1.65, 1.5, -1.3], [1.65, 2.05, 1.35], {}, 0.16, 'k', 1.2); ball(h, 0, 2.08, 0.05, [1.45, 0.42, 1.15], { c: pale }, 22);
  slab(h, line([[1.35, 1.9], [1.42, 3.2], [1.62, 4.6], [1.25, 5.25], [0.62, 5.2], [0, 5.75], [-0.62, 5.2], [-1.25, 5.25], [-1.62, 4.6], [-1.42, 3.2], [-1.35, 1.9], [0, 1.85]]), 0, 3.5, -1.05, 0.6, {}, 0.2, 4);
  slab(h, line([[0.85, 2.5], [0.95, 3.6], [1.0, 4.4], [0.5, 4.75], [0, 4.95], [-0.5, 4.75], [-1.0, 4.4], [-0.95, 3.6], [-0.85, 2.5]]), 0, 3.5, -0.72, 0.24, { c: pale }, 0.1, 3);
  for (const s of [-1, 1]) { limb(h, [[s * 1.42, 3.15, -1.0], [s * 1.58, 3.25, -0.1], [s * 1.6, 3.1, 0.9]], () => 0.21, {}, 8, 10); ball(h, s * 1.6, 3.05, 1.05, 0.31, { c: pale }, 12); limb(h, [[s * 1.55, 3.0, 0.85], [s * 1.4, 2.4, 0.9], [s * 1.45, 1.9, 0.95]], () => 0.16, {}, 5, 8); }
}
/** A ship under three full sails, 7 long, 7 high. */
function ship(h: Heap) {
  slab(h, line([[-3.3, 1.9], [-3.1, 1.0], [-2.3, 0.05], [2.1, 0.05], [3.0, 0.9], [3.9, 2.2], [2.4, 1.72], [0, 1.45], [-2.0, 1.7], [-2.5, 2.25]]), 0, 0.95, 0, 2.3, {}, 0.34, 4);
  limb(h, [[-3.3, 1.75, 1.05], [-2.0, 1.50, 1.18], [0.2, 1.25, 1.2], [2.4, 1.52, 1.1], [3.7, 2.1, 0.5]], () => 0.12, { c: pale }, 16, 8);
  for (const [x, t] of [[-1.7, 5.6], [0.55, 6.9], [2.4, 5.2]]) { limb(h, [[x, 1.3, 0], [x, t, 0]], v => 0.13 - 0.05 * v, { c: deep, ink: 0.35 }, 2, 7); ball(h, x, t + 0.06, 0, 0.17, { c: pale }, 8); }
  const sail = (x: number, y0: number, y1: number, w0: number, w1: number) => h.sheet(8, 7, (u, v, p) => { const a = u * TAU, w = lerp(w0, w1, v) * 0.5, out = 0.62 * Math.sin(Math.PI * clamp(v * 0.96 + 0.02, 0, 1)); p.set(x + Math.sin(a) * w * (0.96) + 0.0, lerp(y0, y1, v) - 0.12 * Math.sin(a) * Math.sin(a), Math.cos(a) * 0.24 + out); }, pen({ c: pale }), true);
  sail(-1.7, 2.1, 3.6, 1.95, 1.7); sail(-1.7, 3.8, 5.0, 1.6, 1.25); sail(0.55, 1.95, 3.9, 2.35, 2.05); sail(0.55, 4.1, 5.35, 1.95, 1.55); sail(0.55, 5.5, 6.45, 1.45, 1.05); sail(2.4, 2.2, 3.6, 1.6, 1.4); sail(2.4, 3.8, 4.75, 1.3, 1.0);
  limb(h, [[3.5, 2.1, 0], [5.0, 3.0, 0]], v => 0.12 - 0.06 * v, { c: deep, ink: 0.3 }, 2, 6);
}
/** A teapot, 3 wide, 2.4 high. */
function pot(h: Heap) {
  turned(h, 0, 0, 0, [[0.55, 0], [0.62, 0.08], [0.92, 0.34], [1.10, 0.75], [1.08, 1.1], [0.86, 1.45], [0.55, 1.62], [0.50, 1.66]], {}, 22); turned(h, 0, 1.62, 0, [[0.60, 0], [0.60, 0.08], [0.42, 0.24], [0.14, 0.32], [0.10, 0.36]], { c: pale }, 18); ball(h, 0, 2.10, 0, 0.16, { c: pale }, 10);
  limb(h, [[-0.85, 0.7, 0], [-1.35, 0.85, 0], [-1.55, 1.3, 0], [-1.9, 1.62, 0]], v => lerp(0.30, 0.13, v), {}, 12, 10); limb(h, [[0.78, 1.35, 0], [1.35, 1.55, 0], [1.62, 1.05, 0], [1.35, 0.55, 0], [0.92, 0.45, 0]], () => 0.13, {}, 16, 8);
}
/** A snail, 5.6 long, 4.4 high, looking right. */
function snail(h: Heap) {
  limb(h, [[-2.7, 0.18, 0], [-1.6, 0.45, 0], [0, 0.55, 0], [1.6, 0.55, 0], [2.35, 1.0, 0], [2.6, 1.9, 0]], v => lerp(0.2, 0.62, smooth(v, 0, 0.35)) - 0.12 * smooth(v, 0.7, 1), {}, 20, 14);
  h.sheet(16, 60, (u, v, p) => { const a = v * TAU * 2.35 - 1.2, R = 1.55 * Math.pow(1 - v, 0.72) + 0.02, t = 0.86 * Math.pow(1 - v, 0.62) * 0.92 + 0.04, f = -u * TAU, r = R + Math.cos(f) * t * 0.62; p.set(-0.55 - Math.cos(a) * r, 2.45 - Math.sin(a) * r * 0.98, Math.sin(f) * t * (1.0) * 1.05 + 0.5 * v); }, (u, _v, _p, d) => { d.c.copy(sage).lerp(pale, 0.5 + 0.5 * Math.cos(u * TAU)); d.grain = K.leaf; d.glow = 1; d.tip = 0.35 * smooth(-Math.cos(u * TAU), 0.4, 1); }, true);
  for (const s of [-1, 1]) { limb(h, [[2.55, 2.2, s * 0.2], [2.75, 2.8, s * 0.3], [3.05, 3.2, s * 0.35]], () => 0.085, {}, 6, 7); ball(h, 3.1, 3.3, s * 0.36, 0.17, { c: pale }, 9); }
}
/** An open parasol stuck in the lawn, 5 wide, 5.4 high. */
function parasol(h: Heap) {
  limb(h, [[0.35, 0, 0], [0.12, 2.2, 0], [0, 4.7, 0]], () => 0.15, { c: deep, ink: 0.25 }, 6, 9);
  const R = 2.5, n = 10, top = (u: number, v: number) => { const rib = Math.abs(Math.cos(u * n * Math.PI)); return 5.05 - 1.75 * Math.pow(v, 1.75) - 0.26 * v * v * rib; }; // hem hangs between the ribs
  h.sheet(n * 5, 8, (u, v, p) => { const a = u * TAU, w = 1 - v, r = R * w * (1 - 0.05 * Math.abs(Math.cos(u * n * Math.PI)) * w); p.set(Math.sin(a) * r, top(u, w), Math.cos(a) * r); }, (u, _v, _p, d) => { d.c.copy(Math.floor(u * n) % 2 ? pale : sage); d.grain = K.leaf; d.glow = 1; d.tip = 0.35 * Math.pow(1 - Math.abs(Math.cos(u * n * Math.PI)), 6); }, true);
  h.sheet(n * 5, 2, (u, v, p) => { const a = u * TAU, r = R * v * 0.98 + 0.05; p.set(Math.sin(a) * r, top(u, v) - 0.10, Math.cos(a) * r); }, pen({ ink: 0.5 }), true);
  limb(h, [[0, 4.95, 0], [0, 5.55, 0]], v => 0.10 * (1 - v) + 0.03, { c: pale }, 2, 7);
}
/** A cat sitting bolt upright, 3.4 high, looking left. */
function cat(h: Heap) {
  turned(h, 0, 0, 0, [[1.0, 0], [1.18, 0.25], [1.15, 0.7], [0.92, 1.5], [0.68, 2.2], [0.52, 2.65], [0.48, 2.9]], {}, 22, (p, _u, v) => { p.x = p.x * 1.05 - 0.42 * v; p.z *= 0.86; });
  ball(h, -0.62, 3.42, 0, [0.78, 0.66, 0.68], {}, 20); for (const s of [-1, 1]) { turned(h, -0.55, 3.82, s * 0.36, [[0.28, 0], [0.18, 0.3], [0.001, 0.72]], {}, 9, p => { p.z += p.y * 0.12 * s; }); limb(h, [[-0.95, 1.6, s * 0.34], [-1.15, 0.7, s * 0.36], [-1.25, 0.12, s * 0.36]], () => 0.24, { c: pale }, 5, 9); }
  ball(h, -1.28, 3.25, 0, [0.30, 0.22, 0.32], { c: pale }, 10); limb(h, [[0.95, 0.25, 0.1], [1.75, 0.35, 0.3], [2.15, 1.1, 0.3], [1.75, 1.75, 0.2], [2.05, 2.35, 0.1]], v => 0.26 - 0.04 * v, {}, 18, 10);
}
/** A clock taller than a house, 7.6 high. It says noon. The hands are not clipped, they are hung on by extras. */
function clock(h: Heap) {
  box(h, [-1.45, 0, -0.9], [1.45, 0.9, 0.95], {}, 0.12, 'k', 1.5); box(h, [-1.25, 0.9, -0.8], [1.25, 1.15, 0.8], { c: pale }, 0.10, 'k', 3); box(h, [-0.95, 1.15, -0.65], [0.95, 4.2, 0.65], {}, 0.12, 'k', 1.5); box(h, [-1.2, 4.2, -0.8], [1.2, 4.45, 0.8], { c: pale }, 0.1, 'k', 3);
  slab(h, line([[1.4, 4.45], [1.4, 6.3], [1.15, 6.85], [0.6, 7.0], [0, 7.6], [-0.6, 7.0], [-1.15, 6.85], [-1.4, 6.3], [-1.4, 4.45], [0, 4.42]]), 0, 5.7, 0, 1.6, {}, 0.18, 3);
  h.sheet(32, 1, (u, v, p) => { const a = u * TAU, r = 1.04 * (1 - v) + 0.001; p.set(Math.sin(a) * r, 5.65 + Math.cos(a) * r, 0.86); }, pen({ c: white, k: K.paint, glow: 0.35 }), true); h.sheet(32, 6, (u, v, p) => { const a = u * TAU, b = v * TAU, r = 1.1 + 0.11 * Math.cos(b); p.set(Math.sin(a) * r, 5.65 + Math.cos(a) * r, 0.86 + 0.11 * Math.sin(b)); }, pen({ c: pale }), true);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r = 0.84, l = i % 3 ? 0.05 : 0.10; h.sheet(1, 1, (u, v, p) => { const x = (u - 0.5) * 0.06, y = (v - 0.5) * 2 * l; p.set(Math.sin(a) * (r + y) + Math.cos(a) * x, 5.65 + Math.cos(a) * (r + y) - Math.sin(a) * x, 0.875); }, pen({ c: HUE.cobalt, k: K.paint })); }
  // The case has a door of leaves cut away, and the dark behind it.
  slab(h, line([[0.6, 1.5], [0.6, 3.5], [0.3, 3.85], [0, 3.95], [-0.3, 3.85], [-0.6, 3.5], [-0.6, 1.5]]), 0, 2.6, 0.62, 0.1, { c: HUE.worn, ink: 1, glow: 0.2 }, 0.03, 1);
}
const MAKE = { swan, chair, ship, pot, snail, parasol, cat, clock };
export type Shape = keyof typeof MAKE;
const made = new Map<Shape, Heap>();
/** Sets a clipped shape down with its foot at (x, y, z). `m` mirrors it. */
export function clipped(h: Heap, is: Shape, x: number, y: number, z: number, s: number | P3 = 1, turn = 0, tint?: THREE.Color) { let o = made.get(is); if (!o) { o = new Heap(); MAKE[is](o); made.set(is, o); } return h.add(o, seat(x, y, z, s, turn), tint, tint); }
export const forget = () => made.clear();
