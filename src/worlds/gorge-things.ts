/** What moves in the Deep End besides her: the fall, swallows, smoke from chimneys, the moss that swims, the gate under the arch, and who waits for the last ferry. */
import * as THREE from 'three';
import { U, noise, rng } from '../art';
import { seaTop } from '../sea';
import { sleeper } from '../ferry-body';
import { Build, GRASS, PLANK, steam, stuff } from './ferry-kit';
import { SLITS, WALL } from './gorge-rock';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3();
/** A white line from the upper edge down into the sea, and foam where it lands. */
export class Fall {
  group = new THREE.Group(); private foam: THREE.InstancedMesh; private at = Array.from({ length: 26 }, (_, i) => i);
  constructor() {
    const g = new THREE.PlaneGeometry(1, 1, 10, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), y = -1 + (p.getY(i) + 0.5) * 48; p.setXYZ(i, 59.2 + u * (3.1 + 1.5 * noise(y * 0.09, 2) + 0.03 * (46 - y)), y, WALL + 2.9 + 0.7 * Math.cos(u * 3.1) - 0.02 * y); } g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsLib.fog, uTime: U.uTime }, vertexShader: 'varying vec2 vQ; varying float vY;\n#include <fog_pars_vertex>\nvoid main(){ vQ = uv; vY = position.y; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `varying vec2 vQ; varying float vY; uniform float uTime;\n#include <fog_pars_fragment>\nfloat h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ float x = vQ.x, t = uTime, thread = n(vec2(x * 13.0, vY * 0.16 + t * 1.5)) * 0.55 + n(vec2(x * 31.0, vY * 0.3 + t * 2.6)) * 0.45, edge = smoothstep(0.0, 0.16, x + 0.10 * (n(vec2(vY * 0.7 + t * 2.0, 1.0)) - 0.5)) * smoothstep(0.0, 0.16, 1.0 - x + 0.10 * (n(vec2(vY * 0.7 + t * 2.0, 7.0)) - 0.5));
        vec3 c = mix(vec3(0.36, 0.86, 0.78), vec3(0.93, 1.0, 0.97), smoothstep(0.28, 0.66, thread)); gl_FragColor = vec4(c, edge * mix(0.62, 0.96, smoothstep(0.25, 0.6, thread)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` })); m.renderOrder = 1; m.frustumCulled = false;
    this.foam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xf0fff8, roughness: 1, emissive: 0xb0ffe0, emissiveIntensity: 0.35 }), this.at.length); this.foam.frustumCulled = false; this.group.add(m, this.foam);
  }
  update() { const t = U.uTime.value; for (const i of this.at) { const k = (t * (0.5 + (i % 5) * 0.08) + i * 0.137) % 1, a = i * 2.4, r = 0.5 + 2.2 * k, x = 59.2 + Math.cos(a) * r * 1.2, z = WALL + 3.7 + Math.abs(Math.sin(a)) * r, s = (0.24 + 0.05 * (i % 6)) * Math.sin(k * Math.PI) ** 0.6; M.makeScale(s * 1.3, s * 0.8, s).setPosition(x, seaTop(x, z) + 0.5 * k * (1 - k) + 0.02, z); this.foam.setMatrixAt(i, M); } this.foam.instanceMatrix.needsUpdate = true; }
}
/** Swallows: they glide in wide rounds through the slits, and beat their wings when they climb. */
export class Swallows {
  mesh: THREE.InstancedMesh; private n = 22; private at: { x: number; y: number; z: number; rx: number; rz: number; v: number; a: number }[];
  constructor() {
    const v: number[] = [], w: number[] = [], tri = (a: number[], b: number[], c: number[], f: number[]) => { v.push(...a, ...b, ...c); w.push(...f); }; for (const s of [-1, 1]) { tri([0.18, 0, 0], [-0.1, 0, 0], [0.02, 0, s * 0.42], [0, 0, 0.6]); tri([-0.1, 0, 0], [-0.34, 0, s * 0.95], [0.02, 0, s * 0.42], [0, 1, 0.6]); tri([-0.1, 0.01, 0], [-0.62, 0.01, s * 0.2], [-0.3, 0.01, 0], [0, 0, 0]); } tri([0.34, 0, 0], [0.1, 0.05, 0.07], [0.1, 0.05, -0.07], [0, 0, 0]); tri([0.1, 0.05, 0.07], [-0.34, 0.02, 0], [0.1, 0.05, -0.07], [0, 0, 0]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 1)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: 0xfff6e0, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffd8a0, emissiveIntensity: 0.3 }); m.onBeforeCompile = sh => { sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aW; uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float p = float(gl_InstanceID) * 2.1, beat = smoothstep(-0.2, 0.7, sin(uTime * 0.9 + p)); transformed.y += aW * (0.14 + 0.42 * beat * sin(uTime * 13.0 + p)); }'); }; m.customProgramCacheKey = () => 'gorge-swallow';
    this.mesh = new THREE.InstancedMesh(g, m, this.n); this.mesh.frustumCulled = false; const r = rng(9); this.at = Array.from({ length: this.n }, (_, i) => { const s = SLITS[i % 3]; return { x: s.x + (r() - 0.5) * 14, y: 8 + r() * 24, z: -8.6 - r() * 5, rx: 5 + r() * 9, rz: 1.4 + r() * 2, v: (0.28 + r() * 0.2) * (r() < 0.5 ? -1 : 1), a: r() * 6.28 }; });
  }
  update(t: number) { this.at.forEach((b, i) => { const a = b.a + t * b.v, dx = -Math.sin(a) * b.rx * b.v, dz = Math.cos(a) * b.rz * b.v, x = b.x + Math.cos(a) * b.rx, z = b.z + Math.sin(a) * b.rz, y = Math.max(b.y + 1.6 * Math.sin(t * 0.33 + b.a * 3), seaTop(x, z) + 1.4); M.compose(A.set(x, y, z), Q.setFromEuler(E.set(-0.5 * Math.sign(b.v) * Math.sin(a), Math.atan2(-dz, dx), 0.1 * Math.cos(t * 0.33 + b.a * 3), 'YXZ')), B.setScalar(0.62)); this.mesh.setMatrixAt(i, M); }); this.mesh.instanceMatrix.needsUpdate = true; }
}
/** Smoke from chimneys: seven of them, five puffs each. */
export class Smoke {
  mesh = steam(35, 0xffece0, 0xd88a90, 0.6);
  private from = [[-20.4, 31.4, -4.8], [20, 23.2, -4], [27, 25.2, -4], [35, 23, -4], [32.6, 12.6, -8.6], [124.8, 30.6, -5.4], [102.4, 7, -9.8]]; constructor() { this.mesh.renderOrder = 2; }
  update(t: number) { for (let i = 0; i < 35; i++) { const f = this.from[i % 7], k = (t * 0.13 + i * 0.2 + (i % 7) * 0.31) % 1, s = (0.16 + 0.5 * k) * Math.min(1, k * 8) * (1 - k) ** 0.6; M.makeScale(s, s * 0.9, s).setPosition(f[0] + 0.9 * k * k + 0.12 * Math.sin(k * 9 + i), f[1] + k * 3.4, f[2]); this.mesh.setMatrixAt(i, M); } this.mesh.instanceMatrix.needsUpdate = true; }
}
/** Moss, 4 wide, its top at 0.6: a cushion that glows, with threads below and small lamps on stalks. */
export function moss() {
  const k = new Build(), r = rng(5), X = 2.1, tone = new THREE.Color(), up = (x: number, z: number) => Math.max(0, 1 - Math.abs(x / X) ** 5 - Math.abs((z + 0.35) / 1.75) ** 4) ** 0.35;
  k.skin((u, v) => { const x = -X + u * 2 * X, z = 1.4 - v * 3.5, q = up(x, z); return [x, -0.05 + 0.62 * q + 0.03 * Math.sin(x * 5) * Math.cos(z * 4) * q, z]; }, 18, 11, (x, y, z, o) => { o.set(0x0c8452).lerp(tone.set(0x4ae088), 0.2 + 0.6 * noise(x * 1.6 + 5, z * 1.6) + 0.15 * y); }, GRASS, 0.2);
  k.skin((u, v) => { const a = u * 6.2832, q = 1 - v * 0.75; return [Math.sin(a) * X * 0.97 * q, -0.02 - v * 0.75, -0.35 + Math.cos(a) * 1.7 * q]; }, 24, 4, 0x0a6a58, GRASS, 0.12, true); // its belly
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 3.6, z = 1.1 - r() * 0.7; k.rope(0x38d890, [[x, -0.05, z], [x + 0.08, -0.5 - r() * 0.3, z], [x - 0.05, -0.9 - r() * 0.8, z - 0.05]], t => 0.05 * (1 - t) + 0.008, 3, 3, 0, 0.25); }
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 3.9, z = 1.25 - r() * 3; if (Math.abs(z) < 0.35 && i % 3) continue; const y = -0.05 + 0.62 * up(x, z); k.blade(x, y - 0.03, z, 0.12 + r() * 0.16, 0.035, (r() - 0.5) * 0.12, 0.05, 0x30c880, 0xb8ffcc); }
  for (const [x, z, h] of [[-1.55, -0.9, 0.62], [-1.2, -1.2, 0.42], [1.4, -1.0, 0.7], [1.75, 0.7, 0.3], [-1.8, 0.6, 0.24]]) { const y = -0.05 + 0.6 * up(x, z); k.beam(0xb8ffcc, [x, y, z], [x + 0.05, y + h, z], 0.03, 0.02, 5, 0, 0.3); k.ball(0xd8ffe0, 0.11, x + 0.05, y + h + 0.05, z, 0, 0.9, 0.85, 9); }
  return new THREE.Mesh(k.geometry(), stuff()).geometry;
}
/** The harbour gate: 9.5 high, its foot at the origin. The sea has to stand lower than its red board. */
export function harbourGate(mark: number) {
  const k = new Build(); k.behind = true; for (const s of [-0.42, 0.42]) k.box(0x7a4a3a, 0.2, 9.5, 0.2, s, 0, 1.25, PLANK); for (let y = 0.3; y < 9.4; y += 1.12) { k.box(0x2a6a6a, 1.04, 0.2, 2.3, 0, y, 0.1, PLANK); } for (let i = 0; i < 5; i++) { const z = -5.6 + i * 1.45; k.beam(0x7a4a3a, [0, 0, z], [0, 9.5, z], 0.1, 0.1, 7, PLANK); }
  k.box(0xee4030, 1.3, 0.34, 0.16, 0, mark - 0.17, 1.4, PLANK, 0.25); k.box(0xfff0d0, 1.34, 0.08, 0.1, 0, mark + 0.17, 1.4); for (const s of [-1, 1]) k.cut(0xee4030, [[s * 0.95, mark], [s * 0.62, mark + 0.3], [s * 0.62, mark - 0.3]], 1.46, 0.08, 0, 0.35); return k.mesh(stuff()); }
/** Who waits: each asleep on a suitcase, and one after the other hops aboard. */
export function guests(cols: [number, number][]) { return cols.map(([blanket, cap], i) => { const k = new Build(); sleeper(k, blanket, cap, i % 2 ? -1 : 1); const m = k.mesh(stuff()); return m; }); }
