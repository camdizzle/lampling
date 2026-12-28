/** What he stands on in The Cup: the foot of an upturned cup as big as three houses, white with blue pictures on it, and over the hollow in its middle a tea towel, pegged down all round. x runs along the towel, he walks at z = 0. */
import * as THREE from 'three';
import { U } from '../art';
import { CUPS } from '../sim-cup';
import { CLOTH, GRAIN_Y, Lamps, PLAIN, Stuff, THREAD, clamp01, rbox, sheet, skin, taper, type V3 } from './house-two-kit';

const CHINA = 20, TOWEL = 21, MX = 7, /** how deep things are here, for each unit they are wide */ DEEP = 0.42;
export const lamps = new Lamps(3), SPRING = { uAt: { value: 7 }, uDent: { value: 0 } };
/** The pictures on the china, in blue: `a` round it, `h` down from the foot. On the far cup the same ones. */
export const CHINA_GLSL = /* glsl */ `
  float waveBand(float a, float h, float y0, float y1, float n){ float v = (h - y0) / (y1 - y0); if (v < 0.0 || v > 1.0) return 0.0; float u = fract(a * n) - 0.5; vec2 p = vec2(u * 2.0, v * 2.0 - 1.0); float r = length(p * vec2(1.0, 1.0)), g = atan(p.y, p.x), sp = abs(fract(r * 2.6 - g / 6.28318) - 0.5); float curl = smoothstep(0.30, 0.20, sp) * step(r, 0.92); return max(curl, smoothstep(0.86, 0.90, v) + smoothstep(0.14, 0.10, v)); }
  float leaves(float a, float h, float y0, float y1, float n){ float v = (h - y0) / (y1 - y0); if (v < 0.0 || v > 1.0) return 0.0; float u = abs(fract(a * n) - 0.5) * 2.0, e = pow(1.0 - v, 0.55) * 0.96; float d = e - u; return max(smoothstep(0.0, 0.05, d) * smoothstep(0.20, 0.14, d), smoothstep(0.34, 0.40, d) * (0.65 + 0.35 * sin(v * 40.0))); }`;
export const cupMat = () => skin(lamps, { key: 'cup', head: CHINA_GLSL, uniforms: SPRING, vertex: /* glsl */ `if (floor(aK.x + 0.5) == 21.0) { float edge = clamp(1.0 - pow(length((position.xz - vec2(7.0, -0.1)) / vec2(5.0, 2.1)), 2.0), 0.0, 1.0), d = length((position.xz - vec2(uAt, 0.0)) * vec2(1.0, 1.2)); transformed.y -= uDent * edge * (0.75 * exp(-d * d * 0.35) + 0.25 * edge); }`, skin: /* glsl */ `
  else if (k == 20.0) { float a = atan((q.z + 0.1) / ${DEEP.toFixed(2)}, q.x - 7.0) / 6.28318, h = -q.y; h += 0.9 * max(0.0, length(vec2(q.x - 7.0, (q.z + 0.1) / ${DEEP.toFixed(2)})) - 7.16); vec3 blue = vec3(0.012, 0.075, 0.42); float b = 0.0;
    b = max(b, smoothstep(0.05, 0.02, abs(h - 0.35))); b = max(b, smoothstep(0.03, 0.01, abs(h - 0.52)));
    b = max(b, smoothstep(0.08, 0.04, abs(h - 1.75))); b = max(b, waveBand(a, h, 2.2, 5.0, 17.0)); b = max(b, smoothstep(0.08, 0.04, abs(h - 5.4)));
    b = max(b, leaves(a, h, 5.9, 10.4, 34.0)); b = max(b, smoothstep(0.08, 0.04, abs(h - 10.8))); b = max(b, waveBand(a + 0.02, h, 11.4, 15.4, 15.0)); b = max(b, smoothstep(0.10, 0.05, abs(h - 16.2)));
    diffuseColor.rgb = mix(diffuseColor.rgb, blue * (0.8 + 0.5 * vn(vec2(a * 160.0, h * 1.3))), b * 0.94); diffuseColor.rgb *= 0.95 + 0.07 * vn(vec2(a * 40.0, h)); }
  else if (k == 21.0) { vec2 w = (q.xz - vec2(7.0, 0.0)) / 0.62; vec2 f = abs(fract(w) - 0.5) * 2.0; float a = step(0.5, fract(w.x * 0.5)), b = step(0.5, fract(w.y * 0.5)); vec3 red = vec3(0.80, 0.055, 0.03), white = vec3(1.0, 0.92, 0.80); diffuseColor.rgb = mix(white, red, 0.5 * (a + b)); float bl = smoothstep(0.10, 0.06, abs(fract(w.x * 0.25) - 0.5)) + smoothstep(0.10, 0.06, abs(fract(w.y * 0.25) - 0.5)); vec2 t = q.xz * 22.0; diffuseColor.rgb *= (0.94 + 0.06 * sin(t.x) * sin(t.y)) * (0.86 + 0.2 * vn(q.xz * 1.2)); }`,
  light: 'if (floor(vK.x + 0.5) == 20.0) { float rim = pow(1.0 - abs(dot(n, normalize(vViewPosition))), 2.5); e += vec3(1.0, 0.42, 0.34) * 0.55 * smoothstep(0.0, -11.0, vO.y) * a + vec3(0.75, 0.9, 1.0) * rim * 0.16; }' });
const at = (r: number, a: number, y: number): V3 => [MX + Math.cos(a) * r, y, -0.1 + Math.sin(a) * r * DEEP];
const turned = (pts: [number, number][], seg = 96) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg).scale(1, 1, DEEP).translate(MX, 0, -0.1);
/** How far down the sea lies. */
export const SEA = -14;
export function china(s: Stuff) {
  // The foot ring, the shoulder, the bell of it, and the lip that stands in the sea.
  s.add(turned([[4.95, -0.5], [5.02, -0.06], [5.15, 0], [6.95, 0], [7.12, -0.07], [7.16, -0.2], [7.05, -1.1], [7.15, -1.45], [7.7, -1.75], [8.8, -2.4], [10.2, -3.6], [11.6, -5.4], [12.8, -7.8], [13.7, -10.6], [14.2, -13], [14.4, -15.5]]), 0xfdf8ee, CHINA);
  // Its handle, low down on the right.
  { const p: V3[] = [[MX + 12.3, -6.4, 0], [MX + 15.6, -5.6, 0.4], [MX + 18.6, -7.0, 0.6], [MX + 18.9, -10.2, 0.6], [MX + 16.6, -12.8, 0.4], [MX + 13.4, -13.2, 0]]; s.add(taper(p, u => 0.62 + 0.16 * Math.cos(u * 6.28), 46, 12), (_x, y, _z, c) => c.set(0xfdf8ee).multiplyScalar(0.9 + 0.1 * Math.sin(y)), PLAIN, 0.02); s.add(taper(p.map(([a, b, c]): V3 => [a, b, c + 0.72]), () => 0.13, 46, 6), 0x1a3a9a, PLAIN); }
  // Pearl where it stands in the water.
  for (const [r, g] of [[14.5, 1.0], [15.6, 0.45], [17.4, 0.22]]) s.add(new THREE.RingGeometry(r, r + 0.13, 90).rotateX(-Math.PI / 2).scale(1, 1, DEEP + (r - 14.5) * 0.03).translate(MX, SEA + 0.05, -0.1), 0xffc8b0, PLAIN, g);
  // Pegs hold the towel down. In front they lie flat, so as not to stand before him.
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + 0.17, back = Math.sin(a) < 0, [x, , z] = at(5.18, a, 0), c = [0xe2a05a, 0xf0c078, 0xd88a48][i % 3]; s.within(x, back ? 0.05 : 0.03, z, () => { for (const e of [-1, 1]) s.add(rbox(e * 0.055, 0, 0, 0.085, back ? 0.62 : 0.5, 0.13, 0.03, 1), c, GRAIN_Y); s.add(new THREE.TorusGeometry(0.085, 0.025, 5, 12).rotateX(Math.PI / 2).translate(0, back ? 0.36 : 0.3, 0), 0xdfe6ff, PLAIN, -0.8); }, back ? 0 : 0, 1, Math.cos(a) * -0.35, back ? -0.15 : 1.35); }
}
/** The towel: a tight skin inside the ring, its hem over the edge of it. */
export const towel = (mat: THREE.Material) => { const s = new Stuff(), P: number[] = [], I: number[] = [], N = 72, M = 20; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, k = Math.min(1, j / (M - 2)), over = j > M - 2 ? (j - M + 2) * 0.2 : 0, wave = over ? 0.16 * Math.sin(a * 22) * over * 2 : 0, r = 5.04 * k + over + wave; P.push(MX + Math.cos(a) * r, 0.03 + (over ? 0.02 + 0.03 * Math.sin(a * 22) : 0), -0.1 + Math.sin(a) * r * DEEP); if (i < N && j < M) { const q = j * (N + 1) + i; I.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } s.add(g, 0xffffff, TOWEL); const m = s.mesh(mat, false, true); return m; };
/** How he came up, and the way out: a rope ladder over the edge on the left, and a lamp on a stick. */
export function ladder(s: Stuff) {
  for (const z of [-0.55, 0.45]) { s.add(new THREE.CylinderGeometry(0.075, 0.085, 1.5, 8).translate(0.22, 0.72, z), 0x8a4a30, GRAIN_Y); s.add(new THREE.SphereGeometry(0.12, 9, 7).translate(0.22, 1.5, z), 0xf0b050, PLAIN, -0.8); s.add(taper([[0.22, 1.1, z], [-0.12, 0.9, z], [-0.35, -0.4, z], [-0.9, -2.0, z], [-3.4, -4.6, z], [-6.4, -10, z], [-7.3, SEA, z]], () => 0.05, 50, 5), 0xe8c894, THREAD); }
  for (let i = 0; i < 16; i++) { const u = i / 15, p: V3 = u < 0.2 ? [-0.3 - u * 3, -0.4 - u * 8, 0] : [-0.9 - (u - 0.2) * 8, -2 - Math.pow((u - 0.2) / 0.8, 1) * 11.8, 0]; s.add(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 7).rotateX(Math.PI / 2).translate(p[0], p[1], -0.05), 0xd98a3a, PLAIN); }
  s.add(taper([[0.22, 1.5, -0.55], [0.3, 2.35, -0.55], [0.62, 2.62, -0.55], [0.8, 2.45, -0.55]], () => 0.04, 14, 5), 0xf0b050, PLAIN, -0.8); s.add(new THREE.CylinderGeometry(0.14, 0.17, 0.3, 10).translate(0.8, 2.15, -0.55), 0xffc878, PLAIN, 1.8); s.add(new THREE.CylinderGeometry(0.08, 0.2, 0.11, 10).translate(0.8, 2.36, -0.55), 0xf0b050, PLAIN, -0.8);
}
/** The towel gives under him and springs back. */
export function springing(q: { at: number; since: number; hard: number }, x: number, y: number, lies: boolean) {
  const t = q.since, b = t < 3 ? q.hard * Math.exp(-t * 3.2) * Math.cos(t * 21) : 0, soft = lies && y < 0.05 && x > CUPS.x0 && x < CUPS.x1 ? 0.16 : 0; SPRING.uAt.value = b && Math.abs(b) > 0.02 ? q.at : x; SPRING.uDent.value = Math.abs(b) > 0.02 ? b * 0.95 : soft;
}
export { CLOTH, U, clamp01, sheet };
