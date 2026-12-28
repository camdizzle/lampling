/** The coats of the cloakroom: one shape, near and far, in hundreds of places; only those that can be in the picture are drawn. */
import * as THREE from 'three';
import { BRASS, Kit, LIT, NAP, PLAIN, coats, soften } from './cloaks-kit';
import { C } from './cloaks-look';

const prof = (v: number) => (v < 0.09 ? 0.32 + v * 6.2 : v < 0.45 ? 0.88 - (v - 0.09) * 0.5 : 0.7 + (v - 0.45) * 1.15);
/** A coat on its hanger; the hook at the origin, five long. White cloth: it is dyed where it hangs. */
function shape(fine: boolean) {
  const k = new Kit(), arm: number[] = [], done = (f: (x: number, y: number) => [number, number, number]) => { for (let i = arm.length / 3; i < k.p.length / 3; i++) arm.push(...f(k.p[i * 3], k.p[i * 3 + 1])); }, sway = (_x: number, y: number): [number, number, number] => [0, 0, Math.min(1, Math.max(0, (0.2 - y) / 5))];
  const N = fine ? 22 : 8, M = fine ? 8 : 4, at = (u: number, v: number, out = 0) => { const a = 0.16 + u * (6.2832 - 0.32), f = 1 + (v > 0.4 ? 0.09 * (v - 0.4) * 1.7 * Math.sin(a * 6) : 0), R = prof(v) * f + out; return [Math.sin(a) * R, 0.35 - v * 5.1, Math.cos(a) * R * 0.5]; };
  k.skin((u, v) => at(u, 1 - v), N, M, 0xffffff, NAP, 0, true);
  if (fine) {
    // Open below the last button, and lined with warm light that has gone out.
    k.skin((u, v) => { const [x, y, z] = at(1 - u, 1 - v * 0.5, -0.05); return [x, y, z]; }, 10, 2, 0x6a3a28, PLAIN, 0, true);
    for (const e of [-1, 1]) { const l = [[0, -0.12, 0.5], [e * 0.6, 0.1, 0.36], [e * 0.4, -1.35, 0.54], [e * 0.08, -1.9, 0.5]]; k.quad(e > 0 ? [l[0], l[3], l[2], l[1]] : l, 0x8a8a8a, NAP); }
    k.turn(0x9a9a9a, [[0.3, 0.12], [0.4, 0.42], [0.34, 0.46]], 0, 0, 0, 10, NAP, 0, 0.7); k.rope(C.rail, [[0, 0.45, 0], [0.14, 0.62, 0], [0, 0.78, 0], [-0.12, 0.66, 0]], 0.035, 5, 4, BRASS);
    // The number it was given, on a string.
    k.quad([[-0.5, -1.1, 0.62], [-0.2, -1.06, 0.62], [-0.23, -0.66, 0.6], [-0.53, -0.7, 0.6]], 0xffe8c0, PLAIN, 0.04);
  }
  done(sway);
  for (let i = 0; i < 4; i++) { const y = -1.95 - i * 0.62, z = 0.5 * prof((0.35 - y) / 5.1) + 0.05, r = fine ? 0.085 : 0.12, n = fine ? 7 : 4; k.skin((u, v) => [0.18 + Math.cos(u * 6.2832) * r * v, y + Math.sin(u * 6.2832) * r * v, z + 0.03 * (1 - v)], n, 1, C.button, LIT, 1, true); } done(sway);
  const T = fine ? 7 : 3, S = fine ? 7 : 4; for (const e of [-1, 1]) {
    const cx = (t: number) => e * (0.74 + 0.377 * t), cy = (t: number) => -0.14 - 2.876 * t, ring = (r: (t: number) => number, t0: number, t1: number, n: number, col: number, kind: number, glow = 0) => { k.skin((u, v) => { const t = t1 + (t0 - t1) * v, a = u * 6.2832, R = r(t); return [cx(t) + Math.sin(a) * R, cy(t), 0.05 + Math.cos(a) * R]; }, S, n, col, kind, glow, true); done((_x, y) => [e, Math.min(1, Math.max(0, (-0.14 - y) / 2.876)), Math.min(1, Math.max(0, (0.2 - y) / 5))]); };
    ring(t => 0.3 - 0.03 * Math.sin(t * 9), 0, 1, T, 0xffffff, NAP); if (fine) { ring(() => 0.345, 0.88, 1, 1, 0xb07a50, NAP); }
    const y = cy(0.94); k.skin((u, v) => [cx(0.94) + 0.1 + Math.cos(u * 6.2832) * 0.06 * v, y + Math.sin(u * 6.2832) * 0.06 * v, 0.41], fine ? 6 : 3, 1, C.button, LIT, 0.8, true); done((_x, _y) => [e, 0.94, 0.6]);
  }
  const g = k.geometry(); g.setAttribute('aArm', new THREE.Float32BufferAttribute(arm, 3)); return soften(g);
}
export interface Coat { x: number; y: number; z: number; s: number; ry: number; c: THREE.Color; /** it glides along its rail between two x */ from?: number; to?: number }
/** All of them. `near` from about z -9 on, `far` behind. */
export class Rack {
  group = new THREE.Group(); private near: THREE.InstancedMesh; private far: THREE.InstancedMesh; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private p = new THREE.Vector3(); private s = new THREE.Vector3(); private was = 1e9; private wide = 0;
  constructor(public all: Coat[]) {
    const mat = coats(), make = (fine: boolean, n: number) => { const o = new THREE.InstancedMesh(shape(fine), mat, n); o.setColorAt(0, new THREE.Color()); o.frustumCulled = false; o.receiveShadow = fine; this.group.add(o); return o; }; this.near = make(true, 80); this.far = make(false, 130);
  }
  update(x: number, z: number, wide: number, time: number) {
    const glides = this.all.some(c => c.from !== undefined && Math.abs(c.x - x) < 40); if (!glides && Math.abs(x - this.was) < 1 && wide === this.wide) return; this.was = x; this.wide = wide; let a = 0, b = 0;
    for (const c of this.all) {
      let cx = c.x; if (c.from !== undefined) { const w = c.to! - c.from; cx = c.from + ((((c.x - c.from + time * 0.55) % w) + w) % w); } if (Math.abs(cx - x) > (z - c.z) * wide + 3) continue;
      const fine = c.z > -8.5, o = fine ? this.near : this.far, i = fine ? a : b; if (i >= (fine ? 80 : 130)) continue; if (fine) a++; else b++;
      this.m.compose(this.p.set(cx, c.y, c.z), this.q.setFromEuler(this.e.set(0, c.ry, c.from !== undefined ? 0.05 * Math.sin(time * 1.3 + c.x) : 0)), this.s.setScalar(c.s)); o.setMatrixAt(i, this.m); o.setColorAt(i, c.c);
    }
    for (const [o, n] of [[this.near, a], [this.far, b]] as const) { o.count = n; o.instanceMatrix.needsUpdate = true; o.instanceColor!.needsUpdate = true; }
  }
}
