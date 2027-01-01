/** What sim-kit.ts moves about in a level: the shades that hang there on their threads, sparks and hammers on their way, the turn of a moth, a run that is gathering, and the light round somebody who shines. */
import * as THREE from 'three';
import { shadeGeo } from './actors-shade';
import { halo, lathe, merge } from './art';
import type { Extras } from './contracts';
import { level } from './level';
import { METAL, clamp01, glowMat, gp, mesh } from './props-kit';
import { KIT, findsOf } from './sim-kit';
import { isBoxed } from './sim-trove';

const hammer = () => merge([gp(new THREE.CylinderGeometry(0.035, 0.045, 0.62, 9), 0x9a5a34), gp(new THREE.CylinderGeometry(0.15, 0.15, 0.4, 14).rotateZ(Math.PI / 2).translate(0, 0.3, 0), 0x8896b0, -0.8), ...[-0.2, 0.2].map(x => gp(new THREE.TorusGeometry(0.15, 0.025, 6, 16).rotateY(Math.PI / 2).translate(x, 0.3, 0), 0xe0a050, METAL))]);
export function createKitLook(): Extras {
  const group = new THREE.Group(), mat = glowMat({ life: false }), finds = findsOf(level), boxed = finds.map((_, i) => isBoxed(level, i)); group.name = 'kit';
  const thread = new THREE.CylinderGeometry(0.012, 0.012, 7, 4).translate(0, 4.05, 0), hung = finds.map(p => { const g = new THREE.Group(), m = mesh(merge([shadeGeo(p.shade).translate(0, -0.78, 0), gp(thread.clone(), 0xffe6b0, 0.7), gp(new THREE.SphereGeometry(0.05, 10, 8).translate(0, 0.26, 0), 0xffc860, METAL)]), mat, false), h = halo({ spark: 0xff8a4a, moth: 0xd8b0ff, carp: 0x60f0d0, stone: 0xc8e090, tinker: 0xb8c8ff }[p.shade], 2.6, 0.55); m.position.y = 0; g.add(m, h); g.position.set(p.x, p.y, 0.05); g.scale.setScalar(1.25); group.add(g); return { g, m, h, gone: 0 }; });
  const sparkG = new THREE.IcosahedronGeometry(KIT.spark.r * 0.8, 2), sparkM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb050).multiplyScalar(1.8), fog: false }), hammerG = hammer();
  const sparks = Array.from({ length: KIT.spark.most }, () => { const g = new THREE.Group(), tail = lathe([[0.001, -0.02], [0.13, 0.08], [0.09, 0.3], [0.001, 0.62]], 10), t = new THREE.Mesh(tail, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6a2a).multiplyScalar(1.4), transparent: true, opacity: 0.6, depthWrite: false, fog: false })); g.add(new THREE.Mesh(sparkG, sparkM), t, halo(0xff9a4a, 1.7, 0.7)); g.visible = false; group.add(g); return { g, t }; }), hammers = Array.from({ length: KIT.hammer.most }, () => { const m = mesh(hammerG, mat, false); m.visible = false; m.scale.setScalar(1.15); group.add(m); return m; });
  // Two crescents that run round him once.
  const arc = new THREE.TorusGeometry(1.1, 0.07, 5, 26, 2.2).rotateX(Math.PI / 2), sweep = new THREE.Mesh(arc, new THREE.MeshBasicMaterial({ color: 0xf0e0ff, transparent: true, opacity: 0, depthWrite: false, fog: false })), other = sweep.clone(); other.rotation.y = Math.PI; const turn = new THREE.Group(); turn.add(sweep, other); turn.rotation.x = 0.16; group.add(turn);
  return {
    group, onEvent() {}, reset() { for (const h of hung) h.gone = 0; },
    update(s, f) {
      const k = s.kit; group.visible = !!k; if (!k) return;
      hung.forEach((h, i) => { h.gone = k.finds[i] ? h.gone + f.dt * 3 : 0; h.g.visible = h.gone < 1 && !boxed[i] && Math.abs(finds[i].x - f.hx) < 34 && !(level.gates && s.side); if (!h.g.visible) return; const up = h.gone; h.g.position.set(finds[i].x + 0.09 * Math.sin(f.time * 1.3 + i), finds[i].y + 0.07 * Math.sin(f.time * 2.1 + i) + up * 1.2, 0.05); h.m.rotation.set(0, f.time * 0.9 + up * 9, 0.07 * Math.sin(f.time * 1.3 + i + 0.6)); h.g.scale.setScalar(1.25 * (1 - up * up)); h.h.material.opacity = 0.42 + 0.14 * Math.sin(f.time * 3 + i); });
      const lit = k.shots.filter(q => q.by === 'spark'), thrown = k.shots.filter(q => q.by === 'hammer');
      sparks.forEach(({ g, t }, i) => { const q = lit[i]; g.visible = !!q; if (!q) return; g.position.set(q.x, q.y, 0.1); t.rotation.z = Math.atan2(q.vx, -q.vy) + Math.PI * 0; t.scale.set(1, 1 + 0.2 * Math.sin(f.time * 40), 1); });
      hammers.forEach((m, i) => { const q = thrown[i]; m.visible = !!q; if (q) { m.position.set(q.x, q.y, 0.15); m.rotation.z = -Math.sign(q.vx || 1) * q.t * 15; } });
      const u = clamp01(1 - k.spin / KIT.spin); turn.visible = k.spin > 0; turn.position.set(f.hx, f.hy + 0.5, 0); turn.rotation.y = u * 9 * s.face; for (const m of [sweep, other]) (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - u);
    },
  };
}
