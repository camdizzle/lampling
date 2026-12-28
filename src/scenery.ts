/** Everything you cannot touch, and the ground you stand on. */
import * as THREE from 'three';
import type { Scenery } from './contracts';
import { U } from './art';
import { Chunks, Glows, HAZE, leafMaps, sceneMat } from './scenery-kit';
import { flora, grass, land, orchard, readGrounds, type Bags } from './scenery-land';
import { beacon } from './scenery-tree';
import { far } from './scenery-far';
import { cloudSea, drifters, glowCards, mist, shafts, sky, waterfalls } from './scenery-sky';

export function createScenery(): Scenery {
  const group = new THREE.Group(), glows = new Glows(), horizon = HAZE.value, dusk = new THREE.Color(0x9c5a68), dawn = new THREE.Color(0xf08f5c); horizon.copy(dusk);
  const b: Bags = { rock: new Chunks(), turf: new Chunks(), bark: new Chunks(), flora: new Chunks(), leaf: new Chunks(40, true), glow: new Chunks(), glows };
  readGrounds(); land(b); flora(b); orchard(b); beacon(b);
  const maps = leafMaps(), leafy = { ...maps, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7 };
  const solid = sceneMat({ roughness: 0.92 }), turf = sceneMat({ roughness: 0.95 }, { rim: 0.22 });
  b.rock.build(solid, group); b.bark.build(solid, group); b.turf.build(turf, group);
  b.flora.build(sceneMat({ side: THREE.DoubleSide }, { sway: true, noFlip: true, rim: 0.12, through: 0.08 }), group, false);
  b.leaf.build(sceneMat(leafy, { sway: true, noFlip: true, rim: 0.4, through: 0.13 }), group);
  b.glow.build(sceneMat({ emissive: 0xffffff, emissiveIntensity: 1.7, roughness: 0.6 }, { sway: true, glowByLife: true, glowColor: true, rim: 0.2 }), group, false);
  const blades = grass(sceneMat({ side: THREE.DoubleSide }, { wind: 0.1, parts: true, noFlip: true, rim: 0.1, through: 0.06 }), group);

  const f = { solid: new Chunks(70), leaf: new Chunks(70, true), glow: new Chunks(400), glows }, falls = far(f);
  f.solid.build(sceneMat({}, { far: true }), group, false, false); f.leaf.build(sceneMat(leafy, { far: true, sway: true, noFlip: true, through: 0.1 }), group, false, false);
  f.glow.build(sceneMat({ emissive: 0xffffff, emissiveIntensity: 1.6 }, { glowColor: true }), group, false, false);

  const beams: [number, number, number, number][] = [[-7, -1, -3.9, 13], [1, -1, -4.4, 13], [14.5, 0, -4, 12], [23, -1, -4.2, 13], [38, -1, -4.4, 14], [57, 0, -4.1, 13], [90, 2, -4.6, 13], [107, 4, -4, 13], [116, 4, -4.4, 12], [134, 4, -4.2, 12], [156, 5, -4.5, 13], [173, 3, -4, 12], [182, 2, -4, 15], [198, 2, -4.2, 15], [184.5, 17, -4.4, 17], [195.5, 18, -4.3, 17]];
  const { flies, petals } = drifters();
  group.add(sky(), cloudSea(), waterfalls(falls), mist(), shafts(beams), glowCards(glows), flies, petals);
  const share = [0.35, 0.65, 1], fg = flies.geometry as THREE.InstancedBufferGeometry, pg = petals.geometry as THREE.InstancedBufferGeometry;
  return {
    group, horizon,
    update() { horizon.lerpColors(dusk, dawn, U.uDawn.value); },
    setQuality(q) { for (const { m, n } of blades) m.count = Math.floor(n * share[q]); fg.instanceCount = Math.floor(190 * share[q]); pg.instanceCount = Math.floor(170 * share[q]); },
  };
}
