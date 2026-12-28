/** The Fleet of Beds: the shores, what stands on them, the low bridges, and what has fallen out of the beds and lies on the bottom of the river. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { CLOTH, PLANK, SOIL, STONE, STRIPE, type Build, type Glow, mixed } from './ferry-kit';
import { KNIT, LACQUER, MOSS, QUILT, THATCH, TICK, second } from './beds-kit';
import { C } from './beds-look';

const WOOD = 0xb07a58, DARK = 0x6a4a48, SHORE = 0x3a6a62, GREEN = 0x1f9a72, clampy = (v: number) => Math.max(0, Math.min(1, v));
/** A shore, its top flat where he walks: moss above, soil in front. `back`: how far it goes behind him. */
export function bank(k: Build, r: () => number, x0: number, x1: number, top: number, back = 5, o: { /** nothing grows there */ bare?: [number, number][]; foot?: number } = {}) {
  const N = Math.max(3, Math.round((x1 - x0) * 1.2)), foot = o.foot ?? -9, free = (x: number) => !(o.bare ?? []).some(([a, b]) => x > a && x < b), rim = (x: number) => 1.3 + 0.12 * Math.sin(x * 1.3) + 0.08 * Math.sin(x * 3.1);
  k.skin((u, v) => { const x = x0 + u * (x1 - x0), y = top - 0.02 - v ** 1.2 * (top - foot), b = 0.5 * (noise(x * 0.5, y * 0.55, 3) - 0.5) * smoothish(v * 5) - 0.25 * smoothish(v * 3) * (0.5 + 0.5 * Math.sin(y * 2.2)); return [x, y, Math.min(1.9, rim(x) + b)]; }, N, 9, SHORE, SOIL);
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) k.skin((u, v) => { const z = (s > 0 ? 1.3 - u * (back + 1.3) : -back + u * (back + 1.3)), y = top - 0.02 - v * (top - foot); return [x + s * 0.18 * (noise(z, y * 0.7, 5) - 0.5) * smoothish(v * 5), y, z]; }, 5, 6, SHORE, SOIL);
  k.skin((u, v) => { const x = x0 + u * (x1 - x0), z = rim(x) - v * (rim(x) + back + 2.2), up = z < -1.5 ? 0.5 * noise(x * 0.35, z * 0.5, 9) * clampy((-1.5 - z) / 1.5) : 0, down = clampy((-z - back + 0.4) / 2.6); return [x, top + up - down * down * (top + 2.5), z]; }, N, 10, GREEN, MOSS);
  // A lip of moss over the edge, tufts, night daisies.
  k.skin((u, v) => { const x = x0 + u * (x1 - x0), a = v * Math.PI, h = 0.16 + 0.12 * noise(x * 1.9, 1, 1) + 0.07 * Math.sin(x * 5.3); return [x, top + 0.015 - h * (1 - Math.cos(a)) * 0.5, rim(x) + 0.09 * Math.sin(a) + 0.02]; }, N * 3, 3, GREEN, MOSS);
  for (let i = 0; i < (x1 - x0) * 9; i++) { const x = x0 + r() * (x1 - x0), front = r() < 0.3, z = front ? 0.95 + r() * 0.3 : -0.9 - r() * (back - 1.2); if (!free(x)) continue; const h = (front ? 0.2 : 0.32) + r() * 0.3; k.blade(x, top - 0.02 + (z < -1.5 ? 0.12 : 0), z, h, 0.035, (r() - 0.5) * 0.3, 0.05, 0x178062, 0x7ae0a8, (r() - 0.5) * 1.4); }
  for (let i = 0; i < (x1 - x0) * 0.9; i++) { const x = x0 + r() * (x1 - x0), z = i % 4 ? -1.1 - r() * (back - 2) : 1.05, y = top + 0.16 + r() * 0.2; if (!free(x)) continue; k.beam(0x2a9a70, [x, top, z], [x, y, z], 0.014, 0.014, 3); for (let j = 0; j < 5; j++) { const a = (j / 5) * 6.283; k.ball(C.linen, 0.045, x + Math.cos(a) * 0.055, y, z + Math.sin(a) * 0.055, 0, 0.3, 0.45, 5); } k.ball(0xffb030, 0.035, x, y + 0.02, z, 0, 0.5, 1, 5); }
}
const smoothish = (v: number) => { const t = clampy(v); return t * t * (3 - 2 * t); };
/** One slipper, its heel at x, its toe to the right: a sole, a soft upper with a rim of fleece, dark inside. */
export function slipper(k: Build, x: number, y: number, z: number, col: number, turn = 0, s = 1, fur = C.linen) {
  k.push(x, y, z, turn, s); const w = (X: number) => 0.1 + 0.035 * Math.sin(clampy((X + 0.05) / 0.56) * 2.4); k.skin((u, v) => { const a = u * Math.PI * 2, X = 0.23 + Math.cos(a) * 0.27; return [X, 0.045 * Math.min(1, v * 2), Math.sin(a) * w(X) * (v > 0.5 ? 2 - v * 2 : 1)]; }, 9, 2, mixed(col, 0x301828, 0.45), 0, 0.05, true);
  k.skin((u, v) => { const a = (v - 0.5) * Math.PI, q = u, X = 0.2 + q * 0.31, h = 0.2 * Math.sqrt(Math.max(0, 1 - q * q * 0.96)); return [X, 0.04 + Math.cos(a) * h, -Math.sin(a) * w(X) * 1.08 * Math.sqrt(Math.max(0.02, 1 - (q * 0.98) ** 4))]; }, 5, 6, col, KNIT, 0.14); k.rope(fur, [[0.2, 0.05, 0.13], [0.17, 0.2, 0.09], [0.16, 0.26, 0], [0.17, 0.2, -0.09], [0.2, 0.05, -0.13]], 0.038, 6, 5, 0, 0.3); k.ball(fur, 0.055, 0.37, 0.235, 0, 0, 0.35, 1, 6); k.pop();
}
export const slippers = (k: Build, x: number, y: number, z: number, col: number, turn: number, s = 1) => { const c = Math.cos(turn), n = Math.sin(turn); for (const q of [-0.15, 0.15]) slipper(k, x + n * q * s, y, z + c * q * s, col, turn + q * 0.5, s); };
/** A lamp post with its lamp, and what falls from it. */
export function lampPost(k: Build, g: Glow[], x: number, y: number, z: number, h: number, s = 1.3, post = DARK) { k.beam(post, [x, y - 0.4, z], [x, y + h, z], 0.09, 0.06, 7, 12); k.turn(post, [[0.2, 0], [0.12, 0.16], [0.08, 0.5]], x, y, z, 8); k.lamp(x, y + h, z, C.lamp, s, C.brass, 1.6); g.push({ x, y: y + h + 0.3 * s, z: z + 0.3, s: 2, c: C.lamp, a: 0.36, live: 0.25 }); }
/** A chest of drawers: its left foot at x, w wide, up to `top` from `foot`. */
export function chest(k: Build, x: number, w: number, foot: number, top: number, rows: number, col: number, z = 0.95, deep = 2.6, open = -1) {
  const h = top - foot; k.behind = true; k.box(col, w, h - 0.14, deep, x + w / 2, foot, z - deep / 2, PLANK); k.behind = false; k.box(mixed(col, 0xffffff, 0.35), w + 0.02, 0.14, deep + 0.14, x + w / 2, top - 0.14, z - deep / 2, PLANK, 0.03); const H = (h - 0.34) / rows;
  for (let j = 0; j < rows; j++) { const y = foot + 0.12 + j * H, out = j === open ? 0.5 : 0.05, two = j === rows - 1 && w > 2.4; for (let n = 0; n < (two ? 2 : 1); n++) { const W = (two ? w / 2 : w) - 0.22, X = x + (two ? w * (0.25 + 0.5 * n) : w / 2); k.box(mixed(col, 0xffffff, 0.16), W, H - 0.1, out, X, y, z + out / 2, PLANK, 0.02); k.box(mixed(col, 0x201020, 0.35), W - 0.26, 0.03, out, X, y + 0.1, z + out / 2 + 0.006); k.box(mixed(col, 0x201020, 0.35), W - 0.26, 0.03, out, X, y + H - 0.24, z + out / 2 + 0.006); for (const s of W > 1.6 ? [-1, 1] : [0]) { k.ball(C.brass, 0.085, X + s * W * 0.28, y + H / 2 - 0.05, z + out + 0.07, 7, 0.35, 1, 9); } } }
}
/** A plank bridge across, so low that only a bed passes: it runs from us towards the back, on posts in front and behind. */
export function plankBridge(k: Build, x0: number, x1: number, top: number, far: number) {
  const n = 1 + Math.round((x1 - x0) / 0.45); for (let i = 0; i < n; i++) { const w = (x1 - x0) / n; k.box(i % 3 ? WOOD : mixed(WOOD, 0xffffff, 0.12), w - 0.05, 0.13, 1.42 - far, x0 + (i + 0.5) * w, top - 0.13, (1.42 + far) / 2, 0, 0.02); }
  for (const z of [1.34, -3.1, far + 0.4]) { if (z < far) continue; k.box(mixed(WOOD, 0x301020, 0.3), x1 - x0 + 0.3, 0.2, 0.2, (x0 + x1) / 2, top - 0.36, z, 0, 0.02); for (const x of [x0 + 0.16, x1 - 0.16]) k.beam(DARK, [x, -7, z + 0.02], [x, top - 0.1, z + 0.02], 0.13, 0.12, 8, 12); }
  // A rope along its far side, no higher than his knees.
  for (const z of [far + 0.6, -3.1, -1.5]) k.beam(DARK, [x0 + 0.12, top, z], [x0 + 0.12, top + 0.75, z], 0.06, 0.05, 6, 12); k.rope(0xf0d8a8, [[x0 + 0.12, top + 0.7, -1.5], [x0 + 0.1, top + 0.45, -2.3], [x0 + 0.12, top + 0.7, -3.1], [x0 + 0.1, top + 0.4, (far - 2.5) / 2], [x0 + 0.12, top + 0.7, far + 0.6]], 0.035, 16, 5, 0, 0.05);
}
/** Rushes tied into a thick mat over the water: another low bridge. */
export function rushBridge(k: Build, r: () => number, x0: number, x1: number, top: number, far: number) {
  const n = 7, w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; k.push(x, top - 0.27, 0); k.skin((u, v) => { const a = u * Math.PI * 2, R = 0.29 + 0.03 * Math.sin(v * 21 + i), z = 1.36 - v * (1.36 - far); return [Math.sin(a) * R, Math.min(0.27, Math.cos(a) * R * 1.1), z]; }, 9, 9, [0xb89a50, 0x98a058, 0xd0ac60][i % 3], THATCH, 0.03, true); k.push(0, 0, 1.36); k.turn(0xd8c080, [[0.29, 0], [0.12, 0.05], [0.001, 0.05]].map(q => [q[0], 0]), 0, 0, 0, 9); k.ball(0xc8b070, 0.27, 0, 0, 0, THATCH, 0.04, 1, 9); k.pop(); k.pop(); }
  for (const z of [1.0, -0.9, -2.8]) k.rope(0xf0e0b8, [[x0 - 0.05, top - 0.3, z], [x0 + 0.1, top + 0.02, z], [(x0 + x1) / 2, top + 0.045, z], [x1 - 0.1, top + 0.02, z], [x1 + 0.05, top - 0.3, z]], 0.045, 20, 5, 0, 0.06); for (const z of [1.42, -3.2]) for (const x of [x0 + 0.1, x1 - 0.1]) { k.beam(DARK, [x, -7, z], [x + 0.06, top - 0.32, z], 0.12, 0.1, 7, 12); k.rope(0xf0e0b8, [[x - 0.16, top - 0.4, z + 0.1], [x + 0.03, top - 0.46, z + 0.16], [x + 0.2, top - 0.4, z + 0.1]], 0.05, 6, 5); } void r;
}
/** A mattress with x0 and x1 as its ends, `h` high: ticking, buttons, and a belly. */
export function tick(k: Build, x0: number, x1: number, y: number, h: number, stripe: number, back = -3, soft = 0.12, glow = 0.1) {
  const w = x1 - x0, m = (x0 + x1) / 2, prof = (v: number): [number, number] => { const a = (v - 0.5) * Math.PI; return [Math.sin(a) * 0.5 + 0.5, Math.cos(a)]; };
  k.skin((u, v) => { const [q, b] = prof(v), x = x0 + u * w; return [x, y + q * h - (v > 0.6 ? 0 : 0.03 * Math.sin(u * w * 3)), 1.18 + soft * b + 0.03 * Math.sin(x * 2.4 + y)]; }, Math.round(w * 2.5), 7, stripe, TICK, glow); for (const [x, s] of [[x0, -1], [x1, 1]] as const) k.skin((u, v) => { const [q, b] = prof(v), z = s > 0 ? 1.2 + (back - 1.2) * u : back + (1.2 - back) * u; return [x + s * soft * b * 0.8, y + q * h, z]; }, 6, 5, stripe, TICK, glow);
  k.quad([[x0, y + h, 1.18], [x1, y + h, 1.18], [x1, y + h, back], [x0, y + h, back]], stripe, TICK, glow); for (const q of [0.06, 0.94]) k.rope(mixed(stripe, 0xffffff, 0.2), [[x0 - soft * 0.6, y + h * q, 1.2 + soft * 0.4], [m, y + h * q, 1.22 + soft * 0.4], [x1 + soft * 0.6, y + h * q, 1.2 + soft * 0.4]], 0.045, 10, 5, 0, glow); for (let x = x0 + 0.6; x < x1 - 0.3; x += 1.2) k.ball(stripe, 0.055, x, y + h * 0.5, 1.22 + soft, 0, 0.12, 1, 6);
}
/** The four-poster by the river: a house for beds. He walks over its roof. */
export function fourPoster(k: Build, g: Glow[], x0: number, x1: number, top: number, under: number) {
  const m = (x0 + x1) / 2, w = x1 - x0, col = 0xd8485e, cream = 0xffe8c0; for (const x of [x0 + 0.25, x1 - 0.25]) for (const z of [1.3, -3.4]) { k.turn(0x8a4a42, [[0.2, -7], [0.2, -0.4], [0.26, -0.2], [0.17, 0.1], [0.13, 0.9], [0.2, 1.1], [0.13, 1.3], [0.12, under + 0.2]], x, 0, z, 10, 12, 0.02); k.ball(C.brass, 0.2, x, top + 0.12, z + (z > 0 ? 0.12 : 0), 7, 0.3, 1, 10); }
  // Its roof: a deep cushion in broad stripes, with a fringe in scallops all along.
  k.skin((u, v) => { const a = v * Math.PI * 0.5; return [x0 - 0.1 + u * (w + 0.2), top - 0.52 * (1 - Math.sin(a)), 1.42 + 0.14 * Math.cos(a)]; }, 24, 4, col, STRIPE, 0.1); k.quad([[x0 - 0.1, top, 1.42], [x1 + 0.1, top, 1.42], [x1 + 0.1, top, -3.6], [x0 - 0.1, top, -3.6]], col, STRIPE, 0.08); for (const [x, s] of [[x0 - 0.1, -1], [x1 + 0.1, 1]] as const) k.quad(s > 0 ? [[x, under + 0.2, 1.42], [x, under + 0.2, -3.6], [x, top, -3.6], [x, top, 1.42]] : [[x, under + 0.2, -3.6], [x, under + 0.2, 1.42], [x, top, 1.42], [x, top, -3.6]], col, CLOTH, 0.08);
  const n = 9, W = (w + 0.2) / n; for (let i = 0; i < n; i++) { const x = x0 - 0.1 + i * W, pts: number[][] = [[x + W, top - 0.5], [x, top - 0.5]]; for (let j = 0; j <= 7; j++) { const t = j / 7; pts.push([x + t * W, under + 0.34 - 0.34 * Math.sin(t * Math.PI)]); } k.cut(i % 2 ? cream : col, pts, 1.56, 0.06, CLOTH, 0.12); k.ball(C.brass, 0.07, x + W / 2, under - 0.05, 1.54, 7, 0.35, 1, 7); } k.rope(C.brass, [[x0 - 0.15, top - 0.5, 1.6], [m, top - 0.5, 1.62], [x1 + 0.15, top - 0.5, 1.6]], 0.05, 8, 6, 7, 0.2); k.quad([[x0, under + 0.32, -3.5], [x1, under + 0.32, -3.5], [x1, under + 0.32, 1.4], [x0, under + 0.32, 1.4]].reverse(), 0x9a3048, CLOTH, 0.14);
  // Curtains, drawn aside, and one at the back with stars on it.
  const curtain = (x: number, s: number, z: number) => k.skin((u, v) => { const y = under + 0.35 - v * (under + 0.95), tie = Math.exp(-(((y - 1.0) / 0.5) ** 2)), wide = 0.95 - 0.55 * tie + 0.15 * v, X = s > 0 ? u : u - 1; return [x + X * wide, y, z + 0.09 * Math.sin(u * 17) * (1 - 0.5 * tie)]; }, 18, 9, 0xe8586a, 0, 0.13); curtain(x0 + 0.2, 1, 1.12); curtain(x1 - 0.2, -1, -2.95); for (const [x, z] of [[x0 + 0.45, 1.2], [x1 - 0.42, -2.85]]) k.turn(C.brass, [[0.3, -0.08], [0.33, 0], [0.3, 0.08]], x, 1.0, z, 10, 7, 0.25, 0.5);
  k.skin((u, v) => [x0 + 0.2 + u * (w - 0.4), under + 0.35 - v * (under + 1.6), -3.45 + 0.1 * Math.sin(u * 40)], 40, 2, 0x24507a, 0, 0.12); const r = rng(3); for (let i = 0; i < 22; i++) star(k, x0 + 0.6 + r() * (w - 1.2), 0.3 + r() * (under - 0.2), -3.32, 0.07 + r() * 0.07, 0xffd070, 1.0);
  k.beam(DARK, [m - 1.2, under + 0.3, -1.6], [m - 1.2, 2.25, -1.6], 0.02, 0.02, 4); k.lamp(m - 1.2, 1.8, -1.6, C.lamp, 1.0, C.brass, 1.7); g.push({ x: m - 1.2, y: 2.0, z: -1.2, s: 3.6, c: 0xffa050, a: 0.4, live: 0.3 });
}
export function star(k: Build, x: number, y: number, z: number, s: number, col: number, glow = 0.4, turn = 0) { const pts = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + turn + (i * Math.PI) / 5, R = i % 2 ? s * 0.45 : s; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }); k.cut(col, pts, z, 0, 0, glow); }

/** What fell out of the beds. `kind` picks one. */
export function lost(k: Build, r: () => number, kind: number, x: number, y: number, z: number) {
  const turn = (r() - 0.5) * 1.6; k.push(x, y, z, turn, 1.25); const q = C.quilts;
  if (kind === 0) { slippers(k, -0.2, 0, 0, q[Math.floor(r() * 6)], 0.3, 1.8); }
  else if (kind === 1) { k.push(0, 0.42, 0, 0, 1, 0, 0.12); k.push(0, 0, 0, 0, 1, Math.PI / 2); k.turn(0xe0483a, [[0.001, -0.14], [0.34, -0.14], [0.38, 0], [0.34, 0.14], [0.3, 0.15]], 0, 0, 0, 18, 0, 0.08); k.turn(0xfff6e0, [[0.3, 0.13], [0.001, 0.13]], 0, 0, 0, 18, 0, 0.4); k.pop(); for (const s of [-1, 1]) { k.ball(C.brass, 0.13, s * 0.2, 0.42, 0, 7, 0.25, 0.8, 9); k.beam(C.brass, [s * 0.2, -0.25, 0], [s * 0.3, -0.46, 0], 0.04, 0.03, 5); } k.box(0x201828, 0.035, 0.22, 0.02, 0, 0, 0.15); k.push(0, 0, 0.15, 0, 1, 0, -1.9); k.box(0x201828, 0.03, 0.16, 0.02, 0, 0, 0); k.pop(); k.pop(); }
  else if (kind === 2) { for (let i = 0; i < 3; i++) { k.push(0.03 * i, i * 0.17, 0, (i - 1) * 0.3); k.box(q[(i * 2 + Math.floor(x)) % 6], 0.85, 0.15, 0.6, 0, 0, 0, CLOTH, 0.06); k.box(0xfff0d0, 0.8, 0.1, 0.02, 0, 0.025, 0.3, 0, 0.15); k.pop(); } }
  else if (kind === 3) { // a bear, sitting
    const b = 0xc0804a; k.ball(b, 0.34, 0, 0.32, 0, KNIT, 0.08, 1.05, 12); k.ball(b, 0.27, 0.02, 0.8, 0.03, KNIT, 0.08, 0.95, 12); for (const s of [-1, 1]) { k.ball(b, 0.1, s * 0.2, 1.02, 0, 0, 0.08, 1, 7); k.ball(b, 0.13, s * 0.28, 0.1, 0.24, 0, 0.08, 1, 8); k.beam(b, [s * 0.26, 0.5, 0.05], [s * 0.42, 0.2, 0.16], 0.1, 0.09, 7); k.ball(0x1a1018, 0.03, s * 0.09 + 0.02, 0.84, 0.28, 0, 0.1, 1, 5); } k.ball(0xf0c090, 0.11, 0.02, 0.73, 0.25, 0, 0.1, 0.8, 8); k.ball(0x1a1018, 0.035, 0.02, 0.77, 0.36, 0, 0.1, 1, 5); k.rope(0xe04848, [[-0.24, 0.58, 0.12], [0, 0.52, 0.3], [0.24, 0.58, 0.12]], 0.05, 8, 5, 0, 0.1);
  } else if (kind === 4) { for (const [a, b, c, n] of [[-0.35, 0, 0, 0], [0.22, 0, 0.05, 4], [-0.1, 0.44, 0, 5]]) { k.push(a, b, c, a * 1.4 + b); k.box(q[n], 0.42, 0.42, 0.42, 0, 0, 0, PLANK, 0.06); k.box(0xfff0d0, 0.26, 0.26, 0.02, 0, 0.08, 0.215, 0, 0.12); star(k, 0, 0.21, 0.23, 0.1, q[(n + 1) % 6], 0.1); k.pop(); } }
  else if (kind === 5) { k.push(0, 0.36, 0, 0, 1, 0, 0.4); for (let i = 0; i < 6; i++) { const a0 = (i / 6) * Math.PI * 2; k.skin((u, v) => { const a = a0 + (u * Math.PI) / 3, t = (v - 0.5) * Math.PI; return [Math.sin(a) * Math.cos(t) * 0.38, Math.sin(t) * 0.38, Math.cos(a) * Math.cos(t) * 0.38]; }, 3, 7, i % 2 ? 0xfff0d0 : q[[0, 4, 5][i >> 1]], 0, 0.1); } k.pop(); }
  else if (kind === 6) { k.push(0, 0.14, 0, 0, [0.62, 0.2, 0.4]); k.ball(0xd84848, 1, 0, 0, 0, CLOTH, 0.08, 1, 12); k.pop(); k.turn(0x3a2028, [[0.12, 0], [0.09, 0.1], [0.13, 0.12], [0.1, 0.2]], 0.62, 0.05, 0, 8); }
  else { k.rope(q[Math.floor(r() * 6)], [[-0.4, 0.12, 0], [0, 0.18, 0.1], [0.4, 0.1, 0], [0.75, 0.06, 0.2]], t => 0.26 * (1 - t) ** 0.7 + 0.03, 10, 9, KNIT, 0.1); k.ball(C.linen, 0.11, 0.78, 0.08, 0.2, KNIT, 0.2, 1, 7); }
  k.pop();
}
/** The bottom of the river, and all of that on it. */
export function bottom(k: Build, x0: number, x1: number, y: number) {
  const r = rng(41); k.skin((u, v) => { const x = x0 + u * (x1 - x0), z = 1.55 - v * 17; return [x, y + 0.22 * (noise(x * 0.3, z * 0.4, 2) - 0.5) - (v === 0 ? 4 : 0) + 0.5 * v * v, v === 0 ? 1.6 : z]; }, Math.round((x1 - x0) / 1.6), 9, 0x5aa08a, MOSS); let n = 0;
  for (let x = x0 + 2; x < x1 - 1.5; x += 3.2 + r() * 2.6) lost(k, r, [0, 3, 2, 1, 5, 4, 7, 6][n++ % 8], x, y - 0.03, 0.6 - r() * 2.4); for (let x = x0; x < x1; x += 1.1) k.ball([0x4a8a80, 0x6aa898, 0x3a7068][Math.floor(r() * 3)], 0.12 + r() * 0.26, x + r(), y, 1.0 - r() * 5, STONE * 0, 0, 0.6, 7);
}
export { LACQUER, QUILT, second, THREE };
