/** Inside the hollow trunk, a lit tower that leads down to the forest floor. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { C, V, clamp, h1, lerp, smoothstep } from '../scenery-kit';
import { BARK, GOLD, beetle, bough, cord, floor, lamp, leaf, litter, low, mat4, nook, owl, strew, stump, type Bags, type Knot } from './fall-kit';
import { crown, spray } from './fall-tree';

const DUSK = C(0x2c1a3e);
const MID = 160.3, WIDE = 5.8, DEEP = 4.6;
/** Depth of the curved back wall at x. */
const wallZ = (x: number) => -1.1 - DEEP * Math.sqrt(Math.max(0, 1 - ((x - MID) / WIDE) ** 2));
type Room = [number, number, number, Parameters<typeof nook>[5]];
/** A wall of the trunk, sawn open like a doll's house: rings of heartwood in front, bark on the side `out`. */
function sawn(b: Bags, x0: number, x1: number, y0: number, y1: number, out: -1 | 1, rooms: Room[]) {
  const w = x1 - x0, nx = Math.round(w / 0.3), ny = Math.round((y1 - y0) / 0.55), ks: Knot[] = rooms.map(([x, y, r]) => ({ x, y, r: r * 1.15 })), Y = (j: number, n: number) => lerp(y1 - 0.02, y0, j / n);
  b.wood.grid((x0 + x1) / 2, nx, ny, (i, j, o) => { const t = i / nx, e = Math.min(t, 1 - t) * w, y = Y(j, ny), x = lerp(x0, x1, t), outer = out < 0 ? x - x0 : x1 - x, bk = outer < 0.55; let u = outer + 0.25 * noise(y * 0.35, x0); for (const k of ks) { const dx = x - k.x, dy = y - k.y, d = dx * dx + dy * dy, r = k.r * k.r * 1.7; if (d < r * 7) u -= -out * dx * Math.min(0.95, r / Math.max(d, 1e-4)) * (1 - d / (r * 7)); }
    o.x = x; o.y = y; o.z = 1.9 - 0.3 * Math.pow(Math.max(0, 1 - e / 0.3), 2) + (bk ? 0.1 : -0.04 + 0.1 * noise(x, y * 0.6)); o.u = u; o.v = y; o.k = bk ? 0.8 : -1; o.sap = bk ? 0.5 : 0.9; o.c.copy(bk ? BARK.ridge : BARK.heart); if (!bk) o.c.lerp(BARK.honey, clamp((outer - 0.8) / w, 0, 0.6)).lerp(BARK.amber, smoothstep(outer, w - 0.9, w) * 0.7 + 0.25 * noise(x * 0.8, y * 0.4, 7)); });
  const side = (dir: -1 | 1, k: number, col: THREE.Color, zB: number, curve: number) => { const nz = Math.round((1.75 - zB) / 0.5); b.wood.grid((x0 + x1) / 2, nz, ny, (i, j, o) => { const t = dir < 0 ? i / nz : 1 - i / nz, y = Y(j, ny), z = lerp(zB, 1.66, t), l = Math.pow(Math.abs(Math.sin(z * 1.9 + noise(z, y * 0.2) * 3)), 0.6); o.x = (dir < 0 ? x0 : x1) - dir * (curve * (1 - t) * (1 - t) + 0.1 * (1 - l)); o.y = y; o.z = z; o.u = z * 1.1 + 3; o.v = y; o.k = k; o.sap = 1; o.c.copy(col).multiplyScalar(0.6 + 0.4 * l); }); };
  side(out, 1, BARK.ridge, -8, 3); side(-out as -1 | 1, -1, BARK.amber, -1.4, 0);
  rooms.forEach(([x, y, r, who], i) => nook(b, x, y, 2, r, who, x * 5 + i));
}

export function hollow(b: Bags) {
  // The back of the hollow, torn open at the top.
  const nx = 34, H = 46, tear = (x: number) => 28.5 + smoothstep(x, 156, 167) * 10 + 2.6 * Math.abs(Math.sin(x * 1.9)) * noise(x * 1.3, 4) + 1.1 * h1(Math.round(x * 2.2));
  b.air.grid(MID, nx, H, (i, j, o) => { const a = (i / nx - 0.5) * Math.PI, x = MID + Math.sin(a) * WIDE, top = tear(x), y = lerp(top, -0.4 + 5.2 * smoothstep(x, 164, 165.3), j / H), l = Math.pow(Math.abs(Math.sin(a * 5.5 + noise(a * 2, y * 0.12) * 4)), 0.55), d = 0.5 * (1 - l) + 0.25 * noise(a * 4, y * 0.7); o.x = MID + Math.sin(a) * (WIDE + d * 0.2); o.y = y; o.z = -1.1 - Math.cos(a) * (DEEP + d); o.u = a * 5.4; o.v = y; o.k = -1.3; o.sap = 1.1; o.c.copy(BARK.dark).lerp(BARK.amber, 0.12 + 0.42 * l).lerp(DUSK, 0.5 * Math.cos(a) * (0.6 + 0.4 * noise(x * 0.6, y * 0.25))); });
  sawn(b, 150.2, 154.6, 0, 24.95, -1, [[152.2, 22.6, 0.85, 'owl'], [153, 18.2, 0.62, 'beetle'], [151.9, 15.4, 0.75, 'books'], [152.7, 11.9, 0.7, 'nap'], [151.8, 8.6, 0.6, 'pots'], [152.8, 5.4, 0.8, 'beetle']]);
  sawn(b, 166, 168.8, 4.85, 40, 1, [[167.4, 30, 0.6, 'nap'], [167.2, 26.4, 0.62, 'pots'], [167.5, 20.4, 0.66, 'owl'], [167.3, 16.6, 0.5, 'books'], [167.4, 9.8, 0.68, 'nap'], [167.3, 7, 0.45, 'beetle']]);
  // The rim, and the foot of the right wall, which stands open.
  floor(b.air, 150.2, 154.6, 25, 1.9, -4.5, 0.4); strew(b.leaf, 150.2, 154.6, 25, 16, 1.9, -3.6, 0.4);
  for (const [z, r] of [[1.52, 0.56], [0.5, 0.5], [-0.8, 0.52]]) bough(b.wood, [V(165.75, 4.44 + r, z), V(167.4, 4.4 + r, z), V(169.05, 4.44 + r, z)], r, r, 34, 10, { seed: z, sap: 1, tip: true });
  for (const [x, q] of [[165.5, -1], [169.4, 1]]) bough(b.wood, [V(x + q * 2, -0.4, -3.6), V(x + q * 0.7, 1.6, -3), V(x + q * 0.1, 4.4, -2.7), V(x - q * 0.2, 9, -2.2), V(x - q * 0.7, 13, -1.4)], 1.05, 0.2, 20, 12, { seed: x, sap: 1.2 });
  b.wood.grid(167.4, 9, 6, (i, j, o) => { o.x = lerp(168.8, 166, i / 9); o.z = lerp(1.7, -6, j / 6); o.y = 4.7 + 0.2 * noise(o.x * 2, o.z); o.u = o.x; o.v = o.z; o.k = 0.6; o.sap = 0; o.c.copy(BARK.dark); });
  // What sticks into the hollow: two shelves on the right, two thorny stubs on the left.
  for (const [x0, x1, top, h] of [[161.6, 166, 23.5, 0.8], [162.2, 166, 13.8, 0.8]]) { stump(b.wood, { x0, x1, top, h, zF: 1.5, zB: -2.4, drop: 2.2, narrow: 0.3, lean: 1.7, leanZ: -2.4, dark: 9 }); floor(b.air, x0, x1, top, 1.5, -2.2, 0.25); strew(b.leaf, x0, x1, top, 18, 1.5, -2, 0.25); bough(b.air, [V(166.4, top - 2.6, -1.4), V(164.6, top - 1.5, -1.1), V(x0 + 1, top - 0.75, -0.7)], 0.55, 0.2, 10, 9, { seed: top }); }
  for (const top of [19.6, 9.6]) { stump(b.wood, { x0: 154.4, x1: 156.2, top, h: 1, zF: 1.3, zB: -2.2, drop: 2, narrow: 0.3, lean: -0.55, leanZ: -1.9, dark: 7 }); floor(b.air, 154.6, 156.2, top, 1.3, -2, 0.1); }
  // Along the back: a winding stair of pegs with a rope rail, rooms, small shelves, and sap that runs down the grain.
  const m = b.solid.at(MID); let last: THREE.Vector3 | null = null;
  for (let i = 0; i < 104; i++) { const k = i * 0.0385, up = Math.floor(k), t = k - up, a = lerp(-1.25, 1.25, up % 2 ? 1 - t : t), y = 1.2 + i * 0.275, x = MID + Math.sin(a) * (WIDE - 0.35), z = -1.1 - Math.cos(a) * (DEEP - 0.35); m.add(new THREE.CylinderGeometry(0.3, 0.24, 0.08, 6), C(0x8a5238).multiplyScalar(0.75 + 0.3 * h1(i)), mat4(x, y, z)); if (i % 4 === 0) { const p = V(MID + Math.sin(a) * (WIDE - 0.75), y + 0.62, -1.1 - Math.cos(a) * (DEEP - 0.75)); m.add(new THREE.CylinderGeometry(0.025, 0.03, 0.66, 4), 0x5a3440, mat4(p.x, p.y - 0.33, p.z)); if (last) m.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([last, last.clone().add(p).multiplyScalar(0.5).add(V(0, -0.12, 0)), p]), 5, 0.016, 3), 0xc89a6a); last = p; } }
  for (const [x, y, r, who] of [[158, 26.6, 0.6, 'nap'], [162.6, 28, 0.66, 'owl'], [156.7, 22.4, 0.5, 'pots'], [160.4, 21.6, 0.75, 'books'], [163.9, 19.2, 0.5, 'beetle'], [158.6, 17.2, 0.62, 'owl'], [156.8, 13, 0.5, 'nap'], [158.7, 10.7, 0.66, 'beetle'], [163.9, 9.4, 0.5, 'owl'], [160.6, 7.6, 0.6, 'books'], [161.6, 5.2, 0.62, 'nap'], [156.4, 4, 0.45, 'pots'], [159.2, 31.6, 0.5, 'none'], [164, 32.6, 0.55, 'beetle']] as Room[]) nook(b, x, y, wallZ(x) + 0.42 + Math.abs(x - MID) * 0.05, r, who, x + y, 0.42); // dim, so that the little lamp in front stands out
  const R = rng(8); for (let i = 0; i < 13; i++) { const x = MID + (R() - 0.5) * 10, y = 6 + R() * 22, L = 2 + R() * 4, z = wallZ(x) + 0.12, w = 0.05 + R() * 0.05; b.glow.at(low(x, y)).add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x, y, z), V(x + 0.12, y - L * 0.35, z + 0.03), V(x - 0.1, y - L * 0.7, z + 0.02), V(x, y - L, z + 0.06)]), 14, w, 5), C(0xff8a1a).multiplyScalar(0.26)); b.glow.at(low(x, y)).add(new THREE.SphereGeometry(w * 2.3, 8, 7), C(0xffa52e).multiplyScalar(0.42), mat4(x, y - L - w, z + 0.08, 0, 0, 0, 1, 1.4, 1)); b.glows.add(x, y - L, z + 0.3, 1.5, 0xff8a1a, 0.22, 0.12); }
  cord(b, V(154.7, 29, -1.2), V(165.95, 27.6, -1.2), 1.8, 8); cord(b, V(154.7, 16.6, -1.1), V(165.95, 18.2, -1.1), 1.5, 7); cord(b, V(154.7, 6.6, -1.1), V(165.95, 8.4, -1.1), 1.3, 7); lamp(b, 160.6, 24.6, -3, 1.5, 0xffb040, 1.1, 0.4, 5); lamp(b, 158.2, 11, -3, 1.2, 0xffb040, 1, 0.4, 3);

  // The way out, and the forest floor: a deep soft heap with the roots of the tree arching out of it.
  const rooms: Room[] = [[158, -2.3, 0.62, 'nap'], [163, -2.7, 0.5, 'pots'], [170.8, -2.4, 0.66, 'beetle'], [176.6, -2.7, 0.55, 'books'], [182.4, -2.3, 0.7, 'nap'], [190, -2.5, 0.6, 'owl']];
  stump(b.wood, { x0: 150.4, x1: 197, top: 0, h: 6, zF: 1.9, zB: -4, drop: 4, narrow: 0.98, step: 0.55, leanZ: -1, dark: 11, seed: 5, knots: rooms.map(([x, y, r]) => ({ x, y, r })) }); rooms.forEach(([x, y, r, w], i) => nook(b, x, y, 1.96, r, w, i * 3 + 2));
  floor(b.air, 154.6, 194, 0, 1.9, -4, 1.3, 7); strew(b.leaf, 154.6, 194, 0, 30, 1.9, -3.8, 1.3, 7);
  b.back.grid(182, 44, 9, (i, j, o) => { const x = lerp(150, 216, i / 44), t = 1 - j / 9, z = -3.7 - 26 * t; o.x = x; o.z = z; o.y = 0.35 + 1.2 * noise(x * 0.16, 3, z * 0.2) + 2.6 * t * noise(x * 0.09, 6, z * 0.1) - 0.5 * t; o.u = x; o.v = z; o.k = 0; o.sap = -1; litter(x, 0, -1.6, o.c); o.c.multiplyScalar(0.2); });
  for (let i = 0; i < 11; i++) crown(b, 169 + i * 3.6 + h1(i) * 2, 0.7 + h1(i * 3) * 0.8, -5.6 - h1(i * 5) * 8, 1.1 + h1(i * 7) * 0.8, i * 3.1, h1(i * 9), 0, true);
  stump(b.wood, { x0: 194, x1: 207, top: 12, h: 18, zF: 1.9, zB: -8, drop: 3, seed: 9, dark: 30, knots: [{ x: 197.2, y: 6.4, r: 0.8 }, { x: 196, y: 3, r: 0.55 }] }); nook(b, 197.2, 6.4, 1.96, 0.8, 'owl', 6); nook(b, 196, 3, 1.96, 0.55, 'beetle', 7); floor(b.air, 194, 207, 12, 1.9, -6, 0.8);
  for (const [p, r, s] of [[[[166.6, 10.5, -2.2], [171, 6.4, -2.9], [176, 2.6, -3.2], [180, -0.6, -3.6]], 1.15, 1], [[[168.4, 4.6, -3.4], [170.6, 3.4, -4.6], [173, 1, -6.4], [175, -1, -8]], 0.95, 2], [[[152.4, 6.4, -2.4], [156, 3, -2.6], [158.6, 0.9, -3], [161, -0.6, -3.2]], 0.62, 3], [[[167.4, 6, -3], [164.8, 2.2, -3.2], [162.4, 0.2, -3.4]], 0.5, 4], [[[152.2, 14.4, -3.4], [148.4, 9.5, -3], [142, 7, -4], [134, 5, -7]], 2.3, 5], [[[152.6, 11, -0.6], [148.6, 4, 0.2], [143, 0, 0.4]], 1.6, 6], [[[194.4, 7, -3], [191.6, 5, -3.4], [189.6, 1.6, -4], [187, -0.8, -5]], 1.1, 7]] as [[number, number, number][], number, number][]) bough(b.air, p.map(q => V(...q)), r, r * 0.35, 26, 14, { flare: 0.5, seed: s * 3.3, sap: 1.3, dark: 0.05 });
  // Boughs that leave the broken top.
  bough(b.air, [V(153, 24, -6), V(149.6, 30.6, -7), V(141, 35, -8), V(130, 37.2, -8.6), V(120, 38, -9)], 1.9, 0.4, 40, 14, { seed: 71, dark: 0.12 }); for (const [x, y, r] of [[147, 34.6, 2.3], [142.6, 36.6, 2.7], [137.4, 37.8, 2.4], [131.8, 38.6, 2.8], [125.8, 39.4, 2.4], [151, 37.6, 2.6]]) crown(b, x, y, -8.4 - h1(x) * 2, r, x, h1(x * 3)); crown(b, 171.6, 38, -5, 3, 5, 1); crown(b, 164.6, 41.6, -6, 3, 8, 1); crown(b, 157.4, 38.6, -9.4, 2.8, 2, 0);
  // The wood round the clearing.
  for (const [x, z, r, l] of [[173.6, -13, 1.7, -2], [180.4, -19, 2.2, 3], [188.4, -14, 1.9, 2], [199, -20, 2.6, -3], [166, -24, 2.6, 4], [209, -13, 2.2, 1]]) { bough(b.back, [V(x, -1, z), V(x + l * 0.2, 7, z), V(x + l * 0.7, 15, z - 0.5), V(x + l * 1.6, 25, z - 1)], r, r * 0.5, 34, 13, { flare: 1.1, seed: x, dark: 0.2 }); nook(b, x + l * 0.15 + 0.1, 3.4 + h1(x) * 3, z + r * 1.05, 0.55, h1(x) > 0.5 ? 'owl' : 'none', x); for (const s of [-1, 1]) { bough(b.back, [V(x + l * 0.6, 10 + h1(x) * 3, z), V(x + s * 3.4, 12.6, z + 0.6), V(x + s * 6.4, 14, z + 1.2)], r * 0.42, 0.14, 14, 8, { seed: x + s, dark: 0.2 }); crown(b, x + s * 6, 14.6 + h1(x + s) * 1.4, z + 0.8, 2.7, x + s * 2, h1(x * s + 9), 2, true); } crown(b, x + l * 0.9, 18, z - 0.6, 3.6, x * 1.3, 0.2, 2, true); }
  // Ferns, lamps on bent twigs, and those who came out to look.
  for (const [x, z, s] of [[170.4, -2.2, 0.9], [174.4, -1.7, 0.7], [178.4, -2.5, 1.1], [183.4, -2, 0.8], [190.8, -1.8, 1], [192.6, -2.6, 1.2], [156.1, -1.8, 0.7], [164.9, -1.9, 0.6]]) fern(b, x, 0.25, z, s, x);
  for (const [x, h, d] of [[171.8, 2.3, 1], [178.8, 2.6, -1], [184.4, 2.3, 1], [191.6, 2.6, -1]]) { bough(b.air, [V(x, -0.2, -1.7), V(x - d * 0.12, h * 0.6, -1.7), V(x + d * 0.12, h, -1.7), V(x + d * 0.62, h + 0.12, -1.65)], 0.1, 0.035, 10, 6, { k: 0.4, sap: 0 }); lamp(b, x + d * 0.62, h - 0.28, -1.62, 1.05, 0xffb040, 0.8, 0.3); }
  owl(b, 175.7, 3.05, -2.6, 0.95, 3); beetle(b, 180.2, 0.5, -1.9, 1.2, 2); beetle(b, 193, 0.4, -1.6, 1, 5); owl(b, 190.7, 4.9, -2.7, 0.8, 9, true);
  for (let i = 0; i < 9; i++) spray(b, 170 + i * 2.7, 15.4 + h1(i) * 2, -7 - h1(i * 3) * 5, 3 + h1(i * 5) * 3, i * 7, 1.5);
  for (let i = 0; i < 7; i++) spray(b, 151.6 + i * 2.6, 40 + h1(i) * 2, -4.6, 3 + h1(i * 5) * 4, i * 9);
}
const FERN = [0x17504f, 0x257060, 0x1d4a63].map(C);
function fern(b: Bags, x: number, y: number, z: number, s: number, seed: number) {
  for (let f = 0; f < 6; f++) { const a = (f / 6) * 3.6 - 1.8 + h1(seed + f) * 0.4, L = s * (1.1 + 0.5 * h1(seed * 2 + f)); for (let i = 0; i < 11; i++) { const t = (i + 1) / 11, X = x + Math.sin(a) * L * t, Y = y + L * 0.95 * Math.sin(t * 2.1), Z = z + Math.cos(a) * L * 0.4 * t, w = s * 0.36 * (1 - t * 0.75); for (const k of [-1, 1]) leaf(b.leaf.at(low(x, y)), X, Y, Z, w, 0.5 * k, k * 1.35 - a * 0.5, 0.25 - t * 0.7, FERN[(f + i) % 3], 0.06 * t); } }
  leaf(b.leaf.at(low(x, y)), x + 0.2 * s, y, z + 0.3, 0.3 * s, 0.4, 1, 0.2, GOLD[2]);
}
