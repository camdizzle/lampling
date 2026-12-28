/** 5. The bottom of a wine-dark sea. Great black trees seen from their roots up, on every bough pears of clear glass as tall as he is, and he sits in one of them. */
import * as THREE from 'three';
import type { Still } from '../sheet';
import { rng } from '../../src/art';
import { GRASS, PLAIN, ROCK, glassBalls, glows } from './kit';
import { stand } from './houses';
import { C, LIGHT, SEA } from '../../src/worlds/pears-look';

/** The outline of a pear, 1 wide at its belly; its middle at the origin. */
export const pearShape = () => new THREE.LatheGeometry(([[0, -1.02], [0.42, -0.96], [0.8, -0.68], [1, -0.22], [0.94, 0.22], [0.7, 0.62], [0.46, 0.98], [0.36, 1.32], [0.2, 1.52], [0, 1.58]] as const).map(q => new THREE.Vector2(q[0], q[1])), 28);
export const still: Still = { sea: SEA, light: LIGHT, level: { start: { x: -0.6, y: -9.6 }, solids: [stand(-2, 1, -9.6, 1)], tide: { start: 3 }, frames: [{ x0: -90, x1: 90, y0: -17, y1: -3 }] },
  build(k, group) {
    const r = rng(14), g: Parameters<typeof glows>[0] = [], pears: Parameters<typeof glassBalls>[0] = [];
    /** A tree: foot, height, how thick; its boughs bend down with what hangs on them. */
    const tree = (x: number, z: number, s: number, dark: number, hang: number, boughs: number) => {
      const y0 = -17.6; k.rope(dark, [[x, y0, z], [x + 0.5 * s, y0 + 5 * s, z], [x - 0.3 * s, y0 + 11 * s, z], [x + 0.4 * s, y0 + 20 * s, z]], t => (1.5 - 0.95 * t + 1.1 * Math.max(0, 0.16 - t) * 6) * s, 18, 10, ROCK);
      for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.52 + r() * 0.2, R = (3 + r() * 2.4) * s; k.rope(dark, [[x + Math.sin(a) * 0.6 * s, y0 + 2.6 * s, z + 0.4 * s], [x + Math.sin(a) * R * 0.55, y0 + 1.3 * s, z + Math.cos(a) * 1.2 * s], [x + Math.sin(a) * R, y0 - 0.4, z + Math.cos(a) * 1.9 * s]], t => (0.62 - 0.45 * t) * s, 9, 7, ROCK); }
      for (let i = 0; i < boughs; i++) { const e = i % 2 ? 1 : -1, y = y0 + (6.6 + i * 1.75) * s, L = (4.4 + r() * 3 - i * 0.12) * s, up = (1.1 + r() * 1.1) * s, zz = z + (r() - 0.4) * 1.6; const P = [[x, y, z], [x + e * L * 0.35, y + up, zz], [x + e * L * 0.75, y + up * 0.95, zz], [x + e * L, y + up * 0.2, zz]]; k.rope(dark, P, t => (0.5 - 0.4 * t) * s, 10, 7, ROCK); const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], p[2])));
        for (const t of [0.42, 0.72, 0.99]) { const q = cv.getPoint(t); if (r() < 0.3) { for (let j = 0; j < 5; j++) k.skin((u, v) => { const a = j * 1.25 + u * 0.5; return [q.x + Math.sin(a) * v * 0.8 * s, q.y + 0.15 + v * 0.3 * s - v * v * 0.5 * s, q.z + Math.cos(a) * v * 0.5 * s]; }, 1, 2, C.moss, GRASS); }
          if (r() < hang) { const c = C.glass[Math.floor(r() * 6)], S = (0.62 + r() * 0.34) * s, dy = (0.5 + r() * 0.7) * s; k.rope(dark, [[q.x, q.y, q.z], [q.x + 0.05, q.y - dy, q.z]], 0.06 * s, 1, 5); pears.push({ x: q.x + 0.05, y: q.y - dy - 1.5 * S, z: q.z, s: S, c }); g.push({ x: q.x, y: q.y - dy - 1.7 * S, z: q.z + 0.3, s: 2.3 * S, c, a: 0.42 }, { x: q.x, y: q.y - dy - 1.7 * S, z: q.z + 0.5, s: 0.7 * S, c: 0xfff0d0, a: 0.9 }); } } } };
    tree(-9.4, -2.6, 1.05, C.bark, 0.95, 7); tree(8.6, -3.6, 1.15, C.bark, 0.95, 7); tree(-17.5, -13, 1.1, 0x3a0c24, 0.8, 7); tree(0.6, -15, 1.2, 0x340a22, 0.9, 8); tree(18, -16, 1.2, 0x3a0c24, 0.85, 8); tree(-9, -29, 1.3, 0x5a1030, 0.7, 7); tree(12, -32, 1.3, 0x5a1030, 0.7, 7); tree(-30, -34, 1.4, 0x5a1030, 0.7, 7); tree(33, -36, 1.4, 0x5a1030, 0.6, 7);
    // the floor: roots, moss, a bench
    k.skin((u, v) => { const x = -60 + u * 120, z = 1.8 - v * 60; return [x, -17.5 + 1.1 * Math.sin(x * 0.4 + v * 4) * Math.min(1, v * 5) + v * 2, z]; }, 50, 14, (u, v) => ((Math.floor(u * 50) + Math.floor(v * 14)) % 3 ? 0x4a1034 : 0x5e1640), GRASS, 0, true);
    // nettles: hanging curtains and tufts from the ground, sour lime, saw-edged
    const strand = (x: number, y: number, z: number, L: number, dir = -1) => { const n = Math.round(L / 0.46); k.rope(C.nettleDark, [[x, y, z], [x + 0.12, y + dir * L * 0.5, z], [x - 0.05, y + dir * L, z]], 0.05, 6, 4, PLAIN, 0.6); for (let i = 1; i < n; i++) for (const e of [-1, 1]) { const q = y + dir * (i / n) * L, w = 0.62 * (1 - 0.45 * (i / n)), x1 = x + 0.12 * Math.sin((i / n) * 3); const P = [[x1, q, z], [x1 + e * w * 0.45, q + dir * 0.06 + 0.17, z + 0.12], [x1 + e * w, q + dir * 0.28, z + 0.05], [x1 + e * w * 0.45, q + dir * 0.2 - 0.12, z + 0.12]]; k.quad(e > 0 ? [P[0], P[3], P[2], P[1]] : P, (i & 1) ? C.nettle : 0xa0e020, PLAIN, 1.5); } };
    for (let i = 0; i < 6; i++) strand(3 + i * 0.78, -4.2 + (i % 3) * 0.3, 0.1 + (i % 2) * 0.4, 4.2 + (i * 7) % 3); for (let i = 0; i < 4; i++) strand(-5.9 + i * 0.62, -17.4, 0.4, 3.2 + (i * 5) % 3, 1); for (let i = 0; i < 4; i++) strand(11 + i * 0.7, -17.3, 0.5, 3.4 + (i * 5) % 2, 1); for (let i = 0; i < 12; i++) strand(-26 + i * 5 + r() * 3, -17, -9 - r() * 8, 3 + r() * 2, 1); g.push({ x: 5, y: -6.8, z: 0.8, s: 4.2, c: C.nettle, a: 0.3 }, { x: -4.8, y: -15.8, z: 1, s: 2.8, c: C.nettle, a: 0.3 });
    const shape = pearShape(); group.add(glassBalls(pears, shape, 0.16, 1.7, 0.72)); group.add(glassBalls([{ x: -0.6, y: -8.95, z: 0, s: 1.42, c: C.glass[0] }], shape, 0.05, 1.5, 0.16)); g.push({ x: -0.6, y: -8.8, z: -0.8, s: 4.6, c: 0xffa040, a: 0.5 }); k.rope(C.bark, [[-0.6, -6.7, 0], [-0.3, -6.1, 0], [0.1, -5.9, 0]], 0.09, 5);
    for (let i = 0; i < 60; i++) { const x = -14 + r() * 30, y = -17 + r() * 15, z = 1.4 - r() * 9; k.quad([[x, y, z], [x + 0.2, y + 0.06, z], [x + 0.26, y + 0.2, z + 0.1], [x + 0.05, y + 0.15, z + 0.08]], C.petal, 0, 0.35); } for (let i = 0; i < 16; i++) k.ball(C.glass[1], 0.05 + r() * 0.08, -1.6 + r() * 2, -7 + r() * 4, 0.4, 0, 0.8, 1, 6);
    // shafts of light from far above
    for (let i = 0; i < 5; i++) { const x = -15 + i * 8 + r() * 3; for (let j = 0; j < 5; j++) g.push({ x: x + j * 0.9, y: -2 - j * 3, z: -10, s: 5, c: 0xff5a78, a: 0.1 * (1 - j / 6) }); } group.add(glows(g));
  } };
