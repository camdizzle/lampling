/** What moves in The House of Folded Nights: the falling nights, their doors and the wave. The last room, from the door on, is drawn by folderol-arena.ts. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { pad } from './folds-house';
import { Life } from './folds-life';
import { Row } from './folds-row';
import { Things } from './folds-things';

export function createExtras(): Extras {
  const group = new THREE.Group(), things = new Things(), life = new Life(things.mat), row = new Row(things.mat, pad()); group.name = 'folds-extras'; group.add(things.group, life.group, row.group);
  return {
    group, update(s, f) { const dt = Math.min(f.dt, 1 / 30); things.update(s, dt, f.time, f.hx, f.hy); life.update(s, dt, f.time, f.hx, f.hy); row.update(s, dt, f.time, f.hx); },
    onEvent(e) { things.onEvent(e); life.onEvent(e); }, reset() { things.reset(); life.reset(); row.reset(); },
  };
}
