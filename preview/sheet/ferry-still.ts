/** 3. The hills have floated up, each with its tree and its rope, and between them comes a street of lit windows with two funnels, straight for the only light she can see. */
import type { Still } from '../sheet';
import { rng, noise } from '../../src/art';
import { GRASS, GLASS, PLANK, ROCK, glassBalls, glows, type Kit } from './kit';
import { stand } from './houses';
import { C, LIGHT, SEA } from '../../src/worlds/ferry-look';

export function ferryBody(k: Kit, L = 34) {
  const H = L / 2, hull = (y: number, t: number) => { const w = 3.4 - (1 - t) * 1.6; return [[-H + 1.5 * (1 - t), y, 0], [-H + 1.2, y, w], [H - 7, y, w], [H - 0.2 + 2.2 * t, y, 0], [H - 7, y, -w], [-H + 1.2, y, -w]]; };
  const rows: [number, number, number][] = [[-2, 0, 0x8a2a2a], [0.2, 0.45, C.hull], [1.5, 0.8, C.hull], [2.1, 1, C.trim], [2.45, 1, C.decks]]; for (let i = 0; i + 1 < rows.length; i++) { const A = hull(rows[i][0], rows[i][1]), B = hull(rows[i + 1][0], rows[i + 1][1]); for (let j = 0; j < 6; j++) { const l = (j + 1) % 6; k.quad([A[l], A[j], B[j], B[l]].reverse(), rows[i][2], PLANK); } } 
  for (let i = 0; i < 17; i++) k.turn(C.window, [[0.24, -0.02], [0, 0.02]].map(q => q), -H + 3 + i * 1.5, 1, 0, 3); 
  const deck = (n: number, x0: number, x1: number, y: number, w: number) => { k.box(C.decks, x1 - x0, 2.05, w, (x0 + x1) / 2, y, 0); k.box(C.trim, x1 - x0 + 1.2, 0.2, w + 1.3, (x0 + x1) / 2, y + 2.05, 0); const z = w / 2 + 0.03, m = Math.floor((x1 - x0) / 1.05); for (let i = 0; i < m; i++) { const q = x0 + 0.55 + i * ((x1 - x0 - 0.1) / m); k.quad([[q - 0.3, y + 0.5, z], [q + 0.3, y + 0.5, z], [q + 0.3, y + 1.5, z], [q - 0.3, y + 1.5, z]], C.window, GLASS, (i * 7 + n * 3) % 11 ? 1.05 : 0.1); } for (let q = x0 - 0.4; q < x1 + 0.4; q += 1.5) k.beam(C.decks, [q, y, w / 2 + 0.55], [q, y + 2.05, w / 2 + 0.55], 0.05, 0.05, 4); k.beam(C.decks, [x0 - 0.5, y + 0.8, w / 2 + 0.55], [x1 + 0.5, y + 0.8, w / 2 + 0.55], 0.05, 0.05, 4); };
  deck(0, -H + 2.5, H - 7, 2.45, 5.2); deck(1, -H + 3.6, H - 9.5, 4.7, 4.6); deck(2, -H + 6, H - 13, 6.95, 3.8); k.box(C.decks, 3, 1.9, 2.6, H - 11.6, 6.95, 0); k.box(C.window, 2.5, 0.9, 0.1, H - 11.6, 7.5, 1.32, GLASS, 1); k.box(C.trim, 3.6, 0.2, 3.2, H - 11.6, 8.85, 0);
  for (const x of [-H + 10, -H + 16]) { k.push(x, 8.8, 0).tilt(0, 0.09); k.turn(j => (j === 2 ? C.decks : j > 3 ? 0x1a2030 : C.funnel), [[1.15, 0], [1.1, 1.4], [1.05, 2.6], [1.02, 3.5], [1, 4.3], [1.12, 4.9], [0.8, 4.9]], 0, 0, 0, 14); k.pop(); }
  // paddle box: a half round with a sunburst
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI, b = ((i + 1) / 14) * Math.PI, R = 3.5, z = 3.55; k.quad([[0, 0.8, z], [R * Math.cos(a), 0.8 + R * Math.sin(a), z], [R * Math.cos(b), 0.8 + R * Math.sin(b), z], [0, 0.8, z]], i & 1 ? C.decks : C.trim); } k.turn(C.window, [[0.8, 0], [0.8, 0.2]], 0, 0.7, 3.6, 12, 0, 0.6);
  k.beam(C.decks, [H - 5, 2.4, 0], [H - 4.4, 12.4, 0], 0.12); k.beam(C.decks, [-H + 2.4, 2.4, 0], [-H + 1.8, 11.4, 0], 0.12);
}
export const still: Still = { sea: SEA, light: LIGHT, level: { start: { x: -3.2, y: 2.3 }, solids: [stand(-7.4, -1.2, 2.3, 1)], tide: { start: 0 }, frames: [{ x0: -90, x1: 90, y0: -3.6, y1: 11.4 }] },
  build(k, group) {
    const r = rng(8), g: Parameters<typeof glows>[0] = [];
    /** A loose hill: grass above, soil and roots below, one round tree, a rope to its stake. */
    const hill = (x: number, z: number, R: number, y: number, crown: number, grass: number, tree = 1, side = -0.45) => { const n = 18; k.skin((u, v) => { const a = u * 6.2832, q = v; const R1 = R * (q < 0.5 ? 1 - (0.5 - q) * 1.1 : Math.cos((q - 0.5) * Math.PI)) * (1 + 0.1 * (noise(Math.cos(a) * 2 + x, Math.sin(a) * 2) - 0.5)); return [x + Math.sin(a) * R1, y + (q < 0.5 ? -(0.5 - q) * R * 1.05 : Math.sin((q - 0.5) * Math.PI) * R * 0.52), z + Math.cos(a) * R1 * 0.75]; }, n, 12, (_u, v) => (v < 0.44 ? C.soil : grass), GRASS, 0, true);
      for (let i = 0; i < 9; i++) { const a = -1.4 + r() * 2.8, q = R * 0.75; k.rope(0x8a5a3a, [[x + Math.sin(a) * q, y - R * 0.25, z + Math.cos(a) * q * 0.75], [x + Math.sin(a) * q * 0.8, y - R * 0.6, z + Math.cos(a) * q * 0.7], [x + Math.sin(a) * q * 0.9 + r() - 0.5, y - R * (0.85 + r() * 0.5), z + Math.cos(a) * q * 0.7]], t => 0.09 * R * 0.4 * (1 - t * 0.8), 6, 5); }
      if (tree) { const tx = x + R * side, ty = y + R * 0.52 * Math.cos(side * 1.3), s = R * 0.3 * tree; k.rope(0x5a2a2a, [[tx, ty - 0.4, z - 0.6], [tx + 0.1 * s, ty + 1.3 * s, z - 0.6], [tx - 0.1 * s, ty + 2.6 * s, z - 0.6]], t => 0.2 * s * (1.3 - 0.6 * t), 5, 7); k.ball(crown, 1.7 * s, tx, ty + 3.5 * s, z - 0.6, GRASS, 0.06, 0.92, 14); k.ball(crown, 1.05 * s, tx + 1.15 * s, ty + 2.9 * s, z - 0.3, GRASS, 0.06, 0.9, 12); }
      for (let i = 0; i < 16; i++) { const a = r() * 6.28, q = r() * R * 0.8, h = Math.sqrt(Math.max(0, 1 - (q / R) ** 2)) * R * 0.52; k.turn([0xffffff, 0xffe070, 0xff8a7a][i % 3], [[0.06, 0], [0.13, 0.1], [0.02, 0.2]], x + Math.sin(a) * q, y + h + 0.05, z + Math.cos(a) * q * 0.75, 6, 0, 0.25); } };
    hill(-4.3, -0.6, 4.4, 0.05, C.crowns[0], C.grass[0], 0.95, -0.62); k.rope(C.rope, [[-7.6, -0.4, 1.8], [-9, -2.4, 1.9], [-11.5, -4.6, 1.9]], 0.07, 10);
    hill(11.2, 0.2, 3.1, 0, C.crowns[1], C.grass[1], 1.15, 0.2); k.rope(C.rope, [[8.6, -0.6, 1.4], [7, -3, 1.9], [6.4, -6, 1.9]], 0.06, 10);
    // the meadow is still there, under the sea
    k.skin((u, v) => { const x = -70 + u * 140, z = 1.9 - v * 60; return [x, -3.4 + 1.1 * noise(x * 0.16, z * 0.2) - v * 2, z]; }, 60, 16, (u, v) => C.grass[(Math.floor(u * 60) * 7 + Math.floor(v * 16) * 3) % 3], GRASS, 0.05, true); k.box(C.soil, 140, 6, 0.4, 0, -9.2, 1.7, GRASS); for (let i = 0; i < 46; i++) { const x = -13 + r() * 28, z = 1.6 - r() * 6, h = 0.5 + r() * 0.9; k.rope(C.grass[2], [[x, -3.2, z], [x + 0.1, -3 + h * 0.5, z], [x + 0.3, -3 + h, z]], t => 0.06 * (1 - 0.7 * t), 3, 4); if (i % 2) k.ball([0xffffff, 0xffe070, 0xff8a9a][i % 3], 0.14, x + 0.3, -3 + h, z, 0, 0.5, 0.7, 6); }
    hill(17, -8, 4, 0, C.crowns[2], C.grass[2]); hill(-19, -14, 6, 0, C.crowns[1], C.grass[1]); for (let i = 0; i < 20; i++) { const z = -34 - i * 7.5, x = (r() - 0.5) * (110 + i * 13); hill(x, z, 5 + r() * 7, 0, C.crowns[i % 3], C.grass[i % 3], 0.9, (r() - 0.5)); }
    for (let i = 0; i < 15; i++) k.turn([0x1a7a48, 0x258a4a, 0x12663e][i % 3], [[34, -4], [26, 6], [14, 13 + r() * 8], [0, 16 + r() * 9]], -210 + i * 30 + r() * 10, 0, -200 - r() * 40, 14, GRASS);
    k.push(5.4, -0.2, -13, -0.16, 0.92); ferryBody(k); k.pop(); for (let i = 0; i < 4; i++) g.push({ x: -4 + i * 6.5, y: 5, z: -9, s: 6, c: 0xff8a20, a: 0.12 }); for (let i = 0; i < 7; i++) { const t = i / 6; k.ball(0xffe0c0, 0.9 + t * 1.8, -2 - t * 13, 14.2 + t * 2.6 + Math.sin(i * 2) * 0.5, -13, 0, 0.16, 0.8, 10); }
    // her lamps on a string, and their light on the water
    for (let i = 0; i <= 20; i++) { const t = i / 20, x = -10.6 + t * 28, y = 11.2 + 3.4 * (2 * t - 1) ** 2 - 1; k.ball([0xffd060, 0xff7a5a, 0x7af0c0][i % 3], 0.2, x, y, -12, 0, 2.2, 1, 7); g.push({ x, y, z: -11.8, s: 0.9, c: [0xffd060, 0xff7a5a, 0x7af0c0][i % 3], a: 0.5 }); }
    group.add(glassBalls(Array.from({ length: 24 }, (_, i) => ({ x: -26 + r() * 60, y: 0.15, z: -5 - r() * 40, s: 0.3 + r() * 0.45, c: [0xff5a3a, 0xffd23a, 0x3ae08a, 0x4ab0ff, 0xfff0d0][i % 5] })))); group.add(glows(g)); void ROCK;
  } };
