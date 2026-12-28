/** The faces that carry him, the two that look at the bell, and the hill that turns out to be somebody. */
import * as THREE from 'three';
import type { Frame } from '../contracts';
import { level } from '../level';
import { extraPools, type Pool } from '../night';
import { Spring } from '../props-kit';
import { hasMet, isAwake } from '../sim-gazer';
import { noonAt, type GameEvent, type State } from '../sim';
import { Bud, C, Heap, PAPER, TAU, VALLEY, clamp, curve3, fieldAt, fieldDepth, fieldMat, lerp, pathAt, smooth, type P3 } from './stare-kit';

/** Radius of a face that is 3.4 wide to stand on; the tips of its petals curl up beyond that. */
const R = 2.12, SEEDS = 0.05;
const tint = (b: Bud, petal: THREE.Color) => { for (let i = 0; i < b.k.length / 4; i++) if (b.k[i * 4] < 0.5 && b.k[i * 4 + 3] < 0.5 && b.c[i * 3] > 0.9) { const v = b.k[i * 4 + 1], c = petal.clone().lerp(PAPER.petal, 0.25 + 0.5 * v); b.c[i * 3] = c.r; b.c[i * 3 + 1] = c.g; b.c[i * 3 + 2] = c.b; } return b; };
const bigBud = (hill = false) => { const b = new Bud().petals(21, 0.37, 1.0, 0.112, 7, 0, -0.030).petals(19, 0.37, 0.93, 0.112, 7, 0.5, -0.004).petals(17, 0.40, 0.70, 0.075, 4, 0.25, 0.014).disc(0.47, 44, 10, SEEDS); return hill ? b.hill(11, 0.52, 0.40, 12) : b.cup(15, 0.53, 0.17).stalk(34, 10).leaf(0.30, 0.10, 8, 0.62).leaf(0.44, 0.60, 8, 0.58).leaf(0.58, 0.95, 7, 0.50).leaf(0.70, 0.35, 7, 0.42); };

/** One flower that is told where to look. */
class Led {
  n = new THREE.Vector3(0, 1, 0.4); at = new THREE.Vector3(); curl = new Spring(60, 7, 0.5); k = 0; pool: Pool | null = null; shake = 0;
  constructor(public i: number, public root: P3, public r: number, public thick: number) {}
}
const T = new THREE.Vector3(), Q = new THREE.Vector3();
export class Faces {
  group = new THREE.Group(); private list: Led[]; private pair: Led[]; private head: THREE.InstancedBufferAttribute; private face: THREE.InstancedBufferAttribute; private fright = -1; readonly turner: Turner | null;
  constructor() {
    this.list = level.solids.flatMap((o, i) => { if (o.kind !== 'gazer') return []; const x = o.x + o.w / 2, y = pathAt(x); return [new Led(i, [x, y > VALLEY ? y - 0.1 : fieldAt(x, -3) - 1, y > VALLEY ? -0.95 : -1.2], R, y > VALLEY ? 1.25 : 1.5)]; });
    const g = level.goal; this.pair = [new Led(-1, [g.x - 4.0, g.y - 0.1, -1.75], 1.05, 1.1), new Led(-2, [g.x + 4.1, g.y - 0.1, -1.8], 0.92, 1.1)]; const all = [...this.list, ...this.pair];
    for (const f of this.list) { const p = { x: 0, y: 0, r: 0 }; f.pool = p; extraPools.push(p); }
    const geo = tint(bigBud(), C(0xffcf7a)).geometry(), n = all.length, root = new Float32Array(n * 4), body = new Float32Array(n * 4); all.forEach((f, i) => { root.set([...f.root, 1], i * 4); body.set([f.r, (i * 0.37) % 1, 0, 0], i * 4); });
    geo.setAttribute('aRoot', new THREE.InstancedBufferAttribute(root, 4)); geo.setAttribute('aBody', new THREE.InstancedBufferAttribute(body, 4)); this.head = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.face = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.head.setUsage(THREE.DynamicDrawUsage); this.face.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aHead', this.head); geo.setAttribute('aFace', this.face); geo.instanceCount = n;
    const m = new THREE.Mesh(geo, fieldMat({ pose: 'led', warm: 1.15, glow: 1.2, edge: 0.5 })); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = fieldDepth('led'); this.group.add(m);
    this.turner = Turner.make(); if (this.turner) this.group.add(this.turner.group); this.reset();
  }
  update(s: State, f: Frame) {
    const { dt, time } = f, hx = f.hx, hy = f.hy; let j = 0;
    for (const q of this.list) {
      const o = level.solids[q.i], [ox, oy] = noonAt(s, q.i), on = s.ride === q.i, up = isAwake(s, q.i), met = hasMet(s, q.i), x = o.x + o.w / 2 + ox + (on ? hx - s.x : 0), y = on ? hy : o.y + o.h + oy; q.k = up ? Math.min(1, q.k + dt * 1.5) : Math.max(0, q.k - dt * 3); const w = smooth(q.k, 0, 1);
      // Off it: it looks him in the lantern. As he comes near it lies level, like a plate held out. On it: it looks straight up at him.
      const dx = hx - x, far = on ? 0 : smooth(Math.hypot(dx, (hy - y) * 0.6), 3.4, 8.5), roll = on ? clamp(ox / (o.mx || 1), -1, 1) * 0.045 : clamp(dx * 0.045, -0.30, 0.30) * far, pitch = on ? 0.34 : 0.40 + 0.62 * far;
      T.set(roll, 1, pitch).normalize(); Q.set(-0.34 + 0.1 * Math.sin(q.i), 0.90, 0.46).normalize().lerp(T, w).normalize(); q.n.lerp(Q, 1 - Math.exp(-(on ? 12 : 7) * dt)).normalize();
      q.curl.to = on ? 0.42 : lerp(0.62, 0.16, w); const c = q.curl.tick(dt); q.shake = Math.max(0, q.shake - dt * 2.2); const g = (1 - w) * 0.10 * Math.sin(time * 0.8 + x);
      this.head.setXYZW(j, x + g, y - 0.055, q.shake * 0.05 * Math.sin(time * 38), c); this.face.setXYZW(j++, q.n.x, q.n.y, q.n.z, q.thick); q.at.set(x, y, 0);
      const p = q.pool!, deep = y - (q.root[1] > VALLEY + 6 ? q.root[1] : -99) + 2.2, want = !up ? 0 : Math.max(met ? 9 : 5.4, deep < 13 ? deep : 0); p.r += (want - p.r) * (1 - Math.exp(-(want > p.r ? 3.2 : 9) * dt)); if (!up && p.r < 0.05) p.r = 0; p.x = x; p.y = y + 0.9;
    }
    // The two at the bell admire it, until it rings.
    const G = level.goal; if (s.won && this.fright < 0) this.fright = 0; if (this.fright >= 0) this.fright += dt;
    this.pair.forEach((q, i) => {
      const start = clamp((this.fright - 0.42 - i * 0.12) / 0.16, 0, 1), after = smooth(this.fright - i * 0.15, 1.0, 1.7), away = q.root[0] < G.x ? -1 : 1, jump = start * Math.exp(-Math.max(0, this.fright - 0.5) * 2.4), tall = 3.0 - i * 0.35; T.set(-away * 0.95, 0.10 + 0.12 * Math.sin(time * 0.7 + i * 2), 0.52).normalize();
      if (start > 0) T.lerp(Q.set(away * 0.5, 0.9, 0.3), jump); if (after > 0) T.lerp(Q.set(hx - q.root[0], hy + 0.6 - G.y - tall, 1.5).normalize(), after); q.n.lerp(T.normalize(), 1 - Math.exp(-14 * dt)).normalize(); q.curl.to = 0.18 + jump * 1.6; const c = q.curl.tick(dt);
      this.head.setXYZW(j, q.root[0] - away * (0.55 - 1.15 * jump) + 0.03 * Math.sin(time + i), G.y + tall + jump * 0.45, -1.35, c); this.face.setXYZW(j++, q.n.x, q.n.y, q.n.z, q.thick);
    });
    this.head.needsUpdate = this.face.needsUpdate = true; this.turner?.update(s, f);
  }
  onEvent(e: GameEvent) { const q = this.list.find(q => q.i === e.i); if (!q) return; if (e.type === 'tip') { q.curl.v += 5.5; q.shake = 0.5; } if (e.type === 'gaze') { q.curl.v -= 6; q.shake = 1; } }
  /** Where a face is just now, for the small things that live on it. */
  where(k: number) { return this.list[k]; }
  reset() { this.fright = -1; for (const q of this.list) { q.k = 0; q.n.set(-0.34, 0.9, 0.46).normalize(); q.curl.set(0.62); q.shake = 0; q.pool!.r = 0; } this.pair.forEach(q => { q.n.set(0, 0, 1); q.curl.set(0.18); }); this.turner?.reset(); }
}

/** The bare round hill beyond the last gap: a face fourteen wide that has been lying on its nose. It gets up to see him, and its neck comes down across the gap. */
const BIG = 6.6, V4 = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] as const;
class Turner {
  group = new THREE.Group(); private t = -1; private n = new THREE.Vector3(0, -1, 0); private at = new THREE.Vector3(); private head: THREE.InstancedBufferAttribute; private face: THREE.InstancedBufferAttribute; private neck: THREE.BufferGeometry; private curl = new Spring(26, 4, 0.1); private flower: number; private laid = -1; private pool: Pool = { x: 0, y: 0, r: 0 };
  private a: P3[]; private b: P3[]; private pts: P3[];
  static make() { const span = level.solids.filter(o => o.kind === 'ground' && o.wake !== undefined && o.w < 2); return span.length ? new Turner(span[0].x, span[0].y + span[0].h, span[span.length - 1].x + 1, span[span.length - 1].y + span[span.length - 1].h, span[0].wake!) : null; }
  constructor(x0: number, y0: number, private x1: number, private y1: number, flower: number) {
    this.flower = flower; const r = 0.56; extraPools.push(this.pool);
    this.b = [[x1 + 4.4, y1 - 5.4, -1.6], [x1 + 2.4, y1 - 2.2, -0.5], [x1 + 0.6, y1 - r - 0.34, 0], [x1 - 1.2, lerp(y1, y0, 1.2 / (x1 - x0)) - r, 0], [lerp(x0, x1, 0.5), (y0 + y1) / 2 - r - 0.02, 0], [x0 + 1.3, y0 - r + 0.06, -0.1], [x0 + 0.5, y0 - 0.4, -2.3], [x0 - 0.2, y0 - 0.6, -6.0], [x0 + 0.4, y0 + 0.6, -10.6], [x0 + 1.4, y0 + 3.0, -10.8]];
    this.a = this.b.map((_, i): P3 => { const u = i / 9; return [x1 + 5 + u * 5, y1 - 2.2 + 1.0 * Math.sin(u * 3.1), -4.2 - u * 6]; });
    this.pts = this.b.map((): P3 => [0, 0, 0]); const geo = tint(bigBud(true), C(0xffdf9e)).geometry(); geo.setAttribute('aRoot', new THREE.InstancedBufferAttribute(new Float32Array(4), 4)); geo.setAttribute('aBody', new THREE.InstancedBufferAttribute(new Float32Array([BIG, 0.31, 0, 0]), 4)); this.head = new THREE.InstancedBufferAttribute(new Float32Array(4), 4); this.face = new THREE.InstancedBufferAttribute(new Float32Array(4), 4); geo.setAttribute('aHead', this.head); geo.setAttribute('aFace', this.face); geo.instanceCount = 1;
    const m = new THREE.Mesh(geo, fieldMat({ pose: 'led', warm: 1.6, glow: 1.2 })); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = fieldDepth('led'); this.group.add(m);
    const h = new Heap(); h.sheet(12, 72, (u, v, p) => p.set(Math.cos(u * TAU), v, Math.sin(u * TAU)), (u, v, _p, d) => { d.c.copy(PAPER.stalk).lerp(PAPER.petal, 0.15); d.glow = v; d.tip = u; d.sway = 1; }, true); this.neck = h.geometry(); const k = new THREE.Mesh(this.neck, fieldMat({ edge: 0.5 })); k.frustumCulled = false; k.castShadow = k.receiveShadow = true; this.group.add(k); this.reset();
  }
  private lay(k: number) {
    if (k === this.laid) return; this.laid = k; const p = this.neck.attributes.position as THREE.InterleavedBufferAttribute, nn = this.neck.attributes.normal as THREE.InterleavedBufferAttribute, pts = this.pts; for (let i = 0; i < pts.length; i++) { const a = this.a[i], b = this.b[i], q = pts[i], u = i / 9, w = smooth(k, u * 0.12, 0.88 + u * 0.12); q[0] = lerp(a[0], b[0], w); q[1] = lerp(a[1], b[1], w) + Math.sin(Math.PI * w) * (2 + 5 * u); q[2] = lerp(a[2], b[2], w); }
    if (k > 0) { const q = pts[9]; q[0] = this.at.x - this.n.x * BIG * 0.36; q[1] = this.at.y - this.n.y * BIG * 0.36; q[2] = this.at.z - this.n.z * BIG * 0.36; }
    const [c, d, s, t] = V4;
    for (let j = 0; j <= 72; j++) { const v = j / 72; curve3(pts, v, c); curve3(pts, Math.min(1, v + 0.01), d); curve3(pts, Math.max(0, v - 0.01), t); d.sub(t).normalize(); s.set(-d.y, d.x, 0); if (s.lengthSq() < 0.01) s.set(1, 0, 0); s.normalize(); t.crossVectors(d, s); const r = 0.56 + 0.12 * smooth(v, 0.86, 1) + 0.2 * smooth(v, 0.2, 0);
      for (let i = 0; i <= 12; i++) { const a = (i / 12) * TAU, x = Math.cos(a), z = Math.sin(a), n = j * 13 + i; p.setXYZ(n, c.x + (s.x * x + t.x * z) * r, c.y + (s.y * x + t.y * z) * r, c.z + (s.z * x + t.z * z) * r); nn.setXYZ(n, s.x * x + t.x * z, s.y * x + t.y * z, s.z * x + t.z * z); } }
    p.data.needsUpdate = true;
  }
  update(s: State, f: Frame) {
    const up = s.glow[this.flower] > 0; if (up && this.t < 0) { this.t = s.woke[this.flower] > 3 ? 9 : 0; this.curl.v = -2; } if (!up && this.t >= 0) this.reset(); if (up) this.t += f.dt;
    const k = up ? clamp(this.t / 1.05, 0, 1) : 0, w = smooth(k, 0, 1), over = up ? Math.exp(-this.t * 1.4) * Math.sin(this.t * 5.5) : 0, x0 = this.b[5][0] - 1.3, y0 = this.b[5][1] + 0.5;
    const goalX = clamp(x0 + 2.2 + (f.hx - x0) * 0.10, x0 - 0.5, x0 + 5), goalY = y0 + 4.4 + clamp((f.hy - y0) * 0.25, 0, 1.5) + 0.12 * Math.sin(f.time * 0.6);
    this.at.set(lerp(this.x1 + 8, goalX, w), lerp(this.y1 - 0.25, goalY, w) + Math.sin(Math.PI * w) * 3 + over * 0.5, lerp(-10.5, -9.2, w));
    T.set(f.hx - this.at.x, f.hy + 0.6 - this.at.y, 4 - this.at.z).normalize(); Q.set(0.02, -1, 0.02).lerp(T, smooth(k, 0.1, 0.95)); if (k > 0.05 && k < 0.95) Q.z += 0.35 * Math.sin(Math.PI * k); Q.normalize(); if (up) this.n.lerp(Q, 1 - Math.exp(-(this.t < 2 ? 16 : 3) * f.dt)).normalize(); else this.n.copy(Q);
    const want = up && this.t > 0.25 ? 8.2 : 0; this.pool.r += (want - this.pool.r) * (1 - Math.exp(-(want ? 2.6 : 9) * f.dt)); if (!want && this.pool.r < 0.05) this.pool.r = 0; this.pool.x = x0 + 6; this.pool.y = y0 + 3.4;
    this.curl.to = up ? 0.12 : -0.2; const c = this.curl.tick(f.dt); this.head.setXYZW(0, this.at.x, this.at.y, this.at.z, c); this.face.setXYZW(0, this.n.x, this.n.y, this.n.z, 1); this.head.needsUpdate = this.face.needsUpdate = true; if (this.t < 0) this.lay(0); else { this.laid = -1; this.lay(w); }
  }
  reset() { this.t = -1; this.pool.r = 0; this.n.set(0.02, -1, 0.02).normalize(); this.curl.set(-0.2); this.laid = -1; }
}
