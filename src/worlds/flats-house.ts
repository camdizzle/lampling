/** Houses of the salt fishers: each roof is a boat turned over. By night they are whole and lit; by day only the ribs are left. */
import * as THREE from 'three';
import { rng } from '../art';
import { C, Carpenter, HULLS, K, P, Stretches, WALLS, clamp, h1, lerp, place, tint, type Ink, type P3 } from './flats-kit';

/** One half of the mirror while it is being built. */
export interface Half { whole: boolean; near: Stretches; far: Stretches; /** x, y, z, size, r, g, b */ halos: number[]; /** x, y, z, size */ smoke: number[] }
export const half = (whole: boolean): Half => ({ whole, near: new Stretches(), far: new Stretches(90), halos: [], smoke: [] });
export const halo = (h: Half, p: THREE.Vector3 | P3, size: number, c: THREE.Color, power = 0.5) => { const [x, y, z] = Array.isArray(p) ? p : [p.x, p.y, p.z]; h.halos.push(x, y, z, size, c.r * power, c.g * power, c.b * power); };
export const at = (h: Half, x: number, f?: THREE.Matrix4, far = false) => new Carpenter((far ? h.far : h.near).at(x), f);

/** A glass net-float with a light in it, held in cord. */
export function float(h: Half, c: Carpenter, x: number, y: number, z: number, r = 0.13, paint = P.lamp, hang = 0.3) {
  c.as(K.wood, x); if (hang) c.beam([x, y + r * 0.8, z], [x, y + r + hang, z], 0.012, P.timberDark, 3); c.as(K.lamp, x, h.whole ? 2.1 : 0.9).ball(r, paint, x, y, z);
  c.as(K.wood, x).box(r * 2.16, 0.022, r * 2.16, P.timberDark, x, y, z, 0, 0, 0.6); c.box(0.022, r * 2.1, 0.022, P.timberDark, x, y, z + r); c.turn([[0.06, 0], [0.07, 0.05], [0.02, 0.08]], P.timberDark, x, y + r * 0.9, z, 5);
  if (h.whole) halo(h, c.spot(x, y, z + 0.1), r * 11, paint, 0.42);
}
/** Small lights on a cord along a line. */
export function lights(h: Half, c: Carpenter, a: P3, b: P3, sag = 0.1, gap = 0.55, paint = P.warm, r = 0.05) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(l / gap)), p = (t: number): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)], m = Math.max(2, Math.ceil(l / 1.2)), line: P3[] = []; for (let i = 0; i <= m; i++) line.push(p(i / m)); c.as(K.plain, 0).pipe(line, 0.012, P.timberDark, 3); if (!h.whole) return;
  for (let i = 0; i < n; i++) { const [x, y, z] = p((i + 0.5) / n); c.as(K.lamp, i, 3).ball(r, paint, x, y - r, z, 1.25, true); if (i % 3 === 1) halo(h, c.spot(x, y - r, z + 0.05), 0.95, paint, 0.22); }
}
/** Washing between two points. The sun has left the cord and the pegs. */
export function washing(h: Half, c: Carpenter, a: P3, b: P3, seed: number, size = 1) {
  const R = rng(seed * 71 + 5), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), p = (t: number, d = 0): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 0.09 * l * 4 * t * (1 - t) * 0.5 - d, lerp(a[2], b[2], t)], line: P3[] = []; for (let i = 0; i <= 8; i++) line.push(p(i / 8)); c.as(K.plain).pipe(line, 0.014, P.timberDark, 3);
  let t = 0.06; while (t < 0.9) {
    const w = (0.35 + R() * 0.5) * size / l, r = R(), kind = Math.floor(R() * 3); if (t + w > 0.95) break; for (const q of [t + w * 0.1, t + w * 0.9]) { const [x, y, z] = p(q); c.as(K.wood).box(0.03, 0.1, 0.04, P.timberPale, x, y, z); }
    if (h.whole || r < 0.16) {
      const len = (kind === 1 ? 0.9 : 0.55 + R() * 0.45) * size, paint = [P.cream, P.rose, P.cyan, P.sand, P.lilac, P.cream][Math.floor(R() * 6)], rows: P3[][] = []; for (let k = 0; k <= 3; k++) rows.push(Array.from({ length: 5 }, (_, i) => { const u = i / 4, pinch = kind === 0 && k > 0 ? 0.8 : 1, q = p(t + w * (0.5 + (u - 0.5) * pinch), 0.02 + (len * k) / 3); q[2] += 0.05 * Math.sin(i * 1.7 + r * 9) * (k / 3); return q; }));
      c.as(K.cloth, r * 9).sheet(rows, paint, 0, k => (k / 3) * 0.1); if (kind === 0) for (const s of [0, 1]) c.quad(p(t + w * s, 0.02), p(t + w * (s ? 1.28 : -0.28), 0.3 * size), p(t + w * (s ? 1.18 : -0.18), 0.42 * size), p(t + w * (s ? 0.9 : 0.1), 0.26 * size), paint, undefined, [0.02, 0.06, 0.07, 0.04]);
    } t += w + (0.12 + R() * 0.3) / l;
  }
}
/** A window. `lit` panes show a room; by day the frame holds nothing. */
export function window(h: Half, c: Carpenter, x: number, y: number, z: number, w: number, hh: number, seed: number, shutters: THREE.Color | null = null, frame: THREE.Color = P.cream) {
  const b = 0.055, cross = h1(seed) > 0.4;
  if (h.whole) { const lit = h1(seed * 1.9) > 0.1; c.as(K.pane, seed, lit ? 1.75 : 0.14); c.quad([x - w / 2, y - hh / 2, z + 0.015], [x + w / 2, y - hh / 2, z + 0.015], [x + w / 2, y + hh / 2, z + 0.015], [x - w / 2, y + hh / 2, z + 0.015], P.warm); if (lit) halo(h, c.spot(x, y, z + 0.18), 1.5 + hh, P.lamp, 0.30); }
  else c.as(K.dark, seed, 1.7).quad([x - w / 2, y - hh / 2, z + 0.012], [x + w / 2, y - hh / 2, z + 0.012], [x + w / 2, y + hh / 2, z + 0.012], [x - w / 2, y + hh / 2, z + 0.012], P.ink);
  c.as(K.wood, seed); const f = h.whole ? frame : P.salt, off = h.whole ? 0 : (h1(seed * 3) - 0.5) * 0.12;
  c.box(w + 0.16, b * 1.5, 0.13, f, x, y + hh / 2 + 0.03, z + 0.04, 0.015, 0, 0, off); c.box(w + 0.22, b * 1.4, 0.2, f, x, y - hh / 2 - 0.04, z + 0.07, 0.015); for (const s of [-1, 1]) if (h.whole || h1(seed + s) > 0.25) c.box(b, hh, 0.1, f, x + s * (w / 2 + 0.02), y, z + 0.04, 0, 0, 0, s < 0 ? off : 0);
  if (h.whole || cross) c.box(0.032, hh, 0.04, h.whole ? P.timberDark : P.timber, x, y, z + 0.035); if (h.whole) c.box(w, 0.032, 0.04, P.timberDark, x, y + hh * 0.08, z + 0.035);
  if (shutters) for (const s of [-1, 1]) if (h.whole || h1(seed * 5 + s) > 0.6) { const q = h.whole ? 0.32 : 0.1; c.as(K.wood, seed + s); c.box(w * 0.5, hh + 0.05, 0.04, tint(shutters, h1(seed + s * 3)), x + s * (w * 0.76 + 0.07), y - (h.whole ? 0 : 0.12), z + 0.07, 0.012, 0, -s * q, h.whole ? 0 : s * 0.2); for (const k of [-1, 1]) c.box(w * 0.42, 0.04, 0.03, P.timberDark, x + s * (w * 0.76 + 0.08), y + k * hh * 0.3 - (h.whole ? 0 : 0.12), z + 0.1, 0, 0, -s * q, h.whole ? 0 : s * 0.2); }
}
export function door(h: Half, c: Carpenter, x: number, y: number, z: number, w: number, hh: number, paint: THREE.Color, seed: number) {
  if (!h.whole) { c.as(K.plain).quad([x - w / 2, y, z + 0.012], [x + w / 2, y, z + 0.012], [x + w / 2, y + hh, z + 0.012], [x - w / 2, y + hh, z + 0.012], P.ink); c.as(K.wood, seed); for (const s of [-1, 1]) c.box(0.09, hh + 0.08, 0.14, P.salt, x + s * (w / 2 + 0.03), y + hh / 2, z + 0.05, 0.02, 0, 0, s * 0.02); c.box(w + 0.3, 0.1, 0.16, P.timberPale, x, y + hh + 0.06, z + 0.06, 0.02, 0, 0, 0.05); return; }
  for (let i = 0; i < 4; i++) c.as(K.wood, seed + i).box(w / 4 - 0.012, hh, 0.07, tint(paint, h1(seed + i)), x - w / 2 + (i + 0.5) * (w / 4), y + hh / 2, z + 0.03, 0.012);
  c.as(K.wood, seed); for (const s of [-1, 1]) c.box(0.09, hh + 0.08, 0.14, P.cream, x + s * (w / 2 + 0.04), y + hh / 2, z + 0.05, 0.02); c.box(w + 0.32, 0.12, 0.18, P.cream, x, y + hh + 0.06, z + 0.06, 0.02); c.as(K.pane, seed, 1.6).quad([x - w * 0.22, y + hh * 0.62, z + 0.075], [x + w * 0.22, y + hh * 0.62, z + 0.075], [x + w * 0.22, y + hh * 0.86, z + 0.075], [x - w * 0.22, y + hh * 0.86, z + 0.075], P.warm);
  c.as(K.lamp, 1, 0.6).ball(0.035, P.warm, x + w * 0.34, y + hh * 0.45, z + 0.1);
}

export interface HullOpts { strakes?: number; runs?: number; ribs?: number; droop?: number; paint?: THREE.Color; trim?: THREE.Color; lamps?: boolean; ports?: number; /** share of its planks a ruin has kept */ kept?: number; back?: boolean }
/** A boat turned over, its gunwale level at y and its keel to the sky. Seen in the water it is a boat again, afloat among the stars. */
export function hull(h: Half, c: Carpenter, x: number, y: number, z: number, L: number, W: number, H: number, seed: number, o: HullOpts = {}) {
  const S = o.strakes ?? 7, N = o.runs ?? 12, R = o.ribs ?? 9, dr = o.droop ?? 0.24 * H, paint = o.paint ?? HULLS[Math.floor(h1(seed) * HULLS.length)], trim = o.trim ?? P.cream, kept = o.kept ?? 0.2, u0 = seed;
  const pt = (u: number, t: number, s: number, out = 0): P3 => { const a = Math.abs(u), b = W * Math.pow(Math.max(0, 1 - Math.pow(a, 2.6)), 0.7), e = y - dr * a * a * a, k = y + H * (1 - 0.2 * a * a), q = Math.sin((t * Math.PI) / 2), cs = Math.cos((t * Math.PI) / 2); return [x + L * u * (1 + 0.07 * (1 - t) * a * a), e + (k - e) * Math.pow(Math.max(0, q), 0.9) - out * 0.3, z + s * (b * Math.pow(Math.max(0, cs), 0.8) + out)]; };
  const lap = 0.018 + 0.035 * Math.min(1, W);
  for (const s of o.back === false ? [1] : [1, -1]) { const SS = s > 0 ? S : Math.max(3, S - 3), NN = s > 0 ? N : Math.max(5, N >> 1);
    for (let j = 0; j < SS; j++) {
      const q = h1(seed + j * 3.7 + s), base = j === 0 ? trim : j % 3 === 2 ? paint.clone().lerp(P.ink, 0.25) : paint, top = tint(base, q, 0.35).multiplyScalar(0.55), low = tint(base, q, 0.35); c.as(K.wood, seed * 3 + j);
      const run = (i0: number, i1: number) => { const rows: P3[][] = [[], []]; for (let i = i0; i <= i1; i++) { const u = (i / NN) * 2 - 1; rows[0].push(pt(u, (j - 0.04) / SS, s, lap)); rows[1].push(pt(u, (j + 1) / SS, s, 0)); } if (s < 0) { rows[0].reverse(); rows[1].reverse(); } c.sheet(rows, (r: number, _i: number) => (r ? top : low), j * 0.7); };
      if (h.whole) run(0, NN); else for (let i = 0; i < NN; i++) { const g = h1(i * 1.3 + j * 7.7 + seed + s * 3), e = Math.abs(i / NN - (h1(u0) > 0.5 ? 0.12 : 0.88)); if (g < kept * (2.1 - 2.4 * e)) { let k = i + 1; while (k < NN && h1(k * 4.1 + j + seed) < 0.55) k++; run(i, k); i = k; } }
    } }
  c.as(K.wood, seed); const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => (i / n) * 2 - 1), r0 = 0.05 + 0.02 * H, dark = h.whole ? P.timberDark : P.timberPale;
  if (!h.whole) for (let i = 0; i < R; i++) { const u = ((i + 0.5) / R) * 1.84 - 0.92, tall = h1(i * 2.1 + seed) > 0.14 ? 1 : 0.5 + 0.3 * h1(i + seed), line: P3[] = []; for (let k = 0; k <= 7; k++) line.push(pt(u, (k / 7) * tall, 1)); if (tall === 1) for (let k = 6; k >= 0; k--) line.push(pt(u, k / 7, -1)); c.pipe(line, r0 * 0.9, tint(P.salt, h1(i + seed), 0.3), S < 5 ? 3 : 5); }
  // keel, stems that curl at the foot, and the gunwale
  { const line = steps(10).map(u => { const p = pt(u, 1, 1); p[1] += r0 * 0.4; return p; }); c.pipe(line, r0 * 1.35, dark, 6); for (const s of [-1, 1]) { const a = pt(s, 1, 1), m = pt(s, 0.5, 1), b = pt(s, 0, 1); c.pipe([a, m, b, [b[0] + s * 0.16 * H, b[1] - 0.10 * H, b[2]], [b[0] + s * 0.30 * H, b[1] - 0.06 * H, b[2]], [b[0] + s * 0.33 * H, b[1] + 0.06 * H, b[2]]], [r0 * 1.3, r0 * 1.25, r0 * 1.2, r0 * 1.1, r0 * 0.9, r0 * 0.6], h.whole ? trim : P.salt, 6, true); } }
  for (const s of [1, -1]) c.pipe(steps(12).map(u => pt(u * 0.985, 0, s, lap * 1.2)), r0 * 0.95, h.whole ? P.timberDark : P.salt, 5);
  if (h.whole && o.lamps !== false) for (let i = 0; i < 6; i++) { const u0 = (i / 6) * 1.8 - 0.9, u1 = ((i + 1) / 6) * 1.8 - 0.9, a = pt(u0, 0, 1, 0.1), b = pt(u1, 0, 1, 0.1); a[1] -= 0.06; b[1] -= 0.06; lights(h, c, a, b, 0.09, 0.52, P.warm, 0.046); }
  if (h.whole) for (let i = 0; i < (o.ports ?? 2); i++) { const n = o.ports ?? 2, u = n === 1 ? 0 : ((i + 0.5) / n) * 1.1 - 0.55, p = pt(u, 0.36, 1, 0.06), r = 0.15 * Math.min(2.2, H), t = -0.42, g = new Carpenter(c.m, c.f.clone().multiply(place(p[0], p[1], p[2], t))); g.as(K.pane, seed + i, 1.8); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283, b = ((k + 1) / 10) * 6.283; g.quad([0, 0, 0.03], [Math.cos(a) * r, Math.sin(a) * r, 0.03], [Math.cos(b) * r, Math.sin(b) * r, 0.03], [0, 0, 0.03], P.warm, [0.5, 0.5, 0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5, 0.5 + Math.cos(b) * 0.5, 0.5 + Math.sin(b) * 0.5, 0.5, 0.5]); }
    g.as(K.wood, i).pipe(Array.from({ length: 11 }, (_, k) => [Math.cos(k * 0.6283) * r * 1.08, Math.sin(k * 0.6283) * r * 1.08, 0.03] as P3), 0.035 * Math.min(2, H), P.cream, 4); g.box(0.03, r * 2, 0.03, P.timberDark, 0, 0, 0.05); g.box(r * 2, 0.03, 0.03, P.timberDark, 0, 0, 0.05); halo(h, g.spot(0, 0, 0.2), r * 7, P.lamp, 0.34); }
  return pt;
}
export function chimney(h: Half, c: Carpenter, x: number, y: number, z: number, hh: number, seed: number, w = 0.34) {
  const t = h.whole ? hh : hh * (0.3 + 0.4 * h1(seed)); c.as(h.whole ? K.brick : K.ruin, seed).box(w, t, w, h.whole ? P.sand : P.salt, x, y + t / 2, z, 0.03); if (!h.whole) return;
  c.box(w + 0.14, 0.12, w + 0.14, P.cream, x, y + t, z, 0.03); c.as(K.plain).turn([[0.11, 0], [0.09, 0.26], [0.13, 0.3], [0.13, 0.34]], P.rose, x, y + t + 0.05, z, 7); const p = c.spot(x, y + t + 0.4, z); h.smoke.push(p.x, p.y, p.z, 1);
}
/** A post in the water; `h` tells how much of it is left. */
export const post = (h: Half, c: Carpenter, x: number, z: number, top: number, r = 0.09, lean = 0, seed = x) => { const t = h.whole ? top : top * (0.55 + 0.45 * h1(seed * 1.3)); c.as(K.wood, seed).pipe([[x - lean * 0.4, -0.02, z], [x + lean * t * 0.5, t * 0.5, z], [x + lean * t, t, z]], [r * 1.12, r, r * 0.86], tint(P.timber, h1(seed), 0.4), 6, true); return [x + lean * t, t, z] as P3; };

export interface HouseOpts { floors?: number; wide?: number; stilts?: number; wall?: THREE.Color; hull?: THREE.Color; far?: boolean; lean?: number; turn?: number; porch?: boolean; kept?: number }
/** A stilt house with its foot in the water at (x, 0, z), front to the camera. */
export function house(h: Half, x: number, z: number, s: number, seed: number, o: HouseOpts = {}) {
  const R = rng(seed * 733 + 3), W = o.wide ?? 1.65 + R() * 0.5, D = 1.05, st = o.stilts ?? 0.95 + R() * 0.5, F = o.floors ?? 1, fh = 1.22, wall = o.wall ?? WALLS[Math.floor(R() * WALLS.length)], far = !!o.far, lean = (o.lean ?? (R() - 0.5) * 0.05) * (h.whole ? 1 : 2.2), f = place(x, 0, z, 0, o.turn ?? (R() - 0.5) * 0.3, lean, s), c = at(h, x, f, far), sides = far ? 4 : 6;
  // stilts and their braces
  for (const sz of [1, -1]) { for (let i = 0; i < 4; i++) { const px = lerp(-W * 0.92, W * 0.92, i / 3), k = (R() - 0.5) * 0.18; if (!h.whole && i === 2 && sz > 0 && R() < 0.5) continue; c.as(K.wood, seed + i * 3 + sz).beam([px + k, -0.02, sz * D * 0.92 + 0.08 * sz], [px, st, sz * D * 0.84], 0.085, tint(P.timber, R(), 0.4), sides); } if (!far || sz > 0) { c.beam([-W * 0.92, 0.3, sz * D * 0.9], [-W * 0.3, st - 0.05, sz * D * 0.86], 0.045, P.timberDark, 4); c.beam([W * 0.92, 0.3, sz * D * 0.9], [W * 0.3, st - 0.05, sz * D * 0.86], 0.045, P.timberDark, 4); } }
  for (let i = 0; i < (far ? 1 : 5); i++) { const d = far ? D * 2.3 : 0.46; c.as(K.wood, seed + i).box(W * 2 + 0.7 - (h.whole ? 0 : R() * 0.7), 0.09, d - 0.02, tint(P.timberPale, R(), 0.35), h.whole ? 0 : (R() - 0.5) * 0.3, st, far ? 0.15 : D + 0.35 - i * 0.48, far ? 0 : 0.02); }
  c.box(W * 2 + 0.6, 0.13, 0.09, P.timberDark, 0, st - 0.11, D + 0.42);
  const y0 = st + 0.05;
  for (let k = 0; k < F; k++) { const y = y0 + k * fh, n = far ? 1 : Math.round((W * 2) / 0.24), cw = (W * 2 - 0.08) / n, paint = k % 2 ? wall.clone().lerp(P.cream, 0.45) : wall;
    c.as(K.wood, seed + k); for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (!far || sz > 0) c.box(0.14, h.whole ? fh : fh * (0.75 + R() * 0.25), 0.14, h.whole ? P.timberDark : P.salt, sx * W, y + fh / 2 - (h.whole ? 0 : 0.1), sz * D, 0.025, 0, 0, h.whole ? 0 : (R() - 0.5) * 0.08);
    if (h.whole) { c.as(K.plaster, seed).box(W * 2 - 0.1, fh, D * 2 - 0.1, paint.clone().multiplyScalar(0.6), 0, y + fh / 2, 0); if (!far) for (let i = 0; i < n; i++) c.as(K.wood, seed + i).box(cw - 0.02, fh, 0.05, tint(paint, R(), 0.34), -W + 0.04 + (i + 0.5) * cw, y + fh / 2, D + R() * 0.015, 0.01); for (const sx of [-1, 1]) for (let i = 0; i < (far ? 0 : 4); i++) c.as(K.wood, seed + i + sx).box(0.05, fh, 0.5, tint(paint, R(), 0.34), sx * W, y + fh / 2, -D + 0.28 + i * 0.52, 0.01); }
    else { for (let i = 0; i < (far ? 5 : n); i++) { const w = far ? (W * 2) / 5 : cw, keep = R(); if (keep < 0.36) continue; const t = fh * (keep < 0.62 ? 0.25 + R() * 0.5 : 1), up = k === 0 || R() < 0.7; if (up) c.as(K.wood, seed + i).box(w - 0.03, t, 0.05, tint(P.timberPale, R(), 0.4), -W + (i + 0.5) * w, y + t / 2, D, 0.01, 0, 0, R() < 0.2 ? (R() - 0.5) * 0.3 : 0); } for (let i = 0; i < 3; i++) if (R() < 0.75) c.as(K.wood, i + seed).box(W * 1.9, 0.2, 0.05, tint(P.timber, R(), 0.4), 0, y + 0.2 + i * 0.4, -D, 0, 0, 0, (R() - 0.5) * 0.06); }
    c.as(K.wood, seed).box(W * 2 + 0.24, 0.1, 0.12, h.whole ? P.cream : P.salt, 0, y + fh - 0.02, D + 0.05, 0.02);
    if (k === 0 && !far) { door(h, c, -W * 0.48, y, D + 0.03, 0.5, 0.92, HULLS[Math.floor(R() * 5)], seed); window(h, c, W * 0.42, y + 0.62, D + 0.03, 0.6, 0.6, seed + 2, HULLS[Math.floor(R() * 5)]); if (h.whole) float(h, c, -W * 0.48 + 0.45, y + 0.86, D + 0.24, 0.1, P.lamp, 0.12); }
    else for (const q of [-0.5, 0.5]) window(h, c, q * W, y + 0.62, D + 0.03, far ? 0.5 : 0.5, 0.56, seed + k * 5 + q, far ? null : P.indigo); }
  const top = y0 + F * fh, H = 1.05 + R() * 0.35, pt = hull(h, c, 0, top, 0.02, W * 1.36, D * 1.42, H, seed, { strakes: far ? 4 : 7, runs: far ? 8 : 12, ribs: far ? 7 : 10, paint: o.hull, ports: far ? 1 : 2, lamps: !far, kept: o.kept });
  { const p = pt(R() < 0.5 ? -0.42 : 0.42, 0.9, -1); chimney(h, c, p[0], p[1] - 0.25, p[2], 0.95, seed); }
  if (!far) { // a porch rail, a ladder down to the water, things left hanging
    if (o.porch !== false) { for (let i = 0; i <= 6; i++) if ((h.whole || R() < 0.55) && i !== 2) c.as(K.wood, i).box(0.05, 0.42, 0.05, P.timber, lerp(-W - 0.2, W + 0.2, i / 6), st + 0.25, D + 0.5, 0, 0, 0, h.whole ? 0 : (R() - 0.5) * 0.4); if (h.whole) { c.box(W * 1.45, 0.05, 0.07, P.timberPale, W * 0.42, st + 0.46, D + 0.5); c.box(W * 0.62, 0.05, 0.07, P.timberPale, -W * 0.85, st + 0.46, D + 0.5); } }
    const lx = -W * 0.42; for (const k of [-1, 1]) c.as(K.wood, k).beam([lx + k * 0.17, -0.02, D + 0.95], [lx + k * 0.15, st + 0.4, D + 0.55], 0.032, P.timber, 5); for (let i = 1; i < 5; i++) if (h.whole || R() < 0.6) c.beam([lx - 0.17, (st * i) / 5, D + 0.95 - 0.28 * (i / 5)], [lx + 0.17, (st * i) / 5, D + 0.95 - 0.28 * (i / 5)], 0.026, P.timberPale, 4);
    if (h.whole) { float(h, c, W * 1.28, top - 0.5, D * 0.5, 0.13, R() < 0.5 ? P.cyan : P.lamp, 0.24); float(h, c, -W * 1.28, top - 0.62, D * 0.5, 0.11, P.lamp, 0.34); c.as(K.plain, 1).turn([[0.12, 0], [0.18, 0.12], [0.13, 0.27], [0.15, 0.3]], P.teal, W * 0.9, st + 0.05, D + 0.25, 8); }
  } return c;
}
/** A small boat afloat, or what is left of one on the salt. */
export function boat(h: Half, x: number, z: number, s: number, seed: number, turn = 0.2) {
  const c = at(h, x, place(x, h.whole ? 0.02 : -0.04, z, h.whole ? 0 : 0.3 * (h1(seed) - 0.5), turn, h.whole ? 0 : 0.16, s)), paint = HULLS[Math.floor(h1(seed * 2.3) * 5)], S = 4, N = 10, sw = h.whole ? 0.07 : 0, sd = seed;
  const pt = (u: number, t: number, k: number, out = 0): P3 => { const a = Math.abs(u), b = 0.42 * Math.pow(Math.max(0, 1 - Math.pow(a, 2.4)), 0.75), q = Math.pow(t, 0.8); return [1.25 * u * (0.86 + 0.14 * t + 0.1 * t * a), -0.12 + (0.46 + 0.36 * a * a * a) * t, k * (b * Math.sin(Math.min(1, 0.25 + q) * 1.5708) * (t < 0.01 ? 0.2 : 1) + out)]; };
  for (const k of [1, -1]) for (let j = 0; j < S; j++) { if (!h.whole && h1(seed + j * 3 + k) < 0.45) continue; const rows: P3[][] = [[], []], a = h.whole ? 0 : Math.floor(h1(j + seed) * 4), b = h.whole ? N : a + 3 + Math.floor(h1(j * 2 + seed) * 5); for (let i = a; i <= Math.min(N, b); i++) { const u = (i / N) * 2 - 1; rows[0].push(pt(u, j / S, k)); rows[1].push(pt(u, (j + 1.06) / S, k, 0.02)); } if (rows[0].length > 1) c.as(K.wood, sd, 0, sw).sheet(rows, j === S - 1 ? P.cream : tint(paint, h1(j), 0.4), j * 0.4); }
  c.as(K.wood, sd, 0, sw); for (const k of [1, -1]) c.pipe(Array.from({ length: 9 }, (_, i) => pt((i / 4 - 1) * 0.98, 1, k, 0.02)), 0.03, P.timberPale, 5);
  for (const s2 of [-1, 1]) { const a = pt(s2, 0, 1), b = pt(s2, 1, 1); c.pipe([a, [lerp(a[0], b[0], 0.5) + s2 * 0.05, lerp(a[1], b[1], 0.5), 0], b, [b[0] + s2 * 0.05, b[1] + 0.2, 0]], [0.05, 0.045, 0.04, 0.03], P.timberPale, 5, true); }
  for (let i = 0; i < 5; i++) { const u = i * 0.36 - 0.72, l: P3[] = []; for (let k = 0; k <= 6; k++) l.push(pt(u, Math.abs(k / 3 - 1), k < 3 ? -1 : 1, -0.02)); if (!h.whole) c.pipe(l, 0.03, P.salt, 4); } for (const u of [-0.4, 0.2]) if (h.whole) c.box(0.2, 0.04, 0.76, P.timberPale, u * 1.2, 0.22, 0, 0.01);
  if (h.whole) { c.pipe([[0.95, 0.4, 0], [1.02, 1.15, 0], [1.16, 1.3, 0]], [0.03, 0.025, 0.02], P.timberDark, 5); c.as(K.lamp, sd, 2.2, sw).ball(0.13, P.lamp, 1.16, 1.12, 0); c.as(K.wood, sd, 0, sw).box(0.3, 0.02, 0.3, P.timberDark, 1.16, 1.12, 0); halo(h, c.spot(1.16, 1.12, 0.1), 1.7 * s, P.lamp, 0.42); }
}
export { C, clamp, h1, lerp, tint, type Ink, type P3 };
