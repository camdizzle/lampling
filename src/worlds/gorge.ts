/** The Deep End: the land. A crack in a mountain of jade, houses in it like swallows' nests, a fall of water, and a street at the bottom. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { nightAir, skyOf } from '../sea';
import { GORGE_AT } from '../levels/gorge';
import { Build, glows, stuff, type Glow } from './ferry-kit';
import { LIGHT, SEA } from './gorge-look';
import { nests } from './gorge-nests';
import { rock } from './gorge-rock';
import { Fall, Smoke, Swallows } from './gorge-things';

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), g: Glow[] = [], mat = stuff(), [a, b, c, d] = GORGE_AT.SEA; mat.salt.value.set(a, b, c, d); group.add(skyOf(SEA));
  const cliffs = new Build(), homes = new Build(); rock(cliffs, g); nests(homes, g); group.add(homes.pieces(mat, 30, true, 1e6, cliffs)); group.add(glows(g));
  const fall = new Fall(), birds = new Swallows(), smoke = new Smoke(); group.add(fall.group, birds.mesh, smoke.mesh);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, setQuality() {}, update(f) { air.update(f.dawn); fall.update(); birds.update(f.time); smoke.update(f.time); } };
}
