/** Level 3 of world 1, The Old Sorting House: a tall wooden post office at dusk, buried in letters nobody has delivered. */
import * as THREE from 'three';
import { U, lifeAt } from '../art';
import type { Scenery } from '../contracts';
import { HAZE, leafMaps, sceneMat } from '../scenery-kit';
import { glowCards } from '../scenery-sky';
import { beams } from './nest-sky';
import { RUN, doves, dust, runs, sky } from './sorting-air';
import { dress } from './sorting-dress';
import { floors, roof, town } from './sorting-house';
import { Bag, Chunks, Glows, Holes, holeMat, paperMat, woodMat, type House } from './sorting-kit';

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HAZE.value, dusk = new THREE.Color(0xb0605c), dawn = new THREE.Color(0xf2a468); horizon.copy(dusk); group.name = 'sorting';
  const b: House = { near: new Bag(36), air: new Bag(44), mid: new Bag(48), back: new Bag(64), far: new Bag(90), holes: new Holes(), deepHoles: new Holes(), backHoles: new Holes(), paper: new Chunks(40, true), leaf: new Chunks(48, true), glows: new Glows(), perches: [], runs: [] };
  floors(b); town(b); roof(b); dress(b);
  const wood = woodMat({ rim: 0.24 }); b.near.build(wood, group, true); b.air.build(wood, group, false); b.mid.build(woodMat({ haze: 0.24, rim: 0.14 }), group, false); b.back.build(woodMat({ haze: 0.5, rim: 0.2 }), group, false, false); b.far.build(woodMat({ far: true, rim: 0.3 }), group, false, false);
  b.holes.build(holeMat(), group); b.deepHoles.build(holeMat(0.26), group); b.backHoles.build(holeMat(0.54), group);
  b.paper.build(paperMat(), group, false); b.leaf.build(sceneMat({ ...leafMaps(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7 }, { sway: true, noFlip: true, rim: 0.4, through: 0.12 }), group);
  const air = dust(), dg = air.mesh.geometry as THREE.InstancedBufferGeometry;
  group.add(sky(), runs(b), doves(b), glowCards(b.glows), air.mesh, beams([[17, 10, -7, 11, 4, 1.4], [30, 11, -7, 12, 4, 1.5], [40, 10, -7, 11, 3.4, 1.2], [52, 13, -7, 9, 3, 1.6], [73, 12.4, -2.6, 11.5, 0.2, 2.8], [94, 14, -7, 12, 4, 2.2], [103.4, 13, -6, 18, 0.6, 1.8], [118, 18, -7, 11, 4, 2.2], [139, 20, -7, 11, 4, 2], [152, 21, -7, 12, 4, 2.2], [165, 21, -7, 12, 3, 1.7], [179, 23, -7.2, 9, 5, 3.4]]));
  const share = [0.35, 0.65, 1]; let run = 0;
  return {
    group, horizon,
    look: { key: [0x9fc0f2, 0xffdcae], keyPower: [1.55, 2.55], back: [0xff9468, 0xffbe80], backPower: [1.8, 2.8], sky: [0x5688b4, 0xd6e4ff], ground: [0x46385a, 0xc8875a], hemiPower: [1.1, 1.2], fog: [40, 210], bloom: 0.5, exposure: 1.04 },
    update(f) { horizon.lerpColors(dusk, dawn, U.uDawn.value); run += (Math.max(lifeAt(f.hx, f.hy + 1), U.uDawn.value) - run) * (1 - Math.exp(-1.5 * f.dt)); RUN.value += f.dt * run; },
    setQuality(q) { dg.instanceCount = Math.floor(air.many * share[q]); },
  };
}
