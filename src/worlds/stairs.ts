/** The Sea on the Stairs: the land. A hollow with a hundred terraces round it at first light, and on every one of them a small sea asleep. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { rng } from '../art';
import { nightAir, seaTop, skyOf } from '../sea';
import { Build, LEAF, RUN, glows, stuff, type Glow } from './stairs-kit';
import { SEATS, bank, seatY, walk } from './stairs-land';
import { things } from './stairs-things';
import { LIGHT, SEA } from './stairs-look';

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), g: Glow[] = [], near = new Build(), far = new Build(), mat = stuff(), there = stuff(); group.add(skyOf(SEA));
  walk(near, g); things(near, g); bank(far); peaks(far); group.add(near.pieces(mat, 44), far.mesh(there, false, false), glows(g));
  return { group, horizon: air.color, sea: SEA, look: LIGHT, panes: false, setQuality() {}, update(f) {
    air.update(f.dawn); void seaTop; there.lit.value = Math.max(0.14, Math.min(1.01, (RUN.front.value - 4) / (seatY(SEATS) - 4)));
  } };
}
/** Pointed hills far behind, pale as mint, each a fold of paper in the light. */
function peaks(k: Build) { const r = rng(5); for (let i = 0; i < 17; i++) { const x = -190 + i * 30 + r() * 16, h = 30 + r() * 34, z = -165 - r() * 60, w = 24 + r() * 16, c = [0x5ac8c0, 0x7ad8c0, 0x9ae0d0][i % 3]; k.turn(c, [[w * 1.7, -30], [w, 6], [w * 0.52, h * 0.55], [0.01, h]], x, 0, z, 7, LEAF, 0.06); } }
