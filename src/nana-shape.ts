/** The shape of Nana Fathom: a shell that winds up like a street, a lighthouse on top, and the foot she goes on, broad and soft as a petticoat. Numbers in the units of the game, her middle at the origin, her foot at 0, looking along +x.
 * `wall` says where her shell is at a turn and a height, `front` where it is behind a point of the picture: whatever stands or hangs on her asks one of the two. She is moved by nana.ts, painted by nana-mat.ts. */
import * as THREE from 'three';
import { noise } from './art';
import { Kit, type Tint } from './worlds/town-kit';
import { C } from './worlds/fathom-look';

export type P = number[];
const TAU = Math.PI * 2, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** What nana-mat.ts paints. */
export const SKIN = 0, WHORL = 1, HEMS = 2, WOOL = 3, PANE = 4, PEARL = 5, BAND = 6, GLASS = 7, FACE = 8, TIN = 9, WOOD = 10, BUD = 11;

/** A Kit whose rows carry what the painter wants to know, and whose colours run smoothly from point to point. */
export class Skin extends Kit {
  rows(rows: P[][], at: (i: number, j: number) => [number, number], col: Tint, kind: number, glow: number | ((i: number, j: number) => number) = 0, round = false) {
    const c = new THREE.Color(), n = rows[0].length, L = round ? n : n - 1, from = this.k.length / 4; this.grid(rows, 0xffffff, kind, 0, round); let v = from;
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < L; i++) for (const [y, x] of [[j, i], [j, i + 1], [j + 1, i + 1], [j, i], [j + 1, i + 1], [j + 1, i]]) {
      const [a, b] = at(x, y); this.k[v * 4 + 1] = typeof glow === 'number' ? glow : glow(x, y); this.k[v * 4 + 2] = a; this.k[v * 4 + 3] = b; c.set(typeof col === 'function' ? col(x % n, y) : col); this.c[v * 3] = c.r; this.c[v * 3 + 1] = c.g; this.c[v * 3 + 2] = c.b; v++;
    }
  }
}

/** How high the seam between two turns lies. `T`: turns since the seam at the first landing, from her head round the front to her tail. It climbs steeply over the front and lies nearly flat at the sides, where the landings are. */
export const seam = (T: number) => { const t = T - 0.02 + 0.123 * Math.sin(TAU * (T - 0.25)); return t <= 1 ? 4.5 + 11.4 * t : 15.9 + 21.4 * (1 - Math.pow(0.6, t - 1)); };
/** Half as wide as she is at that turn. */
export const girth = (T: number) => 13.2 * Math.pow(0.718, T);
const FLAT = 0.68, POW = 2 / 2.35, bow = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), POW);
/** Round her at a turn: she is not as deep as she is wide, less so towards the top. */
export const round = (T: number, r: number): [number, number] => { const a = T * TAU, f = FLAT + 0.27 * clamp((T - 0.6) / 2.4); return [bow(Math.cos(a)) * r, bow(Math.sin(a)) * r * f]; };
/** One turn from seam to seam, how wide and how far up: tucked in below, round, a shoulder, and on the shoulder a street. */
const SIDE: P[] = [[0.93, 0], [0.945, 0.03], [0.978, 0.12], [1.006, 0.24], [1.022, 0.37], [1.022, 0.5], [1.008, 0.62], [0.98, 0.73], [0.94, 0.82], [0.9, 0.885], [0.86, 0.925], [0.83, 0.94], [0.82, 0.955], [0.79, 0.957], [0.68, 0.96], [0.64, 0.985]];
export const STREET = 11;
/** A point of her shell: turn, and how far up from one seam to the next, 0 to 1. */
export function wall(T: number, g: number, out = 0): P {
  let i = 0; while (i < SIDE.length - 2 && SIDE[i + 1][1] < g) i++; const a = SIDE[i], b = SIDE[i + 1], k = clamp((g - a[1]) / (b[1] - a[1] || 1)), f = a[0] + (b[0] - a[0]) * k, y0 = seam(T), y1 = seam(T + 1), [x, z] = round(T, girth(T) * f + out); return [x, y0 + (y1 - y0) * g, z];
}
/** Which way her shell looks at a turn, as an angle for `Kit.push`: 0 looks at us. */
export const facing = (T: number) => { const [a, b] = round(T - 0.004, 10), [c, d] = round(T + 0.004, 10); return Math.atan2(d - b, a - c); };
/** The place on her front behind the point (x, y): its turn, how far up, and how deep it lies. `null` beside her. */
export function front(x: number, y: number): { T: number; g: number; z: number } | null {
  let best: { T: number; g: number; z: number } | null = null, off = 0.35; for (let w = -1; w < 4; w++) for (let i = 0; i <= 200; i++) { const T = w + (i / 200) * 0.5, y0 = seam(T), y1 = seam(T + 1), g = (y - y0) / (y1 - y0); if (g < 0 || g > 1) continue; const p = wall(T, g), d = Math.abs(p[0] - x); if (d < off) { off = d; best = { T, g, z: p[2] }; } } return best;
}

/** Her shell. `per`: how many slices to a turn. */
export function whorls(k: Skin, per = 72, from = -1.1, to = 2.86) {
  const n = Math.round((to - from) * per), at = (i: number) => to - (i / n) * (to - from);
  k.rows(SIDE.map(([f, g]) => Array.from({ length: n + 1 }, (_, i) => { const T = at(i), y0 = seam(T), y1 = seam(T + 1), soft = g > 0.93 ? 1 : 1 + 0.008 * Math.sin(T * 31) * Math.sin(g * 9), [x, z] = round(T, girth(T) * f * soft); return [x, y0 + (y1 - y0) * g, z]; })), (i, j) => [at(i), SIDE[j][1]], (_i, j) => (j >= STREET ? 0xd8b8a8 : C.shell), WHORL);
}
/** Which of her landings the height y belongs to, 0 to 2, or 3 above them all: what he sees from there lights up with it. */
export const storeyAt = (y: number) => (y < 9.4 ? 0 : y < 15.4 ? 1 : y < 21.6 ? 2 : 3);
/** The windows of her shell, storey by storey from below: where each one is and how large. */
export interface Hole { T: number; g: number; w: number; h: number; storey: number; p: P; ry: number }
export function windows(): Hole[] {
  const out: Hole[] = []; for (let w = -1; w < 3; w++) { const n = [9, 8, 7, 6][w + 1]; for (let i = 0; i < n; i++) { const T = w + 0.015 + ((i + 0.5) / n) * 0.47, s = Math.pow(0.8, Math.max(0, T)), g = w < 0 ? 0.55 : 0.5, p = wall(T, g, 0.02), h = 2.3 * s; if (p[1] < 3.75) continue; out.push({ T, g, w: 1.45 * s, h, storey: storeyAt(p[1]), p, ry: facing(T) }); } } return out;
}
/** One window with its frame: round above, a sill with a wave in it. `aK`: PANE, which storey, across and up. */
export function hole(k: Skin, o: Hole, frame = C.tower) {
  const { w, h } = o, W = w / 2, N = 8, y = -h / 2, z = 0.27, e = -0.5, seed = (((o.T * 7.13) % 1) + 1) % 1;
  const rim = (d: number): P[] => [[-W - d, y - d * 0.4], ...Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * (1 - i / N); return [Math.cos(a) * (W + d), y + h - W + Math.sin(a) * (W + d)]; }), [W + d, y - d * 0.4]], a = rim(0.01), b = rim(0.2);
  k.push(o.p[0], o.p[1], o.p[2], o.ry);
  for (let i = 0; i + 1 < a.length; i++) { const [p, q, r, s] = [a[i], a[i + 1], b[i], b[i + 1]]; k.quad([[p[0], p[1], z], [q[0], q[1], z], [s[0], s[1], z], [r[0], r[1], z]], frame, PEARL); k.quad([[r[0], r[1], z], [s[0], s[1], z], [s[0], s[1], e], [r[0], r[1], e]], frame, PEARL, 0, 0.8); k.quad([[p[0], p[1], 0.1], [q[0], q[1], 0.1], [q[0], q[1], z], [p[0], p[1], z]], frame, PEARL, 0, 0.6); }
  k.box(frame, w + 0.62, 0.16, 0.5, 0, y - 0.18, 0.12, PEARL);
  const top = a.slice(1, -1); k.rows([top.map(q => [q[0], y, 0.13]), top.map(q => [q[0], q[1], 0.13])], (i, j) => [(top[i][0] + W) / w, j ? (top[i][1] - y) / h : 0], 0xffffff, PANE, o.storey + 0.02 + 0.96 * seed); k.pop();
}

/** Where her shell sits on her: a soft roll of skin round the foot of it, and a rim of mother of pearl where the street comes down to her neck. */
export function collar(k: Skin, near: boolean) {
  const n = near ? 120 : 44, M = near ? 10 : 6; k.rows(Array.from({ length: M + 1 }, (_, j) => { const b = (j / M) * 4.1 - 1.35; return Array.from({ length: n + 1 }, (_, i) => { const T = -0.4 - (i / n) * 0.72, a = T * TAU, r = girth(-0.52 - 0.46 * clamp((-0.4 - T) / 0.6)) * 1.03 + 0.95 * Math.cos(b) * (1 + 0.1 * Math.sin(T * 60)), [x, z] = round(T, r); return [x + 0 * a, 0.95 + 1.0 * Math.sin(b) + 0.5 * Math.sin((i / n) * 3.1) + 0.12 * Math.sin(T * 47), z]; }); }), (i, j) => [i / n, j / M], C.skin, SKIN);
}

/** Her foot. The edge of it is a floor he walks on, from `HEM.x0` to `HEM.x1`, at 0 and level as far as `HEM.z`; there it falls into the water in folds. */
export const HEM = { x0: -27.5, x1: 20.5, z: 14.2 };
/** How far the hem reaches towards us at x, and how high her back is there. */
const reach = (x: number) => { const l = clamp((x - HEM.x0) / 4.5), r = clamp((HEM.x1 - x) / 5); return HEM.z * Math.sqrt(Math.max(0, 1 - (1 - l) ** 2)) ** 0.8 * Math.sqrt(Math.max(0, 1 - (1 - r) ** 2)); };
const back = (x: number) => 0.4 + 2.7 * Math.pow(Math.sin(Math.PI * clamp((x - HEM.x0 - 1) / 46) * 0.92), 0.8);
export function foot(k: Skin, nx = 110) {
  const X = (i: number) => HEM.x0 + 0.02 + (i / nx) * (HEM.x1 - HEM.x0 - 0.04), silver = new THREE.Color(0xaab2ec), rose = new THREE.Color(0xf0a8a8), skin = new THREE.Color(C.skin), c = new THREE.Color();
  // From the middle of her back down to us: back, slope, the level edge, and its folds.
  const prof: ((x: number) => P)[] = [], fold = (x: number, q: number) => q * (0.42 * Math.sin(x * 1.35 + 0.8 * Math.sin(x * 0.31)) + 0.12 * Math.sin(x * 3.1 + 1));
  for (const u of [0, 0.2, 0.4, 0.56, 0.68, 0.76, 0.82]) prof.push(x => [x, back(x) * Math.sqrt(Math.max(0, 1 - (u / 0.84) ** 2.4)) + 0.02, reach(x) * u]);
  for (const u of [0.86, 0.9, 0.95, 0.985]) prof.push(x => [x, 0, reach(x) * u]);
  for (const [out, dn] of [[0.0, 0.02], [0.18, 0.12], [0.26, 0.34], [0.2, 0.7], [0.22, 1.15], [0.34, 1.6], [0.4, 1.95]]) prof.push(x => [x, -dn - (dn > 1.8 ? 0.16 * Math.sin(x * 1.35 + 0.8 * Math.sin(x * 0.31) + 1.2) : 0), reach(x) + out + fold(x, clamp(dn / 1.6))]);
  for (const side of [1, -1]) { const rows = prof.map(f => Array.from({ length: nx + 1 }, (_, i) => { const p = f(X(i)); return [p[0], p[1], p[2] * side]; })), J = rows.length - 1; if (side > 0) rows.reverse();
    k.rows(rows, (i, j) => [X(i), side > 0 ? (J - j) / J : j / J], (_i, j) => { const q = side > 0 ? J - j : j; return c.copy(skin).lerp(rose, clamp((q - 2) / 4)).lerp(silver, clamp((q - 5) / 3)).getHex(); }, HEMS); }
}

/** The lighthouse: where it stands, up to the gallery, the lamp, the cap. */
export const LIGHT = { y: 28.2, gallery: 36.6, lamp: 38.3, cap: 39.7, top: 43 };
export function lighthouse(k: Skin, seg = 28) {
  const { y, gallery: g } = LIGHT, H = g - y, r = (q: number) => 3.3 - 1.45 * Math.pow(q, 0.75); k.turn(C.shell, [[4.6, y - 2.4], [4.2, y - 0.9], [3.5, y - 0.1], [3.3, y + 0.05]], 0, 0, 0, seg, PEARL);
  const N = 14; k.rows(Array.from({ length: N + 1 }, (_, j) => Array.from({ length: seg }, (_, i) => { const a = (i / seg) * TAU, q = j / N; return [Math.sin(a) * r(q), y + q * H, Math.cos(a) * r(q)]; })), (i, j) => [i / seg, j / N], C.tower, BAND, 0, true);
  k.turn(C.tower, [[1.85, g - 0.5], [2.7, g - 0.1], [2.75, g + 0.12], [1.5, g + 0.14]], 0, 0, 0, seg, PEARL); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; k.beam(C.roofs[0], [Math.sin(a) * 2.6, g + 0.1, Math.cos(a) * 2.6], [Math.sin(a) * 2.6, g + 0.95, Math.cos(a) * 2.6], 0.045, 0.045, 5, TIN); } for (const h of [0.55, 0.95]) k.rope(C.roofs[0], Array.from({ length: 25 }, (_, i) => [Math.sin((i / 24) * TAU) * 2.6, g + h, Math.cos((i / 24) * TAU) * 2.6]), 0.05, 40, 5, TIN);
  k.turn(C.tower, [[1.5, g + 0.1], [1.5, g + 0.42], [1.35, g + 0.45]], 0, 0, 0, seg, PEARL); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; k.beam(C.roofs[0], [Math.sin(a) * 1.42, g + 0.4, Math.cos(a) * 1.42], [Math.sin(a) * 1.42, LIGHT.cap, Math.cos(a) * 1.42], 0.06, 0.06, 5, TIN); }
}
/** Her cap: a red roof, but it hangs over like a nightcap, with a ball at its end. The foot of it at the origin. */
export function cap(k: Skin, seg = 26) {
  const N = 12, c = [[0, 0], [0, 1.1], [-0.25, 2.1], [-1.0, 2.75], [-1.9, 2.5], [-2.35, 1.75]].map(q => new THREE.Vector3(q[0], q[1], 0)), cv = new THREE.CatmullRomCurve3(c), rows: P[][] = [];
  for (let j = 0; j <= N; j++) { const q = j / N, p = cv.getPoint(q), t = cv.getTangent(q), n = new THREE.Vector3(t.y, -t.x, 0), R = j === 0 ? 1.95 : (1.85 - 0.1) * Math.pow(1 - q, 0.85) + 0.12; rows.push(Array.from({ length: seg }, (_, i) => { const a = (i / seg) * TAU, wob = 1 + 0.03 * Math.sin(a * 6 + q * 5); return [p.x + n.x * Math.sin(a) * R * wob, p.y + n.y * Math.sin(a) * R * wob, Math.cos(a) * R * wob]; })); }
  k.rows(rows, (i, j) => [i / seg, j / N], C.roofs[0], WOOL, 0.3, true); k.turn(C.tower, [[1.7, -0.12], [2.05, -0.1], [2.12, 0.1], [2.0, 0.28], [1.7, 0.3]], 0, 0, 0, seg, WOOL); k.ball(0xffc860, 0.36, -2.42, 1.4, 0, TIN);
}
/** Barnacles that have settled on her, in heaps near the water. */
export function barnacles(k: Skin, heaps = 7) {
  for (let h = 0; h < heaps; h++) for (let i = 0; i < 9; i++) { const a = i * 2.4 + h, d = 0.012 * Math.sqrt(i), T = -0.96 + (h / heaps) * 0.44 + Math.cos(a) * d * 0.6, g = 0.44 + 0.05 * Math.sin(h * 4.1) + Math.sin(a) * d * 2.6, p = wall(T, g, 0), s = (0.20 - 0.014 * i) * (0.8 + 0.4 * noise(h * 3 + i, 5)); k.push(p[0], p[1], p[2], facing(T), s).tilt(Math.PI / 2, 0); k.turn(i % 4 ? 0xf0d8c4 : 0xe0a8b8, [[1.1, -0.2], [0.85, 0.5], [0.52, 0.9], [0.4, 0.88], [0.3, 0.55], [0.01, 0.5]], 0, 0, 0, 8, PEARL); k.pop(); }
}
