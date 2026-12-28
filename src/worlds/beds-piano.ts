/** The grand piano that swims, its lid up like a sail, and the child's cot with its mobile. Both are as wide as a bed, and both duck. Measures as in `BED`: y 0 is where he stands. */
import * as THREE from 'three';
import { BRASS, Build, GLASS } from './ferry-kit';
import { BED, dreamer, KNIT, LACQUER, linen, mattress, over, QUILT, second } from './beds-kit';
import { star } from './beds-land';
import { C } from './beds-look';

const INK = 0x0c1c26, GOLD = C.brass, H = BED.half;
/** Two octaves, from C. Behind which white keys a black one stands. */
const BLACK = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12], EDGE = 0.17;
export const KEYS = 14;
const wide = (2 * (H - EDGE)) / KEYS, keyX = (n: number) => -H + EDGE + (n + 0.5) * wide;

export function pianoBody(k: Build) {
  const { back: b } = BED; k.behind = true;
  // What carries the keys, its cheeks, and the red felt that shows between them.
  k.box(INK, H * 2, 0.5, 1.95, 0, -0.86, 0.2, LACQUER); k.box(0xd83a48, H * 2 - 0.3, 0.05, 1.7, 0, -0.38, 0.12, 0, 0.1); for (const s of [-1, 1]) { k.box(INK, EDGE, 0.62, 1.95, s * (H - EDGE / 2), -0.5, 0.2, LACQUER); k.ball(INK, 0.12, s * (H - EDGE / 2), 0.1, 1.08, LACQUER, 0, 0.7, 9); } k.box(GOLD, H * 2, 0.045, 0.03, 0, -0.44, 1.19, BRASS, 0.18);
  // The case: a straight side at the low notes, a waist at the high ones.
  const shape = [[-H, -0.76], [H, -0.76], [H, -1.6], [H - 0.35, -2.2], [H - 1.2, b], [-H, b]]; shape.forEach((p, i) => { const q = shape[(i + 1) % shape.length]; k.quad([[p[0], -0.86, p[1]], [q[0], -0.86, q[1]], [q[0], 0.52, q[1]], [p[0], 0.52, p[1]]], INK, LACQUER); k.quad([[p[0], -0.86, p[1]], [p[0], 0.52, p[1]], [q[0], 0.52, q[1]], [q[0], -0.86, q[1]]], INK, LACQUER); });
  for (const y of [0.52]) k.quad([[-H + 0.1, y - 0.1, -0.84], [H - 0.1, y - 0.1, -0.84], [H - 1, y - 0.1, b], [-H + 0.1, y - 0.1, b]], 0xd08a34, 0, 0.14); k.rope(GOLD, [...shape, shape[0]].map(p => [p[0], 0.54, p[1]]), 0.045, 40, 5, BRASS, 0.2);
  // The fall board over the keys: a line of gold and a small star, as others have a name there.
  k.box(INK, H * 2, 0.62, 0.08, 0, -0.08, -0.76, LACQUER); k.box(GOLD, H * 2 - 0.5, 0.025, 0.02, 0, 0.42, -0.71, BRASS, 0.3); star(k, 0, 0.25, -0.705, 0.13, 0xffc850, 0.6);
  // Its legs and its pedals, under water.
  for (const [x, z] of [[-H + 0.4, 0.75], [H - 0.4, 0.75], [-0.6, b + 0.5]]) { k.turn(INK, [[0.09, -2.3], [0.12, -2.1], [0.19, -1.3], [0.24, -1.0], [0.16, -0.95], [0.26, -0.86]], x, 0, z, 10, LACQUER); k.ball(GOLD, 0.12, x, -2.38, z, BRASS, 0.15, 1, 9); } for (const s of [-1, 1]) k.beam(INK, [s * 0.14, -0.9, 0.5], [s * 0.3, -1.95, 0.5], 0.05, 0.05, 6, LACQUER); k.box(INK, 0.95, 0.12, 0.3, 0, -2.05, 0.5, LACQUER); for (const s of [-1, 0, 1]) k.box(GOLD, 0.13, 0.05, 0.42, s * 0.25, -2.05, 0.82, BRASS, 0.2);
  // Whoever was in the middle of a tune lies on the strings.
  k.push(0.15, 0.5, 0.05); dreamer(k, 0xe0483a); const x0 = -1.78, x1 = 2.85; k.order = second(3); const N = 22, M = 9, at = (u: number, v: number) => { const x = x0 + u * (x1 - x0), z = -0.93 - v * 1.7; return [x, 0.05 + over(x, z - 0.12) * 1.1 + 0.05 * Math.sin(v * Math.PI), z]; };
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) k.quad([at(i / N, j / M), at((i + 1) / N, j / M), at((i + 1) / N, (j + 1) / M), at(i / N, (j + 1) / M)], C.quilts[4], QUILT, 0.13, 1, [(i / N) * (x1 - x0), (j / M) * 1.7]); k.order = 0; k.rope(C.linen, Array.from({ length: 11 }, (_, i) => at(i / 10, 0)), 0.05, 22, 5, 0, 0.18); k.pop(); k.behind = false;
}
/** The music on its desk. */
export function desk(k: Build) {
  k.push(0.35, 0.5, -0.86, 0, 1, -0.16); k.box(INK, 2.5, 0.1, 0.34, 0, 0, 0.08, LACQUER); k.cut(INK, [[-1.2, 0.05], [1.2, 0.05], [1.12, 1.15], [0.5, 1.42], [-0.5, 1.42], [-1.12, 1.15]], 0.02, 0.07, LACQUER); const paper = 0xfff6e2;
  for (const s of [-1, 1]) { k.skin((u, v) => { const x = s > 0 ? u * 1.02 : -1.02 + u * 1.02, bow = Math.sin((s > 0 ? u : 1 - u) * Math.PI * 0.9) * 0.07; return [x, 0.1 + v * 1.32, 0.06 + bow]; }, 8, 1, paper, 0, 0.3);
    for (let l = 0; l < 3; l++) { for (let i = 0; i < 4; i++) k.box(0x203040, 0.84, 0.012, 0.008, s * 0.51, 0.28 + l * 0.4 + i * 0.06, 0.135); for (let i = 0; i < 5; i++) { const x = s * 0.51 - 0.34 + i * 0.17, y = 0.28 + l * 0.4 + 0.06 * ((i * 2 + l + (s > 0 ? 1 : 0)) % 5) * 0.7; k.push(x, y, 0.145, 0, 1, 0, 0.4); k.ball(0x101c28, 0.034, 0, 0, 0, 0, 0, 0.75, 6); k.pop(); k.box(0x101c28, 0.012, 0.17, 0.008, x + 0.026, y, 0.145); } } }
  k.pop();
}
/** The lid, hinged at the back: a black sail with a rim of gold. */
export function sail(k: Build) {
  const p = [[-H, 0], [H, 0], [H, 0.7], [2.95, 1.5], [2.2, 2.15], [1.25, 2.5], [0.55, 3.0], [-0.1, 3.75], [-0.95, 4.25], [-1.9, 4.42], [-2.75, 4.3], [-H, 3.95]]; k.cut((_x, y, _z, o) => o.set(0x123844).lerp(new THREE.Color(0x081018), Math.min(1, y / 4.6)), p, 0, 0.12, LACQUER);
  // Laid in brass on its inside, as on the best of them: a moon and the way of the notes.
  k.rope(GOLD, [...p, p[0]].map(q => [q[0], q[1], 0.02]), 0.05, 70, 5, BRASS, 0.2); k.rope(GOLD, p.map(q => [q[0] * 0.9 - 0.12, 0.26 + q[1] * 0.87, 0.015]), 0.018, 50, 4, BRASS, 0.3);
  const N = 14, moon = (t: number) => { const a = -1.15 + t * 4.4, r = 0.5; return [-1.75 + Math.cos(a) * r, 3.0 + Math.sin(a) * r]; }, bite = (t: number) => { const a = -1.15 + t * 4.4, w = Math.sin(t * Math.PI) * 0.25, q = moon(t); return [q[0] - Math.cos(a) * w, q[1] - Math.sin(a) * w]; }; for (let i = 0; i < N; i++) { const p = moon(i / N), q = moon((i + 1) / N), u = bite(i / N), v = bite((i + 1) / N); k.quad([[p[0], p[1], 0.03], [q[0], q[1], 0.03], [v[0], v[1], 0.03], [u[0], u[1], 0.03]], 0xffd070, 0, 0.65); }
  for (const [x, y, s] of [[-0.85, 3.3, 0.1], [-0.55, 2.55, 0.07], [0.15, 2.3, 0.09], [0.9, 1.75, 0.07], [1.7, 1.5, 0.09], [2.35, 0.95, 0.06]]) star(k, x, y, 0.03, s, 0xffd070, 0.7);
}
export const LID = { y: 0.56, z: BED.back + 0.06, open: -0.12 };

/** The keys: real ones, that go down under his feet and shine for a moment. */
export class Keys {
  group = new THREE.Group(); down = new Float32Array(KEYS); lit = new Float32Array(KEYS); private white: THREE.InstancedMesh; private M = new THREE.Matrix4(); private c = new THREE.Color();
  constructor() {
    const g = new Build(), w = wide - 0.028; g.box(0xffffff, w, 0.055, 1.86, 0, -0.055, 0.22); g.box(0xffffff, w, 0.36, 0.05, 0, -0.41, 1.1); this.white = new THREE.InstancedMesh(g.geometry(), new THREE.MeshStandardMaterial({ roughness: 0.82, emissive: 0x12120e }), KEYS); const b = new Build(); for (const n of BLACK) b.box(0x0a0c16, wide * 0.58, 0.13, 0.86, keyX(n) + wide / 2, -0.03, -0.32, 0, 0, 0.84);
    this.white.frustumCulled = false; this.white.receiveShadow = true; this.group.add(this.white, b.mesh(linen(), false)); this.update(0, -1);
  }
  hit(n: number) { this.lit[n] = 1; }
  update(dt: number, under: number) { for (let i = 0; i < KEYS; i++) { this.down[i] += ((i === under ? 1 : 0) - this.down[i]) * Math.min(1, dt * 26); this.lit[i] = Math.max(0, this.lit[i] - dt * 1.7); this.white.setMatrixAt(i, this.M.makeRotationX(this.down[i] * 0.045).setPosition(keyX(i), -this.down[i] * 0.045, 0)); const q = this.lit[i] ** 1.5; this.white.setColorAt(i, this.c.setRGB(0.66 + q * 1.3, 0.63 + q * 0.62, 0.55 - q * 0.2)); } this.white.instanceMatrix.needsUpdate = true; this.white.instanceColor!.needsUpdate = true; }
}
export { keyX };

const LIME = 0xfdf3dc, SKY = 0x8fd8d0;
/** The cot without what ducks: a mattress, somebody small, a bear who sits up for him. */
export function cotBody(k: Build) {
  mattress(k); k.push(-0.35, 0, 0, 0, [0.86, 0.9, 1]); dreamer(k, 0xf4a81c); k.pop();
  const b = 0xb8743e; k.push(-0.55, 0.38, -2.3, 0.35, 1.15); k.ball(b, 0.34, 0, 0.32, 0, KNIT, 0.12, 1.05, 12); k.ball(b, 0.27, 0.02, 0.8, 0.03, KNIT, 0.12, 0.95, 12); for (const s of [-1, 1]) { k.ball(b, 0.1, s * 0.2, 1.02, 0, 0, 0.12, 1, 7); k.beam(b, [s * 0.26, 0.5, 0.05], [s * 0.42, 0.2, 0.16], 0.1, 0.09, 7, 0, 0.1); k.ball(0x1a1018, 0.03, s * 0.09 + 0.02, 0.84, 0.28, 0, 0.1, 1, 5); } k.ball(0xf0c090, 0.11, 0.02, 0.73, 0.25, 0, 0.14, 0.8, 8); k.ball(0x1a1018, 0.035, 0.02, 0.77, 0.36, 0, 0.1, 1, 5); k.rope(0xe04848, [[-0.24, 0.58, 0.12], [0, 0.52, 0.3], [0.24, 0.58, 0.12]], 0.05, 8, 5, 0, 0.14); k.pop();
}
/** Its bars, painted white, with a star cut into head and foot. */
export function cotRails(k: Build) {
  const { front: f, back: b } = BED, m = (f + b) / 2, w = (f - b) / 2; k.behind = true;
  for (const [x, h] of [[-H + 0.07, 1.75], [H - 0.07, 1.0]]) { for (const z of [f, b]) { k.box(LIME, 0.16, h + 0.75, 0.16, x, -0.7, z, 0, 0.12); k.ball(SKY, 0.14, x, h + 0.13, z, 0, 0.2, 1, 10); } k.beam(LIME, [x, 0.12, f], [x, 0.12, b], 0.07, 0.07, 6, 0, 0.12); const top = (t: number) => h - 0.15 + 0.4 * (1 - t * t); k.rope(LIME, Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return [x, top(t), m + t * w]; }), 0.09, 16, 7, 0, 0.12); for (let i = -4; i <= 4; i++) { const t = i / 5; k.beam(i % 2 ? SKY : LIME, [x, 0.12, m + t * w], [x, top(t), m + t * w], 0.045, 0.045, 5, 0, 0.12); } }
  // The far side is up, the side towards us is let down.
  k.beam(LIME, [-H, 0.95, b], [H, 0.95, b], 0.08, 0.08, 7, 0, 0.12); for (let i = 1; i < 13; i++) k.beam(i % 2 ? SKY : LIME, [-H + i * 0.5, -0.4, b], [-H + i * 0.5, 0.95, b], 0.042, 0.042, 5, 0, 0.12); k.beam(LIME, [-H, -0.62, f + 0.04], [H, -0.62, f + 0.04], 0.07, 0.07, 6, 0, 0.12); k.behind = false;
}
/** The arm over the cot, from which a sky for one person hangs. Its end is at `MOBILE`. */
export const MOBILE = { x: -0.5, y: 3.5, z: -1.1 };
export const arm = (k: Build) => { k.rope(GOLD, [[-H + 0.07, 1.6, BED.back], [-H - 0.02, 3.0, BED.back], [-2.4, 4.05, -2.1], [-1.3, 4.15, -1.5], [MOBILE.x, MOBILE.y + 0.12, MOBILE.z]], 0.045, 26, 6, BRASS, 0.14); };
export function mobile(k: Build) {
  k.beam(GOLD, [-1, 0, 0], [1, 0, 0], 0.03, 0.03, 5, BRASS, 0.2); k.beam(GOLD, [0, 0, -1], [0, 0, 1], 0.03, 0.03, 5, BRASS, 0.2); k.ball(GOLD, 0.08, 0, 0.02, 0, BRASS, 0.3, 1, 8);
  const hang = (x: number, z: number, l: number, make: () => void) => { k.beam(0xfff0d0, [x, 0, z], [x, -l, z], 0.012, 0.012, 3, 0, 0.2); k.push(x, -l, z, Math.atan2(x, z)); make(); k.pop(); };
  hang(1, 0, 0.7, () => star(k, 0, -0.26, 0, 0.27, 0xffc030, 0.45)); hang(-1, 0, 0.55, () => { k.ball(0xfff4d8, 0.24, 0, -0.24, 0, GLASS, 0.9, 1, 14); });
  hang(0, 1, 0.95, () => { k.cut(0xff7a5a, [[-0.32, -0.12], [-0.2, -0.3], [0.2, -0.3], [0.32, -0.12]], 0.04, 0.08, 0, 0.25); k.cut(0xfff6e0, [[-0.02, -0.08], [0.26, -0.08], [-0.02, 0.24]], 0.02, 0.03, 0, 0.35); }); hang(0, -1, 0.8, () => { k.ball(0x3aa8d8, 0.2, 0, -0.18, 0, KNIT, 0.25, 0.7, 10); k.cut(0x3aa8d8, [[-0.16, -0.18], [-0.42, -0.02], [-0.42, -0.34]], 0.03, 0.06, 0, 0.25); });
}
