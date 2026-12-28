/** A lamplighter's hook: brass, on a long thread that comes from somewhere above. Drawn in the few places that have one hidden (`LevelData.hook`); the rule is in sim-hook.ts. */
import * as THREE from 'three';
import { halo, merge } from './art';
import type { Extras } from './contracts';
import { level } from './level';
import { METAL, glowMat, gp, mesh } from './props-kit';

const BRASS = 0xf0b04a, DARK = 0xb8752c;
/** A ring to hang by, a twisted shank, and a bow with a small flame of glass at its end. Its middle is at the origin, and it is 1.1 high. */
export function hookGeo() {
  const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z), bow = new THREE.CatmullRomCurve3([V(0, 0.3), V(0, 0.02), V(0.02, -0.2), V(0.15, -0.4), V(0.34, -0.36), V(0.42, -0.18), V(0.38, -0.04)]);
  return merge([
    gp(new THREE.TorusGeometry(0.12, 0.035, 8, 22).translate(0, 0.46, 0), BRASS, METAL), gp(new THREE.TubeGeometry(bow, 40, 0.052, 9), BRASS, METAL),
    ...[0.27, 0.2, 0.13, 0.06].map(y => gp(new THREE.TorusGeometry(0.06, 0.02, 6, 14).rotateX(Math.PI / 2 + 0.35).translate(0, y, 0), DARK, METAL)),
    gp(new THREE.SphereGeometry(0.07, 12, 9).translate(0, 0.33, 0), DARK, METAL), gp(new THREE.SphereGeometry(0.085, 14, 10).scale(1, 1.35, 1).translate(0.37, 0.06, 0), 0xffb347, 1.6),
  ]);
}
export function createHook(): Extras {
  const { x, y } = level.hook!, group = new THREE.Group(), swing = new THREE.Group(), mat = glowMat({ life: false }), item = mesh(hookGeo(), mat), shine = halo(0xffb04a, 2.6, 0.5);
  // The thread goes up to whatever is over it, or out of the picture.
  const roof = level.solids.reduce((t, o) => (x > o.x && x < o.x + o.w && o.y > y ? Math.min(t, o.y) : t), y + 11), long = roof - y; group.name = 'hook'; group.position.set(x, roof, -0.05);
  const thread = mesh(gp(new THREE.CylinderGeometry(0.018, 0.018, 1, 5).translate(0, -0.5, 0), 0xe8d8b0, 0.25), mat, false); thread.scale.y = long - 0.56; item.position.y = shine.position.y = -long; swing.add(thread, item, shine); group.add(swing);
  let had = false, gone = 0;
  return {
    group, onEvent() {}, reset() { had = false; gone = 0; },
    update(s, f) {
      const h = s.hook!, dt = Math.min(f.dt, 0.05); if (h.taken && !had && s.t < 0.1) gone = 9; had = h.taken; if (h.taken) gone += dt;
      swing.rotation.z = (h.taken ? 0.14 * Math.exp(-gone) * Math.sin(gone * 9) : 0) + 0.03 * Math.sin(f.time * 1.1); item.rotation.y = Math.sin(f.time * 0.7) * 0.7;
      // Taken: it spins once and is his. The empty thread stays, so that he knows he was here.
      const k = h.taken ? Math.max(0, 1 - gone / 0.45) : 1; item.visible = shine.visible = k > 0; item.scale.setScalar(k * (1 + 0.6 * Math.sin((1 - k) * Math.PI))); if (h.taken) item.rotation.y += (1 - k) * 9; shine.material.opacity = k * (0.42 + 0.12 * Math.sin(f.time * 2.3));
    },
  };
}
