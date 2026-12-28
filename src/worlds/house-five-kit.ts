/** What the two houses of World 5 share: their light, the afternoon behind the window, baskets, and cloth. */
import * as THREE from 'three';
import { U } from '../art';
import type { Look, Scenery } from '../contracts';
import { C, CLOTH, GRAIN_X, GRAIN_Y, NOISE, PLAIN, Stuff, clamp01, rbox, sheet, taper, type V3 } from './house-two-kit';

export const LOOK: Partial<Look> = { key: [0xffdcb0, 0xffe6c0], keyPower: [1.4, 1.65], back: [0x9ab8ff, 0xc8d8ff], backPower: [0.8, 0.95], sky: [0xa8c4f0, 0xd8e4ff], ground: [0x6a4a38, 0x86604a], hemiPower: [0.6, 0.7], fog: [90, 260], bloom: 0.4, bloomAt: 1.0, corners: 0.66, exposure: 1.0 };
export const scenery = (): Scenery => ({ group: new THREE.Group(), horizon: new THREE.Color(0xe8b088), look: LOOK, update() {}, setQuality() {} });
export const PAIR: [number, number][] = [[0xfff4e2, 0xd9523c], [0xfff4e2, 0x4f82bd], [0xf3bd48, 0xfff4e2], [0x6aa79a, 0xfff4e2], [0xf0a48c, 0xfff4e2]];
/** Late afternoon over the clouds, seen through a window. */
export function sky(w: number, h: number, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(x, y, z), new THREE.ShaderMaterial({ fog: false, uniforms: { uTime: U.uTime, uSize: { value: new THREE.Vector2(w, h) } }, vertexShader: 'varying vec2 vP; uniform vec2 uSize; void main(){ vP = (uv - vec2(0.5, 0.0)) * uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 vP; uniform float uTime; uniform vec2 uSize; ${NOISE}
    void main(){ float v = vP.y / uSize.y; vec3 c = mix(vec3(1.0, 0.70, 0.40), vec3(0.24, 0.50, 0.86), smoothstep(0.1, 0.95, v)); for (int i = 0; i < 2; i++) { float s = i == 0 ? 0.34 : 0.6; vec2 q = vP * vec2(s, s * 1.8) + vec2(uTime * (0.03 + 0.02 * float(i)) + float(i) * 5.0, 0.0); float n = vn(q) * 0.62 + vn(q * 2.4) * 0.26 + vn(q * 5.3) * 0.12, l = vn(q + vec2(0.1, 0.25)) * 0.62 + vn(q * 2.4 + vec2(0.1, 0.25)) * 0.26; c = mix(c, mix(vec3(0.78, 0.66, 0.84), vec3(1.0, 0.94, 0.84), clamp((n - l) * 2.5 + 0.4, 0.0, 1.0)), smoothstep(0.52, 0.60, n) * 0.9); }
      gl_FragColor = vec4(c * c * 0.86, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.renderOrder = -1; return m;
}
/** A window in a frame, round at the top; its middle at x, its sill at y. */
export function frame(s: Stuff, x: number, y: number, z: number, w: number, h: number, c = 0xfff0d8) {
  const rim: V3[] = [[x - w / 2, y, z]]; for (let i = 0; i <= 16; i++) { const a = Math.PI - (i / 16) * Math.PI; rim.push([x + Math.cos(a) * w / 2, y + h - w / 2 + Math.sin(a) * w / 2, z]); } rim.push([x + w / 2, y, z]); s.add(taper(rim, () => 0.13, 60, 8), c, GRAIN_Y); s.add(rbox(x, y - 0.16, z + 0.14, w + 0.5, 0.18, 0.6, 0.05), c, GRAIN_X); s.add(rbox(x, y, z, 0.09, h, 0.09, 0.03), c, GRAIN_Y); s.add(rbox(x, y + h * 0.5, z, w, 0.09, 0.09, 0.03), c, GRAIN_X);
}
/** The wall round such windows: boards from x0 to x1 and y0 to y1, open where they are. */
export function wall(s: Stuff, x0: number, x1: number, y0: number, y1: number, z: number, holes: [x: number, y: number, w: number, h: number][], tone: number[], step = 0.62) {
  const o = new THREE.Shape([new THREE.Vector2(x0, y0), new THREE.Vector2(x1, y0), new THREE.Vector2(x1, y1), new THREE.Vector2(x0, y1)]); for (const [x, y, w, h] of holes) { const p = new THREE.Path(); p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y + h - w / 2); p.absarc(x, y + h - w / 2, w / 2, Math.PI, 0, true); p.lineTo(x + w / 2, y); o.holes.push(p); }
  s.add(new THREE.ShapeGeometry(o, 18).translate(0, 0, z), (_x, _y, _z, c) => { c.set(tone[0]); }, CLOTH); for (let x = x0, i = 0; x < x1; x += step, i++) if (!holes.some(([q, , w]) => Math.abs(x - q) < w / 2 + 0.2)) s.add(rbox(x, y0, z + 0.03, 0.05, y1 - y0, 0.06, 0.02), tone[1 + (i % (tone.length - 1))], GRAIN_Y);
}
/** A basket: its rim at the origin, `w` wide, `h` deep. */
export function basket(s: Stuff, w: number, h: number, d: number, c = 0xd9a45c, lo = 0x9a6230) { const n = 7; for (let k = 0; k < n; k++) { const q = 0.86 + 0.14 * (k / n); s.add(new THREE.CylinderGeometry(1, 0.985, h / n, 40, 1, true).scale((w / 2) * q, 1, (d / 2) * q).translate(0, -h + (k + 0.5) * (h / n), 0), (x, _y, z, o) => { o.set(((Math.round(Math.atan2(z / d, x / w) * 7) + k) & 1) ? c : lo); }, CLOTH); } s.add(new THREE.CylinderGeometry((w / 2) * 0.86, (w / 2) * 0.86, 0.06, 30).scale(1, 1, d / w).translate(0, -h + 0.03, 0), lo, CLOTH); s.add(new THREE.TorusGeometry(1, 0.055, 8, 44).rotateX(Math.PI / 2).scale(w / 2, 1.2, d / 2), 0xe8b878, GRAIN_X); }
/** A piece of striped cloth, hung by its upper edge from x, y, z. */
export function washing(s: Stuff, x: number, y: number, z: number, w: number, h: number, pair: [number, number], n = 6, seed = 0) { s.add(sheet(n * 4, 8, (u, v) => [x + (u - 0.5) * w * (1 + 0.04 * v), y - v * h - 0.05 * Math.sin(u * 9 + seed), z + 0.09 * Math.sin(u * n * 2.1 + seed) * (0.35 + v)]), (px, _y, _z, c) => { c.set(pair[Math.floor(((px - x) / w + 0.5) * n + 0.001) & 1 ? 1 : 0]); }, CLOTH, 0.03); for (const e of [-0.42, 0.42]) peg(s, x + e * w, y + 0.04, z + 0.05, 0.26); }
export function peg(s: Stuff, x: number, y: number, z: number, h: number, rz = 0) { s.within(x, y, z, () => { for (const e of [-1, 1]) s.add(rbox(e * h * 0.13, -h * 0.62, 0, h * 0.17, h, h * 0.26, 0.02), 0xc8935a, GRAIN_Y); s.add(new THREE.TorusGeometry(h * 0.15, h * 0.035, 6, 14).translate(0, h * 0.02, h * 0.14), 0xd0d8dc, PLAIN, -0.85); }, 0, 1, rz); }
export { C, clamp01 };
