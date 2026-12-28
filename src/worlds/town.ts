/** The Town That Slept Through: the land. What he walks past is in town-near.ts, what lies behind in town-far.ts, what moves in town-extras.ts; its houses are made with the town kit. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { nightAir, skyOf } from '../sea';
import { createSleepers } from '../sleepers';
import { Kit, Stretches } from './town-kit';
import { glows } from './town-kit-things';
import { buildFar } from './town-far';
import { ASLEEP, GLOWS, buildNear } from './town-near';
import { LIGHT, SEA } from './town-look';

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), afloat = new Kit(), st = new Stretches(24), under = new Stretches(36); group.add(skyOf(SEA));
  buildNear(st, under, afloat); const { nana } = buildFar(group, afloat, GLOWS); st.build(group); under.build(group, false); group.add(afloat.build(false, true, true)); group.add(glows(GLOWS).mesh); const people = createSleepers(); ASLEEP.forEach(p => people.put(p)); group.add(people.group);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, update(f, camera) { air.update(f.dawn); people.update(f); nana.position.set(camera.position.x * 0.93 + 62, 2, -196); }, setQuality() {} };
}
