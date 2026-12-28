/** 1. He stands on the garden hill. The sea has just come up to the upstairs doors; under it the houses stand open like dolls' houses, a lamp on every floor. */
import type { Still } from '../sheet';
import { rng, noise } from '../../src/art';
import { GRASS, COBBLE, PLANK, GLAZE, GLASS, PLASTER, glassBalls, glows } from './kit';
import { bed, chimney, farHouse, nana, openHouse, slope, stand } from './houses';
import { C, LIGHT, SEA } from '../../src/worlds/town-look';
import * as THREE from 'three';
import { Kit } from './kit';

export const still: Still = { sea: SEA, light: LIGHT, level: { start: { x: -5.2, y: 6 }, solids: [stand(-9, -3.9, 6, 1)], tide: { start: 5.2 }, frames: [{ x0: -90, x1: 90, y0: -1.8, y1: 12.8 }] },
  build(k, group) {
    const r = rng(11), sea = 5.2;
    // his garden, on the flat roof of a bakery that is under the sea; its wall and its gate
    k.box(C.walls[1], 4.6, 7, 4, -6.6, -1, -2.1, PLASTER); for (let q = 0; q < 5; q += 0.98) for (const x of [-8.7, -4.5]) k.box(C.roofs[2], 0.4, 0.92, 0.4, x, q, 0, GLAZE); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) k.win(-7.8 + j * 1.25, 0.8 + i * 2.2, -0.08, 0.72, 1.3, C.lamp, 1.7); k.box(0xffd9a0, 5, 0.3, 4.6, -6.6, 5.72, -2); k.box(C.hill, 4.7, 0.3, 4.2, -6.6, 5.74, -2.1, GRASS);
    for (let i = 0; i < 15; i++) { const x = -8.6 + r() * 4, q = 0.6 + r() * 0.7; k.turn([0x4ab05a, 0x2f8a4a, 0x7ac04a][i % 3], [[0.3, 0], [0.5, 0.25], [0.3, 0.6], [0, 0.75]].map(v => v.map(e => e * q)), x, 6, -1.7 - r() * 2, 7, GRASS); if (i % 2) k.ball([0xff6a5a, 0xffd050, 0xfff0e0][i % 3], 0.13, x + 0.2, 6.75 * 1, -1.3 - r(), 0, 0.3, 1, 6); }
    for (const x of [-8.3, -6.5]) { k.box(0xd8b090, 0.5, 2.1, 0.6, x, 6, -1.5, COBBLE); k.ball(C.lamp, 0.22, x, 8.3, -1.5, 0, 1.8); } k.rope(C.wood, [[-8.3, 7.9, -1.5], [-7.4, 8.7, -1.5], [-6.5, 7.9, -1.5]], 0.09, 10);
    // the cypress that frames the picture
    k.turn(0x12604a, [[0.2, 0], [0.9, 0.8], [1.1, 2.2], [0.78, 4.4], [0, 7]], -10.8, 5, -4.4, 9, GRASS);
    // street, far down
    k.box(C.street, 90, 1, 9, 0, -1, -2.4, COBBLE); k.box(0x3a1c4c, 90, 3, 9, 0, -4, -2.4, COBBLE);
    // the open house, four floors, somebody asleep on each
    const X = 3.1, W = 7; openHouse(k, X, 0, W, 3, 2.45, C.roofs[0], C.walls[0], C.inside, sea); chimney(k, X + 2.1, 9.2, -1.8, 1.5, C.walls[1], C.roofs[2]); chimney(k, X - 2.2, 9, -2.2, 0.9, C.walls[1], C.roofs[1]);
    const Q = [C.roofs[2], C.roofs[3], C.roofs[1], C.roofs[4]]; for (let f = 0; f < 3; f++) { const y = f * 2.45 + 0.11, left = f % 2 ? -1 : 1; if (f) bed(k, X - left * 1.4, y, -2.5, 2.6, Q[f]); const lx = X + left * 1.5; k.lamp(lx, y + 1.25, -2.4, C.lamp, 1.25); k.beam(0x3a2420, [lx, y + 1.9, -2.4], [lx, y + 2.3, -2.4], 0.03); k.box(0x8a4a2a, 0.9, 0.8, 0.8, X + left * 2.7, y, -2.7, PLANK); k.win(X + left * 0.1, y + 0.85, -3.55, 0.75, 1, 0x2a5a6a, 0.4); if (f < 2) k.beam(C.wood, [X + left * 3.2, y, -1.6], [X + left * 2.0, y + 2.3, -1.6], 0.08); }
    k.turn(0x138a78, [[0.7, 0], [0.75, 0.2], [0.62, 0.3], [0.62, 1.2], [0.72, 1.3], [0.3, 1.5]], X - 1.6, 0.11, -2.4, 12, GLAZE); k.box(C.lamp, 0.55, 0.45, 0.1, X - 1.6, 0.5, -1.75, GLASS, 3); k.rope(0x138a78, [[X - 1.6, 1.4, -2.6], [X - 2.4, 2.4, -3]], 0.16);
    // upstairs door and jetty, at the waterline
    k.box(0xb8683a, 2.4, 0.16, 1.6, X + W / 2 + 1.25, 5.35, 0.3, PLANK); for (const s of [0.3, 2.2]) k.beam(0x6a3428, [X + W / 2 + s, 5.4, 0.9], [X + W / 2 + s, 0, 0.9], 0.08); k.beam(0x6a3428, [X + W / 2 + 2.2, 5.4, 0.9], [X + W / 2 + 2.2, 7.2, 0.9], 0.05); k.lamp(X + W / 2 + 2.2, 7.1, 0.9, C.lamp, 1.1);
    // its neighbour: closed, windows alight under the sea, a roof just out of it
    k.push(12.4, -4.4, -0.6); k.box(C.walls[3], 6, 8.7, 3.4, 0, 0, -1.6, PLASTER); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.win(-2 + j * 2, 0.9 + i * 2.05, 0.12, 0.8, 1.15, (i + j) % 4 ? C.lamp : C.darkGlass, (i + j) % 4 ? 2 : 0.05); slope(k, 3.4, 10.9, 8.6, -1.6, 0.6, 0.42, C.roofs[3], 12, 5); k.box(0xffd9a0, 4, 0.12, 0.3, 0, 10.85, -1.7); chimney(k, 1.6, 10.2, -1.8, 1.2, C.walls[1], C.roofs[1]); k.pop();
    // the town up its hill, far left to the middle
    const land = (x: number, z: number) => 24 * Math.exp(-((x + 26) ** 2) / 1100) * THREE.MathUtils.smoothstep(-z, 6, 62) + (noise(x * 0.12, z * 0.12) - 0.5) * 2; for (let row = 0; row < 12; row++) for (let i = -13; i < 9; i++) { const z = -9 - row * 4.8 - r() * 1.4, x = i * 4.7 + (row % 2) * 2.3 + (r() - 0.5) * 1.6, y = land(x, z); if (r() < 0.2 || y < 1.5 || (row < 1 && x > -4) || (x > 0 && row < 3)) continue; farHouse(k, x, y, z, 2.9 + r() * 1.3, 3.2 + r() * 2.6, 2.9, C.walls[Math.floor(r() * 5)], C.farRoofs[Math.floor(r() * 6.2) % 6], C.lamp, r, 0.6, 2.6, (r() - 0.5) * 0.3); if (r() < 0.25) k.turn(r() < 0.75 ? 0x1f6a4a : 0xe09a2a, [[0.12, 0], [0.9, 0.8], [1.1, 2], [0.7, 4], [0, 6.4]], x + 2.3, y, z + 1, 7, GRASS); }
    // houses with their upper floors out of the sea, to the right
    for (const [x, z, w, h, c, q] of [[10, -11, 4, 7, 1, 2], [-13, -8, 4.4, 7, 2, 0], [-18, -7, 4.4, 6, 0, 1], [16.5, -10, 4.6, 6.4, 2, 1], [22, -22, 4.4, 7.4, 0, 4], [35, -24, 5, 7, 1, 5]] as const) farHouse(k, x, 0, z, w, h, 3.2, C.walls[c], C.roofs[q], C.lamp, r, 0.75, 2.4);
    for (let i = 0; i < 13; i++) { const x = -150 + i * 26 + r() * 14, w = 14 + r() * 16, h = 9 + r() * 11; k.turn([0x1f7a5a, 0x2a6a6a, 0x3f8a4a][i % 3], [[w * 1.2, -14], [w, 0], [w * 0.7, h * 0.55], [w * 0.35, h * 0.9], [0, h]], x, 0, -150 - r() * 60, 14, GRASS); }
    const s = new Kit(); s.push(0, 0, 0, 0.35); nana(s); const m = s.build(false); m.position.set(31, 9, -86); m.scale.setScalar(0.85); group.add(m);
    const balls = Array.from({ length: 46 }, (_, i) => ({ x: i < 5 ? 11.4 + i * 3.4 + r() : 4 + r() * 60, y: 0, z: i < 5 ? -5.6 - r() * 2 : -9 - r() * 50, s: 0.4 + r() * 0.6, c: [0xff5a3a, 0xffc22a, 0x3ae0b0, 0x4a8aff, 0xff6ab0, 0xb8f04a][i % 6] })); balls.forEach(b => (b.y = sea + b.s * 0.3)); group.add(glassBalls(balls));
    const g: Parameters<typeof glows>[0] = []; for (let f = 0; f < 3; f++) g.push({ x: X + (f % 2 ? -1 : 1) * 1.5, y: f * 2.45 + 1.7, z: -2, s: 2.7, c: 0xffa040, a: 0.42 }); g.push({ x: X - 1.6, y: 0.8, z: -1.4, s: 2, c: 0xff7a20, a: 0.5 }, { x: X + W / 2 + 2.2, y: 7.3, z: 1, s: 1.6, c: 0xffa040, a: 0.5 }); group.add(glows(g));
  } };
