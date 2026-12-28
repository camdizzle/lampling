/** The pears one can climb into: clear glass as tall as he is, a small lamp at the heart of each, hung on a bough by a stalk. One comes loose with him inside, rolls, leans and rings; where it hung a new one grows. The boughs they hang on are part of the wood (`HOOKS`). The rule is sim-globe.ts. */
import * as THREE from 'three';
import type { Frame } from '../contracts';
import { U, rng } from '../art';
import { level } from '../level';
import { H, SIX } from '../levels/pears';
import type { State } from '../sim';
import { GLOBE } from '../sim-globe';
import { BARK, PEAR, RING, glows, noise, type Build, type Glow } from './pears-kit';
import { PUSH } from './pears-nettles';
import { C } from './pears-look';

const S = 1.16, NECK = 1.58 * S, damp = THREE.MathUtils.damp, cl = THREE.MathUtils.clamp;
/** Six clear colours, and none of them green: green is what stings. The glade goes through them from its lowest note up. */
export const HUES = [0xffa82a, 0xff5a9c, 0x30d8d8, 0x6a86ff, 0xff6a34, 0xb878ff];
export const PAINT = [0, 1, 2, 3, 4, 4, 0, 1, 5, 3, 2, 5, 2, 0].map(i => HUES[i]);

/** Boughs for them to hang on: straight down from the wood above if there is some, or a bow that comes out from behind. */
export function HOOKS(k: Build) {
  const r = rng(61), tone = (x: number, y: number, z: number, out: THREE.Color) => { out.set(C.bark).lerp(new THREE.Color(C.barkLight), 0.3 + 0.5 * noise(x * 0.8, y * 0.8, z)); }, twigs = (x: number, y: number, z: number, e: number) => { for (const [a, l] of [[0.5, 0.8], [-0.4, 0.55]]) k.rope(tone, [[x, y, z], [x + e * l * 0.7, y + a * l, z + 0.1], [x + e * l * 1.2, y + a * l * 0.8, z]], t => 0.07 - 0.05 * t, 4, 4, BARK); };
  // The tree of the glade carries all its six.
  const T = 120.7, z0 = -3.1; k.rope(tone, [[T - 0.5, H.bed - 0.5, z0], [T + 0.35, -1.5, z0 - 0.2], [T - 0.3, 5, z0], [T + 0.3, 11, z0 - 0.2], [T - 0.2, 14.4, z0]], t => 1.25 - 0.75 * t + 1.1 * Math.max(0, 0.13 - t) * 6, 22, 11, BARK); for (let i = 0; i < 7; i++) { const a = -1.6 + i * 0.53, R = 3 + r() * 1.8; k.rope(tone, [[T + Math.sin(a) * 0.7, H.bed + 2.2, z0 + 0.3], [T + Math.sin(a) * R * 0.55, H.bed + 0.9, z0 + Math.cos(a) * 0.9], [T + Math.sin(a) * R, H.bed - 0.3, z0 + Math.cos(a) * 1.5]], t => 0.5 - 0.38 * t, 7, 6, BARK); }
  for (const [i, a] of [[0, -1], [1, 1], [2, -0.8], [3, 0.4]] as const) { const y = 14 + (i % 2) * 0.4; k.rope(tone, [[T, y, z0], [T + a * 2.2, y + 1.3, z0], [T + a * 4.4, y + 1.1 + i * 0.25, z0 + 0.4]], t => 0.32 - 0.26 * t, 6, 5, BARK); }
  for (const g of level.globes!) {
    const top = g.y + NECK - 0.06, six = SIX.some(([x, y]) => x === g.x && y === g.y), roof = six ? undefined : level.solids.filter(o => o.kind === 'ground' && g.x > o.x + 0.1 && g.x < o.x + o.w - 0.1 && o.y > g.y).sort((a, b) => a.y - b.y)[0], z = -0.05;
    if (roof && roof.y - top < 3.2) { k.rope(tone, [[g.x + 0.2, roof.y + 0.3, z - 0.2], [g.x - 0.05, (roof.y + top) / 2, z], [g.x, top - 0.12, z]], t => 0.16 - 0.08 * t, 6, 5, BARK); twigs(g.x, roof.y - 0.3, z - 0.3, r() < 0.5 ? 1 : -1); continue; }
    const from = six ? Math.sign(T - g.x) : r() < 0.5 ? -1 : 1, L = six ? Math.abs(T - g.x) : 3.4, zb = six ? z0 : -3.2, y = top + 1.1; k.rope(tone, [[g.x + from * L, top + 0.2, zb], [g.x + from * L * 0.6, y + 0.9, zb * 0.75], [g.x + from * 0.6, y + 0.55, z - 0.5], [g.x, top + 0.35, z], [g.x, top - 0.12, z]], t => 0.42 - 0.33 * t, 14, 7, BARK); twigs(g.x + from * 1.3, y + 0.75, -1.4, -from);
  }
}

/** The stem that a pear takes with it, and its small star of dry petals. */
const profile = PEAR.map(q => new THREE.Vector2(q[0], q[1]));
function glassMat(inside: boolean) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: inside ? THREE.BackSide : THREE.FrontSide, uniforms: { ...THREE.UniformsLib.fog, uTime: U.uTime, uRing: RING.at },
    vertexShader: `attribute vec4 aI; attribute vec3 aC; varying vec3 vN, vV, vC; varying float vY, vWave; varying vec4 vI; uniform float uTime; uniform vec4 uRing;\n#include <fog_pars_vertex>\nvoid main(){ vec3 p = position; vY = p.y; vC = aC; vI = aI;
      vec2 mid = instanceMatrix[3].xy; float far = distance(mid, uRing.xy); vWave = uRing.w * exp(-pow((far - uRing.z * 15.0) * 0.42, 2.0)) / (1.0 + far * 0.03);
      p.y = p.y > 0.35 ? 0.35 + (p.y - 0.35) * aI.z : p.y; float a = atan(p.x, p.z), buzz = (aI.x + vWave * 0.7) * 0.035; p.xz *= 1.0 + buzz * sin(a * 3.0) * sin(uTime * 46.0) * (1.0 - 0.5 * abs(p.y)); 
      vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(p, 1.0); vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal); vV = normalize(-mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `varying vec3 vN, vV, vC; varying float vY, vWave; varying vec4 vI; uniform float uTime;\n#include <fog_pars_fragment>\nvoid main(){ vec3 n = normalize(vN); float q = abs(dot(n, vV)), rim = pow(1.0 - q, 2.4), lit = vI.y * (1.0 + 1.6 * (vI.x + vWave)); ${inside
    ? 'float low = smoothstep(0.4, -1.0, vY); vec3 c = vC * (0.35 + 0.8 * rim + 0.5 * low) * (0.6 + 0.5 * lit); float a = 0.20 + 0.34 * rim + 0.16 * low;'
    : `vec3 h = normalize(vec3(-0.45, 0.62, 0.64)); float s = pow(max(0.0, dot(n, h)), 46.0), edge = smoothstep(0.62, 0.70, dot(n, h)) * smoothstep(0.80, 0.74, dot(n, h)) * smoothstep(0.1, 0.35, n.x + 0.62), under = pow(max(0.0, dot(n, normalize(vec3(0.5, -0.7, 0.4)))), 8.0);
      vec3 c = vC * (0.55 + 0.75 * rim) * (0.55 + 0.6 * lit) + vec3(1.0, 0.93, 0.85) * (s * 1.1 + 0.32 * edge) + mix(vC, vec3(1.0), 0.35) * under * 0.55; float a = clamp(0.06 + 0.82 * rim + s + 0.35 * edge + 0.3 * under + 0.2 * (vI.x + vWave), 0.0, 1.0);`}
      gl_FragColor = vec4(c, a);\n#include <fog_fragment>\n}` }); return m;
}

export class Glass {
  group = new THREE.Group(); private n = level.globes!.length; private shells: THREE.InstancedMesh[]; private wicks: THREE.InstancedMesh; private info: THREE.InstancedBufferAttribute; private dye: THREE.InstancedBufferAttribute; private air: ReturnType<typeof glows>; private shards: THREE.InstancedMesh;
  private at = level.globes!.map(g => ({ x: g.x, y: g.y, a: 0, v: 0, ring: 0, size: 1, neck: 1, lit: 1, on: false })); private bits = Array.from({ length: 34 }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, a: 0, b: 0, t: 0, c: 0 })); private next = 0; private q = new THREE.Color();
  private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(); private P = new THREE.Vector3(); private Z = new THREE.Vector3();
  /** the wave of light: seconds since, how strong */ private wave = 9;
  constructor() {
    const g = new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(22), 26), c = this.q; this.dye = new THREE.InstancedBufferAttribute(new Float32Array(this.n * 3), 3); this.info = new THREE.InstancedBufferAttribute(new Float32Array(this.n * 4), 4); g.setAttribute('aI', this.info); g.setAttribute('aC', this.dye);
    this.shells = [true, false].map((inside, j) => { const m = new THREE.InstancedMesh(g, glassMat(inside), this.n); m.frustumCulled = false; m.renderOrder = j ? 4 : 0; return m; });
    // The lamp: a drop of light on a wire that comes down the neck.
    this.wicks = new THREE.InstancedMesh(new THREE.LatheGeometry([[0, -0.26], [0.13, -0.22], [0.21, -0.08], [0.19, 0.08], [0.09, 0.24], [0.025, 0.36], [0.02, 1.42], [0.09, 1.46], [0.11, 1.62], [0, 1.66]].map(p => new THREE.Vector2(p[0], p[1])), 10), new THREE.MeshBasicMaterial(), this.n); this.wicks.frustumCulled = false; this.wicks.setColorAt(0, c);
    this.air = glows(level.globes!.map((p, i): Glow => ({ x: p.x, y: p.y, z: 0.2, s: 3, c: PAINT[i], a: 0.3 })));
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute([-0.2, -0.12, 0, 0.22, -0.05, 0.05, 0.02, 0.24, 0, 0.22, -0.05, 0.05, 0.12, 0.2, -0.04, 0.02, 0.24, 0], 3)); s.computeVertexNormals(); this.shards = new THREE.InstancedMesh(s, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.8 }), this.bits.length); this.shards.frustumCulled = false; this.shards.setColorAt(0, c);
    this.group.add(...this.shells, this.wicks, this.shards, this.air.mesh); this.reset();
  }
  reset() { this.wave = 9; RING.at.value.set(0, 0, 99, 0); this.bits.forEach(b => (b.t = 0)); }
  /** A wave of light sets out from here through all the glass. */
  strike(x: number, y: number, hard: number) { this.wave = 0; RING.at.value.set(x, y, 0, 0.35 + 0.65 * hard); }
  onEvent(e: { type: string; x: number; y: number; i?: number; n?: number }) {
    if (e.type === 'glass-in') { const a = this.at[e.i!]; a.ring = 1; this.strike(a.x, a.y, 1); }
    else if (e.type === 'glass-bump') { const a = this.at[e.i!]; a.ring = Math.max(a.ring, e.n ?? 0.5); if ((e.n ?? 0) > 0.24) this.strike(e.x, e.y, e.n ?? 0.5); }
    else if (e.type === 'glass-pop') { const c = PAINT[e.i!]; for (let i = 0; i < 17; i++) { const b = this.bits[this.next++ % this.bits.length], a = (i / 17) * 6.283 + Math.random() * 0.3, v = 2.4 + Math.random() * 3.2; Object.assign(b, { x: e.x + Math.cos(a) * 0.9, y: e.y + Math.sin(a) * 0.95, z: (Math.random() - 0.3) * 1.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (e.n ? 2.4 : 0), vz: Math.random() * 1.6, a: Math.random() * 6, b: 4 + Math.random() * 6, t: 1, c }); } this.strike(e.x, e.y, 0.8); }
  }
  update(s: State, f: Frame) {
    const g = s.noon!.globe!, dt = Math.min(f.dt, 1 / 30), t = f.time, all = level.globes!, k = this.info.array as Float32Array, d = this.dye.array as Float32Array; let n = 0; this.wave += dt; RING.at.value.z = this.wave; if (this.wave > 3) RING.at.value.w = 0;
    PUSH.at.value[0].set(f.hx, f.hy + GLOBE.mid, g.in >= 0 ? 1.2 : 0.55, 0);
    for (let i = 0; i < this.n; i++) {
      const a = this.at[i], p = all[i], inside = g.in === i; a.ring = damp(a.ring, 0, 1.9, dt); let lean = 0, neck = 1;
      if (inside) { a.x = f.hx; a.y = f.hy + GLOBE.mid; lean = cl(-s.vx * 0.045, -0.4, 0.4); a.size = 1; a.on = true; let gap = 9; for (const o of level.solids) if (o.kind === 'ground' && o.y > a.y + 0.5 && o.y - a.y < 2.4 && a.x > o.x - 0.35 && a.x < o.x + o.w + 0.35) gap = Math.min(gap, o.y - a.y); neck = cl((gap / S - 0.35) / (1.58 - 0.35), 0.45, 1); }
      else { if (a.on) { a.on = false; a.a = a.v = 0; } a.x = p.x; a.y = p.y; a.size = g.gone[i] > 0 ? Math.max(0.001, THREE.MathUtils.smoothstep(1.1 - g.gone[i], 0, 1.05)) : damp(a.size, 1, 9, dt); lean = 0.05 * Math.sin(t * 0.85) + 0.025 * Math.sin(t * 1.7 + p.x * 0.2); }
      a.v += ((lean - a.a) * (inside ? 60 : 26) - a.v * (inside ? 6 : 2.6)) * dt; if (a.ring > 0.9 && !inside) a.v += 0.5 * dt * 60 * (a.ring - 0.9); a.a += a.v * dt; a.neck = damp(a.neck, neck, 14, dt); a.lit = damp(a.lit, inside ? 0.55 : 1, 5, dt);
      // Only what the picture shows is drawn.
      if (Math.abs(a.x - f.hx) > 24) { this.air.set(i, 0, -99, 0, 0, 0); continue; } const j = n++;
      // Those that hang swing about the end of their stalk, the loose one about its own middle.
      const z = a.size * S, up = NECK * (inside ? 0 : 1), hangs = inside ? 0 : NECK * (1 - a.size); this.E.set(0, 0, a.a); this.Q.setFromEuler(this.E); this.M.compose(this.P.set(a.x + Math.sin(a.a) * (up - hangs), a.y + hangs + (up - hangs) * (1 - Math.cos(a.a)), 0), this.Q, this.Z.set(z, z, z));
      for (const m of this.shells) m.setMatrixAt(j, this.M); k[j * 4] = a.ring; k[j * 4 + 1] = a.lit; k[j * 4 + 2] = a.neck; this.q.set(PAINT[i]); d[j * 3] = this.q.r; d[j * 3 + 1] = this.q.g; d[j * 3 + 2] = this.q.b; const cx = this.P.x, cy = this.P.y;
      // With him inside, its lamp draws up into the neck and leaves him the room.
      const w = inside ? 0.45 : a.size * 0.95; this.M.compose(this.P.set(cx + (inside ? -Math.sin(a.a) * 1.1 : 0), cy + (inside ? 0.95 * a.neck : 0.05), -0.05), this.Q, this.Z.set(w, w, w)); this.wicks.setMatrixAt(j, this.M); this.q.set(PAINT[i]).lerp(WARM, 0.55).multiplyScalar(1.15 + 1.1 * a.ring); this.wicks.setColorAt(j, this.q);
      this.air.set(i, cx, cy, inside ? -0.7 : 0.25, (inside ? 3.4 : 2.7) * a.size + a.ring * 0.7, (inside ? 0.26 : 0.34) * a.size + 0.22 * a.ring);
    }
    for (const m of [...this.shells, this.wicks]) { m.count = n; m.visible = n > 0; } this.info.needsUpdate = this.dye.needsUpdate = this.wicks.instanceMatrix.needsUpdate = this.wicks.instanceColor!.needsUpdate = true; for (const m of this.shells) m.instanceMatrix.needsUpdate = true;
    let any = false; this.bits.forEach((b, i) => { if (b.t <= 0) { this.M.makeScale(0, 0, 0); } else { any = true; b.t -= dt * 0.9; const slow = Math.exp(-2.2 * dt); b.vx *= slow; b.vy = b.vy * slow - 1.5 * dt; b.vz *= slow; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.a += b.b * dt * b.t; const z = Math.min(1, b.t * 2.4); this.E.set(b.a, b.a * 0.7, b.a * 1.3); this.M.compose(this.P.set(b.x, b.y, b.z), this.Q.setFromEuler(this.E), this.Z.set(z, z, z)); this.shards.setColorAt(i, this.q.set(b.c).lerp(WARM, 0.35).multiplyScalar(1.1)); } this.shards.setMatrixAt(i, this.M); });
    this.shards.visible = any; if (any) this.shards.instanceMatrix.needsUpdate = this.shards.instanceColor!.needsUpdate = true;
  }
}
const WARM = new THREE.Color(0xfff0c8);
