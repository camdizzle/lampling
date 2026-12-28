/** Dear Night: the rocks. Each is the top of a needle that goes down into the cloud sea; they are laid down in sheets, like paper. Behind them stand others, paler and paler, with lines between them on which letters wait that nobody has posted. */
import { noise, rng } from '../art';
import { LETTERS_AT as A } from '../levels/letters';
import { Build, MOSS, PLAIN, ROCK, mixed } from './letters-kit';
import { C } from './letters-look';
import * as T from './letters-things';

const TAU = Math.PI * 2, smooth = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
export interface Table { x0: number; x1: number; y: number; /** how far down its sides stand upright, how wide it is at its neck (1), and where it ends */ wall: number; neck?: number; low?: number; z0?: number; z1?: number; seed?: number; col?: number; /** it runs on into its neighbour on this side */ join?: [boolean, boolean]; /** flat behind too */ flat?: boolean; /** where its stem stands, from its middle */ off?: number }
/** A rock he walks on: level where he goes, uneven behind him. */
export function table(k: Build, t: Table) {
  const { y, wall } = t, neck = t.neck ?? 0.5, low = t.low ?? -20, seed = t.seed ?? t.x0, z0 = t.z0 ?? -4.6, z1 = t.z1 ?? 1.4, [jl, jr] = t.join ?? [false, false], x0 = t.x0 - (jl ? 0.8 : 0), x1 = t.x1 + (jr ? 0.8 : 0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hw = (x1 - x0) / 2, hd = (z1 - z0) / 2, e = Math.min(0.5, 1.7 / hw), ez = 0.42, sg = (v: number, p: number) => (Math.abs(v) < 1e-9 ? 0 : Math.sign(v) * Math.abs(v) ** p), col = t.col ?? C.rock, off = t.off ?? 0;
  const ring = (a: number) => [sg(Math.sin(a), e), sg(Math.cos(a), ez)], nu = Math.max(28, Math.min(72, Math.round((hw + hd) * 4))), deep = y - low;
  const wide = (d: number) => { const s = smooth(d, wall, wall + Math.min(6, 1.6 + hw * 0.7)); return mix(1, neck, s) + (deep > wall + 8 ? 0.45 * neck * smooth(d, wall + 6, deep) ** 2 : 0); };
  const pt = (u: number, d: number) => { const a = u * TAU, [X, Z] = ring(a), w = wide(d), bev = 0.10 * (1 - smooth(d, 0, 0.14)), g = noise(X * hw * 0.35 + seed, (y - d) * 0.45, Z * hd * 0.5 + seed), h = noise(X * hw * 1.1 + seed, (y - d) * 1.6, Z * hd), inn = smooth(d, 0.25, 2.2) * (0.62 * g + 0.2 * h) + 0.07 * smooth(d, 0.1, 0.4) * ((((y - d) * 1.25) % 1 + 1) % 1), sx = d < wall ? Math.min(1, 0.4 + 0.2 * d) : 1, lean = (1 - w) * hw * (0.5 * Math.sin(seed * 2.3)) + off * smooth(d, wall, wall + 4); return [cx + lean + X * Math.max(0.2, hw * w - bev - inn * sx), y - d, cz + (w < 1 ? (1 - w) * hd * -0.35 : 0) + Z * Math.max(0.2, hd * w - bev - inn * (Z > 0 && d < 3 ? 0.55 : 1))]; };
  const rows = [0, 0.07, 0.16, 0.45, 0.8, 1.2, 1.7, 2.3, 3, 3.8, 4.8, 6, 7.5, 9.5, 12, 15, 19, 24, 30, 40, 60].filter(d => d < deep - 0.2); rows.push(deep); const L = rows.length - 1;
  k.skin((u, v) => pt(u, rows[Math.round((1 - v) * L)]), nu, L, (x, yy, _z, o) => { const q = noise(x * 0.2 + seed, yy * 0.35, 3); o.set(q > 0.62 ? mixed(col, C.rockLight, 0.45) : q > 0.36 ? col : mixed(col, C.rockDark, 0.6)); }, ROCK, 0, true, (u, v) => [u, v]);
  // Its top: flat where he goes, in low steps and cushions behind.
  const M = 7; k.skin((u, v) => { const a = u * TAU, [X, Z] = ring(a), r = 1 - v, x = cx + X * (hw - 0.1) * r, z = cz + Z * (hd - 0.1) * r; return [x, y + (t.flat ? 0 : 0.5 * smooth(-z, 1.5, 3.6) * noise(x * 0.5 + seed, z * 0.6) * smooth(1 - r, 0, 0.16)), z]; }, nu, M, C.rockLight, ROCK, 0, true);
  if (low > -10) k.quad([[x0 + 0.4, low, z0 + 0.4], [x1 - 0.4, low, z0 + 0.4], [x1 - 0.4, low, z1 - 0.4], [x0 + 0.4, low, z1 - 0.4]], C.rockDark, ROCK);
}
/** A rock behind: a thin crooked needle, with ledges. Its top is a small flat place at (x, y1). */
export function needle(k: Build, x: number, z: number, y1: number, w: number, seed: number, far = 0, y0 = -22, tip = 1) {
  const nu = far > 0.6 ? 9 : far > 0.3 ? 12 : 18, nv = far > 0.6 ? 14 : far > 0.3 ? 22 : 40, col = mixed(C.rock, 0x5a9ab4, far * 0.55), H = y1 - y0, bend = (v: number) => (1 - v) * (0.9 * Math.sin(v * 4.2 + seed) + 0.5 * Math.sin(v * 9 + seed * 2)) * w * 0.5;
  k.skin((u, v) => { const a = u * TAU, V = Math.min(1, (v * nv) / (nv - 1)), yy = y0 + H * V, sheet = Math.floor(yy / 1.7 + noise(seed, yy * 0.3) * 1.5), ledge = 0.24 * noise(sheet * 5.1 + seed, Math.cos(a) * 0.8, Math.sin(a) * 0.8), cap = v >= 1 ? 0.02 : 1, R = w * (1.25 - 0.86 * V ** 1.25) * (0.80 + ledge + 0.42 * noise(Math.cos(a) * 1.3 + seed, yy * 0.16, Math.sin(a) * 1.3)) * (1 + (0.5 * tip - 0.75 * (1 - tip)) * smooth(V, 0.72, 0.97)) * (1 - 0.2 * (1 - tip)) * cap; return [x + bend(V) + Math.sin(a) * R, yy + 0.18 * noise(Math.sin(a) * 2, Math.cos(a) * 2, seed), z + Math.cos(a) * R * 0.86]; }, nu, nv, (X, Y, _Z, o) => { const q = noise(X * 0.16 + seed, Y * 0.3, seed); o.set(q > 0.64 ? mixed(col, C.rockLight, 0.5) : q > 0.36 ? col : mixed(col, C.rockDark, 0.55 * (1 - far * 0.6))); }, ROCK, 0, true);
}
/** Cushions of moss, thin grass and forget-me-nots along a rock's edge. */
function green(k: Build, x0: number, x1: number, y: number, seed: number, much = 1) {
  const r = rng(Math.round(seed * 97) + 5), n = Math.round((x1 - x0) * 1.5 * much); for (let i = 0; i < n; i++) { const x = x0 + 0.4 + r() * (x1 - x0 - 0.8), front = r() < 0.36, z = front ? 1.12 + r() * 0.14 : -1.5 - r() * 2.4, s = front ? 0.1 + r() * 0.1 : 0.16 + r() * 0.3; k.ball(mixed(C.moss, 0x1f6a72, r()), s, x, y + (front ? -0.03 : 0.05), z, MOSS, 0.03, 0.55, 8, 0.6); }
  for (let i = 0; i < n * 3; i++) { const x = x0 + 0.3 + r() * (x1 - x0 - 0.6), z = r() < 0.4 ? 1.2 : -1.2 - r() * 2.6; k.blade(x, y, z, 0.18 + r() * 0.34, 0.022, (r() - 0.5) * 0.2, 0.04, mixed(0x1f6a72, C.moss, r()), mixed(0x7ad8c0, 0xa8c8ff, r())); }
  for (let i = 0; i < n * 0.9; i++) { const x = x0 + 0.4 + r() * (x1 - x0 - 0.8), z = r() < 0.4 ? 1.16 : -1.2 - r() * 2, h = 0.16 + r() * 0.2; k.beam(0x2a7a72, [x, y - 0.02, z], [x + 0.03, y + h, z], 0.012, 0.01, 3); forget(k, x + 0.03, y + h, z + 0.02, 0.06 + r() * 0.035, r() < 0.75 ? 0x7aa8ff : 0xc8b8ff); }
}
/** A forget-me-not. */
export function forget(k: Build, x: number, y: number, z: number, s: number, c: number) { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3, X = Math.sin(a), Y = Math.cos(a) * 0.8, px = -Math.cos(a) * 0.5, py = Math.sin(a) * 0.45; k.quad([[x, y, z + 0.01], [x + (X * 0.7 - px) * s, y + (Y * 0.7 - py) * s, z], [x + X * 1.25 * s, y + Y * 1.25 * s, z + 0.01], [x + (X * 0.7 + px) * s, y + (Y * 0.7 + py) * s, z]].reverse(), c, PLAIN, 0.22); } k.ball(0xf4f8ff, s * 0.26, x, y, z + 0.02, PLAIN, 0.4, 1, 5); }

/** Letters that wait on the lines: where, how large, which. */
export interface Hung { x: number; y: number; z: number; s: number; who: number; roll: number; turn: number }
/** A line between two places, and what hangs on it. */
export function line(k: Build, hung: Hung[], a: number[], b: number[], n: number, sag: number, s = 0.42, seed = 1) {
  const r = rng(Math.round(seed * 31 + a[0] * 7)), at = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; k.rope(0x8ab0cc, [at(0), at(0.17), at(0.33), at(0.5), at(0.67), at(0.83), at(1)], 0.026, 18, 4, PLAIN, 0.06);
  for (let i = 1; i <= n; i++) { const q = at((i - 0.5 + (r() - 0.5) * 0.5) / n), z = s * (0.75 + r() * 0.45), sack = r() < 0.12; if (sack) { T.sack(k, q[0], q[1] - 0.55 * z * 2, q[2], z * 1.5, r()); continue; } hung.push({ x: q[0], y: q[1] - 0.03, z: q[2] + 0.02, s: z, who: Math.floor(r() * 90), roll: (r() - 0.5) * 0.24 + Math.atan2(at(0.51)[1] - at(0.49)[1], at(0.51)[0] - at(0.49)[0]) * 0.5, turn: (r() - 0.5) * 0.7 }); k.box(0x9a7ac8, 0.05 * z * 2, 0.13 * z * 2, 0.07 * z * 2, q[0], q[1] - 0.09 * z * 2, q[2] + 0.02, PLAIN, 0.08); }
}

/** Everything that stands still. Returns the letters on the lines; `back` is for what lies far behind and casts no shadow. */
export function land(k: Build, back: Build): Hung[] {
  const hung: Hung[] = [], P = A.pool;
  // The pier's rock, and the tall one behind his back, where the world ends.
  table(k, { x0: -14, x1: 12, y: 1, wall: 6, neck: 0.72, seed: 1, join: [true, true], z0: -5.4 }); table(k, { x0: -24, x1: -14, y: 23, wall: 40, z0: -7, z1: 1.9, seed: 9 }); green(k, -13.6, 11.6, 1, 1);
  // The pool lies in a shell of rock; its rim behind is low, and there it runs over.
  table(k, { x0: 12, x1: P.x + P.w, y: P.y, wall: 3.6, neck: 0.8, seed: 3, join: [true, true], z0: -6.2, z1: 1.36, flat: true }); for (let i = 0; i < 17; i++) { const x = 12.6 + i * 1.58, r = rng(i + 60), h = 1.5 + 1.25 * r(); if (i === 6 || i === 7) continue; k.ball(mixed(C.rock, C.rockLight, r() * 0.6), 1.05 + r() * 0.4, x, P.y + h * 0.42, -5 - r() * 0.8, ROCK, 0, 0.9 + 0.5 * r(), 11, 0.9); if (r() < 0.7) k.ball(C.moss, 0.42, x + 0.3, P.y + h * 0.42 + 1, -4.6, MOSS, 0.03, 0.5, 8, 0.6); }
  k.box(C.rock, 1.3, 3.1, 2.2, 12.45, P.y - 0.1, 0, ROCK, 0, 0.92); k.box(C.rockLight, 1.24, 0.2, 2.1, 12.45, 0, 0, ROCK, 0, 0.97);
  // The first look back, the rock half way, the shelf over the niche, the isle, the foot of the needle.
  table(k, { x0: 38.6, x1: 48.4, y: 3.6, wall: 9, neck: 0.55, seed: 5, off: 0.4 }); green(k, 39, 48, 3.6, 5); table(k, { x0: 64.4, x1: 69, y: 5.2, wall: 1.7, neck: 0.42, seed: 7, z0: -3.4 }); green(k, 64.6, 68.8, 5.2, 7);
  table(k, { x0: 81.2, x1: 90, y: 6.8, wall: 1.3, neck: 1, low: 5.5, seed: 11, z0: -5 }); green(k, 81.4, 89.8, 6.8, 11); table(k, { x0: 82.6, x1: 90, y: 2.3, wall: 5, neck: 0.5, seed: 12, z0: -5, z1: 1.36, flat: true }); table(k, { x0: 88.8, x1: 90, y: 5.6, wall: 5, neck: 1, low: 2, z1: 1.3, seed: 13, flat: true }); table(k, { x0: 82, x1: 90.4, y: 6, wall: 6, neck: 1, low: 1.6, z0: -5.4, z1: -2.7, seed: 14, col: mixed(C.rock, C.rockDark, 0.5) });
  table(k, { x0: 98.8, x1: 105.8, y: 8, wall: 2, neck: 0.36, seed: 15 }); green(k, 99, 105.6, 8, 15); table(k, { x0: 119.4, x1: 127, y: 8.6, wall: 5, neck: 0.62, seed: 17 }); green(k, 119.8, 126.6, 8.6, 17);
  // The needle itself, with the shelf half way up it; the last shelves, each on a thin foot of its own.
  needle(k, 133, -6.4, 47, 5.6, 21); table(k, { x0: 134, x1: 138.2, y: 18.4, wall: 1.1, neck: 0.5, low: 14.4, seed: 19, z0: -4.6 }); green(k, 134.2, 138, 18.4, 19);
  table(k, { x0: 144.6, x1: 152.6, y: 22.6, wall: 1.5, neck: 0.3, seed: 23 }); green(k, 144.8, 152.4, 22.6, 23); table(k, { x0: 174.4, x1: 180, y: 36.4, wall: 2.4, neck: 0.34, seed: 27 }); green(k, 174.6, 179.8, 36.4, 27); table(k, { x0: 184, x1: 197, y: 36.8, wall: 5, neck: 0.5, seed: 29, z0: -6, join: [false, true] }); green(k, 184.4, 197, 36.8, 29); table(k, { x0: 197, x1: 207, y: 62, wall: 40, z0: -7, z1: 1.9, seed: 31 });

  // Needles behind him, near to far. The near ones carry the lines.
  const N: [number, number, number, number, number][] = [[-7, -12, 13.5, 3, 2], [24.5, -13, 14.5, 3.4, 6], [61.5, -12, 12, 2.6, 8], [75, -11, 17, 3, 13], [96, -14, 13, 2.4, 14], [111, -12, 20, 2.8, 16], [140, -13, 31, 2.8, 22], [161, -14, 28, 2.8, 24], [174, -12, 45, 3.2, 26], [193, -15, 50, 3.4, 28]];
  const r = rng(18); for (let i = 0; i < 9; i++) needle(back, -28 + i * 28 + r() * 12, -30 - r() * 14, -2 + r() * 11 + i * 2.4, 2.2 + r() * 1.5, 40 + i, 0.45, -22, (i % 3) / 5); for (let i = 0; i < 15; i++) needle(back, -110 + i * 27 + r() * 16, -66 - r() * 60, 0 + r() * 17 + i * 1.1, 3.4 + r() * 3.6, 70 + i, 0.8, -22, (i % 4) / 8);
  N.forEach(([x, z, y, w, seed]) => needle(k, x, z, y, w * 0.86, seed, 0.31, -22, 0.5));
  // The lines hang low, dark letters before the pale sea: the sky is for those that have been posted.
  for (let i = 0; i + 1 < N.length; i++) { const [x0, z0, y0] = N[i], [x1, z1, y1] = N[i + 1], far = x1 - x0, a = [x0 + 1.6, Math.min(y0 - 5, y1 - 4) + 0.5, z0 + 1.7], b = [x1 - 1.6, Math.min(y1 - 5, y0 - 3), z1 + 1.7]; line(k, hung, a, b, Math.round(far * 0.42), 1.4 + far * 0.05, 0.44, i + 3); T.pen(k, x0, y0 - 0.1, z0, 0.8, i); }
  // Round the bell hang more than anywhere else.
  line(k, hung, [170, 42.4, -8.5], [198, 47.6, -9], 13, 1.6, 0.44, 41); line(k, hung, [178.6, 45.6, -6.5], [198, 42.2, -6.6], 9, 1, 0.4, 43); line(k, hung, [175.4, 48.6, -10], [199, 51.5, -10], 11, 1.3, 0.44, 47); T.furnish(k, hung, line); return hung;
}
