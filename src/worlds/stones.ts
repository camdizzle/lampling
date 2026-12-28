/** The Forgetful Stones: the stars had no sky to be in. They came down, and lie about on a plain so small that one can see it bend. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { HORIZON, NOON } from './noon-kit';
import { EDGE, EYE, VIEW, clamp, edgeOf } from './stones-kit';
import { land } from './stones-land';
import { sky } from './stones-sky';

export function createScenery(): Scenery {
  const to = new THREE.Vector3();
  const group = new THREE.Group(), horizon = HORIZON.value; group.name = 'stones'; horizon.setRGB(0.98, 0.62, 0.46); land(group); group.add(sky());
  return {
    group, horizon, look: { ...NOON, key: [0xfffaf0, 0x9fb0e8], keyPower: [3.6, 0.8], back: [0xf2f0ff, 0xffd890], backPower: [0.7, 0.8], sky: [0x8aa2ff, 0x34468c], ground: [0xe4e4ee, 0x141a3c], away: 1.3, fog: [400, 900], corners: 0.9 },
    update(_f, camera) {
      EYE.value.copy(camera.position); EDGE.value = edgeOf(Math.max(2, camera.position.y - 1), camera.position.z);
      const v = to.set(0, EDGE.value, -1).transformDirection(camera.matrixWorldInverse), p = camera.projectionMatrix.elements; VIEW.low = clamp((v.y / -v.z) * p[5], -1, 1); VIEW.aspect = camera.aspect; VIEW.pixel = 2 / Math.max(200, innerHeight);
    },
    setQuality() {},
  };
}
