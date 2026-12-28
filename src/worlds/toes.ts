/** The Garden of Short Shadows: clipped hedges in blinding white. In the night everything that was cut to size begins to flower. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { HORIZON, NOON } from './noon-kit';
import { buildLand } from './toes-land';
import { sky } from './toes-sky';

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HORIZON.value; group.name = 'toes'; horizon.setRGB(1.0, 0.84, 0.64);
  buildLand(group); group.add(sky());
  return {
    group, horizon, look: { ...NOON, key: [0xfffaf0, 0xffb0b8], keyPower: [3.8, 0.7], back: [0xeaf0ff, 0xc04a78], sky: [0x8fa6ff, 0x5a2648], ground: [0xf4efe0, 0x2a0c1c], exposure: 1.08, away: 1.22, fog: [70, 420], corners: 0.92 },
    update() {}, setQuality() {},
  };
}
