/** What drifts, swims and grows in the orchard: petals in the water, few at first, then more with every tree whose pears have all rung; blossom on those trees; streams that carry him down; and shoals of pips, which come and look at him and dart away. */
import * as THREE from 'three';
import type { Frame } from '../contracts';
import { U, rng } from '../art';
import { level } from '../level';
import { H, SIX } from '../levels/pears';
import type { State } from '../sim';
import { C } from './pears-look';

const TREES = 7, damp = THREE.MathUtils.damp;
/** Where each tree of the rule stands: from, to. */
export const STANDS: [number, number][] = [[13, 30.2], [42, 62], [67.8, 98.6], [101, 115.2], [116.6, 125], [129, 148.2], [161, 184]];
const fogged = (uniforms: Record<string, THREE.IUniform>, vertexShader: string, fragmentShader: string, more: THREE.ShaderMaterialParameters = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, uniforms: { ...THREE.UniformsLib.fog, uTime: U.uTime, ...uniforms }, vertexShader, fragmentShader, ...more });

/** Petals, wrapped round the camera so that there are always as many as he has earned. */
function petals(n: number) {
  const r = rng(4), g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -0.5, 0, 0.42, 0, 0.12, 0, 0.12, 0, 0, -0.5, 0, 0, 0.12, 0, -0.42, 0, 0.12, 0, 0.12, 0, 0.42, 0, 0.12, 0.2, 0.44, 0.02, 0, 0.12, 0, -0.2, 0.44, 0.02, -0.42, 0, 0.12], 3)); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const u = { uMany: { value: 0.1 }, uHerd: { value: new THREE.Vector4() }, uP: { value: new THREE.Color(C.petal) } }, m = new THREE.Mesh(g, fogged(u, `attribute vec4 aS; uniform float uTime, uMany; uniform vec4 uHerd; varying float vL; varying vec4 vS;\n#include <fog_pars_vertex>\nvoid main(){ vS = aS; float t = uTime, on = smoothstep(aS.w, aS.w + 0.03, uMany); vec3 box = vec3(38.0, 21.0, 11.0);
      vec3 c = vec3(cameraPosition.x, cameraPosition.y, -4.2); vec3 q = vec3(aS.x * box.x + t * (0.12 + 0.2 * aS.z) + sin(t * 0.5 + aS.y * 20.0) * 0.8, aS.y * box.y - t * (0.32 + 0.3 * aS.w), aS.z * box.z); q = mod(q - c + box * 0.5, box) + c - box * 0.5;
      vec2 d = q.xy - uHerd.xy; float near = exp(-dot(d, d) * 0.35) * step(abs(q.z), 1.6); q.xy += d * near * 0.9; on *= 1.0 - smoothstep(${(H.sea - 0.3).toFixed(1)}, ${(H.sea + 0.02).toFixed(1)}, q.y);
      float e = t * (0.6 + aS.x) + aS.w * 20.0; vec3 p = position * (0.17 + 0.13 * aS.y) * on; p.z += p.x * p.x * 2.0; float s1 = sin(e), c1 = cos(e), s2 = sin(e * 0.7 + 1.0), c2 = cos(e * 0.7 + 1.0); p = vec3(p.x * c1 - p.y * s1, p.x * s1 + p.y * c1, p.z); p = vec3(p.x, p.y * c2 - p.z * s2, p.y * s2 + p.z * c2); vL = 0.75 + 0.35 * c2;
      vec4 mvPosition = viewMatrix * vec4(q + p, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`, `varying float vL; varying vec4 vS; uniform vec3 uP;\n#include <fog_pars_fragment>\nvoid main(){ gl_FragColor = vec4(mix(uP, vec3(1.0, 0.55, 0.66), vS.x * 0.7) * vL, 1.0);\n#include <fog_fragment>\n}`, { transparent: false, depthWrite: true })); m.frustumCulled = false; return { mesh: m, u };
}
/** Blossom on the wood of each tree. It opens outwards from the pear that rang last. */
function blossom() {
  const r = rng(12), at: number[] = [], rest: number[] = [], add = (x: number, y: number, z: number, tree: number) => { at.push(x, y, z, 0.2 + r() * 0.2); rest.push(tree, r() * 6.28, r(), r()); };
  STANDS.forEach(([a, b], tree) => { if (tree === 4) return; for (const o of level.solids) { if (o.kind !== 'ground' || o.x + o.w < a + 0.1 || o.x > b - 0.1 || o.y < -20 || o.h > 30 && tree !== 0) continue; const low = Math.max(o.y, H.bed), top = Math.min(o.y + o.h, H.crown), clumps = Math.min(9, Math.round((o.w + Math.min(12, top - low)) * 0.55) + 1); for (let i = 0; i < clumps; i++) { const side = r() < 0.5 && o.h > 2, x = side ? (r() < 0.5 ? o.x + 0.15 : o.x + o.w - 0.15) : o.x + r() * o.w, y = side ? low + r() * (top - low) : r() < 0.7 ? top - 0.15 : low + 0.15; if (x < a || x > b) continue; for (let j = 0; j < 5; j++) add(x + (r() - 0.5) * 1.1, y + (r() - 0.5) * 0.7, 1.05 + r() * 0.35, tree); } } });
  for (const [x, y] of SIX) for (let j = 0; j < 14; j++) add(x + (r() - 0.5) * 3.4, y + 2.4 + r() * 1.3, -0.9 - r() * 1.8, 4);
  const n = at.length / 4, g = new THREE.InstancedBufferGeometry(), P: number[] = [], N: number[] = [], K: number[] = []; for (let i = 0; i < 5; i++) { const q = (i / 5) * 6.283, L = [q - 0.5, q + 0.5].map(e => [Math.cos(e) * 0.72, Math.sin(e) * 0.72, 0.16]), T = [Math.cos(q) * 1.06, Math.sin(q) * 1.06, 0.3]; for (const t of [[[0, 0, 0], L[0], L[1]], [L[0], T, L[1]]]) for (const v of t) { P.push(v[0], v[1], v[2]); N.push(v[0] * 0.5, v[1] * 0.5, 0.8); K.push(Math.hypot(v[0], v[1])); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(rest), 4)); g.instanceCount = n;
  const u = { uTree: { value: Array.from({ length: TREES }, () => new THREE.Vector4(0, 0, -1, 0)) }, uP: { value: new THREE.Color(C.petal) } }, m = new THREE.Mesh(g, fogged(u, `attribute float aK; attribute vec4 aP, aR; uniform float uTime; uniform vec4 uTree[${TREES}]; varying float vK, vL;\n#include <fog_pars_vertex>\nvoid main(){ vec4 q = uTree[int(aR.x + 0.5)]; float t = q.z < 0.0 ? 0.0 : clamp((q.z - distance(aP.xy, q.xy) / 7.0 - aR.z * 0.5) * 1.6, 0.0, 1.0), s = t * (1.0 + 0.35 * sin(t * 3.14159)); vK = aK; float a = aR.y + 0.12 * sin(uTime * 0.9 + aR.z * 9.0); vec3 p = position * aP.w * s; p.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xy; p.y += p.z * 0.5 * (aR.w - 0.5); vL = 0.82 + 0.3 * normal.y + 0.15 * aR.w;
      vec4 mvPosition = viewMatrix * vec4(aP.xyz + p, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`, `varying float vK, vL; uniform vec3 uP;\n#include <fog_pars_fragment>\nvoid main(){ vec3 c = mix(vec3(1.0, 0.36, 0.48), uP * 1.04, smoothstep(0.12, 0.75, vK)); c = mix(vec3(1.5, 1.0, 0.35), c, smoothstep(0.10, 0.24, vK)); gl_FragColor = vec4(c * vL, 1.0);\n#include <fog_fragment>\n}`, { transparent: false, depthWrite: true })); m.frustumCulled = false; m.visible = false; return { mesh: m, u };
}
/** The streams that go down: long threads of light that run with the water. */
function streams() {
  const all = level.winds.filter(w => w.sea), per = 56, r = rng(30), n = all.length * per, g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(1, 1, 1, 6), a = new Float32Array(n * 4), b = new Float32Array(n * 4); g.index = P.index; g.setAttribute('position', P.attributes.position);
  all.forEach((w, j) => { for (let i = 0; i < per; i++) { a.set([w.x + 0.4 + r() * (w.w - 0.8), w.y + w.h, w.h, w.vy ?? -5], (j * per + i) * 4); b.set([r(), r(), r(), 0.45 - r() * 1.7], (j * per + i) * 4); } }); g.setAttribute('aA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, fogged({ uC: { value: new THREE.Color(0xffc8b0) } }, `attribute vec4 aA, aB; uniform float uTime; varying vec2 vQ; varying float vA;\n#include <fog_pars_vertex>\nvoid main(){ vQ = vec2(position.x * 2.0, position.y + 0.5); float L = 1.3 + 2.2 * aB.y, sp = aA.w * (0.75 + 0.5 * aB.z), y = mod(aB.x * aA.z + uTime * sp, aA.z); float yy = aA.y - aA.z + y + position.y * L; vA = smoothstep(0.0, 0.16, y / aA.z) * smoothstep(1.0, 0.86, y / aA.z); float x = aA.x + 0.28 * sin(yy * 0.7 + aB.z * 9.0 + uTime * 0.3) + position.x * (0.035 + 0.06 * aB.z); vec4 mvPosition = viewMatrix * vec4(x, yy, aB.w, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`, `varying vec2 vQ; varying float vA; uniform vec3 uC;\n#include <fog_pars_fragment>\nvoid main(){ float a = (1.0 - vQ.x * vQ.x) * smoothstep(0.0, 0.12, vQ.y) * pow(1.0 - vQ.y, 1.2); gl_FragColor = vec4(uC * a * vA * 0.62, 1.0);\n#include <fog_fragment>\n}`, { blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 5; return m;
}
/** Shoals of pips: dark, plump, a spark at the tail. Where they like to be: middle, how far they wander. */
const HOMES: [x: number, y: number, rx: number, ry: number, n: number][] = [[24, 6, 2.6, 2.6, 16], [36, -1.6, 2.6, 1.6, 12], [49, 0.4, 3.4, 1.4, 12], [73.6, 7.6, 2, 2, 14], [92.4, 8, 2.4, 1.6, 12], [121, 1.4, 3, 3.6, 22], [136, -3.4, 3.6, 1.4, 10], [154.6, 0.6, 1.6, 3, 14], [168, -4, 3.4, 1, 10], [170, 11, 3, 0.7, 10]];
class Pips {
  mesh: THREE.InstancedMesh; private all: { h: number; x: number; y: number; vx: number; vy: number; z: number; a: number; b: number }[] = []; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(); private P = new THREE.Vector3(); private S = new THREE.Vector3();
  constructor() {
    const r = rng(50); HOMES.forEach(([x, y, rx, ry, n], h) => { for (let i = 0; i < n; i++) this.all.push({ h, x: x + (r() - 0.5) * rx, y: y + (r() - 0.5) * ry, vx: 0, vy: 0, z: 0.7 - r() * 2.2, a: r() * 6.28, b: 0.7 + r() * 0.6 }); });
    const g = new THREE.LatheGeometry([[0, -0.2], [0.075, -0.14], [0.1, -0.03], [0.07, 0.1], [0.022, 0.2], [0.03, 0.235], [0, 0.27]].map(p => new THREE.Vector2(p[0], p[1])), 7), p = g.attributes.position, c = new Float32Array(p.count * 3), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i); q.set(y > 0.19 ? 0xffe8a0 : y < -0.1 ? 0x7a2a4a : 0x2a0818).multiplyScalar(y > 0.19 ? 2.2 : 1); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.rotateZ(-Math.PI / 2 + Math.PI); this.mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }), this.all.length); this.mesh.frustumCulled = false;
  }
  update(f: Frame, camX: number) {
    const dt = Math.min(f.dt, 1 / 30), t = f.time, hy = f.hy + 0.5; let n = 0; for (const p of this.all) {
      const [cx, cy, rx, ry] = HOMES[p.h]; if (Math.abs(cx - camX) > 24) continue; const w = t * 0.32 * p.b + p.a, near = Math.hypot(f.hx - cx, hy - cy) < 7, gx = near ? f.hx + Math.cos(w * 1.8) * 2.4 : cx + Math.sin(w) * rx, gy = near ? hy + Math.sin(w * 1.8) * 1.9 : cy + Math.sin(w * 1.7 + p.h) * ry; let ax = (gx - p.x) * 1.5 - p.vx * 1.5, ay = (gy - p.y) * 1.5 - p.vy * 1.5;
      const dx = p.x - f.hx, dy = p.y - hy, d = Math.hypot(dx, dy); if (d < 1.75) { const k = ((1.75 - d) * 60) / (d + 0.2); ax += dx * k; ay += dy * k; } p.vx += ax * dt; p.vy += ay * dt; p.x += p.vx * dt; p.y = Math.min(H.sea - 0.3, p.y + p.vy * dt); const v = Math.hypot(p.vx, p.vy);
      this.E.set(0, 0, Math.atan2(p.vy, p.vx) + 0.35 * Math.sin(t * (7 + v * 4) + p.a * 5) * Math.min(1, 0.3 + v * 0.3)); this.M.compose(this.P.set(p.x, p.y, p.z), this.Q.setFromEuler(this.E), this.S.set(p.b, p.b, p.b)); this.mesh.setMatrixAt(n++, this.M);
    } this.mesh.count = n; this.mesh.visible = n > 0; this.mesh.instanceMatrix.needsUpdate = true;
  }
}

export class Drift {
  group = new THREE.Group(); private p = petals(260); private b = blossom(); private pips = new Pips(); private flow = streams(); private many = 0.1;
  constructor() { this.group.add(this.p.mesh, this.b.mesh, this.pips.mesh, this.flow); }
  reset() { this.b.u.uTree.value.forEach(q => (q.z = -1)); this.b.mesh.visible = false; this.many = 0.1; }
  /** This tree has rung through and through. */
  open(tree: number, x: number, y: number) { const q = this.b.u.uTree.value[tree]; if (q) q.set(x, y, 0, 1); }
  update(s: State, f: Frame, camX: number) {
    let open = 0; this.b.u.uTree.value.forEach(q => { if (q.z >= 0) { q.z += f.dt; open++; } }); this.b.mesh.visible = open > 0; this.many = damp(this.many, s.won ? 1 : 0.1 + open * 0.13, 0.7, f.dt); this.p.u.uMany.value = this.many; this.p.u.uHerd.value.set(f.hx, f.hy + 0.5, 0, 0);
    this.flow.visible = level.winds.some(w => Math.abs(w.x - camX) < 26); this.pips.update(f, camX);
  }
}
