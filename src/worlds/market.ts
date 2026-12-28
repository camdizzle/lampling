/** The Rattling Market: the land. What he walks past is in market-near.ts, the houses behind in market-far.ts, the china that only walks about in market-crowd.ts, what answers him in market-extras.ts; market-kit.ts paints it all. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { createFloats } from '../floats';
import { rng } from '../art';
import { nightAir, skyOf } from '../sea';
import { createSleepers } from '../sleepers';
import { createCrowd } from './market-crowd';
import { buildFar } from './market-far';
import { Rows } from './market-kit';
import { LIGHT, SEA } from './market-look';
import { ASLEEP, CROWD, GLOWS, buildNear } from './market-near';
import { glows } from './town-kit-things';

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), near = new Rows(24), low = new Rows(36), mid = new Rows(30), far = new Rows(48); group.add(skyOf(SEA)); CROWD.length = GLOWS.length = ASLEEP.length = 0;
  buildNear(near, low); buildFar(mid, far); near.build(group); low.build(group, false); mid.build(group, false); far.build(group, false, false); group.add(createCrowd(CROWD), glows(GLOWS).mesh);
  const people = createSleepers(); ASLEEP.forEach(p => people.put(p)); group.add(people.group);
  // Glass floats, on the open water, under the boards and behind.
  const balls = createFloats(40), r = rng(5); for (let x = -12; x < 206; x += 3.4 + r() * 2.8) balls.put({ x, z: r() < 0.5 ? 1.55 : -0.9 - r() * 3, r: 0.24 + r() * 0.2 }); group.add(balls.group);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, update(f) { air.update(f.dawn); people.update(f); balls.update(f); }, setQuality() {} };
}
