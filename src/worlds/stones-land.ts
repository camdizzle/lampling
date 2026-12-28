/** The plain the stars came down on: soft pale dust full of dents, cut open along the path so that one sees what lies in it, and heaps of round grey stones to the edge of the world. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { C, Card, Cards, HUE, boulder, clamp, grounds, lerp, smooth, stoneMat, topOf } from './stones-kit';

const FRONT = 1.3, DEEP = -30, BACK_Z = -150;
const DEPTHS = [FRONT, 1.0, 0.4, -0.6, -1.6, -2.6, -3.6, -4.4, -5.2, -6, -6.8, -7.6, -8.5, -9.4, -10.4, -11.5, -12.7, -14, -15.4, -17, -18.8, -20.8, -23, -25.5, -28.5, -32, -36, -41, -47, -54, -63, -75, -92, -115, BACK_Z];
/** The front edge wanders a little, as dust does. */
const edge = (x: number) => FRONT + 0.16 * (noise(x * 0.45, 3) - 0.5) + 0.05 * (noise(x * 2.1, 8) - 0.5);
interface Stretch { x0: number; x1: number; y: number }
interface Dent { x: number; z: number; r: number; d: number }
interface Rock { x: number; y: number; z: number; rx: number; ry: number; rz: number }
let S: Stretch[] = [], dents: Dent[] = [], cells = new Map<number, Dent[]>(), rocks: Rock[] = [];
/** What the plain is like far from the path: a slow swell that follows the land. */
const KNOTS: [number, number][] = [[-60, 0.4], [14, -0.2], [24, 0.6], [40, 4.6], [62, 4.4], [80, 2.2], [130, 2.2], [150, 0.9], [160, -0.6], [192, -0.4], [206, 1.6], [216, 4.2], [300, 4.4]];
const plain = (x: number) => { let i = 0; while (i < KNOTS.length - 2 && x > KNOTS[i + 1][0]) i++; const [a, b] = [KNOTS[i], KNOTS[i + 1]]; return lerp(a[1], b[1], smooth(x, a[0], b[0])); };
const far = (x: number, z: number) => plain(x + z * 0.25) + (noise(x * 0.055, z * 0.055, 2) - 0.5) * 3.4 * smooth(-z, 5, 30) + (noise(x * 0.17, z * 0.2, 7) - 0.5) * 0.7;
/** A round dent with a raised rim, as a falling star leaves it. */
function dent(x: number, z: number) {
  let y = 0; const c = Math.floor(x / 12), list = cells.get(c); if (!list) return 0;
  for (const q of list) { const dx = x - q.x, dz = (z - q.z), t = Math.sqrt(dx * dx + dz * dz) / q.r; if (t > 1.7) continue; y += q.d * (t < 1 ? (t * t * t * 1.32 - 1) : 0.32 * Math.pow(1 - (t - 1) / 0.7, 2.2)); }
  return y;
}
const calm = (z: number) => smooth(-z, 2.2, 5.5);
const heightOn = (s: Stretch, x: number, z: number) => lerp(s.y, far(x, z), smooth(-z, 3.4, 20)) + dent(x, z) * calm(z);
/** The edges of the cracks run together behind the path. */
const shut = (z: number) => smooth(-z, 5, 27);
const left = (i: number, z: number) => { const s = S[i], p = S[i - 1]; return p && s.x0 - p.x1 > 0.1 ? lerp(s.x0, (s.x0 + p.x1) / 2, shut(z)) : s.x0; };
const right = (i: number, z: number) => { const s = S[i], n = S[i + 1]; return n && n.x0 - s.x1 > 0.1 ? lerp(s.x1, (n.x0 + s.x1) / 2, shut(z)) : s.x1; };
/** Height of the ground at a place, or null over a crack. */
export function landY(x: number, z: number): number | null {
  if (!S.length) survey();
  if (x < S[0].x0) return heightOn(S[0], x, z); if (x > S[S.length - 1].x1) return heightOn(S[S.length - 1], x, z);
  for (let i = 0; i < S.length; i++) if (x >= left(i, z) && x <= right(i, z)) return heightOn(S[i], x, z); return null;
}
/** Whether the sun reaches this place of the plain: other parts of it, or a stone, may be in the way. 0 it does, 1 it does not. */
const SUN = new THREE.Vector3(-11, 20, 17).normalize();
function shaded(x: number, y: number, z: number) {
  let least = 1; for (let t = 0.5; t < 11; t += 0.5 + t * 0.12) { const h = landY(x + SUN.x * t, z + SUN.z * t); if (h === null) continue; least = Math.min(least, 0.5 + (y + SUN.y * t - h) * 1.6 / (0.6 + 0.1 * t)); if (least < 0) return 1; }
  return 1 - least;
}
function rockShade(x: number, y: number, z: number, near: Rock[]) {
  let s = 0; for (const q of near) { const ox = (x - q.x) / q.rx, oy = (y - q.y) / q.ry, oz = (z - q.z) / q.rz, dx = SUN.x / q.rx, dy = SUN.y / q.ry, dz = SUN.z / q.rz, a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz; if (b > 0) continue; const d = Math.sqrt(Math.max(0, ox * ox + oy * oy + oz * oz - (b * b) / a)); s = Math.max(s, clamp(0.5 + (1 - d) * 1.6, 0, 1)); }
  return s;
}

function survey() {
  S = []; for (const o of grounds()) { const y = topOf(o); if (y > 12) continue; const p = S[S.length - 1]; if (p && p.y === y && Math.abs(p.x1 - o.x) < 0.01) p.x1 = o.x + o.w; else S.push({ x0: o.x, x1: o.x + o.w, y }); }
  const r = rng(41); dents = []; cells = new Map();
  const put = (x: number, z: number, q: number, d = 0.30) => { if (dents.some(o => Math.hypot(o.x - x, o.z - z) < (o.r + q) * 1.25)) return; dents.push({ x, z, r: q, d: q * d }); };
  // A few great ones first, then ever smaller ones between them.
  for (const [x, z, q] of [[4, -27, 9], [47, -30, 10], [92, -23, 7.5], [121, -34, 12], [160, -30, 9], [189, -24, 8], [226, -32, 11], [-28, -30, 9], [262, -26, 8]]) put(x, z, q, 0.24);
  for (let i = 0; i < 260; i++) { const z = -lerp(7, 80, Math.pow(r(), 1.5)); put(-50 + r() * 350, z, lerp(1.1, 3.6, r() * r()) * (1 + -z * 0.02)); }
  for (let i = 0; i < 420; i++) put(-40 + r() * 330, -lerp(4.4, 26, r()), 0.45 + 0.65 * r());
  for (const d of dents) for (let c = Math.floor((d.x - d.r * 1.7) / 12); c <= Math.floor((d.x + d.r * 1.7) / 12); c++) { const b = cells.get(c); if (b) b.push(d); else cells.set(c, [d]); }
}

const grey = (r: () => number) => C(0).copy(HUE.dark).lerp(HUE.light, 0.25 + 0.6 * r());
/** A stone as round as time has made it, with the sun's own shade on it. */
const lay = (h: Card, q: Rock, seed: number, c: THREE.Color, star: number, cols = 12, rows = 7, turn = 0, tilt = 0) => boulder(h, q.x, q.y, q.z, q.rx, q.ry, q.rz, seed, (_p, d) => { d.c.copy(c); d.a = 0; d.b = star; d.d = seed; }, cols, rows, turn, tilt);

export function land(into: THREE.Object3D) {
  survey(); rocks = []; const r = rng(7), stones = new Cards(30), small = new Cards(60);
  // Heaps to the edge of the world. None stands so near that it could be taken for one of his.
  const heapAt = (x: number, z: number, size: number, many: number) => {
    const y0 = landY(x, z); if (y0 === null) return; for (let i = 0; i < many; i++) { const lv = i < many * 0.55 ? 0 : i < many * 0.87 ? 1 : 2, w = size * (0.62 - 0.12 * lv) * (0.75 + 0.5 * r()), spread = size * (1.55 - 0.62 * lv), px = x + (r() * 2 - 1) * spread, pz = z + (r() * 2 - 1) * spread * 0.55, ry = w * (0.52 + 0.2 * r()), y = (landY(px, pz) ?? y0) + ry * 0.72 + lv * size * 0.66; rocks.push({ x: px, y, z: pz, rx: w, ry, rz: w * (0.8 + 0.3 * r()) }); }
  };
  for (const [x, z, s, n] of [[-9, -11, 1.0, 7], [13, -15, 1.5, 11], [31, -19, 2.0, 12], [46, -12, 0.9, 6], [60, -17, 1.6, 10], [78, -28, 3.1, 14], [97, -14, 1.1, 7], [112, -21, 1.9, 11], [131, -13, 0.9, 6], [147, -22, 2.2, 12], [170, -40, 4.2, 15], [185, -16, 1.2, 7], [204, -20, 1.8, 10], [222, -14, 1.0, 7], [238, -24, 2.6, 13], [-26, -22, 2.4, 11], [258, -18, 1.8, 9]] as const) heapAt(x, z, s, n);
  for (let i = 0; i < 46; i++) { const z = -lerp(20, 74, r()); heapAt(-45 + r() * 340, z, 0.7 + -z * 0.028 * (0.6 + r()), 3 + Math.floor(r() * 5)); }
  for (let i = 0; i < 150; i++) { const x = -40 + r() * 330, z = -lerp(3.6, 34, Math.pow(r(), 1.3)), y = landY(x, z), w = 0.14 + 0.42 * r() * r() * (1 - z * 0.03); if (y !== null) rocks.push({ x, y: y + w * 0.32, z, rx: w, ry: w * 0.62, rz: w * 0.9 }); }
  rocks.forEach((q, i) => { const near = q.z > -24; lay((near ? stones : small).at(q.x), q, i * 0.37, grey(r), r() < 0.5 ? 1 : 0, near ? 14 : 10, near ? 8 : 6, r() * 6, (r() - 0.5) * 0.5); });
  const byCell = new Map<number, Rock[]>(); for (const q of rocks) for (let c = Math.floor((q.x - q.rx - 1) / 8); c <= Math.floor((q.x + q.rx + 9) / 8); c++) { const b = byCell.get(c); if (b) b.push(q); else byCell.set(c, [q]); }

  // The plain itself, from the path to the edge of the world.
  const tops = new Cards(48), face = new Cards(48);
  const sheet = (i: number, x0: (z: number) => number, x1: (z: number) => number, n: number, zs: number[], path = 1) => {
    const s = S[i], m = zs.length - 1, h = tops.at((x0(0) + x1(0)) / 2);
    h.sheet(n, m, (u, v, p) => { const z = zs[Math.round(v * m)], x = lerp(x0(z), x1(z), u); p.set(x, heightOn(s, x, z), z === FRONT ? edge(x) : z); }, (_u, _v, p, d) => {
      d.c.set(0xffffff); const y = p.y, near = byCell.get(Math.floor(p.x / 8)) ?? []; d.a = p.z > -5.5 ? 0 : Math.max(shaded(p.x, y + 0.04, p.z), rockShade(p.x, y, p.z, near.filter(q => Math.abs(q.z - p.z) < 14))); d.b = y; d.d = p.z > 0.9 ? edge(p.x) - p.z : 9; d.e = path * (1 - smooth(-p.z, 0.4, 2.4));
    });
  };
  const at = (v: number) => () => v, first = S[0], last = S[S.length - 1];
  const parts = (i: number, x0: (z: number) => number, x1: (z: number) => number) => { const w = x1(0) - x0(0), k = Math.max(1, Math.round(w / 40)); for (let q = 0; q < k; q++) { const a = (z: number) => lerp(x0(z), x1(z), q / k), b = (z: number) => lerp(x0(z), x1(z), (q + 1) / k); sheet(i, a, b, Math.max(4, Math.round(w / k / 0.55)), DEPTHS.slice(0, 26)); sheet(i, a, b, Math.max(3, Math.round(w / k / 1.5)), DEPTHS.slice(25)); } };
  parts(0, at(first.x0 - 60), at(first.x0)); S.forEach((_, i) => parts(i, z => left(i, z), z => right(i, z))); parts(S.length - 1, at(last.x1), at(last.x1 + 70));
  // Its cut edge, and the walls between one level and the next.
  const cut = (x0: number, x1: number, y: number, y0 = DEEP) => { const n = Math.max(1, Math.round((x1 - x0) / 0.7)), ys = [0, 0.12, 0.26, 1.4, 4, 9, y - y0].filter(q => q <= y - y0), m = ys.length - 1; face.at((x0 + x1) / 2).sheet(n, m, (u, v, p) => { const x = lerp(x0, x1, u), q = ys[Math.round((1 - v) * m)]; p.set(x, y - q, edge(x) - (q < 0.05 ? 0.05 : q > 0.2 && q < 0.3 ? 0.03 : 0) + 0.10 * (noise(x * 0.7, (y - q) * 0.8) - 0.5) * smooth(q, 0.3, 1.4)); }, (_u, _v, p, d) => { d.c.set(0xffffff); d.d = y - p.y; }); };
  const wall = (x: (z: number) => number, top: (z: number) => number, low: (z: number) => number, right: boolean) => { const zs = DEPTHS.slice(0, 27).reverse(), m = zs.length - 1; for (const [k0, k1] of [[0, 0.24], [0.24, 99]]) face.at(x(0)).sheet(m, k0 ? 6 : 1, (u, v, p) => { const z = zs[right ? m - Math.round(u * m) : Math.round(u * m)], t = top(z), a = Math.max(low(z), t - k1), b = Math.max(low(z), t - k0); p.set(x(z), lerp(a, b, v), z === FRONT ? edge(x(z)) : z); }, (_u, _v, p, d) => { d.c.set(0xffffff); d.d = top(p.z) - p.y; }); };
  cut(first.x0 - 60, first.x0, first.y); for (const s of S) cut(s.x0, s.x1, s.y); cut(last.x1, last.x1 + 70, last.y);
  S.forEach((s, i) => { const n = S[i + 1]; if (!n) return; const a = (z: number) => heightOn(s, right(i, z), z), b = (z: number) => heightOn(n, left(i + 1, z), z), low = () => DEEP;
    if (n.x0 - s.x1 > 0.1) { wall(z => right(i, z), a, low, true); wall(z => left(i + 1, z), b, low, false); } else if (s.y > n.y) wall(at(s.x1), a, b, true); else wall(at(n.x0), b, a, false); });
  // Stones that stick out of the cut.
  for (let x = -40; x < last.x1 + 40; x += 1.1 + r() * 2.2) { const s = S.find(q => x >= q.x0 + 0.6 && x < q.x1 - 0.6); if (!s) continue; const w = 0.22 + 0.75 * r() * r(), y = s.y - 0.75 - w - r() * 5.2 * (0.4 + r()); lay(stones.at(x), { x, y, z: edge(x) - w * 0.25, rx: w, ry: w * (0.55 + 0.2 * r()), rz: w * 0.62 }, x * 0.7, grey(r), 1, 12, 7, 0, (r() - 0.5) * 0.9); }

  const T = stoneMat({ cut: 'top', bent: true, side: THREE.DoubleSide }), F = stoneMat({ cut: 'face', bent: true, side: THREE.DoubleSide }), R = stoneMat({ cut: 'rock', bent: true });
  tops.build(T, into, false, 6); face.build(F, into, true, 6); stones.build(R, into, true, 4); small.build(R, into, false, 12);
}
