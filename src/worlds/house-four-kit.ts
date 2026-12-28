/** What the two houses of World 4 share: their light, one material, the garden behind an open door, the way out, and flowers. */
import * as THREE from 'three';
import { U } from '../art';
import type { Look, Scenery } from '../contracts';
import { GRAIN_X, GRAIN_Y, Lamps, NOISE, PLAIN, Stuff, clamp01, rbox, sheet, skin, taper, type Col, type V3 } from './house-two-kit';

export const LEAF = 20, PAINT = 21, EARTH = 22;
export const LOOK: Partial<Look> = { key: [0xffe6b0, 0xfff0c8], keyPower: [1.5, 1.8], back: [0xffd070, 0xffe0a0], backPower: [0.9, 1.1], sky: [0xbfe0a0, 0xe0f0b0], ground: [0x5a4a28, 0x7a6438], hemiPower: [0.62, 0.72], fog: [90, 260], bloom: 0.42, bloomAt: 1.0, corners: 0.66, exposure: 1.0 };
export const scenery = (): Scenery => ({ group: new THREE.Group(), horizon: new THREE.Color(0xb8d060), look: LOOK, update() {}, setQuality() {} });
export const material = (lamps: Lamps, key: string) => skin(lamps, { key, skin: /* glsl */ `
  else if (k == 20.0) { diffuseColor.rgb *= 0.82 + 0.26 * vn(q.xy * 7.0 + q.z * 3.0); }
  else if (k == 21.0) { float g = vn(vec2(q.x * 7.0, q.y * 0.8)), f = vn(q.xy * vec2(3.0, 1.6) + 9.0), chip = smoothstep(0.93, 0.95, f + 0.18 * g); diffuseColor.rgb = mix(diffuseColor.rgb * (0.9 + 0.12 * g), vec3(0.30, 0.17, 0.09) * (0.7 + 0.6 * vn(vec2(q.x * 26.0, q.y * 1.4))), chip); }
  else if (k == 22.0) { diffuseColor.rgb *= 0.6 + 0.7 * vn(q.xz * 9.0 + q.y * 5.0); }`, light: 'if (floor(vK.x + 0.5) == 20.0) e += a * vec3(0.9, 1.0, 0.45) * 0.22 * pow(1.0 - abs(dot(n, normalize(vViewPosition))), 1.5);' });

/** The garden, seen through a door or a window: far too bright and out of focus. */
export function garden(w: number, h: number, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(x, y, z), new THREE.ShaderMaterial({ fog: false, uniforms: { uTime: U.uTime, uSize: { value: new THREE.Vector2(w, h) } }, vertexShader: 'varying vec2 vP; uniform vec2 uSize; void main(){ vP = (uv - vec2(0.5, 0.0)) * uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 vP; uniform float uTime; uniform vec2 uSize; ${NOISE}
    void main(){ float v = vP.y / uSize.y; vec3 c = mix(vec3(0.20, 0.36, 0.08), vec3(0.98, 0.84, 0.42), smoothstep(0.05, 0.95, v + 0.25 * vn(vP * 0.35)));
      for (int i = 0; i < 2; i++) { float s = i == 0 ? 0.75 : 0.42; vec2 p = vP * s + float(i) * 7.3 + vec2(0.06 * sin(uTime * 0.4 + float(i)), 0.0), id = floor(p); vec2 o = fract(p) - 0.5 - 0.34 * (vec2(h21(id), h21(id + 5.0)) - 0.5); float r = 0.22 + 0.2 * h21(id + 3.0), d = smoothstep(r, r * 0.72, length(o)), t = h21(id + 9.0); vec3 b = t < 0.34 ? vec3(0.62, 0.80, 0.16) : t < 0.6 ? vec3(1.0, 0.90, 0.55) : t < 0.8 ? vec3(0.98, 0.42, 0.22) : vec3(0.36, 0.56, 0.14); c = mix(c, b, d * 0.42 * step(0.3, h21(id + 13.0))); }
      gl_FragColor = vec4(c * c * 0.62, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.renderOrder = -1; return m;
}
/** The way out: a mouse's door in the skirting, for his size. */
export function door(mat: THREE.Material, z = -1.3) {
  const group = new THREE.Group(), s = new Stuff(), leaf = new Stuff(), w = 0.52, o = new THREE.Shape(); group.position.set(0.12, 0, z); group.rotation.y = 0.55;
  o.moveTo(-w, 0); o.lineTo(-w, 1.25); o.absarc(0, 1.25, w, Math.PI, 0, true); o.lineTo(w, 0); const rim: V3[] = [[-w - 0.08, 0, 0.05]]; for (let i = 0; i <= 14; i++) { const a = Math.PI - (i / 14) * Math.PI; rim.push([Math.cos(a) * (w + 0.08), 1.25 + Math.sin(a) * (w + 0.08), 0.05]); } rim.push([w + 0.08, 0, 0.05]);
  s.within(0.7, 0, 0, () => { s.add(taper(rim, () => 0.1, 50, 8), 0x8a4a22, GRAIN_Y); s.within(0, 2.05, 0.08, () => flower(s, 0.2, 9, 0xf0442c, 0xffc83a)); });
  const glow = new THREE.Mesh(new THREE.ShapeGeometry(o, 16).translate(0.7, 0, 0), new THREE.MeshBasicMaterial({ color: 0xffd880, fog: false })); const hinge = new THREE.Group(); hinge.position.set(0.7 - w, 0, 0.03);
  leaf.within(w, 0, 0, () => { leaf.add(new THREE.ExtrudeGeometry(o, { depth: 0.06, bevelEnabled: false, curveSegments: 16 }), 0x3f64a8, PAINT); for (const y of [0.35, 1.2]) leaf.add(rbox(0, y, 0.09, w * 1.8, 0.12, 0.05, 0.02), 0x33528e, GRAIN_X); leaf.add(new THREE.SphereGeometry(0.075, 12, 9).translate(w - 0.16, 0.82, 0.13), 0xf0b85a, PLAIN, -0.8); }); hinge.add(leaf.mesh(mat)); group.add(s.mesh(mat), glow, hinge);
  return { group, update(done: number, push: number) { hinge.rotation.y = -0.25 - 1.5 * done - 0.4 * clamp01(push); } };
}

// ------------------------------------------------------------------ what grows
const Q = new THREE.Color();
/** A flower seen from the front, its middle at the origin. */
export function flower(s: Stuff, r: number, n: number, petal: number, heart: number, wide = 1.25, cup = 0.18) {
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2, k = (Math.PI / n) * wide; s.add(sheet(4, 5, (u, v) => { const l = 0.16 + 0.84 * v, half = k * Math.pow(Math.sin(Math.PI * (0.12 + 0.8 * v)), 0.7) * (1 - 0.35 * v), b = a + (u - 0.5) * 2 * half; return [Math.cos(b) * l * r, Math.sin(b) * l * r, r * (cup * v * v + 0.05 * (i % 2) + 0.06 * Math.cos((u - 0.5) * 3))]; }), (x, y, _z, c) => { const d = Math.hypot(x, y) / r; c.set(petal).lerp(Q.set(heart), clamp01(0.5 - d) * 0.8); if (d > 0.8) c.lerp(Q.set(0xffffff), 0.12); }, LEAF, 0.05); }
  s.add(new THREE.SphereGeometry(r * 0.27, 16, 10).scale(1, 1, 0.55).translate(0, 0, r * 0.08), (x, y, _z, c) => { c.set(heart).multiplyScalar(0.72 + 0.4 * ((Math.floor(x * 40 / r) + Math.floor(y * 40 / r)) & 1)); }, PLAIN);
}
/** One leaf from its foot to its tip, bending over. */
export const leafy = (s: Stuff, x: number, y: number, z: number, to: V3, w: number, low = 0x3a7a24, high = 0xb4d846) => { const g = sheet(10, 4, (u, v) => { const e = v * 2 - 1, k = w * Math.pow(Math.sin(Math.PI * clamp01(0.06 + u * 0.92)), 0.8); return [x + to[0] * u + e * k * 0.35, y + to[1] * Math.sin(u * 1.9) / Math.sin(1.9) - 0.12 * k * e * e, z + to[2] * u + e * k]; }); s.add(g, (_x, yy, zz, c) => { c.set(low).lerp(Q.set(high), clamp01((yy - y) / Math.max(0.3, Math.abs(to[1])) * 0.7 + 0.25)); if (Math.abs(zz - z - to[2] * 0.5) < 0.04) c.lerp(Q.set(0xf0ffb0), 0.4); }, LEAF); };
export const stem = (s: Stuff, pts: V3[], r = 0.07, c: Col = 0x5a9a34) => s.add(taper(pts, u => r * (1.15 - 0.4 * u), 24, 8), c, LEAF);
