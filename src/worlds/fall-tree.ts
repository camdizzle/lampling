/** The enormous tree: its forks broad as streets, the boughs between them, and the crown that is letting go. */
import * as THREE from 'three';
import { rng } from '../art';
import { C, V, h1, leafBall, lerp, type Mesher } from '../scenery-kit';
import { columns } from './fall-raft';
import { BARK, GOLD, bough, cord, floor, lamp, leaf, low, nook, owl, beetle, steps, strew, stump, type Bags, type Knot, type Stump } from './fall-kit';

type Who = Parameters<typeof nook>[5];
/** A fork with its floor of leaves and its lit windows: x, y, radius and who is at home. */
function fork(b: Bags, o: Stump & { heap?: number; at?: [number, number, number, Who][] }) {
  const rooms = o.at ?? [], knots: Knot[] = rooms.map(([x, y, r]) => ({ x, y, r })); stump(b.wood, { ...o, knots }); floor(b.air, o.x0, o.x1, o.top, o.zF ?? 1.9, o.zB ?? -4, o.heap ?? 0.5); strew(b.leaf, o.x0, o.x1, o.top, (o.heap ?? 0.5) > 0.6 ? 34 : 15, o.zF ?? 1.9, (o.zB ?? -4) + 0.4, o.heap ?? 0.5);
  rooms.forEach(([x, y, r, who], i) => nook(b, x, y, (o.zF ?? 1.9) + 0.06, r, who, x * 3 + i));
}
const DARK = [0xc97820, 0xa8481c, 0xd9922e, 0x94402a].map(C);
/** A cloud of the crown: bunches of broad leaves over a dark heart, with loose sprays hanging from its underside. */
export function crown(b: Bags, x: number, y: number, z: number, r: number, seed: number, lit = 1, sprays = 3, far = false) {
  const R = rng(Math.floor(seed * 77) + 3), c = V(x, y, z), core = new THREE.IcosahedronGeometry(r * 0.66, 1); core.scale(1.25, 0.72, 1); core.translate(x, y, z); b.solid.at(low(x, y)).add(core, (_x, Y, _z, o) => { if (far) { o.setHex(0x24305e); return; } o.setHex(0x5e2a20).lerp(C2.setHex(0x2a1a3a), Math.max(0, Math.min(1, (y - Y) / r + 0.4))); });
  const n = 3 + Math.floor(R() * 2); for (let i = 0; i <= n; i++) { const a = (i / n) * 6.28 + seed, k = i === n ? 0 : 0.78, q = r * (i === n ? 0.95 : 0.56 + R() * 0.2), p = V(x + Math.cos(a) * r * k * 1.25, y + Math.sin(a * 1.7) * r * 0.24, z + Math.sin(a) * r * k * 0.7); leafBall(b[far ? 'dim' : 'crown'].at(low(x, y)), p, q, c, Math.round(14 + q * 15), 1.25 + r * 0.16, lit > 0.6 ? GOLD : DARK, R, 0.72, 0.15); }
  for (let i = 0; i < sprays; i++) { const X = x + (R() - 0.5) * r * 1.9, L = 0.8 + R() * 1.7; spray(b, X, y - r * 0.45, z + (R() - 0.2) * r * 0.6, L, seed + i); }
}
const C2 = new THREE.Color();
/** A hanging twig with a few leaves left on it. */
export function spray(b: Bags, x: number, y: number, z: number, L: number, seed: number, k = 1) {
  const m = b.solid.at(low(x, y)), g = new THREE.CylinderGeometry(0.012, 0.03, L, 3, 1, true); m.add(g, BARK.dark, new THREE.Matrix4().makeTranslation(x, y - L / 2, z)); const n = Math.round(4 + L * 2.4); for (let i = 0; i < n; i++) { const t = (i + 0.6) / n; leaf(b.leaf.at(low(x, y)), x, y - L * t, z, (0.3 + 0.2 * h1(seed + i)) * k, (h1(seed + i * 3) - 0.5) * 1.4, i * 2.4 + seed, -0.7 - h1(i + seed) * 0.6, GOLD[Math.floor(h1(seed * 3 + i) * 6)], 0.08); }
}
/** An arm of the tree with crowns along its outer half. */
function arm(b: Bags, pts: [number, number, number][], r0: number, r1: number, crowns: number, seed: number, size = 2.5, where: 'air' | 'back' = 'air') {
  const v = pts.map(p => V(...p)), L = v.reduce((s, p, i) => s + (i ? p.distanceTo(v[i - 1]) : 0), 0), cv = bough(b[where], v, r0, r1, Math.round(L / (where === 'air' ? 0.8 : 1.2)), where === 'air' ? 14 : 10, { flare: 0.5, seed, dark: where === 'air' ? 0.12 : 0.3 }); for (let i = 0; i < crowns; i++) { const t = lerp(0.52, 1, crowns > 1 ? i / (crowns - 1) : 1), p = cv.getPointAt(t), r = size * (0.8 + 0.45 * h1(seed + i * 3)); crown(b, p.x + (h1(seed + i) - 0.5) * 1.5, p.y + r * 0.55, p.z - 0.4 + (h1(seed + i * 7) - 0.5) * 2, r, seed + i * 1.7, h1(seed + i * 5) + (where === 'air' ? 0.35 : 0), where === 'air' ? 3 : 0, where === 'back'); }
  return cv;
}
/** A railing of bent twigs, along the back of a street. */
function rail(m: Mesher, x0: number, x1: number, y: number, z: number, seed: number) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.95)); for (let i = 0; i <= n; i++) m.add(new THREE.CylinderGeometry(0.045, 0.06, 0.95, 5), BARK.amber, new THREE.Matrix4().makeRotationZ((h1(seed + i) - 0.5) * 0.24).setPosition(lerp(x0, x1, i / n), y + 0.45, z)); for (const h of [0.5, 0.86]) m.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => V(lerp(x0, x1, i / n), y + h + (h1(seed + i * 3 + h) - 0.5) * 0.12, z + 0.05))), n * 3, 0.035, 5), BARK.light);
}

export function tree(b: Bags) {
  // 1. The crook: one great bough with two streets and two deep beds of leaves on its back.
  bough(b.air, [[-34, 9, -4], [-14, 12.8, -1.9], [4, 14.4, -1.3], [22, 14.8, -1.2], [38, 14.6, -1.4], [50, 11.5, -3], [62, 5, -9], [72, -4, -18]].map(p => V(p[0], p[1], p[2])), 4.1, 3.6, 150, 26, { seed: 1, dark: 0.25 });
  stump(b.wood, { x0: -24, x1: -14, top: 47, h: 30, zF: 1.6, zB: -7, drop: 6, narrow: 1.2, seed: 3, leanZ: -0.6, dark: 40, knots: [{ x: -16.6, y: 27.6, r: 0.62 }, { x: -18, y: 31.6, r: 0.5 }] }); nook(b, -16.6, 27.6, 1.62, 0.62, 'owl', 4); nook(b, -18, 31.6, 1.62, 0.5, 'books', 9);
  fork(b, { x0: -14, x1: 11, top: 24, h: 6, drop: 4, narrow: 0.97, leanZ: -0.8, dark: 9, at: [[-9.4, 20.9, 0.7, 'beetle'], [-3.6, 21.6, 0.55, 'pots'], [2.4, 20.7, 0.85, 'nap'], [7.8, 21.5, 0.5, 'books']] });
  fork(b, { x0: 11, x1: 19.4, top: 20.6, h: 2.6, drop: 3.5, narrow: 1, leanZ: -0.8, dark: 9, heap: 1.7 });
  fork(b, { x0: 19.4, x1: 24.6, top: 24, h: 6, drop: 4, narrow: 1.05, leanZ: -0.8, dark: 9, at: [[22, 21, 0.8, 'owl']] });
  fork(b, { x0: 24.6, x1: 38, top: 21.6, h: 3.6, drop: 3.5, narrow: 1, leanZ: -0.8, dark: 9, heap: 1.7 });
  fork(b, { x0: 38, x1: 48, top: 25.5, h: 7.5, drop: 8, narrow: 0.72, lean: -1, leanZ: -2, dark: 11, at: [[40.8, 22.7, 0.78, 'owl'], [44.2, 20.9, 0.62, 'beetle'], [45.6, 23.3, 0.5, 'pots']] });
  arm(b, [[-7, 22, -5], [-9.5, 30, -6.5], [-13, 37, -8], [-20, 42, -9]], 2, 0.8, 4, 2.2); arm(b, [[2.5, 22, -5.2], [4.6, 28.6, -6.4], [10, 34.5, -7], [19, 37.4, -7.6], [27, 38, -8]], 1.75, 0.45, 5, 5.3); arm(b, [[3.4, 28, -6], [0, 33, -7.4], [-5, 36.8, -8]], 0.9, 0.35, 3, 9.1);
  arm(b, [[22.4, 22, -4.6], [21, 29, -6], [16, 35, -7.6], [8, 38.6, -9]], 1.5, 0.5, 3, 12.7); arm(b, [[42, 23.5, -5], [40.4, 30.6, -6.4], [35, 36, -7.6], [27, 38.6, -9]], 1.6, 0.45, 4, 15.4); arm(b, [[44.6, 23.5, -5.2], [46.6, 30, -6.4], [53, 35, -7], [63, 37.2, -7.6], [73, 37.6, -8]], 1.7, 0.4, 6, 18.8);
  rail(b.solid.at(0), -13, -1, 24.3, -3.2, 3); rail(b.solid.at(45), 38.6, 41, 25.8, -3.2, 8);
  cord(b, V(-15.4, 31, 0.2), V(-8.8, 29.6, -4.2), 1.3, 5); cord(b, V(-8.6, 30, -4.3), V(4.6, 29, -4.4), 2, 9); cord(b, V(4.8, 29, -4.4), V(20.6, 29.6, -4.6), 2.6, 8); cord(b, V(40.4, 30, -4.6), V(46.4, 30, -4.6), 1, 5);
  nook(b, 3.5, 27.2, -3.7, 0.5, 'owl', 21); nook(b, 21.7, 27, -3.9, 0.46, 'nap', 23); nook(b, 41.4, 28.2, -3.9, 0.5, 'beetle', 25); nook(b, -8.6, 28, -3.9, 0.55, 'books', 27); steps(b, -11.6, 24.6, -2.9, 9, 0.36, 0.36); steps(b, 45, 25.9, -3, 7, 0.2, 0.42, 0.42); lamp(b, 47.2, 27.6, -2.2, 1, 0xffb040, 0.9, 0.4, 3); owl(b, -4.6, 25.2, -3.2, 0.9, 5); beetle(b, 9.4, 24.3, -2.6, 1.1, 3);

  // 2. The fork with a hollow under it.
  trunk(b, 74.2, 26, 4.1, 41, -5.4); shelf(b, 69.6, 80, 26, 1.4, 0.5); shelf(b, 70.6, 77, 20, 1.2, 0.35);
  arm(b, [[72.4, 25, -5.6], [70, 31.4, -6.6], [64, 36.4, -8], [55, 39, -9]], 1.7, 0.45, 4, 44.1); arm(b, [[76.6, 25, -5.6], [79, 31.4, -6.6], [86, 35.6, -7.2], [97, 37.4, -7.8], [106, 38, -8]], 1.75, 0.4, 6, 47.6); nook(b, 72.6, 28.2, -3.7, 0.52, 'owl', 31); nook(b, 77.3, 28.6, -4.1, 0.44, 'pots', 33); cord(b, V(71, 30.4, -4.6), V(78.6, 30.6, -4.6), 1.2, 6); rail(b.solid.at(77), 74.8, 79.4, 26.3, -3, 13);
  // The hollow: a warm little cave with a hanging lamp and a shelf of pots.
  nook(b, 74.6, 21.6, -1.75, 0.8, 'nap', 37); nook(b, 72.2, 22.3, -1.9, 0.45, 'pots', 38); lamp(b, 73.3, 23, -0.9, 0.8, 0xffb040, 1, 0.5, 1.4); lamp(b, 76.2, 23.2, -1, 0.7, 0xffb040, 0.9, 0.5, 1.2);
  // 3. The slender fork, the highest of them.
  trunk(b, 109.4, 28.5, 3.5, 45, -5.2); shelf(b, 105, 114, 28.5, 1.8, 0.5); arm(b, [[107.6, 27.5, -5.4], [105, 34, -6.6], [98, 38.6, -8], [89, 41, -9]], 1.6, 0.4, 4, 61.3); arm(b, [[111.4, 27.5, -5.4], [113.6, 34, -6.4], [121, 38.4, -7.2], [131, 40, -8]], 1.6, 0.4, 5, 64.9);
  nook(b, 107.7, 31, -3.7, 0.5, 'nap', 41); nook(b, 111.7, 30.6, -3.6, 0.46, 'owl', 43); nook(b, 109.2, 24.2, -1.2, 0.7, 'beetle', 45); nook(b, 110.6, 21.6, -1.35, 0.55, 'books', 47); nook(b, 108.8, 19.2, -1.3, 0.6, 'nap', 49); cord(b, V(105.6, 33.2, -4.6), V(113.2, 33.4, -4.6), 1.1, 6); rail(b.solid.at(107), 105.6, 108.4, 28.8, -3, 17); steps(b, 111.6, 28.9, -2.9, 6, 0.22, 0.4, 0.4);
  // Boughs far behind the crossings, dim with distance.
  for (const [p, r, n] of [[[[84, 2, -28], [78, 16, -27], [70, 27, -26], [54, 38, -27]], 2.7, 3], [[[34, 2, -30], [41, 16, -30], [50, 28, -31], [66, 39, -33]], 2.3, 3], [[[160, 6, -26], [146, 19, -26], [132, 30, -27], [112, 40, -28]], 3, 4], [[[92, 0, -32], [100, 14, -32], [112, 27, -32], [126, 38, -33]], 2.4, 3], [[[-6, 4, -26], [10, 18, -26], [28, 27, -27], [38, 38, -28]], 2.4, 3]] as [[number, number, number][], number, number][]) { const cv = arm(b, p, r, r * 0.35, n, p[0][0] * 0.31, 3.6, 'back'); for (const t of [0.22, 0.36, 0.47]) { const q = cv.getPointAt(t); nook(b, q.x + 0.3, q.y, q.z + r * 0.86, 0.55 + 0.2 * h1(q.x), 'none', q.x); } const q = cv.getPointAt(0.55); lamp(b, q.x, q.y - 3.4, q.z + 1, 1.5, 0xffb040, 0.9, 0.5, 2.4); }
  // A bent twig over every column: from here the great leaves let go.
  for (const o of columns()) { const x = o.x + o.w / 2, y = o.y + o.h; bough(b.air, [V(x - 2.2, y + 5.6, -7), V(x - 1.1, y + 4.4, -4), V(x - 0.1, y + 2.6, -1.8), V(x, y + 0.9, -1.1)], 0.2, 0.05, 12, 6, { seed: x, k: 0.4 }); for (let i = 0; i < 3; i++) spray(b, x - 0.5 + i * 0.5, y + 2.4 - i * 0.6, -1.7 + i * 0.25, 0.9, x + i, 1.3); }
}
/** The stem behind a fork, from the mist up to where its arms part. */
function trunk(b: Bags, x: number, top: number, r: number, h: number, z: number) { bough(b.air, [V(x + 5, top - h, z - 9), V(x + 1.6, top - h * 0.62, z - 3.5), V(x + 0.3, top - h * 0.28, z), V(x, top - 2, z), V(x, top + 1.7, z - 0.3)], r * 0.85, r * 0.92, Math.round(h / 0.62), 24, { seed: x, dark: 0.2, tip: true }); }
/** A thin street: open air under it, so the wood draws back at once. */
export function shelf(b: Bags, x0: number, x1: number, top: number, h: number, heap: number) { stump(b.wood, { x0, x1, top, h, zF: 1.8, zB: -4.4, drop: 2.6, narrow: 0.45, leanZ: -3.8, dark: 5 }); floor(b.air, x0, x1, top, 1.8, -3.6, heap); strew(b.leaf, x0, x1, top, 16, 1.8, -3.2, heap); }
