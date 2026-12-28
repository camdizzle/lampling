/** Small life round the beds: fish that follow a light as the beds do, swans asleep on the water, moths at the lamps, and the blanket he pulls up at the end. */
import * as THREE from 'three';
import { rng } from '../art';
import type { Frame } from '../contracts';
import type { State } from '../sim';
import { seaTop } from '../sea';
import { Build } from './ferry-kit';
import { KNIT, linen, over, QUILT, second } from './beds-kit';
import { C } from './beds-look';

const FISH = 22, SWANS: [number, number, number, number][] = [[-6, -8.2, 0.5, 1], [-3.4, -9.4, 2.6, 0.92], [36.6, -5.2, 2.7, 0.95], [72.6, -6.4, 0.3, 1], [75.4, -7.6, 1.0, 0.8], [77, -6.2, 0.2, 0.55], [78.2, -6.9, 0.5, 0.5], [134.6, -6.6, 2.4, 1], [157.6, -5.6, 0.2, 0.95], [189, -5.4, 0.4, 0.9], [205, -6, 2.8, 1], [207.6, -7, 0.6, 0.86], [244, -8, 0.4, 1]], MOTHS = 12;
function swan() {
  const k = new Build(), w = 0xfbf8ee; k.push(0, 0.16, 0, 0, [1.05, 0.5, 0.62]); k.ball(w, 1, 0, 0, 0, 0, 0.1, 1, 14); k.pop(); k.rope(w, [[-0.7, 0.3, 0], [-1.05, 0.5, 0], [-1.35, 0.62, 0]], t => 0.3 * (1 - t) + 0.02, 5, 8, 0, 0.1);
  for (const s of [-1, 1]) { k.push(-0.15, 0.42, s * 0.36, s * 0.08, [0.95, 0.36, 0.24]); k.ball(0xffffff, 1, 0, 0, 0, 0, 0.14, 1, 11); k.pop(); k.push(-0.6, 0.6, s * 0.28, 0, [0.6, 0.22, 0.16], 0, 0.35); k.ball(0xffffff, 1, 0, 0, 0, 0, 0.14, 1, 9); k.pop(); }
  // The neck laid back, and the head put away under a wing.
  k.rope(w, [[0.78, 0.34, 0], [1.06, 0.78, 0.02], [0.92, 1.16, 0.05], [0.56, 1.14, 0.1], [0.28, 0.86, 0.16]], t => 0.16 - 0.03 * t, 13, 8, 0, 0.12); k.push(0.2, 0.84, 0.18, 0, [1.25, 0.9, 0.9], 0, 0.3); k.ball(w, 0.2, 0, 0, 0, 0, 0.12, 0.9, 10); k.ball(0x201820, 0.09, -0.17, 0.02, 0, 0, 0, 0.9, 7); k.rope(0xff7a28, [[-0.16, 0, 0], [-0.34, -0.05, 0.02], [-0.52, -0.08, 0.04]], t => 0.085 * (1 - 0.55 * t), 4, 7, 0, 0.25); k.rope(0x201820, [[-0.07, 0.02, 0.17], [-0.02, -0.02, 0.185], [0.04, 0.02, 0.17]], 0.014, 4, 4); k.pop(); return k.geometry();
}
function fish() { const k = new Build(); k.push(0, 0, 0, 0, [1, 1, 0.42]); k.turn(0xb8e8d8, [[0.001, -0.42], [0.085, -0.28], [0.13, -0.05], [0.1, 0.2], [0.03, 0.36], [0.02, 0.4]].map(q => [q[0], q[1]]), 0, 0, 0, 7, 7, 0.14); k.pop(); k.cut(0xffc080, [[0, 0.36], [0.15, 0.56], [0, 0.5], [-0.15, 0.56]], 0.01, 0.02, 0, 0.3); return k.geometry().rotateZ(Math.PI / 2); }

export class Life {
  group = new THREE.Group(); private fish: THREE.InstancedMesh; private swans: THREE.InstancedMesh; private moths: THREE.InstancedMesh; private blanket: THREE.Mesh; private f: { x: number; y: number; z: number; v: number; dx: number; dy: number; dz: number; t: number }[] = []; private at = 0; private tucked = 0; private won = false; private lamps: number[][];
  private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(0, 0, 0, 'YXZ'); private P = new THREE.Vector3(); private S = new THREE.Vector3();
  constructor(private waters: { x0: number; x1: number }[], private bedside: { x: number; y: number; z: number }) {
    const mat = linen(), r = rng(12), inst = (g: THREE.BufferGeometry, n: number, m: THREE.Material = linen()) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; this.group.add(q); return q; };
    this.fish = inst(fish(), FISH); this.swans = inst(swan(), SWANS.length); const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.13, 0.11, 0, 0.15, -0.05, 0, 0, 0, 0, -0.15, -0.05, 0, -0.13, 0.11, 0], 3)); this.moths = inst(wing, MOTHS, new THREE.MeshBasicMaterial({ color: 0xffeec0, side: THREE.DoubleSide }));
    for (let i = 0; i < FISH; i++) { const g = Math.floor(i / 8); this.f.push({ x: 0, y: -1.6, z: 0, v: 0, dx: -1.4 - (i % 8) * 0.55 + r() * 0.8 - g * 1.2, dy: -1.15 - g * 0.65 - r() * 0.5, dz: 0.9 - r() * 1.1, t: r() * 9 }); }
    // The blanket: first it lies over his feet's end and on the grass, at the end it lies over him.
    const k = new Build(); k.order = second(3); const x0 = -1.75, x1 = 3.02, at = (u: number, v: number) => { const x = x0 + u * (x1 - x0), side = 0.3, d = v < side ? 1 - v / side : 0, z = 0.98 - Math.max(0, (v - side) / (1 - side)) * 3.5; return d ? [x, 0.06 - d * (0.62 + 0.08 * Math.sin(x * 2.2)), 1.08 + 0.1 * Math.sin(x * 4) * d] : [x, 0.07 + over(x, z) * 1.12, z]; };
    for (let j = 0; j < 14; j++) for (let i = 0; i < 22; i++) k.quad([at(i / 22, j / 14), at((i + 1) / 22, j / 14), at((i + 1) / 22, (j + 1) / 14), at(i / 22, (j + 1) / 14)], C.quilts[4], QUILT, 0.13, 1, [(i / 22) * 4.8, (j / 14) * 4.2]); k.order = 0; k.rope(C.linen, Array.from({ length: 17 }, (_, i) => { const p = at(0.01, i / 16); return [p[0], p[1] + 0.03, p[2]]; }), 0.08, 34, 7, KNIT, 0.18);
    this.blanket = k.mesh(mat); this.group.add(this.blanket); this.lamps = [[10.6, 4.9, -2.3], [24, 5.6, -2], [bedside.x - 3.25, bedside.y + 3.0, bedside.z - 2.6]]; this.reset();
  }
  reset() { this.tucked = 0; this.won = false; this.at = NaN; }
  win() { this.won = true; }
  update(s: State, f: Frame, lamp: THREE.Vector3 | null) {
    const dt = Math.min(f.dt, 0.05), t = f.time, hx = f.hx, w = this.waters.reduce((p, q) => (Math.max(q.x0 - hx, hx - q.x1, 0) < Math.max(p.x0 - hx, hx - p.x1, 0) ? q : p)), goal = Math.max(w.x0 + 8, Math.min(w.x1 - 3, hx)), jump = !(Math.abs(goal - this.at) < 9); this.at = goal; void s;
    this.f.forEach((q, i) => { const want = Math.max(w.x0 + 0.7, Math.min(w.x1 - 0.7, goal + q.dx * (0.7 + 0.3 * Math.sin(t * 0.3 + q.t)))), wy = q.dy + 0.16 * Math.sin(t * 0.7 + q.t); if (jump) { q.x = want; q.y = wy; q.z = q.dz; q.v = 0.4; } const d = want - q.x, v = Math.max(-11, Math.min(11, d * 1.9 + 0.35 * Math.sin(t * 0.6 + q.t))); q.v += (v - q.v) * Math.min(1, dt * 3.2); q.x += q.v * dt; q.y += (wy - q.y) * Math.min(1, dt); const way = q.v < 0 ? Math.PI : 0, fast = Math.min(1, Math.abs(q.v) / 5); this.E.set(0, way + (0.25 + 0.2 * fast) * Math.sin(t * (4 + 9 * fast) + q.t * 7), 0.12 * Math.sin(t * 0.7 + q.t)); this.fish.setMatrixAt(i, this.M.compose(this.P.set(q.x, q.y, q.dz), this.Q.setFromEuler(this.E), this.S.setScalar(0.62 + 0.3 * ((i * 7) % 5) / 5))); }); this.fish.instanceMatrix.needsUpdate = true;
    let shown = 0; SWANS.forEach(([x, z, a, size], i) => { if (Math.abs(x - hx) > 34) return; this.E.set(0.03 * Math.sin(t * 0.8 + i), a + 0.1 * Math.sin(t * 0.13 + i * 2), 0.03 * Math.sin(t * 0.6 + i * 3)); this.swans.setMatrixAt(shown++, this.M.compose(this.P.set(x + 0.4 * Math.sin(t * 0.09 + i), seaTop(x, z) + 0.05, z), this.Q.setFromEuler(this.E), this.S.set(size, size * (1 + 0.02 * Math.sin(t * 1.1 + i)), size))); }); this.swans.count = shown; this.swans.instanceMatrix.needsUpdate = true;
    // Moths: three at each of the nearest lamps.
    const near = [...this.lamps, ...(lamp ? [[lamp.x, lamp.y, lamp.z]] : [])].sort((a, b) => Math.abs(a[0] - hx) - Math.abs(b[0] - hx)); for (let i = 0; i < MOTHS; i++) { const l = near[Math.min(near.length - 1, i % 3 ? 0 : 1)], a = t * (1.3 + (i % 4) * 0.35) + i * 2.1, R = 0.5 + 0.35 * Math.sin(t * 0.9 + i * 1.7); this.E.set(0.6, a * 0.7, 0.4 * Math.sin(a * 2)); this.moths.setMatrixAt(i, this.M.compose(this.P.set(l[0] + Math.cos(a) * R, l[1] + 0.35 * Math.sin(a * 1.7 + i), l[2] + 0.3 + Math.sin(a) * R * 0.7), this.Q.setFromEuler(this.E), this.S.set(Math.abs(Math.sin(t * 19 + i * 2)) * 0.9 + 0.12, 1, 1))); } this.moths.instanceMatrix.needsUpdate = true;
    // He tucks the blanket in: it comes up over the feet.
    if (this.won) this.tucked = Math.min(1, this.tucked + dt / 1.5); const k = this.tucked * this.tucked * (3 - 2 * this.tucked), b = this.bedside; this.blanket.visible = Math.abs(b.x - hx) < 40; this.blanket.position.set(b.x, b.y + 0.98 - 0.06 * (1 - k), b.z + (1 - k) * 0.25); this.blanket.scale.set(0.42 + 0.58 * k, 1 + 0.3 * Math.sin(k * Math.PI) + 0.02 * Math.sin(t * 1.1), 1); this.blanket.position.x += (1 - k) * -1.05;
  }
}
