/** The Snoring Downs: soft hills under patchwork, at moonrise, with something enormous asleep beneath. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { U, lifeAt } from '../art';
import { Chunks, Glows, HAZE, Mesher } from '../scenery-kit';
import { glowCards } from '../scenery-sky';
import { AIR, Cloths, MIST, airy, clothMat } from './downs-cloth';
import { lay, yarn, type Bags } from './downs-land';
import { WAKE, lint, mistSea, sky, veils } from './downs-sky';

/** Puts what stands on breathing far hills into shared meshes, each corner knowing how its hill breathes. */
function ride(list: Bags['tucked'], pick: 'wood' | 'glow', mat: THREE.Material, into: THREE.Object3D, size: number) {
  const by = new Map<number, { m: Mesher; b: number[] }>();
  for (const t of list) { const src = t[pick].at(0), k = Math.floor(t.x / size), d = by.get(k) ?? { m: new Mesher(), b: [] as number[] }; by.set(k, d); for (const a of ['p', 'n', 'c', 's'] as const) for (const v of src[a]) d.m[a].push(v); for (let i = 0; i < src.p.length / 3; i++) d.b.push(t.lift[0], t.lift[1], 0); }
  for (const { m, b } of by.values()) { if (!m.p.length) continue; const g = m.build(); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(b), 3)); const o = new THREE.Mesh(g, mat); o.matrixAutoUpdate = false; into.add(o); }
}
export function createScenery(): Scenery {
  const group = new THREE.Group(), glows = new Glows(), horizon = HAZE.value, dusk = new THREE.Color(0xd39aa6), warm = new THREE.Color(0xe79a8c), dawn = new THREE.Color(0xf2b487), air = [new THREE.Color(0x4a4a96), new THREE.Color(0x74479a), new THREE.Color(0xd99a9c)], mist = [new THREE.Color(0x7c78bc), new THREE.Color(0xb88cc4), new THREE.Color(0xf0c0a4)]; group.name = 'downs'; horizon.copy(dusk); WAKE.value = 0;
  const b: Bags = { cloth: new Cloths(20), stack: new Cloths(30), far: new Cloths(36), wood: new Chunks(), glow: new Chunks(), glows, tucked: [] }; lay(b);
  const beads = { emissive: 0xffffff, emissiveIntensity: 1.5, roughness: 0.4 };
  const cloth = clothMat(); b.cloth.build(cloth, group); b.stack.build(cloth, group, false); b.far.build(cloth, group, false, false); b.wood.build(airy({ roughness: 0.85 }), group); b.glow.build(airy(beads, { glowByLife: true, glowColor: true, rim: 0.3 }), group, false);
  ride(b.tucked, 'wood', airy({ roughness: 0.9 }, {}, true), group, 90); ride(b.tucked, 'glow', airy({ emissive: 0xffffff, emissiveIntensity: 1.9 }, { glowColor: true }, true), group, 400);
  const blades = yarn(group, airy({ side: THREE.DoubleSide }, { wind: 0.05, parts: true, noFlip: true, rim: 0.1, through: 0.05 }));
  const fluff = lint(); group.add(sky(), mistSea(), veils(), glowCards(glows), fluff); const fg = fluff.geometry as THREE.InstancedBufferGeometry, share = [0.35, 0.65, 1];
  return {
    group, horizon,
    look: { key: [0xb4bfff, 0xffecc8], keyPower: [1.55, 2.5], back: [0xffc49a, 0xffd08a], backPower: [2.2, 2.3], sky: [0x7c8ede, 0xd4def8], ground: [0x5a4580, 0xd0a08c], hemiPower: [1.05, 1.2], fog: [60, 260], bloom: 0.42, exposure: 1.02 },
    update(f) { WAKE.value += (lifeAt(f.hx, f.hy + 1) - WAKE.value) * (1 - Math.exp(-0.7 * f.dt)); const w = WAKE.value, d = U.uDawn.value; horizon.lerpColors(dusk, warm, w).lerp(dawn, d); AIR.value.lerpColors(air[0], air[1], w).lerp(air[2], d); MIST.value.lerpColors(mist[0], mist[1], w).lerp(mist[2], d); },
    setQuality(q) { for (const { m, n } of blades) m.count = Math.floor(n * share[q]); fg.instanceCount = Math.floor(150 * share[q]); },
  };
}
