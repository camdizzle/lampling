/** Everybody else's beds: one behind the other to the horizon, a lamp on each. They keep to a winding line round him, but take their time over it; on the last water they come along behind. And over it the other river, the one of stars. */
import * as THREE from 'three';
import { rng } from '../art';
import { seaTop } from '../sea';
import { Build, glows, type Glow } from './ferry-kit';
import { BED, bedLamp, dreamer, HEAD, KNIT, linen, mattress, posts, quilt } from './beds-kit';
import { C } from './beds-look';

interface Boat { x: number; v: number; z: number; off: number; turn: number; size: number; t: number }
const MANY = 25, HALF = 0.51, AWAY = 21.3;
/** Halos that move: `at(i, x, y, z)`. */
export class Lights { mesh: THREE.Mesh; private a: THREE.InstancedBufferAttribute; constructor(g: Glow[]) { this.mesh = glows(g); this.a = (this.mesh.geometry as THREE.InstancedBufferGeometry).getAttribute('aP') as THREE.InstancedBufferAttribute; this.a.setUsage(THREE.DynamicDrawUsage); } at(i: number, x: number, y: number, z: number, s?: number) { const a = this.a.array as Float32Array; a[i * 4] = x; a[i * 4 + 1] = y; a[i * 4 + 2] = z; if (s !== undefined) a[i * 4 + 3] = s; this.a.needsUpdate = true; } }

export class Fleet {
  group = new THREE.Group(); private all: Boat[] = []; private mesh: THREE.InstancedMesh; private lights: Lights; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(0, 0, 0, 'YXZ'); private P = new THREE.Vector3(); private S = new THREE.Vector3(); private L = new THREE.Vector3(); private at = NaN;
  constructor(/** where the last water begins: from there on they come along behind him */ private last: number, private end: number) {
    const k = new Build(), r = rng(31), c = new THREE.Color(); posts(k, false); bedLamp(k, HEAD, 1.7); mattress(k, false); dreamer(k, 0xffffff, false, KNIT); quilt(k, 3, false, 0xffffff);
    this.mesh = new THREE.InstancedMesh(k.geometry(), linen(), MANY); this.mesh.frustumCulled = false; this.mesh.castShadow = false; const g: Glow[] = [];
    for (let i = 0; i < MANY; i++) { const t = i / (MANY - 1), z = -9.4 - i * 4.4 - i * i * 0.085, wide = HALF * (AWAY - z); this.all.push({ x: 0, v: 0, z, off: wide * (0.12 + 0.58 * Math.sin(i * 0.8 + 3.5) * (1 - 0.3 * t)), turn: 0.5 * Math.cos(i * 0.8 + 3.5) + (r() - 0.5) * 0.3, size: 0.98 + r() * 0.12, t: r() * 9 });
      this.mesh.setColorAt(i, c.set(C.quilts[[0, 1, 5, 2, 4, 0, 2, 1, 5, 4][i % 10]])); g.push({ x: 0, y: 0, z, s: 1.5 + 2.6 * t, c: C.lamp, a: 0.36, live: 0.3 }, { x: 0, y: 0, z, s: 1.3 + 2.2 * t, c: 0xffa040, a: 0.24, live: 0.6 }); }
    this.lights = new Lights(g); this.group.add(this.mesh, this.lights.mesh);
  }
  update(dt: number, time: number, hx: number, night: number) {
    const jump = !(Math.abs(hx - this.at) < 6), behind = Math.min(1, Math.max(0, (hx - this.last) / 10)); this.at = hx;
    this.all.forEach((b, i) => {
      const wide = HALF * (AWAY - b.z) * 2.3 + 9, tail = i < 15 ? -5.5 - (i % 5) * 0.16 * (AWAY - b.z) * 0.62 - i * 0.12 : b.off - wide * 0.1, off = b.off + (tail - b.off) * behind, to = Math.min(hx + off, this.end + off * 0.4), top = 3.4 + 6 * behind;
      if (jump) { b.x = to; b.v = 0; } else { const d = to - b.x, w = Math.max(-top, Math.min(top, d * 0.7)); b.v += Math.max(-3.2 * dt, Math.min(3.2 * dt, w - b.v)); b.x += b.v * dt; if (b.x - hx > wide / 2) b.x -= wide; else if (b.x - hx < -wide / 2) b.x += wide; }
      const y = seaTop(b.x, b.z) + 0.44 + 0.05 * Math.sin(time * 0.8 + b.t), turn = b.turn * (1 - 0.6 * behind) + 0.06 * Math.sin(time * 0.23 + b.t); this.E.set(0.02 * Math.sin(time * 0.9 + b.t), turn, 0.022 * Math.sin(time * 0.7 + b.t * 2) - b.v * 0.004); this.Q.setFromEuler(this.E); this.M.compose(this.P.set(b.x, y, b.z), this.Q, this.S.setScalar(b.size)); this.mesh.setMatrixAt(i, this.M);
      this.L.set(-BED.half, HEAD + 0.85, BED.back).applyMatrix4(this.M); this.lights.at(i * 2, this.L.x, this.L.y, this.L.z + 0.4); this.lights.at(i * 2 + 1, this.L.x + 0.2, 0.05, this.L.z + 1.2);
    }); this.mesh.instanceMatrix.needsUpdate = true; void night;
  }
}

/** The river overhead, and the low blunt hills on the far bank. */
export function heaven() {
  const g: Glow[] = [], r = rng(5), way = (t: number) => 14 + 31 * Math.sin(Math.min(1, t * 1.02) * 3.0 + 0.05) ** 0.8 + 2 * Math.sin(t * 9); // from the lower left, over him, down to the right
  const at = (t: number, w: number) => { const e = 0.01, dx = 410 * e, dy = way(Math.min(1, t + e)) - way(t), l = Math.hypot(dx, dy); return [-205 + t * 410 - (dy / l) * w, way(t) + (dx / l) * w]; };
  for (let i = 0; i < 900; i++) { const t = r(), w = (r() + r() + r() - 1.5) * 15, b = r() ** 5, [x, y] = at(t, w); if (y < 13) continue; g.push({ x, y, z: -330, s: 0.5 + b * 2.4, c: [0xf8fff0, 0xc0fff0, 0xffe8b0, 0xffd0c0][Math.floor(r() * 4)], a: 0.5 + b * 1.1, live: r() < 0.3 ? 1 : 0.2 }); }
  for (let i = 0; i < 130; i++) g.push({ x: -230 + r() * 460, y: 16 + r() * 90, z: -331, s: 0.4 + r() * 0.5, c: 0xd8fff0, a: 0.5 + r() * 0.4, live: 0.4 }); // the few beside it
  for (let i = 0; i < 46; i++) { const t = i / 45, [x, y] = at(t, (r() - 0.5) * 5); g.push({ x, y, z: -334, s: 13 + r() * 7, c: i % 3 ? 0x1c9a80 : 0x3a70b0, a: 0.15 }); }
  const m = glows(g); (m.material as THREE.ShaderMaterial).fog = false; m.renderOrder = -5; return m;
}
export function hills(k: Build) { const r = rng(77); for (let i = 0; i < 24; i++) { const x = -230 + i * 30 + r() * 14, w = 24 + r() * 14, h = 4 + r() * 6; k.turn([0x0a4a48, 0x0c5a50, 0x07403e][i % 3], [[w, -3], [w * 0.86, h * 0.42], [w * 0.62, h * 0.74], [w * 0.3, h * 0.95], [0.01, h]], x, 0, -186 - r() * 34, 14, 0); } }
/** Lights of the stars on the water, far out. */
export function glints(x0: number, x1: number) { const r = rng(8), g: Glow[] = []; for (let i = 0; i < 230; i++) { const z = -10 - 110 * r() ** 1.5, x = x0 - 60 + r() * (x1 - x0 + 120); g.push({ x, y: 0.06, z, s: 0.12 + r() * 0.22 - z * 0.004, c: [0xf0fff0, 0xa0ffe8, 0xffe0a0][i % 3], a: 0.55 + r() * 0.5, live: 1 }); } return glows(g); }
