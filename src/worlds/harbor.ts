/** Kite Harbor: a timber town on tall chalk stacks, strung with kites, above a racing sea of cloud. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { U, lifeAt } from '../art';
import { Chunks, Glows, HAZE, sceneMat } from '../scenery-kit';
import { glowCards } from '../scenery-sky';
import { hazed, needleMaps, type Bags } from './harbor-kit';
import { kites, pinwheels } from './harbor-kites';
import { VANE, backdrop, flora, fleet, grass, town, vaneGeometry, vaneMat, type Scatter } from './harbor-land';
import { WAKE, blown, cloudSea, scud, sky } from './harbor-sky';

export function createScenery(): Scenery {
  const group = new THREE.Group(), glows = new Glows(), horizon = HAZE.value, dusk = new THREE.Color(0xd98474), dawn = new THREE.Color(0xf0bd84); group.name = 'harbor'; horizon.copy(dusk); WAKE.value = 0;
  const sc: Scatter = { kites: [], pins: [] }, b: Bags = { rock: new Chunks(), turf: new Chunks(), wood: new Chunks(), flora: new Chunks(), cloth: new Chunks(), leaf: new Chunks(40, true), glow: new Chunks(), glows };
  town(b, sc); flora(b);
  const leafy = { ...needleMaps(), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75 };
  b.rock.build(sceneMat({ roughness: 0.95 }), group); b.turf.build(sceneMat({ roughness: 0.95 }, { rim: 0.2 }), group, false); b.wood.build(sceneMat({ roughness: 0.82 }), group);
  b.flora.build(sceneMat({ side: THREE.DoubleSide }, { sway: true, noFlip: true, rim: 0.12, through: 0.08 }), group, false); b.cloth.build(sceneMat({ side: THREE.DoubleSide, roughness: 0.9 }, { sway: true, noFlip: true, rim: 0.1, through: 0.22 }), group, false);
  b.leaf.build(sceneMat(leafy, { sway: true, noFlip: true, rim: 0.3, through: 0.1 }), group); b.glow.build(sceneMat({ emissive: 0xffffff, emissiveIntensity: 1.7, roughness: 0.6 }, { glowByLife: true, glowColor: true, rim: 0.2 }), group, false);
  const blades = grass(group);
  // Background: one solid mesh per stretch, already half awake and sunk in haze.
  const all = new Chunks(70), f: Bags = { rock: all, turf: all, wood: all, flora: all, cloth: all, leaf: new Chunks(70, true), glow: new Chunks(400), glows }; backdrop(f, sc);
  all.build(hazed({ side: THREE.DoubleSide }, { sway: true, through: 0.04 }), group, false, false); f.leaf.build(hazed(leafy, { sway: true, noFlip: true, through: 0.05 }), group, false, false); f.glow.build(sceneMat({ emissive: 0xffffff, emissiveIntensity: 0.85 }, { glowColor: true }), group, false, false);
  const sail = fleet(group), vane = new THREE.Mesh(vaneGeometry(), vaneMat()); vane.position.copy(VANE); group.add(vane);
  const { paper, sparks } = blown(); group.add(sky(), cloudSea(), scud(), kites(sc.kites), pinwheels(sc.pins), glowCards(glows), paper, sparks);
  const pg = paper.geometry as THREE.InstancedBufferGeometry, sg = sparks.geometry as THREE.InstancedBufferGeometry, share = [0.35, 0.65, 1];
  return {
    group, horizon,
    look: { key: [0xb9adff, 0xfff0d2], keyPower: [1.6, 2.5], back: [0xff8f5a, 0xffd08a], backPower: [2.6, 3], sky: [0x7a78d0, 0xbfeaf0], ground: [0x5c3f7c, 0xd8a884], hemiPower: [1, 1.12], fog: [40, 190], bloom: 0.34, exposure: 1 },
    update(fr) { WAKE.value += (lifeAt(fr.hx, fr.hy + 1) - WAKE.value) * (1 - Math.exp(-0.7 * fr.dt)); horizon.lerpColors(dusk, dawn, Math.max(U.uDawn.value, WAKE.value * 0.3)); sail(fr.time); vane.rotation.y = 0.25 + Math.sin(fr.time * 0.5) * 0.3 + Math.sin(fr.time * 1.7) * 0.06; },
    setQuality(q) { for (const { m, n } of blades) m.count = Math.floor(n * share[q]); pg.instanceCount = Math.floor(220 * share[q]); sg.instanceCount = Math.floor(90 * share[q]); },
  };
}
