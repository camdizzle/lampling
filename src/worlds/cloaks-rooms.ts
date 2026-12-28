/** The Cloakroom at the Bottom, room by room: what stands there. Floors, ceilings and walls are drawn from the level itself, so nothing is where it is not; the rest is furniture. Coats go to the racks (cloaks-coats.ts). */
import * as THREE from 'three';
import { rng } from '../art';
import { level } from '../level';
import { BALCONY, CEIL, COUNTER, FIRST, FLOOR, GREAT, HALL, HIS, LOBBY, PAIR, SECOND, SMALL } from '../levels/cloaks';
import { BRASS, CARPET, HOLES, Kit, LIT, NAP, PANEL, PAPER, PLAIN, PLANK, type Glow } from './cloaks-kit';
import type { Coat } from './cloaks-coats';

/** Velvets as they are in his light. */
export const VELVET = [0xd01c46, 0x0c8a94, 0xe8981c, 0x6e34bc, 0x1c8c48, 0xe0561c, 0x2a52c8, 0xb02488], WOOD = 0x7a3e22, DARK = 0x2c1420, GOLD = 0xe8a83c, WINE = 0x8a1a3a;
export interface Lamp { x: number; y: number; z: number; r: number }
/** What is drawn together and left out while he is far away. */
export interface Room { x0: number; x1: number; far: number; k: Kit; group: THREE.Group }
export class Plan {
  rooms: Room[] = []; coats: Coat[] = []; lamps: Lamp[] = []; air: Glow[] = []; stars: Glow[] = []; r = rng(11);
  room(x0: number, x1: number, far = 14) { const q = { x0, x1, far, k: new Kit(), group: new THREE.Group() }; this.rooms.push(q); return q; }
  /** A rail with coats on it. `pal`: which velvets. `skip`: gaps. */
  rail(q: Room, x0: number, x1: number, y: number, z: number, o: { step?: number; s?: number; pal?: number[]; dim?: number; skip?: (x: number) => boolean; glide?: boolean; turn?: number } = {}) {
    const { step = 2.2, s = 1, pal = [0, 1, 2, 3, 4, 5, 6, 7], dim = 1, r = this.r } = { ...o, r: this.r }; q.k.beam(GOLD, [x0, y + 0.84 * s, z], [x1, y + 0.84 * s, z], 0.07 * s, 0.07 * s, 5, BRASS); for (let x = x0 + 1; x <= x1; x += 9) q.k.beam(GOLD, [x, y + 0.84 * s, z], [x, y + 4 * s, z], 0.035, 0.035, 4, BRASS);
    for (let x = x0 + step * 0.5; x < x1 - 0.6; x += step * (0.82 + r() * 0.36)) { if (o.skip?.(x)) { r(); continue; } const c = new THREE.Color(VELVET[pal[Math.floor(r() * pal.length)]]).multiplyScalar(dim * (0.8 + r() * 0.4)); this.coats.push({ x, y: y + (r() - 0.5) * 0.12, z: z + (r() - 0.5) * 0.5, s: s * (0.9 + r() * 0.18), ry: (r() - 0.5) * (o.turn ?? 1), c, ...(o.glide ? { from: x0, to: x1 } : {}) }); }
  }
  /** Buttons far away in the dark, like stars. */
  sky(x0: number, x1: number, y0: number, y1: number, n: number) { const { r } = this; for (let i = 0; i < n; i++) { const z = -18 - r() * 40, b = r(); this.stars.push({ x: x0 + r() * (x1 - x0), y: y0 + r() * (y1 - y0), z, s: 0.13 - z * 0.0045, c: b < 0.72 ? 0xffb850 : [0xff7a5a, 0x7ad8d0, 0xd090ff][i % 3], a: 0.3 + b * 0.6 }); } }
  /** A lamp on the wall under a pleated shade. */
  sconce(q: Room, x: number, y: number, z: number, r = 7, shade = 0xffa040) { const { k } = q; k.rope(GOLD, [[x, y - 0.5, z - 0.3], [x, y - 0.62, z], [x, y - 0.3, z + 0.12], [x, y, z + 0.12]], 0.04, 6, 5, BRASS); k.turn(shade, [[0.42, 0], [0.24, 0.5]], x, y - 0.1, z + 0.12, 14, LIT, 1.15); k.turn(GOLD, [[0.44, -0.04], [0.44, 0.02]], x, y - 0.1, z + 0.12, 14, BRASS, 0.3); k.ball(0xfff0c8, 0.13, x, y - 0.02, z + 0.12, LIT, 2.4, 1, 7); this.lamps.push({ x, y, z: z + 0.7, r }); this.air.push({ x, y, z: z + 0.5, s: 1.9, c: 0xff9a40, a: 0.34 }); }
}
/** The hats along the ceilings: under some of them somebody looks out (cloaks-extras.ts). */
export const HATS: { x: number; y: number; s: number }[] = [];
/** Hats, turned on a lathe: each stands on the origin. */
export function hat(k: Kit, n: number, x: number, y: number, z: number, s: number, c: number, ry = 0) {
  k.push(x, y, z, ry, s); const band = [0xffc070, 0xd83048, 0x18a098, 0xf0e0c0][n % 4];
  if (n % 5 === 0) { k.turn(c, [[0.62, 0], [0.66, 0.05], [0.4, 0.07], [0.36, 0.4], [0.42, 0.95], [0, 0.98]], 0, 0, 0, 14, NAP); k.turn(band, [[0.385, 0.1], [0.375, 0.26]], 0, 0, 0, 14, NAP); }
  else if (n % 5 === 1) { k.turn(c, [[0.6, 0.06], [0.58, 0.02], [0.38, 0.07], [0.42, 0.3], [0.3, 0.52], [0, 0.6]], 0, 0, 0, 14, NAP); k.turn(band, [[0.4, 0.08], [0.43, 0.2]], 0, 0, 0, 14, NAP); }
  else if (n % 5 === 2) { k.turn(c, [[0.4, 0], [0.42, 0.18], [0.3, 0.5], [0.16, 0.9], [0.05, 1.1]], 0, 0, 0, 12, NAP); k.turn(0xf0e0c8, [[0.44, 0], [0.47, 0.1], [0.43, 0.2]], 0, 0, 0, 12, NAP); k.ball(0xf0e0c8, 0.14, 0, 1.14, 0, NAP, 0, 1, 8); }
  else if (n % 5 === 3) { k.turn(c, [[0.85, 0.02], [0.8, 0.08], [0.4, 0.12], [0.38, 0.34], [0.24, 0.48], [0, 0.5]], 0, 0, 0, 16, NAP); k.turn(band, [[0.41, 0.12], [0.4, 0.24]], 0, 0, 0, 14, NAP); for (let i = 0; i < 3; i++) k.ball([0xff7a5a, 0xffc850, 0xd84a90][i], 0.1, 0.3 + i * 0.09, 0.24, 0.28 - i * 0.14, NAP, 0, 1, 6); }
  else { k.turn(c, [[0.5, 0], [0.46, 0.14], [0.55, 0.24], [0.52, 0.34], [0, 0.42]], 0, 0, 0, 14, NAP); k.quad([[-0.4, 0.06, 0.4], [0.4, 0.06, 0.4], [0.3, 0.02, 0.76], [-0.3, 0.02, 0.76]].reverse(), 0x1a1016); k.ball(GOLD, 0.07, 0, 0.22, 0.5, BRASS, 0.4, 1, 6); }
  k.pop();
}
/** A boot; its sole on the origin. */
function boot(k: Kit, x: number, y: number, z: number, s: number, c: number, ry: number) { k.push(x, y, z, ry, s); k.turn(c, [[0.17, 0.04], [0.17, 0.2], [0.15, 0.5], [0.18, 0.72]], 0, 0, 0, 9, BRASS); k.ball(c, 0.17, 0, 0.14, 0.2, BRASS, 0, 0.8, 9); k.box(0x1a1016, 0.32, 0.06, 0.62, 0, 0, 0.12); k.turn(0xffe0b0, [[0.185, 0.66], [0.185, 0.74]], 0, 0, 0, 9); k.pop(); }
function umbrella(k: Kit, x: number, y: number, z: number, c: number, lean: number) { k.push(x, y, z).tilt(0, lean); k.turn(c, [[0.03, 0], [0.13, 0.5], [0.12, 1], [0.05, 1.25]], 0, 0, 0, 8, NAP); k.rope(WOOD, [[0, 1.2, 0], [0, 1.6, 0], [0.09, 1.72, 0], [0.18, 1.6, 0]], 0.035, 7, 5); k.pop(); }

/** Which wall and which floor belong where. */
const tone = (x: number): [wall: number, carpet: number, wood: number] => (x < 24 ? [0x7a1c40, 0x9a1c3c, 0x6a3420] : x < 41.8 ? [0x0e5c66, 0xb0481c, 0x6a3a20] : x < 57.8 ? [0x5a1838, WINE, 0x4a2430] : x < 72.8 ? [0x14504a, 0x1a6a5c, 0x3a3428] : x < 102.8 ? [0x3a1c5a, 0x4a2480, 0x3a2438] : x < 146.8 ? [0x4a1a3c, 0xa05a1c, 0x42242e] : x < 172.8 ? [0x1c2c6a, 0x24409a, 0x2a2844] : x < 185.8 ? [0xa85a28, 0xb8382c, 0x7a4426] : x < 212.6 ? [0x7a1c38, 0xa81838, 0x5a2c24] : [0xa86a28, 0xb8382c, 0x7a4426]);
/** Floors, ceilings and walls, each as the simulation has it. */
function structure(p: Plan) {
  const S = level.solids, Z = 1.9, face = (k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, c: number, kind: number) => k.quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c, kind, 0, 1, [x0, y0]);
  for (const o of S) {
    if (o.kind === 'leaf') { shelf(p, o.x, o.x + o.w, o.y + o.h); continue; } if (o.kind !== 'ground') continue;
    // Long blocks are cut where the rooms change, so that each part goes with its room.
    const cuts = [o.x, ...p.rooms.map(q => q.x0).filter(x => x > o.x + 0.01 && x < o.x + o.w - 0.01), o.x + o.w].sort((a, b) => a - b), y0 = Math.max(o.y, -17), y1 = o.y + o.h, slab = o.w > 1.2;
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [a, b] = [cuts[i], cuts[i + 1]], m = (a + b) / 2, q = p.rooms.find(q => m >= q.x0 && m < q.x1)!, { k } = q, [wall, carpet, wood] = tone(m), roof = y1 > 12, first = i === 0, last = i + 2 === cuts.length, deep = slab ? -2.6 : -3.4;
      face(k, a, b, roof ? y0 : y0, y1, Z, roof ? 0x4a2438 : new THREE.Color(wood).multiplyScalar(0.62).getHex(), slab && (roof || o.h > 8) ? HOLES : PANEL);
      if (!roof || y1 < 12) { k.quad([[a, y1, Z], [b, y1, Z], [b, y1, 1.1], [a, y1, 1.1]], wood, PLANK); k.push(0, 0, 0); { const n = k.k.length; k.quad([[a, y1 + 0.012, 1.1], [b, y1 + 0.012, 1.1], [b, y1 + 0.012, -1.3], [a, y1 + 0.012, -1.3]], carpet, CARPET); for (let j = n; j < k.k.length; j += 4) { k.k[j + 2] += a; k.k[j + 3] /= 2.4; } } k.pop(); k.quad([[a, y1, -1.3], [b, y1, -1.3], [b, y1, deep], [a, y1, deep]], wood, PLANK);
        k.box(GOLD, b - a, 0.09, 0.1, m, y1 - 0.09, Z, BRASS, 0.16); k.box(wood, b - a, 0.3, 0.06, m, y1 - 0.42, Z + 0.02, PLAIN); k.box(GOLD, b - a, 0.05, 0.08, m, y1 - 0.5, Z + 0.02, BRASS, 0.08); }
      if (roof && slab) { k.quad([[a, y0, -66], [b, y0, -66], [b, y0, Z], [a, y0, Z]], DARK, PLANK); k.box(wood, b - a, 0.5, 0.16, m, y0, Z, PLANK); k.box(GOLD, b - a, 0.07, 0.12, m, y0 - 0.02, Z + 0.06, BRASS, 0.12); }
      const side = (x: number, w: -1 | 1) => { const lo = y0, c = roof && !slab ? wall : wood, d0 = slab ? deep : x > 185 && x < 213 ? -66 : -9; k.quad(w < 0 ? [[x, lo, d0], [x, lo, Z], [x, y1, Z], [x, y1, d0]] : [[x, lo, Z], [x, lo, d0], [x, y1, d0], [x, y1, Z]], c, slab ? PANEL : PAPER, 0, 1, [0, lo]); }; if (first) side(a, -1); if (last) side(b, 1);
      if (!slab && roof) { k.box(wood, o.w + 0.24, 0.3, 0.3, m, y0, Z - 0.1, PLANK); k.box(GOLD, o.w + 0.28, 0.06, 0.34, m, y0 - 0.03, Z - 0.1, BRASS, 0.2); k.quad([[a, y0, -9], [b, y0, -9], [b, y0, Z], [a, y0, Z]], wood); }
      if (!slab && !roof) { k.box(wood, o.w + 0.2, 0.2, 3.4, m, y1 - 0.2, 0.2, PLANK); }
    }
  }
}
/** What he stands on in the air: the shoulder of a very large hanger. */
function shelf(p: Plan, x0: number, x1: number, y: number) {
  const m = (x0 + x1) / 2, w = x1 - x0, q = p.rooms.find(q => m >= q.x0 && m < q.x1)!, { k } = q, z = -0.1, c = 0xa8602c; k.box(c, w, 0.2, 2, m, y - 0.2, z, PLANK); { const n = k.k.length; k.quad([[x0 + 0.05, y + 0.012, z + 0.94], [x1 - 0.05, y + 0.012, z + 0.94], [x1 - 0.05, y + 0.012, z - 0.94], [x0 + 0.05, y + 0.012, z - 0.94]], tone(m)[1], CARPET); for (let j = n; j < k.k.length; j += 4) k.k[j + 3] /= 1.88; }
  k.box(GOLD, w + 0.06, 0.07, 0.06, m, y - 0.08, z + 1.02, BRASS, 0.3); const s = w / 2; for (const zz of [0.7, -0.8]) k.rope(c, [[x0 + 0.06, y - 0.2, z + zz], [m - s * 0.62, y - 0.42, z + zz], [m, y - 0.74, z + zz], [m + s * 0.62, y - 0.42, z + zz], [x1 - 0.06, y - 0.2, z + zz]], t => 0.075 + 0.04 * Math.sin(t * 3.14), 14, 6, PLANK);
  k.rope(GOLD, [[m, y - 0.7, z - 1.05], [m, y + 0.7, z - 1.05], [m + 0.05, y + 1.25, z - 1.05], [m + 0.4, y + 1.55, z - 1.05], [m + 0.62, y + 1.2, z - 1.05], [m + 0.45, y + 0.95, z - 1.05]], 0.055, 18, 6, BRASS, 0.12);
  k.beam(GOLD, [m + 0.3, y + 1.55, z - 1.05], [m + 0.3, y + 12, z - 1.05], 0.03, 0.03, 4, BRASS);
}
export function plan(): Plan {
  HATS.length = 0; const p = new Plan(), r = p.r; const counter = p.room(-9, 24), lobby = p.room(24, 41.8), a = p.room(41.8, 57.8), b = p.room(57.8, 72.8), hall = p.room(72.8, 102.8), great = p.room(102.8, 146.8), pair = p.room(146.8, 172.8), small = p.room(172.8, 185.8), his = p.room(185.8, 212.6, 18), end = p.room(212.6, 240);
  structure(p); const floor = (q: Room, x0: number, x1: number, y: number, z1: number, c: number) => q.k.quad([[x0, y - 0.01, -2.6], [x1, y - 0.01, -2.6], [x1, y - 0.01, z1], [x0, y - 0.01, z1]], c, PLANK), back = (q: Room, x0: number, x1: number, y0: number, y1: number, z: number, c: number, dado = 1.6) => { q.k.quad([[x0, y0, z], [x1, y0, z], [x1, y0 + dado, z], [x0, y0 + dado, z]], WOOD, PANEL, 0, 1, [x0, 0]); q.k.box(GOLD, x1 - x0, 0.08, 0.1, (x0 + x1) / 2, y0 + dado, z, BRASS, 0.1); q.k.quad([[x0, y0 + dado, z], [x1, y0 + dado, z], [x1, y1, z], [x0, y1, z]], c, PAPER, 0, 1, [x0, 0]); };
  // The counter. Somebody was here only a moment ago.
  { const k = counter.k, y = COUNTER, z = -4.6; floor(counter, -6, 12, y, z, 0x5a2c1c); back(counter, -6, 12, y, 12.5, z, 0x8a1e48);
    k.box(WOOD, 9, 1.35, 0.9, 5.6, y, -2.7, PANEL); k.box(0xa05a2c, 9.3, 0.13, 1.2, 5.6, y + 1.35, -2.6, PLANK); k.box(GOLD, 9.34, 0.05, 1.24, 5.6, y + 1.3, -2.6, BRASS, 0.15); k.beam(GOLD, [1.2, y + 0.28, -2.06], [10, y + 0.28, -2.06], 0.06, 0.06, 6, BRASS);
    k.turn(GOLD, [[0.26, 0], [0.24, 0.05], [0.2, 0.08], [0.17, 0.2], [0.06, 0.27], [0.04, 0.33]], 4.6, y + 1.48, -2.4, 14, BRASS, 0.2); k.box(0xf8e6c0, 0.94, 0.62, 0.05, 6, y + 1.5, -2.4); k.box(0x7a1c38, 0.72, 0.07, 0.02, 6, y + 1.9, -2.36); k.box(0x7a1c38, 0.5, 0.05, 0.02, 6, y + 1.72, -2.36); k.box(0x7a1c38, 0.9, 0.16, 0.4, 7.7, y + 1.48, -2.5, NAP); k.box(0xf8e6c0, 0.8, 0.12, 0.34, 7.7, y + 1.5, -2.48); k.turn(0x18807a, [[0.16, 0], [0.2, 0.24], [0.2, 0.28]], 8.9, y + 1.48, -2.5, 10); k.turn(0xf8e6c0, [[0.04, 0.22], [0.03, 0.7]], 8.9, y + 1.48, -2.5, 6);
    // Pigeonholes, each with a number, some with something in them.
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const x = 1.6 + i * 1, yy = y + 2.6 + j * 0.86; k.box(0x1a0a14, 0.82, 0.68, 0.04, x, yy, z + 0.12); k.box(WOOD, 1.02, 0.09, 0.62, x, yy - 0.1, z + 0.34, PLANK); k.box(WOOD, 0.09, 0.86, 0.62, x - 0.5, yy - 0.1, z + 0.34, PLANK); k.box(GOLD, 0.24, 0.1, 0.02, x, yy - 0.09, z + 0.66, BRASS, 0.35); const n = Math.floor(r() * 7), c = VELVET[Math.floor(r() * 8)]; if (n < 2) k.ball(c, 0.24, x, yy + 0.2, z + 0.34, NAP, 0, 0.8, 14); else if (n === 2) k.box(c, 0.5, 0.36, 0.3, x, yy, z + 0.34, NAP); else if (n === 3) k.turn(c, [[0.2, 0], [0.22, 0.3], [0.1, 0.42]], x, yy, z + 0.34, 14, NAP); } k.box(WOOD, 9.2, 0.14, 0.7, 5.6, y + 6.86, z + 0.34, PLANK); for (let i = 0; i < 6; i++) hat(k, i + 1, 2 + i * 1.45, y + 7, z + 0.4, 0.9, VELVET[(i * 3 + 1) % 8], i);
    p.sconce(counter, -0.4, y + 3.7, z + 0.3, 8.5); p.sconce(counter, 11, y + 3.7, z + 0.3, 7.5); k.push(-2.6, y, -2.6); k.turn(0x18706a, [[0.42, 0], [0.36, 0.12], [0.44, 0.5], [0.36, 1], [0.46, 1.08]], 0, 0, 0, 14); k.pop(); [[0, -2.7, 0.12], [2, -2.45, -0.1], [5, -2.6, 0.02], [7, -2.8, -0.2]].forEach(([c, x, l], i) => umbrella(k, x, y + 0.3, -2.7 + (i % 2) * 0.2, VELVET[c], l)); boot(k, -4.4, y, -2.4, 1, 0xe8a020, 0.3); boot(k, -4, y, -2.5, 1, 0xe8a020, 0.1); k.box(0xb03048, 6, 0.03, 0.01, 0, 2.9, 1.95);
    // The stair well: brass bannisters far back, and the first rows of coats, going down and down.
    floor(counter, 12, 24, FLOOR, -30, 0x3a1a20); p.rail(counter, 12, 26, 5.4, -4.2, { pal: [0, 3, 7, 2], step: 2 }); p.rail(counter, 12, 26, 0.2, -4.6, { pal: [5, 0, 2, 1] }); p.rail(counter, 12, 26, -4.7, -4.2, { pal: [6, 1, 4, 3] }); p.rail(counter, 9, 28, 8, -9.5, { s: 1.15, dim: 0.8 }); p.rail(counter, 9, 28, 2, -10, { s: 1.15, dim: 0.75 }); p.rail(counter, 9, 28, -4.2, -10.5, { s: 1.15, dim: 0.7 }); p.sky(4, 36, -8, 14, 70); }
  // The children's pegs, low enough for them.
  { const k = lobby.k, z = -4.4; floor(lobby, 24, 41, FLOOR, z, 0x6a3420); back(lobby, 24.4, 41, FLOOR, LOBBY.top + 0.1, z, 0x127480, 1.2); k.box(0xa05a2c, 16, 0.3, 0.12, 32.8, FLOOR + 2.7, z + 0.05, PLANK);
    for (let i = 0; i < 13; i++) { const x = 25.6 + i * 1.18; k.rope(GOLD, [[x, FLOOR + 2.9, z + 0.1], [x, FLOOR + 2.8, z + 0.34], [x, FLOOR + 2.98, z + 0.44]], 0.035, 5, 5, BRASS, 0.2); if (i % 5 === 3) { hat(k, 2, x, FLOOR + 2.3, z + 0.4, 0.62, VELVET[(i * 5) % 8], 0); continue; } p.coats.push({ x, y: FLOOR + 2.52, z: z + 0.45 + 0.02 * i, s: 0.44 + (i % 3) * 0.03, ry: (r() - 0.5) * 0.5, c: new THREE.Color([0xe03050, 0xf0a828, 0x20a0a0, 0x8048c8, 0x38a058, 0xf07030][i % 6]) }); }
    for (let i = 0; i < 9; i++) { const x = 25.2 + i * 1.7, c = [0xe03828, 0xf0b020, 0x1c98a0, 0x3a58d0][i % 4]; boot(k, x, FLOOR, -2.9 - (i % 2) * 0.2, 0.62, c, 0.2); boot(k, x + 0.3, FLOOR, -2.8 - (i % 2) * 0.2, 0.62, c, -0.1); } k.box(WOOD, 5, 0.12, 0.7, 34.6, FLOOR + 0.62, -3.6, PLANK); for (const x of [32.4, 36.8]) k.box(WOOD, 0.12, 0.62, 0.6, x, FLOOR, -3.6, PLANK);
    // Drawn on the wall, by somebody small: a house, a sun, somebody with a very long arm.
    const chalk = 0xffe8c8, draw = (l: number[][]) => l.forEach((m, i) => { const n = l[i + 1]; if (n) k.beam(chalk, [m[0], FLOOR + m[1], z + 0.04], [n[0], FLOOR + n[1], z + 0.04], 0.022, 0.022, 3, PLAIN, 0.3); }), ring = (x: number, y: number, s: number) => draw(Array.from({ length: 11 }, (_, i) => [x + s * Math.sin(i * 0.6283), y + s * Math.cos(i * 0.6283)]));
    draw([[28.1, 3.45], [28.1, 4.05], [28.55, 4.5], [29, 4.05], [29, 3.45], [28.1, 3.45]]); draw([[28.45, 3.45], [28.45, 3.8], [28.65, 3.8], [28.65, 3.45]]); ring(31, 4.62, 0.2); ring(31, 4.62, 0.02); draw([[30.8, 3.3], [31, 3.75], [31, 4.42]]); draw([[31, 3.75], [31.2, 3.3]]); draw([[31, 4.2], [31.9, 4.45], [33, 4.2], [34.2, 4.4], [35.2, 4.1]]); ring(35.55, 4.3, 0.13); draw([[35.55, 3.6], [35.55, 4.16]]); draw([[35.4, 3.3], [35.55, 3.6], [35.7, 3.3]]); draw([[35.2, 4.1], [35.55, 3.95]]);
    p.sconce(lobby, 26.6, FLOOR + 4.3, z + 0.3, 7.5, 0xffb050); p.sconce(lobby, 38.9, FLOOR + 4.3, z + 0.3, 8, 0xffb050); }
  // Wine and rose: the first of the big ones.
  { const q = a; floor(q, 41.8, 57, FLOOR, -34, 0x3a1622); p.rail(q, 42, 57.4, -4.6, -4.4, { pal: [0, 7, 0, 5], step: 2.5 }); p.rail(q, 40, 60, -3.6, -7.4, { pal: [7, 3, 0], s: 1.1, dim: 0.85 }); p.rail(q, 39, 61, -4, -11, { pal: [0, 7, 3], s: 1.2, dim: 0.7 }); p.rail(q, 38, 62, -4, -15, { s: 1.25, dim: 0.6, step: 2.8 }); p.sky(36, 66, -8, -2.6, 46); p.sconce(q, 43.6, -5.4, -2.4, 6.2); }
  // Sea green. One of them is very large, and has something in its pocket.
  { const q = b, k = q.k; floor(q, 57.8, 72, FLOOR, -36, 0x1c2c28); p.rail(q, 61.5, 72, -1.4, -4.6, { pal: [1, 4, 6], step: 2.6 }); p.rail(q, 60, 73, -4.6, -6.6, { pal: [4, 1, 2], step: 2.5 }); p.rail(q, 56, 76, -1.6, -9.6, { pal: [1, 4, 3], s: 1.2, dim: 0.8 }); p.rail(q, 55, 77, -4.8, -14, { s: 1.25, dim: 0.6 }); p.sky(52, 80, -8, 0, 60);
    p.coats.push({ x: 59.7, y: -0.9, z: -2.6, s: 1.62, ry: 0.16, c: new THREE.Color(0x0c8a94) }); k.skin((u, v) => [58.86 + u * 1.15, -3.5 + v * 1.05 - 0.16 * Math.sin(u * 3.14) * (1 - v), -1.45 + 0.24 * Math.sin(u * 3.14)], 8, 3, 0x0a6a74, NAP); k.box(GOLD, 1.2, 0.07, 0.1, 59.43, -2.48, -1.4, BRASS, 0.4); }
  // The tall hall: violet, and so high that the coats hang in three storeys.
  { const q = hall, k = q.k; floor(q, 72.8, 102, FLOOR, -44, 0x2a1838); p.rail(q, 73, 92, 0.9, -4.8, { pal: [3, 7, 6], step: 2.7 }); p.rail(q, 73, 92, -4.6, -5.6, { pal: [3, 6, 2, 0], step: 2.5 }); p.rail(q, 91, 103, 5.8, -4.6, { pal: [2, 3, 7], step: 2.6 }); p.rail(q, 91, 103, -0.2, -5.4, { pal: [3, 0, 6], step: 2.6 }); p.rail(q, 91, 103, -4.7, -6, { pal: [6, 3, 1], step: 2.6 });
    for (const [z, s, d] of [[-9.6, 1.2, 0.8], [-14, 1.3, 0.65], [-19, 1.4, 0.5]]) for (const y of [7, 1, -4.4]) p.rail(q, 70 + z * 0.4, 106 - z * 0.3, y, z, { s, dim: d, step: 2.9 }); p.sky(62, 116, -8, 12, 130);
    // Drains in the floor, where the sea goes; and what it leaves behind.
    for (const x of [80, 87, 97]) { k.turn(0x1a1016, [[0.5, 0], [0, 0.001]], x, FLOOR + 0.03, -0.2, 16); k.turn(GOLD, [[0.56, 0], [0.56, 0.04], [0.48, 0.04]], x, FLOOR + 0.02, -0.2, 16, BRASS, 0.1); for (let i = -2; i < 3; i++) k.box(GOLD, 0.05, 0.03, 0.9, x + i * 0.18, FLOOR + 0.03, -0.2, BRASS, 0.05); } p.sconce(q, 74, -2, -2.4, 6.5); p.sconce(q, 100, 5, -2.4, 7); }
  // The balcony, and before it all of them at once.
  { const q = great, k = q.k; for (const y of [8.4, 3, -3, -4.6]) p.rail(q, 103, 118, y, y === -4.6 ? -7 : -5, { pal: [2, 5, 0, 7, 1], step: 2.4 }); for (const [z, s, d] of [[-9.5, 1.2, 0.85], [-14, 1.35, 0.7], [-19, 1.5, 0.55]]) for (const y of [11, 5, -1, -4.2]) p.rail(q, 100 + z * 0.4, 122 - z * 0.3, y, z, { s, dim: d, step: 2.8 }); p.sky(92, 134, -8, 16, 180);
    floor(q, 111, 146, FLOOR, -44, 0x3a2018); const g = GOLD, z = -1.6, y = BALCONY.y; for (let x = 103.2; x <= 111; x += 0.65) k.turn(g, [[0.05, 0], [0.09, 0.2], [0.04, 0.5], [0.07, 0.8], [0.05, 0.95]], x, y, z, 6, BRASS, 0.05); k.beam(0xa8602c, [102.9, y + 1, z], [111, y + 1, z], 0.1, 0.1, 7, PLANK);
    p.rail(q, 113, 146, -1.5, -4.4, { pal: [2, 5, 7], step: 3.1, glide: true }); p.rail(q, 113, 146, -4.7, -6.8, { pal: [0, 2, 3], step: 2.4 }); p.rail(q, 113, 150, -1.6, -10, { s: 1.2, dim: 0.8, glide: true, step: 2.8 }); p.rail(q, 113, 150, -4.6, -14.5, { s: 1.3, dim: 0.6 }); p.sky(112, 156, -8, 0, 90); p.sconce(q, 106.4, y + 2.7, -2.4, 6); }
  // Night blue, and two who have stood face to face for years.
  { const q = pair, k = q.k; floor(q, 146.8, 172, FLOOR, -40, 0x1a1c34); p.rail(q, 147, 172, -1.4, -5, { pal: [6, 1, 3], step: 2.7 }); p.rail(q, 147, 172, -4.7, -7, { pal: [6, 3, 7], step: 2.4 }); p.rail(q, 142, 178, -1.6, -11, { s: 1.2, dim: 0.75 }); p.rail(q, 142, 178, -4.6, -15.5, { s: 1.3, dim: 0.6 }); p.sky(140, 180, -8, 0, 90); p.sconce(q, 148.4, -5.3, -2.4, 6);
    for (const [x0, x1] of [[151.6, 155], [161.4, 164.8]]) { const m = (x0 + x1) / 2; k.box(0x3a2a58, x1 - x0 - 0.3, PAIR.shelf - FLOOR - 0.5, 1.5, m, FLOOR, -1.4, PANEL); for (const s of [-1, 1]) { k.box(0x4a3870, 1.4, 2.1, 0.08, m + s * 0.74, FLOOR + 0.15, -0.62, PANEL); k.ball(GOLD, 0.07, m + s * 0.14, FLOOR + 1.2, -0.54, BRASS, 0.5, 1, 7); } } }
  // Somewhere small and warm.
  { const q = small, k = q.k, y = SMALL.y; floor(q, 172.8, 185, y, -4.2, 0x7a4024); back(q, 173.2, 185, y, CEIL + 0.1, -4.2, 0xb8642c, 1.1); p.sconce(q, 179.3, y + 3, -3.9, 9, 0xffb860); k.box(0xb03048, 2.6, 0.5, 1, 176.7, y, -3.3, NAP); k.box(0xc84058, 2.6, 0.9, 0.3, 176.7, y + 0.4, -3.8, NAP); k.ball(0xf0b030, 0.3, 175.9, y + 0.75, -3.4, NAP, 0, 0.8, 9); k.rope(0x20a098, [[178, y + 0.02, -2.9], [178.6, y + 0.04, -2.4], [179.3, y + 0.03, -2.8], [180, y + 0.05, -2.5]], 0.09, 12, 6, NAP); k.ball(0x20a098, 0.24, 177.9, y + 0.22, -2.9, NAP, 0, 1, 9); for (let i = 0; i < 4; i++) { boot(k, 181.4 + i * 0.7, y, -3.4, 0.55 + (i % 2) * 0.1, [0xe03828, 0x1c98a0, 0xf0b020, 0x8048c8][i], 0.2); } for (let i = 0; i < 3; i++) p.coats.push({ x: 181.2 + i * 1.1, y: y + 2.8, z: -3.85 + i * 0.03, s: 0.42, ry: 0.2 * i, c: new THREE.Color([0xf0a828, 0xe03050, 0x20a0a0][i]) }); k.box(0xa05a2c, 4, 0.22, 0.1, 182.4, y + 2.9, -4.1, PLANK); }
  // His own. Round about hang the ones he loves best; the middle is his.
  { const q = his; floor(q, 185.8, 211.8, FLOOR, -40, 0x4a1c20); const mid = (HIS.x0 + HIS.x1) / 2; for (const [z, s, y] of [[-8.5, 1.15, 0.4], [-9.4, 1.15, -4.3], [-13, 1.3, 1], [-14, 1.3, -4], [-18, 1.4, 0]]) p.rail(q, HIS.x0 - 4, HIS.x1 + 4, y, z, { pal: z > -10 ? [0, 0, 5, 7] : [0, 3, 7, 6], s, dim: z > -10 ? 1 : 0.7, step: 2.5, skip: x => z > -10 && Math.abs(x - mid) < 5.5 }); p.sky(178, 220, -8, 1.4, 110);
    // A round carpet, and his number on it.
    for (let i = 0; i < 40; i++) { const t = (i / 40) * 6.2832, u = ((i + 1) / 40) * 6.2832; for (const [r0, r1, c] of [[0, 6.4, 0xb01c40], [6.4, 6.9, GOLD], [6.9, 7.6, 0x7a1430]]) q.k.quad([[mid + Math.cos(t) * r0, FLOOR + 0.02, -6 + Math.sin(t) * r0 * 0.42 * -1], [mid + Math.cos(t) * r1, FLOOR + 0.02, -6 - Math.sin(t) * r1 * 0.42], [mid + Math.cos(u) * r1, FLOOR + 0.02, -6 - Math.sin(u) * r1 * 0.42], [mid + Math.cos(u) * r0, FLOOR + 0.02, -6 - Math.sin(u) * r0 * 0.42]], c, NAP); } }
  // The wardrobe with the bell.
  { const q = end, k = q.k; floor(q, 212.6, 222, FLOOR, -4.4, 0x8a4a28); back(q, 212.6, 222, FLOOR, -2.9, -4.4, 0xc07a30, 1.4); p.sconce(q, 219.8, FLOOR + 4.2, -4.1, 9, 0xffc070); for (let i = 0; i < 3; i++) hat(k, i * 2, 213.8 + i * 1.3, FLOOR + 3.4, -3.9, 0.8, VELVET[i * 2], i); k.box(0xa05a2c, 4.4, 0.12, 0.8, 215.1, FLOOR + 3.28, -3.9, PLANK); }
  // On top of the ceilings, along the front: hats that were left as well.
  for (const o of level.solids) if (o.kind === 'ground' && o.w > 6 && o.y > -7 && o.x < 213) { const q = p.rooms.find(q => o.x + o.w / 2 >= q.x0 && o.x + o.w / 2 < q.x1)!; q.k.box(0x4a2430, o.w, 0.1, 1, o.x + o.w / 2, o.y + 0.62, 2.3, PLANK); q.k.box(GOLD, o.w, 0.05, 0.05, o.x + o.w / 2, o.y + 0.64, 2.8, BRASS, 0.2); for (let x = o.x + 1; x < o.x + o.w - 0.8; x += 1.7 + r() * 2.6) { HATS.push({ x, y: o.y + 0.72, s: 0.85 }); hat(q.k, Math.floor(r() * 5), x, o.y + 0.72, 2.3, 0.85, new THREE.Color(VELVET[Math.floor(r() * 8)]).multiplyScalar(0.55).getHex(), r() * 6); } }
  void FIRST; void SECOND; void HALL; void GREAT; return p;
}
