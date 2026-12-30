/** The road snuffers as they are seen on a board: small brass caps on two feet, each with something for his pocket on its back. Where they walk is worked out in foes.ts. */
import * as THREE from 'three';
import { lathe, merge } from '../art';
import { prizeGeo } from '../actors-shade';
import type { Foe } from '../kit';
import { METAL, glowMat, gp, mesh } from '../props-kit';

const body = () => merge([gp(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 18).translate(0, 0.2, 0), 0x4a4264), gp(lathe([[0.28, 0.26], [0.3, 0.29], [0.25, 0.37], [0.17, 0.55], [0.07, 0.72], [0.001, 0.75]], 26), 0xd08a3a, -0.75), gp(new THREE.TorusGeometry(0.285, 0.026, 7, 26).rotateX(Math.PI / 2).translate(0, 0.28, 0), 0xffc870, METAL), gp(new THREE.TorusGeometry(0.06, 0.02, 6, 14).translate(0, 0.79, 0), 0xffc870, METAL),
  ...[-0.07, 0.07].flatMap(x => [gp(new THREE.SphereGeometry(0.052, 12, 9).scale(0.85, 1.1, 0.6).translate(x, 0.19, 0.15), 0xfff0c0, 1.1), gp(new THREE.SphereGeometry(0.023, 8, 6).translate(x, 0.185, 0.185), 0x1a1024)])]);
const foot = () => gp(new THREE.SphereGeometry(0.085, 12, 8).scale(1, 0.6, 1.35).translate(0, 0.05, 0.03), 0x3a3450);
/** `along(a, b, k, out)`: a point of the road between two stops that are next to each other, or false if there is none. */
export function createPatrol(stand: (id: string, o: THREE.Vector3) => THREE.Vector3, along: (a: string, b: string, k: number, o: THREE.Vector3) => boolean) {
  const group = new THREE.Group(), mat = glowMat({ life: false }), men: { g: THREE.Group; feet: THREE.Mesh[]; load: THREE.Mesh; z: THREE.Mesh; of: string; at: string; to: string; k: number; naps: number }[] = [], P = new THREE.Vector3(), Q = new THREE.Vector3(); group.name = 'patrol';
  const bodyG = body(), footG = foot(), zG = merge([gp(new THREE.BoxGeometry(0.13, 0.03, 0.03).translate(0, 0.06, 0), 0xcfe0ff, 1), gp(new THREE.BoxGeometry(0.13, 0.03, 0.03).translate(0, -0.06, 0), 0xcfe0ff, 1), gp(new THREE.BoxGeometry(0.16, 0.03, 0.03).rotateZ(0.8), 0xcfe0ff, 1)]);
  function man(f: Foe) { const g = new THREE.Group(), feet = [-0.09, 0.09].map(x => { const m = mesh(footG, mat, false); m.position.x = x; return m; }), load = mesh(prizeGeo(f.prize).scale(0.34, 0.34, 0.34).translate(0, 0.52, -0.3), mat, false), z = mesh(zG, mat, false); g.add(mesh(bodyG, mat, false), ...feet, load, z); group.add(g); return { g, feet, load, z, of: f.prize, at: f.at, to: f.at, k: 1, naps: f.naps }; }
  return {
    group,
    /** Who is there now. `walks`: they are seen going to where they have got to; otherwise they stand there. */
    set(foes: Foe[], walks: boolean) {
      while (men.length > foes.length || men.some((m, i) => m.of !== foes[i].prize)) { const m = men.pop()!; group.remove(m.g); m.load.geometry.dispose(); }
      foes.forEach((f, i) => { const m = (men[i] ??= man(f)); m.naps = f.naps; if (!walks) { m.at = m.to = f.at; m.k = 1; } else if (f.at !== m.to) { m.at = m.to; m.to = f.at; m.k = 0; } });
    },
    update(dt: number, t: number) {
      men.forEach((m, i) => {
        if (m.k < 1) m.k = Math.min(1, m.k + dt / 1.5); const go = m.k < 1, k = m.k * m.k * (3 - 2 * m.k), hop = go ? Math.abs(Math.sin(m.k * Math.PI * 5)) : 0; stand(m.to, P); if (go && !along(m.at, m.to, k, P)) P.lerpVectors(stand(m.at, Q), stand(m.to, P), k);
        // Beside the stop rather than on it, so that his own place stays to be seen.
        m.g.position.copy(P); m.g.position.x += 0.24; m.g.position.z += 0.16; m.g.position.y += hop * 0.22; const nap = m.naps > 0, w = Math.sin(t * 2.4 + i * 2); m.g.scale.set(1 + 0.02 * w, nap ? 0.86 + 0.02 * w : 1 - 0.03 * w, 1 + 0.02 * w); m.g.rotation.set(-0.16, nap ? 0.5 : 0.35 * Math.sin(t * 0.7 + i), nap ? 0.16 : 0);
        m.feet.forEach((o, j) => { o.position.y = go ? Math.max(0, Math.sin(m.k * 32 + j * Math.PI)) * 0.08 : 0; }); m.z.visible = nap; const u = (t * 0.5 + i * 0.4) % 1; m.z.position.set(0.2 + 0.12 * u, 0.85 + 0.4 * u, 0); m.z.scale.setScalar(0.6 + u * 0.7);
      });
    },
  };
}
