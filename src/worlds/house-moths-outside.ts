/** The night round the Moth Nursery: the branch it hangs from, frosted leaves, snow, and other small lights far down in the tree. Wide windows see only the corners of it, tall ones a great deal. */
import * as THREE from 'three';
import { U, noise, rng } from '../art';
import { at, clamp } from '../actors-kit';
import { BARK, K, NOISE, PLAIN, Stuff, WOOD_Y, WOOL, nookMat, rbox, sheet, taper, type V3 } from './house-moths-kit';

const sky = () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(300, 190).translate(11, 4, -46), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
  fragmentShader: /* glsl */ `varying vec3 vW; uniform float uTime; ${NOISE} float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 3.0) + 0.15 * vn(p * 4.3); }
    void main(){ vec2 p = vW.xy; float h = (p.y + 34.0) / 78.0; vec3 c = mix(vec3(0.34, 0.17, 0.34), vec3(0.09, 0.08, 0.27), smoothstep(0.0, 0.55, h)); c = mix(c, vec3(0.022, 0.03, 0.115), smoothstep(0.45, 1.05, h));
      float cl = smoothstep(0.42, 0.75, fb(vec2(p.x * 0.045 + uTime * 0.006, p.y * 0.13))); c = mix(c, vec3(0.36, 0.22, 0.42), cl * 0.42 * smoothstep(0.95, 0.15, h)); float sea = fb(vec2(p.x * 0.07 - uTime * 0.008, p.y * 0.2 + 9.0)); c = mix(c, mix(vec3(0.20, 0.11, 0.30), vec3(0.62, 0.34, 0.46), sea), smoothstep(-13.0, -26.0, p.y + 7.0 * sea) * 0.8);
      vec2 s = p * 0.62, id = floor(s); float r = h21(id); vec2 q = fract(s) - 0.5 - 0.6 * (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5); c += vec3(0.85, 0.9, 1.0) * smoothstep(0.10 * r, 0.0, length(q)) * step(0.72, r) * (0.65 + 0.35 * sin(uTime * (1.0 + r) + r * 40.0)) * smoothstep(0.25, 0.6, h) * (1.0 - cl);
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); o.renderOrder = -10; return o; };

function wood(s: Stuff) {
  const bark = (_x: number, y: number, _z: number, c: THREE.Color) => { c.set(0x5a3c56).lerp(K(0x8a94c8), 0.16 + 0.24 * noise(_x * 0.9, y * 1.3)); };
  // One great bough, the stalk of the gall, and creepers wound about it.
  s.add(taper([[-24, 13.2, -7], [-10, 15.4, -4.5], [2, 14.6, -3], [11, 14.9, -2.6], [21, 16.6, -4], [34, 15.6, -8]], u => 1.35 - 0.5 * Math.abs(u - 0.35) + 0.1 * Math.sin(u * 40), 60, 10), bark, BARK);
  s.add(taper([[5, 14.6, -3], [7, 17.6, -2.4], [6, 21, -3], [8.5, 25, -5]], u => 0.62 - 0.4 * u, 22, 7), bark, BARK); s.add(taper([[17, 15.8, -3.6], [18.5, 19, -4], [22, 22, -5], [23, 27, -7]], u => 0.55 - 0.35 * u, 22, 7), bark, BARK); s.add(taper([[-1, 14.8, -3], [-3.4, 12.8, -1], [-3.6, 10.4, 0], [-2.9, 8.7, 0.3]], u => 0.3 - 0.24 * u, 16, 6), bark, BARK); s.add(taper([[22, 16.4, -4], [25.6, 13.6, -2], [25.8, 11, -0.6], [24.8, 9.1, 0]], u => 0.3 - 0.24 * u, 16, 6), bark, BARK);
  s.add(taper([[11.2, 14.4, -2.6], [10.6, 12.6, -2.3], [11.3, 11.3, -2.1], [11, 10.5, -2.2], [11, 9.95, -2.2]], u => (u < 0.7 ? 0.42 : 0.42 + (u - 0.7) * 4.6), 22, 10), bark, BARK);
  for (const p of [0, 2.1, 4.2]) s.add(taper(Array.from({ length: 16 }, (_, i): V3 => { const u = i / 15; return [11 + Math.cos(p + u * 8) * (0.5 + 0.35 * u ** 4), 14 - u * 3.9, -2.3 + Math.sin(p + u * 8) * 0.5]; }), () => 0.055, 30, 4), 0x5a7a68, WOOD_Y);
  // Roots and trailing threads below, some with a seed that still glows.
  const R = rng(21); for (let i = 0; i < 17; i++) { const x = 1.6 + i * 1.18 + R() * 0.5, y = 3.2 - 5.65 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x - 11) / 12.67, 2.9)), 1 / 2.9) - 0.35, l = 1.2 + R() * (i % 3 ? 2.6 : 6.5), z = 0.3 - R() * 2; s.add(taper([[x, y + 0.5, z], [x + 0.12, y - l * 0.35, z], [x - 0.16, y - l * 0.7, z], [x + 0.05, y - l, z]], u => 0.075 * (1.15 - u), 10, 4), i % 2 ? 0x5a4a68 : 0x4c5a78, WOOD_Y); if (i % 3 === 0) { s.add(at(new THREE.SphereGeometry(1, 10, 8), x + 0.05, y - l - 0.13, z, 0.11, 0.15, 0.11), 0xffb860, PLAIN, 2.2); s.add(at(new THREE.ConeGeometry(0.12, 0.1, 7), x + 0.05, y - l + 0.03, z), 0x5a7a68); } }
  // Snow has settled on the bough and along the top of the gall.
  const snow = (_x: number, y: number, _z: number, c: THREE.Color) => c.set(0xb9c6f0).multiplyScalar(0.82 + 0.2 * noise(_x * 2, y * 2)); s.add(taper([[-20, 15.0, -6], [-10, 16.4, -4.2], [2, 15.62, -2.7], [9, 15.72, -2.3]], u => 0.62 * Math.sin(Math.min(1, u * 1.02) * 3.1) ** 0.4 * (0.75 + 0.25 * Math.sin(u * 60)), 46, 7), snow, WOOL); s.add(taper([[12.5, 15.85, -2.6], [21, 17.2, -3.8], [31, 16.8, -7]], u => 0.5 * Math.sin(Math.min(1, u * 1.02) * 3.1) ** 0.4 * (0.75 + 0.25 * Math.sin(u * 50)), 36, 7), snow, WOOL);
}
/** Other galls, far off in the blue, each with one round window and snow on its roof. */
function neighbours(s: Stuff) {
  for (const [x, y, z, k] of [[-3.5, -14.6, -26, 1.5], [8.8, -18.6, -34, 1.9], [19.5, -14.8, -30, 1.5], [29, -20, -34, 2], [-15, 9.5, -30, 1.8], [39, 9, -32, 2], [1, 28, -32, 1.7], [14.5, -26, -32, 1.6]] as const) s.within(x, y, z, () => {
    s.add(at(new THREE.SphereGeometry(1, 16, 9), 0, 0, 0, 1.3, 1.1, 1), (_x, b, _z, c) => c.set(0x6a5688).lerp(K(0x9486bc), clamp(b * 0.5 + 0.3, 0, 1))); s.add(taper([[0, 1, 0], [0.2, 4, 0], [-0.2, 9, 0], [0.4, 36, 0]], () => 0.09, 12, 5), 0x5a4a78); s.add(at(new THREE.SphereGeometry(1, 16, 6, 0, 7, 0, 1), 0, 0.09, 0, 1.33, 1.12, 1.03), 0xb4bee8);
    s.add(at(new THREE.CircleGeometry(0.4, 22), 0.12, -0.05, 1.05), 0xffb860, PLAIN, 1.9); s.add(at(new THREE.TorusGeometry(0.42, 0.06, 6, 24), 0.12, -0.05, 1.06), 0x7a5a78); s.add(rbox(0.12, -0.47, 1.05, 0.05, 0.84, 0.05, 0.01), 0x7a5a78); s.add(rbox(0.12, -0.08, 1.05, 0.84, 0.05, 0.05, 0.01), 0x7a5a78);
  }, 0, k);
}
/** Leaves in the frost, all of one cut. `n`th cluster: x, y, z, spread, how many. */
const CLUMPS: [number, number, number, number, number][] = [[-2.6, 9.2, 0.6, 1.5, 26], [0.2, 11.2, 0, 1.8, 24], [-4.6, 12.6, -1.5, 2.2, 26], [24.4, 9.6, 0.4, 1.5, 26], [21.6, 11.6, -0.4, 1.8, 24], [26.6, 13, -1.8, 2.2, 26], [6.6, 18.5, -2.6, 2.4, 34], [16.6, 19.4, -3.6, 2.6, 34], [11, 23.5, -5, 3.4, 40], [-6, 19, -5, 3.4, 40], [27, 21, -6, 3.4, 36], [10.6, 13.1, -1.4, 1.0, 14], [-1.6, -2.4, 0.2, 1.2, 14], [23.6, -2.3, 0.2, 1.2, 14]];
function leaves() {
  const g = sheet(2, 5, (u, v) => { const a = (u * 2 - 1) * 0.24 * Math.pow(Math.sin(Math.min(1, v * 1.02) * 3.14), 0.7); return [a, v * 0.86, Math.abs(a) * 0.5 - 0.16 * v * v]; }), n = CLUMPS.reduce((a, c) => a + c[4], 0), m = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  m.onBeforeCompile = sh => { sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL; uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position.xy; { float a = instanceMatrix[3].x * 1.7 + instanceMatrix[3].y; transformed.z += position.y * position.y * 0.14 * sin(uTime * 1.2 + a); transformed.x += position.y * 0.05 * sin(uTime * 1.7 + a * 1.3); }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float w = 0.24 * pow(max(0.001, sin(min(1.0, vL.y / 0.86) * 3.14)), 0.7), e = abs(vL.x) / max(w, 0.01); float vein = smoothstep(0.10, 0.02, abs(vL.x)) * 0.3 + 0.24 * step(0.8, sin((vL.y - abs(vL.x)) * 44.0)); diffuseColor.rgb *= 0.8 + vein; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.72, 1.0), smoothstep(0.62, 0.95, e) * 0.62 + 0.12 * vein); }').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.24, 0.27, 0.42);'); }; m.customProgramCacheKey = () => 'nookleaf';
  const o = new THREE.InstancedMesh(g, m, n), R = rng(77), p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), M = new THREE.Matrix4(), c = new THREE.Color(), hue = [0x3f6f74, 0x4a6488, 0x5a5a8c, 0x8a4a62, 0x37788a]; let i = 0;
  for (const [x, y, z, r, k] of CLUMPS) for (let j = 0; j < k; j++) { const a = j * 2.4, d = Math.sqrt((j + 0.5) / k) * r; p.set(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.66, z + (R() - 0.5) * r); e.set(R() * 1.1 - 0.3, R() * 1.6 - 0.8, a - 1.57 + (R() - 0.5) * 1.3 + (y < 0 ? 0 : Math.PI * 0.12)); q.setFromEuler(e); s.setScalar((0.95 + R() * 0.75) * (r > 2 ? 1.35 : 1)); o.setMatrixAt(i, M.compose(p, q, s)); o.setColorAt(i, c.set(hue[Math.floor(R() * hue.length)]).multiplyScalar(0.75 + R() * 0.4)); i++; }
  o.computeBoundingSphere(); return o;
}
/** Snow falls outside only: the flakes keep behind the gall. */
function snow() {
  const n = 170, p = new Float32Array(n * 3), R = rng(5); for (let i = 0; i < n; i++) p.set([R() * 74 - 26, R() * 56 - 20, -9 - R() * 16], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(11, 5, -15), 70);
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uH: SIZE }, vertexShader: 'uniform float uTime, uH; void main(){ vec3 p = position; float s = fract(position.x * 7.31); p.y = mod(p.y + 20.0 - uTime * (0.7 + s * 0.6), 56.0) - 20.0; p.x += sin(uTime * 0.5 + s * 30.0) * 0.8; vec4 m = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = (0.07 + 0.10 * s) * uH / -m.z; }', fragmentShader: 'void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(0.78, 0.84, 1.0, smoothstep(1.0, 0.3, d) * 0.6); }' })); return o;
}
/** Pixels to a unit at distance one; the scenery keeps it up to date. */
export const SIZE = { value: 1250 };
export function outside() {
  const group = new THREE.Group(), s = new Stuff(), m = nookMat({}, { key: 'out' }); wood(s); neighbours(s); group.add(sky(), s.mesh(m, false, false), leaves(), snow()); return group;
}
