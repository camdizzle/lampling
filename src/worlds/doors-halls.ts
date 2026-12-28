/** The House with Too Many Front Doors: its three halls, each as tall as a street and as deep, galleries on both sides and doors on every gallery; and the outer walls, which have just as many. */
import * as THREE from 'three';
import { rng } from '../art';
import { COBBLE, GLASS, GLAZE, Kit, PAPER, PLASTER, PLANK, many, put, type Glow } from './doors-kit';
import { C } from './doors-look';

/** Everything between two x, drawn together and left out while he is far away. `k` throws no shadow, `p` does. */
export class Zone {
  k = new Kit(); p = new Kit(); doors: THREE.Matrix4[] = []; small: THREE.Matrix4[] = []; air: Glow[] = []; group = new THREE.Group();
  constructor(public x0: number, public x1: number, /** how far off it can still be seen */ public far = 24) {}
  /** `all`: with its own doors and lights. Otherwise those stand in the crowds of the whole house (doors.ts). */
  build(m: THREE.Material, all?: { door: THREE.BufferGeometry }) {
    if (this.k.p.length) this.group.add(this.k.build(m)); if (this.p.p.length) this.group.add(this.p.build(m, true)); if (all) this.group.add(many(all.door, m, this.doors)); return this.group;
  }
}
/** One shape in very many places, drawn in one go: only those that can be in the picture. */
export class Crowd {
  mesh: THREE.InstancedMesh; private at: { m: THREE.Matrix4; x: number; z: number; zone: Zone }[]; private was = ''; 
  constructor(g: THREE.BufferGeometry, m: THREE.Material, zones: Zone[], of: (z: Zone) => THREE.Matrix4[]) { this.at = zones.flatMap(zone => of(zone).map(m => ({ m, x: m.elements[12], z: m.elements[14], zone }))); this.mesh = many(g, m, this.at.map(a => a.m)); this.mesh.frustumCulled = false; }
  /** `wide`: how much wider than high the picture is, times how much it takes in. */
  update(x: number, z: number, wide: number) { const key = `${Math.round(x / 2)},${Math.round(z / 2)},${wide.toFixed(1)},${this.at.reduce((h, a) => (h * 3 + +a.zone.group.visible) % 1e9, 7)}`; if (key === this.was) return; this.was = key; let n = 0; for (const a of this.at) if (a.zone.group.visible && Math.abs(a.x - x) < (z - a.z + 2) * wide + 4) this.mesh.setMatrixAt(n++, a.m); this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; }
}
/** An outer wall between two heights: a front door every few steps, on every floor, and none of them used. `z`: its face. `s`: how large the doors are. */
export function front(q: Zone, x0: number, x1: number, y0: number, y1: number, z = 0.95, s = 0.86, col = C.tileDark, k = q.k, doors = q.doors, lamps = 1) {
  k.quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col, PLASTER, 0, 1, [x0, 3]);
  for (let f = Math.ceil(y0 / 5) * 5; f < y1; f += 5) {
    k.box(C.cream, x1 - x0, 0.22, 0.16, (x0 + x1) / 2, f - 0.24, z + 0.06); if (f + 1.4 < y1) { k.quad([[x0, f, z + 0.02], [x1, f, z + 0.02], [x1, f + 1.3, z + 0.02], [x0, f + 1.3, z + 0.02]], C.tile, GLAZE, 0, 1, [x0, 0]); k.box(C.brass, x1 - x0, 0.08, 0.06, (x0 + x1) / 2, f + 1.3, z + 0.04); }
    if (f + 3.4 * s > y1) continue; const n = Math.max(0, Math.floor((x1 - x0 - 0.6) / 4.1)), w = (x1 - x0) / Math.max(1, n); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; doors.push(put(x, f, z, 0, s)); if (lamps) q.air.push({ x: x + 1.35 * s, y: f + 2.45 * s, z: z + 0.7, s: 1.1, c: 0xffc070, a: 0.22 * lamps }); }
  }
}
/** An outer wall that runs away from us, in the plane `x`; it looks to the left (`way` -1) or right. Doors on every floor of it too. */
export function flank(q: Zone, x: number, way: 1 | -1, y0: number, y1: number, z0: number, z1: number, step = 5.4, near = 2) {
  const { k } = q, face = (a: number, b: number, c: number, kind: number, d = 0) => { const X = x + way * d, p = [[X, a, z1], [X, a, z0], [X, b, z0], [X, b, z1]]; k.quad(way > 0 ? [p[1], p[0], p[3], p[2]] : p, c, kind, 0, 1, [0, 3]); }, L = z0 - z1, m = (z0 + z1) / 2;
  face(y0, y1, 0x0a6a70, PLASTER); for (let f = Math.ceil(y0 / 5) * 5; f < y1; f += 5) {
    k.box(C.cream, 1, 0.24, L, x + way * 0.42, f - 0.26, m); if (f + 1.4 < y1) { face(f, f + 1.3, C.tile, GLAZE, 0.02); k.box(C.brass, 0.06, 0.08, L, x + way * 0.05, f + 1.3, m); } if (f + 3.4 > y1) continue;
    for (let i = 0; i < Math.floor((L - 1.2) / step); i++) { const z = z0 - 0.6 - (i + 0.5) * step; (i < near ? q.doors : q.small).push(put(x, f, z, (way * Math.PI) / 2, 0.92)); if (i < 5) q.air.push({ x: x + way * 0.7, y: f + 2.3, z: z - way * 1.24, s: 1.25, c: 0xffc070, a: 0.3 }); }
  }
}
export interface Hall { x0: number; x1: number; deep: number; top: number; seed: number; /** the picture at the far end */ end: 'fan' | 'round' | 'clock'; /** flights of stairs that cross it: z, from, to, which way */ flights: [number, number, number, 1 | -1][]; lamp: [x: number, y: number, z: number, r: number, arms: number]; /** a plaster of its own */ wall?: [number, number]; /** no galleries on the left or right up to this height */ bare?: [number, number] }
export function hall(q: Zone, h: Hall) {
  const { k, air: g } = q, r = rng(h.seed), { x0, x1, deep, top } = h, cx = (x0 + x1) / 2, X = (x1 - x0) / 2, F = 5, tones = h.wall ?? [0x0c8a80, 0x12a094];
  // The floor: chequered, and a carpet down the middle that ends at the far stair.
  k.quad([[x0, 0, -2.4], [x1, 0, -2.4], [x1, 0, -deep], [x0, 0, -deep]], C.cream, COBBLE); k.quad([[cx - 2.4, 0.03, -2.4], [cx + 2.4, 0.03, -2.4], [cx + 2.4, 0.03, -deep], [cx - 2.4, 0.03, -deep]], C.carpet, 9); for (const s of [-1, 1]) k.quad([[cx + s * 2.2 - 0.12, 0.04, -2.4], [cx + s * 2.2 + 0.12, 0.04, -2.4], [cx + s * 2.2 + 0.12, 0.04, -deep], [cx + s * 2.2 - 0.12, 0.04, -deep]], C.brass);
  for (const s of [-1, 1]) for (let f = 0; f * F < top; f++) {
    const x = cx + s * X, y = f * F, z0 = -1.1, wall = (a: number, b: number, c: number, kind: number, dx = 0) => { const p = [[x - s * dx, a, -deep], [x - s * dx, a, z0], [x - s * dx, b, z0], [x - s * dx, b, -deep]]; k.quad(s < 0 ? [p[1], p[0], p[3], p[2]] : p, c, kind); };
    wall(y, y + 1.5, C.tile, GLAZE); wall(y + 1.5, y + 1.68, C.brass, 0, 0.03); wall(y + 1.68, y + F, tones[f % 2], f % 2 ? PAPER : PLASTER);
    if (f > 0) {
      const w = 1.7, L = deep - 2.4, z = -2.4 - L / 2; k.box(C.cream, w, 0.4, L, x - s * w / 2, y - 0.4, z); k.box(C.brass, 0.06, 0.1, L, x - s * (w + 0.02), y - 0.24, z); k.box(C.carpet, 0.9, 0.04, L, x - s * 0.8, y, z);
      k.box(C.brass, 0.09, 0.09, L, x - s * 1.55, y + 0.95, z); for (let p = -2.6; p > -deep; p -= f > 3 ? 4.2 : 2.1) k.box(C.brass, 0.06, 0.95, 0.06, x - s * 1.55, y, p); for (let p = -5; p > -deep; p -= 6.2) k.quad(s > 0 ? [[x, y - 1.5, p], [x, y - 0.4, p], [x - 1.4, y - 0.4, p], [x - 1.3, y - 0.6, p]] : [[x, y - 1.5, p], [x + 1.3, y - 0.6, p], [x + 1.4, y - 0.4, p], [x, y - 0.4, p]], C.wood);
    }
    for (let i = 0; i < Math.floor((deep - 6) / 6.2); i++) { const z = -5.4 - i * 6.2; (i < 3 ? q.doors : q.small).push(put(x - s * 0.02, y, z, s < 0 ? Math.PI / 2 : -Math.PI / 2, 0.96)); if (i < 6 && f < 5) g.push({ x: x - s * 0.7, y: y + 2.45, z: z - s * 1.3, s: 1.25, c: 0xffc070, a: 0.3 }); }
  }
  // The far end.
  const e = -deep; k.quad([[x0, 0, e], [x1, 0, e], [x1, top + 4, e], [x0, top + 4, e]], C.tileDark, PLASTER); k.quad([[x0, top, -1.1], [x1, top, -1.1], [x1, top, e], [x0, top, e]].reverse(), C.tileDark, PLASTER);
  k.box(C.cream, 2 * X, 0.5, 3.4, cx, 9.5, e + 1.7); k.box(C.brass, 2 * X, 0.1, 0.1, cx, 11, e + 3.3); if (h.end !== 'clock') for (let i = 0; i < 4; i++) q.small.push(put(cx + (i - 1.5) * X * 0.46, 10, e + 0.2, 0, 1.1)); for (let i = 0; i < 4; i++) q.small.push(put(cx + (i - 1.5) * X * 0.46, 0, e + 0.2, 0, 1.1));
  if (h.end === 'fan') { const y = 15, R = X * 0.72; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI, b = ((i + 1) / 12) * Math.PI, z = e + 0.3; k.quad([[cx, y, z], [cx + R * Math.cos(a), y + R * Math.sin(a), z], [cx + R * Math.cos(b), y + R * Math.sin(b), z], [cx, y, z]], i & 1 ? 0xffd890 : 0xffc870, GLASS, 0.95); k.beam(C.frame, [cx, y, z + 0.2], [cx + R * Math.cos(a), y + R * Math.sin(a), z + 0.2], 0.16, 0.16, 4); k.beam(C.frame, [cx + R * 0.55 * Math.cos(a), y + R * 0.55 * Math.sin(a), z + 0.2], [cx + R * 0.55 * Math.cos(b), y + R * 0.55 * Math.sin(b), z + 0.2], 0.12, 0.12, 4); k.beam(C.frame, [cx + R * Math.cos(a), y + R * Math.sin(a), z + 0.2], [cx + R * Math.cos(b), y + R * Math.sin(b), z + 0.2], 0.3, 0.3, 4); } k.box(C.frame, R * 2 + 1.2, 0.8, 1, cx, y - 0.8, e + 0.6); g.push({ x: cx, y: y + 3, z: e + 4, s: 15, c: 0xffa040, a: 0.2 }); }
  if (h.end === 'round') { const y = 15.6, R = 4.4; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, b = ((i + 1) / 16) * Math.PI * 2, z = e + 0.3; k.quad([[cx, y, z], [cx + R * Math.cos(a), y + R * Math.sin(a), z], [cx + R * Math.cos(b), y + R * Math.sin(b), z], [cx, y, z]], i & 1 ? 0xffe0a0 : 0xffcc7a, GLASS, 0.95); k.beam(C.frame, [cx + R * Math.cos(a), y + R * Math.sin(a), z + 0.2], [cx + R * Math.cos(b), y + R * Math.sin(b), z + 0.2], 0.3, 0.3, 4); if (i % 2) k.beam(C.frame, [cx, y, z + 0.2], [cx + R * Math.cos(a), y + R * Math.sin(a), z + 0.2], 0.12, 0.12, 4); } g.push({ x: cx, y, z: e + 3, s: 9, c: 0xffa040, a: 0.25 }); }
  if (h.end === 'clock') // three rows of lit doors, one over the other: this wall is nothing but doors
    for (let f = 0; f < 3; f++) { const n = 6 - f, s = 1.12 - f * 0.1, y = 10 + f * 5.3, z = e + 0.2; if (f) { k.box(C.cream, 2 * X, 0.3, 1.2, cx, y - 0.32, e + 0.6); k.box(C.brass, 2 * X, 0.08, 0.08, cx, y + 0.9, e + 1.2); } for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 3.35, R = 0.86 * s, m = y + 2.75 * s; k.box(C.frame, 2.3 * s, 3.9 * s, 0.3, x, y, z); k.box(C.door, 1.72 * s, 2.6 * s, 0.16, x, y + 0.05, z + 0.2); for (const a of [-0.4, 0.4]) for (const [b, h] of [[0.3, 0.8], [1.35, 1]]) k.box(0xc02a1c, 0.56 * s, h * s, 0.05, x + a * s, y + b * s, z + 0.32); k.ball(C.brass, 0.1, x + 0.66 * s, y + 1.2 * s, z + 0.42, 0, 0.6, 1, 6); for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI, b = ((j + 1) / 6) * Math.PI; k.quad([[x, m, z + 0.2], [x + R * Math.cos(a), m + R * Math.sin(a), z + 0.2], [x + R * Math.cos(b), m + R * Math.sin(b), z + 0.2], [x, m, z + 0.2]], j & 1 ? 0xffc870 : 0xffa840, GLASS, 0.95); } g.push({ x, y: m + 0.3, z: z + 1.2, s: 1.8, c: 0xffa040, a: 0.3 }); } }
  for (const [z, y0, y1, s] of h.flights) { const n = 14, W = 2 * X - 3.2; for (let i = 0; i < n; i++) { const t = i / n, x = cx + s * (-X + 1.6 + t * W), y = y0 + (y1 - y0) * t; k.box(C.cream, W / n + 0.08, 0.34, 2.2, x + s * W / n / 2, y - 0.1, z); k.box(C.carpet, W / n + 0.1, 0.05, 1.2, x + s * W / n / 2, y + 0.25, z); k.box(C.brass, 0.06, 1, 0.06, x + s * W / n / 2, y + 0.2, z + 1.05); } k.beam(C.brass, [cx - s * (X - 1.6), y0 + 1.2, z + 1.05], [cx + s * (X - 1.6), y1 + 1.2, z + 1.05], 0.07, 0.07, 5); k.beam(C.wood, [cx - s * (X - 1.6), y0 - 0.4, z + 0.9], [cx + s * (X - 1.6), y1 - 0.4, z + 0.9], 0.22, 0.22, 4); }
  // The chandelier: umbrella ribs with lamps at their tips.
  const [lx, ly, lz, R, arms] = h.lamp; k.beam(C.brass, [lx, top, lz], [lx, ly + 0.6, lz], 0.07, 0.07, 4); for (let i = 0; i < arms; i++) { const a = (i / arms) * 6.2832 + r() * 0.05, x = lx + Math.sin(a) * R, z = lz + Math.cos(a) * R; k.rope(C.brass, [[lx, ly + 0.2, lz], [lx + Math.sin(a) * R * 0.58, ly - 1.1, lz + Math.cos(a) * R * 0.58], [x, ly - 0.5, z]], 0.07, 5, 4); k.ball(0xffe0a0, 0.3, x, ly - 0.2, z, 0, 2, 1, 7); g.push({ x, y: ly - 0.2, z, s: 1.5, c: 0xffc070, a: 0.38 }); }
}
void PLANK;
