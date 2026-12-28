/** The captain's crew watch from behind the far rail. Each of them is a small candle too, under a small brass hat. The closing scene: he sees them by his own light, and one after another they lift their hats. */
import * as THREE from 'three';
import { U } from '../art';
import { level } from '../level';
import type { TallowState } from '../sim-tallow';
import type { Frame } from '../contracts';
import { DK, GOLD, SHIP, Soup, TAIL, V, at, clamp, h1, ring, shipMat, C } from './hauler-kit';
import { build } from './hauler-sails';
import { card, fixed } from './harbor-sky';
import type { Pose } from './hauler-tallow';

const smooth = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp, O = new THREE.Object3D(), COL = new THREE.Color(), COLD = C(0x9fdcff), DARK = C(0x2a1220);
/** Seconds into the closing scene. */
const END = 16.5, LOOK = 1.2, TURN = 4.4, HATS = 5.6, EACH = 0.36, BACK = 9.4, ROLL = 8.6;
export const LINES: [number, string][] = [[10.2, 'He is shorter than he was. He has never been so bright.']];
const SEATS: [number, number, number][] = [[192.2, -5.5, 0.92], [194.9, -5.6, 1.05], [196.6, -5.5, 0.88], [200.9, -5.55, 1.0], [202.6, -5.5, 0.9], [204.2, -5.6, 1.08], [206.1, -5.5, 0.94], [207.6, -5.6, 1.0], [209.9, -5.5, 0.9], [211.4, -5.6, 1.06]];

export class Crew {
  group = new THREE.Group(); private n = SEATS.length; private body: THREE.InstancedMesh; private hat: THREE.InstancedMesh; private eyes: THREE.InstancedMesh; private lit: THREE.InstancedBufferAttribute; private pos: THREE.InstancedBufferAttribute; private duck = 0; private peek = 0; private order: number[];
  /** seconds into the closing scene, below 0 outside it */ t = -1; private live = false; private done = false; pose: Pose = { in_: 0, x: 0, look: 0, turn: 0, wave: 0, joy: 0, tear: 0 }; private hx = 0; private hy = 0; private side = 1; private p = V(0, 0, 0); private q = new THREE.Quaternion(); private m = new THREE.Matrix4(); private at_ = V(0, 0, 0);
  constructor() {
    const n = this.n, mk = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.castShadow = false; this.group.add(o); return o; };
    { const s = new Soup(), soot = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(0x3a2a52).lerp(C(0x5a4478), clamp(y * 2, 0, 1)); }; s.add(new THREE.SphereGeometry(1, 16, 12), soot, at(0, 0.16, 0, [0.36, 0.32, 0.33])); s.add(new THREE.CylinderGeometry(0.215, 0.27, 0.56, 16), (_x, y, _z, o) => o.set(0xe89a6a).lerp(C(0xffdf9e), clamp((y - 0.25) / 0.4, 0, 1)), at(0, 0.52, 0)); s.add(new THREE.SphereGeometry(0.21, 14, 6, 0, 6.2832, 0, Math.PI / 2), C(0xffe8b8), at(0, 0.79, 0, [1, 0.35, 1])); for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.4, l = 0.08 + 0.2 * h1(k); s.add(new THREE.CapsuleGeometry(0.045, l, 2, 6), C(0xffe8b8), at(Math.sin(a) * 0.215, 0.78 - l / 2, Math.cos(a) * 0.215)); } s.add(new THREE.CylinderGeometry(0.018, 0.022, 0.12, 5), DK.ink, at(0, 0.90, 0)); for (const e of [-1, 1]) s.add(new THREE.SphereGeometry(0.045, 8, 6), C(0xff7f6a), at(e * 0.155, 0.45, 0.185, [1.1, 0.75, 0.5])); for (const e of [-1, 1]) s.add(new THREE.SphereGeometry(0.014, 6, 5), 0xffffff, at(e * 0.105 + 0.016, 0.565, 0.272), { k: 1.6 }); s.add(new THREE.TorusGeometry(0.05, 0.012, 5, 10, Math.PI), C(0x5a2434), at(0, 0.455, 0.245, 1, 0, 0, Math.PI)); s.add(new THREE.SphereGeometry(0.030, 8, 6), C(0xffb080), at(0, 0.485, 0.255)); this.body = mk(build(s), shipMat({ wake: 0.25, min: 0.3 })); }
    { const s = new Soup(); s.add(new THREE.LatheGeometry(([[0.40, 0.03], [0.47, -0.01], [0.46, 0.03], [0.40, 0.12], [0.36, 0.22], [0.35, 0.28], [0.28, 0.44], [0.16, 0.66], [0.08, 0.74], [0.085, 0.80], [0.03, 0.84], [0.001, 0.84]] as [number, number][]).map(([a, b]) => new THREE.Vector2(a, b)), 22), C(0xc98a3c), null, { k: GOLD }); s.add(new THREE.LatheGeometry(([[0.001, 0.6], [0.2, 0.46], [0.33, 0.2], [0.40, 0.03]] as [number, number][]).map(([a, b]) => new THREE.Vector2(a, b)), 18), DK.ink); ring(s, C(0xf2bf5e), 0, 0.25, 0, 0.36, 0.022, GOLD, Math.PI / 2, 0, 22, 5); for (const e of [-1, 1]) s.add(new THREE.SphereGeometry(0.085, 9, 7), C(0x5a4478), at(e * 0.45, 0.02, 0.08)); this.hat = mk(build(s), shipMat({ wake: 0.25 }, { side: THREE.DoubleSide })); }
    { const s = new Soup(); for (const e of [-1, 1]) s.add(new THREE.SphereGeometry(1, 10, 8), 0xffffff, at(e * 0.105, 0.53, 0.245, [0.040, 0.060, 0.026])); const g = build(s); g.deleteAttribute('aK'); g.deleteAttribute('color'); this.eyes = mk(g, new THREE.MeshBasicMaterial({ color: 0xffffff })); for (let i = 0; i < n; i++) this.eyes.setColorAt(i, COLD); }
    const g = card(); g.instanceCount = n; this.pos = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.lit = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('aP', this.pos); g.setAttribute('aL', this.lit);
    this.group.add(fixed(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime }, vertexShader: 'attribute vec4 aP; attribute float aL; varying vec2 vU; varying float vL, vS; void main(){ vU = position.xy; vL = aL; vS = aP.w; vec4 mv = viewMatrix * vec4(aP.xyz, 1.0); mv.xy += position.xy * 1.7; mv.z += 0.3; gl_Position = aL < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv; }',
      fragmentShader: `varying vec2 vU; varying float vL, vS; uniform float uTime; void main(){ float t = uTime * 6.0 + vS * 9.0; vec2 q = vU * 1.7; q.x += 0.05 * sin(t + q.y * 6.0) * smoothstep(-0.1, 0.5, q.y); q.y /= 0.75 + 0.5 * vL; float w = 0.115 * sqrt(max(0.0, q.y + 0.13)) * smoothstep(0.52, 0.0, q.y) * 2.4, core = smoothstep(w, w * 0.35, abs(q.x)) * step(-0.13, q.y) * step(q.y, 0.52); float r = length(vU), a = max(0.0, 1.0 - r); gl_FragColor = vec4((mix(vec3(1.6, 0.62, 0.14), vec3(2.0, 1.55, 0.9), core * smoothstep(0.35, 0.0, q.y)) * core + vec3(1.0, 0.52, 0.18) * (a * a * 0.42 + pow(a, 5.0) * 0.7)) * vL, 1.0); ${TAIL} }` }), 8));
    this.order = SEATS.map((_, i) => i); this.pose_();
  }
  private pose_() { for (let i = 0; i < this.n; i++) this.set(i, 0, 0, 0); this.flush(); }
  /** up: how far he shows over the rail. off: hat lifted. lit: his flame. */
  private set(i: number, up: number, off: number, lit: number) { const [x, z, sc] = SEATS[i], t = U.uTime.value, sway = Math.sin(t * 1.3 + i * 2.1), y = 2.42 + up + 0.02 * sway, face = clamp((SHIP.flame.value.x - x) * 0.06, -0.5, 0.5); O.position.set(x, y, z); O.scale.setScalar(sc); O.rotation.set(0, face, 0.04 * sway * (0.4 + lit)); O.updateMatrix(); this.body.setMatrixAt(i, O.matrix);
    COL.copy(COLD).lerp(DARK, smooth(off, 0.3, 0.9)); this.eyes.setColorAt(i, COL); const bl = Math.sin(t * 0.9 + i * 5.3) > 0.985 ? 0.12 : 1; O.scale.y = sc * bl; O.position.y = y + 0.53 * sc * (1 - bl); O.updateMatrix(); this.eyes.setMatrixAt(i, O.matrix); O.scale.y = sc; O.position.y = y + sc * (0.66 + 0.72 * off); O.position.z = z - 0.05 * off; O.rotation.z += off * 0.22 * (i % 2 ? 1 : -1) + off * lit * 0.05 * Math.sin(t * 2.2 + i); O.rotation.x = -0.16 - 0.12 * off; O.updateMatrix(); this.hat.setMatrixAt(i, O.matrix); this.pos.setXYZW(i, x, y + 1.06 * sc, z, h1(i)); this.lit.setX(i, lit); }
  private flush() { this.body.instanceMatrix.needsUpdate = this.hat.instanceMatrix.needsUpdate = this.eyes.instanceMatrix.needsUpdate = this.pos.needsUpdate = this.lit.needsUpdate = true; if (this.eyes.instanceColor) this.eyes.instanceColor.needsUpdate = true; }
  onSlam() { this.duck = 1; }
  start(x: number, y: number, b: TallowState) { this.t = 0; this.done = false; this.hx = x; this.hy = b.y + (y - b.y) * 0.35; this.side = b.bx > b.x ? -1 : 1; this.pose.x = clamp(x + 1.55 * this.side, level.boss!.x0 + 1, level.boss!.x1 - 1.2); this.order = SEATS.map((s, i) => [Math.abs(s[0] - this.pose.x), i]).sort((p, q) => p[0] - q[0]).map(p => p[1]); }
  /** The last of the dusk rolls up behind them. */
  get lift() { return this.t < 0 ? 0 : smooth(this.t, ROLL, ROLL + 5); }
  update(b: TallowState, f: Frame, dt: number) {
    this.group.visible = f.hx > 168; if (!this.group.visible) return;
    if (this.t >= 0 && !this.live) this.t = Math.min(END + 9, this.t + dt * (this.done ? 1 : 4)); this.live = false;
    const t = this.t, calm = b.mode === 'calm' || b.mode === 'stop'; this.duck = Math.max(0, this.duck - dt * 1.6); this.peek += ((b.mode === 'sleep' ? 0.10 : calm ? 0.62 : 0.40) - this.peek) * (1 - Math.exp(-2.2 * dt));
    for (let k = 0; k < this.n; k++) { const i = this.order[k], at0 = HATS + k * EACH, off = t < 0 ? 0 : smooth(t, at0, at0 + 0.55), lit = t < 0 ? 0 : smooth(t, at0 + 0.45, at0 + 1.0), hop = off * (1 - off) * 0.7; this.set(i, this.peek + 0.12 * off + hop - 0.5 * smooth(this.duck, 0, 0.5) * (calm ? 0 : 1), off, lit * (0.9 + 0.1 * Math.sin(f.time * 9 + i * 3))); } this.flush();
    const p = this.pose; p.in_ = t < 0 ? 0 : smooth(t, 0, 1.6); p.look = smooth(t, LOOK, LOOK + 0.9) * (1 - smooth(t, TURN - 0.6, TURN)); p.turn = smooth(t, TURN, TURN + 0.8) * (1 - smooth(t, HATS + 1.7, HATS + 2.5)); p.joy = smooth(t, HATS + 1.6, HATS + 2.8); p.tear = clamp((t - HATS - 2.6) / 2.6, 0, 1); p.wave = smooth(t, BACK, BACK + 0.6) * (1 - smooth(t, BACK + 3.2, BACK + 4));
  }
  /** The camera leaves the game's own place, comes close, and is back there when the scene is over. */
  film(dt: number, camera: THREE.PerspectiveCamera) {
    this.live = true; this.t += dt; const t = this.t, wide = clamp(1.25 / camera.aspect, 1, 2.1), k = smooth(t, 0, 2.4) * (1 - smooth(t, END - 3.4, END)), cx = (this.hx + this.pose.x) / 2, y = this.hy, a = smooth(t, 4.2, 7.4), c = smooth(t, 8.4, 13.5);
    this.p.set(cx - 0.6 * this.side * (1 - a) + 0.5 * a, y + lerp(lerp(1.75, 2.5, a), 4.6, c), lerp(lerp(8.6, 11.5, a), 20, c) * lerp(wide, Math.max(1, wide * 0.8), c)); this.at_.set(cx, y + lerp(lerp(1.42, 1.75, a), 3.5, c), lerp(-0.6, -4, a)); this.m.lookAt(this.p, this.at_, O.up); this.q.setFromRotationMatrix(this.m);
    camera.position.lerp(this.p, k); camera.quaternion.slerp(this.q, k); if (t >= END) this.done = true; return t >= END;
  }
  reset() { this.t = -1; this.duck = this.peek = 0; this.done = this.live = false; const p = this.pose; p.in_ = p.look = p.turn = p.wave = p.joy = p.tear = 0; }
}
