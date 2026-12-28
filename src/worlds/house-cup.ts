/** P of World 3, The Cup: the hill that is not a hill. He stands on the foot of an upturned cup in the middle of the sea; somebody has stretched a tea towel over it. The higher he bounces, the more he sees. The china and the towel are in house-cup-china.ts, all the rest of the world in house-cup-view.ts. */
import * as THREE from 'three';
import type { Look, Scenery } from '../contracts';
import { extras } from './house-kit';
import { china, cupMat, ladder, lamps, springing, towel } from './house-cup-china';
import { horizon, panorama } from './house-cup-view';
import { C, PLAIN, Stuff } from './house-two-kit';

const LOOK: Partial<Look> = { key: [0xcfe8e0, 0xffe0b8], keyPower: [1.15, 1.35], back: [0xff7a6a, 0xff9a80], backPower: [1.0, 1.1], sky: [0x6ac0a8, 0x90d0b8], ground: [0xc84a58, 0xd8605a], hemiPower: [0.62, 0.72], fog: [500, 900], bloom: 0.5, bloomAt: 1.05, corners: 0.68, exposure: 1.06 };
const eye = { camera: null as THREE.PerspectiveCamera | null };
export function createScenery(): Scenery { return { group: new THREE.Group(), horizon, look: LOOK, update(_f, camera) { eye.camera = camera; }, setQuality() {} }; }
/** A ring of light that runs out over the china with each landing. */
function rings() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 6.2).rotateX(-Math.PI / 2).translate(7, 0.07, -0.1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 9 }, uX: { value: 7 }, uN: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform float uT, uX, uN; void main(){ float d = length((vP.xz - vec2(uX, 0.0)) * vec2(1.0, 1.35)), r = uT * 9.0, k = exp(-pow((d - r) * 2.6, 2.0)) + 0.5 * exp(-pow((d - r * 0.62) * 3.0, 2.0)); float in01 = smoothstep(7.1, 6.8, length((vP.xz - vec2(7.0, -0.1)) / vec2(1.0, 0.42))); vec3 c = mix(vec3(1.0, 0.55, 0.30), vec3(1.0, 0.92, 0.70), uN / 7.0); gl_FragColor = vec4(c * k * in01 * exp(-uT * 2.4) * (0.35 + 0.09 * uN), 1.0); }` })); m.renderOrder = 3; return m;
}
export function createExtras() {
  const group = new THREE.Group(), mat = cupMat(), s = new Stuff(); china(s); ladder(s); const cup = s.mesh(mat), cloth = towel(mat), far = panorama(mat), ring = rings(), u = (ring.material as THREE.ShaderMaterial).uniforms; group.add(cup, cloth, far.group, ring); const warm = C(0xffb060), rose = C(0xff7a6a);
  void PLAIN; return extras(group, (st, f) => {
    const q = st.house!.cup!, dt = Math.min(f.dt, 0.05); springing(q, f.hx, f.hy, st.grounded); if (eye.camera) far.update(eye.camera, Math.max(0, f.hy), q.seen, dt); u.uT.value = q.since; u.uX.value = q.at; u.uN.value = q.n; ring.visible = q.since < 2;
    lamps.set(0, 0.95, 2.1, -0.2, 1.3 * (1 + 0.05 * Math.sin(f.time * 11)), warm); lamps.set(1, 7, -13.0, 9, 5, rose); lamps.set(2, 16, -12, 6, 3, rose);
  }, { reset() { far.reset(); } });
}
