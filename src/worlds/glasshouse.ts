/** The Drowned Glasshouse: a huge conservatory adrift in the evening, knee-deep in shining rain. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { U } from '../art';
import { Chunks, Glows, HAZE, leafMaps } from '../scenery-kit';
import { glowCards } from '../scenery-sky';
import { cloudSea, glazing, mirror, mist, shafts, sky, waterfalls, weather } from './glasshouse-air';
import { floors, garden } from './glasshouse-garden';
import { distant, house } from './glasshouse-house';
import { mat, readPools, type Bags } from './glasshouse-kit';

export function createScenery(): Scenery {
  const group = new THREE.Group(), glows = new Glows(), horizon = HAZE.value, dusk = new THREE.Color(0xb48a3c), dawn = new THREE.Color(0xe79c58); horizon.copy(dusk); readPools();
  const bag = (n: number): Bags => ({ stone: new Chunks(n), iron: new Chunks(n), flora: new Chunks(n), leaf: new Chunks(n, true), glow: new Chunks(48), glows, glass }), glass: Bags['glass'] = [], b = bag(15), n = bag(24), f = { solid: new Chunks(70), glow: new Chunks(400), glows };
  floors(b); house(n, f); garden(b, n); const falls = distant(f);
  const leafy = { ...leafMaps(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7 };
  const stone = mat({ roughness: 0.82, side: THREE.DoubleSide }, { rim: 0.2 }), iron = mat({ roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }, { rim: 0.4 }), flora = mat({ side: THREE.DoubleSide, roughness: 0.6 }, { sway: true, noFlip: true, rim: 0.12, through: 0.1 });
  const leaf = mat(leafy, { sway: true, noFlip: true, rim: 0.3, through: 0.13 }), glow = mat({ emissive: 0xffffff, emissiveIntensity: 1.6, roughness: 0.5, side: THREE.DoubleSide }, { sway: true, glowByLife: true, glowColor: true, rim: 0.2 });
  // Only what stands near the hero casts shadows; the nave behind is lit by the evening alone.
  for (const [k, cast] of [[b, true], [n, false]] as const) { k.stone.build(stone, group, cast); k.iron.build(iron, group, cast); k.flora.build(flora, group, cast); k.leaf.build(leaf, group, cast); k.glow.build(glow, group, false); }
  f.solid.build(mat({ side: THREE.DoubleSide }, { deep: 0.62, rim: 0.3 }), group, false, false);
  f.glow.build(mat({ emissive: 0xffffff, emissiveIntensity: 1.5, side: THREE.DoubleSide }, { glowColor: true, deep: 0.3 }), group, false, false);
  const beams: [number, number, number, number][] = [[-7, -1, -4.2, 13], [4, -1, -4.4, 14], [15, -2.5, -3, 13], [23, 0, -4.4, 14], [36, -4, -3, 17], [53, -4, -3, 17], [61, 0, -4.4, 14], [75, 2, -4.4, 14], [87, -5, -3, 19], [101, -5, -3, 24], [110, 7, -4.4, 14], [117.5, -4, -3, 24], [133, 12, -4.4, 13], [147, -4, -3, 24], [155, 8, -4.4, 15], [166, 10, -3, 28], [176, 27, -4.4, 14], [187, 25, -3, 17], [200, 28, -3, 15], [207, 32, -4.4, 12]];
  const w = weather(); group.add(sky(), cloudSea(), waterfalls(falls), mist(), glazing(glass), mirror(), shafts(beams), glowCards(glows), w.rain, w.spores, w.petals);
  const share = [0.35, 0.65, 1], all = [[w.rain, 260], [w.spores, 170], [w.petals, 110]] as const;
  return {
    group, horizon,
    look: { key: [0x9fc4ff, 0xffe6b0], keyPower: [1.7, 2.6], back: [0xd8c860, 0xffc870], backPower: [2.1, 2.8], sky: [0x5c93b8, 0xbfe6dc], ground: [0x1f4a55, 0x8a9a5c], hemiPower: [1.15, 1.5], fog: [38, 230], bloom: 0.48, exposure: 1.05 },
    update() { horizon.lerpColors(dusk, dawn, U.uDawn.value); },
    setQuality(q) { for (const [m, n] of all) (m.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.floor(n * share[q]); },
  };
}
