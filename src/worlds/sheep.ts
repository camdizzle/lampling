/** Four Million Sheep: white chalk downs, and everybody who was ever counted going by between them. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { HORIZON, NOON } from './noon-kit';
import { EYE } from './sheep-kit';
import { crowd, land } from './sheep-land';
import { fluff, sky } from './sheep-sky';
import { things } from './sheep-things';

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HORIZON.value; group.name = 'sheep'; horizon.set(0xb4dcff); land(group); const all = crowd(group); things(group); const tufts = fluff(); group.add(sky(), tufts.mesh);
  return {
    group, horizon, look: { ...NOON, key: [0xfffaf0, 0xa9c8ff], keyPower: [3.6, 0.95], back: [0xdfeaff, 0x6fa4e8], sky: [0x8fb0ff, 0x2a5596], ground: [0xe6ecf8, 0x10294c], away: 1.22, fog: [60, 240], corners: 0.92 },
    update(_f, camera) { EYE.value.copy(camera.position); tufts.update(camera); const tall = camera.aspect < 1.2; all.fall.visible = !tall; all.deep.visible = tall; },
    setQuality(q) { all.c.visible = tufts.mesh.visible = q > 0; },
  };
}
