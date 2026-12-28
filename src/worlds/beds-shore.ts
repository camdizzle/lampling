/** What stands along the river of beds besides reeds: linen on the line, a bath, folded towels, a night light, the bed by the bell, music stands in the water. */
import { rng } from '../art';
import { BRASS, CLOTH, GLASS, PLANK, type Build, type Glow, mixed } from './ferry-kit';
import { BED, bedLamp, dreamer, KNIT, mattress, posts, QUILT, second, TICK } from './beds-kit';
import { slipper, star, tick } from './beds-land';
import { C } from './beds-look';

const DARK = 0x6a4a48;
/** Whatever was made since `from` corners moves in the wind, by how much says `f` at its height. */
function wind(k: Build, from: number, f: (y: number) => number) { for (let i = from; i < k.p.length / 3; i++) k.e[i * 2 + 1] = f(k.p[i * 3 + 1]); }
/** Sheets, slips and socks on a line between two poles that stand in the water. */
export function washing(k: Build, seed: number, x0: number, x1: number, z: number, top: number) {
  const r = rng(seed), w = x1 - x0, sag = (x: number) => { const t = (x - x0) / w; return top - 0.5 * Math.sin(t * Math.PI) - 0.02; }; for (const x of [x0, x1]) { k.beam(DARK, [x, -7, z], [x + (x > x0 ? 0.12 : -0.12), top + 0.25, z], 0.09, 0.07, 6, 12); k.beam(DARK, [x, top - 0.02, z - 0.5], [x, top - 0.02, z + 0.5], 0.05, 0.05, 5, 12); }
  k.rope(0xf0e0b8, Array.from({ length: 9 }, (_, i) => { const x = x0 + (i / 8) * w; return [x, sag(x), z]; }), 0.025, 20, 4, 0, 0.1);
  let x = x0 + 0.5, n = Math.floor(r() * 4); while (x < x1 - 1.4) {
    const big = n++ % 3 !== 1, W = Math.min(big ? 2.3 + r() * 1.1 : 0.9, x1 - 0.4 - x), H = big ? 1.9 + r() * 0.35 : 0.85, col = [C.linen, 0xffd8d0, C.linen, 0xd0f0ff, 0xfff0c0][n % 5], from = k.p.length / 3, X = x;
    if (big) { k.order = second(n); const col2 = n % 4 === 0 ? C.quilts[n % 6] : col, kind = n % 4 === 0 ? QUILT : n % 4 === 2 ? TICK : 0, tint = kind === TICK ? C.quilts[(n + 2) % 6] : col2; k.skin((u, v) => { const px = X + (1 - u) * W, y = sag(px) + 0.03 - v * H; return [px, y, z + 0.03 + (0.1 * Math.sin(px * 3.1 + seed) + 0.05 * Math.sin(px * 7.7)) * v]; }, 12, 5, tint, kind, 0.3); k.order = 0; }
    else for (const s of [0.2, 0.62]) { const q = C.quilts[(n + (s > 0.4 ? 1 : 0)) % 6]; k.rope(q, [[X + s, sag(X + s) + 0.02, z], [X + s, sag(X + s) - 0.55, z], [X + s + 0.28, sag(X + s) - 0.72, z + 0.02]], 0.095, 7, 6, KNIT, 0.1); }
    for (const s of [0.08, 0.5, 0.92]) k.box(0xe8b070, 0.05, 0.16, 0.08, X + s * W, sag(X + s * W) - 0.05, z); wind(k, from, y => Math.max(0, top - y) * 0.05); x += W + 0.25 + r() * 0.3;
  }
}
/** A bath on lion's feet, a towel over its rim, a small boat in it. */
export function bath(k: Build, x: number, y: number, z: number) {
  const white = 0xf4f8f0; k.push(x, y, z, 0.12); k.skin((u, v) => { const a = u * Math.PI * 2, p = [[0.5, 0.32], [0.86, 0.4], [1.0, 0.72], [1.04, 1.16], [1.12, 1.24], [1.06, 1.28], [0.98, 1.2]], j = Math.min(5, Math.floor(v * 6 + 1e-6)), t = v * 6 - j, R = p[j][0] + (p[j + 1][0] - p[j][0]) * t, h = p[j][1] + (p[j + 1][1] - p[j][1]) * t, slope = v > 0.4 ? 0.22 * Math.max(0, -Math.sin(a)) ** 2 : 0; return [Math.sin(a) * R * 1.75, h + slope, Math.cos(a) * R * 0.85]; }, 28, 6, white, 0, 0.1, true);
  k.turn(0x60d8c0, [[1.0, 0], [0.001, 0.02]], 0, 1.1, 0, 22, GLASS, 0.25, 0.5); const foam = rng(4); for (let i = 0; i < 26; i++) k.ball(0xf4fffa, 0.12 + foam() * 0.17, -1.35 + foam() * 1.9, 1.17 + foam() * 0.16, -0.42 + foam() * 0.95, 0, 0.16, 0.85, 7);
  for (const s of [-1, 1]) for (const f of [-1, 1]) { k.rope(C.brass, [[s * 1.05, 0.42, f * 0.5], [s * 1.28, 0.3, f * 0.62], [s * 1.2, 0.1, f * 0.66], [s * 1.34, 0.05, f * 0.7]], t => 0.12 - 0.04 * t, 8, 6, BRASS, 0.12); k.ball(C.brass, 0.1, s * 1.34, 0.08, f * 0.7, BRASS, 0.12, 0.8, 7); }
  k.rope(C.brass, [[1.62, 0.0, -0.3], [1.68, 1.5, -0.3], [1.6, 1.95, -0.25], [1.3, 1.95, -0.15], [1.22, 1.72, -0.12]], 0.055, 18, 6, BRASS, 0.16); for (const s of [-1, 1]) k.ball(C.brass, 0.09, 1.65, 1.5, -0.3 + s * 0.17, BRASS, 0.2, 1, 7);
  // The towel.
  k.skin((u, v) => { const X = -0.95 + u * 0.95, q = v * 1.35, out = 0.96 + 0.05 * Math.sin(X * 9) * v; return q < 0.2 ? [X, 1.31, 0.72 + q * 1.1] : [X, 1.31 - (q - 0.2), out + 0.02 * Math.sin(X * 14 + q * 3)]; }, 12, 7, (_x, h, _z, o) => { const d = h - y; o.set((d > 0.32 && d < 0.4) || (d > 0.46 && d < 0.5) ? 0xfff6e4 : 0xff7a90); }, KNIT, 0.12);
  k.cut(0xe84a3a, [[0.35, 1.36], [0.48, 1.2], [0.92, 1.2], [1.05, 1.36]], 0.3, 0.16, 0, 0.16); k.beam(0xc89060, [0.68, 1.3, 0.22], [0.68, 1.95, 0.22], 0.02, 0.02, 4); k.cut(0xfff6e0, [[0.71, 1.42], [1.02, 1.42], [0.71, 1.92]], 0.22, 0.02, 0, 0.3); k.pop();
}
/** Towels, folded and laid on each other: he can walk on them. */
export function towels(k: Build, x0: number, x1: number, y: number, top: number, cols: number[]) {
  const h = (top - y) / cols.length; cols.forEach((c, i) => { const a = x0 - 0.05 + (i % 2) * 0.1, b = x1 + 0.03 - (i % 2) * 0.06, y0 = y + i * h, y1 = y0 + h, band = mixed(c, 0xffffff, 0.72), col = (x: number, _y: number, _z: number, o: { set(c: number): unknown }) => o.set((x > a + 0.5 && x < a + 0.62) || (x > a + 0.72 && x < a + 0.98) || (x < b - 0.5 && x > b - 0.62) || (x < b - 0.72 && x > b - 0.98) ? band : c);
    for (const half of [0, 1]) { const q0 = y0 + (half * h) / 2 + 0.01, q1 = q0 + h / 2 - 0.012; k.skin((u, v) => { const t = (v - 0.5) * Math.PI, x = a + u * (b - a); return [x, (q0 + q1) / 2 + ((q1 - q0) / 2) * Math.sin(t) - (half && u > 0.02 && u < 0.98 ? 0.012 * Math.sin(x * 2.7 + i) : 0), 1.12 + 0.11 * Math.cos(t) + 0.03 * Math.sin(x * 1.7 + i + half)]; }, 26, 6, col, KNIT, 0.1); for (const [X, s] of [[a, -1], [b, 1]] as const) k.quad(s > 0 ? [[X, q0, 1.14], [X, q0, -2.2], [X, q1, -2.2], [X, q1, 1.14]] : [[X, q0, -2.2], [X, q0, 1.14], [X, q1, 1.14], [X, q1, -2.2]], c, KNIT, 0.08); }
    k.skin((u, v) => [a + u * (b - a), y1 - 0.005, 1.14 - v * 3.3], 26, 2, col, KNIT, 0.08); });
}
/** A night light: a mushroom, as every child has one. */
export function nightLight(k: Build, g: Glow[], x: number, y: number, z: number, s = 1) {
  k.push(x, y, z, 0, s); k.turn(0xfff0d0, [[0.3, 0], [0.24, 0.08], [0.17, 0.3], [0.16, 0.7], [0.22, 0.85]], 0, 0, 0, 12, GLASS, 0.55); k.turn(0xff6a4a, [[0.5, 0.78], [0.62, 0.86], [0.56, 1.1], [0.34, 1.32], [0.001, 1.42]], 0, 0, 0, 18, GLASS, 0.85); for (let i = 0; i < 7; i++) { const a = i * 0.9 - 2.4, q = i % 2; k.ball(0xfff6e0, 0.085, Math.sin(a) * (q ? 0.5 : 0.33), q ? 1.08 : 1.28, Math.cos(a) * (q ? 0.5 : 0.33), GLASS, 1.2, 0.8, 7); } k.pop(); g.push({ x, y: y + 1.0 * s, z: z + 0.4, s: 2.6 * s, c: 0xff9050, a: 0.42, live: 0.1 });
}
/** Music stands in the shallows, and pages that got away. */
export function stands(k: Build, x: number, z: number, seed: number) {
  const r = rng(seed); for (let i = 0; i < 3; i++) { const X = x + i * 1.5 - 1.5, Z = z - (i % 2) * 1.1, h = 1.9 + r() * 0.5; k.push(X, 0, Z, (r() - 0.5) * 0.7, 1); k.beam(C.brass, [0, -3, 0], [0, h, 0], 0.045, 0.035, 5, BRASS, 0.1); k.push(0, h, 0, 0, 1, -0.3); k.box(0x12242c, 1.0, 0.72, 0.04, 0, 0, 0, 0); k.box(0x12242c, 1.0, 0.05, 0.16, 0, 0, 0.08); if (i !== 1) for (const s of [-1, 1]) { k.box(0xfff6e2, 0.44, 0.62, 0.012, s * 0.23, 0.06, 0.03, 0, 0.25); for (let j = 0; j < 4; j++) k.box(0x304050, 0.36, 0.015, 0.006, s * 0.23, 0.16 + j * 0.12, 0.042); } k.pop(); k.pop(); }
}
export const PAGES = (seed: number, x0: number, x1: number, n: number) => { const r = rng(seed); return Array.from({ length: n }, () => ({ x: x0 + r() * (x1 - x0), z: -3.6 - r() * 9, a: r() * 6.28, s: 0.8 + r() * 0.5 })); };
export function page(k: Build) { k.skin((u, v) => { const x = u - 0.5, z = 0.7 - v * 1.4; return [x * 0.95, 0.05 + 0.09 * Math.cos(x * 5 + z * 2), z * 0.6]; }, 5, 4, 0xfff6e2, 0, 0.22); for (let i = 0; i < 4; i++) k.box(0x304050, 0.75, 0.012, 0.03, 0, 0.13, -0.28 + i * 0.18); }

/** The bed by the bell: somebody came ashore without waking. Its blanket has slid down; it is not in here, because he pulls it up. */
export function ashore(k: Build, g: Glow[], x: number, y: number, z: number) {
  k.push(x, y + 0.98, z); mattress(k); posts(k); dreamer(k, 0x18a884); bedLamp(k, undefined, 1.5);
  for (const s of [-1, 1]) { k.rope(0xf0b890, [[1.0, 0.16, s * 0.16 - 0.75], [2.0, 0.2, s * 0.17 - 0.75], [2.62, 0.16, s * 0.18 - 0.75]], 0.115, 7, 8, 0, 0.12); k.push(2.68, 0.3, s * 0.18 - 0.75, 0, [0.1, 0.21, 0.1]); k.ball(0xf0b890, 1, 0, 0, 0, 0, 0.12, 1, 10); k.pop(); } k.skin((u, v) => { const X = -1.7 + u * 3.0, Z = -0.35 - v * 1.2; return [X, 0.05 + 0.4 * Math.sin(Math.min(1, v * 1.5) * Math.PI * 0.55) * Math.exp(-(((X + 0.2) / 1.5) ** 2)), Z]; }, 16, 6, 0xffc0b0, TICK, 0.12); k.pop();
  g.push({ x: x - BED.half, y: y + 0.98 + 3.1, z: z + BED.back + 0.4, s: 2.2, c: C.lamp, a: 0.34, live: 0.2 });
  // A bedside table: a glass of water, a candle, a book lying open on its face.
  const X = x - BED.half - 1.15; k.behind = true; k.box(0x9a5a48, 1.05, 0.1, 1.0, X, y + 1.0, z - 1.4, PLANK, 0.04); k.box(0xa8644e, 0.9, 0.4, 0.86, X, y + 0.62, z - 1.4, PLANK, 0.03); k.ball(C.brass, 0.06, X, y + 0.82, z - 0.93, BRASS, 0.2, 1, 7); for (const s of [-1, 1]) for (const f of [-1, 1]) k.beam(0x8a4a42, [X + s * 0.38, y, z - 1.4 + f * 0.36], [X + s * 0.4, y + 0.64, z - 1.4 + f * 0.38], 0.04, 0.06, 6); k.behind = false;
  k.turn(0xa8f0e8, [[0.1, 0], [0.13, 0.28], [0.001, 0.2]], X - 0.28, y + 1.1, z - 1.2, 10, GLASS, 0.35); k.turn(0xfff6e0, [[0.07, 0], [0.07, 0.3], [0.001, 0.32]], X + 0.3, y + 1.1, z - 1.45, 8, GLASS, 0.5); k.turn(0xffc050, [[0.03, 0.32], [0.05, 0.42], [0.001, 0.58]], X + 0.3, y + 1.1, z - 1.45, 7, GLASS, 2); g.push({ x: X + 0.3, y: y + 1.6, z: z - 1.2, s: 1.2, c: 0xffb050, a: 0.4, live: 0.6 });
  for (const s of [-1, 1]) k.quad(s > 0 ? [[X, y + 1.24, z - 1.0], [X + 0.27, y + 1.12, z - 1.0], [X + 0.27, y + 1.12, z - 1.3], [X, y + 1.24, z - 1.3]] : [[X - 0.27, y + 1.12, z - 1.0], [X, y + 1.24, z - 1.0], [X, y + 1.24, z - 1.3], [X - 0.27, y + 1.12, z - 1.3]], 0x2068b8, CLOTH, 0.12);
  for (const s of [0, 1]) slipper(k, x + 0.4 + s * 0.1, y, z + BED.front + 0.55 + s * 0.34, 0xf04a2a, -0.25 + s * 0.4, 1.7);
}
export { star, tick };
