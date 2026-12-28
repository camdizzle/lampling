/** A lamplighter's hook, of brass. It lies in his chests (worlds/house-chest.ts), it is the knocker on his doors (secret.ts), and it hangs on his line (worlds/house-row.ts). */
import * as THREE from 'three';
import { merge } from './art';
import { METAL, gp } from './props-kit';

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
