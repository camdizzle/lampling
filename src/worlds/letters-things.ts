/** Dear Night: what people left lying about when they fell asleep over their letters. Pens as tall as masts, ink, a full letter box, baskets, a rack with a hundred holes. All of it cool: nothing here burns. */
import { rng } from '../art';
import { Build, CLOTH, METAL, PAPER, PLAIN, PLANK, mixed } from './letters-kit';
import { C } from './letters-look';
import type { Hung, line as Line } from './letters-land';

const BLUE = 0x2452a8, WOOD = 0x3a4a78, STEEL = 0x9ab8d8, INK = 0x101c4a, SHEET = [0xc8d8e4, 0xb4a8e0, 0x92d0c0];
/** A small folded letter, seen from any side: flat, with its flap. `rz`: how it lies. */
export function folded(k: Build, x: number, y: number, z: number, w: number, c: number, ry = 0, rx = 0, rz = 0) { const h = w * 0.66; k.push(x, y, z, ry, 1, rx, rz); k.box(c, w, h, 0.05, 0, -h / 2, 0, PLAIN, 0.07); const ink = 0x24345e; k.quad([[-w / 2, h / 2, 0.028], [0, -h * 0.1, 0.03], [0, -h * 0.1 + 0.03, 0.03], [-w / 2 + 0.04, h / 2, 0.028]], ink); k.quad([[w / 2 - 0.04, h / 2, 0.028], [0, -h * 0.1 + 0.03, 0.03], [0, -h * 0.1, 0.03], [w / 2, h / 2, 0.028]], ink); k.ball(0x5a40b8, w * 0.07, 0, -h * 0.1, 0.03, PLAIN, 0.2, 1, 6); k.pop(); }
/** A pen, stuck in the rock with its point: the masts of this place. Its foot is at (x, y, z). */
export function pen(k: Build, x: number, y: number, z: number, s: number, seed = 0) {
  const c = [0x3a5ac0, 0x6a4ab8, 0x1f8a94][seed % 3]; k.push(x, y, z, 0, s, 0, ((seed * 7) % 5 - 2) * 0.05); k.turn(STEEL, [[0.02, -0.3], [0.16, 0.25], [0.2, 0.7], [0.15, 1.05]], 0, 0, 0, 10, METAL, 0.04, 0.6); k.box(INK, 0.03, 0.7, 0.02, 0, 0, 0.13); k.turn(0xc8d8ec, [[0.17, 1], [0.19, 1.08], [0.19, 1.4], [0.16, 1.48]], 0, 0, 0, 10, METAL, 0.05);
  k.turn(c, [[0.15, 1.45], [0.22, 2.1], [0.23, 3], [0.17, 5], [0.1, 6.2], [0.001, 6.4]], 0, 0, 0, 10, PLAIN, 0.05); for (const h of [2.2, 2.4]) k.turn(0xc8d0f0, [[0.225, h], [0.24, h + 0.05], [0.225, h + 0.1]], 0, 0, 0, 10, PLAIN, 0.1); k.pop();
}
/** A sack of post. (x, y): the middle of its foot. */
export function sack(k: Build, x: number, y: number, z: number, s: number, r: number) { const c = r < 0.5 ? 0x4a6aa0 : 0x5a5a9c; k.push(x, y, z, (r - 0.5) * 0.8, s); k.turn(c, [[0.001, 0], [0.26, 0.02], [0.36, 0.16], [0.34, 0.4], [0.2, 0.62], [0.13, 0.7], [0.2, 0.8], [0.17, 0.82]], 0, 0, 0, 11, CLOTH, 0.04, 0.8); k.turn(0xb8c8e8, [[0.15, 0.68], [0.17, 0.7], [0.15, 0.73]], 0, 0, 0, 10, PLAIN, 0.06, 0.8); k.pop(); }
/** The letter box: round, blue, and so full that they stick out of its slot. */
export function box(k: Build, x: number, y: number, z: number, s = 1, full = 5) {
  k.push(x, y, z, 0.12, s); k.turn(INK, [[0.5, 0], [0.52, 0.12], [0.44, 0.2]], 0, 0, 0, 20, PLAIN); k.turn(BLUE, [[0.44, 0.18], [0.44, 1.62], [0.5, 1.66], [0.52, 1.76], [0.47, 1.84], [0.34, 1.98], [0.14, 2.06], [0.001, 2.08]], 0, 0, 0, 20, PLAIN, 0.07); k.turn(0x8ab0e8, [[0.455, 1.0], [0.465, 1.03], [0.455, 1.06]], 0, 0, 0, 20, PLAIN, 0.08); k.ball(0x8ab0e8, 0.08, 0, 2.12, 0, PLAIN, 0.1);
  k.box(INK, 0.6, 0.13, 0.12, 0, 1.36, 0.39); k.box(0x8ab0e8, 0.68, 0.045, 0.16, 0, 1.5, 0.4, PLAIN, 0.08); k.box(0xd8e4f0, 0.32, 0.34, 0.03, 0, 0.5, 0.43, PAPER, 0.05); const r = rng(7); for (let i = 0; i < full; i++) folded(k, -0.22 + i * 0.11, 1.42 + (i % 2) * 0.03, 0.52 + r() * 0.12, 0.42, SHEET[i % 3], 0, -1.35 + r() * 0.3, (r() - 0.5) * 0.7); for (let i = 0; i < full; i++) folded(k, -0.75 + r() * 1.5, 0.04 + 0.02 * i, 0.5 + r() * 0.35, 0.44, SHEET[(i + 1) % 3], r() * 0.8, -1.5, r() * 2); k.pop();
}
/** A basket, heaped with letters nobody has carried away. */
export function basket(k: Build, x: number, y: number, z: number, s = 1, seed = 3) {
  const r = rng(seed); k.push(x, y, z, 0, s); k.turn(0x4a5a94, [[0.62, 0], [0.7, 0.1], [0.82, 0.55], [0.86, 0.62], [0.9, 0.66], [0.86, 0.72], [0.78, 0.66]], 0, 0, 0, 20, PLANK, 0.03); for (let j = 0; j < 4; j++) k.turn(0x7088c0, [[0.655 + j * 0.05, 0.08 + j * 0.14], [0.70 + j * 0.05, 0.12 + j * 0.14], [0.68 + j * 0.05, 0.17 + j * 0.14]], 0, 0, 0, 20, PLAIN, 0.03); for (const e of [-1, 1]) k.rope(0x7088c0, [[e * 0.84, 0.66, 0.2], [e * 1.06, 0.86, 0], [e * 0.84, 0.66, -0.2]], 0.045, 8, 5);
  for (let i = 0; i < 19; i++) { const a = r() * 6.28, q = r() ** 0.6 * 0.62, h = 0.62 + (1 - q) * 0.42 * (i / 19) + r() * 0.05; folded(k, Math.sin(a) * q, h, Math.cos(a) * q * 0.8, 0.5, SHEET[i % 3], (r() - 0.5) * 1.4, -0.9 - r() * 0.7, (r() - 0.5) * 1.6); } k.pop();
}
/** A desk to stand at: somebody's letter lies open on it, with the ink beside it. What the level says to him is written here. */
export function desk(k: Build, x: number, y: number, z: number, s = 1) {
  k.push(x, y, z, 0.16, s); k.box(WOOD, 0.24, 1.05, 0.24, 0, 0, 0, PLANK, 0.02); k.box(mixed(WOOD, 0x6a80b8, 0.4), 0.8, 0.12, 0.6, 0, 0, 0, PLANK, 0.02); k.push(0, 1.05, 0, 0, 1, 0.62); k.box(mixed(WOOD, 0x6a80b8, 0.5), 1.34, 0.1, 0.92, 0, 0, 0, PLANK, 0.02); k.box(0x7088c0, 1.38, 0.1, 0.06, 0, 0.08, 0.46, PLAIN, 0.03); k.quad([[-0.42, 0.115, 0.38], [0.36, 0.115, 0.42], [0.4, 0.12, -0.36], [-0.38, 0.12, -0.4]], 0xd0e0ec, PAPER, 0.16); k.pop(); ink(k, 0.5, 1.28, -0.14, 0.34); k.pop();
}
export function ink(k: Build, x: number, y: number, z: number, s = 1) { k.push(x, y, z, 0, s); k.turn(0x3a56b0, [[0.001, 0], [0.42, 0.01], [0.5, 0.1], [0.5, 0.36], [0.4, 0.52], [0.2, 0.6], [0.2, 0.74], [0.27, 0.78], [0.25, 0.84], [0.17, 0.84]], 0, 0, 0, 14, METAL, 0.1); k.turn(INK, [[0.18, 0.78], [0.001, 0.78]], 0, 0, 0, 12); k.box(0xc8d8e8, 0.44, 0.24, 0.02, 0, 0.14, 0.49, PLAIN, 0.06); k.pop(); }
/** A feather to write with, standing in its ink. */
export function quill(k: Build, x: number, y: number, z: number, s = 1, lean = 0.3) {
  ink(k, x, y, z, s * 0.9); k.push(x, y + 0.55 * s, z, 0.2, s, 0, -lean); const w = (v: number) => 0.42 * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.13)) ** 0.7 * (v < 0.03 ? 0.2 : 1), mid = (v: number) => 0.5 * v * v; for (const e of [-1, 1]) k.skin((u, v) => { const V = v, q = e > 0 ? u : 1 - u; return [mid(V) + e * q * w(V) * (e > 0 ? 1 : 0.75), 0.9 + V * 2.9 - q * 0.32, 0.12 * q * (1 - q) * 4 * 0.5 - q * 0.1]; }, 4, 16, (_x, yy, _z, o) => { o.set(Math.sin(yy * 21) > 0.86 ? 0x6a78c8 : 0xc4d4f0); }, CLOTH, 0.1); k.rope(0xe8f0ff, [[0, 0, 0.03], [0, 0.9, 0.04], [mid(0.5), 2.35, 0.04], [mid(1), 3.85, 0.02]], t => 0.05 * (1 - t * 0.8), 12, 5, PLAIN, 0.1); k.pop();
}
/** A bench. */
export function bench(k: Build, x: number, y: number, z: number, w = 2) { k.box(mixed(WOOD, 0x6a80b8, 0.4), w, 0.1, 0.5, x, y + 0.5, z, PLANK, 0.03); k.box(mixed(WOOD, 0x6a80b8, 0.3), w, 0.34, 0.07, x, y + 0.78, z - 0.26, PLANK, 0.03); for (const e of [-1, 1]) { k.box(INK, 0.09, 0.52, 0.42, x + e * (w / 2 - 0.2), y, z, METAL); k.box(INK, 0.08, 0.7, 0.07, x + e * (w / 2 - 0.2), y + 0.5, z - 0.3, METAL); } }
/** A rack with a hole for everybody, and letters in most of them. (x, y): the lower left corner of its front. */
export function rack(k: Build, x: number, y: number, z: number, nx: number, ny: number, s: number, seed = 1, legs = 0) {
  const r = rng(seed * 13), w = nx * s, h = ny * s * 0.8, c = mixed(WOOD, 0x5a70a8, 0.35); k.quad([[x, y, z - 0.4 * s], [x + w, y, z - 0.4 * s], [x + w, y + h, z - 0.4 * s], [x, y + h, z - 0.4 * s]], 0x101a3c, PLANK); for (let i = 0; i <= nx; i++) k.box(c, 0.07 * s, h, 0.5 * s, x + i * s, y, z - 0.18 * s, PLANK, 0.02); for (let j = 0; j <= ny; j++) k.box(c, w + 0.1 * s, 0.07 * s, 0.52 * s, x + w / 2, y + j * s * 0.8 - 0.03 * s, z - 0.17 * s, PLANK, 0.03); k.box(mixed(c, C.rockLight, 0.3), w + 0.4 * s, 0.13 * s, 0.7 * s, x + w / 2, y + h, z - 0.15 * s, PLANK, 0.03);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const n = Math.floor(r() * 4.6); for (let q = 0; q < n; q++) folded(k, x + (i + 0.5) * s + (r() - 0.5) * 0.12 * s, y + j * s * 0.8 + (0.12 + q * 0.11) * s, z + (0.02 + r() * 0.12) * s, 0.72 * s, SHEET[Math.floor(r() * 3)], (r() - 0.5) * 0.2, -1.42, (r() - 0.5) * 0.1); } if (legs) for (const e of [0.12, 0.88]) k.box(INK, 0.12, legs, 0.12, x + w * e, y - legs, z - 0.2 * s);
}
/** A bird folded from a letter, on a stick: it shows the wind. */
export function vane(k: Build, x: number, y: number, z: number, s = 1, ry = 0.3) { k.beam(INK, [x, y, z], [x, y + 2.2 * s, z], 0.045 * s, 0.03 * s, 6, METAL); k.push(x, y + 2.3 * s, z, ry, s); const p = 0xc4d4ec; k.quad([[-0.8, 0.1, 0], [0.9, 0, 0], [-0.5, 0.5, 0.42], [-0.5, 0.5, 0.42]], p, PLAIN, 0.14); k.quad([[-0.8, 0.1, 0], [-0.5, 0.5, -0.42], [0.9, 0, 0], [0.9, 0, 0]], mixed(p, 0x8a90d8, 0.4), PLAIN, 0.08); k.quad([[-0.8, 0.1, 0], [-0.55, -0.32, 0], [0.9, 0, 0], [0.9, 0, 0]], mixed(p, 0x8a90d8, 0.5), PLAIN, 0.1); k.pop(); }
/** Scales for letters: too heavy, all of them. */
export function scales(k: Build, x: number, y: number, z: number, s = 1) { k.push(x, y, z, 0, s); k.box(BLUE, 1.0, 0.16, 0.7, 0, 0, 0, PLAIN, 0.05); k.turn(BLUE, [[0.36, 0.14], [0.2, 0.5], [0.16, 1.0], [0.3, 1.1]], 0, 0, 0, 12, PLAIN, 0.05); k.turn(0xd4e0f0, [[0.001, 0.62], [0.26, 0.62], [0.26, 0.6]], 0, 0, 0.1, 12, PLAIN); k.ball(0xd8e4f4, 0.27, 0, 0.72, 0.1, PLAIN, 0.12, 1, 14); k.beam(INK, [0, 0.72, 0.38], [0.14, 0.86, 0.36], 0.02); k.turn(STEEL, [[0.05, 1.08], [0.6, 1.14], [0.64, 1.2], [0.58, 1.2]], 0, 0, 0, 16, METAL, 0.05); for (let i = 0; i < 6; i++) folded(k, (i % 2) * 0.06 - 0.03, 1.24 + i * 0.07, 0, 0.7, SHEET[i % 3], i * 0.4, -1.5, i * 0.3); k.pop(); }

/** Each stop has things of its own. */
export function furnish(k: Build, hung: Hung[], line: typeof Line) {
  // The pier: a hundred letters in a basket, the ink still open. Where the first letter lies, boards run out over the water.
  k.box(mixed(WOOD, 0x6a80b8, 0.35), 5.2, 0.16, 2.6, 9.55, 0.86, 0.1, PLANK, 0.02); for (const x of [7.4, 9.4, 11.6]) k.box(WOOD, 0.2, 1, 0.2, x, 0.2, 1.36, PLANK); rack(k, -8.6, 1.5, -3.2, 7, 4, 0.86, 3, 0.5); basket(k, 0.2, 1, -2.0, 1.15); basket(k, -2.2, 1, -2.7, 0.9, 5); quill(k, 3.6, 1, -2.5, 1.15); desk(k, 7.9, 1, -1.35, 1); box(k, -10.6, 1, -1.9, 1.2); sack(k, 5.3, 1, -2.7, 1.5, 0.2); sack(k, 6.2, 1, -3.1, 1.2, 0.8); vane(k, 10.9, 1, -2.4, 1.1);
  line(k, hung, [-3, 7.4, -3.6], [10.9, 3.3, -2.5], 7, 0.7, 0.36, 2); k.beam(WOOD, [-3, 1, -3.6], [-3, 7.5, -3.6], 0.1, 0.07, 7, PLANK);
  // The first look back.
  box(k, 39.9, 3.6, -1.8, 1.15); desk(k, 43.2, 3.6, -1.5, 1); bench(k, 46.4, 3.6, -1.9); pen(k, 47.9, 3.6, -3, 1, 1); line(k, hung, [47.7, 9.4, -3], [66, 9.2, -2.6], 9, 1.3, 0.36, 4);
  pen(k, 66, 5.2, -2.6, 0.72, 2); sack(k, 65.2, 5.2, -1.6, 1.3, 0.3); line(k, hung, [66, 9.4, -2.6], [84.6, 11.8, -3.4], 9, 1.5, 0.36, 5);
  // The shelf, and under it somebody's own post office.
  pen(k, 84.6, 6.8, -3.4, 0.85, 0); scales(k, 88.4, 6.8, -1.9, 1.05); box(k, 82.3, 6.8, -2.2, 1); rack(k, 83.1, 2.32, -2.3, 6, 4, 0.92, 8); basket(k, 87.9, 2.3, -1.2, 0.6, 9);
  // The isle: things to stay dry with.
  vane(k, 105.1, 8, -2, 1.2, -0.3); basket(k, 104, 8, -2.2, 0.75, 12); for (let i = 0; i < 3; i++) { k.push(102.8 + i * 0.22, 8, -2.6, 0, 1, 0, 0.1 - i * 0.13); k.turn([0x5a6ac8, 0x7a5ac0, 0x2a8a98][i], [[0.02, 0], [0.09, 0.5], [0.12, 1.1], [0.05, 1.5], [0.02, 1.9]], 0, 0, 0, 8, CLOTH, 0.05); k.pop(); } k.turn(BLUE, [[0.42, 0], [0.42, 0.8], [0.46, 0.84], [0.4, 0.84], [0.38, 0.3]], 103.02, 8, -2.6, 14, PLAIN, 0.05);
  // The foot of the needle.
  box(k, 119.95 + 0.4, 8.6, -2, 1.1); quill(k, 124.4, 8.6, -2.6, 1.3, -0.2); bench(k, 122.6, 8.6, -2.2, 1.8); sack(k, 126, 8.6, -2, 1.4, 0.6);
  rack(k, 135, 18.9, -3.4, 3, 3, 0.8, 21, 0.5); box(k, 145.6, 22.6, -1.9, 1.1); desk(k, 151.4, 22.6, -1.9, 1); basket(k, 148.4, 22.6, -2.1, 0.95, 14); pen(k, 150, 22.6, -3.4, 0.9, 4);
  // The top: the last letter box is empty.
  vane(k, 175.4, 36.4, -2.4, 1.3, 0.2); sack(k, 178.4, 36.4, -2, 1.5, 0.1); box(k, 186, 36.8, -2.1, 1.25, 0); desk(k, 188.2, 36.8, -1.7, 1); bench(k, 194.4, 36.8, -2.6, 2.2); quill(k, 196, 36.8, -3, 1.2);
}
