/** What stands still in The Long Legs of Noon: the scaled foot, the first leg with its bands, the toes that look like viaducts, the quills of the tail and the bank. Every walkable top is laid at the simulation's height. */
import * as THREE from 'three';
import { rng } from '../art';
import { level } from '../level';
import { Hides, KIND, LIGHT, PAPER, TAU, V, clamp, column, dim, feather, lerp, mixed, scute, smooth, tube, ribbon, type Hide, type Pen, type Surf } from './legs-kit';

export interface Kit { /** crisp things near the path */ near: Hides; /** tall things that fade upward into the glare */ tall: Hides; /** ribbons and toes behind, lost in the glare sooner */ back: Hides; /** the rest of his tail */ fan: Hides; /** one great barred quill between the walk and the clouds */ mid: Hides }
const { cream, warm, blue, slate, rose, lilac, straw } = PAPER, { cyan, violet, pink, sky, pearl, honey } = LIGHT;
const ST = V(0, 0, 0), SM = new THREE.Matrix4(), SQ = new THREE.Quaternion(), SE = new THREE.Euler();
export const place = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => SM.compose(ST.set(x, y, z), SQ.setFromEuler(SE.set(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
/** The colour of one scale: pale, some bluer, a few warm. */
const hide = (R: () => number, lum = 0.35): Pen => { const k = R(), a = R(); return { color: k > 0.86 ? mixed(cream, warm, 0.6) : mixed(cream, blue, 0.10 + 0.55 * a * a), lum: dim(mixed(mixed(cyan, violet, R()), pink, a > 0.86 ? 0.8 : 0), lum * (0.4 + 0.6 * R())), seed: R(), ink: k < 0.10 ? 0.16 : 0 }; };

// ---------------------------------------------------------------- edges and floors
/** The rounded lip along a walkable edge: a cobalt line by day, a line of light by night. Its crown is the walkable height. */
export function nosing(h: Hide, x0: number, x1: number, top: number, z: number, deep = 0.26, lum = 0.55) {
  const Z = [-0.30, -0.02, 0.10, 0.15, 0.13, 0.0], Y = [0, 0, -0.03, -0.11, -0.2, -deep], n = Math.max(2, Math.ceil((x1 - x0) / 1.2));
  h.patch(n, 5, (u, v, p) => { const j = Math.round(v * 5); p.set(lerp(x0, x1, u), top + Y[j], z + Z[j]); }, { kind: KIND.horn, color: slate, lum: dim(mixed(pearl, cyan, 0.35), lum), seed: 0.3 }, { flip: true, mark: (u, v) => [v, lerp(x0, x1, u) * 0.4], tint: (_u, v, _p, q) => { q.ink = 0.35 + 0.65 * smooth(v, 0.15, 0.5); q.lum.multiplyScalar(0.6 + 1.6 * smooth(v, 0.1, 0.5)); } });
}
/** Scales laid flat and pointing left, their lips exactly at the walkable height, over a dark bed. `rise` lifts the floor behind the path. */
function paving(on: Hide, x0: number, x1: number, top: number, zf: number, zb: number, R: () => number, o: { w?: number; l?: number; rise?: (z: number, x: number) => number; thick?: (z: number) => number; lum?: number; pen?: (R: () => number) => Pen } = {}) {
  const h = on.lay, w = o.w ?? 1.35, l = o.l ?? 1.75, rise = o.rise ?? (() => 0), rows = Math.max(1, Math.round((zf - zb) / w)), dz = (zf - zb) / rows;
  h.patch(Math.ceil((x1 - x0) / 2), rows * 2, (u, v, p) => { const z = lerp(zf, zb, v), x = lerp(x0, x1, u); p.set(x, top - 0.05 + rise(z, x), z); }, { kind: KIND.skin, color: blue, ink: 0.55 });
  for (let r = 0; r < rows; r++) {
    const z = zf - (r + 0.5) * dz, th = o.thick ? o.thick(z) : 0.035, s: Surf = (a, b, p, n) => { p.set(b, top - th + rise(z + a, b), z + a); n.set(0, 1, 0); };
    for (let x = x1 + (r % 2 ? l * 0.5 : 0); x > x0 + 0.1; x -= l) { const b = Math.min(x, x1), len = Math.min(b - x0, (l * 1.16) - (x - b)); if (len < 0.25) continue; scute(h, s, 0, b, dz * 0.97, len / 1.14, th, o.pen ? o.pen(R) : hide(R, o.lum ?? 0.22), 6, 0.14); }
  }
}
/** Scales hanging in rows down a face. */
function curtain(h: Hide, s: Surf, a0: number, a1: number, b0: number, b1: number, w: number, step: number, thick: number, R: () => number, lum = 0.35, nu = 6) {
  let r = 0; for (let b = b0; b > b1; b -= step, r++) { const n = Math.max(1, Math.round((a1 - a0) / w)), d = (a1 - a0) / n; for (let i = 0; i <= n; i++) { const odd = r % 2 ? 0.5 : 0; if (!odd && i === n) continue; let l = a0 + (i - odd) * d, q = l + d; l = Math.max(l, a0); q = Math.min(q, a1); if (q - l < 0.2) continue; scute(h, s, (l + q) / 2, b, (q - l) * 1.04, step * 1.42, thick * (0.85 + 0.3 * R()), hide(R, lum), nu); } }
}
/** A flat plate with rounded corners and a thick rim; at z = 0 it is exactly as wide as the simulation's step. */
function plate(h: Hide, x0: number, x1: number, zb: number, zf: number, top: number, drop: number, pen: Pen, n = 40) {
  const cx = (x0 + x1) / 2, cz = (zb + zf) / 2, hx = (x1 - x0) / 2, hz = (zf - zb) / 2, K = [0, 0.55, 0.90, 0.985, 1, 1], Y = [0, 0, 0, -0.012, -0.05, -1], M = [0, 0.4, 0.86, 0.95, 1, 1];
  const se = (c: number) => Math.sign(c) * Math.pow(Math.abs(c), 0.5);
  h.patch(n, 5, (u, v, p) => { const j = Math.round(v * 5), t = u * TAU; p.set(cx + se(Math.cos(t)) * hx * K[j], top + (j === 5 ? -drop : Y[j]), cz + se(Math.sin(t)) * hz * K[j]); }, { kind: KIND.scute, ...pen }, { mark: (_u, v) => [0, M[Math.round(v * 5)]], tint: (_u, v, _p, q) => { if (v > 0.7) q.ink = Math.max(q.ink, 0.35); } });
}

// ---------------------------------------------------------------- growing things: everything here is some kind of feather
const down = (h: Hide, x: number, y: number, z: number, s: number, R: () => number, col = mixed(cyan, violet, R()), n = 9) => {
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(), lean = 0.25 + R() * 0.75, l = s * (0.6 + R() * 0.6); feather(h, V(x + Math.cos(a) * s * 0.08, y - 0.03, z + Math.sin(a) * s * 0.08), V(Math.cos(a) * lean, 1, Math.sin(a) * lean), V(-Math.cos(a), lean, -Math.sin(a)), l, l * 0.24, { droop: 0.16, cup: 0.3, seg: 4, across: 2, color: mixed(cream, blue, R() * 0.7), lum: dim(col, 0.75), sway: 0.07 * s, seed: R() }); }
};
/** One great plume standing by itself, as high as a tree, its tip nodding over. */
export function plume(h: Hide, x: number, y: number, z: number, tall: number, R: () => number, hue = R(), nod = R() < 0.5 ? -1 : 1) {
  const glow = hue < 0.4 ? cyan : hue < 0.75 ? violet : pink, bow = tall * (0.16 + 0.10 * R()) * nod, stem = [V(x, y - 0.4, z), V(x - bow * 0.22, y + tall * 0.38, z), V(x - bow * 0.05, y + tall * 0.74, z + 0.1), V(x + bow * 0.62, y + tall * 0.96, z + 0.3), V(x + bow * 1.35, y + tall * 0.90, z + 0.55)], cv = new THREE.CatmullRomCurve3(stem), sway = 0.035 * tall, n = Math.round(9 + tall * 3.2);
  tube(h, stem, v => (0.05 + tall * 0.014) * (1.1 - 0.95 * v) + 0.012, { kind: KIND.horn, color: mixed(warm, cream, 0.5), lum: dim(mixed(glow, pearl, 0.4), 0.5), seed: R() }, 22, 6, v => sway * v * v);
  // Barbs in long locks, shortest at the foot and the tip, all sweeping upward and then falling open.
  for (let i = 0; i < n; i++) { const v = 0.20 + 0.79 * (i / (n - 1)), p = cv.getPointAt(v), t = cv.getTangentAt(v), l = tall * 0.30 * Math.pow(Math.sin(Math.PI * (0.10 + 0.80 * (v - 0.2) / 0.8)), 0.7) * (0.9 + R() * 0.2), bar = Math.floor(i / 3) % 2 === 0;
    for (const e of [-1, 1]) feather(h, p, V(t.x * 0.75 - t.y * e, t.y * 0.75 + t.x * e, 0.22), V(0, 0.15, 1), l, l * 0.34, { droop: 0.34, cup: 0.35, bend: 0.10 * e, seg: 5, across: 2, color: bar ? mixed(blue, lilac, hue) : mixed(cream, blue, 0.12), ink: bar ? 0.72 : 0.04, lum: bar ? glow : mixed(glow, pearl, 0.45), sway: sway * v * v, seed: R() }); }
}
/** Tiers of open cups on one stalk, smaller and smaller, like a stack of shuttlecocks. */
export function tiers(h: Hide, x: number, y: number, z: number, tall: number, R: () => number, hue = R()) {
  const glow = hue < 0.4 ? cyan : hue < 0.75 ? pink : violet, lean = (R() - 0.5) * 0.12 * tall, n = 3 + Math.round(tall * 0.35), sw = 0.03 * tall; tube(h, [V(x, y - 0.4, z), V(x + lean * 0.3, y + tall * 0.5, z), V(x + lean, y + tall, z)], v => 0.05 + tall * 0.016 * (1 - 0.7 * v), { kind: KIND.horn, color: mixed(cream, lilac, 0.4), lum: dim(glow, 0.4), seed: R() }, 12, 7, v => sw * v * v);
  for (let q = 0; q < n; q++) { const v = 0.24 + 0.74 * (q / (n - 1)), s = tall * 0.27 * (1.12 - 0.72 * (q / (n - 1))), c = V(x + lean * v * v, y + tall * v, z), m = 11 - q; h.solid(new THREE.SphereGeometry(s * 0.17, 8, 6).translate(c.x, c.y, c.z), { color: slate, ink: 0.5, lum: glow, sway: sw * v * v });
    for (let i = 0; i < m; i++) { const a = ((i + (q % 2) * 0.5) / m) * TAU, up = 0.62; feather(h, c, V(Math.cos(a), up, Math.sin(a)), V(-Math.cos(a) * up, 1, -Math.sin(a) * up), s * (0.95 + R() * 0.12), s * 0.42, { droop: 0.18, cup: -0.35, seg: 5, across: 2, color: mixed(cream, blue, 0.10 + 0.3 * R()), tip: mixed(blue, rose, hue), lum: glow, sway: sw * v * v, seed: R(), shape: k => (0.3 + 0.7 * k) * (k > 0.95 ? 0.8 : 1) }); } }
}
/** New quills still in their sheaths, standing like reeds; a wisp of feather shows at each tip. */
export function reeds(h: Hide, x: number, y: number, z: number, n: number, tall: number, R: () => number, wide = 1) {
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * wide, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d * 0.6, t = tall * (0.45 + R() * 0.6), r = 0.07 + t * 0.028, lean = (px - x) * 0.18 + (R() - 0.5) * 0.12, k = R(), glow = k < 0.45 ? pink : k < 0.8 ? violet : cyan;
    tube(h, [V(px, y - 0.3, pz), V(px + lean * t * 0.35, y + t * 0.5, pz), V(px + lean * t, y + t, pz)], v => r * (0.72 + 0.5 * Math.sin(Math.min(1, v * 1.15) * 2.4)) * (v > 0.985 ? 0.12 : 1) * (1 - 0.62 * smooth(v, 0.72, 1)), { kind: KIND.horn, color: mixed(cream, blue, 0.35 + 0.3 * R()), seed: R() }, 11, 7, v => 0.03 * v * v * t, (v, q) => { q.lum.copy(glow).multiplyScalar(0.12 + 0.95 * smooth(v, 0.35, 0.95)); q.ink = 0.55 * smooth(0.26, 0.02, v) + (Math.abs(v - 0.70) < 0.05 ? 0.55 : 0); });
    for (let j = 0; j < 3; j++) { const b = R() * TAU; feather(h, V(px + lean * t, y + t * 0.96, pz), V(Math.cos(b) * 0.45, 1, Math.sin(b) * 0.4), V(Math.sin(b), 0.2, Math.cos(b)), t * 0.24, t * 0.085, { droop: 0.2, seg: 3, across: 2, color: mixed(cream, rose, 0.4), lum: glow, sway: 0.04 * t }); }
  }
}
/** A ball of down on a thread of a stalk. */
export function puffball(h: Hide, x: number, y: number, z: number, tall: number, r: number, R: () => number, glow = cyan) {
  const top = V(x + (R() - 0.5) * tall * 0.3, y + tall, z), bob = 0.05 * tall * 0.5; tube(h, [V(x, y - 0.2, z), V(x + (top.x - x) * 0.3, y + tall * 0.55, z), top], () => 0.028 + tall * 0.006, { kind: KIND.horn, color: slate, ink: 0.35, lum: dim(glow, 0.3) }, 8, 5, v => bob * v * v);
  const n = 46; for (let i = 0; i < n; i++) { const yy = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, s = Math.sqrt(1 - yy * yy), d = V(Math.cos(a) * s, yy, Math.sin(a) * s); feather(h, top.clone().addScaledVector(d, r * 0.16), d, V(-d.y, d.x, 0.3), r * (0.8 + R() * 0.3), r * 0.42, { seg: 3, across: 2, cup: 0.35, color: mixed(cream, blue, R() * 0.5), lum: dim(mixed(glow, pearl, 0.35), 0.8), sway: bob, seed: R(), shape: v => 0.12 + 0.88 * v * v * (v > 0.99 ? 0.75 : 1) }); }
}
/** A moulted feather as long as a boat, lying where it fell. */
export function moult(h: Hide, x: number, y: number, z: number, len: number, yaw: number, R: () => number, o: { tilt?: number; roll?: number; keel?: number; glow?: THREE.Color; tip?: THREE.Color } = {}) {
  const tilt = o.tilt ?? 0.12, d = V(Math.cos(yaw) * Math.cos(tilt), Math.sin(tilt), Math.sin(yaw) * Math.cos(tilt)), side = V(-Math.sin(yaw), 0, Math.cos(yaw)), n = V(0, 1, 0).applyAxisAngle(d, o.roll ?? 0.5).addScaledVector(side, 0.0), glow = o.glow ?? cyan, at = V(x, y, z);
  feather(h, at, d, n, len, len * 0.27, { keel: o.keel ?? 0.20, cup: -0.55, seg: 20, across: 8, color: cream, tip: o.tip ?? mixed(blue, lilac, 0.5), lum: dim(glow, 0.9), seed: R(), bend: (R() - 0.5) * 0.12, sway: 0.03 });
  const root = at.clone().addScaledVector(n, len * 0.20 * 0.61); tube(h, [root.clone().addScaledVector(d, len * 0.06).addScaledVector(n, -0.1), root.clone().addScaledVector(d, -len * 0.10).addScaledVector(n, 0.25), root.clone().addScaledVector(d, -len * 0.24).addScaledVector(n, len * 0.10)], v => len * 0.016 * (1.15 - 0.55 * v), { kind: KIND.horn, color: warm, lum: dim(pearl, 0.3) }, 8, 7);
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; feather(h, root.clone().addScaledVector(d, len * (0.02 + 0.016 * i)), d.clone().multiplyScalar(0.45).addScaledVector(side, s).add(V(0, 0.35, 0)), n, len * (0.10 + R() * 0.04), len * 0.035, { droop: 0.3, seg: 4, across: 2, color: cream, lum: dim(pearl, 0.6), sway: 0.05 }); }
}

// ---------------------------------------------------------------- the foot
function foot(k: Kit) {
  const R = rng(71), rise0 = (z: number, x: number) => -0.75 * smooth(-z, 3.2, 8.5) + 0.35 * smooth(-z, 1.5, 3) * (0.5 + 0.5 * Math.sin(x * 0.5 + z)), rise1 = (z: number) => 1.25 * smooth(-z, 1.6, 4.6) - 2.4 * smooth(-z, 5.5, 9);
  // Lower toe: a paved shore, then the foot itself, one storey higher.
  for (let x = -12.5; x < 21; x += 8.375) { const h = k.near.at(x + 4); paving(h, x, x + 8.375, 0, 1.5, -8.4, R, { w: 1.5, l: 2.1, rise: rise0, thick: z => (z < -1.7 ? 0.10 : 0.035) }); nosing(h, x, x + 8.375, 0, 1.5); }
  for (let x = 21; x < 58; x += 7.48) { const h = k.near.at(x + 4); paving(h, x, x + 7.48, 6, 1.5, -8.6, R, { rise: rise1, thick: z => (z < -1.6 ? 0.15 : 0.035), lum: 0.3 }); nosing(h, x, x + 7.48, 6, 1.5); }
  const face = (top: number): Surf => (a, b, p, n) => { const d = top - b, z = 1.38 + 0.75 * Math.sin(clamp(d / 5, 0, 1) * 1.7); p.set(a, b, z); n.set(0, 0.12, 1).normalize(); };
  for (let x = -12.5; x < 21; x += 8.375) curtain(k.near.at(x + 4), face(0), x, x + 8.375, -0.2, -5.2, 1.9, 1.15, 0.24, R);
  for (let x = 21; x < 58; x += 7.48) curtain(k.near.at(x + 4), face(6), x, x + 7.48, 5.8, x > 34 ? 1 : -5, 1.65, 1.1, 0.24, R);
  // The step up to the foot is the blunt end of a toe.
  curtain(k.near.at(21), (a, b, p, n) => { p.set(21.02 + 0.10 * Math.cos(a), b, a); n.set(-1, 0.05, 0).normalize(); }, -7.5, 1.45, 5.9, -0.6, 1.5, 1.15, 0.12, R);
  nosingAcross(k.near.at(21), 21, 6, -4.8, 1.5);
  // Cores, so no light leaks between the scales.
  const core = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => { for (let x = x0; x < x1 - 0.01; x += 12) { const w = Math.min(12, x1 - x); k.near.at(x + 1).solid(new THREE.BoxGeometry(w, y1 - y0, z1 - z0).translate(x + w / 2, (y0 + y1) / 2, (z0 + z1) / 2), { color: slate, ink: 0.8 }); } };
  core(-12.5, 21, -8, -0.4, -8, 1.3); core(21.15, 58.4, -9, 5.6, -8, 1.3);
  // Nested scales, a ridge low enough to walk over.
  const ridge = level.solids.filter(o => o.kind === 'ground' && o.y + o.h > 6 && o.y + o.h < 6.9); ridge.forEach((o, i) => { const c = hide(R, 0.5); c.ink = 0; plate(k.near.at(30), o.x, o.x + o.w, -2.6 + i * 0.22, 1.42 - i * 0.14, o.y + o.h, 0.22, c); });
  // Its claw, bowed over the lower path like a gate.
  const h = k.near.at(16); tube(h, [V(23.4, 4.0, -4.6), V(21.0, 6.6, -4.5), V(17.2, 7.7, -4.2), V(13.6, 6.2, -3.8), V(11.4, 2.9, -3.5), V(10.7, -0.4, -3.3)], v => 1.55 * Math.pow(1 - v * 0.985, 0.62) + 0.03, { kind: KIND.horn, color: mixed(warm, cream, 0.4), lum: dim(violet, 0.7) }, 34, 16, undefined, (v, q) => { q.color.lerp(slate, 0.55 * smooth(v, 0.55, 1)); q.ink = 0.30 * smooth(v, 0.6, 1); q.lum.lerp(cyan, v); });
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.9; feather(h, V(21.9 - 0.4 * Math.cos(a), 6.0 + 1.45 * Math.cos(a), -4.5 + 1.5 * Math.sin(a)), V(-1, 0.28 + 0.4 * Math.cos(a), Math.sin(a) * 0.5), V(0.2, Math.cos(a), Math.sin(a)), 1.9, 0.9, { cup: 0.4, droop: 0.12, color: mixed(cream, blue, 0.3), lum: dim(violet, 0.6), seed: R(), seg: 5 }); }
  // Far left: the stump of a great quill, driven in like a pillar.
  const s = k.near.at(-13), qx = -13.25; mast(s, qx, 0.75, -9, 8, R, [[7.4, rose, pink], [3.2, lilac, violet]]); for (let i = 0; i < 20; i++) { const y = 0.8 + i * 0.36; feather(s, V(qx - 0.3, y, -0.6), V(-0.8, 0.62, -0.5), V(0.4, -0.2, 1), 3.6 - i * 0.07, 0.75, { droop: 0.16, seg: 6, across: 2, color: mixed(cream, blue, R() * 0.6), lum: dim(cyan, 0.7), seed: R(), sway: 0.05 }); }
}
/** A slim scaled pole with a flat head: the two walls of the level that stand alone. Its sides and top are the simulation's. */
function mast(h: Hide, cx: number, half: number, y0: number, top: number, R: () => number, bands: [number, THREE.Color, THREE.Color][]) {
  const r = half - 0.17, s = column(cx, 0, () => r), turn = Math.PI * r;
  h.patch(14, 2, (u, v, p) => { s((u * 2 - 1) * turn, lerp(y0, top - 0.2, v), p, ST); p.addScaledVector(ST, -0.02); }, { color: slate, ink: 0.7 });
  curtain(h, s, -turn, turn, top - 0.35, y0, 1.25, 1.02, 0.15, R, 0.5, 5);
  for (const [y, tint, glow] of bands) { ring(h, s, y, 0.62, 0.13, turn, mixed(cream, tint, 0.45), glow); for (const e of [-0.5, 0.35]) { const l = 1.2 + R() * 1.4; ribbon(h, [V(cx + e * r, y - 0.5, r + 0.16), V(cx + e * r + 0.06, y - 0.5 - l * 0.5, r + 0.24), V(cx + e * r - 0.05, y - 0.5 - l, r + 0.2)], () => V(1, 0, 0), () => 0.26, { color: tint, lum: glow }, 8, v => 0.07 * v * v); } }
  plate(h, cx - half, cx + half, -half - 0.03, half + 0.03, top, 0.30, { color: cream, lum: dim(pearl, 0.8) }, 28);
}
function nosingAcross(h: Hide, x: number, top: number, z0: number, z1: number) { h.patch(6, 4, (u, v, p) => { const j = Math.round(v * 4); p.set(x + [0.3, 0.02, -0.02, 0.0, 0.12][j], top + [0, 0, -0.05, -0.16, -0.26][j], lerp(z0, z1, u)); }, { kind: KIND.horn, color: slate, lum: dim(pearl, 0.8), ink: 0.7 }, { flip: true }); }

// ---------------------------------------------------------------- the first leg
export const LEG = { x: 48.2, z: -11.2 };
export const girth = (y: number) => 7.35 + 1.5 * Math.pow(clamp(1 - (y - 5) / 6, 0, 1), 2) + 0.75 * Math.exp(-(((y - 29) / 3) ** 2)) - 0.02 * Math.max(0, y - 6);
/** Broad plates down the front of a leg and small scales round its sides. */
export function shank(h: Hide, s: Surf, y1: number, y0: number, half: number, front: number, R: () => number, lum = 0.4) {
  let r = 0; for (let y = y1; y > y0; y -= 1.55, r++) { const n = r % 3 === 1 ? 2 : 1; for (let i = 0; i < n; i++) scute(h, s, n === 1 ? 0 : (i - 0.5) * front, y, (front * 2) / n * 0.985, 2.15, 0.36, hide(R, lum), n === 1 ? 16 : 9, 0.22); }
  for (const e of [-1, 1]) curtain(h, (a, b, p, n) => s(a, b, p, n), e < 0 ? -half : front * 0.97, e < 0 ? -front * 0.97 : half, y1, y0, 1.5, 0.98, 0.22, R, lum, 5);
}
/** A carved ring right round a leg. */
export function ring(h: Hide, s: Surf, top: number, tall: number, out: number, half: number, tint = cream, glow = pink) {
  const N = V(0, 0, 0), L = [0, out, out * 1.25, out * 1.25, out, 0], T = [0, 0.02, 0.10, 0.90, 0.98, 1], n = 48;
  h.patch(n, 5, (u, v, p) => { const j = Math.round(v * 5); s(lerp(-half, half, u), top - T[j] * tall, p, N); p.addScaledVector(N, L[j]); }, { kind: KIND.band, color: tint, lum: glow }, { flip: true, mark: (u, v) => [lerp(-half, half, u) / (tall * 1.15), 1 - T[Math.round(v * 5)]] });
}
/** A round window with a thick rim, let into a leg. */
export function porthole(h: Hide, s: Surf, a: number, b: number, r: number, seed: number, glow = honey) {
  const p = V(0, 0, 0), n = V(0, 0, 0); s(a, b, p, n); const m = new THREE.Matrix4().makeBasis(V(n.z, 0, -n.x), V(0, 1, 0), n).setPosition(p.clone().addScaledVector(n, 0.30));
  h.solid(new THREE.TorusGeometry(r, r * 0.24, 9, 22), { kind: KIND.skin, color: cream, lum: dim(glow, 0.35) }, m); h.patch(16, 1, (u, v, q) => { q.set(Math.cos(u * TAU) * r * v, Math.sin(u * TAU) * r * v, 0.02).applyMatrix4(m); }, { kind: KIND.pane, color: slate, lum: glow, seed }, { flip: true, mark: (u, v) => [0, 0.5 + 0.5 * Math.sin(u * TAU) * v] });
  for (const q of [0, Math.PI / 2]) h.solid(new THREE.CylinderGeometry(r * 0.07, r * 0.07, r * 1.9, 5).rotateZ(q).translate(0, 0, 0.05), { color: cream, ink: 0.15 }, m);
  // Eyebrow of stone over it.
  h.patch(12, 3, (u, v, q) => { const t = lerp(-0.25, Math.PI + 0.25, u), R = r * (1.36 + 0.16 * [0, 0.2, 1, 1][Math.round(v * 3)]); q.set(Math.cos(t) * R, Math.sin(t) * R, [0, 0.34, 0.30, -0.2][Math.round(v * 3)] * r * 1.4).applyMatrix4(m); }, { color: mixed(cream, blue, 0.35), lum: dim(violet, 0.3) }, {});
}
/** The end of a band where it comes forward from the leg: a walkable block with a carved face. `free` is the end that hangs over the drop. */
function clasp(h: Hide, x0: number, x1: number, top: number, tall: number, free: -1 | 1, R: () => number) {
  paving(h, x0 + 0.02, x1 - 0.02, top, 1.05, -4.6, R, { w: 1.4, l: 1.4, lum: 0.3 }); nosing(h, x0, x1, top, 1.08, 0.2, 0.9);
  const n = Math.ceil((x1 - x0) / 0.5), side = (x: number, s: number) => { h.patch(5, 4, (u, v, p) => { const z = lerp(1.1, -4.6, u); p.set(x, top - [0, 0.04, 0.5, 0.96, 1][Math.round(v * 4)] * tall, z); }, { kind: KIND.band, color: cream, lum: pink, ink: 0.12 }, { flip: s < 0, mark: (u, v) => [u * 4, 1 - v] }); };
  h.patch(n, 6, (u, v, p) => { const j = Math.round(v * 6); p.set(lerp(x0, x1, u), top - [0.10, 0.18, 0.26, 0.94, 1.02, 1.08, 1.2][j] * (tall / 1.2), [1.10, 1.24, 1.18, 1.18, 1.24, 1.08, 0.2][j]); }, { kind: KIND.band, color: cream, lum: pink }, { flip: true, mark: (u, v) => [lerp(x0, x1, u) / 1.1, [0.98, 0.92, 0.84, 0.16, 0.08, 0.02, 0][Math.round(v * 6)]] });
  side(x0, -1); side(x1, 1); h.patch(1, 1, (u, v, p) => p.set(lerp(x0, x1, u), top - tall, lerp(1.0, -4.6, v)), { color: blue, ink: 0.6 }, { flip: true });
  // Rolled end and the cloth tied under it.
  const e = free < 0 ? x0 + 0.62 : x1 - 0.62; for (const [r, w] of [[0.46, 0.10], [0.24, 0.08]]) h.solid(new THREE.TorusGeometry(r, w, 8, 22).translate(e, top - tall * 0.55, 1.2), { kind: KIND.horn, color: slate, ink: 0.55, lum: dim(pink, 0.9) }); h.solid(new THREE.SphereGeometry(0.13, 10, 8).translate(e, top - tall * 0.55, 1.22), { color: slate, ink: 0.6, lum: pink });
  for (let i = 0; i < 3; i++) { const x = lerp(x0 + 0.8, x1 - 0.8, (i + 0.5) / 3) + (R() - 0.5) * 0.6, l = 1.6 + R() * 2.2; ribbon(h, [V(x, top - tall * 0.9, 0.95), V(x + 0.05, top - tall - l * 0.35, 1.12), V(x - 0.12, top - tall - l * 0.75, 0.95), V(x + 0.08, top - tall - l, 1.05)], () => V(1, 0, 0.12), v => 0.42 * (1 - 0.25 * v), { color: [rose, blue, lilac][i], lum: [pink, cyan, violet][i], seed: R() }, 10, v => 0.10 * v * v); }
}
function firstLeg(k: Kit) {
  const R = rng(19), s = column(LEG.x, LEG.z, girth), half = 11.6;
  for (let y = 5.5, i = 0; y < 53; y += 12, i++) shank(k.tall.at(LEG.x, i), s, Math.min(53, y + 12) + 0.3, y, half, 3.3, R);
  k.tall.at(LEG.x).patch(24, 24, (u, v, p) => { s(lerp(-half * 1.1, half * 1.1, u), lerp(5, 54, v), p, ST); p.addScaledVector(ST, -0.10); }, { color: slate, ink: 0.7 });
  for (const [top, tall, glow] of [[12, 1.2, pink], [18, 1.2, cyan], [24, 1.2, pink], [33, 1.6, violet], [35.2, 0.7, violet], [41, 1.2, pink]] as const) ring(k.tall.at(LEG.x, Math.min(3, Math.floor((top - 5.5) / 12))), s, top, tall, 0.55, 11.4, mixed(cream, top % 4 ? blue : warm, 0.2), glow);
  // Somebody once lived in here: windows, and pegs for climbing round and round.
  for (const [i, [a, b, r]] of ([[-5.2, 9.0, 0.62], [4.6, 9.4, 0.5], [-1.2, 15.0, 0.78], [6.2, 15.3, 0.55], [-6.4, 20.6, 0.55], [2.2, 21.1, 0.7], [-3.4, 27.4, 0.62], [5.6, 28.6, 0.5], [0.4, 37.6, 0.7]] as const).entries()) porthole(k.tall.at(LEG.x), s, a, b, r, i * 0.37, i % 3 === 1 ? pink : honey);
  for (let i = 0; i < 150; i++) { const a = ((i * 0.42 + 4) % 23) - 11.5, y = 6.6 + i * 0.21; if ([12, 18, 24, 33].some(t => y > t - 1.6 && y < t + 0.5)) continue; const p = V(0, 0, 0), n = V(0, 0, 0); s(a, y, p, n); k.tall.at(LEG.x).solid(new THREE.BoxGeometry(0.34, 0.07, 0.62), { color: warm, ink: 0.42, lum: dim(honey, 0.12) }, place(p.x + n.x * 0.55, p.y, p.z + n.z * 0.55, 0, Math.atan2(n.x, n.z))); }
  // Long faded ribbon wound round it, its end let go.
  for (const [y0, turn, col, glow] of [[29.6, 0.36, rose, pink], [16.4, -0.30, lilac, violet]] as const) { const pts: THREE.Vector3[] = [], q = V(0, 0, 0), n = V(0, 0, 0); for (let i = 0; i <= 22; i++) { const a = lerp(-11, 11, i / 22) * Math.sign(turn), y = y0 + (i / 22) * 22 * turn * 0.5 - 2.4 * Math.sin((i / 22) * Math.PI); s(a, y, q, n); pts.push(q.clone().addScaledVector(n, 0.55)); } ribbon(k.tall.at(LEG.x), pts, () => V(0, 1, 0), () => 0.95, { color: col, lum: glow }, 44, v => 0.02 + 0.05 * v); }
  // The wall at the back of the climb: one slim tendon, ringed like the leg itself.
  const w = level.solids.find(o => o.x > 58 && o.w < 2)!, cx = w.x + w.w / 2, top = w.y + w.h, h = k.near.at(cx);
  mast(h, cx, w.w / 2, 3, top, R, [[21.4, lilac, violet], [17.0, rose, pink], [12.6, blue, cyan], [8.4, rose, pink]]);
  for (const [i, o] of level.solids.entries()) if (o.kind === 'ground' && o.h === 1.2 && o.x < 60) clasp(k.near.at(o.x + 2), o.x, o.x + o.w, o.y + o.h, o.h, o.x < 45 ? 1 : -1, rng(i));
}

// ---------------------------------------------------------------- the other toes, striding off over the clouds like aqueducts
function toe(h: Hide, pts: THREE.Vector3[], r: (v: number) => number, R: () => number, w: number, step: number) {
  const cv = new THREE.CatmullRomCurve3(pts), L = cv.getLength(), c = V(0, 0, 0), t = V(0, 0, 0), side = V(0, 0, 0), up = V(0, 0, 0), N = 90, cs: THREE.Vector3[] = [], ts: THREE.Vector3[] = []; for (let i = 0; i <= N; i++) { cs.push(cv.getPointAt(i / N)); ts.push(cv.getTangentAt(i / N)); }
  const s: Surf = (a, b, p, n) => { const v = clamp(b / L, 0, 1), f = v * N, i = Math.min(N - 1, Math.floor(f)); c.lerpVectors(cs[i], cs[i + 1], f - i); t.lerpVectors(ts[i], ts[i + 1], f - i).normalize(); side.crossVectors(t, ST.set(0, 1, 0)).normalize(); up.crossVectors(side, t); const q = r(v), g = a / q; n.copy(up).multiplyScalar(Math.cos(g)).addScaledVector(side, Math.sin(g)); p.copy(c).addScaledVector(n, q); };
  h.patch(18, 70, (u, v, p) => { s((u * 2 - 1) * Math.PI * r(v), v * L, p, ST); p.addScaledVector(ST, -0.08); }, { color: mixed(cream, blue, 0.5), ink: 0.4, lum: dim(violet, 0.15) });
  for (let b = L, i = 0; b > L * 0.06; b -= step, i++) { const q = r(b / L), half = q * 1.55; scute(h, s, 0, b, half * 1.15, step * 1.35, 0.30 + 0.05 * q, hide(R, 0.45), 8, 0.25); for (const e of [-1, 1]) for (let j = 0; j < 2; j++) scute(h, s, e * (half * 0.55 + (j + 0.5 + (i % 2) * 0.25) * w), b, w, step * 1.3, 0.2, hide(R, 0.35), 4); }
  return s;
}
function claw(h: Hide, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, r: number) { tube(h, [a, a.clone().lerp(b, 0.5).add(V(0, r * 0.35, 0)), b, c], v => r * Math.pow(1 - 0.98 * v, 0.6) + 0.03, { kind: KIND.horn, color: warm, lum: dim(violet, 0.6) }, 20, 12, undefined, (v, q) => { q.ink = 0.35 * smooth(v, 0.5, 1); q.lum.lerp(cyan, v); }); }
function toes(k: Kit) {
  const R = rng(5), h = k.back.at(12);
  toe(h, [V(-3, 0.6, -21), V(2.5, 3.6, -21), V(8, 2.4, -20.6), V(14, 6.0, -20.2), V(20.5, 3.4, -19.4), V(27.5, 7.6, -18.4), V(34, 5.6, -17), V(41, 9.6, -15.4), V(47, 11, -14)], v => 1.35 + 1.75 * v + 0.42 * Math.max(0, Math.sin(v * 25 - 1.1)), R, 1.7, 1.5); claw(h, V(-2.5, 0.8, -21), V(-6.6, 2.6, -21), V(-9.4, -2.8, -20.6), 1.5);
  const g = k.back.at(40); toe(g, [V(-34, 0, -50), V(-24, 5.5, -50), V(-12, 1.6, -48), V(1, 9.5, -46), V(15, 4.2, -43), V(28, 12, -38), V(40, 8, -30), V(48, 13, -20)], v => 2.2 + 2.0 * v + 0.6 * Math.max(0, Math.sin(v * 19 - 0.8)), R, 2.6, 2.3); claw(g, V(-33, 0.2, -50), V(-41, 4, -50), V(-46, -4, -49), 2.3);
}

// ---------------------------------------------------------------- the tail walk
/** One quill of his spread tail: a flat-topped shaft to walk on, long barbs trailing behind it and a short fringe in front. */
function quill(h: Hide, x0: number, x1: number, top: number, seed: number) {
  const R = rng(seed * 31 + 7), Z = [-0.95, -0.72, 0, 0.72, 0.95, 1.04, 0.95, 0.55, 0, -0.55, -0.95, -1.04, -0.95], Y = [-0.03, 0, 0, 0, -0.03, -0.24, -0.62, -1.08, -1.2, -1.08, -0.62, -0.24, -0.03], n = Math.ceil((x1 - x0) / 0.5), glow = [cyan, violet, sky, pink][seed % 4], paint: Pen = { kind: KIND.horn, color: mixed(cream, warm, 0.35), lum: dim(mixed(pearl, glow, 0.5), 0.6), seed: R() };
  h.patch(12, n, (u, v, p) => { const j = Math.round(u * 12); p.set(lerp(x0, x1, v), top + Y[j], Z[j]); }, paint, { flip: true, mark: (u, v) => [u * 2 - 1, v * 3], tint: (u, _v, _p, q) => { const j = Math.round(u * 12); if (j === 5) { q.ink = 0.95; q.lum.copy(pearl); } else if (j > 5) q.ink = 0.22; } });
  for (const [x, e] of [[x0, -1], [x1, 1]] as const) h.patch(12, 2, (u, v, p) => { const j = Math.round(u * 12); p.set(x + e * 0.02, top - 0.55 + (Y[j] + 0.55) * v, Z[j] * v); }, { ...paint, ink: 0.4 }, { flip: e > 0 });
  // Bindings near both ends say where the footing stops.
  for (const x of [x0 + 0.35, x0 + 0.62, x1 - 0.35]) h.patch(12, 3, (u, v, p) => { const j = Math.round(u * 12), g = [1.0, 1.05, 1.05, 1.0][Math.round(v * 3)]; p.set(x + (v - 0.5) * 0.2, Math.min(top, top - 0.55 + (Y[j] + 0.55) * g), Z[j] * g); }, { kind: KIND.cloth, color: rose, ink: 0.35, lum: pink }, { flip: true });
  // The vane is banked towards us: behind the shaft it rises like the back of a seat, in front it falls away. Barred in two tones.
  const len = x1 - x0, locks = Math.round(len * 2.2); for (let i = 0; i < locks; i++) {
    const v = (i + 0.5) / locks, x = lerp(x0 + 0.5, x1 - 0.5, v), bar = Math.sin(v * len * 1.35 + seed) > 0.05, l = (4.6 + 2.2 * Math.sin(v * 2.5 + 0.5)) * (0.94 + R() * 0.12), c = bar ? mixed(blue, slate, 0.35) : mixed(cream, blue, 0.10 + R() * 0.15), q = bar ? glow : mixed(glow, pearl, 0.4);
    feather(h, V(x, top - 0.30, -0.9), V(-1.05, 0.34, -1), V(0.05, 0.7, 0.6), l, 1.05, { droop: 0.09 + 0.04 * R(), cup: 0.30, bend: -0.06, seg: 7, across: 2, color: c, ink: bar ? 0.70 : 0, lum: q, seed: R(), sway: 0.10 });
    feather(h, V(x, top - 0.42, 0.90), V(-1.25, -0.72, 0.50), V(0, 0.5, 1), 2.3 + 0.9 * Math.sin(v * 3) + R() * 0.3, 0.98, { droop: 0.16, cup: 0.28, bend: 0.10, seg: 6, across: 2, color: c, ink: bar ? 0.70 : 0, lum: q, seed: R(), sway: 0.06 });
  }
  nosing(h, x0, x1, top, 0.86, 0.22, 1);
  // The tip curls away and down; the root ends in the bare point it was shed by.
  const tip = [V(x0 + 0.3, top - 0.7, -0.5), V(x0 - 1.1, top - 1.1, -1.6), V(x0 - 2.7, top - 2.2, -2.6), V(x0 - 3.7, top - 3.8, -3.1)]; tube(h, tip, v => 0.42 * (1 - 0.9 * v) + 0.02, paint, 12, 8, v => 0.08 * v); const cv = new THREE.CatmullRomCurve3(tip);
  for (let i = 0; i < 13; i++) { const v = (i + 0.4) / 13, p = cv.getPointAt(v), t = cv.getTangentAt(v), bar = Math.floor(i / 3) % 2 > 0; for (const e of [-1, 1]) feather(h, p, V(t.x * 1.3 , t.y * 1.3 - e * 0.75, e * 0.6), V(0.1, 0.5, 1), 3.2 * (1 - 0.5 * v), 1.0, { droop: 0.12, bend: 0.06 * e, seg: 5, across: 2, color: bar ? mixed(blue, slate, 0.35) : mixed(cream, blue, 0.2), ink: bar ? 0.66 : 0, lum: glow, sway: 0.09 + 0.06 * v, seed: R() }); }
  tube(h, [V(x1 - 0.3, top - 0.60, 0), V(x1 + 0.9, top - 0.82, -0.8), V(x1 + 2.2, top - 1.5, -1.9), V(x1 + 3.4, top - 2.6, -2.9)], v => 0.60 * Math.pow(1 - v * 0.96, 0.55), { ...paint, color: warm }, 14, 12, undefined, (v, q) => { q.ink = Math.abs(v - 0.16) < 0.05 ? 0.6 : 0.25 * smooth(v, 0.6, 1); });
  for (let i = 0; i < 12; i++) { const a = R() * TAU; feather(h, V(x1 + 0.1, top - 0.6, -0.4), V(0.5 + R() * 0.6, Math.cos(a) * 0.6 - 0.25, Math.sin(a) * 0.7 - 0.35), V(0, 0.6, 1), 0.9 + R() * 0.8, 0.34, { droop: 0.35, seg: 4, across: 2, color: cream, lum: dim(pearl, 0.8), sway: 0.05, seed: R() }); }
}
/** Far behind the walk, the rest of the fan: vast feathers standing out from the place where he sits. */
function fan(k: Kit) {
  const R = rng(88), hub = V(150, 40, -31);
  for (const [i, [deg, r0, len, wide, z]] of ([[168, 34, 23, 5.2, -13], [180, 32, 25, 6.0, -8], [192, 30, 29, 6.4, -5], [204, 30, 34, 6.6, -9], [156, 34, 26, 5.2, -16], [217, 28, 34, 6.0, -12], [144, 34, 26, 5, -18]] as const).entries()) {
    const a = (deg / 180) * Math.PI, d = V(Math.cos(a), Math.sin(a) * 0.86, 0.02).normalize(), o = hub.clone().addScaledVector(d, r0); o.z = -36 - z * 0.35; const glow = [cyan, violet, sky, pink][i % 4];
    feather(k.fan.at(0), o, d, V(-d.y * 0.25, 0.42, 1), len, wide, { cup: 0.25, droop: 0.10, bend: (R() - 0.5) * 0.10, seg: 26, across: 6, color: mixed(cream, blue, 0.15), tip: mixed(cream, lilac, 0.45), lum: dim(glow, 0.55), seed: R(), sway: 0.35, shape: v => (0.03 + 0.97 * Math.pow(v, 0.85)) * Math.sqrt(Math.max(0.002, 1 - Math.pow(Math.max(0, (v - 0.74) / 0.26), 2.3))) });
  }
}

/** One barred quill of the row behind, twice as long as those he walks on. It stands in shade, blue all over, behind the long crossing, so that the pale footing there stands out against it. */
function barred(k: Kit) {
  const R = rng(57), h = k.mid.at(0), stem = [V(103, 20.5, -24), V(115, 25.2, -23), V(126, 28.8, -22.4), V(137, 30.6, -23), V(146, 30.0, -25)], cv = new THREE.CatmullRomCurve3(stem), n = 46;
  tube(h, stem, v => 0.62 * (0.35 + 0.65 * Math.sin(Math.PI * (0.12 + 0.70 * v))), { kind: KIND.horn, color: mixed(blue, cream, 0.4), ink: 0.30, lum: dim(mixed(pearl, sky, 0.5), 0.4) }, 34, 9);
  for (let i = 0; i < n; i++) {
    const v = 0.02 + 0.90 * (i / (n - 1)), p = cv.getPointAt(v), t = cv.getTangentAt(v), bar = Math.floor(i / 5.2) % 2 === 1, l = 9.2 * Math.pow(Math.sin(Math.PI * (0.10 + 0.78 * v)), 0.7), c = bar ? mixed(blue, slate, 0.45) : mixed(blue, cream, 0.12);
    for (const e of [-1, 1]) feather(h, p, V(-t.x * 0.95, e * 0.95 - t.y, -0.35), V(0, 0.15, 1), l * (0.95 + R() * 0.1), 2.3, { droop: 0.05, cup: 0.22, bend: -0.05 * e, seg: 8, across: 3, color: c, ink: bar ? 0.46 : 0.26, lum: dim(bar ? sky : violet, 0.45), seed: R(), sway: 0.12 });
  }
}

// ---------------------------------------------------------------- the bank where he lays his head
function bank(k: Kit) {
  const o = level.solids.find(q => q.x === 145)!, top = o.y + o.h, R = rng(303), end = o.x + o.w, rise = (z: number, x: number) => -0.4 * smooth(-z, 5, 9) + 0.10 * Math.sin(x * 0.7) * smooth(-z, 4.6, 6.5);
  const soft = (R: () => number): Pen => ({ color: mixed(cream, mixed(blue, lilac, R()), 0.12 + 0.3 * R()), lum: dim(mixed(violet, cyan, R()), 0.16 + (R() > 0.93 ? 0.4 : 0)), seed: R() });
  for (let x = o.x; x < end - 0.1; x += 9) { const h = k.near.at(x + 4); paving(h, x, x + 9, top, 2.8, -9, R, { w: 1.95, l: 3, rise, thick: z => (z < -4.6 ? 0.06 : 0.02), pen: soft }); nosing(h, x, x + 9, top, 2.8, 0.22, 0.5); }
  // Its front is thatched with his own long feathers.
  // Past the straw the bank rounds off and sinks into the cloud.
  const past = 10, fall = (x: number) => (x > end ? -0.30 * smooth(x, end, end + 0.8) - 0.062 * (x - end) ** 2 : 0);
  for (let r = 5; r >= 0; r--) for (let x = o.x + (r % 2) * 0.5; x < end + past; x += 1.02) { const y = top - 0.12 - r * 1.05 + fall(x), c = r % 3 === 1; feather(k.near.at(x), V(x + (R() - 0.5) * 0.2, y, 2.76 - r * 0.05), V((R() - 0.5) * 0.22, -1, 0.20), V(0, 0.2, 1), 2.35 + R() * 0.5, 1.28, { cup: 0.35, seg: 6, across: 4, color: c ? mixed(blue, lilac, R()) : mixed(cream, blue, R() * 0.35), ink: c ? 0.16 : 0, lum: dim(mixed(cyan, violet, r / 5), c ? 0.85 : 0.5), seed: R(), sway: 0.02 }); }
  for (let r = 6; r >= 0; r--) for (let z = 2.4; z > -8.6; z -= 1.0) { const y = top - 0.1 - r * 1.0; feather(k.near.at(o.x), V(o.x + 0.12 - (r ? 0 : 0.02), y, z - (r % 2) * 0.5), V(-0.14, -1, (R() - 0.5) * 0.2), V(-1, 0.2, 0), 2.2 + R() * 0.4, 1.25, { cup: 0.3, seg: 5, across: 4, color: mixed(cream, blue, R() * 0.4), lum: dim(cyan, 0.5), seed: R() }); }
  nosingAcross(k.near.at(o.x), o.x, top, -5, 2.8);
  for (let x = o.x; x < end; x += 12) { const w = Math.min(12, end - x); k.near.at(x + 1).solid(new THREE.BoxGeometry(w, 7.2, 11.4).translate(x + w / 2 + (x === o.x ? 0.2 : 0), top - 3.8, -3.2), { color: slate, ink: 0.7 }); }
  for (let x = end; x < end + past; x += 1) k.near.at(x).solid(new THREE.BoxGeometry(1, 5, 11.4).translate(x + 0.5, top - 2.8 + fall(x + 1), -3.2), { color: slate, ink: 0.7 });
  // The far end is only a low heap of straw and shed plumes: no further.
  for (let i = 0; i < 90; i++) { const x = end + 0.15 + R() * 3.4, z = 2.4 - R() * 7, a = (R() - 0.5) * 2.4, lift = 0.10 + R() * 0.5; feather(k.near.at(end), V(x, top - 0.1 + R() * 0.35, z), V(Math.sin(a), lift, Math.cos(a) * 0.4), V(0, 1, 0.5), 1.0 + R() * 1.1, 0.34 + R() * 0.2, { droop: 0.25, cup: 0.4, seg: 4, across: 2, color: R() < 0.4 ? straw : mixed(cream, blue, R() * 0.6), lum: dim(mixed(cyan, pink, R()), 0.7), seed: R(), sway: 0.02 }); }
  paving(k.near.at(end), end, end + past, top, 2.6, -9, R, { w: 1.95, l: 2, rise: (_z, x) => fall(x), thick: () => 0.05, pen: soft });
  for (let i = 0; i < 60; i++) { const x = end + 3 + R() * (past - 3.4), z = 2.2 - R() * 10, a = (R() - 0.5) * 2.6; feather(k.near.at(end), V(x, top + fall(x) - 0.05, z), V(Math.sin(a), 0.15 + R() * 0.5, Math.cos(a) * 0.4), V(0, 1, 0.5), 1.0 + R() * 1.3, 0.34 + R() * 0.24, { droop: 0.25, cup: 0.4, seg: 4, across: 2, color: R() < 0.3 ? straw : mixed(cream, blue, R() * 0.6), lum: dim(mixed(cyan, violet, R()), 0.7), seed: R(), sway: 0.02 }); }
}

// ---------------------------------------------------------------- dressing
function dress(k: Kit) {
  const R = rng(1234), n = (x: number) => k.near.at(x), b = (x: number) => k.back.at(x);
  // The shore: a grove of plumes, reeds in their sheaths, and two boats of feather.
  for (const [x, z, t, hue, nod] of [[-10.2, -5.0, 6.2, 0.2, 1], [-7.4, -7.2, 4.4, 0.6, 1], [2.6, -5.6, 7.4, 0.55, -1], [5.4, -7.4, 5.2, 0.1, 1], [18.9, -6.4, 4.4, 0.3, -1]]) plume(n(x), x, -0.3, z, t, R, hue, nod);
  for (const [x, z, t, hue] of [[-5.6, -5.0, 3.4, 0.5], [0.1, -7.0, 4.2, 0.2], [9.2, -6.6, 4.6, 0.8], [15.6, -7.4, 3.6, 0.5]]) tiers(n(x), x, -0.3, z, t, R, hue);
  for (const [x, z, c, t] of [[-4.4, -3.6, 8, 2.2], [0.2, -4.4, 7, 1.7], [7.8, -4.6, 9, 2.6], [12.6, -5.4, 7, 2.0], [-11.4, -2.8, 5, 1.6], [19.6, -5.6, 6, 2.2]]) reeds(n(x), x, 0, z, c, t, R, 0.8);
  for (const [x, z, t, r] of [[-1.6, -2.7, 1.5, 0.40], [-2.4, -3.2, 2.2, 0.55], [4.9, -3.1, 1.3, 0.36], [10.0, -2.6, 1.2, 0.34], [16.2, -3.4, 1.9, 0.5], [16.9, -2.9, 1.2, 0.34]]) puffball(n(x), x, 0, z, t, r, R, R() < 0.5 ? cyan : pink);
  moult(b(0), -13.5, 0.4, -12.5, 13, 0.12, R, { tilt: 0.06, roll: 0.75, glow: violet }); moult(b(20), 12.0, -0.4, -13, 12, -0.10, R, { tilt: 0.10, roll: 0.55, tip: mixed(rose, lilac, 0.4), glow: pink });
  // On the foot.
  for (const [x, z, t, hue, nod] of [[23.4, -6.6, 4.8, 0.6, 1], [37.0, -6.4, 6.0, 0.15, -1], [57.2, -6.2, 4.2, 0.5, -1]]) plume(n(x), x, 6.6, z, t, R, hue, nod);
  for (const [x, z, t, hue] of [[35.0, -7.2, 3.6, 0.8], [39.4, -7.0, 3.0, 0.3]]) tiers(n(x), x, 6.6, z, t, R, hue);
  for (const [x, z, c, t] of [[25.4, -4.6, 6, 1.6], [34.6, -4.2, 7, 1.9], [40.2, -3.6, 5, 1.4], [55.4, -4.4, 6, 1.7]]) reeds(n(x), x, 6.9, z, c, t, R, 0.7);
  moult(n(30), 25.5, 8.2, -7.0, 11, 0.05, R, { tilt: 0.10, roll: 0.7, glow: cyan });
  const fringe = (x0: number, x1: number, y: (z: number) => number, z0: number, z1: number, every: number, s: number) => { for (let x = x0; x < x1; x += every * (0.6 + R() * 0.8)) { const z = lerp(z0, z1, R()); down(n(x), x, y(z), z, s * (0.55 + R() * 0.7), R); } };
  fringe(-12, 20.5, () => 0.05, -1.7, -5.5, 0.75, 0.62); fringe(-12, 20.8, () => -0.12, 1.62, 1.66, 2.3, 0.26); fringe(22, 57, z => 6 + 1.25 * smooth(-z, 1.6, 4.6), -2.0, -5, 0.9, 0.6);
  fringe(41.3, 45, () => 18, -2.6, -4.2, 0.6, 0.5); fringe(53.2, 58, () => 12, -2.6, -4.2, 0.6, 0.5); fringe(53.2, 57.2, () => 24, -2.4, -4.2, 0.6, 0.5);
  puffball(n(42), 41.7, 18, -2.6, 1.5, 0.4, R, cyan); puffball(n(53), 53.6, 24, -2.8, 1.7, 0.44, R, pink); puffball(n(57), 57.6, 12, -2.8, 1.3, 0.36, R, violet);
  // The bank stays calm: low down along its back, and nothing in front of him.
  fringe(145.6, 176, () => 33.85, -5.4, -8.6, 0.42, 0.75); fringe(145.4, 171, () => 33.9, 2.94, 2.98, 1.6, 0.3); for (const [x, t] of [[146.2, 1.4], [150.2, 1.1], [157.0, 1.2], [165.4, 1.0], [170.6, 1.5]]) reeds(n(x), x, 33.8, -6.4, 6, t, R, 0.9);
  for (const [x, t, r] of [[148.4, 1.5, 0.42], [154.3, 1.1, 0.34], [163.2, 1.2, 0.34], [167.8, 1.4, 0.4], [173.4, 1.3, 0.4]]) puffball(n(x), x, 33.7, -6.8, t, r, R, R() < 0.5 ? cyan : violet);
}
/** Faded cloth looped from peg to peg along the front of the foot. */
function swags(k: Kit) {
  const R = rng(66), knob = (h: Hide, x: number, y: number, z: number, glow: THREE.Color) => h.solid(new THREE.SphereGeometry(0.13, 10, 8), { color: slate, ink: 0.7, lum: dim(glow, 0.8) }, place(x, y + 0.02, z + 0.08)), hang = (x0: number, x1: number, y: number, z: number, i: number) => { const h = k.near.at(x0), w = x1 - x0, sag = 0.75 + 0.35 * R(), col = [rose, blue, lilac][i % 3], glow = [pink, cyan, violet][i % 3], pts = Array.from({ length: 9 }, (_, j) => { const u = j / 8; return V(x0 + w * u, y - sag * 4 * u * (1 - u), z + 0.10 * Math.sin(u * Math.PI)); });
    ribbon(h, pts, () => V(0, 1, 0.12), v => 0.20 + 0.42 * Math.sin(Math.PI * v), { color: col, lum: dim(glow, 0.9), seed: R() }, 18, v => 0.02 * Math.sin(Math.PI * v));
    knob(h, x0, y, z, glow); knob(h, x1, y, z, glow); for (const e of [-0.12, 0.10]) { const l = 0.7 + R() * 0.7; ribbon(h, [V(x1, y, z + 0.08), V(x1 + e, y - l * 0.5, z + 0.16), V(x1 + e * 1.8, y - l, z + 0.14)], () => V(1, 0, 0), () => 0.17, { color: col, lum: glow }, 7, v => 0.05 * v * v); } };
  let i = 0; for (let x = -11.2; x < 17; i++) { const w = 3.2 + R() * 1.6; hang(x, x + w, -0.55, 1.86, i); x += w + (R() < 0.3 ? 2.4 : 0); } for (let x = 22; x < 54; i++) { const w = 3.2 + R() * 1.6; hang(x, x + w, 5.45, 1.86, i); x += w + (R() < 0.35 ? 2.6 : 0); }
}
/** Ribbons let down from above. Nobody can see what they are tied to. */
function hangings(k: Kit) {
  const R = rng(40); for (const [x, z, y0, y1, w, c] of [[-6.4, -13.5, 2.6, 34, 1.5, 0], [6.8, -28, 1.0, 34, 2.1, 1], [18.6, -15, 5.2, 34, 1.3, 2], [30.5, -26, 8, 34, 1.9, 0], [37.6, -12.5, 10.4, 38, 1.2, 1], [-18, -34, 0, 34, 2.2, 2], [21, -38, 3, 34, 2.2, 0]]) {
    const pts: THREE.Vector3[] = [], ph = R() * 6; for (let i = 0; i <= 8; i++) { const v = i / 8; pts.push(V(x + Math.sin(v * 5 + ph) * 0.8 * v, lerp(y1, y0, v), z + Math.cos(v * 4 + ph) * 0.6 * v)); }
    ribbon(k.back.at(x), pts, v => { const a = 0.75 * Math.sin(v * 5 + ph); return V(Math.cos(a), 0, Math.sin(a)); }, v => w * (1 - 0.12 * v), { color: [rose, blue, lilac][c], lum: dim([pink, cyan, violet][c], 0.85), seed: R() }, 40, v => 0.55 * v);
  }
}

export function buildLand(k: Kit) {
  foot(k); firstLeg(k); toes(k); fan(k); barred(k); bank(k); hangings(k); swags(k); dress(k);
  level.solids.forEach((o, i) => { if (o.kind === 'ground' && o.h === 1.2 && o.x > 77 && o.x < 145) quill(k.near.at(o.x + 2), o.x, o.x + o.w, o.y + o.h, i); });
}
