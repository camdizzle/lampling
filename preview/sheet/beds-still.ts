/** 2. A wide still river under more stars than anywhere else, and on it everybody's beds, one behind the other to the horizon. He stands at the foot of the first. */
import type { Still } from '../sheet';
import { rng } from '../../src/art';
import { GRASS, PLANK, STRIPES, glassBalls, glows, type Kit } from './kit';
import { stand } from './houses';
import { C, LIGHT, SEA } from '../../src/worlds/beds-look';
void STRIPES;
/** A brass bed afloat: its middle, how large, which quilt. The pillow is on the left. */
function brassBed(k: Kit, x: number, y: number, z: number, s: number, n: number, turn: number, near: boolean) {
  k.push(x, y, z, turn, s); const A = C.quilts[n % 6], B = C.quilts[(n + 3) % 6], W = 3.25; const rail = (q: number, h: number) => { for (const e of [-1.15, 1.15]) { k.beam(C.brass, [q, -0.3, e], [q, h, e], 0.09); k.ball(C.brass, 0.17, q, h + 0.12, e, 0, 0.25); } k.rope(C.brass, [[q, h - 0.15, -1.15], [q, h + 0.35, 0], [q, h - 0.15, 1.15]], 0.08, 8); if (near) for (const e of [-0.7, -0.25, 0.25, 0.7]) k.beam(C.brass, [q, 0.4, e], [q, h + 0.15, e], 0.04); };
  rail(-W, 2.6); rail(W, 1.55); k.box(C.linen, 6.3, 0.62, 2.2, 0, 0.1, 0); k.box(C.brass, 6.4, 0.16, 2.35, 0, 0.02, 0);
  k.ball(C.linen, 0.8, -2.3, 1.0, 0, 0, 0.08, 0.5); k.ball(C.shade, 0.33, -1.95, 1.4, 0.1); k.turn(A, [[0.36, 0], [0.3, 0.3], [0.02, 0.9]], -2.1, 1.5, 0.1, 8);
  // the quilt over somebody, and over the edge into the water
  k.skin((u, v) => { const q = -1.75 + u * 4.75, e = -1.28 + v * 2.56, b = 0.62 * Math.sin(Math.PI * Math.min(1, u * 1.35)) ** 0.8 * Math.cos((e / 1.28) * 1.4), edge = v === 1 ? 0.95 : v === 0 ? 0.6 : 0; return [q, 0.8 + b - edge + (edge ? 0.12 * Math.sin(u * 14) : 0), e * (edge ? 1.06 : 1)]; }, 10, 6, (u, v) => { const i = Math.floor(u * 10), j = Math.floor(v * 6); return j === 5 ? A : (i + j) % 3 === 0 ? A : (i + j) % 3 === 1 ? C.linen : B; });
  k.beam(C.brass, [-W, 2.6, 1.15], [-W, 3.5, 1.15], 0.05); k.lamp(-W, 3.4, 1.15, C.lamp, 1.4, C.brass); k.pop();
}
export const still: Still = { sea: SEA, light: LIGHT, level: { start: { x: 1.6, y: 1.0 }, solids: [stand(-4, 2.7, 1.0, 1)], tide: { start: 0 }, frames: [{ x0: -90, x1: 90, y0: -2.2, y1: 9.8 }] },
  build(k, group) {
    const r = rng(5), g: Parameters<typeof glows>[0] = []; brassBed(k, -0.7, 0.1, 0, 1, 0, 0, true); g.push({ x: -3.95, y: 3.8, z: 1.3, s: 2.6, c: C.lamp, a: 0.55 });
    for (let i = 0; i < 26; i++) { const t = i / 25, z = -7.5 - 150 * t ** 1.5, x = 6 + 13 * Math.sin(i * 0.62 + 0.4) * (0.55 + t * 2.2) + t * 14; brassBed(k, x, 0.05, z, 1.05, i + 1, 0.35 * Math.sin(i * 1.7), i < 5); g.push({ x: x - 3.3, y: 3.9, z: z + 1, s: 2 + t * 2.6, c: C.lamp, a: 0.42 * (1 - 0.6 * t) }, { x: x - 3.2, y: 0.1, z: z + 2, s: 1.6 + t * 2, c: C.lamp, a: 0.2 * (1 - 0.7 * t) }); }
    // the grand piano, its lid up like a sail
    k.push(12.6, 0, -4.2, -0.12); k.box(C.lacquer, 7.4, 1.15, 6, 0, 0.75, -3.2); k.box(0x1c4450, 7.4, 0.14, 1.5, 0, 1.15, 0.5); for (const e of [-3.55, 3.55]) k.box(C.lacquer, 0.4, 0.85, 1.6, e, 1.1, 0.5);
    k.box(C.lacquer, 6.8, 1.1, 0.25, 0, 1.75, -0.35); k.box(C.brass, 6.8, 0.1, 0.3, 0, 2.85, -0.35); for (let i = 0; i < 14; i++) { const q = -3.08 + i * 0.474; k.turn(0xfffbee, [[0.01, 0], [0.01, 0.01]], q, 1.3, 0, 4); k.quad([[q - 0.22, 1.3, 1.2], [q + 0.22, 1.3, 1.2], [q + 0.22, 1.62, -0.2], [q - 0.22, 1.62, -0.2]], 0xfffbee, 0, 0.12); k.quad([[q - 0.22, 0.95, 1.21], [q + 0.22, 0.95, 1.21], [q + 0.22, 1.3, 1.2], [q - 0.22, 1.3, 1.2]], 0xf0e8d0, 0, 0.05); if (![2, 6, 9, 13].includes(i)) k.box(0x080c10, 0.24, 0.2, 0.75, q + 0.237, 1.52, 0.15); }
    // its lid stands open to the right, with music on the desk
    k.skin((u, v) => { const w = 7.2 * (1 - 0.35 * v ** 2.2); return [-3.6 + u * w * (0.98 - 0.18 * v) + v * 0.9, 2.1 + v * 4.3 + 0.9 * Math.sin(u * Math.PI * 0.9) * v, -1.2 - v * 1.6]; }, 12, 5, (_u, v) => (v > 0.75 ? 0x2a6474 : 0x14323e)); k.beam(C.brass, [2.6, 2.1, -0.8], [3, 4.9, -1.7], 0.07); k.quad([[-1.3, 2.9, -0.3], [1.3, 2.9, -0.3], [1.2, 4.3, -0.75], [-1.2, 4.3, -0.75]], C.linen, 0, 0.12); for (let i = 0; i < 4; i++) k.beam(C.lacquer, [-0.95, 3.15 + i * 0.28, -0.32 - i * 0.09], [0.95, 3.15 + i * 0.28, -0.32 - i * 0.09], 0.025);
    k.lamp(-2.9, 2.85, -0.3, C.lamp, 1.5, C.brass); k.pop(); g.push({ x: 9.8, y: 3.3, z: -3.9, s: 2, c: C.lamp, a: 0.5 });
    // reeds: a dark frame in front, islands of them behind
    const reed = (x: number, z: number, h: number, c: number, w = 0.07) => { const a = (r() - 0.4) * 1.3; k.rope(c, [[x, -2.5, z], [x + a * 0.3, h * 0.55, z], [x + a, h, z]], t => w * (1 - 0.55 * t), 6, 4); if (r() < 0.55) k.rope(C.reedTips, [[x + a * 0.94, h - 0.4, z], [x + a * 1.08, h + 0.7, z]], (t: number) => w * 1.9 * Math.sqrt(Math.max(0.05, 1 - (2 * t - 1) ** 4)), 5, 7, 0, 0.05); else k.rope(c, [[x + a * 0.4, h * 0.6, z], [x + a * 0.8 + 0.7, h * 0.85, z], [x + a + 1.6, h * 0.72, z]], t => w * 1.3 * (1 - t), 6, 4); };
    for (let i = 0; i < 20; i++) reed(-9.6 + r() * 3 - (i % 3), 0.2 + r() * 1.4, 4.2 + r() * 4.2, i % 3 ? 0x05302e : C.reeds, 0.1); for (let i = 0; i < 11; i++) reed(12.4 + r() * 2.6, 0.3 + r() * 1.4, 2.6 + r() * 3.8, 0x05302e, 0.09);
    for (const [cx, cz, n] of [[-17, -22, 30], [-34, -48, 40], [34, -34, 34], [60, -70, 40], [-6, -90, 30]] as const) for (let i = 0; i < n; i++) reed(cx + (r() - 0.5) * 11, cz + (r() - 0.5) * 4, 2.4 + r() * 3.4, i % 4 ? 0x0c5a50 : 0x1a7a68, 0.12);
    for (let i = 0; i < 14; i++) { const x = -190 + i * 28 + r() * 12; k.turn([0x0a4a48, 0x0c5a50, 0x07403e][i % 3], [[26, -4], [20, 2.5], [11, 5.5 + r() * 5], [0, 7 + r() * 6]], x, 0, -190 - r() * 40, 12, GRASS); }
    // the other river, up there
    for (let i = 0; i < 620; i++) { const t = r(), w = (r() + r() + r() - 1.5) * (22 + 26 * t), x = -150 + t * 330, y = 16 + 40 * Math.sin(t * 2.6 + 0.1) + w * 0.6; if (y < 12) continue; const b = r() ** 3; g.push({ x, y, z: -330, s: 0.7 + b * 2.4, c: [0xf8fff0, 0xb0fff0, 0xffe8b0][i % 3], a: 0.5 + b * 1.2 }); } for (let i = 0; i < 22; i++) { const t = i / 21; g.push({ x: -150 + t * 330, y: 16 + 40 * Math.sin(t * 2.6 + 0.1), z: -335, s: 26 + r() * 14, c: 0x2ac0a0, a: 0.12 }); }
    group.add(glassBalls(Array.from({ length: 16 }, (_, i) => ({ x: -10 + r() * 34, y: 0.1, z: -4.5 - r() * 26, s: 0.24 + r() * 0.25, c: C.quilts[i % 6] })))); group.add(glows(g)); void PLANK;
  } };
