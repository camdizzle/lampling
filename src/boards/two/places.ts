/** The models that stand beside the stops, each one the level behind it, small: blank paper with an ink edge while the place is shut, all its colours once the night has come. What moves by itself is a part of its own (`Parts`). */
import * as THREE from 'three';
import { rng } from '../../art';
import type { Lights } from '../../map-kit';
import { h1 } from '../../scenery-kit';
import { C, FOOT, Kit, PEG, SLOT, V, X, Z, ball, base, box, clamp, cut, feather, flat, fold, lay, lerp, limb, lit, mat, quad, ribbon, rod, smoothstep, turn, type ColFn } from './kit';
import { coral } from './land';

export interface Bag { t: Kit; low: Kit; L: Lights }
const BRASS = 0xf2ae42, INK = 0x26327e, WARM = 0xffc05c;
const torus = (r: number, w: number, a = 5, b = 20) => new THREE.TorusGeometry(r, w, a, b);

/** 1: one sunflower as tall as a house. Its head is a part of its own. */
export const HEAD = V(0.0, 1.44, 0);
function stalk(b: Bag) {
  const t = b.t.place('1'), g = 0x7fae4a, d = 0x4f8a4a; t.tint(0.72, () => { limb(t, [V(0.02, -0.05, 0), V(-0.05, 0.45, 0.01), V(0.03, 0.95, -0.01), V(0, 1.42, 0)], 0.062, 0.040, 12, 7, g, 0.14, 1, 0.5);
    for (const [y, a, l] of [[0.34, 0.35, 0.52], [0.52, 2.7, 0.50], [0.82, -0.25, 0.40], [0.98, 3.35, 0.36], [0.22, 1.7, 0.36]]) { const D = V(Math.cos(a), 0, Math.sin(a) * 0.8), S = V(-D.z, 0, D.x), P = (u: number, w: number) => V(0, y + 0.18 * Math.sin(u * 2.4) - 0.10 * u * u, 0).addScaledVector(D, 0.03 + u * l).addScaledVector(S, w * 0.17 * Math.sin(Math.PI * Math.pow(u, 0.75)) * (l / 0.5)).add(V(0, Math.abs(w) * 0.035, 0)); for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 1) / 6; quad(t, P(u, -1), P(v, -1), P(v, 0), P(u, 0), i % 2 ? g : d, [0.01 * u, 0.01 * v, 0.01 * v, 0.01 * u]); quad(t, P(u, 0), P(v, 0), P(v, 1), P(u, 1), i % 2 ? 0x9cc65a : g, [0.01 * u, 0.01 * v, 0.01 * v, 0.01 * u]); } } });
  // low hoops round it, and a can somebody left
  t.tint(0.15, () => { for (let k = 0; k < 9; k++) { const a = -0.35 + k * 0.48, x = Math.cos(a) * 0.40, z = Math.sin(a) * 0.32; t.add(new THREE.TorusGeometry(0.095, 0.014, 5, 10, Math.PI), 0xffffff, mat(x, 0.01, z, -a + Math.PI / 2, 0, 0, 1, 1.35, 1)); } }); t.tint(1, () => { turn(t, 0x3f7af0, [[0.001, 0], [0.07, 0], [0.075, 0.11], [0.06, 0.12]], 0.46, 0, 0.34, 12); rod(t, 0x3f7af0, V(0.52, 0.03, 0.34), V(0.64, 0.13, 0.35), 0.012, 4, 0.022); t.add(torus(0.055, 0.010, 4, 14), 0x3f7af0, mat(0.44, 0.13, 0.34)); });
}
export function flowerHead(t: Kit) {
  t.free().loose(); t.glowSlot = lit('1'); // faces up (+y); its middle is at 0
  t.tint(1, () => { for (const [n, r0, l, w, y, c0, c1, off] of [[17, 0.21, 0.30, 0.115, -0.015, 0xf08a1e, 0xffb43a, 0], [15, 0.20, 0.24, 0.11, 0.02, 0xffb52e, 0xffd960, 0.5]] as number[][]) for (let i = 0; i < n; i++) { const a = ((i + off) / n) * 6.283, d = V(Math.cos(a), 0.16, Math.sin(a)).normalize(); t.phase = 0.3 + i * 0.05; feather(t, V(Math.cos(a) * r0, y, Math.sin(a) * r0), d, V(-Math.cos(a) * 0.15, 1, -Math.sin(a) * 0.15).normalize(), l * (0.92 + 0.16 * h1(i * 3 + n)), w, -0.25, c0, c1, 4); } t.phase = 0;
    turn(t, 0x5f8f42, [[0.001, -0.09], [0.12, -0.08], [0.22, -0.03], [0.23, 0]], 0, 0, 0, 18); const seed: ColFn = (x, _y, z, o) => { const r = Math.hypot(x, z) / 0.23; o.set(0x8a4320).lerp(C(0xf0922e), smoothstep(r, 0.45, 0.95)).lerp(C(0x4a2030), smoothstep(r, 0.45, 0.1)); }; turn(t, seed, [[0.001, 0.035], [0.08, 0.05], [0.16, 0.055], [0.22, 0.03], [0.235, 0]], 0, 0, 0, 22); for (let i = 0; i < 58; i++) { const r = 0.205 * Math.sqrt((i + 0.6) / 58), a = i * 2.39996; t.lit(i % 5 ? 0 : 0.9, () => t.add(new THREE.OctahedronGeometry(0.013), i % 5 ? 0xffb648 : 0xffe49a, mat(Math.cos(a) * r, 0.058 - 0.02 * (r / 0.2) ** 4, Math.sin(a) * r))); } });
}

/** 2: a white gate with a counting board over it. What pours through is in land.ts. */
function gate(b: Bag) {
  const t = b.t.place('2'), white = 0xffffff, blue = 0x4f7fe0; const post = (x: number, h: number) => { t.tint(0.15, () => { box(t, white, 0.12, h, 0.12, x, h / 2, 0); box(t, white, 0.17, 0.05, 0.17, x, h, 0); box(t, white, 0.17, 0.06, 0.17, x, 0.03, 0); }); t.tint(1, () => t.lit(-1, () => ball(t, BRASS, 0.06, x, h + 0.075, 0))); };
  post(-0.42, 0.84); post(0.42, 0.84); t.tint(0.15, () => { const N = 12; for (let i = 0; i < N; i++) { const a = Math.PI * (i / N), n = Math.PI * ((i + 1) / N); for (const r of [0.42, 0.33]) rod(t, white, V(Math.cos(a) * r, 0.80 + Math.sin(a) * r * 0.62, 0), V(Math.cos(n) * r, 0.80 + Math.sin(n) * r * 0.62, 0), 0.024, 5); if (i % 2) rod(t, white, V(Math.cos(a) * 0.33, 0.80 + Math.sin(a) * 0.205, 0), V(Math.cos(a) * 0.42, 0.80 + Math.sin(a) * 0.26, 0), 0.015, 4); } });
  // two leaves, wide open
  for (const e of [-1, 1]) { const at = (u: number, y: number) => V(e * (0.42 + u * 0.40), y, 0.04 + u * 0.34); t.tint(0.15, () => { for (const y of [0.16, 0.34, 0.52]) rod(t, white, at(0.04, y), at(1, y), 0.024, 5); for (const u of [0.06, 0.36, 0.68, 1]) rod(t, white, at(u, 0.04), at(u, 0.62), 0.024, 5); rod(t, white, at(0.06, 0.14), at(1, 0.55), 0.02, 4); }); t.tint(1, () => ribbon(t, [at(1, 0.62), at(1.08, 0.50).add(V(0, 0, 0.05)), at(1.03, 0.36).add(V(0, 0, 0.09)), at(1.13, 0.22).add(V(0, 0, 0.07))], V(e, 0, 0.5).normalize(), 0.06, blue, 0.02)); }
  // rails that run on to both sides
  for (const e of [-1]) t.tint(0.15, () => { for (const y of [0.18, 0.36]) rod(t, white, V(e * 0.46, y, 0), V(e * 0.98, y, -0.10), 0.022, 5); for (const u of [0.72, 0.98]) box(t, white, 0.07, 0.48, 0.07, e * u, 0.24, -0.05 - (u - 0.72) * 0.2); });
  // the board: how many so far
  t.tint(1, () => { box(t, 0x3a5fc4, 0.50, 0.21, 0.04, 0, 1.23, 0.02, 0, -0.12); for (let k = 0; k < 7; k++) t.lit(0.9, () => box(t, 0xfff2c4, 0.015, 0.115, 0.012, -0.19 + k * 0.048 + (k > 3 ? 0.055 : 0), 1.23, 0.052, 0, -0.12, 0.04)); t.lit(0.9, () => box(t, 0xfff2c4, 0.013, 0.20, 0.012, -0.118, 1.23, 0.054, 0, -0.12, 1.15)); });
  t.tint(0.15, () => { for (const x of [-0.14, 0.14]) rod(t, white, V(x, 1.04, 0), V(x, 1.13, 0.01), 0.013, 4); }); b.L.halo(t.world(0, 0.62, 0.3), 1.2, 0x9cc4ff, 0.42, lit('2'));
}

/** N: a tall house of folded linen with a hundred shutters. Nights are kept in it, and a corner of one hangs out. */
function folded(b: Bag) {
  const t = b.t.place('N'), R = rng(12), cols = [0xf4ecff, 0xd8c4f8, 0xffffff, 0xc4b0f0, 0xf6eeff], night = [0xffb44e, 0x3fa8f0, 0xff7ab8, 0x3fd8b4, 0xffd06a, 0x7a6cff];
  let y = 0.10; box(t, 0xb4a0e4, 1.02, 0.10, 0.80, 0, 0.05, 0); const pile = (w: number, h: number, d: number, col: number, dx: number) => { // one folded cloth: flat on top, its fold a soft round in front
    t.tint(0.5, () => { const s = new THREE.Shape(), r = h * 0.46; s.moveTo(-d / 2, 0); s.lineTo(d / 2 - r, 0); s.quadraticCurveTo(d / 2, 0, d / 2, r); s.lineTo(d / 2, h - r); s.quadraticCurveTo(d / 2, h, d / 2 - r, h); s.lineTo(-d / 2, h); s.closePath(); cut(t, s, w, col, mat(dx, y, 0, -Math.PI / 2)); }); };
  const rows: [number, number, number, number][] = [[0.92, 0.42, 0.68, -0.01], [0.84, 0.40, 0.62, 0.02], [0.76, 0.38, 0.57, -0.02], [0.66, 0.34, 0.50, 0.015]];
  rows.forEach(([w, h, d, dx], k) => { pile(w, h, d, cols[k], dx); const nx = 5 - (k > 2 ? 1 : 0); for (let i = 0; i < nx; i++) for (let j = 0; j < 2; j++) { const x = dx + (i - (nx - 1) / 2) * (w * 0.19), yy = y + h * (0.30 + j * 0.40), z = d / 2 + 0.005, high = k === 3 && j === 1 && i === 2, open = R() > 0.5; if (high) continue; t.tint(0.85, () => t.lit(open ? 1.7 : 0.25, () => box(t, open ? night[Math.floor(R() * 6)] : 0x8a7ae0, 0.072, 0.105, 0.012, x, yy, z))); t.tint(0.7, () => { if (open) for (const e of [-1, 1]) box(t, 0x7f6cd8, 0.034, 0.115, 0.012, x + e * 0.060, yy, z + 0.014, e * 0.7); else for (let q = 0; q < 3; q++) box(t, 0xa898ea, 0.076, 0.022, 0.018, x, yy - 0.036 + q * 0.036, z + 0.006); }); }
    t.tint(1, () => box(t, 0x4f3cb0, w + 0.012, 0.020, d * 0.97, dx, y + h - 0.004, 0.012)); y += h; });
  // a roof pleated like a tent, a gilded pin, and dormers
  { const N = 20, at = (i: number, k: number) => { const a = (i / N) * 6.283, f = (i % 2 ? 1.06 : 0.90), r = lerp(0.46, 0.02, Math.pow(k, 0.75)) * f; return V(Math.cos(a) * r, y + k * 0.52, Math.sin(a) * r * 0.82); }; t.tint(0.95, () => { t.heart = V(0, y, 0); for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) quad(t, at(i, k / 4), at(i, (k + 1) / 4), at(i + 1, (k + 1) / 4), at(i + 1, k / 4), i % 4 < 2 ? 0x5a44c8 : 0x8f7cf0); t.heart = null; }); t.tint(1, () => t.lit(-1, () => { rod(t, BRASS, V(0, y + 0.48, 0), V(0, y + 0.74, 0), 0.014, 5, 0.005); ball(t, BRASS, 0.042, 0, y + 0.54, 0); t.add(torus(0.05, 0.012), BRASS, mat(0, y + 0.70, 0)); })); }
  // the door, tall and shut, and steps of folded sheets
  t.tint(0.95, () => { cut(t, [[-0.10, 0], [0.10, 0], [0.10, 0.20], [0.06, 0.27], [0, 0.30], [-0.06, 0.27], [-0.10, 0.20]], 0.03, 0x35227e, mat(0, 0.10, 0.355)); t.lit(-1, () => ball(t, BRASS, 0.014, 0.06, 0.22, 0.38, 1, 0)); }); for (let k = 0; k < 2; k++) box(t, k ? 0xffffff : 0xc9b8f4, 0.40 - k * 0.09, 0.05, 0.13, 0, 0.02 + k * 0.045, 0.49 - k * 0.09);
  // the corner of a night, hanging from the highest window but one
  { const w = 0.15, path = (u: number) => V(-0.20 - 0.04 * u, 1.36 - u * 0.62, 0.34 + 0.13 * Math.sin(u * 2.6)); t.tint(1, () => { for (let i = 0; i < 7; i++) { const u = i / 7, v = (i + 1) / 7, k = (q: number) => w * (1 - 0.85 * Math.max(0, q - 0.5) * 2) * (0.7 + 0.3 * Math.min(1, q * 4)), a = path(u), d = path(v); t.phase = 0.6; quad(t, a.clone().add(V(-k(u), 0, 0)), d.clone().add(V(-k(v), 0, 0)), d.clone().add(V(k(v), 0, 0.02)), a.clone().add(V(k(u), 0, 0.02)), i % 2 ? 0x241a66 : 0x1c1452, [0.01 * u, 0.01 * v, 0.01 * v, 0.01 * u]); } for (const [u, x] of [[0.12, -0.06], [0.25, 0.07], [0.38, -0.03], [0.52, 0.05], [0.66, -0.01], [0.2, 0.0]]) t.lit(1.6, () => t.add(new THREE.OctahedronGeometry(0.016), 0xffe6a0, mat(path(u).x + x, path(u).y, path(u).z + 0.018))); t.phase = 0; }); }
  b.L.halo(t.world(0, 1.2, 0.5), 1.25, 0xb090ff, 0.5, lit('N')); b.L.halo(t.world(0.0, 0.45, 0.6), 0.8, 0xffb060, 0.4, lit('N'));
}

/** 4: half a house on a mirror. In the mirror it is whole, and somebody left the lights on there. */
export const HALF = { w: 0.42, h: 0.60, d: 0.46, z: -0.16 };
function houseHalf(t: Kit, e: 1 | -1) { // the half from the middle to the side `e`
  const { w, h, d, z } = HALF, at = (x: number, y: number, q: number) => V(e * x, y, z + q), wall = 0xfff0dc, roof = 0xf0705e, dark = 0x3446a8, k = w * 0.86; t.heart = at(w * 0.45, h * 0.6, 0); t.tint(0.35, () => { quad(t, at(0, 0.03, d / 2), at(w, 0.03, d / 2), at(w, h, d / 2), at(0, h, d / 2), wall); fold(t, at(0, h, d / 2), at(w, h, d / 2), at(0, h + k, d / 2), wall); quad(t, at(w, 0.03, d / 2), at(w, 0.03, -d / 2), at(w, h, -d / 2), at(w, h, d / 2), 0xf2dcc4); quad(t, at(0, 0.03, -d / 2), at(w, 0.03, -d / 2), at(w, h, -d / 2), at(0, h, -d / 2), 0xf2dcc4); });
  t.tint(0.95, () => { const o = 0.06; quad(t, at(0, h + k + 0.02, d / 2 + o), at(w + o, h - o * 0.7, d / 2 + o), at(w + o, h - o * 0.7, -d / 2 - o), at(0, h + k + 0.02, -d / 2 - o), roof); quad(t, at(0, h + k - 0.03, d / 2 + o), at(w + o, h - o * 0.7 - 0.045, d / 2 + o), at(w + o, h - o * 0.7, d / 2 + o), at(0, h + k + 0.02, d / 2 + o), 0xc84a4a); for (let i = 1; i < 5; i++) { const u = i / 5; rod(t, 0xd85a50, at((w + o) * u, h + k + 0.03 - (k + o * 0.7 + 0.02) * u, d / 2 + o), at((w + o) * u, h + k + 0.03 - (k + o * 0.7 + 0.02) * u, -d / 2 - o), 0.012, 4); } });
  t.tint(1, () => { t.lit(1.5, () => { box(t, 0xffb648, 0.13, 0.17, 0.02, e * 0.25, 0.36, z + d / 2 + 0.005); box(t, 0xffb648, 0.10, 0.12, 0.02, e * 0.10, h + 0.13, z + d / 2 + 0.005); }); box(t, dark, 0.14, 0.016, 0.03, e * 0.25, 0.36, z + d / 2 + 0.012); box(t, dark, 0.016, 0.18, 0.03, e * 0.25, 0.36, z + d / 2 + 0.012); }); box(t, 0xffffff, 0.17, 0.025, 0.05, e * 0.25, 0.26, z + d / 2 + 0.02); if (e > 0) t.tint(0.9, () => box(t, 0xc86a58, 0.09, 0.26, 0.09, 0.26, h + k * 0.55 + 0.05, z - 0.08)); else t.tint(1, () => box(t, 0x4a6cd8, 0.11, 0.28, 0.02, -0.075, 0.16, z + d / 2 + 0.005)); t.heart = null;
}
function flats(b: Bag) {
  const t = b.t.place('4'), low = b.low.place('4'), { w, h, d, z } = HALF; low.tint(0.9, () => { low.add(new THREE.CylinderGeometry(0.74, 0.78, 0.045, 40), 0xffffff, mat(0, 0.0, 0.08, 0, 0, 0, 1, 1, 0.74)); low.lit(0.12, () => low.add(new THREE.CylinderGeometry(0.69, 0.69, 0.02, 40), 0x7fd0f0, mat(0, 0.022, 0.08, 0, 0, 0, 1, 1, 0.74))); });
  // the mirror's own picture lies on it, upside down towards us, and whole
  const y = 0.036, q = (x: number, u: number) => V(x, y, z + d / 2 + 0.03 + u * 0.50), flatOf = (pts: [number, number][], c: number, up: number, glow = 0) => low.lit(glow, () => lay(low, pts, (px, py) => q(px, py).setY(y + up), c));
  low.tint(1, () => { flatOf([[-w, 0], [w, 0], [w, h], [-w, h]], 0x5f9cf0, 0.001); flatOf([[-w - 0.05, h - 0.03], [w + 0.05, h - 0.03], [0, h + w * 0.86]], 0x3f66dc, 0.002); for (const e of [-1, 1]) flatOf([[e * 0.18, 0.27], [e * 0.32, 0.27], [e * 0.32, 0.45], [e * 0.18, 0.45]], 0xffb648, 0.004, 1.3); flatOf([[-0.09, 0.70], [0.09, 0.70], [0.09, 0.82], [-0.09, 0.82]], 0xffb648, 0.004, 1.3); for (const [a, r] of [[0.46, 0.62], [0.52, -0.30], [-0.60, 0.40]]) low.add(torus(0.10, 0.006, 3, 24), 0xffffff, mat(a, y, r * 0.6 + 0.08, 0, Math.PI / 2, 0, 1, 0.7, 1)); });
  houseHalf(t, -1); t.rise = 1; houseHalf(t, 1); t.rise = 0; t.tint(0.9, () => { const e = -1; quad(t, V(e * 0, 0.03, z + d / 2), V(0, 0.03, z - d / 2), V(0, h, z - d / 2), V(0, h, z + d / 2), 0x5a74dc); fold(t, V(0, h, z + d / 2), V(0, h, z - d / 2), V(0, h + w * 0.86, z), 0x5a74dc); box(t, 0xfff0dc, 0.02, 0.025, d, 0.01, 0.32, z); }); b.L.halo(t.world(0, 0.45, 0.4), 1.0, 0xffb050, 0.55, lit('4'));
}

/** 5: a bush clipped as a swan. By day its shadow is a cat. */
export const CAT: [number, number][] = [[-0.30, 0], [0.22, 0], [0.24, 0.30], [0.34, 0.42], [0.35, 0.62], [0.27, 0.56], [0.20, 0.57], [0.13, 0.64], [0.12, 0.44], [0.02, 0.34], [-0.16, 0.33], [-0.27, 0.25], [-0.36, 0.33], [-0.47, 0.52], [-0.53, 0.49], [-0.45, 0.27], [-0.34, 0.14]];
function swan(b: Bag) {
  const t = b.low.place('5'), R = rng(44), g = [0x5cb474, 0x3f9a6c, 0x86cc7c], leafy = (x: number, y: number, z: number, r: number, sx = 1, sy = 1, sz = 1) => t.tint(0.82, () => { const q = new THREE.IcosahedronGeometry(r, 2), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + 0.10 * (h1(Math.round(P.getX(i) * 90) + Math.round(P.getY(i) * 70) * 3 + Math.round(P.getZ(i) * 50) * 7) - 0.5); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } t.add(flat(q), (px, py, _z, o) => { o.set(g[Math.floor(h1(px * 71 + py * 133) * 3)]); }, mat(x, y, z, 0, 0, 0, sx, sy, sz)); });
  t.tint(0.2, () => { box(t, 0xffffff, 0.78, 0.17, 0.44, 0.02, 0.085, 0); box(t, 0xffffff, 0.86, 0.045, 0.52, 0.02, 0.18, 0); }); t.tint(1, () => { for (const x of [-0.24, 0.02, 0.28]) box(t, 0xff93a4, 0.13, 0.07, 0.02, x, 0.085, 0.225); });
  leafy(0.04, 0.42, 0, 0.27, 1.25, 0.85, 0.85); leafy(0.30, 0.52, 0, 0.15, 1.3, 0.8, 0.8); leafy(0.45, 0.62, 0, 0.085, 1.2, 1, 0.8); leafy(0.02, 0.52, 0.15, 0.18, 1.3, 0.75, 0.55);
  t.tint(0.82, () => limb(t, [V(-0.20, 0.42, 0.02), V(-0.36, 0.60, 0.03), V(-0.30, 0.82, 0.04), V(-0.22, 0.97, 0.04), V(-0.33, 1.06, 0.05), V(-0.42, 1.00, 0.06)], 0.095, 0.058, 14, 7, g[0], 0.3, 2)); leafy(-0.39, 1.02, 0.06, 0.085, 1.2, 0.95, 0.9); t.tint(1, () => { t.add(new THREE.ConeGeometry(0.036, 0.15, 5), 0xff9a3c, mat(-0.53, 0.98, 0.07, 0, 0, 1.75)); ball(t, INK, 0.014, -0.42, 1.05, 0.135, 1, 0); });
  t.tint(1, () => { for (let k = 0; k < 24; k++) { const a = R() * 6.28, u = R() * 0.9 + 0.1, x = 0.06 + Math.cos(a) * 0.32 * u, z = Math.abs(Math.sin(a)) * 0.16 + 0.10, y = 0.36 + R() * 0.26; ball(t, k % 3 ? 0xff7f98 : 0xfff0e4, 0.027, x, y, z, 1, 0); } });
  // the shadow lies the way the light falls, only it is not his
  t.tint(1, () => lay(t, CAT, (x, y) => V(0.36 + x * 0.95 + y * 0.62, 0.05 + y * 0.05, -0.12 - y * 1.05), 0x3548c0));
}

/** R: the great shell, the largest body on the board, with a dark mouth towards the stop. */
function shell(b: Bag) {
  const t = b.t.place('R', 0.92), N = 60, M = 16, turns = 2.9, q = C(0), cream = C(0xffecd0), coralC = C(0xf8604c), rose = C(0xff9a92), aqua = C(0x2fb2c4);
  // it winds round a leaning axis; the last turn opens to the lower left, towards him
  const axis = V(0.62, 0.66, -0.22).normalize(), e1 = V(0, 0, 1).cross(axis).normalize(), e2 = axis.clone().cross(e1), end = 3.55, c0 = V(0.02, 0.46, -0.02), tube = (u: number) => { const a = end - (1 - u) * turns * 6.283, g = Math.pow(0.20, (1 - u) * 1.12); return { a, g, p: c0.clone().addScaledVector(e1, Math.cos(a) * 0.35 * g).addScaledVector(e2, Math.sin(a) * 0.35 * g).addScaledVector(axis, (1 - g) * 1.2), r: 0.40 * g }; };
  const ringAt = (i: number, j: number) => { const { a, g, p, r } = tube(i / N), out = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)), b0 = (j / M) * 6.283, rib = 1 + 0.045 * Math.cos(i * 1.05) + 0.07 * Math.max(0, Math.cos(b0 - 0.9)) * (i % 5 === 0 ? 1.6 : 0); return p.clone().addScaledVector(out, Math.cos(b0) * r * rib).addScaledVector(axis, Math.sin(b0) * r * rib * (0.95 + 0.1 * g)); };
  t.tint(0.9, () => { for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { t.heart = tube((i + 0.5) / N).p; const k = (j / M) * 6.283, band = Math.cos(k * 3 + 0.6); q.copy(cream).lerp(coralC, smoothstep(band, 0.25, 0.65) * 0.95).lerp(rose, 0.3 * (0.5 + 0.5 * Math.sin(i * 0.5))); if (i % 6 === 0) q.lerp(aqua, 0.8); quad(t, ringAt(i, j), ringAt(i + 1, j), ringAt(i + 1, j + 1), ringAt(i, j + 1), q.clone()); } t.heart = null; });
  // lip and mouth
  { const m = tube(1), dir = tube(1).p.clone().sub(tube(0.985).p).normalize(), mid = m.p.clone(), P = (j: number, k: number, o: number) => mid.clone().add(ringAt(N, j).sub(mid).multiplyScalar(k)).addScaledVector(dir, o); t.tint(1, () => { for (let j = 0; j < M; j++) { quad(t, P(j, 1, 0), P(j, 1.16, 0.07), P(j + 1, 1.16, 0.07), P(j + 1, 1, 0), 0xffa89c); quad(t, P(j, 1.16, 0.07), P(j, 0.94, 0.05), P(j + 1, 0.94, 0.05), P(j + 1, 1.16, 0.07), 0xffd0c0); quad(t, P(j, 0.94, 0.05), P(j, 0.62, 0.0), P(j + 1, 0.62, 0.0), P(j + 1, 0.94, 0.05), 0x7a3a9a); quad(t, P(j, 0.62, 0.0), P(j, 0.0, -0.04), P(j + 1, 0.0, -0.04), P(j + 1, 0.62, 0.0), 0x141452); } t.lit(1.3, () => { for (const [x, y] of [[0.2, 0.2], [-0.25, 0.1], [0.05, -0.28], [-0.1, 0.4]]) { const p = mid.clone().addScaledVector(dir, 0.04).add(V(x * 0.4, y * 0.4, 0)); t.add(new THREE.OctahedronGeometry(0.02), 0x8ff4ff, mat(p.x, p.y, p.z)); } }); }); MOUTH.copy(t.world(mid.x, mid.y, mid.z)); }
  // corals at its foot
  const R = rng(3); for (const [x, z, h, c] of [[0.62, 0.30, 0.42, 0xff6f66], [0.78, 0.10, 0.34, 0xffb07a], [-0.10, 0.52, 0.22, 0xff94c0], [0.40, 0.50, 0.26, 0x43c0c4], [-0.62, 0.02, 0.36, 0xffa27a], [-0.74, -0.18, 0.44, 0xff6f66]]) coral(t, x, 0, z, h, c, R, 0.92); t.tint(0.7, () => { for (let k = 0; k < 9; k++) ball(t, [0xffffff, 0xffc8b4, 0x9ae0e4][k % 3], 0.03 + 0.03 * h1(k), -0.5 + k * 0.15, 0.015, 0.50 + 0.10 * Math.sin(k * 2), 0.6, 0); });
  b.L.halo(MOUTH.clone().add(V(-0.1, 0.05, 0.2)), 1.0, 0x5ff0ff, 0.5, lit('R')); b.L.halo(t.world(0.1, 0.9, 0.4), 1.3, 0xff90b0, 0.25, lit('R'));
}
/** The middle of the shell's dark mouth, on the board. */
export const MOUTH = V(0, 0, 0);

/** H: a flat dial with a thin blade. The round hole of stars that rocks on it is a part of its own. */
export const DIAL = { r: 0.72, y: 0.10, k: 0.62, wheel: 0.47 };
function dial(b: Bag) {
  const t = b.t.place('H'), at = (a: number, r: number, y = DIAL.y + 0.012) => V(Math.cos(a) * r, y, Math.sin(a) * r * DIAL.k); t.tint(0.25, () => { t.add(new THREE.CylinderGeometry(DIAL.r, DIAL.r + 0.05, 0.06, 44), 0xffffff, mat(0, 0.03, 0, 0, 0, 0, 1, 1, DIAL.k)); t.add(new THREE.CylinderGeometry(DIAL.r - 0.05, DIAL.r - 0.02, 0.05, 44), 0xa4ead0, mat(0, 0.075, 0, 0, 0, 0, 1, 1, DIAL.k)); });
  t.tint(1, () => { for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283, big = k % 2 === 0, d = 0.011 * (big ? 1.5 : 1), s = V(-Math.sin(a), 0, Math.cos(a) * DIAL.k).normalize().multiplyScalar(d), p = at(a, DIAL.r - 0.09), o = at(a, DIAL.r - (big ? 0.22 : 0.16)); quad(t, p.clone().add(s), p.clone().sub(s), o.clone().sub(s), o.clone().add(s), big ? 0x1f9a80 : 0x5ac0a8); if (big) t.lit(0.8, () => { const z = at(a, DIAL.r - 0.27); ball(t, k % 6 ? 0x7fdcc4 : 0xffc04e, 0.022, z.x, z.y + 0.005, z.z, 0.6, 0); }); } });
  t.tint(1, () => t.lit(-1, () => { const d = 0.014; cut(t, [[-0.02, 0], [0.46, 0], [0.0, 0.62]], d * 2, 0xffc452, mat(-0.12, DIAL.y, -0.12, 0.9)); })); b.L.halo(t.world(0.05, 0.5, 0.3), 1.15, 0x7ff0d0, 0.45, lit('H'));
}
export function nightWheel(t: Kit) { // a round hole, seen from in front: its middle is at 0
  t.free().loose(); t.glowSlot = SLOT.one; const r = DIAL.wheel; t.tint(1, () => { const deep: ColFn = (x, y, _z, o) => { const k = Math.hypot(x, y) / r; o.set(0x12707e).lerp(C(0x14329a), smoothstep(k, 0.95, 0.15)).lerp(C(0x3fd0b0), smoothstep(Math.sin(x * 9 + y * 5), 0.4, 1) * 0.55); }; t.add(new THREE.CircleGeometry(r, 40, 0, 6.2832), deep, mat(0, 0, 0.035)); t.add(new THREE.CylinderGeometry(r, r, 0.07, 40, 1, true), 0x123c60, mat(0, 0, 0, 0, Math.PI / 2)); t.add(new THREE.CircleGeometry(r, 40), 0x123c60, mat(0, 0, -0.035, Math.PI)); t.lit(-1, () => t.add(torus(r + 0.008, 0.024, 6, 44), 0xe8f0ff, mat(0, 0, 0.02))); t.glow = 0;
    for (const [x, y, s] of [[0.1, 0.2, 1.5], [-0.18, 0.1, 1.1], [0.22, -0.05, 1], [-0.05, -0.2, 1.3], [-0.24, -0.12, 0.8], [0.02, 0.02, 0.8], [0.15, -0.24, 0.8], [-0.1, 0.28, 0.9], [0.27, 0.13, 0.7]]) t.lit(1.5, () => { for (const a of [0, Math.PI / 2]) t.add(new THREE.OctahedronGeometry(0.018 * s), 0xeafff6, mat(x, y, 0.042, 0, 0, a, 2.1, 0.5, 0.3)); }); });
}

/** 3: the stones. Each has a place in the heap, and one in the snail that they remember in the end. */
export const STONES = 40;
export function stoneAt(i: number, k: number, time: number, p: THREE.Vector3): number { // k: 0 heap, 1 snail; returns its size
  const s = 0.6 + 0.4 * h1(i * 3.3), lay = i < 17 ? 0 : i < 29 ? 1 : i < 36 ? 2 : 3, n = [17, 12, 7, 4][lay], o = [0, 17, 29, 36][lay], a = ((i - o + 0.5 * (lay % 2)) / n) * 6.283, ro = [0.50, 0.34, 0.20, 0.08][lay] * (0.72 + 0.4 * h1(i * 7.7)), x0 = Math.cos(a) * ro, z0 = Math.sin(a) * ro * 0.72, y0 = [0.075, 0.23, 0.38, 0.51][lay]; let x1: number, y1: number;
  if (i < 27) { const u = i / 26, b = -0.9 + (1 - Math.pow(1 - u, 1.35)) * 10.2, r = 0.50 * Math.pow(1 - u, 0.95) + 0.02; x1 = 0.14 + Math.cos(b) * r; y1 = 0.96 + Math.sin(b) * r; } else if (i < 37) { const u = (i - 27) / 9; x1 = lerp(0.58, -0.62, u); y1 = 0.36 + 0.05 * Math.sin(u * 7) + 0.18 * smoothstep(u, 0.78, 1); } else { x1 = [-0.70, -0.60, -0.78][i - 37]; y1 = [0.86, 0.90, 0.70][i - 37]; }
  const e = clamp(k * 1.5 - 0.5 * h1(i * 1.9), 0, 1), q = e * e * (3 - 2 * e); p.set(lerp(x0, x1, q), lerp(y0, y1 + 0.02 * Math.sin(time * 1.1 + i), q) + 0.35 * Math.sin(q * Math.PI), lerp(z0, 0.05, q)); return lerp(0.125 * s, i >= 37 ? 0.04 : (i < 27 ? lerp(0.074, 0.042, i / 26) : 0.052), q);
}

/** The three houses: small, round-shouldered, folded from one sheet each. */
function hut(t: Kit, w: number, h: number, d: number, wall: number, roof: number, door: number, y0 = 0) {
  t.tint(0.35, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h * 0.62); s.quadraticCurveTo(w / 2, h, 0, h); s.quadraticCurveTo(-w / 2, h, -w / 2, h * 0.62); s.closePath(); cut(t, s, d, wall, mat(0, y0, 0), 10); });
  t.tint(0.92, () => { t.heart = V(0, y0 + h * 0.4, 0); const N = 12, P = (i: number, z: number, k: number) => { const u = i / N, a = Math.PI * u, x = -Math.cos(a) * w * 0.56 * k, y = u < 0.12 || u > 0.88 ? h * 0.58 : h * (0.56 + 0.52 * Math.pow(Math.sin(a), 0.7)); return V(x, y0 + y * (0.98 + 0.02 * k), z); }; for (let i = 0; i < N; i++) { const c = i % 2 ? roof : C(roof).lerp(C(0xffffff), 0.18); quad(t, P(i, d / 2 + 0.05, 1), P(i + 1, d / 2 + 0.05, 1), P(i + 1, -d / 2 - 0.05, 1), P(i, -d / 2 - 0.05, 1), c); quad(t, P(i, d / 2 + 0.05, 1), P(i, d / 2 + 0.05, 0.88), P(i + 1, d / 2 + 0.05, 0.88), P(i + 1, d / 2 + 0.05, 1), C(roof).multiplyScalar(0.7)); } t.heart = null; });
  t.tint(0.95, () => { cut(t, [[-0.075, 0], [0.075, 0], [0.075, 0.17], [0.04, 0.23], [0, 0.245], [-0.04, 0.23], [-0.075, 0.17]], 0.02, door, mat(-w * 0.20, y0, d / 2 + 0.01)); });
}
export function buildHouses(b: Bag) {
  const t = b.t;
  { // A: a kettle that has nodded off
    t.place('A', 0.82); hut(t, 0.66, 0.60, 0.48, 0xfff2dc, 0x4a62d0, 0x33206e); t.tint(1, () => { t.lit(1.4, () => t.add(new THREE.CircleGeometry(0.075, 16), WARM, mat(0.15, 0.27, 0.247))); t.add(torus(0.08, 0.014), 0x2c3a9a, mat(0.15, 0.27, 0.25)); box(t, 0x2c3a9a, 0.16, 0.018, 0.02, 0.15, 0.27, 0.255); });
    t.tint(0.95, () => { limb(t, [V(0.30, 0.30, 0), V(0.46, 0.36, 0.02), V(0.52, 0.52, 0.03), V(0.60, 0.60, 0.04)], 0.075, 0.04, 8, 7, 0x4a62d0, 0); limb(t, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.06 + 0.88 * i / 8); return V(Math.cos(a) * 0.24, 0.60 + Math.sin(a) * 0.30, 0); }), 0.026, 0.026, 14, 6, 0xf2ae42, 0); t.lit(-1, () => ball(t, BRASS, 0.05, 0, 0.665, 0)); }); b.L.halo(t.world(0.1, 0.35, 0.4), 0.8, 0xffb860, 0.5, lit('A')); }
  { // B: a waiting room, with its bench outside
    t.place('B', 0.92); hut(t, 0.62, 0.62, 0.44, 0xfff2dc, 0xf07a92, 0x6a2a5a); t.tint(1, () => t.lit(1.4, () => box(t, WARM, 0.15, 0.13, 0.02, 0.13, 0.28, 0.225))); t.tint(0.2, () => { for (const y of [0.13, 0.20, 0.27]) box(t, 0xffffff, 0.62, 0.035, 0.03, 0.66, y + (y > 0.14 ? 0.03 : 0), y > 0.14 ? 0.05 : 0.14); box(t, 0xffffff, 0.62, 0.03, 0.16, 0.66, 0.145, 0.13); for (const x of [0.40, 0.92]) { box(t, 0xffffff, 0.04, 0.32, 0.04, x, 0.16, 0.05); box(t, 0xffffff, 0.04, 0.14, 0.04, x, 0.07, 0.19); } }); t.tint(1, () => { turn(t, 0x4a62d0, [[0.11, 0.0], [0.105, 0.008], [0.06, 0.012], [0.055, 0.08], [0.001, 0.085]], 0.80, 0.16, 0.12, 12); t.lit(-1, () => { rod(t, BRASS, V(-0.30, 0.42, 0.22), V(-0.44, 0.42, 0.24), 0.01, 4); turn(t, BRASS, [[0.001, 0], [0.025, -0.01], [0.035, -0.05], [0.055, -0.075]], -0.43, 0.41, 0.24, 9); }); }); b.L.halo(t.world(0.1, 0.35, 0.4), 0.8, 0xffb860, 0.5, lit('B')); }
  { // C: a box with light in its cracks
    const c = t.place('C', 0.9) as Kit; ((t: Kit) => { t.tint(1, () => { box(t, 0x4a2f9a, 0.60, 0.38, 0.44, 0, 0.19, 0); for (const x of [-0.2, 0, 0.2]) t.lit(1.8, () => box(t, 0xffe08a, 0.022, 0.36, 0.45, x, 0.19, 0)); for (const y of [0.05, 0.33]) t.lit(-1, () => box(t, BRASS, 0.63, 0.04, 0.47, 0, y, 0)); t.add(new THREE.CylinderGeometry(0.25, 0.25, 0.62, 12, 1, false, 0, Math.PI), 0x6a4cd0, mat(0, 0.40, -0.05, 0, 0, Math.PI / 2)); t.lit(1.9, () => box(t, 0xffe08a, 0.60, 0.03, 0.44, 0, 0.395, 0.0)); for (const [x, y, s] of [[-0.12, 0.78, 1], [0.1, 0.92, 0.8], [0.26, 0.74, 0.7]]) t.lit(1.7, () => t.add(new THREE.OctahedronGeometry(0.05 * s), 0xffe9a4, mat(x, y, 0.1))); }); b.L.halo(t.world(0, 0.5, 0.35), 1.0, 0xffd070, 0.6, lit('C')); })(c); }
  t.free();
}

/** The stair from World 1: it comes up through a slit in the south edge, and brings a little of that evening along. */
function stair(b: Bag) {
  const t = b.t; t.free().loose(); const c = FOOT.start[0], y0 = base(8.45), n = 9; t.tint(0.9, () => { for (let k = 0; k < n; k++) { const r = 8.62 + k * 0.105, y = y0 + 0.02 - k * 0.115, w = 0.78 - k * 0.012, q = C(0xfff2d8).lerp(C(0xff8a6a), k / n); box(t, q, w, 0.035, 0.125, X(c), y, Z(r)); box(t, C(0x8a4a9a).lerp(C(0x4a2a7a), k / n), w - 0.05, 0.115, 0.012, X(c), y - 0.06, Z(r) + 0.055); }
    for (const e of [-1, 1]) { rod(t, 0xf2ae42, V(X(c) + e * 0.42, y0 + 0.36, Z(8.6)), V(X(c) + e * 0.37, y0 - 0.62, Z(8.6 + n * 0.105)), 0.014, 5); for (const k of [0, 3, 6]) rod(t, 0xf2ae42, V(X(c) + e * (0.42 - k * 0.006), y0 + 0.02 - k * 0.115, Z(8.62 + k * 0.105)), V(X(c) + e * (0.42 - k * 0.006), y0 + 0.36 - k * 0.112, Z(8.6 + k * 0.105)), 0.012, 4); t.lit(-1, () => ball(t, BRASS, 0.035, X(c) + e * 0.42, y0 + 0.38, Z(8.6))); } });
  // the brass peg with nothing tied to it
  t.at(PEG[0], PEG[1]); t.tint(1, () => t.lit(-1, () => { turn(t, BRASS, [[0.10, 0], [0.10, 0.03], [0.045, 0.05], [0.035, 0.22], [0.065, 0.27], [0.055, 0.31], [0.001, 0.33]], 0, 0, 0, 12); })); t.free();
}
export function buildPlaces(b: Bag) { stalk(b); gate(b); folded(b); flats(b); swan(b); shell(b); dial(b); buildHouses(b); stair(b); b.t.free(); b.low.free(); }
