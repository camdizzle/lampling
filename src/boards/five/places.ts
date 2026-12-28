/** The models that stand beside the stops of World 5: each one the level behind it, small. */
import * as THREE from 'three';
import { rng } from '../../art';
import type { Lights } from '../../map-kit';
import { sheet } from '../../worlds/tall-kit';
import { C, FOOT, Kit, V, ball, box, clamp, fbm, land, limb, lit, mat, rod, turn, type ColFn } from './kit';
import { hang, line, tuft } from './land';

export interface Bag { t: Kit; glass: Kit; L: Lights }
const WIN = 0xffc05c, BRASS = 0xe0a94a, RED = 0xd9523c, BLUE = 0x4f82bd, CREAM = 0xfff4e2, GOLD = 0xf3bd48, WOOD: ColFn = (x, y, z, o) => { o.set(0x8a5230).lerp(C(0xd6a468), clamp(fbm(x * 5 + 3, y * 12 + z * 9) * 1.3 - 0.1, 0, 1)); };
const COPPER: ColFn = (x, y, z, o) => { o.set(0xa04e22).lerp(C(0xf6a468), clamp(fbm(x * 4 + 7, y * 6 + z * 5) * 1.4 - 0.1, 0, 1)); };
/** A small lantern hung from a thread. */
const lamp = (b: Bag, id: string, x: number, y: number, z: number, s: number, c = 0xffa53d, cord = 0.2) => { const t = b.t; if (cord) rod(t, 0x5a4038, V(x, y + 0.06 * s, z), V(x, y + cord, z), 0.007, 3); t.lit(-1, () => t.add(new THREE.ConeGeometry(0.055 * s, 0.04 * s, 6), BRASS, mat(x, y + 0.075 * s, z))); t.lit(1.7, () => ball(t, c, 0.062 * s, x, y, z, 1.12, 1)); b.L.halo(t.world(x, y, z), 0.42 * s, c, 0.55, lit(id)); };
const pane = (b: Bag, w: number, h: number, x: number, y: number, z: number, ry = 0) => b.t.lit(1.3, () => box(b.t, WIN, w, h, 0.02, x, y, z, ry));
const door = (b: Bag, w: number, h: number, x: number, y: number, z: number) => { const t = b.t; box(t, 0x4a2838, w, h, 0.05, x, y + h / 2, z); t.add(new THREE.CylinderGeometry(w / 2, w / 2, 0.05, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), 0x4a2838, mat(x, y + h, z)); pane(b, w * 0.62, h * 0.6, x, y + h * 0.62, z + 0.03); };
/** A round wall in stripes. */
const drum = (t: Kit, r: number, h: number, x: number, y: number, z: number, a: number, c: number, n = 8, r2 = r) => { for (let i = 0; i < n * 2; i++) t.add(new THREE.CylinderGeometry(r2, r, h, 3, 1, true, (i * Math.PI) / n, Math.PI / n), i % 2 ? a : c, mat(x, y + h / 2, z)); };
/** A cloth peg, standing on its legs or clipped on something. */
export const peg = (t: Kit, h: number, x: number, y: number, z: number, rz = 0, ry = 0, c: ColFn | number = WOOD) => { for (const e of [-1, 1]) { const w = h * 0.16; t.add(new THREE.BoxGeometry(w, h, h * 0.24).applyMatrix4(new THREE.Matrix4().makeRotationZ(-e * 0.09)).translate(e * w * 0.72, 0, 0), c, mat(x, y + h * 0.48, z, ry, 0, rz)); } t.lit(-1, () => t.add(new THREE.TorusGeometry(h * 0.12, h * 0.03, 5, 12).translate(0, h * 0.08, h * 0.12), 0xc0cad0, mat(x, y + h * 0.48, z, ry, 0, rz))); };
/** Wicker, woven round. */
const basket = (t: Kit, r: number, h: number, x: number, y: number, z: number, d = 0.8) => { const n = 5; for (let k = 0; k < n; k++) { const q = r * (0.80 + 0.22 * (k / n)); t.add(new THREE.CylinderGeometry(q * 1.05, q, h / n, 24, 1).scale(1, 1, d), (a, yy, c, o) => { o.set(((Math.round(Math.atan2(c - z, a - x) * 5) + k) & 1) ? 0xd9a45c : 0xa86e34); void yy; }, mat(x, y + (k + 0.5) * (h / n), z)); } t.add(new THREE.TorusGeometry(r * 1.06, 0.035, 6, 26).rotateX(Math.PI / 2).scale(1, 1, d), 0xe0b070, mat(x, y + h, z)); };
const heap = (t: Kit, x: number, y: number, z: number, r: number, cols: number[], seed: number) => { const R = rng(seed); cols.forEach((c, i) => { const a = i * 2.4; ball(t, (px, py, _z, o) => { o.set(Math.sin(px * 26 + py * 14 + i) > 0.2 ? CREAM : c); }, r * (0.42 + 0.16 * R()), x + Math.cos(a) * r * 0.45, y + r * 0.18 * R(), z + Math.sin(a) * r * 0.35, 0.7, 2); }); };

/** Two lines of washing in the grass, and the basket it came in. */
function green(b: Bag) {
  const t = b.t.place('1', 1.0); line(t, -0.95, 0.95, 1.35, -0.25, -0.35, 5, 1.05, 4); line(t, -0.7, 1.05, 0.95, 0.25, 0.1, 4, 0.85, 9); basket(t, 0.24, 0.24, -0.72, 0, 0.55); heap(t, -0.72, 0.25, 0.55, 0.22, [RED, BLUE, GOLD], 3);
  tuft(t, 0.85, 0, 0.4, 7, 0.45, 0.1, [0x3f8a30, 0xd2e65a], rng(5), 0.2); tuft(t, -0.95, 0, 0.05, 6, 0.5, 0.1, [0x2e7b2c, 0xc4e24e], rng(6), 0.18); lamp(b, '1', 0.05, 1.0, -0.2, 1.3, 0xffb040, 0.2); lamp(b, '1', 1.05, 0.82, 0.14, 1.1, 0xffb040, 0.16);
}
/** A chute as high as a house that empties into a tub. */
function chute(b: Bag) {
  const t = b.t.place('2', 0.86), tube = (pts: [number, number, number][], r: number, n: number) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), g = new THREE.TubeGeometry(c, n, r, 14).toNonIndexed(); let i = 0; t.add(g, (_x, y, _z, o) => { o.set(Math.floor((y * 7) + (i++ > 1e9 ? 1 : 0)) % 2 ? CREAM : RED); }, mat(0, 0, 0)); };
  tube([[-0.55, 1.95, -0.25], [-0.5, 1.5, -0.2], [0.1, 1.15, -0.05], [0.35, 0.8, 0.05], [-0.1, 0.52, 0.2], [-0.2, 0.32, 0.42]], 0.21, 40); turn(t, GOLD, [[0.20, -0.06], [0.36, 0.14], [0.38, 0.14], [0.22, -0.08]], -0.55, 1.98, -0.25, 22); t.add(new THREE.CircleGeometry(0.30, 20).rotateX(-Math.PI / 2), 0x3a2030, mat(-0.55, 2.06, -0.25)); hang(t, -0.5, 2.3, -0.05, 2, 0.8, 0); hang(t, -0.66, 2.24, -0.1, 1, 0.6, 1);
  for (const [x, y, z] of [[-0.55, 1.6, -0.25], [0.34, 0.8, 0.02]]) for (const e of [-0.2, 0.2]) rod(t, 0x9a6238, V(x + e, y, z - 0.1), V(x + e * 1.5, -0.03, z - 0.2), 0.035, 6);
  t.add(new THREE.CylinderGeometry(0.44, 0.36, 0.32, 24, 1, true), WOOD, mat(-0.25, 0.14, 0.62)); t.lit(-1, () => { for (const y of [0.06, 0.24]) t.add(new THREE.TorusGeometry(0.37 + y * 0.22, 0.02, 5, 28).rotateX(Math.PI / 2), 0xb8c4cc, mat(-0.25, y, 0.62)); }); t.lit(0.25, () => { for (let i = 0; i < 14; i++) ball(t, i % 3 ? 0xffffff : 0xcfe8ff, 0.09 + 0.05 * ((i * 0.37) % 1), -0.25 + Math.cos(i * 2.4) * 0.28, 0.28 + 0.06 * ((i * 0.61) % 1), 0.62 + Math.sin(i * 2.4) * 0.26, 0.9, 2); });
  lamp(b, '2', 0.62, 1.05, 0.2, 1.3); lamp(b, '2', -0.9, 1.7, -0.1, 1.2, 0xffa53d, 0.24); rod(t, 0x9a6238, V(0.4, 1.28, 0.1), V(0.68, 1.26, 0.2), 0.02, 5);
}
/** Pins and needles that have come into flower, and a thimble. */
function pins(b: Bag) {
  const t = b.t.place('3', 0.86), R = rng(7); for (const [x, z, h, c, lean] of [[-0.6, -0.15, 1.5, RED, -0.12], [-0.25, -0.35, 1.95, GOLD, 0.05], [0.12, -0.2, 1.35, BLUE, 0.1], [0.5, -0.35, 1.75, 0xf0a48c, 0.16], [0.8, 0.0, 1.05, 0x6aa79a, 0.24], [-0.85, 0.2, 0.95, CREAM, -0.22]] as [number, number, number, number, number][]) { t.lit(-1, () => rod(t, 0xd4dde2, V(x, -0.05, z), V(x + lean * h, h, z), 0.022, 7)); ball(t, c, 0.125, x + lean * h, h + 0.06, z, 1, 3); }
  for (const [x, z] of [[-0.45, 0.1], [0.3, 0.05], [0.68, 0.3], [-0.7, 0.45]]) tuft(t, x, 0, z, 6, 0.42, 0.09, [0x3f8a30, 0xd2e65a], R, 0.16);
  t.lit(-1, () => { turn(t, BRASS, [[0.30, 0], [0.31, 0.05], [0.28, 0.07], [0.235, 0.36], [0.19, 0.45], [0.001, 0.48]], 0.02, 0, 0.48, 26); for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) { const a = (i + k * 0.5) * 0.5236, r = 0.268 - k * 0.018; ball(t, 0x9a6a20, 0.018, 0.02 + Math.cos(a) * r, 0.16 + k * 0.08, 0.48 + Math.sin(a) * r, 1, 1); } }); lamp(b, '3', 0.44, 0.62, 0.3, 1.2, 0xffb040, 0.3); lamp(b, '3', -0.52, 0.85, 0.1, 1.2, 0xffb040, 0.3);
}
/** The rollers in their frame, taller than the house they are screwed to; what comes out between them is flat. */
function mangle(b: Bag) {
  const t = b.t.place('D', 1.05); box(t, (_x, y, z, o) => { o.set(Math.sin(y * 34) > 0.86 || Math.sin(z * 20 + Math.floor(y * 5.4) * 2) > 0.95 ? 0x4c5268 : 0x7d86a2); }, 1.3, 0.75, 0.75, 0, 0.36, -0.08); door(b, 0.24, 0.26, -0.36, 0, 0.31); pane(b, 0.18, 0.2, 0.34, 0.4, 0.305); pane(b, 0.18, 0.2, 0.04, 0.4, 0.305);
  for (const x of [-0.62, 0.62]) { box(t, 0x35405e, 0.12, 1.15, 0.5, x, 1.25, -0.08); ball(t, GOLD, 0.09, x, 1.88, -0.08, 1, 2); } box(t, 0x35405e, 1.36, 0.12, 0.42, 0, 1.78, -0.08); for (const [y, c, d] of [[1.44, 0xe8c48c, 0xc99a5c], [1.05, 0xdcb478, 0xb98a50]]) t.add(new THREE.CylinderGeometry(0.185, 0.185, 1.12, 22, 6).rotateZ(Math.PI / 2), (x, _y, _z, o) => { o.set(Math.sin(x * 40) > 0 ? c : d); }, mat(0, y, -0.02));
  sheet(t, 12, 9, (u, v) => { const x = (v - 0.5) * 0.92; return [x, 1.245 - 0.95 * u * u - 0.02 * Math.sin(v * 12) * u, 0.1 + 0.5 * Math.sin(u * 1.7)]; }, (_u, v, o) => { o.set(Math.floor(v * 9 + 0.01) % 2 ? RED : CREAM); });
  t.lit(-1, () => { t.add(new THREE.TorusGeometry(0.33, 0.035, 7, 28).rotateY(Math.PI / 2), BRASS, mat(0.80, 1.25, -0.08)); for (let i = 0; i < 3; i++) { const a = i * 1.047; rod(t, BRASS, V(0.8, 1.25 + Math.sin(a) * 0.33, -0.08 + Math.cos(a) * 0.33), V(0.8, 1.25 - Math.sin(a) * 0.33, -0.08 - Math.cos(a) * 0.33), 0.018, 5); } }); b.L.halo(t.world(-0.36, 0.3, 0.5), 0.8, 0xffa040, 0.55, lit('D')); lamp(b, 'D', -0.62, 0.62, 0.42, 1.2);
}
/** A reel of thread as high as a tower, with windows in it. */
function reel(b: Bag) {
  const t = b.t.place('T', 1.08); t.add(new THREE.CylinderGeometry(0.62, 0.68, 0.2, 30), WOOD, mat(0, 0.08, 0)); t.add(new THREE.CylinderGeometry(0.66, 0.6, 0.18, 30), WOOD, mat(0, 2.0, 0)); t.add(new THREE.ConeGeometry(0.5, 0.55, 26), (_x, y, _z, o) => o.set(Math.sin(y * 40) > 0 ? RED : 0xb23c30), mat(0, 2.36, 0)); ball(t, GOLD, 0.075, 0, 2.68, 0, 1, 2);
  for (let k = 0; k < 17; k++) t.add(new THREE.TorusGeometry(0.44 + 0.035 * Math.sin(k * 2.1), 0.062, 6, 30).rotateX(Math.PI / 2).rotateZ(0.03), k % 5 === 4 ? 0xe4683e : k % 2 ? 0xd9523c : 0xc4402e, mat(0, 0.25 + k * 0.101, 0)); t.add(new THREE.CylinderGeometry(0.43, 0.43, 1.7, 20), 0xb03828, mat(0, 1.05, 0));
  door(b, 0.24, 0.3, 0, 0.18, 0.49); for (const [a, y] of [[-0.5, 0.95], [0.45, 1.25], [-0.2, 1.62]]) { const x = Math.sin(a) * 0.5, z = Math.cos(a) * 0.5; t.add(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 14).rotateX(Math.PI / 2), CREAM, mat(x, y, z, a)); t.lit(1.3, () => t.add(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 14).rotateX(Math.PI / 2), WIN, mat(x, y, z + 0.008, a))); }
  t.lit(-1, () => { rod(t, 0xd4dde2, V(-0.95, -0.02, 0.35), V(-0.62, 1.75, 0.1), 0.03, 8, 0.012); t.add(new THREE.TorusGeometry(0.06, 0.014, 5, 14).scale(0.7, 1.5, 1), 0xd4dde2, mat(-0.91, 0.2, 0.32, 0, 0, -0.18)); }); b.L.halo(t.world(0, 0.4, 0.7), 0.8, 0xffa040, 0.55, lit('T')); lamp(b, 'T', 0.66, 1.62, 0.1, 1.3, 0xffa53d, 0.3);
}
/** The mast of the big airer (its arms turn, so they are a thing of their own) and a small one that has stopped. */
function airers(b: Bag) { const t = b.t.place('4', 1.0); rod(t, 0xc0cad0, V(-0.15, -0.1, -0.1), V(-0.15, 1.9, -0.1), 0.04, 8); ball(t, RED, 0.08, -0.15, 1.95, -0.1, 1, 2); rod(t, 0xc0cad0, V(0.75, -0.1, 0.35), V(0.75, 0.75, 0.35), 0.03, 7); arms(t, 0.75, 0.78, 0.35, 0.42, 0.42, 6); }
export function arms(t: Kit, x: number, y: number, z: number, r: number, s: number, seed: number) {
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.35, p = V(x + Math.cos(a) * r, y + 0.10 * s, z + Math.sin(a) * r); t.lit(-1, () => rod(t, 0xc6d0d6, V(x, y - 0.2 * s, z), p, 0.022 * (0.5 + s * 0.5), 6)); const c = a + Math.PI / 2, q = V(x + Math.cos(c) * r, y + 0.1 * s, z + Math.sin(c) * r); for (const k of [1, 0.68]) rod(t, 0xf6e4bc, V(x + (p.x - x) * k, y + (0.1 * k - 0.2 * (1 - k)) * s, z + (p.z - z) * k), V(x + (q.x - x) * k, y + (0.1 * k - 0.2 * (1 - k)) * s, z + (q.z - z) * k), 0.008, 3); for (const u of [0.3, 0.7]) { const m = p.clone().lerp(q, u); hang(t, m.x, m.y, m.z, ((i + seed + (u > 0.5 ? 1 : 0)) % 3) as 0 | 1 | 2, 0.62 * s, i * 2 + (u > 0.5 ? 1 : 0) + seed, -c - Math.PI / 4); } }
}
/** A tub that has boiled over: bubbles, and one with a light in it. */
function suds(b: Bag) {
  const t = b.t.place('5', 0.9), g = b.glass.place('5', 0.9) as Kit, R = rng(14); t.add(new THREE.CylinderGeometry(0.62, 0.5, 0.46, 28, 1, true), WOOD, mat(0, 0.2, 0)); t.lit(-1, () => { for (const y of [0.1, 0.34]) t.add(new THREE.TorusGeometry(0.52 + y * 0.24, 0.024, 5, 32).rotateX(Math.PI / 2), 0xb8c4cc, mat(0, y, 0)); });
  t.lit(0.2, () => { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 0.5 * Math.sqrt((i % 13) / 13); ball(t, i % 3 ? 0xffffff : 0xcfe4ff, 0.10 + 0.07 * R(), Math.cos(a) * d, 0.44 + 0.2 * (1 - d * 1.6) * R() + (i > 12 ? 0.08 : 0), Math.sin(a) * d, 0.95, 2); } for (let i = 0; i < 8; i++) ball(t, 0xffffff, 0.08 + 0.05 * R(), 0.45 + 0.08 * R(), 0.42 - i * 0.055, 0.42 + 0.05 * R(), 0.95, 2); });
  for (const [x, y, z, r] of [[-0.3, 0.98, 0, 0.27], [0.24, 1.3, -0.1, 0.33], [0.72, 0.86, 0.12, 0.17], [-0.68, 1.42, -0.12, 0.15], [-0.1, 1.72, -0.1, 0.12], [0.62, 1.78, 0, 0.1]]) { g.add(new THREE.SphereGeometry(r, 24, 16), 0xe4f0ff, mat(x, y, z)); t.lit(0.9, () => ball(t, 0xffffff, r * 0.11, x - r * 0.45, y + r * 0.6, z + r * 0.55, 0.8, 1)); }
  t.lit(1.6, () => ball(t, 0xffb040, 0.09, 0.24, 1.27, -0.1, 1.1, 1)); b.L.halo(t.world(0.24, 1.3, 0), 1.0, 0xffb060, 0.7, lit('5'));
}
/** The mast at which the geese turn south; they are things of their own. */
function geese(b: Bag) {
  const t = b.t.place('6', 1.0); rod(t, 0x9a6238, V(-0.75, -0.1, 0), V(-0.75, 1.5, 0), 0.04, 7); ball(t, GOLD, 0.07, -0.75, 1.55, 0, 1, 2); const n = 7; for (let k = 0; k < n; k++) { const u = k / n; t.add(new THREE.CylinderGeometry(0.15 - 0.012 * k, 0.16 - 0.012 * k, 0.13, 14, 1, true).rotateZ(Math.PI / 2), k % 2 ? CREAM : RED, mat(-0.62 + k * 0.125, 1.38 - 0.18 * u * u, 0)); }
  box(t, WOOD, 0.5, 0.17, 0.05, -0.62, 0.86, 0.06, 0, 0, 0.08); t.add(new THREE.ConeGeometry(0.13, 0.16, 3).rotateZ(-Math.PI / 2), WOOD, mat(-0.31, 0.88, 0.06)); lamp(b, '6', -0.9, 0.62, 0.12, 1.2);
}
/** One goose of folded cloth, flying west, about 0.8 wide. `f`: wings up or down. */
export function goose(t: Kit, f: number) {
  sheet(t, 6, 4, (u, v) => { const s = v * 2 - 1, w = 0.075 * Math.sin(Math.PI * clamp(u * 0.9 + 0.08, 0, 1)); return [0.34 - u * 0.5, 0.05 * (1 - s * s), s * w]; }, (_u, _v, o) => o.set(CREAM)); limb(t, [V(-0.12, 0.02, 0), V(-0.26, 0.07, 0), V(-0.36, 0.05, 0)], 0.032, 0.026, 5, 6, CREAM, 0); ball(t, CREAM, 0.045, -0.38, 0.055, 0, 0.9, 2); t.add(new THREE.ConeGeometry(0.022, 0.09, 6).rotateZ(Math.PI / 2), 0xf08030, mat(-0.45, 0.05, 0));
  for (const e of [-1, 1]) sheet(t, 6, 5, (u, v) => [0.10 - v * 0.24 + u * 0.14, 0.04 + f * u * u * 0.26, e * (0.05 + u * 0.44)], (u, v, o) => o.set(u > 0.8 ? 0x4a4a5a : Math.floor(v * 5) % 2 ? BLUE : CREAM));
}
/** A castle of folded tablecloths. */
function linen(b: Bag) {
  const t = b.t.place('7', 0.86), fold = (w: number, h: number, d: number, x: number, y: number, z: number, a: number, c: number, n: number) => { for (let k = 0; k < n; k++) { const hh = h / n; t.add(new THREE.CapsuleGeometry(hh * 0.5, w - hh, 3, 8).rotateZ(Math.PI / 2).scale(1, 1, d / hh), (px, py, _z, o) => { o.set(Math.sin(px * 22) > 0.55 || (k % 3 === 0 && py > 0) ? c : a); }, mat(x + 0.012 * Math.sin(k * 3), y + (k + 0.5) * hh, z)); } };
  fold(1.35, 0.55, 0.8, 0, -0.02, -0.05, CREAM, RED, 4); fold(0.46, 1.25, 0.46, -0.6, 0, -0.1, 0xf4e4c8, BLUE, 8); fold(0.46, 1.25, 0.46, 0.6, 0, -0.1, 0xf4e4c8, BLUE, 8); fold(0.62, 1.05, 0.5, 0, 0.52, -0.2, CREAM, RED, 7);
  for (const [x, y, z, s] of [[-0.6, 1.25, -0.1, 0.34], [0.6, 1.25, -0.1, 0.34], [0, 1.57, -0.2, 0.42]]) { t.add(new THREE.ConeGeometry(s, s * 1.2, 4).rotateY(Math.PI / 4), (_x, yy, _z, o) => o.set(Math.sin(yy * 44) > 0 ? 0x3e74b4 : 0x6a9ad0), mat(x, y + s * 0.6, z)); rod(t, 0x9a6238, V(x, y + s * 1.1, z), V(x, y + s * 1.1 + 0.3, z), 0.014, 4); sheet(t, 4, 3, (u, v) => [x + u * 0.24, y + s * 1.1 + 0.28 - v * 0.15 * (1 - u * 0.4) - 0.03 * u, z], (_u, _v, o) => o.set(RED), u => 0.03 * u); }
  door(b, 0.26, 0.28, 0, 0, 0.36); for (const [x, y, z] of [[-0.6, 0.85, 0.14], [0.6, 0.85, 0.14], [0, 1.15, 0.06]]) pane(b, 0.12, 0.2, x, y, z); for (const x of [-0.3, 0.3]) peg(t, 0.3, x, 0.42, 0.36); b.L.halo(t.world(0, 0.3, 0.55), 0.9, 0xffa040, 0.55, lit('7'));
}
/** The copper over its fire. */
function copper(b: Bag) {
  const t = b.t.place('C', 0.92); for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) { const a = (i + (k % 2) * 0.5) * 0.5236; if (k < 2 && Math.abs(Math.sin(a / 2 - Math.PI / 4)) < 0.2) continue; box(t, [0xa85a48, 0xc07058, 0x904a40][(i * 7 + k) % 3], 0.31, 0.15, 0.16, Math.cos(a) * 0.58, 0.07 + k * 0.16, Math.sin(a) * 0.58, -a + Math.PI / 2); }
  t.lit(1.5, () => { for (const [x, h] of [[-0.14, 0.26], [0, 0.36], [0.14, 0.24]]) t.add(new THREE.ConeGeometry(0.08, h, 7), x ? 0xff8a24 : 0xffc040, mat(x, h / 2, 0.5)); }); t.lit(-1, () => { turn(t, COPPER, [[0.001, 0.35], [0.4, 0.36], [0.62, 0.55], [0.68, 0.85], [0.64, 1.12], [0.72, 1.16], [0.72, 1.21], [0.6, 1.21]], 0, 0, 0, 34); for (const e of [-1, 1]) t.add(new THREE.TorusGeometry(0.12, 0.03, 6, 14), BRASS, mat(e * 0.74, 0.9, 0)); for (let i = 0; i < 16; i++) ball(t, BRASS, 0.026, Math.cos(i * 0.3927) * 0.665, 1.02, Math.sin(i * 0.3927) * 0.665, 1, 1); });
  t.lit(0.3, () => t.add(new THREE.CircleGeometry(0.62, 26).rotateX(-Math.PI / 2), 0xd8f0ff, mat(0, 1.17, 0))); for (let i = 0; i < 9; i++) ball(t, 0xffffff, 0.10 + 0.03 * (i % 3), Math.cos(i * 2.4) * 0.4, 1.19, Math.sin(i * 2.4) * 0.38, 0.8, 2); limb(t, [V(0.25, 1.1, 0.1), V(0.4, 1.7, 0.0), V(0.5, 2.0, -0.05)], 0.04, 0.05, 5, 7, 0x9a6238, 0); hang(t, 0.46, 1.82, 0.04, 2, 0.8, 3); b.L.halo(t.world(0, 0.2, 0.75), 1.1, 0xff8030, 0.75, lit('C'));
}
/** The darning mushroom with a sock over it, a needle through the cloud and a ball of wool. */
function darning(b: Bag) {
  const t = b.t.place('8', 1.0), sock: ColFn = (_x, y, _z, o) => { o.set(Math.sin(y * 34) > 0 ? 0x8a78c8 : CREAM); }; turn(t, WOOD, [[0.001, 0], [0.2, 0.02], [0.14, 0.1], [0.12, 0.6], [0.15, 0.75]], -0.15, 0, 0, 18); t.add(new THREE.SphereGeometry(0.62, 26, 14, 0, 6.3, 0, 1.75).scale(1, 0.72, 0.9), sock, mat(-0.15, 0.78, 0)); t.add(new THREE.SphereGeometry(0.2, 14, 8).scale(1, 0.75, 0.35), 0xe4683e, mat(-0.05, 1.02, 0.44, 0.1, -0.6)); for (const e of [-0.1, -0.03, 0.04, 0.11]) { rod(t, CREAM, V(-0.05 + e, 0.90, 0.54), V(-0.05 + e, 1.14, 0.44), 0.01, 3); rod(t, CREAM, V(-0.2, 1.02 + e * 0.8, 0.5 - e * 0.3), V(0.1, 1.02 + e * 0.8, 0.5 - e * 0.3), 0.01, 3); }
  t.lit(-1, () => { rod(t, 0xd4dde2, V(0.42, -0.05, 0.3), V(0.72, 1.6, -0.1), 0.028, 8, 0.02); t.add(new THREE.TorusGeometry(0.055, 0.016, 5, 14).scale(0.7, 1.7, 1), 0xd4dde2, mat(0.735, 1.68, -0.12, 0, 0, -0.18)); }); limb(t, [V(0.735, 1.68, -0.12), V(0.98, 1.4, 0), V(0.92, 0.7, 0.2), V(0.72, 0.3, 0.4)], 0.014, 0.014, 14, 4, 0xe4683e, 0);
  ball(t, 0xd8583a, 0.25, 0.72, 0.2, 0.42, 1, 3); for (let i = 0; i < 7; i++) t.add(new THREE.TorusGeometry(0.245, 0.018, 4, 22), 0xf08a58, mat(0.72, 0.2, 0.42, i * 0.9, i * 0.6)); lamp(b, '8', -0.72, 0.62, 0.35, 1.3, 0xffb040, 0.32); rod(t, 0x9a6238, V(-0.9, 0, 0.3), V(-0.74, 0.96, 0.35), 0.02, 5);
}
/** The last line: it goes from a low post to a high one, and further. */
function longLine(b: Bag) {
  const t = b.t.place('9', 1.0), p = [V(-0.95, 0.6, 0.25), V(0.05, 1.15, -0.05), V(0.95, 1.95, -0.3)]; for (const q of p) { rod(t, 0x9a6238, V(q.x, -0.1, q.z), V(q.x, q.y + 0.08, q.z), 0.04, 7); ball(t, RED, 0.07, q.x, q.y + 0.12, q.z, 1, 2); t.lit(-1, () => t.add(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14).rotateX(Math.PI / 2), BRASS, mat(q.x, q.y, q.z + 0.05))); }
  for (let i = 0; i < 2; i++) { const a = p[i], c = p[i + 1]; rod(t, 0xf6e4bc, a, c, 0.012, 4); for (const u of [0.25, 0.55, 0.82]) { const m = a.clone().lerp(c, u); hang(t, m.x, m.y, m.z + 0.02, ((i + Math.round(u * 9)) % 3) as 0 | 1 | 2, 0.72, i * 3 + Math.round(u * 7)); } } for (const [k, y] of [[0, 0.02], [1, 0.3]]) peg(t, 0.42, -0.45 + k * 0.95, y * 0.1, 0.45, 0.1 - 0.3 * k); lamp(b, '9', 0.95, 1.4, -0.12, 1.3, 0xffb040, 0.2); rod(t, 0x9a6238, V(0.95, 1.62, -0.28), V(0.95, 1.62, -0.1), 0.016, 4);
}
/** A flatiron with a deck, a bridge and a funnel: about 2.6 long, its nose to the west. It sinks into the cloud at the end, so it is a thing of its own. */
export function iron(b: Bag, t: Kit) {
  const s = new THREE.Shape(); s.moveTo(-1.35, 0); s.quadraticCurveTo(-0.7, -0.55, 0.3, -0.62); s.lineTo(1.15, -0.62); s.lineTo(1.15, 0.62); s.lineTo(0.3, 0.62); s.quadraticCurveTo(-0.7, 0.55, -1.35, 0);
  const slab = (k: number, h: number, y: number, c: number | ColFn) => t.add(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 14 }).rotateX(-Math.PI / 2).scale(k, 1, k), c, mat(0, y, 0)); t.lit(-1, () => slab(1, 0.14, 0, 0xd8e2ea)); slab(0.94, 0.32, 0.2, (_x, y, _z, o) => o.set(y > 0.42 ? 0xe0a94a : 0x5a3c7a)); slab(0.8, 0.05, 0.56, 0xd8b078);
  for (const x of [-0.42, 0.72]) t.lit(-1, () => limb(t, [V(x, 0.55, 0), V(x, 0.95, 0), V(x + (x < 0 ? 0.1 : -0.1), 1.2, 0)], 0.05, 0.05, 6, 8, BRASS, 0)); t.add(new THREE.CapsuleGeometry(0.115, 1.0, 5, 14).rotateZ(Math.PI / 2), (x, _y, _z, o) => o.set(Math.sin(x * 30) > 0 ? RED : 0xb03828), mat(0.15, 1.27, 0));
  box(t, CREAM, 0.5, 0.36, 0.5, 0.2, 0.78, 0); box(t, 0x5a3c7a, 0.6, 0.05, 0.6, 0.2, 0.98, 0); for (const x of [0.06, 0.34]) t.lit(1.4, () => box(t, WIN, 0.13, 0.16, 0.02, x, 0.8, 0.26)); t.add(new THREE.CylinderGeometry(0.12, 0.15, 0.5, 16), 0x3a3048, mat(0.92, 0.82, 0)); t.add(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 16), RED, mat(0.92, 0.98, 0)); for (let i = 0; i < 6; i++) { const x = -0.6 + i * 0.28; t.lit(1.4, () => t.add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10).rotateX(Math.PI / 2), WIN, mat(x, 0.34, 0.36 + 0.24 * Math.min(1, (i + 1.2) / 4)))); } void b;
}
/** Three baskets on a shelf with a roof: one of them is his. */
function lost(b: Bag) {
  const t = b.t.place('A', 0.95); for (const x of [-0.72, 0.72]) rod(t, 0x9a6238, V(x, -0.05, -0.05), V(x, 1.12, -0.05), 0.045, 7); box(t, WOOD, 1.6, 0.08, 0.62, 0, 0.26, 0.05); for (let k = 0; k < 8; k++) box(t, k % 2 ? CREAM : RED, 0.215, 0.05, 0.85, -0.752 + k * 0.215, 1.2, 0.1, 0, 0.32); box(t, WOOD, 0.75, 0.2, 0.05, 0, 0.98, 0.42, 0, -0.1);
  for (const [k, c] of [[-1, [RED, GOLD]], [0, [BLUE, CREAM]], [1, [0x6aa79a, 0xf0a48c]]] as [number, number[]][]) { basket(t, 0.19, 0.2, k * 0.47, 0.3, 0.12, 0.9); heap(t, k * 0.47, 0.5, 0.12, 0.17, c, k + 5); } lamp(b, 'A', 0, 0.8, 0.3, 1.3, 0xffb040, 0.14); lamp(b, 'A', 0.84, 0.78, 0.2, 1.1, 0xffb040, 0.3);
}
/** Three drums side by side, turning behind a window each. */
function three(b: Bag) {
  const t = b.t.place('B', 1.0); box(t, 0x5a7a9a, 1.5, 0.85, 0.5, 0, 0.45, -0.05); box(t, 0x3e5a78, 1.6, 0.08, 0.6, 0, 0.92, -0.05); box(t, 0x3e5a78, 1.6, 0.08, 0.6, 0, 0.02, -0.05); for (const [i, c] of [RED, GOLD, 0x6aa79a].entries()) { const x = (i - 1) * 0.47; t.lit(-1, () => t.add(new THREE.TorusGeometry(0.185, 0.03, 8, 26), BRASS, mat(x, 0.48, 0.21))); t.lit(0.8, () => t.add(new THREE.CircleGeometry(0.18, 24), (px, py, _z, o) => { o.set(Math.sin(Math.atan2(py - 0.48, px - x) * 4 + i) > 0 ? c : CREAM); }, mat(x, 0.48, 0.212))); } basket(t, 0.2, 0.18, 0.55, 0.95, -0.05); heap(t, 0.55, 1.14, -0.05, 0.18, [BLUE, RED], 8); lamp(b, 'B', -0.55, 1.12, 0.05, 1.2, 0xffb040, 0); b.L.halo(t.world(0, 0.5, 0.4), 1.0, 0xffc070, 0.45, lit('B')); drum(t, 0.09, 0.2, -0.2, 0.95, -0.05, BLUE, CREAM, 5);
}
/** The hand that put him down: it lies open, and there is earth under its nails. */
function hand(b: Bag) {
  const t = b.t.place('start', 1.0), skin: ColFn = (x, y, z, o) => { o.set(0xb87a50).lerp(C(0xf0bc8a), clamp(0.4 + fbm(x * 4, z * 4 + y * 3) * 0.7, 0, 1)); }; t.add(new THREE.SphereGeometry(0.55, 24, 14).scale(1.05, 0.34, 0.85), skin, mat(-0.1, 0.1, 0)); limb(t, [V(-0.55, 0.12, -0.05), V(-1.1, 0.16, -0.25), V(-1.7, -0.2, -0.5)], 0.32, 0.42, 8, 14, 0xc88a5c, 0); t.add(new THREE.TorusGeometry(0.4, 0.13, 8, 22).rotateY(1.2), 0x5a8a3a, mat(-1.2, 0.1, -0.3));
  for (const [z, l, y] of [[-0.36, 0.62, 0.36], [-0.13, 0.76, 0.42], [0.12, 0.72, 0.38], [0.34, 0.54, 0.3]]) { limb(t, [V(0.2, 0.12, z), V(0.2 + l * 0.6, 0.16, z * 1.15), V(0.2 + l, y, z * 1.2)], 0.125, 0.10, 8, 10, 0xe0a878, 0); ball(t, 0xe8b484, 0.105, 0.2 + l, y, z * 1.2, 1, 2); } limb(t, [V(-0.3, 0.12, 0.35), V(-0.12, 0.2, 0.68), V(0.12, 0.42, 0.78)], 0.15, 0.115, 8, 10, 0xe0a878, 0); ball(t, 0xe8b484, 0.12, 0.12, 0.42, 0.78, 1, 2);
}
export const highOf = (id: string) => { const [c, r] = FOOT[id]; return land(c, r); };
export function buildPlaces(b: Bag) { for (const f of [green, chute, pins, mangle, reel, airers, suds, geese, linen, copper, darning, longLine, lost, three, hand]) f(b); }
