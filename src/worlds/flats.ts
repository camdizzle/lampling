/** The Still Flats: a salt plain under a skin of water, by day a few bleached ruins, and in its reflection the same place whole, at night, with the lights on. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { level } from '../level';
import { glints, halos, smoke, specks } from './flats-air';
import { half, type Half } from './flats-house';
import { craftMat } from './flats-kit';
import { beds, land } from './flats-land';
import { noonLight } from './flats-loft';
import { solids } from './flats-solids';
import { WATER, flatsSky, nearGates, shadowSkin, skin } from './flats-water';
import { HORIZON, NOON } from './noon-kit';

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HORIZON.value, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; group.name = 'flats'; horizon.set(0xf6dfc0); WATER.uCalm.value = calm ? 1 : 0; WATER.uDay.value = 1;
  const day = half(false), night = half(true); land(day); land(night); solids(day, night);
  const mat = craftMat({ side: THREE.DoubleSide }), reeds: { m: THREE.InstancedMesh; n: number }[] = [], shade: THREE.Mesh[][] = [[], []];
  const raise = (h: Half, i: number) => {
    const g = new THREE.Group(), near = new THREE.Group(), far = new THREE.Group(); h.near.build(mat, near); h.far.build(mat, far); for (const b of beds(h, mat, level.gates!, level.thorns)) { near.add(b.m); reeds.push(b); }
    for (const o of near.children as THREE.Mesh[]) shade[i].push(o); for (const o of far.children) o.castShadow = o.receiveShadow = false; const air = [halos(h.halos), ...(h.smoke.length ? [smoke(h.smoke)] : []), ...(i ? [noonLight()] : [])]; g.add(near, far, ...air); group.add(g); return { g, air };
  };
  const D = raise(day, 0), N = raise(night, 1), water = skin(), shadows = shadowSkin(), dust = specks(); group.add(flatsSky(), water, shadows, dust, glints(night.halos)); let up = 0;
  const share = [0.4, 0.7, 1], motes = dust.geometry as THREE.InstancedBufferGeometry;
  return {
    group, horizon, look: { ...NOON, away: 1.2, level: 1, bloom: 0.42, fog: [70, 420], corners: 0.88 },
    update(f, camera) {
      const k = calm ? (f.day < 0 ? -1 : 1) : Math.abs(f.day) < 0.02 ? 0.02 : f.day, s = f.day < 0 ? 2 : 1; D.g.scale.y = k; N.g.scale.y = -k; WATER.uDay.value = f.day; nearGates(camera.position.x);
      // Edge on there is only the waterline.
      D.g.visible = N.g.visible = Math.abs(k) > 0.05; water.position.x = shadows.position.x = Math.round(camera.position.x);
      // Only the half that stands upright throws shadows, and only its lamps shine over the water; the other half shines up through it.
      if (s !== up) { up = s; for (const i of [0, 1]) { const own = i === up - 1; for (const o of shade[i]) o.castShadow = own; for (const o of (i ? N : D).air) o.renderOrder = own ? 2 : -2; } }
    },
    setQuality(q) { for (const { m, n } of reeds) m.count = Math.floor(n * share[q]); motes.instanceCount = Math.floor(260 * share[q]); },
  };
}
