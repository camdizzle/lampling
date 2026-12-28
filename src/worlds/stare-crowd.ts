/** The crowd: some thousands of sunflowers, all with one thought. Near ones are modelled, those further off are simpler, and the far fields are cards. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { level } from '../level';
import { Bud, VALLEY, fieldAt, fieldDepth, fieldMat, lerp, pathAt, smooth } from './stare-kit';

interface Plant { x: number; y: number; z: number; h: number; r: number; seed: number }
/** One of each size of drawing. */
const near = () => new Bud().petals(14, 0.36, 1.0, 0.150, 3, 0, -0.012, 2).petals(12, 0.43, 0.88, 0.140, 2, 0.5, -0.002, 1).disc(0.47, 15, 3, 0.10).cup(7, 0.52, 0.17).stalk(6, 4).leaf(0.34, 0.1, 3).leaf(0.52, 0.55, 3, 0.9).leaf(0.70, 0.95, 2, 0.7);
const middle = () => new Bud().petals(13, 0.40, 1.0, 0.20, 1, 0, -0.03, 1).disc(0.47, 9, 1, 0.09).cup(5, 0.54, 0.16).stalk(3, 3).leaf(0.40, 0.2, 1).leaf(0.64, 0.7, 1, 0.8);
const far = () => { const b = new Bud().card(); return b.stalk(2, 2); };
/** Leaves of those that have not flowered yet: the ground is full of them. */
const green = () => { const b = new Bud(); for (let i = 0; i < 4; i++) b.leaf(0.12 + 0.19 * i, (i * 0.382) % 1, 3, 1.05 - 0.11 * i); return b; };
const SIZE = 18;
function plant(list: Plant[], bud: Bud, mat: THREE.Material, into: THREE.Object3D, size: number, depth?: THREE.Material) {
  const base = bud.geometry(), bins = new Map<number, Plant[]>(); for (const p of list) { const k = Math.floor(p.x / size), b = bins.get(k); if (b) b.push(p); else bins.set(k, [p]); }
  for (const b of bins.values()) { b.sort((p, q) => q.z - p.z); const g = new THREE.InstancedBufferGeometry(), root = new Float32Array(b.length * 4), body = new Float32Array(b.length * 4), box = new THREE.Box3(), q = new THREE.Vector3();
    b.forEach((p, i) => { root.set([p.x, p.y, p.z, p.h], i * 4); body.set([p.r, p.seed, 0, 0], i * 4); box.expandByPoint(q.set(p.x - 2 * p.r, p.y, p.z - p.r)); box.expandByPoint(q.set(p.x + 2 * p.r, p.y + p.h + 1.5 * p.r, p.z + p.r)); });
    for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); g.setAttribute('aRoot', new THREE.InstancedBufferAttribute(root, 4)); g.setAttribute('aBody', new THREE.InstancedBufferAttribute(body, 4)); g.instanceCount = b.length; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, mat); m.castShadow = !!depth; if (depth) m.customDepthMaterial = depth; m.receiveShadow = true; m.matrixAutoUpdate = false; into.add(m); }
}
/** Tall ones that stand near the flowers and look down over the rim of the night: x, z, height over the path, radius. */
const GIANTS: [number, number, number, number][] = [[1.6, -7.5, 5.4, 1.7], [15.2, -9, 7.6, 2.3], [6.4, -13, 8.6, 2.1], [35, -8.5, 6.0, 1.9], [47, -12, 7.6, 2.2], [92, -8.5, 6.2, 1.9], [106.5, -13, 7.6, 2.2], [157, -10, 6.6, 2.0], [192, -14, 8.2, 2.4], [205, -9, 6.6, 1.9], [211, -13, 8.4, 2.3]];
/** Where the great one lies, and where it looks out when it has got up: no others there. */
const HOLE = [166, 200];
export function crowd(into: THREE.Object3D) {
  const r = rng(77), a: Plant[] = [], b: Plant[] = [], c: Plant[] = [], end = level.solids.reduce((m, o) => Math.max(m, o.x + o.w), 0);
  const put = (list: Plant[], x: number, z: number, h: number, R: number) => { const y = fieldAt(x, z); if (y < VALLEY - 6) return; const top = y + h; if (list === a && a.some(o => Math.abs(o.x - x) < (o.r + R) * 0.86 && Math.abs(o.z - z) < 1.1 && Math.abs(o.y + o.h - top) < (o.r + R) * 0.55)) return; list.push({ x, y: y - 0.1, z, h, r: R, seed: r() }); };
  // Behind the path: a clear strip first, then low ones, then higher ones; in drifts, never in rows.
  for (let x = -26; x < end + 26; x += 0.62) for (let z = -3.7; z > -8.5; z -= 1.05) { const px = x + (r() - 0.5) * 0.9, pz = z + (r() - 0.5) * 0.9, thick = noise(px * 0.19, pz * 0.24, 5); if (r() > 0.20 + 0.75 * smooth(thick, 0.35, 0.65)) continue; if (steep(px, pz) && !(px > HOLE[0] + 5 && px < HOLE[0] + 17 && pz < -5)) continue; const k = smooth(-pz, 3, 9); if (px > HOLE[0] && px < HOLE[1] && (px > HOLE[0] + 17 || fieldAt(px, pz) > 7.4 || px < HOLE[0] + 6.5)) continue; put(pz > -5.4 ? a : b, px, pz, lerp(1.35, 2.7, k) * (0.8 + 0.4 * r()) , 0.62 + 0.30 * r() + 0.10 * k); }
  for (let x = -44; x < end + 44; x += 1.25) for (let z = -8.8; z > -27; z -= 1.3) { const px = x + (r() - 0.5) * 1.3, pz = z + (r() - 0.5) * 1.3, thick = noise(px * 0.10, pz * 0.12, 8); if (r() > 0.25 + 0.75 * smooth(thick, 0.3, 0.6)) continue; if (px > HOLE[0] - 1 && px < HOLE[1] + 5 && pz > -16 && (px > HOLE[0] + 17 || fieldAt(px, pz) > 6.4 || px < HOLE[0] + 6.5)) continue; put(b, px, pz, lerp(2.4, 3.4, r()), 0.80 + 0.36 * r()); }
  for (let z = -28; z > -175; z -= 1.9 + -z * 0.022) { const half = -z * 0.62; for (let x = -half - 30; x < end + half; x += 1.9 + -z * 0.012) { const px = x + (r() - 0.5) * 2.2, pz = z + (r() - 0.5) * 2.4, thick = noise(px * 0.045, pz * 0.05, 11); if (r() > 0.30 + 0.75 * smooth(thick, 0.25, 0.55)) continue; put(c, px, pz, lerp(2.2, 3.2, r()), 0.95 + 0.40 * r() + -z * 0.0035); } }
  // Below the path, in front: an audience seen from over its shoulders.
  for (let x = -20; x < end + 14; x += 0.95) for (let z = 1.9; z < 9.5; z += 1.15) { const px = x + (r() - 0.5) * 1.1, pz = z + (r() - 0.5) * 1.0, thick = noise(px * 0.17, pz * 0.2, 21), y = fieldAt(px, pz), top = pathAt(px); if (r() > 0.22 + 0.7 * smooth(thick, 0.35, 0.62) || top === VALLEY && y > -9) continue; const h = 0.9 + 0.9 * r(); if (y + h > (top === VALLEY ? 99 : top) - 0.95 - (pz - 2) * 0.16) continue; if (px > 160 && px < 171 && pz < -3) continue; put(pz < 5.6 ? a : b, px, pz, h, 0.62 + 0.34 * r()); }
  const low: Plant[] = [];
  for (let x = -24; x < end + 20; x += 0.62) for (const z of [1.45, 1.8, 2.3, 2.9, 3.7, 4.6, 5.6, 6.7, 7.9, 9.2, 10.8, 12.6, 14.6, -2.5, -3.2, -4.0]) { const px = x + (r() - 0.5) * 0.6, pz = z + (r() - 0.5) * 0.7, y = fieldAt(px, pz), top = pathAt(px); if (r() > (z > 0 ? (z > 6 ? 0.6 : 0.94) : 0.30 + 0.4 * smooth(noise(px * 0.3, 7), 0.4, 0.6)) || y < VALLEY + 1 || (z < 0 && steep(px, pz))) continue; if (z < 0 && px > HOLE[0] - 6 && px < HOLE[1] - 16) continue; const h = Math.min((z > 0 ? 0.55 : 0.34) * (0.7 + 0.8 * r()), z > 0 ? Math.max(0.26, top - 1.1 - y) : 9); put(low, px, pz, h, (z > 6 ? 1.15 : z > 0 ? 0.84 : 0.55) * (0.75 + 0.5 * r())); }
  const tall: Plant[] = GIANTS.map(([x, z, h, R]) => { const y = fieldAt(x, z), top = Math.max(0, pathAt(x)); return { x, y: y - 0.2, z, h: top + h - y, r: R, seed: r() }; });
  const depth = fieldDepth('crowd'), mat = fieldMat({ pose: 'crowd' });
  plant(a, near(), mat, into, SIZE, depth); plant(tall, new Bud().petals(20, 0.36, 1.0, 0.115, 5, 0, -0.012).petals(18, 0.36, 0.90, 0.115, 5, 0.5, 0.03).disc(0.47, 36, 8, 0.10).cup(13, 0.52, 0.17).stalk(20, 9).leaf(0.40, 0.1, 6, 0.7).leaf(0.58, 0.6, 6, 0.6).leaf(0.74, 0.95, 5, 0.5), mat, into, SIZE * 2, depth); plant(b, middle(), mat, into, SIZE); plant(low, green(), mat, into, SIZE);
  const card = fieldMat({ pose: 'crowd', card: true }, { alphaToCoverage: true }); plant(c, far(), card, into, 60);
  return { count: a.length + b.length + c.length + tall.length };
}
/** Where the ground drops off beside the path nothing grows. */
const steep = (x: number, z: number) => Math.abs(fieldAt(x + 0.6, z) - fieldAt(x - 0.6, z)) > 1.5;
