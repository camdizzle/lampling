/** World 3's small folk: what lives in the cupboard and under the bed. The rules are in sim-cupboard.ts, sim-rattle.ts and sim-cuff.ts, the characters in docs/world3/plan.md 6.5, the bodies in actors-cupboard-walkers.ts, -sea.ts and -sleeve.ts.
 * One draw call for each of them that is near, one for all flying drops, one for all rings on the water. */
import * as THREE from 'three';
import { Drops, Rings } from './actors-cupboard-kit';
import { makeBrolly, makeLamp, makeSpoon } from './actors-cupboard-sea';
import { createSeaFolk, hasSeaFolk } from './actors-cupboard-more';
import { makeSleeve } from './actors-cupboard-sleeve';
import { makeBolster, makeCup, type Air, type Body, type Make } from './actors-cupboard-walkers';
import type { Actors } from './contracts';
import { level, type CreatureKind } from './level';

export { createSleeve } from './actors-cupboard-sleeve';
const MAKE: Partial<Record<CreatureKind, Make>> = { bolster: makeBolster, cup: makeCup, spoon: makeSpoon, brolly: makeBrolly, swing: makeLamp, sleeve: makeSleeve };
/** Further off than this nobody is drawn. */
const FAR = 27;
export function createNightfolk(): Actors {
  const group = new THREE.Group(), air: Air = { drops: new Drops(), rings: new Rings() }; group.name = 'nightfolk'; const folk: (Body | null)[] = level.spawns.map((sp, i) => { const o = MAKE[sp.kind]?.(i, sp, air) ?? null; if (o) { o.mesh.visible = false; group.add(o.mesh); } return o; }); if (folk.some(Boolean)) group.add(air.drops.mesh, air.rings.mesh); const more = hasSeaFolk() ? createSeaFolk() : null; if (more) group.add(more.group);
  return {
    group,
    update(s, f) {
      folk.forEach((o, i) => { if (!o) return; const e = s.enemies[i], sp = level.spawns[i], near = Math.min(Math.abs(e.x - f.hx), Math.abs(sp.x - f.hx)) < FAR + (sp.kind === 'sleeve' ? 4 : 0); o.mesh.visible = near; if (near) o.update(s, f, e); });
      air.drops.update(Math.min(f.dt, 0.05)); air.rings.update(Math.min(f.dt, 0.05)); more?.update(s, f);
    },
    onEvent(e) { more?.onEvent(e); },
    reset() { for (const o of folk) o?.reset(); more?.reset(); air.drops.clear(); air.rings.clear(); },
  };
}
