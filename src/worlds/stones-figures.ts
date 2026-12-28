/** What the heaps were: a spoon, a little boat, a snail with a house on its back. Each is drawn once, as an old engraver drew the skies, and hangs in the window as big as a church: behind the land, in front of the night, one star for each stone. */
import * as THREE from 'three';
import { NIGHT_GLSL, U } from '../art';
import { NOISE, TAIL } from './noon-kit';
import { C, TAU, clamp, lerp, smooth } from './stones-kit';

type P = [number, number];
/** What a line does while the figure is up. pivot: the point it swings on. */
const OAR = 1, WAVE = 2, FLAG = 3, PUFF = 4, HORN = 5;
interface Pen { w?: number; c?: THREE.Color; /** when it is drawn, 0..1 */ at?: [number, number]; move?: number; pivot?: P }
const INK = { line: C(0xdfe4ff).multiplyScalar(0.80), fine: C(0x8c9fe0).multiplyScalar(0.62), gold: C(0xffc65e).multiplyScalar(0.95), body: C(0x2a3a86).multiplyScalar(0.36), lamp: C(0xffb03c).multiplyScalar(1.5) };

/** A soft curve through some points. */
function curve(p: P[], n = 8, closed = false): P[] {
  const out: P[] = [], m = p.length, g = (i: number) => (closed ? p[(i + m) % m] : p[clamp(i, 0, m - 1)]), k = closed ? m : m - 1;
  for (let i = 0; i < k; i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v)) as P); } }
  out.push(closed ? [...out[0]] : [...p[m - 1]]); return out;
}
const spin = (p: P, a: number, o: P = [0, 0]): P => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
const ring = (x: number, y: number, r: number, n = 24, k = 1): P[] => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r * k]);

/** Collects lines, tints and stars into one mesh. */
class Plate {
  pos: number[] = []; side: number[] = []; line: number[] = []; color: number[] = []; move: number[] = []; index: number[] = []; stars: P[] = [];
  private put(x: number, y: number, sx: number, sy: number, edge: number, at: number, w: number, kind: number, c: THREE.Color, move = 0, pivot: P = [0, 0]) { this.pos.push(x, y, 0); this.side.push(sx, sy); this.line.push(edge, at, w, kind); this.color.push(c.r, c.g, c.b); this.move.push(move, ...pivot); return this.pos.length / 3 - 1; }
  /** A line that swells and thins as a graver's does; `swell` gives its width along the way. */
  draw(p: P[], o: Pen = {}, swell: (t: number) => number = t => 0.35 + 0.65 * Math.sin(Math.PI * clamp(t, 0.02, 0.98)) ** 0.5) {
    const n = p.length, w = o.w ?? 0.007, [a, b] = o.at ?? [0.2, 0.7]; let last = -1;
    for (let i = 0; i < n; i++) {
      const q = p[Math.max(0, i - 1)], r = p[Math.min(n - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), k = w * swell(t), at = lerp(a, b, t);
      const v = this.put(p[i][0], p[i][1], -dy / l, dx / l, 1, at, k, 0, o.c ?? INK.line, o.move, o.pivot); this.put(p[i][0], p[i][1], dy / l, -dx / l, -1, at, k, 0, o.c ?? INK.line, o.move, o.pivot);
      if (last >= 0) this.index.push(last, last + 1, v, v, last + 1, v + 1); last = v;
    }
    return this;
  }
  /** A tint over a whole shape. */
  tint(p: P[], c: THREE.Color, at = 0.45, kind = 1, move = 0, pivot: P = [0, 0]) {
    const shape = p.map(q => new THREE.Vector2(...q)), from = this.pos.length / 3; if (shape[0].distanceTo(shape[shape.length - 1]) < 1e-6) shape.pop();
    for (const q of shape) this.put(q.x, q.y, 0, 0, 0, at, 0, kind, c, move, pivot); for (const t of THREE.ShapeUtils.triangulateShape(shape, [])) this.index.push(...t.map(i => i + from)); return this;
  }
  /** Fine lines across a shape, as wide at each place as `tone` says. */
  hatch(p: P[], angle: number, gap: number, tone: (x: number, y: number) => number, o: Pen = {}) {
    const q = p.map(v => spin(v, -angle)), ys = q.map(v => v[1]), y1 = Math.max(...ys), w = o.w ?? 0.0042, base = o.at ?? [0.6, 1];
    for (let y = Math.min(...ys) + gap / 2; y < y1; y += gap) {
      const cut: number[] = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (a[1] > y !== b[1] > y) cut.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])); } cut.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cut.length; i += 2) { const n = Math.max(2, Math.ceil((cut[i + 1] - cut[i]) / 0.035)); let run: P[] = [], ws: number[] = []; const flush = () => { if (run.length > 1) { const k = ws; this.draw(run, { c: INK.fine, ...o, w, at: base }, t => k[Math.round(t * (k.length - 1))]); } run = []; ws = []; };
        for (let j = 0; j <= n; j++) { const v = spin([lerp(cut[i], cut[i + 1], j / n), y], angle), t = clamp(tone(...v), 0, 1); if (t < 0.03) { flush(); continue; } run.push(v); ws.push(t); } flush(); }
    }
    return this;
  }
  /** A small star that belongs to the drawing: smoke, dust, spray. */
  dot(x: number, y: number, size: number, c: THREE.Color, at: number, move = 0, pivot: P = [0, 0]) { const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.put(x, y, a, b, 0, at, size, 2, c, move, pivot)); this.index.push(v[0], v[1], v[2], v[0], v[2], v[3]); return this; }
  /** One star for a stone, and the hole in the plaster through which it can be seen by day. */
  star(x: number, y: number, n: number) { this.stars.push([x, y]); for (const kind of [4, 3]) { const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.put(x, y, a, b, n, 0, 1, kind, INK.gold)); this.index.push(v[0], v[1], v[2], v[0], v[2], v[3]); } return this; }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.pos, 3], ['aSide', this.side, 2], ['aLine', this.line, 4], ['color', this.color, 3], ['aMove', this.move, 3]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(this.index); return g; }
}
/** Straight threads from star to star. */
const threads = (h: Plate, p: P[], ways: number[][]) => ways.forEach((way, k) => { for (let i = 0; i + 1 < way.length; i++) { const a = p[way[i]], b = p[way[i + 1]], q = (i + k * 2) * 0.03; h.draw([0, 0.25, 0.5, 0.75, 1].map(t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]), { w: 0.0065, c: INK.gold, at: [q, q + 0.09] }, () => 1); } });

function spoon() {
  const h = new Plate(), turn = 0.50, o: P = [0.42, 0.42], at = (u: number, v: number): P => { const p = spin([u, v], turn); return [p[0] + o[0], p[1] + o[1]]; }, map = (p: P[]) => p.map(q => at(...q)), flip = (p: P[]) => p.map(([u, v]) => [u, -v] as P);
  // An egg-shaped bowl, a neck as thin as a stalk, and a broad turned end.
  const bowl = curve([[-0.36, 0], [-0.31, 0.105], [-0.15, 0.195], [0.05, 0.215], [0.23, 0.155], [0.34, 0.065], [0.45, 0.026]], 8), low = flip(bowl), up = curve([[0.45, 0.026], [0.70, 0.019], [1.05, 0.026], [1.38, 0.050], [1.58, 0.092], [1.74, 0.118], [1.86, 0.088], [1.90, 0]], 7), down = flip(up);
  const whole = map([...bowl, ...up.slice(1), ...down.slice().reverse().slice(1), ...low.slice().reverse().slice(1)]); h.tint(whole, C(INK.body).multiplyScalar(1.5));
  h.draw(map([...low.slice().reverse(), ...bowl.slice(1)]), { w: 0.0135, at: [0.12, 0.45] }, t => 0.6 + 0.4 * Math.sin(t * Math.PI)); h.draw(map(up), { w: 0.011, at: [0.35, 0.75] }, () => 0.9); h.draw(map(down), { w: 0.013, at: [0.35, 0.75] }, () => 0.9);
  // What it has scooped up: a spoonful of stars, heaped over the rim and running over.
  const inner = curve([[-0.30, 0], [-0.24, 0.10], [-0.10, 0.158], [0.06, 0.165], [0.20, 0.10], [0.255, 0], [0.20, -0.10], [0.06, -0.165], [-0.10, -0.158], [-0.24, -0.10]], 6, true); h.draw(map(inner), { w: 0.0065, at: [0.3, 0.7] }, () => 0.9);
  // The light lies along the hollow in long curved strokes.
  for (let k = 0; k < 9; k++) { const q = 0.93 - k * 0.095, a0 = -2.75 + k * 0.10, a1 = -0.35 - k * 0.07; h.draw(map(Array.from({ length: 20 }, (_, i) => { const a = lerp(a0, a1, i / 19), r = 0.02; return [Math.cos(a) * (0.285 * q) - r, Math.sin(a) * (0.162 * q)] as P; })), { w: 0.0062 - k * 0.0003, c: INK.fine, at: [0.5 + k * 0.03, 0.8 + k * 0.02] }); }
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 34); h.dot(...at(-0.03 + Math.cos(a) * r * 0.20, 0.035 + Math.sin(a) * r * 0.10), 0.010 + 0.014 * ((i * 0.618) % 1), i % 3 ? INK.gold : INK.line, 0.55 + i * 0.01); }
  for (let i = 0; i < 16; i++) { const t = i / 15; h.dot(0.13 - 0.07 * t + 0.018 * Math.sin(i * 2.1), 0.30 - 0.30 * t * t - 0.02, 0.016 - 0.008 * t, i % 2 ? INK.gold : INK.line, 0.7 + t * 0.2); }
  h.hatch(map([...up, ...down.slice().reverse()]), turn + 1.1, 0.026, (x, y) => { const v = spin([x - o[0], y - o[1]], -turn)[1]; return smooth(-v, -0.005, 0.05); });
  h.draw(map(curve([[1.20, 0.012], [1.40, 0.026], [1.56, 0.056], [1.72, 0.080], [1.83, 0.058], [1.86, 0], [1.83, -0.058], [1.72, -0.080], [1.56, -0.056], [1.40, -0.026], [1.20, -0.012]], 6)), { w: 0.0055, c: INK.fine, at: [0.6, 0.9] }, () => 1);
  // Two arcs of a stir.
  for (let k = 0; k < 3; k++) { const r = 0.50 + k * 0.075; for (const [a0, a1] of [[2.15 + k * 0.12, 3.55 - k * 0.10], [4.75 + k * 0.1, 5.75 - k * 0.12]]) h.draw(Array.from({ length: 22 }, (_, i) => { const a = lerp(a0, a1, i / 21); return [o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r * 0.80] as P; }), { w: 0.0085 - k * 0.0018, c: k ? INK.fine : INK.line, at: [0.6 + k * 0.05, 0.95] }); }
  const s: P[] = [at(-0.36, 0), at(0.45, 0), at(1.10, 0), at(1.90, 0)]; threads(h, s, [[0, 1, 2, 3]]); s.forEach((p, n) => h.star(...p, n)); return { h, w: 2.12, high: 1.42 };
}

function boat() {
  const h = new Plate(), deck = curve([[0.12, 0.80], [0.30, 0.62], [0.62, 0.52], [1.02, 0.485], [1.44, 0.53], [1.80, 0.67], [2.06, 0.93]], 8), keel = curve([[0.12, 0.80], [0.22, 0.48], [0.46, 0.27], [0.80, 0.175], [1.20, 0.17], [1.58, 0.27], [1.86, 0.50], [2.06, 0.93]], 7), hull: P[] = [...deck, ...keel.slice().reverse().slice(1)];
  const on = (p: P[], x: number) => { for (let i = 1; i < p.length; i++) if (p[i][0] >= x) return lerp(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1)); return p[p.length - 1][1]; };
  h.tint(hull, INK.body);
  const sail = [...curve([[1.03, 1.42], [1.30, 1.40], [1.55, 1.20], [1.60, 0.98], [1.50, 0.78]], 8), ...curve([[1.50, 0.78], [1.28, 0.70], [1.04, 0.68]], 6).slice(1), [1.03, 1.42] as P]; h.tint(sail, C(INK.body).multiplyScalar(1.6), 0.5); h.draw(sail, { w: 0.011, at: [0.4, 0.75] }, () => 0.85); h.hatch(sail, 1.1, 0.032, (x, y) => 1.1 * smooth(x + 0.35 * (1.1 - y), 1.22, 1.62));
  for (const k of [0.33, 0.66]) h.draw(curve([[1.035, lerp(1.42, 0.68, k)], [1.30, lerp(1.40, 0.72, k) - 0.02], [lerp(1.57, 1.55, k), lerp(1.24, 0.90, k)]], 8), { w: 0.005, c: INK.fine, at: [0.6, 0.9] });
  const jib = [...curve([[0.93, 1.30], [0.72, 1.02], [0.44, 0.74]], 7), ...curve([[0.44, 0.74], [0.70, 0.74], [0.93, 0.70]], 5).slice(1), [0.93, 1.30] as P]; h.tint(jib, C(INK.body).multiplyScalar(1.2), 0.5); h.draw(jib, { w: 0.009, at: [0.45, 0.78] }, () => 0.85); h.hatch(jib, 1.9, 0.034, (x, y) => smooth(0.95 - x + 0.4 * (0.9 - y), 0.12, 0.42));
  // The mast, a basket up on it, and a long pennant.
  for (const d of [-0.014, 0.016]) h.draw([[0.98 + d * 1.5, 0.49], [0.98 + d, 1.0], [0.98 + d * 0.8, 1.62]], { w: 0.0085, at: [0.25, 0.55] }, () => 1); const nest: P[] = [[0.87, 1.545], [0.90, 1.44], [1.06, 1.44], [1.09, 1.545]]; h.tint(nest, C(INK.body).multiplyScalar(1.6)); h.draw([...nest, nest[0]], { w: 0.0085, at: [0.45, 0.6] }, () => 1); for (const x of [0.93, 0.98, 1.03]) h.draw([[x, 1.45], [x + (x - 0.98) * 0.2, 1.54]], { w: 0.005, c: INK.fine, at: [0.7, 0.8] }, () => 1);
  const flag: P[] = [...Array.from({ length: 15 }, (_, i) => [0.975 - i * 0.032, 1.755 + 0.018 * Math.sin(i * 0.8)] as P), ...Array.from({ length: 15 }, (_, i) => [0.975 - (14 - i) * 0.032, 1.755 - 0.10 * (i / 14) + 0.018 * Math.sin((14 - i) * 0.8)] as P)]; h.tint(flag, C(INK.gold).multiplyScalar(0.22), 0.7, 1, FLAG, [0.975, 1.7]); h.draw([...flag, flag[0]], { w: 0.007, at: [0.6, 0.85], move: FLAG, pivot: [0.975, 1.7] }, () => 0.9); h.draw([[0.98, 1.60], [0.98, 1.77]], { w: 0.007, at: [0.5, 0.6] }, () => 1);
  // Planks, a scroll at the bow, a lantern at the stern.
  h.draw(deck, { w: 0.0145, at: [0.15, 0.5] }, () => 0.9); h.draw(keel, { w: 0.0135, at: [0.2, 0.6] }, t => 0.7 + 0.3 * Math.sin(t * Math.PI));
  for (const k of [0.14, 0.38, 0.62, 0.84]) { const p: P[] = []; for (let i = 0; i <= 26; i++) { const x = lerp(0.24, 1.93, i / 26), a = on(deck, x), b = on(keel, x); p.push([x, lerp(a, b, k)]); } h.draw(p, { w: k < 0.2 ? 0.008 : 0.0052, c: k < 0.2 ? INK.line : INK.fine, at: [0.5, 0.85] }); }
  h.hatch(hull, 0.35, 0.026, (x, y) => { const a = on(deck, x), b = on(keel, x), t = (a - y) / Math.max(0.05, a - b); return 1.1 * smooth(t, 0.42, 1); }); h.draw(curve([[2.06, 0.93], [2.13, 1.02], [2.10, 1.10], [2.02, 1.09], [2.01, 1.02], [2.06, 1.01]], 7), { w: 0.011, at: [0.45, 0.65] }, t => 1 - 0.5 * t); h.draw(curve([[0.12, 0.80], [0.07, 0.92], [0.13, 1.0], [0.20, 0.97]], 6), { w: 0.010, at: [0.4, 0.6] }, () => 0.9);
  const lamp = ring(0.20, 0.885, 0.045, 12, 1.25); h.tint(lamp, INK.lamp, 0.85); h.draw(lamp, { w: 0.006, at: [0.6, 0.8] }, () => 1); for (const x of [0.55, 0.86, 1.17, 1.48]) { const y = lerp(on(deck, x), on(keel, x), 0.26), q = ring(x, y, 0.024, 10); h.tint(q, INK.lamp, 0.9); h.draw(q, { w: 0.005, at: [0.7, 0.85] }, () => 1); }
  // Oars that row, and the sea it rows on.
  for (const x of [0.70, 1.02, 1.34]) { const y = lerp(on(deck, x), on(keel, x), 0.26), q: P = [x, y], tip: P = [x - 0.30, y - 0.46], a = Math.atan2(tip[1] - y, tip[0] - x), l = 0.55, b = (u: number, v: number): P => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v]; h.draw([b(-0.10, 0), b(l * 0.35, 0), b(l * 0.72, 0)], { w: 0.0105, at: [0.5, 0.8], move: OAR, pivot: q }, () => 1); const blade = curve([b(l * 0.70, 0.012), b(l * 0.80, 0.036), b(l, 0.036), b(l * 1.04, 0), b(l, -0.036), b(l * 0.80, -0.036), b(l * 0.70, -0.012)], 4, true); h.tint(blade, C(INK.body).multiplyScalar(2), 0.7, 1, OAR, q); h.draw(blade, { w: 0.0065, at: [0.6, 0.85], move: OAR, pivot: q }, () => 1); }
  for (let k = 0; k < 5; k++) { const y = 0.20 - k * 0.055, x0 = -0.12 + k * 0.06, x1 = 2.32 - k * 0.09; for (let j = 0; j < 4 - (k >> 1); j++) { const n = 4 - (k >> 1), a = lerp(x0, x1, (j + 0.06) / n), b = lerp(x0, x1, (j + 0.90) / n); h.draw(Array.from({ length: 22 }, (_, i) => { const x = lerp(a, b, i / 21); return [x, y + 0.020 * Math.abs(Math.sin(x * 8 + k * 1.3)) - 0.01]; }), { w: 0.0085 - k * 0.0011, c: k < 2 ? INK.line : INK.fine, at: [0.35 + 0.05 * k, 0.85], move: WAVE }); } }
  const s: P[] = [[0.12, 0.80], [0.56, 0.535], [1.0, 0.485], [1.46, 0.535], [2.06, 0.93], [0.98, 1.50]]; threads(h, s, [[0, 1, 2, 3, 4], [2, 5], [0, 5, 4]]); s.forEach((p, n) => h.star(...p, n)); return { h, w: 2.36, high: 1.82 };
}

function snail() {
  const h = new Plate(), body = curve([[0.02, 0.10], [0.14, 0.175], [0.34, 0.27], [0.56, 0.36], [0.90, 0.40], [1.30, 0.40], [1.52, 0.42], [1.66, 0.56], [1.76, 0.76], [1.90, 0.87], [2.06, 0.86], [2.16, 0.75], [2.15, 0.62], [2.04, 0.54], [1.97, 0.42], [1.95, 0.24], [2.00, 0.10], [1.90, 0.055], [1.4, 0.05], [0.8, 0.05], [0.3, 0.055]], 7, true); h.tint(body, C(INK.body).multiplyScalar(1.15)); h.draw(body, { w: 0.0135, at: [0.15, 0.6] }, () => 0.9);
  h.hatch(body, -0.5, 0.027, (x, y) => smooth(0.30 + 0.35 * smooth(x, 1.5, 1.9) - y, -0.02, 0.24)); h.hatch(body, 0.75, 0.034, (x, y) => 0.9 * smooth(0.18 + 0.12 * smooth(x, 1.5, 1.9) - y, 0, 0.14)); for (let i = 0; i < 15; i++) { const x = 0.2 + i * 0.122; h.draw(curve([[x, 0.052], [x + 0.045, 0.092], [x + 0.10, 0.056]], 5), { w: 0.006, c: INK.fine, at: [0.7, 0.95] }); }
  // Its shell, wound three times, tiles along the outer turn.
  const mid: P = [0.98, 0.80], R = 0.57, shell = ring(...mid, R, 56); h.tint(shell, C(INK.body).multiplyScalar(1.5), 0.4); h.draw(shell, { w: 0.0150, at: [0.2, 0.6] }, () => 0.95);
  const wind = (t: number): P => { const a = -0.9 - t * TAU * 2.35, r = R * Math.pow(1 - t, 0.86) * 0.98 + 0.012, k = t * 0.10; return [mid[0] - k * 0.6 + Math.cos(a) * r, mid[1] - k * 0.5 + Math.sin(a) * r]; }; h.draw(Array.from({ length: 120 }, (_, i) => wind(i / 119)), { w: 0.0125, at: [0.3, 0.85] }, t => 1 - 0.55 * t);
  for (let i = 1; i < 40; i++) { const t = i / 40 * 0.40, a = wind(t), b = wind(Math.min(1, t + 0.425)), q = 0.10; if (i % 1 === 0) h.draw(curve([[lerp(a[0], b[0], q * 0.2), lerp(a[1], b[1], q * 0.2)], [lerp(a[0], b[0], 0.35) + 0.012, lerp(a[1], b[1], 0.35) - 0.012], [lerp(a[0], b[0], 0.78), lerp(a[1], b[1], 0.78)]], 4), { w: 0.0055, c: INK.fine, at: [0.55 + t, 0.75 + t] }, u => 1 - u * 0.8); }
  h.hatch(shell, 0.9, 0.030, (x, y) => 1.1 * smooth((x - mid[0]) * 0.75 - (y - mid[1]) * 0.9, 0.12, 0.62));
  // The house: a roof like a hat, a chimney, a door with a step, round windows with somebody up late behind them.
  const roof: P[] = [[0.46, 1.17], [0.70, 1.36], [0.98, 1.62], [1.26, 1.36], [1.50, 1.17], [1.24, 1.225], [0.98, 1.245], [0.72, 1.225]], hat = [...curve(roof.slice(0, 3), 7), ...curve(roof.slice(2, 5), 7).slice(1), ...curve([roof[4], roof[5], roof[6], roof[7], roof[0]], 6).slice(1)]; const stack: P[] = [[1.13, 1.42], [1.13, 1.70], [1.25, 1.70], [1.25, 1.34]]; h.tint(stack, C(INK.body).multiplyScalar(1.7)); h.draw(stack, { w: 0.010, at: [0.5, 0.7] }, () => 1); h.draw([[1.105, 1.70], [1.275, 1.70], [1.275, 1.735], [1.105, 1.735], [1.105, 1.70]], { w: 0.009, at: [0.6, 0.75] }, () => 1);
  h.tint(hat, C(INK.body).multiplyScalar(2.3), 0.5); h.draw(hat, { w: 0.0135, at: [0.4, 0.75] }, () => 0.95); for (let k = 1; k < 5; k++) { const y = 1.20 + k * 0.082, half = 0.44 * (1 - k * 0.205) + 0.02, n = 9 - k; for (let j = 0; j < n; j++) { const a = lerp(-half, half, j / n), b = lerp(-half, half, (j + 1) / n); h.draw(curve([[0.98 + a, y + 0.03], [0.98 + (a + b) / 2, y - 0.012], [0.98 + b, y + 0.03]], 4), { w: 0.006, c: INK.fine, at: [0.65, 0.95] }, () => 1); } }
  const door = [...curve([[1.12, 0.335], [1.12, 0.50], [1.20, 0.585], [1.28, 0.50], [1.28, 0.335]], 6), [1.12, 0.335] as P]; h.tint(door, C(INK.lamp).multiplyScalar(0.75), 0.85); h.draw(door, { w: 0.010, at: [0.55, 0.8] }, () => 1); h.draw([[1.20, 0.34], [1.20, 0.58]], { w: 0.005, at: [0.75, 0.9] }, () => 1); h.dot(1.18, 0.44, 0.012, INK.line, 0.9);
  for (const [x, y, r] of [[0.72, 1.04, 0.078], [1.24, 1.04, 0.078]] as const) { const q = ring(x, y, r, 20); h.tint(q, INK.lamp, 0.9); h.draw(q, { w: 0.010, at: [0.6, 0.85] }, () => 1); h.draw([[x - r, y], [x + r, y]], { w: 0.0055, at: [0.8, 0.9] }, () => 1); h.draw([[x, y - r], [x, y + r]], { w: 0.0055, at: [0.8, 0.9] }, () => 1); }
  // Horns that feel their way, an eye on each, a small smile.
  for (const [a, b, c, r] of [[[1.90, 0.86], [1.90, 1.02], [1.95, 1.17], 0.042], [[2.06, 0.85], [2.12, 1.0], [2.22, 1.12], 0.042], [[2.13, 0.72], [2.20, 0.74], [2.27, 0.71], 0.015], [[2.14, 0.66], [2.20, 0.65], [2.25, 0.60], 0.015]] as [P, P, P, number][]) { h.draw(curve([a, b, c], 8), { w: r > 0.03 ? 0.0165 : 0.008, at: [0.55, 0.8], move: HORN, pivot: a }, t => 1 - 0.35 * t); const q = ring(c[0], c[1] + r * 0.6, r, 14); h.tint(q, C(INK.lamp).multiplyScalar(r > 0.03 ? 0.6 : 0.3), 0.85, 1, HORN, a); h.draw(q, { w: 0.008, at: [0.75, 0.9], move: HORN, pivot: a }, () => 1); }
  h.draw(curve([[2.03, 0.655], [2.08, 0.625], [2.14, 0.645]], 6), { w: 0.008, at: [0.8, 0.95] }); h.dot(2.03, 0.76, 0.016, INK.line, 0.9);
  for (let i = 0; i < 11; i++) h.dot(1.19, 1.76, 0.012 + 0.018 * ((i * 0.618) % 1), i % 2 ? INK.gold : INK.line, 0.9, PUFF, [i / 11, (i * 0.618) % 1]);
  const s: P[] = [[0.02, 0.10], [0.34, 0.27], [0.415, 0.74], [0.50, 1.18], [0.98, 1.62], [1.46, 1.18], [1.545, 0.74], [1.76, 0.76], [2.22, 1.14]]; threads(h, s, [[0, 1, 2, 3, 4, 5, 6, 7, 8]]); s.forEach((p, n) => h.star(...p, n)); return { h, w: 2.34, high: 1.98 };
}

const MOST = 9;
/** One figure. `place` is set from the window: x, y of the middle of its foot, its scale, and the shape of the window. */
export class Figure {
  mesh: THREE.Mesh; w: number; high: number; stars: P[];
  u = { uPlace: { value: new THREE.Vector4(0, 0, 1, 1.78) }, uGrow: { value: 0 }, uShow: { value: 0 }, uHole: { value: 0 }, uStar: { value: new Float32Array(MOST) }, uPixel: { value: 1 / 360 }, uWhich: { value: 0 }, uLast: { value: -1 } };
  constructor(which: number) {
    const { h, w, high } = [spoon, boat, snail][which](); this.w = w; this.high = high; this.stars = h.stars; this.u.uWhich.value = which;
    const m = new THREE.ShaderMaterial({
      uniforms: { ...U, ...this.u }, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, vertexColors: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `attribute vec2 aSide; attribute vec4 aLine; attribute vec3 aMove; varying vec4 vLine; varying vec3 vC; varying vec2 vAt, vQ, vF; varying float vWide; uniform vec4 uPlace; uniform float uTime, uPixel, uWhich, uShow, uStar[${MOST}];
        void main(){ vec2 p = position.xy; float t = uTime, k = aMove.x; vC = color; vLine = aLine; vQ = aSide; float fade = 1.0;
          if (k > 0.5 && k < 1.5) { float a = 0.42 * sin(t * 2.1 + aMove.y * 0.7); vec2 q = p - aMove.yz; p = aMove.yz + mat2(cos(a), sin(a), -sin(a), cos(a)) * q; }
          else if (k > 1.5 && k < 2.5) p += vec2(0.030 * sin(t * 0.9 + p.y * 40.0), 0.010 * sin(p.x * 7.0 - t * 1.6 + p.y * 30.0));
          else if (k > 2.5 && k < 3.5) { float d = aMove.y - p.x; p.y += 0.055 * d * 2.2 * sin(d * 13.0 - t * 4.2); }
          else if (k > 3.5 && k < 4.5) { float c = fract(aMove.y + t * 0.09); p += vec2(-0.34 * c + 0.06 * sin(c * 9.0 + aMove.z * 6.0) * c, 0.42 * c - 0.05 * c * c); fade = smoothstep(0.0, 0.1, c) * smoothstep(1.0, 0.4, c); }
          else if (k > 4.5) { float a = 0.10 * sin(t * 1.3 + aMove.y * 9.0) + 0.05 * sin(t * 2.9 + aMove.y * 5.0); vec2 q = p - aMove.yz; p = aMove.yz + mat2(cos(a), sin(a), -sin(a), cos(a)) * q; }
          // The boat rocks, the snail draws itself along.
          if (uWhich > 0.5 && uWhich < 1.5 && !(k > 1.5 && k < 2.5)) { float a = 0.030 * sin(t * 1.05); vec2 o = vec2(1.05, 0.25), q = p - o; p = o + mat2(cos(a), sin(a), -sin(a), cos(a)) * q + vec2(0.0, 0.012 * sin(t * 1.05 + 1.0)); }
          if (uWhich > 1.5) p.x += 0.016 * sin(p.x * 3.2 - t * 1.5) * smoothstep(1.3, 0.2, p.y);
          vF = p; float s = uPlace.z, half0 = 1.0; vec2 c = vec2(uPlace.x + p.x * s / uPlace.w, uPlace.y + p.y * s), off = aSide; vWide = 1.0;
          if (aLine.w < 0.5) { half0 = aLine.z * s * 0.62; float least = 0.62 * uPixel; vWide = min(1.0, half0 / least); half0 = max(half0, least); float full = half0 + uPixel; vLine.x = aLine.x * full / half0; off *= full; }
          else if (aLine.w < 1.5) off = vec2(0.0); else if (aLine.w < 2.5) off *= max(aLine.z * s * 2.2, 4.0 * uPixel); else { float on = uStar[int(aLine.x + 0.5)]; off *= (aLine.w > 3.5 ? 0.085 + 0.025 * max(0.0, on - 1.0) : 0.30) * s; }
          c += vec2(off.x / uPlace.w, off.y); vC *= fade; gl_Position = vec4(c, 0.99999, 1.0);
          // Where the line of sight crosses the path: there it is night or not.
          vec3 d = vec3(c.x / projectionMatrix[0][0], c.y / projectionMatrix[1][1], -1.0) * mat3(viewMatrix); vAt = cameraPosition.xy + d.xy * (cameraPosition.z / max(0.05, -d.z)); }`,
      fragmentShader: /* glsl */ `varying vec4 vLine; varying vec3 vC; varying vec2 vAt, vQ, vF; varying float vWide; uniform float uTime, uGrow, uShow, uHole, uLast, uPixel, uStar[${MOST}]; ${NOISE} ${NIGHT_GLSL}
        void main(){ float field = poolField(vAt), n = night01(field), k = vLine.w, a = 0.0; vec3 c = vec3(0.0);
          // It is drawn as one looks: every line has its moment, and the point of the graver is bright.
          float here = uGrow * 1.12 - vLine.y, on = smoothstep(0.0, 0.05, here), tip = 1.0 + 3.0 * exp(-here * here * 900.0) * step(uGrow, 0.995);
          if (k < 0.5) { float w = fwidth(vLine.x), e = smoothstep(1.0 + w * 0.6, 1.0 - w * 0.6, abs(vLine.x)); c = vC * e * vWide * on * tip * uShow * n; }
          else if (k < 1.5) { float f = fbm(vF * 5.0 + uTime * 0.02), g = smoothstep(0.0, 0.25, here); c = vC * (0.30 + 0.75 * f) * g * uShow * n * 0.55; }
          else if (k < 2.5) { float r = length(vQ); c = vC * (exp(-r * r * 16.0) * 1.6 + 0.25 * exp(-r * 4.0)) * on * uShow * n * (0.6 + 0.4 * sin(uTime * 2.0 + vLine.y * 60.0 + vLine.z * 900.0)); }
          else { float lit = uStar[int(vLine.x + 0.5)], r = length(vQ); 
            if (k < 3.5) { vec2 q = abs(vQ), d = abs(mat2(0.7071, 0.7071, -0.7071, 0.7071) * vQ); float ray = exp(-q.y * 44.0) * exp(-q.x * 5.5) + exp(-q.x * 44.0) * exp(-q.y * 5.5) + 0.45 * (exp(-d.y * 60.0) * exp(-d.x * 10.0) + exp(-d.x * 60.0) * exp(-d.y * 10.0)); float s = exp(-r * r * 300.0) * 2.6 + ray * 1.15 + 0.11 * exp(-r * 7.0); s *= smoothstep(1.0, 0.6, r) * (0.92 + 0.08 * sin(uTime * 5.0 + vLine.x * 4.0)); c = mix(vec3(1.0, 0.76, 0.36), vec3(1.0, 0.95, 0.84), exp(-r * 14.0)) * lit * (s * uShow * n + (exp(-r * r * 1100.0) * 3.0 + 1.6 * (exp(-q.y * 150.0) * exp(-q.x * 11.0) + exp(-q.x * 150.0) * exp(-q.y * 11.0))) * uHole * (1.0 - n) * smoothstep(0.23, 0.17, r) * min(1.0, lit)); }
            else if (uHole > 0.001 && n < 0.999) { // By day: an empty socket in the plaster; once its stone is lit, a small round hole with the night behind it.
              float w = fwidth(r), open = min(1.0, lit), R = 0.40 + 0.42 * open, blink = step(abs(vLine.x - uLast), 0.5) * (0.5 + 0.5 * sin(uTime * 7.0)); vec2 l = vec2(-0.55, 0.83); float in0 = smoothstep(R + w, R - w, r), sh = smoothstep(-0.10, 0.30, dot(vQ, l)); a = in0 * mix(0.35 + 0.55 * sh, 1.0, open); c = mix(vec3(0.17, 0.23, 0.55), vec3(0.006, 0.011, 0.042), open) * a; float rim = exp(-pow((r - R) * 13.0, 2.0)); c += mix(vec3(1.0, 0.70, 0.28) * blink * 0.9, vec3(1.0, 0.36, 0.12) * 1.1, open) * rim; a = max(a, rim * max(open, blink) * 0.6); c *= uHole * (1.0 - n); a *= uHole * (1.0 - n); } }
          gl_FragColor = vec4(c, a); if (max(max(c.r, c.g), c.b) + a < 0.002) discard; ${TAIL} }`,
    });
    this.mesh = new THREE.Mesh(h.geometry(), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 101 + which; this.mesh.visible = false;
  }
  /** Fits it into the sky of this window: its foot on the edge of the world at `low`, as large as there is room. */
  fit(low: number, aspect: number, shift: number, pixel: number, size = 1) {
    const top = 0.90, s = Math.min((top - low) / this.high, (1.76 * aspect) / this.w) * size, room = top - low - s * this.high; this.u.uPlace.value.set(shift - (this.w * s) / 2 / aspect, low + room * 0.42, s, aspect); this.u.uPixel.value = pixel;
  }
  /** When every star is back all of them hang there side by side, small; in a tall window one over the other two. */
  hang(which: number, low: number, aspect: number, pixel: number) {
    const tall = aspect < 0.8, [x, y, wide, high] = tall ? [[-0.44, 0.66, 0.84, 0.28], [0.46, 0.60, 0.84, 0.28], [0.30, 0.34, 0.80, 0.26]][which] : [[-0.62, 0.24, 0.52, 0.46], [0.02, 0.36, 0.56, 0.56], [0.64, 0.16, 0.56, 0.52]][which], room = (0.9 - low) / 1, s = Math.min((wide * aspect) / this.w, (high * room) / this.high); this.u.uPlace.value.set(x - (this.w * s) / 2 / aspect, low + y * room, s, aspect); this.u.uPixel.value = pixel;
  }
}
