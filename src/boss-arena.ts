/** What fills Mother Hush's arena: three standing braziers, falling dust, shed scales and the moonlit path that shows her next swoop. */
import * as THREE from 'three';
import { PAL, U, halo, lathe, merge, rng, tube } from './art';
import type { Frame } from './contracts';
import { level } from './level';
import { BOSS, type BossState } from './sim';
import { at, clamp, damp, mesh, smooth } from './actors-kit';
import { METAL, Spring, flame, glowMat, gp, taper } from './props-kit';
import { HUE, Soft } from './boss-body';
import { furMat, hushUniforms } from './boss-mat';

const D = new THREE.Object3D(), HIDE = new THREE.Matrix4().makeScale(0, 0, 0), TOP = 2.72;
/** Tall brass stand: three curled feet, a waisted stem with an ember spiral, and a bowl of wing-shaped petals. */
function brazier() {
  const c = new THREE.Color(), brass = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(PAL.brass).lerp(c.set(0xf0c070), 0.3 + 0.3 * Math.sin(y * 11)); }, g: THREE.BufferGeometry[] = [];
  g.push(gp(lathe([[0, 0.5], [0.13, 0.5], [0.17, 0.56], [0.12, 0.64], [0.075, 0.8], [0.06, 1.2], [0.075, 1.5], [0.15, 1.58], [0.17, 1.63], [0.15, 1.68], [0.075, 1.76], [0.065, 2.1], [0.09, 2.3], [0.2, 2.36], [0.22, 2.4], [0.2, 2.44]], 20), brass, METAL));
  g.push(gp(lathe([[0, 2.42], [0.2, 2.44], [0.36, 2.54], [0.44, 2.7], [0.42, 2.71], [0.3, 2.6], [0, 2.56]], 28), brass, METAL));
  g.push(gp(at(new THREE.CylinderGeometry(0.36, 0.3, 0.05, 20), 0, 2.64, 0), 0xff7a2a, 1.4));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283 + 0.52, p = (r: number, y: number): [number, number, number] => [Math.cos(a) * r, y, Math.sin(a) * r]; g.push(gp(taper([p(0.08, 0.66), p(0.24, 0.72), p(0.4, 0.56), p(0.42, 0.28), p(0.5, 0.08), p(0.64, 0.05), p(0.68, 0.16), p(0.6, 0.2)], u => 0.06 - 0.02 * u, 28, 8), brass, METAL)); }
  for (let i = 0; i < 8; i++) {
    const s = new THREE.SphereGeometry(1, 10, 8), a = (i / 8) * 6.283, tall = i % 2 ? 0.2 : 0.3; s.scale(0.15, tall, 0.025); s.translate(0, tall * 0.8, 0); s.rotateX(0.42); s.translate(0, 2.62, 0.4); s.rotateY(a); g.push(gp(s, i % 2 ? 0xe0a850 : PAL.brass, -0.95));
  }
  for (let k = 0; k < 2; k++) g.push(gp(tube(Array.from({ length: 26 }, (_, i) => { const u = i / 25, a = u * 11 + k * Math.PI; return [Math.cos(a) * 0.098, 0.78 + u * 0.72, Math.sin(a) * 0.098] as [number, number, number]; }), 0.018, 70, 5), 0xff9a3c, 2.6));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.push(gp(new THREE.IcosahedronGeometry(0.026, 0).translate(Math.cos(a) * 0.175, 1.63, Math.sin(a) * 0.175), 0xffb050, 2.6)); }
  return merge(g);
}
class Lamp {
  group = new THREE.Group(); on = false; private wait = 0; private k = new Spring(70, 7); private mat = glowMat({ life: false, rim: 0.3 }); private fire = flame(0xfff3c8, 0xff7a24, 0, 2); private near = halo(0xffb25a, 3, 0); private far = halo(0xff8a4a, 9, 0); private flash = 0;
  constructor(geo: THREE.BufferGeometry, public x: number, public y: number) {
    this.group.position.set(x, y, -1.4); this.fire.position.y = TOP - 0.08; this.fire.renderOrder = 1; this.near.position.set(0, TOP + 0.45, 0.1); this.far.position.set(0, TOP + 0.4, -0.6); this.group.add(mesh(geo, this.mat), this.fire, this.near, this.far); this.dark();
  }
  light(delay: number) { this.on = true; this.wait = delay; }
  dark() { this.on = false; this.k.to = 0; }
  /** Leap up once, with the others. */
  flare() { if (this.on) this.flash = 1; }
  update(dt: number, time: number) {
    if (this.on && this.wait > 0 && (this.wait -= dt) <= 0) this.flash = 1; if (this.on && this.wait <= 0) this.k.to = 1; this.flash = damp(this.flash, 0, 3, dt);
    const k = clamp(this.k.tick(dt), 0, 1.35), fl = 1 + 0.05 * Math.sin(time * 9 + this.x) + 0.04 * Math.sin(time * 15 + this.x * 2);
    this.mat.glow.value = 0.03 + k * 1.1 + this.flash * 1.5; this.fire.visible = this.near.visible = this.far.visible = k > 0.01; this.fire.scale.set(0.95 * k, (1.15 + this.flash * 0.7) * k, 0.95 * k); this.fire.material.uniforms.uPow.value = Math.min(1.3, k * 1.15 + this.flash * 0.5);
    this.near.material.opacity = Math.min(1, 0.42 * k + this.flash * 0.4) * fl; this.near.scale.setScalar(2.7 * k + this.flash * 3); this.far.material.opacity = (0.2 * k + this.flash * 0.3) * fl; this.far.scale.setScalar(9 + this.flash * 5);
  }
}

/** Flat soft shapes lying on the floor or hanging in the air. `kind` 0 mark, 1 shade, 2 path moon, 3 ring. */
function decal(kind: number, n: number, blending: THREE.Blending) {
  const g = new THREE.PlaneGeometry(1, 1), k = new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute('amt', k); if (kind !== 2) g.rotateX(-Math.PI / 2);
  const col = { value: new THREE.Color(1, 1, 1) };
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { uCol: col, uTime: U.uTime },
    vertexShader: 'attribute float amt; varying vec2 vP; varying float vA; void main(){ vP = uv * 2.0 - 1.0; vA = amt; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uCol; uniform float uTime; varying vec2 vP; varying float vA; void main(){ float r = length(vP), v = 0.0; vec3 tint = uCol; ${[
      'v = smoothstep(1.0, 0.2, r) * 0.45 + smoothstep(0.16, 0.0, abs(r - 0.74)) * 0.9;', 'v = smoothstep(1.0, 0.15, r);',
      'float c = smoothstep(0.66, 0.58, r) * smoothstep(0.46, 0.56, length(vP - vec2(-0.32, 0.0))); v = max(c, 0.55 * smoothstep(0.95, 0.45, r)); tint = mix(vec3(0.03, 0.03, 0.12), uCol, c);', 'v = smoothstep(0.1, 0.0, abs(r - 0.86)) + 0.25 * smoothstep(1.0, 0.3, r);'][kind]}
      gl_FragColor = vec4(tint, v * vA); }` }), n);
  m.frustumCulled = false; m.renderOrder = kind === 1 ? 1 : 2; for (let i = 0; i < n; i++) m.setMatrixAt(i, HIDE); return { m, amt: k, col: col.value };
}

const FLAKES = 130, MOONS = 24, CLUMPS = 8;
export class Arena {
  group = new THREE.Group(); lamps: Lamp[];
  private spark = halo(0xffc873, 1.3, 1); private sparkT = -1; private from = new THREE.Vector3(); private to = 0;
  private clumps: THREE.InstancedMesh; private marks = decal(0, CLUMPS, THREE.AdditiveBlending); private shade = decal(1, 1, THREE.NormalBlending); private ring = decal(3, 3, THREE.AdditiveBlending); private path = decal(2, MOONS, THREE.NormalBlending);
  private dy = new Float32Array(CLUMPS); private age = new Float32Array(CLUMPS); private live = new Uint8Array(CLUMPS); private pathOn = 0; private pathDir = 1; private wave = -1; private waveX = 0; private waveBig = false; private cheer = -1;
  private flakes: THREE.InstancedMesh; private fp = new Float32Array(FLAKES * 3); private fv = new Float32Array(FLAKES * 3); private fl = new Float32Array(FLAKES); private fm = new Float32Array(FLAKES).fill(1); private fs = new Float32Array(FLAKES); private next = 0; private R = rng(77); private col = new THREE.Color();
  constructor() {
    const b = level.boss!, geo = brazier(); this.lamps = b.lamps.map(l => new Lamp(geo, l.x, l.y));
    const s = new Soft(), n = new THREE.Vector3(), d = new THREE.Vector3(), R = this.R;
    for (const [x, y, z, r, N] of [[0, 0, 0, 0.27, 90], [0.2, 0.13, 0.05, 0.17, 26], [-0.2, 0.08, 0.06, 0.18, 26], [0.03, -0.2, 0.05, 0.17, 22], [-0.05, 0.24, 0, 0.14, 16]]) {
      s.add(at(new THREE.SphereGeometry(r * 0.95, 12, 9), x, y, z), HUE.lilac, 0.6);
      for (let i = 0; i < N; i++) { const yy = 1 - (2 * (i + 0.5)) / N, a = i * 2.4, q = Math.sqrt(1 - yy * yy); n.set(Math.cos(a) * q, yy, Math.sin(a) * q); d.copy(n); d.x += R() * 0.8 - 0.4; d.y += R() * 0.8 - 0.4; s.tuft([x + n.x * r * 0.9, y + n.y * r * 0.9, z + n.z * r * 0.9], d, n, 0.16 + R() * 0.12, 0.05, 0, R() > 0.75 ? HUE.cream : R() > 0.4 ? HUE.lilac : HUE.mid, 0.2); }
    }
    this.clumps = new THREE.InstancedMesh(s.build(), furMat(hushUniforms(), { rim: 0.55, fill: 0.2 }), CLUMPS); this.clumps.frustumCulled = false; this.clumps.castShadow = false;
    const leaf = new THREE.CircleGeometry(0.5, 8), p = leaf.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), p.getY(i) * 0.6, p.getX(i) ** 2 * 0.7);
    this.flakes = new THREE.InstancedMesh(leaf, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), FLAKES); this.flakes.frustumCulled = false; for (let i = 0; i < FLAKES; i++) { this.flakes.setMatrixAt(i, HIDE); this.flakes.setColorAt(i, this.col.set(0xffffff)); } this.flakes.instanceColor!.setUsage(THREE.DynamicDrawUsage); this.flakes.count = 0;
    this.marks.col.set(0xb9b4f0); this.shade.col.set(0x05030f); this.ring.col.set(0xffa040); this.path.col.set(0xa9c6ff).multiplyScalar(1.5); this.spark.visible = false; this.reset();
    this.group.add(...this.lamps.map(l => l.group), this.spark, this.clumps, this.marks.m, this.shade.m, this.ring.m, this.path.m, this.flakes);
  }
  /** A scale or puff of dust. */
  flake(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, color: number, bright = 1) {
    const i = this.next; this.next = (i + 1) % FLAKES; this.fp[i * 3] = x; this.fp[i * 3 + 1] = y; this.fp[i * 3 + 2] = z; this.fv[i * 3] = vx; this.fv[i * 3 + 1] = vy; this.fv[i * 3 + 2] = vz; this.fl[i] = this.fm[i] = life; this.fs[i] = size; this.flakes.setColorAt(i, this.col.set(color).multiplyScalar(bright)); this.flakes.instanceColor!.needsUpdate = true; this.flakes.count = FLAKES;
  }
  shed(x: number, y: number, n: number, speed: number, gold = false) {
    const R = this.R; for (let i = 0; i < n; i++) { const a = R() * 6.283, r = Math.sqrt(R()), v = speed * (0.4 + R()); this.flake(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.1, 0.7 + R() * 0.6, Math.cos(a) * v, Math.sin(a) * v + speed * 0.4, R() * 1.5, 0.9 + R() * 0.9, 0.09 + R() * 0.1, gold ? (R() > 0.5 ? 0xffc45a : 0xff8f7a) : R() > 0.5 ? 0xa99ac2 : 0x6d5f8c, gold ? 1.7 : 0.8); }
  }
  /** Carry a spark from her lantern to lamp i. */
  send(from: THREE.Vector3, i: number) { if (!this.lamps[i]) return; this.from.copy(from); this.to = i; this.sparkT = 0; this.lamps[i].light(0.72); }
  /** One wide ring of warmth over the floor when she is touched; after the last touch it is slower and wider, and all the lamps leap up together. */
  touch(x: number, last: boolean) { this.wave = 0; this.waveX = x; this.waveBig = last; if (last) this.cheer = 0.95; }
  update(b: BossState, v: { x: number; y: number }, f: Frame, dt: number, lead: number) {
    const a = level.boss!, R = this.R, lit = 3 - b.hp;
    this.lamps.forEach((l, i) => { if (i < lit && !l.on) l.light(0); if (i >= lit && l.on) l.dark(); l.update(dt, f.time); });
    if (this.cheer > 0 && (this.cheer -= dt) <= 0) for (const l of this.lamps) { l.flare(); this.shed(l.x, l.y + TOP + 0.4, 12, 3, true); }
    if (this.sparkT >= 0) {
      this.sparkT += dt / 0.72; const k = Math.min(1, this.sparkT), l = this.lamps[this.to], e = k * k * (3 - 2 * k); this.spark.visible = k < 1; this.spark.position.set(this.from.x + (l.x - this.from.x) * e, this.from.y + (l.y + TOP + 0.4 - this.from.y) * e + Math.sin(e * 3.1416) * 1.6, this.from.z + (-1.2 - this.from.z) * e); this.spark.scale.setScalar(1.5 + Math.sin(k * 30) * 0.2);
      if (R() < dt * 60) this.flake(this.spark.position.x, this.spark.position.y, this.spark.position.z, R() - 0.5, R() - 0.5, 0, 0.6, 0.09, 0xffc45a, 2); if (k >= 1) this.sparkT = -1;
    }
    // Falling clumps: swell out of her fur, tumble, and burst softly on the floor.
    b.dust.forEach((d, i) => {
      const y = d.y + d.vy * lead;
      if (d.on) {
        if (!this.live[i]) { this.live[i] = 1; this.age[i] = 0; } this.age[i] += dt; this.dy[i] = d.y; const g = Math.min(1, this.age[i] * 5), h = Math.max(0, y - a.y), near = 1 - clamp(h / BOSS.high, 0, 1);
        D.position.set(d.x, y + 0.3, 0); D.rotation.set(this.age[i] * 1.7 + i, this.age[i] * 1.1, Math.sin(this.age[i] * 3 + i) * 0.6); D.scale.setScalar(1.12 * (0.4 + 0.6 * g) * (1 + 0.08 * Math.sin(f.time * 12 + i))); D.updateMatrix(); this.clumps.setMatrixAt(i, D.matrix);
        D.position.set(d.x, a.y + 0.035, 0.05); D.rotation.set(0, 0, 0); D.scale.set(2.5 - near * 1.1, 1, 1.5 - near * 0.6); D.updateMatrix(); this.marks.m.setMatrixAt(i, D.matrix); this.marks.amt.setX(i, g * (0.6 + 0.4 * near)); if (R() < dt * 16) this.flake(d.x + (R() - 0.5) * 0.5, y + 0.5, (R() - 0.5) * 0.3, 0, 0.4, 0, 0.7, 0.1, 0x8f82ac, 0.8);
      } else if (this.live[i]) {
        this.live[i] = 0; this.clumps.setMatrixAt(i, HIDE); this.marks.m.setMatrixAt(i, HIDE); this.marks.amt.setX(i, 0); const yy = this.dy[i]; for (let k = 0; k < 9; k++) this.flake(d.x + (R() - 0.5) * 0.5, yy + 0.15, (R() - 0.3) * 0.5, (R() - 0.5) * 6, 0.6 + R() * 2, (R() - 0.3) * 2, 0.45 + R() * 0.4, 0.1 + R() * 0.12, k & 1 ? 0xb9aacf : 0x7d6ba0, 0.85);
      }
    });
    this.clumps.instanceMatrix.needsUpdate = this.marks.m.instanceMatrix.needsUpdate = this.marks.amt.needsUpdate = true;
    // Her shadow, and a slow ring of warmth while she rests.
    const h = Math.max(0, v.y - a.y), down = b.mode === 'tired' && b.y <= a.y + 0.02; D.rotation.set(0, 0, 0); D.position.set(v.x, a.y + 0.02, -0.2); D.scale.set(4.6 - h * 0.18, 1, 2.6 - h * 0.1); D.updateMatrix(); this.shade.m.setMatrixAt(0, D.matrix); this.shade.amt.setX(0, b.mode === 'calm' && h > 8 ? 0 : 0.75 * (1 - clamp(h / 11, 0, 0.75))); this.shade.m.instanceMatrix.needsUpdate = this.shade.amt.needsUpdate = true;
    const left = down ? 1 - smooth(b.t, BOSS.tired - lit * 0.3 - 0.5, BOSS.tired - lit * 0.3 - 0.1) : 0; if (this.wave >= 0 && (this.wave += dt / (this.waveBig ? 1.5 : 0.7)) >= 1) this.wave = -1;
    const wave = this.wave; this.ring.m.visible = left > 0 || wave >= 0;
    if (this.ring.m.visible) { const k = Math.max(0, wave), o = 1 - (1 - k) * (1 - k), room = 2 * Math.max(1.5, Math.min(this.waveX - a.x0, a.x1 - this.waveX)); D.position.set(this.waveX, a.y + 0.05, 0.1); D.scale.set(Math.min(room, 2 + o * (this.waveBig ? 18 : 8)), 1, 1.4 + o * 2.6); D.updateMatrix(); this.ring.m.setMatrixAt(2, D.matrix); this.ring.amt.setX(2, wave < 0 ? 0 : 1.6 * (1 - k)); this.ring.m.instanceMatrix.needsUpdate = this.ring.amt.needsUpdate = true; }
    if (this.ring.m.visible) for (let i = 0; i < 2; i++) { const k = (b.t * 0.85 + i * 0.5) % 1; D.position.set(v.x, a.y + 0.045, 0.1); D.scale.set(2.4 + k * 4.6, 1, 1.4 + k * 2.4); D.updateMatrix(); this.ring.m.setMatrixAt(i, D.matrix); this.ring.amt.setX(i, left * Math.sin(k * 3.1416) * 1.1); this.ring.m.instanceMatrix.needsUpdate = this.ring.amt.needsUpdate = true; }
    // A trail of little moons along the curve she is about to fly, running the way she will go.
    const aim = b.mode === 'aim', sw = b.mode === 'swoop'; if (aim) this.pathDir = b.dir; /* The second and third swoops give less time, so their path shows sooner. */ this.pathOn = damp(this.pathOn, aim ? 1 : 0, aim ? 9 + lit * 5 : 3.5, dt); this.path.m.visible = this.pathOn > 0.02;
    if (this.path.m.visible) {
      const mid = (a.x0 + a.x1) / 2, half = (a.x1 - a.x0) / 2 - 2, dir = this.pathDir;
      for (let i = 0; i < MOONS; i++) { const u = (i + 0.5) / MOONS, q = 2 * u - 1, slope = Math.atan2((BOSS.high - 1.05) * 2 * q, half); D.position.set(mid + dir * half * q, a.y + 1.3 + (BOSS.high - 1.05) * q * q, 0.2); D.rotation.set(0, 0, dir > 0 ? slope : Math.PI - slope); const run = Math.pow(0.5 + 0.5 * Math.cos((u - (f.time * 1.6) % 1) * 6.283), 4), gone = sw ? smooth((D.position.x - v.x) * dir, 0.5, 2) : 1; D.scale.setScalar(0.52 + 0.26 * run); D.updateMatrix(); this.path.m.setMatrixAt(i, D.matrix); this.path.amt.setX(i, this.pathOn * gone * Math.min(1, 0.5 + 0.6 * run) * smooth(u, 0, 0.12)); }
      this.path.m.instanceMatrix.needsUpdate = this.path.amt.needsUpdate = true;
    }
    if (this.flakes.count) {
      let any = false; for (let i = 0; i < FLAKES; i++) {
        if (this.fl[i] <= 0) { this.flakes.setMatrixAt(i, HIDE); continue; } any = true; this.fl[i] -= dt; const j = i * 3, k = Math.max(0, this.fl[i] / this.fm[i]), drag = Math.exp(-2.4 * dt); this.fv[j] *= drag; this.fv[j + 1] = this.fv[j + 1] * drag - 2.6 * dt; this.fv[j + 2] *= drag;
        this.fp[j] += (this.fv[j] + Math.sin(f.time * 3 + i) * 0.5) * dt; this.fp[j + 1] = Math.max(a.y + 0.03, this.fp[j + 1] + this.fv[j + 1] * dt); this.fp[j + 2] += this.fv[j + 2] * dt; D.position.set(this.fp[j], this.fp[j + 1], this.fp[j + 2]); D.rotation.set(f.time * 3 + i, i, f.time * 2.2 + i * 2); D.scale.setScalar(this.fs[i] * Math.min(1, k * 2.5) * 1.6); D.updateMatrix(); this.flakes.setMatrixAt(i, D.matrix);
      }
      if (!any) this.flakes.count = 0; this.flakes.instanceMatrix.needsUpdate = true;
    }
  }
  reset() {
    this.sparkT = this.wave = this.cheer = -1; this.spark.visible = false; this.pathOn = 0; this.path.m.visible = this.ring.m.visible = false; this.fl.fill(0); this.live.fill(0); this.flakes.count = 0; for (let i = 0; i < CLUMPS; i++) { this.clumps.setMatrixAt(i, HIDE); this.marks.m.setMatrixAt(i, HIDE); } for (const l of this.lamps) l.dark();
  }
}
