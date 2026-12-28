/** Nana Fathom: the land and the sky. What stands still is in fathom-near.ts, what is far away in fathom-far.ts, the pieces of the harbour in fathom-quays.ts, and what moves in fathom-extras.ts. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { nightAir, skyOf } from '../sea';
import { Stretches } from './town-kit';
import { glows } from './town-kit-things';
import { buildFar } from './fathom-far';
import { GLOWS, PEOPLE, buildNear, silverRoad } from './fathom-near';
import { createFloats } from '../floats';
import { createSleepers } from '../sleepers';
import { F } from '../levels/fathom';
import { rng } from '../art';
import { LIGHT, SEA } from './fathom-look';

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), st = new Stretches(26), under = new Stretches(40); group.add(skyOf(SEA));
  const far = buildFar(group); buildNear(st, under); st.build(group); under.build(group, false); group.add(silverRoad(), glows(GLOWS).mesh);
  // Glass floats, which have come loose from the nets and go along with the harbour; and three who did not wake up when it set out.
  const r = rng(61), near = createFloats(40), away = createFloats(70, true); for (let x = -20; x < F.foot - 8; x += 4.2 + r() * 5) near.put({ x, z: -5.6 - r() * 5, r: 0.22 + r() * 0.24 }); for (let i = 0; i < 110; i++) away.put({ x: -60 + r() * (F.shell + 40), z: -13 - 60 * r() ** 1.6, r: 0.4 + r() * 0.65 }); const people = createSleepers(); PEOPLE.forEach(q => people.put(q)); group.add(near.group, away.group, people.group);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, update(f, camera) { air.update(f.dawn); far.update(f.hx, camera, f.time, f.dt); near.update(f); away.update(f); people.update(f); }, setQuality() {} };
}
