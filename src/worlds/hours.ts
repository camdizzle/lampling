/** The Rolling Hours: a flat paper dial as wide as a country. By day it is bare card and combed grass; where the night rolls over it, everything that was cut into it stands up and shines. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { growth, land, survey, things } from './hours-land';
import { gnomon, seeds, sky } from './hours-sky';
import { HORIZON, NOON } from './noon-kit';

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HORIZON.value; group.name = 'hours'; horizon.set(0xd6e6dc);
  survey(); land(group); growth(group); things(group); const blade = gnomon(), specks = seeds(); group.add(sky(), blade.group, specks.mesh);
  return {
    group, horizon, look: { ...NOON, key: [0xfffbe6, 0x9fd8d0], keyPower: [3.7, 0.9], back: [0xf4f2d0, 0x5fd9c0], sky: [0x86a8ff, 0x2a6a80], ground: [0xdfe8c8, 0x103a48], away: 1.35, fog: [40, 190], corners: 0.90 },
    update(f, camera) { blade.update(camera, f.dawn); specks.update(camera); },
    setQuality(q) { specks.mesh.visible = q > 0; },
  };
}
