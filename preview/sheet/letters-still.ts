/** 6. Air. He stands on a ledge of a thin rock and looks at what he has posted: every letter he stepped on is alight and climbs, a long crooked stair into the dark. */
import * as THREE from 'three';
import type { Still } from '../sheet';
import { rng, noise } from '../../src/art';
import { GRASS, PLANK, ROCK, glows, type Kit } from './kit';
import { stand } from './houses';
import { C, LIGHT, SEA } from '../../src/worlds/letters-look';

/** A letter folded into a paper balloon: an envelope blown up like a cushion, its folds and its seal in front, light inside. The origin is the middle of its upper edge. */
export function letter(k: Kit, x: number, y: number, z: number, s: number, turn: number, c: number, light: number, glow: number, tilt = 0) {
  k.push(x, y, z, turn, s).tilt(0, tilt); const W = 1.45, H = 0.95, f = (a: number, b: number, e: number) => { const t = Math.max(0, (1 - a ** 4) * (1 - b ** 4)) ** 0.55; return [a * W * (1 - 0.05 * b * b), -H + b * H * (1 - 0.07 * a * a), e * 0.72 * t]; };
  // which fold a place on its face belongs to: the flap comes down from above, the two sides meet under it, the lower one lies over them
  const fold = (a: number, b: number) => (b > 0.95 - 1.15 * (1 - Math.abs(a)) ? 0 : -b > 0.1 + 0.85 * Math.abs(a) ? 1 : 2), mix = (n: number) => (n === 0 ? c : n === 1 ? light : new THREE.Color(light).lerp(new THREE.Color(c), 0.35).multiplyScalar(0.72).getHex()); const N = 12, M = 8;
  for (const e of [1, -1]) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a0 = -1 + (2 * i) / N, a1 = a0 + 2 / N, b0 = -1 + (2 * j) / M, b1 = b0 + 2 / M, q = [f(a0, b0, e), f(a1, b0, e), f(a1, b1, e), f(a0, b1, e)], n = e > 0 ? fold((a0 + a1) / 2, (b0 + b1) / 2) : 0; k.quad(e > 0 ? q : [q[1], q[0], q[3], q[2]], mix(n), 0, glow * (n === 2 ? 0.55 : n ? 1 : 0.8)); }
  const at = (a: number, b: number) => { const p = f(a, b, 1); return [p[0], p[1], p[2] + 0.02]; }; for (const e of [-1, 1]) k.rope(C.ink, [at(e * 0.98, 0.94), at(e * 0.66, 0.56), at(e * 0.33, 0.18), at(0, -0.2)], 0.028, 8, 4); for (const e of [-1, 1]) k.rope(C.ink, [at(e * 0.98, -0.94), at(e * 0.6, -0.6), at(e * 0.2, -0.26)], 0.02, 6, 4); k.ball(0x6a50c8, 0.2, 0, -H - 0.2 * H + 0.02, 0.74, 0, 0.35, 1, 10); k.pop();
}
/** A needle of rock: `ledges` are heights where it is wider. */
export function needle(k: Kit, x: number, z: number, y0: number, y1: number, w: number, c: number, seed: number) { const n = 22; k.skin((u, v) => { const a = -u * 6.2832, y = y0 + (y1 - y0) * v, st = Math.floor(v * n) / n, R = w * (1.15 - 0.95 * v ** 1.6) * (0.8 + 0.5 * noise(Math.cos(a) * 1.4 + seed, st * 9, Math.sin(a) * 1.4)); return [x + Math.sin(a) * R + 0.5 * w * Math.sin(v * 5 + seed), y, z + Math.cos(a) * R]; }, 12, n * 2, (u, v) => { const q = noise(u * 5 + seed, v * n * 0.8, seed); return q > 0.66 ? C.rockLight : q > 0.36 ? c : C.rockDark; }, ROCK, 0, true); }
export const still: Still = { sea: SEA, light: LIGHT, level: { start: { x: -4.2, y: 3 }, solids: [stand(-9, -2.8, 3, 1)], tide: { start: -13 }, frames: [{ x0: -90, x1: 90, y0: -1.8, y1: 12.6 }] },
  build(k, group) {
    const r = rng(33), g: Parameters<typeof glows>[0] = []; needle(k, -7.6, -1.6, -26, 21, 3.4, C.rock, 2);
    // his ledge: a slab, a bench, a box for letters, a line with letters that nobody has posted yet
    k.box(C.rockLight, 6, 0.4, 3.4, -5.8, 2.6, -0.6, ROCK); k.box(C.rock, 4.8, 1, 2.8, -6.3, 1.7, -0.7, ROCK); for (let i = 0; i < 12; i++) k.ball(C.moss, 0.16 + r() * 0.2, -8.6 + r() * 5.6, 3, -1.4 - r() * 0.6, GRASS, 0.05, 0.6, 7); k.box(0x4a6a9a, 0.9, 1.2, 0.7, -6.6, 3.5, -0.9, PLANK); k.beam(0x2a3a5a, [-6.6, 2.9, -0.9], [-6.6, 3.6, -0.9], 0.1); k.turn(0x4a6a9a, [[0.5, 0], [0.42, 0.25], [0, 0.4]], -6.6, 4.7, -0.9, 10); k.box(0x0a1a3a, 0.6, 0.09, 0.1, -6.6, 4.2, -0.52);
    // the stair of letters: near and large at his feet, then crooked, up and away
    const P = [[-0.4, 3.1, 0.2], [3.2, 4.3, -0.4], [6.6, 4.1, -1.2], [9.4, 5.7, -2.6], [7.8, 7.8, -4.4], [4, 8.6, -6], [0.6, 9.8, -8], [2.6, 12.2, -11], [7.4, 13.4, -15], [13.4, 14.4, -20], [15.6, 17.6, -26], [10.6, 20.4, -33], [3, 22.6, -41], [2, 27, -50], [11, 31, -60], [23, 34, -72], [27, 40, -85], [18, 46, -100], [8, 52, -116], [14, 60, -134], [32, 66, -154], [44, 75, -176]];
    P.forEach(([x, y, z], i) => { const c = C.paper[i % 3], l = C.light[i % 3], fresh = 0.5; letter(k, x, y, z, 1 + i * 0.045, 0.35 * Math.sin(i * 2.1), c, l, fresh, 0.1 * Math.sin(i * 1.3)); g.push({ x, y: y - 1, z: z - 0.8, s: 2.6 + i * 0.2, c: l, a: 0.2 }); });
    // those that are still dark hang on their lines between the rocks
    const line = (a: number[], b: number[], n: number, sag: number) => { const at = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; k.rope(0x9ac0d8, [at(0), at(0.25), at(0.5), at(0.75), at(1)], 0.035, 14, 4); for (let i = 1; i < n; i++) { const q = at(i / n); letter(k, q[0], q[1] - 0.1, q[2], 0.42, i, [0x9ab8d0, 0xa8a0d8, 0x8ac8c0][i % 3], 0x8ab0d0, 0.06); } };
    line([-6.6, 9.6, -2], [14, 1.4, -9], 9, 2.4); line([-9, 1, -2], [-26, 7, -16], 6, 1.5); line([13, 6, -14], [34, 8, -26], 7, 2);
    // other rocks, far apart, each with its mast
    needle(k, 14.5, -11, -26, 5.6, 2.6, 0x2c5a80, 5); needle(k, -22, -20, -26, 12, 3.6, 0x2a6a88, 8); needle(k, 30, -34, -26, 11, 4, 0x3a7a98, 3); needle(k, -14, -58, -26, 20, 5, 0x4a90a8, 12); needle(k, 52, -84, -26, 28, 7, 0x5aa0b4, 6); needle(k, -62, -90, -26, 34, 8, 0x5aa0b4, 9); needle(k, 5, -120, -26, 14, 7, 0x6ab0c0, 4);
    // clouds of thin mist over the far floor
    for (let i = 0; i < 26; i++) g.push({ x: -120 + r() * 240, y: -11 + r() * 5, z: -60 - r() * 120, s: 16 + r() * 18, c: 0xc8b8ff, a: 0.07 }); group.add(glows(g));
  } };
