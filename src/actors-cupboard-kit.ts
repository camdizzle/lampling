/** What the drawings of World 3's small folk have in common: one skinned mesh for each creature (so one draw call), faces of one colour each, a handful of flying drops, and rings on the water. */
import * as THREE from 'three';
import { merge } from './art';
import { gp } from './props-kit';

export type V3 = [x: number, y: number, z: number];
/** A joint: its parent (-1: none) and where it sits at rest, in model space. */
export type Joint = [parent: number, x: number, y: number, z: number];
/** Which joint moves a vertex: one, or two and the share of the second. */
export type Hold = number | ((x: number, y: number, z: number) => [number, number, number]);
export type Piece = [g: THREE.BufferGeometry, hold: Hold, /** too small to show in its shadow */ fine?: boolean];
/** What the shadow needs comes first, so that it can stop there. */
export function sew(pieces: Piece[]) {
  const all = merge([...pieces.filter(p => !p[2]), ...pieces.filter(p => p[2])].map(([g, hold]) => {
    const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const [a, b, k] = typeof hold === 'number' ? [hold, 0, 0] : hold(p.getX(i), p.getY(i), p.getZ(i)); si[i * 4] = a; si[i * 4 + 1] = b; sw[i * 4] = 1 - k; sw[i * 4 + 1] = k; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
  }));
  all.userData.cast = pieces.reduce((n, p) => n + (p[2] ? 0 : p[0].attributes.position.count), 0); return all;
}
export interface Rig { m: THREE.SkinnedMesh; b: THREE.Bone[] }
export function rig(g: THREE.BufferGeometry, mat: THREE.Material, joints: Joint[], reach: number, shadow = true): Rig {
  const m = new THREE.SkinnedMesh(g, mat), b = joints.map(() => new THREE.Bone());
  joints.forEach(([p, x, y, z], i) => { const o = p < 0 ? [0, 0, 0, 0] : joints[p]; b[i].position.set(x - (p < 0 ? 0 : o[1]), y - (p < 0 ? 0 : o[2]), z - (p < 0 ? 0 : o[3])); (p < 0 ? m : b[p]).add(b[i]); });
  m.updateMatrixWorld(true); const sk = new THREE.Skeleton(b); m.bind(sk); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.4, 0), reach); m.castShadow = shadow; m.receiveShadow = false; m.onBeforeShadow = () => g.setDrawRange(0, g.userData.cast); m.onAfterShadow = () => g.setDrawRange(0, Infinity);
  g.addEventListener('dispose', () => sk.dispose()); return { m, b };
}
const C = new THREE.Color();
/** Paints each triangle in one colour, chosen where its middle is, so that stripes have clean edges. `k` counts the triangles. */
export function faces(g: THREE.BufferGeometry, c: (x: number, y: number, z: number, k: number, out: THREE.Color) => void, glow: number | ((x: number, y: number, z: number, k: number) => number) = 0) {
  const n = gp(g, 0xffffff), p = n.attributes.position, col = n.attributes.color as THREE.BufferAttribute, gl = n.attributes.glow as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i += 3) { const m = [0, 1, 2].map(a => (p.getComponent(i, a) + p.getComponent(i + 1, a) + p.getComponent(i + 2, a)) / 3) as V3; c(...m, i / 3, C); const v = typeof glow === 'number' ? glow : glow(...m, i / 3); for (let j = i; j < i + 3; j++) { col.setXYZ(j, C.r, C.g, C.b); gl.setX(j, v); } } return n;
}
/** A sheet of `nu` by `nv` faces laid through space. */
export function sheet(at: (u: number, v: number) => V3, nu: number, nv: number) {
  const pos: number[] = [], ix: number[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...at(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/** A small round light, brighter than what is round it. */
export const light = (x: number, y: number, z: number, r: number, c: THREE.ColorRepresentation = 0xffe2a0, glow = 2.6, sy = 1): THREE.BufferGeometry => gp(new THREE.SphereGeometry(r, 10, 8).scale(1, sy, 0.7).translate(x, y, z), c, glow);

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
/** Drops of water and light, feathers, sparks: whatever flies off somebody. One draw call for all of them, none while there are none. */
export class Drops {
  readonly mesh: THREE.InstancedMesh; private p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; life: number; r: number; g: number; drag: number }[] = [];
  constructor(private max = 90) { this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: true }), max); this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.setColorAt(0, C.set(0xffffff)); this.mesh.visible = false; }
  /** `g`: what pulls it down (below 0: it rises), `drag`: how soon it hangs still in the air. */
  add(x: number, y: number, z: number, vx: number, vy: number, r: number, c: THREE.ColorRepresentation, bright = 1, life = 0.7, g = 14, drag = 0.6) {
    const i = this.p.length < this.max ? this.p.push(null!) - 1 : 0; this.p[i] = { x, y, z, vx, vy, vz: (Math.random() - 0.3) * 1.2, t: 0, life, r, g, drag }; this.mesh.setColorAt(i, C.set(c).multiplyScalar(bright)); this.mesh.instanceColor!.needsUpdate = true;
  }
  update(dt: number) {
    let n = 0; for (let i = 0; i < this.p.length; i++) {
      const q = this.p[i]; q.t += dt; if (q.t > q.life) continue; const f = Math.exp(-q.drag * dt); q.vx *= f; q.vy = (q.vy - q.g * dt) * f; q.vz *= f; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (n !== i) { this.p[n] = q; this.mesh.getColorAt(i, C); this.mesh.setColorAt(n, C); } const k = q.t / q.life, r = q.r * Math.min(1, k * 12) * (1 - k * k); this.mesh.setMatrixAt(n++, M.compose(P.set(q.x, q.y, q.z), Q.identity(), S.setScalar(r)));
    }
    this.p.length = n; this.mesh.count = n; this.mesh.visible = n > 0; if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor!.needsUpdate = true; }
  }
  clear() { this.p.length = 0; this.mesh.count = 0; this.mesh.visible = false; }
}
/** Rings of light that spread on the water. */
export class Rings {
  readonly mesh: THREE.InstancedMesh; private p: { x: number; y: number; t: number; life: number; r: number; c: number; b: number }[] = [];
  constructor(private max = 24) {
    const ring = new THREE.RingGeometry(0.8, 1, 40, 1).rotateX(-Math.PI / 2); this.mesh = new THREE.InstancedMesh(ring, new THREE.MeshBasicMaterial({ fog: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), max); this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.visible = false; this.mesh.renderOrder = 6; this.mesh.setColorAt(0, C.set(0xffffff));
  }
  add(x: number, y: number, r: number, life: number, c: number, b = 1, late = 0) { if (this.p.length >= this.max) this.p.shift(); this.p.push({ x, y, t: -late, life, r, c, b }); }
  update(dt: number) {
    for (const q of this.p) q.t += dt; this.p = this.p.filter(q => q.t < q.life); let n = 0;
    for (const q of this.p) { if (q.t < 0) continue; const k = q.t / q.life, r = q.r * (0.15 + 0.85 * Math.sqrt(k)); this.mesh.setMatrixAt(n, M.compose(P.set(q.x, q.y + 0.04, 0.35), Q.identity(), S.set(r, 1, r * 1.35))); this.mesh.setColorAt(n++, C.set(q.c).multiplyScalar(q.b * (1 - k) * (1 - k))); }
    this.mesh.count = n; this.mesh.visible = n > 0; if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor!.needsUpdate = true; }
  }
  clear() { this.p.length = 0; this.mesh.count = 0; this.mesh.visible = false; }
}
