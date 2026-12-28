/** The lamplighter's own doors: narrow, round at the top, with his hook for a knocker. Each of the three stands where nobody looks (`LevelData.secret`); the rule is in sim-secret.ts. */
import * as THREE from 'three';
import { halo, merge } from './art';
import type { Extras } from './contracts';
import { hookGeo } from './hook';
import { level } from './level';
import { METAL, clamp01, glowMat, gp, mesh } from './props-kit';
import { ajar } from './sim-secret';

const W = 0.5, H = 1.2;
/** By `turn`: how far back the door stands, which way it looks, and how large it is. */
const STANDS = [{ dx: 0.05, z: -3.2, ry: -0.95, k: 1.2 }, { dx: 0, z: -1.6, ry: 0, k: 1.1 }, { dx: 0, z: -0.95, ry: -0.2, k: 0.95 }];
const arch = (w: number, h: number) => { const o = new THREE.Shape(); o.moveTo(-w, 0); o.lineTo(-w, h); o.absarc(0, h, w, Math.PI, 0, true); o.lineTo(w, 0); o.lineTo(-w, 0); return o; };
const wood = [0x3f3a78, 0x4a4488, 0x37326a];
export function createSecret(): Extras {
  const d = level.secret!, { dx, z, ry, k } = STANDS[d.turn], group = new THREE.Group(), hinge = new THREE.Group(), mat = glowMat({ life: false }); group.name = 'secret'; group.position.set(d.x + dx, d.y, z); group.rotation.y = ry; group.scale.setScalar(k);
  // The frame: seven stones over two posts, and a sill.
  const frame: THREE.BufferGeometry[] = [-1, 1].flatMap(e => [0, 1, 2].map(i => gp(new THREE.BoxGeometry(0.24, 0.38, 0.4).translate(e * (W + 0.13), 0.2 + i * 0.4, 0), [0x8f7aa6, 0x7c6896, 0x9d88ae][(i + (e > 0 ? 1 : 0)) % 3], 0)));
  for (let i = 0; i < 7; i++) { const a = ((i + 0.5) / 7) * Math.PI; frame.push(gp(new THREE.BoxGeometry(0.26, 0.29, 0.4).rotateZ(a - Math.PI / 2).translate(Math.cos(a) * (W + 0.13), H + Math.sin(a) * (W + 0.13), 0), [0x9d88ae, 0x7c6896, 0x8f7aa6][i % 3], 0)); }
  frame.push(gp(new THREE.BoxGeometry(W * 2 + 0.7, 0.1, 0.6).translate(0, 0.05, 0.1), 0x8f7aa6, 0)); group.add(mesh(merge(frame), mat));
  const back = new THREE.Mesh(new THREE.ShapeGeometry(arch(W, H), 18).translate(0, 0, -0.12), new THREE.MeshBasicMaterial({ color: 0x1a1024, fog: false })); group.add(back);
  // The leaf: boards, two iron bands, and the hook.
  const leaf: THREE.BufferGeometry[] = []; for (let i = 0; i < 5; i++) { const x = -W + (i + 0.5) * (W * 0.4), top = H + Math.sqrt(Math.max(0, W * W - x * x)) - 0.04; leaf.push(gp(new THREE.BoxGeometry(W * 0.4 - 0.02, top, 0.09).translate(x + W, top / 2, 0), wood[i % 3], 0)); }
  for (const y of [0.32, 1.12]) leaf.push(gp(new THREE.BoxGeometry(W * 1.8, 0.1, 0.05).translate(W, y, 0.06), 0xb8752c, METAL)); leaf.push(gp(new THREE.SphereGeometry(0.06, 12, 9).translate(W * 1.72, 0.76, 0.1), 0xf0b04a, METAL));
  const knocker = hookGeo().scale(0.42, 0.42, 0.42).translate(W, 0.86, 0.12); hinge.position.set(-W, 0, 0.02); hinge.add(mesh(merge(leaf), mat), mesh(knocker, mat)); const shine = halo(0xffb04a, 3.4, 0); shine.position.set(0, 1, 0.3); group.add(hinge, shine);
  let open = 0; const dark = new THREE.Color(0x1a1024), lit = new THREE.Color(0xffd880), c = back.material.color;
  return { group, onEvent() {}, reset() { open = 0; },
    update(s, f) {
      const q = s.secret!, near = clamp01(1 - (Math.hypot(s.x - d.x, s.y - d.y) - 1) / 4), to = q.gone ? 1 : ajar(s, d, q) ? 0.25 + 0.35 * near : 0; open += (to - open) * Math.min(1, f.dt * 5); hinge.rotation.y = -1.9 * open; c.copy(dark).lerp(lit, clamp01(open * 1.8)); shine.material.opacity = 0.5 * open * (0.9 + 0.1 * Math.sin(f.time * 9));
    } };
}
