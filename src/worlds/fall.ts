/** The Falling Wood: one enormous tree at dusk, letting go of all its leaves, gold on blue. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { U } from '../art';
import { Chunks, Glows, HAZE, sceneMat } from '../scenery-kit';
import { glowCards } from '../scenery-sky';
import { Skins, bunch, dimmed, golden, woodMat, type Bags } from './fall-kit';
import { beams, fallingLeaves, mist, paperTrees, sky } from './fall-sky';
import { tree } from './fall-tree';
import { hollow } from './fall-trunk';

/** Where the far boughs go down into the mist. */
const FEET = (): [number, number, number, number][] => [[82, 14.8, -24, 7], [86, 14.2, -23.5, 5], [37, 15, -25, 7], [153, 14.8, -22, 8], [148, 14.2, -22.5, 6], [98, 15, -27, 7], [102, 14.4, -26, 5], [1, 14.6, -22, 7]];

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HAZE.value, dusk = new THREE.Color(0x274f8a), dawn = new THREE.Color(0xe6974e); group.name = 'fall'; horizon.copy(dusk);
  const b: Bags = { wood: new Skins(30), air: new Skins(30), back: new Skins(70), solid: new Chunks(12), glow: new Chunks(30), leaf: new Chunks(30), crown: new Chunks(30, true), dim: new Chunks(70, true), glows: new Glows() };
  tree(b); hollow(b);
  const wood = woodMat(); b.wood.build(wood, group); b.air.build(wood, group, false); b.back.build(woodMat(0.42), group, false, false); b.solid.build(sceneMat({ roughness: 0.8 }, { rim: 0.3 }), group, false);
  b.leaf.build(golden(sceneMat({ side: THREE.DoubleSide, roughness: 0.92 }, { sway: true, noFlip: true, rim: 0.12, through: 0.14 })), group, false);
  b.crown.build(golden(sceneMat({ ...bunch(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.65 }, { sway: true, noFlip: true, rim: 0.45, through: 0.2 })), group, false);
  b.dim.build(dimmed(sceneMat({ ...bunch(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.65 }, { sway: true, noFlip: true, rim: 0.3, through: 0.1 })), group, false, false);
  b.glow.build(sceneMat({ emissive: 0xffffff, emissiveIntensity: 1.5, roughness: 0.6 }, { glowColor: true, rim: 0.1 }), group, false, false);
  // A chunk whose top lies under the lower edge of the picture is not drawn: a box says that sooner than the ball the renderer goes by.
  const parts = group.children.map(o => { const g = (o as THREE.Mesh).geometry; g.computeBoundingBox(); return { o, top: g.boundingBox!.max.y + 0.3, far: g.boundingBox!.min.z }; });
  const falling = fallingLeaves(), fg = falling.geometry as THREE.InstancedBufferGeometry, all = fg.instanceCount;
  group.add(sky(), ...paperTrees(FEET()), mist(), falling, glowCards(b.glows), beams([[6, 17, -9, 26, 1], [30, 17, -9, 26, 0.9], [47, 15, -9, 28, 1], [59, 12, -6, 30, 0.8], [92, 12, -6, 30, 0.8], [108, 15, -9, 28, 1], [134, 12, -6, 30, 0.8], [156.5, 2, -2.6, 36, 1.5], [159.5, 8, -3.2, 32, 1.2], [176, -1, -4.4, 24, 1], [184, -1, -5, 26, 1.1]]));
  return {
    group, horizon,
    look: { away: 1.2, key: [0xa9bcff, 0xffe0b0], keyPower: [1.55, 2.7], back: [0xffd08a, 0xffc070], backPower: [2.5, 3.4], sky: [0x4d78d8, 0xa9c6ff], ground: [0x3a2a5c, 0xc07a48], hemiPower: [1.15, 1.35], fog: [27, 118], bloom: 0.5, corners: 0.66 },
    update(_f, camera) {
      horizon.lerpColors(dusk, dawn, U.uDawn.value); const e = camera.matrixWorld.elements, slope = Math.tan((camera.fov * Math.PI) / 360 + Math.atan2(e[9], e[10])) * 1.04;
      for (const p of parts) p.o.visible = p.top > e[13] - (e[14] - p.far) * slope - 1;
    },
    setQuality(q) { fg.instanceCount = Math.floor(all * [0.35, 0.65, 1][q]); },
  };
}
