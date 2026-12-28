/** The Staring Field: ten thousand sunflowers that look at nothing but the sun, until it gets dark round a small lantern. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { HORIZON, NOON } from './noon-kit';
import { crowd } from './stare-crowd';
import { EYE, survey } from './stare-kit';
import { land } from './stare-land';
import { sky } from './stare-sky';

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HORIZON.value; group.name = 'stare'; horizon.setRGB(1.05, 0.72, 0.30);
  survey(); land(group); crowd(group); group.add(sky());
  return {
    group, horizon, look: { ...NOON, key: [0xfff6df, 0xc8a8ff], keyPower: [3.7, 0.7], back: [0xffefd0, 0x8a5fd0], sky: [0x8a94ff, 0x4a2f80], ground: [0xf4e6c4, 0x2a1440], hemiPower: [1.2, 0.8], fog: [36, 190], corners: 0.9 },
    update(_f, camera) { EYE.value.copy(camera.position); },
    setQuality() {},
  };
}
