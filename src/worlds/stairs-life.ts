/** Small life on the terraces of The Sea on the Stairs: frogs that sleep on the edges of the panes and jump in when he comes too near, and dragonflies that stand in the air above them. */
import * as THREE from 'three';
import type { Frame } from '../contracts';
import { level } from '../level';
import { H } from '../levels/stairs';
import type { State } from '../sim';
import { Build, type Stuff } from './stairs-kit';

/** Where they sit, which way they look, and how large. All in front of or behind the way, never in it. */
const SEATS: [x: number, z: number, way: 1 | -1, s: number, c: number][] = [[5.2, 1.05, 1, 0.9, 0x5ad05a], [20.4, 1.15, -1, 0.8, 0xffc83a], [27, 1.15, -1, 1, 0x5ad05a], [38.2, 1.15, -1, 0.85, 0xff8a5a], [45.6, 1.15, -1, 0.95, 0x5ad05a], [58, 1.15, 1, 0.8, 0xffc83a], [76.4, 1.15, -1, 1, 0x5ad05a], [79.6, 1.15, 1, 0.8, 0xff8a5a], [91.2, 1.05, -1, 0.95, 0x5ad05a], [96.6, 1.05, 1, 0.75, 0xffc83a]];
const floorAt = (x: number) => Math.max(...level.solids.filter(o => o.kind === 'ground' && o.wake === undefined && x > o.x && x < o.x + o.w && o.y < -5).map(o => o.y + o.h));
function frog() {
  const k = new Build(), c = 0xffffff, belly = 0xfff4d0; k.ball(c, 0.27, 0, 0.21, 0, 0, 0.06, 0.78, 12); k.ball(belly, 0.2, 0.1, 0.15, 0, 0, 0.08, 0.75, 10); k.ball(c, 0.19, 0.2, 0.32, 0, 0, 0.06, 0.72, 12);
  for (const e of [-1, 1]) { k.ball(c, 0.085, 0.2, 0.45, e * 0.11, 0, 0.06, 0.9, 8); k.ball(c, 0.14, -0.1, 0.12, e * 0.2, 0, 0.05, 0.75, 8); k.ball(c, 0.06, 0.02, 0.03, e * 0.29, 0, 0.05, 0.5, 6); k.beam(c, [0.2, 0.18, e * 0.14], [0.27, 0.02, e * 0.2], 0.045, 0.05, 5); k.rope(0x4a2a50, [[0.14, 0.455, e * 0.185], [0.2, 0.43, e * 0.2], [0.26, 0.455, e * 0.18]], 0.016, 4, 4); }
  return k;
}
interface One { y: number; t: number; gone: number; dir: number }
export class Frogs {
  group = new THREE.Group(); private m: THREE.InstancedMesh; private all: One[]; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(); private P = new THREE.Vector3(); private S = new THREE.Vector3();
  constructor(mat: Stuff) { this.m = new THREE.InstancedMesh(frog().geometry(), mat, SEATS.length); this.m.castShadow = true; this.m.frustumCulled = false; SEATS.forEach((q, i) => this.m.setColorAt(i, new THREE.Color(q[4]))); this.all = SEATS.map(([x]) => ({ y: floorAt(x), t: 0, gone: 0, dir: 1 })); this.group.add(this.m); this.group.name = 'frogs'; }
  reset() { for (const o of this.all) Object.assign(o, { t: 0, gone: 0 }); }
  /** Something was heard at x, so far off. */
  startle(x: number, far: number) { this.all.forEach((o, i) => { if (!o.t && Math.abs(SEATS[i][0] - x) < far) o.t = 1e-3 + (i % 3) * 0.05; }); }
  update(s: State, f: Frame, sea: number) {
    this.all.forEach((o, i) => { const [x, z, way, r] = SEATS[i], near = Math.abs(s.x - x) < 1.7 && Math.abs(s.y - o.y) < 1.4; if (near && !o.t) o.t = 1e-3; if (o.t) o.t += f.dt; if (sea > o.y - 0.5 && !o.t) o.t = 1e-3;
      // Up and over the edge of the stone, forwards out of the picture, or down into the pane.
      const k = Math.min(1, o.t / 0.62), out = k >= 1; if (out && !near && sea < 0 && Math.abs(s.x - x) > 16) o.t = 0; const breath = 1 + 0.045 * Math.sin(f.time * 1.7 + i * 1.3), up = Math.sin(Math.min(1, k * 1.2) * Math.PI * 0.84) * 1.15 * (k > 0 ? 1 : 0) - k * k * 1.1;
      this.E.set(0, way > 0 ? -0.5 : Math.PI + 0.5, k ? 0.6 - 1.5 * k : 0, 'YXZ'); this.Q.setFromEuler(this.E); this.P.set(x - way * 0.5 * k, o.y + (level.waters.some(w => x > w.x && x < w.x + w.w && Math.abs(w.y - o.y) < 0.1) ? H.pane * 0.86 : 0) + up, z + 0.75 * k); const h = out ? 0.0001 : r * 0.95; this.S.set(h * (k ? 1.18 : 1), h * (k ? 0.9 : breath), h); this.m.setMatrixAt(i, this.M.compose(this.P, this.Q, this.S)); });
    this.m.instanceMatrix.needsUpdate = true;
  }
}
/** Dragonflies: they stand in the air over a pane, and then are somewhere else. */
export class Dragonflies {
  group = new THREE.Group(); private m: THREE.InstancedMesh; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(); private P = new THREE.Vector3(); private S = new THREE.Vector3(); private list: { x: number; y: number; z: number; p: number }[] = []; private time = { value: 0 };
  constructor() {
    const k = new Build(); k.behind = true; k.beam(0xffffff, [-0.36, 0, 0], [0.02, 0, 0], 0.018, 0.034, 5, 0, 0.3); k.ball(0xffffff, 0.052, 0.07, 0.005, 0, 0, 0.3, 1, 7); k.ball(0x2a2050, 0.045, 0.125, 0.012, 0, 0, 0.1, 1, 7); k.sway = 1; for (const e of [-1, 1]) for (const [x, w] of [[0.07, 0.3], [-0.03, 0.26]]) k.quad([[x - 0.03, 0.03, 0], [x + 0.03, 0.03, 0], [x + 0.05, 0.03, e * w], [x - 0.05, 0.03, e * w]], 0xe8fff8, 0, 0.4);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: THREE.DoubleSide }), time = this.time; mat.onBeforeCompile = sh => { sh.uniforms.uTime = time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aE; uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += aE.y * abs(position.z) * 0.9 * sin(uTime * 70.0 + float(gl_InstanceID));').replace('#include <color_vertex>', '#include <color_vertex>\nif (aE.y > 0.5) vColor.rgb = vec3(0.86, 1.0, 0.95);'); }; mat.customProgramCacheKey = () => 'stairs-dragonfly';
    level.waters.forEach((w, i) => { const many = Math.min(3, Math.ceil(w.w / 6)); for (let n = 0; n < many; n++) this.list.push({ x: w.x + ((n + 0.5) * w.w) / many, y: w.y + 0.95 + 0.5 * ((i + n) % 3), z: -2.6 + 3.6 * ((n + i) % 2), p: i * 1.7 + n * 2.3 }); });
    this.m = new THREE.InstancedMesh(k.geometry(), mat, this.list.length); this.list.forEach((_, i) => this.m.setColorAt(i, new THREE.Color([0x20b8c8, 0xf0584a, 0x5a50e0][i % 3]))); this.m.frustumCulled = false; this.group.add(this.m); this.group.name = 'dragonflies';
  }
  update(s: State, f: Frame, sea: number) {
    this.time.value = f.time; this.list.forEach((o, i) => { const t = f.time * 0.5 + o.p, n = Math.floor(t), k = Math.min(1, (t - n) * 4), u = 1 - (1 - k) ** 3, at = (q: number, m: number) => { const v = Math.sin(q * 127.1 + i * 31.7 + m) * 43758.5; return v - Math.floor(v) - 0.5; }, a = at(n, 0), b = at(n + 1, 0);
      let x = o.x + 3.6 * (a + (b - a) * u); const y = Math.max(o.y, sea > -9 ? sea + 0.7 + (i % 3) * 0.4 : -99) + 0.5 * (at(n, 5) + (at(n + 1, 5) - at(n, 5)) * u) + 0.04 * Math.sin(f.time * 3 + i), d = x - s.x; if (Math.abs(d) < 1.6 && Math.abs(y - s.y - 0.5) < 1.4) x += (Math.sign(d) || 1) * (1.6 - Math.abs(d)); const h = Math.abs(x - f.hx) > 28 ? 0 : 1.35;
      this.S.set(h, h, h); this.P.set(x, y, o.z); this.E.set(0, (b < a ? Math.PI : 0) + 0.5, 0.12 + 0.3 * (1 - k) * Math.min(1, k * 6), 'YXZ'); this.Q.setFromEuler(this.E); this.m.setMatrixAt(i, this.M.compose(this.P, this.Q, this.S)); }); this.m.instanceMatrix.needsUpdate = true;
  }
}
