/** Everything that grows on the reef, and the shells left lying about. Each is modelled once, about one unit tall, white, and tinted when it is planted. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { GRAIN, Heap, TAU, clamp, lerp, smooth, type Dab, type P3 } from './reef-kit';

const { polyp, maze, bone, pearl } = GRAIN;
type Shade = (d: Dab, shade: number, glow: number, tip: number, grain: number, sway?: number) => void;
const dab: Shade = (d, shade, glow, tip, grain, sway = 0) => { d.c.setScalar(shade); d.glow = glow; d.tip = tip; d.grain = grain; d.sway = sway; };
const R3 = (r: () => number, k: number) => (r() - 0.5) * k;

/** Staghorn: forks again and again, the tips blunt and pale. `fan` flattens it, `spread` opens the forks. */
export function stag(seed: number, depth = 4, spread = 0.62, thick = 0.085, droop = 0, fan = 0.6) {
  const h = new Heap(), r = rng(seed), grow = (x: number, y: number, z: number, a: number, b: number, len: number, w: number, d: number, run: number) => {
    const bend = R3(r, 0.5), end: P3 = [x + Math.sin(a) * Math.cos(b) * len, y + Math.cos(a) * len - droop * len * (depth - d), z + Math.sin(b) * len * fan], mid: P3 = [(x + end[0]) / 2 + Math.cos(a) * bend * len * 0.3, (y + end[1]) / 2 - Math.sin(a) * bend * len * 0.2, (z + end[2]) / 2 + R3(r, 0.1) * len];
    const big = d > 1; h.limb([[x, y, z], mid, end], v => w * (d === depth ? 1.5 - 0.62 * Math.min(1, v * 2.2) : 1 - 0.24 * v) * (d ? 1 : 1 - 0.12 * v), big ? 5 : 3, big ? 7 : 5, (_u, v, _p, q) => dab(q, d ? 0.72 + 0.1 * v : 0.8 + 0.25 * v, 1.25, run + v * len, polyp), d === 0);
    if (!d) return; const n = d === depth ? 3 : 2 + (r() < 0.36 ? 1 : 0), turn = r() * 1.2; for (let i = 0; i < n; i++) grow(end[0], end[1], end[2], a * 0.8 + (i - (n - 1) / 2) * spread * (1.15 + R3(r, 0.5)), b * 0.6 + Math.sin(turn + i * 2.4) * 0.75, len * (0.74 + R3(r, 0.18)), w * 0.74, d - 1, run + len);
  };
  grow(0, -0.04, 0, R3(r, 0.2), 0, 0.3, thick, depth, 0); return h.tipped();
}
/** A lace fan taller than a house: one flat net of twigs that all but touch. */
export function lace(seed: number, twigs = 150) {
  const h = new Heap(), r = rng(seed), ends: { x: number; y: number; a: number; w: number; l: number }[] = [{ x: 0, y: -0.03, a: 0, w: 0.036, l: 0 }], taken: [number, number][] = [];
  for (let n = 0; n < twigs && ends.length; n++) {
    const e = ends.splice(Math.floor(Math.pow(r(), 2.4) * ends.length), 1)[0], len = n ? 0.075 + r() * 0.05 : 0.16, a = e.a, x = e.x + Math.sin(a) * len, y = e.y + Math.cos(a) * len; if (Math.hypot(x * 1.05, y - 0.52) > 0.55 && n > 3) continue;
    let near = 9; for (const t of taken) near = Math.min(near, Math.hypot(t[0] - x, t[1] - y)); if (near < 0.036) continue; taken.push([x, y]);
    const z = (q: number, s: number) => 0.13 * q * q + 0.02 * Math.sin(s * 7 + seed), k = R3(r, 0.02);
    h.limb([[e.x, e.y, z(e.x, e.y)], [(e.x + x) / 2 + k, (e.y + y) / 2, z((e.x + x) / 2, (e.y + y) / 2)], [x, y, z(x, y)]], () => Math.max(0.0058, e.w), n < 20 ? 2 : 1, n < 12 ? 5 : 3, (_u, v, p, d) => dab(d, 0.85, 1.05, e.l + v * len, bone, 0.02 * p.y), false);
    const f = r() < 0.72 || n < 14 ? 2 : 1; for (let i = 0; i < f; i++) ends.push({ x, y, a: a * 0.86 + (f === 2 ? (i ? 1 : -1) * (0.36 + r() * 0.22) : R3(r, 0.4)), w: e.w * 0.8, l: e.l + len });
  }
  return h.tipped();
}
/** Sea lily: a jointed stalk, and a crown of long arms that curl inwards like a sleeping hand. */
export function lily(seed: number, arms = 11) {
  const h = new Heap(), r = rng(seed), lean = R3(r, 0.16), top = 0.66; h.limb([[0, -0.03, 0], [lean * 0.4, 0.25, 0.02], [lean, top, 0]], v => 0.014 * (1 + 0.35 * Math.abs(Math.sin(v * 40))) + 0.012 * (1 - v) * (1 - v), 22, 5, (_u, v, p, d) => dab(d, 0.7, 0.7, v * 0.45, bone, 0.05 * p.y * p.y), false);
  for (let i = 0; i < 3; i++) { const y = 0.16 + i * 0.15, s = i % 2 ? 1 : -1; h.limb([[lean * y, y, 0], [lean * y + s * 0.05, y + 0.03, 0.02], [lean * y + s * 0.08, y + 0.01, 0.03]], v => 0.007 * (1 - 0.6 * v), 4, 4, (_u, v, _p, d) => dab(d, 0.75, 0.9, 0.3 + v * 0.2, bone, 0.05 * y * y), false); }
  h.turned([[0.012, 0], [0.036, 0.02], [0.045, 0.045], [0.03, 0.06], [0, 0.062]], 8, (_u, v, _p, d) => dab(d, 0.7, 0.9, 0.5 + 0.1 * v, polyp, 0.022), p => { p.x += lean; p.y += top; });
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * TAU + R3(r, 0.2), o = 0.17 + r() * 0.05, s = Math.sin(a), c = Math.cos(a), up = 0.3 + r() * 0.05, at = (k: number, y: number): P3 => [lean + s * k, top + 0.05 + y, c * k], pts = [at(0.03, 0), at(o * 0.8, up * 0.26), at(o * 1.12, up * 0.62), at(o * 0.92, up * 0.94), at(o * 0.5, up * 0.98), at(o * 0.42, up * 0.8)];
    h.limb(pts, v => 0.012 * (1 - 0.65 * v), 12, 4, (_u, v, _p, d) => dab(d, 0.85, 1.3, 0.55 + 0.45 * v, bone, 0.022 + 0.05 * v));
    // Barbs along the outside, like a feather with its vane half plucked.
    for (let k = 2; k < 9; k++) { const v = k / 10, q = new THREE.Vector3(), i0 = Math.min(4, Math.floor(v * 5)), f = v * 5 - i0; q.set(...pts[i0]).lerp(new THREE.Vector3(...pts[i0 + 1]), f); for (const e of [1, -1]) h.limb([[q.x, q.y, q.z], [q.x + s * 0.03 + e * c * 0.03, q.y + 0.03, q.z + c * 0.03 - e * s * 0.03]], () => 0.0042, 1, 3, (_u, w, _p, d) => dab(d, 0.95, 1.3, 0.6 + 0.4 * w, bone, 0.022 + 0.05 * v), false); }
  }
  return h;
}
/** A clump of open pipes, each with a thick lip and a dark throat. */
export function pipes(seed: number, n = 7, tall = 1) {
  const h = new Heap(), r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r(), k = 0.11 * Math.sqrt(i) + 0.01, s = (0.34 + 0.66 * r() * (1 - i / n / 1.6)) * tall, w = 0.05 + r() * 0.035, lx = Math.sin(a) * k * (1 + s * 0.7), lz = Math.cos(a) * k * (1 + s * 0.7);
    h.turned([[w * 0.7, -0.04], [w * 0.72, s * 0.3], [w * 0.95, s * 0.72], [w * 1.12, s * 0.94], [w * 1.2, s * 0.985], [w * 1.08, s], [w * 0.86, s * 0.985], [w * 0.66, s * 0.9], [0, s * 0.8]], 11, (u, v, p, d) => { const thr = v > 0.8; dab(d, thr ? 0.2 : 0.74 + 0.12 * Math.sin(u * TAU * 5), thr ? 0.35 : v > 0.5 ? 1.5 : 0.8, thr ? 0.7 : clamp(p.y / s, 0, 1), thr ? bone : polyp); }, (p, _u, v) => { const q = clamp(v * 1.4, 0, 1); p.x += lerp(Math.sin(a) * k * 0.5, lx, q); p.z += lerp(Math.cos(a) * k * 0.5, lz, q); });
  }
  return h;
}
/** Table coral: one stem, and a wide flat top of a hundred small fingers. */
export function table(seed: number, fingers = 60) {
  const h = new Heap(), r = rng(seed);
  h.turned([[0.13, -0.05], [0.085, 0.1], [0.07, 0.3], [0.1, 0.44], [0.24, 0.55], [0.46, 0.62], [0.55, 0.66], [0.54, 0.695], [0.4, 0.69], [0, 0.67]], 30, (u, v, _p, d) => dab(d, 0.62 + 0.18 * Math.abs(Math.sin(u * TAU * 9)) * smooth(v, 0.3, 0.6), 1.05, 0.25 + 0.6 * v, polyp), (p, u, v) => { const k = 1 + 0.13 * Math.sin(u * TAU * 3 + seed) * v + 0.05 * Math.sin(u * TAU * 11) * v; p.x *= k; p.z *= k * 0.8; });
  for (let i = 0; i < fingers; i++) { const a = i * 2.39996, k = 0.5 * Math.sqrt((i + 0.5) / fingers), x = Math.sin(a) * k, z = Math.cos(a) * k * 0.8, s = 0.07 + r() * 0.07; h.limb([[x, 0.67, z], [x * 1.05, 0.67 + s * 0.6, z * 1.05], [x * 1.1 + R3(r, 0.03), 0.67 + s, z * 1.1]], v => 0.017 * (1 - 0.4 * v), 2, 4, (_u, v, _p, d) => dab(d, 0.85, 1.4, 0.8 + 0.2 * v, bone)); }
  return h;
}
/** A boulder with a maze worn into it. */
export function boulder(seed: number) {
  return new Heap().skin(26, 13, (u, v, p) => { const a = -u * TAU, e = v * 1.72, k = 0.5 * (0.86 + 0.3 * noise(Math.sin(a) * 1.3 + seed, v * 2, Math.cos(a) * 1.3)); p.set(Math.sin(a) * Math.sin(e) * k * 1.15, 0.12 + Math.cos(e) * k * 0.86, Math.cos(a) * Math.sin(e) * k); }, (_u, v, _p, d) => dab(d, 0.62 + 0.3 * (1 - v), 1.15, 1 - v * 0.75, maze), true);
}
/** Whips: long thin spirals that never stop leaning. */
export function whips(seed: number, n = 6) {
  const h = new Heap(), r = rng(seed);
  for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), k = 0.05 + 0.1 * r(), s = 0.55 + 0.45 * r(), q = 0.02 + 0.05 * r(), w = 9 + r() * 8, pts: P3[] = []; for (let j = 0; j <= 9; j++) { const v = j / 9; pts.push([Math.sin(a) * k * (1 + v * 1.6) + Math.sin(v * w + a) * q * v, v * s - 0.03, Math.cos(a) * k * (1 + v) + Math.cos(v * w + a) * q * v]); } h.limb(pts, v => 0.0135 * (1 - 0.45 * v), 18, 4, (_u, v, p, d) => dab(d, 0.75 + 0.2 * v, 1.35, v, bone, 0.1 * p.y * p.y)); }
  return h;
}
/** Anemone: a plump foot and a crowd of soft fingers with a bead of light at each end. */
export function anemone(seed: number, n = 26) {
  const h = new Heap(), r = rng(seed); h.turned([[0.3, -0.05], [0.29, 0.08], [0.24, 0.22], [0.27, 0.32], [0.2, 0.36], [0, 0.33]], 16, (u, v, _p, d) => dab(d, 0.62 + 0.14 * Math.sin(u * TAU * 12), 0.6, v * 0.5, bone));
  for (let i = 0; i < n; i++) { const a = i * 2.39996, k = 0.24 * Math.sqrt((i + 0.6) / n), o = 0.1 + k * 1.35, s = 0.36 + 0.24 * r() - k * 0.3, x = Math.sin(a), z = Math.cos(a); h.limb([[x * k, 0.31, z * k], [x * (k + o * 0.45), 0.31 + s * 0.6, z * (k + o * 0.45)], [x * (k + o), 0.31 + s * 0.9, z * (k + o)], [x * (k + o * 1.2), 0.31 + s * 0.78, z * (k + o * 1.2)]], v => (v > 0.86 ? 0.034 : 0.026 * (1 - 0.42 * v)), 7, 5, (_u, v, _p, d) => dab(d, 0.7 + 0.35 * v, v > 0.8 ? 2.1 : 0.85, 0.35 + 0.65 * v, bone, 0.075 * v)); }
  return h;
}
/** Ruffled cups, one inside the other, like a cabbage of thin plates. */
export function ruffle(seed: number) {
  const h = new Heap(); for (let k = 0; k < 3; k++) { const R = 0.6 - k * 0.17, top = 0.42 + k * 0.17, n = 7 - k; for (const s of [0, 1]) h.skin(46 - k * 8, 5, (u, v, p) => { const w = s ? 1 - v : v, a = u * TAU, f = Math.sin(a * n + seed + k * 2), r = 0.05 + (R - 0.05) * Math.pow(w, 0.85) * (1 + 0.13 * f * w * w) - (s ? 0.012 : 0); p.set(Math.sin(a) * r, -0.03 + top * Math.pow(w, 1.5) + 0.075 * Math.cos(a * n + seed + k * 2) * w * w * w, Math.cos(a) * r); }, (_u, v, _p, d) => { const w = s ? 1 - v : v; dab(d, 0.6 + 0.4 * w, 0.45 + w * w * 1.2, 0.1 + 0.9 * w, polyp); }, true); } return h;
}

/** A coiled shell lying on its side or standing on edge: `turns` whorls, each `grow` times the last, `flat` how thin. It keeps its growth in tip, for the sheen. */
export function coil(turns = 3.2, grow = 2.5, ribs = 34, flat = 0.62, rise = 0) {
  const h = new Heap(), b = Math.log(grow) / TAU, a1 = turns * TAU, s = 0.5 / 1.42; h.skin(Math.round(turns * 32), 12, (u, v, p) => { const a = u * a1, k = Math.exp(b * (a - a1)) * s, w = k * 0.52 * (1 + 0.075 * Math.pow(Math.abs(Math.sin((a * ribs) / TAU / 2)), 3)), q = v * TAU; p.set(Math.cos(a) * (k + Math.cos(q) * w), Math.sin(a) * (k + Math.cos(q) * w), Math.sin(q) * w * flat + rise * (Math.exp(b * (a - a1)) - 1)); }, (u, v, _p, d) => { const a = u * a1; dab(d, 0.66 + 0.3 * Math.pow(Math.abs(Math.sin((a * ribs) / TAU / 2)), 2) - 0.12 * Math.max(0, -Math.sin(v * TAU)), 0.75, u, pearl); });
  // The mouth: a rolled lip, dark inside.
  const k = s, w = k * 0.52; h.sheet(14, 3, (u, v, p) => { const q = -u * TAU, e = [1.02, 1.13, 1.0, 0.02][Math.round(v * 3)], y = [0, 0.03, 0.045, -0.09][Math.round(v * 3)]; p.set(Math.cos(a1) * (k + Math.cos(q) * w * e) - Math.sin(a1) * y, Math.sin(a1) * (k + Math.cos(q) * w * e) + Math.cos(a1) * y, Math.sin(q) * w * flat * e); }, (_u, v, _p, d) => dab(d, v > 0.9 ? 0.16 : 0.95, v > 0.9 ? 0.5 : 1, 1, pearl), true); return h;
}
/** A tall screw of a shell with a point, one unit long, lying ready to be stuck in the sand. */
export function screw(ribs = 9) {
  const h = new Heap(); h.skin(16, 56, (u, v, p) => { const a = u * TAU, t = v, w = (1 - t) * 0.19 + 0.002, wind = (t * 9 + u) % 1, bulge = 0.8 + 0.26 * Math.pow(Math.sin(Math.PI * wind), 0.7) + 0.04 * Math.sin(a * ribs); p.set(Math.sin(a) * w * bulge, t, Math.cos(a) * w * bulge); }, (u, v, _p, d) => { const wind = (v * 9 + u) % 1; dab(d, 0.62 + 0.34 * Math.sin(Math.PI * wind), 0.8, v, pearl); }, true); return h;
}
/** A star with five soft arms and a row of beads down each. */
export function star() {
  const h = new Heap(); h.skin(50, 5, (u, v, p) => { const a = u * TAU, k = 0.5 * (0.36 + 0.64 * Math.pow(Math.abs(Math.cos(a * 2.5)), 1.7)) * Math.sin((1 - v) * 1.571); p.set(Math.sin(a) * k, 0.13 * Math.sin(v * 1.571) * (1 - 0.3 * k), Math.cos(a) * k); }, (u, v, _p, d) => dab(d, 0.62 + 0.4 * Math.pow(Math.abs(Math.cos(u * TAU * 2.5)), 24), 0.7 + Math.pow(Math.abs(Math.cos(u * TAU * 2.5)), 30), 0.5 + 0.5 * v, polyp), true); return h;
}
/** An urchin's empty case, or with `spines` a live one. */
export function urchin(spines = 0, seed = 1) {
  const h = new Heap(), r = rng(seed); h.skin(30, 10, (u, v, p) => { const a = -u * TAU, e = v * 2.5, k = 0.3 * (1 + 0.035 * Math.pow(Math.abs(Math.sin(a * 5)), 6) + 0.02 * Math.sin(a * 20) * Math.sin(e * 14)); p.set(Math.sin(a) * Math.sin(e) * k, 0.2 + Math.cos(e) * k * 0.72, Math.cos(a) * Math.sin(e) * k); }, (u, v, _p, d) => dab(d, 0.56 + 0.4 * Math.pow(Math.abs(Math.sin(u * TAU * 5)), 3), 0.8, 1 - v * 0.8, maze), true);
  for (let i = 0; i < spines; i++) { const y = 1 - 1.35 * ((i + 0.5) / spines), a = i * 2.39996, k = Math.sqrt(1 - y * y), l = 0.34 + 0.2 * r(), x = Math.sin(a) * k, z = Math.cos(a) * k; h.limb([[x * 0.27, 0.2 + y * 0.2, z * 0.27], [x * (0.27 + l), 0.2 + y * (0.2 + l), z * (0.27 + l)]], v => 0.02 * (1 - 0.92 * v), 2, 4, (_u, v, _p, d) => dab(d, 0.35 + 0.65 * v, 0.25 + 2.1 * v * v, v, bone), false); }
  return h;
}
/** One bone of a back: a drum with a crest and two short wings. */
export function vertebra() {
  const h = new Heap(), q = (d: Dab, k: number) => dab(d, k, 0.35, 0.8, bone); h.skin(16, 6, (u, v, p) => { const a = u * TAU, x = v - 0.5, k = 0.36 + 0.1 * Math.pow(Math.abs(x) * 2, 2.2); p.set(x * 0.72, Math.sin(-a) * k, Math.cos(-a) * k); }, (_u, v, _p, d) => q(d, 0.7 + 0.3 * Math.abs(v - 0.5) * 2), true);
  for (const s of [-1, 1]) h.sheet(16, 2, (u, v, p) => { const a = -u * TAU * s, k = [0.46, 0.33, 0][Math.round(v * 2)]; p.set(s * (0.36 - 0.05 * v), Math.sin(a) * k, Math.cos(a) * k); }, (_u, v, _p, d) => q(d, 0.9 - 0.4 * v), true);
  h.limb([[0, 0.3, 0], [0.05, 0.7, 0], [0.2, 1.12, 0]], v => 0.17 * (1 - 0.6 * v), 6, 7, (_u, v, _p, d) => q(d, 0.75 + 0.25 * v)); for (const s of [1, -1]) h.limb([[0, 0.05, s * 0.3], [0.03, 0.12, s * 0.62], [0.1, 0.02, s * 0.88]], v => 0.13 * (1 - 0.45 * v), 5, 6, (_u, v, _p, d) => q(d, 0.75 + 0.2 * v)); return h;
}

/** One of each, in a few shapes. Building them takes longer than copying them, so every place shares this set. A second, coarser set serves the distance. */
export function stock(fine: number) {
  Heap.fine = fine; const far = fine < 0.6, S = {
    stag: far ? [stag(3, 3), stag(11, 3, 0.8, 0.09)] : [stag(3), stag(11, 4, 0.8, 0.07), stag(29, 3, 0.5, 0.1)], bush: far ? [stag(41, 2, 1.05, 0.09)] : [stag(41, 3, 1.05, 0.075), stag(57, 3, 0.9, 0.09)], lace: far ? [lace(5, 80), lace(17, 90)] : [lace(5), lace(17), lace(31, 120)], lily: [lily(2, far ? 8 : 11), lily(9, far ? 7 : 9)],
    pipes: [pipes(4), pipes(13, 5, 1.15), pipes(27, 8, 0.8)], table: far ? [table(6, 16)] : [table(6, 48), table(19, 38)], boulder: [boulder(1), boulder(8), boulder(15)], whips: [whips(7, 5), whips(21, 7), whips(33, 4)], anemone: far ? [anemone(24, 12)] : [anemone(10, 22), anemone(24, 15)], ruffle: [ruffle(1.3), ruffle(4.1)],
    coil: [coil(2.8), coil(3, 2.1, 52, 0.5), coil(2.5, 3, 18, 0.8, 0.34)], screw: [screw()], star: [star()], urchin: [urchin()], vertebra: [vertebra()],
  }; Heap.fine = 1; return S;
}
export type Stock = ReturnType<typeof stock>;
export type Kind = keyof Stock;
