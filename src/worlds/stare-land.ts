/** The earth of The Staring Field: a path worn into the top of it, the cut below, full of striped seeds and pale roots, and the fields that roll away on both sides. */
import * as THREE from 'three';
import { noise } from '../art';
import { level } from '../level';
import { Reef } from './reef-kit';
import { BACK, C, FRONT, PAPER, fieldAt, fieldMat, floors, lerp, smooth } from './stare-kit';

/** The front edge wanders a little. */
const edge = (x: number) => FRONT + 0.10 * (noise(x * 0.7, 3) - 0.5) + 0.05 * (noise(x * 2.7, 8) - 0.5);
const lip = (x: number) => 0.05 * (noise(x * 1.3, 40) - 0.5);
/** The ground under so many leaves. */
const SHADE = C(0x4d6058), BED = C(0x5a7a86);
export function land(into: THREE.Object3D) {
  const cut = new Reef(24), all = floors(), ground = PAPER.ground, loam = PAPER.loam;
  const bottomAt = (x: number, z: number) => fieldAt(x, z) - 1.6;
  all.forEach(o => {
    const y = o.y + o.h, wall = o.w <= 2.5 && o.h > 20, x0 = wall && o.x < 0 ? -60 : o.x, x1 = wall && o.x > 0 ? o.x + 60 : o.x + o.w, n = Math.max(1, Math.round((x1 - x0) / 0.8)), low = (x: number) => Math.min(y - 0.5, bottomAt(x, FRONT + 0.1), o.x > 100 && o.x < 106 ? y - 6 : 99);
    // Cut into stretches, so that a long floor lies in several bins.
    for (let a = x0; a < x1 - 0.01; a += 24) { const b = Math.min(x1, a + 24), m = Math.max(1, Math.round((b - a) / (x1 - x0) * n)), h = cut.at((a + b) / 2);
      h.sheet(m, 6, (u, v, p) => { const x = lerp(a, b, u), z = lerp(edge(x), BACK - 0.5, v); p.set(x, y + (v > 0.99 ? -0.45 : v < 0.01 ? -0.07 + lip(x) : 0), z); }, (_u, v, p, d) => { d.c.copy(ground).lerp(loam, 0.35 * smooth(noise(p.x * 0.9, p.z * 1.6), 0.45, 0.8) + (v < 0.1 ? 0.3 : 0)); d.glow = 0; d.tip = 0; });
      h.sheet(m, 10, (u, v, p) => { const x = lerp(a, b, u), w = 1 - v, q = Math.pow(w, 1.5), t = lerp(y - 0.07 + lip(x), low(x), q); p.set(x, t, edge(x) - 0.10 * smooth(q, 0, 0.12) + 0.16 * (noise(x * 0.6, t * 0.9) - 0.5) * smooth(w, 0, 0.2)); }, (_u, _v, p, d) => { d.c.copy(loam); d.tip = y - p.y; }); }
    // Side walls, only where the neighbour is lower.
    for (const [x, s] of [[x0, -1], [x1, 1]] as const) { const next = all.reduce((m, q) => (q !== o && x + s * 0.1 > q.x && x + s * 0.1 < q.x + q.w ? Math.max(m, q.y + q.h) : m), -99); if (next >= y - 0.01) continue; const to = next > -99 ? next - 0.3 : Math.min(low(x), y - 12);
      cut.at(x).sheet(5, 10, (u, v, p) => { const z = lerp(edge(x), BACK - 1.2, s > 0 ? u : 1 - u), w = 1 - v, t = lerp(y - 0.05, to, w); p.set(x + s * 0.09 * noise(z, t * 0.8, x) * smooth(w, 0, 0.2) * smooth(Math.min(u, 1 - u), 0, 0.15), t, z); }, (_u, _v, p, d) => { d.c.copy(loam); d.tip = y - p.y; }); }
  });
  cut.build(fieldMat({ earth: true }), into, true);
  // The fields behind, and the slope in front.
  const end = level.solids.reduce((m, o) => Math.max(m, o.x + o.w), 0), field = new Reef(40), tint = (p: THREE.Vector3, d: { c: THREE.Color }) => { const k = smooth(noise(p.x * 0.10, p.z * 0.12, 8), 0.3, 0.6), d0 = p.z > 0 ? 9 : -p.z - 2.6; d.c.copy(ground).lerp(p.z > 0 ? SHADE : BED, smooth(d0, 0, 2.2) * (0.70 + 0.28 * k) * (1 - 0.55 * smooth(-p.z, 30, 90))); };
  const zs = [BACK, -2.4, -3, -4, -5.2, -6.8, -9, -12, -16, -21, -27, -35, -45, -58, -75, -95, -120, -150, -190];
  for (let x = -60; x < end + 60; x += 40) field.at(x + 1, -9).sheet(44, zs.length - 1, (u, v, p) => { const z = zs[Math.round(v * (zs.length - 1))], q = x + u * 40; p.set(q, fieldAt(q, z), z); }, (_u, _v, p, d) => tint(p, d));
  for (const [a, b] of [[-420, -60], [end + 60 - ((end + 120) % 40), end + 420]]) field.at(a + 1, -9).sheet(24, zs.length - 1, (u, v, p) => { const z = zs[Math.round(v * (zs.length - 1))], q = lerp(a, b, u); p.set(q, fieldAt(q, z), z); }, (_u, _v, p, d) => tint(p, d));
  const fs = [FRONT - 0.35, 1.7, 2.4, 3.4, 4.6, 6, 8, 10.5, 14, 19, 26]; for (let x = -40; x < end + 40; x += 40) field.at(x + 1, 3).sheet(56, fs.length - 1, (u, v, p) => { const z = fs[fs.length - 1 - Math.round(v * (fs.length - 1))], q = x + u * 40; p.set(q, fieldAt(q, z), z); }, (_u, _v, p, d) => tint(p, d));
  field.build(fieldMat({ far: true }), into, false);
}
