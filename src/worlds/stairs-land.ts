/** The hillside of The Sea on the Stairs: the terraces he walks on, cut open in front of us, with the culvert under them; behind them a hollow, and on its far side a hundred more terraces like the seats of a theatre, each with its own small sea. */
import { Color } from 'three';
import { noise, rng } from '../art';
import { level } from '../level';
import { CROWN0, H, JETTY, PIPE, SLAB } from '../levels/stairs';
import { BRICK, Build, CLOTH, FLAGS, GLASS, LEAF, PLANK, PLASTER, QUILT, RUNS, TILES, WALL, mixed, type Glow, type Tint } from './stairs-kit';
import { C } from './stairs-look';

/** Where the walk is cut open for us, and where it ends behind him. */
export const FRONT = 1.5, BACK = -4.4;
const S = C.stone, P = C.panes, DARK = 0x3a2468, r2 = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Violet stone that gets darker the deeper it lies. */
const deep = (base: number): Tint => (_x, y, _z, out) => { out.set(base); const k = Math.max(0, Math.min(1, (2 - y) / 11)); out.lerp(new (out.constructor as new (c: number) => typeof out)(DARK), k * 0.8); };

/** A pane of sleeping water from x0 to x1 on a floor at y: thick and soft, a little over the edge in front, with a hem that hangs. `front`, `back`: where its edges run. `lift`: how much higher it lies at x, where a terrace swings up. */
export function pane(k: Build, x0: number, x1: number, y: number, front: (x: number) => number, back: (x: number) => number, color: number, o: { h?: number; hem?: number; nx?: number; nz?: number; lift?: (x: number) => number; /** how much it stirs (1) */ sway?: number; /** how much higher its far edge lies: a cheat, for those seen from the side */ rise?: number } = {}) {
  const { h = H.pane, hem = 0.5, nz = 4 } = o, nx = o.nx ?? Math.max(4, Math.ceil((x1 - x0) / 0.8)), keep = k.sway, ord = k.order, up = o.lift ?? (() => 0); k.order = y; k.sway = o.sway ?? 1;
  // From under the hem, up its front, round the edge, and back over the top.
  const row = [[-hem, 0.04, -hem], [-hem * 0.4, 0.17, -hem * 0.4], [h * 0.5, 0.17, -0.02], [h, -0.06, 0.2]], n = row.length - 1 + nz, X = (u: number) => x0 + (x1 - x0) * u;
  k.skin((u, v) => { const x = X(u), j = Math.round(v * n), f = front(x), b = back(x), y0 = y + up(x), end = Math.min(1, (Math.min(u, 1 - u) * (x1 - x0)) / Math.min(o.rise ? 1.6 : 0.7, (x1 - x0) * 0.24)), soft = Math.sqrt(Math.max(0, 1 - (1 - end) ** 2)), scal = 0.75 + 0.3 * Math.sin(x * 0.9 + y * 2) + 0.18 * Math.sin(x * 2.3 + y);
    if (j < row.length) { const q = row[j]; return [x, y0 + (q[0] < 0 ? q[0] * scal * soft : q[0] * (0.2 + 0.8 * soft)), f + q[1]]; } const t = (j - row.length + 1) / nz; return [x, y0 + h * (0.2 + 0.8 * soft) * (t > 0.98 && !o.rise ? 0.2 : 1) + (o.rise ?? 0) * t * soft, f - 0.06 + (b - f + 0.06) * t]; }, nx, n, color, QUILT, 0, false, (i, j) => [X(i / nx), j < row.length ? row[j][2] : 0.2 + ((j - row.length + 1) / nz) * (front(X(i / nx)) - back(X(i / nx)))]);
  k.order = ord; k.sway = keep;
}

/** The far bank: riser `i` of `SEATS`, its height, how far away it runs at x, and how much its ends swing up. It bows round one hollow after the other, and comes forward at both ends of the way. */
export const SEATS = 15, STEP = 1.5, seatY = (i: number) => 0.85 + i * STEP;
const bowl = (x: number) => 0.5 + 0.5 * Math.cos(((x - 5) / 49) * Math.PI * 2);
export const seatUp = (i: number, x: number) => (1 - bowl(x)) * 1.9 * Math.min(1, i / 9);
export const seatZ = (i: number, x: number) => { const t = i / SEATS, right = Math.max(0, x - 112) / 11, left = Math.max(0, -18 - x) / 12; return Math.min(BACK - 0.8 - i * 0.5, -10.5 - 3.5 * i - 0.1 * i * i - bowl(x) * (6 + 5 * t) + 0.9 * noise(x * 0.07 + i * 0.35, i * 0.4) * (1 + t) + (right * right + left * left) * 6); };
/** A colour as it looks from across the hollow. */
const far = (c: number, k: number) => new Color(c).lerp(new Color(0x4a78b8), k).getHex();
/** Where flights of steps lead up the far bank. */
const STEPS = [13, 58, 95, 150, -36];
const LEFT = -96, RIGHT = 208, N = 132;
export function bank(k: Build) {
  // Air lies between: with the full colours of the walk nobody could tell at once which stripe is ground.
  const P = C.panes.map(c => far(c, 0.55)), S = C.stone.map(c => far(c, 0.4)), r = rng(11), X = (j: number) => LEFT + ((RIGHT - LEFT) * j) / N;
  for (let i = 0; i < SEATS; i++) { const y = seatY(i), s = S[i % 3], last = i === SEATS - 1, down = STEP + (i ? 0 : 2.4), top = (x: number) => y + seatUp(i, x);
    for (let j = 0; j < N; j++) { const a = X(j), b = X(j + 1), za = seatZ(i, a), zb = seatZ(i, b), ba = last ? za - 40 : seatZ(i + 1, a), bb = last ? zb - 40 : seatZ(i + 1, b), ya = top(a), yb = top(b);
      k.quad([[a, ya - down - 0.3, za], [b, yb - down - 0.3, zb], [b, yb, zb], [a, ya, za]], s, WALL); if (last) k.quad([[a, ya, za], [b, yb, zb], [b, yb - 3, bb], [a, ya - 3, ba]], C.grass, LEAF, 0.02); }
    if (last) continue; const cols = [[0, 1, 3, 2], [1, 0, 3, 0], [3, 2, 0, 1], [0, 3, 1, 0], [2, 1, 0, 3]][i % 5], from = i * 3; let turn = 0;
    // One small sea after the other, a low kerb between them. Where one is quite full a thread of it has run down to the next, and fallen asleep there.
    let x = LEFT; while (x < RIGHT) { const w = 17 + r() * r() * 52, x1 = Math.min(RIGHT, x + w), col = P[cols[(turn++ + from) % 4]], edge = (q: number) => seatZ(i, q); pane(k, x, x1, y, edge, q => seatZ(i + 1, q), col, { nz: 1, nx: Math.ceil((x1 - x) / 2.4), hem: 0.24, h: 0.4, rise: 0.36, lift: q => seatUp(i, q) }); const m = x1 + 0.45; k.box(0xc8b0ff, 0.5, 0.62, Math.abs(seatZ(i + 1, m) - seatZ(i, m)), m, top(m), (seatZ(i, m) + seatZ(i + 1, m)) / 2, 0, 0.04); 
      for (let n = Math.floor(w / 15 + r()); n > 0 && i; n--) { const q = x + 2 + r() * (x1 - x - 4), v = 0.3 + r() * 0.34; pane(k, q - v, q + v, y, u => seatZ(i, u) + 0.1, u => seatZ(i, u) - 0.4, col, { nz: 1, nx: 6, hem: STEP * 1.02, h: 0.4, lift: u => seatUp(i, u) }); } x = x1 + 0.9; } }
  const at = (i: number, x: number, z: number, f: (x: number, y: number, z: number) => void) => f(x, seatY(i) + seatUp(i, x) + 0.32, z);
  // Sheds with one window awake, small pointed trees, steps up the middle of it.
  const free: number[][] = []; for (let n = 0; n < 88; n++) { const i = 1 + Math.floor(r() * (SEATS - 2)), x = LEFT + 14 + r() * (RIGHT - LEFT - 28), z = seatZ(i + 1, x) + 1.2; if (free.some(f => Math.hypot(f[0] - x, (f[1] - z) * 1.3) < 8.5) || STEPS.some(q => Math.abs(q + 4.4 * Math.sin(i * 0.36) - x) < 4.4)) continue; free.push([x, z]); const s = 0.95 + r() * 0.35 + i * 0.03;
    if (n % 5 < 2) at(i, x, z + 0.3, (a, b, c) => shed(k, a, b, c, s * 1.15, r() < 0.7 ? C.roof : 0x2ab0a8, r() < 0.6 ? 0xfff0d8 : C.stoneLight, r() < 0.2 ? 0 : seatY(i) / 24)); else for (let q = 0, m = 1 + Math.floor(r() * 2.4); q < m; q++) at(i, x + q * 1.5 - 0.7, z + r() * 0.8, (a, b, c) => pointed(k, a, b, c, s * (0.85 + r() * 0.5), r() < 0.55 ? C.grass : 0x7ad8a0)); }
  for (const x0 of STEPS) for (let i = 1; i < SEATS; i++) for (let j = 0; j < 4; j++) { const x = x0 + 4.4 * Math.sin(i * 0.36), z = seatZ(i, x) + 1.3 - j * 0.42; k.box(0xe4d4ff, 2.7, STEP / 4 + 0.02, 0.6, x, seatY(i) + seatUp(i, x) - STEP + (j * STEP) / 4 + 0.02, z, 0, 0.05); }
  // The way the sea takes when it runs up the stairs: over every step, and across the terrace to the next.
  for (const [n, x0] of STEPS.entries()) for (let i = 1; i < SEATS; i++) { const x = x0 + 4.4 * Math.sin(i * 0.36), xb = x0 + 4.4 * Math.sin((i + 1) * 0.36), z = seatZ(i, x), y0 = seatY(i) + seatUp(i, x), z1 = i < SEATS - 1 ? seatZ(i + 1, xb) + 1.5 : z - 3, w = 1.45, col = P[n % 2 ? 1 : 0], f = (u: number, v: number) => { const k = Math.min(1, v / 0.55), q = Math.max(0, (v - 0.55) / 0.45), X = x + (xb - x) * q, W = w * (1 + 0.5 * Math.sin(q * Math.PI)); return [X + (u - 0.5) * 2 * W, y0 - STEP * (1 - k) + 0.34 + 0.08 * Math.sin(u * Math.PI), z + 1.75 - k * 2.1 + (z1 - z + 0.35) * q]; }; k.skin(f, 4, 7, col, RUNS, 0.12, false, (a, b) => [a / 4, (i * 7 + b) * 0.55]); }
  // On the ridge a row of them against the light.
  for (let n = 0; n < 24; n++) { const x = LEFT + 10 + n * 11.6 + r() * 6, i = SEATS - 1, z = seatZ(i, x) - 2 - r() * 4; at(i, x, z, (a, b, c) => { if (r() < 0.24) shed(k, a, b - 0.4, c, 2, C.roof, 0xfff0d8, 0.95); else pointed(k, a, b - 0.4, c, 1.3 + r() * 0.9, r() < 0.5 ? C.grass : 0x3aa088); }); }
}
/** `lit`: when on the sea's way up its window goes on (0 to 1). */
export function shed(k: Build, x: number, y: number, z: number, s: number, roof: number, wall: number, lit: number) {
  k.push(x, y, z, 0, s); k.box(wall, 2.2, 1.5, 1.7, 0, 0, 0, PLASTER, 0.05); k.cut(wall, [[-1.1, 1.5], [1.1, 1.5], [0, 2.45]], 0.85, 1.6, PLASTER, 0.05); for (const e of [-1, 1]) { const q = [[e * 1.42, 1.28, 1.08], [0, 2.62, 1.08], [0, 2.62, -1], [e * 1.42, 1.28, -1]]; k.quad(e < 0 ? q : [q[1], q[0], q[3], q[2]], roof, TILES, 0.04); }
  k.order = lit; k.win(-0.42, 0.5, 0.85, 0.55, 0.6, C.lamp, 1.1, 0xfff4e0, 0x6a4a70); k.order = 0; k.box(0x7a3a50, 0.5, 0.95, 0.06, 0.5, 0, 0.88, PLANK); k.box(wall, 0.34, 0.9, 0.34, 0.6, 1.9, -0.3, PLASTER, 0.05); k.turn(roof, [[0.32, 0], [0.001, 0.36]], 0.6, 2.8, -0.3, 5, TILES, 0.04); k.pop();
}
export const pointed = (k: Build, x: number, y: number, z: number, s: number, c: number) => { k.turn(C.wood, [[0.12, 0], [0.09, 0.6]], x, y, z, 5); k.turn(c, [[0.12, 0.35], [0.62, 0.75], [0.7, 1.35], [0.42, 2.5], [0.001, 3.5]].map(q => q.map(v => v * s)), x, y, z, 7, LEAF, 0.03); };
/** A tuft of grass, or a small fern in a joint. */
export const tuft = (k: Build, x: number, y: number, z: number, s: number, c: number, seed: number) => { for (let i = 0; i < 5; i++) { const a = r2(seed, i), b = r2(i + 3, seed); k.blade(x + (a - 0.5) * 0.4 * s, y, z + (b - 0.5) * 0.25, (0.3 + 0.4 * b) * s, 0.045 * s, (a - 0.5) * 0.6 * s, 0.1, c, 0xb8f0b0); } };

/** The walk itself: every block of the level that he can stand on or see cut open. */
export function walk(k: Build, g: Glow[]) {
  const own = new Set([SLAB, ...JETTY]), all = level.solids.filter((o, i) => o.kind === 'ground' && i < CROWN0 && !own.has(i) && o.y < 9), top = (o: { y: number; h: number }) => o.y + o.h;
  // The big wall at the left is a gatepost of the hill: it ends above the picture.
  for (const [n, o] of all.entries()) { const y1 = top(o), base = deep(S[n % 3]), x0 = o.x, x1 = o.x + o.w, y0 = Math.max(o.y, -11); if (y1 < y0) continue;
    k.quad([[x0, y0, FRONT], [x1, y0, FRONT], [x1, y1, FRONT], [x0, y1, FRONT]], base, WALL); }
  // Its tops: flags of pale stone, with a lip that catches the light.
  const tops: [number, number, number][] = [[-7, 8, H.landing], [8, 10, 3.6], [10, 12, 1.8], [12, 14, 0], [16.5, 21, 0], [21, 28, 1.2], [28, 40, 2.4], [40, 47, 3.6], [47, 53, 4.8], [56, 78, 4.8], [78, 88, 8.4], [88, 116, 9.6]];
  tops.forEach(([a, b, y], i) => { const next = tops[i + 1], up = next && next[2] > y ? next[2] : y; k.quad([[a, y, FRONT + 0.1], [b, y, FRONT + 0.1], [b, y, BACK], [a, y, BACK]], C.stoneLight, FLAGS, 0.03); k.box(0xd8c4ff, b - a, 0.2, 0.36, (a + b) / 2, y - 0.2, FRONT + 0.02, PLASTER, 0.07); void up;
    // The step up to the next one, seen from the left.
    if (next && next[2] > y && next[0] === b) k.quad([[b, y, BACK], [b, y, FRONT], [b, next[2], FRONT], [b, next[2], BACK]], S[i % 3], WALL); });
  for (const [a, b, y] of tops) if (y < 9 && y > 0.5) k.quad([[a, y, BACK], [b, y, BACK], [b, y - 3, BACK - 0.6], [a, y - 3, BACK - 0.6]], S[1], WALL);
  // The panes he wades through.
  level.waters.forEach((w, i) => pane(k, w.x, w.x + w.w, w.y, () => FRONT, () => BACK + 0.2, P[[0, 3, 0, 1, 0, 3][i % 6]], { nz: 6, hem: 0.62, nx: Math.ceil(w.w / 0.55) }));
  culvert(k, g);
  // Niches in the high wall, and in each one a little sea.
  for (let n = 0; n < 19; n++) { const x = n < 7 ? 58.8 + n * 3 : 79.6 + (n - 7) * 3.1, t = n < 7 ? 4.8 : x < 88 ? 8.4 : 9.6, h = n % 2 ? 1.5 : 1.9, y = t - 1.1 - h - (n % 3) * 0.25, W = 0.74; if (x > 115) break; const a: number[][] = [[x - W, y], [x + W, y]]; for (let i = 0; i <= 8; i++) { const A = (i / 8) * Math.PI; a.push([x + Math.cos(A) * W, y + h - W + Math.sin(A) * W]); }
    const rim = a.map(q => [x + (q[0] - x) * 1.24, y + (q[1] - y) * 1.09 - 0.1]); k.cut(0xb898f4, rim, FRONT + 0.05, 0.06, PLASTER, 0.04); k.cut(0x2c1a58, a, FRONT + 0.07, 0, BRICK, 0.03); pane(k, x - W + 0.02, x + W - 0.02, y, () => FRONT + 0.1, () => FRONT + 0.02, P[(n * 3) % 4], { h: 0.3, hem: 0.3 + 0.34 * r2(n, 2), nx: 12, nz: 1, sway: 0.3 }); if (n % 3 === 1) { k.lamp(x + (n % 2 ? 0.3 : -0.3), y + 0.3, FRONT + 0.02, C.lamp, 0.72, 0x4a3080, 1.4); g.push({ x, y: y + 0.6, z: FRONT + 0.3, s: 1.3, c: 0xffe070, a: 0.3, live: 0.3 }); } }
  // And the ways up it that the sea takes when it is asked: up a little, along a joint, up again, like stairs. Nobody sees them before.
  for (let n = 0; n < 17; n++) { const x0 = n < 8 ? 89.3 + n * 2.35 : n < 12 ? 79.4 + (n - 8) * 2.3 : 58.2 + (n - 12) * 4.4, t = n < 8 ? 9.62 : n < 12 ? 8.42 : 4.82, W = 0.75 + 0.5 * r2(n, 7), col = P[[1, 0, 3, 0][n % 4]], y0 = -5; k.skin((u, v) => [x0 + (u - 0.5) * 2 * W, y0 + (t - y0) * v, FRONT + 0.1 + 0.08 * Math.sin(u * Math.PI)], 4, 4, col, RUNS, 0.45, false, (a, b) => [a / 4, y0 + ((t - y0) * b) / 4]);
    k.skin((u, v) => [x0 + (u - 0.5) * 2 * W, t + 0.05, FRONT + 0.12 - v * 5], 4, 3, col, RUNS, 0.45, false, (a, b) => [a / 4, t + (b * 5) / 3]); }
  // Things that grow out of the joints.
  for (let n = 0; n < 150; n++) { const q = tops[Math.floor(r2(n, 1) * tops.length)], x = q[0] + 0.3 + r2(n, 2) * (q[1] - q[0] - 0.6); if (r2(n, 3) < 0.62) tuft(k, x, q[2], BACK + 0.3 + r2(n, 4) * 0.8, 1.3, C.grass, n); else tuft(k, x, q[2] - 0.7 - r2(n, 5) * 2.4, FRONT + 0.05, 0.9, 0x3aa880, n); }
}
/** The wells, the pipe, the cistern: a brick vault, open to us, with sleeping sea on its floor. */
function culvert(k: Build, g: Glow[]) {
  const { well: W, last: E, high: A, room: B, under: Q } = PIPE, Z = -2.6, back = (x0: number, x1: number, y0: number, y1: number) => k.quad([[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]], 0x6a4ab8, BRICK, 0.05), under = (x0: number, x1: number, y: number) => k.quad([[x0, y, Z], [x1, y, Z], [x1, y, FRONT], [x0, y, FRONT]], 0x5a3aa0, BRICK), floor = (x0: number, x1: number, y: number) => k.quad([[x0, y, FRONT], [x1, y, FRONT], [x1, y, Z], [x0, y, Z]], 0x9a7ae0, FLAGS, 0.04), side = (x: number, y0: number, y1: number, way: number) => k.quad(way > 0 ? [[x, y0, FRONT], [x, y0, Z], [x, y1, Z], [x, y1, FRONT]] : [[x, y0, Z], [x, y0, FRONT], [x, y1, FRONT], [x, y1, Z]], 0x7a58c8, BRICK, 0.03);
  back(W[0], W[1], A[3], 4.8); back(A[0], A[1], A[2], A[3]); back(B[0], B[1], B[2], B[3]); back(E[0], Q[1], Q[2], Q[3]); back(E[0], E[1], Q[3], 0);
  floor(A[0], A[1], A[2]); floor(E[0], B[1], B[2]); under(A[0], W[0], A[3]); under(B[0], B[1], B[3]); under(E[1], Q[1], Q[3]);
  side(W[1], A[2], 4.8, -1); side(W[0], A[3], 4.8, 1); side(B[1], B[2], A[2], -1); side(B[1], A[3], B[3], -1); side(B[0], Q[3], B[3], 1); side(E[0], Q[2], 0, 1); side(E[1], Q[3], 0, -1);
  // A rim of light stone round every opening, so that the way of the water can be read at a glance.
  const rim: number[][][] = [[[E[0], 0], [E[0], Q[2]], [B[1], B[2]], [B[1], A[2]], [W[1], A[2]], [W[1], 4.8]], [[E[1], 0], [E[1], Q[3]], [B[0], Q[3]], [B[0], B[3]], [B[1], B[3]], [B[1], A[3]], [W[0], A[3]], [W[0], 4.8]]]; for (const l of rim) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], w = Math.abs(a[0] - b[0]) + 0.26, h = Math.abs(a[1] - b[1]) + 0.26; k.box(0xb898f4, w, h, 0.22, (a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.13, FRONT + 0.03, PLASTER, 0.05); }
  // Ribs of the vault, and a lamp somebody left there.
  for (const x of [43.4, 47, 50.6]) k.box(0x8a68d8, 0.4, A[3] - A[2], 0.3, x, A[2], Z + 0.1, BRICK, 0.04); for (const x of [30.6, 34, 37.4]) k.box(0x8a68d8, 0.5, B[3] - B[2], 0.3, x, B[2], Z + 0.1, BRICK, 0.04); for (const x of [18.6, 22, 25.4]) k.box(0x8a68d8, 0.4, Q[3] - Q[2], 0.3, x, Q[2], Z + 0.1, BRICK, 0.04);
  for (const [x, y] of [[49, A[3] - 0.75], [35.7, B[3] - 0.9], [20.2, Q[3] - 0.75]]) { k.beam(0x4a3080, [x, y + 0.6, -1.6], [x, y + 0.9, -1.6], 0.03); k.lamp(x, y, -1.6, C.lamp, 0.9, 0x4a3080, 1.4); g.push({ x, y: y + 0.2, z: -1.4, s: 2.2, c: 0xffe070, a: 0.28, live: 0.4 }); }
}
void CLOTH; void GLASS; void PLANK; void mixed;
