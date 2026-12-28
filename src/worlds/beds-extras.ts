/** The Fleet of Beds: the beds that come for him, the piano, the cot, and whatever else moves there. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { level } from '../level';
import { BEDS_AT as A } from '../levels/beds';
import { Life } from './beds-life';
import { BEDSIDE } from './beds';
import { Boats } from './beds-things';

export function createExtras(): Extras {
  const group = new THREE.Group(), boats = new Boats(A.beds.map(i => ({ i, o: level.solids[i] })), A.low.map(i => level.solids[i])), life = new Life(A.beds.map(i => ({ x0: level.solids[i].x0!, x1: level.solids[i].x1! })), BEDSIDE); group.add(boats.group, life.group);
  return { group, reset() { boats.reset(); life.reset(); }, onEvent(e) { boats.onEvent(e); if (e.type === 'win') life.win(); }, update(s, f) { boats.update(s, f); life.update(s, f, boats.lampNear(f.hx)); } };
}
