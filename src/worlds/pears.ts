/** The Ringing Orchard: the land. Under water from edge to edge: old black trees that carry glass, and he goes through the hollow ones from their roots to their crowns. What moves is in pears-extras.ts. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { rng } from '../art';
import { level } from '../level';
import { nightAir, skyOf } from '../sea';
import { HOOKS, PAINT } from './pears-glass';
import { Build, lamp, stuff } from './pears-kit';
import { Far, bedAt, orchard, shafts } from './pears-far';
import { LIGHT, SEA } from './pears-look';
import { nettles } from './pears-nettles';
import { boughs, crowns, fringe, ground, people, shelves, windows } from './pears-things';
import { stilts, wood } from './pears-wood';

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), near = new Build(), small = new Build(), behind = new Build(), mat = stuff(SEA.shallow), r = rng(9); group.add(skyOf(SEA));
  // Every pear that rings, every flower and every nettle paints its light on the wood beside it.
  near.lamps = [...level.globes!.map((g, i) => lamp(g.x, g.y, 0.4, 6.4, PAINT[i], 1.1)), ...level.thorns.map(h => lamp(h.x + h.w / 2, h.y + h.h / 2, 0.5, 2.2 + h.w * 0.4, 0xa0e030, 0.5)), ...level.posts.map(p => lamp(p.x, p.y + 1.6, 0.5, 5, 0xffb060, 0.9)), lamp(level.goal.x, level.goal.y + 2, 0.5, 8, 0xffb060, 1)];
  wood(near); HOOKS(near); const weeds = Array.from({ length: 90 }, () => { const x = -24 + r() * 230, z = -3.4 - r() * 6; return { x, y: bedAt(x, z) - 0.1, z, L: 0.8 + r() * 2.2, up: 1 as const, w: 0.8 }; }).filter(q => q.x > 26 && !level.solids.some(o => o.kind === 'ground' && q.x > o.x - 1 && q.x < o.x + o.w + 1 && o.y <= -5)), green = nettles(near, weeds);
  const { hung, g } = orchard(behind); stilts(behind); shelves(small, g); windows(small, g); fringe(small); ground(small, g); boughs(behind, hung, g); crowns(behind, hung, g); const asleep = people(near, g); for (const h of level.thorns) g.push({ x: h.x + h.w / 2, y: h.y + h.h / 2, z: 0.9, s: 1 + Math.max(h.w, h.h) * 0.62, c: 0x86f010, a: 0.2 }); const far = new Far(hung, g); group.add(near.pieces(mat, 34), small.pieces(mat, 34, false), behind.pieces(mat, 40, false), green, far.group, shafts(), asleep.group);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, setQuality() {}, update(f, camera) { air.update(f.dawn); far.update(camera); asleep.update(f); } };
}
