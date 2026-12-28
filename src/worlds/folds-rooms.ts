/** What stands about in the house: the front door, ladders on their rails, the ironing room with its lamps, the mending room under the second floor, and the frames that catch what falls on the stair. */
import * as THREE from 'three';
import { level } from '../level';
import { Bench, Benches, C, K, P, SILKS, h1, type Craft } from './folds-kit';
import { BACK, Pads, drawers, knob, label } from './folds-house';
import { NIGHT, sheet } from './folds-nights';

const lime: Craft = { c: P.lime }, warm: Craft = { c: P.limeWarm }, cool: Craft = { c: P.limeCool }, brass: Craft = { k: K.brass, c: P.brass, keep: 0.85, glow: 0.06 };
/** Lamps that burn in the house by day: x, y, and how strong. The wood about them is warm. */
export const LAMPS: [x: number, y: number, power: number][] = [[128.6, 5.0, 0.8], [134.2, 5.5, 0.9], [153.5, 6.6, 0.7], [161.5, 6.3, 0.8], [169.5, 6.6, 0.7]];

function ladder(b: Bench, x: number, floor: number, h: number, lean = 0.9) {
  const z0 = BACK + 0.22 + lean, z1 = BACK + 0.2; for (const s of [-0.38, 0.38]) { b.stick([x + s, floor + 0.12, z0], [x + s, floor + h + 0.5, z1 - 0.06], 0.055, { ...lime, seed: x }); b.turned([x + s, floor + 0.13, z0], 'x', [[0.001, -0.05], [0.13, -0.05], [0.13, 0.05], [0.001, 0.05]], 12, brass); }
  for (let y = 0.5; y < h; y += 0.42) { const z = z0 + ((z1 - z0) * y) / h; b.stick([x - 0.38, floor + y, z], [x + 0.38, floor + y, z], 0.04, warm); }
  b.rod([x - 2.6, floor + h, z1], 'x', 5.2, 0.04, brass); for (const s of [-0.38, 0.38]) b.stick([x + s, floor + h + 0.1, z1 + 0.05], [x + s, floor + h - 0.12, z1 + 0.02], 0.06, brass);
}
function basket(b: Bench, x: number, y: number, z: number, r: number, h: number, D?: Pads, seed = 0) { b.turned([x, y, z], 'y', [[0.001, 0.02], [r * 0.78, 0.02], [r * 0.95, h * 0.6], [r, h]], 14, { k: K.wicker, c: P.wicker, keep: 0.35 }); b.turned([x, y + h, z], 'y', [[r * 0.94, -0.05], [r * 1.06, -0.03], [r * 1.06, 0.05], [r * 0.94, 0.06]], 14, { k: K.wicker, c: P.wicker, keep: 0.45 }); if (D) D.pile(x, y + h * 0.7, z, r * 1.35, r * 1.2, 3, seed); }
/** A lamp on a long cord. */
function lamp(b: Bench, x: number, y: number, top: number, z = -1.7) {
  b.stick([x, y + 0.45, z], [x, top, z], 0.022, { c: P.dark, keep: 0.6 }); b.turned([x, y, z], 'y', [[0.62, -0.02], [0.58, 0.05], [0.20, 0.40], [0.09, 0.52], [0.001, 0.54]], 18, { c: P.limeCool, seed: x }); b.turned([x, y - 0.02, z], 'y', [[0.60, 0.0], [0.5, 0.05], [0.001, 0.06]].reverse() as [number, number][], 18, { k: K.lamp, c: P.lamp, glow: 1.0, keep: 1 });
  b.turned([x, y - 0.17, z], 'y', [[0.001, -0.02], [0.13, 0.05], [0.16, 0.15], [0.10, 0.27], [0.001, 0.29]], 12, { k: K.lamp, c: C(0xffe2a8), glow: 4.2, keep: 1 });
}
function ironing(b: Bench, D: Pads, x: number, w: number, silk: number, iron: boolean) {
  const z = -1.95, y = 1.32; b.box(x, y - 0.1, z - 0.35, x + w, y, z + 0.35, { k: K.linen, c: P.linen }, 'f'); b.turned([x + w, y - 0.1, z], 'y', [[0.35, 0], [0.35, 0.1], [0.001, 0.1]], 14, { k: K.linen, c: P.linen });
  for (const s of [-1, 1]) for (const dz of [-0.22, 0.24]) b.stick([x + w / 2 - s * 0.85, 0, z + dz], [x + w / 2 + s * 0.65, y - 0.1, z + dz], 0.04, { ...cool, seed: s });
  // The night that is being ironed hangs over the edge, half smooth and half not.
  const o: Craft = { k: K.silk, c: SILKS[silk], keep: 1, glow: 0.2, seed: silk }; b.box(x + 0.35, y, z - 0.36, x + w * 0.72, y + 0.03, z + 0.37, o, 'fb'); for (let i = 0; i < 7; i++) { const a = x + 0.35 + (i * (w * 0.72 - 0.35)) / 7, e = (w * 0.72 - 0.35) / 7, l = 0.55 + 0.09 * Math.sin(i * 1.7); b.panel([a, y - l, z + 0.38 + 0.03 * (i % 2)], [1, 0, 0], [0, 1, 0], e, l + 0.03, o); }
  if (iron) { const ix = x + w * 0.62; b.box(ix - 0.26, y + 0.03, z - 0.13, ix + 0.16, y + 0.14, z + 0.15, { k: K.brass, c: C(0x6c6a9a), keep: 0.6 }); b.stick([ix + 0.16, y + 0.08, z], [ix + 0.36, y + 0.05, z], 0.06, { k: K.brass, c: C(0x6c6a9a), keep: 0.6 }); b.stick([ix - 0.2, y + 0.14, z], [ix - 0.16, y + 0.36, z], 0.025, brass); b.stick([ix + 0.08, y + 0.14, z], [ix + 0.05, y + 0.36, z], 0.025, brass); b.stick([ix - 0.24, y + 0.37, z], [ix + 0.12, y + 0.37, z], 0.05, { c: P.cord, keep: 0.8, glow: 0.2 }); }
  D.pile(x + w * 0.90, y, z, 0.62, 0.6, 3, x);
}
/** A tailor's dummy, the size of a hero: somebody is meant to go out in one of these nights. */
function dummy(b: Bench, x: number, y: number, z: number, silk: number) {
  b.stick([x, y, z], [x, y + 0.7, z], 0.045, brass); for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; b.stick([x, y + 0.25, z], [x + Math.cos(a) * 0.36, y + 0.02, z + Math.sin(a) * 0.36], 0.035, brass); }
  b.turned([x, y + 0.65, z], 'y', [[0.001, 0], [0.30, 0.02], [0.33, 0.2], [0.24, 0.55], [0.34, 0.95], [0.30, 1.12], [0.11, 1.2], [0.10, 1.32], [0.001, 1.36]], 14, { k: K.linen, c: P.linen, seed: x }); knob(b, x, y + 2.0, z - 0.05, 0.07);
  b.turned([x, y + 0.42, z], 'y', [[0.62, 0], [0.50, 0.22], [0.30, 0.62], [0.255, 0.78]], 14, { k: K.silk, c: SILKS[silk], keep: 1, glow: 0.3, seed: silk });
}
const spool = (b: Bench, x: number, y: number, z: number, c: number, s = 1) => { b.turned([x, y, z], 'y', [[0.001, 0], [0.16 * s, 0], [0.16 * s, 0.05 * s], [0.10 * s, 0.07 * s]], 12, warm); b.turned([x, y, z], 'y', [[0.13 * s, 0.06 * s], [0.14 * s, 0.18 * s], [0.13 * s, 0.32 * s]], 12, { k: K.cord, c: C(c), keep: 0.8, glow: 0.2 }); b.turned([x, y, z], 'y', [[0.10 * s, 0.31 * s], [0.16 * s, 0.33 * s], [0.16 * s, 0.38 * s], [0.001, 0.38 * s]], 12, warm); };

export function rooms(near: Benches, D: Pads, group: THREE.Group) {
  const b0 = near.at(-3), W = -3.98;
  // The front door has just fallen shut. Noon still stands in its fanlight.
  b0.box(W, 0, -2.5, W + 0.10, 5.0, 0.7, { c: P.limeWarm, seed: 3 }, 'fl'); b0.panel([W + 0.12, 0.12, 0.45], [0, 0, -1], [0, 1, 0], 2.7, 3.2, { c: P.cord, keep: 0.55, seed: 4 }); for (const [y, h] of [[0.35, 1.1], [1.7, 1.4]]) for (const z of [0.25, -1.05]) b0.panel([W + 0.13, y, z], [0, 0, -1], [0, 1, 0], 1.0, h, { c: C(0xd8574a), keep: 0.5, seed: y });
  b0.turned([W + 0.13, 1.6, 0.18], 'x', [[0.001, 0], [0.07, 0.04], [0.09, 0.1], [0.001, 0.16]].reverse().map(q => q as [number, number]), 10, brass); for (let k = 0; k < 5; k++) b0.panel([W + 0.13, 3.5, 0.4 - k * 0.53], [0, 0, -1], [0, 1, 0], 0.46, 1.1, { k: K.lamp, c: C(0xfff0cc), glow: 3.0, keep: 1 });
  b0.box(-3.4, 0.0, -1.9, -0.9, 0.035, 0.8, { k: K.wicker, c: P.wicker, keep: 0.25 }, 'fb'); basket(near.at(-1), -2.9, 0, -2.3, 0.5, 1.0); for (const [x, c] of [[-3.05, 0x5a3aa8], [-2.8, 0x2c2a7c]] as [number, number][]) near.at(-1).stick([x, 0.1, -2.3], [x + 0.1, 1.7, -2.45], 0.06, { k: K.silk, c: C(c), keep: 1 });
  // The rack that catches the first night over everybody's head.
  { const b = near.at(9); for (const x of [8.15, 9.85]) { b.box(x - 0.07, 1.12, BACK, x + 0.07, 1.28, -0.02, warm, 'f'); b.stick([x, 0.35, BACK + 0.05], [x, 1.14, -0.7], 0.05, lime); b.turned([x, 1.30, -0.02], 'x', [[0.001, -0.07], [0.09, -0.07], [0.09, 0.07], [0.001, 0.07]], 10, brass); } b.rod([7.7, 1.06, -0.75], 'x', 2.6, 0.05, brass); }
  for (const [x, f, h] of [[18.2, 0, 7.6], [40.8, 0, 7.6], [73.6, 0, 7.6], [187.6, 9, 7.6]]) ladder(near.at(x), x, f, h);
  // The shelf for whoever rode up has something on it for him.
  D.pile(65.7, 7.5, -1.9, 1.2, 0.9, 4, 3); near.at(69).turned([68.8, 7.5, -1.9], 'y', [[0.001, 0], [0.26, 0], [0.33, 0.24], [0.27, 0.52], [0.13, 0.62], [0.16, 0.7], [0.001, 0.72]], 12, cool);
  // The ironing room.
  { const b = near.at(133); ironing(b, D, 126.8, 3.0, 2, true); ironing(b, D, 132.6, 3.2, 4, true); basket(b, 131.4, 0, -2.0, 0.55, 0.75, D, 5); basket(b, 137.0, 0, -2.1, 0.62, 0.8, D, 9); basket(b, 126.6, 0, -2.3, 0.45, 0.65, D, 12); D.pile(139.9, 0, -2.1, 1.1, 0.9, 11, 8); D.pile(138.3, 0, -2.35, 1.1, 0.9, 5, 21); }
  for (const [x, y] of LAMPS) lamp(near.at(x), x, y, y > 6 ? 7.8 : 38);
  // The mending room, under the second floor: a low wall of drawers, a long table, somebody's patience.
  { const F = 3.9, z = BACK + 0.2; for (const [a, e] of [[147, 172.5], [172.5, 184]]) { const b = near.at((a + e) / 2); b.panel([a, F, z], [1, 0, 0], [0, 1, 0], e - a, 5.1, { k: K.plaster, c: P.limeCool, seed: a }); b.box(a, F, z, e, F + 0.32, z + 0.08, warm, 'fblr'); if (e > 173) b.box(a, 8.72, z - 0.4, e, 9.02, z + 0.14, warm, 'fblr'); }
    drawers(near, 148.2, 152.6, F + 0.32, F + 1.7, z + 0.62, 0.68, 1.45, 5, 0.3, 0.05, 0.95); near.at(150).box(148.1, F + 1.68, z, 152.7, F + 1.78, z + 0.72, warm, 'f'); for (let i = 0; i < 7; i++) spool(near.at(150), 148.5 + i * 0.42 + 0.1 * h1(i), F + 1.78, z + 0.3 + 0.12 * (i % 2), [0xe8483a, 0xb7a3f0, 0xe0a94a, 0x2c2a7c, 0x35a69a, 0xe8483a, 0xfbf7ee][i], 1.1);
    const t = near.at(161); t.box(156.6, F + 1.2, z + 0.15, 163.4, F + 1.32, z + 1.15, warm, 'f'); for (const x of [156.9, 163.1]) for (const dz of [0.3, 1.0]) t.stick([x, F, z + dz], [x, F + 1.2, z + dz], 0.06, lime); D.pile(157.4, F + 1.32, z + 0.6, 1.0, 0.8, 4, 31); D.pile(162.6, F + 1.32, z + 0.6, 0.9, 0.7, 2, 37); spool(t, 160.9, F + 1.32, z + 0.7, 0xe8483a, 1.5); spool(t, 161.5, F + 1.32, z + 0.5, 0xe0a94a, 1.2); t.box(158.4, F + 1.32, z + 0.2, 160.3, F + 1.36, z + 0.95, { k: K.silk, c: SILKS[0], keep: 1, glow: 0.5 }, 'fb');
    for (const [x, s] of [[154.4, 1], [165.2, 3], [167.0, 5]]) dummy(near.at(x), x, F, z + 0.55, s); basket(near.at(170), 171.0, F, z + 0.65, 0.5, 0.7, D, 44); label(near.at(170), 169.2, F + 2.0, z + 0.02, 1.6, 12); label(near.at(150), 150.4, F + 2.5, z + 0.02, 1.6, 15);
    { const y = F + 3.02; for (const [a, e] of [[148.2, 157.2], [162.4, 171.6]]) { const b = near.at((a + e) / 2); b.box(a, y - 0.1, z, e, y, z + 0.62, warm, 'f'); for (let x = a + 0.7; x < e - 0.5; x += 1.28) { const s = h1(x * 1.7); if (s < 0.2) spool(b, x, y, z + 0.3, [0xe8483a, 0xb7a3f0, 0xe0a94a, 0x35a69a][Math.floor(s * 19.9)], 1.5); else D.pile(x, y, z + 0.32, 1.02, 0.6, 1 + Math.floor(s * 3.4), x); } } }
    // Two that are nearly whole again, pinned to the wall.
    for (const [x, k, w] of [[159.9, NIGHT.storm, 1.3], [175.6, NIGHT.city, 1.7], [180.6, NIGHT.snow, 1.7]]) { const q = sheet(k, x, w, w, x > 170 ? 3.9 : 2.2, 9, x > 170 ? 2.6 : 1.35); q.set(0.001, 0.001, 0, 0); q.mesh.position.set(x, F + (x > 170 ? 0.3 : 1.1), z + 0.12); group.add(q.mesh); near.at(x).rod([x - w - 0.15, F + (x > 170 ? 4.2 : 3.3), z + 0.12], 'x', 2 * w + 0.3, 0.05, brass); } }
  // Frames on the stair: each roll is caught at the height of a step.
  for (const o of level.solids) if (o.kind === 'bolt' && o.stays && o.x > 172) { const x = o.x + o.w / 2, y = o.y - o.my!, b = near.at(x); for (const s of [-0.9, 0.9]) for (const z of [-0.05, -0.85]) b.stick([x + s * 1.12, 3.9, z + (z < -0.5 ? -0.15 : 0.12)], [x + s, y - 0.04, z], 0.06, { ...lime, seed: x }); for (const s of [-0.9, 0.9]) { b.box(x + s - 0.07, y - 0.14, -0.98, x + s + 0.07, y, 0.1, warm, 'f'); b.stick([x + s * 1.06, 5.4, -0.98], [x + s * 1.06, 5.4, 0.05], 0.04, lime); } b.rod([x - 0.95, 7.2, -0.02], 'x', 1.9, 0.035, brass); }
}
