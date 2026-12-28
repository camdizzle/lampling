/** Everything in the Drum House that plays along: the five drum-blossoms, the tune as eight little drums, the paper dancers, the lamps, and the two beetles of the band. */
import * as THREE from 'three';
import { noise } from '../art';
import { HOUSE_TUNE } from '../audio-map';
import { DRUM_AT, DRUM_WIDE } from '../levels/houses';
import { RIBS, STEPS, onWall } from './house-drums-room';
import { C, Heap, PART, TAU, TONES, V, ball, flat, lathe, paintOf, put, rod, rope, thick } from './house-drums-kit';

const INK = 0x2a1838, CREAM = 0xffeccb, BRASS = 0xd9a24a, OAK = 0xb8743c, HONEY = 0xd2935a;
const R = DRUM_WIDE / 2;
/** Each blossom has its own body: a kettle, a barrel, an hourglass, a goblet and a tall one with a narrow foot. Radius and height. */
const BODIES: [number, number][][] = [
  [[0.001, 0], [0.4, 0], [0.58, 0.06], [0.72, 0.2], [0.79, 0.4], [0.8, 0.8]],
  [[0.001, 0], [0.56, 0], [0.6, 0.05], [0.71, 0.3], [0.77, 0.58], [0.77, 0.86], [0.74, 1.1]],
  [[0.001, 0], [0.62, 0], [0.66, 0.06], [0.6, 0.2], [0.46, 0.42], [0.41, 0.62], [0.47, 0.84], [0.65, 1.12], [0.76, 1.42]],
  [[0.001, 0], [0.58, 0], [0.6, 0.07], [0.46, 0.2], [0.36, 0.42], [0.36, 0.56], [0.52, 0.74], [0.7, 1.02], [0.78, 1.36], [0.78, 1.74]],
  [[0.001, 0], [0.5, 0], [0.54, 0.07], [0.52, 0.25], [0.58, 0.7], [0.7, 1.25], [0.77, 1.65], [0.75, 2.06]],
];
/** Where the sign sits on each body, and its size. */
const PLATE = [[0.33, 0.25], [0.45, 0.31], [0.6, 0.33], [0.86, 0.35], [0.98, 0.36]];
/** Petals: how many, how long, how wide, and their outline from root to tip. */
const PETALS: [number, number, number, (u: number) => number][] = [
  [8, 0.38, 0.35, u => (u < 0.45 ? 0.8 + 0.2 * Math.sin((u / 0.45) * 1.57) : Math.sqrt(Math.max(0, 1 - ((u - 0.45) / 0.55) ** 2)))],
  [10, 0.5, 0.29, u => (u < 0.25 ? 0.9 + u * 0.4 : (1 - u) * 1.333)],
  [8, 0.5, 0.38, u => (u < 0.5 ? 0.72 + 0.56 * u : Math.max(0, (1 - u) * 2))],
  [12, 0.6, 0.235, u => Math.pow(1 - u, 0.75)],
  [10, 0.6, 0.3, u => Math.sin(Math.PI * (0.32 + 0.68 * u)) ** 0.8],
];
function petal(n: number, l: number, w: number, form: (u: number) => number, i: number, h: number, droop: number, bend: number) {
  const g = new THREE.PlaneGeometry(1, 1, 2, 7), p = g.attributes.position, a = (i / n) * TAU + 0.1;
  for (let k = 0; k < p.count; k++) { const u = p.getY(k) + 0.5, v = p.getX(k) * 2, ww = w * form(u) * (1 - 0.02 * u), side = v * ww + bend * u * u, r = R - 0.09 + l * Math.sin(u * 1.35) * 0.98, y = h - 0.1 + 0.07 * Math.sin(Math.PI * u) - droop * u * u + 0.05 * v * v * Math.sin(Math.PI * u); p.setXYZ(k, Math.sin(a) * r + Math.cos(a) * side, y, Math.cos(a) * r - Math.sin(a) * side); }
  g.computeVertexNormals(); return g;
}
export function blossoms(h: Heap) {
  DRUM_AT.forEach((d, i) => {
    const id = PART.drum + i, at: [number, number, number] = [d.x, 0, 0], tone = paintOf(i), shine = C(TONES[i]), deep = tone.clone().lerp(C(0x3a1440), 0.6), light = shine.clone().lerp(C(0xfff2d0), 0.45), here = put(d.x, 0, 0).clone(), H = d.y, o = { id, at };
    const body = new THREE.LatheGeometry(new THREE.SplineCurve([...BODIES[i], [0.8, H - 0.16]].slice(1).map(([x, y]) => new THREE.Vector2(x, y))).getPoints(16), 36);
    h.add(body, (x, y, z, c) => { c.copy(deep).lerp(tone, Math.min(1, 0.25 + y / H)); const a = Math.atan2(x - d.x, z), s = Math.cos(a * 14); if (y / H > 0.62 + 0.1 * s) c.lerp(light, 0.18); c.multiplyScalar(0.82 + 0.18 * noise(x * 3, y * 5, z * 3)); }, { ...o, grain: 2 }, here);
    // Hoops, the skin, and the ropes that pull it tight.
    h.add(new THREE.TorusGeometry(0.815, 0.062, 6, 40), HONEY, { ...o, grain: 4 }, put(d.x, H - 0.1, 0, Math.PI / 2)).add(new THREE.TorusGeometry(0.8, 0.03, 4, 40), BRASS, { ...o, k: -1 }, put(d.x, H - 0.19, 0, Math.PI / 2));
    h.add(lathe([[R, -0.07], [R + 0.005, -0.03], [R - 0.025, -0.004], [R - 0.05, 0]], 40), CREAM, o, put(d.x, H, 0));
    const skin = new THREE.RingGeometry(0.001, R - 0.05, 40, 5); h.add(skin, (x, _y, z, c) => { const q = Math.hypot(x - d.x, z) / R; c.set(0xf3d3a4).lerp(light, 0.25 + q * 0.5); if (q > 0.74 && q < 0.86) c.copy(tone); }, { ...o, k: 0.34, grain: 4 }, put(d.x, H, 0, -Math.PI / 2));
    h.add(flat(i, 0.5), tone, { ...o, k: 0.7 }, put(d.x, H + 0.008, 0, -Math.PI / 2));
    const prof = (y: number) => { const b = BODIES[i]; for (let k = 1; k < b.length; k++) if (y <= b[k][1]) return b[k - 1][0] + (b[k][0] - b[k - 1][0]) * ((y - b[k - 1][1]) / Math.max(1e-3, b[k][1] - b[k - 1][1])); return 0.8; };
    if (i) { const n = 20, lo = H * 0.34 + 0.04; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = ((k + 0.5) / n) * TAU, m = (lo + H) / 2; const pt = (u: number, y: number) => { const r = prof(y) + 0.03; return V(d.x + Math.sin(u) * r, y, Math.cos(u) * r); }; for (const [s, e] of [[a, b], [b + TAU / n / 2, b]]) h.add(rope([pt(s, H - 0.2), pt((s + e) / 2, m), pt(e, lo)], 0.017, 3, 3), CREAM, o); }
      h.add(new THREE.TorusGeometry(prof(lo) + 0.03, 0.03, 5, 32), CREAM, o, put(d.x, lo, 0, Math.PI / 2)); }
    // Its sign on a dark plate, bright whenever the drum is.
    const [py, ps] = PLATE[i], pz = Math.max(prof(py - ps), prof(py), prof(Math.min(H, py + ps * 1.2))) + 0.03; h.add(new THREE.CylinderGeometry(ps * 1.28, ps * 1.28, 0.08, 32), INK, o, put(d.x, py, pz, Math.PI / 2)).add(new THREE.TorusGeometry(ps * 1.28, 0.035, 5, 30), BRASS, { ...o, k: -1 }, put(d.x, py, pz + 0.04)); h.add(flat(i, ps), shine.clone().lerp(C(0xffffff), 0.1), { ...o, k: 1.1 }, put(d.x, py, pz + 0.055));
    // It is a flower after all: petals that hang below the skin and lift when it is glad, and leaves at its foot.
    const [n, l, w, form] = PETALS[i], bend = i === 4 ? 0.2 : 0, droop = i ? 0.4 : 0.2; for (let k = 0; k < n; k++) { const g = petal(n, l, w, form, k, H, droop, bend), root = R - 0.09, lift = (x: number, _y: number, z: number) => Math.min(1, Math.max(0, (Math.hypot(x - d.x, z) - root) / l)) ** 1.5; h.add(g, (x, _y, z, c) => { const q = Math.min(1, Math.max(0, (Math.hypot(x - d.x, z) - root) / l)); c.copy(tone).lerp(shine, q).lerp(light, 0.55 * Math.max(0, 1 - Math.abs(q - 0.25) * 4)).lerp(deep, Math.max(0, 0.6 - q * 6)); }, { ...o, turn: 1, lift, k: 0.4 }, here); }
    for (let k = 0; k < n; k++) h.add(petal(n, l * 0.8, w * 0.9, form, k + 0.5, H - 0.06, droop * 1.1, bend), deep.clone().lerp(tone, 0.45), { ...o, turn: 1, k: 0.1 }, here);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + 0.3 + i, f = BODIES[i][2][0] + 0.07, leaf = new THREE.SphereGeometry(1, 7, 6); leaf.scale(0.13, 0.19, 0.03); leaf.rotateX(0.75); h.add(leaf, k % 2 ? 0x2f7458 : 0x4c9a68, {}, put(d.x + Math.sin(a) * f, 0.1, Math.cos(a) * f, 0, a)); }
  });
}
/** A sign of light over each drum: the one he is asked for comes up. */
export function calls(h: Heap) { DRUM_AT.forEach((d, i) => { const id = PART.call + i, at: [number, number, number] = [d.x, d.y + 1.05, -0.95]; h.add(thick(i, 0.36, 0.1), C(TONES[i]).lerp(C(0xffffff), 0.04), { id, at, k: 0.8 }, put(...at)); }); }

// ------------------------------------------------------------------ the tune
/** Where the eight little drums hang: left to right as time goes by, a little evened out. */
export const NOTE_X = HOUSE_TUNE.map(([t], k) => 3.44 + 0.45 * t + 0.46 * k), POLE = 6.62, NOTE_Z = -1.7;
export const poleY = (x: number) => POLE - 0.0085 * (x - 8.2) ** 2;
/** Drawn hanging close below the pole; they are let down to the height of their note. */
export const REST = 0.52, heightOf = (i: number) => 4.42 + i * 0.36;
export function tune(h: Heap) {
  h.add(rope(Array.from({ length: 13 }, (_, k) => { const x = 2.5 + (k / 12) * 11.4; return V(x, poleY(x), NOTE_Z); }), 0.075, 48, 8), (x, _y, _z, c) => c.set(HONEY).lerp(C(0x7a4634), Math.abs((x * 1.05) % 1 - 0.5) > 0.44 ? 0.9 : 0), { grain: 1 });
  for (const x of [2.7, 13.7]) h.add(rope([V(x, poleY(x), NOTE_Z), V(x + (x < 8 ? -0.1 : 0.1), 7.8, NOTE_Z - 0.3), V(x, 9, NOTE_Z - 0.5)], 0.028, 10, 5), 0xcba478).add(new THREE.TorusGeometry(0.1, 0.04, 6, 14), 0xb83a34, {}, put(x, poleY(x), NOTE_Z, 0, Math.PI / 2));
  HOUSE_TUNE.forEach(([, i], k) => {
    const x = NOTE_X[k], y = poleY(x), id = PART.note + k, at: [number, number, number] = [x, y, NOTE_Z], cy = y - REST, tone = C(TONES[i]), o = { id, at };
    h.add(new THREE.TorusGeometry(0.33, 0.065, 6, 28), tone, { ...o, k: 0.35 }, put(x, cy, NOTE_Z)).add(new THREE.CylinderGeometry(0.31, 0.31, 0.12, 24), INK, o, put(x, cy, NOTE_Z, Math.PI / 2)).add(flat(i, 0.235), tone.clone().lerp(C(0xffffff), 0.12), { ...o, k: 1.5 }, put(x, cy, NOTE_Z + 0.066));
    for (const s of [-1, 1]) h.add(rod(V(x + s * 0.1, y, NOTE_Z), V(x + s * 0.2, cy + 0.28, NOTE_Z), 0.012, 4), CREAM, { ...o, w: (_x, py) => (py > y - 0.05 ? 0 : 1) });
    h.add(new THREE.TorusGeometry(0.09, 0.03, 5, 12), CREAM, {}, put(x, y, NOTE_Z, 0, Math.PI / 2)); for (const s of [-1, 0, 1]) h.add(ball(0.045, 7, 5), BRASS, { ...o, k: -1 }, put(x + s * 0.14, cy - 0.42 + Math.abs(s) * 0.05, NOTE_Z));
  });
}

// ------------------------------------------------------------------ the dancers
export const RING = { x: 8.2, y: 8.42, z: -3.3, r: 3.2 }, DANCERS = 7;
type P2 = [number, number];
const poly = (p: P2[]) => { const s = new THREE.Shape(); p.forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }, disc = (x: number, y: number, r: number) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, TAU); return s; };
/** An arm or a leg cut from paper, thick at `a` and round at the end. */
const limb = (pts: P2[], w0: number, w1: number) => { const l: P2[] = [], r: P2[] = []; pts.forEach(([x, y], k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = w0 + (w1 - w0) * (k / (pts.length - 1)); l.push([x - ((b[1] - a[1]) / d) * w, y + ((b[0] - a[0]) / d) * w]); r.unshift([x + ((b[1] - a[1]) / d) * w, y - ((b[0] - a[0]) / d) * w]); }); return poly([...l, ...r]); };
/** Two of them, taking turns: one kicks, one curtsies. Paper with a cream edge. */
const POSES: { skin: THREE.Shape[]; dress: THREE.Shape[]; trim: THREE.Shape[] }[] = [0, 1].map(k => ({
  skin: [disc(0.02, -0.32, 0.125), ...(k ? [limb([[-0.06, -0.52], [-0.24, -0.6], [-0.36, -0.46], [-0.44, -0.3]], 0.05, 0.032), limb([[0.06, -0.52], [0.22, -0.42], [0.34, -0.28], [0.34, -0.12]], 0.05, 0.032), limb([[-0.05, -0.95], [-0.08, -1.12], [-0.02, -1.3], [-0.12, -1.33]], 0.055, 0.04), limb([[0.08, -0.95], [0.16, -1.1], [0.1, -1.26], [0.22, -1.32]], 0.055, 0.04)] : [limb([[-0.06, -0.52], [-0.22, -0.4], [-0.3, -0.24], [-0.26, -0.08]], 0.05, 0.032), limb([[0.06, -0.52], [0.26, -0.56], [0.42, -0.5], [0.52, -0.38]], 0.05, 0.032), limb([[-0.02, -0.95], [-0.04, -1.12], [-0.06, -1.3], [-0.16, -1.34]], 0.055, 0.04), limb([[0.1, -0.9], [0.28, -0.98], [0.44, -0.94], [0.58, -0.84]], 0.055, 0.035)])],
  dress: [poly([[-0.09, -0.46], [0.09, -0.46], [0.07, -0.64], [0.17, -0.78], [0.34, -1.0], [0.26, -1.03], [0.2, -0.99], [0.12, -1.05], [0.04, -1.0], [-0.04, -1.06], [-0.12, -1.0], [-0.2, -1.05], [-0.27, -0.99], [-0.35, -1.0], [-0.17, -0.78], [-0.07, -0.64]])],
  trim: [poly(Array.from({ length: 36 }, (_, n): P2 => { const a = (n / 36) * TAU, q = 0.165 + 0.055 * Math.abs(Math.cos(a * 3)); return [0.02 + Math.cos(a) * q, -0.32 + Math.sin(a) * q]; })), poly([[-0.075, -0.62], [0.075, -0.62], [0.085, -0.67], [-0.085, -0.67]]), disc(-0.16, -0.9, 0.035), disc(0, -0.88, 0.035), disc(0.16, -0.9, 0.035)],
}));
export function dancers(h: Heap) {
  for (let n = 0; n < DANCERS; n++) {
    const id = PART.dancer + n, pose = POSES[n % 2], tone = C(TONES[n % 5]), o = { id, at: [0, 0, 0] as [number, number, number], turn: 1 }, all = [...pose.skin, ...pose.dress, pose.trim[0]], S = 1.16;
    for (const s of all) h.add(new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelSize: 0.017, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 4 }), 0xfff3dc, { ...o, k: 0.16 }, put(0, 0, 0, 0, 0, 0, S));
    for (const [list, c, k] of [[pose.skin, C(0xf0a878), 0.2], [pose.dress, tone, 0.32], [pose.trim, C(0xfff0c8).lerp(C(TONES[(n + 2) % 5]), 0.4), 0.3]] as const) for (const back of [0, 1]) { const z = list === pose.trim ? 0.022 : 0.014, g = new THREE.ShapeGeometry([...list], 8); h.add(g, c, { ...o, k }, put(0, 0, back ? -z : z + 0.003, 0, 0, 0, S)); }
    for (const z of [0.026, -0.026]) h.add(new THREE.CircleGeometry(0.125 * S, 20), 0xf4b484, { ...o, k: 0.2 }, put(0.02 * S, -0.32 * S, z));
    for (const z of [0.03, -0.03]) for (const e of [-1, 1]) h.add(new THREE.CircleGeometry(0.018, 8), 0x3a2140, o, put((0.02 + e * 0.048) * S, -0.325 * S, z, 0, 0, 0, 1, 1.4, 1)).add(new THREE.CircleGeometry(0.024, 8), 0xe8584a, o, put((0.02 + e * 0.082) * S, -0.365 * S, z));
    h.add(rod(V(0, 0.02, 0), V(0.02, -0.12, 0), 0.012, 4), CREAM, o);
  }
  // The ring itself, and the ropes it hangs by. It is round, so nobody sees whether it turns.
  h.add(new THREE.TorusGeometry(RING.r, 0.07, 8, 72), HONEY, { grain: 4 }, put(RING.x, RING.y, RING.z, Math.PI / 2)).add(new THREE.TorusGeometry(RING.r, 0.025, 5, 72), BRASS, { k: -1 }, put(RING.x, RING.y + 0.075, RING.z, Math.PI / 2));
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.3; h.add(rod(V(RING.x + Math.cos(a) * RING.r, RING.y, RING.z + Math.sin(a) * RING.r), V(RING.x, 9.2, RING.z), 0.018, 4), 0xcba478); }
}

// ------------------------------------------------------------------ lamps, tabors on the wall, and the band
/** Lamps come on in pairs: the first are lit when he comes in, then two more for each phrase. */
export const LAMPS: [number, number, number, number][] = [[0.55, 3.75, -2.2, 1], [15.85, 3.95, -2.2, 1.05], [2.5, 6.45, -4.1, 1.15], [13.9, 6.6, -4.1, 1.1], [0.6, 6.5, -1.9, 0.9], [15.8, 6.65, -1.9, 0.95], [3.75, 7.45, -5.4, 1], [12.75, 7.45, -5.4, 1]];
export function lamps(h: Heap) {
  LAMPS.forEach(([x, y, z, s], n) => { const id = PART.lamp + n, at: [number, number, number] = [x, 9, z], o = { id, at }, c = C(n % 3 === 1 ? 0xff9a6a : n % 3 ? 0xffd28a : 0xffb45c), g = lathe(Array.from({ length: 15 }, (_, k) => { const u = k / 14; return [0.14 + 0.24 * Math.pow(Math.sin(Math.PI * u), 0.75) + (k % 2 ? 0.012 : 0), -0.33 + 0.66 * u] as [number, number]; }), 20);
    h.add(g, (_x, py, _z, q) => q.copy(c).multiplyScalar(0.7 + 0.5 * Math.exp(-(((py - y + 0.05) * 4) ** 2))), { ...o, k: 1.0 }, put(x, y, z, 0, 0, 0, s)); for (const e of [-1, 1]) h.add(new THREE.CylinderGeometry(0.15, 0.17, 0.07, 12), 0x7a4634, o, put(x, y + e * 0.35 * s, z, 0, 0, 0, s));
    h.add(rod(V(x, 9, z), V(x, y + 0.36 * s, z), 0.016, 4), 0xcba478, { ...o, w: (_x, py) => (py > 8.9 ? 0 : 1) }).add(new THREE.ConeGeometry(0.05, 0.28, 7), 0xb83a34, o, put(x, y - 0.55 * s, z)).add(ball(0.045, 7, 5), BRASS, { ...o, k: -1 }, put(x, y - 0.41 * s, z)); });
}
/** Flat little drums on the wall, one to a bay. Place along the wall, height, size. */
export const TAPS: [number, number, number][] = [[2.5, 2.95, 0.5], [3.5, 3.35, 0.4], [0.6, 6.0, 0.36], [1.5, 2.75, 0.36], [8.5, 2.95, 0.5], [7.5, 3.35, 0.4], [10.4, 6.0, 0.36], [9.5, 2.75, 0.36]].map(([k, y, r]) => [STEPS(k / RIBS), y, r]);
export function taps(h: Heap) {
  TAPS.forEach(([t, y, r], n) => { const w = onWall(t, 0.2), id = PART.tap + n, o = { id, at: [w.p.x, y, w.p.z] as [number, number, number] }, c = C([0xc8584a, 0x3a8a8c, 0xd99a3c, 0x7a5a9c][n % 4]), here = (z: number, rx = 0) => put(w.p.x + w.n.x * z, y, w.p.z + w.n.z * z, rx, w.turn);
    h.add(new THREE.TorusGeometry(r, 0.085, 6, 28), c, { ...o, grain: 4 }, here(0.06)).add(new THREE.RingGeometry(0.001, r, 28, 3), (px, py, pz, q) => { const d = Math.hypot(px - w.p.x, py - y, pz - w.p.z) / r; q.set(0xf2d2a4).lerp(C(0xc87a54), d * d * 0.7); if (d < 0.32 || (d > 0.68 && d < 0.78)) q.copy(c); }, { ...o, k: 0.5, grain: 4 }, here(0.1));
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; h.add(ball(0.03, 5, 3), BRASS, { ...o, k: -1 }, put(w.p.x + Math.cos(a) * r * w.n.z + w.n.x * 0.14, y + Math.sin(a) * r, w.p.z - Math.cos(a) * r * w.n.x + w.n.z * 0.14)); } });
}
/** The keepers of the house: two old beetles, asleep at their drums until there is something to play along with. */
export const BAND: [number, number, number, number, number][] = [[1.42, 0, -3.15, 1.15, 0.3], [15.6, 0, -2.0, 1.2, -0.35]];
export function band(h: Heap) {
  BAND.forEach(([x, y, z, s, turn], n) => {
    const id = PART.band + n, at: [number, number, number] = [x, y + 0.42 * s, z], o = { id, at }, base = new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z).scale(V(s, s, s)), to = (px: number, py: number, pz: number, rx = 0, ry = 0, rz = 0, a = 1, b = a, c = a) => base.clone().multiply(put(px, py, pz, rx, ry, rz, a, b, c)), shell = C(n ? 0x7a3a6a : 0x1f7a7c), edge = C(n ? 0xd86a7a : 0x5fc4a8);
    // A cushion, a round body with folded wings, a face, two feelers with a light at each tip.
    h.add(lathe([[0.001, 0], [0.4, 0], [0.56, 0.1], [0.56, 0.24], [0.42, 0.34], [0.001, 0.36]], 28), (_x, py, _z, c) => c.set(n ? 0x2a7a7c : 0xb83a34).lerp(C(CREAM), Math.abs(py - y - 0.17 * s) < 0.035 ? 0.9 : 0), { grain: 4 }, to(0, 0, 0));
    const dome = new THREE.SphereGeometry(1, 22, 14); h.add(dome, (px, py, _z, c) => { const u = (py - y - 0.36 * s) / s, v = (px - x) / s; c.copy(shell).lerp(edge, Math.max(0, Math.min(1, u * 0.9))); if (Math.abs(((u * 4.2 + Math.abs(v) * 1.4) % 1) - 0.5) < 0.13) c.lerp(C(CREAM), 0.75); }, { ...o, k: 0.08 }, to(0, 0.8, -0.08, 0, 0, 0, 0.47, 0.52, 0.42));
    h.add(new THREE.SphereGeometry(1, 16, 10), 0xf6d9a8, { ...o, k: 0.06 }, to(0, 0.72, 0.1, 0, 0, 0, 0.35, 0.36, 0.3));
    h.add(new THREE.SphereGeometry(1, 20, 14), 0xf9dfb4, { ...o, k: 0.1 }, to(0, 1.33, 0.1, 0, 0, 0, 0.36, 0.31, 0.3)); h.add(new THREE.SphereGeometry(1, 24, 10, 0, TAU, 0, 1.35), shell, { ...o, k: 0.08 }, to(0, 1.36, 0.04, -0.28, 0, 0, 0.4, 0.35, 0.36));
    for (const e of [-1, 1]) { const q = [V(e * 0.14, 1.62, 0.1), V(e * 0.3, 1.86, 0.16), V(e * 0.46, 1.9, 0.2)].map(v => v.applyMatrix4(base)); h.add(rope(q, 0.02 * s, 8, 5), INK, o).add(ball(0.065 * s, 9, 7), 0xffd28a, { ...o, k: 1.6 }, put(q[2].x, q[2].y, q[2].z)); h.add(ball(0.055, 8, 6), 0xf08a72, { ...o, k: 0.1 }, to(e * 0.23, 1.24, 0.34, 0, 0, 0, 1.2, 0.75, 0.5)); }
    h.add(ball(0.04, 8, 6), 0xc8584a, o, to(0, 1.27, 0.4));
    const eyes = V(0, 1.35, 0.36).applyMatrix4(base), eo = { id: PART.eye + n, at: [eyes.x, eyes.y, eyes.z] as [number, number, number] }; for (const e of [-1, 1]) h.add(ball(0.055, 10, 8), INK, eo, to(e * 0.13, 1.35, 0.37, 0, 0, 0, 0.9, 1.25, 0.5)).add(ball(0.016, 6, 4), 0xffffff, { ...eo, k: 0.8 }, to(e * 0.13 + 0.015, 1.385, 0.4));
    // Its drum, held between the knees, and two arms with a soft beater each.
    h.add(lathe([[0.24, 0], [0.3, 0.1], [0.36, 0.34], [0.36, 0.52]], 28), (_x, py, _z, c) => c.set(n ? 0xd99a3c : 0xc8584a).multiplyScalar(0.8 + 0.3 * (py - y) / s), { grain: 2 }, to(0, 0.02, 0.68)).add(new THREE.TorusGeometry(0.36, 0.035, 7, 32), CREAM, { grain: 4 }, to(0, 0.54, 0.68, Math.PI / 2)).add(new THREE.CircleGeometry(0.35, 28), 0xffe2b8, { k: 0.12, grain: 4 }, to(0, 0.56, 0.68, -Math.PI / 2));
    for (const e of [0, 1]) { const m = e ? 1 : -1, sh = V(m * 0.36, 0.98, 0.18).applyMatrix4(base), ao = { id: PART.arm + n * 2 + e, at: [sh.x, sh.y, sh.z] as [number, number, number] }, a = V(m * 0.36, 0.98, 0.18).applyMatrix4(base), b = V(m * 0.5, 0.8, 0.5).applyMatrix4(base), c = V(m * 0.12, 0.72, 0.72).applyMatrix4(base); h.add(rope([a, a.clone().lerp(b, 0.5), b], 0.05 * s, 6, 6), INK, ao).add(ball(0.075 * s, 9, 7), 0xf9dfb4, ao, put(b.x, b.y, b.z)).add(rod(b, c, 0.022 * s, 6), HONEY, ao).add(ball(0.095 * s, 10, 8), 0xb83a34, { ...ao, k: 0.1 }, put(c.x, c.y, c.z)); }
  });
}
/** Things that only make the corner cosy: a stool with a teapot and two cups by the door, a basket of beaters, cushions. */
export function cosy(h: Heap) {
  const tx = 15.75, tz = -0.55; h.add(new THREE.CylinderGeometry(0.44, 0.4, 0.09, 28), (x, y, z, c) => c.set(OAK).lerp(C(HONEY), noise(x * 3, y * 3, z * 3)), { grain: 1 }, put(tx, 0.1, tz)); for (let k = 0; k < 3; k++) h.add(ball(0.06, 7, 5), HONEY, {}, put(tx + Math.cos(k * 2.1) * 0.3, 0.05, tz + Math.sin(k * 2.1) * 0.3));
  h.add(lathe([[0.001, 0], [0.13, 0], [0.21, 0.09], [0.225, 0.18], [0.16, 0.28], [0.07, 0.31], [0.001, 0.31]], 22), 0xe8cfa4, {}, put(tx - 0.12, 0.145, tz - 0.04)).add(ball(0.04, 8, 6), 0xb83a34, {}, put(tx - 0.12, 0.49, tz - 0.04)).add(rope([V(tx - 0.3, 0.27, tz), V(tx - 0.41, 0.34, tz), V(tx - 0.45, 0.45, tz)], 0.032, 8, 6), 0xe8cfa4).add(new THREE.TorusGeometry(0.09, 0.022, 6, 16), 0xb83a34, {}, put(tx + 0.1, 0.32, tz - 0.04)); for (const d of [0.14, 0.31]) h.add(lathe([[0.001, 0], [0.045, 0], [0.08, 0.11], [0.066, 0.11], [0.04, 0.03]], 14), d < 0.2 ? 0x3a8a8c : 0xe0a040, {}, put(tx + d, 0.145, tz + 0.3 - d * 0.6));
  const bx = 3.35, bz = -5.15; h.add(lathe([[0.001, 0], [0.3, 0], [0.4, 0.3], [0.42, 0.62], [0.37, 0.62], [0.34, 0.3]], 24), (_x, y, _z, c) => c.set(0xc99a5c).multiplyScalar(Math.floor(y * 14) % 2 ? 0.72 : 1), { grain: 1 }, put(bx, 0, bz)); for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, t = V(bx + Math.cos(a) * 0.42, 1.05 + 0.2 * Math.sin(k * 5), bz + Math.sin(a) * 0.3); h.add(rod(V(bx + Math.cos(a) * 0.12, 0.2, bz + Math.sin(a) * 0.1), t, 0.026, 6), HONEY).add(ball(0.11, 10, 8), TONES[k % 5], { k: 0.1 }, put(t.x, t.y, t.z)); }
}
