/** What lives and moves in the glasshouse: its water, its fish, its springs of air and its skaters. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { readPools } from './glasshouse-kit';
import { Skaters } from './glasshouse-skater';
import { Splash, lilies, openWater, pools, shoal, springs } from './glasshouse-water';

export function createExtras(): Extras {
  const group = new THREE.Group(), cells = openWater(); readPools(); pools(group, cells); lilies(group, cells); springs(group);
  const swim = shoal(group, cells), splash = new Splash(group), skaters = new Skaters(splash); group.add(skaters.group);
  return { group, update(s, f) { swim(f); splash.update(s, f); skaters.update(s, f); }, onEvent(e) { splash.onEvent(e); skaters.onEvent(e); }, reset() { splash.clear(); skaters.reset(); } };
}
