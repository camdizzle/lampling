/** D. A hall as tall as a street, tiled in teal and cream, red front doors in both walls one above the other to the very end, and a violet sea lying in it exactly at one doorstep. Under a door beside him a line of honey. */
import type { Still } from '../sheet';
import { rng } from '../../src/art';
import { COBBLE, GLASS, GLAZE, PLANK, PLASTER, glows, type Kit } from './kit';
import { stand } from './houses';
import { C, LIGHT, SEA } from '../../src/worlds/doors-look';
void COBBLE;
/** A front door with everything that belongs to it, looking along +z, its foot at the origin. `light`: what lies under it. */
function door(k: Kit, light: 0 | 1 | 2 = 0, ajar = false, lampOn = true) {
  k.box(C.frame, 2.1, 3.4, 0.24, 0, 0, 0); k.box(0x1a0a18, 1.5, 2.6, 0.1, 0, 0.12, 0.1); if (ajar) { k.quad([[-0.75, 0.12, 0.17], [0.75, 0.12, 0.17], [0.75, 2.7, 0.17], [-0.75, 2.7, 0.17]], C.honey, GLASS, 1.6); k.push(-0.75, 0.12, 0.17, -0.95); k.box(C.door, 1.4, 2.5, 0.1, 0.7, 0.05, 0, PLANK); k.pop(); }
  else { k.box(C.door, 1.42, 2.42, 0.1, 0, 0.22, 0.16); for (const [x, y, h] of [[-0.33, 0.4, 0.75], [0.33, 0.4, 0.75], [-0.33, 1.35, 1.05], [0.33, 1.35, 1.05]]) k.box(0xc02a1c, 0.46, h, 0.05, x, y, 0.2); k.ball(C.brass, 0.09, 0.52, 1.25, 0.3, 0, 0.6, 1, 8); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, b = ((i + 1) / 6) * Math.PI, R = 0.74; k.quad([[0, 2.78, 0.2], [R * Math.cos(a), 2.78 + R * 0.72 * Math.sin(a), 0.2], [R * Math.cos(b), 2.78 + R * 0.72 * Math.sin(b), 0.2], [0, 2.78, 0.2]], light === 1 || ajar ? C.honey : 0x1a4a58, GLASS, light === 1 || ajar ? 2.4 : 0.15); }
  k.box(C.frame, 2.5, 0.2, 0.7, 0, 3.4, 0.2); if (light) k.quad([[-0.72, 0.08, 0.3], [0.72, 0.08, 0.3], [0.72, 0.24, 0.3], [-0.72, 0.24, 0.3]], light === 1 ? C.honey : C.rose, GLASS, 5);
  k.box(C.cream, 2.3, 0.16, 1.1, 0, -0.16, 0.6); k.box(C.mat, 1.3, 0.05, 0.6, 0, 0, 0.7); k.beam(C.brass, [1.35, 2.75, 0.1], [1.35, 2.85, 0.55], 0.04); k.lamp(1.35, 2.25, 0.55, lampOn ? 0xffd890 : 0x2a4a50, 1, C.brass);
}
export const still: Still = { sea: SEA, light: LIGHT, sky: false, level: { start: { x: -1.4, y: 5 }, solids: [stand(-14, 0.8, 5, 1)], tide: { start: 4.72 }, frames: [{ x0: -90, x1: 90, y0: -1.2, y1: 13.4 }] },
  build(k, group) {
    const r = rng(3), g: Parameters<typeof glows>[0] = [], cx = 0.7, X = 12.4, F = 5, deep = 62;
    for (const s of [-1, 1]) for (let f = -1; f < 6; f++) { const x = cx + s * X, y = f * F; const wall = (y0: number, y1: number, c: number, kind: number) => { const q = [[x, y0, -deep], [x, y0, 3], [x, y1, 3], [x, y1, -deep]]; k.quad(s < 0 ? [q[1], q[0], q[3], q[2]] : q, c, kind); }; wall(y, y + 1.5, C.tile, GLAZE); wall(y + 1.5, y + 1.7, C.brass, 0); wall(y + 1.7, y + F - 0.4, f % 2 ? 0x0c8a80 : 0x12a094, PLASTER);
      // galleries with a rail
      k.box(C.cream, 1.7, 0.4, deep + 2, x - s * 0.75, y - 0.4, -deep / 2 + 0.6); k.box(C.carpet, 0.9, 0.04, deep + 2, x - s * 0.8, y, -deep / 2 + 0.6); if (f > 0) { k.box(C.brass, 0.09, 0.09, deep, x - s * 1.55, y + 0.95, -deep / 2 - 0.5); for (let z = -1; z > -deep; z -= 1.9) k.box(C.brass, 0.06, 0.95, 0.06, x - s * 1.55, y, z); }
      for (let i = 0; i < 9; i++) { const z = -3.6 - i * 6.6, L = r(); k.push(x - s * 0.02, y, z, s < 0 ? Math.PI / 2 : -Math.PI / 2); door(k, L < 0.16 ? 2 : L < 0.3 ? 1 : 0, false, r() < 0.85); k.pop(); if (f > 0) g.push({ x: x - s * 0.7, y: y + 2.5, z: z - s * 1.35, s: 1.3, c: 0xffc070, a: 0.3 }); if (L < 0.3) g.push({ x: x - s * 0.5, y: y + 0.2, z, s: 2, c: L < 0.16 ? C.rose : C.honey, a: 0.6 }); }
    }
    // the far end: one great fanlight over a stair
    k.quad([[cx - X, -5, 3], [cx + X, -5, 3], [cx + X, -5, -deep], [cx - X, -5, -deep]], C.carpet, COBBLE); k.box(C.cream, 2 * X, 0.5, 0.5, cx, -5.4, 2, 0, 0); k.quad([[cx - X, -10, -deep], [cx + X, -10, -deep], [cx + X, 34, -deep], [cx - X, 34, -deep]], C.tileDark, PLASTER); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI, b = ((i + 1) / 10) * Math.PI, R = 8.6, y = 14, z = -deep + 0.3; k.quad([[cx, y, z], [cx + R * Math.cos(a), y + R * Math.sin(a), z], [cx + R * Math.cos(b), y + R * Math.sin(b), z], [cx, y, z]], i & 1 ? 0xffd070 : C.honey, GLASS, 1); k.beam(C.frame, [cx, y, z + 0.2], [cx + R * Math.cos(a), y + R * Math.sin(a), z + 0.2], 0.18, 0.18, 4); } k.box(C.frame, 18.4, 0.8, 1, cx, 13.4, -deep + 0.6); g.push({ x: cx, y: 17, z: -deep + 4, s: 18, c: 0xffa040, a: 0.2 });
    for (let i = 0; i < 3; i++) { k.push(cx - 5.4 + i * 5.4, 9, -deep + 0.6, 0, 1.2); door(k, i === 1 ? 1 : 0); k.pop(); } k.box(C.cream, 21, 0.5, 4, cx, 8.4, -deep + 2);
    // flights of stairs that cross the hall
    const flight = (z: number, y0: number, y1: number, s: number) => { const n = 14; for (let i = 0; i < n; i++) { const t = i / n, x = cx + s * (-X + 1.6 + t * (2 * X - 3.2)), y = y0 + (y1 - y0) * t; k.box(C.cream, (2 * X - 3.2) / n + 0.08, 0.34, 2.2, x + s * 0.65, y - 0.1, z); k.box(C.carpet, (2 * X - 3.2) / n + 0.1, 0.05, 1.2, x + s * 0.65, y + 0.25, z); k.box(C.brass, 0.06, 1, 0.06, x + s * 0.65, y + 0.2, z + 1.05); } k.beam(C.brass, [cx - s * (X - 1.6), y0 + 1.2, z + 1.05], [cx + s * (X - 1.6), y1 + 1.2, z + 1.05], 0.07, 0.07, 5); k.beam(C.wood, [cx - s * (X - 1.6), y0 - 0.4, z + 0.9], [cx + s * (X - 1.6), y1 - 0.4, z + 0.9], 0.22, 0.22, 4); }; flight(-19, 10, 15, 1); flight(-33, 5, 10, -1); flight(-47, 15, 20, 1);
    // his landing, a wall with two doors on it, a hat stand, umbrellas
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) k.box((i + j) & 1 ? C.cream : C.tile, 1.45, 0.3, 1.45, -10 + i * 1.45, 4.7, -2.4 + j * 1.45); k.box(C.brass, 11.7, 0.12, 0.1, -4.9, 4.58, 1.3); for (const x of [-8, -3.2, 0.5]) k.beam(C.wood, [x, 4.7, 0.6], [x, -3, 0.6], 0.16);
    k.box(0x12a094, 4.6, 5, 0.5, -7.1, 5, -3.4, PLASTER); k.box(C.tile, 4.62, 1.3, 0.54, -7.1, 5, -3.4, GLAZE); k.box(C.brass, 4.7, 0.14, 0.6, -7.1, 6.3, -3.4); k.box(C.cream, 4.9, 0.4, 1.2, -7.1, 9.9, -3.3); k.push(-7.2, 5.02, -3.05); door(k, 1); k.pop(); g.push({ x: -7.2, y: 5.2, z: -2.4, s: 2.6, c: C.honey, a: 0.9 }, { x: -7.2, y: 8.2, z: -2.4, s: 1.8, c: C.honey, a: 0.5 }, { x: -5.8, y: 7.6, z: -2.2, s: 1.5, c: 0xffd890, a: 0.5 }); k.push(-7.1, 10.34, -3.05); door(k, 0); k.pop();
    k.beam(C.wood, [-3.9, 5, -2], [-3.9, 8, -2], 0.09); for (const s of [-1, 1]) k.rope(C.wood, [[-3.9, 7.4, -2], [-3.9 + s * 0.5, 7.5, -2], [-3.9 + s * 0.6, 8, -2]], 0.05, 6); k.turn(0x2a1a3a, [[0.55, 0], [0.55, 0.08], [0.32, 0.1], [0.34, 0.7], [0, 0.72]], -4.45, 7.9, -2, 12); k.turn(C.door, [[0.34, 0], [0.42, 0.1], [0.42, 0.8]], -2.8, 5, -2, 10); for (let i = 0; i < 3; i++) k.rope([C.honey, 0x3a50b0, C.carpet][i], [[-2.9 + i * 0.1, 5.2, -2], [-3 + i * 0.22, 6.5, -2]], t => 0.1 - 0.04 * t, 2, 6);
    // to the right, higher up, another door: this one tells of the sea
    k.box(C.cream, 5.4, 0.4, 3, 8.9, 7.1, -2.2); k.box(C.carpet, 5.4, 0.06, 1.6, 8.9, 7.5, -2); k.box(C.tile, 4.2, 5, 0.5, 9.4, 7.5, -3.6, GLAZE); k.push(9.2, 7.55, -3.25); door(k, 2); k.pop(); g.push({ x: 9.2, y: 7.7, z: -2.6, s: 2.4, c: C.rose, a: 0.9 }); k.turn(C.rose, [[0, 0], [0.12, 0.14], [0.06, 0.32], [0, 0.45]], 8.9, 6.75, -0.6, 8, GLASS, 3);
    // the chandelier: umbrellas and lamps
    k.beam(C.brass, [2.6, 40, -10], [2.6, 14.4, -10], 0.07); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832, x = 2.6 + Math.sin(a) * 2.9, z = -10 + Math.cos(a) * 2.9; k.rope(C.brass, [[2.6, 14, -10], [2.6 + Math.sin(a) * 1.7, 12.7, -10 + Math.cos(a) * 1.7], [x, 13.3, z]], 0.07, 6, 5); k.ball(0xffe0a0, 0.3, x, 13.6, z, 0, 2.2, 1, 8); g.push({ x, y: 13.6, z, s: 1.5, c: 0xffc070, a: 0.4 }); }
    // what a very wide window sees beside the hall: the front of its own walls
    for (const e of [-1, 1]) k.box(C.tileDark, 16, 90, 2, cx + e * (X + 8), -40, 0.6, PLASTER);
    group.add(glows(g));
  } };
