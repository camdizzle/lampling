/** The models that stand beside the stops of World 4: each one the level behind it, small. */
import * as THREE from 'three';
import { rng } from '../../art';
import type { Lights } from '../../map-kit';
import { parasol, sheet } from '../../worlds/tall-kit';
import { C, Kit, SLOT, V, ball, box, clamp, fbm, lerp, limb, lit, mat, rod, smoothstep, tri, turn, type ColFn } from './kit';
import { daisy, tuft } from './land';

export interface Bag { t: Kit; glass: Kit; L: Lights }
const WIN = 0xffc05c, BRASS = 0xe0a94a, WOOD: ColFn = (x, y, z, o) => { o.set(0x8a5230).lerp(C(0xd09a62), clamp(fbm(x * 5 + 3, y * 12 + z * 9) * 1.3 - 0.1, 0, 1)); };
/** A small lantern hung from a thread. */
const lamp = (b: Bag, id: string, x: number, y: number, z: number, s: number, c = 0xffa53d, cord = 0.2) => { const t = b.t; if (cord) rod(t, 0x3a4a2a, V(x, y + 0.06 * s, z), V(x, y + cord, z), 0.007, 3); t.lit(-1, () => t.add(new THREE.ConeGeometry(0.055 * s, 0.04 * s, 6), BRASS, mat(x, y + 0.075 * s, z))); t.lit(1.7, () => ball(t, c, 0.062 * s, x, y, z, 1.12, 1)); b.L.halo(t.world(x, y, z), 0.42 * s, c, 0.55, lit(id)); };
const pane = (b: Bag, w: number, h: number, x: number, y: number, z: number, ry = 0) => b.t.lit(1.3, () => box(b.t, WIN, w, h, 0.02, x, y, z, ry));
const drop = (b: Bag, r: number, x: number, y: number, z: number, tall = 1) => { b.glass.add(new THREE.SphereGeometry(r, 22, 15).scale(1, tall, 1), 0xd2fff2, mat(x, y, z)); b.t.lit(0.9, () => ball(b.t, 0xffffff, r * 0.11, x - r * 0.42, y + r * 0.62 * tall, z + r * 0.52, 0.8, 1)); };

/** Grass as high as a wood, with a stair of leaves in it. */
function grass(b: Bag) {
  const t = b.t.place('1', 1.0), R = rng(5); t.add(new THREE.SphereGeometry(0.62, 18, 7, 0, 6.3, 0, 1.4).scale(1, 0.22, 0.7), 0x5f8a2a, mat(0, -0.05, 0));
  for (const [x, z, n, h, c] of [[-0.34, -0.12, 7, 1.7, [0x2e7b2c, 0xc4e24e]], [0.3, -0.2, 7, 1.9, [0x3f8a30, 0xe2ee62]], [0.02, -0.28, 6, 2.1, [0x267048, 0x9ad864]], [-0.55, 0.1, 5, 1.1, [0x3f8a30, 0xd2e65a]], [0.58, 0.08, 5, 1.2, [0x2e7b2c, 0xb4dc4a]]] as [number, number, number, number, [number, number]][]) tuft(t, x, 0, z, n, h, 0.21, c, R, 0.2);
  daisy(t, 0.14, 1.12, 0.2, 0.27, 0xffffff, 13); daisy(t, -0.36, 0.78, 0.26, 0.17, 0xf0442c, 9);
  for (const [x, y, z, e] of [[-0.1, 0.34, 0.34, 1], [0.24, 0.58, 0.3, -1], [-0.14, 0.84, 0.24, 1]]) { sheet(t, 8, 4, (u, v) => { const s = v * 2 - 1, k = 0.13 * Math.pow(Math.sin(Math.PI * clamp(0.1 + u * 0.86, 0, 1)), 0.7); return [x + e * (u - 0.5) * 0.52, y - 0.03 * s * s, z + s * k]; }, (_u, v, o) => o.set(v === 0.5 ? 0xe9f2a4 : 0x9ccc3e)); limb(t, [V(x - e * 0.25, y - 0.01, z), V(x - e * 0.36, y * 0.55, z - 0.12), V(x - e * 0.3, 0, z - 0.2)], 0.018, 0.024, 5, 4, 0x6f9f3c, 0); }
  for (const [x, y, z, k] of [[-0.46, 0.52, 0.3, 1.05], [0.42, 0.44, 0.36, 1.15], [0.04, 0.72, 0.36, 0.95]]) lamp(b, '1', x, y, z, k, 0xffb040, 0.16);
}
/** Three drops on one long stalk, about to fall; the lowest has a light in it. */
function dew(b: Bag) {
  const t = b.t.place('2', 1.05), R = rng(12); b.glass.place('2', 1.05); const c = (u: number) => new THREE.Color(0x2a7a70).lerp(C(0xb9ecc0), u);
  sheet(t, 20, 4, (u, v) => { const s = v * 2 - 1, k = 0.17 * Math.pow(1 - u, 0.5) + 0.015, a = u * 2.7; return [-0.62 + 1.25 * Math.sin(a * 0.62) - 0.05 * s, 1.55 * Math.sin(a * 0.86), -0.2 + s * k + 0.35 * u]; }, (u, v, o) => { o.copy(c(u)); if (v === 0.5) o.lerp(C(0xf0ffd0), 0.5); });
  tuft(t, -0.6, 0, -0.15, 6, 0.9, 0.14, [0x1f6a5a, 0x9fe0b0], R, 0.22); tuft(t, 0.62, 0, -0.2, 5, 1.15, 0.13, [0x2a7a70, 0xb9ecc0], R, 0.18);
  drop(b, 0.34, 0.52, 0.52, 0.16, 1.12); drop(b, 0.22, 0.02, 0.24, 0.42, 0.9); drop(b, 0.15, 0.24, 1.17, 0.02, 1.2); drop(b, 0.11, -0.3, 0.14, 0.5, 0.86); drop(b, 0.10, 0.92, 0.13, 0.38, 0.86);
  t.lit(1.4, () => { ball(t, 0x7ff0d8, 0.10, 0.52, 0.47, 0.16, 1.1, 1); ball(t, 0x7ff0d8, 0.05, 0.02, 0.2, 0.42, 1, 1); }); b.L.halo(t.world(0.52, 0.5, 0.3), 1.0, 0x6fe8d0, 0.6, lit('2'));
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; for (let k = 0; k < 3; k++) rod(t, 0xf4fffa, V(-0.5 + Math.cos(a) * 0.14 * k, 0.72 + Math.sin(a) * 0.14 * k, 0.22), V(-0.5 + Math.cos(a) * 0.14 * (k + 1), 0.72 + Math.sin(a) * 0.14 * (k + 1), 0.22), 0.005, 3); for (let k = 1; k < 4; k++) rod(t, 0xf4fffa, V(-0.5 + Math.cos(a) * 0.12 * k, 0.72 + Math.sin(a) * 0.12 * k, 0.22), V(-0.5 + Math.cos(a + 1.05) * 0.12 * k, 0.72 + Math.sin(a + 1.05) * 0.12 * k, 0.22), 0.005, 3); }
}
const clay = (a = 0xb0522c, c = 0xee9a66): ColFn => (x, y, z, o) => { o.set(a).lerp(C(c), clamp(fbm(x * 4 + 7, y * 4 + z * 5) * 1.3, 0, 1)); };
/** A leaning tower of pots with somebody's stove in the lowest, and the balance. */
function pots(b: Bag) {
  const t = b.t.place('3', 1.0), pot = (x: number, y: number, z: number, r: number, h: number, rz: number, c: ColFn | number) => t.add(new THREE.LatheGeometry([[0.001, 0], [0.62, 0], [0.86, 0.74], [1, 0.74], [1.03, 1], [0.88, 1], [0.8, 0.86], [0.001, 0.82]].map(q => new THREE.Vector2(q[0] * r, q[1] * h)), 22), c, mat(x, y, z, 0, 0, rz));
  pot(-0.12, 0, 0, 0.48, 0.62, 0.03, clay()); pot(-0.10, 0.52, 0, 0.40, 0.52, -0.09, clay(0x9a4426, 0xe08a58)); pot(0.0, 0.94, 0.0, 0.32, 0.42, 0.12, clay(0x3a6a8a, 0x7fb4c0)); pot(-0.03, 1.28, 0, 0.23, 0.30, -0.16, clay());
  box(t, 0x4a2414, 0.20, 0.30, 0.04, -0.14, 0.17, 0.42); t.add(new THREE.CylinderGeometry(0.10, 0.10, 0.04, 14, 1, false, 0, 3.15).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), 0x4a2414, mat(-0.14, 0.32, 0.42)); pane(b, 0.13, 0.17, -0.14, 0.2, 0.445); pane(b, 0.12, 0.12, -0.06, 0.76, 0.37); pane(b, 0.09, 0.09, 0.02, 1.13, 0.29); b.L.halo(t.world(-0.14, 0.25, 0.55), 0.8, 0xffa040, 0.55, lit('3'));
  tuft(t, 0.02, 1.5, 0, 6, 0.5, 0.10, [0x3a7a30, 0xc9e05a], rng(8), 0.1); daisy(t, 0.1, 1.98, 0.06, 0.13, 0xf0442c, 9);
  // the balance: a post, a beam and two pans
  const px = 0.68; rod(t, 0x7a4a2c, V(px, 0, 0.05), V(px, 1.12, 0.05), 0.04, 7); box(t, 0x7a4a2c, 0.34, 0.06, 0.24, px, 0.03, 0.05); t.lit(-1, () => { rod(t, BRASS, V(px - 0.38, 0.96, 0.1), V(px + 0.38, 1.16, 0.1), 0.022, 6); ball(t, BRASS, 0.055, px, 1.06, 0.1); }); for (const [e, y] of [[-1, 0.96], [1, 1.16]]) { const x = px + e * 0.37; for (const a of [0, 2.1, 4.2]) rod(t, 0xe6cd95, V(x, y, 0.1), V(x + Math.cos(a) * 0.17, y - 0.44, 0.1 + Math.sin(a) * 0.17), 0.007, 3); t.lit(-1, () => turn(t, 0xd8e0e0, [[0.001, -0.05], [0.12, -0.04], [0.2, 0.03]], x, y - 0.45, 0.1, 16)); } ball(t, 0x7a4a34, 0.10, px - 0.37, 0.56, 0.1, 0.85, 1); lamp(b, '3', px + 0.37, 0.80, 0.1, 1.05, 0xffb040, 0);
  // a watering can on its side
  t.lit(-1, () => { t.add(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 16), 0x6fa8b0, mat(-0.74, 0.16, 0.18, 0.2, 0, 1.35)); limb(t, [V(-0.88, 0.2, 0.2), V(-1.02, 0.24, 0.3), V(-1.12, 0.36, 0.34)], 0.035, 0.026, 5, 6, 0x6fa8b0, 0); });
}
/** A straw hive with lit cells and honey running from its door. */
function hive(b: Bag) {
  const t = b.t.place('D', 1.02), straw: ColFn = (x, y, z, o) => { o.set(0xc07a1c).lerp(C(0xffdf7a), 0.5 + 0.5 * Math.sin(y * 74 + Math.atan2(z, x) * 1.2)); };
  box(t, WOOD, 1.24, 0.09, 0.94, 0, 0.18, 0); for (const [x, z] of [[-0.5, 0.36], [0.5, 0.36], [-0.5, -0.36], [0.5, -0.36]]) rod(t, 0x7a4a2c, V(x, -0.05, z), V(x, 0.16, z), 0.045, 6);
  for (let k = 0; k < 9; k++) { const u = k / 9, r = 0.55 * Math.pow(1 - u * u, 0.55); t.add(new THREE.TorusGeometry(r, 0.085, 8, 26).rotateX(Math.PI / 2), straw, mat(0, 0.29 + k * 0.125, 0)); } ball(t, 0xe0a030, 0.10, 0, 1.40, 0); ball(t, 0x8a4a10, 0.50, 0, 0.52, 0, 1.2, 1);
  t.lit(-1, () => { t.add(new THREE.TorusGeometry(0.05, 0.016, 5, 12), BRASS, mat(0, 1.53, 0)); });
  t.add(new THREE.SphereGeometry(0.20, 14, 10).scale(1, 0.9, 0.35), 0x4a2408, mat(0, 0.42, 0.56)); t.lit(1.5, () => t.add(new THREE.SphereGeometry(0.15, 14, 10).scale(1, 0.88, 0.3), 0xffa41c, mat(0, 0.41, 0.60))); b.L.halo(t.world(0, 0.42, 0.75), 1.05, 0xffa830, 0.65, lit('D'));
  for (const [x, y, z, r] of [[-0.3, 0.78, 0.47, 0.10], [0.3, 0.76, 0.48, 0.10], [0.02, 1.0, 0.45, 0.09], [-0.44, 0.48, 0.42, 0.075], [0.45, 0.5, 0.42, 0.075]]) { t.lit(1.25, () => t.add(new THREE.CylinderGeometry(r, r, 0.03, 6).rotateX(Math.PI / 2), 0xffc84a, mat(x, y, z + 0.06, Math.atan2(x, z)))); t.add(new THREE.TorusGeometry(r, 0.02, 4, 6), 0x9a5a14, mat(x, y, z + 0.07, Math.atan2(x, z))); }
  t.lit(0.75, () => { limb(t, [V(0.03, 0.34, 0.66), V(0.06, 0.22, 0.70), V(0.04, 0.06, 0.62), V(0.10, 0.0, 0.8)], 0.055, 0.075, 7, 7, 0xffb01c, 0); ball(t, 0xffb01c, 0.15, 0.13, 0.0, 0.84, 0.35, 2); });
  // a jar beside it, and the wand that takes the honey out
  b.glass.place('D', 1.02).add(new THREE.CylinderGeometry(0.17, 0.17, 0.34, 18), 0xfff0c0, mat(-0.78, 0.17, 0.30)); t.lit(0.6, () => t.add(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 16), 0xffa61c, mat(-0.78, 0.13, 0.30))); t.add(new THREE.CylinderGeometry(0.185, 0.185, 0.05, 16), 0xd8402c, mat(-0.78, 0.365, 0.30));
}
/** A mound with a door in it, and everything that hangs down inside showing above. */
function roots(b: Bag) {
  const t = b.t.place('4', 1.05), earth: ColFn = (x, y, z, o) => { o.set(0x4a2a1e).lerp(C(0x8a5636), clamp(fbm(x * 5, y * 6 + z * 5) * 1.3, 0, 1)); if (y > 0.62) o.lerp(C(0x7fb03a), smoothstep(y, 0.62, 0.8)); }, R = rng(33);
  t.add(new THREE.SphereGeometry(0.78, 26, 14, 0, 6.2832, 0, 1.75).scale(1, 1.05, 0.78), earth, mat(0, 0, -0.08)); t.add(new THREE.SphereGeometry(0.33, 18, 12).scale(1, 1.15, 0.5), 0x1c0f14, mat(0, 0.27, 0.42)); t.lit(1.4, () => { ball(t, 0xffa848, 0.09, 0.0, 0.18, 0.55, 1.3, 1); }); b.L.halo(t.world(0, 0.25, 0.7), 1.0, 0xff9a40, 0.65, lit('4'));
  for (let i = 0; i < 11; i++) { const a = -1.25 + i * 0.25, l = 0.5 + 0.4 * R(); limb(t, [V(Math.sin(a) * 0.36, 0.72, 0.18), V(Math.sin(a) * 0.62, 0.52, 0.52 * Math.cos(a) + 0.02), V(Math.sin(a) * (0.75 + 0.1 * R()), 0.18, 0.66 * Math.cos(a) + 0.04), V(Math.sin(a + 0.1) * (0.85 + l * 0.2), -0.03, 0.78 * Math.cos(a) + 0.05)], 0.05, 0.016, 7, 5, (x, y, z, o) => { o.set(0xb98a5a).lerp(C(0xe8cfa0), fbm(x * 9, y * 9 + z * 4)); }, 0); }
  // a turnip that has pushed up through the roof, with its leaves
  turn(t, (_x, y, _z, o) => { o.set(0xf6e8d8).lerp(C(0xb03a86), smoothstep(y, 0.88, 1.08)); }, [[0.001, 0.62], [0.12, 0.70], [0.27, 0.88], [0.27, 1.02], [0.14, 1.14], [0.001, 1.15]], 0, 0, -0.06, 18); tuft(t, 0, 1.12, -0.06, 7, 0.72, 0.15, [0x3a7a30, 0xb8dd4a], R, 0.07);
  for (const [x, z, c] of [[0.86, 0.26, 0xf0803a], [-0.84, 0.3, 0xe06a2a]]) { t.add(new THREE.ConeGeometry(0.10, 0.44, 9).rotateX(Math.PI), c, mat(x, 0.16, z, 0, 0, x > 0 ? 0.35 : -0.35)); tuft(t, x + (x > 0 ? -0.08 : 0.08), 0.36, z, 4, 0.28, 0.06, [0x3a7a30, 0xb8dd4a], R, 0.03); }
}
/** Three dandelions gone to seed, the tallest higher than the hive. */
function clocks(b: Bag) {
  const t = b.t.place('5', 1.0), one = (x: number, y: number, z: number, r: number, n: number, whole = 1) => { limb(t, [V(x + 0.05, -0.03, z), V(x - 0.05, y * 0.5, z), V(x, y, z)], 0.032, 0.022, 7, 5, (_x, yy, _z, o) => { o.set(0x8fb04a).lerp(C(0xc07a5a), clamp(yy / y - 0.4, 0, 0.7)); }, 0); ball(t, 0xb59a62, r * 0.16, x, y, z); t.lit(0.42, () => { for (let i = 0; i < n; i++) { if ((i * 0.618) % 1 > whole) continue; const yy = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, k = Math.sqrt(1 - yy * yy), d = V(Math.cos(a) * k, yy, Math.sin(a) * k); parasol(t, V(x, y, z).addScaledVector(d, r * 0.15), d, r * 0.8, r * 0.26, 6); } }); b.L.halo(t.world(x, y, z + 0.1), r * 2.2, 0xfff0c0, 0.30, lit('5')); };
  one(0.02, 1.35, -0.1, 0.42, 90); one(-0.6, 0.82, 0.1, 0.31, 64); one(0.62, 0.72, 0.14, 0.28, 56, 0.6); daisy(t, -0.2, 0.36, 0.42, 0.18, 0xffd22a, 15, 0xf6a81c); daisy(t, 0.3, 0.28, 0.46, 0.15, 0xffd22a, 15, 0xf6a81c); tuft(t, 0.0, 0, 0.1, 9, 0.5, 0.12, [0x4a8a3a, 0xcfe66a], rng(6), 0.5); lamp(b, '5', 0.32, 0.86, 0.12, 1.1, 0xffc050, 0.0); lamp(b, '5', -0.3, 0.55, 0.3, 0.95, 0xffb040, 0);
}
/** The little house with two doors: she stands in the sun, he in the rain. */
function weather(b: Bag) {
  const t = b.t.place('M', 0.98); box(t, WOOD, 1.16, 0.10, 0.74, 0, 0.05, 0.06); box(t, (x, y, z, o) => { WOOD(x, y, z, o); o.lerp(C(0xf0d8a8), 0.45); }, 0.98, 0.74, 0.5, 0, 0.47, -0.02);
  for (const e of [-1, 1]) { const x = e * 0.24; t.add(new THREE.CapsuleGeometry(0.145, 0.26, 4, 12).scale(1, 1, 0.3), 0x3a2018, mat(x, 0.37, 0.24)); t.lit(1.2, () => t.add(new THREE.CapsuleGeometry(0.105, 0.24, 4, 12).scale(1, 1, 0.2), e < 0 ? 0xffd66a : 0x8ab8f0, mat(x, 0.36, 0.275))); const c = e < 0 ? 0xe04a7a : 0x3a5ac0; t.add(new THREE.ConeGeometry(0.085, 0.24, 10), c, mat(x, 0.22, 0.40)); ball(t, 0xffd8b8, 0.055, x, 0.38, 0.40); if (e < 0) t.add(new THREE.ConeGeometry(0.10, 0.06, 12), 0xffe08a, mat(x, 0.43, 0.40)); else { rod(t, 0x3a2a30, V(x + 0.09, 0.2, 0.42), V(x + 0.09, 0.56, 0.42), 0.008, 4); t.add(new THREE.SphereGeometry(0.14, 12, 5, 0, 6.3, 0, 1.4).scale(1, 0.6, 1), 0xd8402c, mat(x + 0.09, 0.52, 0.42)); } }
  for (const e of [-1, 1]) { box(t, (x, y, z, o) => { o.set(0x2f7a86).lerp(C(0x63b4b0), (Math.floor(x * 9) + Math.floor(z * 8)) & 1 ? 1 : 0.2); void y; }, 0.86, 0.06, 0.78, e * 0.30, 1.04, 0.02, 0, 0, -e * 0.72); } t.add(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 6 * 0), 0xf0d8a8, mat(0, 0.97, -0.02, 0, 0, Math.PI, 1.1, 0.72, 0.96)); t.lit(1.1, () => t.add(new THREE.CircleGeometry(0.12, 20), 0xfff0c8, mat(0, 1.02, 0.29))); for (let i = 0; i < 8; i++) { const a = i * 0.785; box(t, 0x4a2a30, 0.012, 0.03, 0.01, Math.sin(a) * 0.095, 1.02 + Math.cos(a) * 0.095, 0.30, 0, 0, -a); } box(t, 0xd8402c, 0.014, 0.10, 0.012, 0.03, 1.05, 0.30, 0, 0, -0.6);
  t.lit(-1, () => { rod(t, BRASS, V(0, 1.38, 0), V(0, 1.72, 0), 0.013, 5); t.add(new THREE.ConeGeometry(0.045, 0.14, 4), BRASS, mat(0.18, 1.62, 0, 0, 0, -Math.PI / 2)); rod(t, BRASS, V(-0.17, 1.62, 0), V(0.14, 1.62, 0), 0.012, 4); box(t, BRASS, 0.09, 0.10, 0.012, -0.17, 1.62, 0); }); b.L.halo(t.world(-0.24, 0.4, 0.5), 0.7, 0xffd060, 0.5, lit('M')); b.L.halo(t.world(0.24, 0.4, 0.5), 0.6, 0x80b0ff, 0.45, lit('M'));
}
/** One flower far too large beside a house far too small, and the tape that proves it. */
function sizes(b: Bag) {
  const t = b.t.place('6', 1.05), R = rng(77), petal = (n: number, r: number, h0: number, h1: number, w: number, a: number, c0: number, c1: number, out: number) => { for (let i = 0; i < n; i++) { const an = a + (i / n) * 6.283, ca = Math.cos(an), sa = Math.sin(an); sheet(t, 7, 4, (u, v) => { const s = (v * 2 - 1) * w * Math.pow(Math.sin(Math.PI * clamp(0.14 + u * 0.8, 0, 1)), 0.8), q = r * (0.25 + Math.sin(u * 1.9) * 0.9 + out * u * u); return [-0.3 + ca * q - sa * s, lerp(h0, h1, u), -0.1 + sa * q + ca * s]; }, (u, v, o) => { o.set(c0).lerp(C(c1), u); if (v === 0.5) o.multiplyScalar(0.86); }, u => 0.02 * u); } };
  limb(t, [V(-0.22, -0.03, 0), V(-0.36, 0.5, -0.04), V(-0.3, 1.12, -0.1)], 0.07, 0.055, 8, 7, 0x6f9f5c, 0); petal(6, 0.40, 1.08, 1.95, 0.27, 0, 0xb02478, 0xff8ac0, 0.25); petal(6, 0.30, 1.1, 1.78, 0.22, 0.5, 0x9a1c70, 0xf66ab0, 0.05); t.lit(1.4, () => ball(t, 0xffd050, 0.13, -0.3, 1.42, -0.1, 1.4, 1)); b.L.halo(t.world(-0.3, 1.6, 0.05), 1.1, 0xff80b8, 0.5, lit('6'));
  for (const [a, l, y] of [[0.5, 0.7, 0.42], [2.8, 0.62, 0.6]]) sheet(t, 8, 4, (u, v) => { const s = v * 2 - 1, k = 0.17 * Math.pow(Math.sin(Math.PI * clamp(0.08 + u * 0.9, 0, 1)), 0.8); return [-0.32 + Math.cos(a) * l * u - Math.sin(a) * s * k, y + 0.25 * Math.sin(u * 2.6), -0.04 + Math.sin(a) * l * u + Math.cos(a) * s * k]; }, (u, v, o) => { o.set(v === 0.5 ? 0xd8eeb0 : 0x3f8a4a).lerp(C(0x9fd070), u * 0.6); });
  // the house: no higher than a boot
  box(t, 0xfff0d8, 0.40, 0.34, 0.32, 0.48, 0.17, 0.2); for (const e of [-1, 1]) box(t, 0xd8402c, 0.32, 0.035, 0.42, 0.48 + e * 0.11, 0.42, 0.2, 0, 0, -e * 0.78); box(t, 0x9a4a3a, 0.07, 0.16, 0.07, 0.6, 0.5, 0.12); box(t, 0x3f64a8, 0.09, 0.17, 0.02, 0.42, 0.09, 0.365); pane(b, 0.09, 0.09, 0.57, 0.2, 0.365); tri(t, V(0.29, 0.33, 0.355), V(0.67, 0.33, 0.355), V(0.48, 0.53, 0.355), C(0xfff0d8)); daisy(t, 0.80, 0.16, 0.36, 0.06, 0xffffff, 8);
  // a tape measure, half unrolled
  t.add(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 18).rotateX(Math.PI / 2), 0xe8b032, mat(0.18, 0.13, 0.46)); for (let i = 0; i < 9; i++) box(t, i % 2 ? 0xfff6d8 : 0xffd85a, 0.085, 0.012, 0.075, 0.09 - i * 0.083, 0.012, 0.47 + 0.012 * i, 0.14); void R;
}
/** A ladder, and a card somebody pinned to the hill. */
function foot(b: Bag) {
  const t = b.t.place('K', 1.0); for (const e of [-0.13, 0.13]) limb(t, [V(0.1 + e, -0.05, 0.42), V(0.02 + e, 1.15, -0.32)], 0.026, 0.022, 2, 5, 0xc08a5c, 0); for (let i = 1; i < 9; i++) { const u = i / 9; rod(t, 0xe0b07a, V(-0.03 - 0.08 * u + 0.0, -0.05 + 1.2 * u, 0.42 - 0.74 * u), V(0.23 - 0.08 * u, -0.05 + 1.2 * u, 0.42 - 0.74 * u), 0.016, 4); }
  rod(t, 0x8a5a3a, V(0.56, -0.05, 0.3), V(0.56, 0.52, 0.3), 0.028, 5); box(t, 0xfff2cc, 0.46, 0.27, 0.025, 0.56, 0.52, 0.325, 0, 0, 0.06); for (let i = 0; i < 3; i++) box(t, 0x7a4a3a, [0.30, 0.34, 0.2][i], 0.022, 0.01, 0.56, 0.58 - i * 0.065, 0.342, 0, 0, 0.06); lamp(b, 'K', 0.83, 0.42, 0.34, 1.2, 0xffb040, 0.2); rod(t, 0x8a5a3a, V(0.56, 0.62, 0.3), V(0.83, 0.62, 0.34), 0.014, 4);
}
/** A cottage grown round one doorpost that was not allowed to stop. */
function post(b: Bag) {
  const t = b.t.place('A', 0.9); box(t, 0xf6e4c0, 0.74, 0.52, 0.52, -0.12, 0.26, 0); for (const e of [-1, 1]) box(t, (x, _y, z, o) => { o.set((Math.floor(z * 12) + Math.floor(x * 9)) & 1 ? 0x9a7a3a : 0xc8a454); }, 0.60, 0.07, 0.68, -0.12 + e * 0.21, 0.67, 0, 0, 0, -e * 0.72); box(t, 0x3f64a8, 0.17, 0.30, 0.03, -0.02, 0.15, 0.27); pane(b, 0.15, 0.15, -0.32, 0.3, 0.27); box(t, 0xa8584a, 0.11, 0.28, 0.11, -0.36, 0.86, -0.1);
  box(t, WOOD, 0.13, 1.75, 0.13, 0.42, 0.85, 0.12); for (let i = 0; i < 9; i++) box(t, i % 3 ? 0xfff4d8 : 0xd8402c, i % 3 ? 0.07 : 0.11, 0.018, 0.015, 0.40, 0.2 + i * 0.17, 0.19); lamp(b, 'A', 0.62, 1.42, 0.14, 1.15, 0xffb040, 0.16); rod(t, 0x8a5a3a, V(0.42, 1.58, 0.12), V(0.63, 1.58, 0.14), 0.016, 4); daisy(t, 0.70, 0.30, 0.25, 0.09, 0xf0442c, 8); b.L.halo(t.world(-0.32, 0.3, 0.4), 0.5, 0xffa040, 0.5, lit('A'));
}
/** A chest of small drawers, each of them with something coming out. */
function drawers(b: Bag) {
  const t = b.t.place('B', 0.95), R = rng(4); box(t, WOOD, 0.98, 0.72, 0.42, 0, 0.40, 0); box(t, 0xc98a52, 1.08, 0.06, 0.50, 0, 0.79, 0); for (const e of [-1, 1]) box(t, 0x7a4a2c, 0.08, 0.08, 0.40, e * 0.42, 0.02, 0);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = -0.355 + i * 0.237, y = 0.17 + j * 0.23, out = (i * 3 + j * 5) % 4 === 0 ? 0.17 : 0.02; box(t, 0xe8b87a, 0.205, 0.19, 0.03 + out, x, y, 0.22 + out / 2); box(t, 0xfff6dc, 0.10, 0.055, 0.01, x, y + 0.03, 0.24 + out); t.lit(-1, () => ball(t, BRASS, 0.018, x, y - 0.045, 0.25 + out)); if (out > 0.1) { tuft(t, x, y + 0.07, 0.30, 3, 0.26 + 0.2 * R(), 0.06, [0x3a7a30, 0xb8dd4a], R, 0.05); } }
  /* low on the right, or they hide the number on the next lantern */ daisy(t, -0.40, 1.34, -0.02, 0.20, 0xffc93a, 13); daisy(t, 0.26, 1.00, 0.05, 0.12, 0xffffff, 10); daisy(t, -0.04, 1.14, -0.05, 0.16, 0x3f64d8, 11); tuft(t, 0, 0.8, 0, 8, 0.36, 0.10, [0x3a7a30, 0xc9e05a], R, 0.36); lamp(b, 'B', -0.62, 0.62, 0.24, 1.1, 0xffb040, 0.14); t.lit(1.2, () => box(t, WIN, 0.2, 0.18, 0.02, -0.118, 0.40, 0.245)); b.L.halo(t.world(-0.1, 0.42, 0.4), 0.6, 0xffa040, 0.5, lit('B'));
}
/** The cup that was left over at the end of World 3, lying where he climbed out of it. Its own part, for it is wanted elsewhere later. */
export function cup(t: Kit) {
  const g = new THREE.LatheGeometry([[0.001, 0.02], [0.15, 0], [0.17, 0.05], [0.12, 0.09], [0.25, 0.2], [0.36, 0.42], [0.39, 0.62], [0.36, 0.62], [0.32, 0.42], [0.2, 0.2], [0.001, 0.14]].map(q => new THREE.Vector2(q[0], q[1])), 28); t.add(g, (x, y, z, o) => { o.set(0xfff6e8); const a = Math.atan2(z, x); if (Math.abs(y - 0.5) < 0.035) o.set(0xe0503c); else if (y > 0.22 && y < 0.42 && Math.sin(a * 7) * 0.5 + 0.5 > 0.72) o.set(0x3f64c8); });
  limb(t, [V(0.36, 0.5, 0), V(0.52, 0.5, 0), V(0.54, 0.32, 0), V(0.32, 0.25, 0)], 0.035, 0.03, 12, 7, 0xfff6e8, 0);
}
/** What moves by itself beside a place: bees round the hive, a cloud that rains, seeds that leave. */
export function bee(t: Kit) { ball(t, 0xffc82a, 0.085, 0, 0, 0, 0.8, 1); t.add(new THREE.TorusGeometry(0.07, 0.022, 5, 10).rotateY(Math.PI / 2), 0x3a2010, mat(-0.02, 0, 0)); ball(t, 0x3a2010, 0.05, 0.085, 0.01, 0, 1, 1); for (const e of [-1, 1]) tri(t, V(0.02, 0.05, 0), V(-0.09, 0.14, e * 0.13), V(0.05, 0.14, e * 0.14), C(0xf4fbff)); }
export function cloud(t: Kit) { for (const [x, y, z, r] of [[0, 0, 0, 0.27], [-0.27, -0.04, 0.03, 0.2], [0.28, -0.05, 0, 0.21], [0.1, 0.1, -0.05, 0.22], [-0.12, 0.06, 0.08, 0.2], [0.44, -0.09, 0.04, 0.13], [-0.43, -0.09, 0, 0.13]]) ball(t, (_x, yy, _z, o) => o.set(0x7a90a8).lerp(C(0xf0f6fa), smoothstep(yy, -0.15, 0.2)), r, x, y, z, 0.85, 2); }
export function seed(t: Kit) { parasol(t, V(0, -0.2, 0), V(0, 1, 0), 0.24, 0.14, 9); ball(t, 0x8a6a3a, 0.02, 0, -0.21, 0, 1.8, 0); }

/** One road's worth of fern, rolled up tight: it stands on the first square from `a`, and the way is shut. */
export function fern(t: Kit, seedNo: number) {
  const R = rng(200 + seedNo), g: [number, number][] = [[0x2f7a30, 0xa8d84a], [0x267048, 0x8fd060]]; for (const [x, z, h, e] of [[-0.2, 0.04, 0.66, 1], [0.17, -0.06, 0.82, -1], [0.02, 0.14, 0.46, 1]]) { const P: THREE.Vector3[] = []; for (let i = 0; i <= 5; i++) P.push(V(x - e * 0.08 * Math.sin(i * 0.6), h * 0.72 * (i / 5), z)); const cx = x + e * 0.10, cy = h * 0.74; for (let i = 0; i <= 14; i++) { const a = Math.PI - i * 0.62, r = 0.17 * (1 - i / 17); P.push(V(cx + e * Math.cos(a) * r, cy + Math.sin(a) * r, z + i * 0.004)); } limb(t, P, 0.042, 0.016, 30, 5, (_x, y, _z, o) => o.set(0x3f8a30).lerp(C(0xc4e24e), smoothstep(y, 0, h)), 0); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) { const q = P[i], c = C(g[0][0]).lerp(C(g[0][1]), i / 6); tri(t, V(q.x, q.y, q.z), V(q.x + s * 0.13, q.y + 0.05, q.z + 0.03), V(q.x + s * 0.03, q.y + 0.11, q.z), c, [0, 0.015, 0.01]); } }
  tuft(t, 0, -0.02, 0, 8, 0.36, 0.10, g[1], R, 0.26);
}
export function buildPlaces(b: Bag) { grass(b); dew(b); pots(b); hive(b); roots(b); clocks(b); weather(b); sizes(b); foot(b); post(b); drawers(b); b.t.free(); b.t.slot = SLOT.awake; }
