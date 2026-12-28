/** The Late Ferry: the land. A meadow in the night, round hills with one tree each, and a sea that lifts them. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { rng } from '../art';
import { nightAir, seaTop, skyOf } from '../sea';
import { Build, glows, seenBy, type Glow } from './ferry-kit';
import { Grove, Hills, landMaterial, type Loose, type Tree } from './ferry-hills';
import { DAM, land, landAt } from './ferry-land';
import { LIGHT, SEA } from './ferry-look';

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), k = new Build(), g: Glow[] = [], trees: Tree[] = []; group.add(skyOf(SEA)); const meadow = new Build(); land(k, meadow, g, trees);
  const grove = new Grove(trees); group.add(k.pieces(landMaterial(), 36), meadow.pieces(landMaterial(), 72, false), grove.group, glows(g));
  // Hills behind the strait: near ones that swim with the sea, far ones that lie on the ridge.
  const r = rng(12), near: Loose[] = [], far: Loose[] = [], free = (x: number, z: number, w: number) => Math.abs(x - DAM.x) > w + 3 && near.concat(far).every(h => Math.hypot(h.x - x, (h.z - z) * 1.3) > (h.s * 2.4 + w) * 0.92);
  const add = (l: Loose[], x: number, z: number, s: number) => { if (!free(x, z, s * 2.4)) return; l.push({ x, z, s, wide: 1 + r() * 0.35, c: Math.floor(r() * 3), side: (r() - 0.5) * 1.1, tree: 0.85 + r() * 0.3, rest: landAt(x, z) - 0.25 * s }); };
  for (let i = 0; i < 74; i++) add(near, -25 + r() * 300, -11 - r() * 17, 1.25 + r() * 0.75); for (let i = 0; i < 160; i++) { const z = -32 - r() ** 1.4 * 95; add(far, 120 + (r() - 0.5) * (330 - z * 2), z, 1.8 + r() * 1.8 - z * 0.008); }
  const A = new Hills(near, 1), B = new Hills(far, 0), lie = (l: Loose[]) => (i: number) => { const h = l[i], y = seaTop(h.x, h.z) - 1.72 * h.s; return y > h.rest ? { y, afloat: 1 } : { y: h.rest, afloat: 0 }; }; group.add(A.group, B.group);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, setQuality() {}, update(f, camera) { const seen = seenBy(camera); air.update(f.dawn); grove.update(undefined, seen); A.update(f.time, lie(near), seen); B.update(f.time, lie(far), seen); } };
}
