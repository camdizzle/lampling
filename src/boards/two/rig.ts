/** Everything on this board that moves by itself in a scene, as one paper puppet: many joints, but only one mesh, so that all of it together costs one shadow, one colour and one ink line. A part of it that is not there has no size. */
import * as THREE from 'three';
import { Kit, SLOT, V, inkLine, shadeOf, type RGB } from './kit';
import type { Bench } from '../../board/def';

const ONE = new THREE.Matrix4();
/** How a corner is shared between two joints: the first, the second, and how much of the second. */
type Share = (x: number, y: number, z: number) => [number, number, number];

/** A kit that remembers which joint each corner hangs on. */
class Jointed extends Kit {
  /** the joint that all that follows hangs on, or how it is shared */ on: number | Share = 0; private si: number[] = []; private sw: number[] = [];
  override vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: THREE.Color, sway = 0, u = 0, v = 0) { super.vert(x, y, z, nx, ny, nz, c, sway, u, v); const [a, b, w] = typeof this.on === 'number' ? [this.on, this.on, 0] : this.on(x, y, z); this.si.push(a, b, 0, 0); this.sw.push(1 - w, w, 0, 0); }
  override build() { const g = super.build(); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(this.sw), 4)); this.si = []; this.sw = []; return g; }
}
type Todo = (() => void)[];
export type Joint = THREE.Bone & { no: number };

export class Rig {
  kit = new Jointed(); /** when what is drawn from now on is there */ when: 0 | 1 | 2 = 0; private todo: [Todo, Todo, Todo] = [[], [], []]; private joints: Joint[] = []; private undo: THREE.Matrix4[] = []; private root = new THREE.Group();
  constructor() { this.kit.free().loose(); this.kit.slot = SLOT.one; this.kit.day = 0.95; }
  /** A joint at `at` of its parent. What hangs on it is drawn in its own small space; with `rest` in the space it has when it lies as it was drawn. */
  joint(parent: THREE.Object3D | null = null, at = V(0, 0, 0), rest = ONE): Joint { const b = new THREE.Bone() as Joint; b.no = this.joints.length; b.position.copy(at); (parent ?? this.root).add(b); this.joints.push(b); this.undo.push(rest.clone().invert()); return b; }
  /** Draws something that hangs on this joint, and shows so much of its paint by day. `when`: ALWAYS there, only in the EVENING of this world, or then and so fine that it needs neither ink nor shadow of its own. */
  draw(on: Joint | Share, f: (k: Jointed) => void, day = 0.95, when: 0 | 1 | 2 = this.when) { this.todo[when].push(() => { this.kit.on = typeof on === 'function' ? on : on.no; this.kit.day = day; this.kit.glow = this.kit.phase = 0; this.kit.glowSlot = this.kit.slot = SLOT.one; f(this.kit); }); return this; }
  /** Once all is drawn. */
  build({ group, solid }: Bench) {
    const ends = this.todo.map(q => { q.forEach(f => f()); return this.kit.tris * 3; }), g = this.kit.build(), sk = new THREE.Skeleton(this.joints, this.undo), sheet = () => { const s = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) s.setAttribute(n, a); return s; };
    const make = (m: THREE.Material) => { const s = sheet(), o = new THREE.SkinnedMesh(s, m); o.frustumCulled = false; o.bind(sk, ONE); o.boundingSphere = new THREE.Sphere(V(0, 0, 0), 60); this.root.add(o); return o; };
    // the ink line throws the shadow: it leaves out the feathers, whose shadow would be the same
    const o = make(solid), edge = inkLine(), ink = make(edge); o.name = 'puppet'; o.receiveShadow = true; edge.shadowSide = THREE.BackSide; ink.castShadow = true; ink.customDepthMaterial = shadeOf(); group.add(this.root);
    this.evening = on => { o.geometry.setDrawRange(0, ends[on ? 2 : 0]); ink.geometry.setDrawRange(0, ends[on ? 1 : 0]); }; this.evening(false); return o;
  }
  /** What is only there in the evening costs nothing before. */
  evening: (on: boolean) => void = () => {};
}
export const ALWAYS = 0, EVENING_ONLY = 1, FEATHERS = 2;
/** No size at all. */
export const gone = (o: THREE.Object3D, k: number) => { o.scale.setScalar(Math.max(k, 1e-4)); };
export type { Jointed, RGB };
