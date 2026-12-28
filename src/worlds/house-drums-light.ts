/** Light and paper in the air of the Drum House: soft glows, rings, beams, and falling petals. Two draw calls, nothing made while playing. */
import * as THREE from 'three';
import { C } from './house-drums-kit';

/** Soft round glows that always face us. `add` is called anew for each picture. */
export class Glow {
  private n = 0; private p: THREE.InstancedBufferAttribute; private c: THREE.InstancedBufferAttribute; private g = new THREE.InstancedBufferGeometry(); mesh: THREE.Mesh;
  constructor(private most: number) {
    const q = new THREE.PlaneGeometry(2, 2); this.g.index = q.index; this.g.setAttribute('position', q.attributes.position); this.p = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(THREE.DynamicDrawUsage); this.c = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('aP', this.p); this.g.setAttribute('aC', this.c);
    this.mesh = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec4 aP, aC; varying vec2 vU; varying vec4 vC; void main(){ vU = position.xy; vC = aC; vec4 m = viewMatrix * vec4(aP.xyz, 1.0); if (aC.w > 1.5 && aC.w < 2.5) { m = viewMatrix * vec4(aP.x + position.x * aP.w, aP.y, aP.z + position.y * aP.w * 0.8, 1.0); } else if (aC.w > 2.5) { m.xy += vec2(position.x * aP.w * (0.72 + 0.16 * position.y), (position.y + 1.0) * aP.w * 1.15); } else { m.xy += position.xy * aP.w; m.z += 0.1; } gl_Position = projectionMatrix * m; }',
      fragmentShader: 'varying vec2 vU; varying vec4 vC; void main(){ float r = length(vU), a; if (vC.w < 0.5) { a = max(0.0, 1.0 - r); a = a * a * 0.55 + pow(a, 6.0) * 0.8; } else if (vC.w < 1.5) a = smoothstep(1.0, 0.0, r) * 0.6 + smoothstep(0.42, 0.25, r) * 1.6; else if (vC.w < 2.5) a = smoothstep(0.70, 0.90, r) * smoothstep(1.0, 0.93, r); else { float x = abs(vU.x), y = vU.y * 0.5 + 0.5; a = (1.0 - smoothstep(0.25, 1.0, x)) * pow(1.0 - y, 1.6) * smoothstep(0.0, 0.05, y); } if (a < 0.003) discard; gl_FragColor = vec4(vC.rgb * a, 1.0); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.renderOrder = 4;
  }
  start() { this.n = 0; }
  /** `kind`: 0 a glow, 1 a spark, 2 a ring lying on a drum, 3 a beam standing on it. */
  add(x: number, y: number, z: number, size: number, c: THREE.Color, k: number, kind = 0) { if (k < 0.004 || this.n >= this.most) return; const i = this.n++; this.p.setXYZW(i, x, y, z, size); this.c.setXYZW(i, c.r * k, c.g * k, c.b * k, kind); }
  end() { this.g.instanceCount = this.n; this.p.needsUpdate = this.c.needsUpdate = true; }
}
/** Paper petals that fly up, turn over and sail down. Their way is worked out on the graphics card. */
export class Petals {
  private next = 0; private a: THREE.InstancedBufferAttribute; private b: THREE.InstancedBufferAttribute; private c: THREE.InstancedBufferAttribute; private u = { uT: { value: 0 } }; mesh: THREE.Mesh; private from = 0;
  constructor(private most: number) {
    const s = new THREE.PlaneGeometry(1, 1, 2, 2), p = s.attributes.position, g = new THREE.InstancedBufferGeometry(); for (let i = 0; i < p.count; i++) p.setZ(i, 0.35 * p.getX(i) ** 2); g.index = s.index; g.setAttribute('position', p); const at = () => new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); this.a = at(); this.b = at(); this.c = at(); g.setAttribute('aA', this.a); g.setAttribute('aB', this.b); g.setAttribute('aC', this.c); g.instanceCount = most;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.u, vertexShader: /* glsl */ `attribute vec4 aA, aB, aC; uniform float uT; varying vec2 vU; varying vec3 vC;
      void main(){ float t = uT - aA.w, life = aB.w; if (t < 0.0 || t > life || life <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } float e = 1.0 - exp(-t * 2.2), h = aC.w; vec3 p = aA.xyz + aB.xyz * e / 2.2; p.y -= 0.55 * t * t / (1.0 + 0.45 * t); p.x += sin(t * 2.1 + h * 40.0) * 0.28 * min(1.0, t); p.y = max(p.y, 0.03 + h * 0.02);
        float s = (0.14 + 0.10 * h) * smoothstep(0.0, 0.12, t) * smoothstep(0.0, 0.5, life - t), a = t * (2.0 + 5.0 * h) + h * 30.0, b = t * 1.7 + h * 11.0; if (p.y < 0.06 + h * 0.02) { a = 1.45; b = h * 6.0; } vec3 q = position * vec3(1.0, 1.7, 1.0); q.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.yz; q.xz = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.xz; vec3 n = vec3(sin(b) * cos(a), -sin(a), cos(b) * cos(a));
        vU = position.xy * 2.0; vC = aC.rgb * (0.62 + 0.55 * abs(dot(n, normalize(vec3(-0.4, 0.7, 0.6))))); gl_Position = projectionMatrix * viewMatrix * vec4(p + q * s, 1.0); }`,
      fragmentShader: 'varying vec2 vU; varying vec3 vC; void main(){ if (length(vec2(vU.x * (1.25 + 0.5 * vU.y), vU.y)) > 1.0) discard; gl_FragColor = vec4(vC * (1.0 - 0.25 * smoothstep(0.12, 0.0, abs(vU.x))), 1.0); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
  }
  get now() { return this.u.uT.value; }
  tick(dt: number) { this.u.uT.value += dt; if (this.from) { this.from = 0; this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = true; } }
  toss(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, c: THREE.Color) { const i = this.next, h = Math.random(); this.next = (i + 1) % this.most; this.a.setXYZW(i, x, y, z, this.now); this.b.setXYZW(i, vx, vy, vz, life * (0.8 + 0.4 * h)); this.c.setXYZW(i, c.r, c.g, c.b, h); this.from = 1; }
  clear() { (this.b.array as Float32Array).fill(0); this.b.needsUpdate = true; this.next = 0; }
}
export const WARM = C(0xffb45c);
