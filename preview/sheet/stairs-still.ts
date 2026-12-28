/** 9. First light on a hillside of a hundred steps, and on every one of them the sea has fallen asleep in its own small pane. The bell hangs over a jetty, too high. */
import type { Still } from '../sheet';
import { rng, noise } from '../../src/art';
import { GRASS, COBBLE, PLANK, PLASTER, STRIPES, glassBalls, glows } from './kit';
import { farHouse, stand } from './houses';
import { C, LIGHT, SEA } from '../../src/worlds/stairs-look';
void STRIPES;
export const still: Still = { sea: SEA, light: LIGHT, level: { start: { x: -4.4, y: 5.5 }, solids: [stand(-14, -2.6, 5.5)], calm: true, frames: [{ x0: -90, x1: 90, y0: -0.6, y1: 13.2 }] },
  build(k, group) {
    const r = rng(6), g: Parameters<typeof glows>[0] = [], P = C.panes, S = C.stone;
    // Each terrace is a bow round a hollow: nearer at both sides, far in the middle. In front of its wall the pane of the one below it, and a bright lip where that one ends.
    const edge = (i: number, x: number) => 1.2 - i * 4.1 - 6.5 * Math.exp(-((x - 3 - i * 0.25) ** 2) / (70 + i * 26)) + 1.6 * noise(x * 0.09 + i * 0.35, i * 0.4), up = (i: number, x: number) => -4.2 + i * 1.55 + 0.1 * Math.max(0, x - 6) * Math.min(1, i / 8) + 0.18 * Math.max(0, -x - 8) * Math.min(1, i / 8);
    for (let i = 0; i < 13; i++) { const w = 26 + i * 5.5, n = 34 + i * 3, y = (x: number) => up(i, x), c = P[[0, 1, 0, 3, 0, 1, 0, 0, 3, 0, 1, 0, 0][i % 13]], s = S[i % 3];
      for (let j = 0; j < n; j++) { const x0 = -w + (2 * w * j) / n, x1 = -w + (2 * w * (j + 1)) / n, z0 = edge(i, x0), z1 = edge(i, x1), y0 = y(x0), y1 = y(x1), b0 = edge(i + 1, x0) - 0.4, b1 = edge(i + 1, x1) - 0.4; if (i < 1) { /* the lowest one is cut open in front */ }
        k.quad([[x0, y0 - 1.9, z0], [x1, y1 - 1.9, z1], [x1, y1, z1], [x0, y0, z0]], s, COBBLE); k.quad([[x0, y0, z0], [x1, y1, z1], [x1, y1, z1 - 0.45], [x0, y0, z0 - 0.45]], C.stoneLight, 0, 0.1);
        // the pane itself, thick and soft like a quilt, a little over the edge
        const h = 0.5, o = 0.2; k.quad([[x0, y0 - 0.02, z0 + o], [x1, y1 - 0.02, z1 + o], [x1, y1 + h, z1 + o - 0.12], [x0, y0 + h, z0 + o - 0.12]], c, 0, 0.22); k.quad([[x0, y0 + h, z0 + o - 0.12], [x1, y1 + h, z1 + o - 0.12], [x1, y1 + h, b1], [x0, y0 + h, b0]], c, 0, 0.16); k.quad([[x0, y0 + h - 0.05, z0 + o + 0.01], [x1, y1 + h - 0.05, z1 + o + 0.01], [x1, y1 + h + 0.03, z1 + o - 0.1], [x0, y0 + h + 0.03, z0 + o - 0.1]], 0xfffff0, 0, 0.42);
        // here and there a thread of it runs down to the next
        if (r() < 0.14) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2 + 0.16, ww = 0.16 + r() * 0.25; k.quad([[x - ww, y0 - 1.5, z + 0.16], [x + ww, y0 - 1.5, z + 0.16], [x + ww, y0 + 0.2, z], [x - ww, y0 + 0.2, z]], c, 0, 0.3); }
        if (r() < 0.05 && i > 2) { const x = x0, q = 0.7 + r() * 0.5; k.turn(r() < 0.6 ? C.grass : 0x7ad8a0, [[0.1, 0], [0.55, 0.5], [0.7, 1.3], [0.4, 2.4], [0, 3.4]].map(v => v.map(e => e * q)), x, y0 + 0.1, z0 - 0.7, 7, GRASS); } } }
    // small sheds up there, one window alight
    for (const [i, x] of [[4, -14], [5, 13], [7, 24], [8, -7], [9, 9], [10, -28], [11, 34], [11, 0]] as const) farHouse(k, x, up(i, x) + 0.1, edge(i, x) - 1.6, 2.6, 1.7, 1.8, i % 2 ? 0xfff0d8 : C.stoneLight, i % 3 ? C.roof : 0x3ab0b0, C.lamp, r, 0.7, 1.3);
    // steps up the middle of it
    for (let i = 0; i < 13; i++) for (let j = 0; j < 5; j++) { const x = 7.6 + i * 0.5, z = edge(i, x) + 0.9 - j * 0.3; k.box(C.stoneLight, 1.5, 0.31, 0.5, x, up(i, x) - 1.55 + j * 0.31, z, 0, 0.05); }
    // his landing, dry stone, a rail; and over it the jetty with the bell
    k.box(C.stoneLight, 9.6, 0.3, 4.4, -7.4, 5.2, -0.8, PLANK); k.box(S[2], 9.2, 0.7, 4, -7.4, 4.5, -0.8, COBBLE); for (const x of [-11.4, -7.6, -3.4]) { k.box(S[1], 1, 12, 1.4, x, -7.5, -0.3, COBBLE); k.box(C.stoneLight, 1.3, 0.3, 1.7, x, 4.2, -0.3); } for (let i = 0; i < 9; i++) k.ball(C.grass, 0.24 + r() * 0.22, -11.6 + r() * 7, 5.6, -2 - r() * 0.8, GRASS, 0.05, 0.8, 7); for (let i = 0; i < 6; i++) k.box(C.stoneLight, 0.9, 0.3, 2, -2.2 + i * 0.8, 4.6 - i * 0.75, -1.6, PLANK);
    for (const x of [-12.6, -8.9]) { k.beam(C.wood, [x, 5.4, -2], [x, 13.6, -2], 0.15); k.beam(C.wood, [x, 9, -2], [x + 1.6, 10.9, -1.6], 0.1); } k.box(0xa07ac8, 7.4, 0.28, 2.6, -9.6, 10.9, -1.2, PLANK); k.rope(C.wood, [[-8.9, 13.4, -2], [-7.4, 14, -1.4], [-6.7, 13.5, -1]], 0.1, 8); k.turn(0xffc840, [[0.12, 1.5], [0.42, 1.35], [0.56, 0.7], [0.72, 0.2], [0.9, 0]], -6.7, 11.8, -1, 16, 0, 0.45); k.ball(0xffe890, 0.17, -6.7, 11.72, -1, 0, 0.8); g.push({ x: -6.7, y: 12.3, z: -0.6, s: 2, c: 0xffe070, a: 0.25 });
    // the scarecrow with the good coat
    { const x = 3.6, i = 2, y = up(i, x), z = edge(i, x) - 1; k.beam(C.wood, [x, y, z], [x, y + 3.4, z], 0.09); k.beam(C.wood, [x - 1.5, y + 2.4, z], [x + 1.5, y + 2.6, z], 0.08); k.turn(C.coat, [[0.95, 0.7], [0.62, 1.7], [0.6, 2.5], [0.2, 2.8]], x, y, z, 10, PLASTER, 0.08, 0.6); for (const e of [-1, 1]) k.rope(C.coat, [[x + e * 0.4, y + 2.45, z], [x + e * 1.4, y + 2.5, z]], t => 0.3 + 0.1 * t, 3, 8, PLASTER, 0.08); k.ball(0xffe8b0, 0.42, x, y + 3.15, z, 0, 0.1); k.turn(0x3a4aa0, [[0.85, 0], [0.8, 0.06], [0.42, 0.12], [0.36, 0.6], [0, 0.66]], x, y + 3.4, z, 12); }
    for (let i = 0; i < 9; i++) { const x = -150 + i * 38 + r() * 14, h = 26 + r() * 26; k.turn([0x5ac8c0, 0x7ad8c0, 0x9ae0d0][i % 3], [[42, -30], [30, 4], [16, h * 0.6], [0, h]], x, 0, -170 - r() * 50, 12, GRASS); }
    group.add(glassBalls(Array.from({ length: 12 }, (_, j) => { const i = 1 + (j % 6), x = 1 + r() * 13; return { x, y: up(i, x) + 0.6, z: edge(i, x) - 0.8, s: 0.3 + r() * 0.2, c: [0xff7a5a, 0xffd23a, 0x5ae0d0, 0xc08aff][j % 4] }; }))); group.add(glows(g));
  } };
