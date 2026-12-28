/** Small things that come and go on World 3's board, all in one picture that costs one call while there are any: rings and wakes of foam on the sea, puffs of steam, sparks of light, and the sighs of somebody asleep. */
import * as THREE from 'three';
import { NOISE, TAIL, clamp, seaTop } from './kit';

export const RING = 0, PUFF = 1, SPARK = 2, WASH = -1;
const MANY = 170;
interface Bit { kind: number; age: number; life: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; from: number; to: number; tone: number; seed: number; power: number }
export class Spray {
  mesh: THREE.Mesh; private bits: Bit[] = []; private p = new Float32Array(MANY * 4); private q = new Float32Array(MANY * 4); private n = 0; private g = new THREE.InstancedBufferGeometry(); private r = 7;
  constructor(into: THREE.Object3D) {
    const { g } = this; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aP', new THREE.InstancedBufferAttribute(this.p, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(this.q, 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `attribute vec4 aP, aQ; varying vec2 vU; varying vec4 vQ; void main(){ vU = position.xy; vQ = aQ; vec4 mv; if (aQ.x < 0.5) mv = viewMatrix * vec4(aP.xyz + vec3(position.x, 0.0, -position.y * 0.94) * aP.w, 1.0); else { mv = viewMatrix * vec4(aP.xyz, 1.0); mv.xy += position.xy * aP.w; mv.z += 0.1; } gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `varying vec2 vU; varying vec4 vQ; ${NOISE} void main(){ float l = length(vU), a, age = vQ.y; vec3 c;
        if (vQ.x < -0.5) { float n = fbm(vU * 2.6 + vQ.w), m = vn(vU * 7.0 + vQ.w * 3.0); a = smoothstep(0.95, 0.25, l + (n - 0.5) * 0.7) * smoothstep(0.30 + age * 0.45, 0.62 + age * 0.35, n * 0.6 + m * 0.5) * vQ.z; c = vec3(1.0, 0.95, 0.88); }
        else if (vQ.x < 0.5) { float an = atan(vU.y, vU.x), rag = fbm(vU * 3.0 + vQ.w) - 0.45, R = 0.80 + rag * 0.12, w = mix(0.17, 0.05, age); a = smoothstep(w, w * 0.35, abs(l - R)) * smoothstep(0.15, 0.45, vn(vec2(an * 2.2 + vQ.w, age * 3.0)) + 0.55 - age * 0.6) + 0.20 * smoothstep(R, 0.2, l) * (1.0 - age); a *= vQ.z; c = vec3(1.0, 0.95, 0.88) * 1.05; }
        else if (vQ.x < 1.5) { float n = fbm(vU * 1.6 + vQ.w * 3.0), d = l + (n - 0.5) * 0.5; a = smoothstep(0.95, 0.35, d) * vQ.z; vec2 k = vU + (n - 0.5) * 0.4; c = mix(vec3(0.98, 0.62, 0.55), vec3(1.0, 0.98, 0.94), smoothstep(-0.6, 0.45, k.y - k.x * 0.4)); }
        else { float s = max(0.0, 1.0 - l), cross_ = max(smoothstep(0.10, 0.0, abs(vU.x)) , smoothstep(0.10, 0.0, abs(vU.y))) * s * s; a = (s * s * s * 1.4 + cross_) * vQ.z; c = mix(vec3(1.0, 0.72, 0.30), vec3(0.35, 1.0, 0.85), step(1.6, vQ.w)) * 1.8; gl_FragColor = vec4(c * a, a * 0.25); ${TAIL} return; }
        if (a < 0.004) discard; gl_FragColor = vec4(c, 1.0); ${TAIL} gl_FragColor = vec4(gl_FragColor.rgb * a, a); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.mesh.visible = false; this.mesh.name = 'spray'; into.add(this.mesh);
  }
  /** Always the same row of numbers, so that two walks look alike. */
  chance() { this.r = (this.r * 16807) % 2147483647; return this.r / 2147483647; }
  private add(b: Partial<Bit> & { kind: number; x: number; z: number; life: number; from: number; to: number }) { if (this.bits.length >= MANY) this.bits.shift(); this.bits.push({ age: 0, y: 0, vx: 0, vy: 0, vz: 0, tone: 0, power: 1, seed: this.chance(), ...b }); }
  /** A ring of foam that spreads on the sea. */
  ring(x: number, z: number, from = 0.15, to = 0.7, life = 1.8, power = 0.8) { this.add({ kind: RING, x, z, from, to, life, power }); }
  /** A patch of foam behind something that goes through the water. */
  wash(x: number, z: number, from: number, to: number, life: number, power = 0.8) { this.add({ kind: WASH, x, z, from, to, life, power }); }
  puff(x: number, y: number, z: number, size = 0.12, life = 2.2, vx = 0, vy = 0.22, power = 0.85) { this.add({ kind: PUFF, x, y, z, from: size * 0.55, to: size * 1.7, life, vx, vy, vz: -0.05, power }); }
  /** `tone` 0 gold, 1 the teal of an Old Flame. */
  spark(x: number, y: number, z: number, size = 0.16, life = 0.9, vy = 0.25, tone = 0) { this.add({ kind: SPARK, x, y, z, from: size, to: size * 0.4, life, vy, tone }); }
  clear() { this.bits.length = 0; this.mesh.visible = false; this.n = 0; }
  update(dt: number) {
    const { bits, p, q, g } = this; let n = 0; for (let i = bits.length - 1; i >= 0; i--) { bits[i].age += dt; if (bits[i].age >= bits[i].life) bits.splice(i, 1); }
    for (const b of bits) { const u = b.age / b.life, e = 1 - (1 - u) * (1 - u); b.x += b.vx * dt; b.y += b.vy * dt * (1 - 0.5 * u); b.z += b.vz * dt; const o = n * 4; p[o] = b.x; p[o + 1] = b.kind <= RING ? seaTop(b.x, b.z) + 0.012 : b.y; p[o + 2] = b.z; p[o + 3] = b.from + (b.to - b.from) * e; q[o] = b.kind; q[o + 1] = u; q[o + 2] = b.power * clamp(u * 12, 0, 1) * (1 - u) ** (b.kind === SPARK ? 0.7 : 1.1); q[o + 3] = b.kind === SPARK ? 1 + b.seed * 0.4 + b.tone : b.seed * 9; n++; }
    this.mesh.visible = n > 0; if (!n && !this.n) return; this.n = n; g.instanceCount = n; g.attributes.aP.needsUpdate = g.attributes.aQ.needsUpdate = true;
  }
}
/** Something large that goes through the water leaves foam behind it, a patch every so often, and now and then a ring. */
export class Wake {
  private x = 1e9; private z = 0; private n = 0; constructor(private s: Spray, private every: number, private big: number, private life = 2.2) {}
  at(x: number, z: number, power = 1) { if (this.x > 1e8 || Math.hypot(x - this.x, z - this.z) > 3) { this.x = x; this.z = z; return; } if (Math.hypot(x - this.x, z - this.z) < this.every) return; this.x = x; this.z = z; this.s.wash(x, z, this.big * 0.35, this.big * 0.85, this.life, 0.9 * power); if (this.n++ % 5 === 0) this.s.ring(x, z, this.big * 0.4, this.big * 1.5, this.life, 0.4 * power); }
}
