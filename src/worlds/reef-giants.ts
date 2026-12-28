/** The three great things of the reef: the creature whose ribs make the street, the shell you climb through, and the antler coral with the bell. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import type { Stock } from './reef-coral';
import { pinnacle } from './reef-land';
import { C, GRAIN, HUE, Heap, Reef, TAU, clamp, curve, lerp, seat, smooth, type Dab, type P3 } from './reef-kit';

const BONE = C(0xf0e6da), OLD = C(0xb7a5c4);
const bone = (k: number, glow: number, tip: number) => (_u: number, v: number, p: THREE.Vector3, d: Dab) => { d.c.copy(BONE).lerp(OLD, clamp(0.55 * noise(p.x * 0.7, p.y * 0.5, p.z * 0.7) + 0.25 * k, 0, 1)); d.grain = GRAIN.bone; d.glow = glow * (0.5 + 0.5 * v); d.tip = tip; };

/** Ribs over the street, x 31 to 56: each rises behind the path, leans over it and meets the back high above. */
export const RIB_X = Array.from({ length: 8 }, (_, i) => 33.4 + i * 3.15);
const backAt = (x: number): P3 => { const u = (x - 32) / 25; return [x, 12.6 + 1.7 * Math.sin(Math.PI * Math.min(1, 0.18 + u * 0.72)) - 1.2 * u * u, -2.9 - 0.5 * Math.sin(u * 3)]; };
export function skeleton(r: Reef, W: Stock) {
  const q = rng(12);
  RIB_X.forEach((x, i) => {
    const [bx, by, bz] = backAt(x), k = 1 - 0.09 * Math.abs(i - 2.5), h = r.at(x), lean = 0.9 + 0.2 * q(), cut = i === 4 ? 0.62 : 1;
    const pts: P3[] = [[x - lean, -0.9, -4.6], [x - lean * 1.1, 2.6, -6.3], [x - lean * 0.8, 6.6, -6.9], [x - 0.2, 10.4, -5.6], [bx, by, bz]], full = pts.map(p => p), use = cut < 1 ? full.slice(0, 4) : full;
    h.limb(use, v => (0.46 * k) * (0.72 + 0.5 * Math.pow(1 - v, 3) + 0.16 * Math.sin(v * 3.1) + 0.03 * Math.sin(v * 40)), 26, 10, (u, v, p, d) => { bone(0, 0.5, 1 - 0.7 * v)(u, v, p, d); if (cut < 1 && v > 0.97) d.c.multiplyScalar(0.55); });
    // The near half has fallen: short broken stumps on the seaward slope, and one long piece lying in the sand.
    if (i % 2 === 0) h.limb([[x + 0.6, -2.3, 3.0], [x + 0.35, -1.0, 3.25], [x + 0.2, -0.28 - 0.3 * q(), 3.0]], v => 0.4 * k * (1 - 0.18 * v), 6, 9, (u, v, p, d) => { bone(0, 0.5, v)(u, v, p, d); if (v > 0.95) d.c.multiplyScalar(0.6); });
    // Flutes along the front of the far half, where it still holds.
    if (cut === 1) h.limb([[bx, by + 0.1, bz], [bx + 0.35, by + 0.35, bz + 1.6], [bx + 0.5, by - 0.25, bz + 3.0 + q() * 0.7]], v => 0.36 * k * (1 - 0.42 * v), 9, 9, bone(0, 0.45, 0.2));
  });
  for (let i = 0; i < 20; i++) { const x = 31.4 + i * 1.32, a = backAt(x), b = backAt(x + 0.5); r.at(x).add(W.vertebra[0], seat(a[0], a[1], a[2], 1.5 - 0.02 * i, 0.12, Math.atan2(b[1] - a[1], 0.5)), BONE, undefined, 1.3); }
  for (let k = 0; k < 2; k++) r.at(k ? 48 : 36).limb([0, 1, 2, 3].map(i => backAt(31.2 + (k * 4 + i * 1.36) * 3.2)), () => 0.2, 14, 7, bone(0.8, 0.5, 0.3));
  skull(r.at(26));
  r.at(47).limb([[44.5, -1.9, 3.7], [47, -1.35, 3.9], [49.6, -1.75, 3.5]], v => 0.3 * (1 - 0.35 * v), 14, 9, bone(0.4, 0.5, 0.8));
}
/** Its head rests behind the shelf, chin on the sand: one round, mild eye socket and a comb where teeth would be. */
function skull(h: Heap) {
  const X = 26.5, Y = 7.6, Z = -10.5;
  h.sheet(40, 26, (u, v, p) => {
    // u along the top from nose (0) to nape (1); v round from under the jaw, over the front, to behind the crown.
    const x = (u - 0.42) * 12.5, a = lerp(-1.35, 1.75, v), up = 2.7 * Math.pow(Math.sin(Math.PI * clamp(0.05 + 0.95 * Math.pow(u, 0.62), 0, 1)), 0.75), deep = 2.4 * Math.pow(Math.sin(Math.PI * clamp(0.06 + 0.94 * u, 0, 1)), 0.6);
    let y = Math.sin(a) * up, z = Math.cos(a) * deep; const e = Math.hypot((x - 1.1) / 1.25, (y - 0.55) / 1.12); if (z > 0) { z -= 2.3 * (1 - smooth(e, 0.62, 1.02)); z += 0.42 * Math.exp(-Math.pow((e - 1.16) / 0.2, 2)); } const n = Math.hypot((x + 3.9) / 0.5, (y - 0.95) / 0.28); if (z > 0) z -= 0.7 * (1 - smooth(n, 0.5, 1.1)); y += 0.15 * Math.sin(x * 0.9); p.set(X + x, Y + y - 0.05 * x, Z + z);
  }, (u, v, p, d) => { const x = p.x - X, y = p.y - Y + 0.05 * x, e = Math.hypot((x - 1.1) / 1.25, (y - 0.55) / 1.12); bone(0, 0.4, 0.6)(u, v, p, d); if (e < 0.9) { d.c.set(0x4a3f7c); d.glow = 0.35; d.tip = 1; } });
  // The lower jaw, and the comb of bone between.
  h.limb([[X - 5.4, Y - 2.4, Z + 0.7], [X - 2.5, Y - 3.0, Z + 1.7], [X + 1.5, Y - 2.9, Z + 1.9], [X + 4.6, Y - 1.4, Z + 1.0]], v => 0.42 + 0.2 * Math.sin(v * 3.1), 24, 9, bone(0.1, 0.4, 0.5));
  for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(-4.9, 1.6, u); h.limb([[X + x, Y - 0.9 - 0.4 * u, Z + 1.35 + 0.8 * Math.sin(u * 2.4)], [X + x + 0.05, Y - 2.6 - 0.25 * Math.sin(u * 3.1), Z + 1.3 + 0.75 * Math.sin(u * 2.4)]], v => 0.085 * (1 - 0.35 * v), 3, 5, bone(0.2, 0.6, 1), false); }
}

/** The great shell, sawn in half by some old tide: a spiral of hollow rooms behind the hollow you fall through. */
export const SHELL = { x: 98, y: 8, z: -1.75, R: 15, end: 0.7, grow: 2.9, turns: 3.4 };
/** `cut` is how finely it is modelled, 1 for the one you climb through. */
export function greatShell(r: Reef, at0 = SHELL, cut = 1) {
  const h = r.at(at0.x, at0.z), { x: X, y: Y, z: Z, R, end, grow, turns } = at0, big = R / SHELL.R, b = Math.log(grow) / TAU, A = turns * TAU, out = (a: number) => R * Math.exp(-b * a), pearl = C(0xf4e9f2), cream = C(0xe6c9d6), deep = C(0x9c8fd0);
  // `a` is how far back from the mouth, in radians; the shell winds clockwise out to its mouth at the upper right.
  const at = (a: number, k: number, z: number, p: THREE.Vector3) => p.set(X + Math.cos(end + a) * k, Y + Math.sin(end + a) * k, z), room = (a: number) => { const o = out(a), n = o / grow; return { c: (o + n) / 2, w: (o - n) / 2 }; }, sag = (w: number) => Math.min(4.6, w * 0.95);
  const run = (u: number) => (1 - Math.pow(u, 0.66)) * A;
  h.sheet(Math.round(150 * cut), cut < 1 ? 8 : 9, (u, v, p) => { const a = run(u), { c, w } = room(a), q = (1 - v) * Math.PI, g = 1 + 0.02 * Math.sin(a * 42); at(a, c + Math.cos(q) * w * g, Z - Math.sin(q) * sag(w) * g, p); }, (u, v, p, d) => { const a = run(u); d.c.copy(pearl).lerp(deep, 0.75 * Math.sin(v * Math.PI) * (0.6 + 0.4 * noise(p.x * 0.4, p.y * 0.4))); d.grain = GRAIN.pearl; d.glow = 0.62; d.tip = 1 - a / A + 0.05 * Math.sin(v * 3 + a); });
  // The sawn edge, thick at the mouth and fine as a hair at the heart.
  const line: P3[] = [], q = new THREE.Vector3(), N = Math.round(150 * cut); for (let i = 0; i <= N; i++) { const a = run(i / N); at(a, out(a), Z + 0.05, q); line.push([q.x, q.y, q.z]); }
  h.limb(line, v => (0.045 + 0.3 * Math.pow(v, 3)) * Math.sqrt(big), N, cut < 1 ? 5 : 6, (_u, v, _p, d) => { d.c.copy(pearl).lerp(cream, 0.4); d.grain = GRAIN.pearl; d.glow = 0.7; d.tip = v; });
  // Walls between the rooms, each bowed towards the heart, with a bead of light strung through every one.
  for (let i = 0, a = 1.05; a < A - 1.2; i++, a += 0.27 + 0.012 * i) {
    const { c, w } = room(a), dz = sag(w), th = 0.03 + 0.035 * w * 0.5; if (a < 1.6 && i === 0) continue;
    const wall = (s: number, k: number, p: THREE.Vector3) => { const g = 1 - s * s, aa = a + (0.62 * w * g) / Math.max(0.6, c) * (1 - 0.3 * k); return at(aa, c + s * w, Z - k * dz * Math.sqrt(Math.max(0, 1 - s * s * 0.98)) + 0.04, p); };
    for (const s of [1, -1]) h.sheet(w > 1.2 && cut === 1 ? 11 : 6, w > 1.2 && cut === 1 ? 4 : 2, (u, v, p) => { wall(lerp(-s, s, u), v, p); }, (_u, v, _p, d) => { d.c.copy(pearl).lerp(deep, 0.2 + 0.7 * v); d.grain = GRAIN.pearl; d.glow = 0.4; d.tip = 1 - a / A; });
    const rim: P3[] = []; for (let j = 0; j <= 16; j++) { wall(-1 + j / 8, 0, q); rim.push([q.x, q.y, q.z + 0.03]); } h.limb(rim, () => th, w > 1.2 ? 14 : 8, w > 1.2 ? 5 : 4, (_u, _v, _p, d) => { d.c.copy(pearl); d.grain = GRAIN.pearl; d.glow = 0.8; d.tip = 1 - a / A; }, false);
    if (w > 0.35) { wall(0, 0.42, q); const s = 0.09 + 0.06 * w; h.sheet(8, 5, (u, v, p) => { const e = v * Math.PI, t = u * TAU; p.set(q.x + Math.sin(t) * Math.sin(e) * s, q.y - Math.cos(e) * s, q.z + 0.12 + Math.cos(t) * Math.sin(e) * s); }, (_u, _v, _p, d) => { d.c.copy(HUE.cyan).lerp(HUE.magenta, a / A * 1.6 > 1 ? 1 : a / A * 1.6); d.grain = GRAIN.bone; d.glow = 2.6; d.tip = 1; }, true); }
  }
  // Horns along the back of the outermost turn, standing over both rims.
  for (let i = 0; i < 12; i++) { const a = 0.12 + i * 0.235, k = out(a), s = 1.5 * big * (1 - i * 0.045), c = Math.cos(end + a), n = Math.sin(end + a), t: P3 = [X + c * (k - 0.1), Y + n * (k - 0.1), Z - 0.5]; r.at(t[0], at0.z).limb([t, [t[0] + c * s * 0.5 + n * 0.12 * s, t[1] + n * s * 0.5 - c * 0.12 * s, t[2] - 0.1], [t[0] + c * s + n * 0.55 * s, t[1] + n * s - c * 0.55 * s, t[2] + 0.05]], v => 0.34 * (1 - 0.9 * v) * (s / 1.5) + 0.02, cut < 1 ? 5 : 7, cut < 1 ? 5 : 7, (_u, v, _p, d) => { d.c.copy(cream).lerp(HUE.rose, v * 0.5); d.grain = GRAIN.pearl; d.glow = 0.3 + 1.1 * v; d.tip = v; }); }
  // The outside of the shell's back, ribbed, for whoever sees it from the street.
  h.sheet(Math.round(70 * cut), cut < 1 ? 4 : 8, (u, v, p) => { const a = lerp(3.3, 0, u), k = out(a), q2 = v * 1.5, w = 2.6 * (k / R) + 0.6; at(a, k + 0.12 + Math.sin(q2 * 1.05) * 0.5 * Math.abs(Math.sin(a * 9)) * (k / R), Z - Math.sin(q2) * w, p); p.x -= Math.cos(end + a) * (1 - Math.cos(q2)) * w * 0.8; p.y -= Math.sin(end + a) * (1 - Math.cos(q2)) * w * 0.8; }, (u, _v, p, d) => { d.c.copy(cream).lerp(deep, 0.5 * Math.abs(Math.sin(lerp(3.3, 0, u) * 9)) + 0.2 * noise(p.x, p.y)); d.grain = GRAIN.pearl; d.glow = 0.3; d.tip = u; });
}

/** The antler coral. Its arms carry the ledges, the crown and the bell. */
const ARMS: { pts: P3[]; r0: number; r1: number; tines: number; back?: boolean }[] = [
  { pts: [[192.6, 8, -5.4], [193.4, 17, -5.6], [196, 25, -5.2], [198.8, 32, -4.7], [200.6, 38, -4.4], [199.6, 44, -5], [202.4, 51, -5.6]], r0: 2.3, r1: 0.3, tines: 5 },
  { pts: [[193.6, 18, -5.4], [188.4, 22.8, -5], [182.6, 25, -4], [178.4, 26.2, -2.6], [176.4, 26.7, -1.6]], r0: 1.35, r1: 0.55, tines: 2 }, { pts: [[183, 25.8, -4.2], [176.6, 28.6, -5], [172, 33.6, -5.6], [169.4, 40, -5.8], [171, 46, -6]], r0: 0.85, r1: 0.16, tines: 5, back: true },
  { pts: [[196, 23.6, -5.2], [199.6, 23.6, -4.2], [203.4, 24.6, -2.8], [206, 25.3, -1.4]], r0: 1.1, r1: 0.5, tines: 1 }, { pts: [[198.4, 31, -4.8], [201.4, 32, -3.6], [204.4, 33.2, -1.7]], r0: 0.95, r1: 0.5, tines: 1 }, { pts: [[198, 30, -4.8], [195.6, 32, -3.6], [194.4, 33.4, -1.6]], r0: 0.85, r1: 0.45, tines: 1 },
  { pts: [[200.6, 37.5, -4.4], [196.6, 38.8, -3.8], [193.2, 40, -2.4], [191, 40.6, -1.4]], r0: 0.8, r1: 0.4, tines: 1 }, { pts: [[196.8, 38.6, -3.9], [190.4, 41.6, -5.4], [185.6, 46.4, -6], [185.8, 52, -6]], r0: 0.62, r1: 0.13, tines: 4, back: true },
  { pts: [[194.2, 20.6, -5.6], [188.2, 27, -7], [184.6, 34, -7.8], [186.6, 41, -8], [183.6, 47, -8]], r0: 1.15, r1: 0.17, tines: 6, back: true }, { pts: [[199.4, 34, -4.9], [206, 38.4, -6.4], [208.4, 45, -6.8], [205.8, 51, -6.8]], r0: 0.9, r1: 0.15, tines: 5, back: true },
];
const TRUNK = C(0xa97be0), TIP = C(0xff7fbc), MID = C(0xe083dc);
function antlerDab(v0: number, v1: number) { return (_u: number, v: number, p: THREE.Vector3, d: Dab) => { const t = lerp(v0, v1, v), n = noise(p.x * 0.6, p.y * 0.35, p.z * 0.6); d.c.copy(TRUNK).lerp(MID, smooth(t, 0.1, 0.6)).lerp(TIP, smooth(t, 0.55, 1)).multiplyScalar(0.72 + 0.4 * n); d.grain = GRAIN.polyp; d.tip = t; d.glow = 0.28 + 1.0 * t * t; }; }
/** An arm of the antler, with tines that all curl up to the light. */
function arm(r: Reef, pts: P3[], r0: number, r1: number, tines: number, seed: number, q: () => number) {
  const L = Math.max(14, Math.round(pts.length * 7)), h = r.at(pts[pts.length >> 1][0]), w = (v: number) => lerp(r0, r1, Math.pow(v, 0.8)); h.limb(pts, v => w(v) * (1 + 0.10 * Math.sin(v * 23 + seed) * (1 - v) + 0.03 * Math.sin(v * 61)), L, 13, antlerDab(0.05, r1 < 0.35 ? 1 : 0.55));
  const a = new THREE.Vector3(), b = new THREE.Vector3(), n = pts.length - 1; for (let i = 0; i < tines; i++) {
    const v = 0.3 + (0.62 * (i + 0.3 + 0.4 * q())) / tines, f = v * n, k = Math.min(n - 1, Math.floor(f)); a.set(...pts[k]).lerp(b.set(...pts[k + 1]), f - k); const s = i % 2 ? 1 : -1, l = (1.5 + 1.6 * q()) * (0.75 + 0.3 * w(v)), wd = Math.min(0.42, w(v) * 0.62);
    h.limb([[a.x, a.y, a.z], [a.x + s * l * 0.55, a.y + l * 0.28, a.z + 0.2], [a.x + s * l * 0.78, a.y + l * 0.8, a.z + 0.25], [a.x + s * l * 0.66, a.y + l * 1.35, a.z + 0.1]], u => wd * (1 - 0.66 * u), 11, 9, antlerDab(0.35, 1));
    if (q() < 0.7) h.limb([[a.x + s * l * 0.72, a.y + l * 0.62, a.z + 0.22], [a.x + s * l * 1.05, a.y + l * 0.86, a.z + 0.35], [a.x + s * l * 1.12, a.y + l * 1.2, a.z + 0.4]], u => wd * 0.55 * (1 - 0.6 * u), 6, 8, antlerDab(0.6, 1));
  }
}
/** The arms that carry something stay hard and dark-edged; the ones behind go to `back`, which the glare has bleached. */
export function antler(r: Reef, back: Reef) { const q = rng(31); ARMS.forEach((a, i) => arm(a.back ? back : r, a.pts, a.r0, a.r1, a.tines, i * 3, q)); }
/** The same creature far away, for the distance. */
export function farAntler(r: Reef, x: number, y: number, z: number, s: number, seed: number) { const q = rng(seed); Heap.fine = 0.6; for (const [a, l] of [[-0.7, 0.8], [-0.2, 1], [0.35, 0.9], [0.9, 0.7]]) arm(r, [[x, y, z], [x + Math.sin(a) * s * 0.25 * l, y + s * 0.3 * l, z], [x + Math.sin(a) * s * 0.62 * l, y + s * 0.55 * l, z + 0.4], [x + Math.sin(a) * s * 0.6 * l, y + s * l, z]], s * 0.055, s * 0.012, 3, seed, q); Heap.fine = 1; }

/** The end of the world: a screw of a shell as tall as the coral, standing on its mouth. Its near side is straight, for the hero walks up against it. */
export function endShell(r: Reef) {
  const X0 = 208, h = r.at(X0 + 3), low = -6, high = 74, R = (y: number) => 5.4 * (1 - 0.0105 * (y - low)), cream = C(0xf6e6e2), rose = C(0xd99ab8), deep = C(0x7f74bd);
  // The mesh winds with the shell, so that the seam between two whorls is one clean line. `t` counts turns from the mouth up; a whorl is as high as the shell is wide there, near enough.
  const turns = 9.3, height = (t: number) => low - 30 + 30 * Math.exp(t / 7.2), CUTS = [0, 0.03, 0.08, 0.13, 0.19, 0.27, 0.32, 0.37, 0.45, 0.5, 0.55, 0.64, 0.69, 0.74, 0.83, 0.92, 0.97], cord = (w: number) => Math.max(0, 1 - Math.min(Math.abs(w - 0.32), Math.abs(w - 0.5), Math.abs(w - 0.69)) / 0.045), rows = Math.round(turns * CUTS.length), bulge = (w: number) => 0.87 + 0.15 * Math.pow(Math.sin(Math.PI * Math.min(1, w * 1.02)), 0.55) + 0.055 * Math.exp(-Math.pow((w - 0.13) / 0.05, 2)) + 0.03 * cord(w);
  const at = (v: number) => { const i = Math.round(v * rows), k = Math.floor(i / CUTS.length); return { w: CUTS[i % CUTS.length], s: k + CUTS[i % CUTS.length] }; };
  h.sheet(36, rows, (u, v, p) => { const { w, s } = at(v), y = Math.min(high, height(s - 0.6 + u)), a = (u + 0.5) * TAU, k = R(y) * bulge(w) * (1 + 0.02 * Math.sin(a * 9) * Math.sin(w * 3.14)); p.set(Math.max(X0 + 0.02, X0 + R(y) * 1.02 + Math.sin(a) * k), y, -1.6 + Math.cos(a) * k * 0.72); },
    (u, v, p, d) => { const { w, s } = at(v); d.c.copy(cream).lerp(rose, 0.6 * smooth(w, 0.4, 1) * (0.5 + 0.5 * noise(u * 26, p.y * 0.3))).lerp(deep, 0.8 * (1 - smooth(w, 0.02, 0.10)) + 0.5 * smooth(w, 0.9, 1) + 0.3 * smooth(w, 0.2, 0.3) * (1 - smooth(w, 0.72, 0.84)) * (1 - cord(w)) + 0.12 * noise(p.x, p.y)); d.grain = GRAIN.pearl; d.glow = 0.22 + 0.8 * Math.exp(-Math.pow((w - 0.13) / 0.06, 2)) + 0.3 * cord(w); d.tip = (Math.floor(s) + u) * 0.62; });
}
/** Great shapes in the middle distance where the way runs over nothing: the ribs of a second creature, the little sister of the great shell, a stack of tables. And behind the last wall, what the reef does when nobody is there to climb it. */
export function middle(r: Reef, S: Stock) {
  const q = rng(41), rib = (x: number, y: number, z: number, s: number, lean: number, cut: number) => { const pts: P3[] = [[x, y, z], [x - lean * 0.9 * s, y + 0.34 * s, z + 0.03 * s], [x - lean * 0.75 * s, y + 0.7 * s, z + 0.1 * s], [x + lean * 0.1 * s, y + s, z + 0.22 * s]], n = cut < 1 ? 3 : 4; r.at(x, z).limb(pts.slice(0, n), v => 0.05 * s * (1.12 - 0.35 * v - 0.52 * Math.pow(v, 5) + 0.035 * Math.sin(v * 21 + x)), 18, 8, (u, v, p, d) => { bone(0.2, 0, 0)(u, v, p, d); d.c.lerp(HUE.violet, 0.12 + 0.25 * v); d.glow = 0.1 + 0.8 * v * v; d.tip = 0.3 + 0.7 * v; if (cut < 1 && v > 0.96) d.c.multiplyScalar(0.5); }); };
  const garden = (x: number, y: number, z: number, w: number, n: number, k: number) => { for (let i = 0; i < n; i++) { const a = q() * TAU, d = w * 0.7 * Math.sqrt(q()), e = Math.floor(q() * 5), set = [S.stag, S.pipes, S.bush, S.ruffle, S.anemone][e], c = [[HUE.violet, HUE.rose], [HUE.blue, HUE.cyan], [HUE.magenta, HUE.pink], [HUE.blue, HUE.mint], [HUE.rose, HUE.pink]][e]; r.at(x, z).add(set[Math.floor(q() * set.length)], seat(x + Math.sin(a) * d, y, z + Math.cos(a) * d * 0.7, k * (0.7 + 0.6 * q()), q() * TAU, (q() - 0.5) * 0.2), c[0], c[1], 1.1, 0.5); } };
  // A back rises out of the white and four ribs stand on it, the third one broken.
  const spine: P3[] = [[122.5, -5, -11.4], [125.4, 9, -12], [129.4, 16.6, -12.4], [134, 19.2, -12.8], [139, 18.4, -13], [143, 11.5, -13.4], [145.5, -5, -14]]; r.at(134, -12).limb(spine, v => 0.7 + 0.45 * Math.sin(v * 3.14), 36, 10, (u, v, p, d) => { bone(0.5, 0.05, 0.2)(u, v, p, d); d.c.multiplyScalar(0.8 + 0.2 * Math.abs(Math.sin(v * 40))); });
  for (let i = 0; i < 15; i++) { const u = 0.2 + i * 0.042, a = curve(spine, u, new THREE.Vector3()), b = curve(spine, u + 0.01, new THREE.Vector3()); r.at(134, -12).add(S.vertebra[0], seat(a.x, a.y, a.z, 3.1 - 0.11 * Math.abs(i - 7), 0, Math.atan2(b.y - a.y, b.x - a.x)), C(0xd9cfe0), undefined, 0.16); }
  for (const [u, s, cut] of [[0.28, 14.5, 1], [0.44, 16.5, 1], [0.6, 15.5, 0.6], [0.76, 12.5, 1]]) { const x = lerp(125, 144, u), y = 18.6 - 9 * Math.pow(Math.abs(u - 0.52) * 1.7, 2); rib(x, y, -12.8, s, 0.42, cut); }
  // The little sister, on a stalk of her own behind the small islet.
  pinnacle(r.at(158, -11), 158, 22.6, -11, 2.1, 5.5, -8, 18); greatShell(r, { x: 157.4, y: 30.2, z: -9.6, R: 6.6, end: 0.35, grow: 2.7, turns: 2.7 }, 0.42); garden(158, 22.6, -9.9, 2.1, 4, 1.7);
  // Tables, one over the other, where the last gap is.
  pinnacle(r.at(167, -15), 167.5, 17.5, -15, 1.7, 9.1, -10, 16); for (const [dx, y, s] of [[0, 17.2, 7.2], [-1.6, 21.6, 5], [-0.5, 24.7, 3.6]]) r.at(167, -15).add(S.table[0], seat(167.5 + dx, y, -15, s, q() * TAU), HUE.violet, HUE.cyan, 1, 0.2);
  // Beyond the last wall.
  pinnacle(r.at(222, -13), 222.5, 25, -13, 3.2, 2.2, -8, 18); r.at(222, -13).add(S.coil[0], seat(222.3, 30.4, -12.4, 12.5, -0.35, 0.7), C(0xf1dfe2), HUE.pink, 1.1); garden(222.5, 25.1, -12, 3.2, 6, 2);
  pinnacle(r.at(219, -8), 219.4, 12.5, -8.4, 1.8, 7.7, -12, 16); r.at(219, -8).add(S.lace[0], seat(219.2, 12.4, -8.6, 10.5, -0.2, 0.06), HUE.violet, HUE.rose, 1, 0.2); garden(219.4, 12.6, -7.6, 1.8, 5, 1.5);
  for (const [x, y, z, s, k] of [[229, 34, -17, 13, 21], [217.5, 40, -13, 11, 8]]) { pinnacle(r.at(x, z), x, y, z, s * 0.17, k, y - 34, 14); farAntler(r, x, y - 0.3, z, s, k); }
}
