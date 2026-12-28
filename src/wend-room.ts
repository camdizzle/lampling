/**
 * Mr. Wend's room at the end of The House with Too Many Front Doors: four front doors set aslant into the corners, each with its mat, its bell, its lamp and its line of light; two landings, two steps that are doors hung flat on chains; in the middle an arch on to the great hall and its sea. In front of it hangs the bell of the house, and he has put a nightcap on it.
 * Everything from 2 before his left door to far beyond his right one is drawn here, under the floor and over the ceiling too: whoever holds his phone upright sees 24 of it. Before that the level's own land has to do it. `x` in here is counted from his left door.
 */
import * as THREE from 'three';
import type { Frame } from './contracts';
import { level } from './level';
import { rng } from './art';
import { Spring, clamp01, smooth } from './props-kit';
import type { GameEvent, State } from './sim';
import { WEND as W, doorOf, matAt, wide, type WendState } from './sim-wend';
import { HUE } from './wend-body';
import { BONES, BRASS, CARPET, CARRIED, CHECK, COIR, FROST, GLASS, KNIT, PLAIN, PLANK, PLASTER, SLOTS, Shapes, TILE, glows, stuff, type Bend, type V3 } from './wend-kit';
import { C } from './worlds/doors-look';

/** Lights that change: one of each for every door. */
const SILL = 1, LAMP = 5, WARM = 9, MAT = 13, END = 17, CROWN = 18;
/** Things that move: a leaf, a bell and a mat for each door, and the bell's nightcap. */
const LEAF = 1, RING = 5, COSY = 13, MATS = 9;
const BACK = -4.4, L = 19, MID = 9.5, SLANT = Math.atan2(1, 0.9), DEEP = -3.1, GOLD = 0xffa224, WALLS = [0x0f9488, 0x0a857e];
const doorX = (i: number) => (i & 1 ? L : 0), doorY = (i: number) => (i >> 1 ? 5 : 0), doorTurn = (i: number) => (i & 1 ? -SLANT : SLANT);

/** The frame of a front door, looking along z, its foot at the origin. `n`: 1 to 4 for his own, whose lights change; 0 for the many others. */
function frame(k: Shapes, n = 0, glow = 0, big = 1) {
  const w = 0.86, h = 2.5, old = k.slot; for (const s of [-1, 1]) { k.box(C.frame, 0.26, h + 0.06, 0.26, s * (w + 0.13), 0, 0.06); if (big) { k.box(0xe8d0a8, 0.1, h - 0.3, 0.05, s * (w + 0.13), 0.2, 0.2); k.box(C.frame, 0.34, 0.24, 0.34, s * (w + 0.13), 0, 0.08); } } k.box(C.frame, 2.3, 0.2, 0.34, 0, h, 0.08);
  // the fanlight
  if (n) k.slot = SILL + n - 1; const R = 0.8, seg = big ? 10 : 5; for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI, b = ((i + 1) / seg) * Math.PI; k.quad([[0, h + 0.2, 0.1], [R * Math.cos(a), h + 0.2 + R * 0.8 * Math.sin(a), 0.1], [R * Math.cos(b), h + 0.2 + R * 0.8 * Math.sin(b), 0.1], [0, h + 0.2, 0.1]], n || glow ? C.honey : 0x2a7a80, GLASS, n ? 1.5 : glow ? 1.1 : 0.2); } k.slot = old;
  if (big) { const arc: V3[] = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; arc.push([Math.cos(a) * 0.92, h + 0.2 + 0.78 * Math.sin(a), 0.1]); } k.rope(C.frame, arc, 0.13, 16, 6); for (let i = 1; i < 5; i++) { const a = (i / 5) * Math.PI; k.rope(C.frame, [[0, h + 0.2, 0.12], [0.8 * Math.cos(a), h + 0.2 + 0.64 * Math.sin(a), 0.12]], 0.028, 1, 4); } k.ball(GOLD, 0, h + 1.04, 0.2, 0.12, BRASS, 0, 10); }
}
/** The leaf itself, hung at the origin and lying to the left of it (`s` -1) or to the right. */
function leaf(k: Shapes, s: number, col = C.door) { const x = (s * 1.66) / 2; k.box(col, 1.66, 2.42, 0.1, x, 0.05, 0, PLANK); for (const [a, y, h] of [[-0.38, 0.28, 0.72], [0.38, 0.28, 0.72], [-0.38, 1.2, 1.05], [0.38, 1.2, 1.05]]) for (const z of [-1, 1]) { k.box(0xb82a1a, 0.56, h, 0.03, x + a, y, z * 0.055); k.box(0xff6a48, 0.42, h - 0.14, 0.03, x + a, y + 0.07, z * 0.075); } for (const z of [-1, 1]) { k.ball(GOLD, x + s * 0.66, 1.14, z * 0.14, 0.085, BRASS, 0, 9); k.box(GOLD, 0.5, 0.12, 0.05, x, 0.98, z * 0.09, BRASS); } }
/** A lamp on a bent arm. */
function lamp(k: Shapes, x: number, y: number, z: number, s: number) { k.rope(GOLD, [[x - s * 0.36, y + 0.1, z - 0.42], [x - s * 0.1, y + 0.34, z - 0.2], [x, y + 0.24, z]], 0.035, 8, 5, BRASS); k.turn(GOLD, [[0.17, 0.2], [0.12, 0.26], [0.03, 0.34]], x, y, z, 10, BRASS); }

function fixed() {
  const k = new Shapes(), r = rng(71), g: Parameters<typeof glows>[0] = [], glow = (x: number, y: number, z: number, s: number, a: number, c = 0xffc070, slot = 0, flat = 1) => g.push({ x, y, z, s, c, a, slot, flat });
  /** A wall that looks at us: tiles, a brass rail, plaster with a border. */
  const wall = (x0: number, x1: number, y: number, h: number, z: number, f: number) => { const q = (a: number, b: number, c: number, kind: number, dz = 0) => k.quad([[x0, y + a, z + dz], [x1, y + a, z + dz], [x1, y + b, z + dz], [x0, y + b, z + dz]], c, kind, 0, 1, [x0 + 40, 0]); q(0, 1.45, C.tile, TILE); q(1.45, h, WALLS[f & 1], PLASTER); k.box(GOLD, x1 - x0, 0.09, 0.09, (x0 + x1) / 2, y + 1.42, z + 0.04, BRASS); k.box(C.frame, x1 - x0, 0.16, 0.12, (x0 + x1) / 2, y, z + 0.05); k.box(C.frame, x1 - x0, 0.26, 0.24, (x0 + x1) / 2, y + h - 0.26, z + 0.1); k.box(0xe8c890, x1 - x0, 0.08, 0.14, (x0 + x1) / 2, y + h - 0.36, z + 0.06); };
  // ---- the four corners
  for (let i = 0; i < 4; i++) {
    const x = doorX(i), y = doorY(i), s = i & 1 ? -1 : 1; k.push(x, y, DEEP, 0, doorTurn(i));
    // the slanting wall, with a hole where the door is
    const a0 = i & 1 ? -1.8 : -1.55, a1 = i & 1 ? 1.55 : 1.8, H = i >> 1 ? 5.2 : 4.7, col = WALLS[i >> 1]; k.quad([[a0, 1.45, 0], [-0.86, 1.45, 0], [-0.86, H, 0], [a0, H, 0]], col, PLASTER); k.quad([[0.86, 1.45, 0], [a1, 1.45, 0], [a1, H, 0], [0.86, H, 0]], col, PLASTER); k.quad([[-0.86, 2.6, 0], [0.86, 2.6, 0], [0.86, H, 0], [-0.86, H, 0]], col, PLASTER); k.quad([[a0, 0, 0], [-0.86, 0, 0], [-0.86, 1.45, 0], [a0, 1.45, 0]], C.tile, TILE); k.quad([[0.86, 0, 0], [a1, 0, 0], [a1, 1.45, 0], [0.86, 1.45, 0]], C.tile, TILE);
    k.box(C.frame, a1 - a0, 0.26, 0.24, (a0 + a1) / 2, H - 0.26, 0.1);
    frame(k, i + 1);
    // behind the leaf: his warm staircase
    k.slot = WARM + i; for (const [q, c] of [[0, 0xff9a3a], [1, 0xffc060]]) k.quad([[-0.86 + q * 0.2, 0, -0.14 + q * 0.01], [0.86 - q * 0.2, 0, -0.14 + q * 0.01], [0.86 - q * 0.3, 2.6 - q * 0.5, -0.14 + q * 0.01], [-0.86 + q * 0.3, 2.6 - q * 0.5, -0.14 + q * 0.01]], c, GLASS, 0.75 + q * 0.35); k.slot = 0;
    // the line of light: under the door and out over the floor
    k.slot = SILL + i; k.quad([[-0.84, 0.01, 0.2], [0.84, 0.01, 0.2], [0.84, 0.15, 0.2], [-0.84, 0.15, 0.2]], 0xffd890, GLASS, 5); k.quad([[-1.1, 0.03, 1.25], [1.1, 0.03, 1.25], [0.84, 0.03, 0.2], [-0.84, 0.03, 0.2]], C.honey, GLASS, 1.1); k.slot = 0;
    // its lamp
    const lx = s * 1.28; k.slot = 0; lamp(k, lx, 2.5, 0.62, s); k.slot = LAMP + i; k.turn(0xffd890, [[0.05, -0.12], [0.16, -0.04], [0.19, 0.1], [0.16, 0.2]], lx, 2.5, 0.62, 12, GLASS, 1.6); k.slot = 0;
    k.pop(); const wx = x + Math.cos(doorTurn(i)) * lx + Math.sin(doorTurn(i)) * 0.62, wz = DEEP - Math.sin(doorTurn(i)) * lx + Math.cos(doorTurn(i)) * 0.62; glow(wx, y + 2.55, wz, 1.3, 0.42, 0xffc070, LAMP + i); const nx = Math.sin(doorTurn(i)), nz = Math.cos(doorTurn(i)); glow(x + nx * 0.5, y + 0.2, DEEP + nz * 0.5, 2.6, 0.95, C.honey, SILL + i, 0.55); glow(x + nx * 0.4, y + 3.1, DEEP + nz * 0.4, 1.7, 0.5, C.honey, SILL + i); glow(x + nx * 0.5, y + 1.3, DEEP + nz * 0.5, 2.3, 0.2, 0xff9a3a, WARM + i);
    // from the mat a brass pipe goes along the floor and up to the bell over the door
    const m = matAt(i).x - level.wend!.x0, bx = x + s * 1.62; k.rope(GOLD, [[m, y + 0.05, -0.85], [m + s * 0.3, y + 0.05, -1.05]], 0.03, 1, 5, BRASS); void bx;
  }
  // ---- between the corners: walls below and above, with what a porter hangs on them
  for (const y of [0, 5]) for (const [a, b] of [[1.1, 6.35], [12.65, 17.9]]) {
    const h = y ? 5.2 : 4.7; wall(a, b, y, h, BACK, y ? 1 : 0);
    // a row of frosted panes under the ceiling: when he goes by behind them, his lamp shines through
    const n = 6, w = (b - a - 0.5) / n; for (let i = 0; i < n; i++) { const x = a + 0.25 + (i + 0.5) * w; k.box(C.frame, w - 0.04, 0.78, 0.1, x, y + h - 1.28, BACK + 0.05); k.quad([[x - w / 2 + 0.1, y + h - 1.19, BACK + 0.12], [x + w / 2 - 0.1, y + h - 1.19, BACK + 0.12], [x + w / 2 - 0.1, y + h - 0.59, BACK + 0.12], [x - w / 2 + 0.1, y + h - 0.59, BACK + 0.12]], 0xffc468, FROST, 1.3); }
  }
  const Z = BACK + 0.06, hang = (x: number, y: number, w: number, h: number, c: number) => { k.box(GOLD, w + 0.16, h + 0.16, 0.08, x, y - 0.08, Z + 0.02, BRASS); k.box(c, w, h, 0.1, x, y, Z + 0.03); };
  // below on the left: the board with all the keys of the house, a coat stand, umbrellas
  k.box(C.wood, 2.7, 1.6, 0.1, 3.3, 1.72, Z, PLANK); k.box(GOLD, 2.86, 0.09, 0.16, 3.3, 3.3, Z, BRASS); for (let i = 0; i < 24; i++) { const x = 2.2 + (i % 8) * 0.315, y = 3.1 - Math.floor(i / 8) * 0.5; k.ball(GOLD, x, y, Z + 0.1, 0.03, BRASS, 0, 6); if (r() < 0.82) { const c = r() < 0.2 ? 0xff7a8a : r() < 0.3 ? C.frame : GOLD; k.push(x, y - 0.07, Z + 0.12, 0, 0, (r() - 0.5) * 0.3).add(new THREE.TorusGeometry(0.055, 0.018, 4, 9), c, BRASS).box(c, 0.03, 0.22, 0.03, 0, -0.27, 0, BRASS).box(c, 0.08, 0.03, 0.03, 0.03, -0.27, 0, BRASS).pop(); } }
  k.turn(C.door, [[0.3, 0], [0.36, 0.1], [0.32, 0.5], [0.38, 0.85], [0.42, 0.88]], 5.75, 0, -3.85, 14); for (let i = 0; i < 4; i++) { const c = [C.honey, 0x4a60e0, C.rose, 0x12b0a0][i], x = 5.55 + i * 0.13; k.rope(c, [[x, 0.3, -3.85], [x + (i - 1.5) * 0.14, 1.5, -3.85]], t => 0.11 - 0.07 * t, 3, 7); k.rope(C.wood, [[x + (i - 1.5) * 0.14, 1.5, -3.85], [x + (i - 1.5) * 0.17, 1.75, -3.85], [x + (i - 1.5) * 0.17 + 0.12, 1.8, -3.85], [x + (i - 1.5) * 0.17 + 0.14, 1.66, -3.85]], 0.03, 6, 5); }
  // below on the right: his portrait. It takes four frames, and the last has stayed empty.
  { const xs = [13.35, 14.45, 15.55, 16.65], y = 1.95; for (const [i, x] of xs.entries()) { hang(x, y, 0.92, 0.95, 0xffe2a8); if (i === 3) { k.push(x, y + 0.3, Z + 0.09).add(new THREE.TorusGeometry(0.13, 0.03, 5, 12, 4.2).rotateZ(-1.2).translate(0, 0.2, 0), 0xb08a70).box(0xb08a70, 0.05, 0.13, 0.03, 0, -0.03, 0).ball(0xb08a70, 0, -0.12, 0, 0.035, PLAIN, 0, 6).pop(); continue; } k.box(HUE.coat, i === 0 ? 0.5 : 0.92, 0.42, 0.03, i === 0 ? x + 0.21 : x, y + 0.18, Z + 0.1); k.box(HUE.tomato, i === 0 ? 0.5 : 0.92, 0.09, 0.03, i === 0 ? x + 0.21 : x, y + 0.36, Z + 0.115); k.box(C.frame, i === 0 ? 0.5 : 0.92, 0.05, 0.03, i === 0 ? x + 0.21 : x, y + 0.17, Z + 0.115); if (i > 0) k.box([0, C.door, 0x12a094][i], 0.42, 0.18, 0.03, x - 0.05, y + 0.6, Z + 0.1); else { k.ball(HUE.skin, x - 0.14, y + 0.46, Z + 0.1, [0.25, 0.19, 0.05], PLAIN, 0, 14); k.ball(HUE.belly, x - 0.16, y + 0.36, Z + 0.105, [0.2, 0.1, 0.05], PLAIN, 0, 12); k.ball(0xffffff, x - 0.14, y + 0.55, Z + 0.14, [0.07, 0.07, 0.03], PLAIN, 0, 10); k.ball(0x1c0a24, x - 0.16, y + 0.55, Z + 0.165, [0.036, 0.036, 0.02], PLAIN, 0, 8); k.ball(C.frame, x - 0.32, y + 0.42, Z + 0.15, [0.1, 0.04, 0.03], PLAIN, 0, 8); k.push(x - 0.05, y + 0.62, Z + 0.12, 0, 0, -0.5).box(HUE.cap, 0.28, 0.22, 0.03, 0, 0, 0, PLAIN, 0, 0.4).pop(); } } glow(15, 3.4, BACK + 0.8, 1.6, 0.18); }
  // above on the left: a tall clock; above on the right: hats and a barometer
  k.box(C.wood, 0.95, 2.7, 0.5, 2.5, 5, BACK + 0.3, PLANK); k.box(0x8a3a30, 1.12, 0.3, 0.6, 2.5, 7.7, BACK + 0.3, PLANK, 0, 0.7); k.box(0x8a3a30, 1.1, 0.24, 0.6, 2.5, 5, BACK + 0.3, PLANK); k.push(2.5, 7.15, BACK + 0.58).add(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 22).rotateX(Math.PI / 2), 0xffe8b8, PLAIN, 0.7).add(new THREE.TorusGeometry(0.37, 0.04, 6, 22), GOLD, BRASS).box(0x3a1630, 0.045, 0.27, 0.06, 0, 0, 0).push(0, 0, 0, 0, 0, -2).box(0x3a1630, 0.045, 0.2, 0.06, 0, 0, 0).pop().pop(); k.box(0x2a1020, 0.5, 1.25, 0.04, 2.5, 5.35, BACK + 0.56); k.rope(GOLD, [[2.5, 6.6, BACK + 0.6], [2.5, 5.75, BACK + 0.6]], 0.02, 1, 5, BRASS); k.ball(GOLD, 2.5, 5.68, BACK + 0.62, [0.15, 0.15, 0.04], BRASS, 0, 14); glow(2.5, 7.15, BACK + 1, 1, 0.2);
  hang(4.45, 6.85, 0.8, 1.1, 0x2a9a90); { frameIcon(k, 4.45, 6.97, Z + 0.1); } hang(5.5, 7.15, 0.55, 0.62, C.rose); k.ball(C.frame, 5.5, 7.44, Z + 0.1, [0.16, 0.2, 0.03], PLAIN, 0, 10);
  k.box(C.wood, 3.4, 0.24, 0.12, 15.2, 7.5, Z, PLANK); for (let i = 0; i < 5; i++) { const x = 13.9 + i * 0.66; k.rope(GOLD, [[x, 7.6, Z + 0.1], [x, 7.58, Z + 0.3], [x, 7.72, Z + 0.36]], 0.03, 4, 5, BRASS); if (i === 1) k.push(x, 7.2, Z + 0.3, 0.2).turn(C.door, [[0.42, 0], [0.43, 0.04], [0.26, 0.07], [0.25, 0.42], [0, 0.44]], 0, 0, 0, 16).turn(C.frame, [[0.262, 0.09], [0.262, 0.17]], 0, 0, 0, 16).pop(); if (i === 3) { k.rope(0x4a60e0, [[x, 7.6, Z + 0.3], [x - 0.12, 6.9, Z + 0.25], [x + 0.02, 6.2, Z + 0.25]], 0.09, 8, 7, KNIT); k.rope(C.honey, [[x + 0.06, 7.6, Z + 0.32], [x + 0.18, 7, Z + 0.28], [x + 0.14, 6.5, Z + 0.28]], 0.08, 8, 7, KNIT); } }
  // ---- the arch in the middle
  { const y = 7.05, R = 2.95, top = 10.2, n = 18; for (const s of [-1, 1]) { k.box(C.frame, 0.42, y, 0.5, MID + s * (R + 0.2), 0, BACK + 0.1); for (const h of [0, 4.55]) k.box(C.frame, 0.62, 0.45, 0.72, MID + s * (R + 0.2), h, BACK + 0.12); k.quad(s < 0 ? [[6.2, y, BACK], [MID - R, y, BACK], [MID - R, top, BACK], [6.2, top, BACK]] : [[MID + R, y, BACK], [12.8, y, BACK], [12.8, top, BACK], [MID + R, top, BACK]], WALLS[1], PLASTER); }
    const p = (a: number, q: number): V3 => [MID + Math.cos(a) * q, y + Math.sin(a) * q, 0]; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI, e = p(a, R), f = p(b, R); k.quad([[e[0], e[1], BACK], [e[0], top, BACK], [f[0], top, BACK], [f[0], f[1], BACK]], WALLS[1], PLASTER); const m = (a + b) / 2; k.push(MID + Math.cos(m) * (R + 0.16), y + Math.sin(m) * (R + 0.16), BACK + 0.14, 0, 0, m - Math.PI / 2).box(i % 2 ? C.frame : 0xf0603a, 0.56, 0.46, 0.5, 0, -0.23, 0).pop(); } k.box(GOLD, 0.5, 0.72, 0.62, MID, y + R - 0.12, BACK + 0.2, BRASS, 0, 1.25); }
  hall(k, glow);
  // ---- floors
  const floor = (x0: number, x1: number, y: number, z1: number) => { k.quad([[x0, y, z1], [x1, y, z1], [x1, y, BACK], [x0, y, BACK]], C.cream, CHECK, 0, 1, [x0 + 40, 0]); };
  floor(-2, 34, 0, 1.9); k.box(C.frame, 36, 0.34, 0.2, 16, -0.36, 1.86); k.box(GOLD, 36, 0.09, 0.1, 16, -0.12, 1.98, BRASS); k.box(C.carpet, 5.4, 0.04, 2.3, MID, 0, -0.75, CARPET); k.box(GOLD, 5.6, 0.03, 2.46, MID, 0, -0.75, BRASS);
  for (const [a, b] of [[-1, 7], [12, 20]]) { k.quad([[a, 5, 1.05], [b, 5, 1.05], [b, 5, BACK], [a, 5, BACK]], C.cream, CHECK, 0, 1, [a + 40, 0]); k.quad([[a, 4.7, BACK], [b, 4.7, BACK], [b, 4.7, 1.05], [a, 4.7, 1.05]], 0x0a6a70, PLASTER); k.box(C.frame, b - a, 0.3, 0.16, (a + b) / 2, 4.7, 1); k.box(GOLD, b - a, 0.07, 0.08, (a + b) / 2, 4.82, 1.1, BRASS); const e = a < 5 ? b : a; k.box(C.frame, 0.16, 0.3, 5.45, e, 4.7, -1.65); k.box(GOLD, 0.08, 0.07, 5.5, e + (a < 5 ? 0.08 : -0.08), 4.82, -1.65, BRASS);
    // brackets, and small lamps under the landing
    for (const x of a < 5 ? [2, 5.9] : [13.1, 17]) { k.rope(GOLD, [[x, 3.55, BACK + 0.1], [x, 3.75, BACK + 0.9], [x, 4.66, BACK + 1.7]], 0.05, 8, 6, BRASS); } for (const x of a < 5 ? [1.4, 6.5] : [12.5, 17.6]) { k.rope(GOLD, [[x, 4.7, 0.3], [x, 4.42, 0.3]], 0.025, 1, 5, BRASS); k.turn(0xffd890, [[0.02, 0], [0.15, 0.06], [0.17, 0.2], [0.06, 0.3]], x, 4.14, 0.3, 12, GLASS, 1.5); k.turn(GOLD, [[0.2, 0.18], [0.07, 0.32]], x, 4.14, 0.3, 12, BRASS); glow(x, 4.28, 0.35, 1.1, 0.34); } }
  // the steps: doors, hung flat
  for (const x of [4.25, 14.75]) { k.push(x, 2.5, 0, -Math.PI / 2, 0, Math.PI / 2); k.box(C.door, 1.7, 2.5, 0.16, 0, -1.25, -0.08, PLANK); k.pop(); k.box(C.frame, 2.56, 0.12, 1.86, x, 2.24, 0); for (const [a, w] of [[-0.62, 1], [0.55, 0.92]]) for (const z of [-0.42, 0.42]) k.box(0xff6a48, w, 0.03, 0.6, x + a, 2.49, z); k.box(GOLD, 0.16, 0.06, 0.7, x + 1.14, 2.5, 0, BRASS); for (const s of [-1, 1]) for (const z of [-0.8, 0.8]) { for (let i = 0; i < 12; i++) k.push(x + s * 1.16, 2.52 + i * 0.185, z, 0, i % 2 ? Math.PI / 2 : 0).add(new THREE.TorusGeometry(0.075, 0.022, 4, 8).scale(0.7, 1.35, 1), GOLD, BRASS).pop(); } }
  k.box(C.wood, 0.3, 0.25, 0.3, MID, -40, 0);
  over(k, glow, r, wall); under(k, glow, r); beside(k, glow, r);
  return { k, g, hung: crown(glow) };
}
function frameIcon(k: Shapes, x: number, y: number, z: number) { k.box(C.frame, 0.44, 0.78, 0.02, x, y, z); k.box(C.door, 0.32, 0.6, 0.03, x, y, z + 0.01); k.ball(GOLD, x + 0.09, y + 0.3, z + 0.05, 0.03, BRASS, 0, 6); }

type Glow = (x: number, y: number, z: number, s: number, a: number, c?: number, slot?: number, flat?: number) => void;
/** Behind the arch: the great hall of the house, galleries of doors on both sides, the violet sea between them, and a window like a rising sun. */
function hall(k: Shapes, glow: Glow) {
  const X = 7.6, D = -46, F = 5; for (const s of [-1, 1]) for (let f = -1; f < 6; f++) {
    const x = MID + s * X, y = f * F, q = (a: number, b: number, c: number, kind: number) => k.quad(s < 0 ? [[x, y + a, BACK - 0.4], [x, y + a, D], [x, y + b, D], [x, y + b, BACK - 0.4]] : [[x, y + a, D], [x, y + a, BACK - 0.4], [x, y + b, BACK - 0.4], [x, y + b, D]], c, kind); q(0, 1.5, C.tile, TILE); q(1.5, F, f % 2 ? 0x0c8a80 : 0x12a094, PLASTER); k.box(C.frame, 1.5, 0.34, 41, x - s * 0.7, y - 0.34, D / 2 - 2.4); k.box(C.carpet, 0.8, 0.03, 41, x - s * 0.7, y, D / 2 - 2.4); if (f > 0) { k.box(GOLD, 0.07, 0.07, 41, x - s * 1.4, y + 0.9, D / 2 - 2.4, BRASS); for (let z = -6; z > D; z -= 2.6) k.box(GOLD, 0.05, 0.9, 0.05, x - s * 1.4, y, z, BRASS); }
    for (let i = 0; i < 6; i++) { const z = -8 - i * 6.5, on = (i * 7 + f * 3 + (s > 0 ? 1 : 0)) % 5 === 0; k.push(x - s * 0.03, y, z, 0, s < 0 ? Math.PI / 2 : -Math.PI / 2); frame(k, 0, +on, 0); k.box(C.door, 1.5, 2.4, 0.08, 0, 0.05, 0.04, PLANK); if (on) k.quad([[-0.8, 0.03, 0.2], [0.8, 0.03, 0.2], [0.8, 0.18, 0.2], [-0.8, 0.18, 0.2]], C.honey, GLASS, 3); k.box(0xffd890, 0.2, 0.3, 0.2, 1.3, 2.3, 0.4, GLASS, 1.3); k.pop(); if (f >= 0) glow(x - s * 0.5, y + 2.45, z - s * 1.3, 0.9, 0.22); }
  }
  k.quad([[MID - X, -5, D], [MID + X, -5, D], [MID + X, 30, D], [MID - X, 30, D]], C.tileDark, PLASTER); k.quad([[MID - X, -5, D + 0.1], [MID + X, -5, D + 0.1], [MID + X, 3.3, D + 0.1], [MID - X, 3.3, D + 0.1]], C.tile, TILE, 0, 1, [40, 0]); for (let i = 0; i < 5; i++) { const x = MID - 5.4 + i * 2.7, on = i % 2 === 0; k.box(C.frame, 1.7, 2.5, 0.2, x, 0, D + 0.12); k.box(on ? 0xffc060 : 0x0a4a58, 1.3, 2.2, 0.1, x, 0, D + 0.22, GLASS, on ? 1.2 : 0.1); k.box(C.frame, 0.1, 2.2, 0.1, x, 0, D + 0.26); k.box(C.frame, 1.3, 0.1, 0.1, x, 1.2, D + 0.26); if (on) glow(x, 1.2, D + 0.8, 1.8, 0.4); } const y = 8.8, R = 5.7; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI, b = ((i + 1) / 12) * Math.PI; k.quad([[MID, y, D + 0.2], [MID + R * Math.cos(a), y + R * Math.sin(a), D + 0.2], [MID + R * Math.cos(b), y + R * Math.sin(b), D + 0.2], [MID, y, D + 0.2]], i & 1 ? 0xffd070 : C.honey, GLASS, 0.85); k.rope(C.frame, [[MID, y, D + 0.3], [MID + R * Math.cos(a), y + R * Math.sin(a), D + 0.3]], 0.12, 1, 4); } k.box(C.frame, 12.4, 0.6, 0.8, MID, y - 0.6, D + 0.4); glow(MID, y + 2, D + 3, 11, 0.16, 0xffa040); for (let i = 0; i < 3; i++) { k.push(MID - 4 + i * 4, 4, D + 0.4, 0, 0, 0, 1.25); frame(k, 0, +(i === 1), 0); k.box(C.door, 1.5, 2.4, 0.08, 0, 0.05, 0.04, PLANK); k.pop(); } k.box(C.frame, 15, 0.4, 2.4, MID, 3.6, D + 1);
  // a stair that crosses it
  for (let i = 0; i < 14; i++) { const t = i / 14, x = MID - X + 1.6 + t * (2 * X - 3.2), h = 5 + t * 5; k.box(C.frame, 0.95, 0.3, 2, x + 0.5, h, -24); k.box(C.carpet, 0.97, 0.04, 1.1, x + 0.5, h + 0.3, -24); k.box(GOLD, 0.05, 0.95, 0.05, x + 0.5, h + 0.2, -23.1, BRASS); } k.rope(GOLD, [[MID - X + 1.6, 6.2, -23.1], [MID + X - 1.6, 11.2, -23.1]], 0.06, 1, 5, BRASS);
}
/** What an upright window sees over the ceiling: more floors, more doors, the great lamp. */
function over(k: Shapes, glow: Glow, r: () => number, wall: (x0: number, x1: number, y: number, h: number, z: number, f: number) => void) {
  for (let f = 0; f < 4; f++) { const y = 10.6 + f * 5; k.box(C.frame, 21, 0.4, 1.5, MID, y - 0.4, BACK + 0.6); k.box(C.carpet, 21, 0.03, 0.9, MID, y, BACK + 0.5); wall(-1, 20, y, 4.6, BACK, f); k.box(GOLD, 21, 0.08, 0.08, MID, y + 1, BACK + 1.3, BRASS); for (let x = -0.6; x < 20; x += 0.7) k.box(GOLD, 0.045, 1, 0.045, x, y, BACK + 1.3, BRASS);
    for (let i = 0; i < 5; i++) { const x = 1.3 + i * 4.1, on = r() < 0.35; k.push(x, y, BACK + 0.06); frame(k, 0, +on, 1); k.box([C.door, C.door, 0xd83a5a][Math.floor(r() * 3)], 1.6, 2.45, 0.1, 0, 0.03, 0.06, PLANK); for (const [a, b, h] of [[-0.36, 0.3, 0.7], [0.36, 0.3, 0.7], [-0.36, 1.2, 1], [0.36, 1.2, 1]]) k.box(0xb82a1a, 0.5, h, 0.03, a, b, 0.12); k.ball(GOLD, 0.6, 1.15, 0.2, 0.07, BRASS, 0, 7); if (on) k.quad([[-0.8, 0.02, 0.2], [0.8, 0.02, 0.2], [0.8, 0.13, 0.2], [-0.8, 0.13, 0.2]], C.honey, GLASS, 3); lamp(k, 1.35, 2.45, 0.55, 1); k.turn(0xffd890, [[0.05, -0.12], [0.16, -0.04], [0.19, 0.1], [0.16, 0.2]], 1.35, 2.45, 0.55, 10, GLASS, 1.4); k.pop(); glow(x + 1.35, y + 2.5, BACK + 0.8, 1, 0.26); } }
}
/** The great lamp, made of tea cups. It throws no shadow: that lay on the doors like a stain. */
function crown(glow: Glow) {
  const k = new Shapes();
  const y = 13.6, z = -1.6; k.slot = CROWN; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x = MID + Math.sin(a) * 2.3; k.turn(0xffe0a0, [[0.02, 0], [0.13, 0.1], [0.1, 0.28], [0.02, 0.42]], x, y + 0.24, z + Math.cos(a) * 1.5, 8, GLASS, 1.8); glow(x, y + 0.45, z + Math.cos(a) * 1.5, 0.9, 0.3, 0xffc070, CROWN); } k.slot = 0;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x = MID + Math.sin(a) * 2.3, e = z + Math.cos(a) * 1.5; k.rope(GOLD, [[MID, y + 0.7, z], [MID + Math.sin(a) * 1.3, y - 0.35, z + Math.cos(a) * 0.9], [x, y, e]], 0.04, 8, 5, BRASS); k.turn([C.door, C.frame, 0x12a094][i % 3], [[0.06, 0], [0.18, 0.06], [0.2, 0.24]], x, y - 0.02, e, 10); } k.ball(GOLD, MID, y + 0.5, z, 0.3, BRASS, 0, 14); k.rope(GOLD, [[MID, y + 0.7, z], [MID, 40, z]], 0.05, 1, 6, BRASS);
  return k;
}
/** Under the floor: the same house once more, standing in the sea. */
function under(k: Shapes, glow: Glow, r: () => number) {
  for (let f = 1; f < 4; f++) { const y = -f * 5 + 0.0; k.quad([[-2, y, BACK], [34, y, BACK], [34, y + 5, BACK], [-2, y + 5, BACK]], f % 2 ? 0x0c8a80 : 0x12a094, PLASTER); k.quad([[-2, y, BACK + 0.03], [34, y, BACK + 0.03], [34, y + 1.4, BACK + 0.03], [-2, y + 1.4, BACK + 0.03]], C.tile, TILE); k.box(C.frame, 36, 0.4, 2.6, 16, y - 0.4, BACK + 1.2); for (let i = 0; i < 8; i++) { const x = 0.6 + i * 4.45; k.push(x, y, BACK + 0.06); frame(k, 0, +(r() < 0.5), 0); k.box(C.door, 1.6, 2.45, 0.1, 0, 0.03, 0.06, PLANK); k.box(0xffd890, 0.24, 0.32, 0.24, 1.35, 2.35, 0.4, GLASS, 1.7); k.pop(); glow(x + 1.35, y + 2.5, BACK + 0.7, 1.1, 0.4); } }
  for (const x of [-1.4, 5.2, 13.8, 20.6, 28]) { k.rope(C.wood, [[x, -0.3, 1.2], [x, -16, 1.2]], 0.2, 1, 9, PLANK); k.box(GOLD, 0.52, 0.16, 0.52, x, -1.1, 1.2, BRASS); }
}
/** To the right the house is cut open, and goes on: below his workshop, above his bedroom with a bed as long as he is, which nobody has slept in. */
function beside(k: Shapes, glow: Glow, r: () => number) {
  // the wall over the way in, and the one on the right, seen from their cut side
  const cut = (x: number, w: number, y: number, h: number) => { k.box(0x7a2c48, w, h, 6.4, x + w / 2, y, -1.35); k.quad([[x + 0.12, y + 0.12, 1.87], [x + w - 0.12, y + 0.12, 1.87], [x + w - 0.12, y + h - 0.12, 1.87], [x + 0.12, y + h - 0.12, 1.87]], 0xa8344e, TILE); k.box(GOLD, w + 0.06, 0.1, 0.1, x + w / 2, y + 0.02, 1.88, BRASS); };
  cut(-2, 1, 3.4, 30); cut(20, 2, 0, 33); for (const [x, s] of [[-1, 1], [20, -1]]) for (const y of [0, 5]) { const y0 = x < 0 && !y ? 3.4 : y, q = (a: number, b: number, c: number, kind: number) => k.quad(s > 0 ? [[x + 0.01, a, 1.8], [x + 0.01, a, BACK], [x + 0.01, b, BACK], [x + 0.01, b, 1.8]] : [[x - 0.01, a, BACK], [x - 0.01, a, 1.8], [x - 0.01, b, 1.8], [x - 0.01, b, BACK]], c, kind); if (y0 === y) q(y, y + 1.45, C.tile, TILE); q(Math.max(y0, y + 1.45), y ? 40 : 4.7, WALLS[y ? 1 : 0], PLASTER); }
  // the way in keeps a frame
  k.box(C.frame, 0.24, 3.4, 0.24, -1.1, 0, -1.9); k.box(C.frame, 1.2, 0.22, 4.2, -1.5, 3.3, -0.2);
  const x0 = 22, x1 = 36; for (const [y, h] of [[0, 4.7], [5, 5.2]]) { k.quad([[x0, y, BACK + 1], [x1, y, BACK + 1], [x1, y + h, BACK + 1], [x0, y + h, BACK + 1]], y ? 0x8a3a6a : 0xb8603a, PLASTER); k.quad([[x0, y, BACK + 1.03], [x1, y, BACK + 1.03], [x1, y + 1.2, BACK + 1.03], [x0, y + 1.2, BACK + 1.03]], y ? 0x6a2c58 : C.wood, PLANK); k.box(C.frame, x1 - x0, 0.3, 5.4, (x0 + x1) / 2, y + h, -0.8); if (y) k.quad([[x0, y + 0.01, 1.9], [x1, y + 0.01, 1.9], [x1, y + 0.01, BACK], [x0, y + 0.01, BACK]], 0xc87a4a, PLANK); }
  for (let f = 0; f < 5; f++) k.quad([[x0, 10.5 + f * 5, 0.6], [x1, 10.5 + f * 5, 0.6], [x1, 15.5 + f * 5, 0.6], [x0, 15.5 + f * 5, 0.6]], f % 2 ? 0x0c7a74 : 0x0a6a68, PLASTER);
  for (let i = 0; i < 7; i++) { const x = 23.3 + i * 0.62; k.push(x, 0, -2.7 + i * 0.05, -0.12 - i * 0.01, 0.25); k.box([C.door, 0x12a094, C.honey, 0x4a60e0, C.rose, C.door, C.frame][i], 1.3, 2.5 + (i % 3) * 0.25, 0.1, 0, 0, 0, PLANK); k.ball(GOLD, 0.45, 1.2, 0.1, 0.07, BRASS, 0, 7); k.pop(); } k.box(0xc87a4a, 3.4, 0.16, 1.3, 30.4, 1.1, -1.4, PLANK); for (const x of [28.9, 31.9]) k.box(C.wood, 0.2, 1.1, 1, x, 0, -1.4); k.box(C.door, 1.9, 0.12, 0.95, 30.3, 1.27, -1.4, PLANK); k.rope(GOLD, [[29.2, 2.9, BACK + 1.1], [29.2, 3.3, -2], [29.6, 3, -1.6]], 0.04, 6, 5, BRASS); k.turn(0xffd890, [[0.05, 0], [0.24, 0.1], [0.1, 0.34]], 29.6, 2.62, -1.6, 12, GLASS, 1.6); glow(29.6, 2.75, -1.4, 2, 0.4); for (let i = 0; i < 9; i++) k.rope(0xffd8a0, [[29 + r() * 3, 0.05, -0.4 + r()], [29.3 + r() * 3, 0.12, -0.2 + r()], [29.3 + r() * 3, 0.05, 0.1 + r()]], 0.04, 5, 4);
  // the bed
  const L2 = 13; k.box(C.wood, 0.24, 2.1, 1.9, 22.7, 5, -1.9, PLANK); for (const z of [-2.8, -1]) k.ball(GOLD, 22.7, 7.2, z, 0.16, BRASS, 0, 10); k.box(C.wood, L2, 0.4, 1.7, 22.8 + L2 / 2, 5.3, -1.9, PLANK); k.box(C.frame, L2, 0.34, 1.6, 22.9 + L2 / 2, 5.68, -1.9); k.ball(0xfff6e8, 23.5, 6.2, -1.9, [0.62, 0.24, 0.62], PLAIN, 0, 14); for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) k.box([C.honey, C.rose, 0x12a094, 0x4a60e0, C.frame, C.door][(i * 5 + j * 2) % 6], 0.64, 0.12, 0.86, 24.7 + i * 0.64, 5.98, -2.32 + j * 0.86); for (let i = 0; i < 18; i++) k.box([C.honey, C.rose, 0x12a094, 0x4a60e0, C.frame, C.door][(i * 5 + 3) % 6], 0.64, 0.5, 0.06, 24.7 + i * 0.64, 5.6, -1.02); glow(24.6, 7.9, -2, 2, 0.35); k.turn(0xffd890, [[0.05, 0], [0.2, 0.1], [0.1, 0.34]], 24.6, 7.7, -2.6, 12, GLASS, 1.5); k.rope(GOLD, [[24.6, 8, -2.6], [24.6, 10, -2.6]], 0.03, 1, 5, BRASS);
}

/** What moves: made where it hangs, with the origin at its hinge. */
function moving() {
  const k = new Shapes(); for (let i = 0; i < 4; i++) {
    k.bone = LEAF + i; leaf(k, i & 1 ? 1 : -1);
    k.bone = RING + i; k.rope(GOLD, [[0, 0, 0], [0.02, 0.24, 0.16], [0, 0.1, 0.36], [0, -0.08, 0.36]], 0.03, 10, 5, BRASS); k.turn(GOLD, [[0.05, 0], [0.11, -0.05], [0.14, -0.2], [0.23, -0.32], [0.2, -0.33], [0.1, -0.18]].reverse() as [number, number][], 0, -0.06, 0.36, 14, BRASS); k.ball(C.door, 0, -0.42, 0.36, 0.055, PLAIN, 0, 8);
    k.bone = MATS + i; k.box(C.mat, 1.7, 0.08, 1.6, 0, 0, 0, COIR); k.slot = MAT + i; for (const [w, d, x, z] of [[1.7, 0.12, 0, 0.74], [1.7, 0.12, 0, -0.74], [0.12, 1.36, 0.79, 0], [0.12, 1.36, -0.79, 0]]) k.box(C.door, w, 0.1, d, x, 0, z, COIR, 0.5); k.slot = 0; k.turn(C.frame, [[0.34, 0], [0.34, 0.095], [0, 0.095]], 0, 0, 0, 20, COIR); k.slot = MAT + i; k.turn(C.door, [[0.2, 0], [0.2, 0.105], [0, 0.105]], 0, 0, 0, 16, COIR, 0.6); k.slot = 0;
  }
  // the bell's own nightcap
  k.bone = COSY; const R = (y: number) => 0.82 - 0.36 * smooth(0, 1.02, y) + 0.025 * Math.sin(y * 9); for (let i = 0; i < 6; i++) { const a = i * 0.17, b = a + 0.17; k.turn(i % 2 ? C.frame : 0xffb02a, Array.from({ length: 4 }, (_, j) => { const y = a + ((b - a) * j) / 3; return [R(y), y] as [number, number]; }), 0, 0, 0, 34, KNIT); } k.push(0, 0.02, 0, Math.PI / 2).add(new THREE.TorusGeometry(0.82, 0.1, 10, 36), C.frame, KNIT, 0, [6, 0.7]).pop(); const S: V3[] = [[0, 0.92, 0.02], [0.04, 1.08, 0.36], [0.34, 1.02, 0.72], [0.64, 0.66, 0.84], [0.74, 0.24, 0.86]], c = new THREE.CatmullRomCurve3(S.map(p => new THREE.Vector3(...p))); for (let i = 0; i < 7; i++) { const pts: V3[] = []; for (let j = 0; j <= 4; j++) { const p = c.getPoint((i + j / 4) / 7); pts.push([p.x, p.y, p.z]); } k.rope(i % 2 ? 0xffb02a : C.frame, pts, u => 0.45 - 0.35 * ((i + u) / 7) ** 0.7, 4, 16, KNIT); } k.ball(0xf0402a, 0.75, 0.1, 0.87, 0.2, COIR, 0.05, 14); k.bone = 0; return k;
}

export function createWendRoom() {
  const group = new THREE.Group(), lit = { value: Array(SLOTS).fill(1) as number[] }, { k, g, hung } = fixed(), tex = new THREE.DataTexture(new Float32Array(1024), 256, 1, THREE.RGBAFormat, THREE.FloatType), bend: Bend = { uSpine: { value: tex }, uLay: { value: new THREE.Vector4(1, 1, 0, 1) }, uBone: { value: Array.from({ length: BONES }, () => new THREE.Matrix4()) } };
  tex.needsUpdate = true; const x0 = level.wend!.x0, y0 = level.wend!.ys[0]; group.position.set(x0, y0, 0); group.name = 'wend-room'; group.add(k.build({ mat: stuff({ lit }) }), hung.build({ mat: stuff({ lit }), cast: false }), moving().build({ mat: stuff({ lit, bend }), cast: false }), glows(g, lit));
  const open = [0, 1, 2, 3].map(() => new Spring(46, 9)), ring = [0, 1, 2, 3].map(() => new Spring(260, 3.2)), press = [0, 1, 2, 3].map(() => new Spring(300, 20)), lamps = [0, 0, 0, 0], sill = [0, 0, 0, 0], M = new THREE.Matrix4(), Q = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), at = new THREE.Vector3(), from = new THREE.Vector3(MID, 2.8, -0.75); let on = -1, off = 0, carried = 0;
  const place = (i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, s = 1) => bend.uBone.value[i].makeTranslation(x, y, z).multiply(Q.makeRotationFromEuler(E.set(rx, ry, rz))).multiply(M.makeScale(s, s, s));
  return { group, lit,
    reset() { for (const s of [...open, ...ring, ...press]) s.set(0); lamps.fill(0); sill.fill(0); on = -1; off = carried = 0; lit.value.fill(1); CARRIED.value.set(0, -99, 0); },
    onEvent(e: GameEvent) { if (e.type === 'wend-light' && e.i !== undefined) ring[e.i].v += 5; },
    update(s: State, w: WendState, full: boolean[], f: Frame, tip: THREE.Vector3) {
      const dt = f.dt, l = w.legs[w.legs.length - 1], rests = w.mode === 'calm' || w.mode === 'sleep', soft = (a: number, b: number, k: number) => a + (b - a) * (1 - Math.exp(-k * dt)); void s;
      if (w.on !== on) { on = w.on; if (on >= 0) ring[on].v += 13; }
      for (let i = 0; i < 4; i++) {
        const side = i & 1 ? 1 : -1, x = doorX(i), y = doorY(i), t = doorTurn(i), c = Math.cos(t), n = Math.sin(t), h = 0.86 * -side; open[i].to = full[i] ? 1 : 0; open[i].tick(dt); ring[i].tick(dt); press[i].to = w.on === i ? 1 : 0; press[i].tick(dt);
        place(LEAF + i, x + c * h + n * 0.1, y, DEEP - n * h + c * 0.1, 0, t - side * 2.0 * clamp01(open[i].x) * (1 + 0.03 * open[i].v * 0), 0); place(RING + i, x + n * 0.2, y + 3.72, DEEP + c * 0.2, ring[i].x * 0.25, t, ring[i].x); place(MATS + i, matAt(i).x - x0, y + 0.005 - 0.035 * press[i].x, 0.02, 0, 0, 0);
        // His lamp says whose bell he will answer. The line of light says that he is there.
        const chosen = !rests && w.mode === 'go' && (w.next === i || w.lit === i); lamps[i] = soft(lamps[i], chosen ? 1 : 0.12, 9); sill[i] = soft(sill[i], w.lit === i ? 1 : 0, w.lit === i ? 14 : 5); const breath = w.lit === i ? 0.9 + 0.1 * Math.sin(f.time * 9) : 1;
        lit.value[SILL + i] = 0.03 + sill[i] * breath; lit.value[LAMP + i] = rests ? soft(lit.value[LAMP + i], 0.7, 2) : lamps[i] * 1.25; lit.value[WARM + i] = 0.15 + 0.85 * clamp01(open[i].x); lit.value[MAT + i] = 0.2 + 1.9 * press[i].x;
      }
      // Behind the walls: his lamp, on its way to the door it will come out of.
      const away = l && w.mode === 'go' && (w.d > wide() - 0.5 || w.d < 0); carried = soft(carried, away ? 1 : 0, away ? 7 : 4); if (l) { const a = w.lit >= 0 ? w.lit : w.next >= 0 ? w.next : doorOf(l.y, -l.dir), out = !away, k = out ? doorOf(l.y, l.dir) : a; at.set(x0 + (k & 1 ? L - 1.4 : 1.4), y0 + doorY(k) + (k >> 1 ? 4.3 : 3.8), 0); const v = CARRIED.value; if (carried < 0.05) { const e = doorOf(l.y, -l.dir); v.x = x0 + (e & 1 ? L - 1.4 : 1.4); v.y = y0 + doorY(e) + (e >> 1 ? 4.3 : 3.8); } v.x = soft(v.x, at.x, away ? 3.4 : 1); v.y = soft(v.y, at.y, away ? 3.4 : 1); v.z = carried; }
      // The nightcap comes off the bell and ends up on the only head that is still cold: his other end.
      off = w.mode === 'calm' ? Math.min(1, w.t / 0.85) : 0; const u = smooth(0, 1, off); at.copy(tip).sub(group.position); place(COSY, from.x + (at.x - from.x) * u, from.y + (at.y - from.y) * u + 7 * u * (1 - u), from.z + (at.z - from.z) * u, 0, 0.3 * u, 0.03 * Math.sin(f.time * 0.8) * (1 - u) - u * 1.0 + 5.3 * u * (1 - u) * 0.6, 1 - 0.52 * u); lit.value[END] = u; lit.value[CROWN] = 1;
    } };
}
void W;
