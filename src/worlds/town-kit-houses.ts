/** Town kit: roofs, closed houses with two front doors, houses far away, and rooms cut open like those of a dolls' house. How to use it is written in town-kit.ts. */
import { rng } from '../art';
import { BRICK, COBBLE, FLAME, GLAZE, LAMP, LEAVES, PAPER, PLAIN, PLANK, PLASTER, PORT, SHUTTER, SWAY, TILES, type Kit } from './town-kit';

type P = number[];
export const CREAM = 0xffe8c8, WOOD = 0x8a4a3a, DARK = 0x4a2430, AMBER = 0xffa63a, PEARL = 0xfff0dc;
const SHUTTERS = [0x138a78, 0x2450c0, 0xb8204a, 0xe8852e, 0x4a8a3a], BLOOMS = [0xff6a5a, 0xffd050, 0xfff0e0, 0xf06aa0];

/** One slope of a roof: rows of tiles, hollow, its ends drawn up a little like the ends of a boat. From the ridge (`h`, at `zr`) to the eave (`ey`, at `ze`). `R`: half its width. */
export function slope(k: Kit, R: number, h: number, ey: number, zr: number, ze: number, up: number, tile: number, nx = 12, ny = 5, kind = TILES) {
  const front = ze > zr, at = (u: number, v: number): P => { const e = Math.max(0, Math.abs(u) - 0.5) / 0.5; return [u * (R + 0.22 * v), h + (ey - h) * (1 - Math.pow(1 - v, 1.5)) + up * e * e * (1 - 0.5 * v) - 0.10 * (1 - u * u) * (1 - v), zr + (ze - zr) * v]; };
  k.grid(Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => at((front ? 1 : -1) * (-1 + (2 * i) / nx), 1 - j / ny))), tile, kind, 0, false, [R * 1.3, 0]);
}
/** A whole roof with its ridge along x. `y`: its eaves. `z`: the front wall, `d`: how deep the house is. */
export function roof(k: Kit, x: number, y: number, z: number, w: number, d: number, rise: number, tile: number, wall: number, o: { over?: number; up?: number; near?: boolean } = {}) {
  const near = o.near !== false, over = o.over ?? 0.42, up = o.up ?? 0.3, R = w / 2 + 0.28, W = w / 2, zr = z - d / 2, h = y + rise, e = y - over * 0.55; k.push(x, 0, 0);
  slope(k, R, h, e, zr + 0.02, z + over, up, tile, near ? 12 : 6, near ? 5 : 2); slope(k, R, h, e, zr - 0.02, z - d - over, up, tile, near ? 6 : 4, near ? 2 : 1);
  // The gables follow the hollow of the slopes, a hand under the tiles.
  const n = near ? 6 : 3, top = (v: number) => { const a = Math.max(0, W / (R + 0.22 * v) - 0.5) / 0.5; return h + (e - h) * (1 - Math.pow(1 - v, 1.5)) + up * a * a * (1 - 0.5 * v) - 0.13; };
  for (const [ze, zw] of [[z + over, z], [z - d - over, z - d]]) for (let i = 0; i < n; i++) { const v = (j: number) => ((j / n) * (zw - zr)) / (ze - zr), a = zr + (zw - zr) * (i / n), b = zr + (zw - zr) * ((i + 1) / n), q = [[a, v(i)], [b, v(i + 1)]].sort((l, r) => l[0] - r[0]); for (const s of [-1, 1]) { const X = s * W, [[z0, v0], [z1, v1]] = q, lo = y - 0.3, P = [[X, lo, z1], [X, lo, z0], [X, Math.max(lo, top(v0)), z0], [X, Math.max(lo, top(v1)), z1]]; k.quad(s > 0 ? P : [P[1], P[0], P[3], P[2]], wall, PLASTER); } }
  // Its under side, a board along the eave, and a round tile along the ridge with a small knob at each end.
  k.quad([[-R, e - 0.06, z - 0.02], [R, e - 0.06, z - 0.02], [R + 0.2, e - 0.02 + up * 0.5, z + over], [-R - 0.2, e - 0.02 + up * 0.5, z + over]].reverse(), DARK, PLAIN); if (!near) { k.box(CREAM, w * 0.6, 0.1, 0.26, 0, h - 0.14, zr, 0, 0, 1, 'ft'); k.pop(); return; }
  const line = (v: number, y0: number, z0: number) => Array.from({ length: 9 }, (_, i) => { const u = -1 + i / 4, q = Math.max(0, Math.abs(u) - 0.5) / 0.5; return [u * (R + 0.22 * v), y0 + up * q * q * (1 - 0.5 * v) - 0.10 * (1 - u * u) * (1 - v), z0]; });
  k.rope(CREAM, line(0, h + 0.02, zr), 0.105, 12, 6); k.rope(CREAM, line(1, e - 0.05, z + over), 0.055, 12, 5); for (const s of [-1, 1]) k.turn(CREAM, [[0.07, 0], [0.09, 0.1], [0.17, 0.24], [0.13, 0.4], [0.001, 0.5]], s * R, h + up - 0.02, zr, 8);
  k.pop();
}
/** A chimney with its cap: `x`, `y`, `z` where it leaves the roof. */
export function chimney(k: Kit, x: number, y: number, z: number, h: number, body: number, cap: number, s = 1) {
  k.push(x, y, z, 0, s); k.box(body, 0.56, h + 0.9, 0.56, 0, -0.9, 0, BRICK, 0, 0.86); k.box(CREAM, 0.68, 0.13, 0.68, 0, h, 0); for (const u of [-0.2, 0.2]) k.box(DARK, 0.07, 0.3, 0.07, u, h + 0.13, 0.18); k.box(DARK, 0.34, 0.26, 0.34, 0, h + 0.13, 0); k.turn(cap, [[0.52, 0], [0.4, 0.14], [0.14, 0.42], [0.001, 0.62]], 0, h + 0.4, 0, 8, TILES); k.pop();
}
/** A lantern: its foot at (x, y, z). `kind`: LAMP goes out under the sea, PORT comes on when the sea is there, FLAME does not mind. */
export function lantern(k: Kit, x: number, y: number, z: number, s = 1, kind = LAMP, glow = 2, light = AMBER) {
  k.push(x, y, z, 0, s); k.turn(light, [[0.06, 0], [0.15, 0.06], [0.17, 0.3], [0.08, 0.4]], 0, 0, 0, 8, kind, glow); k.turn(DARK, [[0.001, -0.04], [0.12, -0.03], [0.12, 0.03]], 0, 0, 0, 8); k.turn(DARK, [[0.24, 0.36], [0.16, 0.46], [0.05, 0.56], [0.03, 0.66]], 0, 0, 0, 8); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.beam(DARK, [Math.sin(a) * 0.16, 0, Math.cos(a) * 0.16], [Math.sin(a) * 0.18, 0.38, Math.cos(a) * 0.18], 0.016, 0.016, 4); } k.pop();
}
/** A front door in a wall whose face is at `z`; `y` its step. */
export function door(k: Kit, x: number, y: number, z: number, col: number, o: { w?: number; h?: number; frame?: number; light?: number; kind?: number } = {}) {
  const w = o.w ?? 0.95, h = o.h ?? 1.85, W = w / 2, f = o.frame ?? CREAM; k.box(f, w + 0.34, h + 0.12, 0.12, x, y, z + 0.06, 0, 0, 1, 'frlt'); k.arch(f, x - W - 0.17, x + W + 0.17, y + h + 0.1, y + h + 0.12, z + 0.12, 0.12, 0, 2, 0.02);
  k.box(col, w, h, 0.1, x, y, z + 0.12, PLANK, 0, 1, 'f'); const N = 8; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI, b = ((i + 1) / N) * Math.PI, r = W + 0.17, q = W; k.quad([[x, y + h, z + 0.14], [x + Math.cos(a) * q, y + h + Math.sin(a) * q * 0.75, z + 0.14], [x + Math.cos(b) * q, y + h + Math.sin(b) * q * 0.75, z + 0.14], [x, y + h, z + 0.14]], o.light ?? AMBER, o.kind ?? LAMP, i % 2 ? 1.0 : 0.72); k.quad([[x + Math.cos(a) * r, y + h + Math.sin(a) * r * 0.8, z + 0.1], [x + Math.cos(b) * r, y + h + Math.sin(b) * r * 0.8, z + 0.1], [x + Math.cos(b) * r, y + h + 0.12 + Math.sin(b) * r * 0.8, z], [x + Math.cos(a) * r, y + h + 0.12 + Math.sin(a) * r * 0.8, z]], f); k.quad([[x + Math.cos(a) * q, y + h + Math.sin(a) * q * 0.75, z + 0.13], [x + Math.cos(a) * r, y + h + Math.sin(a) * r * 0.8, z + 0.13], [x + Math.cos(b) * r, y + h + Math.sin(b) * r * 0.8, z + 0.13], [x + Math.cos(b) * q, y + h + Math.sin(b) * q * 0.75, z + 0.13]], f); }
  k.box(0xffd080, 0.09, 0.09, 0.09, x + W * 0.62, y + h * 0.48, z + 0.2); k.box(0x000000, w * 0.4, 0.06, 0.02, x, y + h * 0.36, z + 0.18, 0, 0, 1, 'f'); k.box(f, w + 0.6, 0.12, 0.42, x, y - 0.02, z + 0.2);
}
/** A window whose shutters are closed for the night and open in First Morning. */
export function shuttered(k: Kit, x: number, y: number, z: number, w: number, h: number, light: number, lit: number, seed: number, col: number) {
  k.win(x, y, z, w, h, light, lit, seed); const W = w / 2 + 0.04; for (const s of [-1, 1]) { k.moving(SHUTTER, x + s * W, y, z + 0.16, s < 0 ? 0.2 : 0.7); const x0 = s < 0 ? x - W : x + 0.01, x1 = s < 0 ? x - 0.01 : x + W; k.box(col, x1 - x0, h + 0.1, 0.05, (x0 + x1) / 2, y - 0.05, z + 0.18, PLANK); k.quad([[(x0 + x1) / 2 - 0.05, y + h * 0.62, z + 0.21], [(x0 + x1) / 2 + 0.05, y + h * 0.62, z + 0.21], [(x0 + x1) / 2 + 0.05, y + h * 0.74, z + 0.21], [(x0 + x1) / 2 - 0.05, y + h * 0.74, z + 0.21]], light, FLAME, lit > 0 ? 0.9 : 0); k.still(); }
}
/** A box of flowers under a window. */
export function flowerBox(k: Kit, x: number, y: number, z: number, w: number, r: () => number) { k.box(0xb8583a, w, 0.2, 0.22, x, y, z + 0.12, PLANK); const n = Math.round(w / 0.2); for (let i = 0; i < n; i++) { const q = x - w / 2 + ((i + 0.5) / n) * w; k.ball(i % 2 ? 0x3f9a4a : 0x2a7a4a, 0.11 + r() * 0.05, q, y + 0.24 + r() * 0.05, z + 0.14, LEAVES, 0, 0.9, 5); if (r() < 0.6) k.ball(BLOOMS[Math.floor(r() * 4)], 0.055, q + 0.03, y + 0.34 + r() * 0.05, z + 0.22, 0, 0.25, 1, 5); } }
/** Hangs from its nail in the wall and sways a little: what is made in this house. 0 pretzel, 1 fish, 2 key, 3 boot, 4 moon, 5 scissors. */
export function trade(k: Kit, x: number, y: number, z: number, what: number, col = 0xffc04a) {
  k.beam(DARK, [x, y, z], [x, y, z + 0.9], 0.03); k.moving(SWAY, x, y, z + 0.5, 0.3); for (const s of [-0.2, 0.2]) k.beam(DARK, [x, y, z + 0.5 + s], [x, y - 0.18, z + 0.5 + s], 0.012); k.push(x, y - 0.52, z + 0.55); const g = 0.28;
  if (what === 0) { k.rope(col, Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * 6.283; return [0.32 * Math.sin(t), 0.2 * Math.sin(2 * t) * Math.cos(t * 0.5) + 0.1 * Math.cos(t), 0]; }), 0.06, 24, 6, 0, g); } else if (what === 1) { k.ball(col, 0.3, -0.04, 0, 0, 0, g, 0.55, 10, 0.3); k.cut(col, [[0.2, 0], [0.42, 0.18], [0.36, 0], [0.42, -0.18]], 0.03, 0.06, 0, g); } else if (what === 2) { k.rope(col, Array.from({ length: 9 }, (_, i) => [0.13 * Math.sin(i * 0.785), 0.2 + 0.13 * Math.cos(i * 0.785), 0]), 0.04, 16, 6, 0, g); k.beam(col, [0, 0.08, 0], [0, -0.3, 0], 0.035, 0.035, 6, 0, g); k.box(col, 0.15, 0.06, 0.05, 0.08, -0.28, 0, 0, g); k.box(col, 0.11, 0.06, 0.05, 0.06, -0.16, 0, 0, g); } else if (what === 3) { k.cut(col, [[-0.16, 0.26], [-0.16, -0.24], [0.28, -0.24], [0.26, -0.08], [0.06, 0], [0.06, 0.26]].reverse(), 0.05, 0.1, 0, g); } else if (what === 4) { k.cut(col, Array.from({ length: 13 }, (_, i) => { const t = -1.9 + (i / 6) * 1.9; return i <= 6 ? [0.3 * Math.cos(t + 1.571) * -1, 0.3 * Math.sin(t + 1.571)] : [0.14, 0.3 * (1 - ((i - 6) / 6) * 2) * 0.8]; }), 0.04, 0.08, 0, g); } else { for (const s of [-1, 1]) { k.beam(col, [s * 0.12, -0.28, 0], [-s * 0.1, 0.24, 0], 0.035, 0.02, 5, 0, g); k.ball(col, 0.09, s * 0.14, -0.3, 0, 0, g, 1, 7, 0.4); } }
  k.pop(); k.still();
}
/** A landing stage before an upstairs door: boards, two posts down to the ground, a lamp that comes on with the sea. `y`: its top. */
export function jetty(k: Kit, x: number, y: number, z: number, w: number, d: number, foot: number, o: { lamp?: -1 | 0 | 1; rail?: boolean } = {}) {
  k.box(0xb8683a, w, 0.14, d, x, y - 0.14, z + d / 2, PLANK); k.box(CREAM, w + 0.06, 0.05, 0.06, x, y - 0.13, z + d, 0, 0, 1, 'fu'); for (const s of [-1, 1]) { k.beam(0x6a3428, [x + s * (w / 2 - 0.12), foot, z + d - 0.14], [x + s * (w / 2 - 0.12), y - 0.1, z + d - 0.14], 0.075, 0.065); k.timber(0x6a3428, [x + s * (w / 2 - 0.12), y - 0.9, z + 0.06], [x + s * (w / 2 - 0.5), y - 0.14, z + 0.06], 0.08); }
  if (o.rail) for (const s of [-1, 1]) { for (const q of [0.2, d - 0.1]) k.beam(0x6a3428, [x + s * (w / 2 - 0.06), y, z + q], [x + s * (w / 2 - 0.06), y + 0.62, z + q], 0.035); k.beam(CREAM, [x + s * (w / 2 - 0.06), y + 0.62, z + 0.1], [x + s * (w / 2 - 0.06), y + 0.62, z + d], 0.035); }
  if (o.lamp !== 0) { const s = o.lamp ?? 1, X = x + s * (w / 2 - 0.12); k.beam(DARK, [X, y, z + d - 0.14], [X, y + 1.5, z + d - 0.14], 0.035); k.rope(DARK, [[X, y + 1.5, z + d - 0.14], [X - s * 0.1, y + 1.72, z + d - 0.14], [X - s * 0.32, y + 1.66, z + d - 0.14]], 0.03, 6, 5); k.moving(SWAY, X - s * 0.32, y + 1.66, z + d - 0.14, (x * 0.13) % 0.9 < 0 ? 0.4 : (x * 0.13) % 0.9); lantern(k, X - s * 0.32, y + 1.0, z + d - 0.14, 1, PORT, 2.1); k.still(); }
}

export interface HouseLook {
  /** the middle of its front, on the ground */ x: number; y: number; /** the front wall; it goes back from there */ z: number; w: number; /** up to the eaves */ h: number; /** from there to the ridge (0.55 of its depth) */ rise?: number; d?: number; tile: number; wall: number;
  /** how high over its foot the sea will stand. What the sea reaches is glazed, and there is a second front door with a jetty 0.3 above it */ sea?: number; lit?: number; seed?: number; light?: number; shutters?: number; /** what is made here (`trade`) */ sign?: number; /** no street door, no upstairs door */ shut?: boolean; /** a small window in the roof */ dormer?: boolean; chimneys?: number; /** how far its posts go down */ foot?: number }
/** A house near by, closed: front door on the street, front door upstairs, windows left alight, shutters that open in the morning. About 900 triangles for one of 4 by 8. */
export function house(k: Kit, o: HouseLook) {
  const r = rng((o.seed ?? 1) * 7919 + 13), d = o.d ?? 3.4, rise = o.rise ?? d * 0.55, W = o.w / 2, wet = o.sea && o.sea < o.h + rise ? Math.min(o.sea, o.h) : 0, lit = o.lit ?? 0.7, light = o.light ?? AMBER, sh = o.shutters ?? SHUTTERS[Math.floor(r() * 5)], G = 0.03, z = 0; k.push(o.x, o.y, o.z);
  const wrap = (y0: number, y1: number, c: number, kind: number, g = 0) => { const X = W + g; k.quad([[-X, y0, z + g], [X, y0, z + g], [X, y1, z + g], [-X, y1, z + g]], c, kind, 0, 1, [0, kind === PLASTER ? y0 : 0]); k.quad([[X, y0, z + g], [X, y0, z - d], [X, y1, z - d], [X, y1, z + g]], c, kind, 0, 0.86); k.quad([[-X, y0, z - d], [-X, y0, z + g], [-X, y1, z + g], [-X, y1, z - d]], c, kind, 0, 0.86); };
  if (wet) { wrap(0, wet, o.tile, GLAZE); wrap(wet, o.h, o.wall, PLASTER); wrap(wet - 0.08, wet + 0.08, PEARL, PLAIN, G); } else wrap(0, o.h, o.wall, PLASTER); wrap(0, 0.36, 0x8a5a6a, BRICK, 0.06);
  const n = Math.max(1, Math.round(o.w / 1.65)), at = (i: number) => ((i + 0.5) / n) * o.w - W, pick = Math.floor(r() * n), up = n > 1 ? (pick + 1 + Math.floor(r() * (n - 1))) % n : pick, step = wet ? wet + 0.3 : -9;
  if (!o.shut) { door(k, at(pick), 0.12, z, [0xe84a30, 0x1a7a6a, 0xd88a20, 0x2a50b0][Math.floor(r() * 4)]); lantern(k, at(pick) + 0.86, 1.85, z + 0.24, 0.8, LAMP, 2); k.beam(DARK, [at(pick) + 0.86, 2.42, z], [at(pick) + 0.86, 2.42, z + 0.26], 0.025);
    if (wet && step + 1.4 < o.h + 0.6) { door(k, at(up), step, z, [0xff6a4a, 0xf0b030, 0x30a090][Math.floor(r() * 3)], { kind: PORT, h: Math.min(1.75, o.h - step - 0.35) }); jetty(k, at(up), step, z, 1.9, 1.15, o.foot ?? 0, { lamp: up > pick ? 1 : -1 }); } }
  // Windows, storey by storey.
  let j = 0; for (let y = 0.95; y + 1.35 < o.h; y += 1.95, j++) for (let i = 0; i < n; i++) {
    const x = at(i); if (!o.shut && (i === pick && y < 1.5 || wet && i === up && y + 1.4 > step - 0.3 && y < step + 2.1)) continue; const on = r() < lit, s = Math.floor(r() * 60), ww = 0.72, hh = 1.12;
    if (r() < 0.34) shuttered(k, x, y, z, ww, hh, light, on ? 1.5 : 0.9, s, sh); else k.win(x, y, z, ww, hh, light, on ? 1.45 : 0, s); if (r() < 0.24 && (!wet || y > wet)) flowerBox(k, x, y - 0.28, z + 0.12, ww + 0.2, r);
  }
  if (o.sign !== undefined) trade(k, at(pick) - 0.95, 2.75, z, o.sign);
  roof(k, 0, o.h, z, o.w, d, rise, o.tile, o.wall); if (o.dormer) { const x = at(Math.floor(r() * n)) * 0.6, y = o.h + rise * 0.22; k.box(o.wall, 1, 0.95, 1.2, x, y, z - 0.75, PLASTER, 0, 1, 'frl'); k.win(x, y + 0.14, z - 0.15, 0.52, 0.62, light, r() < 0.8 ? 1.5 : 0, 7); roof(k, x, y + 0.95, z - 0.15, 1.05, 1.2, 0.5, o.tile, o.wall, { over: 0.2, up: 0.1, near: false }); }
  for (let i = 0; i < (o.chimneys ?? 1 + Math.floor(r() * 2)); i++) chimney(k, (i ? 0.27 : -0.3) * o.w + (r() - 0.5) * 0.4, o.h + rise * 0.8, z - d * 0.62, 0.5 + r() * 0.9, i ? 0xb86a58 : o.wall, i ? o.tile : 0xb8583a);
  k.pop();
}
/** A house far away: walls to `h`, a roof, windows of two triangles each. About 60 triangles and 2 for each window. `y`: its foot; its wall goes on 6 below that. */
export function farHouse(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, wall: number, tile: number, light: number, r: () => number, lit = 0.6, glow = 1.25, turn = 0) {
  k.push(x, y, z, turn); const W = w / 2, rise = d * 0.62, F = d / 2; k.box(wall, w, h + 6, d, 0, -6, 0, PLASTER, 0, 1, 'frl'); roof(k, 0, h, F, w, d, rise, tile, wall, { near: false, up: 0.2, over: 0.36 });
  const n = Math.max(1, Math.round(w / 1.55)); for (let q = 0.6; q + 1 < h + 0.1; q += 1.6) for (let i = 0; i < n; i++) k.pane(((i + 0.5) / n) * w - W, q, F + 0.03, 0.74, 1.04, light, r() < lit ? glow * (0.75 + r() * 0.5) : 0, Math.floor(r() * 60));
  if (r() < 0.8) { const X = (r() - 0.5) * w * 0.6, H = 0.7 + r() * 0.9; k.box(wall, 0.5, H + 0.7, 0.5, X, h + rise * 0.7 - 0.7, -0.3, PLASTER, 0, 0.9, 'frlt'); k.turn(tile, [[0.42, 0], [0.001, 0.5]], X, h + rise * 0.7 + H + 0.12, -0.3, 5); } k.pop();
}

export interface RoomLook { paper: number; /** 0 stripes, 1 sprigs, 2 diamonds */ kind?: number; floor?: number; /** the wooden part of the wall */ panel?: number; /** its back wall and how far it comes to the front */ back?: number; front?: number; beams?: boolean; /** how far its left and its right wall come to the front: less than `front` where there is a door in it */ ends?: [number, number] }
/** A room without a front: back wall with paper and panels, floor, ceiling with its beams, and the two sides as one sees them from within. From (x0, y0), its floor, to (x1, y1), its ceiling. */
export function room(k: Kit, x0: number, x1: number, y0: number, y1: number, o: RoomLook) {
  const z = o.back ?? -3.4, f = o.front ?? 1, p = o.panel ?? 0xf0d8b8, h = Math.min(0.95, (y1 - y0) * 0.34), g = (o.kind ?? 0) + 0.02; k.quad([[x0, y0 + h, z], [x1, y0 + h, z], [x1, y1, z], [x0, y1, z]], o.paper, PAPER, g, 1, [x0, 0]);
  k.quad([[x0, y0, z + 0.05], [x1, y0, z + 0.05], [x1, y0 + h, z + 0.05], [x0, y0 + h, z + 0.05]], p, PLASTER, 0, 0.9); for (let i = 0, n = Math.max(1, Math.round((x1 - x0) / 0.85)), s = (x1 - x0) / n; i < n; i++) k.box(p, s - 0.22, h - 0.36, 0.04, x0 + (i + 0.5) * s, y0 + 0.16, z + 0.08, 0, 0, 0.94, 'frtl'); k.box(p, x1 - x0, 0.09, 0.14, (x0 + x1) / 2, y0 + h - 0.04, z + 0.07, 0, 0, 1, 'ft'); k.box(WOOD, x1 - x0, 0.13, 0.08, (x0 + x1) / 2, y0, z + 0.07, 0, 0, 1, 'ft');
  k.quad([[x0, y0 + 0.01, f], [x1, y0 + 0.01, f], [x1, y0 + 0.01, z], [x0, y0 + 0.01, z]], o.floor ?? 0xb8704a, PLANK); k.quad([[x0, y1, z], [x1, y1, z], [x1, y1, f], [x0, y1, f]], 0xe8c8a0, PLASTER, 0, 0.8);
  const [L, Q] = o.ends ?? [f, f]; if (L > z) k.quad([[x0, y0, L], [x0, y0, z], [x0, y1, z], [x0, y1, L]], o.paper, PAPER, g, 0.86); if (Q > z) k.quad([[x1, y0, z], [x1, y0, Q], [x1, y1, Q], [x1, y1, z]], o.paper, PAPER, g, 0.86); if (o.beams !== false) for (let i = 0, n = Math.max(1, Math.round((x1 - x0) / 1.7)); i < n; i++) k.box(WOOD, 0.16, 0.18, f - z, x0 + ((i + 0.5) / n) * (x1 - x0), y1 - 0.17, (f + z) / 2, PLANK, 0, 1, 'frlu');
}
/** The cut through a wall or a floor, as a dolls' house shows it: glazed tiles in a cream frame. Everything solid in his way has one, so that he sees where he can go and where he cannot. */
export function section(k: Kit, x0: number, x1: number, y0: number, y1: number, tile: number, z = 1.02, deep = 4.4, kind = GLAZE) {
  k.quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], tile, kind, 0, 1, [0, y0]); const t = 0.055, up = y1 - y0, wide = x1 - x0; for (const x of [x0 + t / 2, x1 - t / 2]) k.box(PEARL, t, up, 0.05, x, y0, z + 0.02, 0, 0.12, 1, 'frl'); for (const y of [y0, y1 - t]) k.box(PEARL, wide, t, 0.05, (x0 + x1) / 2, y, z + 0.02, 0, 0.12, 1, 'ftu');
  k.quad([[x1, y0, z], [x1, y0, z - deep], [x1, y1, z - deep], [x1, y1, z]], CREAM, PLASTER, 0, 0.86); k.quad([[x0, y0, z - deep], [x0, y0, z], [x0, y1, z], [x0, y1, z - deep]], CREAM, PLASTER, 0, 0.86); k.quad([[x0, y0, z - deep], [x1, y0, z - deep], [x1, y0, z], [x0, y0, z]], WOOD, PLANK, 0, 0.8); k.quad([[x0, y1, z], [x1, y1, z], [x1, y1, z - deep], [x0, y1, z - deep]], CREAM, PLASTER);
}
export const street = (k: Kit, x0: number, x1: number, y: number, z0: number, z1: number, col: number, kind = COBBLE) => k.quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], col, kind, 0, 1, [x0, 0]);
