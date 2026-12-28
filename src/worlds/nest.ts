/** Level 4, the Clockwork Nest: a ruined clock tower full of stolen light. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { U } from '../art';
import { Chunks, Glows, HAZE, sceneMat } from '../scenery-kit';
import { glowCards } from '../scenery-sky';
import { chamber, clockwork, DIALS, ground, walls, type Kit } from './nest-build';
import { dress, far } from './nest-dress';
import { Bag, fluffMaps, nestMat } from './nest-kit';
import { Silk, beams, dials, drifters, fogSea, sky } from './nest-sky';

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HAZE.value, dusk = new THREE.Color(0x6e4a66), dawn = new THREE.Color(0xe88f58); horizon.copy(dusk);
  const b: Kit = { near: new Bag(36), wall: new Bag(48), turn: new Bag(40, true), far: new Bag(90), farTurn: new Bag(90, true), fluff: new Chunks(48, true), glows: new Glows() }, silk = new Silk();
  ground(b); chamber(b); walls(b); clockwork(b); dress(b, silk); far(b);
  b.near.build(nestMat({ rim: 0.3 }), group, true); b.wall.build(nestMat({ haze: 0.36, rim: 0.12 }), group, false); b.turn.build(nestMat({ spins: true, haze: 0.2, rim: 0.36 }), group, false);
  b.farTurn.build(nestMat({ spins: true, haze: 0.62, rim: 0.5 }), group, false, false); b.far.build(nestMat({ far: true, rim: 0.4 }), group, false, false);
  b.fluff.build(sceneMat({ ...fluffMaps(), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 1 }, { sway: true, noFlip: true, rim: 0.5, through: 0.12 }), group, false);
  const { sparks, down } = drifters();
  group.add(sky(), fogSea(), dials(DIALS), silk.build(), glowCards(b.glows), sparks, down,
    beams([[7, 9, -7.8, 9, -3.5, 1.7], [10, 8, -7.6, 8, -2.6, 1.1], [-5, 6, -7.8, 7, 2, 1.2], [27, 10, -7.6, 6, 2.4, 1], [38, 8, -7.8, 9, 3, 1.6], [57, 13, -7.6, 10, -3, 1.6], [60, 12, -7.6, 9, -2.4, 0.9], [95, 13, -7.6, 6, 2, 1], [106, 20, -7.6, 13, -4, 2.4], [110, 18, -7.6, 11, -3, 1.3], [119, 22, -7.6, 7, 2, 1.2], [138, 29, -7.6, 8, 2.6, 1.7], [162, 23, -7.6, 9, -3, 1.7], [173, 22, -7.6, 9, 2.6, 1.6], [194, 33, -8, 12, 4, 2.6], [203, 33, -8, 12, 3, 2.2]]));
  const share = [0.35, 0.65, 1], sg = sparks.geometry as THREE.InstancedBufferGeometry, dg = down.geometry as THREE.InstancedBufferGeometry;
  return {
    group, horizon,
    look: { key: [0xa9aaff, 0xffd7a2], keyPower: [1.75, 2.6], back: [0xffb45e, 0xffb676], backPower: [1.9, 3.0], sky: [0x5c62c0, 0xffd6c0], ground: [0x4a2c5a, 0xc87a56], hemiPower: [1.0, 1.15], fog: [40, 220], bloom: 0.5, exposure: 1.02 },
    update() { horizon.lerpColors(dusk, dawn, U.uDawn.value); },
    setQuality(q) { sg.instanceCount = Math.floor(170 * share[q]); dg.instanceCount = Math.floor(120 * share[q]); },
  };
}
