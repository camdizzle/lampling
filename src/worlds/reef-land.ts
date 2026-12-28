/** The dry sea bed: every walkable block with its lip, layers and fossils, the plain behind, and the pinnacles that stand in the white past the edge. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { level, type Solid } from '../level';
import type { Stock } from './reef-coral';
import { C, GRAIN, HUE, Heap, Reef, TAU, clamp, lerp, seat, smooth, type Dab } from './reef-kit';

export type Style = 'sand' | 'chalk' | 'whorl' | 'islet' | 'antler' | 'table' | 'shelf' | 'none';
interface Look2 { zF: number; zB: number; round: number; back: number }
const LOOKS: Record<Style, Look2> = {
  sand: { zF: 1.25, zB: -7.5, round: 0.5, back: 0.75 }, chalk: { zF: 1.3, zB: -7, round: 0.95, back: 0.6 }, whorl: { zF: 1.2, zB: -6, round: 1.3, back: 0.15 }, islet: { zF: 1.35, zB: -3.4, round: 1.3, back: 0.4 },
  antler: { zF: 1.3, zB: -4.4, round: 1.2, back: 0.35 }, none: { zF: 1, zB: -1, round: 1, back: 0 }, table: { zF: 1.15, zB: -2.7, round: 1.15, back: 0.12 }, shelf: { zF: 1.05, zB: -1.9, round: 0.9, back: 0 },
};
const SAND = C(0xf6d6a8), SAND2 = C(0xd79f7c), CHALK = C(0xf2dccb), CLAY = C(0xb98a94), LILAC = C(0xa89cc9), LIP = C(0x3d2a5e), NACRE = C(0xf0e2ea), VEL = C(0xf4bcd8), VEL2 = C(0xa27cc8);
const cell = (n: number) => { const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };

/** The first islet is hollow from below: an arch in its front, with the Old Flame inside. Its real sides are two small blocks under the thin top. */
const HOLLOW = { x0: 125.7, x1: 129.5, thin: 1.2, deep: 3 }, hollow = (o: Solid) => o.x < HOLLOW.x0 && o.x + o.w > HOLLOW.x1 && o.h === HOLLOW.thin;
/** Sides that others draw: the cheeks of the hollow, the cliff behind the start and the shell at the far end. */
const ELSEWHERE = [15.8, 16, 45];
/** Rock past the start that is only there to be seen. */
export const BEYOND: Solid[] = [{ kind: 'ground', x: -23.5, y: -7, w: 11.3, h: 23 }, { kind: 'ground', x: -52, y: -9, w: 29.5, h: 9 }];
/** Which way each solid of the level is dressed. */
export function styleOf(o: Solid): Style {
  const x = o.x + o.w / 2, top = o.y + o.h; if (o.w < 3 && ELSEWHERE.some(t => Math.abs(t - top) < 0.01)) return 'none'; if (x > 169.9) return 'antler';
  if (x > 111 || top === 27) return 'islet'; if (o.h <= 1.01) return top === 14 ? 'table' : 'shelf'; if (x > 85 && top > 1) return 'whorl'; return top === 0 ? 'sand' : 'chalk';
}
/** The front edge of the walkable top at x. */
const edge = (o: Solid, l: Look2, x: number) => { const r = Math.min(l.round, o.w * 0.42), d = Math.max(0, r - Math.min(x - o.x, o.x + o.w - x)) / r; return l.zF - r * (1 - Math.sqrt(Math.max(0, 1 - d * d))) + 0.16 * (noise(x * 0.45, 7) - 0.5) * (1 - d); };
/** Height of one frilled layer of the great shell's wall. */
const LAYER = 0.82;
/** How far the skin stands out from the edge `d` below the top: negative is under the overhang. `f` is 1 on the front, 0 on the sides. */
function skin(st: Style, x: number, z: number, y: number, d: number, h: number, f: number) {
  const lip = 0.13 * smooth(d, 0, 0.1) * (1 - smooth(d, 0.2, 0.46)), s = x * 0.9 + z * 0.8, big = smooth(d, 0.3, 1.6);
  if (st === 'sand') return lip * 0.5 + f * Math.min(6.4, 0.28 * d + 1.05 * Math.max(0, d - 0.1)) + (noise(x * 0.42, d * 0.6) - 0.5) * 0.7 * big * f;
  if (st === 'table' || st === 'shelf') { const k = d / h; return lip - (st === 'table' ? 0.95 : 0.4) * k * k + 0.07 * Math.sin(s * 5.5) * smooth(k, 0.2, 0.6); }
  if (st === 'whorl') { const k = Math.floor(d / LAYER), g = d / LAYER - k; return lip * (k ? 0 : 1) + (0.10 + 0.34 * noise(s * 0.9, k * 3.1) + 0.16 * noise(s * 3.1, k * 5.7)) * Math.pow(g, 1.7) + 0.35 * (noise(s * 0.24, y * 0.14) - 0.5) * big; }
  if (st === 'antler') return lip + (h > 5 ? ((Math.pow(Math.abs(Math.sin(s * 1.15 + 1.3 * noise(y * 0.35, s * 0.2))), 0.7) - 0.5) * 0.75 + 1.1 * (noise(s * 0.45, y * 0.5) - 0.5)) * big * (h > 20 ? 0.4 : 1) - Math.min(0.13 * d, h > 20 ? 0.12 : 9) : 0.10 * Math.sin(s * 4.2) * big - 0.95 * Math.pow(d / h, 2.2));
  const t = y * 0.8 + 0.9 * noise(s * 0.17, 2), i = Math.floor(t), g = t - i, ledge = (0.12 + 0.38 * cell(i)) * smooth(g, 0, 0.12) * (1 - smooth(g, 0.78, 1));
  return lip - 0.1 * big + ledge * big + 0.8 * (noise(s * 0.33, y * 0.26) - 0.5) * big + 0.22 * (noise(s * 1.3, y * 1.1) - 0.5) * big - (st === 'islet' ? 0.34 * Math.pow(d, 1.25) : 0);
}
function tone(st: Style, x: number, y: number, z: number, d: number, up: boolean, o: Dab, thick = false) {
  const n = noise(x * 0.55, y * 0.8, z * 0.6), c = o.c; o.grain = st === 'whorl' || st === 'shelf' ? GRAIN.pearl : st === 'antler' ? (thick && d > 0.34 ? GRAIN.maze : GRAIN.polyp) : GRAIN.earth; o.glow = o.tip = o.sway = 0;
  if (st === 'sand') { c.copy(SAND).lerp(SAND2, clamp(n * 0.75 + 0.06 * d, 0, 0.9)); }
  else if (st === 'whorl' || st === 'shelf') { const g = st === 'whorl' && !up ? (d / LAYER) % 1 : 0; c.copy(NACRE).lerp(LILAC, clamp(0.1 + 0.5 * n + 0.02 * d + 0.35 * (1 - g) * (up ? 0 : 1), 0, 1)).lerp(HUE.pink, 0.35 * Math.pow(g, 6)).multiplyScalar(st === 'whorl' && !up ? 0.62 + 0.42 * Math.sqrt(g) : 1); o.glow = up ? 0.10 : 0.12 + 0.5 * Math.pow(g, 5); o.tip = clamp(0.2 + 0.024 * y, 0, 1); }
  else if (st === 'antler' && up && thick) { o.grain = GRAIN.earth; c.copy(SAND).lerp(VEL, 0.35 + 0.5 * n); o.glow = 0.05; }
  else if (st === 'antler') { c.copy(VEL).lerp(VEL2, clamp(0.12 + 0.55 * n + 0.09 * d, 0, 1)); o.glow = up ? 0.12 : 0.34; o.tip = clamp(1 - 0.12 * d, 0.2, 1); }
  else { const t = y * 0.8 + 0.9 * noise((x * 0.9 + z * 0.8) * 0.17, 2), i = Math.floor(t); c.copy(CHALK).lerp(i % 3 === 0 ? CLAY : i % 3 === 1 ? SAND2 : LILAC, up ? 0.2 * n : 0.18 + 0.5 * cell(i + 9)); if (st === 'islet' && !up) c.lerp(LILAC, 0.25); }
  if (up) c.multiplyScalar(0.92 + 0.16 * noise(x * 1.4, z * 1.4)); else c.multiplyScalar(1 - 0.22 * smooth(d, 0.3, 0.6) * (1 - smooth(d, 0.8, 2.2)));
}
export const bodyDepth = (o: Solid, st: Style) => (st === 'islet' ? (hollow(o) ? HOLLOW.deep : Math.max(o.h, 5.4)) : o.h);
/** The inside of the hollow: one smooth vault lined with mother of pearl. `arch` is its edge on the front face. */
function vault(o: Solid, l: Look2, h: Heap) {
  const mid = (HOLLOW.x0 + HOLLOW.x1) / 2, w = (HOLLOW.x1 - HOLLOW.x0) / 2, top = o.y + o.h, D = HOLLOW.deep;
  h.sheet(26, 9, (u, v, p) => { const a = u * Math.PI, x = mid + Math.cos(a) * w, y = top - D + Math.sin(a) * (D - HOLLOW.thin), z = edge(o, l, x) + 0.06, k = Math.min(1, v / 0.72), q = Math.max(0, (v - 0.72) / 0.28); p.set(lerp(lerp(x, mid, 0.05 * k), mid, q), lerp(y - 1.3 * k, top - D - 1.2, q), lerp(z, -2.55, Math.pow(k, 0.8)) - 0.25 * q); },
    (u, v, p, d) => { const rib = Math.pow(Math.abs(Math.sin(u * 14 + v * 2.2)), 0.7); d.c.set(0x5a4aa6).lerp(HUE.pink, 0.16 * rib).multiplyScalar(0.55 - 0.25 * Math.min(1, v * 1.5) + 0.22 * rib); d.grain = GRAIN.bone; d.glow = 0.28 + 0.5 * rib * (1 - v); d.tip = 1; });
  // The undersides of the two cheeks.
  for (const [a, b] of [[o.x + 0.25, HOLLOW.x0 + 0.02], [HOLLOW.x1 - 0.02, o.x + o.w - 0.25]]) h.sheet(3, 4, (u, v, p) => { const x = lerp(a, b, u); p.set(x, top - D + 0.02 - 0.06 * Math.sin(u * 3.1), lerp(-2.9, edge(o, l, x) + 0.02, v)); }, (_u, _v, p, d) => { tone('islet', p.x, p.y, p.z, 1.4, false, d); d.c.multiplyScalar(0.6); });
}
/** One block of ground: a top exactly at y + h where the hero walks, a dark lip, and a worked skin below. */
export function block(o: Solid, st: Style, h: Heap) {
  if (st === 'none') return h; const cut = st === 'islet' && hollow(o), l = LOOKS[st], top = o.y + o.h, H = bodyDepth(o, st), xs: number[] = [], r = Math.min(l.round, o.w * 0.42), zB = Math.max(l.zB, -0.9 - o.w), taper = st === 'islet' || st === 'table';
  for (const d of [0, 0.03, 0.14, 0.34, 0.62]) xs.push(o.x + r * d); const n = Math.max(2, Math.round((o.w - 2 * r) / 0.42)); for (let i = 0; i <= n; i++) xs.push(o.x + r + ((o.w - 2 * r) * i) / n); for (const d of [0.62, 0.34, 0.14, 0.03, 0]) xs.push(o.x + o.w - r * d);
  if (cut) { for (const d of [0, 0.02, 0.08, 0.2]) xs.push(HOLLOW.x0 + d, HOLLOW.x1 - d); xs.sort((a, b) => a - b); }
  const deep = (x: number) => { if (!cut) return 1e9; const k = (x - HOLLOW.x0) / (HOLLOW.x1 - HOLLOW.x0) * 2 - 1; return H - (H - HOLLOW.thin) * Math.sqrt(Math.max(0, 1 - k * k)); };
  const rows = st === 'shelf' || st === 'table' ? 5 : 11, inset = (x: number) => (taper ? 0.9 * Math.pow(1 - Math.min(1, Math.min(x - o.x, o.x + o.w - x) / (r * 1.2)), 2) : 0), lift = (x: number, z: number) => l.back * smooth(-z, 1.1, 4) * (0.35 + 1.1 * noise(x * 0.32, z * 0.4, 5)) * smooth(Math.min(x - o.x, o.x + o.w - x), 0, 1.5);
  h.sheet(xs.length - 1, rows, (u, v, p) => { const x = xs[Math.round(u * (xs.length - 1))], z = lerp(edge(o, l, x), zB + inset(x), Math.pow(v, 1.35)); p.set(x, top + lift(x, z), z); }, (_u, v, p, d) => { tone(st, p.x, p.y, p.z, 0, true, d, H > 5); if (v < 0.01) d.c.lerp(LIP, 0.12); });
  // The skirt runs from the back left corner round the front to the back right.
  const ring: { x: number; z: number; nx: number; nz: number }[] = [], side = Math.max(3, Math.round((edge(o, l, o.x) - zB) / 0.7)); for (let i = 0; i < side; i++) ring.push({ x: o.x, z: lerp(zB + inset(o.x), edge(o, l, o.x), i / side), nx: -1, nz: 0 });
  xs.forEach((x, i) => { const a = Math.max(0, i - 1), b = Math.min(xs.length - 1, i + 1), dx = xs[b] - xs[a], dz = edge(o, l, xs[b]) - edge(o, l, xs[a]), k = Math.hypot(dx, dz) || 1; ring.push({ x, z: edge(o, l, x), nx: i === 0 ? -1 : i === xs.length - 1 ? 1 : -dz / k, nz: i === 0 || i === xs.length - 1 ? 0.2 : dx / k }); });
  for (let i = 1; i <= side; i++) ring.push({ x: o.x + o.w, z: lerp(edge(o, l, o.x + o.w), zB + inset(o.x + o.w), i / side), nx: 1, nz: 0 });
  const ds = [0, 0.045, 0.1, 0.24, 0.33, 0.5]; /** Below -5.5 nobody looks. */ for (let d = 0.72; d < H - 0.1; d *= d > top + 5.5 ? 1.5 : d < 3 ? 1.24 : 1.14) ds.push(d); ds.push(H); if (H < 1.3) ds.splice(6, 9, H); if (st === 'whorl') { ds.length = 5; for (let k = 0; (k + 1) * LAYER < Math.min(H, top + 5.5); k++) ds.push(...(k ? [k * LAYER + 0.02, (k + 0.45) * LAYER] : [0.55]), (k + 0.8) * LAYER, (k + 0.985) * LAYER); ds.push(H); } const R = ds.length - 1;
  h.sheet(ring.length - 1, R, (u, v, p) => { const q = ring[Math.round(u * (ring.length - 1))], d0 = ds[R - Math.round(v * R)], end = q.nz > 0 ? deep(q.x) : 1e9, d = end < 1e8 && d0 > 0.5 ? 0.5 + (d0 - 0.5) * (end - 0.5) / (H - 0.5) : d0, y = top - d, k = skin(st, q.x, q.z, y, d, H, Math.max(0, q.nz)) * (cut ? 1 - smooth(d0, H - 1, H) : 1); p.set(clamp(q.x + q.nx * k, taper || st === 'antler' ? o.x + Math.min(0.02, k) : o.x - 0.06, 999), y, q.z + q.nz * k); },
    (_u, v, p, c) => { const i = R - Math.round(v * R), d = ds[i]; tone(st, p.x, p.y, p.z, d, false, c, H > 5); if (i > 0 && i < 4) { c.c.copy(LIP); c.glow = 0; if (st === 'antler') c.grain = GRAIN.bone; } if (i === 2) { c.glow = 0.5; c.tip = 1; c.c.set(0x4a3a86); } });
  // Thin blocks are seen from below, so they get a belly: it hangs lowest in the middle.
  if (cut) vault(o, l, h); else if (H < 3.2 || taper) { const sagged = st === 'islet' ? 0.5 : st === 'table' || st === 'antler' ? 0.55 : 0.12; h.sheet(ring.length - 1, 3, (u, v, p) => { const q = ring[Math.round(u * (ring.length - 1))], k = skin(st, q.x, q.z, top - H, H, H, Math.max(0, q.nz)), x = clamp(q.x + q.nx * k, o.x - 0.06, 999), z = q.z + q.nz * k; p.set(lerp(o.x + o.w / 2, x, v), top - H - sagged * (1 - v * v), lerp(-1.4, z, v)); }, (_u, v, p, d) => { tone(st, p.x, p.y, p.z, 1.4, false, d); d.c.multiplyScalar(0.55 + 0.3 * v); }); }
  return h;
}
/** Where the front face of a block is, for things stuck in it. */
export function faceAt(o: Solid, st: Style, x: number, y: number) { const l = LOOKS[st], top = o.y + o.h, z = edge(o, l, x); return z + skin(st, x, z, y, top - y, bodyDepth(o, st), 1); }

/** Pressed into the cut faces: coils, stars, screws, and the tail of the creature whose ribs arch over the street. */
export function fossils(r: Reef, S: Stock, W: Stock, F: Stock) {
  const q = rng(77), dark = C(0xbfa3b8), old = C(0x9d86b8);
  for (const o of level.solids) {
    if (o.kind !== 'ground') continue; const st = styleOf(o); if (st !== 'chalk' && st !== 'islet' || bodyDepth(o, st) < 5) continue; const n = Math.round(o.w * (st === 'islet' ? 0.7 : 1.1));
    for (let i = 0; i < n; i++) { const x = o.x + 0.8 + ((o.w - 1.6) * (i + q())) / n, y = o.y + o.h - 1 - q() * (st === 'islet' ? 2.2 : 6.5), s = 0.4 + q() * q() * 1.3, z = faceAt(o, st, x, y), k = q(); if (st === 'chalk' && o.y + o.h === 8 && y < 6.6 && y > 4.6 && x < 72) continue;
      if (k < 0.55) r.at(x).add((s > 1 ? W : F).coil[Math.floor(q() * 2)], seat(x, y, z - s * 0.03, s, 0.25 * (q() - 0.5), q() * TAU), dark, old, 0.8, 0); else if (k < 0.75) r.at(x).add(W.star[0], seat(x, y, z - 0.02, s * 0.8, 0, q() * TAU, Math.PI / 2), dark, dark, 0.7); else r.at(x).add(F.screw[0], seat(x, y, z - 0.02, s * 1.2, 0, q() * TAU), dark, old, 0.7); }
  }
  // The cliff behind the start was a sea floor once: one great coil, and small company.
  for (const [x, y, s, k] of [[-15.6, 5.4, 4.4, 0], [-19.6, 9.6, 2.6, 1], [-13.9, 9.4, 1.2, 0], [-18.3, 3.0, 1.5, 1], [-14.2, 1.7, 0.9, 0], [-21.3, 5.6, 1.7, 0], [-16.8, 11.8, 1.5, 1]] as const) r.at(x).add((s > 2 ? S : W).coil[k], seat(x, y, faceAt(BEYOND[0], 'chalk', x, y) + (s > 2 ? 0.42 : 0.02), s, 0.12, x * 2.3), dark, old, 0.8, 0);
  const slope = level.solids.find(o => o.kind === 'ground' && o.y + o.h === 8); if (!slope) return;
  for (let i = 0; i < 15; i++) { const u = i / 14, x = slope.x + 0.7 + i * 0.98 * (1 - 0.25 * u), y = 5.7 + 0.35 * Math.sin(i * 0.5) - u * 0.4; r.at(x).add(W.vertebra[0], seat(x, y, faceAt(slope, 'chalk', x, y) - 0.05, lerp(0.95, 0.24, u), 0.05, 0.16 * Math.cos(i * 0.5)), C(0xe9ddd8), undefined, 1.2); }
}

/** The plain that used to be the bottom of the sea. It ends in a ragged edge where the level's islets begin. */
export function plain(mat: THREE.Material, into: THREE.Object3D) {
  const h = new Heap(), cut = (z: number) => 107 + 5 * noise(z * 0.11, 3) + z * 0.42 + 9 * noise(z * 0.03, 8);
  h.sheet(150, 46, (u, v, p) => { const z = -6 - Math.pow(v, 2.1) * 150, x0 = lerp(-50, -150, v), x1 = cut(z), x = lerp(x0, x1 + 3, 1 - Math.pow(1 - u, 1.25)), e = x - x1, dune = noise(x * 0.05, z * 0.07) * 3 + noise(x * 0.16, z * 0.2, 4) * 0.9 - 2.2; p.set(x, dune * smooth(-z, 6, 16) - 0.9 + smooth(-z, 30, 130) * 2.2 - (e > 0 ? e * e * 2.2 : 0), z); }, (_u, _v, p, d) => { d.c.copy(SAND).lerp(SAND2, noise(p.x * 0.09, p.z * 0.16) * 0.8); d.grain = GRAIN.earth; });
  const m = new THREE.Mesh(h.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; into.add(m);
}

/** A stalk of old reef rising out of the white. `r` is the width of its head; the waist is narrower. */
export function pinnacle(h: Heap, x: number, top: number, z: number, r: number, seed: number, low = -6, rad = 20) {
  const n = 22; h.sheet(rad, n, (u, v, p) => { const a = u * TAU, y = lerp(low, top, 1 - Math.pow(1 - v, 1.7)), d = top - y, w = r * (d < 0.02 ? 0.86 : 0.42 + 0.62 * Math.exp(-d / (r * 1.15)) + 0.012 * d) * (1 + 0.32 * (noise(Math.sin(a) * 1.2 + seed, y * 0.22, Math.cos(a) * 1.2) - 0.5)) * (1 + 0.09 * (cell(Math.floor(y * 1.15 + noise(a, seed))) - 0.5) * 2); p.set(x + Math.sin(a) * w + Math.sin(y * 0.16 + seed) * 0.35 * smooth(d, 1, 6), y, z + Math.cos(a) * w * 0.85); }, (_u, _v, p, d) => { tone('islet', p.x, p.y, p.z, top - p.y, false, d); }, true);
  h.sheet(rad, 3, (u, v, p) => { const a = u * TAU, w = r * 0.86 * (1 - v) * (1 + 0.32 * (noise(Math.sin(a) * 1.2 + seed, top * 0.22, Math.cos(a) * 1.2) - 0.5)); p.set(x + Math.sin(a) * w, top + 0.35 * Math.sin(v * 1.57) * r * 0.3, z + Math.cos(a) * w * 0.85); }, (_u, _v, p, d) => tone('islet', p.x, p.y, p.z, 0, true, d), true);
}
/** Under each islet: the thin stalk it stands on, and what hangs from it. */
export function stalks(r: Reef, S: Stock) {
  const q = rng(5), hues = [HUE.rose, HUE.violet, HUE.cyan, HUE.magenta, HUE.blue];
  for (const o of level.solids) {
    // The table coral stands on a stem of its own, behind the path.
    if (o.kind === 'ground' && styleOf(o) === 'table') { const x = o.x + o.w / 2; r.at(x).limb([[x - 0.7, 7.6, -2.9], [x - 0.2, 9.4, -2.9], [x + 0.25, 11.4, -2.4], [x, o.y + 0.3, -1.4]], v => 0.62 - 0.55 * v * (1 - v) + 0.75 * Math.pow(v, 5), 16, 12, (_u, v, p, d) => { tone('islet', p.x, p.y, p.z, 1.2, false, d); d.c.multiplyScalar(0.8 + 0.2 * v); d.grain = GRAIN.polyp; d.glow = 0.4; d.tip = v; }, false); }
    if (o.kind !== 'ground' || styleOf(o) !== 'islet') continue; const cx = o.x + o.w / 2, top = o.y + o.h, cut = hollow(o), y0 = top - bodyDepth(o, 'islet') + 1.6;
    pinnacle(r.at(cx), cx + 0.3, y0, cut ? -3.6 : -1.6, Math.min(1.35, o.w * 0.22), cx, y0 - 22, 14);
    for (let i = 0; i < 9; i++) { const u = (i + 0.2 + q() * 0.6) / 9, x = cut ? (i % 2 ? o.x + 0.2 + 0.5 * u : o.x + o.w - 1.1 + 0.8 * u) : lerp(o.x + 0.5, o.x + o.w - 0.5, u), k = 1 - Math.abs(u * 2 - 1), y = cut ? top - 2.9 : top - 0.9 - k * 2.6, z = -0.4 + q() * 0.8 - (cut ? 1.4 : 0), hue = hues[Math.floor(q() * 5)]; r.at(x).add(i % 3 ? S.whips[i % 2] : S.bush[i % 2], seat(x, y, z, (i % 3 ? 1.5 : 0.9) + q() * 0.7, q() * 6, (u - 0.5) * 0.7, Math.PI), hue, hue, 1.1, 1.6); }
  }
}
