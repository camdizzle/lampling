/** The platforms and thorns of the Falling Wood: leaf rafts, the great last leaf, a twig, and briars. The kitefish of the harbor visits too. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { rng } from '../art';
import { level } from '../level';
import { V, h1 } from '../scenery-kit';
import { METAL, clamp01, glowMat, gp, mesh, smooth, taper } from '../props-kit';
import { merge } from '../art';
import { createFish } from './harbor-extras';
import { blow, galeMesh } from './airy-extras';
import { BARK, GOLD, leafGeometry } from './fall-kit';
import { Rafts } from './fall-raft';

const C = new THREE.Color(), wood = (x: number, y: number, z: number, o: THREE.Color) => { o.copy(BARK.ridge).lerp(BARK.light, 0.5 + 0.5 * Math.sin(x * 9 + y * 7 + z * 11)); };
/** A leaf laid on the twig or the great stalk. */
const lay = (x: number, y: number, z: number, s: number, rx: number, ry: number, rz: number, c: THREE.Color, glow = 0.15) => { const g = leafGeometry(); g.computeVertexNormals(); g.scale(s, s, s); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return gp(g, c, glow); };
/** Hooked briar canes. Their tips glow the same warning red as every thorn in the game. */
function briars(out: THREE.BufferGeometry[]) {
  level.thorns.forEach((t, q) => { const r = rng(q * 31 + 5), tip = t.h > t.w, cx = t.x + t.w / 2, spike = (x: number, y: number, z: number, dx: number, dy: number, dz: number, l: number, w: number) => out.push(gp(taper([[x, y, z], [x + dx * l * 0.55, y + dy * l * 0.55, z + dz * l * 0.55], [x + dx * l + dy * l * 0.12, y + dy * l, z + dz * l]], u => w * (1 - u) + 0.003, 4, 5), (X, Y, Z, o) => { const k = clamp01(Math.hypot(X - x, Y - y, Z - z) / l); o.set(0x5e1238).lerp(C.set(0xe3204a), smooth(0, 0.55, k)).lerp(C.set(0xff9a86), smooth(0.7, 1, k)); }, (X, Y, Z) => 0.12 + 1.6 * smooth(0.5, 1, Math.hypot(X - x, Y - y, Z - z) / l)));
    // A briar that has grown out from under the shelf and hangs over its tip, so that it is seen from far above.
    if (tip) {
      const X = t.x + t.w, hang = (z: number, s: number): [number, number, number][] => [[X + 1.5, t.y + 0.5, z - 0.5], [X + 0.55, t.y + 0.62 * t.h, z], [X - 0.12, t.y + 0.86 * t.h, z + 0.1], [X - 0.24, t.y + 0.5 * t.h, z + 0.05], [X - 0.12 + s * 0.1, t.y + 0.08, z - 0.05], [X + 0.3, t.y + 0.02, z - 0.15]];
      for (const [z, s] of [[-0.55, 0], [0.05, 1], [0.6, 0.4]]) out.push(gp(taper(hang(z, s), u => 0.05 + 0.05 * Math.sin(u * 3.14), 26, 7), 0x571339));
      for (let i = 0; i < 30; i++) { const u = (Math.floor(i / 3) + 0.5) / 10, z = [-0.55, 0.05, 0.6][i % 3] + (r() - 0.5) * 0.14, a = 1.15 - 2.3 * u + (r() - 0.5) * 0.3; spike(X - 0.16 - 0.06 * Math.sin(u * 3.14), t.y + t.h * (0.92 - 0.84 * u), z, -Math.cos(a), Math.sin(a), 0.15 * (r() - 0.3), 0.3 + r() * 0.06, 0.075); }
      return; }
    for (let i = 0; i < 4; i++) { const z = -0.5 + i * 0.34; out.push(gp(taper([[t.x + 0.04, t.y + 0.02, z], [t.x + t.w * 0.25, t.y + 0.2 + 0.06 * r(), z + 0.12], [cx, t.y + 0.06, z - 0.08], [t.x + t.w * 0.76, t.y + 0.21, z + 0.08], [t.x + t.w - 0.04, t.y + 0.02, z]], u => 0.035 + 0.03 * Math.sin(u * 3.14), 22, 6), 0x571339));
      const n = Math.round(t.w / 0.2); for (let k = 0; k < n; k++) { const u = (k + 0.5 + (r() - 0.5) * 0.4) / n, x = t.x + 0.06 + u * (t.w - 0.12), lean = (r() - 0.5) * 0.4; spike(x, t.y + 0.04, z, Math.abs(x + lean * 0.5 - cx) > t.w / 2 - 0.05 ? 0 : lean, 1, (r() - 0.5) * 0.3, t.h * (0.74 + r() * 0.22), 0.07); } }
  });
}
function twigs(out: THREE.BufferGeometry[]) {
  for (const o of level.solids) if (o.kind === 'leaf') { const top = o.y + o.h, x0 = o.x, x1 = o.x + o.w, R = rng(4); // flat on top, woven from three stems that come down out of the crown
    for (const [z, r] of [[-0.42, 0.17], [0, 0.2], [0.42, 0.17]]) { const g = taper([[x0 + 0.02, 0, z], [x0 + o.w * 0.3, 0, z + 0.05], [x0 + o.w * 0.7, 0, z - 0.05], [x1 - 0.02, 0, z]], u => r * (0.75 + 0.25 * Math.sin(u * 3.14)), 22, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.min(top, top - r * 0.62 + p.getY(i))); g.computeVertexNormals(); out.push(gp(g, wood)); }
    out.push(gp(taper([[x1 - 0.3, top - 0.12, -0.4], [x1 + 0.8, top + 0.5, -1.4], [x1 + 0.6, top + 2.6, -3.4], [x1 - 1, top + 5, -6]], u => 0.17 + 0.12 * u, 20, 8), wood), gp(taper([[x0 + 0.3, top - 0.12, -0.4], [x0 - 0.5, top + 0.7, -1.5], [x0 - 0.2, top + 3, -3.6], [x0 + 1, top + 5.4, -6]], u => 0.13 + 0.12 * u, 20, 8), wood));
    for (let i = 0; i < 30; i++) { const edge = i % 2, x = x0 + 0.1 + R() * (o.w - 0.2); out.push(lay(x, top - (edge ? 0.08 : -0.012), edge ? 0.5 + R() * 0.15 : (R() - 0.7) * 0.7, 0.3 + R() * 0.16, edge ? 0.5 : 0, edge ? -1.57 + (R() - 0.5) : R() * 6, edge ? -0.4 : 0, GOLD[Math.floor(R() * 6)], 0.3)); } }
}
/** What the great leaf wears: a curled stalk with little lamps, so that it is known from all the others. */
function finery() {
  const out: THREE.BufferGeometry[] = [], stalk: [number, number, number][] = [[-1.85, -0.03, -0.12], [-2.2, 0.2, -0.3], [-2.42, 0.75, -0.5], [-2.2, 1.28, -0.55], [-1.78, 1.3, -0.5], [-1.7, 1.0, -0.42], [-1.95, 0.92, -0.4]]; out.push(gp(taper(stalk, u => 0.085 - 0.05 * u, 34, 8), (_x, y, _z, o) => { o.copy(BARK.amber).lerp(GOLD[2], clamp01(y * 0.8)); }, 0.35));
  for (const [x, y, l] of [[-1.74, 0.98, 0.34], [-2.36, 0.62, 0.42]]) { out.push(gp(new THREE.CylinderGeometry(0.01, 0.01, l, 4).translate(x, y - l / 2, -0.42), 0x6b3f3a), gp(new THREE.ConeGeometry(0.1, 0.09, 8).translate(x, y - l, -0.42), 0xc98f3f, METAL), gp(new THREE.SphereGeometry(0.085, 10, 8).scale(1, 1.25, 1).translate(x, y - l - 0.11, -0.42), 0xffb040, 2.2)); }
  for (let i = 0; i < 5; i++) { const x = -1.2 + i * 0.62, l = 0.3 + 0.16 * h1(i), z = 0.72; out.push(gp(new THREE.CylinderGeometry(0.008, 0.008, l, 4).translate(x, -0.42 - l / 2, z), 0x8a5238), gp(new THREE.SphereGeometry(0.055, 8, 7).scale(1, 1.3, 1).translate(x, -0.45 - l, z), 0xffc060, 2)); }
  return merge(out);
}

export function createExtras(): Extras {
  const group = new THREE.Group(), rafts = new Rafts(), fish = createFish(), gale = galeMesh(), a: THREE.BufferGeometry[] = [], b: THREE.BufferGeometry[] = [], mat = glowMat({ life: false }, { roughness: 0.6, side: THREE.DoubleSide }); group.name = 'fall extras'; twigs(a); briars(b);
  const swing = mesh(merge(a), mat), thorns = mesh(merge(b), mat, false), dress = mesh(finery(), mat), at = V(0, 0, 0); group.add(rafts.group, swing, thorns, dress, fish.group, gale);
  return {
    group,
    update(s, f) { const dt = Math.min(f.dt, 0.05); blow(gale, s, f); rafts.update(s, f.hy, dt); fish.update(s, f); const g = rafts.great; dress.visible = g.k > 0.02 && Math.abs(g.x - f.hx) < 30; dress.position.copy(at.set(g.x, g.y, 0)); dress.scale.setScalar(0.4 + 0.6 * g.k); },
    onEvent(e) { fish.onEvent(e); }, reset() { rafts.reset(); fish.reset(); },
  };
}
