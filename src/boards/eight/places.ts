/** The models that stand beside the stops of World 8: each one the level behind it, small. */
import * as THREE from 'three';
import type { Lights } from '../../map-kit';
import { C, Kit, RIVER, V, X, Z, ball, base, box, clamp, fbm, limb, lit, mat, rod, st, turn, type ColFn } from './kit';
import { post } from './land';

export interface Bag { t: Kit; glass: Kit; L: Lights }
const IRON = 0x565a7a, DARK = 0x34344e, RIM = 0x9aa0c4, RIVET = 0xd89a5c, EMBER = 0xff6a2c, WIN = 0xffc05c, FLAME = 0xffa53d, WOOD = 0x7a5550, INK = 0x14121f;
/** Iron plates, a little lighter towards their upper edges. */
const plate = (a: number, c: number, seed = 0): ColFn => (x, y, z, o) => { o.set(a).lerp(C(c), clamp(fbm(x * 4 + seed, y * 5 + z * 3) * 1.4 - 0.25, 0, 1)); };
const iron = plate(0x3e4060, 0x747aa0), hot = plate(0x5c3440, 0xb05a44, 3);
const wheel = (t: Kit, x: number, y: number, z: number, r: number, c = RIM) => { t.add(new THREE.CylinderGeometry(r, r, 0.07, 18).rotateX(Math.PI / 2), DARK, mat(x, y, z)); t.add(new THREE.TorusGeometry(r, r * 0.13, 6, 20), c, mat(x, y, z + 0.035)); for (let i = 0; i < 3; i++) box(t, c, r * 1.8, r * 0.12, 0.02, x, y, z + 0.045, 0, 0, i * 1.047 + x); t.lit(0.4, () => ball(t, RIVET, r * 0.2, x, y, z + 0.055, 1, 1)); };
const lamp = (b: Bag, id: string, x: number, y: number, z: number, s = 1) => { const t = b.t; t.add(new THREE.ConeGeometry(0.06 * s, 0.05 * s, 6), DARK, mat(x, y + 0.085 * s, z)); t.lit(1.8, () => ball(t, FLAME, 0.062 * s, x, y, z, 1.12, 1)); b.L.halo(t.world(x, y, z), 0.5 * s, FLAME, 0.55, lit(id)); };
const pane = (t: Kit, w: number, h: number, x: number, y: number, z: number, c = WIN, glow = 1.3) => t.lit(glow, () => box(t, c, w, h, 0.02, x, y, z));
/** The bell that is put over a lamp: a cone of iron with a hoop, hanging from (x, y, z). */
const snuffer = (t: Kit, x: number, y: number, z: number, s: number, tilt = 0) => { t.add(new THREE.ConeGeometry(0.17 * s, 0.34 * s, 14, 1, true), iron, mat(x, y - 0.17 * s, z, 0, 0, tilt)); t.add(new THREE.TorusGeometry(0.17 * s, 0.02 * s, 6, 18).rotateX(Math.PI / 2), RIVET, mat(x + Math.sin(tilt) * 0.17 * s, y - 0.34 * s, z)); ball(t, RIVET, 0.035 * s, x, y + 0.01, z, 1, 1); };
const funnel = (t: Kit, x: number, y: number, z: number, r: number, h: number) => { turn(t, iron, [[r * 0.8, 0], [r * 0.7, h * 0.7], [r * 1.25, h * 0.92], [r * 1.25, h], [r * 0.8, h]], x, y, z, 14); t.add(new THREE.TorusGeometry(r * 1.25, r * 0.13, 5, 16).rotateX(Math.PI / 2), RIVET, mat(x, y + h * 0.93, z)); };
const gun = (t: Kit, x: number, y: number, z: number, l: number, dir: number, up = 0.3) => { t.add(new THREE.CylinderGeometry(0.055, 0.075, l, 10).rotateZ(Math.PI / 2), iron, mat(x + dir * l * 0.5 * Math.cos(up), y + l * 0.5 * Math.sin(up), z, 0, 0, dir * up)); t.add(new THREE.TorusGeometry(0.06, 0.018, 5, 12).rotateY(Math.PI / 2), RIVET, mat(x + dir * l * Math.cos(up), y + l * Math.sin(up), z, 0, 0, dir * up)); ball(t, DARK, 0.10, x, y, z, 0.9, 1); };
const rivets = (t: Kit, n: number, x0: number, x1: number, y: number, z: number) => { for (let i = 0; i < n; i++) ball(t, RIVET, 0.014, x0 + ((x1 - x0) * i) / (n - 1), y, z, 1, 0); };

/** Three engines in a row, each with a snuffer on its arm. */
function engines(b: Bag) {
  const t = b.t.place('T', 0.9); [-0.86, 0, 0.86].forEach((x, i) => {
    box(t, iron, 0.70, 0.12, 0.44, x, 0.20, 0); t.add(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 16).rotateZ(Math.PI / 2), iron, mat(x + 0.08, 0.42, 0)); t.lit(0.9, () => t.add(new THREE.CircleGeometry(0.10, 14).rotateY(Math.PI / 2), EMBER, mat(x + 0.295, 0.42, 0))); t.add(new THREE.TorusGeometry(0.17, 0.02, 5, 16).rotateY(Math.PI / 2), RIVET, mat(x + 0.13, 0.42, 0));
    box(t, hot, 0.24, 0.36, 0.40, x - 0.22, 0.44, 0); box(t, DARK, 0.32, 0.05, 0.48, x - 0.22, 0.645, 0); pane(t, 0.12, 0.11, x - 0.22, 0.50, 0.205); rivets(t, 6, x - 0.30, x + 0.30, 0.20, 0.225); funnel(t, x + 0.16, 0.56, 0, 0.055, 0.26 + 0.05 * (i % 2)); for (const w of [-0.22, 0, 0.22]) wheel(t, x + w, 0.105, 0.22, 0.105);
    rod(t, RIM, V(x - 0.05, 0.62, 0.1), V(x + 0.12, 1.02 + 0.06 * i, 0.16), 0.018, 5); rod(t, RIM, V(x + 0.12, 1.02 + 0.06 * i, 0.16), V(x + 0.36, 0.96 + 0.06 * i, 0.18), 0.016, 5); snuffer(t, x + 0.36, 0.95 + 0.06 * i, 0.18, 0.75); lamp(b, 'T', x - 0.22, 0.75, 0.1, 0.9); });
}
/** Two barges with coal on them, tied up at the quay. */
function barges(b: Bag) {
  const t = b.t; for (const [c, r, s, ry, big] of [[5.45, 7.25, 0.86, 0.10, 1], [7.0, 7.75, 0.62, -0.12, 0]] as const) { t.place('N'); t.at(c, r, s, ry, RIVER + 0.02);
    t.add(new THREE.CylinderGeometry(1, 0.82, 0.34, 4, 1).rotateY(Math.PI / 4).scale(1.18, 1, 0.42), plate(0x3a2f48, 0x6e4a50, 5), mat(0, 0.10, 0)); box(t, RIVET, 1.68, 0.045, 0.62, 0, 0.275, 0); box(t, WOOD, 1.58, 0.05, 0.54, 0, 0.29, 0); for (let i = 0; i < 9; i++) { const x = -0.58 + (i % 5) * 0.17, z = -0.1 + 0.16 * (i % 3); ball(t, i % 2 ? 0x242033 : 0x363048, 0.15, x, 0.33 + 0.11 * Math.sin(((x + 0.7) / 0.9) * 3), z, 0.85, 0); }
    box(t, 0x8c4a44, 0.32, 0.32, 0.36, 0.48, 0.46, 0); box(t, DARK, 0.42, 0.05, 0.46, 0.48, 0.64, 0); for (const x of [0.41, 0.56]) pane(t, 0.09, 0.11, x, 0.50, 0.19); funnel(t, 0.56, 0.66, -0.05, 0.07, 0.36); if (big) { gun(t, -0.02, 0.56, 0.12, 0.36, -1, 0.5); } rod(t, RIM, V(-0.76, 0.3, 0), V(-0.76, 0.82, 0), 0.016, 5); lamp(b, 'N', -0.76, 0.88, 0, 1.1); limb(t, [V(-0.8, 0.28, 0.2), V(-1.0, 0.14, 0.35), V(-1.15, 0.24, 0.5)], 0.012, 0.012, 6, 4, 0xc0a080, 0); }
}
/** What is left of a street: a bench, a milestone, a bicycle and three posts that are taller than they need to be. */
function ashes(b: Bag) {
  const t = b.t.place('1', 0.95); [-0.92, 0.0, 0.92].forEach((x, i) => { const p = post(t, x, 0, -0.10 - 0.10 * (i % 2), 0.98, i === 1 ? 0.09 : -0.03, false); b.L.halo(t.world(p.x, p.y + 0.055, p.z), 0.75, FLAME, 0.6, lit('1')); });
  for (const y of [0.17, 0.30]) box(t, WOOD, 0.62, 0.035, y < 0.2 ? 0.17 : 0.03, -0.46, y, y < 0.2 ? 0.16 : 0.08); for (const x of [-0.72, -0.20]) box(t, IRON, 0.03, 0.30, 0.16, x, 0.14, 0.13);
  for (const x of [0.32, 0.66]) { t.add(new THREE.TorusGeometry(0.135, 0.014, 6, 22), RIM, mat(x, 0.145, 0.18, 0.1)); for (let i = 0; i < 4; i++) box(t, RIM, 0.26, 0.006, 0.006, x, 0.145, 0.18, 0.1, 0, i * 0.785); } const F = 0xc8584a; for (const [p, q] of [[[0.32, 0.145], [0.41, 0.34]], [[0.41, 0.34], [0.60, 0.36]], [[0.32, 0.145], [0.48, 0.15]], [[0.48, 0.15], [0.60, 0.36]], [[0.66, 0.145], [0.59, 0.42]], [[0.40, 0.30], [0.48, 0.15]]]) rod(t, F, V(p[0], p[1], 0.18), V(q[0], q[1], 0.18), 0.012, 5); box(t, DARK, 0.09, 0.025, 0.05, 0.40, 0.385, 0.18); rod(t, RIM, V(0.59, 0.42, 0.13), V(0.59, 0.42, 0.24), 0.010, 5);
  t.add(new THREE.CylinderGeometry(0.10, 0.10, 0.08, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), 0xb0a8b8, mat(1.12, 0.20, 0.15)); box(t, 0xb0a8b8, 0.20, 0.22, 0.08, 1.12, 0.10, 0.15); box(t, INK, 0.10, 0.02, 0.01, 1.12, 0.20, 0.195); box(t, INK, 0.07, 0.02, 0.01, 1.12, 0.14, 0.195);
}
/** Dunes of soot with a chimney and a chair sinking into them, and over them the black sun. */
function quicksoot(b: Bag) {
  const t = b.t.place('2', 0.95), soot = (h: number): ColFn => (_x, y, _z, o) => { o.set(0x2c2238).lerp(C(0xa8787c), Math.pow(clamp(y / h, 0, 1), 1.4)); }; for (const [x, z, r, h] of [[-0.62, 0.05, 0.58, 0.44], [0.22, -0.18, 0.72, 0.62], [0.88, 0.10, 0.42, 0.30], [-0.10, 0.28, 0.40, 0.20]]) t.add(new THREE.SphereGeometry(r, 26, 12, 0, 6.3, 0, Math.PI / 2).scale(1, h / r, 0.55), soot(h), mat(x, -0.02, z));
  box(t, 0x9a5a50, 0.20, 0.40, 0.20, -0.66, 0.52, 0.02, 0, 0, 0.18); box(t, RIM, 0.26, 0.05, 0.26, -0.695, 0.72, 0.02, 0, 0, 0.18); for (const e of [-1, 1]) rod(t, WOOD, V(0.80 + e * 0.09, 0.2, 0.16), V(0.88 + e * 0.09, 0.62, 0.12), 0.016, 5); for (const y of [0.44, 0.55]) box(t, WOOD, 0.20, 0.05, 0.02, 0.84 + (y - 0.44) * 0.2, y, 0.14, 0, 0, -0.18);
  const sx = 0.26, sy = 1.16, sz = -0.10; t.add(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 30).rotateX(Math.PI / 2), INK, mat(sx, sy, sz)); t.lit(1.3, () => t.add(new THREE.TorusGeometry(0.235, 0.022, 6, 32), 0xff8a3c, mat(sx, sy, sz))); for (let i = 0; i < 12; i++) { const a = i * 0.5236; t.lit(0.7, () => t.add(new THREE.ConeGeometry(0.034, i % 2 ? 0.10 : 0.15, 5), i % 2 ? 0xc84a34 : 0xff8a3c, mat(sx + Math.cos(a) * 0.33, sy + Math.sin(a) * 0.33, sz, 0, 0, a - Math.PI / 2))); }
  for (const e of [-1, 1]) box(t, 0xd8c8c0, 0.085, 0.014, 0.02, sx + e * 0.085, sy + 0.02, sz + 0.03, 0, 0, e * 0.25); t.add(new THREE.TorusGeometry(0.05, 0.008, 5, 12, Math.PI), 0xd8c8c0, mat(sx, sy - 0.12, sz + 0.03)); rod(t, RIM, V(sx, 0.55, sz - 0.02), V(sx, sy - 0.24, sz - 0.02), 0.014, 5); b.L.halo(t.world(sx, sy, sz + 0.1), 1.5, 0xff8a3c, 0.55, lit('2')); lamp(b, '2', -0.68, 0.82, 0.04, 1.1);
}
/** A house with a seam down its middle: blue and shut on this side, red and lit on that one. */
function halves(b: Bag) {
  const t = b.t.place('F', 0.95), sides = [[-1, plate(0x3c5478, 0x7a98b8, 1), 0x22304e, 0x9ab8d8], [1, plate(0x8a3440, 0xc8604c, 7), 0x5a2030, 0xf0b070]] as const;
  for (const [e, wall, roof, trim] of sides) { box(t, wall, 0.66, 0.98, 0.54, e * 0.37, 0.49, -0.08); box(t, trim, 0.70, 0.045, 0.60, e * 0.37, 0.52, -0.08); box(t, trim, 0.06, 1.0, 0.05, e * 0.68, 0.5, 0.20); const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(e * 0.80, 0), new THREE.Vector2(0, 0.62)]); t.add(new THREE.ExtrudeGeometry(s, { depth: 0.70, bevelEnabled: false }), roof, mat(e * 0.035, 0.97, -0.43)); rod(t, trim, V(e * 0.835, 0.975, 0.28), V(e * 0.035, 1.59, 0.28), 0.022, 5);
    box(t, DARK, 0.17, 0.30, 0.03, e * 0.24, 0.15, 0.20); t.lit(0.7, () => ball(t, RIVET, 0.016, e * 0.24 + 0.05, 0.15, 0.225, 1, 0)); for (const [x, y] of [[0.50, 0.24], [0.22, 0.76], [0.52, 0.76]]) { box(t, trim, 0.19, 0.22, 0.02, e * x, y, 0.195); pane(t, 0.14, 0.17, e * x, y, 0.21, e < 0 ? 0xa8d8ff : WIN, e < 0 ? 0.55 : 1.4); box(t, DARK, 0.015, 0.17, 0.03, e * x, y, 0.215); } box(t, wall, 0.13, 0.34, 0.13, e * 0.50, 1.34, -0.2); box(t, trim, 0.18, 0.04, 0.18, e * 0.50, 1.52, -0.2); }
  t.lit(1.2, () => box(t, 0xffe0a0, 0.03, 1.52, 0.40, 0, 0.76, -0.1)); b.L.halo(t.world(0.37, 0.55, 0.35), 1.2, 0xffa050, 0.5, lit('F')); b.L.halo(t.world(-0.37, 0.55, 0.35), 0.9, 0x80b8ff, 0.35, lit('F')); lamp(b, 'F', -0.98, 0.46, 0.2, 1.1); rod(t, RIM, V(-0.98, 0, 0.2), V(-0.98, 0.42, 0.2), 0.018, 5);
}
/** The great engine. From behind it looks like a hill, and grass has already begun to believe it. */
function great(b: Bag) {
  const t = b.t.place('S', 1.0); box(t, iron, 3.0, 0.22, 0.72, 0, 0.32, 0); rivets(t, 15, -1.42, 1.42, 0.32, 0.37); for (let i = 0; i < 7; i++) wheel(t, -1.26 + i * 0.42, 0.17, 0.34, 0.17);
  t.add(new THREE.SphereGeometry(1, 34, 16, 0, 6.3, 0, Math.PI / 2).scale(1.18, 0.86, 0.36), (x, y, z, o) => { o.set(0x40405e).lerp(C(0x7a80a6), clamp(fbm(x * 3, y * 4 + z) * 1.3 - 0.2, 0, 1)); if (y > 0.62) o.lerp(C(0x4f8a70), 0.75); if (Math.abs(((x + 4) % 0.4) - 0.2) < 0.012) o.set(DARK); }, mat(-0.1, 0.42, -0.02)); for (const x of [-0.68, -0.28, 0.12, 0.52]) { t.lit(1.2, () => t.add(new THREE.CircleGeometry(0.075, 16), WIN, mat(x, 0.72, 0.325, 0, -0.35))); t.add(new THREE.TorusGeometry(0.082, 0.018, 6, 18), RIVET, mat(x, 0.72, 0.325, 0, -0.35)); }
  funnel(t, -0.62, 1.05, -0.05, 0.11, 0.42); funnel(t, -0.24, 1.20, -0.05, 0.13, 0.46); gun(t, -1.18, 0.56, 0.12, 0.46, -1, 0.2); gun(t, 1.12, 0.52, 0.16, 0.42, 1, 0.1); gun(t, 0.50, 1.10, 0.02, 0.36, 1, 0.55); box(t, hot, 0.42, 0.44, 0.52, -1.18, 0.64, -0.06); box(t, DARK, 0.52, 0.05, 0.60, -1.18, 0.88, -0.06); pane(t, 0.20, 0.16, -1.18, 0.70, 0.21);
  rod(t, RIM, V(0.55, 1.0, -0.05), V(1.02, 1.62, 0), 0.040, 7); rod(t, RIM, V(1.02, 1.62, 0), V(1.36, 1.50, 0.04), 0.034, 7); snuffer(t, 1.36, 1.48, 0.04, 1.9); b.L.halo(t.world(-0.1, 0.72, 0.5), 2.0, 0xffa850, 0.45, lit('S')); lamp(b, 'S', -1.18, 0.98, 0.1, 1.3); lamp(b, 'S', 0.12, 1.36, 0.05, 1.2);
}
/** The Dark House, three storeys high and none of them straight. Its one window is made in scene.ts, for it has a story of its own. */
export const WINDOW_AT = [0.02, 0.86, 0.315] as const;
function darkhouse(b: Bag) {
  const t = b.t.place('K', 1.0), wall = plate(0x343250, 0x5c5a86, 4), roof = plate(0x1e1c34, 0x403e62, 8), TRIM = 0x8488b4; box(t, wall, 1.10, 0.62, 0.62, 0, 0.28, -0.02); box(t, wall, 1.24, 0.60, 0.68, 0.03, 0.86, -0.04, 0, 0, 0.025); box(t, TRIM, 1.32, 0.045, 0.74, 0.02, 0.575, -0.03); box(t, TRIM, 1.40, 0.045, 0.78, 0.03, 1.165, -0.04, 0, 0, 0.025);
  const s = new THREE.Shape([new THREE.Vector2(-0.76, 0), new THREE.Vector2(0.78, 0.04), new THREE.Vector2(-0.10, 0.92)]); t.add(new THREE.ExtrudeGeometry(s, { depth: 0.84, bevelEnabled: false }), roof, mat(0.02, 1.16, -0.46)); rod(t, TRIM, V(-0.75, 1.17, 0.39), V(-0.08, 2.09, 0.39), 0.022, 5); rod(t, TRIM, V(0.81, 1.21, 0.39), V(-0.08, 2.09, 0.39), 0.022, 5);
  for (let i = 0; i < 2; i++) { box(t, wall, 0.17, 0.62, 0.17, 0.42 + i * 0.02, 1.66 + i * 0.34, -0.12, 0, 0, i ? -0.12 : 0.05); } box(t, TRIM, 0.24, 0.05, 0.24, 0.47, 2.32, -0.12, 0, 0, -0.12); box(t, 0x2a2238, 0.22, 0.36, 0.04, -0.30, 0.17, 0.30); t.add(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), 0x2a2238, mat(-0.30, 0.35, 0.30)); ball(t, RIVET, 0.02, -0.23, 0.17, 0.335, 1, 1); for (let i = 0; i < 3; i++) box(t, 0x8482a0, 0.40 + i * 0.10, 0.05, 0.14, -0.30, -0.02 - i * 0.05, 0.38 + i * 0.11);
  // boarded up, all but one
  for (const [x, y] of [[0.26, 0.30], [-0.42, 0.86], [0.50, 0.88], [-0.08, 1.50]]) { const z = y > 1.2 ? 0.385 : y > 0.6 ? 0.305 : 0.295; box(t, INK, 0.20, 0.24, 0.02, x, y, z); for (const [dy, a] of [[0.05, 0.16], [-0.05, -0.12]]) box(t, WOOD, 0.27, 0.05, 0.025, x, y + dy, z + 0.02, 0, 0, a); }
  post(t, -0.88, -0.02, 0.38, 0.72, -0.06); b.L.halo(t.world(-0.92, 0.78, 0.4), 0.6, FLAME, 0.6, lit('K')); for (const x of [0.62, 0.78, 0.94, 1.10]) { rod(t, RIM, V(x, -0.12, 0.42), V(x, 0.24, 0.42), 0.012, 4); t.add(new THREE.ConeGeometry(0.022, 0.06, 5), RIM, mat(x, 0.27, 0.42)); } rod(t, RIM, V(0.58, 0.15, 0.42), V(1.14, 0.15, 0.42), 0.010, 4);
}
/** The last step of World 7's side, with a lamp on it that is still lit. */
function step(b: Bag) {
  const t = b.t.place('start', 0.9); for (let i = 0; i < 3; i++) box(t, i % 2 ? 0x8c88a8 : 0xa8a2ba, 0.95 - i * 0.24, 0.10, 0.60 - i * 0.14, 0, 0.05 + i * 0.10, 0); t.glowSlot = lit('start'); const p = post(t, 0, 0.30, 0, 0.72); b.L.halo(t.world(p.x, p.y + 0.055, p.z), 0.8, FLAME, 0.7, st('start')); box(t, WOOD, 0.44, 0.13, 0.03, 0.18, 0.66, 0.05, 0, 0, 0.04); box(t, 0xffe8c0, 0.30, 0.02, 0.01, 0.18, 0.68, 0.07); box(t, 0xffe8c0, 0.20, 0.02, 0.01, 0.15, 0.64, 0.07);
}
/** One of three balloons, filled with dark, round (0, 0, 0); its basket hangs under it. */
export function balloon(k: Kit, i: number) {
  const a = [0x5a4a8a, 0x8a3c5c, 0x34707c][i], c = [0xc8b0e8, 0xf0a070, 0xa8e0d0][i]; k.add(new THREE.SphereGeometry(0.30, 22, 16), (x, y, z, o) => { o.set(Math.sin(Math.atan2(z, x) * 5) > 0 ? a : c); if (y < -0.2) o.set(0x2a2440); }, mat(0, 0, 0, 0, 0, 0, 1, 1.12, 1)); k.add(new THREE.ConeGeometry(0.17, 0.20, 14, 1, true).rotateX(Math.PI), 0x2a2440, mat(0, -0.33, 0));
  for (const e of [-1, 1]) rod(k, 0xc0a080, V(e * 0.09, -0.40, 0.04), V(e * 0.08, -0.60, 0.04), 0.008, 3); box(k, 0xb07850, 0.20, 0.13, 0.17, 0, -0.65, 0); box(k, 0xe8b070, 0.22, 0.03, 0.19, 0, -0.585, 0); k.lit(1.6, () => ball(k, FLAME, 0.035, 0, -0.49, 0, 1.5, 1));
}
export const TIED: readonly (readonly [number, number, number])[] = [[-0.72, 1.12, 0.02], [0.02, 1.42, -0.16], [0.70, 1.06, 0.05]];
/** What the balloons are tied to. */
function pegs(b: Bag) { const t = b.t.place('A', 1); for (const [x, , z] of TIED) { t.add(new THREE.CylinderGeometry(0.035, 0.045, 0.16, 7), WOOD, mat(x * 1.0, 0.05, z + 0.12)); t.add(new THREE.TorusGeometry(0.045, 0.014, 5, 12).rotateX(Math.PI / 2), 0xc0a080, mat(x, 0.09, z + 0.12)); box(t, 0x9a8a7a, 0.18, 0.12, 0.14, x + 0.18, 0.05, z + 0.05, 0.4); } lamp(b, 'A', 0.36, 0.14, 0.36, 1.2); lamp(b, 'A', -0.36, 0.14, 0.38, 1.2); }
export function buildPlaces(b: Bag) { for (const f of [engines, barges, ashes, quicksoot, halves, great, darkhouse, pegs, step]) f(b); void [X, Z, base]; }
