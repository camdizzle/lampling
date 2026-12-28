/** The Bare Reef's moving parts: fans and their roots, shoals, the urchins in the shell, and the wall of dead coral. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { merge, noise, rng } from '../art';
import { level } from '../level';
import { glowMat, gp, taper } from '../props-kit';
import { urchin } from './reef-coral';
import { Fans, Roots } from './reef-fans';
import { C, HUE, Heap, clamp, reefMat, seat } from './reef-kit';
import { Shoals } from './reef-shoals';

/** Dead branches of staghorn, bleached and jammed in a gap one across the other. Each flies its own way when it is struck. */
function deadWall(h: number) {
  const out: THREE.BufferGeometry[] = [], r = rng(19), piece = (parts: THREE.BufferGeometry[], x: number, y: number, z: number, dark: number) => {
    const g = merge(parts), old = C(0xf3e8de).multiplyScalar(1 - 0.45 * dark), dim = C(0x8f7bb0), n = gp(g, (px, py, pz, c) => { c.copy(old).lerp(dim, clamp(1.4 * noise(px * 3 + 7, py * 3, pz * 3) - 0.35 + 0.4 * dark, 0, 1)); }, 0.05), k = n.attributes.position.count, mid = new Float32Array(k * 3), fly = new Float32Array(k * 3), f = [2.2 + r() * 3.4, (y / h) * 2.6 - 0.4 + r(), (r() - 0.35) * 3.4];
    for (let i = 0; i < k; i++) { mid.set([x, y, z], i * 3); fly.set(f, i * 3); } n.setAttribute('mid', new THREE.BufferAttribute(mid, 3)); n.setAttribute('fly', new THREE.BufferAttribute(fly, 3)); out.push(n);
  };
  // A stub with one or two blunt forks. `a` is how far it leans from upright.
  const stub = (x: number, y: number, z: number, a: number, l: number, w: number, dark: number) => {
    const s = Math.sin(a), c = Math.cos(a), b = (r() - 0.5) * 0.3, at = (v: number, o = 0, q = 0): [number, number, number] => [x + s * (v - 0.5) * l + c * o, y + c * (v - 0.5) * l - s * o, z + q], round = (k: number, end = 0.55) => (u: number) => k * (1 - 0.25 * u) * Math.sqrt(Math.max(0.0009, 1 - Math.pow(Math.max(0, (u - 1 + end * 0.3) / (end * 0.3)), 2))) * (1 + 0.07 * Math.sin(u * 19 + x * 9)), parts = [taper([at(0), at(0.35, b * 0.5), at(0.7, b), at(1, b * 0.4)], round(w), 10, 8)];
    for (let i = 0; i < 2; i++) { const v = 0.35 + 0.3 * i + 0.1 * r(), e = i ? 1 : -1, k = (0.3 + 0.22 * r()); parts.push(taper([at(v, b * 0.6), at(v + 0.12, e * k * 0.55, 0.05), at(v + 0.34, e * k * 0.85, 0.09)], round(w * 0.66), 6, 7)); }
    piece(parts, x, y, z, dark);
  };
  for (let i = 0; i < 5; i++) stub(0.5 + (i % 2 ? 0.17 : -0.15), h * (i + 0.5) / 5, -0.42, (r() - 0.5) * 0.5, h / 3.2, 0.24, 1);
  for (let i = 0; i < 15; i++) stub(0.5 + (r() - 0.5) * 0.26, 0.22 + (i + 0.3 * r()) / 15 * (h - 0.3), ((i % 3) - 1) * 0.26 + 0.12, (i % 2 ? 1 : -1) * (0.75 + 0.6 * r()), 1.05 + 0.35 * r(), 0.15 + 0.045 * r(), 0.12 * (i % 3 === 0 ? 2 : 0));
  return merge(out);
}
export function createExtras(): Extras {
  const group = new THREE.Group(), fans = new Fans(), roots = new Roots(), shoals = new Shoals(); group.name = 'reef extras'; group.add(fans.group, roots.group, shoals.group);
  if (level.thorns.length) { const h = new Heap(), r = rng(6), a = [urchin(84, 5), urchin(70, 9)]; level.thorns.forEach(t => { const n = Math.max(2, Math.round(t.w / 0.42)); for (let i = 0; i < n; i++) h.add(a[i % 2], seat(t.x + (t.w * (i + 0.5)) / n, t.y - 0.04, (i % 2 ? -0.42 : 0.12) + (r() - 0.5) * 0.2, 0.72 + r() * 0.1, r() * 6), C(0x3a1f78), HUE.rose, 1.5); }); const m = new THREE.Mesh(h.geometry(), reefMat({ keep: 0.9, edge: 0.5, key: 'thorn' })); m.castShadow = m.receiveShadow = true; group.add(m); }
  const walls = level.solids.map((o, i) => ({ o, i })).filter(q => q.o.kind === 'bramble').map(({ o, i }) => { const mat = glowMat({ burst: true, rim: 0.4 }, { roughness: 0.95 }), m = new THREE.Mesh(deadWall(o.h), mat); m.position.set(o.x, o.y, -0.1); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); return { m, mat, i, t: 0 }; });
  // Chips of coral that jump from a fan as it springs open.
  const N = 72, bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.075), new THREE.MeshBasicMaterial({ toneMapped: true }), N), px = new Float32Array(N * 3), pv = new Float32Array(N * 3), life = new Float32Array(N), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(); let next = 0, live = 0; bits.frustumCulled = false; for (let i = 0; i < N; i++) bits.setColorAt(i, HUE.rose); bits.visible = false; group.add(bits);
  fans.onPop = (x, y, w, hue) => { for (let k = 0; k < 9; k++) { const i = next; next = (next + 1) % N; px.set([x + (Math.random() - 0.5) * w * 0.8, y - 0.1, (Math.random() - 0.3) * 1.2], i * 3); pv.set([(Math.random() - 0.5) * 5, 2.4 + Math.random() * 3.4, Math.random() * 2.4], i * 3); life[i] = 0.7 + Math.random() * 0.35; bits.setColorAt(i, hue); } bits.instanceColor!.needsUpdate = true; live = 1.2; };
  return {
    group,
    update(s, f) {
      const dt = Math.min(f.dt, 0.05); fans.update(s, dt, f.hx, f.hy); roots.update(s); shoals.update(s, dt);
      for (const w of walls) { if (s.brambles[w.i]) w.t = Math.min(1, w.t + dt * 1.25); else w.t = 0; w.mat.burst.value = w.t; w.m.visible = w.t < 1; }
      if (live > 0) { live -= dt; bits.visible = live > 0; for (let i = 0; i < N; i++) { life[i] = Math.max(0, life[i] - dt); const j = i * 3; if (life[i] > 0) { pv[j + 1] -= 9 * dt; for (let a = 0; a < 3; a++) px[j + a] += pv[j + a] * dt; } M.compose(V.set(px[j], px[j + 1], px[j + 2]), Q.setFromEuler(E.set(life[i] * 9, life[i] * 7, i)), S.setScalar(Math.min(1, life[i] * 3))); bits.setMatrixAt(i, M); } bits.instanceMatrix.needsUpdate = true; }
    },
    onEvent(e) { if (e.type === 'land') fans.land(e.x, e.y); },
    reset() { fans.reset(); shoals.reset(); for (const w of walls) w.t = 0; life.fill(0); live = 0; bits.visible = false; },
  };
}
