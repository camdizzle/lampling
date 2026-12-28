/** World 2 is baked in large pieces that all sit at the origin, so the renderer cannot draw near things first and paints much that is then covered. */
import * as THREE from 'three';

const BINS = 2048, P = new THREE.Vector3();
/** Puts the triangles of every solid mesh in order, nearest the camera first (it always looks down the z axis). Once, when a level is built. */
export function nearFirst(roots: THREE.Object3D[]) {
  const done = new Set<THREE.BufferGeometry>();
  for (const r of roots) { r.updateMatrixWorld(true); r.traverse(o => {
    const m = o as THREE.Mesh, g = m.geometry, mat = m.material as THREE.Material;
    if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh || (m as unknown as THREE.SkinnedMesh).isSkinnedMesh || Array.isArray(mat) || mat.transparent || m.renderOrder || g.groups.length || g.drawRange.count !== Infinity || done.has(g)) return;
    done.add(g); const pos = g.attributes.position, old = g.index, n = Math.floor((old ? old.count : pos.count) / 3); if (n < 200) return;
    // The depth of each corner, then of each triangle; whole bins are enough.
    const e = m.matrixWorld.elements, deep = new Float32Array(pos.count); let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < pos.count; i++) { P.fromBufferAttribute(pos, i); const z = e[2] * P.x + e[6] * P.y + e[10] * P.z; deep[i] = z; if (z < lo) lo = z; if (z > hi) hi = z; }
    if (!(hi - lo > 0.01)) return;
    const at = (i: number) => (old ? old.getX(i) : i), k = (BINS - 1) / (hi - lo), bin = new Uint16Array(n), start = new Uint32Array(BINS + 1);
    for (let t = 0; t < n; t++) { const z = (deep[at(t * 3)] + deep[at(t * 3 + 1)] + deep[at(t * 3 + 2)]) / 3; bin[t] = BINS - 1 - Math.floor((z - lo) * k); start[bin[t] + 1]++; }
    for (let b = 0; b < BINS; b++) start[b + 1] += start[b];
    const out = pos.count > 65535 ? new Uint32Array(n * 3) : new Uint16Array(n * 3);
    for (let t = 0; t < n; t++) { const q = start[bin[t]]++ * 3; for (let c = 0; c < 3; c++) out[q + c] = at(t * 3 + c); }
    g.setIndex(new THREE.BufferAttribute(out, 1));
  }); }
}
