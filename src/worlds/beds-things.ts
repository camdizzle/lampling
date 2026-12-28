/** The beds that come for him: two of brass, a grand piano, a child's cot. Head, foot, lamps and lid duck under what is low; whoever sleeps in one breathes, and gets a push when he lands. Behind each runs its wake; over the piano rise the notes he has played. */
import * as THREE from 'three';
import type { Frame } from '../contracts';
import type { Solid } from '../level';
import type { GameEvent, State } from '../sim';
import { BEDS_AT as A } from '../levels/beds';
import { keyAt } from '../sim-adrift';
import { morningAt } from '../sea';
import { seaTop } from '../sea';
import { Build, type Glow } from './ferry-kit';
import { BED, bedLamp, dreamer, HEAD, linen, mattress, posts, quilt } from './beds-kit';
import { arm, cotBody, cotRails, desk, Keys, keyX, KEYS, LID, MOBILE, mobile, pianoBody, sail } from './beds-piano';
import { Lights } from './beds-fleet';
import { C } from './beds-look';

interface Lamp { m: THREE.Object3D; x: number; y: number; z: number }
interface Boat { i: number; o: Solid; kind: 'bed' | 'piano' | 'cot'; group: THREE.Group; /** what shrinks to pass */ rails: THREE.Object3D[]; lamps: Lamp[]; soft?: THREE.Object3D; lid?: THREE.Object3D; sky?: THREE.Object3D; wake: THREE.Mesh; mat: THREE.MeshStandardMaterial; duck: number; dv: number; puff: number; pv: number; lean: number }
/** Two thin arms of foam that run out behind it. */
function wake(mat: THREE.Material) {
  const p: number[] = [], c: number[] = [], N = 10, v = (x: number, z: number, a: number) => { p.push(x, 0, z); c.push(0.86, 1, 0.94, a); };
  for (const [z0, out, w] of [[1.12, 0.75, 0.2], [BED.back - 0.1, -1.9, 0.34]]) for (let i = 0; i < N; i++) { const at = (t: number) => ({ x: BED.half - 0.4 - t * 11, z: z0 + out * t ** 0.8, w: w * (0.25 + 1.6 * t), a: 0.75 * Math.min(1, t * 7) * (1 - t) ** 1.4 }), q = at(i / N), r = at((i + 1) / N); const A1 = [q.x, q.z - q.w, 0], A2 = [q.x, q.z, q.a], B1 = [r.x, r.z - r.w, 0], B2 = [r.x, r.z, r.a], C1 = [q.x, q.z + q.w, 0], C2 = [r.x, r.z + r.w, 0]; for (const t of [A1, A2, B2, A1, B2, B1, A2, C1, C2, A2, C2, B2]) v(t[0], t[1], t[2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); const m = new THREE.Mesh(g, mat); m.renderOrder = 3; m.frustumCulled = false; return m;
}
const NOTES = 12, note = () => { const k = new Build(); k.push(0, 0, 0, 0, 1, 0, 0.35); k.ball(0xffffff, 0.13, 0, 0, 0, 0, 0, 0.74, 9); k.pop(); k.box(0xffffff, 0.034, 0.5, 0.034, 0.11, 0.02, 0); k.cut(0xffffff, [[0.1, 0.52], [0.1, 0.38], [0.2, 0.32], [0.31, 0.16], [0.3, 0.34], [0.2, 0.44]], 0.015, 0.03); return k.geometry(); };

export class Boats {
  group = new THREE.Group(); private all: Boat[]; private lights: Lights; private foam = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  private keys = new Keys(); private notes: THREE.InstancedMesh; private tones: { x: number; y: number; t: number; n: number }[] = []; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(); private P = new THREE.Vector3(); private S = new THREE.Vector3(); private P2 = new THREE.Vector3(); private col = new THREE.Color();
  constructor(beds: { i: number; o: Solid }[], private low: Solid[]) {
    const g: Glow[] = []; this.all = beds.map(({ i, o }, n) => { const mat = linen();
      const kind = i === A.piano ? 'piano' as const : i === A.cot ? 'cot' as const : 'bed' as const, group = new THREE.Group(), body = new Build(), rail = new Build(), b: Boat = { i, o, kind, group, rails: [], lamps: [], wake: wake(this.foam), mat, duck: 0, dv: 0, puff: 0, pv: 0, lean: 0 }, lampAt = (x: number, y: number, z: number, s: number, make?: (k: Build) => void) => { const k = new Build(); if (make) make(k); else k.lamp(0, 0, 0, C.lamp, s, C.brass, 1.5); const m = k.mesh(mat, false); b.lamps.push({ m, x, y, z }); group.add(m); m.position.set(x, y, z); };
      if (kind === 'piano') {
        pianoBody(body); desk(rail); const lid = new Build(); sail(lid); b.lid = lid.mesh(mat); b.lid.position.set(0, LID.y, LID.z); group.add(b.lid, this.keys.group);
        for (const x of [-1.75, 2.45]) lampAt(x, 1.1, -0.95, 1.05, k => { k.rope(C.brass, [[0, -0.6, 0], [0.18, -0.45, 0.05], [0.12, -0.2, 0.05], [0, -0.05, 0]], 0.045, 8, 6, 7, 0.15); k.lamp(0, 0, 0, C.lamp, 1.05, C.brass, 1.5); });
      } else {
        if (kind === 'cot') { cotBody(body); cotRails(rail); arm(rail); const k = new Build(); mobile(k); b.sky = k.mesh(mat); group.add(b.sky); lampAt(BED.half - 0.07, 1.2, BED.back, 1, k => k.ball(0xffe0a0, 0.3, 0, 0.3, 0, 2, 1.25, 1, 14)); }
        else { mattress(body); dreamer(body, [0xe0483a, 0x2a5ce8][n % 2]); posts(rail); lampAt(-BED.half + 0.05, HEAD, BED.back, 1.55, k => { k.push(BED.half - 0.05, 0, -BED.back); bedLamp(k, 0, 1.55); k.pop(); }); }
        const q = new Build(); quilt(q, kind === 'cot' ? 1 : n); b.soft = q.mesh(mat); group.add(b.soft);
      }
      const rails = rail.mesh(mat); b.rails.push(rails); group.add(body.mesh(mat), rails, b.wake); this.group.add(group);
      for (let k = 0; k < 2; k++) g.push({ x: 0, y: -99, z: 0, s: kind === 'bed' ? 2.2 : 1.9, c: C.lamp, a: 0.32, live: 0.2 }); g.push({ x: 0, y: -99, z: 0, s: 1.1, c: 0xffc070, a: 0.34, live: 0 }); return b;
    });
    this.lights = new Lights(g); this.notes = new THREE.InstancedMesh(note(), new THREE.MeshBasicMaterial({ fog: false }), NOTES); this.notes.frustumCulled = false; for (let i = 0; i < NOTES; i++) { this.notes.setColorAt(i, this.col.set(0xffffff)); this.tones.push({ x: 0, y: 0, t: 9, n: 0 }); } this.group.add(this.lights.mesh, this.notes);
  }
  /** Where the lamp of the nearest one burns. */
  lampNear(x: number) { let best: Boat | null = null; for (const b of this.all) if (b.group.visible && (!best || Math.abs(b.group.position.x - x) < Math.abs(best.group.position.x - x))) best = b; if (!best) return null; const l = best.lamps[0]; return this.P2.set(best.group.position.x + l.x, best.group.position.y + l.m.position.y + (best.kind === 'bed' ? 0.8 : 0.3), l.z); }
  reset() { for (const b of this.all) b.duck = b.dv = b.puff = b.pv = b.lean = 0; for (const n of this.tones) n.t = 9; }
  onEvent(e: GameEvent) {
    if (e.type === 'aboard') { const b = this.all.find(q => q.i === e.i); if (b) b.pv = 5; }
    if (e.type === 'key-note') { const n = e.n ?? 0, b = this.all.find(q => q.kind === 'piano')!; this.keys.hit(n); const o = this.tones.reduce((p, q) => (q.t > p.t ? q : p)); Object.assign(o, { x: b.group.position.x + keyX(n), y: b.group.position.y, t: 0, n }); this.notes.setColorAt(this.tones.indexOf(o), this.col.set([0xffd060, 0xffa860, 0xff8a90, 0xe8b0ff, 0x9ae0ff, 0xa0ffd0, 0xfff0a0][n % 7])); this.notes.instanceColor!.needsUpdate = true; }
  }
  update(s: State, f: Frame) {
    const n = s.noon!, dt = Math.min(f.dt, 0.04), hide = (j: number) => { for (let k = 0; k < 3; k++) this.lights.at(j * 3 + k, 0, -99, 0); }; this.all.forEach((b, j) => {
      const { o, i, group } = b, x0 = o.x + n.x[i], x = x0 + o.w / 2, v = n.adrift!.v[i]; group.visible = Math.abs(x - f.hx) < 46; if (!group.visible) return hide(j);
      b.mat.color.setScalar(0.86 - 0.34 * morningAt(x, 1)); // white linen is not to burn out where it is day
      // It dips a little where he stands, and lifts its bow when it hurries.
      const rides = s.ride === i, wave = rides ? 0 : seaTop(x, 0) * 0.6; b.lean += ((rides ? -(s.x - x) * 0.006 : 0.012 * Math.sin(f.time * 0.8 + j)) + v * 0.0016 - b.lean) * Math.min(1, dt * 5); group.position.set(x, o.y + o.h + n.y[i] + wave, 0); group.rotation.z = b.lean;
      const near = this.low.reduce((m, q) => (x0 < q.x + q.w + 0.4 + Math.max(0, -v) * 0.2 && x0 + o.w > q.x - 0.4 - Math.max(0, v) * 0.2 ? Math.max(m, q.y > 1.8 ? 0.62 : 1) : m), 0); b.dv += ((near - b.duck) * 190 - b.dv * 22) * dt; b.duck += b.dv * dt; b.pv += (-b.puff * 160 - b.pv * 9) * dt; b.puff += b.pv * dt;
      const d = Math.max(0, b.duck), up = Math.max(0.12, 1 - d * 0.86); for (const r of b.rails) { r.scale.y = b.kind === 'piano' ? Math.max(0.08, 1 - d) : up; if (b.kind === 'piano') r.position.y = 0.5 * d; }
      if (b.lid) { b.lid.rotation.x = LID.open + d * 1.62 + Math.max(-0.05, b.puff * 0.35); b.lid.scale.y = 1 - 0.56 * Math.min(1, d); }
      b.lamps.forEach((l, k) => { l.m.position.y = b.kind === 'piano' ? l.y - d * 0.95 : l.y * up - d * 0.42; this.lights.at(j * 3 + k, x + l.x, group.position.y + l.m.position.y + (b.kind === 'bed' ? 0.85 : 0.3), l.z + 0.4); });
      if (b.sky) { b.sky.position.set(MOBILE.x, MOBILE.y + 0.03 * Math.sin(f.time * 1.3), MOBILE.z); b.sky.rotation.set(0.05 * Math.sin(f.time * 0.9) + v * 0.012, f.time * 0.35 + b.puff * 2, 0.05 * Math.cos(f.time * 1.1)); }
      if (b.soft) b.soft.scale.y = 1 + 0.045 * Math.sin(f.time * 1.15 + j * 2) + b.puff * 1.2;
      const w = Math.min(1, Math.abs(v) / 8); b.wake.visible = w > 0.06; b.wake.position.y = 0.05 - group.position.y; b.wake.rotation.z = -b.lean; b.wake.scale.set((v < 0 ? -1 : 1) * (0.25 + 0.75 * w), 1, 0.6 + 0.4 * w);
      // The light under the key he stands on.
      const key = b.kind === 'piano' && rides && s.grounded ? keyAt(s, i, s.x) : -1; if (b.kind === 'piano') { this.keys.update(dt, key); let best = -1; for (let k = 0; k < KEYS; k++) if (this.keys.lit[k] > 0.05 && (best < 0 || this.keys.lit[k] > this.keys.lit[best])) best = k; if (best >= 0) this.lights.at(j * 3 + 2, x + keyX(best), group.position.y - 0.1, 1.2, 1.1 * this.keys.lit[best]); else this.lights.at(j * 3 + 2, x, -99, 0); }
    });
    this.tones.forEach((q, i) => { q.t += dt; const k = q.t < 2.4 ? Math.min(1, q.t * 7) * Math.min(1, (2.4 - q.t) * 1.6) : 0; this.notes.setMatrixAt(i, this.M.compose(this.P.set(q.x + 0.35 * Math.sin(q.t * 2.6 + q.n), q.y + 0.5 + q.t * 1.7, -0.75 - q.t * 0.2), this.Q.setFromEuler(this.E.set(0, 0, 0.22 * Math.sin(q.t * 3 + q.n))), this.S.setScalar(k * 1.15))); }); this.notes.instanceMatrix.needsUpdate = true;
  }
}
