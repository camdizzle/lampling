/** Shared helpers for the creatures: rim-lit materials that stay readable at dusk and at dawn. */
import * as THREE from 'three';
import { U } from './art';

export const damp = (a: number, b: number, rate: number, dt: number) => a + (b - a) * (1 - Math.exp(-rate * dt));
export const clamp = THREE.MathUtils.clamp;
export const smooth = THREE.MathUtils.smoothstep;

export interface RimOpts { /** light edge against the dusk */ rim: THREE.ColorRepresentation; power?: number; /** how far edges darken against the bright dawn, 0..1 */ edge?: number; /** always-on fill so shapes never sink into the dark */ fill?: number }
/** Fresnel edge: lit at dusk, inked at dawn. Creatures ignore the life map on purpose, so they always stand out. */
export function rimmed<T extends THREE.MeshStandardMaterial>(m: T, o: RimOpts): T {
  const uRim = { value: new THREE.Color(o.rim) };
  m.onBeforeCompile = sh => {
    sh.uniforms.uDawn = U.uDawn; sh.uniforms.uRim = uRim;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uDawn; uniform vec3 uRim;')
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { float f = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), ${(o.power ?? 2.6).toFixed(2)});
          float up = 0.35 + 0.65 * smoothstep(-0.5, 0.7, normal.y);
          totalEmissiveRadiance += diffuseColor.rgb * ${(o.fill ?? 0.1).toFixed(3)} + uRim * f * up * mix(1.0, 0.15, uDawn);
          diffuseColor.rgb *= 1.0 - f * uDawn * ${(o.edge ?? 0.6).toFixed(3)}; }`);
  };
  m.customProgramCacheKey = () => `rim${o.power ?? 2.6}|${o.edge ?? 0.6}|${o.fill ?? 0.1}`;
  return m;
}
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, shadow = true) => { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = false; return o; };
/** Bake a transform into a geometry. */
export function at(g: THREE.BufferGeometry, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  return g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
}
