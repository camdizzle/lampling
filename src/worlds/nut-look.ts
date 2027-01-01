/** A nut on its screw (sim-nut.ts), for Worlds 6 and 7: a thread from wall to wall, and a six-sided nut that turns on it as it goes along. */
import * as THREE from 'three';
import type { Solid } from '../level';
import { Mesher } from '../scenery-kit';
import type { State } from '../sim';

const DEEP = 0.62;
type Paint = Parameters<Mesher['add']>[1];
export function nutLook(o: Solid, i: number, mat: THREE.Material, rod: Paint, thread: Paint, body: Paint, face: Paint) {
  const w = o.w / 2, mx = o.mx!, x0 = Math.min(-w, -w + mx) - 0.9, x1 = Math.max(w, w + mx) + 0.9, long = x1 - x0, group = new THREE.Group(), mesh = (f: (m: Mesher) => void) => { const m = new Mesher(); f(m); const q = new THREE.Mesh(m.build(), mat); q.castShadow = q.receiveShadow = true; group.add(q); return q; };
  mesh(m => {
    m.add(new THREE.CylinderGeometry(0.2, 0.2, long, 12).rotateZ(1.5708).translate((x0 + x1) / 2, -DEEP, 0), rod);
    // The thread: one winding for every third of a unit.
    const turns = Math.round(long * 2.6), pts = Array.from({ length: turns * 9 + 1 }, (_, k) => { const a = (k / 9) * Math.PI * 2; return new THREE.Vector3(x0 + (k / (turns * 9)) * long, -DEEP + Math.cos(a) * 0.22, Math.sin(a) * 0.22); });
    m.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 9, 0.055, 4), thread);
    for (const x of [x0, x1]) { m.add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16).rotateZ(1.5708).translate(x, -DEEP, 0), body); m.add(new THREE.SphereGeometry(0.3, 12, 8).scale(0.6, 1, 1).translate(x + Math.sign(x) * 0.15, -DEEP, 0), face); }
  });
  const nut = mesh(m => {
    // Flat on top: a six-sided ring whose half width is DEEP.
    const r = DEEP / Math.cos(Math.PI / 6); m.add(new THREE.CylinderGeometry(r, r, o.w - 0.2, 6).rotateY(Math.PI / 6).rotateZ(1.5708).rotateX(Math.PI / 6), body);
    for (const d of [-1, 1]) { m.add(new THREE.CylinderGeometry(r * 0.9, r * 0.98, 0.1, 6).rotateY(Math.PI / 6).rotateZ(-d * 1.5708).rotateX(Math.PI / 6).translate(d * (w - 0.05), 0, 0), face); m.add(new THREE.TorusGeometry(0.3, 0.07, 6, 18).rotateY(1.5708).translate(d * w, 0, 0), thread); }
    for (let k = 0; k < 6; k++) m.add(new THREE.SphereGeometry(0.1, 8, 6).scale(1, 0.5, 1).translate(0, DEEP, 0).rotateX((k / 6) * Math.PI * 2), face);
  });
  group.position.set(o.x + w, o.y + o.h, 0); nut.position.y = -DEEP;
  return { group, tick(s: State) { const x = s.noon!.x[i]; nut.position.x = x; nut.rotation.x = (x / (o.on ?? 2.2)) * Math.PI * 2; } };
}
