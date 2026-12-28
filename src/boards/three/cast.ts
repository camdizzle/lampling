/** Everything on World 3's board that moves by itself, but for Nana Fathom: the ferry, the bed, the coats, the great cup, Mr. Wend at two doors, small cups and beds on their way home. Many joints, but only one mesh, so that all of it together costs one colour and one shadow. A joint that is not there has no size. */
import * as THREE from 'three';
import type { Bench } from '../../board/def';
import { Kit, SLOT, V } from './kit';

/** How a corner is shared between two joints: the first, the second, and how much of the second. */
export type Share = (x: number, y: number, z: number) => [number, number, number];
export type Joint = THREE.Bone & { no: number };
/** A kit that remembers which joint each corner hangs on. */
class Jointed extends Kit {
  on: number | Share = 0; private si: number[] = []; private sw: number[] = [];
  override vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: THREE.Color, sway = 0, u = 0, v = 0) { super.vert(x, y, z, nx, ny, nz, c, sway, u, v); const [a, b, w] = typeof this.on === 'number' ? [this.on, this.on, 0] : this.on(x, y, z); this.si.push(a, b, 0, 0); this.sw.push(1 - w, w, 0, 0); }
  override build() { const g = super.build(); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(this.sw), 4)); this.si = []; this.sw = []; return g; }
}
export class Cast {
  private kit = new Jointed(); private todo: [(() => void)[], (() => void)[]] = [[], []]; private joints: Joint[] = []; private root = new THREE.Group();
  /** A joint at `at` of its parent. What hangs on it is drawn in its own small space. */
  joint(parent: THREE.Object3D | null = null, at = V(0, 0, 0)): Joint { const b = new THREE.Bone() as Joint; b.no = this.joints.length; b.position.copy(at); (parent ?? this.root).add(b); this.joints.push(b); return b; }
  /** Draws what hangs on this joint. `brief`: it is only there while something plays (`busy`). */
  draw(on: Joint | Share, f: (k: Kit) => void, brief = false) { this.todo[brief ? 1 : 0].push(() => { const { kit } = this; kit.free(); kit.on = typeof on === 'function' ? on : on.no; kit.glowSlot = kit.slot = SLOT.one; f(kit); }); return this; }
  build({ group, solid }: Bench) {
    const ends = this.todo.map(q => { q.forEach(f => f()); return this.kit.tris * 3; }), o = new THREE.SkinnedMesh(this.kit.build(), solid); o.name = 'cast'; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.bind(new THREE.Skeleton(this.joints, this.joints.map(() => new THREE.Matrix4())), new THREE.Matrix4()); o.boundingSphere = new THREE.Sphere(V(0, 0, 0), 60); this.root.add(o); group.add(this.root);
    this.busy = on => { o.geometry.setDrawRange(0, ends[on ? 1 : 0]); }; this.busy(false);
  }
  /** Something plays: now the brief ones are drawn too. */
  busy: (on: boolean) => void = () => {};
}
/** How big a joint is; next to nothing if `k` is 0. */
export const size = (o: THREE.Object3D, k: number) => { o.scale.setScalar(Math.max(k, 1e-4)); };
