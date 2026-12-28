/** Behind: the orchard itself. Great black trees from their roots to the light, bowed boughs, and on every bough glass that rings; the bed with its roots and its small weeds; and light falling in through the surface. */
import * as THREE from 'three';
import { U, rng } from '../art';
import { H } from '../levels/pears';
import { BARK, Build, SOIL, glows, noise, seenBy, bulbs, type Bulb, type Glow } from './pears-kit';
import { SEA } from './pears-look';

/** Glass of the orchard. No lime: green is what stings. */
export const BALL = [0xffa020, 0xffd040, 0xff4a9c, 0x7a6aff, 0xff6428, 0xc060ff];
/** Over the water they show their colours as they are. */
const DRY = [0xffb42a, 0x36d8d0, 0xff5aa8, 0x5a86ff, 0xff6a30, 0xb070ff];
interface Tree { x: number; z: number; s: number; i: number }
/** The rows of trees, the nearest first: how far behind, how wide apart, how large. */
const ROWS: [number, number, number][] = [[-9.5, 19, 0.9], [-17, 17, 1.05], [-28, 19, 1.2], [-44, 24, 1.45]];
export const bedAt = (x: number, z: number) => H.bed - 0.35 + (Math.min(1, Math.max(0, -z - 2.6) / 6) * (0.9 * noise(x * 0.16, z * 0.16) + 0.5 * Math.sin(x * 0.21 + z * 0.13))) + Math.max(0, -z - 10) * 0.035;

export function orchard(k: Build) {
  const r = rng(21), trees: Tree[] = [], hung: (Bulb & { row: number })[] = [], g: Glow[] = [], wood = [0x2c0a20, 0x380c28, 0x4a1030, 0x5c1438];
  ROWS.forEach(([z, w, s], row) => { let i = row; for (let x = -52 - row * 8; x < 236 + row * 10; x += w * (0.75 + r() * 0.5)) trees.push({ x: x + (row % 2) * 7, z: z - r() * 4, s: s * (0.88 + r() * 0.26), i: i++ }); });
  for (const t of trees) {
    const row = ROWS.findIndex(q => t.z <= q[0] && t.z > q[0] - 4.1), { x, z, s } = t, y0 = bedAt(x, z) - 0.4, tone = wood[Math.max(0, row)], tint = (px: number, py: number, _z: number, out: THREE.Color) => { out.set(tone).multiplyScalar(0.8 + 0.5 * noise(px * 0.5, py * 0.3, t.i)); }, H1 = (H.sea - y0) + 1.5 + r() * 2.4, lean = (r() - 0.5) * 2.4, near = row < 2;
    k.rope(tint, [[x, y0, z], [x + lean * 0.5 + 0.5 * s, y0 + H1 * 0.3, z], [x + lean * 0.4 - 0.4 * s, y0 + H1 * 0.62, z], [x + lean, y0 + H1, z]], q => (1.25 - 0.55 * q + 1.3 * Math.max(0, 0.14 - q) * 6) * s, near ? 12 : 6, near ? 9 : 6, BARK);
    const roots = near ? 7 : 3; for (let i = 0; i < roots; i++) { const a = -1.5 + (i / (roots - 1)) * 3 + r() * 0.2, R = (2.6 + r() * 2.4) * s; k.rope(tint, [[x + Math.sin(a) * 0.6 * s, y0 + 2.4 * s, z + 0.4 * s], [x + Math.sin(a) * R * 0.55, y0 + 1.15 * s, z + Math.cos(a) * 1.2 * s], [x + Math.sin(a) * R, y0 - 0.1, z + Math.cos(a) * 1.9 * s]], q => (0.55 - 0.42 * q) * s, near ? 6 : 4, 5, BARK); }
    const n = near ? 9 : 7; for (let i = 0; i < n; i++) { const e = (i + t.i) % 2 ? 1 : -1, y = y0 + H1 * (0.3 + 0.075 * i * (9 / n)), L = (3.8 + r() * 3 - i * 0.14) * s, up = (0.9 + r() * 1.1) * s, zz = z + (r() - 0.3) * 1.6, bx = x + lean * 0.4; if (y > H1 + y0 - 0.6) continue;
      const cv = k.rope(tint, [[bx, y, z], [bx + e * L * 0.35, y + up, zz], [bx + e * L * 0.75, y + up * 0.95, zz], [bx + e * L, y + up * 0.15, zz]], q => (0.42 - 0.33 * q) * s, near ? 7 : 5, near ? 5 : 3, BARK);
      for (const q of near ? [0.45, 0.72, 0.99] : [0.6, 0.98]) { const p = cv.getPoint(q); if (r() < 0.2) continue; const S = (0.5 + r() * 0.3) * s, dy = (0.35 + r() * 0.8) * s; if (p.y - dy - 2.6 * S > H.sea - 0.4 && p.y - dy - 3 * S < H.sea + 0.6) continue; k.rope(tone, [[p.x, p.y, p.z], [p.x + 0.03, p.y - dy - 0.1, p.z]], 0.05 * s, 1, 4); hung.push({ x: p.x + 0.03, y: p.y - dy - 1.5 * S, z: p.z, s: S, c: BALL[Math.floor(r() * 6)], a: row === 0 ? 0.62 : row === 1 ? 0.74 : 0.9, row }); } }
    // What stands out of the sea: a few bare twigs, each with something small and bright on it.
    for (let i = 0; i < (near ? 5 : 3); i++) { const a = -1.1 + (i / (near ? 4 : 2)) * 2.2, L = (1.6 + r() * 1.6) * s, y = y0 + H1 - 0.3, bx = x + lean; const p = k.rope(tint, [[bx, y, z], [bx + Math.sin(a) * L * 0.6, y + L * 0.5, z], [bx + Math.sin(a) * L * 1.3, y + L * (0.7 + 0.3 * Math.cos(a)), z + 0.3]], q => (0.26 - 0.2 * q) * s, 4, 4, BARK).getPoint(1); if (r() < 0.7) { const S = 0.26 * s; hung.push({ x: p.x, y: p.y - 1.7 * S, z: p.z, s: S, c: DRY[Math.floor(r() * 6)], a: 0.9, row }); } }
  }
  // The bed.
  k.skin((u, v) => { const x = -70 + u * 330, z = -2.4 - 62 * v ** 1.5; return [x, bedAt(x, z), z]; }, 150, 12, (x, y, z, out) => { out.set(0x4a1034).lerp(new THREE.Color(0x8a2450), 0.7 * noise(x * 0.22, z * 0.22) * Math.min(1, -z / 9)); void y; }, SOIL);
  for (const q of hung) if (q.row < 3) g.push({ x: q.x, y: q.y - 0.25 * q.s, z: q.z + q.s, s: q.s * 2.6, c: q.c, a: [0.42, 0.5, 0.45][q.row] }, { x: q.x, y: q.y - 0.3 * q.s, z: q.z + q.s * 1.05, s: q.s * 0.85, c: 0xffe0b0, a: [0.75, 0.85, 0.7][q.row] });
  return { hung, g };
}
/** Glass and its glow, only where the camera looks. */
export class Far {
  group = new THREE.Group(); private sets: { x: number; m: THREE.Object3D }[] = [];
  constructor(hung: (Bulb & { row: number })[], g: Glow[], wide = 40) { const cut = <T extends { x: number }>(l: T[]) => { const m = new Map<number, T[]>(); for (const q of l) { const j = Math.floor(q.x / wide), o = m.get(j); if (o) o.push(q); else m.set(j, [q]); } return m; }; for (const far of [false, true]) for (const [j, l] of cut(hung.filter(q => q.row > 1 === far))) this.add((j + 0.5) * wide, bulbs(l, far)); for (const [j, l] of cut(g)) this.add((j + 0.5) * wide, glows(l).mesh); this.wide = wide; }
  private wide: number; private add(x: number, m: THREE.Object3D) { this.sets.push({ x, m }); this.group.add(m); }
  update(cam: THREE.PerspectiveCamera) { const seen = seenBy(cam); for (const s of this.sets) s.m.visible = seen(s.x, -28, this.wide / 2 + 2); }
}
/** Light that falls in from above in broad slanting bands, and wanders. */
export function shafts() {
  const g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(1, 1), at: number[] = [], r = rng(3); g.index = P.index; g.setAttribute('position', P.attributes.position); for (let i = 0; i < 26; i++) at.push(-30 + i * 10 + r() * 6, -7 - r() * 16, 2.2 + r() * 3.2, r() * 6); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); g.instanceCount = at.length / 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, blending: THREE.AdditiveBlending, uniforms: { ...THREE.UniformsLib.fog, uTime: U.uTime, uC: { value: new THREE.Color(SEA.pearl[0]) } },
    vertexShader: `attribute vec4 aP; varying vec2 vQ; varying float vA; uniform float uTime;\n#include <fog_pars_vertex>\nvoid main(){ vQ = vec2(position.x * 2.0, 0.5 - position.y); float t = vQ.y; vA = 0.6 + 0.4 * sin(uTime * 0.35 + aP.w); vec4 mvPosition = viewMatrix * vec4(aP.x + position.x * aP.z * (0.7 + 1.1 * t) + t * 7.0 + 0.8 * sin(uTime * 0.13 + aP.w), ${(H.sea - 0.1).toFixed(1)} - t * 17.0, aP.y, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `varying vec2 vQ; varying float vA; uniform vec3 uC;\n#include <fog_pars_fragment>\nvoid main(){ float a = (1.0 - vQ.x * vQ.x); a *= a * pow(1.0 - vQ.y, 1.6) * smoothstep(0.0, 0.06, vQ.y); gl_FragColor = vec4(uC * a * vA * 0.17, 1.0);\n#include <fog_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 5; return m;
}
