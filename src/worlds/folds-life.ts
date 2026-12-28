/** Small life in the house: birds made of two halves of a clothes peg, the lint that flies when a night lands, steam from the irons, and the shade under every roll that says where it will come down. */
import * as THREE from 'three';
import { level } from '../level';
import type { State } from '../sim';
import { boltMode } from '../sim-bolt';
import type { GameEvent } from '../sim';
import { Bench, C, K, P, clamp, h1, lerp, type Craft } from './folds-kit';
import { TAIL } from './noon-kit';

type Bird = { x: number; y: number; z: number; t: number; dir: number; sd: number };
function pegBody() {
  const b = new Bench(), o: Craft = { c: P.wicker, keep: 0.6, seed: 5 }; for (const s of [-1, 1]) b.stick([-0.24, 0.10 + s * 0.02, s * 0.045], [0.26, 0.15 + s * 0.035, s * 0.012], 0.042, o, 6);
  b.turned([-0.02, 0.13, 0], 'z', [[0.001, -0.09], [0.065, -0.08], [0.065, 0.08], [0.001, 0.09]], 10, { k: K.brass, c: P.brass, keep: 0.8 }); b.turned([0.15, 0.20, 0], 'z', [[0.001, 0.055], [0.022, 0.05], [0.022, 0.03]].reverse().map(q => q as [number, number]), 8, { c: P.dark, keep: 1 }); b.stick([0.24, 0.155, 0], [0.34, 0.145, 0], 0.022, { c: P.cord, keep: 1, glow: 0.4 }); for (const s of [-1, 1]) b.stick([0.02, 0.1, s * 0.03], [0.03, 0.0, s * 0.04], 0.010, { c: P.dark, keep: 1 }); return b.build();
}
function pegWing() { const b = new Bench(), o: Craft = { k: K.linen, c: P.lavender, keep: 0.85, glow: 0.4 }; b.panel([-0.16, 0, 0], [1, 0, 0], [0, 0, 1], 0.26, 0.34, o); b.panel([0.10, 0.004, 0], [-1, 0, 0], [0, 0, 1], 0.26, 0.34, o); return b.build(); }

const N = 90;
export class Life {
  group = new THREE.Group(); private birds: Bird[] = []; private body: THREE.InstancedMesh; private wing: THREE.InstancedMesh; private D = new THREE.Object3D(); private M = new THREE.Matrix4(); private lint: THREE.Points; private q = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, t: 9, len: 1, s: 0.1, c: 0 })); private next = 0; private shade: THREE.InstancedMesh; private bolts: number[]; private steam = 0;
  constructor(mat: THREE.Material) {
    const S = level.solids; this.bolts = S.flatMap((o, i) => (o.kind === 'bolt' ? [i] : [])); let k = 0;
    for (const i of this.bolts) { const o = S[i], d = S.find(q => q.kind === 'hatch' && q.bolt === i), top = o.y + 1.5 + 0.42; if (d) for (const t of [0.24, 0.40, 0.72].slice(0, 2 + (i % 2))) { const x0 = o.x + o.w / 2 + 1.57, x1 = d.x; this.birds.push({ x: lerp(x0, x1, t), y: top + 0.28, z: lerp(-0.36, 1.22, t), t: -1, dir: h1(k) < 0.5 ? -1 : 1, sd: k++ }); } else if (o.y > 4) this.birds.push({ x: o.x + 0.5 + 1.2 * h1(k), y: o.y + 1.56, z: -1.12, t: -1, dir: h1(k) < 0.5 ? -1 : 1, sd: k++ }); }
    for (const [x, y, z] of [[66.4, 8.42, -1.9], [127.6, 1.36, -1.8], [139.7, 1.62, -2.0], [152.2, 5.72, -2.2], [161.9, 5.5, -2.1], [170.9, 4.9, -2.1], [186.0, 9.02, -2.2], [195.4, 9.02, -2.3]]) this.birds.push({ x, y, z, t: -1, dir: h1(k) < 0.5 ? -1 : 1, sd: k++ });
    const n = this.birds.length; this.body = new THREE.InstancedMesh(pegBody(), mat, n); this.wing = new THREE.InstancedMesh(pegWing(), mat, n * 2); for (const m of [this.body, this.wing]) { m.frustumCulled = false; this.group.add(m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aL', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    this.lint = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uHigh: { value: 720 } }, vertexShader: `attribute vec3 aL; varying vec3 vL; uniform float uHigh; void main(){ vL = aL; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = aL.x * uHigh * projectionMatrix[1][1] * 0.5 / max(1.0, -p.z); }`, fragmentShader: `varying vec3 vL; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0, a = smoothstep(1.0, 0.1, d) * vL.y; if (a < 0.004) discard; vec3 c = vL.z < 0.5 ? vec3(0.93, 0.90, 1.0) : vL.z < 1.5 ? vec3(1.6, 1.5, 2.2) : vec3(0.95, 0.95, 1.0); gl_FragColor = vec4(c, a); ${TAIL} }` })); this.lint.frustumCulled = false; this.lint.onBeforeRender = r => { (this.lint.material as THREE.ShaderMaterial).uniforms.uHigh.value = r.getRenderTarget()?.height ?? r.domElement.height; }; this.lint.renderOrder = 7; this.group.add(this.lint);
    this.shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: `varying vec2 vU; varying float vA; void main(){ vU = position.xz * 2.0; vA = instanceColor.r; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`, fragmentShader: `varying vec2 vU; varying float vA; void main(){ vec2 q = max(abs(vU) - vec2(0.72, 0.35), 0.0) / vec2(0.28, 0.65); gl_FragColor = vec4(0.045, 0.030, 0.16, smoothstep(1.0, 0.0, length(q)) * vA); }` }), this.bolts.length); this.shade.setColorAt(0, C(0)); this.shade.frustumCulled = false; this.shade.renderOrder = 2; this.group.add(this.shade);
  }
  private puff(x: number, y: number, z: number, vx: number, vy: number, len: number, s: number, c: number) { Object.assign(this.q[this.next], { x, y, z, vx, vy, t: 0, len, s, c }); this.next = (this.next + 1) % N; }
  private scare(x: number, y: number, r: number) { for (const b of this.birds) if (b.t < 0 && Math.abs(b.x - x) < r && Math.abs(b.y - y) < 7) b.t = 0; }
  onEvent(e: GameEvent) {
    if (e.type === 'slip') { const o = level.solids[e.i!]; if (o) this.scare(o.x + 1.2, o.y + 1, 5.5); }
    if (e.type === 'unroll') { const o = level.solids[e.i!]; if (!o) return; const x = o.x + 1.2, y = o.y - o.my!; this.scare(x, y + 3, 10); for (let i = 0; i < 16; i++) { const a = i % 2 ? 1 : -1, v = 1 + 3.4 * h1(i + x); this.puff(x + a * (1.0 + 0.3 * h1(i * 3)), y + 0.1 + 0.2 * h1(i * 5), 0.1 - 0.9 * h1(i * 7), a * v, 0.7 + 1.5 * h1(i * 9), 0.5 + 0.6 * h1(i * 11), i % 3 ? 0.34 + 0.4 * h1(i) : 0.07, i % 3 ? 0 : 1); } }
    if (e.type === 'caught') for (let i = 0; i < 20; i++) this.puff(e.x, e.y + 0.6, 0.6, (h1(i) - 0.5) * 9, h1(i * 3) * 6, 0.9, i % 2 ? 0.4 : 0.09, i % 2 ? 0 : 1);
  }
  reset() { for (const b of this.birds) b.t = -1; for (const q of this.q) q.t = 9; }
  update(s: State, dt: number, time: number, hx: number, hy: number) {
    const D = this.D, M = this.M; let moved = false;
    this.birds.forEach((b, i) => {
      const near = Math.abs(b.x - hx) < 26 && Math.abs(b.y - hy) < 22; let x = b.x, y = b.y, z = b.z, flap = 0, open = 0.12, tilt = 0, dir = b.dir;
      if (b.t >= 0) { b.t += dt; const T = 4.2 + 1.6 * h1(b.sd + 2), u = clamp(b.t / T, 0, 1), a = u * 6.283; if (b.t > T) { b.t = -1; b.dir *= -1; } else { const r = 2.2 + 1.6 * h1(b.sd + 4); x += b.dir * r * Math.sin(a); y += (2.2 + 1.5 * h1(b.sd + 5)) * Math.sin(a / 2) + 0.12 * Math.sin(time * 9 + b.sd); z += -0.8 * Math.sin(a / 2); dir = b.dir * Math.sign(Math.cos(a) || 1); open = 1; flap = Math.sin(time * 26 + b.sd * 2) * 0.9; tilt = 0.35 * Math.cos(a / 2); } }
      else { const hop = Math.max(0, Math.sin(time * 0.9 + b.sd * 5) - 0.93) * 14; y += 0.05 * Math.abs(Math.sin(hop * 3)); tilt = 0.06 * Math.sin(time * 1.4 + b.sd); }
      if (!near) { D.scale.setScalar(0); D.updateMatrix(); this.body.setMatrixAt(i, D.matrix); this.wing.setMatrixAt(i * 2, D.matrix); this.wing.setMatrixAt(i * 2 + 1, D.matrix); return; } moved = true;
      D.position.set(x, y, z); D.rotation.set(0, dir > 0 ? -0.25 : Math.PI + 0.25, tilt, 'YXZ'); D.scale.setScalar(1.15); D.updateMatrix(); this.body.setMatrixAt(i, D.matrix); M.copy(D.matrix);
      for (const k of [0, 1]) { D.position.set(-0.02, 0.17, k ? 0.03 : -0.03); D.rotation.set((k ? -1 : 1) * (open < 0.5 ? -1.25 : flap), 0, 0); D.scale.set(1, 1, (k ? 1 : -1) * (open < 0.5 ? 0.55 : 1)); D.updateMatrix(); D.matrix.premultiply(M); this.wing.setMatrixAt(i * 2 + k, D.matrix); }
    });
    if (moved) this.body.instanceMatrix.needsUpdate = this.wing.instanceMatrix.needsUpdate = true;
    if (hx > 118 && hx < 146 && (this.steam -= dt) < 0) { this.steam = 0.16; const i = Math.random() < 0.5 ? 128.7 : 134.6; this.puff(i + 0.3 * Math.random(), 1.6, -1.9, 0.25 * (Math.random() - 0.3), 0.8 + 0.5 * Math.random(), 1.9, 0.5, 2); }
    const p = this.lint.geometry.attributes.position as THREE.BufferAttribute, l = this.lint.geometry.attributes.aL as THREE.BufferAttribute; this.q.forEach((q, i) => { q.t += dt; const u = q.t / q.len; if (u >= 1) { l.setXYZ(i, 0, 0, 0); return; } q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 3 * dt; q.vy *= 1 - 1.6 * dt; p.setXYZ(i, q.x, q.y, q.z); l.setXYZ(i, q.s * (q.c === 1 ? 1 - u : 0.6 + 1.1 * u), (q.c === 1 ? 1 : q.c === 2 ? 0.28 * Math.sin(u * 3.14) : 0.5 * (1 - u) * (1 - u)), q.c); }); p.needsUpdate = l.needsUpdate = true;
    const col = this.shade.instanceColor!; this.bolts.forEach((i, n) => { const o = level.solids[i], up = o.my! + s.noon!.y[i], mode = boltMode(s, i), stair = o.x > 173, a = stair || Math.abs(o.x - hx) > 26 ? 0 : mode === 'shake' ? 0.5 + 0.16 * Math.sin(time * 40) : clamp(0.62 - up * 0.075, 0.16, 0.6), w = 2.7 + up * 0.10; D.position.set(o.x + o.w / 2, o.y - o.my! + 0.02, -0.4); D.rotation.set(0, 0, 0); D.scale.set(w, 1, 1.5 + up * 0.05); D.updateMatrix(); this.shade.setMatrixAt(n, D.matrix); col.setXYZ(n, a, a, a); }); this.shade.instanceMatrix.needsUpdate = col.needsUpdate = true;
  }
}
