/** Many small things that move, in one mesh: their corners are moved here, so that they cost the picture one draw. Whoever stands still is not touched. */
import * as THREE from 'three';
import type { Bench } from './def';
import type { BoardKit } from './space';

export class Troupe {
  private at: [number, number][] = []; private now: string[] = []; private p: Float32Array | null = null; private n: Float32Array | null = null; private mesh: THREE.Mesh | null = null; private v = new THREE.Vector3(); private m3 = new THREE.Matrix3();
  constructor(private k: BoardKit) {}
  /** Adds one thing, built in its own small space; gives its number. */
  add(f: (k: BoardKit) => void) { this.k.free(); const from = this.k.tris * 3; f(this.k); this.at.push([from, this.k.tris * 3]); this.now.push(''); return this.at.length - 1; }
  build({ put, solid, group }: Pick<Bench, 'put' | 'solid' | 'group'>, name: string, shadow = true) { const o = (this.mesh = put(this.k, solid, group, name, shadow)); o.frustumCulled = false; this.p = Float32Array.from(o.geometry.attributes.position.array); this.n = Float32Array.from(o.geometry.attributes.normal.array); return o; }
  /** Puts thing `i` where `m` says; null hides it. */
  set(i: number, m: THREE.Matrix4 | null) {
    const key = m ? m.elements.map(e => Math.round(e * 2000)).join() : 'gone'; if (this.now[i] === key || !this.mesh) return; this.now[i] = key; const P = this.mesh.geometry.attributes.position as THREE.BufferAttribute, N = this.mesh.geometry.attributes.normal as THREE.BufferAttribute, [a, b] = this.at[i]; if (m) this.m3.getNormalMatrix(m);
    for (let q = a; q < b; q++) { if (!m) { P.setXYZ(q, 0, -9, 0); continue; } this.v.fromArray(this.p!, q * 3).applyMatrix4(m); P.setXYZ(q, this.v.x, this.v.y, this.v.z); this.v.fromArray(this.n!, q * 3).applyMatrix3(this.m3).normalize(); N.setXYZ(q, this.v.x, this.v.y, this.v.z); }
    P.needsUpdate = N.needsUpdate = true;
  }
}
